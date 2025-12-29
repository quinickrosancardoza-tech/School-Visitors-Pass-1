import { useState } from "react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { 
  LogOut, 
  Menu, 
  Activity, 
  Search,
  Mail,
  Users as UsersIcon,
  Shield,
  TrendingUp
} from "lucide-react";
import { toast } from "sonner@2.0.3";
import logo from "figma:asset/3b2e29454b5de3085d58e72a621f9daaf163f265.png";
import { RealtimeLogs } from "./admin/realtime-logs";
import { DailySummary } from "./admin/daily-summary";
import { WeeklyLogs } from "./admin/weekly-logs";
import { MonthlyReport } from "./admin/monthly-report";
import { SearchLogs } from "./admin/search-logs";
import { AutoReport } from "./admin/auto-report";
import { ManageEmployees } from "./admin/manage-employees";
import { ApproveOfficeHeadPasses } from "./admin/approve-office-head-passes";
import { OfficeHeadGatePasses } from "./admin/office-head-gate-passes";
import { PlanningReports } from "./admin/planning-reports";
import { NotificationBadge } from "./notification-badge";
import { ProfilePage } from "./profile-page";
import { Settings, UserCircle } from "lucide-react";

interface AdminDashboardProps {
  adminData: { username: string; email: string };
  onLogout: () => void;
}

type View = "logs" | "search" | "auto-report" | "manage-employees" | "approve-office-head-passes" | "office-head-gate-passes" | "planning-reports";

export function AdminDashboard({ adminData, onLogout }: AdminDashboardProps) {
  const [currentView, setCurrentView] = useState<View>("logs");
  const [showProfile, setShowProfile] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);

  const renderView = () => {
    switch (currentView) {
      case "logs":
        return (
          <div className="space-y-6">
            <RealtimeLogs />
            <DailySummary />
            <WeeklyLogs />
            <MonthlyReport />
          </div>
        );
      case "search":
        return <SearchLogs />;
      case "auto-report":
        return <AutoReport adminEmail={adminData.email} />;
      case "manage-employees":
        return <ManageEmployees />;
      case "approve-office-head-passes":
        return <ApproveOfficeHeadPasses />;
      case "office-head-gate-passes":
        return <OfficeHeadGatePasses />;
      case "planning-reports":
        return <PlanningReports />;
      default:
        return (
          <div className="space-y-6">
            <RealtimeLogs />
            <DailySummary />
            <WeeklyLogs />
            <MonthlyReport />
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100">
      {/* Top Navigation Bar */}
      <div className="bg-white shadow-md border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <img src={logo} alt="Initao College Logo" className="w-12 h-12" />
              <div>
                <h1 className="text-xl text-orange-600">Admin Dashboard</h1>
                <p className="text-xs text-gray-600">Initao College Pass Management System</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <NotificationBadge userEmail={adminData.email} />
              
              {/* Management Dropdown Menu */}
              <DropdownMenu modal={false}>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="gap-2">
                    <Menu className="w-4 h-4" />
                    Management
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 bg-white shadow-lg">
                  <DropdownMenuItem onSelect={() => setCurrentView("search")}>
                    <Search className="w-4 h-4 mr-2" />
                    Search Logs
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => setCurrentView("auto-report")}>
                    <Mail className="w-4 h-4 mr-2" />
                    Auto-Report Settings
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={() => setCurrentView("manage-employees")}>
                    <UsersIcon className="w-4 h-4 mr-2" />
                    Manage Employees
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <div className="text-right">
                <p className="text-sm">{adminData.username}</p>
                <p className="text-xs text-gray-600">{adminData.email}</p>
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
              onClick={() => setCurrentView("logs")}
              variant={currentView === "logs" ? "default" : "ghost"}
              className={`gap-2 rounded-none border-b-2 ${
                currentView === "logs"
                  ? "border-orange-600 bg-orange-50 text-orange-600"
                  : "border-transparent"
              }`}
            >
              <Activity className="w-4 h-4" />
              Report
            </Button>
            <Button
              onClick={() => setCurrentView("planning-reports")}
              variant={currentView === "planning-reports" ? "default" : "ghost"}
              className={`gap-2 rounded-none border-b-2 ${
                currentView === "planning-reports"
                  ? "border-orange-600 bg-orange-50 text-orange-600"
                  : "border-transparent"
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              Planning & Analytics
            </Button>
            <Button
              onClick={() => setCurrentView("office-head-gate-passes")}
              variant={currentView === "office-head-gate-passes" ? "default" : "ghost"}
              className={`gap-2 rounded-none border-b-2 ${
                currentView === "office-head-gate-passes"
                  ? "border-orange-600 bg-orange-50 text-orange-600"
                  : "border-transparent"
              }`}
            >
              <Shield className="w-4 h-4" />
              Office Head Passes
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-6">
        {renderView()}
      </div>

      {/* Profile Modal */}
      {showProfile && (
        <ProfilePage
          userData={{
            first_name: "Admin",
            last_name: "User",
            position: "System Administrator",
            email: adminData.email,
            contact_number: ""
          }}
          userRole="guard"
          onClose={() => setShowProfile(false)}
          onUpdate={(updatedData) => {
            console.log('Profile updated:', updatedData);
            setShowProfile(false);
          }}
        />
      )}
    </div>
  );
}