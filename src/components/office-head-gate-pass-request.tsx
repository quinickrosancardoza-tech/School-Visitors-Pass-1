import { useState } from "react";
import { Card } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Button } from "./ui/button";
import { Alert, AlertDescription } from "./ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Textarea } from "./ui/textarea";
import { Calendar, Clock, FileText, AlertCircle, ArrowLeft, Mail, Send } from "lucide-react";
import { projectId } from "../utils/supabase/info";
import logo from "figma:asset/3b2e29454b5de3085d58e72a621f9daaf163f265.png";
import { toast } from "sonner@2.0.3";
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

interface OfficeHeadGatePassRequestProps {
  employeeData: EmployeeData;
  onBack: () => void;
}

export function OfficeHeadGatePassRequest({ employeeData, onBack }: OfficeHeadGatePassRequestProps) {
  const [purpose, setPurpose] = useState("");
  const [otherPurpose, setOtherPurpose] = useState("");
  const [destination, setDestination] = useState("");
  const [exitDate, setExitDate] = useState(new Date().toISOString().split('T')[0]);
  const [exitTime, setExitTime] = useState(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }));
  const [expectedReturnTime, setExpectedReturnTime] = useState("");
  const [detailedPurpose, setDetailedPurpose] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const purposeOptions = [
    "Official Business Meeting",
    "Conference/Seminar Attendance",
    "Document Processing",
    "Bank Transaction",
    "Personal Emergency",
    "Medical Appointment",
    "Other"
  ];

  const validateDateTime = () => {
    const now = new Date();
    const selectedDateTime = new Date(`${exitDate}T${exitTime}`);
    const returnDateTime = expectedReturnTime ? new Date(`${exitDate}T${expectedReturnTime}`) : null;

    if (selectedDateTime < now) {
      return "Exit date and time cannot be in the past";
    }

    if (returnDateTime && returnDateTime <= selectedDateTime) {
      return "Expected return time must be after exit time";
    }

    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Validation
    const finalPurpose = purpose === "Other" ? otherPurpose : purpose;
    if (!finalPurpose || !destination || !exitDate || !exitTime || !expectedReturnTime) {
      const errorMsg = "Please fill in all required fields";
      setError(errorMsg);
      toast.error("⚠️ Incomplete Form", {
        description: errorMsg,
        duration: 3000,
      });
      return;
    }

    // Validate date/time
    const dateTimeError = validateDateTime();
    if (dateTimeError) {
      setError(dateTimeError);
      toast.error("⚠️ Invalid Date/Time", {
        description: dateTimeError,
        duration: 3000,
      });
      return;
    }

    setLoading(true);

    try {
      // Generate a unique request ID
      const requestId = `OHGP-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      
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
        detailed_purpose: detailedPurpose || "",
        status: 'pending',
        created_at: new Date().toISOString(),
        is_office_head: true
      };

      // Save to localStorage (simulating backend storage)
      const existingRequests = JSON.parse(localStorage.getItem('gate_pass_requests') || '[]');
      existingRequests.push(gatePassRequest);
      localStorage.setItem('gate_pass_requests', JSON.stringify(existingRequests));

      // Notify admin about the new office head request
      await notificationService.notifyAdminOfficeHeadRequest(
        `${employeeData.first_name} ${employeeData.last_name}`,
        employeeData.employee_id,
        employeeData.department,
        finalPurpose,
        exitDate,
        exitTime,
        expectedReturnTime
      );

      // Simulate successful submission
      const successMsg = "Gate pass request submitted successfully! Your request has been sent to the Admin for approval. 📧 You will receive a notification via email once processed.";
      setSuccess(successMsg);
      toast.success("✅ Request Submitted!", {
        description: successMsg,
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

      // Go back to dashboard after 2 seconds
      setTimeout(() => {
        onBack();
      }, 2000);
    } catch (err) {
      console.error("Error submitting gate pass:", err);
      const errorMsg = "An error occurred while submitting your request";
      setError(errorMsg);
      toast.error("❌ Submission Error", {
        description: errorMsg,
        duration: 4000,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <Card className="bg-white p-6 shadow-lg mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <img src={logo} alt="Initao College Logo" className="w-16 h-16" />
              <div>
                <h1 className="text-2xl text-orange-600">Request Gate Pass</h1>
                <p className="text-sm text-gray-600">Office Head - {employeeData.department}</p>
                <p className="text-xs text-gray-500">{employeeData.first_name} {employeeData.last_name}</p>
              </div>
            </div>
            <Button onClick={onBack} variant="outline" className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              Back to Dashboard
            </Button>
          </div>
        </Card>

        {/* Info Alert */}
        <Alert className="mb-6 bg-blue-50 border-blue-200">
          <Mail className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-blue-800">
            <strong>Admin Approval Required:</strong> As an Office Head, your gate pass request will be sent to the Admin for approval. You will receive an email notification once your request is processed.
          </AlertDescription>
        </Alert>

        {/* Form */}
        <Card className="bg-white p-6 shadow-lg">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Employee Information (Read-only) */}
            <div className="bg-orange-50 rounded-lg p-4">
              <h3 className="text-sm text-orange-800 mb-3">Employee Information</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-600">Employee ID</p>
                  <p className="text-gray-900">{employeeData.employee_id}</p>
                </div>
                <div>
                  <p className="text-gray-600">Position</p>
                  <p className="text-gray-900">{employeeData.position}</p>
                </div>
                <div>
                  <p className="text-gray-600">Department</p>
                  <p className="text-gray-900">{employeeData.department}</p>
                </div>
                <div>
                  <p className="text-gray-600">Contact Number</p>
                  <p className="text-gray-900">{employeeData.contact_number}</p>
                </div>
              </div>
            </div>

            {/* Purpose */}
            <div>
              <Label htmlFor="purpose">Purpose of Exit *</Label>
              <Select value={purpose} onValueChange={setPurpose} required>
                <SelectTrigger>
                  <SelectValue placeholder="Select purpose" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  {purposeOptions.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {purpose === "Other" && (
              <div>
                <Label htmlFor="otherPurpose">Please Specify Purpose *</Label>
                <Input
                  id="otherPurpose"
                  value={otherPurpose}
                  onChange={(e) => setOtherPurpose(e.target.value)}
                  placeholder="Enter specific purpose"
                  required
                />
              </div>
            )}

            {/* Detailed Purpose */}
            <div>
              <Label htmlFor="detailedPurpose">Detailed Purpose (Optional)</Label>
              <Textarea
                id="detailedPurpose"
                value={detailedPurpose}
                onChange={(e) => setDetailedPurpose(e.target.value)}
                placeholder="Provide additional details about your visit..."
                rows={3}
              />
            </div>

            {/* Destination */}
            <div>
              <Label htmlFor="destination">Destination *</Label>
              <Input
                id="destination"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Enter destination address"
                required
              />
            </div>

            {/* Date and Time */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="exitDate">Exit Date *</Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="exitDate"
                    type="date"
                    value={exitDate}
                    onChange={(e) => setExitDate(e.target.value)}
                    className="pl-10"
                    min={new Date().toISOString().split('T')[0]}
                    required
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="exitTime">Exit Time *</Label>
                <div className="relative">
                  <Clock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="exitTime"
                    type="time"
                    value={exitTime}
                    onChange={(e) => setExitTime(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Expected Return Time */}
            <div>
              <Label htmlFor="expectedReturnTime">Expected Return Time *</Label>
              <div className="relative">
                <Clock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="expectedReturnTime"
                  type="time"
                  value={expectedReturnTime}
                  onChange={(e) => setExpectedReturnTime(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">Must be after exit time</p>
            </div>

            {/* Alerts */}
            {error && (
              <Alert className="bg-red-50 border-red-200">
                <AlertCircle className="h-4 w-4 text-red-600" />
                <AlertDescription className="text-red-800">{error}</AlertDescription>
              </Alert>
            )}

            {success && (
              <Alert className="bg-green-50 border-green-200">
                <Send className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-800">{success}</AlertDescription>
              </Alert>
            )}

            {/* Submit Button */}
            <div className="flex gap-3">
              <Button
                type="submit"
                disabled={loading}
                className="flex-1 bg-orange-600 hover:bg-orange-700 gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Submit Request to Admin
                  </>
                )}
              </Button>
              <Button
                type="button"
                onClick={onBack}
                variant="outline"
                disabled={loading}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}