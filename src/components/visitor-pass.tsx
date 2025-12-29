import { useState } from "react";
import { Card } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Button } from "./ui/button";
import { Calendar, Clock, User, Shield } from "lucide-react";
import logo from "figma:asset/3b2e29454b5de3085d58e72a621f9daaf163f265.png";

export function VisitorPass() {
  const [visitorName, setVisitorName] = useState("");
  const [hostName, setHostName] = useState("");
  const [purpose, setPurpose] = useState("");
  const [date, setDate] = useState(new Date().toLocaleDateString());
  const [timeIn, setTimeIn] = useState(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  const [passNumber] = useState(`VP-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`);

  return (
    <div className="flex flex-col items-center gap-8 max-w-6xl w-full">
      {/* Pass Preview */}
      <Card className="w-[400px] bg-white shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-6 text-center">
          <img src={logo} alt="Initao College Logo" className="w-16 h-16 mx-auto mb-2" />
          <h1>INITAO COLLEGE</h1>
        </div>

        {/* Visitor Badge */}
        <div className="bg-yellow-400 py-3 text-center">
          <p className="text-lg tracking-wider">VISITOR</p>
        </div>

        {/* Photo and Info Section */}
        <div className="p-6 space-y-4">
          {/* Photo Placeholder */}
          <div className="flex justify-center">
            <div className="w-32 h-32 bg-gray-200 rounded-lg flex items-center justify-center border-2 border-gray-300">
              <User className="w-16 h-16 text-gray-400" />
            </div>
          </div>

          {/* Visitor Information */}
          <div className="space-y-3 pt-2">
            <div className="border-b pb-2">
              <p className="text-xs text-gray-500">Visitor Name</p>
              <p className="text-lg">{visitorName || "________________"}</p>
            </div>

            <div className="border-b pb-2">
              <p className="text-xs text-gray-500">Visiting</p>
              <p>{hostName || "________________"}</p>
            </div>

            <div className="border-b pb-2">
              <p className="text-xs text-gray-500">Purpose</p>
              <p>{purpose || "________________"}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div>
                <div className="flex items-center gap-2 text-gray-600 mb-1">
                  <Calendar className="w-4 h-4" />
                  <p className="text-xs">Date</p>
                </div>
                <p className="text-sm">{date}</p>
              </div>

              <div>
                <div className="flex items-center gap-2 text-gray-600 mb-1">
                  <Clock className="w-4 h-4" />
                  <p className="text-xs">Time In</p>
                </div>
                <p className="text-sm">{timeIn}</p>
              </div>
            </div>
          </div>

          {/* Pass Number & Barcode */}
          <div className="pt-4 border-t">
            <div className="flex flex-col items-center gap-2">
              <div className="w-full h-16 bg-gray-900 flex items-center justify-center">
                <div className="flex gap-[2px]">
                  {[...Array(30)].map((_, i) => (
                    <div
                      key={i}
                      className="w-[6px] bg-white"
                      style={{ height: `${Math.random() * 40 + 20}px` }}
                    />
                  ))}
                </div>
              </div>
              <p className="text-xs text-gray-600">{passNumber}</p>
            </div>
          </div>

          {/* Safety Notice */}
          <div className="bg-red-50 border border-red-200 rounded p-3 mt-4">
            <div className="flex items-start gap-2">
              <Shield className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
              <div className="text-xs text-red-800">
                <p>This pass must be worn visibly at all times. Return to main office before leaving.</p>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Input Form */}
      <Card className="w-full max-w-2xl p-6 bg-white">
        <h2 className="mb-6">Visitor Pass Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="visitorName">Visitor Name</Label>
            <Input
              id="visitorName"
              placeholder="Enter visitor's full name"
              value={visitorName}
              onChange={(e) => setVisitorName(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="hostName">Host Name</Label>
            <Input
              id="hostName"
              placeholder="Person being visited"
              value={hostName}
              onChange={(e) => setHostName(e.target.value)}
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="purpose">Purpose of Visit</Label>
            <Input
              id="purpose"
              placeholder="e.g., Parent Meeting, Guest Speaker, Volunteer"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              type="text"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="timeIn">Time In</Label>
            <Input
              id="timeIn"
              type="text"
              value={timeIn}
              onChange={(e) => setTimeIn(e.target.value)}
            />
          </div>

          <div className="md:col-span-2 flex gap-3 pt-4">
            <Button className="flex-1">
              Print Pass
            </Button>
            <Button variant="outline" className="flex-1">
              Reset
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}