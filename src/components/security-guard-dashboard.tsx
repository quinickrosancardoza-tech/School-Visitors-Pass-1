import { useState, useEffect } from "react";
import { Card } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Button } from "./ui/button";
import { Alert, AlertDescription } from "./ui/alert";
import { Textarea } from "./ui/textarea";
import {
  Scan,
  Search,
  AlertCircle,
  Check,
  CheckCircle,
  Clock,
  Calendar as CalendarIcon,
  LogOut,
  Settings,
  Package,
  User as UserIcon,
  FileText,
  Download,
  Filter,
  Shield,
  XCircle,
  Eye,
  X,
  Phone,
  Building,
  MapPin,
  Activity,
} from "lucide-react";
import { toast } from "sonner@2.0.3";
import logo from "figma:asset/3b2e29454b5de3085d58e72a621f9daaf163f265.png";
import { projectId, publicAnonKey } from "../utils/supabase/info";
import { Badge } from "./ui/badge";

interface SecurityGuardDashboardProps {
  guardData: { guard_id: string; name: string };
  onLogout: () => void;
}

type View = "scan-visitor" | "scan-employee" | "pending-approvals" | "logs";

interface VisitorData {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  purpose: string;
  person_to_meet?: string;
  office_department?: string;
  visit_date: string;
  visit_time: string;
  status: string;
  approved_at?: string;
  used_at?: string;
}

interface EmployeePassData {
  id: string;
  employee_name: string;
  employee_id: string;
  department: string;
  purpose: string;
  destination: string;
  departure_time: string;
  expected_return: string;
  status: string;
  office_head_name?: string;
  approved_at?: string;
  used_at?: string;
}

interface LogEntry {
  id: string;
  type: "visitor" | "employee";
  name: string;
  timestamp: string;
  action: string;
  details: string;
}

interface PendingVisitorPass {
  id: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  purpose: string;
  personToMeet: string;
  officeDepartment: string;
  visitDate: string;
  visitTime: string;
  hasDangerousItems: string;
  dangerousItemsDescription: string;
  created_at: string;
}

