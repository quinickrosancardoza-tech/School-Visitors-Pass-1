import { useState } from "react";
import { Card } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Button } from "./ui/button";
import { Alert, AlertDescription } from "./ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Checkbox } from "./ui/checkbox";
import { UserPlus, AlertCircle, CheckCircle, X } from "lucide-react";
import { projectId, publicAnonKey } from "../utils/supabase/info";
import logo from "figma:asset/3b2e29454b5de3085d58e72a621f9daaf163f265.png";

interface AdminSetupProps {
  onClose: () => void;
}

export function AdminSetup({ onClose }: AdminSetupProps) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [department, setDepartment] = useState("");
  const [position, setPosition] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [isOfficeHead, setIsOfficeHead] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleCreateEmployee = async () => {
    setError("");
    
    if (!firstName || !lastName || !employeeId || !email || !password || !department || !position || !contactNumber) {
      setError("Please fill in all required fields");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-5f5c8038/signup`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({
            email,
            password,
            first_name: firstName,
            last_name: lastName,
            employee_id: employeeId,
            department,
            position,
            contact_number: contactNumber,
            is_office_head: isOfficeHead,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to create employee account");
      } else {
        setSuccess(true);
        setFirstName("");
        setLastName("");
        setEmployeeId("");
        setEmail("");
        setPassword("");
        setDepartment("");
        setPosition("");
        setContactNumber("");
        setIsOfficeHead(false);
      }
    } catch (err) {
      console.error("Error creating employee:", err);
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <Card className="w-full max-w-3xl bg-white shadow-2xl my-8 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 z-10"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white p-6 text-center">
          <img src={logo} alt="Initao College Logo" className="w-16 h-16 mx-auto mb-3" />
          <h1 className="text-2xl">Admin Setup</h1>
          <p className="text-sm opacity-90 mt-1">Create Employee Accounts</p>
        </div>

        <div className="p-8 max-h-[calc(100vh-200px)] overflow-y-auto">
          {error && (
            <Alert className="mb-6 bg-red-50 border-red-200">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800">{error}</AlertDescription>
            </Alert>
          )}

          {success && (
            <Alert className="mb-6 bg-green-50 border-green-200">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                ✅ Employee account created successfully! They can now login with their email and password.
              </AlertDescription>
            </Alert>
          )}

          <h2 className="text-xl text-gray-900 mb-6">Basic Information</h2>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name *</Label>
                <Input
                  id="lastName"
                  placeholder="Dela Cruz"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                  disabled={loading}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="firstName">First Name *</Label>
                <Input
                  id="firstName"
                  placeholder="Juan"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                  disabled={loading}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="employeeId">Employee ID *</Label>
                <Input
                  id="employeeId"
                  placeholder="IC-2024-001"
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                  className="border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                  disabled={loading}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="contactNumber">Contact Number *</Label>
                <Input
                  id="contactNumber"
                  placeholder="09XX-XXX-XXXX"
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                  className="border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                  disabled={loading}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="department">Department *</Label>
                <Select
                  value={department}
                  onValueChange={setDepartment}
                  disabled={loading}
                >
                  <SelectTrigger className="border-gray-300 focus:border-orange-500 focus:ring-orange-500">
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    {[
                      "IT Department",
                      "Registrar",
                      "Finance Office",
                      "Human Resources",
                      "Engineering Department",
                      "Business Department",
                      "Education Department",
                      "Library",
                      "Student Affairs"
                    ].map((dept) => (
                      <SelectItem key={dept} value={dept}>
                        {dept}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="position">Position *</Label>
                <Input
                  id="position"
                  placeholder="Assistant Professor"
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  className="border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                  disabled={loading}
                />
              </div>
            </div>

            <div className="pt-4 border-t border-gray-200">
              <h3 className="text-lg text-gray-900 mb-4">Account Credentials</h3>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address *</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="employee@initao.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                    disabled={loading}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Password *</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Minimum 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                    disabled={loading}
                  />
                  <p className="text-xs text-gray-500">
                    Employee can change this password after first login
                  </p>
                </div>

                <div className="flex items-center space-x-2 pt-2">
                  <Checkbox
                    id="isOfficeHead"
                    checked={isOfficeHead}
                    onCheckedChange={(checked) => setIsOfficeHead(checked as boolean)}
                    disabled={loading}
                  />
                  <Label
                    htmlFor="isOfficeHead"
                    className="text-sm cursor-pointer"
                  >
                    This employee is an Office Head (can approve gate pass requests)
                  </Label>
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-6">
              <Button
                onClick={onClose}
                variant="outline"
                disabled={loading}
                className="border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                Back
              </Button>
              <Button
                onClick={handleCreateEmployee}
                disabled={loading}
                className="flex-1 bg-orange-600 hover:bg-orange-700 gap-2"
              >
                <UserPlus className="w-4 h-4" />
                {loading ? "Creating..." : "Create Employee Account"}
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
