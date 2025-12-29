import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Users, FileText, Plus, UserCircle, Bell, Settings, LogOut } from 'lucide-react';
import { OfficeHeadDashboard } from './office-head-dashboard';
import { OfficeHeadMyRequests } from './office-head-my-requests';
import { OfficeHeadGatePassRequest } from './office-head-gate-pass-request';
import { NotificationBadge } from './notification-badge';
import { ProfilePage } from './profile-page';
import { Button } from './ui/button';
import logo from "figma:asset/3b2e29454b5de3085d58e72a621f9daaf163f265.png";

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
  profile_picture?: string;
}

interface OfficeHeadDashboardEnhancedProps {
  employeeData: EmployeeData;
  onLogout: () => void;
}

export function OfficeHeadDashboardEnhanced({ 
  employeeData, 
  onLogout
}: OfficeHeadDashboardEnhancedProps) {
  const [activeTab, setActiveTab] = useState<'approvals' | 'my-requests' | 'new-request'>('approvals');
  const [showProfile, setShowProfile] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100">
      {/* Header */}
      <header className="bg-white shadow-md sticky top-0 z-40">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <img src={logo} alt="Initao College Logo" className="w-12 h-12" />
              <div>
                <h1 className="text-xl text-orange-600">Office Head Dashboard</h1>
                <p className="text-xs text-gray-600">Initao College - {employeeData.department}</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <NotificationBadge userEmail={employeeData.email} />
              <div className="flex items-center gap-3">
                {employeeData.profile_picture && (
                  <img 
                    src={employeeData.profile_picture} 
                    alt="Profile" 
                    className="w-10 h-10 rounded-full border-2 border-orange-300 object-cover"
                  />
                )}
                <div className="text-right">
                  <p className="text-sm font-medium">
                    {employeeData.first_name} {employeeData.last_name}
                  </p>
                  <p className="text-xs text-gray-600">{employeeData.position}</p>
                </div>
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
      <div className="container mx-auto px-6 py-6">
        <Tabs value={activeTab} onValueChange={(v: any) => setActiveTab(v)} className="space-y-6">
          {/* Tab Navigation */}
          <TabsList className="bg-white p-1 shadow-md grid grid-cols-3">
            <TabsTrigger 
              value="approvals" 
              className="data-[state=active]:bg-orange-600 data-[state=active]:text-white gap-2"
            >
              <Users className="w-4 h-4" />
              Employee Approvals
            </TabsTrigger>
            <TabsTrigger 
              value="my-requests" 
              className="data-[state=active]:bg-orange-600 data-[state=active]:text-white gap-2"
            >
              <FileText className="w-4 h-4" />
              Request History
            </TabsTrigger>
            <TabsTrigger 
              value="new-request" 
              className="data-[state=active]:bg-orange-600 data-[state=active]:text-white gap-2"
            >
              <Plus className="w-4 h-4" />
              Request Gate Pass
            </TabsTrigger>
          </TabsList>

          {/* Employee Approvals Tab */}
          <TabsContent value="approvals">
            <OfficeHeadDashboard employeeData={employeeData} />
          </TabsContent>

          {/* My Requests Tab */}
          <TabsContent value="my-requests">
            <OfficeHeadMyRequests employeeData={employeeData} />
          </TabsContent>

          {/* New Request Tab */}
          <TabsContent value="new-request">
            <OfficeHeadGatePassRequest 
              employeeData={employeeData} 
              onBack={() => setActiveTab('my-requests')}
            />
          </TabsContent>
        </Tabs>
      </div>

      {/* Profile Modal */}
      {showProfile && (
        <ProfilePage
          userData={{
            first_name: employeeData.first_name,
            last_name: employeeData.last_name,
            position: employeeData.position,
            email: employeeData.email,
            contact_number: employeeData.contact_number,
            employee_id: employeeData.employee_id,
            department: employeeData.department,
            profile_picture: employeeData.profile_picture
          }}
          userRole="office_head"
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