import { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  QrCode as QrCodeIcon, 
  Calendar, 
  MapPin, 
  User,
  FileText,
  Printer
} from 'lucide-react';
import { ExpirationStatusBadge } from './expiration-status-badge';
import { PrintGatePassModal } from './print-gate-pass-modal';

interface EmployeeData {
  email: string;
  first_name: string;
  last_name: string;
  employee_id: string;
  department: string;
  position: string;
  contact_number: string;
}

interface OfficeHeadMyRequestsProps {
  employeeData: EmployeeData;
}

export function OfficeHeadMyRequests({ employeeData }: OfficeHeadMyRequestsProps) {
  const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [myRequests, setMyRequests] = useState<any[]>([]);
  const [selectedForPrint, setSelectedForPrint] = useState<any>(null);
  const [showPrintModal, setShowPrintModal] = useState(false);

  useEffect(() => {
    loadMyRequests();
    
    // Refresh every 5 seconds
    const interval = setInterval(loadMyRequests, 5000);
    return () => clearInterval(interval);
  }, [employeeData.email]);

  const loadMyRequests = () => {
    const allRequests = JSON.parse(localStorage.getItem('gate_pass_requests') || '[]');
    
    // Filter only this office head's own requests
    const myOwnRequests = allRequests.filter((req: any) => 
      req.employee_email === employeeData.email && req.is_office_head === true
    );
    
    setMyRequests(myOwnRequests);
  };

  const filterRequests = () => {
    if (activeTab === 'all') {
      return myRequests;
    }
    return myRequests.filter(req => req.status === activeTab);
  };

  const handlePrint = (request: any) => {
    setSelectedForPrint(request);
    setShowPrintModal(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'rejected':
        return 'bg-red-100 text-red-800 border-red-300';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="w-4 h-4" />;
      case 'rejected':
        return <XCircle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const filtered = filterRequests();
  const pendingCount = myRequests.filter(r => r.status === 'pending').length;
  const approvedCount = myRequests.filter(r => r.status === 'approved').length;
  const rejectedCount = myRequests.filter(r => r.status === 'rejected').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">My Gate Pass Requests</h2>
        <p className="text-sm text-gray-600">
          View and manage your own gate pass requests submitted to admin
        </p>
      </div>

      {/* Info Alert */}
      <Card className="bg-blue-50 border-blue-200 p-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-blue-900">
            <p className="font-semibold mb-1">📋 About Your Requests</p>
            <p>
              As an Office Head, your gate pass requests are submitted directly to the Admin for approval.
              Once approved, you'll receive an email with your QR code, and you can print your pass here.
            </p>
          </div>
        </div>
      </Card>

      {/* Tabs */}
      <Card className="bg-white shadow-lg p-6">
        <Tabs value={activeTab} onValueChange={(v: any) => setActiveTab(v)}>
          <TabsList className="bg-gray-100 mb-6 grid grid-cols-4">
            <TabsTrigger value="all" className="data-[state=active]:bg-orange-600 data-[state=active]:text-white">
              All ({myRequests.length})
            </TabsTrigger>
            <TabsTrigger value="pending" className="data-[state=active]:bg-yellow-500 data-[state=active]:text-white gap-2">
              <Clock className="w-4 h-4" />
              Pending ({pendingCount})
            </TabsTrigger>
            <TabsTrigger value="approved" className="data-[state=active]:bg-green-500 data-[state=active]:text-white gap-2">
              <CheckCircle className="w-4 h-4" />
              Approved ({approvedCount})
            </TabsTrigger>
            <TabsTrigger value="rejected" className="data-[state=active]:bg-red-500 data-[state=active]:text-white gap-2">
              <XCircle className="w-4 h-4" />
              Rejected ({rejectedCount})
            </TabsTrigger>
          </TabsList>

          {/* Request Cards */}
          <div className="space-y-4 max-h-[600px] overflow-y-auto">
            {filtered.length === 0 ? (
              <div className="text-center py-16 text-gray-400">
                <FileText className="w-16 h-16 mx-auto mb-4 opacity-30" />
                <p className="text-lg">No {activeTab === 'all' ? '' : activeTab} requests</p>
                <p className="text-sm mt-2">
                  {activeTab === 'all' 
                    ? 'You haven\'t submitted any gate pass requests yet'
                    : `You have no ${activeTab} requests`}
                </p>
              </div>
            ) : (
              filtered.map(request => (
                <Card key={request.id} className="p-5 border-2 hover:border-orange-300 transition-colors">
                  {/* Header */}
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">Gate Pass Request</h3>
                        <Badge className={`px-3 py-1 flex items-center gap-1 ${getStatusColor(request.status)}`}>
                          {getStatusIcon(request.status)}
                          {request.status.toUpperCase()}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Calendar className="w-4 h-4" />
                        <span>Submitted: {new Date(request.created_at).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  {/* Pass Details */}
                  <div className="bg-orange-50 rounded-lg p-4 mb-4">
                    <h4 className="text-sm font-semibold text-orange-800 mb-3 uppercase tracking-wide">
                      Pass Details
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
                    </div>
                  </div>

                  {/* Detailed Purpose */}
                  {request.detailed_purpose && (
                    <div className="bg-gray-50 rounded-lg p-3 mb-4">
                      <p className="text-xs text-gray-600 font-semibold mb-1">Detailed Purpose:</p>
                      <p className="text-sm text-gray-800">{request.detailed_purpose}</p>
                    </div>
                  )}

                  {/* Request ID */}
                  <div className="text-xs text-gray-500 mb-4 pb-4 border-b border-gray-200">
                    <p>Request ID: <span className="font-mono">{request.id}</span></p>
                  </div>

                  {/* Expiration Status for Approved Requests */}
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

                  {/* Approved: Show QR Code and Print */}
                  {request.status === 'approved' && request.qr_code_url && (
                    <div className="bg-green-50 rounded-lg p-4 mb-4">
                      <div className="flex items-center gap-4 mb-3">
                        <img 
                          src={request.qr_code_url} 
                          alt="Gate Pass QR" 
                          className="w-24 h-24 border-2 border-green-300 rounded shadow-md"
                        />
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-green-900 mb-1">
                            <QrCodeIcon className="w-4 h-4 inline mr-1" />
                            Gate Pass Approved!
                          </p>
                          {request.qr_number && (
                            <p className="text-xs text-green-700 mb-2 font-mono bg-white px-2 py-1 rounded inline-block">
                              QR #: {request.qr_number}
                            </p>
                          )}
                          <p className="text-xs text-green-700 mb-2">
                            Approved by: {request.approved_by}
                          </p>
                          <p className="text-xs text-green-700">
                            Approved on: {new Date(request.approved_at).toLocaleString()}
                          </p>
                        </div>
                      </div>

                      {/* Admin Notes */}
                      {request.admin_notes && (
                        <div className="bg-white rounded p-3 mb-3">
                          <p className="text-xs text-gray-600 font-semibold mb-1">Admin Notes:</p>
                          <p className="text-sm text-gray-800">{request.admin_notes}</p>
                        </div>
                      )}

                      {/* Print Button */}
                      <Button
                        size="sm"
                        onClick={() => handlePrint(request)}
                        className="w-full bg-orange-600 hover:bg-orange-700 gap-2"
                      >
                        <Printer className="w-4 h-4" />
                        Print Gate Pass
                      </Button>
                    </div>
                  )}

                  {/* Pending Status */}
                  {request.status === 'pending' && (
                    <div className="bg-yellow-50 rounded-lg p-4">
                      <div className="flex items-start gap-3">
                        <Clock className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-yellow-900 mb-1">
                            ⏳ Awaiting Admin Approval
                          </p>
                          <p className="text-xs text-yellow-800">
                            Your request has been submitted to the admin for review. You'll receive an 
                            email notification once it's been approved or if any additional information is needed.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Rejected Status */}
                  {request.status === 'rejected' && (
                    <div className="bg-red-50 rounded-lg p-4">
                      <div className="flex items-start gap-3 mb-3">
                        <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-red-900 mb-1">
                            ❌ Request Rejected
                          </p>
                          <p className="text-xs text-red-700 mb-2">
                            Rejected by: {request.rejected_by || 'Admin'}
                          </p>
                          <p className="text-xs text-red-700">
                            Rejected on: {request.rejected_at ? new Date(request.rejected_at).toLocaleString() : 'N/A'}
                          </p>
                        </div>
                      </div>

                      {/* Rejection Reason */}
                      {request.admin_notes && (
                        <div className="bg-white rounded p-3">
                          <p className="text-xs text-gray-600 font-semibold mb-1">Rejection Reason:</p>
                          <p className="text-sm text-gray-800">{request.admin_notes}</p>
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

      {/* Print Modal */}
      {showPrintModal && selectedForPrint && (
        <PrintGatePassModal
          passData={{
            id: selectedForPrint.id,
            type: 'office_head',
            name: selectedForPrint.employee_name,
            employee_id: selectedForPrint.employee_id,
            department: selectedForPrint.department,
            position: selectedForPrint.position,
            contact_number: selectedForPrint.contact_number,
            purpose: selectedForPrint.purpose,
            destination: selectedForPrint.destination,
            exit_date: selectedForPrint.exit_date,
            exit_time: selectedForPrint.exit_time,
            expected_return_time: selectedForPrint.expected_return_time,
            qr_code_url: selectedForPrint.qr_code_url,
            qr_number: selectedForPrint.qr_number,
            approved_by: selectedForPrint.approved_by || 'Admin',
            approved_at: selectedForPrint.approved_at
          }}
          onClose={() => {
            setShowPrintModal(false);
            setSelectedForPrint(null);
          }}
        />
      )}
    </div>
  );
}