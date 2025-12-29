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
  AlertCircle,
  ArrowDown,
  ArrowUp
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
                <p className="text-sm text-gray-600">Digital Pass Management System</p>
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
        <Card className="p-6 mb-8 bg-gradient-to-r from-orange-100 to-orange-50 border-orange-300">
          <div className="flex items-start gap-4">
            <Info className="w-8 h-8 text-orange-600 flex-shrink-0 mt-1" />
            <div>
              <h2 className="text-2xl mb-2 text-gray-900">System Overview</h2>
              <p className="text-gray-700 mb-3">
                The Initao College Digital Pass System is a comprehensive dual-purpose platform managing both visitor passes and employee gate passes. This interactive diagram visualizes the system's architecture, data flows, and processes.
              </p>
              <div className="grid md:grid-cols-2 gap-3 text-sm">
                <div className="flex items-start gap-2">
                  <Circle className="w-4 h-4 text-orange-600 mt-0.5 flex-shrink-0" />
                  <span><strong>Visitor Pass System:</strong> OCR-enabled ID scanning, intelligent approval workflows</span>
                </div>
                <div className="flex items-start gap-2">
                  <Circle className="w-4 h-4 text-orange-600 mt-0.5 flex-shrink-0" />
                  <span><strong>Employee Gate Pass:</strong> Secure authentication, multi-level approval</span>
                </div>
                <div className="flex items-start gap-2">
                  <Circle className="w-4 h-4 text-orange-600 mt-0.5 flex-shrink-0" />
                  <span><strong>Security Portal:</strong> QR code scanning, entry/exit logging</span>
                </div>
                <div className="flex items-start gap-2">
                  <Circle className="w-4 h-4 text-orange-600 mt-0.5 flex-shrink-0" />
                  <span><strong>Admin Dashboard:</strong> Real-time analytics, reports, employee management</span>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Tabs */}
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
                illustrating how all external entities (Admin, Employee, Visitor, Security Guard, Office Head) 
                interact with the system and what data flows between them.
              </p>

              {/* Visual Context Diagram */}
              <div className="bg-white p-12 rounded-lg border-2 border-gray-300 overflow-x-auto">
                <div className="min-w-[900px] h-[700px] relative bg-gray-50 rounded-lg p-8">
                  
                  {/* TOP LEFT: ADMIN */}
                  <div className="absolute top-8 left-16">
                    <div className="w-36 h-24 border-4 border-gray-800 rounded bg-white flex flex-col items-center justify-center shadow-lg">
                      <Shield className="w-8 h-8 mb-1" />
                      <p className="text-sm text-center">ADMIN</p>
                    </div>
                    {/* Arrow to center */}
                    <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2">
                      <ArrowDown className="w-6 h-6 text-blue-600" />
                      <p className="text-xs text-blue-600 whitespace-nowrap mt-1">ACCOUNT<br/>DATA</p>
                    </div>
                    {/* Arrow from center */}
                    <div className="absolute -bottom-16 left-1/2 -translate-x-1/2">
                      <ArrowUp className="w-6 h-6 text-yellow-600" />
                      <p className="text-xs text-yellow-600 whitespace-nowrap">ACCOUNT<br/>INFORMATION</p>
                    </div>
                  </div>

                  {/* TOP RIGHT: EMPLOYEE */}
                  <div className="absolute top-8 right-16">
                    <div className="w-36 h-24 border-4 border-gray-800 rounded bg-white flex flex-col items-center justify-center shadow-lg">
                      <Briefcase className="w-8 h-8 mb-1" />
                      <p className="text-sm text-center">EMPLOYEE</p>
                    </div>
                    {/* Arrow to center */}
                    <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2">
                      <ArrowDown className="w-6 h-6 text-blue-600" />
                      <p className="text-xs text-blue-600 whitespace-nowrap mt-1 text-center">USER DATA +<br/>GATEPASS<br/>REQUEST</p>
                    </div>
                    {/* Arrow from center */}
                    <div className="absolute -bottom-20 left-1/2 -translate-x-1/2">
                      <ArrowUp className="w-6 h-6 text-yellow-600" />
                      <p className="text-xs text-yellow-600 whitespace-nowrap text-center">GATEPASS<br/>INFORMATION</p>
                    </div>
                  </div>

                  {/* CENTER: DIGITAL PASS SYSTEM */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                    <div className="w-80 h-48 bg-white border-4 border-gray-900 rounded-full flex flex-col items-center justify-center shadow-2xl">
                      <p className="text-2xl text-center px-6">
                        DIGITAL PASS<br/>SYSTEM
                      </p>
                    </div>
                  </div>

                  {/* MIDDLE LEFT: SECURITY GUARD */}
                  <div className="absolute top-1/2 -translate-y-1/2 left-8">
                    <div className="w-36 h-24 border-4 border-gray-800 rounded bg-white flex flex-col items-center justify-center shadow-lg">
                      <ScanLine className="w-8 h-8 mb-1" />
                      <p className="text-xs text-center">SECURITY<br/>GUARD</p>
                    </div>
                    {/* Arrow to center */}
                    <div className="absolute left-full top-1/2 -translate-y-1/2 ml-3">
                      <ArrowRight className="w-8 h-6 text-blue-600" />
                      <p className="text-xs text-blue-600 whitespace-nowrap absolute -bottom-6 left-0">VERIFICATION DATA</p>
                    </div>
                    {/* Arrow from center */}
                    <div className="absolute left-full top-1/2 translate-y-8 ml-3">
                      <ArrowRight className="w-8 h-6 text-yellow-600 rotate-180" />
                      <p className="text-xs text-yellow-600 whitespace-nowrap absolute -top-6 right-0">GATEPASS<br/>INFORMATION</p>
                    </div>
                  </div>

                  {/* MIDDLE RIGHT: OFFICE HEAD */}
                  <div className="absolute top-1/2 -translate-y-1/2 right-8">
                    <div className="w-36 h-24 border-4 border-gray-800 rounded bg-white flex flex-col items-center justify-center shadow-lg">
                      <User className="w-8 h-8 mb-1" />
                      <p className="text-xs text-center">OFFICE HEAD</p>
                    </div>
                    {/* Arrow from center */}
                    <div className="absolute right-full top-1/2 -translate-y-1/2 mr-3">
                      <ArrowRight className="w-8 h-6 text-yellow-600 rotate-180" />
                      <p className="text-xs text-yellow-600 whitespace-nowrap absolute -bottom-6 right-0">GATEPASS<br/>INFORMATION</p>
                    </div>
                    {/* Arrow to center */}
                    <div className="absolute right-full top-1/2 translate-y-8 mr-3">
                      <ArrowRight className="w-8 h-6 text-blue-600" />
                      <p className="text-xs text-blue-600 whitespace-nowrap absolute -top-6 left-0">APPROVAL DATA</p>
                    </div>
                  </div>

                  {/* BOTTOM: VISITOR */}
                  <div className="absolute bottom-12 left-1/2 -translate-x-1/2">
                    <div className="w-36 h-24 border-4 border-gray-800 rounded bg-white flex flex-col items-center justify-center shadow-lg">
                      <User className="w-8 h-8 mb-1" />
                      <p className="text-sm text-center">VISITOR</p>
                    </div>
                    {/* Arrow to center */}
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2">
                      <ArrowUp className="w-6 h-6 text-blue-600" />
                      <p className="text-xs text-blue-600 whitespace-nowrap mb-1 text-center">GATEPASS<br/>REQUEST +<br/>PERSONAL DATA</p>
                    </div>
                    {/* Arrow from center */}
                    <div className="absolute -top-24 left-1/2 -translate-x-1/2">
                      <ArrowDown className="w-6 h-6 text-yellow-600" />
                      <p className="text-xs text-yellow-600 whitespace-nowrap text-center">GATEPASS<br/>INFORMATION</p>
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
                      <li>• <strong>Office Head:</strong> Approval Data (approve/reject)</li>
                    </ul>
                  </Card>
                  <Card className="p-4 border-l-4 border-yellow-600">
                    <h4 className="mb-3 flex items-center gap-2">
                      <ArrowRight className="w-5 h-5 text-yellow-600" />
                      <span>Output Flows (From System)</span>
                    </h4>
                    <ul className="text-sm text-gray-700 space-y-2">
                      <li>• <strong>Admin:</strong> Account Information (all system data, reports)</li>
                      <li>• <strong>Employee:</strong> Gate Pass Information (approval status, QR code)</li>
                      <li>• <strong>Visitor:</strong> Gate Pass Information (visitor pass, QR code)</li>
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
                      <p><strong>Admin:</strong> Super user who manages system configuration, user accounts, approves high-risk requests, and accesses all reports</p>
                    </div>
                    <div>
                      <p><strong>Employee:</strong> Staff who request gate passes to exit campus during work hours with authentication required</p>
                    </div>
                    <div>
                      <p><strong>Visitor:</strong> External person requesting entry to campus, provides personal info via ID scan</p>
                    </div>
                    <div>
                      <p><strong>Security Guard:</strong> Personnel who scan and verify passes at gates, log entries/exits (verify only, no approval rights)</p>
                    </div>
                    <div>
                      <p><strong>Office Head:</strong> Department heads and security supervisors who approve gate pass and visitor requests</p>
                    </div>
                  </div>
                </Card>
              </div>
            </Card>
          </TabsContent>

          {/* Placeholder for other tabs */}
          <TabsContent value="level0">
            <Card className="p-8">
              <h2 className="text-2xl mb-4">Level 0 DFD - Coming Soon</h2>
              <p className="text-gray-700">This section will show the detailed process breakdown.</p>
            </Card>
          </TabsContent>

          <TabsContent value="level1">
            <Card className="p-8">
              <h2 className="text-2xl mb-4">Level 1 DFD - Coming Soon</h2>
              <p className="text-gray-700">This section will show subprocess details.</p>
            </Card>
          </TabsContent>

          <TabsContent value="data">
            <Card className="p-8">
              <h2 className="text-2xl mb-4">Data Dictionary - Coming Soon</h2>
              <p className="text-gray-700">This section will define all data elements.</p>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
