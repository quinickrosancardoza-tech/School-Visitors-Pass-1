import { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Clock, FileText, Check, X, AlertCircle, QrCode as QrCodeIcon, Printer, ArrowLeft } from 'lucide-react';
import { PrintGatePassModal } from './print-gate-pass-modal';

interface OfficeHeadRequest {
  id: string;
  employee_email: string;
  employee_name: string;
  employee_id: string;
  department: string;
  position: string;
  contact_number: string;
  purpose: string;
  destination: string;
  exit_date: string;
  exit_time: string;
  expected_return_time: string;
  detailed_purpose?: string;
  status: 'pending' | 'approved' | 'rejected';
  admin_notes?: string;
  qr_code_url?: string;
  qr_number?: string;
  created_at: string;
  approved_at?: string;
  approved_by?: string;
  is_office_head: boolean;
}

interface OfficeHeadRequestHistoryProps {
  officeHeadEmail: string;
  onBack: () => void;
}

export function OfficeHeadRequestHistory({ officeHeadEmail, onBack }: OfficeHeadRequestHistoryProps) {
  const [requests, setRequests] = useState<OfficeHeadRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [selectedRequest, setSelectedRequest] = useState<OfficeHeadRequest | null>(null);
  const [showPrintModal, setShowPrintModal] = useState(false);

  useEffect(() => {
    loadRequests();
  }, [officeHeadEmail]);

  const loadRequests = () => {
    setLoading(true);
    try {
      const storedRequests = localStorage.getItem('gate_pass_requests');
      if (storedRequests) {
        const allRequests = JSON.parse(storedRequests);
        // Filter only requests submitted by this office head
        const officeHeadRequests = allRequests.filter(
          (req: OfficeHeadRequest) => 
            req.employee_email === officeHeadEmail && 
            req.is_office_head === true
        );
        setRequests(officeHeadRequests);
      }
    } catch (err) {
      console.error('Error loading requests:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'rejected':
        return 'bg-red-100 text-red-800 border-red-300';
      default:
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <Check className="w-4 h-4" />;
      case 'rejected':
        return <X className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const filteredRequests = requests.filter(req => 
    filter === 'all' || req.status === filter
  );

  const handlePrint = (request: OfficeHeadRequest) => {
    setSelectedRequest(request);
    setShowPrintModal(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <Button
            onClick={onBack}
            variant="ghost"
            className="mb-4 hover:bg-orange-100"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
          
          <Card className="bg-white p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-semibold text-gray-900">My Gate Pass Requests</h1>
                <p className="text-sm text-gray-600 mt-1">
                  View all gate pass requests you've submitted to the admin
                </p>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-orange-600">{requests.length}</p>
                <p className="text-xs text-gray-600">Total Requests</p>
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-2 mt-6">
              <Button
                onClick={() => setFilter('all')}
                variant={filter === 'all' ? 'default' : 'outline'}
                size="sm"
                className={filter === 'all' ? 'bg-orange-600 hover:bg-orange-700' : ''}
              >
                All ({requests.length})
              </Button>
              <Button
                onClick={() => setFilter('pending')}
                variant={filter === 'pending' ? 'default' : 'outline'}
                size="sm"
                className={filter === 'pending' ? 'bg-yellow-600 hover:bg-yellow-700' : ''}
              >
                Pending ({requests.filter(r => r.status === 'pending').length})
              </Button>
              <Button
                onClick={() => setFilter('approved')}
                variant={filter === 'approved' ? 'default' : 'outline'}
                size="sm"
                className={filter === 'approved' ? 'bg-green-600 hover:bg-green-700' : ''}
              >
                Approved ({requests.filter(r => r.status === 'approved').length})
              </Button>
              <Button
                onClick={() => setFilter('rejected')}
                variant={filter === 'rejected' ? 'default' : 'outline'}
                size="sm"
                className={filter === 'rejected' ? 'bg-red-600 hover:bg-red-700' : ''}
              >
                Rejected ({requests.filter(r => r.status === 'rejected').length})
              </Button>
            </div>
          </Card>
        </div>

        {/* Request List */}
        <div className="space-y-4">
          {loading ? (
            <Card className="bg-white p-12 text-center">
              <div className="w-16 h-16 border-4 border-orange-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">Loading your requests...</p>
            </Card>
          ) : filteredRequests.length === 0 ? (
            <Card className="bg-white p-12 text-center">
              <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 text-lg mb-2">No requests found</p>
              <p className="text-sm text-gray-500">
                {filter === 'all' 
                  ? "You haven't submitted any gate pass requests yet"
                  : `No ${filter} requests`
                }
              </p>
            </Card>
          ) : (
            filteredRequests.map((request) => (
              <Card key={request.id} className="bg-white shadow-lg hover:shadow-xl transition-shadow">
                <div className="p-6">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">{request.purpose}</h3>
                        <Badge className={`px-3 py-1 flex items-center gap-1 ${getStatusColor(request.status)}`}>
                          {getStatusIcon(request.status)}
                          {request.status.toUpperCase()}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600">Destination: {request.destination}</p>
                    </div>
                    <div className="text-right text-sm text-gray-500">
                      <p>Request ID:</p>
                      <p className="font-mono text-xs">{request.id}</p>
                    </div>
                  </div>

                  {/* Details Grid */}
                  <div className="grid grid-cols-3 gap-4 mb-4 pb-4 border-b border-gray-200">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Exit Schedule</p>
                      <p className="text-sm font-medium text-gray-900">
                        {request.exit_date}
                      </p>
                      <p className="text-sm text-gray-700">{request.exit_time}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Expected Return</p>
                      <p className="text-sm font-medium text-gray-900">
                        {request.expected_return_time}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Submitted On</p>
                      <p className="text-sm font-medium text-gray-900">
                        {new Date(request.created_at).toLocaleDateString()}
                      </p>
                      <p className="text-sm text-gray-700">
                        {new Date(request.created_at).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>

                  {/* Detailed Purpose */}
                  {request.detailed_purpose && (
                    <div className="mb-4 bg-gray-50 rounded-lg p-3">
                      <p className="text-xs text-gray-600 mb-1 font-semibold">Detailed Purpose:</p>
                      <p className="text-sm text-gray-800">{request.detailed_purpose}</p>
                    </div>
                  )}

                  {/* Admin Notes */}
                  {request.admin_notes && (
                    <div className={`mb-4 rounded-lg p-3 ${
                      request.status === 'approved' ? 'bg-green-50' : 'bg-red-50'
                    }`}>
                      <p className="text-xs font-semibold mb-1 ${
                        request.status === 'approved' ? 'text-green-800' : 'text-red-800'
                      }">Admin Notes:</p>
                      <p className="text-sm ${
                        request.status === 'approved' ? 'text-green-900' : 'text-red-900'
                      }">{request.admin_notes}</p>
                    </div>
                  )}

                  {/* Approval Info */}
                  {request.status === 'approved' && request.approved_at && (
                    <div className="mb-4 bg-blue-50 rounded-lg p-3 flex items-center gap-3">
                      <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0" />
                      <div className="text-sm">
                        <p className="text-blue-900">
                          <span className="font-semibold">Approved by Admin</span>
                          {request.approved_by && <span> ({request.approved_by})</span>}
                        </p>
                        <p className="text-xs text-blue-700 mt-1">
                          {new Date(request.approved_at).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* QR Code & Actions */}
                  {request.status === 'approved' && request.qr_code_url && (
                    <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-orange-50 to-orange-100 rounded-lg border border-orange-200">
                      <img 
                        src={request.qr_code_url} 
                        alt="Gate Pass QR Code" 
                        className="w-24 h-24 border-2 border-orange-300 rounded shadow-md" 
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <QrCodeIcon className="w-5 h-5 text-orange-600" />
                          <p className="font-semibold text-gray-900">Gate Pass Ready</p>
                        </div>
                        {request.qr_number && (
                          <p className="text-sm font-mono bg-white px-3 py-1 rounded border border-orange-300 inline-block mb-2">
                            QR #: {request.qr_number}
                          </p>
                        )}
                        <p className="text-sm text-gray-700 mb-3">
                          Present this QR code at the security gate when leaving campus
                        </p>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => handlePrint(request)}
                            className="bg-orange-600 hover:bg-orange-700 gap-2"
                          >
                            <Printer className="w-4 h-4" />
                            Print Gate Pass
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Expiration Warning */}
                  {request.status === 'approved' && (
                    <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                      <div className="flex items-start gap-2">
                        <Clock className="w-4 h-4 text-yellow-700 mt-0.5 flex-shrink-0" />
                        <div className="text-xs text-yellow-900">
                          <p className="font-semibold">⚠️ Expiration Policy</p>
                          <p>This pass expires after first use (time-in after exit) or 12 hours from approval if unused.</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Pending Status Info */}
                  {request.status === 'pending' && (
                    <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-3">
                      <div className="flex items-start gap-2">
                        <Clock className="w-4 h-4 text-blue-700 mt-0.5 flex-shrink-0" />
                        <div className="text-xs text-blue-900">
                          <p className="font-semibold">⏳ Awaiting Admin Approval</p>
                          <p>Your request is being reviewed by the admin. You'll receive a notification once it's processed.</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            ))
          )}
        </div>
      </div>

      {/* Print Modal */}
      {showPrintModal && selectedRequest && (
        <PrintGatePassModal
          passData={{
            id: selectedRequest.id,
            type: 'office_head',
            name: selectedRequest.employee_name,
            employee_id: selectedRequest.employee_id,
            department: selectedRequest.department,
            position: selectedRequest.position,
            contact_number: selectedRequest.contact_number,
            purpose: selectedRequest.purpose,
            destination: selectedRequest.destination,
            exit_date: selectedRequest.exit_date,
            exit_time: selectedRequest.exit_time,
            expected_return_time: selectedRequest.expected_return_time,
            qr_code_url: selectedRequest.qr_code_url,
            qr_number: selectedRequest.qr_number,
            approved_by: selectedRequest.approved_by || 'Admin',
            approved_at: selectedRequest.approved_at
          }}
          onClose={() => {
            setShowPrintModal(false);
            setSelectedRequest(null);
          }}
        />
      )}
    </div>
  );
}