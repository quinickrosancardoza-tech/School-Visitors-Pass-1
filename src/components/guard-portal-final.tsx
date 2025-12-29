import { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Textarea } from './ui/textarea';
import { toast } from 'sonner@2.0.3';
import { 
  QrCode, 
  User, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  LogOut,
  Settings,
  UserCircle,
  LogIn,
  Filter,
  Search,
  ArrowRight,
  ArrowLeft,
  Eye,
  FileText,
  Camera,
  X,
  Shield
} from 'lucide-react';
import { passExpirationService } from '../utils/pass-expiration';
import { notificationService } from '../utils/notification-system';
import { ExpirationStatusBadge } from './expiration-status-badge';
import { NotificationBadge } from './notification-badge';
import { ProfilePage } from './profile-page';
import { RealtimeLogs } from './admin/realtime-logs';
import { QRCameraScanner } from './qr-camera-scanner';
import logo from "figma:asset/3b2e29454b5de3085d58e72a621f9daaf163f265.png";
import QRCodeLib from "qrcode";

interface GuardData {
  email: string;
  first_name: string;
  last_name: string;
  employee_id: string;
  position: string;
  contact_number: string;
  profile_picture?: string;
}

interface GuardPortalFinalProps {
  guardData: GuardData;
  onLogout: () => void;
}

