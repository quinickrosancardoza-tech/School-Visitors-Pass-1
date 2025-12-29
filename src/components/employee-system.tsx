import { useState, useEffect } from "react";
import { EmployeeLogin } from "./employee-login";
import { EmployeeGatePass } from "./employee-gate-pass";
import { OfficeHeadDashboard } from "./office-head-dashboard";
import { OfficeHeadDashboardEnhanced } from "./office-head-dashboard-enhanced";
import { ForgotPassword } from "./forgot-password";
import { ChangePassword } from "./change-password";
import { ITSupportContact } from "./it-support-contact";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { createClient } from "../utils/supabase/client";
import { projectId, publicAnonKey } from "../utils/supabase/info";
import { FileText, Shield, LogOut } from "lucide-react";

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

export function EmployeeSystem() {
  const [view, setView] = useState<"login" | "forgot-password" | "employee" | "office-head" | "it-support">("login");
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [employeeData, setEmployeeData] = useState<EmployeeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loggedIn, setLoggedIn] = useState(false);

  // Check for existing session on mount
  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    try {
      const supabase = createClient();
      const { data: { session }, error } = await supabase.auth.getSession();

      // If there's an error or no session, just stop loading and show login
      if (error || !session?.user) {
        setLoading(false);
        return;
      }

      // Only try to fetch employee details if we have a valid session
      if (session?.user?.email) {
        try {
          const response = await fetch(
            `https://${projectId}.supabase.co/functions/v1/make-server-5f5c8038/get-employee`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${publicAnonKey}`
              },
              body: JSON.stringify({ email: session.user.email })
            }
          );

          const result = await response.json();

          if (response.ok && result.employee) {
            const userData: EmployeeData = {
              email: session.user.email || "",
              first_name: result.employee.first_name,
              last_name: result.employee.last_name,
              employee_id: result.employee.employee_id,
              department: result.employee.department,
              position: result.employee.position,
              contact_number: result.employee.contact_number,
              is_office_head: result.employee.is_office_head || false,
              accessToken: session.access_token,
            };
            
            setEmployeeData(userData);
            setLoggedIn(true);
            
            // If office head, show role selection, otherwise go to employee view
            if (userData.is_office_head) {
              setView("office-head");
            } else {
              setView("employee");
            }
          }
        } catch (fetchError) {
          console.error("Error fetching employee data:", fetchError);
          // If fetch fails, just show login
        }
      }
    } catch (err) {
      console.error("Session check error:", err);
      // Don't throw error, just continue to login screen
    } finally {
      setLoading(false);
    }
  };

  const handleLoginSuccess = (userData: EmployeeData) => {
    setEmployeeData(userData);
    setLoggedIn(true);
    
    // If office head, show role selection
    if (userData.is_office_head) {
      setView("office-head");
    } else {
      setView("employee");
    }
  };

  const handleLogout = async () => {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      setEmployeeData(null);
      setView("login");
      setLoggedIn(false);
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  const handleChangePasswordSuccess = () => {
    setShowChangePassword(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-orange-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {view === "login" && (
        <EmployeeLogin
          onLoginSuccess={handleLoginSuccess}
          onForgotPassword={() => setView("forgot-password")}
          onContactSupport={() => setView("it-support")}
        />
      )}

      {view === "forgot-password" && (
        <ForgotPassword onBack={() => setView("login")} />
      )}

      {view === "it-support" && (
        <ITSupportContact onBack={() => setView("login")} />
      )}

      {loggedIn && employeeData && !employeeData.is_office_head && (
        <>
          <EmployeeGatePass 
            employeeData={employeeData}
            onLogout={handleLogout}
          />
        </>
      )}

      {loggedIn && employeeData && employeeData.is_office_head && (
        <OfficeHeadDashboardEnhanced 
          employeeData={employeeData}
          onLogout={handleLogout}
        />
      )}

      {showChangePassword && employeeData && (
        <ChangePassword
          employeeEmail={employeeData.email}
          onClose={() => setShowChangePassword(false)}
          onSuccess={handleChangePasswordSuccess}
        />
      )}
    </>
  );
}