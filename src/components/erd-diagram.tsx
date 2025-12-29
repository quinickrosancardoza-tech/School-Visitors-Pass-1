import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Database, Key, Link as LinkIcon } from "lucide-react";

interface ERDDiagramProps {
  onBack: () => void;
}

export function ERDDiagram({ onBack }: ERDDiagramProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 p-8">
      <div className="max-w-[1800px] mx-auto">
        <div className="mb-8">
          <Button
            onClick={onBack}
            variant="outline"
            className="mb-4"
          >
            ← Back to Home
          </Button>
          <div className="text-center">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Database className="w-10 h-10 text-orange-600" />
              <h1 className="text-4xl text-gray-900">Entity Relationship Diagram</h1>
            </div>
            <p className="text-lg text-gray-700">Initao College Visitor Pass System - Complete Database Schema</p>
            <p className="text-sm text-gray-600 mt-2">13 Tables with Full Normalization</p>
          </div>
        </div>

        {/* Legend */}
        <Card className="bg-white p-6 mb-8">
          <h2 className="text-xl mb-4 text-gray-900">Legend</h2>
          <div className="flex flex-wrap gap-6">
            <div className="flex items-center gap-2">
              <Key className="w-4 h-4 text-orange-600" />
              <span className="text-sm">Primary Key (PK)</span>
            </div>
            <div className="flex items-center gap-2">
              <LinkIcon className="w-4 h-4 text-blue-600" />
              <span className="text-sm">Foreign Key (FK)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-1 bg-gray-600"></div>
              <span className="text-sm">One-to-Many Relationship</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded">Core</div>
              <span className="text-sm">Core Entity Tables</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">Trans</div>
              <span className="text-sm">Transactional Tables</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded">Report</div>
              <span className="text-sm">Reporting Tables</span>
            </div>
          </div>
        </Card>

        {/* ERD Diagram */}
        <div className="bg-white rounded-lg shadow-lg p-8 overflow-x-auto">
          <svg
            width="1700"
            height="1400"
            viewBox="0 0 1700 1400"
            className="mx-auto"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Define arrow markers */}
            <defs>
              <marker
                id="arrow"
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#374151" />
              </marker>
              <marker
                id="crowfoot"
                viewBox="0 0 20 20"
                refX="20"
                refY="10"
                markerWidth="10"
                markerHeight="10"
                orient="auto"
              >
                <path d="M 0 5 L 20 10 L 0 15 M 0 10 L 20 10" stroke="#374151" strokeWidth="1.5" fill="none" />
              </marker>
            </defs>

            {/* CORE TABLES */}
            
            {/* Positions */}
            <g id="positions">
              <rect x="50" y="50" width="240" height="140" fill="#fff7ed" stroke="#fb923c" strokeWidth="2" rx="6" />
              <rect x="50" y="50" width="240" height="40" fill="#fb923c" rx="6" />
              <text x="170" y="75" textAnchor="middle" fill="white" fontSize="16" fontWeight="bold">Positions</text>
              <rect x="220" y="57" width="35" height="16" fill="#f97316" rx="3" />
              <text x="237" y="68" textAnchor="middle" fill="white" fontSize="9" fontWeight="bold">Core</text>
              
              <text x="65" y="105" fill="#ea580c" fontSize="13" fontWeight="bold">🔑 PositionID</text>
              <text x="65" y="125" fill="#374151" fontSize="12">PositionName</text>
              <text x="65" y="143" fill="#374151" fontSize="12">IsSecurityRole</text>
              <text x="65" y="161" fill="#374151" fontSize="12">IsAdminRole</text>
            </g>

            {/* Departments */}
            <g id="departments">
              <rect x="350" y="50" width="240" height="130" fill="#fff7ed" stroke="#fb923c" strokeWidth="2" rx="6" />
              <rect x="350" y="50" width="240" height="40" fill="#fb923c" rx="6" />
              <text x="470" y="75" textAnchor="middle" fill="white" fontSize="16" fontWeight="bold">Departments</text>
              <rect x="520" y="57" width="35" height="16" fill="#f97316" rx="3" />
              <text x="537" y="68" textAnchor="middle" fill="white" fontSize="9" fontWeight="bold">Core</text>
              
              <text x="365" y="105" fill="#ea580c" fontSize="13" fontWeight="bold">🔑 DepartmentID</text>
              <text x="365" y="125" fill="#374151" fontSize="12">DepartmentName</text>
              <text x="365" y="143" fill="#374151" fontSize="12">DepartmentCode</text>
            </g>

            {/* Employees */}
            <g id="employees">
              <rect x="50" y="240" width="260" height="220" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2" rx="6" />
              <rect x="50" y="240" width="260" height="40" fill="#f59e0b" rx="6" />
              <text x="180" y="265" textAnchor="middle" fill="white" fontSize="16" fontWeight="bold">Employees</text>
              <rect x="230" y="247" width="35" height="16" fill="#f97316" rx="3" />
              <text x="247" y="258" textAnchor="middle" fill="white" fontSize="9" fontWeight="bold">Core</text>
              
              <text x="65" y="295" fill="#d97706" fontSize="13" fontWeight="bold">🔑 EmployeeID</text>
              <text x="65" y="313" fill="#374151" fontSize="12">EmployeeNumber</text>
              <text x="65" y="330" fill="#374151" fontSize="12">FirstName</text>
              <text x="65" y="347" fill="#374151" fontSize="12">LastName</text>
              <text x="65" y="364" fill="#374151" fontSize="12">Email</text>
              <text x="65" y="381" fill="#374151" fontSize="12">PhoneNumber</text>
              <text x="65" y="398" fill="#2563eb" fontSize="12" fontWeight="bold">🔗 PositionID (FK)</text>
              <text x="65" y="415" fill="#2563eb" fontSize="12" fontWeight="bold">🔗 DepartmentID (FK)</text>
              <text x="65" y="432" fill="#374151" fontSize="12">IsActive</text>
            </g>

            {/* Visitors */}
            <g id="visitors">
              <rect x="350" y="240" width="240" height="180" fill="#fef2f2" stroke="#ef4444" strokeWidth="2" rx="6" />
              <rect x="350" y="240" width="240" height="40" fill="#ef4444" rx="6" />
              <text x="470" y="265" textAnchor="middle" fill="white" fontSize="16" fontWeight="bold">Visitors</text>
              <rect x="520" y="247" width="35" height="16" fill="#f97316" rx="3" />
              <text x="537" y="258" textAnchor="middle" fill="white" fontSize="9" fontWeight="bold">Core</text>
              
              <text x="365" y="295" fill="#dc2626" fontSize="13" fontWeight="bold">🔑 VisitorID</text>
              <text x="365" y="313" fill="#374151" fontSize="12">IDNumber</text>
              <text x="365" y="330" fill="#374151" fontSize="12">FirstName</text>
              <text x="365" y="347" fill="#374151" fontSize="12">LastName</text>
              <text x="365" y="364" fill="#374151" fontSize="12">Email</text>
              <text x="365" y="381" fill="#374151" fontSize="12">PhoneNumber</text>
              <text x="365" y="398" fill="#374151" fontSize="12">Company</text>
            </g>

            {/* RiskFactorTypes */}
            <g id="risk-factor-types">
              <rect x="650" y="50" width="240" height="130" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2" rx="6" />
              <rect x="650" y="50" width="240" height="40" fill="#f59e0b" rx="6" />
              <text x="770" y="75" textAnchor="middle" fill="white" fontSize="16" fontWeight="bold">RiskFactorTypes</text>
              <rect x="820" y="57" width="35" height="16" fill="#f97316" rx="3" />
              <text x="837" y="68" textAnchor="middle" fill="white" fontSize="9" fontWeight="bold">Core</text>
              
              <text x="665" y="105" fill="#d97706" fontSize="13" fontWeight="bold">🔑 RiskFactorID</text>
              <text x="665" y="125" fill="#374151" fontSize="12">FactorName</text>
              <text x="665" y="143" fill="#374151" fontSize="12">SeverityLevel</text>
            </g>

            {/* TRANSACTIONAL TABLES */}

            {/* VisitorAppointments */}
            <g id="visitor-appointments">
              <rect x="650" y="240" width="280" height="340" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" rx="6" />
              <rect x="650" y="240" width="280" height="40" fill="#3b82f6" rx="6" />
              <text x="790" y="265" textAnchor="middle" fill="white" fontSize="16" fontWeight="bold">VisitorAppointments</text>
              <rect x="860" y="247" width="35" height="16" fill="#2563eb" rx="3" />
              <text x="877" y="258" textAnchor="middle" fill="white" fontSize="9" fontWeight="bold">Trans</text>
              
              <text x="665" y="295" fill="#2563eb" fontSize="13" fontWeight="bold">🔑 AppointmentID</text>
              <text x="665" y="313" fill="#374151" fontSize="12">PassNumber</text>
              <text x="665" y="330" fill="#2563eb" fontSize="12" fontWeight="bold">🔗 VisitorID (FK)</text>
              <text x="665" y="347" fill="#374151" fontSize="12">PersonToVisit</text>
              <text x="665" y="364" fill="#2563eb" fontSize="12" fontWeight="bold">🔗 DepartmentID (FK)</text>
              <text x="665" y="381" fill="#374151" fontSize="12">PurposeOfVisit</text>
              <text x="665" y="398" fill="#374151" fontSize="12">VisitDate</text>
              <text x="665" y="415" fill="#374151" fontSize="12">VisitTime</text>
              <text x="665" y="432" fill="#374151" fontSize="12">NumberOfCompanions</text>
              <text x="665" y="449" fill="#374151" fontSize="12">ApprovalStatus</text>
              <text x="665" y="466" fill="#2563eb" fontSize="12" fontWeight="bold">🔗 ApprovedBy (FK)</text>
              <text x="665" y="483" fill="#374151" fontSize="12">IsHighRisk</text>
              <text x="665" y="500" fill="#374151" fontSize="12">CheckedIn</text>
              <text x="665" y="517" fill="#374151" fontSize="12">CheckedOut</text>
            </g>

            {/* EmployeeGatePasses */}
            <g id="employee-gate-passes">
              <rect x="980" y="240" width="280" height="300" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" rx="6" />
              <rect x="980" y="240" width="280" height="40" fill="#3b82f6" rx="6" />
              <text x="1120" y="265" textAnchor="middle" fill="white" fontSize="16" fontWeight="bold">EmployeeGatePasses</text>
              <rect x="1190" y="247" width="35" height="16" fill="#2563eb" rx="3" />
              <text x="1207" y="258" textAnchor="middle" fill="white" fontSize="9" fontWeight="bold">Trans</text>
              
              <text x="995" y="295" fill="#2563eb" fontSize="13" fontWeight="bold">🔑 PassID</text>
              <text x="995" y="313" fill="#374151" fontSize="12">PassNumber</text>
              <text x="995" y="330" fill="#2563eb" fontSize="12" fontWeight="bold">🔗 EmployeeID (FK)</text>
              <text x="995" y="347" fill="#374151" fontSize="12">PassType</text>
              <text x="995" y="364" fill="#374151" fontSize="12">Purpose</text>
              <text x="995" y="381" fill="#374151" fontSize="12">Destination</text>
              <text x="995" y="398" fill="#374151" fontSize="12">DepartureDate</text>
              <text x="995" y="415" fill="#374151" fontSize="12">DepartureTime</text>
              <text x="995" y="432" fill="#374151" fontSize="12">ApprovalStatus</text>
              <text x="995" y="449" fill="#2563eb" fontSize="12" fontWeight="bold">🔗 ApprovedBy (FK)</text>
              <text x="995" y="466" fill="#374151" fontSize="12">CheckedOut</text>
              <text x="995" y="483" fill="#374151" fontSize="12">CheckedIn</text>
            </g>

            {/* VisitorRiskFactors */}
            <g id="visitor-risk-factors">
              <rect x="650" y="630" width="280" height="140" fill="#ecfdf5" stroke="#10b981" strokeWidth="2" rx="6" />
              <rect x="650" y="630" width="280" height="40" fill="#10b981" rx="6" />
              <text x="790" y="655" textAnchor="middle" fill="white" fontSize="16" fontWeight="bold">VisitorRiskFactors</text>
              <rect x="860" y="637" width="35" height="16" fill="#059669" rx="3" />
              <text x="877" y="648" textAnchor="middle" fill="white" fontSize="9" fontWeight="bold">Trans</text>
              
              <text x="665" y="685" fill="#059669" fontSize="13" fontWeight="bold">🔑 ID</text>
              <text x="665" y="703" fill="#2563eb" fontSize="12" fontWeight="bold">🔗 AppointmentID (FK)</text>
              <text x="665" y="720" fill="#2563eb" fontSize="12" fontWeight="bold">🔗 RiskFactorID (FK)</text>
              <text x="665" y="737" fill="#374151" fontSize="12">DetectedValue</text>
            </g>

            {/* SecurityLogs */}
            <g id="security-logs">
              <rect x="50" y="520" width="280" height="220" fill="#f3e8ff" stroke="#a855f7" strokeWidth="2" rx="6" />
              <rect x="50" y="520" width="280" height="40" fill="#a855f7" rx="6" />
              <text x="190" y="545" textAnchor="middle" fill="white" fontSize="16" fontWeight="bold">SecurityLogs</text>
              <rect x="260" y="527" width="35" height="16" fill="#9333ea" rx="3" />
              <text x="277" y="538" textAnchor="middle" fill="white" fontSize="9" fontWeight="bold">Trans</text>
              
              <text x="65" y="575" fill="#9333ea" fontSize="13" fontWeight="bold">🔑 LogID</text>
              <text x="65" y="593" fill="#374151" fontSize="12">LogType</text>
              <text x="65" y="610" fill="#2563eb" fontSize="12" fontWeight="bold">🔗 AppointmentID (FK)</text>
              <text x="65" y="627" fill="#2563eb" fontSize="12" fontWeight="bold">🔗 PassID (FK)</text>
              <text x="65" y="644" fill="#2563eb" fontSize="12" fontWeight="bold">🔗 ScannedBy (FK)</text>
              <text x="65" y="661" fill="#374151" fontSize="12">ScanLocation</text>
              <text x="65" y="678" fill="#374151" fontSize="12">Action</text>
              <text x="65" y="695" fill="#374151" fontSize="12">ScanTimestamp</text>
            </g>

            {/* ApprovalHistory */}
            <g id="approval-history">
              <rect x="380" y="520" width="280" height="220" fill="#fce7f3" stroke="#ec4899" strokeWidth="2" rx="6" />
              <rect x="380" y="520" width="280" height="40" fill="#ec4899" rx="6" />
              <text x="520" y="545" textAnchor="middle" fill="white" fontSize="16" fontWeight="bold">ApprovalHistory</text>
              <rect x="590" y="527" width="35" height="16" fill="#db2777" rx="3" />
              <text x="607" y="538" textAnchor="middle" fill="white" fontSize="9" fontWeight="bold">Trans</text>
              
              <text x="395" y="575" fill="#db2777" fontSize="13" fontWeight="bold">🔑 HistoryID</text>
              <text x="395" y="593" fill="#2563eb" fontSize="12" fontWeight="bold">🔗 AppointmentID (FK)</text>
              <text x="395" y="610" fill="#2563eb" fontSize="12" fontWeight="bold">🔗 PassID (FK)</text>
              <text x="395" y="627" fill="#374151" fontSize="12">ApprovalType</text>
              <text x="395" y="644" fill="#374151" fontSize="12">Action</text>
              <text x="395" y="661" fill="#2563eb" fontSize="12" fontWeight="bold">🔗 ApprovedBy (FK)</text>
              <text x="395" y="678" fill="#374151" fontSize="12">Reason</text>
              <text x="395" y="695" fill="#374151" fontSize="12">CreatedAt</text>
            </g>

            {/* Notifications */}
            <g id="notifications">
              <rect x="50" y="800" width="280" height="180" fill="#fef9c3" stroke="#eab308" strokeWidth="2" rx="6" />
              <rect x="50" y="800" width="280" height="40" fill="#eab308" rx="6" />
              <text x="190" y="825" textAnchor="middle" fill="white" fontSize="16" fontWeight="bold">Notifications</text>
              <rect x="260" y="807" width="35" height="16" fill="#ca8a04" rx="3" />
              <text x="277" y="818" textAnchor="middle" fill="white" fontSize="9" fontWeight="bold">Trans</text>
              
              <text x="65" y="855" fill="#ca8a04" fontSize="13" fontWeight="bold">🔑 NotificationID</text>
              <text x="65" y="873" fill="#2563eb" fontSize="12" fontWeight="bold">🔗 EmployeeID (FK)</text>
              <text x="65" y="890" fill="#374151" fontSize="12">NotificationType</text>
              <text x="65" y="907" fill="#374151" fontSize="12">Title</text>
              <text x="65" y="924" fill="#374151" fontSize="12">Message</text>
              <text x="65" y="941" fill="#374151" fontSize="12">IsRead</text>
              <text x="65" y="958" fill="#374151" fontSize="12">CreatedAt</text>
            </g>

            {/* RealTimeLogs */}
            <g id="realtime-logs">
              <rect x="380" y="800" width="280" height="260" fill="#dbeafe" stroke="#3b82f6" strokeWidth="2" rx="6" />
              <rect x="380" y="800" width="280" height="40" fill="#3b82f6" rx="6" />
              <text x="520" y="825" textAnchor="middle" fill="white" fontSize="16" fontWeight="bold">RealTimeLogs</text>
              <rect x="590" y="807" width="35" height="16" fill="#2563eb" rx="3" />
              <text x="607" y="818" textAnchor="middle" fill="white" fontSize="9" fontWeight="bold">Trans</text>
              
              <text x="395" y="855" fill="#2563eb" fontSize="13" fontWeight="bold">🔑 RealTimeLogID</text>
              <text x="395" y="873" fill="#374151" fontSize="12">ActivityType</text>
              <text x="395" y="890" fill="#374151" fontSize="12">Description</text>
              <text x="395" y="907" fill="#374151" fontSize="12">EntityType</text>
              <text x="395" y="924" fill="#374151" fontSize="12">EntityID</text>
              <text x="395" y="941" fill="#2563eb" fontSize="12" fontWeight="bold">🔗 PerformedBy (FK)</text>
              <text x="395" y="958" fill="#2563eb" fontSize="12" fontWeight="bold">🔗 DepartmentID (FK)</text>
              <text x="395" y="975" fill="#374151" fontSize="12">Timestamp</text>
              <text x="395" y="992" fill="#374151" fontSize="12">Severity</text>
              <text x="395" y="1009" fill="#374151" fontSize="12">IsArchived</text>
            </g>

            {/* REPORTING TABLES */}

            {/* WeeklyLogs */}
            <g id="weekly-logs">
              <rect x="1310" y="50" width="340" height="480" fill="#f0fdf4" stroke="#22c55e" strokeWidth="2" rx="6" />
              <rect x="1310" y="50" width="340" height="40" fill="#22c55e" rx="6" />
              <text x="1480" y="75" textAnchor="middle" fill="white" fontSize="16" fontWeight="bold">WeeklyLogs</text>
              <rect x="1580" y="57" width="40" height="16" fill="#16a34a" rx="3" />
              <text x="1600" y="68" textAnchor="middle" fill="white" fontSize="9" fontWeight="bold">Report</text>
              
              <text x="1325" y="105" fill="#16a34a" fontSize="13" fontWeight="bold">🔑 WeeklyLogID</text>
              <text x="1325" y="123" fill="#374151" fontSize="12">WeekYear, WeekNumber</text>
              <text x="1325" y="140" fill="#374151" fontSize="12">WeekStartDate, WeekEndDate</text>
              <text x="1325" y="160" fill="#374151" fontSize="11" fontWeight="bold">Visitor Statistics:</text>
              <text x="1335" y="176" fill="#374151" fontSize="11">TotalVisitors, VisitorsCheckedIn</text>
              <text x="1335" y="191" fill="#374151" fontSize="11">VisitorsCheckedOut, Approved</text>
              <text x="1335" y="206" fill="#374151" fontSize="11">Rejected, Pending, HighRiskVisitors</text>
              <text x="1325" y="226" fill="#374151" fontSize="11" fontWeight="bold">Employee Pass Statistics:</text>
              <text x="1335" y="242" fill="#374151" fontSize="11">TotalEmployeePasses</text>
              <text x="1335" y="257" fill="#374151" fontSize="11">PassesApproved, Rejected, Pending</text>
              <text x="1335" y="272" fill="#374151" fontSize="11">EmployeeCheckOuts, CheckIns</text>
              <text x="1325" y="292" fill="#374151" fontSize="11" fontWeight="bold">Department Breakdown:</text>
              <text x="1335" y="308" fill="#374151" fontSize="11">DepartmentBreakdown (JSON)</text>
              <text x="1325" y="328" fill="#374151" fontSize="11" fontWeight="bold">Security Activity:</text>
              <text x="1335" y="344" fill="#374151" fontSize="11">TotalSecurityScans</text>
              <text x="1335" y="359" fill="#374151" fontSize="11">TotalApprovals, TotalRejections</text>
              <text x="1325" y="379" fill="#374151" fontSize="11" fontWeight="bold">Risk Metrics:</text>
              <text x="1335" y="395" fill="#374151" fontSize="11">AverageRiskScore</text>
              <text x="1335" y="410" fill="#374151" fontSize="11">SecurityIncidents</text>
              <text x="1325" y="430" fill="#374151" fontSize="11" fontWeight="bold">Metadata:</text>
              <text x="1335" y="446" fill="#374151" fontSize="11">GeneratedAt</text>
              <text x="1335" y="461" fill="#2563eb" fontSize="11" fontWeight="bold">🔗 GeneratedBy (FK)</text>
            </g>

            {/* MonthlyLogs */}
            <g id="monthly-logs">
              <rect x="1310" y="580" width="340" height="580" fill="#fefce8" stroke="#84cc16" strokeWidth="2" rx="6" />
              <rect x="1310" y="580" width="340" height="40" fill="#84cc16" rx="6" />
              <text x="1480" y="605" textAnchor="middle" fill="white" fontSize="16" fontWeight="bold">MonthlyLogs</text>
              <rect x="1580" y="587" width="40" height="16" fill="#65a30d" rx="3" />
              <text x="1600" y="598" textAnchor="middle" fill="white" fontSize="9" fontWeight="bold">Report</text>
              
              <text x="1325" y="635" fill="#65a30d" fontSize="13" fontWeight="bold">🔑 MonthlyLogID</text>
              <text x="1325" y="653" fill="#374151" fontSize="12">LogYear, LogMonth</text>
              <text x="1325" y="670" fill="#374151" fontSize="12">MonthStartDate, MonthEndDate</text>
              <text x="1325" y="690" fill="#374151" fontSize="11" fontWeight="bold">Visitor Statistics:</text>
              <text x="1335" y="706" fill="#374151" fontSize="11">TotalVisitors, CheckedIn/Out</text>
              <text x="1335" y="721" fill="#374151" fontSize="11">Approved, Rejected, Pending</text>
              <text x="1335" y="736" fill="#374151" fontSize="11">HighRiskVisitors</text>
              <text x="1335" y="751" fill="#374151" fontSize="11">AverageDailyVisitors</text>
              <text x="1325" y="771" fill="#374151" fontSize="11" fontWeight="bold">Employee Pass Statistics:</text>
              <text x="1335" y="787" fill="#374151" fontSize="11">TotalEmployeePasses</text>
              <text x="1335" y="802" fill="#374151" fontSize="11">Approved, Rejected, Pending</text>
              <text x="1335" y="817" fill="#374151" fontSize="11">CheckOuts, CheckIns</text>
              <text x="1335" y="832" fill="#374151" fontSize="11">AverageDailyPasses</text>
              <text x="1325" y="852" fill="#374151" fontSize="11" fontWeight="bold">Department Analysis:</text>
              <text x="1335" y="868" fill="#374151" fontSize="11">DepartmentBreakdown (JSON)</text>
              <text x="1335" y="883" fill="#374151" fontSize="11">TopDepartments (JSON)</text>
              <text x="1325" y="903" fill="#374151" fontSize="11" fontWeight="bold">Security Activity:</text>
              <text x="1335" y="919" fill="#374151" fontSize="11">TotalSecurityScans, Approvals</text>
              <text x="1335" y="934" fill="#374151" fontSize="11">Rejections, ApprovalRate</text>
              <text x="1325" y="954" fill="#374151" fontSize="11" fontWeight="bold">Risk Metrics:</text>
              <text x="1335" y="970" fill="#374151" fontSize="11">AverageRiskScore, Incidents</text>
              <text x="1335" y="985" fill="#374151" fontSize="11">HighRiskPercentage</text>
              <text x="1325" y="1005" fill="#374151" fontSize="11" fontWeight="bold">Time-based Patterns:</text>
              <text x="1335" y="1021" fill="#374151" fontSize="11">PeakActivityHour</text>
              <text x="1335" y="1036" fill="#374151" fontSize="11">PeakActivityDay</text>
              <text x="1325" y="1056" fill="#374151" fontSize="11" fontWeight="bold">Employee Activity:</text>
              <text x="1335" y="1072" fill="#2563eb" fontSize="11" fontWeight="bold">🔗 MostActiveEmployee (FK)</text>
              <text x="1335" y="1087" fill="#374151" fontSize="11">TotalActiveEmployees</text>
              <text x="1325" y="1107" fill="#374151" fontSize="11" fontWeight="bold">Metadata:</text>
              <text x="1335" y="1123" fill="#374151" fontSize="11">GeneratedAt</text>
              <text x="1335" y="1138" fill="#2563eb" fontSize="11" fontWeight="bold">🔗 GeneratedBy (FK)</text>
            </g>

            {/* RELATIONSHIPS */}
            
            {/* Positions -> Employees */}
            <line x1="180" y1="190" x2="180" y2="240" stroke="#374151" strokeWidth="2" markerEnd="url(#crowfoot)" />
            <text x="190" y="215" fill="#374151" fontSize="11">1:*</text>
            
            {/* Departments -> Employees */}
            <line x1="380" y1="180" x2="310" y2="240" stroke="#374151" strokeWidth="2" markerEnd="url(#crowfoot)" />
            <text x="340" y="210" fill="#374151" fontSize="11">1:*</text>
            
            {/* Departments -> VisitorAppointments */}
            <line x1="520" y1="180" x2="750" y2="240" stroke="#374151" strokeWidth="2" markerEnd="url(#crowfoot)" />
            <text x="620" y="210" fill="#374151" fontSize="11">1:*</text>
            
            {/* Visitors -> VisitorAppointments */}
            <line x1="530" y1="330" x2="650" y2="330" stroke="#374151" strokeWidth="2" markerEnd="url(#crowfoot)" />
            <text x="570" y="320" fill="#374151" fontSize="11">1:*</text>
            
            {/* Employees -> VisitorAppointments (ApprovedBy) */}
            <path d="M 250 460 Q 450 580 650 466" stroke="#059669" strokeWidth="2" fill="none" markerEnd="url(#crowfoot)" strokeDasharray="4,4" />
            <text x="430" y="510" fill="#059669" fontSize="11">approves</text>
            
            {/* Employees -> EmployeeGatePasses (EmployeeID) */}
            <path d="M 310 350 Q 700 200 980 350" stroke="#374151" strokeWidth="2" fill="none" markerEnd="url(#crowfoot)" />
            <text x="620" y="260" fill="#374151" fontSize="11">requests 1:*</text>
            
            {/* Employees -> EmployeeGatePasses (ApprovedBy) */}
            <path d="M 310 400 Q 900 300 980 449" stroke="#059669" strokeWidth="2" fill="none" markerEnd="url(#crowfoot)" strokeDasharray="4,4" />
            <text x="680" y="350" fill="#059669" fontSize="11">approves</text>
            
            {/* RiskFactorTypes -> VisitorRiskFactors */}
            <line x1="770" y1="180" x2="770" y2="630" stroke="#374151" strokeWidth="2" markerEnd="url(#crowfoot)" />
            <text x="780" y="405" fill="#374151" fontSize="11">1:*</text>
            
            {/* VisitorAppointments -> VisitorRiskFactors */}
            <line x1="790" y1="580" x2="790" y2="630" stroke="#374151" strokeWidth="2" markerEnd="url(#crowfoot)" />
            <text x="800" y="605" fill="#374151" fontSize="11">1:*</text>
            
            {/* VisitorAppointments -> SecurityLogs */}
            <path d="M 650 450 Q 400 480 330 520" stroke="#374151" strokeWidth="2" fill="none" markerEnd="url(#crowfoot)" />
            <text x="460" y="490" fill="#374151" fontSize="11">1:*</text>
            
            {/* EmployeeGatePasses -> SecurityLogs */}
            <path d="M 980 500 Q 600 560 330 610" stroke="#374151" strokeWidth="2" fill="none" markerEnd="url(#crowfoot)" />
            <text x="650" y="550" fill="#374151" fontSize="11">1:*</text>
            
            {/* Employees -> SecurityLogs (ScannedBy) */}
            <line x1="190" y1="460" x2="190" y2="520" stroke="#059669" strokeWidth="2" markerEnd="url(#crowfoot)" strokeDasharray="4,4" />
            <text x="200" y="490" fill="#059669" fontSize="11">scans</text>
            
            {/* VisitorAppointments -> ApprovalHistory */}
            <path d="M 650 550 Q 600 560 580 560" stroke="#374151" strokeWidth="2" fill="none" markerEnd="url(#crowfoot)" />
            <text x="610" y="550" fill="#374151" fontSize="11">1:*</text>
            
            {/* EmployeeGatePasses -> ApprovalHistory */}
            <path d="M 980 520 Q 750 600 660 630" stroke="#374151" strokeWidth="2" fill="none" markerEnd="url(#crowfoot)" />
            <text x="820" y="570" fill="#374151" fontSize="11">1:*</text>
            
            {/* Employees -> ApprovalHistory (ApprovedBy) */}
            <path d="M 250 420 Q 350 470 380 610" stroke="#059669" strokeWidth="2" fill="none" markerEnd="url(#crowfoot)" strokeDasharray="4,4" />
            <text x="300" y="520" fill="#059669" fontSize="11">approves</text>
            
            {/* Employees -> Notifications */}
            <path d="M 180 460 Q 180 600 180 800" stroke="#374151" strokeWidth="2" fill="none" markerEnd="url(#crowfoot)" />
            <text x="190" y="630" fill="#374151" fontSize="11">1:*</text>
            
            {/* Employees -> RealTimeLogs */}
            <path d="M 250 460 Q 380 750 380 900" stroke="#059669" strokeWidth="2" fill="none" markerEnd="url(#crowfoot)" strokeDasharray="4,4" />
            <text x="300" y="680" fill="#059669" fontSize="11">performs</text>
            
            {/* Departments -> RealTimeLogs */}
            <path d="M 470 180 Q 470 600 470 800" stroke="#374151" strokeWidth="2" fill="none" markerEnd="url(#crowfoot)" />
            <text x="480" y="490" fill="#374151" fontSize="11">1:*</text>
            
            {/* Employees -> WeeklyLogs */}
            <path d="M 310 300 Q 900 100 1310 265" stroke="#059669" strokeWidth="2" fill="none" markerEnd="url(#crowfoot)" strokeDasharray="4,4" />
            <text x="810" y="200" fill="#059669" fontSize="11">generates</text>
            
            {/* Employees -> MonthlyLogs */}
            <path d="M 310 380 Q 1000 800 1310 870" stroke="#059669" strokeWidth="2" fill="none" markerEnd="url(#crowfoot)" strokeDasharray="4,4" />
            <text x="810" y="620" fill="#059669" fontSize="11">generates</text>

          </svg>
        </div>

        {/* Table Groups */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-white p-6 border-l-4 border-orange-500">
            <h3 className="text-lg mb-3 text-gray-900 flex items-center gap-2">
              <span className="px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded">Core Tables (5)</span>
            </h3>
            <ul className="space-y-2 text-sm text-gray-700">
              <li><strong>Positions</strong> - Job positions/roles</li>
              <li><strong>Departments</strong> - College departments</li>
              <li><strong>Employees</strong> - Staff members (includes security & admin)</li>
              <li><strong>Visitors</strong> - External visitor records</li>
              <li><strong>RiskFactorTypes</strong> - Predefined risk categories</li>
            </ul>
          </Card>

          <Card className="bg-white p-6 border-l-4 border-blue-500">
            <h3 className="text-lg mb-3 text-gray-900 flex items-center gap-2">
              <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">Transactional Tables (6)</span>
            </h3>
            <ul className="space-y-2 text-sm text-gray-700">
              <li><strong>VisitorAppointments</strong> - Visitor pass requests</li>
              <li><strong>EmployeeGatePasses</strong> - Employee exit/entry passes</li>
              <li><strong>VisitorRiskFactors</strong> - Risk items detected</li>
              <li><strong>SecurityLogs</strong> - Entry/exit scan logs</li>
              <li><strong>ApprovalHistory</strong> - Approval/rejection audit trail</li>
              <li><strong>Notifications</strong> - System notifications</li>
              <li><strong>RealTimeLogs</strong> - Live activity feed</li>
            </ul>
          </Card>

          <Card className="bg-white p-6 border-l-4 border-green-500">
            <h3 className="text-lg mb-3 text-gray-900 flex items-center gap-2">
              <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded">Reporting Tables (2)</span>
            </h3>
            <ul className="space-y-2 text-sm text-gray-700">
              <li><strong>WeeklyLogs</strong> - Aggregated weekly statistics</li>
              <li><strong>MonthlyLogs</strong> - Aggregated monthly analytics</li>
            </ul>
            <p className="text-xs text-gray-600 mt-3 italic">
              Pre-computed aggregations for fast dashboard loading and historical trend analysis
            </p>
          </Card>
        </div>

        {/* Key Features */}
        <Card className="bg-gradient-to-br from-orange-50 to-orange-100 p-8 border-2 border-orange-500 mt-8">
          <h2 className="text-2xl mb-6 text-gray-900">Database Design Highlights</h2>
          
          <div className="grid md:grid-cols-2 gap-6 text-sm text-gray-700">
            <div className="bg-white p-4 rounded-lg">
              <p className="font-semibold mb-3 text-orange-700">✓ Normalized Structure:</p>
              <ul className="space-y-2 ml-4">
                <li>• Positions and Departments as lookup tables</li>
                <li>• No data duplication across tables</li>
                <li>• Proper foreign key constraints</li>
                <li>• Scalable for future expansion</li>
              </ul>
            </div>
            
            <div className="bg-white p-4 rounded-lg">
              <p className="font-semibold mb-3 text-blue-700">✓ Role-Based Access:</p>
              <ul className="space-y-2 ml-4">
                <li>• IsSecurityRole flag in Positions table</li>
                <li>• IsAdminRole flag for admin privileges</li>
                <li>• Single Employees table for all users</li>
                <li>• Position-based permissions</li>
              </ul>
            </div>
            
            <div className="bg-white p-4 rounded-lg">
              <p className="font-semibold mb-3 text-green-700">✓ Comprehensive Auditing:</p>
              <ul className="space-y-2 ml-4">
                <li>• SecurityLogs tracks all scans</li>
                <li>• ApprovalHistory maintains audit trail</li>
                <li>• RealTimeLogs for live monitoring</li>
                <li>• Weekly/Monthly aggregations</li>
              </ul>
            </div>
            
            <div className="bg-white p-4 rounded-lg">
              <p className="font-semibold mb-3 text-purple-700">✓ Risk Management:</p>
              <ul className="space-y-2 ml-4">
                <li>• VisitorRiskFactors tracks dangerous items</li>
                <li>• IsHighRisk flag for auto-flagging</li>
                <li>• Severity levels for risk factors</li>
                <li>• Manual approval workflow support</li>
              </ul>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
