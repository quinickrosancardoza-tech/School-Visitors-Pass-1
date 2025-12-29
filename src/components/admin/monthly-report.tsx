import { useState, useEffect } from "react";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { Label } from "../ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Download } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { projectId, publicAnonKey } from "../../utils/supabase/info";

interface MonthlyData {
  week: string;
  visitors: number;
  employees: number;
  total: number;
}

interface MonthlySummary {
  month: string;
  totalVisitors: number;
  totalEmployees: number;
  totalActivities: number;
  weeklyData: MonthlyData[];
  departmentBreakdown: { department: string; count: number }[];
}

const COLORS = ['#f97316', '#3b82f6', '#8b5cf6', '#10b981', '#ef4444', '#f59e0b', '#06b6d4', '#ec4899'];

export function MonthlyReport() {
  const [summary, setSummary] = useState<MonthlySummary | null>(null);
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadMonthlyReport();
    
    // Auto-refresh every 10 seconds
    const interval = setInterval(() => {
      loadMonthlyReport();
    }, 10000);
    
    // Listen for storage changes (when guard records entry)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'visitor_passes' || e.key === 'gate_pass_requests') {
        console.log('Storage changed, refreshing monthly report...');
        loadMonthlyReport();
      }
    };
    
    // Listen for custom event (same-tab updates)
    const handleVisitorDataUpdate = () => {
      console.log('Visitor data updated, refreshing monthly report...');
      loadMonthlyReport();
    };
    
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('visitorDataUpdated', handleVisitorDataUpdate);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('visitorDataUpdated', handleVisitorDataUpdate);
    };
  }, [selectedMonth]);

  const loadMonthlyReport = async () => {
    setLoading(true);
    
    // Always calculate from localStorage (real-time data)
    generateMockData();
    
    setLoading(false);
  };

  const generateMockData = () => {
    // Try to load real data from localStorage first
    const visitorPasses = JSON.parse(localStorage.getItem('visitor_passes') || '[]');
    const gatePasses = JSON.parse(localStorage.getItem('gate_pass_requests') || '[]');
    
    console.log('=== MONTHLY REPORT DEBUG START ===');
    console.log('Selected Month:', selectedMonth);
    console.log('All Visitor Passes:', visitorPasses);
    console.log('Visitors with time_in:', visitorPasses.filter((p: any) => p.time_in));
    
    // Parse selected month
    const [year, month] = selectedMonth.split('-').map(Number);
    const monthStart = new Date(year, month - 1, 1, 0, 0, 0, 0);
    const monthEnd = new Date(year, month, 0, 23, 59, 59, 999); // Last day of month
    
    console.log('Month Range:', {
      start: monthStart.toISOString(),
      startLocal: monthStart.toString(),
      end: monthEnd.toISOString(),
      endLocal: monthEnd.toString()
    });
    
    // Group data by weeks
    const weeklyData: MonthlyData[] = [];
    const departmentMap = new Map<string, number>();
    let totalVisitors = 0;
    let totalEmployees = 0;
    
    // Calculate 5 weeks to cover full month (up to 31 days)
    for (let weekNum = 1; weekNum <= 5; weekNum++) {
      const weekStart = new Date(monthStart);
      weekStart.setDate(1 + (weekNum - 1) * 7);
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      weekEnd.setHours(23, 59, 59, 999);
      
      // Skip if week starts after month ends
      if (weekStart > monthEnd) break;
      
      // Adjust weekEnd if it goes past month end
      if (weekEnd > monthEnd) {
        weekEnd.setTime(monthEnd.getTime());
      }
      
      console.log(`Week ${weekNum} range:`, {
        start: weekStart.toISOString(),
        end: weekEnd.toISOString()
      });
      
      // Count visitors for this week - ONLY count if they actually checked in (time_in exists)
      const weekVisitors = visitorPasses.filter((p: any) => {
        if (!p.time_in) return false; // Only count visitors who actually checked in
        const checkinDate = new Date(p.time_in);
        const inRange = checkinDate >= weekStart && checkinDate <= weekEnd;
        if (inRange) {
          console.log(`Visitor in Week ${weekNum}:`, {
            name: p.full_name,
            time_in: p.time_in,
            checkinDate: checkinDate.toISOString()
          });
        }
        return inRange;
      }).length;
      
      // Count employees for this week - ONLY count if they actually checked in (time_in exists)
      const weekEmployees = gatePasses.filter((p: any) => {
        if (!p.time_in) return false; // Only count employees who actually checked in
        const checkinDate = new Date(p.time_in);
        return checkinDate >= weekStart && checkinDate <= weekEnd;
      }).length;
      
      weeklyData.push({
        week: `Week ${weekNum}`,
        visitors: weekVisitors,
        employees: weekEmployees,
        total: weekVisitors + weekEmployees
      });
      
      totalVisitors += weekVisitors;
      totalEmployees += weekEmployees;
    }
    
    console.log('Total Visitors (from weeks):', totalVisitors);
    console.log('Total Employees (from weeks):', totalEmployees);
    
    // Calculate department breakdown from all visitors who checked in during the month
    visitorPasses.filter((p: any) => {
      if (!p.time_in) return false; // Only count visitors who actually checked in
      const checkinDate = new Date(p.time_in);
      const inRange = checkinDate >= monthStart && checkinDate <= monthEnd;
      if (inRange) {
        console.log('Visitor in month:', {
          name: p.full_name,
          time_in: p.time_in,
          checkinDate: checkinDate.toISOString()
        });
      }
      return inRange;
    }).forEach((p: any) => {
      const dept = p.office_department || 'Others';
      departmentMap.set(dept, (departmentMap.get(dept) || 0) + 1);
    });
    
    gatePasses.filter((p: any) => {
      if (!p.time_in) return false; // Only count employees who actually checked in
      const checkinDate = new Date(p.time_in);
      return checkinDate >= monthStart && checkinDate <= monthEnd;
    }).forEach((p: any) => {
      const dept = p.department || 'Others';
      departmentMap.set(dept, (departmentMap.get(dept) || 0) + 1);
    });
    
    const departmentBreakdown = Array.from(departmentMap.entries())
      .map(([department, count]) => ({ department, count }))
      .sort((a, b) => b.count - a.count);

    console.log('Department Breakdown:', departmentBreakdown);
    console.log('=== MONTHLY REPORT DEBUG END ===');

    setSummary({
      month: selectedMonth,
      totalVisitors,
      totalEmployees,
      totalActivities: totalVisitors + totalEmployees,
      weeklyData,
      departmentBreakdown
    });
    
    console.log(`Generated monthly data: ${totalVisitors} visitors, ${totalEmployees} employees who ACTUALLY checked in`);
  };

  const exportToCSV = () => {
    if (!summary) return;

    const headers = ["Week", "Visitors", "Employees", "Total"];
    const rows = summary.weeklyData.map(d => [d.week, d.visitors, d.employees, d.total]);

    const csvContent = [
      `Monthly Report - ${summary.month}`,
      "",
      "Summary",
      `Total Visitors,${summary.totalVisitors}`,
      `Total Employees,${summary.totalEmployees}`,
      `Total Activities,${summary.totalActivities}`,
      "",
      "Weekly Breakdown",
      headers.join(","),
      ...rows.map(row => row.join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `monthly-report-${selectedMonth}.csv`;
    a.click();
  };

  // Generate month options for the past year
  const monthOptions = [];
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();
  
  for (let i = 0; i < 12; i++) {
    const targetMonth = currentMonth - i;
    const targetYear = currentYear + Math.floor(targetMonth / 12);
    const normalizedMonth = ((targetMonth % 12) + 12) % 12;
    
    const value = `${targetYear}-${String(normalizedMonth + 1).padStart(2, '0')}`;
    const date = new Date(targetYear, normalizedMonth, 1);
    const label = date.toLocaleString('default', { month: 'long', year: 'numeric' });
    monthOptions.push({ value, label });
  }

  return (
    <div className="space-y-6">
      <Card className="bg-white p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl text-gray-900">Monthly Activity Report</h2>
            <p className="text-sm text-gray-600">Comprehensive monthly statistics and trends</p>
          </div>
          <Button onClick={exportToCSV} variant="outline" size="sm" className="gap-2" disabled={!summary}>
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
        </div>

        {/* Month Selector */}
        <div className="mb-6 max-w-xs">
          <Label>Select Month</Label>
          <Select value={selectedMonth} onValueChange={setSelectedMonth}>
            <SelectTrigger className="mt-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {monthOptions.map(option => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="w-12 h-12 border-4 border-orange-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading monthly report...</p>
          </div>
        ) : summary ? (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6">
                <p className="text-sm opacity-90 mb-1">Total Visitors</p>
                <p className="text-4xl mb-2">{summary.totalVisitors}</p>
                <p className="text-xs opacity-75">{summary.month}</p>
              </Card>
              <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-6">
                <p className="text-sm opacity-90 mb-1">Employee Gate Passes</p>
                <p className="text-4xl mb-2">{summary.totalEmployees}</p>
                <p className="text-xs opacity-75">{summary.month}</p>
              </Card>
              <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white p-6">
                <p className="text-sm opacity-90 mb-1">Total Activities</p>
                <p className="text-4xl mb-2">{summary.totalActivities}</p>
                <p className="text-xs opacity-75">{summary.month}</p>
              </Card>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {/* Weekly Trend Bar Chart */}
              <Card className="p-6">
                <h3 className="text-lg mb-4">Weekly Activity Trend</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={summary.weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="week" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="visitors" fill="#3b82f6" name="Visitors" />
                    <Bar dataKey="employees" fill="#8b5cf6" name="Employees" />
                  </BarChart>
                </ResponsiveContainer>
              </Card>

              {/* Pie Chart - Visitor vs Employee */}
              <Card className="p-6">
                <h3 className="text-lg mb-4">Activity Distribution</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Visitors', value: summary.totalVisitors },
                        { name: 'Employees', value: summary.totalEmployees }
                      ]}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      <Cell fill="#3b82f6" />
                      <Cell fill="#8b5cf6" />
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </Card>
            </div>

            {/* Department Breakdown */}
            {summary.departmentBreakdown && summary.departmentBreakdown.length > 0 && (
              <Card className="p-6 mb-6">
                <h3 className="text-lg mb-4">Department Activity Breakdown</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={summary.departmentBreakdown} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="department" type="category" width={150} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#f97316" name="Activities">
                      {summary.departmentBreakdown.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            )}

            {/* Weekly Data Table */}
            <Card className="p-6">
              <h3 className="text-lg mb-4">Weekly Breakdown</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b-2 border-gray-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs text-gray-700 uppercase">Week</th>
                      <th className="px-4 py-3 text-right text-xs text-gray-700 uppercase">Visitors</th>
                      <th className="px-4 py-3 text-right text-xs text-gray-700 uppercase">Employees</th>
                      <th className="px-4 py-3 text-right text-xs text-gray-700 uppercase">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {summary.weeklyData.map((row, idx) => (
                      <tr key={idx} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm text-gray-900">{row.week}</td>
                        <td className="px-4 py-3 text-sm text-right text-blue-900">{row.visitors}</td>
                        <td className="px-4 py-3 text-sm text-right text-purple-900">{row.employees}</td>
                        <td className="px-4 py-3 text-sm text-right font-semibold text-orange-900">{row.total}</td>
                      </tr>
                    ))}
                    <tr className="bg-gray-50 font-semibold">
                      <td className="px-4 py-3 text-sm text-gray-900">Total</td>
                      <td className="px-4 py-3 text-sm text-right text-blue-900">{summary.totalVisitors}</td>
                      <td className="px-4 py-3 text-sm text-right text-purple-900">{summary.totalEmployees}</td>
                      <td className="px-4 py-3 text-sm text-right text-orange-900">{summary.totalActivities}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </Card>
          </>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <p>No data available for the selected month</p>
          </div>
        )}
      </Card>
    </div>
  );
}