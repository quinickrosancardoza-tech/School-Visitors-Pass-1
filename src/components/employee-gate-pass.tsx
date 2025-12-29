import { useState, useEffect } from "react";
import { Card } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Button } from "./ui/button";
import { Alert, AlertDescription } from "./ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Textarea } from "./ui/textarea";
import { Calendar, Clock, User, LogOut, FileText, Check, X, AlertCircle, Settings, QrCode as QrCodeIcon, Upload, Paperclip, Printer, UserCircle } from "lucide-react";
import QRCodeLib from "qrcode";
import { createClient } from "../utils/supabase/client";
import { projectId, publicAnonKey } from '../utils/supabase/info';
import logo from "figma:asset/3b2e29454b5de3085d58e72a621f9daaf163f265.png";
import { toast } from "sonner@2.0.3";
import { NotificationBadge } from "./notification-badge";
import { PrintGatePassModal } from "./print-gate-pass-modal";
import { ProfilePage } from "./profile-page";
import { ExpirationStatusBadge } from "./expiration-status-badge";
import { passExpirationService } from "../utils/pass-expiration";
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
  office_head_email?: string;
}

interface GatePassRequest {
  id: string;
  employee_email: string;
  employee_name: string;
  department: string;
  purpose: string;
  destination: string;
  exit_date: string;
  exit_time: string;
  expected_return_time: string;
  status: "pending" | "approved" | "rejected";
  office_head_notes?: string;
  qr_code_url?: string;
  created_at: string;
  approved_at?: string;
}

interface EmployeeGatePassProps {
  employeeData: EmployeeData;
  onLogout: () => void;
}

