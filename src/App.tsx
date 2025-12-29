import { useState } from "react";
import { VisitorPassLanding } from "./components/visitor-pass-landing";
import { EmployeeSystem } from "./components/employee-system";
import { AdminLogin } from "./components/admin-login";
import { AdminDashboard } from "./components/admin-dashboard";
import { SecurityGuardLogin } from "./components/security-guard-login";
import { SecurityGuardDashboard } from "./components/security-guard-dashboard";
import { GuardPortalFinal } from "./components/guard-portal-final";
import { ChangePassword } from "./components/change-password";
import { SecurityOfficeContact } from "./components/security-office-contact";
import { LandingPage } from "./components/landing-page";
import { DataFlowDiagram } from "./components/data-flow-diagram";
import { ERDDiagram } from "./components/erd-diagram";
import { Button } from "./components/ui/button";
import { Card } from "./components/ui/card";
import { Users, Briefcase, Shield, ScanLine } from "lucide-react";
import { Toaster } from "sonner@2.0.3";
import logo from "figma:asset/3b2e29454b5de3085d58e72a621f9daaf163f265.png";

interface GuardData {
  email: string;
  first_name: string;
  last_name: string;
  employee_id: string;
  position: string;
  contact_number: string;
  profile_picture?: string;
}

export default function App() {
  const [mode, setMode] = useState<"landing" | "visitor" | "employee" | "admin-login" | "admin" | "security-login" | "security" | "security-contact" | "dfd" | "erd">("landing");
  const [adminData, setAdminData] = useState<{ username: string; email: string } | null>(null);
  const [guardData, setGuardData] = useState<GuardData | null>(null);
  const [showGuardPasswordChange, setShowGuardPasswordChange] = useState(false);

  const handleAdminLogin = (data: { username: string; email: string }) => {
    setAdminData(data);
    setMode("admin");
  };

  const handleAdminLogout = () => {
    setAdminData(null);
    setMode("landing");
  };

  const handleGuardLogin = (data: GuardData) => {
    setGuardData(data);
    setMode("security");
  };

  const handleGuardLogout = () => {
    setGuardData(null);
    setMode("landing");
  };

  const handleBackToLanding = () => {
    setMode("landing");
  };

  // Landing Page
  if (mode === "landing") {
    return (
      <>
        <Toaster position="top-right" richColors />
        <LandingPage
          onVisitorClick={() => setMode("visitor")}
          onEmployeeLogin={() => setMode("employee")}
          onAdminLogin={() => setMode("admin-login")}
          onSecurityLogin={() => setMode("security-login")}
          onDfdClick={() => setMode("dfd")}
          onErdClick={() => setMode("erd")}
        />
      </>
    );
  }

  if (mode === "visitor") {
    return (
      <>
        <Toaster position="top-right" richColors />
        <div>
          <div className="fixed top-4 left-4 z-50">
            <Button
              onClick={handleBackToLanding}
              variant="outline"
              size="sm"
              className="bg-white shadow-md opacity-30 hover:opacity-100 transition-opacity duration-300"
            >
              ← Back to Home
            </Button>
          </div>
          <VisitorPassLanding />
        </div>
      </>
    );
  }

  if (mode === "employee") {
    return (
      <>
        <Toaster position="top-right" richColors />
        <div>
          <div className="fixed top-4 left-4 z-50">
            <Button
              onClick={handleBackToLanding}
              variant="outline"
              size="sm"
              className="bg-white shadow-md opacity-30 hover:opacity-100 transition-opacity duration-300"
            >
              ← Back to Home
            </Button>
          </div>
          <EmployeeSystem />
        </div>
      </>
    );
  }

  if (mode === "admin-login") {
    return (
      <>
        <Toaster position="top-right" richColors />
        <div>
          <div className="fixed top-4 left-4 z-50">
            <Button
              onClick={handleBackToLanding}
              variant="outline"
              size="sm"
              className="bg-white shadow-md opacity-30 hover:opacity-100 transition-opacity duration-300"
            >
              ← Back to Home
            </Button>
          </div>
          <AdminLogin onLoginSuccess={handleAdminLogin} />
        </div>
      </>
    );
  }

  if (mode === "admin") {
    if (!adminData) {
      return (
        <>
          <Toaster position="top-right" richColors />
          <div>
            <div className="fixed top-4 left-4 z-50">
              <Button
                onClick={handleBackToLanding}
                variant="outline"
                size="sm"
                className="bg-white shadow-md opacity-30 hover:opacity-100 transition-opacity duration-300"
              >
                ← Back to Home
              </Button>
            </div>
            <AdminLogin onLoginSuccess={handleAdminLogin} />
          </div>
        </>
      );
    }
    return (
      <>
        <Toaster position="top-right" richColors />
        <AdminDashboard adminData={adminData} onLogout={handleAdminLogout} />
      </>
    );
  }

  if (mode === "security-login") {
    return (
      <>
        <Toaster position="top-right" richColors />
        <div>
          <div className="fixed top-4 left-4 z-50">
            <Button
              onClick={handleBackToLanding}
              variant="outline"
              size="sm"
              className="bg-white shadow-md opacity-30 hover:opacity-100 transition-opacity duration-300"
            >
              ← Back to Home
            </Button>
          </div>
          <SecurityGuardLogin 
            onLoginSuccess={handleGuardLogin}
            onContactSecurity={() => setMode("security-contact")}
          />
        </div>
      </>
    );
  }

  if (mode === "security") {
    if (!guardData) {
      return (
        <>
          <Toaster position="top-right" richColors />
          <div>
            <div className="fixed top-4 left-4 z-50">
              <Button
                onClick={handleBackToLanding}
                variant="outline"
                size="sm"
                className="bg-white shadow-md opacity-30 hover:opacity-100 transition-opacity duration-300"
              >
                ← Back to Home
              </Button>
            </div>
            <SecurityGuardLogin 
              onLoginSuccess={handleGuardLogin}
              onContactSecurity={() => setMode("security-contact")}
            />
          </div>
        </>
      );
    }
    return (
      <>
        <Toaster position="top-right" richColors />
        <GuardPortalFinal 
          guardData={guardData} 
          onLogout={handleGuardLogout}
        />
      </>
    );
  }

  if (mode === "security-contact") {
    return (
      <>
        <Toaster position="top-right" richColors />
        <SecurityOfficeContact onBack={() => setMode("security-login")} />
      </>
    );
  }

  if (mode === "dfd") {
    return (
      <>
        <Toaster position="top-right" richColors />
        <DataFlowDiagram onBack={handleBackToLanding} />
      </>
    );
  }

  if (mode === "erd") {
    return (
      <>
        <Toaster position="top-right" richColors />
        <ERDDiagram onBack={handleBackToLanding} />
      </>
    );
  }

  // Default fallback
  return null;
}