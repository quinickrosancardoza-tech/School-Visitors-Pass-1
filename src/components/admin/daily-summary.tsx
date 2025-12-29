import { useState, useEffect } from "react";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Download, Calendar as CalendarIcon } from "lucide-react";
import { projectId, publicAnonKey } from "../../utils/supabase/info";

interface DailyStats {
  date: string;
  totalVisitors: number;
  totalEmployees: number;
  totalOfficeHeads: number;
  pendingRequests: number;
  approvedRequests: number;
  rejectedRequests: number;
}

export function DailySummary() {
  const [stats, setStats] = useState<DailyStats | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadDailySummary();
    
    // Auto-refresh every 10 seconds
    const interval = setInterval(() => {
      loadDailySummary();
    }, 10000);
    
    // Listen for storage changes (when guard records entry)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'visitor_passes' || e.key === 'gate_pass_requests') {
        console.log('Storage changed, refreshing daily summary...');
        loadDailySummary();
      }
    };
    
    // Listen for custom event (same-tab updates)
    const handleVisitorDataUpdate = () => {
      console.log('Visitor data updated, refreshing daily summary...');
      loadDailySummary();
    };
    
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('visitorDataUpdated', handleVisitorDataUpdate);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('visitorDataUpdated', handleVisitorDataUpdate);
    };
  }, [selectedDate]);

  const loadDailySummary = async () => {
    setLoading(true);
    
    // Always calculate from localStorage (real-time data)
    setMockData();
    
    setLoading(false);
  };

  const setMockData = () => {
    // Calculate from localStorage instead of using mock data
    const logs = JSON.parse(localStorage.getItem('realtime_logs') || '[]');
    const visitorPasses = JSON.parse(localStorage.getItem('visitor_passes') || '[]');
    const gatePasses = JSON.parse(localStorage.getItem('gate_pass_requests') || '[]');
    
    console.log('=== DAILY SUMMARY DEBUG START ===');
    console.log('Selected Date:', selectedDate);
    console.log('All Visitor Passes:', visitorPasses);
    console.log('Visitors with time_in:', visitorPasses.filter((p: any) => p.time_in));
    
    // Filter by selected date (use local timezone)
    const [year, month, day] = selectedDate.split('-').map(Number);
    const dateStart = new Date(year, month - 1, day, 0, 0, 0, 0);
    const dateEnd = new Date(year, month - 1, day, 23, 59, 59, 999);
    
    console.log('Date Range:', {
      start: dateStart.toISOString(),
      startLocal: dateStart.toString(),
      end: dateEnd.toISOString(),
      endLocal: dateEnd.toString()
    });
    
    // Count visitors who checked in on this date (time_in)
    const dailyVisitors = visitorPasses.filter((pass: any) => {
      if (!pass.time_in) {
        console.log('Visitor has no time_in:', pass.id);
        return false;
      }
      const timeIn = new Date(pass.time_in);
      const inRange = timeIn >= dateStart && timeIn <= dateEnd;
      console.log('Visitor check:', {
        id: pass.id,
        name: pass.full_name,
        time_in: pass.time_in,
        timeInDate: timeIn.toISOString(),
        timeInLocal: timeIn.toString(),
        inRange
      });
      return inRange;
    });
    
    // Count employees who checked in on this date (time_in) - exclude office heads
    const dailyEmployees = gatePasses.filter((pass: any) => {
      if (!pass.time_in || pass.is_office_head === true) return false;
      const timeIn = new Date(pass.time_in);
      return timeIn >= dateStart && timeIn <= dateEnd;
    });
    
    // Count office heads who checked in on this date (time_in)
    const dailyOfficeHeads = gatePasses.filter((pass: any) => {
      if (!pass.time_in || pass.is_office_head !== true) return false;
      const timeIn = new Date(pass.time_in);
      return timeIn >= dateStart && timeIn <= dateEnd;
    });
    
    console.log('Daily Visitors Found:', dailyVisitors.length);
    console.log('Daily Employees Found:', dailyEmployees.length);
    console.log('Daily Office Heads Found:', dailyOfficeHeads.length);
    console.log('=== DAILY SUMMARY DEBUG END ===');
    
    // Count pending/approved/rejected across all dates
    const pendingVisitors = visitorPasses.filter((p: any) => 
      p.status === 'pending_guard_approval' || p.status === 'pending'
    ).length;
    const pendingEmployees = gatePasses.filter((p: any) => p.status === 'pending').length;
    
    const approvedVisitors = visitorPasses.filter((p: any) => p.status === 'approved').length;
    const approvedEmployees = gatePasses.filter((p: any) => p.status === 'approved').length;
    
    const rejectedVisitors = visitorPasses.filter((p: any) => p.status === 'rejected').length;
    const rejectedEmployees = gatePasses.filter((p: any) => p.status === 'rejected').length;
    
    setStats({
      date: selectedDate,
      totalVisitors: dailyVisitors.length,
      totalEmployees: dailyEmployees.length,
      totalOfficeHeads: dailyOfficeHeads.length,
      pendingRequests: pendingVisitors + pendingEmployees,
      approvedRequests: approvedVisitors + approvedEmployees,
      rejectedRequests: rejectedVisitors + rejectedEmployees
    });
  };

  const exportToCSV = () => {
    if (!stats) return;

    const csvContent = [
      ["Metric", "Count"],
      ["Date", stats.date],
      ["Total Visitors", stats.totalVisitors],
      ["Total Employee Gate Passes", stats.totalEmployees],
      ["Pending Requests", stats.pendingRequests],
      ["Approved Requests", stats.approvedRequests],
      ["Rejected Requests", stats.rejectedRequests],
      ["Total Activities", stats.totalVisitors + stats.totalEmployees + stats.totalOfficeHeads]
    ].map(row => row.join(",")).join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `daily-summary-${selectedDate}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      <Card className="bg-white p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl text-gray-900">Daily Summary</h2>
            <p className="text-sm text-gray-600">Overview of daily activities and statistics</p>
          </div>
          <Button onClick={exportToCSV} variant="outline" size="sm" className="gap-2" disabled={!stats}>
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
        </div>

        {/* Date Filter */}
        <div className="mb-6 max-w-xs">
          <Label htmlFor="date">Select Date</Label>
          <Input
            id="date"
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="mt-1"
          />
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="w-12 h-12 border-4 border-orange-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading summary...</p>
          </div>
        ) : stats ? (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-blue-700 mb-1">Total Visitors</p>
                    <p className="text-4xl text-blue-900">{stats.totalVisitors}</p>
                  </div>
                  <CalendarIcon className="w-12 h-12 text-blue-400" />
                </div>
              </Card>

              <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-purple-700 mb-1">Employee Gate Passes</p>
                    <p className="text-4xl text-purple-900">{stats.totalEmployees}</p>
                  </div>
                  <CalendarIcon className="w-12 h-12 text-purple-400" />
                </div>
              </Card>

              <Card className="bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-amber-700 mb-1">Office Head Passes</p>
                    <p className="text-4xl text-amber-900">{stats.totalOfficeHeads}</p>
                  </div>
                  <CalendarIcon className="w-12 h-12 text-amber-400" />
                </div>
              </Card>

              <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-orange-700 mb-1">Total Activities</p>
                    <p className="text-4xl text-orange-900">{stats.totalVisitors + stats.totalEmployees + stats.totalOfficeHeads}</p>
                  </div>
                  <CalendarIcon className="w-12 h-12 text-orange-400" />
                </div>
              </Card>
            </div>

            {/* Request Status Breakdown */}
            <Card className="bg-gray-50 p-6">
              <h3 className="text-lg mb-4">Employee Gate Pass Requests</h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-yellow-100 border border-yellow-300 rounded-lg p-4 text-center">
                  <p className="text-sm text-yellow-700 mb-1">Pending</p>
                  <p className="text-3xl text-yellow-900">{stats.pendingRequests}</p>
                </div>
                <div className="bg-green-100 border border-green-300 rounded-lg p-4 text-center">
                  <p className="text-sm text-green-700 mb-1">Approved</p>
                  <p className="text-3xl text-green-900">{stats.approvedRequests}</p>
                </div>
                <div className="bg-red-100 border border-red-300 rounded-lg p-4 text-center">
                  <p className="text-sm text-red-700 mb-1">Rejected</p>
                  <p className="text-3xl text-red-900">{stats.rejectedRequests}</p>
                </div>
              </div>
            </Card>

            {/* Summary Table */}
            <Card className="mt-6 p-6">
              <h3 className="text-lg mb-4">Detailed Breakdown</h3>
              <table className="w-full">
                <tbody className="divide-y divide-gray-200">
                  <tr className="hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium text-gray-700">Date</td>
                    <td className="py-3 px-4 text-right text-gray-900">{new Date(stats.date).toLocaleDateString()}</td>
                  </tr>
                  <tr className="hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium text-gray-700">Total Visitors</td>
                    <td className="py-3 px-4 text-right text-gray-900">{stats.totalVisitors}</td>
                  </tr>
                  <tr className="hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium text-gray-700">Total Employee Gate Passes</td>
                    <td className="py-3 px-4 text-right text-gray-900">{stats.totalEmployees}</td>
                  </tr>
                  <tr className="hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium text-gray-700">Total Office Head Passes</td>
                    <td className="py-3 px-4 text-right text-gray-900">{stats.totalOfficeHeads}</td>
                  </tr>
                  <tr className="hover:bg-gray-50 bg-blue-50">
                    <td className="py-3 px-4 font-semibold text-blue-900">Total Activities</td>
                    <td className="py-3 px-4 text-right font-semibold text-blue-900">{stats.totalVisitors + stats.totalEmployees + stats.totalOfficeHeads}</td>
                  </tr>
                </tbody>
              </table>
            </Card>
          </>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <p>No data available for the selected date</p>
          </div>
        )}
      </Card>
    </div>
  );
}