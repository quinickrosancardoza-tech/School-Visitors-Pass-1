import { useState, useEffect } from 'react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Textarea } from '../ui/textarea';
import { Label } from '../ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Clock, Check, X, AlertCircle, QrCode as QrCodeIcon, Eye, MapPin, Calendar, User } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import QRCodeLib from 'qrcode';
import { notificationService } from '../../utils/notification-system';
import { ExpirationStatusBadge } from '../expiration-status-badge';
import { passExpirationService } from '../../utils/pass-expiration';

export function OfficeHeadGatePasses() {
  const [activeTab, setActiveTab] = useState<'pending' | 'approved' | 'rejected'>('pending');
  const [requests, setRequests] = useState<any[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadRequests();
    const interval = setInterval(loadRequests, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadRequests = () => {
    const stored = localStorage.getItem('gate_pass_requests');
    if (stored) {
      const allRequests = JSON.parse(stored);
      const officeHeadRequests = allRequests.filter((req: any) => req.is_office_head === true);
      setRequests(officeHeadRequests);
    }
  };

  const filteredRequests = () => {
    return requests.filter(req => req.status === activeTab);
  };

  const handleApprove = async (requestId: string) => {
    if (!notes.trim()) {
      toast.error('Please provide approval notes');
      return;
    }

    setLoading(true);
    try {
      const request = requests.find(r => r.id === requestId);
      if (!request) return;

      // Generate QR code
      const qrData = {
        id: request.id,
        type: 'office_head_gate_pass',
        approved_at: new Date().toISOString()
      };

      // Generate unique QR number in format OH-######
      const qrNumber = `OH-${Date.now().toString().slice(-6)}`;

      const qrCode = await QRCodeLib.toDataURL(JSON.stringify({ ...qrData, qrNumber }), {
        color: {
          dark: '#FF6B00',
          light: '#FFFFFF'
        },
        width: 256
      });

      // Update request
      const updatedRequests = requests.map(r => {
        if (r.id === requestId) {
          return {
            ...r,
            status: 'approved',
            admin_notes: notes,
            approved_by: 'Admin',
            approved_at: new Date().toISOString(),
            qr_code_url: qrCode,
            qr_number: qrNumber
          };
        }
        return r;
      });

      const allRequests = JSON.parse(localStorage.getItem('gate_pass_requests') || '[]');
      const finalRequests = allRequests.map((r: any) => {
        const updated = updatedRequests.find(ur => ur.id === r.id);
        return updated || r;
      });

      localStorage.setItem('gate_pass_requests', JSON.stringify(finalRequests));
      setRequests(updatedRequests);

      // Send notification
      await notificationService.notifyEmployeeApproved(
        request.employee_email,
        request.contact_number,
        request.employee_name,
        'Admin',
        request.purpose,
        qrCode
      );

      toast.success('✅ Gate Pass Approved', {
        description: 'Office head has been notified via email and SMS',
        duration: 5000
      });

      setSelectedRequest(null);
      setNotes('');
    } catch (err) {
      console.error('Error approving:', err);
      toast.error('❌ Approval Error');
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async (requestId: string) => {
    if (!notes.trim()) {
      toast.error('Please provide rejection reason');
      return;
    }

    setLoading(true);
    try {
      const request = requests.find(r => r.id === requestId);
      if (!request) return;

      // Update request
      const updatedRequests = requests.map(r => {
        if (r.id === requestId) {
          return {
            ...r,
            status: 'rejected',
            admin_notes: notes,
            rejected_by: 'Admin',
            rejected_at: new Date().toISOString()
          };
        }
        return r;
      });

      const allRequests = JSON.parse(localStorage.getItem('gate_pass_requests') || '[]');
      const finalRequests = allRequests.map((r: any) => {
        const updated = updatedRequests.find(ur => ur.id === r.id);
        return updated || r;
      });

      localStorage.setItem('gate_pass_requests', JSON.stringify(finalRequests));
      setRequests(updatedRequests);

      // Send notification
      await notificationService.notifyEmployeeRejected(
        request.employee_email,
        request.contact_number,
        request.employee_name,
        'Admin',
        notes
      );

      toast.success('✅ Gate Pass Rejected', {
        description: 'Office head has been notified',
        duration: 5000
      });

      setSelectedRequest(null);
      setNotes('');
    } catch (err) {
      console.error('Error rejecting:', err);
      toast.error('❌ Rejection Error');
    } finally {
      setLoading(false);
    }
  };

  const filtered = filteredRequests();
  const pendingCount = requests.filter(r => r.status === 'pending').length;
  const approvedCount = requests.filter(r => r.status === 'approved').length;
  const rejectedCount = requests.filter(r => r.status === 'rejected').length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">Office Head Gate Pass Requests</h2>
        <p className="text-sm text-gray-600">Review and manage gate pass requests from office heads</p>
      </div>

      <Card className="bg-white shadow-lg p-6">
        <Tabs value={activeTab} onValueChange={(v: any) => setActiveTab(v)}>
          <TabsList className="bg-gray-100 mb-6">
            <TabsTrigger value="pending" className="data-[state=active]:bg-yellow-500 data-[state=active]:text-white gap-2">
              <Clock className="w-4 h-4" />
              Pending ({pendingCount})
            </TabsTrigger>
            <TabsTrigger value="approved" className="data-[state=active]:bg-green-500 data-[state=active]:text-white gap-2">
              <Check className="w-4 h-4" />
              Approved ({approvedCount})
            </TabsTrigger>
            <TabsTrigger value="rejected" className="data-[state=active]:bg-red-500 data-[state=active]:text-white gap-2">
              <X className="w-4 h-4" />
              Rejected ({rejectedCount})
            </TabsTrigger>
          </TabsList>

          <div className="space-y-4 max-h-[700px] overflow-y-auto">
            {filtered.length === 0 ? (
              <div className="text-center py-16 text-gray-400">
                <AlertCircle className="w-16 h-16 mx-auto mb-4 opacity-30" />
                <p className="text-lg">No {activeTab} requests</p>
                <p className="text-sm mt-2">Office head gate pass requests will appear here</p>
              </div>
            ) : (
              filtered.map(request => (
                <Card key={request.id} className="p-5 border-2 hover:border-orange-300 transition-colors">
                  {/* Header */}
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">{request.employee_name}</h3>
                        <Badge className={
                          request.status === 'approved' ? 'bg-green-100 text-green-800' :
                          request.status === 'rejected' ? 'bg-red-100 text-red-800' :
                          'bg-yellow-100 text-yellow-800'
                        }>
                          {request.status.toUpperCase()}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span className="flex items-center gap-1">
                          <User className="w-4 h-4" />
                          {request.position}
                        </span>
                        <span>|</span>
                        <span>{request.department}</span>
                        <span>|</span>
                        <span>{request.employee_id}</span>
                      </div>
                    </div>
                  </div>

                  {/* Pass Details */}
                  <div className="bg-orange-50 rounded-lg p-4 mb-4">
                    <h4 className="text-sm font-semibold text-orange-800 mb-3 uppercase tracking-wide">
                      Gate Pass Details
                    </h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600 font-semibold mb-1">Purpose:</p>
                        <p className="text-gray-900">{request.purpose}</p>
                      </div>
                      <div>
                        <p className="text-gray-600 font-semibold mb-1">Destination:</p>
                        <p className="text-gray-900 flex items-center gap-1">
                          <MapPin className="w-4 h-4 text-orange-600" />
                          {request.destination}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600 font-semibold mb-1">Exit Date & Time:</p>
                        <p className="text-gray-900 flex items-center gap-1">
                          <Calendar className="w-4 h-4 text-orange-600" />
                          {request.exit_date} at {request.exit_time}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600 font-semibold mb-1">Expected Return:</p>
                        <p className="text-gray-900 flex items-center gap-1">
                          <Clock className="w-4 h-4 text-orange-600" />
                          {request.expected_return_time}
                        </p>
                      </div>
                      <div className="col-span-2">
                        <p className="text-gray-600 font-semibold mb-1">Contact Number:</p>
                        <p className="text-gray-900">{request.contact_number}</p>
                      </div>
                    </div>
                  </div>

                  {/* Detailed Purpose */}
                  {request.detailed_purpose && (
                    <div className="bg-gray-50 rounded-lg p-3 mb-4">
                      <p className="text-xs text-gray-600 font-semibold mb-1">Detailed Purpose:</p>
                      <p className="text-sm text-gray-800">{request.detailed_purpose}</p>
                    </div>
                  )}

                  {/* Submission Info */}
                  <div className="text-xs text-gray-500 mb-4 pb-4 border-b border-gray-200">
                    <p>Submitted on: {new Date(request.created_at).toLocaleString()}</p>
                    <p className="mt-1">Request ID: <span className="font-mono">{request.id}</span></p>
                  </div>

                  {/* Expiration Status for Approved Passes */}
                  {request.status === 'approved' && (
                    <div className="mb-4">
                      <ExpirationStatusBadge
                        pass={{
                          id: request.id,
                          type: 'office_head',
                          approved_at: request.approved_at,
                          first_use_at: request.first_use_at,
                          expired_at: request.expired_at,
                          expiration_reason: request.expiration_reason,
                          is_expired: request.is_expired || false,
                          user_email: request.employee_email,
                          user_phone: request.contact_number,
                          user_name: request.employee_name
                        }}
                        showDetails={true}
                      />
                    </div>
                  )}

                  {/* Admin Notes/Actions */}
                  {request.status === 'pending' && (
                    <div className="space-y-3">
                      {selectedRequest === request.id ? (
                        <div className="space-y-3 bg-blue-50 p-4 rounded-lg">
                          <div>
                            <Label className="text-sm font-medium">Approval/Rejection Notes *</Label>
                            <Textarea
                              placeholder="Enter your notes here (required)..."
                              value={notes}
                              onChange={(e) => setNotes(e.target.value)}
                              rows={3}
                              className="mt-1 border-orange-300 focus:border-orange-500"
                            />
                            <p className="text-xs text-gray-500 mt-1">
                              These notes will be sent to the office head via email and SMS
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => handleApprove(request.id)}
                              disabled={loading}
                              className="flex-1 bg-green-600 hover:bg-green-700 gap-2"
                            >
                              <Check className="w-4 h-4" />
                              Approve & Generate QR
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => handleReject(request.id)}
                              disabled={loading}
                              className="flex-1 bg-red-600 hover:bg-red-700 gap-2"
                            >
                              <X className="w-4 h-4" />
                              Reject Request
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSelectedRequest(null);
                                setNotes('');
                              }}
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <Button
                          size="sm"
                          onClick={() => setSelectedRequest(request.id)}
                          className="w-full bg-orange-600 hover:bg-orange-700 gap-2"
                        >
                          <Eye className="w-4 h-4" />
                          Review & Take Action
                        </Button>
                      )}
                    </div>
                  )}

                  {/* Approved QR Code */}
                  {request.status === 'approved' && request.qr_code_url && (
                    <div className="bg-green-50 rounded-lg p-4 flex items-center gap-4">
                      <img 
                        src={request.qr_code_url} 
                        alt="Gate Pass QR" 
                        className="w-20 h-20 border-2 border-green-300 rounded shadow-md"
                      />
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-green-900 mb-1">
                          <QrCodeIcon className="w-4 h-4 inline mr-1" />
                          Gate Pass Approved & Generated
                        </p>
                        {request.qr_number && (
                          <p className="text-xs text-green-700 mb-2 font-mono bg-white px-2 py-1 rounded inline-block">
                            QR #: {request.qr_number}
                          </p>
                        )}
                        <p className="text-xs text-green-700 mb-2">
                          Approved by: {request.approved_by} on {new Date(request.approved_at).toLocaleString()}
                        </p>
                        {request.admin_notes && (
                          <div className="mt-2 bg-white rounded p-2">
                            <p className="text-xs text-gray-600 font-semibold">Admin Notes:</p>
                            <p className="text-xs text-gray-800">{request.admin_notes}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Rejected Info */}
                  {request.status === 'rejected' && (
                    <div className="bg-red-50 rounded-lg p-4">
                      <p className="text-sm font-semibold text-red-900 mb-2">
                        <X className="w-4 h-4 inline mr-1" />
                        Request Rejected
                      </p>
                      <p className="text-xs text-red-700 mb-2">
                        Rejected by: {request.rejected_by} on {new Date(request.rejected_at).toLocaleString()}
                      </p>
                      {request.admin_notes && (
                        <div className="bg-white rounded p-2">
                          <p className="text-xs text-gray-600 font-semibold">Rejection Reason:</p>
                          <p className="text-xs text-gray-800">{request.admin_notes}</p>
                        </div>
                      )}
                    </div>
                  )}
                </Card>
              ))
            )}
          </div>
        </Tabs>
      </Card>
    </div>
  );
}