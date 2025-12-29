import { useState, useEffect } from "react";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Badge } from "../ui/badge";
import { Download, RefreshCw, Filter, User, Briefcase, Clock } from "lucide-react";
import { projectId, publicAnonKey } from "../../utils/supabase/info";

interface LogEntry {
  id: string;
  type: "visitor" | "employee" | "office_head";
  name: string;
  email?: string;
  department?: string;
  purpose: string;
  timestamp: string;
  status: string;
}

export function RealtimeLogs() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<"all" | "visitor" | "employee" | "office_head">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("");

  useEffect(() => {
    loadLogs();
    
    // Listen for storage changes (cross-tab updates)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'visitor_passes' || e.key === 'gate_pass_requests' || e.key === 'realtime_logs') {
        console.log('Storage changed, refreshing logs...');
        loadLogs();
      }
    };
    
    // Listen for custom event (same-tab updates)
    const handleDataUpdate = () => {
      console.log('Data updated, refreshing logs...');
      loadLogs();
    };
    
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('visitorDataUpdated', handleDataUpdate);
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(loadLogs, 30000);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('visitorDataUpdated', handleDataUpdate);
    };
  }, []);

  useEffect(() => {
    applyFilters();
  }, [logs, filterType, searchQuery, dateFilter]);

  const loadLogs = async () => {
    setLoading(true);
    try {
      // Always regenerate logs from visitor_passes and gate_pass_requests to ensure accuracy
      generateLogsFromPasses();
    } catch (err) {
      console.error("Error loading logs:", err);
      generateLogsFromPasses();
    } finally {
      setLoading(false);
    }
  };

  const generateLogsFromPasses = () => {
    // Load from visitor_passes and gate_pass_requests
    const visitorPasses = JSON.parse(localStorage.getItem('visitor_passes') || '[]');
    const gatePasses = JSON.parse(localStorage.getItem('gate_pass_requests') || '[]');
    
    console.log('Generating logs from passes...');
    console.log('Visitor passes:', visitorPasses.length);
    console.log('Gate passes:', gatePasses.length);
    
    const visitorLogs = visitorPasses
      .filter((p: any) => p.status === 'approved')
      .map((p: any) => ({
        id: p.id,
        type: "visitor" as const,
        name: p.full_name,
        email: p.email || "",
        department: p.office_department || "",
        purpose: p.purpose,
        timestamp: p.approved_at || p.created_at,
        status: "Approved"
      }));
    
    const employeeLogs = gatePasses
      .filter((p: any) => p.status === 'approved')
      .map((p: any) => ({
        id: p.id,
        type: (p.is_office_head ? "office_head" : "employee") as const,
        name: p.employee_name,
        email: p.employee_email || "",
        department: p.department || "",
        purpose: p.purpose,
        timestamp: p.approved_at || p.created_at,
        status: "Approved"
      }));
    
    const combinedLogs = [...visitorLogs, ...employeeLogs].sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
    
    console.log(`Generated ${visitorLogs.length} visitor logs and ${employeeLogs.length} employee logs`);
    console.log('Combined logs:', combinedLogs.length);
    
    if (combinedLogs.length > 0) {
      setLogs(combinedLogs);
      // Save to realtime_logs for backup
      localStorage.setItem('realtime_logs', JSON.stringify(combinedLogs));
    } else {
      // Fallback to mock data only if no passes exist
      const mockLogs = [
        {
          id: "1",
          type: "visitor" as const,
          name: "Juan Dela Cruz",
          email: "juan@example.com",
          department: "Registrar",
          purpose: "Document Request",
          timestamp: new Date().toISOString(),
          status: "Approved"
        },
        {
          id: "2",
          type: "employee" as const,
          name: "Maria Santos",
          email: "maria@initaocollege.edu",
          department: "Finance Office",
          purpose: "Bank Transaction",
          timestamp: new Date(Date.now() - 3600000).toISOString(),
          status: "Approved"
        }
      ];
      setLogs(mockLogs);
      console.log("Using mock data for demonstration");
    }
  };

  const applyFilters = () => {
    let filtered = [...logs];

    // Filter by type
    if (filterType !== "all") {
      filtered = filtered.filter(log => log.type === filterType);
    }

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(log =>
        log.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.department?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by date
    if (dateFilter) {
      filtered = filtered.filter(log =>
        log.timestamp.startsWith(dateFilter)
      );
    }

    setFilteredLogs(filtered);
  };

  const exportToCSV = () => {
    const headers = ["Type", "Name", "Email", "Department", "Purpose", "Status", "Timestamp"];
    const rows = filteredLogs.map(log => [
      log.type,
      log.name,
      log.email || "N/A",
      log.department || "N/A",
      log.purpose,
      log.status,
      new Date(log.timestamp).toLocaleString()
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `realtime-logs-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      <Card className="bg-white p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl text-gray-900">Real-time Activity Logs</h2>
            <p className="text-sm text-gray-600">Live monitoring of all visitor and employee activities</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={loadLogs} variant="outline" size="sm" className="gap-2">
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button onClick={exportToCSV} variant="outline" size="sm" className="gap-2">
              <Download className="w-4 h-4" />
              Export CSV
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
          <div className="space-y-2">
            <Label>Filter by Type</Label>
            <Select value={filterType} onValueChange={(value: any) => setFilterType(value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="visitor">Visitors Only</SelectItem>
                <SelectItem value="employee">Employees Only</SelectItem>
                <SelectItem value="office_head">Office Heads Only</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Search Name/Email</Label>
            <Input
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label>Filter by Date</Label>
            <Input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            />
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-blue-700">Total Entries</p>
            <p className="text-2xl text-blue-900">{filteredLogs.length}</p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <p className="text-sm text-green-700">Visitors</p>
            <p className="text-2xl text-green-900">{filteredLogs.filter(l => l.type === "visitor").length}</p>
          </div>
          <div className="bg-orange-50 p-4 rounded-lg">
            <p className="text-sm text-orange-700">Employees</p>
            <p className="text-2xl text-orange-900">{filteredLogs.filter(l => l.type === "employee").length}</p>
          </div>
        </div>

        {/* Logs Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b-2 border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-xs text-gray-700 uppercase">Timestamp</th>
                <th className="px-4 py-3 text-left text-xs text-gray-700 uppercase">Type</th>
                <th className="px-4 py-3 text-left text-xs text-gray-700 uppercase">Name</th>
                <th className="px-4 py-3 text-left text-xs text-gray-700 uppercase">Email</th>
                <th className="px-4 py-3 text-left text-xs text-gray-700 uppercase">Department</th>
                <th className="px-4 py-3 text-left text-xs text-gray-700 uppercase">Purpose</th>
                <th className="px-4 py-3 text-left text-xs text-gray-700 uppercase">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2" />
                    Loading logs...
                  </td>
                </tr>
              ) : filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                    No logs found matching the filters
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <Badge 
                        variant={log.type === 'visitor' ? 'default' : log.type === 'office_head' ? 'secondary' : 'outline'}
                        className={
                          log.type === 'visitor' 
                            ? 'bg-blue-100 text-blue-800' 
                            : log.type === 'office_head'
                            ? 'bg-orange-100 text-orange-800'
                            : 'bg-purple-100 text-purple-800'
                        }
                      >
                        {log.type === 'visitor' ? 'Visitor' : log.type === 'office_head' ? 'Office Head' : 'Employee'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">{log.name}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{log.email}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{log.department}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{log.purpose}</td>
                    <td className="px-4 py-3 text-sm">
                      <Badge
                        variant={
                          log.status === 'Approved' || log.status === 'Checked In'
                            ? 'default'
                            : log.status === 'Pending'
                            ? 'secondary'
                            : 'destructive'
                        }
                        className={
                          log.status === 'Approved' || log.status === 'Checked In'
                            ? 'bg-green-100 text-green-800'
                            : log.status === 'Pending'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                        }
                      >
                        {log.status}
                      </Badge>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}