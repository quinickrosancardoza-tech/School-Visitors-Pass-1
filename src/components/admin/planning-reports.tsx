import { useState, useEffect } from "react";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { toast } from "sonner@2.0.3";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  Calendar,
  TrendingUp,
  AlertTriangle,
  Download,
  Users,
  Clock,
  Building,
  Target,
  CheckCircle,
  ChevronRight,
} from "lucide-react";

interface VisitorLog {
  id: string;
  visitor_name: string;
  purpose: string;
  department: string;
  created_at: string;
  expected_exit_time: string;
  status: string;
}

interface FrequencyData {
  name: string;
  count: number;
  percentage?: number;
}

interface EventPrediction {
  eventName: string;
  month: string;
  predictedVisitors: number;
  preparation: string[];
  priority: "high" | "medium" | "low";
  historicalAverage: number;
}

const COLORS = ["#f97316", "#fb923c", "#fdba74", "#fed7aa", "#ffedd5"];

export function PlanningReports() {
  const [logs, setLogs] = useState<VisitorLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState<"frequency" | "planning">("frequency");

  // Frequency data
  const [dailyFrequency, setDailyFrequency] = useState<FrequencyData[]>([]);
  const [monthlyFrequency, setMonthlyFrequency] = useState<FrequencyData[]>([]);
  const [purposeFrequency, setPurposeFrequency] = useState<FrequencyData[]>([]);
  const [departmentFrequency, setDepartmentFrequency] = useState<FrequencyData[]>([]);
  const [timeSlotFrequency, setTimeSlotFrequency] = useState<FrequencyData[]>([]);

  // Event predictions
  const [eventPredictions, setEventPredictions] = useState<EventPrediction[]>([]);
  const [upcomingAlerts, setUpcomingAlerts] = useState<EventPrediction[]>([]);

  useEffect(() => {
    fetchLogsAndAnalyze();
  }, []);

  const fetchLogsAndAnalyze = async () => {
    try {
      setLoading(true);
      
      // Load visitor passes and gate passes from localStorage
      const visitorPasses = JSON.parse(localStorage.getItem('visitor_passes') || '[]');
      const gatePasses = JSON.parse(localStorage.getItem('gate_pass_requests') || '[]');
      
      // Transform visitor passes to log format
      const visitorLogs = visitorPasses.map((pass: any) => ({
        id: pass.id,
        visitor_name: pass.full_name || pass.visitor_name || "Unknown",
        purpose: pass.purpose || "Not specified",
        department: pass.office_department || pass.department || "Not specified",
        created_at: pass.created_at || new Date().toISOString(),
        expected_exit_time: pass.expected_exit_time || "",
        status: pass.status || "pending"
      }));
      
      // Transform gate passes to log format (for employee/office head visits)
      const employeeLogs = gatePasses.map((pass: any) => ({
        id: pass.id,
        visitor_name: pass.employee_name || "Unknown",
        purpose: pass.purpose || "Not specified",
        department: pass.department || "Not specified",
        created_at: pass.created_at || new Date().toISOString(),
        expected_exit_time: pass.expected_exit_time || "",
        status: pass.status || "pending"
      }));
      
      // Combine all logs
      const allLogs = [...visitorLogs, ...employeeLogs];
      
      setLogs(allLogs);

      // Analyze frequency patterns
      analyzeFrequency(allLogs);

      // Predict events and generate recommendations
      predictEvents(allLogs);

      toast.success("Reports generated successfully");
    } catch (error: any) {
      console.error("Error fetching logs:", error);
      toast.error("Failed to load reports");
    } finally {
      setLoading(false);
    }
  };

  const analyzeFrequency = (logsData: VisitorLog[]) => {
    // Daily frequency (day of week)
    const dayCount: { [key: string]: number } = {};
    const daysOfWeek = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    
    logsData.forEach((log) => {
      const date = new Date(log.created_at);
      const day = daysOfWeek[date.getDay()];
      dayCount[day] = (dayCount[day] || 0) + 1;
    });

    const dailyData = daysOfWeek.map((day) => ({
      name: day,
      count: dayCount[day] || 0,
    }));
    setDailyFrequency(dailyData);

    // Monthly frequency
    const monthCount: { [key: string]: number } = {};
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    
    logsData.forEach((log) => {
      const date = new Date(log.created_at);
      const month = monthNames[date.getMonth()];
      monthCount[month] = (monthCount[month] || 0) + 1;
    });

    const monthlyData = monthNames.map((month) => ({
      name: month,
      count: monthCount[month] || 0,
    }));
    setMonthlyFrequency(monthlyData);

    // Purpose frequency
    const purposeCount: { [key: string]: number } = {};
    logsData.forEach((log) => {
      const purpose = log.purpose || "Other";
      purposeCount[purpose] = (purposeCount[purpose] || 0) + 1;
    });

    const total = logsData.length || 1;
    const purposeData = Object.entries(purposeCount)
      .map(([name, count]) => ({
        name,
        count,
        percentage: Math.round((count / total) * 100),
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
    setPurposeFrequency(purposeData);

    // Department frequency
    const deptCount: { [key: string]: number } = {};
    logsData.forEach((log) => {
      const dept = log.department || "Not Specified";
      deptCount[dept] = (deptCount[dept] || 0) + 1;
    });

    const deptData = Object.entries(deptCount)
      .map(([name, count]) => ({
        name,
        count,
        percentage: Math.round((count / total) * 100),
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
    setDepartmentFrequency(deptData);

    // Time slot frequency (morning, afternoon, evening)
    const timeSlotCount = { Morning: 0, Afternoon: 0, Evening: 0 };
    logsData.forEach((log) => {
      const date = new Date(log.created_at);
      const hour = date.getHours();
      if (hour >= 6 && hour < 12) timeSlotCount.Morning++;
      else if (hour >= 12 && hour < 18) timeSlotCount.Afternoon++;
      else timeSlotCount.Evening++;
    });

    const timeSlotData = Object.entries(timeSlotCount).map(([name, count]) => ({
      name,
      count,
      percentage: Math.round((count / total) * 100),
    }));
    setTimeSlotFrequency(timeSlotData);
  };

  const predictEvents = (logsData: VisitorLog[]) => {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    // Analyze historical data by month
    const monthlyStats: { [key: number]: number } = {};
    logsData.forEach((log) => {
      const date = new Date(log.created_at);
      const month = date.getMonth();
      monthlyStats[month] = (monthlyStats[month] || 0) + 1;
    });

    // Event prediction logic
    const predictions: EventPrediction[] = [];

    // June - Graduation Season
    const juneAverage = monthlyStats[5] || 0;
    if (currentMonth <= 5) {
      predictions.push({
        eventName: "Graduation Season",
        month: "June",
        predictedVisitors: Math.max(juneAverage * 1.5, 150),
        historicalAverage: juneAverage,
        priority: "high",
        preparation: [
          "Increase security personnel by 50%",
          "Set up additional visitor registration booths",
          "Prepare 200+ visitor ID badges",
          "Coordinate with parking management for extra spaces",
          "Brief security on VIP guest protocols",
          "Stock up on water and refreshments for visitors",
        ],
      });
    }

    // August - Enrollment Period
    const augustAverage = monthlyStats[7] || 0;
    if (currentMonth <= 7) {
      predictions.push({
        eventName: "Enrollment Period",
        month: "August",
        predictedVisitors: Math.max(augustAverage * 1.8, 200),
        historicalAverage: augustAverage,
        priority: "high",
        preparation: [
          "Deploy express visitor pass stations",
          "Assign dedicated staff for student parent inquiries",
          "Prepare waiting area with seating",
          "Set up directional signage to key offices",
          "Increase IT support for system capacity",
          "Schedule staff overtime for peak days",
        ],
      });
    }

    // October - Intramurals/Sports Events
    const octoberAverage = monthlyStats[9] || 0;
    if (currentMonth <= 9) {
      predictions.push({
        eventName: "Intramurals & Sports Events",
        month: "October",
        predictedVisitors: Math.max(octoberAverage * 1.3, 100),
        historicalAverage: octoberAverage,
        priority: "medium",
        preparation: [
          "Prepare temporary visitor passes for spectators",
          "Coordinate with athletic department on event schedule",
          "Set up mobile registration units",
          "Increase roving security patrols",
          "Prepare event-specific access badges",
        ],
      });
    }

    // December - Christmas Events & Year-End
    const decemberAverage = monthlyStats[11] || 0;
    if (currentMonth <= 11) {
      predictions.push({
        eventName: "Christmas Events & Year-End Activities",
        month: "December",
        predictedVisitors: Math.max(decemberAverage * 1.2, 80),
        historicalAverage: decemberAverage,
        priority: "medium",
        preparation: [
          "Plan for extended holiday operating hours",
          "Coordinate with event organizers on visitor lists",
          "Prepare seasonal visitor badges",
          "Brief security on holiday event protocols",
        ],
      });
    }

    // March - Mid-Year Assessments
    const marchAverage = monthlyStats[2] || 0;
    if (currentMonth <= 2) {
      predictions.push({
        eventName: "Mid-Year Assessments & Parent Conferences",
        month: "March",
        predictedVisitors: Math.max(marchAverage * 1.4, 120),
        historicalAverage: marchAverage,
        priority: "medium",
        preparation: [
          "Coordinate with academic departments on conference schedules",
          "Set up parent waiting areas",
          "Prepare visitor tracking for multiple simultaneous meetings",
          "Assign staff for peak conference hours",
        ],
      });
    }

    // Sort by priority
    predictions.sort((a, b) => {
      const priority = { high: 3, medium: 2, low: 1 };
      return priority[b.priority] - priority[a.priority];
    });

    setEventPredictions(predictions);

    // Set upcoming alerts (events in next 2 months)
    const upcomingMonth1 = (currentMonth + 1) % 12;
    const upcomingMonth2 = (currentMonth + 2) % 12;
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    
    const upcoming = predictions.filter((pred) => {
      const predMonth = monthNames.indexOf(pred.month);
      return predMonth === upcomingMonth1 || predMonth === upcomingMonth2;
    });

    setUpcomingAlerts(upcoming);
  };

  const exportFrequencyReport = () => {
    try {
      const csvContent = [
        "Frequency Analysis Report - Initao College Visitor System",
        `Generated: ${new Date().toLocaleString()}`,
        "",
        "Daily Frequency (Day of Week)",
        "Day,Visitor Count",
        ...dailyFrequency.map((d) => `${d.name},${d.count}`),
        "",
        "Monthly Frequency",
        "Month,Visitor Count",
        ...monthlyFrequency.map((d) => `${d.name},${d.count}`),
        "",
        "Top Purposes",
        "Purpose,Count,Percentage",
        ...purposeFrequency.map((d) => `${d.name},${d.count},${d.percentage}%`),
        "",
        "Top Departments",
        "Department,Count,Percentage",
        ...departmentFrequency.map((d) => `${d.name},${d.count},${d.percentage}%`),
      ].join("\n");

      const blob = new Blob([csvContent], { type: "text/csv" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `frequency-report-${new Date().toISOString().split("T")[0]}.csv`;
      a.click();
      toast.success("Frequency report downloaded successfully");
    } catch (error) {
      toast.error("Failed to export report");
    }
  };

  const exportPlanningReport = () => {
    try {
      const csvContent = [
        "Planning & Preparation Report - Initao College Visitor System",
        `Generated: ${new Date().toLocaleString()}`,
        "",
        "Event Predictions",
        "Event,Month,Predicted Visitors,Historical Average,Priority",
        ...eventPredictions.map(
          (e) => `${e.eventName},${e.month},${e.predictedVisitors},${e.historicalAverage},${e.priority.toUpperCase()}`
        ),
        "",
        "Preparation Recommendations",
        ...eventPredictions.flatMap((e) => [
          "",
          `${e.eventName} (${e.month})`,
          ...e.preparation.map((prep, idx) => `${idx + 1}. ${prep}`),
        ]),
      ].join("\n");

      const blob = new Blob([csvContent], { type: "text/csv" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `planning-report-${new Date().toISOString().split("T")[0]}.csv`;
      a.click();
      toast.success("Planning report downloaded successfully");
    } catch (error) {
      toast.error("Failed to export report");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Generating reports...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="p-6 bg-gradient-to-r from-orange-600 to-orange-500 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl mb-2">Reports & Planning</h2>
            <p className="opacity-90">
              Frequency analysis and event preparation recommendations
            </p>
          </div>
          <Target className="w-12 h-12 opacity-50" />
        </div>
      </Card>

      {/* Upcoming Alerts */}
      {upcomingAlerts.length > 0 && (
        <Card className="p-6 bg-yellow-50 border-yellow-200">
          <div className="flex items-start gap-4">
            <AlertTriangle className="w-6 h-6 text-yellow-600 flex-shrink-0 mt-1" />
            <div className="flex-1">
              <h3 className="text-lg text-yellow-900 mb-3">
                Upcoming Events - Action Required
              </h3>
              <div className="space-y-3">
                {upcomingAlerts.map((alert, idx) => (
                  <div key={idx} className="bg-white p-4 rounded-lg border border-yellow-200">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-orange-600">{alert.eventName}</span>
                      <span className="text-sm bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full">
                        {alert.month}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">
                      Expected: <strong>{alert.predictedVisitors}</strong> visitors
                      (Historical avg: {alert.historicalAverage})
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Tab Navigation */}
      <div className="flex gap-2">
        <Button
          onClick={() => setSelectedTab("frequency")}
          variant={selectedTab === "frequency" ? "default" : "outline"}
          className={
            selectedTab === "frequency"
              ? "bg-orange-600 text-white"
              : "border-gray-300"
          }
        >
          <TrendingUp className="w-4 h-4 mr-2" />
          Frequency Analysis
        </Button>
        <Button
          onClick={() => setSelectedTab("planning")}
          variant={selectedTab === "planning" ? "default" : "outline"}
          className={
            selectedTab === "planning"
              ? "bg-orange-600 text-white"
              : "border-gray-300"
          }
        >
          <Calendar className="w-4 h-4 mr-2" />
          Event Planning
        </Button>
      </div>

      {/* Frequency Analysis Tab */}
      {selectedTab === "frequency" && (
        <div className="space-y-6">
          <div className="flex justify-end">
            <Button
              onClick={exportFrequencyReport}
              className="gap-2 bg-green-600 hover:bg-green-700 text-white"
            >
              <Download className="w-4 h-4" />
              Export Frequency Report
            </Button>
          </div>

          {/* Daily Frequency */}
          <Card className="p-6">
            <h3 className="text-lg mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-orange-600" />
              Daily Frequency (Day of Week)
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={dailyFrequency}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#f97316" />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          {/* Monthly Trend */}
          <Card className="p-6">
            <h3 className="text-lg mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-orange-600" />
              Monthly Visitor Trend
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyFrequency}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#f97316"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>

          {/* Purpose & Department Distribution */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Purpose Pie Chart */}
            <Card className="p-6">
              <h3 className="text-lg mb-4 flex items-center gap-2">
                <Target className="w-5 h-5 text-orange-600" />
                Visit Purpose Distribution
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={purposeFrequency}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percentage }) => `${name} (${percentage}%)`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {purposeFrequency.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-4 space-y-2">
                {purposeFrequency.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm">
                    <span>{item.name}</span>
                    <span className="text-gray-600">
                      {item.count} ({item.percentage}%)
                    </span>
                  </div>
                ))}
              </div>
            </Card>

            {/* Department Pie Chart */}
            <Card className="p-6">
              <h3 className="text-lg mb-4 flex items-center gap-2">
                <Building className="w-5 h-5 text-orange-600" />
                Department Distribution
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={departmentFrequency}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percentage }) => `${name} (${percentage}%)`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {departmentFrequency.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-4 space-y-2">
                {departmentFrequency.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm">
                    <span>{item.name}</span>
                    <span className="text-gray-600">
                      {item.count} ({item.percentage}%)
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Time Slot Distribution */}
          <Card className="p-6">
            <h3 className="text-lg mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-orange-600" />
              Time Slot Distribution
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={timeSlotFrequency} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#fb923c" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>
      )}

      {/* Event Planning Tab */}
      {selectedTab === "planning" && (
        <div className="space-y-6">
          <div className="flex justify-end">
            <Button
              onClick={exportPlanningReport}
              className="gap-2 bg-green-600 hover:bg-green-700 text-white"
            >
              <Download className="w-4 h-4" />
              Export Planning Report
            </Button>
          </div>

          {eventPredictions.length === 0 ? (
            <Card className="p-12 text-center">
              <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600">No upcoming events predicted</p>
              <p className="text-sm text-gray-500 mt-2">
                System needs more historical data to generate predictions
              </p>
            </Card>
          ) : (
            <div className="space-y-4">
              {eventPredictions.map((event, idx) => (
                <Card
                  key={idx}
                  className={`p-6 ${
                    event.priority === "high"
                      ? "border-2 border-red-300 bg-red-50"
                      : event.priority === "medium"
                      ? "border-2 border-yellow-300 bg-yellow-50"
                      : "border-gray-200"
                  }`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl text-orange-600">
                          {event.eventName}
                        </h3>
                        <span
                          className={`px-3 py-1 rounded-full text-xs ${
                            event.priority === "high"
                              ? "bg-red-100 text-red-700"
                              : event.priority === "medium"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {event.priority.toUpperCase()} PRIORITY
                        </span>
                      </div>
                      <p className="text-gray-600">
                        <strong>Month:</strong> {event.month}
                      </p>
                    </div>
                    <Calendar className="w-8 h-8 text-orange-400" />
                  </div>

                  <div className="grid md:grid-cols-2 gap-6 mb-6">
                    <div className="bg-white p-4 rounded-lg border">
                      <p className="text-sm text-gray-600 mb-1">
                        Predicted Visitors
                      </p>
                      <p className="text-3xl text-orange-600">
                        {event.predictedVisitors}
                      </p>
                    </div>
                    <div className="bg-white p-4 rounded-lg border">
                      <p className="text-sm text-gray-600 mb-1">
                        Historical Average
                      </p>
                      <p className="text-3xl text-gray-700">
                        {event.historicalAverage}
                      </p>
                    </div>
                  </div>

                  <div className="bg-white p-4 rounded-lg border">
                    <h4 className="flex items-center gap-2 mb-3 text-gray-700">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      Preparation Checklist
                    </h4>
                    <ul className="space-y-2">
                      {event.preparation.map((item, prepIdx) => (
                        <li
                          key={prepIdx}
                          className="flex items-start gap-2 text-sm text-gray-700"
                        >
                          <ChevronRight className="w-4 h-4 text-orange-600 flex-shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {/* Summary Statistics */}
          <Card className="p-6 bg-gradient-to-r from-orange-50 to-orange-100">
            <h3 className="text-lg mb-4 text-orange-900">Planning Summary</h3>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="bg-white p-4 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Total Events</p>
                <p className="text-2xl text-orange-600">
                  {eventPredictions.length}
                </p>
              </div>
              <div className="bg-white p-4 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">High Priority</p>
                <p className="text-2xl text-red-600">
                  {eventPredictions.filter((e) => e.priority === "high").length}
                </p>
              </div>
              <div className="bg-white p-4 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">
                  Total Predicted Visitors
                </p>
                <p className="text-2xl text-orange-600">
                  {eventPredictions.reduce(
                    (sum, e) => sum + e.predictedVisitors,
                    0
                  )}
                </p>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}