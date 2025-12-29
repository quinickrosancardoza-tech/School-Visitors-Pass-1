import { useState } from "react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Alert, AlertDescription } from "./ui/alert";
import { Shield, AlertCircle } from "lucide-react";
import logo from "figma:asset/3b2e29454b5de3085d58e72a621f9daaf163f265.png";
import { projectId, publicAnonKey } from "../utils/supabase/info";

interface GuardData {
  email: string;
  first_name: string;
  last_name: string;
  employee_id: string;
  position: string;
  contact_number: string;
  profile_picture?: string;
}

interface SecurityGuardLoginProps {
  onLoginSuccess: (data: GuardData) => void;
  onContactSecurity: () => void;
}

export function SecurityGuardLogin({ onLoginSuccess, onContactSecurity }: SecurityGuardLoginProps) {
  const [guardId, setGuardId] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    setError("");
    
    if (!guardId || !password) {
      setError("Please enter both Guard ID and password");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-5f5c8038/security-guard-login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({
            guard_id: guardId,
            password: password,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || result.error) {
        setError(result.error || "Invalid credentials");
      } else {
        onLoginSuccess({
          email: result.email,
          first_name: result.first_name,
          last_name: result.last_name,
          employee_id: result.employee_id,
          position: result.position,
          contact_number: result.contact_number,
          profile_picture: result.profile_picture,
        });
      }
    } catch (err) {
      console.error("Error during security guard login:", err);
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-white p-8 shadow-xl">
        <div className="text-center mb-8">
          <img src={logo} alt="Initao College Logo" className="w-20 h-20 mx-auto mb-4" />
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield className="w-8 h-8 text-green-600" />
          </div>
          <h1 className="text-3xl text-gray-900 mb-2">Security Guard Portal</h1>
          <p className="text-gray-600">Initao College Pass Management System</p>
        </div>

        {error && (
          <Alert className="mb-6 bg-red-50 border-red-200">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-800">{error}</AlertDescription>
          </Alert>
        )}

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Employee ID</Label>
            <Input
              type="text"
              placeholder="Enter your Employee ID"
              value={guardId}
              onChange={(e) => setGuardId(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
              disabled={loading}
            />
            <p className="text-xs text-gray-600">Use your employee ID assigned by the admin</p>
          </div>

          <div className="space-y-2">
            <Label>Password</Label>
            <Input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
              disabled={loading}
            />
          </div>

          <Button
            onClick={handleLogin}
            disabled={loading}
            className="w-full bg-green-600 hover:bg-green-700"
          >
            {loading ? "Logging in..." : "Login"}
          </Button>
        </div>

        <div className="mt-6 text-center text-sm text-gray-600">
          <p>
            For assistance,{" "}
            <button
              onClick={onContactSecurity}
              className="text-green-600 hover:text-green-700 hover:underline transition-colors active:text-green-800"
              type="button"
            >
              contact the Security Office
            </button>
          </p>
        </div>
      </Card>
    </div>
  );
}