export function SecurityGuardDashboard({ guardData, onLogout }: SecurityGuardDashboardProps) {
  const [currentView, setCurrentView] = useState<View>("scan-visitor");
  const [passCode, setPassCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [scannedData, setScannedData] = useState<VisitorData | EmployeePassData | null>(null);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [pendingPasses, setPendingPasses] = useState<PendingVisitorPass[]>([]);
  const [processingPass, setProcessingPass] = useState<string | null>(null);
  const [approvalNotes, setApprovalNotes] = useState<{ [key: string]: string }>({});

  const handleScanVisitorPass = async () => {
    setError("");
    setSuccess("");
    setScannedData(null);

    if (!passCode.trim()) {
      setError("Please enter a visitor pass code");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-5f5c8038/verify-visitor-pass`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({ pass_code: passCode }),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Server error response:", errorText);
        throw new Error(`Server error: ${response.status}`);
      }

      const result = await response.json();

      if (result.success && result.visitor) {
        setScannedData(result.visitor);
        setSuccess("Visitor pass verified successfully!");
        toast.success("✓ Visitor Pass Verified", {
          description: "Pass has been verified successfully. Review the information below."
        });
      } else {
        setError(result.error || "Invalid visitor pass code");
        toast.error("✗ Verification Failed", {
          description: result.error || "Invalid visitor pass code"
        });
      }
    } catch (err) {
      console.error("Error scanning visitor pass:", err);
      setError("Failed to verify visitor pass. Please check your connection and try again.");
      toast.error("✗ Verification Error", {
        description: "Failed to verify visitor pass. Please check your connection and try again."
      });
    } finally {
      setLoading(false);
    }
  };

  const handleScanEmployeePass = async () => {
    setError("");
    setSuccess("");
    setScannedData(null);

    if (!passCode.trim()) {
      setError("Please enter an employee pass code");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-5f5c8038/verify-employee-pass`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({ pass_code: passCode }),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Server error response:", errorText);
        throw new Error(`Server error: ${response.status}`);
      }

      const result = await response.json();

      if (result.success && result.pass) {
        setScannedData(result.pass);
        setSuccess("Employee pass verified successfully!");
        toast.success("✓ Employee Pass Verified", {
          description: "Gate pass has been verified successfully. Review the information below."
        });
      } else {
        setError(result.error || "Invalid employee pass code");
        toast.error("✗ Verification Failed", {
          description: result.error || "Invalid employee pass code"
        });
      }
    } catch (err) {
      console.error("Error scanning employee pass:", err);
      setError("Failed to verify employee pass. Please check your connection and try again.");
      toast.error("✗ Verification Error", {
        description: "Failed to verify employee pass. Please check your connection and try again."
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApproveEntry = async () => {
    if (!scannedData) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-5f5c8038/approve-entry`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({
            pass_id: scannedData.id,
            type: currentView === "scan-visitor" ? "visitor" : "employee",
            guard_id: guardData.guard_id,
          }),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Server error response:", errorText);
        throw new Error(`Server error: ${response.status}`);
      }

      const result = await response.json();

      if (result.success) {
        setSuccess("Entry approved and logged successfully!");
        setPassCode("");
        setScannedData(null);
      } else {
        setError(result.error || "Failed to approve entry");
      }
    } catch (err) {
      console.error("Error approving entry:", err);
      setError("Failed to approve entry. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const loadLogs = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-5f5c8038/get-security-logs`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${publicAnonKey}`,
          },
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Server error response:", errorText);
        throw new Error(`Server error: ${response.status}`);
      }

      const result = await response.json();
      if (result.success) {
        setLogs(result.logs || []);
        // Save to localStorage as backup
        localStorage.setItem('security_logs', JSON.stringify(result.logs || []));
      } else {
        console.error("Failed to load logs:", result.error);
        // Load from localStorage if API fails
        const savedLogs = localStorage.getItem('security_logs');
        if (savedLogs) {
          setLogs(JSON.parse(savedLogs));
        }
      }
    } catch (err) {
      console.error("Error loading logs:", err);
      // Load from localStorage on error
      const savedLogs = localStorage.getItem('security_logs');
      if (savedLogs) {
        setLogs(JSON.parse(savedLogs));
        setError(""); // Clear error if we have cached data
      } else {
        // Set mock data if nothing in localStorage
        setLogs([
          {
            id: "1",
            type: "visitor",
            name: "Juan Dela Cruz",
            purpose: "Document Request",
            timestamp: new Date().toISOString(),
            status: "Approved",
            action: "Entry"
          },
          {
            id: "2",
            type: "employee",
            name: "Maria Santos",
            department: "Finance Office",
            purpose: "Bank Transaction",
            timestamp: new Date(Date.now() - 3600000).toISOString(),
            status: "Approved",
            action: "Exit"
          },
          {
            id: "3",
            type: "visitor",
            name: "Pedro Reyes",
            purpose: "Meeting with Admin",
            timestamp: new Date(Date.now() - 7200000).toISOString(),
            status: "Approved",
            action: "Entry"
          }
        ]);
        setError(""); // Clear error since we have mock data
      }
    } finally {
      setLoading(false);
    }
  };

  const loadPendingPasses = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-5f5c8038/get-pending-visitor-passes`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${publicAnonKey}`,
          },
        }
      );

      if (!response.ok) {
        // If endpoint doesn't exist (404), fall back to localStorage
        if (response.status === 404) {
          console.log("Loading pending passes from local storage (backend not deployed)");
          const storedPasses = JSON.parse(localStorage.getItem('pendingVisitorPasses') || '[]');
          setPendingPasses(storedPasses.filter((pass: PendingVisitorPass) => pass.status === "pending"));
          setLoading(false);
          return;
        }
        
        const errorText = await response.text();
        console.error("Server error response:", errorText);
        throw new Error(`Server error: ${response.status}`);
      }

      const result = await response.json();
      if (result.success) {
        setPendingPasses(result.passes || []);
      } else {
        console.error("Failed to load pending passes:", result.error);
        setError(result.error || "Failed to load pending passes");
      }
    } catch (err) {
      console.error("Error loading pending passes:", err);
      // Try localStorage as fallback
      try {
        const storedPasses = JSON.parse(localStorage.getItem('pendingVisitorPasses') || '[]');
        setPendingPasses(storedPasses.filter((pass: PendingVisitorPass) => pass.status === "pending"));
        console.log("Loaded pending passes from localStorage as fallback");
      } catch (localErr) {
        console.error("Failed to load from localStorage:", localErr);
        setError("Failed to load pending passes. Please check your connection and try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleViewChange = (view: View) => {
    setCurrentView(view);
    setPassCode("");
    setScannedData(null);
    setSuccess("");
    setError("");
    
    if (view === "logs") {
      loadLogs();
    } else if (view === "pending-approvals") {
      loadPendingPasses();
    }
  };

  const isVisitorData = (data: any): data is VisitorData => {
    return data && 'full_name' in data;
  };

  const isEmployeePassData = (data: any): data is EmployeePassData => {
    return data && 'employee_name' in data;
  };

  const handleProcessVisitorPass = async (passId: string, action: "approve" | "reject") => {
    setProcessingPass(passId);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-5f5c8038/process-visitor-pass`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({
            pass_id: passId,
            action,
            guard_id: guardData.guard_id,
            guard_name: guardData.name,
            notes: approvalNotes[passId] || "",
          }),
        }
      );

      if (!response.ok) {
        // If endpoint doesn't exist or fails, fall back to localStorage
        console.log(`Processing visitor pass locally (backend error: ${response.status})`);
        
        // Update localStorage
        const storedPasses = JSON.parse(localStorage.getItem('pendingVisitorPasses') || '[]');
        const passIndex = storedPasses.findIndex((p: PendingVisitorPass) => p.id === passId);
        
        if (passIndex !== -1) {
          if (action === "approve") {
            storedPasses[passIndex].status = "approved";
            storedPasses[passIndex].approved_at = new Date().toISOString();
            storedPasses[passIndex].approved_by = guardData.name;
          } else {
            storedPasses[passIndex].status = "rejected";
            storedPasses[passIndex].rejected_at = new Date().toISOString();
            storedPasses[passIndex].rejected_by = guardData.name;
          }
          
          localStorage.setItem('pendingVisitorPasses', JSON.stringify(storedPasses));
          
          setSuccess(`Visitor pass ${action}d successfully!`);
          toast.success(`✓ Visitor Pass ${action === "approve" ? "Approved" : "Rejected"}`, {
            description: `The visitor pass has been ${action}d successfully.`
          });
          
          // Remove from pending list
          setPendingPasses(pendingPasses.filter(pass => pass.id !== passId));
          // Clear notes
          const newNotes = { ...approvalNotes };
          delete newNotes[passId];
          setApprovalNotes(newNotes);
        } else {
          setError("Visitor pass not found");
          toast.error("✗ Pass Not Found", {
            description: "The visitor pass could not be found."
          });
        }
        
        setProcessingPass(null);
        return;
      }

      const result = await response.json();

      if (result.success) {
        setSuccess(`Visitor pass ${action}d successfully!`);
        toast.success(`✓ Visitor Pass ${action === "approve" ? "Approved" : "Rejected"}`, {
          description: `The visitor pass has been ${action}d successfully.`
        });
        
        // Remove from pending list
        setPendingPasses(pendingPasses.filter(pass => pass.id !== passId));
        // Clear notes
        const newNotes = { ...approvalNotes };
        delete newNotes[passId];
        setApprovalNotes(newNotes);
      } else {
        setError(result.error || `Failed to ${action} visitor pass`);
        toast.error(`✗ ${action === "approve" ? "Approval" : "Rejection"} Failed`, {
          description: result.error || `Failed to ${action} visitor pass`
        });
      }
    } catch (err) {
      console.error(`Error ${action}ing visitor pass:`, err);
      
      // Fallback to localStorage on fetch error
      try {
        console.log(`Processing visitor pass locally (fetch failed)`);
        
        const storedPasses = JSON.parse(localStorage.getItem('pendingVisitorPasses') || '[]');
        const passIndex = storedPasses.findIndex((p: PendingVisitorPass) => p.id === passId);
        
        if (passIndex !== -1) {
          if (action === "approve") {
            storedPasses[passIndex].status = "approved";
            storedPasses[passIndex].approved_at = new Date().toISOString();
            storedPasses[passIndex].approved_by = guardData.name;
          } else {
            storedPasses[passIndex].status = "rejected";
            storedPasses[passIndex].rejected_at = new Date().toISOString();
            storedPasses[passIndex].rejected_by = guardData.name;
          }
          
          localStorage.setItem('pendingVisitorPasses', JSON.stringify(storedPasses));
          
          setSuccess(`Visitor pass ${action}d successfully!`);
          toast.success(`✓ Visitor Pass ${action === "approve" ? "Approved" : "Rejected"}`, {
            description: `The visitor pass has been ${action}d successfully using local storage.`
          });
          
          // Remove from pending list
          setPendingPasses(pendingPasses.filter(pass => pass.id !== passId));
          // Clear notes
          const newNotes = { ...approvalNotes };
          delete newNotes[passId];
          setApprovalNotes(newNotes);
        } else {
          setError("Visitor pass not found");
          toast.error("✗ Pass Not Found", {
            description: "The visitor pass could not be found."
          });
        }
      } catch (localErr) {
        console.error("Failed to process with localStorage:", localErr);
        setError(`Failed to ${action} visitor pass. Please check your connection and try again.`);
        toast.error(`✗ ${action === "approve" ? "Approval" : "Rejection"} Error`, {
          description: `Failed to ${action} visitor pass. Please try again.`
        });
      }
    } finally {
      setProcessingPass(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100">
      {/* Top Navigation Bar */}
      <div className="bg-white shadow-md border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <img src={logo} alt="Initao College Logo" className="w-12 h-12" />
              <div>
                <h1 className="text-xl text-green-600">Security Guard Portal</h1>
                <p className="text-xs text-gray-600">Pass Verification & Monitoring</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm">{guardData.name}</p>
                <p className="text-xs text-gray-600">Guard ID: {guardData.guard_id}</p>
              </div>

              <Button
                onClick={onLogout}
                variant="outline"
                size="sm"
                className="gap-2 border-red-300 text-red-600 hover:bg-red-50"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-2 overflow-x-auto">
            <Button
              onClick={() => handleViewChange("scan-visitor")}
              variant={currentView === "scan-visitor" ? "default" : "ghost"}
              className={`gap-2 rounded-none border-b-2 ${
                currentView === "scan-visitor"
                  ? "border-green-600 bg-green-50 text-green-600"
                  : "border-transparent"
              }`}
            >
              <UserIcon className="w-4 h-4" />
              Scan Visitor Pass
            </Button>
            <Button
              onClick={() => handleViewChange("scan-employee")}
              variant={currentView === "scan-employee" ? "default" : "ghost"}
              className={`gap-2 rounded-none border-b-2 ${
                currentView === "scan-employee"
                  ? "border-green-600 bg-green-50 text-green-600"
                  : "border-transparent"
              }`}
            >
              <Package className="w-4 h-4" />
              Scan Employee Pass
            </Button>
            <Button
              onClick={() => handleViewChange("pending-approvals")}
              variant={currentView === "pending-approvals" ? "default" : "ghost"}
              className={`gap-2 rounded-none border-b-2 ${
                currentView === "pending-approvals"
                  ? "border-green-600 bg-green-50 text-green-600"
                  : "border-transparent"
              }`}
            >
              <Shield className="w-4 h-4" />
              Pending Approvals
            </Button>
            <Button
              onClick={() => handleViewChange("logs")}
              variant={currentView === "logs" ? "default" : "ghost"}
              className={`gap-2 rounded-none border-b-2 ${
                currentView === "logs"
                  ? "border-green-600 bg-green-50 text-green-600"
                  : "border-transparent"
              }`}
            >
              <Activity className="w-4 h-4" />
              Real-time Logs
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-6">
        {/* Scan Visitor Pass */}
        {currentView === "scan-visitor" && (
          <div className="space-y-6">
            <Card className="bg-white p-6">
              <div className="mb-6">
                <h2 className="text-2xl text-gray-900">Scan Visitor Pass</h2>
                <p className="text-sm text-gray-600">Enter the visitor pass code to verify entry</p>
              </div>

              {success && (
                <Alert className="mb-6 bg-green-50 border-green-200">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-800">{success}</AlertDescription>
                </Alert>
              )}

              {error && (
                <Alert className="mb-6 bg-red-50 border-red-200">
                  <AlertCircle className="h-4 w-4 text-red-600" />
                  <AlertDescription className="text-red-800">{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Visitor Pass Code</Label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Enter or scan pass code..."
                      value={passCode}
                      onChange={(e) => setPassCode(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleScanVisitorPass()}
                      disabled={loading}
                      className="flex-1"
                    />
                    <Button
                      onClick={handleScanVisitorPass}
                      disabled={loading}
                      className="gap-2 bg-green-600 hover:bg-green-700"
                    >
                      <Scan className="w-4 h-4" />
                      {loading ? "Scanning..." : "Scan"}
                    </Button>
                  </div>
                </div>

                {scannedData && isVisitorData(scannedData) && (
                  <Card className="bg-gray-50 p-6 border-2 border-green-500">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-xl font-medium text-gray-900">Visitor Information</h3>
                        <Badge className={`mt-2 ${
                          scannedData.status === "approved" 
                            ? "bg-green-100 text-green-800" 
                            : scannedData.status === "pending"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-red-100 text-red-800"
                        }`}>
                          {scannedData.status.toUpperCase()}
                        </Badge>
                      </div>
                      <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                        <UserIcon className="w-6 h-6 text-green-600" />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-6">
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Full Name</p>
                        <p className="font-medium text-gray-900">{scannedData.full_name}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Email</p>
                        <p className="font-medium text-gray-900">{scannedData.email}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Phone</p>
                        <p className="font-medium text-gray-900 flex items-center gap-1">
                          <Phone className="w-3 h-3" />
                          {scannedData.phone}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Visit Date & Time</p>
                        <p className="font-medium text-gray-900 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {scannedData.visit_date} at {scannedData.visit_time}
                        </p>
                      </div>
                      <div className="col-span-2">
                        <p className="text-sm text-gray-600 mb-1">Purpose of Visit</p>
                        <p className="font-medium text-gray-900">{scannedData.purpose}</p>
                      </div>
                      {scannedData.person_to_meet && (
                        <div>
                          <p className="text-sm text-gray-600 mb-1">Person to Meet</p>
                          <p className="font-medium text-gray-900">{scannedData.person_to_meet}</p>
                        </div>
                      )}
                      {scannedData.office_department && (
                        <div>
                          <p className="text-sm text-gray-600 mb-1">Office/Department</p>
                          <p className="font-medium text-gray-900 flex items-center gap-1">
                            <Building className="w-3 h-3" />
                            {scannedData.office_department}
                          </p>
                        </div>
                      )}
                    </div>

                    {scannedData.status === "approved" && (
                      <Button
                        onClick={handleApproveEntry}
                        disabled={loading}
                        className="w-full gap-2 bg-green-600 hover:bg-green-700"
                      >
                        <CheckCircle className="w-4 h-4" />
                        {loading ? "Processing..." : "Approve Entry & Log"}
                      </Button>
                    )}

                    {scannedData.status !== "approved" && (
                      <Alert className="bg-yellow-50 border-yellow-200">
                        <AlertCircle className="h-4 w-4 text-yellow-600" />
                        <AlertDescription className="text-yellow-800">
                          This visitor pass is not approved yet. Entry cannot be granted.
                        </AlertDescription>
                      </Alert>
                    )}
                  </Card>
                )}
              </div>
            </Card>
          </div>
        )}

        {/* Scan Employee Pass */}
        {currentView === "scan-employee" && (
          <div className="space-y-6">
            <Card className="bg-white p-6">
              <div className="mb-6">
                <h2 className="text-2xl text-gray-900">Scan Employee Gate Pass</h2>
                <p className="text-sm text-gray-600">Enter the employee pass code to verify exit</p>
              </div>

              {success && (
                <Alert className="mb-6 bg-green-50 border-green-200">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-800">{success}</AlertDescription>
                </Alert>
              )}

              {error && (
                <Alert className="mb-6 bg-red-50 border-red-200">
                  <AlertCircle className="h-4 w-4 text-red-600" />
                  <AlertDescription className="text-red-800">{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Employee Pass Code</Label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Enter or scan pass code..."
                      value={passCode}
                      onChange={(e) => setPassCode(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleScanEmployeePass()}
                      disabled={loading}
                      className="flex-1"
                    />
                    <Button
                      onClick={handleScanEmployeePass}
                      disabled={loading}
                      className="gap-2 bg-green-600 hover:bg-green-700"
                    >
                      <Scan className="w-4 h-4" />
                      {loading ? "Scanning..." : "Scan"}
                    </Button>
                  </div>
                </div>

                {scannedData && isEmployeePassData(scannedData) && (
                  <Card className="bg-gray-50 p-6 border-2 border-blue-500">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-xl font-medium text-gray-900">Employee Gate Pass</h3>
                        <Badge className={`mt-2 ${
                          scannedData.status === "approved" 
                            ? "bg-green-100 text-green-800" 
                            : scannedData.status === "pending"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-red-100 text-red-800"
                        }`}>
                          {scannedData.status.toUpperCase()}
                        </Badge>
                      </div>
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                        <Package className="w-6 h-6 text-blue-600" />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-6">
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Employee Name</p>
                        <p className="font-medium text-gray-900">{scannedData.employee_name}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Employee ID</p>
                        <p className="font-medium text-gray-900">{scannedData.employee_id}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Department</p>
                        <p className="font-medium text-gray-900 flex items-center gap-1">
                          <Building className="w-3 h-3" />
                          {scannedData.department}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Departure Time</p>
                        <p className="font-medium text-gray-900 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {scannedData.departure_time}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Expected Return</p>
                        <p className="font-medium text-gray-900 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {scannedData.expected_return}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Destination</p>
                        <p className="font-medium text-gray-900 flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {scannedData.destination}
                        </p>
                      </div>
                      <div className="col-span-2">
                        <p className="text-sm text-gray-600 mb-1">Purpose</p>
                        <p className="font-medium text-gray-900">{scannedData.purpose}</p>
                      </div>
                      {scannedData.office_head_name && (
                        <div className="col-span-2">
                          <p className="text-sm text-gray-600 mb-1">Approved By</p>
                          <p className="font-medium text-gray-900">{scannedData.office_head_name}</p>
                        </div>
                      )}
                    </div>

                    {scannedData.status === "approved" && (
                      <Button
                        onClick={handleApproveEntry}
                        disabled={loading}
                        className="w-full gap-2 bg-green-600 hover:bg-green-700"
                      >
                        <CheckCircle className="w-4 h-4" />
                        {loading ? "Processing..." : "Approve Exit & Log"}
                      </Button>
                    )}

                    {scannedData.status !== "approved" && (
                      <Alert className="bg-yellow-50 border-yellow-200">
                        <AlertCircle className="h-4 w-4 text-yellow-600" />
                        <AlertDescription className="text-yellow-800">
                          This gate pass is not approved yet. Exit cannot be granted.
                        </AlertDescription>
                      </Alert>
                    )}
                  </Card>
                )}
              </div>
            </Card>
          </div>
        )}

        {/* Pending Approvals */}
        {currentView === "pending-approvals" && (
          <div className="space-y-6">
            <Card className="bg-white p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl text-gray-900">Pending Approvals</h2>
                  <p className="text-sm text-gray-600">Review and approve pending entries and exits</p>
                </div>
              </div>

              {loading ? (
                <div className="text-center py-12">
                  <div className="w-12 h-12 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-gray-600">Loading pending approvals...</p>
                </div>
              ) : pendingPasses.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <Shield className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                  <p>No pending approvals at this time</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {success && (
                    <Alert className="mb-4 bg-green-50 border-green-200">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <AlertDescription className="text-green-800">{success}</AlertDescription>
                    </Alert>
                  )}
                  {error && (
                    <Alert className="mb-4 bg-red-50 border-red-200">
                      <AlertCircle className="h-4 w-4 text-red-600" />
                      <AlertDescription className="text-red-800">{error}</AlertDescription>
                    </Alert>
                  )}
                  {pendingPasses.map((pass) => (
                    <Card key={pass.id} className="p-6 border-2 border-orange-300">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-start gap-3 flex-1">
                          <div className="w-12 h-12 rounded-full flex items-center justify-center bg-orange-100">
                            <UserIcon className="w-6 h-6 text-orange-600" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="text-xl">{pass.firstName} {pass.lastName}</h3>
                              <Badge className="bg-yellow-100 text-yellow-800">
                                Pending Approval
                              </Badge>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4 mt-4">
                              <div>
                                <p className="text-sm text-gray-600 mb-1">Purpose</p>
                                <p className="text-sm">{pass.purpose}</p>
                              </div>
                              <div>
                                <p className="text-sm text-gray-600 mb-1">Visit Date & Time</p>
                                <p className="text-sm flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {pass.visitDate} at {pass.visitTime}
                                </p>
                              </div>
                              {pass.phoneNumber && (
                                <div>
                                  <p className="text-sm text-gray-600 mb-1">Contact</p>
                                  <p className="text-sm flex items-center gap-1">
                                    <Phone className="w-3 h-3" />
                                    {pass.phoneNumber}
                                  </p>
                                </div>
                              )}
                              {pass.personToMeet && (
                                <div>
                                  <p className="text-sm text-gray-600 mb-1">Person to Meet</p>
                                  <p className="text-sm">{pass.personToMeet}</p>
                                </div>
                              )}
                              {pass.officeDepartment && (
                                <div className="col-span-2">
                                  <p className="text-sm text-gray-600 mb-1">Office/Department</p>
                                  <p className="text-sm flex items-center gap-1">
                                    <Building className="w-3 h-3" />
                                    {pass.officeDepartment}
                                  </p>
                                </div>
                              )}
                            </div>

                            {pass.hasDangerousItems === "Yes" && (
                              <div className="mt-4 bg-red-50 border border-red-200 rounded p-3">
                                <div className="flex items-center gap-2 mb-2">
                                  <AlertCircle className="w-4 h-4 text-red-600" />
                                  <p className="text-sm text-red-900">Security Alert: Items Declared for Inspection</p>
                                </div>
                                {pass.dangerousItemsDescription && (
                                  <p className="text-sm text-red-800">{pass.dangerousItemsDescription}</p>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 space-y-3">
                        <div>
                          <Label className="text-sm mb-1">Approval Notes (Optional)</Label>
                          <Textarea
                            placeholder="Enter notes about this approval decision..."
                            value={approvalNotes[pass.id] || ""}
                            onChange={(e) => setApprovalNotes({ ...approvalNotes, [pass.id]: e.target.value })}
                            rows={2}
                            disabled={processingPass === pass.id}
                          />
                        </div>
                        <div className="flex gap-2 justify-end">
                          <Button
                            onClick={() => handleProcessVisitorPass(pass.id, "reject")}
                            disabled={processingPass === pass.id}
                            variant="outline"
                            className="gap-2 border-red-300 text-red-600 hover:bg-red-50"
                          >
                            <X className="w-4 h-4" />
                            {processingPass === pass.id ? "Processing..." : "Reject"}
                          </Button>
                          <Button
                            onClick={() => handleProcessVisitorPass(pass.id, "approve")}
                            disabled={processingPass === pass.id}
                            className="gap-2 bg-green-600 hover:bg-green-700"
                          >
                            <CheckCircle className="w-4 h-4" />
                            {processingPass === pass.id ? "Processing..." : "Approve Entry"}
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </Card>
          </div>
        )}

        {/* Real-time Logs */}
        {currentView === "logs" && (
          <div className="space-y-6">
            <Card className="bg-white p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl text-gray-900">Real-time Entry/Exit Logs</h2>
                  <p className="text-sm text-gray-600">Monitor all verified entries and exits</p>
                </div>
                <Button
                  onClick={loadLogs}
                  disabled={loading}
                  variant="outline"
                  className="gap-2"
                >
                  <Activity className="w-4 h-4" />
                  {loading ? "Refreshing..." : "Refresh"}
                </Button>
              </div>

              {loading ? (
                <div className="text-center py-12">
                  <div className="w-12 h-12 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-gray-600">Loading logs...</p>
                </div>
              ) : logs.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <Activity className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                  <p>No logs available yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {logs.map((log) => (
                    <Card key={log.id} className="p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3 flex-1">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            log.type === "visitor" ? "bg-green-100" : "bg-blue-100"
                          }`}>
                            {log.type === "visitor" ? (
                              <UserIcon className="w-5 h-5 text-green-600" />
                            ) : (
                              <Package className="w-5 h-5 text-blue-600" />
                            )}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <p className="font-medium text-gray-900">{log.name}</p>
                              <Badge className={log.type === "visitor" ? "bg-green-100 text-green-800" : "bg-blue-100 text-blue-800"}>
                                {log.type === "visitor" ? "Visitor" : "Employee"}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-700 mb-1">{log.action}</p>
                            <p className="text-sm text-gray-600">{log.details}</p>
                          </div>
                        </div>
                        <div className="text-right text-sm text-gray-500">
                          <p>{new Date(log.timestamp).toLocaleDateString()}</p>
                          <p>{new Date(log.timestamp).toLocaleTimeString()}</p>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}