export function EmployeeGatePass({ employeeData, onLogout }: EmployeeGatePassProps) {
  const [activeTab, setActiveTab] = useState<"new" | "history">("new");
  const [purpose, setPurpose] = useState("");
  const [otherPurpose, setOtherPurpose] = useState("");
  const [destination, setDestination] = useState("");
  const [exitDate, setExitDate] = useState(new Date().toISOString().split('T')[0]);
  const [exitTime, setExitTime] = useState(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }));
  const [expectedReturnTime, setExpectedReturnTime] = useState("");
  const [detailedPurpose, setDetailedPurpose] = useState("");
  const [proofDocuments, setProofDocuments] = useState<FileList | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [requests, setRequests] = useState<GatePassRequest[]>([]);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<GatePassRequest | null>(null);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  useEffect(() => {
    if (activeTab === "history") {
      loadRequests();
    }
  }, [activeTab]);

  const loadRequests = async () => {
    setLoadingRequests(true);
    try {
      // Load from localStorage instead of server
      const storedRequests = localStorage.getItem('gate_pass_requests');
      
      if (storedRequests) {
        const allRequests = JSON.parse(storedRequests);
        // Filter only requests from this employee
        const employeeRequests = allRequests.filter((req: GatePassRequest) => 
          req.employee_email === employeeData.email && req.is_office_head === false
        );
        setRequests(employeeRequests);
      } else {
        setRequests([]);
      }
    } catch (err) {
      console.error("Error:", err);
      setRequests([]);
    } finally {
      setLoadingRequests(false);
    }
  };

  const handleSubmit = async () => {
    setError("");
    setSuccess("");

    const finalPurpose = purpose === "Other" ? otherPurpose : purpose;

    if (!finalPurpose || !destination || !exitDate || !exitTime || !expectedReturnTime) {
      setError("Please fill in all required fields");
      return;
    }

    setLoading(true);

    try {
      // Generate a unique request ID
      const requestId = `GP-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      
      // Create the gate pass request object
      const gatePassRequest = {
        id: requestId,
        employee_email: employeeData.email,
        employee_name: `${employeeData.first_name} ${employeeData.last_name}`,
        employee_id: employeeData.employee_id,
        department: employeeData.department,
        position: employeeData.position,
        contact_number: employeeData.contact_number,
        purpose: finalPurpose,
        destination,
        exit_date: exitDate,
        exit_time: exitTime,
        expected_return_time: expectedReturnTime,
        detailed_purpose: detailedPurpose,
        proof_documents: proofDocuments ? Array.from(proofDocuments).map(file => file.name) : [],
        status: 'pending',
        created_at: new Date().toISOString(),
        is_office_head: false
      };

      // Save to localStorage (simulating backend storage)
      const existingRequests = JSON.parse(localStorage.getItem('gate_pass_requests') || '[]');
      existingRequests.push(gatePassRequest);
      localStorage.setItem('gate_pass_requests', JSON.stringify(existingRequests));

      // Notify office head about the new request
      await notificationService.notifyOfficeHeadNewRequest(
        employeeData.office_head_email || 'officehead@initaocollege.edu',
        `${employeeData.first_name} ${employeeData.last_name}`,
        employeeData.employee_id,
        finalPurpose,
        exitDate,
        exitTime,
        expectedReturnTime
      );

      // Simulate successful submission
      setSuccess("Gate pass request submitted successfully! Awaiting approval from your office head.");
      toast.success("✅ Request Submitted!", {
        description: `Your gate pass request has been submitted. You'll receive approval/rejection via email at ${employeeData.email}${employeeData.contact_number ? ` and SMS at ${employeeData.contact_number}` : ''}.`,
        duration: 6000,
      });
      
      // Reset form
      setPurpose("");
      setOtherPurpose("");
      setDestination("");
      setExitDate(new Date().toISOString().split('T')[0]);
      setExitTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }));
      setExpectedReturnTime("");
      setDetailedPurpose("");
      setProofDocuments(null);
      
    } catch (err) {
      console.error("Error submitting request:", err);
      setError("An error occurred. Please try again.");
      toast.error("❌ Submission Error", {
        description: "Failed to submit request. Please try again.",
        duration: 4000,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setPurpose("");
    setOtherPurpose("");
    setDestination("");
    setExitDate(new Date().toISOString().split('T')[0]);
    setExitTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }));
    setExpectedReturnTime("");
    setDetailedPurpose("");
    setProofDocuments(null);
    setError("");
    setSuccess("");
  };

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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
        return <Check className="w-4 h-4" />;
      case "rejected":
        return <X className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100">
      {/* Header */}
      <header className="bg-white shadow-md">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <img src={logo} alt="Initao College Logo" className="w-12 h-12" />
              <div>
                <h1 className="text-xl text-orange-600">Initao College</h1>
                <p className="text-xs text-gray-600">Employee Gate Pass System</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <NotificationBadge userEmail={employeeData.email} />
              <div className="text-right">
                <p className="text-sm">{employeeData.first_name} {employeeData.last_name}</p>
                <p className="text-xs text-gray-600">{employeeData.department}</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowProfile(true)}
                className="hover:bg-orange-50"
              >
                <UserCircle className="w-5 h-5" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={onLogout}
                className="gap-2 border-red-300 text-red-600 hover:bg-red-50"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Tabs */}
          <div className="flex gap-2 mb-6">
            <Button
              onClick={() => setActiveTab("new")}
              variant={activeTab === "new" ? "default" : "outline"}
              className={activeTab === "new" ? "bg-orange-600 hover:bg-orange-700" : ""}
            >
              <FileText className="w-4 h-4 mr-2" />
              New Request
            </Button>
            <Button
              onClick={() => setActiveTab("history")}
              variant={activeTab === "history" ? "default" : "outline"}
              className={activeTab === "history" ? "bg-orange-600 hover:bg-orange-700" : ""}
            >
              <Clock className="w-4 h-4 mr-2" />
              Request History
            </Button>
          </div>

          {/* New Request Form */}
          {activeTab === "new" && (
            <Card className="bg-white p-6 shadow-lg">
              <h2 className="text-2xl text-gray-900 mb-6">Submit Gate Pass Request</h2>

              {/* Notification Info Box */}
              <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div className="text-sm text-blue-900">
                    <p className="font-semibold mb-1">📧 Email & SMS Notifications</p>
                    <p>Once your office head approves or rejects your gate pass request, you'll receive instant notifications via:</p>
                    <ul className="list-disc list-inside ml-2 mt-2 space-y-1">
                      <li>Email: {employeeData.email}</li>
                      {employeeData.contact_number && <li>SMS: {employeeData.contact_number}</li>}
                    </ul>
                    {employeeData.contact_number && (
                      <p className="mt-2 text-xs">Your approved QR pass will be sent to both channels.</p>
                    )}
                  </div>
                </div>
              </div>

              {error && (
                <Alert className="mb-6 bg-red-50 border-red-200">
                  <AlertCircle className="h-4 w-4 text-red-600" />
                  <AlertDescription className="text-red-800">{error}</AlertDescription>
                </Alert>
              )}

              {success && (
                <Alert className="mb-6 bg-green-50 border-green-200">
                  <Check className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-800">{success}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Basic Information</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Last Name</Label>
                    <Input value={employeeData.last_name} disabled className="bg-gray-50" />
                  </div>
                  <div className="space-y-2">
                    <Label>First Name</Label>
                    <Input value={employeeData.first_name} disabled className="bg-gray-50" />
                  </div>
                  <div className="space-y-2">
                    <Label>Employee ID</Label>
                    <Input value={employeeData.employee_id} disabled className="bg-gray-50" />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Department</Label>
                    <Input value={employeeData.department} disabled className="bg-gray-50" />
                  </div>
                  <div className="space-y-2">
                    <Label>Position</Label>
                    <Input value={employeeData.position} disabled className="bg-gray-50" />
                  </div>
                  <div className="space-y-2">
                    <Label>Contact Number</Label>
                    <Input value={employeeData.contact_number} disabled className="bg-gray-50" />
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-200">
                  <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-4">Gate Pass Details</h3>
                  
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="purpose">Purpose of Going Out *</Label>
                      <Select value={purpose} onValueChange={setPurpose}>
                        <SelectTrigger className="border-gray-300 focus:border-orange-500 focus:ring-orange-500">
                          <SelectValue placeholder="Select purpose" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Official Business">Official Business</SelectItem>
                          <SelectItem value="Bank Transaction">Bank Transaction</SelectItem>
                          <SelectItem value="Medical Appointment">Medical Appointment</SelectItem>
                          <SelectItem value="Personal Emergency">Personal Emergency</SelectItem>
                          <SelectItem value="Government Office">Government Office</SelectItem>
                          <SelectItem value="Meal Break">Meal Break</SelectItem>
                          <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {purpose === "Other" && (
                      <div className="space-y-2">
                        <Label htmlFor="otherPurpose">Please Specify *</Label>
                        <Textarea
                          id="otherPurpose"
                          placeholder="Describe your purpose"
                          value={otherPurpose}
                          onChange={(e) => setOtherPurpose(e.target.value)}
                          className="border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                          rows={3}
                        />
                      </div>
                    )}

                    <div className="space-y-2">
                      <Label htmlFor="destination">Destination *</Label>
                      <Input
                        id="destination"
                        placeholder="Where are you going?"
                        value={destination}
                        onChange={(e) => setDestination(e.target.value)}
                        className="border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="exitDate">Exit Date *</Label>
                        <Input
                          id="exitDate"
                          type="date"
                          value={exitDate}
                          onChange={(e) => setExitDate(e.target.value)}
                          className="border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="exitTime">Exit Time *</Label>
                        <Input
                          id="exitTime"
                          type="time"
                          value={exitTime}
                          onChange={(e) => setExitTime(e.target.value)}
                          className="border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="returnTime">Expected Return *</Label>
                        <Input
                          id="returnTime"
                          type="time"
                          value={expectedReturnTime}
                          onChange={(e) => setExpectedReturnTime(e.target.value)}
                          className="border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="detailedPurpose">Detailed Purpose</Label>
                      <Textarea
                        id="detailedPurpose"
                        placeholder="Provide more details about your purpose"
                        value={detailedPurpose}
                        onChange={(e) => setDetailedPurpose(e.target.value)}
                        className="border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                        rows={3}
                      />
                      <p className="text-xs text-gray-500">Include specifics about meetings, appointments, or business to be conducted</p>
                    </div>

                    <div className="pt-4 border-t border-gray-200">
                      <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-4">Supporting Documentation</h3>
                      
                      <div className="space-y-2">
                        <Label htmlFor="proofDocuments">Proof Documents (Optional)</Label>
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-orange-500 transition-colors">
                          <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                          <Input
                            id="proofDocuments"
                            type="file"
                            multiple
                            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                            onChange={(e) => setProofDocuments(e.target.files)}
                            className="hidden"
                          />
                          <label htmlFor="proofDocuments" className="cursor-pointer">
                            <p className="text-sm text-gray-600 mb-1">Click to upload supporting documents</p>
                            <p className="text-xs text-gray-500">PDF, DOC, DOCX, JPG, PNG (max 10MB each)</p>
                          </label>
                        </div>
                        {proofDocuments && proofDocuments.length > 0 && (
                          <div className="mt-3 space-y-2">
                            <p className="text-xs text-gray-600">Selected files:</p>
                            {Array.from(proofDocuments).map((file, index) => (
                              <div key={index} className="flex items-center gap-2 text-sm bg-orange-50 p-2 rounded">
                                <Paperclip className="w-4 h-4 text-orange-600" />
                                <span className="flex-1">{file.name}</span>
                                <span className="text-xs text-gray-500">{(file.size / 1024).toFixed(1)} KB</span>
                              </div>
                            ))}
                          </div>
                        )}
                        <p className="text-xs text-gray-500 mt-2">
                          Upload documents such as: meeting invitations, appointment confirmations, official memos, approval letters, or any relevant proof of your intended activity
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-3 pt-4">
                      <Button
                        onClick={handleSubmit}
                        disabled={loading}
                        className="flex-1 bg-orange-600 hover:bg-orange-700"
                      >
                        {loading ? "Submitting..." : "Submit Request"}
                      </Button>
                      <Button
                        onClick={handleReset}
                        variant="outline"
                        className="flex-1 border-orange-600 text-orange-600 hover:bg-orange-50"
                      >
                        Reset Form
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          )}

          {/* Request History */}
          {activeTab === "history" && (
            <div className="space-y-4">
              {loadingRequests ? (
                <Card className="bg-white p-8 text-center">
                  <p className="text-gray-600">Loading requests...</p>
                </Card>
              ) : requests.length === 0 ? (
                <Card className="bg-white p-8 text-center">
                  <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600">No gate pass requests found</p>
                  <p className="text-sm text-gray-500 mt-2">Submit your first request to see it here</p>
                </Card>
              ) : (
                requests.map((request) => (
                  <Card key={request.id} className="bg-white p-6 shadow-lg">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg">{request.purpose}</h3>
                          <span className={`px-3 py-1 rounded-full text-xs flex items-center gap-1 ${getStatusColor(request.status)}`}>
                            {getStatusIcon(request.status)}
                            {request.status.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600">Destination: {request.destination}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4 text-sm mb-4">
                      <div>
                        <p className="text-gray-500">Exit Date & Time</p>
                        <p>{request.exit_date} at {request.exit_time}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Expected Return</p>
                        <p>{request.expected_return_time}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Submitted</p>
                        <p>{new Date(request.created_at).toLocaleDateString()}</p>
                      </div>
                    </div>

                    {request.office_head_notes && (
                      <div className="bg-gray-50 rounded p-3 mb-4">
                        <p className="text-xs text-gray-600 mb-1">Office Head Notes:</p>
                        <p className="text-sm">{request.office_head_notes}</p>
                      </div>
                    )}

                    {request.status === "approved" && request.qr_code_url && (
                      <div className="border-t pt-4">
                        <div className="flex items-center gap-4">
                          <img src={request.qr_code_url} alt="Gate Pass QR Code" className="w-32 h-32 border rounded" />
                          <div>
                            <p className="text-sm text-gray-600 mb-2">
                              <QrCodeIcon className="w-4 h-4 inline mr-1" />
                              Present this QR code at the security gate
                            </p>
                            <Button size="sm" className="bg-orange-600 hover:bg-orange-700" onClick={() => { setSelectedRequest(request); setShowPrintModal(true); }}>
                              Print Gate Pass
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}
                  </Card>
                ))
              )}
            </div>
          )}
        </div>
      </main>

      {/* Print Gate Pass Modal */}
      {showPrintModal && selectedRequest && (
        <PrintGatePassModal
          passData={{
            id: selectedRequest.id,
            type: 'employee',
            name: selectedRequest.employee_name,
            purpose: selectedRequest.purpose,
            destination: selectedRequest.destination,
            exit_date: selectedRequest.exit_date,
            exit_time: selectedRequest.exit_time,
            expected_return_time: selectedRequest.expected_return_time,
            qr_code_url: selectedRequest.qr_code_url,
            department: selectedRequest.department,
            approved_at: selectedRequest.approved_at
          }}
          onClose={() => {
            setShowPrintModal(false);
            setSelectedRequest(null);
          }}
        />
      )}

      {/* Profile Page Modal */}
      {showProfile && (
        <ProfilePage
          userData={{
            first_name: employeeData.first_name,
            last_name: employeeData.last_name,
            position: employeeData.position,
            email: employeeData.email,
            contact_number: employeeData.contact_number,
            employee_id: employeeData.employee_id,
            department: employeeData.department
          }}
          userRole="employee"
          onClose={() => setShowProfile(false)}
          onUpdate={(updatedData) => {
            // Handle profile update
            console.log('Profile updated:', updatedData);
            setShowProfile(false);
          }}
        />
      )}
    </div>
  );
}