import { OfficeHeadGatePassRequest } from "./office-head-gate-pass-request";
import { useState, useEffect } from "react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Alert, AlertDescription } from "./ui/alert";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";
import { Badge } from "./ui/badge";
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  FileText, 
  User, 
  MapPin, 
  Calendar,
  AlertCircle,
  Filter,
  Plus
} from "lucide-react";
import { projectId } from "../utils/supabase/info";
import logo from "figma:asset/3b2e29454b5de3085d58e72a621f9daaf163f265.png";
import { toast } from "sonner@2.0.3";
import QRCodeLib from "qrcode";
import { notificationService } from "../utils/notification-system";

interface EmployeeData {
  email: string;
  first_name: string;
  last_name: string;
  employee_id: string;
  department: string;
  position: string;
  contact_number: string;
  is_office_head: boolean;
  accessToken: string;
}

interface GatePassRequest {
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
  status: "pending" | "approved" | "rejected";
  office_head_notes?: string;
  created_at: string;
  approved_at?: string;
  approved_by?: string;
  is_office_head?: boolean;
  qr_code_url?: string;
  qr_number?: string;
}

interface OfficeHeadDashboardProps {
  employeeData: EmployeeData;
}

export function OfficeHeadDashboard({ employeeData }: OfficeHeadDashboardProps) {
  const [requests, setRequests] = useState<GatePassRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<"all" | "pending" | "approved" | "rejected">("pending");
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [notes, setNotes] = useState<{ [key: string]: string }>({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showGatePassModal, setShowGatePassModal] = useState(false);

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    setLoading(true);
    setError("");
    
    try {
      // Load gate pass requests from localStorage
      const allRequests = JSON.parse(localStorage.getItem('gate_pass_requests') || '[]');
      
      // Filter requests for this department and exclude office head requests
      const departmentRequests = allRequests.filter((req: GatePassRequest) => 
        req.department === employeeData.department && !req.is_office_head
      );
      
      setRequests(departmentRequests);
    } catch (err) {
      console.error("Error loading requests:", err);
      setError("An error occurred while loading requests");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (requestId: string) => {
    setProcessingId(requestId);
    setError("");
    setSuccess("");

    try {
      // Generate QR code for the approved gate pass
      const qrData = {
        id: requestId,
        type: 'employee_gate_pass',
        approved_at: new Date().toISOString()
      };
      
      // Generate unique QR number (6-digit code) in format GP-######
      const qrNumber = `GP-${Date.now().toString().slice(-6)}`;
      
      const qrCodeUrl = await QRCodeLib.toDataURL(JSON.stringify({ ...qrData, qrNumber }), {
        width: 200,
        margin: 1,
        errorCorrectionLevel: 'M',
        color: {
          dark: '#FF6B00',
          light: '#FFFFFF'
        }
      });

      // Update the request in localStorage
      const allRequests = JSON.parse(localStorage.getItem('gate_pass_requests') || '[]');
      const updatedRequests = allRequests.map((req: GatePassRequest) => {
        if (req.id === requestId) {
          return {
            ...req,
            status: 'approved',
            office_head_notes: notes[requestId] || "",
            approved_by: `${employeeData.first_name} ${employeeData.last_name}`,
            approved_at: new Date().toISOString(),
            qr_code_url: qrCodeUrl,
            qr_number: qrNumber
          };
        }
        return req;
      });
      
      localStorage.setItem('gate_pass_requests', JSON.stringify(updatedRequests));
      
      // Get the approved request details for notification
      const approvedRequest = updatedRequests.find((req: GatePassRequest) => req.id === requestId);
      
      // Send notification to employee
      if (approvedRequest) {
        await notificationService.notifyEmployeeApproved(
          approvedRequest.employee_email,
          approvedRequest.contact_number,
          approvedRequest.employee_name,
          `${employeeData.first_name} ${employeeData.last_name}`,
          approvedRequest.purpose,
          qrCodeUrl
        );
      }
      
      const successMsg = "Gate pass request approved successfully! 📧 Email notification with QR code sent to employee.";
      setSuccess(successMsg);
      toast.success("✅ Gate Pass Approved!", {
        description: successMsg,
        duration: 5000,
      });
      setNotes({ ...notes, [requestId]: "" });
      loadRequests();
    } catch (err) {
      console.error("Error approving request:", err);
      const errorMsg = "An error occurred while approving the request";
      setError(errorMsg);
      toast.error("❌ Approval Error", {
        description: errorMsg,
        duration: 4000,
      });
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (requestId: string) => {
    if (!notes[requestId]?.trim()) {
      const errorMsg = "Please provide a reason for rejection";
      setError(errorMsg);
      toast.error("⚠️ Reason Required", {
        description: errorMsg,
        duration: 3000,
      });
      return;
    }

    setProcessingId(requestId);
    setError("");
    setSuccess("");

    try {
      // Update the request in localStorage
      const allRequests = JSON.parse(localStorage.getItem('gate_pass_requests') || '[]');
      const updatedRequests = allRequests.map((req: GatePassRequest) => {
        if (req.id === requestId) {
          return {
            ...req,
            status: 'rejected',
            office_head_notes: notes[requestId],
            approved_by: `${employeeData.first_name} ${employeeData.last_name}`,
            approved_at: new Date().toISOString()
          };
        }
        return req;
      });
      
      localStorage.setItem('gate_pass_requests', JSON.stringify(updatedRequests));
      
      // Get the rejected request details for notification
      const rejectedRequest = updatedRequests.find((req: GatePassRequest) => req.id === requestId);
      
      // Send notification to employee
      if (rejectedRequest) {
        await notificationService.notifyEmployeeRejected(
          rejectedRequest.employee_email,
          rejectedRequest.contact_number,
          rejectedRequest.employee_name,
          `${employeeData.first_name} ${employeeData.last_name}`,
          notes[requestId]
        );
      }
      
      const successMsg = "Gate pass request rejected. 📧 Email notification sent to employee.";
      setSuccess(successMsg);
      toast.success("🚫 Gate Pass Rejected", {
        description: successMsg,
        duration: 5000,
      });
      setNotes({ ...notes, [requestId]: "" });
      loadRequests();
    } catch (err) {
      console.error("Error rejecting request:", err);
      const errorMsg = "An error occurred while rejecting the request";
      setError(errorMsg);
      toast.error("❌ Rejection Error", {
        description: errorMsg,
        duration: 4000,
      });
    } finally {
      setProcessingId(null);
    }
  };

  const filteredRequests = requests.filter(req => {
    if (filterStatus === "all") return true;
    return req.status === filterStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      default:
        return "bg-yellow-100 text-yellow-800";
    }
  };

  const pendingCount = requests.filter(r => r.status === "pending").length;
  const approvedCount = requests.filter(r => r.status === "approved").length;
  const rejectedCount = requests.filter(r => r.status === "rejected").length;

  if (showGatePassModal) {
    return <OfficeHeadGatePassRequest employeeData={employeeData} onBack={() => setShowGatePassModal(false)} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <Card className="bg-white p-6 shadow-lg mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <img src={logo} alt="Initao College Logo" className="w-16 h-16" />
              <div>
                <h1 className="text-2xl text-orange-600">Office Head Dashboard</h1>
                <p className="text-sm text-gray-600">{employeeData.department}</p>
                <p className="text-xs text-gray-500">{employeeData.first_name} {employeeData.last_name} - {employeeData.position}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button 
                onClick={() => setShowGatePassModal(true)} 
                className="bg-blue-600 hover:bg-blue-700 gap-2"
              >
                <Plus className="w-4 h-4" />
                Request Gate Pass
              </Button>
              <Button onClick={loadRequests} variant="outline" size="sm">
                Refresh
              </Button>
            </div>
          </div>
        </Card>

        {/* Info Alert for Office Heads */}
        <Alert className="mb-6 bg-blue-50 border-blue-200">
          <AlertCircle className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-blue-800">
            <strong>Office Head Gate Pass:</strong> Your gate pass requests will be sent to the Admin for approval. Click "Request Gate Pass" above to submit a new request.
          </AlertDescription>
        </Alert>

        {/* Stats Cards */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <Card className="bg-yellow-50 border-yellow-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-yellow-700">Pending Requests</p>
                <p className="text-3xl text-yellow-900">{pendingCount}</p>
              </div>
              <Clock className="w-10 h-10 text-yellow-600" />
            </div>
          </Card>
          <Card className="bg-green-50 border-green-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-700">Approved</p>
                <p className="text-3xl text-green-900">{approvedCount}</p>
              </div>
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
          </Card>
          <Card className="bg-red-50 border-red-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-red-700">Rejected</p>
                <p className="text-3xl text-red-900">{rejectedCount}</p>
              </div>
              <XCircle className="w-10 h-10 text-red-600" />
            </div>
          </Card>
        </div>

        {/* Alerts */}
        {error && (
          <Alert className="mb-4 bg-red-50 border-red-200">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-800">{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert className="mb-4 bg-green-50 border-green-200">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">{success}</AlertDescription>
          </Alert>
        )}

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6">
          <Button
            onClick={() => setFilterStatus("all")}
            variant={filterStatus === "all" ? "default" : "outline"}
            className={filterStatus === "all" ? "bg-orange-600 hover:bg-orange-700" : ""}
          >
            All ({requests.length})
          </Button>
          <Button
            onClick={() => setFilterStatus("pending")}
            variant={filterStatus === "pending" ? "default" : "outline"}
            className={filterStatus === "pending" ? "bg-orange-600 hover:bg-orange-700" : ""}
          >
            Pending ({pendingCount})
          </Button>
          <Button
            onClick={() => setFilterStatus("approved")}
            variant={filterStatus === "approved" ? "default" : "outline"}
            className={filterStatus === "approved" ? "bg-orange-600 hover:bg-orange-700" : ""}
          >
            Approved ({approvedCount})
          </Button>
          <Button
            onClick={() => setFilterStatus("rejected")}
            variant={filterStatus === "rejected" ? "default" : "outline"}
            className={filterStatus === "rejected" ? "bg-orange-600 hover:bg-orange-700" : ""}
          >
            Rejected ({rejectedCount})
          </Button>
        </div>

        {/* Requests List */}
        <div className="space-y-4">
          {loading ? (
            <Card className="bg-white p-8 text-center">
              <div className="w-12 h-12 border-4 border-orange-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">Loading requests...</p>
            </Card>
          ) : filteredRequests.length === 0 ? (
            <Card className="bg-white p-8 text-center">
              <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600">No {filterStatus !== "all" ? filterStatus : ""} requests found</p>
            </Card>
          ) : (
            filteredRequests.map((request) => (
              <Card key={request.id} className="bg-white p-6 shadow-lg">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg">{request.employee_name}</h3>
                      <Badge className={getStatusColor(request.status)}>
                        {request.status.toUpperCase()}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
                      <p><User className="w-4 h-4 inline mr-1" />ID: {request.employee_id}</p>
                      <p><FileText className="w-4 h-4 inline mr-1" />{request.position}</p>
                      <p><MapPin className="w-4 h-4 inline mr-1" />{request.department}</p>
                      <p>📞 {request.contact_number}</p>
                    </div>
                  </div>
                  <div className="text-right text-sm text-gray-500">
                    <p>Submitted</p>
                    <p>{new Date(request.created_at).toLocaleString()}</p>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4 mb-4">
                  <div className="grid grid-cols-2 gap-4 mb-3">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Purpose</p>
                      <p className="text-sm">{request.purpose}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Destination</p>
                      <p className="text-sm">{request.destination}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Exit Date</p>
                      <p className="text-sm">{request.exit_date}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Exit Time</p>
                      <p className="text-sm">{request.exit_time}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Expected Return</p>
                      <p className="text-sm">{request.expected_return_time}</p>
                    </div>
                  </div>
                </div>

                {request.status === "pending" ? (
                  <div className="space-y-3">
                    <div>
                      <Label htmlFor={`notes-${request.id}`}>Notes (Optional for approval, Required for rejection)</Label>
                      <Textarea
                        id={`notes-${request.id}`}
                        placeholder="Add your notes or reason for rejection..."
                        value={notes[request.id] || ""}
                        onChange={(e) => setNotes({ ...notes, [request.id]: e.target.value })}
                        className="mt-1"
                        rows={2}
                      />
                    </div>
                    <div className="flex gap-3">
                      <Button
                        onClick={() => handleApprove(request.id)}
                        disabled={processingId === request.id}
                        className="flex-1 bg-green-600 hover:bg-green-700 gap-2"
                      >
                        <CheckCircle className="w-4 h-4" />
                        {processingId === request.id ? "Processing..." : "Approve"}
                      </Button>
                      <Button
                        onClick={() => handleReject(request.id)}
                        disabled={processingId === request.id}
                        variant="destructive"
                        className="flex-1 gap-2"
                      >
                        <XCircle className="w-4 h-4" />
                        {processingId === request.id ? "Processing..." : "Reject"}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    {request.office_head_notes && (
                      <div className="bg-blue-50 border-l-4 border-blue-600 p-3">
                        <p className="text-xs text-blue-700 mb-1">Office Head Notes:</p>
                        <p className="text-sm text-blue-900">{request.office_head_notes}</p>
                      </div>
                    )}
                    {request.approved_by && (
                      <p className="text-xs text-gray-500 mt-2">
                        Processed by: {request.approved_by} on {request.approved_at ? new Date(request.approved_at).toLocaleString() : 'N/A'}
                      </p>
                    )}
                  </>
                )}
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}