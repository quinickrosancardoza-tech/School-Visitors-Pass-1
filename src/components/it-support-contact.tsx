import { useState } from "react";
import { Card } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Alert, AlertDescription } from "./ui/alert";
import { Mail, Phone, MessageSquare, User, Building, ArrowLeft, Send, CheckCircle, HelpCircle } from "lucide-react";
import logo from "figma:asset/3b2e29454b5de3085d58e72a621f9daaf163f265.png";

interface ITSupportContactProps {
  onBack: () => void;
}

export function ITSupportContact({ onBack }: ITSupportContactProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [department, setDepartment] = useState("");
  const [issueType, setIssueType] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [ticketNumber] = useState(`IT-${Math.floor(Math.random() * 100000).toString().padStart(5, '0')}`);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name || !email || !issueType || !subject || !message) {
      alert("Please fill in all required fields");
      return;
    }

    // In a real app, this would send the support ticket to the IT department
    console.log("Support ticket submitted:", {
      ticketNumber,
      name,
      email,
      phone,
      department,
      issueType,
      subject,
      message,
      timestamp: new Date().toISOString()
    });

    setSubmitted(true);
  };

  const handleReset = () => {
    setName("");
    setEmail("");
    setPhone("");
    setDepartment("");
    setIssueType("");
    setSubject("");
    setMessage("");
    setSubmitted(false);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 p-4 flex items-center justify-center">
        <Card className="w-full max-w-2xl bg-white p-8 shadow-xl">
          <div className="text-center">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="w-10 h-10 text-green-600" />
              </div>
            </div>
            
            <h1 className="text-3xl text-gray-900 mb-2">Support Ticket Submitted!</h1>
            <p className="text-gray-600 mb-6">Your request has been received by our IT support team.</p>
            
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-6 mb-6">
              <p className="text-sm text-gray-600 mb-2">Ticket Number</p>
              <p className="text-2xl text-orange-600 mb-4">{ticketNumber}</p>
              <p className="text-sm text-gray-700">
                Please save this ticket number for reference. Our IT support team will respond to your request within 24 hours.
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <div className="flex items-start gap-3">
                <HelpCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <div className="text-left text-sm text-blue-900">
                  <p className="mb-2"><strong>What happens next?</strong></p>
                  <ul className="list-disc list-inside space-y-1 text-xs">
                    <li>You will receive an email confirmation at {email}</li>
                    <li>An IT technician will be assigned to your ticket</li>
                    <li>You'll be contacted within 24 hours for urgent issues</li>
                    <li>Check your email for updates on your ticket status</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <Button 
                onClick={handleReset}
                className="flex-1 bg-orange-600 hover:bg-orange-700 gap-2"
              >
                Submit Another Request
              </Button>
              <Button 
                onClick={onBack}
                variant="outline"
                className="flex-1 border-orange-600 text-orange-600 hover:bg-orange-50 gap-2"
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
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100">
      {/* Header */}
      <header className="bg-white shadow-md">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <img src={logo} alt="Initao College Logo" className="w-16 h-16" />
              <div>
                <h1 className="text-2xl text-orange-600">Initao College</h1>
                <p className="text-sm text-gray-600">IT Support Center</p>
              </div>
            </div>
            <Button
              onClick={onBack}
              variant="outline"
              className="border-orange-600 text-orange-600 hover:bg-orange-50 gap-2"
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
            <h2 className="text-3xl text-gray-900 mb-2">Contact IT Support</h2>
            <p className="text-gray-600">Need help with your account or experiencing technical issues? We're here to assist you.</p>
          </div>

          <div className="grid lg:grid-cols-3 gap-6 mb-8">
            {/* Quick Contact Cards */}
            <Card className="bg-white p-6 text-center hover:shadow-lg transition-shadow">
              <div className="flex justify-center mb-3">
                <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                  <Mail className="w-6 h-6 text-orange-600" />
                </div>
              </div>
              <h3 className="text-lg mb-1">Email</h3>
              <a href="mailto:itsupport@initaocollege.edu" className="text-sm text-orange-600 hover:text-orange-700">
                itsupport@initaocollege.edu
              </a>
            </Card>

            <Card className="bg-white p-6 text-center hover:shadow-lg transition-shadow">
              <div className="flex justify-center mb-3">
                <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                  <Phone className="w-6 h-6 text-orange-600" />
                </div>
              </div>
              <h3 className="text-lg mb-1">Phone</h3>
              <a href="tel:+63881234567" className="text-sm text-orange-600 hover:text-orange-700">
                (088) 123-4567
              </a>
            </Card>

            <Card className="bg-white p-6 text-center hover:shadow-lg transition-shadow">
              <div className="flex justify-center mb-3">
                <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                  <Building className="w-6 h-6 text-orange-600" />
                </div>
              </div>
              <h3 className="text-lg mb-1">Office Hours</h3>
              <p className="text-sm text-gray-600">Mon-Fri: 8AM - 5PM</p>
            </Card>
          </div>

          {/* Support Request Form */}
          <Card className="bg-white p-8 shadow-xl">
            <div className="flex items-center gap-2 mb-6">
              <MessageSquare className="w-6 h-6 text-orange-600" />
              <h3 className="text-2xl text-gray-900">Submit a Support Request</h3>
            </div>

            <Alert className="mb-6 bg-blue-50 border-blue-200">
              <HelpCircle className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-blue-800 text-sm">
                Fill out the form below and our IT support team will respond to your request within 24 hours. For urgent issues, please call our support hotline.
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
                      className="pl-10 border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email Address *</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="your.email@initaocollege.edu"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10 border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number (Optional)</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="+63 XXX XXX XXXX"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="pl-10 border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="department">Department (Optional)</Label>
                  <Select value={department} onValueChange={setDepartment}>
                    <SelectTrigger className="border-gray-300 focus:border-orange-500 focus:ring-orange-500">
                      <SelectValue placeholder="Select your department" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Registrar">Registrar</SelectItem>
                      <SelectItem value="Admissions Office">Admissions Office</SelectItem>
                      <SelectItem value="Finance Office">Finance Office</SelectItem>
                      <SelectItem value="Human Resources">Human Resources</SelectItem>
                      <SelectItem value="IT Department">IT Department</SelectItem>
                      <SelectItem value="Library">Library</SelectItem>
                      <SelectItem value="President's Office">President's Office</SelectItem>
                      <SelectItem value="Security Office">Security Office</SelectItem>
                      <SelectItem value="Student Affairs">Student Affairs</SelectItem>
                      <SelectItem value="Engineering Department">Engineering Department</SelectItem>
                      <SelectItem value="Business Department">Business Department</SelectItem>
                      <SelectItem value="Education Department">Education Department</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Issue Details */}
              <div className="space-y-2">
                <Label htmlFor="issueType">Issue Type *</Label>
                <Select value={issueType} onValueChange={setIssueType} required>
                  <SelectTrigger className="border-gray-300 focus:border-orange-500 focus:ring-orange-500">
                    <SelectValue placeholder="Select issue type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Login Issues">Login Issues / Password Reset</SelectItem>
                    <SelectItem value="Account Access">Account Access Problems</SelectItem>
                    <SelectItem value="Network Issues">Network / Internet Connection</SelectItem>
                    <SelectItem value="Email Problems">Email Problems</SelectItem>
                    <SelectItem value="Software Issues">Software Installation / Updates</SelectItem>
                    <SelectItem value="Hardware Issues">Hardware / Equipment Problems</SelectItem>
                    <SelectItem value="System Error">System Error / Bug Report</SelectItem>
                    <SelectItem value="New Request">New Account / Access Request</SelectItem>
                    <SelectItem value="Other">Other Technical Issue</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="subject">Subject *</Label>
                <Input
                  id="subject"
                  placeholder="Brief description of your issue"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="message">Detailed Description *</Label>
                <Textarea
                  id="message"
                  placeholder="Please provide as much detail as possible about your issue, including any error messages you've encountered..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="border-gray-300 focus:border-orange-500 focus:ring-orange-500 min-h-[150px]"
                  required
                />
                <p className="text-xs text-gray-500">
                  Include any error messages, steps to reproduce the issue, and what you've already tried.
                </p>
              </div>

              {/* Submit Button */}
              <div className="flex gap-3 pt-4">
                <Button
                  type="submit"
                  className="flex-1 bg-orange-600 hover:bg-orange-700 gap-2"
                >
                  <Send className="w-4 h-4" />
                  Submit Support Request
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleReset}
                  className="flex-1 border-orange-600 text-orange-600 hover:bg-orange-50"
                >
                  Clear Form
                </Button>
              </div>
            </form>
          </Card>

          {/* Common Issues Section */}
          <Card className="bg-white p-6 mt-6">
            <h3 className="text-xl mb-4 text-gray-900">Common Issues & Quick Solutions</h3>
            <div className="space-y-3">
              <details className="group">
                <summary className="cursor-pointer text-sm hover:text-orange-600 transition-colors list-none flex items-center gap-2">
                  <span className="text-orange-600">▸</span>
                  <strong>I forgot my password. How do I reset it?</strong>
                </summary>
                <p className="text-sm text-gray-600 mt-2 ml-5">
                  Click the "Forgot Password" link on the login page and follow the instructions. You'll receive a password reset link via email.
                </p>
              </details>

              <details className="group">
                <summary className="cursor-pointer text-sm hover:text-orange-600 transition-colors list-none flex items-center gap-2">
                  <span className="text-orange-600">▸</span>
                  <strong>I can't access my employee account.</strong>
                </summary>
                <p className="text-sm text-gray-600 mt-2 ml-5">
                  Make sure you're using your official Initao College email address. If you're a new employee, your account may not be activated yet. Contact IT support to verify your account status.
                </p>
              </details>

              <details className="group">
                <summary className="cursor-pointer text-sm hover:text-orange-600 transition-colors list-none flex items-center gap-2">
                  <span className="text-orange-600">▸</span>
                  <strong>The system is showing an error message.</strong>
                </summary>
                <p className="text-sm text-gray-600 mt-2 ml-5">
                  Try clearing your browser cache and cookies, then refresh the page. If the issue persists, take a screenshot of the error and submit a support request with the screenshot attached.
                </p>
              </details>

              <details className="group">
                <summary className="cursor-pointer text-sm hover:text-orange-600 transition-colors list-none flex items-center gap-2">
                  <span className="text-orange-600">▸</span>
                  <strong>How long does it take to get a response?</strong>
                </summary>
                <p className="text-sm text-gray-600 mt-2 ml-5">
                  Our IT support team responds to most requests within 24 hours during business days. Urgent issues are prioritized and may receive faster response times.
                </p>
              </details>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
