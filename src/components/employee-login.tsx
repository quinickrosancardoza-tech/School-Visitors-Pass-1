import { useState } from "react";
import { Card } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Button } from "./ui/button";
import { Alert, AlertDescription } from "./ui/alert";
import { Lock, Mail, AlertCircle, Eye, EyeOff } from "lucide-react";
import { createClient } from "../utils/supabase/client";
import { projectId, publicAnonKey } from '../utils/supabase/info';
import logo from "figma:asset/3b2e29454b5de3085d58e72a621f9daaf163f265.png";

interface EmployeeLoginProps {
  onLoginSuccess: (userData: { 
    email: string; 
    first_name: string;
    last_name: string;
    employee_id: string;
    department: string;
    position: string;
    contact_number: string;
    is_office_head: boolean;
    accessToken: string;
  }) => void;
  onForgotPassword: () => void;
  onContactSupport: () => void;
}

export function EmployeeLogin({ onLoginSuccess, onForgotPassword, onContactSupport }: EmployeeLoginProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    setError("");
    
    if (!email || !password) {
      setError("Please enter both email and password");
      return;
    }

    setLoading(true);

    try {
      // Call Supabase auth sign in
      const supabase = createClient();

      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        setError(signInError.message);
        setLoading(false);
        return;
      }

      if (data.user && data.session) {
        // Fetch employee details from KV store via server endpoint
        try {
          const response = await fetch(
            `https://${projectId}.supabase.co/functions/v1/make-server-5f5c8038/get-employee`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${publicAnonKey}`
              },
              body: JSON.stringify({ email })
            }
          );

          const result = await response.json();

          if (!response.ok || result.error) {
            setError(result.error || "Employee record not found");
            setLoading(false);
            return;
          }

          onLoginSuccess({
            email: data.user.email || "",
            first_name: result.employee.first_name,
            last_name: result.employee.last_name,
            employee_id: result.employee.employee_id,
            department: result.employee.department,
            position: result.employee.position,
            contact_number: result.employee.contact_number,
            is_office_head: result.employee.is_office_head || false,
            accessToken: data.session.access_token,
          });
        } catch (fetchError) {
          console.error("Error fetching employee data:", fetchError);
          setError("Failed to retrieve employee information");
          setLoading(false);
          return;
        }
      }
    } catch (err) {
      console.error("Login error:", err);
      setError("An error occurred during login. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleLogin();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-white shadow-2xl">
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white p-6 text-center">
          <img src={logo} alt="Initao College Logo" className="w-16 h-16 mx-auto mb-3" />
          <h1 className="text-2xl">Initao College</h1>
          <p className="text-sm opacity-90 mt-1">Employee Gate Pass System</p>
        </div>

        <div className="p-8">
          <h2 className="text-2xl text-gray-900 mb-6 text-center">Employee Login</h2>

          {error && (
            <Alert className="mb-6 bg-red-50 border-red-200">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800">{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  id="email"
                  type="email"
                  placeholder="your.email@initao.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="pl-10 border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                  disabled={loading}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="pl-10 pr-10 border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={onForgotPassword}
                className="text-sm text-orange-600 hover:text-orange-700 hover:underline"
              >
                Forgot Password?
              </button>
            </div>

            <Button
              onClick={handleLogin}
              disabled={loading}
              className="w-full bg-orange-600 hover:bg-orange-700 text-white"
            >
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </div>

          <div className="mt-6 pt-6 border-t border-gray-200 text-center text-sm text-gray-600">
            <p>
              Need help?{" "}
              <button
                onClick={onContactSupport}
                className="text-orange-600 hover:text-orange-700 hover:underline transition-colors active:text-orange-800"
                type="button"
              >
                Contact IT Support
              </button>
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}