export function GuardPortalFinal({ guardData, onLogout }: GuardPortalFinalProps) {
  const [mainTab, setMainTab] = useState<'requests' | 'scan' | 'otp' | 'logs'>('requests');
  const [requestsTab, setRequestsTab] = useState<'pending' | 'approved' | 'rejected'>('pending');
  const [scanTab, setScanTab] = useState<'employee' | 'visitor'>('visitor');
  
  // OTP Verification states
  const [otpVisitorName, setOtpVisitorName] = useState('');
  const [otpPassId, setOtpPassId] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpType, setOtpType] = useState<'entry' | 'exit'>('entry');
  const [otpVerifying, setOtpVerifying] = useState(false);
  
  const [visitorPasses, setVisitorPasses] = useState<any[]>([]);
  const [selectedPass, setSelectedPass] = useState<any>(null);
  const [qrInput, setQrInput] = useState('');
  const [scannedData, setScannedData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [rejectionNotes, setRejectionNotes] = useState('');
  const [selectedForAction, setSelectedForAction] = useState<string | null>(null);
  const [showCamera, setShowCamera] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);

  useEffect(() => {
    loadVisitorPasses();
    const interval = setInterval(loadVisitorPasses, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadVisitorPasses = () => {
    const stored = localStorage.getItem('visitor_passes');
    if (stored) {
      setVisitorPasses(JSON.parse(stored));
    }
  };

  const filterVisitorPasses = () => {
    return visitorPasses.filter(pass => {
      if (requestsTab === 'pending') {
        return pass.status === 'pending_guard_approval' || pass.status === 'pending';
      }
      return pass.status === requestsTab;
    });
  };

  const handleApproveVisitor = async (passId: string) => {
    setLoading(true);
    try {
      // Generate QR code with QR number for visitor pass
      const pass = visitorPasses.find(p => p.id === passId);
      if (!pass) {
        throw new Error('Pass not found');
      }

      // Use existing pass_code or generate new QR number
      const qrNumber = pass.pass_code || `VP${Date.now().toString().slice(-6)}`;
      const qrData = {
        id: passId,
        type: 'visitor_pass',
        approved_at: new Date().toISOString(),
        qrNumber
      };
      
      const qrCodeUrl = await QRCodeLib.toDataURL(JSON.stringify(qrData), {
        width: 200,
        margin: 1,
        errorCorrectionLevel: 'M',
        color: {
          dark: '#FF6B00',
          light: '#FFFFFF'
        }
      });

      const updatedPasses = visitorPasses.map(p => {
        if (p.id === passId) {
          return {
            ...p,
            status: 'approved',
            approved_by: `${guardData.first_name} ${guardData.last_name}`,
            approved_at: new Date().toISOString(),
            qr_code_url: qrCodeUrl,
            qr_number: qrNumber
          };
        }
        return p;
      });
      localStorage.setItem('visitor_passes', JSON.stringify(updatedPasses));
      setVisitorPasses(updatedPasses);

      const approvedPass = updatedPasses.find(p => p.id === passId);
      if (approvedPass) {
        await notificationService.notifyVisitorApproved(
          approvedPass.email,
          approvedPass.contact_number,
          approvedPass.full_name,
          qrCodeUrl
        );
        
        // Add to realtime logs
        const logs = JSON.parse(localStorage.getItem('realtime_logs') || '[]');
        logs.unshift({
          id: approvedPass.id,
          type: "visitor",
          name: approvedPass.full_name,
          email: approvedPass.email || "",
          department: approvedPass.office_department || "",
          purpose: approvedPass.purpose,
          timestamp: new Date().toISOString(),
          status: "Approved"
        });
        localStorage.setItem('realtime_logs', JSON.stringify(logs));
      }

      toast.success('✅ Visitor Pass Approved', {
        description: 'Visitor has been notified via email and SMS',
        duration: 5000
      });
      setSelectedForAction(null);
    } catch (err) {
      console.error('Error approving:', err);
      toast.error('❌ Approval Error');
    } finally {
      setLoading(false);
    }
  };

  const handleRejectVisitor = async (passId: string) => {
    if (!rejectionNotes.trim()) {
      toast.error('Please provide rejection reason');
      return;
    }

    setLoading(true);
    try {
      const updatedPasses = visitorPasses.map(p => {
        if (p.id === passId) {
          return {
            ...p,
            status: 'rejected',
            rejection_reason: rejectionNotes,
            rejected_by: `${guardData.first_name} ${guardData.last_name}`,
            rejected_at: new Date().toISOString()
          };
        }
        return p;
      });
      localStorage.setItem('visitor_passes', JSON.stringify(updatedPasses));
      setVisitorPasses(updatedPasses);

      const rejectedPass = updatedPasses.find(p => p.id === passId);
      if (rejectedPass) {
        await notificationService.notifyVisitorRejected(
          rejectedPass.email,
          rejectedPass.contact_number,
          rejectedPass.full_name,
          rejectionNotes
        );
      }

      toast.success('✅ Visitor Pass Rejected', {
        description: 'Visitor has been notified',
        duration: 5000
      });
      setRejectionNotes('');
      setSelectedForAction(null);
    } catch (err) {
      console.error('Error rejecting:', err);
      toast.error('❌ Rejection Error');
    } finally {
      setLoading(false);
    }
  };

  const handleScanQR = async () => {
    if (!qrInput.trim()) {
      toast.error('Please enter QR code data');
      return;
    }

    setLoading(true);
    try {
      let pass = null;
      let qrData = null;

      // Try to parse as JSON first (QR code scan)
      try {
        qrData = JSON.parse(qrInput);
        
        // Search by ID from QR code
        if (scanTab === 'visitor') {
          pass = visitorPasses.find(p => p.id === qrData.id);
        } else {
          const gatePasses = JSON.parse(localStorage.getItem('gate_pass_requests') || '[]');
          pass = gatePasses.find(p => p.id === qrData.id);
        }
      } catch (jsonError) {
        // Not JSON, treat as QR number (manual entry)
        const qrNumber = qrInput.trim().replace(/\s+/g, ''); // Remove all whitespace
        
        if (scanTab === 'visitor') {
          // Check both qr_number and pass_code fields for visitor passes (case-insensitive)
          pass = visitorPasses.find(p => {
            const pQrNumber = (p.qr_number || '').replace(/\s+/g, '').toUpperCase();
            const pPassCode = (p.pass_code || '').replace(/\s+/g, '').toUpperCase();
            const pId = (p.id || '').replace(/\s+/g, '').toUpperCase();
            const searchNum = qrNumber.toUpperCase();
            
            return pQrNumber === searchNum || pPassCode === searchNum || pId === searchNum;
          });
        } else {
          const gatePasses = JSON.parse(localStorage.getItem('gate_pass_requests') || '[]');
          pass = gatePasses.find(p => {
            const pQrNumber = (p.qr_number || '').replace(/\s+/g, '').toUpperCase();
            const pPassCode = (p.pass_code || '').replace(/\s+/g, '').toUpperCase();
            const pId = (p.id || '').replace(/\s+/g, '').toUpperCase();
            const searchNum = qrNumber.toUpperCase();
            
            return pQrNumber === searchNum || pPassCode === searchNum || pId === searchNum;
          });
        }

        if (!pass) {
          toast.error('❌ Invalid QR Number', {
            description: `No pass found with QR number: ${qrNumber}`,
            duration: 4000
          });
          setLoading(false);
          return;
        }
      }

      if (!pass) {
        toast.error('❌ Pass Not Found');
        setLoading(false);
        return;
      }

      if (pass.status !== 'approved') {
        toast.error('❌ Pass Not Approved', {
          description: `This pass is ${pass.status}`,
          duration: 4000
        });
        setLoading(false);
        return;
      }

      // Check expiration
      const expirationCheck = passExpirationService.isPassExpired({
        id: pass.id,
        type: scanTab === 'visitor' ? 'visitor' : (pass.is_office_head ? 'office_head' : 'employee'),
        approved_at: pass.approved_at,
        expected_end_time: pass.visit_time || pass.expected_return_time, // Use visit_time for visitors, expected_return_time for employees
        first_use_at: pass.first_use_at,
        expired_at: pass.expired_at,
        expiration_reason: pass.expiration_reason,
        is_expired: pass.is_expired || false,
        user_email: pass.email || pass.employee_email,
        user_phone: pass.contact_number,
        user_name: pass.full_name || pass.employee_name
      });

      if (expirationCheck.expired) {
        toast.error('❌ Pass Expired', {
          description: `This pass expired ${expirationCheck.reason === 'used' ? 'after use' : 'due to 12-hour limit'}`,
          duration: 4000
        });
        setLoading(false);
        return;
      }

      setScannedData(pass);
      const displayQR = pass.qr_number || pass.pass_code || pass.id;
      toast.success('✅ Pass Validated', {
        description: displayQR ? `QR Number: ${displayQR}` : 'Pass found',
        duration: 3000
      });
    } catch (err) {
      console.error('Error scanning:', err);
      toast.error('❌ Scan Error', {
        description: 'Unable to process QR data',
        duration: 4000
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRecordEntry = async () => {
    if (!scannedData) return;
    
    const timestamp = new Date().toISOString();
    
    if (scanTab === 'visitor') {
      const updatedPasses = visitorPasses.map(p =>
        p.id === scannedData.id ? { ...p, time_in: timestamp } : p
      );
      localStorage.setItem('visitor_passes', JSON.stringify(updatedPasses));
      setVisitorPasses(updatedPasses); // Update state immediately
      
      // Add to realtime logs
      const logs = JSON.parse(localStorage.getItem('realtime_logs') || '[]');
      logs.unshift({
        id: `${scannedData.id}_entry_${Date.now()}`,
        type: "visitor",
        name: scannedData.full_name,
        email: scannedData.email || "",
        department: scannedData.office_department || "",
        purpose: "Entry Recorded",
        timestamp: timestamp,
        status: "Checked In"
      });
      localStorage.setItem('realtime_logs', JSON.stringify(logs));
      
      // Trigger storage event for other tabs/components to refresh
      window.dispatchEvent(new StorageEvent('storage', {
        key: 'visitor_passes',
        newValue: JSON.stringify(updatedPasses)
      }));
      
      // Also trigger custom event for same-tab updates
      window.dispatchEvent(new CustomEvent('visitorDataUpdated'));
      
      await notificationService.notifyVisitorEntry(
        scannedData.email,
        scannedData.contact_number,
        scannedData.full_name,
        new Date(timestamp).toLocaleTimeString()
      );

      // Generate and send OTP for visitor entry
      const otp = notificationService.generateOTPCode();
      await notificationService.sendVisitorEntryOTP(
        scannedData.email,
        scannedData.contact_number,
        scannedData.full_name,
        new Date(timestamp).toLocaleTimeString(),
        otp
      );

      // Store OTP in the visitor pass
      const passesWithOTP = visitorPasses.map(p =>
        p.id === scannedData.id ? { ...p, entry_otp: otp, time_in: timestamp } : p
      );
      localStorage.setItem('visitor_passes', JSON.stringify(passesWithOTP));
      setVisitorPasses(passesWithOTP);
    } else {
      // For employees: update time_in
      const gatePasses = JSON.parse(localStorage.getItem('gate_pass_requests') || '[]');
      const updatedPasses = gatePasses.map((p: any) =>
        p.id === scannedData.id ? { ...p, time_in: timestamp } : p
      );
      localStorage.setItem('gate_pass_requests', JSON.stringify(updatedPasses));
      
      // Trigger storage event for other tabs/components to refresh
      window.dispatchEvent(new StorageEvent('storage', {
        key: 'gate_pass_requests',
        newValue: JSON.stringify(updatedPasses)
      }));
      
      // Add to realtime logs
      const logs = JSON.parse(localStorage.getItem('realtime_logs') || '[]');
      logs.unshift({
        id: `${scannedData.id}_entry_${Date.now()}`,
        type: scannedData.is_office_head ? "office_head" : "employee",
        name: scannedData.employee_name,
        email: scannedData.employee_email || "",
        department: scannedData.department || "",
        purpose: "Entry Recorded",
        timestamp: timestamp,
        status: "Checked In"
      });
      localStorage.setItem('realtime_logs', JSON.stringify(logs));
      
      if (scannedData.time_out) {
        await passExpirationService.markPassAsUsed(
          scannedData.id,
          scannedData.is_office_head ? 'office_head' : 'employee',
          'entry'
        );
        
        await notificationService.notifyEmployeeEntry(
          scannedData.employee_email,
          scannedData.contact_number,
          scannedData.employee_name,
          new Date(timestamp).toLocaleTimeString()
        );
      }
    }

    toast.success('✅ Entry Recorded');
    setScannedData(null);
    setQrInput('');
    loadVisitorPasses();
  };

  const handleRecordExit = async () => {
    if (!scannedData) return;
    
    const timestamp = new Date().toISOString();
    
    if (scanTab === 'visitor') {
      await passExpirationService.markPassAsUsed(scannedData.id, 'visitor', 'exit');
      
      // Add to realtime logs
      const logs = JSON.parse(localStorage.getItem('realtime_logs') || '[]');
      logs.unshift({
        id: `${scannedData.id}_exit_${Date.now()}`,
        type: "visitor",
        name: scannedData.full_name,
        email: scannedData.email || "",
        department: scannedData.office_department || "",
        purpose: "Exit Recorded",
        timestamp: timestamp,
        status: "Checked Out"
      });
      localStorage.setItem('realtime_logs', JSON.stringify(logs));
      
      await notificationService.notifyVisitorExit(
        scannedData.email,
        scannedData.contact_number,
        scannedData.full_name,
        new Date(timestamp).toLocaleTimeString()
      );

      // Generate and send OTP for visitor exit
      const otp = notificationService.generateOTPCode();
      await notificationService.sendVisitorExitOTP(
        scannedData.email,
        scannedData.contact_number,
        scannedData.full_name,
        new Date(timestamp).toLocaleTimeString(),
        otp
      );

      // Store OTP in the visitor pass
      const passes = JSON.parse(localStorage.getItem('visitor_passes') || '[]');
      const passesWithOTP = passes.map((p: any) =>
        p.id === scannedData.id ? { ...p, exit_otp: otp } : p
      );
      localStorage.setItem('visitor_passes', JSON.stringify(passesWithOTP));
    } else {
      const gatePasses = JSON.parse(localStorage.getItem('gate_pass_requests') || '[]');
      const updatedPasses = gatePasses.map((p: any) =>
        p.id === scannedData.id ? { ...p, time_out: timestamp } : p
      );
      localStorage.setItem('gate_pass_requests', JSON.stringify(updatedPasses));
      
      await notificationService.notifyEmployeeExit(
        scannedData.employee_email,
        scannedData.contact_number,
        scannedData.employee_name,
        new Date(timestamp).toLocaleTimeString()
      );
    }

    toast.success('✅ Exit Recorded');
    setScannedData(null);
    setQrInput('');
    loadVisitorPasses();
  };

  const handleVerifyOTP = async () => {
    if (!otpCode.trim()) {
      toast.error('❌ Please enter OTP code');
      return;
    }

    setLoading(true);
    try {
      // Find the visitor pass with matching OTP
      const passes = JSON.parse(localStorage.getItem('visitor_passes') || '[]');
      
      let matchedPass = null;
      let matchType: 'entry' | 'exit' | null = null;

      for (const pass of passes) {
        if (pass.entry_otp === otpCode.trim()) {
          matchedPass = pass;
          matchType = 'entry';
          break;
        } else if (pass.exit_otp === otpCode.trim()) {
          matchedPass = pass;
          matchType = 'exit';
          break;
        }
      }

      if (!matchedPass) {
        toast.error('❌ Invalid OTP', {
          description: 'No matching OTP found. Please check the code and try again.',
          duration: 4000
        });
        setLoading(false);
        return;
      }

      // Display the matched visitor information
      setOtpVisitorName(matchedPass.full_name);
      setOtpPassId(matchedPass.qr_number || matchedPass.pass_code || matchedPass.id);
      setOtpType(matchType!);
      setOtpVerifying(true);

      toast.success('✅ OTP Matched!', {
        description: `Valid ${matchType} OTP for ${matchedPass.full_name}`,
        duration: 3000
      });
    } catch (err) {
      console.error('Error verifying OTP:', err);
      toast.error('❌ Verification Error');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmOTP = async () => {
    setLoading(true);
    try {
      // Clear the OTP from the pass after successful verification
      const passes = JSON.parse(localStorage.getItem('visitor_passes') || '[]');
      const updatedPasses = passes.map((p: any) => {
        if (p.full_name === otpVisitorName) {
          if (otpType === 'entry') {
            const { entry_otp, ...rest } = p;
            return { ...rest, entry_otp_verified: true, entry_otp_verified_at: new Date().toISOString() };
          } else {
            const { exit_otp, ...rest } = p;
            return { ...rest, exit_otp_verified: true, exit_otp_verified_at: new Date().toISOString() };
          }
        }
        return p;
      });
      localStorage.setItem('visitor_passes', JSON.stringify(updatedPasses));

      toast.success('✅ OTP Verified Successfully', {
        description: `Visitor ${otpType} confirmed for ${otpVisitorName}`,
        duration: 5000
      });

      // Reset form
      setOtpVerifying(false);
      setOtpCode('');
      setOtpVisitorName('');
      setOtpPassId('');
      loadVisitorPasses();
    } catch (err) {
      console.error('Error confirming OTP:', err);
      toast.error('❌ Confirmation Error');
    } finally {
      setLoading(false);
    }
  };

  const filteredPasses = filterVisitorPasses();
  const pendingCount = visitorPasses.filter(p => 
    p.status === 'pending_guard_approval' || p.status === 'pending'
  ).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100">
      {/* Header */}
      <header className="bg-white shadow-md sticky top-0 z-40">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <img src={logo} alt="Initao College Logo" className="w-12 h-12" />
              <div>
                <h1 className="text-xl text-orange-600">Initao College</h1>
                <p className="text-xs text-gray-600">Security Guard Portal</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <NotificationBadge userEmail={guardData.email} />
              <div className="flex items-center gap-3">
                {guardData.profile_picture && (
                  <img 
                    src={guardData.profile_picture} 
                    alt="Profile" 
                    className="w-10 h-10 rounded-full border-2 border-orange-300 object-cover"
                  />
                )}
                <div className="text-right">
                  <p className="text-sm font-medium">{guardData.first_name} {guardData.last_name}</p>
                  <p className="text-xs text-gray-600">{guardData.position}</p>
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
        {/* Main Tabs */}
        <Tabs value={mainTab} onValueChange={(v: any) => setMainTab(v)} className="space-y-6">
          <TabsList className="bg-white p-1 shadow-md">
            <TabsTrigger value="requests" className="data-[state=active]:bg-orange-600 data-[state=active]:text-white gap-2">
              <AlertCircle className="w-4 h-4" />
              Visitor Requests
              {pendingCount > 0 && (
                <Badge className="bg-red-500 text-white text-xs ml-2">
                  {pendingCount}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="scan" className="data-[state=active]:bg-orange-600 data-[state=active]:text-white gap-2">
              <QrCode className="w-4 h-4" />
              Scan QR Code
            </TabsTrigger>
            <TabsTrigger value="otp" className="data-[state=active]:bg-orange-600 data-[state=active]:text-white gap-2">
              <Shield className="w-4 h-4" />
              Verify OTP
            </TabsTrigger>
            <TabsTrigger value="logs" className="data-[state=active]:bg-orange-600 data-[state=active]:text-white gap-2">
              <FileText className="w-4 h-4" />
              Realtime Logs
            </TabsTrigger>
          </TabsList>

          {/* Visitor Requests Tab */}
          <TabsContent value="requests" className="space-y-4">
            <Card className="bg-white shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4">Visitor Pass Requests</h2>
              
              {/* Sub-tabs for request status */}
              <Tabs value={requestsTab} onValueChange={(v: any) => setRequestsTab(v)}>
                <TabsList className="bg-gray-100 mb-4">
                  <TabsTrigger value="pending" className="data-[state=active]:bg-yellow-500 data-[state=active]:text-white">
                    Pending ({visitorPasses.filter(p => p.status === 'pending_guard_approval' || p.status === 'pending').length})
                  </TabsTrigger>
                  <TabsTrigger value="approved" className="data-[state=active]:bg-green-500 data-[state=active]:text-white">
                    Approved ({visitorPasses.filter(p => p.status === 'approved').length})
                  </TabsTrigger>
                  <TabsTrigger value="rejected" className="data-[state=active]:bg-red-500 data-[state=active]:text-white">
                    Rejected ({visitorPasses.filter(p => p.status === 'rejected').length})
                  </TabsTrigger>
                </TabsList>

                {/* Request Cards */}
                <div className="space-y-4 max-h-[600px] overflow-y-auto">
                  {filteredPasses.length === 0 ? (
                    <div className="text-center py-12 text-gray-400">
                      <AlertCircle className="w-16 h-16 mx-auto mb-3 opacity-30" />
                      <p>No {requestsTab} visitor requests</p>
                    </div>
                  ) : (
                    filteredPasses.map(pass => (
                      <Card key={pass.id} className="p-4 border-2 hover:border-orange-300 transition-colors">
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex-1">
                            <h3 className="font-semibold text-lg text-gray-900">{pass.full_name}</h3>
                            <p className="text-sm text-gray-600">{pass.purpose}</p>
                          </div>
                          <Badge className={
                            pass.status === 'approved' ? 'bg-green-100 text-green-800' :
                            pass.status === 'rejected' ? 'bg-red-100 text-red-800' :
                            'bg-yellow-100 text-yellow-800'
                          }>
                            {pass.status === 'pending_guard_approval' ? 'PENDING' : pass.status.toUpperCase()}
                          </Badge>
                        </div>

                        <div className="grid grid-cols-2 gap-3 mb-3 text-sm bg-gray-50 rounded-lg p-3">
                          <div>
                            <p className="text-gray-500 text-xs">Contact:</p>
                            <p className="font-medium">{pass.contact_number}</p>
                          </div>
                          <div>
                            <p className="text-gray-500 text-xs">Email:</p>
                            <p className="font-medium text-xs">{pass.email}</p>
                          </div>
                          <div>
                            <p className="text-gray-500 text-xs">ID Type:</p>
                            <p className="font-medium">{pass.visitor_id_type}</p>
                          </div>
                          <div>
                            <p className="text-gray-500 text-xs">ID Number:</p>
                            <p className="font-medium">{pass.visitor_id_number}</p>
                          </div>
                          {pass.person_to_visit && (
                            <div className="col-span-2">
                              <p className="text-gray-500 text-xs">Person to Visit:</p>
                              <p className="font-medium">{pass.person_to_visit}</p>
                            </div>
                          )}
                        </div>

                        {requestsTab === 'pending' && (
                          <div className="space-y-3">{selectedForAction === pass.id ? (
                            <div className="space-y-2">
                              <Textarea
                                placeholder="Enter rejection reason (required for rejection)..."
                                value={rejectionNotes}
                                onChange={(e) => setRejectionNotes(e.target.value)}
                                rows={3}
                                className="text-sm"
                              />
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  onClick={() => handleApproveVisitor(pass.id)}
                                  className="flex-1 bg-green-600 hover:bg-green-700 gap-2"
                                  disabled={loading}
                                >
                                  <CheckCircle className="w-4 h-4" />
                                  Confirm Approve
                                </Button>
                                <Button
                                  size="sm"
                                  onClick={() => handleRejectVisitor(pass.id)}
                                  className="flex-1 bg-red-600 hover:bg-red-700 gap-2"
                                  disabled={loading}
                                >
                                  <XCircle className="w-4 h-4" />
                                  Confirm Reject
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    setSelectedForAction(null);
                                    setRejectionNotes('');
                                  }}
                                >
                                  Cancel
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                onClick={() => setSelectedForAction(pass.id)}
                                className="flex-1 bg-orange-600 hover:bg-orange-700 gap-2"
                              >
                                <Eye className="w-4 h-4" />
                                Review & Take Action
                              </Button>
                            </div>
                          )}
                          </div>
                        )}

                        {requestsTab === 'approved' && pass.qr_code_url && (
                          <div className="mt-3 flex items-center gap-3 bg-green-50 p-3 rounded-lg">
                            <img src={pass.qr_code_url} alt="QR Code" className="w-16 h-16 border-2 border-green-300 rounded" />
                            <div className="text-sm">
                              <p className="font-semibold text-green-900">✓ Approved & Ready</p>
                              <p className="text-xs text-green-700">QR Number: {pass.qr_number || pass.pass_code || pass.id}</p>
                              <p className="text-xs text-green-700">Approved by: {pass.approved_by}</p>
                              <p className="text-xs text-green-700">{new Date(pass.approved_at).toLocaleString()}</p>
                            </div>
                          </div>
                        )}

                        {requestsTab === 'rejected' && (
                          <div className="mt-3 bg-red-50 p-3 rounded-lg">
                            <p className="text-xs text-red-800 font-semibold mb-1">Rejection Reason:</p>
                            <p className="text-sm text-red-900">{pass.rejection_reason}</p>
                            <p className="text-xs text-red-700 mt-2">Rejected by: {pass.rejected_by}</p>
                          </div>
                        )}
                      </Card>
                    ))
                  )}
                </div>
              </Tabs>
            </Card>
          </TabsContent>

          {/* Scan QR Code Tab */}
          <TabsContent value="scan" className="space-y-4">
            <Card className="bg-white shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4">Scan QR Code</h2>
              
              {/* Sub-tabs for pass type */}
              <Tabs value={scanTab} onValueChange={(v: any) => setScanTab(v)}>
                <TabsList className="bg-gray-100 mb-4">
                  <TabsTrigger value="visitor" className="data-[state=active]:bg-orange-600 data-[state=active]:text-white gap-2">
                    <User className="w-4 h-4" />
                    Visitor Pass
                  </TabsTrigger>
                  <TabsTrigger value="employee" className="data-[state=active]:bg-orange-600 data-[state=active]:text-white gap-2">
                    <User className="w-4 h-4" />
                    Employee/Office Head Pass
                  </TabsTrigger>
                </TabsList>

                <div className="space-y-4">
                  {/* QR Input */}
                  <div>
                    <Label>Scan or Enter QR Code Data</Label>
                    <div className="flex gap-2 mt-2">
                      <Input
                        placeholder="Enter QR number (e.g. VP-1234) or paste QR JSON data..."
                        value={qrInput}
                        onChange={(e) => setQrInput(e.target.value)}
                        className="flex-1 border-orange-300 focus:border-orange-500"
                      />
                      <Button
                        onClick={() => setShowCamera(true)}
                        disabled={loading}
                        className="bg-blue-600 hover:bg-blue-700 gap-2"
                      >
                        <Camera className="w-4 h-4" />
                        Camera
                      </Button>
                      <Button
                        onClick={handleScanQR}
                        disabled={loading}
                        className="bg-orange-600 hover:bg-orange-700 gap-2"
                      >
                        <QrCode className="w-4 h-4" />
                        Verify
                      </Button>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      💡 Tip: Use Camera to scan QR codes or manually enter the QR number
                    </p>
                  </div>

                  {/* Scanned Pass Details */}
                  {scannedData && (
                    <Card className="p-6 border-2 border-green-500 bg-green-50">
                      <div className="flex items-start justify-between mb-4">
                        <h3 className="text-lg font-semibold">
                          {scanTab === 'visitor' ? 'Visitor' : 'Employee'} Pass Details
                        </h3>
                        <Badge className="bg-green-600 text-white">
                          <CheckCircle className="w-4 h-4 mr-1" />
                          VALIDATED
                        </Badge>
                      </div>

                      {/* Expiration Status */}
                      <div className="mb-4">
                        <ExpirationStatusBadge
                          pass={{
                            id: scannedData.id,
                            type: scanTab === 'visitor' ? 'visitor' : (scannedData.is_office_head ? 'office_head' : 'employee'),
                            approved_at: scannedData.approved_at,
                            first_use_at: scannedData.first_use_at,
                            expired_at: scannedData.expired_at,
                            expiration_reason: scannedData.expiration_reason,
                            is_expired: scannedData.is_expired || false,
                            user_email: scannedData.email || scannedData.employee_email,
                            user_phone: scannedData.contact_number,
                            user_name: scannedData.full_name || scannedData.employee_name
                          }}
                          showDetails={true}
                        />
                      </div>

                      {/* Personal Info */}
                      <div className="bg-white rounded-lg p-4 mb-4">
                        <h4 className="text-sm font-semibold text-gray-700 mb-3">Personal Information</h4>
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          <div>
                            <p className="text-gray-600">Name:</p>
                            <p className="font-medium">{scannedData.full_name || scannedData.employee_name}</p>
                          </div>
                          {scannedData.employee_id && (
                            <div>
                              <p className="text-gray-600">Employee ID:</p>
                              <p className="font-medium">{scannedData.employee_id}</p>
                            </div>
                          )}
                          <div>
                            <p className="text-gray-600">Contact:</p>
                            <p className="font-medium">{scannedData.contact_number}</p>
                          </div>
                          {scannedData.purpose && (
                            <div className="col-span-2">
                              <p className="text-gray-600">Purpose:</p>
                              <p className="font-medium">{scannedData.purpose}</p>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-3">
                        <Button
                          onClick={handleRecordEntry}
                          disabled={loading}
                          className="flex-1 bg-green-600 hover:bg-green-700 gap-2"
                        >
                          <LogIn className="w-4 h-4" />
                          Record Entry
                        </Button>
                        <Button
                          onClick={handleRecordExit}
                          disabled={loading}
                          className="flex-1 bg-blue-600 hover:bg-blue-700 gap-2"
                        >
                          <ArrowRight className="w-4 h-4" />
                          Record Exit
                        </Button>
                      </div>
                    </Card>
                  )}
                </div>
              </Tabs>
            </Card>
          </TabsContent>

          {/* OTP Verification Tab */}
          <TabsContent value="otp" className="space-y-4">
            <Card className="bg-white shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4">Verify OTP</h2>
              
              <div className="space-y-4">
                {/* OTP Input */}
                <div>
                  <Label>Enter OTP Code</Label>
                  <div className="flex gap-2 mt-2">
                    <Input
                      placeholder="Enter 6-digit OTP code provided by visitor..."
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      maxLength={6}
                      className="flex-1 border-orange-300 focus:border-orange-500 text-center text-2xl tracking-widest"
                    />
                    <Button
                      onClick={handleVerifyOTP}
                      disabled={loading || !otpCode.trim() || otpCode.trim().length !== 6}
                      className="bg-orange-600 hover:bg-orange-700 gap-2"
                    >
                      <Shield className="w-4 h-4" />
                      Verify
                    </Button>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    💡 Visitor will provide the 6-digit OTP sent to their phone/email
                  </p>
                </div>

                {/* OTP Verification Process */}
                {otpVerifying && (
                  <Card className="p-6 border-2 border-green-500 bg-green-50">
                    <div className="flex items-start justify-between mb-4">
                      <h3 className="text-lg font-semibold">
                        OTP Verification
                      </h3>
                      <Badge className="bg-green-600 text-white">
                        <CheckCircle className="w-4 h-4 mr-1" />
                        PROCESSING
                      </Badge>
                    </div>

                    {/* OTP Details */}
                    <div className="mb-4">
                      <div className="grid grid-cols-2 gap-3 text-sm bg-gray-50 rounded-lg p-3">
                        <div>
                          <p className="text-gray-500 text-xs">Visitor Name:</p>
                          <p className="font-medium">{otpVisitorName}</p>
                        </div>
                        <div>
                          <p className="text-gray-500 text-xs">Pass ID:</p>
                          <p className="font-medium">{otpPassId}</p>
                        </div>
                        <div>
                          <p className="text-gray-500 text-xs">OTP Code:</p>
                          <p className="font-medium">{otpCode}</p>
                        </div>
                        <div>
                          <p className="text-gray-500 text-xs">Type:</p>
                          <p className="font-medium">{otpType === 'entry' ? 'Entry' : 'Exit'}</p>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3">
                      <Button
                        onClick={() => {
                          setOtpVerifying(false);
                          setOtpCode('');
                        }}
                        disabled={loading}
                        className="flex-1 bg-red-600 hover:bg-red-700 gap-2"
                      >
                        <XCircle className="w-4 h-4" />
                        Cancel
                      </Button>
                      <Button
                        onClick={handleConfirmOTP}
                        disabled={loading}
                        className="flex-1 bg-green-600 hover:bg-green-700 gap-2"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Confirm
                      </Button>
                    </div>
                  </Card>
                )}
              </div>
            </Card>
          </TabsContent>

          {/* Realtime Logs Tab */}
          <TabsContent value="logs" className="space-y-4">
            <Card className="bg-white shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4">Realtime Logs</h2>
              
              <RealtimeLogs />
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Profile Modal */}
      {showProfile && (
        <ProfilePage
          userData={{
            first_name: guardData.first_name,
            last_name: guardData.last_name,
            position: guardData.position,
            email: guardData.email,
            contact_number: guardData.contact_number,
            employee_id: guardData.employee_id,
            profile_picture: guardData.profile_picture
          }}
          userRole="guard"
          onClose={() => setShowProfile(false)}
          onUpdate={(updatedData) => {
            // Update guard data
            console.log('Profile updated:', updatedData);
            setShowProfile(false);
          }}
        />
      )}

      {/* Camera Scanner Modal */}
      {showCamera && (
        <QRCameraScanner
          onScan={(data) => {
            setQrInput(data);
            setShowCamera(false);
            // Automatically trigger scan after camera reads QR code
            setTimeout(() => handleScanQR(), 100);
          }}
          onClose={() => setShowCamera(false)}
        />
      )}
    </div>
  );
}