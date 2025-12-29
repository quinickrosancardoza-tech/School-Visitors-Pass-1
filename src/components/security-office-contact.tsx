import { useState } from "react";
import { Card } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Alert, AlertDescription } from "./ui/alert";
import { Phone, MessageSquare, User, Shield, ArrowLeft, Send, CheckCircle, AlertTriangle, Clock, MapPin } from "lucide-react";
import logo from "figma:asset/3b2e29454b5de3085d58e72a621f9daaf163f265.png";

interface SecurityOfficeContactProps {
  onBack: () => void;
}

export function SecurityOfficeContact({ onBack }: SecurityOfficeContactProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [urgency, setUrgency] = useState("");
  const [incidentType, setIncidentType] = useState("");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [reportNumber] = useState(`SEC-${Math.floor(Math.random() * 100000).toString().padStart(5, '0')}`);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name || !phone || !urgency || !incidentType || !subject || !description) {
      alert("Please fill in all required fields");
      return;
    }

    // In a real app, this would send the report to the Security Office
    console.log("Security report submitted:", {
      reportNumber,
      name,
      phone,
      location,
      urgency,
      incidentType,
      subject,
      description,
      timestamp: new Date().toISOString()
    });

    setSubmitted(true);
  };

  const handleReset = () => {
    setName("");
    setPhone("");
    setLocation("");
    setUrgency("");
    setIncidentType("");
    setSubject("");
    setDescription("");
    setSubmitted(false);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 p-4 flex items-center justify-center">
        <Card className="w-full max-w-2xl bg-white p-8 shadow-xl">
          <div className="text-center">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="w-10 h-10 text-green-600" />
              </div>
            </div>
            
            <h1 className="text-3xl text-gray-900 mb-2">Report Submitted Successfully!</h1>
            <p className="text-gray-600 mb-6">Your security report has been received by the Security Office.</p>
            
            <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6">
              <p className="text-sm text-gray-600 mb-2">Report Number</p>
              <p className="text-2xl text-green-600 mb-4">{reportNumber}</p>
              <p className="text-sm text-gray-700">
                Please save this report number for reference. The Security Office will respond immediately to urgent matters.
              </p>
            </div>

            {urgency === "Emergency" && (
              <Alert className="mb-6 bg-red-50 border-red-200">
                <AlertTriangle className="h-4 w-4 text-red-600" />
                <AlertDescription className="text-red-800 text-sm">
                  <strong>EMERGENCY ALERT:</strong> Your report has been flagged as an emergency. Security personnel have been dispatched immediately. Please remain in a safe location.
                </AlertDescription>
              </Alert>
            )}

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <div className="flex items-start gap-3">
                <Shield className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <div className="text-left text-sm text-blue-900">
                  <p className="mb-2"><strong>What happens next?</strong></p>
                  <ul className="list-disc list-inside space-y-1 text-xs">
                    <li>Security personnel have been notified of your report</li>
                    <li>Emergency reports receive immediate response</li>
                    <li>You will be contacted at {phone} if additional information is needed</li>
                    <li>For urgent matters, security may visit your location</li>
                    <li>All reports are logged and reviewed by security supervisors</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <Button 
                onClick={handleReset}
                className="flex-1 bg-green-600 hover:bg-green-700 gap-2"
              >
                Submit Another Report
              </Button>
              <Button 
                onClick={onBack}
                variant="outline"
                className="flex-1 border-green-600 text-green-600 hover:bg-green-50 gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Login
              </Button>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100">
      {/* Header */}
      <header className="bg-white shadow-md">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <img src={logo} alt="Initao College Logo" className="w-16 h-16" />
              <div>
                <h1 className="text-2xl text-green-600">Initao College</h1>
                <p className="text-sm text-gray-600">Security Office</p>
              </div>
            </div>
            <Button
              onClick={onBack}
              variant="outline"
              className="border-green-600 text-green-600 hover:bg-green-50 gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl text-gray-900 mb-2">Contact Security Office</h2>
            <p className="text-gray-600">Report security concerns, emergencies, or request assistance from our security team.</p>
          </div>

          {/* Emergency Alert */}
          <Alert className="mb-6 bg-red-50 border-red-200">
            <AlertTriangle className="h-5 w-5 text-red-600" />
            <AlertDescription className="text-red-800">
              <strong>In case of life-threatening emergency, call 911 or campus security hotline: (088) 911-SAFE (7233)</strong>
            </AlertDescription>
          </Alert>

          <div className="grid lg:grid-cols-3 gap-6 mb-8">
            {/* Quick Contact Cards */}
            <Card className="bg-white p-6 text-center hover:shadow-lg transition-shadow border-green-200">
              <div className="flex justify-center mb-3">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <Phone className="w-6 h-6 text-green-600" />
                </div>
              </div>
              <h3 className="text-lg mb-1">Emergency Hotline</h3>
              <a href="tel:+638889117233" className="text-sm text-green-600 hover:text-green-700">
                (088) 911-SAFE (7233)
              </a>
            </Card>

            <Card className="bg-white p-6 text-center hover:shadow-lg transition-shadow border-green-200">
              <div className="flex justify-center mb-3">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <Clock className="w-6 h-6 text-green-600" />
                </div>
              </div>
              <h3 className="text-lg mb-1">Available 24/7</h3>
              <p className="text-sm text-gray-600">Round-the-clock security</p>
            </Card>

            <Card className="bg-white p-6 text-center hover:shadow-lg transition-shadow border-green-200">
              <div className="flex justify-center mb-3">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <MapPin className="w-6 h-6 text-green-600" />
                </div>
              </div>
              <h3 className="text-lg mb-1">Main Gate</h3>
              <p className="text-sm text-gray-600">Security Office Location</p>
            </Card>
          </div>

          {/* Report Form */}
          <Card className="bg-white p-8 shadow-xl border-green-200">
            <div className="flex items-center gap-2 mb-6">
              <Shield className="w-6 h-6 text-green-600" />
              <h3 className="text-2xl text-gray-900">Submit a Security Report</h3>
            </div>

            <Alert className="mb-6 bg-blue-50 border-blue-200">
              <MessageSquare className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-blue-800 text-sm">
                All security reports are confidential and will be handled promptly. For emergencies requiring immediate assistance, please call our hotline.
              </AlertDescription>
            </Alert>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Personal Information */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name *</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      id="name"
                      placeholder="Enter your full name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="pl-10 border-gray-300 focus:border-green-500 focus:ring-green-500"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Contact Number *</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="+63 XXX XXX XXXX"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="pl-10 border-gray-300 focus:border-green-500 focus:ring-green-500"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="location">Your Current Location (Optional)</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      id="location"
                      placeholder="e.g., Building A, Room 201"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="pl-10 border-gray-300 focus:border-green-500 focus:ring-green-500"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="urgency">Urgency Level *</Label>
                  <Select value={urgency} onValueChange={setUrgency} required>
                    <SelectTrigger className="border-gray-300 focus:border-green-500 focus:ring-green-500">
                      <SelectValue placeholder="Select urgency level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Emergency">🔴 Emergency - Immediate Response</SelectItem>
                      <SelectItem value="Urgent">🟡 Urgent - Within 15 Minutes</SelectItem>
                      <SelectItem value="Normal">🟢 Normal - Within 1 Hour</SelectItem>
                      <SelectItem value="Low">⚪ Low Priority - General Report</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Incident Details */}
              <div className="space-y-2">
                <Label htmlFor="incidentType">Type of Incident/Request *</Label>
                <Select value={incidentType} onValueChange={setIncidentType} required>
                  <SelectTrigger className="border-gray-300 focus:border-green-500 focus:ring-green-500">
                    <SelectValue placeholder="Select incident type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Medical Emergency">Medical Emergency</SelectItem>
                    <SelectItem value="Fire">Fire / Smoke</SelectItem>
                    <SelectItem value="Theft">Theft / Lost Items</SelectItem>
                    <SelectItem value="Suspicious Activity">Suspicious Activity</SelectItem>
                    <SelectItem value="Unauthorized Access">Unauthorized Access</SelectItem>
                    <SelectItem value="Fight/Altercation">Fight / Altercation</SelectItem>
                    <SelectItem value="Vandalism">Vandalism / Property Damage</SelectItem>
                    <SelectItem value="Safety Hazard">Safety Hazard</SelectItem>
                    <SelectItem value="Lockout">Lockout - Need Access</SelectItem>
                    <SelectItem value="Escort Request">Escort Request</SelectItem>
                    <SelectItem value="Vehicle Issue">Vehicle / Parking Issue</SelectItem>
                    <SelectItem value="Lost Person">Lost Person</SelectItem>
                    <SelectItem value="Other">Other Security Concern</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="subject">Subject *</Label>
                <Input
                  id="subject"
                  placeholder="Brief summary of the incident/request"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="border-gray-300 focus:border-green-500 focus:ring-green-500"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Detailed Description *</Label>
                <Textarea
                  id="description"
                  placeholder="Please provide detailed information about the incident, including what happened, when it occurred, who was involved, and any other relevant details..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="border-gray-300 focus:border-green-500 focus:ring-green-500 min-h-[150px]"
                  required
                />
                <p className="text-xs text-gray-500">
                  Include as many details as possible: time, location, people involved, witness information, etc.
                </p>
              </div>

              {/* Submit Button */}
              <div className="flex gap-3 pt-4">
                <Button
                  type="submit"
                  className="flex-1 bg-green-600 hover:bg-green-700 gap-2"
                >
                  <Send className="w-4 h-4" />
                  Submit Security Report
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleReset}
                  className="flex-1 border-green-600 text-green-600 hover:bg-green-50"
                >
                  Clear Form
                </Button>
              </div>
            </form>
          </Card>

          {/* Safety Tips Section */}
          <Card className="bg-white p-6 mt-6 border-green-200">
            <h3 className="text-xl mb-4 text-gray-900">Campus Safety Tips</h3>
            <div className="space-y-3">
              <div className="flex items-start gap-3 text-sm">
                <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-green-600 text-xs">✓</span>
                </div>
                <div>
                  <strong>Always wear your ID:</strong> Keep your student or employee ID visible at all times on campus.
                </div>
              </div>

              <div className="flex items-start gap-3 text-sm">
                <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-green-600 text-xs">✓</span>
                </div>
                <div>
                  <strong>Report suspicious activity:</strong> If you see something unusual, report it immediately to security.
                </div>
              </div>

              <div className="flex items-start gap-3 text-sm">
                <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-green-600 text-xs">✓</span>
                </div>
                <div>
                  <strong>Travel in groups:</strong> Especially during evening hours, walk with friends or request a security escort.
                </div>
              </div>

              <div className="flex items-start gap-3 text-sm">
                <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-green-600 text-xs">✓</span>
                </div>
                <div>
                  <strong>Secure your belongings:</strong> Never leave valuables unattended. Use lockers when available.
                </div>
              </div>

              <div className="flex items-start gap-3 text-sm">
                <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-green-600 text-xs">✓</span>
                </div>
                <div>
                  <strong>Know emergency exits:</strong> Familiarize yourself with emergency exits in every building you enter.
                </div>
              </div>

              <div className="flex items-start gap-3 text-sm">
                <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-green-600 text-xs">✓</span>
                </div>
                <div>
                  <strong>Save emergency numbers:</strong> Program campus security and emergency numbers into your phone.
                </div>
              </div>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
