import { useState, useEffect } from "react";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Download } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from "recharts";
import { projectId, publicAnonKey } from "../../utils/supabase/info";

interface WeeklyData {
  date: string;
  day: string;
  visitors: number;
  employees: number;
  total: number;
}

export function WeeklyLogs() {
  const [weeklyData, setWeeklyData] = useState<WeeklyData[]>([]);
  const [startDate, setStartDate] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() - date.getDay()); // Start of current week
    return date.toISOString().split('T')[0];
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadWeeklyData();
    
    // Auto-refresh every 10 seconds
    const interval = setInterval(() => {
      loadWeeklyData();
    }, 10000);
    
    // Listen for storage changes (when guard records entry)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'visitor_passes' || e.key === 'gate_pass_requests') {
        console.log('Storage changed, refreshing weekly logs...');
        loadWeeklyData();
      }
    };
    
    // Listen for custom event (same-tab updates)
    const handleVisitorDataUpdate = () => {
      console.log('Visitor data updated, refreshing weekly logs...');
      loadWeeklyData();
    };
    
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('visitorDataUpdated', handleVisitorDataUpdate);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('visitorDataUpdated', handleVisitorDataUpdate);
    };
  }, [startDate]);

  const loadWeeklyData = async () => {
    setLoading(true);
    
    // Always calculate from localStorage (real-time data)
    generateMockData();
    
    setLoading(false);
  };

  const generateMockData = () => {
    // Try to load real data from localStorage first
    const visitorPasses = JSON.parse(localStorage.getItem('visitor_passes') || '[]');
    const gatePasses = JSON.parse(localStorage.getItem('gate_pass_requests') || '[]');
    
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const start = new Date(startDate);
    const weekData: WeeklyData[] = [];
    
    for (let i = 0; i < 7; i++) {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      const dateStr = date.toISOString().split('T')[0];
      
      // Count visitors for this day - ONLY count if they actually checked in (time_in exists)
      const dayVisitors = visitorPasses.filter((p: any) => {
        if (!p.time_in) return false; // Only count visitors who actually checked in
        const checkinDate = new Date(p.time_in).toISOString().split('T')[0];
        return checkinDate === dateStr;
      }).length;
      
      // Count employees for this day - ONLY count if they actually checked in (time_in exists)
      const dayEmployees = gatePasses.filter((p: any) => {
        if (!p.time_in) return false; // Only count employees who actually checked in
        const checkinDate = new Date(p.time_in).toISOString().split('T')[0];
        return checkinDate === dateStr;
      }).length;
      
      weekData.push({
        date: dateStr,
        day: days[i],
        visitors: dayVisitors,
        employees: dayEmployees,
        total: dayVisitors + dayEmployees
      });
    }
    
    setWeeklyData(weekData);
    localStorage.setItem(`weekly_logs_${startDate}`, JSON.stringify(weekData));
    console.log(`Generated weekly data from ${weekData.reduce((sum, d) => sum + d.visitors, 0)} visitors and ${weekData.reduce((sum, d) => sum + d.employees, 0)} employees who ACTUALLY checked in`);
  };

  const exportToCSV = () => {
    const headers = ["Date", "Day", "Visitors", "Employees", "Total"];
    const rows = weeklyData.map(d => [d.date, d.day, d.visitors, d.employees, d.total]);

    const csvContent = [
      headers.join(","),
      ...rows.map(row => row.join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `weekly-logs-${startDate}.csv`;
    a.click();
  };

  const totalVisitors = weeklyData.reduce((sum, d) => sum + d.visitors, 0);
  const totalEmployees = weeklyData.reduce((sum, d) => sum + d.employees, 0);
  const totalActivities = totalVisitors + totalEmployees;

  return (
    <div className="space-y-6">
      <Card className="bg-white p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl text-gray-900">Weekly Activity Logs</h2>
            <p className="text-sm text-gray-600">7-day activity trends and patterns</p>
          </div>
          <Button onClick={exportToCSV} variant="outline" size="sm" className="gap-2" disabled={weeklyData.length === 0}>
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
        </div>

        {/* Week Selector */}
        <div className="mb-6 max-w-xs">
          <Label htmlFor="startDate">Week Starting</Label>
          <Input
            id="startDate"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="mt-1"
          />
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="w-12 h-12 border-4 border-orange-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading weekly data...</p>
          </div>
        ) : weeklyData.length > 0 ? (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <Card className="bg-blue-50 border-blue-200 p-4">
                <p className="text-sm text-blue-700">Total Visitors</p>
                <p className="text-3xl text-blue-900">{totalVisitors}</p>
              </Card>
              <Card className="bg-purple-50 border-purple-200 p-4">
                <p className="text-sm text-purple-700">Total Employees</p>
                <p className="text-3xl text-purple-900">{totalEmployees}</p>
              </Card>
              <Card className="bg-orange-50 border-orange-200 p-4">
                <p className="text-sm text-orange-700">Total Activities</p>
                <p className="text-3xl text-orange-900">{totalActivities}</p>
              </Card>
            </div>

            {/* Bar Chart */}
            <Card className="p-6 mb-6">
              <h3 className="text-lg mb-4">Daily Breakdown (Bar Chart)</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="visitors" fill="#3b82f6" name="Visitors" />
                  <Bar dataKey="employees" fill="#8b5cf6" name="Employees" />
                </BarChart>
              </ResponsiveContainer>
            </Card>

            {/* Line Chart */}
            <Card className="p-6 mb-6">
              <h3 className="text-lg mb-4">Activity Trend (Line Chart)</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="total" stroke="#f97316" strokeWidth={2} name="Total Activities" />
                  <Line type="monotone" dataKey="visitors" stroke="#3b82f6" strokeWidth={2} name="Visitors" />
                  <Line type="monotone" dataKey="employees" stroke="#8b5cf6" strokeWidth={2} name="Employees" />
                </LineChart>
              </ResponsiveContainer>
            </Card>

            {/* Data Table */}
            <Card className="p-6">
              <h3 className="text-lg mb-4">Detailed Data</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b-2 border-gray-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs text-gray-700 uppercase">Date</th>
                      <th className="px-4 py-3 text-left text-xs text-gray-700 uppercase">Day</th>
                      <th className="px-4 py-3 text-right text-xs text-gray-700 uppercase">Visitors</th>
                      <th className="px-4 py-3 text-right text-xs text-gray-700 uppercase">Employees</th>
                      <th className="px-4 py-3 text-right text-xs text-gray-700 uppercase">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {weeklyData.map((row, idx) => (
                      <tr key={idx} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm text-gray-900">{row.date}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{row.day}</td>
                        <td className="px-4 py-3 text-sm text-right text-blue-900">{row.visitors}</td>
                        <td className="px-4 py-3 text-sm text-right text-purple-900">{row.employees}</td>
                        <td className="px-4 py-3 text-sm text-right font-semibold text-orange-900">{row.total}</td>
                      </tr>
                    ))}
                    <tr className="bg-gray-50 font-semibold">
                      <td colSpan={2} className="px-4 py-3 text-sm text-gray-900">Total</td>
                      <td className="px-4 py-3 text-sm text-right text-blue-900">{totalVisitors}</td>
                      <td className="px-4 py-3 text-sm text-right text-purple-900">{totalEmployees}</td>
                      <td className="px-4 py-3 text-sm text-right text-orange-900">{totalActivities}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </Card>
          </>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <p>No data available for the selected week</p>
          </div>
        )}
      </Card>
    </div>
  );
}