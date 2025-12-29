import { useState } from "react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Badge } from "./ui/badge";
import { 
  ArrowRight, 
  Circle, 
  Database, 
  User, 
  Shield, 
  Briefcase, 
  ScanLine,
  FileText,
  ChevronRight,
  Info,
  Layers,
  AlertCircle
} from "lucide-react";
import logo from "figma:asset/3b2e29454b5de3085d58e72a621f9daaf163f265.png";

interface DataFlowDiagramProps {
  onBack: () => void;
}

export function DataFlowDiagram({ onBack }: DataFlowDiagramProps) {
  const [selectedProcess, setSelectedProcess] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-white">
      {/* Header */}
      <header className="bg-white shadow-md sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img src={logo} alt="Initao College Logo" className="w-12 h-12" />
              <div>
                <h1 className="text-xl text-orange-600">Data Flow Diagram</h1>
                <p className="text-sm text-gray-600">Visitor Pass Management System</p>
              </div>
            </div>
            <Button onClick={onBack} variant="outline" className="border-orange-600 text-orange-600 hover:bg-orange-50">
              ← Back to Home
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Introduction */}
        <Card className="p-8 mb-8 border-t-4 border-orange-600">
          <div className="flex items-start gap-4">
            <div className="bg-orange-100 p-3 rounded-full">
              <Info className="w-8 h-8 text-orange-600" />
            </div>
            <div className="flex-1">
              <h2 className="text-2xl mb-3">System Overview</h2>
              <p className="text-gray-700 mb-4">
                This Data Flow Diagram (DFD) visualizes how data moves through the Initao College Visitor Pass Management System. 
                The system handles visitor registration, risk assessment, approval workflows, pass generation, security scanning, 
                and comprehensive reporting across multiple user roles.
              </p>
              <div className="grid md:grid-cols-4 gap-4 mt-6">
                <div className="bg-orange-50 p-4 rounded-lg">
                  <User className="w-6 h-6 text-orange-600 mb-2" />
                  <p className="text-sm">4 User Types</p>
                  <p className="text-xs text-gray-600">Visitors, Employees, Admins, Guards</p>
                </div>
                <div className="bg-orange-50 p-4 rounded-lg">
                  <Circle className="w-6 h-6 text-orange-600 mb-2" />
                  <p className="text-sm">7 Main Processes</p>
                  <p className="text-xs text-gray-600">Registration to Reporting</p>
                </div>
                <div className="bg-orange-50 p-4 rounded-lg">
                  <Database className="w-6 h-6 text-orange-600 mb-2" />
                  <p className="text-sm">12 Database Tables</p>
                  <p className="text-xs text-gray-600">Complete relational schema</p>
                </div>
                <div className="bg-orange-50 p-4 rounded-lg">
                  <Layers className="w-6 h-6 text-orange-600 mb-2" />
                  <p className="text-sm">3 DFD Levels</p>
                  <p className="text-xs text-gray-600">Context, Level 0, Level 1</p>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Legend */}
        <Card className="p-6 mb-8 bg-white">
          <h3 className="text-lg mb-4">DFD Notation Legend</h3>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 border-2 border-gray-800 rounded flex items-center justify-center flex-shrink-0">
                <User className="w-6 h-6 text-gray-800" />
              </div>
              <div>
                <p className="text-sm">External Entity</p>
                <p className="text-xs text-gray-600">Users or systems</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-orange-600 rounded-full flex items-center justify-center flex-shrink-0">
                <Circle className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm">Process</p>
                <p className="text-xs text-gray-600">Data transformation</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 border-2 border-l-0 border-gray-800 flex items-center justify-center flex-shrink-0">
                <Database className="w-6 h-6 text-gray-800" />
              </div>
              <div>
                <p className="text-sm">Data Store</p>
                <p className="text-xs text-gray-600">Database or file</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex-shrink-0">
                <ArrowRight className="w-12 h-6 text-gray-800" />
              </div>
              <div>
                <p className="text-sm">Data Flow</p>
                <p className="text-xs text-gray-600">Data movement</p>
              </div>
            </div>
          </div>
        </Card>

        {/* Tabs for Different DFD Levels */}
        <Tabs defaultValue="context" className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-8">
            <TabsTrigger value="context">Context Diagram</TabsTrigger>
            <TabsTrigger value="level0">Level 0 DFD</TabsTrigger>
            <TabsTrigger value="level1">Level 1 DFD</TabsTrigger>
            <TabsTrigger value="data">Data Dictionary</TabsTrigger>
          </TabsList>

          {/* Context Diagram */}
          <TabsContent value="context">
            <Card className="p-8">
              <h2 className="text-2xl mb-4">Context Diagram (Level 0 DFD)</h2>
              <p className="text-gray-700 mb-6">
                The context diagram shows the entire Initao College Digital Pass System as a single process, 
                illustrating how all 5 external entities (Admin, Employee, Visitor, Security Guard, Office Head) 
                interact with the system and what data flows between them.
              </p>

              {/* Visual Context Diagram */}
              <div className="bg-gradient-to-br from-gray-100 to-gray-200 p-12 rounded-lg border-2 border-gray-400 overflow-x-auto">
                <div className="min-w-[1000px]">
                  
                  {/* Clean Grid Layout */}
                  <div className="flex flex-col gap-16">
                    
                    {/* TOP ROW: Admin and Employee */}
                    <div className="flex justify-around items-start pt-8">
                      {/* ADMIN */}
                      <div className="flex flex-col items-center gap-4">
                        <div className="w-44 h-32 border-4 border-gray-800 rounded-lg bg-white shadow-xl flex flex-col items-center justify-center">
                          <Shield className="w-10 h-10 text-orange-600 mb-2" />
                          <p className="text-center">ADMIN</p>
                        </div>
                        
                        {/* Bidirectional Arrows */}
                        <div className="flex items-center gap-6">
                          <div className="text-center">
                            <p className="text-xs text-white bg-blue-600 px-3 py-1.5 rounded mb-2">Account Data</p>
                            <ArrowRight className="w-6 h-16 text-blue-600 rotate-90 mx-auto" />
                          </div>
                          <div className="text-center">
                            <ArrowRight className="w-6 h-16 text-green-600 rotate-[-90deg] mx-auto" />
                            <p className="text-xs text-white bg-green-600 px-3 py-1.5 rounded mt-2">Account Info</p>
                          </div>
                        </div>
                      </div>

                      {/* EMPLOYEE */}
                      <div className="flex flex-col items-center gap-4">
                        <div className="w-44 h-32 border-4 border-gray-800 rounded-lg bg-white shadow-xl flex flex-col items-center justify-center">
                          <Briefcase className="w-10 h-10 text-orange-600 mb-2" />
                          <p className="text-center">EMPLOYEE</p>
                        </div>
                        
                        {/* Bidirectional Arrows */}
                        <div className="flex items-center gap-6">
                          <div className="text-center">
                            <p className="text-xs text-white bg-blue-600 px-3 py-1.5 rounded mb-2">Pass Request<br/>+ User Data</p>
                            <ArrowRight className="w-6 h-16 text-blue-600 rotate-90 mx-auto" />
                          </div>
                          <div className="text-center">
                            <ArrowRight className="w-6 h-16 text-green-600 rotate-[-90deg] mx-auto" />
                            <p className="text-xs text-white bg-green-600 px-3 py-1.5 rounded mt-2">Pass Info</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* MIDDLE ROW: Security Guard - System - Office Head */}
                    <div className="flex justify-between items-center px-8">
                      {/* SECURITY GUARD with arrows */}
                      <div className="flex items-center gap-6">
                        <div className="w-44 h-32 border-4 border-gray-800 rounded-lg bg-white shadow-xl flex flex-col items-center justify-center">
                          <ScanLine className="w-10 h-10 text-orange-600 mb-2" />
                          <p className="text-xs text-center">SECURITY GUARD</p>
                        </div>
                        
                        <div className="flex flex-col gap-6">
                          <div className="flex items-center gap-2">
                            <ArrowRight className="w-12 h-6 text-blue-600" />
                            <p className="text-xs text-white bg-blue-600 px-3 py-1.5 rounded whitespace-nowrap">Verification Data</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <p className="text-xs text-white bg-green-600 px-3 py-1.5 rounded whitespace-nowrap">Pass Info</p>
                            <ArrowRight className="w-12 h-6 text-green-600 rotate-180" />
                          </div>
                        </div>
                      </div>

                      {/* CENTER SYSTEM */}
                      <div className="w-80 h-56 bg-gradient-to-br from-orange-500 to-orange-700 border-4 border-gray-900 rounded-full shadow-2xl flex flex-col items-center justify-center">
                        <img src={logo} alt="System Logo" className="w-20 h-20 mb-3" />
                        <p className="text-white text-2xl text-center px-6">
                          DIGITAL PASS<br/>SYSTEM
                        </p>
                      </div>

                      {/* OFFICE HEAD with arrows */}
                      <div className="flex items-center gap-6">
                        <div className="flex flex-col gap-6">
                          <div className="flex items-center gap-2">
                            <p className="text-xs text-white bg-green-600 px-3 py-1.5 rounded whitespace-nowrap">Pass Info</p>
                            <ArrowRight className="w-12 h-6 text-green-600 rotate-180" />
                          </div>
                          <div className="flex items-center gap-2">
                            <ArrowRight className="w-12 h-6 text-blue-600" />
                            <p className="text-xs text-white bg-blue-600 px-3 py-1.5 rounded whitespace-nowrap">Approval Data</p>
                          </div>
                        </div>

                        <div className="w-44 h-32 border-4 border-gray-800 rounded-lg bg-white shadow-xl flex flex-col items-center justify-center">
                          <User className="w-10 h-10 text-orange-600 mb-2" />
                          <p className="text-xs text-center">OFFICE HEAD</p>
                        </div>
                      </div>
                    </div>

                    {/* BOTTOM ROW: Visitor */}
                    <div className="flex justify-center pb-8">
                      <div className="flex flex-col items-center gap-4">
                        {/* Arrows pointing up */}
                        <div className="flex items-center gap-6">
                          <div className="text-center">
                            <ArrowRight className="w-6 h-16 text-green-600 rotate-[-90deg] mx-auto" />
                            <p className="text-xs text-white bg-green-600 px-3 py-1.5 rounded mt-2">Pass Info</p>
                          </div>
                          <div className="text-center">
                            <p className="text-xs text-white bg-blue-600 px-3 py-1.5 rounded mb-2">Pass Request<br/>+ Personal Data</p>
                            <ArrowRight className="w-6 h-16 text-blue-600 rotate-90 mx-auto" />
                          </div>
                        </div>
                        
                        <div className="w-44 h-32 border-4 border-gray-800 rounded-lg bg-white shadow-xl flex flex-col items-center justify-center">
                          <User className="w-10 h-10 text-orange-600 mb-2" />
                          <p className="text-center">VISITOR</p>
                        </div>
                      </div>
                    </div>

                  </div>

                </div>
              </div>

              {/* Explanation */}
              <div className="mt-8 space-y-4">
                <h3 className="text-lg">Data Flow Summary:</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <Card className="p-4 border-l-4 border-blue-600">
                    <h4 className="mb-3 flex items-center gap-2">
                      <ArrowRight className="w-5 h-5 text-blue-600" />
                      <span>Input Flows (To System)</span>
                    </h4>
                    <ul className="text-sm text-gray-700 space-y-2">
                      <li>• <strong>Admin:</strong> Account Data (create/manage users)</li>
                      <li>• <strong>Employee:</strong> User Data + Gate Pass Request</li>
                      <li>• <strong>Visitor:</strong> Gate Pass Request + Personal Data</li>
                      <li>• <strong>Security Guard:</strong> Verification Data (scan results)</li>
                      <li>• <strong>Office Head:</strong> Approval Data (approve/reject requests)</li>
                    </ul>
                  </Card>
                  <Card className="p-4 border-l-4 border-yellow-600">
                    <h4 className="mb-3 flex items-center gap-2">
                      <ArrowRight className="w-5 h-5 text-yellow-600" />
                      <span>Output Flows (From System)</span>
                    </h4>
                    <ul className="text-sm text-gray-700 space-y-2">
                      <li>• <strong>Admin:</strong> Account Information (all system data, reports, analytics)</li>
                      <li>• <strong>Employee:</strong> Gate Pass Information (approval status, QR code)</li>
                      <li>• <strong>Visitor:</strong> Gate Pass Information (visitor pass with QR code)</li>
                      <li>• <strong>Security Guard:</strong> Gate Pass Information (verification details)</li>
                      <li>• <strong>Office Head:</strong> Gate Pass Information (pending approvals)</li>
                    </ul>
                  </Card>
                </div>

                <Card className="p-4 bg-orange-50 border-orange-200">
                  <h4 className="mb-2 flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-orange-600" />
                    <span>External Entities Explained</span>
                  </h4>
                  <div className="grid md:grid-cols-2 gap-3 text-sm text-gray-700">
                    <div>
                      <p><strong>• Admin:</strong> Super user who manages system configuration, user accounts, approves high-risk requests, and accesses all reports</p>
                    </div>
                    <div>
                      <p><strong>• Employee:</strong> Staff members who request gate passes to exit campus during work hours (requires authentication)</p>
                    </div>
                    <div>
                      <p><strong>• Visitor:</strong> External persons requesting entry to campus who provide personal information via ID scan</p>
                    </div>
                    <div>
                      <p><strong>• Security Guard:</strong> Personnel who scan and verify passes at gates, log entries/exits (verification only, no approval rights)</p>
                    </div>
                    <div>
                      <p><strong>• Office Head:</strong> Department heads and security supervisors who approve gate pass and visitor requests</p>
                    </div>
                  </div>
                </Card>
              </div>
            </Card>
          </TabsContent>

          {/* Level 0 DFD */}
          <TabsContent value="level0">
            <Card className="p-8">
              <h2 className="text-2xl mb-4">Level 0 DFD (Main Processes)</h2>
              <p className="text-gray-700 mb-6">
                The Level 0 diagram breaks down the system into its 6 major processes, showing detailed data flows 
                between processes, data stores, and external entities.
              </p>

              {/* Process Cards */}
              <div className="grid md:grid-cols-3 gap-4 mb-8">
                {[
                  { id: '1.0', name: 'Register Visitor', desc: 'Collect and validate visitor information', icon: User, color: 'orange' },
                  { id: '2.0', name: 'Evaluate Risk', desc: 'Assess visit risk factors and calculate score', icon: Shield, color: 'red' },
                  { id: '3.0', name: 'Approve Visit', desc: 'Auto-approve or route for manual review', icon: FileText, color: 'green' },
                  { id: '4.0', name: 'Generate QR Pass', desc: 'Create secure QR code pass', icon: ScanLine, color: 'blue' },
                  { id: '5.0', name: 'Scan Pass', desc: 'Verify and log entry/exit', icon: ScanLine, color: 'purple' },
                  { id: '6.0', name: 'Generate Reports', desc: 'Create analytics and summaries', icon: FileText, color: 'indigo' },
                ].map((process) => (
                  <Card
                    key={process.id}
                    className={`p-6 cursor-pointer transition-all hover:shadow-lg ${
                      selectedProcess === process.id ? 'border-2 border-orange-600' : ''
                    }`}
                    onClick={() => setSelectedProcess(selectedProcess === process.id ? null : process.id)}
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className={`w-12 h-12 bg-${process.color}-600 rounded-full flex items-center justify-center`}>
                        <process.icon className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <Badge variant="outline" className="mb-1">{process.id}</Badge>
                        <p className="text-sm">{process.name}</p>
                      </div>
                    </div>
                    <p className="text-xs text-gray-600">{process.desc}</p>
                  </Card>
                ))}
              </div>

              {/* Visual Level 0 Diagram - Complete Process Flow */}
              <div className="bg-gradient-to-br from-blue-50 to-orange-50 p-8 rounded-lg border-2 border-gray-300 overflow-x-auto">
                <div className="min-w-[1200px]">
                  
                  <div className="mb-8 bg-white p-4 rounded-lg border-2 border-blue-600">
                    <h4 className="font-semibold text-center mb-2">📖 How to Read This Diagram:</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-12 bg-gradient-to-br from-orange-500 to-orange-700 rounded-full border-2 border-orange-900"></div>
                        <span>= Process (what the system does)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-8 border-2 border-l-0 border-gray-800 bg-yellow-100"></div>
                        <span>= Database (where data is stored)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-12 border-4 border-blue-600 bg-blue-50 rounded"></div>
                        <span>= External Entity (people using the system)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <ArrowRight className="w-8 h-6 text-orange-600" />
                        <span>= Data flowing between components</span>
                      </div>
                    </div>
                  </div>

                  {/* ALL ENTITIES IN THE SYSTEM - Updated with all 5 entities */}
                  <div className="mb-8 bg-gradient-to-br from-purple-50 to-blue-50 p-6 rounded-lg border-2 border-purple-600 shadow-lg">
                    <h4 className="font-semibold text-center mb-4 text-purple-700">👥 All External Entities (Users) in the Complete System</h4>
                    <div className="grid grid-cols-5 gap-4">
                      <div className="flex flex-col items-center gap-2 p-3 bg-white rounded-lg shadow">
                        <User className="w-8 h-8 text-blue-600" />
                        <p className="text-xs text-center"><strong>VISITOR</strong></p>
                        <p className="text-xs text-gray-600 text-center">Registers for passes</p>
                      </div>
                      <div className="flex flex-col items-center gap-2 p-3 bg-white rounded-lg shadow">
                        <Briefcase className="w-8 h-8 text-cyan-600" />
                        <p className="text-xs text-center"><strong>EMPLOYEE</strong></p>
                        <p className="text-xs text-gray-600 text-center">Requests gate passes</p>
                      </div>
                      <div className="flex flex-col items-center gap-2 p-3 bg-white rounded-lg shadow">
                        <Shield className="w-8 h-8 text-purple-600" />
                        <p className="text-xs text-center"><strong>OFFICE HEAD</strong></p>
                        <p className="text-xs text-gray-600 text-center">Approves employee passes</p>
                      </div>
                      <div className="flex flex-col items-center gap-2 p-3 bg-white rounded-lg shadow">
                        <ScanLine className="w-8 h-8 text-green-600" />
                        <p className="text-xs text-center"><strong>SECURITY GUARD</strong></p>
                        <p className="text-xs text-gray-600 text-center">Scans all passes</p>
                      </div>
                      <div className="flex flex-col items-center gap-2 p-3 bg-white rounded-lg shadow">
                        <Shield className="w-8 h-8 text-orange-600" />
                        <p className="text-xs text-center"><strong>ADMIN</strong></p>
                        <p className="text-xs text-gray-600 text-center">Manages system</p>
                      </div>
                    </div>
                  </div>

                  {/* ALL PROCESSES - Visitor System 1.0-6.0 */}
                  <div className="mb-8 bg-gradient-to-br from-orange-50 to-yellow-50 p-6 rounded-lg border-2 border-orange-600 shadow-lg">
                    <h4 className="font-semibold text-center mb-4 text-orange-700">⚙️ All Main Processes in the Complete System</h4>
                    <div className="grid grid-cols-6 gap-3">
                      <div className="flex flex-col items-center gap-2 p-3 bg-white rounded-lg shadow">
                        <div className="w-12 h-12 bg-orange-600 rounded-full flex items-center justify-center text-white text-xs">1.0</div>
                        <p className="text-xs text-center">Register Visitor</p>
                      </div>
                      <div className="flex flex-col items-center gap-2 p-3 bg-white rounded-lg shadow">
                        <div className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center text-white text-xs">2.0</div>
                        <p className="text-xs text-center">Evaluate Risk</p>
                      </div>
                      <div className="flex flex-col items-center gap-2 p-3 bg-white rounded-lg shadow">
                        <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center text-white text-xs">3.0</div>
                        <p className="text-xs text-center">Approve Visit</p>
                      </div>
                      <div className="flex flex-col items-center gap-2 p-3 bg-white rounded-lg shadow">
                        <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs">4.0</div>
                        <p className="text-xs text-center">Generate Pass</p>
                      </div>
                      <div className="flex flex-col items-center gap-2 p-3 bg-white rounded-lg shadow">
                        <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center text-white text-xs">5.0</div>
                        <p className="text-xs text-center">Scan Pass</p>
                      </div>
                      <div className="flex flex-col items-center gap-2 p-3 bg-white rounded-lg shadow">
                        <div className="w-12 h-12 bg-indigo-600 rounded-full flex items-center justify-center text-white text-xs">6.0</div>
                        <p className="text-xs text-center">Reports</p>
                      </div>
                    </div>
                    <p className="text-xs text-center text-gray-600 mt-3">Note: Employee system uses processes 7.0-12.0 (shown in Level 1 DFD)</p>
                  </div>
                  
                  {/* FLOW: VISITOR → REGISTER → EVALUATE → APPROVE → GENERATE QR */}
                  <div className="mb-10">
                    <h3 className="text-center mb-6 bg-white p-3 rounded-lg border-2 border-orange-600">
                      ✅ STEP 1: Main Visitor Pass Flow (How Visitors Get Their Pass)
                    </h3>
                    
                    {/* TOP ROW: Horizontal Process Flow */}
                    <div className="flex justify-center items-center gap-4 flex-wrap mb-4">
                      {/* VISITOR */}
                      <div className="w-32 h-24 border-4 border-blue-600 rounded-lg bg-blue-50 flex flex-col items-center justify-center shadow-lg">
                        <User className="w-8 h-8 text-blue-600 mb-1" />
                        <p className="text-xs text-center">VISITOR</p>
                      </div>

                      <ArrowRight className="w-8 h-6 text-orange-600" />
                      <p className="text-xs text-orange-700 bg-orange-100 px-2 py-1 rounded">Personal Info</p>
                      <ArrowRight className="w-8 h-6 text-orange-600" />

                      {/* 1.0 REGISTER */}
                      <div className="w-32 h-28 bg-gradient-to-br from-orange-500 to-orange-700 rounded-full flex flex-col items-center justify-center text-white shadow-xl border-4 border-orange-900">
                        <p className="text-xs">1.0</p>
                        <p className="text-xs text-center px-2">Register<br/>Visitor</p>
                      </div>

                      <ArrowRight className="w-8 h-6 text-blue-600" />
                      <p className="text-xs text-blue-700 bg-blue-100 px-2 py-1 rounded">Visitor Data</p>
                      <ArrowRight className="w-8 h-6 text-blue-600" />

                      {/* 2.0 EVALUATE */}
                      <div className="w-32 h-28 bg-gradient-to-br from-red-500 to-red-700 rounded-full flex flex-col items-center justify-center text-white shadow-xl border-4 border-red-900">
                        <p className="text-xs">2.0</p>
                        <p className="text-xs text-center px-2">Evaluate<br/>Risk</p>
                      </div>

                      <ArrowRight className="w-8 h-6 text-blue-600" />
                      <p className="text-xs text-blue-700 bg-blue-100 px-2 py-1 rounded">Risk Score</p>
                      <ArrowRight className="w-8 h-6 text-blue-600" />

                      {/* 3.0 APPROVE */}
                      <div className="w-32 h-28 bg-gradient-to-br from-green-500 to-green-700 rounded-full flex flex-col items-center justify-center text-white shadow-xl border-4 border-green-900">
                        <p className="text-xs">3.0</p>
                        <p className="text-xs text-center px-2">Approve<br/>Visit</p>
                      </div>

                      <ArrowRight className="w-8 h-6 text-blue-600" />
                      <p className="text-xs text-blue-700 bg-blue-100 px-2 py-1 rounded">Approval Status</p>
                      <ArrowRight className="w-8 h-6 text-blue-600" />

                      {/* 4.0 GENERATE QR */}
                      <div className="w-32 h-28 bg-gradient-to-br from-blue-500 to-blue-700 rounded-full flex flex-col items-center justify-center text-white shadow-xl border-4 border-blue-900">
                        <p className="text-xs">4.0</p>
                        <p className="text-xs text-center px-2">Generate<br/>QR Pass</p>
                      </div>

                      <ArrowRight className="w-8 h-6 text-green-600" />
                      <p className="text-xs text-green-700 bg-green-100 px-2 py-1 rounded">QR Pass</p>
                      <ArrowRight className="w-8 h-6 text-green-600" />

                      {/* VISITOR (RECEIVES PASS) */}
                      <div className="w-32 h-24 border-4 border-green-600 rounded-lg bg-green-50 flex flex-col items-center justify-center shadow-lg">
                        <User className="w-8 h-8 text-green-600 mb-1" />
                        <p className="text-xs text-center">VISITOR</p>
                      </div>
                    </div>

                    {/* DATABASE CONNECTIONS */}
                    <div className="mt-8 p-6 bg-white rounded-lg border-2 border-yellow-600">
                      <h4 className="text-center mb-4 font-semibold">💾 Where Each Process Saves/Reads Data:</h4>
                      <div className="grid grid-cols-4 gap-6">
                        
                        {/* 1.0 → D1 */}
                        <div className="border-2 border-orange-400 rounded-lg p-3 bg-orange-50">
                          <div className="text-center mb-2">
                            <div className="inline-block w-20 h-20 bg-gradient-to-br from-orange-500 to-orange-700 rounded-full flex items-center justify-center text-white shadow-lg">
                              <p className="text-xs">1.0<br/>Register</p>
                            </div>
                          </div>
                          <div className="text-center my-2">
                            <ArrowRight className="w-6 h-8 text-orange-600 rotate-90 mx-auto" />
                            <p className="text-xs text-orange-700 my-1">saves visitor info</p>
                            <ArrowRight className="w-6 h-8 text-orange-600 rotate-90 mx-auto" />
                          </div>
                          <div className="w-full h-12 border-2 border-l-0 border-gray-800 bg-yellow-100 flex items-center justify-center">
                            <Database className="w-4 h-4 mr-1" />
                            <p className="text-xs">D1: Visitors DB</p>
                          </div>
                        </div>

                        {/* 2.0 ↔ D2 */}
                        <div className="border-2 border-red-400 rounded-lg p-3 bg-red-50">
                          <div className="text-center mb-2">
                            <div className="inline-block w-20 h-20 bg-gradient-to-br from-red-500 to-red-700 rounded-full flex items-center justify-center text-white shadow-lg">
                              <p className="text-xs">2.0<br/>Evaluate</p>
                            </div>
                          </div>
                          <div className="text-center my-2">
                            <ArrowRight className="w-6 h-8 text-red-600 rotate-90 mx-auto" />
                            <p className="text-xs text-red-700 my-1">reads risk rules</p>
                            <div className="w-full h-12 border-2 border-l-0 border-gray-800 bg-yellow-100 flex items-center justify-center my-2">
                              <Database className="w-4 h-4 mr-1" />
                              <p className="text-xs">D2: Risk DB</p>
                            </div>
                            <p className="text-xs text-red-700 my-1">updates risk data</p>
                            <ArrowRight className="w-6 h-8 text-red-600 rotate-[-90deg] mx-auto" />
                          </div>
                        </div>

                        {/* 3.0 ↔ D3 */}
                        <div className="border-2 border-green-400 rounded-lg p-3 bg-green-50">
                          <div className="text-center mb-2">
                            <div className="inline-block w-20 h-20 bg-gradient-to-br from-green-500 to-green-700 rounded-full flex items-center justify-center text-white shadow-lg">
                              <p className="text-xs">3.0<br/>Approve</p>
                            </div>
                          </div>
                          <div className="text-center my-2">
                            <ArrowRight className="w-6 h-8 text-green-600 rotate-90 mx-auto" />
                            <p className="text-xs text-green-700 my-1">saves approval</p>
                            <div className="w-full h-12 border-2 border-l-0 border-gray-800 bg-yellow-100 flex items-center justify-center my-2">
                              <Database className="w-4 h-4 mr-1" />
                              <p className="text-xs">D3: Approvals DB</p>
                            </div>
                            <p className="text-xs text-green-700 my-1">reads history</p>
                            <ArrowRight className="w-6 h-8 text-green-600 rotate-[-90deg] mx-auto" />
                          </div>
                        </div>

                        {/* 4.0 → D4 */}
                        <div className="border-2 border-blue-400 rounded-lg p-3 bg-blue-50">
                          <div className="text-center mb-2">
                            <div className="inline-block w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-700 rounded-full flex items-center justify-center text-white shadow-lg">
                              <p className="text-xs">4.0<br/>Generate QR</p>
                            </div>
                          </div>
                          <div className="text-center my-2">
                            <ArrowRight className="w-6 h-8 text-blue-600 rotate-90 mx-auto" />
                            <p className="text-xs text-blue-700 my-1">saves QR pass</p>
                            <ArrowRight className="w-6 h-8 text-blue-600 rotate-90 mx-auto" />
                          </div>
                          <div className="w-full h-12 border-2 border-l-0 border-gray-800 bg-yellow-100 flex items-center justify-center">
                            <Database className="w-4 h-4 mr-1" />
                            <p className="text-xs">D4: Pass Records DB</p>
                          </div>
                        </div>
                        
                      </div>
                    </div>
                  </div>

                  {/* SECURITY FLOW: 5.0 SCAN PASS */}
                  <div className="mb-10">
                    <h3 className="text-center mb-6 bg-white p-3 rounded-lg border-2 border-purple-600">
                      🔒 STEP 2: Security Guard Scanning (When Visitor Enters/Exits)
                    </h3>
                    <div className="flex justify-center items-center gap-4">
                      <div className="w-32 h-24 border-4 border-blue-600 rounded-lg bg-blue-50 flex flex-col items-center justify-center shadow-lg">
                        <ScanLine className="w-8 h-8 text-blue-600 mb-1" />
                        <p className="text-xs text-center">SECURITY<br/>GUARD</p>
                      </div>

                      <ArrowRight className="w-8 h-6 text-purple-600" />
                      <p className="text-xs text-purple-700 bg-purple-100 px-2 py-1 rounded">Scans QR Code</p>
                      <ArrowRight className="w-8 h-6 text-purple-600" />

                      <div className="w-36 h-32 bg-gradient-to-br from-purple-500 to-purple-700 rounded-full flex flex-col items-center justify-center text-white shadow-xl border-4 border-purple-900">
                        <p className="text-xs">5.0</p>
                        <p className="text-sm text-center px-2">Scan &<br/>Verify Pass</p>
                      </div>

                      <ArrowRight className="w-8 h-6 text-purple-600" />
                      <p className="text-xs text-purple-700 bg-purple-100 px-2 py-1 rounded">Saves Entry/Exit Record</p>
                      <ArrowRight className="w-8 h-6 text-purple-600" />

                      <div className="w-48 h-16 border-2 border-l-0 border-gray-800 bg-yellow-100 flex items-center justify-center shadow-md">
                        <Database className="w-5 h-5 text-gray-800 mr-2" />
                        <p className="text-xs text-center">D5: Security Logs DB</p>
                      </div>
                    </div>
                  </div>

                  {/* REPORTING FLOW: 6.0 REPORTS */}
                  <div>
                    <h3 className="text-center mb-6 bg-white p-3 rounded-lg border-2 border-indigo-600">
                      📊 STEP 3: Admin Reports (Admin Views All Data)
                    </h3>
                    
                    <div className="bg-white p-4 rounded-lg border-2 border-indigo-300 mb-4">
                      <p className="text-center text-sm mb-3">Process 6.0 reads from ALL 5 databases to create reports:</p>
                      <div className="grid grid-cols-5 gap-2">
                        <div className="text-center">
                          <div className="w-full h-10 border-2 border-l-0 border-gray-800 bg-yellow-100 flex items-center justify-center mb-1">
                            <Database className="w-4 h-4 mr-1" />
                            <p className="text-xs">D1</p>
                          </div>
                          <p className="text-xs text-gray-600">Visitors</p>
                        </div>
                        <div className="text-center">
                          <div className="w-full h-10 border-2 border-l-0 border-gray-800 bg-yellow-100 flex items-center justify-center mb-1">
                            <Database className="w-4 h-4 mr-1" />
                            <p className="text-xs">D2</p>
                          </div>
                          <p className="text-xs text-gray-600">Risk Data</p>
                        </div>
                        <div className="text-center">
                          <div className="w-full h-10 border-2 border-l-0 border-gray-800 bg-yellow-100 flex items-center justify-center mb-1">
                            <Database className="w-4 h-4 mr-1" />
                            <p className="text-xs">D3</p>
                          </div>
                          <p className="text-xs text-gray-600">Approvals</p>
                        </div>
                        <div className="text-center">
                          <div className="w-full h-10 border-2 border-l-0 border-gray-800 bg-yellow-100 flex items-center justify-center mb-1">
                            <Database className="w-4 h-4 mr-1" />
                            <p className="text-xs">D4</p>
                          </div>
                          <p className="text-xs text-gray-600">Pass Records</p>
                        </div>
                        <div className="text-center">
                          <div className="w-full h-10 border-2 border-l-0 border-gray-800 bg-yellow-100 flex items-center justify-center mb-1">
                            <Database className="w-4 h-4 mr-1" />
                            <p className="text-xs">D5</p>
                          </div>
                          <p className="text-xs text-gray-600">Security Logs</p>
                        </div>
                      </div>
                      <div className="text-center mt-3">
                        <ArrowRight className="w-8 h-10 text-indigo-600 rotate-90 mx-auto" />
                        <p className="text-xs text-indigo-700 my-2">All data goes to ↓</p>
                      </div>
                    </div>

                    <div className="flex justify-center items-center gap-4">
                      <div className="w-36 h-32 bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-full flex flex-col items-center justify-center text-white shadow-xl border-4 border-indigo-900">
                        <p className="text-xs">6.0</p>
                        <p className="text-sm text-center px-2">Generate<br/>Reports</p>
                      </div>

                      <ArrowRight className="w-8 h-6 text-green-600" />
                      <p className="text-xs text-green-700 bg-green-100 px-2 py-1 rounded">Reports, Charts,<br/>& Analytics</p>
                      <ArrowRight className="w-8 h-6 text-green-600" />

                      <div className="w-32 h-24 border-4 border-blue-600 rounded-lg bg-blue-50 flex flex-col items-center justify-center shadow-lg">
                        <Shield className="w-8 h-8 text-blue-600 mb-1" />
                        <p className="text-xs text-center">ADMIN</p>
                      </div>
                    </div>
                  </div>

                  {/* MANUAL APPROVAL FLOW */}
                  <div className="mt-10 p-4 bg-yellow-50 border-2 border-yellow-400 rounded-lg">
                    <h4 className="text-sm text-center mb-3">⚠️ Manual Approval Path (High-Risk Visits)</h4>
                    <div className="flex justify-center items-center gap-2">
                      <div className="text-xs bg-white px-3 py-2 rounded border border-red-400">
                        Process 3.0 (Approve Visit)
                      </div>
                      <ArrowRight className="w-6 h-4 text-red-600" />
                      <p className="text-xs text-red-700 bg-red-100 px-2 py-1 rounded">High-Risk Flag</p>
                      <ArrowRight className="w-6 h-4 text-red-600" />
                      <div className="text-xs bg-white px-3 py-2 rounded border border-blue-400">
                        OFFICE HEAD (Manual Review)
                      </div>
                      <ArrowRight className="w-6 h-4 text-blue-600" />
                      <p className="text-xs text-blue-700 bg-blue-100 px-2 py-1 rounded">Review Decision</p>
                      <ArrowRight className="w-6 h-4 text-blue-600" />
                      <div className="text-xs bg-white px-3 py-2 rounded border border-green-400">
                        Approved/Rejected
                      </div>
                      <ArrowRight className="w-6 h-4 text-green-600" />
                      <p className="text-xs text-green-700 bg-green-100 px-2 py-1 rounded">Final Status</p>
                      <ArrowRight className="w-6 h-4 text-green-600" />
                      <div className="text-xs bg-white px-3 py-2 rounded border border-blue-400">
                        Back to Process 3.0
                      </div>
                    </div>
                  </div>

                </div>
              </div>

              {/* Process Explanations */}
              {selectedProcess && (
                <div className="mt-8">
                  <Card className="p-6 border-l-4 border-orange-600 bg-orange-50">
                    <h3 className="text-lg mb-4">Process {selectedProcess} Details</h3>
                    {selectedProcess === '1.0' && (
                      <div>
                        <p className="mb-3"><strong>Register Visitor</strong></p>
                        <ul className="space-y-2 text-sm">
                          <li>• <strong>Input:</strong> Visitor scans ID, provides personal info and visit details</li>
                          <li>• <strong>Process:</strong> System validates ID, auto-fills known data, collects appointment information</li>
                          <li>• <strong>Output:</strong> Stores complete visitor record in Visitor Records database</li>
                          <li>• <strong>Sub-processes:</strong> Scan ID, Verify ID, Auto-fill form, Submit details</li>
                        </ul>
                      </div>
                    )}
                    {selectedProcess === '2.0' && (
                      <div>
                        <p className="mb-3"><strong>Evaluate Risk</strong></p>
                        <ul className="space-y-2 text-sm">
                          <li>• <strong>Input:</strong> Visitor data from registration</li>
                          <li>• <strong>Process:</strong> Checks department sensitivity, visit time, companion count, duration</li>
                          <li>• <strong>Output:</strong> Risk score (0-100) and risk level classification</li>
                          <li>• <strong>Factors:</strong> High-value departments, after-hours visits, multiple companions</li>
                        </ul>
                      </div>
                    )}
                    {selectedProcess === '3.0' && (
                      <div>
                        <p className="mb-3"><strong>Approve Visit</strong></p>
                        <ul className="space-y-2 text-sm">
                          <li>• <strong>Input:</strong> Risk assessment from Process 2.0</li>
                          <li>• <strong>Low Risk:</strong> Automatically approved (risk score &lt; 30)</li>
                          <li>• <strong>High Risk:</strong> Routed to admin for manual review</li>
                          <li>• <strong>Output:</strong> Approval decision stored in Approvals database</li>
                        </ul>
                      </div>
                    )}
                    {selectedProcess === '4.0' && (
                      <div>
                        <p className="mb-3"><strong>Generate QR Pass</strong></p>
                        <ul className="space-y-2 text-sm">
                          <li>• <strong>Input:</strong> Approved visit details</li>
                          <li>• <strong>Process:</strong> Creates unique pass number, generates QR code with encrypted data</li>
                          <li>• <strong>Output:</strong> QR pass sent to visitor via email, stored in Pass Records</li>
                          <li>• <strong>Security:</strong> QR codes include tamper-proof digital signatures</li>
                        </ul>
                      </div>
                    )}
                    {selectedProcess === '5.0' && (
                      <div>
                        <p className="mb-3"><strong>Scan Pass</strong></p>
                        <ul className="space-y-2 text-sm">
                          <li>• <strong>Input:</strong> Security guard scans visitor's QR pass</li>
                          <li>• <strong>Process:</strong> Validates pass authenticity, checks approval status, verifies date/time</li>
                          <li>• <strong>Output:</strong> Entry/exit logged in Security Logs with timestamp</li>
                          <li>• <strong>Actions:</strong> Approve entry, deny entry, or flag for verification</li>
                        </ul>
                      </div>
                    )}
                    {selectedProcess === '6.0' && (
                      <div>
                        <p className="mb-3"><strong>Generate Reports</strong></p>
                        <ul className="space-y-2 text-sm">
                          <li>• <strong>Input:</strong> Data from Pass Records and Security Logs</li>
                          <li>• <strong>Reports:</strong> Daily summaries, weekly logs, monthly analytics with charts</li>
                          <li>• <strong>Output:</strong> Interactive dashboards and CSV exports for admins</li>
                          <li>• <strong>Analytics:</strong> Visitor trends, peak hours, department statistics</li>
                        </ul>
                      </div>
                    )}
                  </Card>
                </div>
              )}

              {/* Data Stores Summary */}
              <div className="mt-8">
                <h3 className="text-lg mb-4">Database Schema (12 Tables)</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  {[
                    { id: 'D1', name: 'Visitors', desc: 'Stores visitor personal information (VisitorID, IDNumber, FirstName, LastName, Email, PhoneNumber, Company)' },
                    { id: 'D2', name: 'VisitorAppointments', desc: 'Tracks visit appointments with approval status, risk level, and check-in/out status' },
                    { id: 'D3', name: 'Employees', desc: 'Employee records with position, department, and contact information' },
                    { id: 'D4', name: 'EmployeeGatePasses', desc: 'Employee gate pass requests for campus exit with approval workflow' },
                    { id: 'D5', name: 'SecurityLogs', desc: 'Records all security scans, entry/exit events with timestamps and locations' },
                    { id: 'D6', name: 'ApprovalHistory', desc: 'Tracks all approval decisions with reasons and timestamps' },
                    { id: 'D7', name: 'Departments', desc: 'Department master data (DepartmentID, DepartmentName, DepartmentCode)' },
                    { id: 'D8', name: 'Positions', desc: 'Employee position definitions with security and admin role flags' },
                    { id: 'D9', name: 'RiskFactorTypes', desc: 'Risk factor definitions with severity levels (high, medium, low)' },
                    { id: 'D10', name: 'VisitorRiskFactors', desc: 'Links detected risk factors to specific visitor appointments' },
                    { id: 'D11', name: 'Notifications', desc: 'System notifications for employees with read status tracking' },
                    { id: 'D12', name: 'QR Codes', desc: 'Generated QR codes stored as pass numbers in VisitorAppointments and EmployeeGatePasses' },
                  ].map((store) => (
                    <Card key={store.id} className="p-4 hover:shadow-lg transition-shadow">
                      <div className="flex items-center gap-3 mb-2">
                        <Database className="w-5 h-5 text-orange-600" />
                        <div>
                          <Badge variant="outline">{store.id}</Badge>
                          <p className="text-sm ml-2 inline">{store.name}</p>
                        </div>
                      </div>
                      <p className="text-xs text-gray-600">{store.desc}</p>
                    </Card>
                  ))}
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Level 1 DFD */}
          <TabsContent value="level1">
            <Card className="p-8">
              <h2 className="text-2xl mb-4">Level 1 DFD (Detailed Process Breakdown)</h2>
              <p className="text-gray-700 mb-6">
                Level 1 diagrams provide detailed breakdowns of complex processes from Level 0, 
                showing sub-processes and their interactions.
              </p>

              {/* Process 1.0 Level 1 */}
              <div className="mb-12">
                <h3 className="text-xl mb-4 text-orange-600">Process 1.0: Register Visitor (Detailed)</h3>
                <div className="bg-gradient-to-br from-orange-50 to-white p-8 rounded-lg border-2 border-orange-200">
                  <div className="space-y-8">
                    {/* Sub-process 1.1 */}
                    <div className="flex items-center gap-4">
                      <div className="w-32 h-20 border-4 border-blue-600 rounded-lg bg-blue-50 flex flex-col items-center justify-center flex-shrink-0">
                        <User className="w-5 h-5 text-blue-600 mb-1" />
                        <p className="text-xs text-center">Visitor</p>
                      </div>
                      <ArrowRight className="w-6 h-6 text-gray-600" />
                      <div className="flex-1">
                        <div className="w-full h-24 bg-orange-500 rounded-full flex flex-col items-center justify-center text-white">
                          <p className="text-xs">1.1</p>
                          <p className="text-sm">Scan ID Number</p>
                        </div>
                      </div>
                      <ArrowRight className="w-6 h-6 text-gray-600" />
                      <div className="w-48 h-16 border-2 border-l-0 border-gray-800 bg-yellow-50 flex items-center justify-center flex-shrink-0">
                        <Database className="w-4 h-4 text-gray-800 mr-2" />
                        <p className="text-xs">D1: Visitor Records</p>
                      </div>
                    </div>

                    <ChevronRight className="w-6 h-6 text-orange-600 mx-auto rotate-90" />

                    {/* Sub-process 1.2 */}
                    <div className="flex items-center gap-4">
                      <div className="flex-1">
                        <div className="w-full h-24 bg-orange-500 rounded-full flex flex-col items-center justify-center text-white">
                          <p className="text-xs">1.2</p>
                          <p className="text-sm">Verify ID</p>
                        </div>
                      </div>
                      <ArrowRight className="w-6 h-6 text-gray-600" />
                      <ArrowRight className="w-6 h-6 text-gray-600 rotate-180" />
                      <div className="w-48 h-16 border-2 border-l-0 border-gray-800 bg-yellow-50 flex items-center justify-center flex-shrink-0">
                        <Database className="w-4 h-4 text-gray-800 mr-2" />
                        <p className="text-xs">D1: Previous Visits</p>
                      </div>
                    </div>

                    <ChevronRight className="w-6 h-6 text-orange-600 mx-auto rotate-90" />

                    {/* Sub-process 1.3 */}
                    <div className="flex items-center gap-4">
                      <div className="flex-1">
                        <div className="w-full h-24 bg-orange-500 rounded-full flex flex-col items-center justify-center text-white">
                          <p className="text-xs">1.3</p>
                          <p className="text-sm">Auto-Fill Form</p>
                        </div>
                      </div>
                      <ArrowRight className="w-6 h-6 text-gray-600" />
                      <ArrowRight className="w-6 h-6 text-gray-600 rotate-180" />
                      <div className="w-48 h-16 border-2 border-l-0 border-gray-800 bg-yellow-50 flex items-center justify-center flex-shrink-0">
                        <Database className="w-4 h-4 text-gray-800 mr-2" />
                        <p className="text-xs">D6: Employee List</p>
                      </div>
                    </div>

                    <ChevronRight className="w-6 h-6 text-orange-600 mx-auto rotate-90" />

                    {/* Sub-process 1.4 */}
                    <div className="flex items-center gap-4">
                      <div className="w-32 h-20 border-4 border-blue-600 rounded-lg bg-blue-50 flex flex-col items-center justify-center flex-shrink-0">
                        <User className="w-5 h-5 text-blue-600 mb-1" />
                        <p className="text-xs text-center">Visitor</p>
                      </div>
                      <ArrowRight className="w-6 h-6 text-gray-600" />
                      <div className="flex-1">
                        <div className="w-full h-24 bg-orange-500 rounded-full flex flex-col items-center justify-center text-white">
                          <p className="text-xs">1.4</p>
                          <p className="text-sm">Submit Details</p>
                        </div>
                      </div>
                      <ArrowRight className="w-6 h-6 text-gray-600" />
                      <div className="w-48 h-16 border-2 border-l-0 border-gray-800 bg-yellow-50 flex items-center justify-center flex-shrink-0">
                        <Database className="w-4 h-4 text-gray-800 mr-2" />
                        <p className="text-xs">D1: Visitor Records</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 grid md:grid-cols-4 gap-4">
                  <Card className="p-4 border-l-4 border-orange-600">
                    <p className="text-sm mb-2"><strong>1.1: Scan ID</strong></p>
                    <p className="text-xs text-gray-600">Visitor enters ID number using scanner or keyboard input</p>
                  </Card>
                  <Card className="p-4 border-l-4 border-orange-600">
                    <p className="text-sm mb-2"><strong>1.2: Verify ID</strong></p>
                    <p className="text-xs text-gray-600">System checks if visitor has previous records in database</p>
                  </Card>
                  <Card className="p-4 border-l-4 border-orange-600">
                    <p className="text-sm mb-2"><strong>1.3: Auto-Fill</strong></p>
                    <p className="text-xs text-gray-600">Pre-populates form with stored data and employee names</p>
                  </Card>
                  <Card className="p-4 border-l-4 border-orange-600">
                    <p className="text-sm mb-2"><strong>1.4: Submit</strong></p>
                    <p className="text-xs text-gray-600">Visitor completes form and submits for processing</p>
                  </Card>
                </div>
              </div>

              {/* Process 3.0 Level 1 */}
              <div className="mb-12">
                <h3 className="text-xl mb-4 text-green-600">Process 3.0: Approve Visit (Detailed)</h3>
                <div className="bg-gradient-to-br from-green-50 to-white p-8 rounded-lg border-2 border-green-200">
                  <div className="space-y-8">
                    {/* Sub-process 3.1 */}
                    <div className="flex items-center gap-4 justify-center">
                      <div className="w-48 h-16 border-2 border-l-0 border-gray-800 bg-yellow-50 flex items-center justify-center">
                        <Database className="w-4 h-4 text-gray-800 mr-2" />
                        <p className="text-xs">D2: Risk Assessment</p>
                      </div>
                      <ArrowRight className="w-6 h-6 text-gray-600" />
                      <div className="w-48 h-24 bg-green-600 rounded-full flex flex-col items-center justify-center text-white">
                        <p className="text-xs">3.1</p>
                        <p className="text-sm text-center px-2">Evaluate Risk Level</p>
                      </div>
                    </div>

                    <ChevronRight className="w-6 h-6 text-green-600 mx-auto rotate-90" />

                    {/* Decision point */}
                    <div className="flex items-center justify-center gap-8">
                      <div className="w-48 h-24 bg-green-600 rounded-full flex flex-col items-center justify-center text-white">
                        <p className="text-xs">3.2</p>
                        <p className="text-sm text-center px-2">Apply Logic</p>
                      </div>
                      <div className="flex flex-col gap-4">
                        <div className="flex items-center gap-2">
                          <ArrowRight className="w-8 h-6 text-gray-600" />
                          <Badge className="bg-green-100 text-green-700">Low Risk</Badge>
                        </div>
                        <div className="flex items-center gap-2">
                          <ArrowRight className="w-8 h-6 text-gray-600" />
                          <Badge className="bg-red-100 text-red-700">High Risk</Badge>
                        </div>
                      </div>
                    </div>

                    {/* Two parallel paths */}
                    <div className="grid md:grid-cols-2 gap-8">
                      {/* Auto approval path */}
                      <div className="space-y-4">
                        <div className="w-full h-24 bg-green-500 rounded-full flex flex-col items-center justify-center text-white">
                          <p className="text-xs">3.3</p>
                          <p className="text-sm">Auto Approve</p>
                        </div>
                        <p className="text-xs text-center text-gray-600">Risk Score &lt; 30</p>
                      </div>

                      {/* Manual review path */}
                      <div className="space-y-4">
                        <div className="w-full h-24 bg-yellow-500 rounded-full flex flex-col items-center justify-center text-white">
                          <p className="text-xs">3.4</p>
                          <p className="text-sm">Send to Admin</p>
                        </div>
                        <div className="flex items-center justify-center gap-2">
                          <ArrowRight className="w-6 h-6 text-gray-600 rotate-90" />
                        </div>
                        <div className="w-32 h-20 border-4 border-blue-600 rounded-lg bg-blue-50 flex flex-col items-center justify-center mx-auto">
                          <Shield className="w-5 h-5 text-blue-600 mb-1" />
                          <p className="text-xs">Admin</p>
                        </div>
                        <div className="flex items-center justify-center gap-2">
                          <ArrowRight className="w-6 h-6 text-gray-600 rotate-90" />
                        </div>
                        <div className="w-full h-24 bg-green-500 rounded-full flex flex-col items-center justify-center text-white">
                          <p className="text-xs">3.5</p>
                          <p className="text-sm">Manual Approval</p>
                        </div>
                      </div>
                    </div>

                    <ChevronRight className="w-6 h-6 text-green-600 mx-auto rotate-90" />

                    {/* Final recording */}
                    <div className="flex items-center gap-4 justify-center">
                      <div className="w-48 h-24 bg-green-600 rounded-full flex flex-col items-center justify-center text-white">
                        <p className="text-xs">3.6</p>
                        <p className="text-sm text-center px-2">Record Approval</p>
                      </div>
                      <ArrowRight className="w-6 h-6 text-gray-600" />
                      <div className="w-48 h-16 border-2 border-l-0 border-gray-800 bg-yellow-50 flex items-center justify-center">
                        <Database className="w-4 h-4 text-gray-800 mr-2" />
                        <p className="text-xs">D3: Approvals</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6">
                  <Card className="p-6 border-l-4 border-green-600">
                    <h4 className="mb-3">Intelligent Approval Logic</h4>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm mb-2"><strong>Automatic Approval (Low Risk):</strong></p>
                        <ul className="text-xs text-gray-700 space-y-1">
                          <li>✓ Risk score below 30</li>
                          <li>✓ Regular business hours (8 AM - 5 PM)</li>
                          <li>✓ Non-sensitive departments</li>
                          <li>✓ 0-2 companions</li>
                          <li>✓ Instant approval notification</li>
                        </ul>
                      </div>
                      <div>
                        <p className="text-sm mb-2"><strong>Manual Review (High Risk):</strong></p>
                        <ul className="text-xs text-gray-700 space-y-1">
                          <li>⚠ Risk score 30 or above</li>
                          <li>⚠ After-hours visit requests</li>
                          <li>⚠ High-value departments (IT, Finance)</li>
                          <li>⚠ 3+ companions</li>
                          <li>⚠ Admin notification for review</li>
                        </ul>
                      </div>
                    </div>
                  </Card>
                </div>
              </div>

              {/* Employee Gate Pass System - Level 1 DFD */}
              <div className="mt-12 border-t-4 border-blue-600 pt-8">
                <h2 className="text-2xl mb-4 text-blue-600">🏢 Employee Gate Pass System - Level 1 DFD</h2>
                <p className="text-gray-700 mb-6">
                  Detailed breakdown of the employee gate pass workflow showing all entities (Employee, Office Head, Security Guard, Admin), processes (7.0-12.0), and database interactions (D6-D9).
                </p>

                <div className="mb-8 bg-white p-4 rounded-lg border-2 border-blue-600">
                  <h4 className="font-semibold text-center mb-2">📖 Employee System Components:</h4>
                  <div className="grid grid-cols-4 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <Briefcase className="w-5 h-5 text-blue-600" />
                      <span>Employee - Requests pass</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Shield className="w-5 h-5 text-purple-600" />
                      <span>Office Head - Approves/Rejects</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <ScanLine className="w-5 h-5 text-green-600" />
                      <span>Security Guard - Scans passes</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Shield className="w-5 h-5 text-orange-600" />
                      <span>Admin - Manages system</span>
                    </div>
                  </div>
                </div>

                {/* Summary Cards for Processes */}
                <div className="grid md:grid-cols-3 gap-4 mb-8">
                  <Card className="p-4 border-l-4 border-blue-600">
                    <p className="text-sm mb-1"><strong>7.0: Employee Login</strong></p>
                    <p className="text-xs text-gray-600">Employee → Login Process → D6 (Employees DB)</p>
                  </Card>
                  <Card className="p-4 border-l-4 border-cyan-600">
                    <p className="text-sm mb-1"><strong>8.0: Request Gate Pass</strong></p>
                    <p className="text-xs text-gray-600">Employee → Request Process → D7 (Requests DB)</p>
                  </Card>
                  <Card className="p-4 border-l-4 border-purple-600">
                    <p className="text-sm mb-1"><strong>9.0: Office Head Evaluation</strong></p>
                    <p className="text-xs text-gray-600">D7 → Office Head → D7 (Updates status)</p>
                  </Card>
                  <Card className="p-4 border-l-4 border-teal-600">
                    <p className="text-sm mb-1"><strong>10.0: Generate Employee Pass</strong></p>
                    <p className="text-xs text-gray-600">D7 (Approved) → Generate → D8 (Passes DB)</p>
                  </Card>
                  <Card className="p-4 border-l-4 border-emerald-600">
                    <p className="text-sm mb-1"><strong>11.0: Scan & Verify Pass</strong></p>
                    <p className="text-xs text-gray-600">Security Guard → Scan → D9 (Logs DB)</p>
                  </Card>
                  <Card className="p-4 border-l-4 border-orange-600">
                    <p className="text-sm mb-1"><strong>12.0: Admin Management</strong></p>
                    <p className="text-xs text-gray-600">Admin ↔ All DBs (D6, D7, D8, D9)</p>
                  </Card>
                </div>

                {/* Visual Flow Diagram */}
                <div className="bg-gradient-to-br from-blue-50 to-purple-50 p-8 rounded-lg border-2 border-blue-300">
                  <h3 className="text-center mb-6 text-lg">Complete Employee Gate Pass Workflow</h3>
                  
                  {/* Simplified Visual Representation */}
                  <div className="space-y-8">
                    {/* Row 1: Login */}
                    <div className="flex items-center justify-center gap-4">
                      <div className="w-24 h-16 border-4 border-blue-600 rounded bg-blue-50 flex items-center justify-center text-xs">Employee</div>
                      <ArrowRight className="w-6 h-6" />
                      <div className="w-24 h-16 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs">7.0 Login</div>
                      <ArrowRight className="w-6 h-6" />
                      <div className="w-24 h-12 border-2 border-l-0 border-gray-800 bg-yellow-100 flex items-center justify-center text-xs">D6: Employees</div>
                    </div>

                    {/* Row 2: Request */}
                    <div className="flex items-center justify-center gap-4">
                      <div className="w-24 h-16 border-4 border-blue-600 rounded bg-blue-50 flex items-center justify-center text-xs">Employee</div>
                      <ArrowRight className="w-6 h-6" />
                      <div className="w-24 h-16 bg-cyan-600 rounded-full flex items-center justify-center text-white text-xs">8.0 Request</div>
                      <ArrowRight className="w-6 h-6" />
                      <div className="w-24 h-12 border-2 border-l-0 border-gray-800 bg-yellow-100 flex items-center justify-center text-xs">D7: Requests</div>
                    </div>

                    {/* Row 3: Approve */}
                    <div className="flex items-center justify-center gap-4">
                      <div className="w-24 h-12 border-2 border-l-0 border-gray-800 bg-yellow-100 flex items-center justify-center text-xs">D7: Requests</div>
                      <ArrowRight className="w-6 h-6" />
                      <div className="w-24 h-16 bg-purple-600 rounded-full flex items-center justify-center text-white text-xs">9.0 Evaluate</div>
                      <ArrowRight className="w-6 h-6" />
                      <div className="w-24 h-16 border-4 border-purple-600 rounded bg-purple-50 flex items-center justify-center text-xs">Office Head</div>
                    </div>

                    {/* Row 4: Generate */}
                    <div className="flex items-center justify-center gap-4">
                      <div className="w-24 h-12 border-2 border-l-0 border-gray-800 bg-yellow-100 flex items-center justify-center text-xs">D7: Approved</div>
                      <ArrowRight className="w-6 h-6" />
                      <div className="w-24 h-16 bg-teal-600 rounded-full flex items-center justify-center text-white text-xs">10.0 Generate</div>
                      <ArrowRight className="w-6 h-6" />
                      <div className="w-24 h-12 border-2 border-l-0 border-gray-800 bg-yellow-100 flex items-center justify-center text-xs">D8: Passes</div>
                    </div>

                    {/* Row 5: Scan */}
                    <div className="flex items-center justify-center gap-4">
                      <div className="w-24 h-16 border-4 border-green-600 rounded bg-green-50 flex items-center justify-center text-xs">Security Guard</div>
                      <ArrowRight className="w-6 h-6" />
                      <div className="w-24 h-16 bg-emerald-600 rounded-full flex items-center justify-center text-white text-xs">11.0 Scan</div>
                      <ArrowRight className="w-6 h-6" />
                      <div className="w-24 h-12 border-2 border-l-0 border-gray-800 bg-yellow-100 flex items-center justify-center text-xs">D9: Logs</div>
                    </div>

                    {/* Row 6: Admin */}
                    <div className="flex items-center justify-center gap-4">
                      <div className="w-24 h-16 border-4 border-orange-600 rounded bg-orange-50 flex items-center justify-center text-xs">Admin</div>
                      <ArrowRight className="w-6 h-6" />
                      <div className="w-24 h-16 bg-orange-600 rounded-full flex items-center justify-center text-white text-xs">12.0 Manage</div>
                      <ArrowRight className="w-6 h-6" />
                      <div className="text-xs text-center">D6, D7, D8, D9<br/>(All DBs)</div>
                    </div>
                  </div>
                </div>

                {/* Entity Summary */}
                <div className="mt-8 grid md:grid-cols-2 gap-6">
                  <div className="bg-white p-6 rounded-lg border-2 border-gray-300">
                    <h4 className="mb-3">External Entities:</h4>
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-center gap-2">
                        <Briefcase className="w-5 h-5 text-blue-600" />
                        <strong>Employee:</strong> Requests & uses gate passes
                      </li>
                      <li className="flex items-center gap-2">
                        <Shield className="w-5 h-5 text-purple-600" />
                        <strong>Office Head:</strong> Approves/rejects requests
                      </li>
                      <li className="flex items-center gap-2">
                        <ScanLine className="w-5 h-5 text-green-600" />
                        <strong>Security Guard:</strong> Scans & verifies passes
                      </li>
                      <li className="flex items-center gap-2">
                        <Shield className="w-5 h-5 text-orange-600" />
                        <strong>Admin:</strong> Manages entire system
                      </li>
                    </ul>
                  </div>
                  <div className="bg-white p-6 rounded-lg border-2 border-gray-300">
                    <h4 className="mb-3">Data Stores:</h4>
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-center gap-2">
                        <Database className="w-5 h-5 text-gray-800" />
                        <strong>D6:</strong> Employee records & credentials
                      </li>
                      <li className="flex items-center gap-2">
                        <Database className="w-5 h-5 text-gray-800" />
                        <strong>D7:</strong> All pass requests & status
                      </li>
                      <li className="flex items-center gap-2">
                        <Database className="w-5 h-5 text-gray-800" />
                        <strong>D8:</strong> Generated QR passes
                      </li>
                      <li className="flex items-center gap-2">
                        <Database className="w-5 h-5 text-gray-800" />
                        <strong>D9:</strong> Entry/exit timestamps
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

            </Card>
          </TabsContent>

          {/* Data Dictionary */}
          <TabsContent value="data">
            <Card className="p-8">
              <h2 className="text-2xl mb-4">Data Dictionary</h2>
              <p className="text-gray-700 mb-6">
                Complete documentation of all data elements used throughout the system.
              </p>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-orange-600 text-white">
                      <th className="border border-orange-700 p-3 text-left">Data Element</th>
                      <th className="border border-orange-700 p-3 text-left">Description</th>
                      <th className="border border-orange-700 p-3 text-left">Type</th>
                      <th className="border border-orange-700 p-3 text-left">Example</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { element: 'VisitorID', desc: 'Unique visitor identifier (Primary Key)', type: 'INT', example: '1' },
                      { element: 'IDNumber', desc: 'Government-issued ID number', type: 'VARCHAR(100)', example: 'SSS-12-3456789-0' },
                      { element: 'FirstName', desc: "Visitor's first name", type: 'VARCHAR(100)', example: 'Juan' },
                      { element: 'LastName', desc: "Visitor's last name", type: 'VARCHAR(100)', example: 'Dela Cruz' },
                      { element: 'Email', desc: "Visitor's email address", type: 'VARCHAR(255)', example: 'juan@email.com' },
                      { element: 'PhoneNumber', desc: 'Contact phone number', type: 'VARCHAR(20)', example: '+63-912-345-6789' },
                      { element: 'Company', desc: 'Visitor company/organization', type: 'VARCHAR(200)', example: 'ABC Corporation' },
                      { element: 'AppointmentID', desc: 'Unique appointment identifier (Primary Key)', type: 'INT', example: '101' },
                      { element: 'PassNumber', desc: 'Unique pass identifier for QR code', type: 'VARCHAR(50)', example: 'VP-2024120501' },
                      { element: 'PersonToVisit', desc: 'Employee name being visited', type: 'VARCHAR(200)', example: 'Dr. Maria Santos' },
                      { element: 'DepartmentID', desc: 'Foreign Key to Departments table', type: 'INT', example: '3' },
                      { element: 'PurposeOfVisit', desc: 'Reason for campus visit', type: 'TEXT', example: 'Meeting regarding enrollment' },
                      { element: 'VisitDate', desc: 'Scheduled visit date', type: 'DATE', example: '2024-12-10' },
                      { element: 'VisitTime', desc: 'Scheduled visit time', type: 'TIME', example: '14:00:00' },
                      { element: 'NumberOfCompanions', desc: 'Number of accompanying visitors', type: 'INT', example: '2' },
                      { element: 'ApprovalStatus', desc: 'Current approval state', type: 'VARCHAR(20)', example: 'approved' },
                      { element: 'ApprovedBy', desc: 'Foreign Key to Employees (approver)', type: 'INT', example: '5' },
                      { element: 'IsHighRisk', desc: 'High risk flag (0=false, 1=true)', type: 'TINYINT(1)', example: '0' },
                      { element: 'CheckedIn', desc: 'Entry scan completed flag', type: 'TINYINT(1)', example: '1' },
                      { element: 'CheckedOut', desc: 'Exit scan completed flag', type: 'TINYINT(1)', example: '0' },
                      { element: 'EmployeeID', desc: 'Unique employee identifier (Primary Key)', type: 'INT', example: '42' },
                      { element: 'EmployeeNumber', desc: 'Employee badge/ID number', type: 'VARCHAR(50)', example: 'EMP-2024-042' },
                      { element: 'PositionID', desc: 'Foreign Key to Positions table', type: 'INT', example: '2' },
                      { element: 'IsActive', desc: 'Employee active status flag', type: 'TINYINT(1)', example: '1' },
                      { element: 'PassID', desc: 'Employee gate pass identifier (Primary Key)', type: 'INT', example: '201' },
                      { element: 'PassType', desc: 'Type of gate pass', type: 'VARCHAR(50)', example: 'Official Business' },
                      { element: 'Destination', desc: 'Where employee is going', type: 'VARCHAR(200)', example: 'City Hall' },
                      { element: 'LogID', desc: 'Security log entry identifier (Primary Key)', type: 'INT', example: '501' },
                      { element: 'LogType', desc: 'Type of log (visitor/employee)', type: 'VARCHAR(20)', example: 'visitor' },
                      { element: 'ScannedBy', desc: 'Foreign Key to Employees (guard)', type: 'INT', example: '7' },
                      { element: 'ScanLocation', desc: 'Gate or checkpoint name', type: 'VARCHAR(100)', example: 'Main Gate' },
                      { element: 'Action', desc: 'Scan action (entry/exit)', type: 'VARCHAR(20)', example: 'entry' },
                      { element: 'ScanTimestamp', desc: 'Date/time of scan', type: 'TIMESTAMP', example: '2024-12-10 14:05:32' },
                      { element: 'RiskFactorID', desc: 'Risk factor type identifier (Primary Key)', type: 'INT', example: '1' },
                      { element: 'FactorName', desc: 'Name of risk factor', type: 'VARCHAR(100)', example: 'High Value Department' },
                      { element: 'SeverityLevel', desc: 'Risk severity (high/medium/low)', type: 'VARCHAR(20)', example: 'high' },
                      { element: 'DepartmentName', desc: 'Department name', type: 'VARCHAR(100)', example: 'Academic Affairs' },
                      { element: 'DepartmentCode', desc: 'Short department code', type: 'VARCHAR(20)', example: 'ACAD' },
                      { element: 'PositionName', desc: 'Position/job title name', type: 'VARCHAR(100)', example: 'Security Guard' },
                      { element: 'IsSecurityRole', desc: 'Flag for security positions', type: 'TINYINT(1)', example: '1' },
                      { element: 'IsAdminRole', desc: 'Flag for admin positions', type: 'TINYINT(1)', example: '0' },
                    ].map((row, index) => (
                      <tr key={index} className={index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                        <td className="border border-gray-300 p-3 font-mono text-sm">{row.element}</td>
                        <td className="border border-gray-300 p-3 text-sm">{row.desc}</td>
                        <td className="border border-gray-300 p-3 text-sm">
                          <Badge variant="outline">{row.type}</Badge>
                        </td>
                        <td className="border border-gray-300 p-3 text-sm text-gray-600">{row.example}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Database Relationships */}
              <div className="mt-8">
                <h3 className="text-lg mb-4">Database Relationships (Foreign Keys)</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <Card className="p-4 border-l-4 border-blue-600">
                    <h4 className="text-sm mb-2">VisitorAppointments</h4>
                    <ul className="text-xs text-gray-700 space-y-1">
                      <li>• VisitorID → Visitors(VisitorID)</li>
                      <li>• DepartmentID → Departments(DepartmentID)</li>
                      <li>• ApprovedBy → Employees(EmployeeID)</li>
                    </ul>
                  </Card>
                  <Card className="p-4 border-l-4 border-blue-600">
                    <h4 className="text-sm mb-2">Employees</h4>
                    <ul className="text-xs text-gray-700 space-y-1">
                      <li>• PositionID → Positions(PositionID)</li>
                      <li>• DepartmentID → Departments(DepartmentID)</li>
                    </ul>
                  </Card>
                  <Card className="p-4 border-l-4 border-blue-600">
                    <h4 className="text-sm mb-2">EmployeeGatePasses</h4>
                    <ul className="text-xs text-gray-700 space-y-1">
                      <li>• EmployeeID → Employees(EmployeeID)</li>
                      <li>• ApprovedBy → Employees(EmployeeID)</li>
                    </ul>
                  </Card>
                  <Card className="p-4 border-l-4 border-blue-600">
                    <h4 className="text-sm mb-2">SecurityLogs</h4>
                    <ul className="text-xs text-gray-700 space-y-1">
                      <li>• AppointmentID → VisitorAppointments(AppointmentID)</li>
                      <li>• PassID → EmployeeGatePasses(PassID)</li>
                      <li>• ScannedBy → Employees(EmployeeID)</li>
                    </ul>
                  </Card>
                  <Card className="p-4 border-l-4 border-blue-600">
                    <h4 className="text-sm mb-2">VisitorRiskFactors</h4>
                    <ul className="text-xs text-gray-700 space-y-1">
                      <li>• AppointmentID → VisitorAppointments(AppointmentID)</li>
                      <li>• RiskFactorID → RiskFactorTypes(RiskFactorID)</li>
                    </ul>
                  </Card>
                  <Card className="p-4 border-l-4 border-blue-600">
                    <h4 className="text-sm mb-2">ApprovalHistory</h4>
                    <ul className="text-xs text-gray-700 space-y-1">
                      <li>• AppointmentID → VisitorAppointments(AppointmentID)</li>
                      <li>• PassID → EmployeeGatePasses(PassID)</li>
                      <li>• ApprovedBy → Employees(EmployeeID)</li>
                    </ul>
                  </Card>
                </div>
              </div>

              {/* Data Flows Summary */}
              <div className="mt-8">
                <h3 className="text-lg mb-4">Major Data Flows</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <Card className="p-4 border-l-4 border-orange-600">
                    <h4 className="text-sm mb-2">Visitor Registration Flow</h4>
                    <p className="text-xs text-gray-700">
                      1. Visitor submits info → INSERT into Visitors table<br />
                      2. Create appointment → INSERT into VisitorAppointments<br />
                      3. Evaluate risk → READ RiskFactorTypes, INSERT into VisitorRiskFactors<br />
                      4. Approval logic → UPDATE VisitorAppointments.ApprovalStatus
                    </p>
                  </Card>
                  <Card className="p-4 border-l-4 border-orange-600">
                    <h4 className="text-sm mb-2">Pass Generation Flow</h4>
                    <p className="text-xs text-gray-700">
                      1. Generate unique PassNumber → UPDATE VisitorAppointments<br />
                      2. Create QR code from PassNumber<br />
                      3. Send notification → INSERT into Notifications<br />
                      4. Record approval → INSERT into ApprovalHistory
                    </p>
                  </Card>
                  <Card className="p-4 border-l-4 border-orange-600">
                    <h4 className="text-sm mb-2">Security Scanning Flow</h4>
                    <p className="text-xs text-gray-700">
                      1. Scan QR code → READ VisitorAppointments by PassNumber<br />
                      2. Verify approval status<br />
                      3. Record entry/exit → INSERT into SecurityLogs<br />
                      4. Update status → UPDATE CheckedIn/CheckedOut flags
                    </p>
                  </Card>
                  <Card className="p-4 border-l-4 border-orange-600">
                    <h4 className="text-sm mb-2">Reporting & Analytics Flow</h4>
                    <p className="text-xs text-gray-700">
                      1. Query SecurityLogs with date filters<br />
                      2. JOIN with VisitorAppointments, Visitors, Departments<br />
                      3. Aggregate data for charts<br />
                      4. Export to CSV format
                    </p>
                  </Card>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Summary Section */}
        <Card className="p-8 mt-8 bg-gradient-to-br from-orange-50 to-white border-t-4 border-orange-600">
          <h2 className="text-2xl mb-4">System Benefits</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div>
              <h3 className="text-lg mb-3 text-orange-600">For Visitors</h3>
              <ul className="space-y-2 text-sm text-gray-700">
                <li>✓ Quick online registration</li>
                <li>✓ Auto-fill for returning visitors</li>
                <li>✓ Instant approval for low-risk visits</li>
                <li>✓ Digital QR pass via email</li>
                <li>✓ Contactless entry process</li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg mb-3 text-orange-600">For Security</h3>
              <ul className="space-y-2 text-sm text-gray-700">
                <li>✓ Fast QR code scanning</li>
                <li>✓ Real-time pass verification</li>
                <li>✓ Automated entry/exit logging</li>
                <li>✓ Instant approval status check</li>
                <li>✓ Access to visitor information</li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg mb-3 text-orange-600">For Administration</h3>
              <ul className="space-y-2 text-sm text-gray-700">
                <li>✓ Comprehensive analytics dashboard</li>
                <li>✓ Real-time activity monitoring</li>
                <li>✓ Intelligent risk assessment</li>
                <li>✓ CSV export capabilities</li>
                <li>✓ Employee management tools</li>
              </ul>
            </div>
          </div>
        </Card>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-8 mt-12">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm">Initao College Visitor Pass Management System - Data Flow Diagram</p>
          <p className="text-xs text-gray-500 mt-2">Created for system documentation and analysis • December 2024</p>
        </div>
      </footer>
    </div>
  );
}