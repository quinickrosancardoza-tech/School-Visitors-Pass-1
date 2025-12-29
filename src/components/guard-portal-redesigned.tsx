import { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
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
  ArrowLeft
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { notificationService } from '../utils/notification-system';
import { passExpirationService } from '../utils/pass-expiration';
import { ExpirationStatusBadge } from './expiration-status-badge';
import { NotificationBadge } from './notification-badge';
import { ProfilePage } from './profile-page';
import logo from "figma:asset/3b2e29454b5de3085d58e72a621f9daaf163f265.png";

interface GuardData {
  email: string;
  first_name: string;
  last_name: string;
  employee_id: string;
  position: string;
  contact_number: string;
}

interface GuardPortalProps {
  guardData: GuardData;
  onLogout: () => void;
  onChangePassword: () => void;
}

interface LogEntry {
  id: string;
  pass_id: string;
  pass_type: 'visitor' | 'employee' | 'office_head';
  action: 'entry' | 'exit' | 'approved' | 'rejected';
  person_name: string;
  person_id?: string;
  timestamp: string;
  guard_name: string;
  notes?: string;
}

export function GuardPortalRedesigned({ guardData, onLogout, onChangePassword }: GuardPortalProps) {
  const [activeTab, setActiveTab] = useState<'scan' | 'logs'>('scan');
  const [scanType, setScanType] = useState<'visitor' | 'employee'>('visitor');
  const [qrInput, setQrInput] = useState('');
  const [scannedData, setScannedData] = useState<any>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<LogEntry[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'visitor' | 'employee'>('all');
  const [filterAction, setFilterAction] = useState<'all' | 'entry' | 'exit'>('all');
  const [rejectionNotes, setRejectionNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [pendingApprovals, setPendingApprovals] = useState<any[]>([]);

  useEffect(() => {
    loadLogs();
    loadPendingApprovals();
    
    // Refresh logs every 10 seconds
    const interval = setInterval(() => {
      loadLogs();
      loadPendingApprovals();
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    applyFilters();
  }, [logs, searchQuery, filterType, filterAction]);

  const loadLogs = () => {
    const storedLogs = localStorage.getItem('guard_logs');
    if (storedLogs) {
      const allLogs = JSON.parse(storedLogs);
      setLogs(allLogs.sort((a: LogEntry, b: LogEntry) => 
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      ));
    }
  };

  const loadPendingApprovals = () => {
    const visitorPasses = JSON.parse(localStorage.getItem('visitor_passes') || '[]');
    const pending = visitorPasses.filter((pass: any) => 
      pass.status === 'pending_guard_approval' && pass.requires_manual_approval
    );
    setPendingApprovals(pending);
  };

  const applyFilters = () => {
    let filtered = logs;

    if (filterType !== 'all') {
      filtered = filtered.filter(log => 
        filterType === 'employee' 
          ? (log.pass_type === 'employee' || log.pass_type === 'office_head')
          : log.pass_type === filterType
      );
    }

    if (filterAction !== 'all') {
      filtered = filtered.filter(log => log.action === filterAction);
    }

    if (searchQuery) {
      filtered = filtered.filter(log =>
        log.person_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.pass_id.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredLogs(filtered);
  };

  const handleScan = async () => {
    if (!qrInput.trim()) {
      toast.error('Please enter QR code data');
      return;
    }

    setLoading(true);
    try {
      // Parse QR code data
      const qrData = JSON.parse(qrInput);
      
      // Find the pass based on type
      let pass = null;
      if (scanType === 'visitor') {
        const visitorPasses = JSON.parse(localStorage.getItem('visitor_passes') || '[]');
        pass = visitorPasses.find((p: any) => p.id === qrData.id);
      } else {
        const gatePassRequests = JSON.parse(localStorage.getItem('gate_pass_requests') || '[]');
        pass = gatePassRequests.find((p: any) => p.id === qrData.id);
      }

      if (!pass) {
        toast.error('❌ Pass Not Found', {
          description: 'No matching pass found in the system',
          duration: 4000
        });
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

      // Check if expired
      const expirationCheck = passExpirationService.isPassExpired({
        id: pass.id,
        type: scanType === 'visitor' ? 'visitor' : (pass.is_office_head ? 'office_head' : 'employee'),
        approved_at: pass.approved_at,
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
      toast.success('✅ Pass Scanned', {
        description: 'Pass validated successfully',
        duration: 3000
      });
    } catch (err) {
      console.error('Error scanning:', err);
      toast.error('❌ Invalid QR Code', {
        description: 'Could not read QR code data',
        duration: 4000
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEntry = async () => {
    if (!scannedData) return;

    setLoading(true);
    try {
      const guardName = `${guardData.first_name} ${guardData.last_name}`;
      const timestamp = new Date().toISOString();

      // Create log entry
      const logEntry: LogEntry = {
        id: `LOG-${Date.now()}`,
        pass_id: scannedData.id,
        pass_type: scanType === 'visitor' ? 'visitor' : (scannedData.is_office_head ? 'office_head' : 'employee'),
        action: 'entry',
        person_name: scannedData.full_name || scannedData.employee_name,
        person_id: scannedData.visitor_id_number || scannedData.employee_id,
        timestamp,
        guard_name: guardName
      };

      // Save log
      const existingLogs = JSON.parse(localStorage.getItem('guard_logs') || '[]');
      existingLogs.push(logEntry);
      localStorage.setItem('guard_logs', JSON.stringify(existingLogs));

      // Update pass with time-in
      if (scanType === 'visitor') {
        const visitorPasses = JSON.parse(localStorage.getItem('visitor_passes') || '[]');
        const updatedPasses = visitorPasses.map((p: any) => 
          p.id === scannedData.id ? { ...p, time_in: timestamp } : p
        );
        localStorage.setItem('visitor_passes', JSON.stringify(updatedPasses));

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

        await notificationService.notifyVisitorEntry(
          scannedData.email,
          scannedData.contact_number,
          scannedData.full_name,
          new Date(timestamp).toLocaleTimeString()
        );
      } else {
        // For employees: update time_in and entry after exit means return
        const gatePassRequests = JSON.parse(localStorage.getItem('gate_pass_requests') || '[]');
        const updatedRequests = gatePassRequests.map((p: any) =>
          p.id === scannedData.id ? { ...p, time_in: timestamp } : p
        );
        localStorage.setItem('gate_pass_requests', JSON.stringify(updatedRequests));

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
          await passExpirationService.markPassAsUsed(scannedData.id, scannedData.is_office_head ? 'office_head' : 'employee', 'entry');
          
          await notificationService.notifyEmployeeEntry(
            scannedData.employee_email,
            scannedData.contact_number,
            scannedData.employee_name,
            new Date(timestamp).toLocaleTimeString()
          );
        }
      }

      toast.success('✅ Entry Recorded', {
        description: `${scannedData.full_name || scannedData.employee_name} checked in at ${new Date(timestamp).toLocaleTimeString()}`,
        duration: 5000
      });

      // Reset
      setScannedData(null);
      setQrInput('');
      loadLogs();
    } catch (err) {
      console.error('Error recording entry:', err);
      toast.error('❌ Error Recording Entry');
    } finally {
      setLoading(false);
    }
  };

  const handleExit = async () => {
    if (!scannedData) return;

    setLoading(true);
    try {
      const guardName = `${guardData.first_name} ${guardData.last_name}`;
      const timestamp = new Date().toISOString();

      // Create log entry
      const logEntry: LogEntry = {
        id: `LOG-${Date.now()}`,
        pass_id: scannedData.id,
        pass_type: scanType === 'visitor' ? 'visitor' : (scannedData.is_office_head ? 'office_head' : 'employee'),
        action: 'exit',
        person_name: scannedData.full_name || scannedData.employee_name,
        person_id: scannedData.visitor_id_number || scannedData.employee_id,
        timestamp,
        guard_name: guardName
      };

      // Save log
      const existingLogs = JSON.parse(localStorage.getItem('guard_logs') || '[]');
      existingLogs.push(logEntry);
      localStorage.setItem('guard_logs', JSON.stringify(existingLogs));

      // Update pass with time-out
      if (scanType === 'visitor') {
        // For visitors: mark as used and expire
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
      } else {
        // For employees: just record exit
        const gatePassRequests = JSON.parse(localStorage.getItem('gate_pass_requests') || '[]');
        const updatedRequests = gatePassRequests.map((p: any) =>
          p.id === scannedData.id ? { ...p, time_out: timestamp } : p
        );
        localStorage.setItem('gate_pass_requests', JSON.stringify(updatedRequests));

        await notificationService.notifyEmployeeExit(
          scannedData.employee_email,
          scannedData.contact_number,
          scannedData.employee_name,
          new Date(timestamp).toLocaleTimeString()
        );
      }

      toast.success('✅ Exit Recorded', {
        description: `${scannedData.full_name || scannedData.employee_name} checked out at ${new Date(timestamp).toLocaleTimeString()}`,
        duration: 5000
      });

      // Reset
      setScannedData(null);
      setQrInput('');
      loadLogs();
    } catch (err) {
      console.error('Error recording exit:', err);
      toast.error('❌ Error Recording Exit');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveVisitor = async (passId: string) => {
    setLoading(true);
    try {
      const visitorPasses = JSON.parse(localStorage.getItem('visitor_passes') || '[]');
      const updatedPasses = visitorPasses.map((p: any) => {
        if (p.id === passId) {
          return {
            ...p,
            status: 'approved',
            approved_by: `${guardData.first_name} ${guardData.last_name}`,
            approved_at: new Date().toISOString()
          };
        }
        return p;
      });
      localStorage.setItem('visitor_passes', JSON.stringify(updatedPasses));

      const approvedPass = updatedPasses.find((p: any) => p.id === passId);
      if (approvedPass) {
        await notificationService.notifyVisitorApproved(
          approvedPass.email,
          approvedPass.contact_number,
          approvedPass.full_name,
          approvedPass.qr_code_url || ''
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

      toast.success('✅ Visitor Approved');
      loadPendingApprovals();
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
      const visitorPasses = JSON.parse(localStorage.getItem('visitor_passes') || '[]');
      const updatedPasses = visitorPasses.map((p: any) => {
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

      const rejectedPass = updatedPasses.find((p: any) => p.id === passId);
      if (rejectedPass) {
        await notificationService.notifyVisitorRejected(
          rejectedPass.email,
          rejectedPass.contact_number,
          rejectedPass.full_name,
          rejectionNotes
        );
      }

      toast.success('✅ Visitor Rejected');
      setRejectionNotes('');
      loadPendingApprovals();
    } catch (err) {
      console.error('Error rejecting:', err);
      toast.error('❌ Rejection Error');
    } finally {
      setLoading(false);
    }
  };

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
              <div className="text-right">
                <p className="text-sm font-medium">{guardData.first_name} {guardData.last_name}</p>
                <p className="text-xs text-gray-600">{guardData.position}</p>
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
                onClick={onChangePassword}
                className="gap-2"
              >
                <Settings className="w-4 h-4" />
                Password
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
        <div className="grid grid-cols-3 gap-6">
          {/* Left: Scan Interface (2 columns) */}
          <div className="col-span-2 space-y-6">
            {/* Scan Type Selector */}
            <Card className="bg-white shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">QR Code Scanner</h2>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant={scanType === 'visitor' ? 'default' : 'outline'}
                    onClick={() => { setScanType('visitor'); setScannedData(null); setQrInput(''); }}
                    className={scanType === 'visitor' ? 'bg-orange-600 hover:bg-orange-700' : ''}
                  >
                    <User className="w-4 h-4 mr-2" />
                    Visitor Pass
                  </Button>
                  <Button
                    size="sm"
                    variant={scanType === 'employee' ? 'default' : 'outline'}
                    onClick={() => { setScanType('employee'); setScannedData(null); setQrInput(''); }}
                    className={scanType === 'employee' ? 'bg-orange-600 hover:bg-orange-700' : ''}
                  >
                    <User className="w-4 h-4 mr-2" />
                    Employee Pass
                  </Button>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <Label>Scan or Enter QR Code Data</Label>
                  <div className="flex gap-2 mt-2">
                    <Input
                      placeholder="Paste QR code JSON data or use scanner..."
                      value={qrInput}
                      onChange={(e) => setQrInput(e.target.value)}
                      className="flex-1 border-orange-300 focus:border-orange-500"
                    />
                    <Button
                      onClick={handleScan}
                      disabled={loading}
                      className="bg-orange-600 hover:bg-orange-700"
                    >
                      <QrCode className="w-4 h-4 mr-2" />
                      Scan
                    </Button>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    Scan QR code or manually paste the code data to validate the pass
                  </p>
                </div>
              </div>
            </Card>

            {/* Scanned Pass Details */}
            {scannedData && (
              <Card className="bg-white shadow-lg p-6">
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {scanType === 'visitor' ? 'Visitor' : 'Employee'} Pass Details
                  </h3>
                  <Badge className="bg-green-100 text-green-800">
                    <CheckCircle className="w-4 h-4 mr-1" />
                    VALIDATED
                  </Badge>
                </div>

                <div className="space-y-4">
                  {/* Expiration Status */}
                  <ExpirationStatusBadge
                    pass={{
                      id: scannedData.id,
                      type: scanType === 'visitor' ? 'visitor' : (scannedData.is_office_head ? 'office_head' : 'employee'),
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

                  {/* Personal Info */}
                  <div className="bg-orange-50 rounded-lg p-4">
                    <h4 className="text-sm font-semibold text-orange-800 mb-3 uppercase tracking-wide">
                      Personal Information
                    </h4>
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
                      {scannedData.visitor_id_type && (
                        <div>
                          <p className="text-gray-600">ID Type:</p>
                          <p className="font-medium">{scannedData.visitor_id_type}</p>
                        </div>
                      )}
                      <div>
                        <p className="text-gray-600">Contact:</p>
                        <p className="font-medium">{scannedData.contact_number}</p>
                      </div>
                    </div>
                  </div>

                  {/* Purpose/Visit Info */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="text-sm font-semibold text-gray-800 mb-3 uppercase tracking-wide">
                      {scanType === 'visitor' ? 'Visit Information' : 'Gate Pass Details'}
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div>
                        <p className="text-gray-600">Purpose:</p>
                        <p className="font-medium">{scannedData.purpose}</p>
                      </div>
                      {scannedData.person_to_visit && (
                        <div>
                          <p className="text-gray-600">Visiting:</p>
                          <p className="font-medium">{scannedData.person_to_visit}</p>
                        </div>
                      )}
                      {scannedData.destination && (
                        <div>
                          <p className="text-gray-600">Destination:</p>
                          <p className="font-medium">{scannedData.destination}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-4 border-t">
                    <Button
                      onClick={handleEntry}
                      disabled={loading}
                      className="flex-1 bg-green-600 hover:bg-green-700 gap-2"
                    >
                      <LogIn className="w-4 h-4" />
                      Record Entry
                    </Button>
                    <Button
                      onClick={handleExit}
                      disabled={loading}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 gap-2"
                    >
                      <ArrowRight className="w-4 h-4" />
                      Record Exit
                    </Button>
                  </div>
                </div>
              </Card>
            )}
          </div>

          {/* Right: Logs & Approvals (1 column) */}
          <div className="space-y-6">
            {/* Pending Approvals */}
            {pendingApprovals.length > 0 && (
              <Card className="bg-white shadow-lg p-4">
                <h3 className="text-sm font-semibold text-orange-600 mb-3 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  Pending Approvals ({pendingApprovals.length})
                </h3>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {pendingApprovals.map((pass) => (
                    <div key={pass.id} className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                      <p className="text-sm font-medium mb-1">{pass.full_name}</p>
                      <p className="text-xs text-gray-600 mb-2">{pass.purpose}</p>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => handleApproveVisitor(pass.id)}
                          className="flex-1 bg-green-600 hover:bg-green-700 text-xs py-1"
                        >
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleRejectVisitor(pass.id)}
                          variant="destructive"
                          className="flex-1 text-xs py-1"
                        >
                          <XCircle className="w-3 h-3 mr-1" />
                          Reject
                        </Button>
                      </div>
                      {pass.id === 'rejecting' && (
                        <Textarea
                          placeholder="Rejection reason..."
                          value={rejectionNotes}
                          onChange={(e) => setRejectionNotes(e.target.value)}
                          className="mt-2 text-xs"
                          rows={2}
                        />
                      )}
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {/* Real-Time Logs */}
            <Card className="bg-white shadow-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-gray-900">Real-Time Logs</h3>
                <Badge className="bg-orange-100 text-orange-800">
                  <Clock className="w-3 h-3 mr-1" />
                  {filteredLogs.length}
                </Badge>
              </div>

              {/* Filters */}
              <div className="space-y-2 mb-4">
                <Input
                  placeholder="Search by name or pass ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="text-sm"
                />
                <div className="flex gap-2">
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value as any)}
                    className="flex-1 text-xs border rounded px-2 py-1"
                  >
                    <option value="all">All Types</option>
                    <option value="visitor">Visitor</option>
                    <option value="employee">Employee</option>
                  </select>
                  <select
                    value={filterAction}
                    onChange={(e) => setFilterAction(e.target.value as any)}
                    className="flex-1 text-xs border rounded px-2 py-1"
                  >
                    <option value="all">All Actions</option>
                    <option value="entry">Entry</option>
                    <option value="exit">Exit</option>
                  </select>
                </div>
              </div>

              {/* Log Entries */}
              <div className="space-y-2 max-h-[600px] overflow-y-auto">
                {filteredLogs.length === 0 ? (
                  <div className="text-center py-8 text-gray-400">
                    <Clock className="w-12 h-12 mx-auto mb-2 opacity-30" />
                    <p className="text-sm">No logs found</p>
                  </div>
                ) : (
                  filteredLogs.map((log) => (
                    <div
                      key={log.id}
                      className="border border-gray-200 rounded-lg p-3 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          {log.action === 'entry' ? (
                            <ArrowLeft className="w-4 h-4 text-green-600" />
                          ) : (
                            <ArrowRight className="w-4 h-4 text-blue-600" />
                          )}
                          <p className="text-sm font-medium">{log.person_name}</p>
                        </div>
                        <Badge
                          className={`text-xs ${
                            log.action === 'entry'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {log.action.toUpperCase()}
                        </Badge>
                      </div>
                      <div className="text-xs text-gray-600 space-y-1">
                        <p>Type: {log.pass_type}</p>
                        <p>Time: {new Date(log.timestamp).toLocaleString()}</p>
                        <p>Guard: {log.guard_name}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        </div>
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
            employee_id: guardData.employee_id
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
    </div>
  );
}