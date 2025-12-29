import { useState } from "react";
import { Card } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Button } from "./ui/button";
import { Calendar, Clock, User, Shield, Printer, RotateCcw, Upload, Check, AlertCircle, QrCode } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Textarea } from "./ui/textarea";
import { Alert, AlertDescription } from "./ui/alert";
import QRCodeLib from "qrcode";
import logo from "figma:asset/3b2e29454b5de3085d58e72a621f9daaf163f265.png";
import { projectId, publicAnonKey } from "../utils/supabase/info";
import { toast } from "sonner@2.0.3";

type ApprovalStatus = "draft" | "pending" | "approved" | "rejected";

export function VisitorPassLanding() {
  // Personal Information
  const [visitorName, setVisitorName] = useState("");
  const [email, setEmail] = useState("");
  const [idType, setIdType] = useState("");
  const [idFile, setIdFile] = useState<File | null>(null);
  const [idFilePreview, setIdFilePreview] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [address, setAddress] = useState("");
  
  // Appointment Information
  const [purposeOfVisit, setPurposeOfVisit] = useState("");
  const [otherPurpose, setOtherPurpose] = useState("");
  const [personToMeet, setPersonToMeet] = useState("");
  const [personType, setPersonType] = useState("");
  const [officeOrDepartment, setOfficeOrDepartment] = useState("");
  const [visitDate, setVisitDate] = useState(new Date().toISOString().split('T')[0]);
  const [visitTime, setVisitTime] = useState("09:00"); // Default to 9 AM (business hours)
  
  const [passNumber] = useState(`VP-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`);
  const [approvalStatus, setApprovalStatus] = useState<ApprovalStatus>("draft");
  const [qrCodeUrl, setQrCodeUrl] = useState("");
  const [approvalReasons, setApprovalReasons] = useState<string[]>([]);
  const [idTypeError, setIdTypeError] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [dateError, setDateError] = useState("");
  const [timeError, setTimeError] = useState("");

  const handleIdScan = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Check if ID type is selected
    if (!idType) {
      setIdTypeError(true);
      toast.error("ID Type Required", {
        description: "Please select an ID type before uploading your ID document.",
        duration: 3000,
      });
      e.target.value = ""; // Clear the file input
      return;
    }
    
    const file = e.target.files?.[0];
    if (file) {
      setScanning(true);
      // Simulate ID scanning with mock data
      setTimeout(() => {
        setVisitorName("Juan Dela Cruz");
        setContactNumber("+63 912 345 6789");
        setAddress("123 Main Street, Initao, Misamis Oriental");
        setScanning(false);
      }, 1500);
    }
  };

  const handleReset = () => {
    setVisitorName("");
    setEmail("");
    setIdType("");
    setIdFile(null);
    setIdFilePreview("");
    setContactNumber("");
    setAddress("");
    setPurposeOfVisit("");
    setOtherPurpose("");
    setPersonToMeet("");
    setPersonType("");
    setOfficeOrDepartment("");
    setVisitDate(new Date().toISOString().split('T')[0]);
    setVisitTime("09:00"); // Default to 9 AM (business hours)
    setApprovalStatus("draft");
    setQrCodeUrl("");
    setApprovalReasons([]);
    setIdTypeError(false);
    setScanning(false);
    setDateError("");
    setTimeError("");
  };

  // Validate date selection
  const handleDateChange = (newDate: string) => {
    setDateError("");
    setVisitDate(newDate);
    
    // If selecting today, validate the time as well
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const selectedDate = new Date(newDate);
    selectedDate.setHours(0, 0, 0, 0);
    
    if (selectedDate.getTime() === today.getTime()) {
      validateTimeForToday(visitTime);
    } else {
      setTimeError(""); // Clear time error for future dates
    }
  };

  // Validate time selection for today
  const validateTimeForToday = (newTime: string) => {
    const today = new Date();
    const selectedDate = new Date(visitDate);
    selectedDate.setHours(0, 0, 0, 0);
    
    const todayDate = new Date();
    todayDate.setHours(0, 0, 0, 0);
    
    // Only validate time if the date is today
    if (selectedDate.getTime() === todayDate.getTime()) {
      const [hours, minutes] = newTime.split(':').map(Number);
      const currentHours = today.getHours();
      const currentMinutes = today.getMinutes();
      
      if (hours < currentHours || (hours === currentHours && minutes <= currentMinutes)) {
        const errorMsg = "⏰ Cannot schedule appointments in the past. Please select a future time.";
        setTimeError(errorMsg);
        return false;
      }
    }
    
    setTimeError("");
    return true;
  };

  // Handle time change
  const handleTimeChange = (newTime: string) => {
    setVisitTime(newTime);
    setTimeError(""); // Clear error when user changes time
  };

  const handleSubmit = async () => {
    // Validate required fields
    if (!visitorName || !address) {
      toast.error("Missing Required Fields", {
        description: "Please fill in all required fields: Name and Address",
        duration: 3000,
      });
      return;
    }

    // Require at least email or contact number for notifications
    if (!email && !contactNumber) {
      toast.error("Contact Information Required", {
        description: "Please provide at least an email address or contact number so we can send you notifications.",
        duration: 4000,
      });
      return;
    }

    if (!purposeOfVisit) {
      toast.error("Purpose Required", {
        description: "Please select a purpose of visit",
        duration: 3000,
      });
      return;
    }

    if (purposeOfVisit === "Other" && !otherPurpose) {
      toast.error("Specify Purpose", {
        description: "Please specify your purpose of visit",
        duration: 3000,
      });
      return;
    }

    // Validate date is not in the past
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const selectedDate = new Date(visitDate);
    selectedDate.setHours(0, 0, 0, 0);
    
    if (selectedDate < today) {
      const errorMsg = "⏰ Cannot schedule appointments in the past. We cannot travel back in time!";
      toast.error("Invalid Date - Time Travel Not Possible!", {
        description: errorMsg,
        duration: 4000,
      });
      setDateError(errorMsg);
      return;
    }

    // Validate time is not in the past (for today's appointments)
    if (selectedDate.getTime() === today.getTime()) {
      const now = new Date();
      const [hours, minutes] = visitTime.split(':').map(Number);
      const currentHours = now.getHours();
      const currentMinutes = now.getMinutes();
      
      if (hours < currentHours || (hours === currentHours && minutes <= currentMinutes)) {
        const errorMsg = "⏰ Cannot schedule appointments in the past. Please select a future time.";
        toast.error("Invalid Time - Already Passed!", {
          description: errorMsg,
          duration: 4000,
        });
        setTimeError(errorMsg);
        return;
      }
    }

    // Set status to pending while submitting
    setApprovalStatus("pending");
    
    try {
      // Submit to backend
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-5f5c8038/create-visitor-pass`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({
            passNumber,
            visitorName,
            address,
            contactNumber,
            email: email,
            idType,
            idNumber: "",
            purposeOfVisit,
            otherPurpose,
            personToMeet,
            personType,
            officeOrDepartment,
            visitDate,
            visitTime
          }),
        }
      );

      if (!response.ok) {
        // If endpoint doesn't exist (404), fall back to client-side logic
        if (response.status === 404) {
          console.log("Using local storage for visitor pass (backend not deployed)");
          
          // Check if needs manual approval using client-side logic
          const needsManualApproval = checkIfNeedsManualApproval();
          
          if (needsManualApproval.required) {
            // Needs manual approval
            setApprovalStatus("pending");
            setApprovalReasons(needsManualApproval.reasons);
            
            // Send notification based on what contact info is provided
            const notificationMethod = email && contactNumber 
              ? "email and SMS" 
              : email 
                ? "email" 
                : "SMS";
            
            toast.warning("Manual Approval Required", {
              description: `Your visitor pass request requires review by security or office personnel. We'll send approval notification to your ${notificationMethod}.`,
              duration: 6000,
            });
            
            // Store in visitor_passes with pending_guard_approval status so guards can see it
            const visitorPasses = JSON.parse(localStorage.getItem('visitor_passes') || '[]');
            visitorPasses.push({
              id: passNumber,
              pass_code: passNumber,
              qr_number: "",
              qr_code_url: "",
              full_name: visitorName,
              email: email || "",
              contact_number: contactNumber || "",
              address: address,
              visitor_id_type: idType || "",
              visitor_id_number: "",
              purpose: purposeOfVisit === "Other" ? otherPurpose : purposeOfVisit,
              person_to_visit: personToMeet || "",
              person_type: personType || "",
              office_department: officeOrDepartment || "",
              visit_date: visitDate,
              visit_time: visitTime,
              status: "pending_guard_approval",
              requires_manual_approval: true,
              approval_reasons: needsManualApproval.reasons,
              approval_method: "",
              approved_by: null,
              approved_at: null,
              created_at: new Date().toISOString(),
              time_in: null,
              time_out: null
            });
            localStorage.setItem('visitor_passes', JSON.stringify(visitorPasses));
          } else {
            // Auto-approve - generate QR code
            const qrNumber = passNumber;
            const purpose = purposeOfVisit === "Other" ? otherPurpose : purposeOfVisit;
            const approvedAt = new Date().toISOString();
            
            const qrData = JSON.stringify({
              id: passNumber,
              type: 'visitor_pass',
              approved_at: approvedAt,
              qrNumber
            });
            
            const qrCodeUrl = await QRCodeLib.toDataURL(qrData, {
              width: 300,
              margin: 2,
              errorCorrectionLevel: 'M',
              color: {
                dark: '#FF6B00',
                light: '#FFFFFF'
              }
            });
            
            // Store auto-approved pass in visitor_passes for guard portal
            const visitorPasses = JSON.parse(localStorage.getItem('visitor_passes') || '[]');
            visitorPasses.push({
              id: passNumber,
              pass_code: passNumber,
              qr_number: qrNumber,
              qr_code_url: qrCodeUrl,
              full_name: visitorName,
              email: email || "",
              contact_number: contactNumber || "",
              address: address,
              visitor_id_type: idType || "",
              visitor_id_number: "",
              purpose: purpose,
              person_to_visit: personToMeet || "",
              person_type: personType || "",
              office_department: officeOrDepartment || "",
              visit_date: visitDate,
              visit_time: visitTime,
              status: "approved",
              approval_method: "auto",
              approved_by: "System (Auto-Approved)",
              approved_at: approvedAt,
              created_at: new Date().toISOString(),
              time_in: null,
              time_out: null
            });
            localStorage.setItem('visitor_passes', JSON.stringify(visitorPasses));
            
            // Add to realtime logs
            const logs = JSON.parse(localStorage.getItem('realtime_logs') || '[]');
            logs.unshift({
              id: passNumber,
              type: "visitor",
              name: visitorName,
              email: email || "",
              department: officeOrDepartment || "",
              purpose: purpose,
              timestamp: approvedAt,
              status: "Approved"
            });
            localStorage.setItem('realtime_logs', JSON.stringify(logs));
            
            setApprovalStatus("approved");
            setQrCodeUrl(qrCodeUrl);
            setApprovalReasons([]);
            
            // Send notification based on what contact info is provided
            const notificationMethod = email && contactNumber 
              ? "email and SMS" 
              : email 
                ? "email" 
                : "SMS";
            
            toast.success("Pass Approved! 🎉", {
              description: `Your visitor pass has been automatically approved! QR code sent to your ${notificationMethod}.`,
              duration: 6000,
            });
          }
          return;
        }
        
        const errorText = await response.text();
        console.error("Server error response:", errorText);
        throw new Error(`Server error: ${response.status}`);
      }

      const result = await response.json();

      if (result.success) {
        // Determine notification method
        const notificationMethod = email && contactNumber 
          ? "email and SMS" 
          : email 
            ? "email" 
            : "SMS";
            
        if (result.status === "approved") {
          // Auto-approved - store in visitor_passes
          const qrNumber = result.qrNumber || passNumber;
          const approvedAt = new Date().toISOString();
          
          const visitorPasses = JSON.parse(localStorage.getItem('visitor_passes') || '[]');
          visitorPasses.push({
            id: passNumber,
            pass_code: passNumber,
            qr_number: qrNumber,
            qr_code_url: result.qrCodeUrl,
            full_name: visitorName,
            email: email || "",
            contact_number: contactNumber || "",
            address: address,
            visitor_id_type: idType || "",
            visitor_id_number: "",
            purpose: purposeOfVisit === "Other" ? otherPurpose : purposeOfVisit,
            person_to_visit: personToMeet || "",
            person_type: personType || "",
            office_department: officeOrDepartment || "",
            visit_date: visitDate,
            visit_time: visitTime,
            dangerous_items: "",
            dangerous_items_reason: "",
            status: "approved",
            approval_method: "auto",
            approved_by: "System (Auto-Approved)",
            approved_at: approvedAt,
            created_at: new Date().toISOString(),
            time_in: null,
            time_out: null
          });
          localStorage.setItem('visitor_passes', JSON.stringify(visitorPasses));
          
          // Add to realtime logs
          const logs = JSON.parse(localStorage.getItem('realtime_logs') || '[]');
          logs.unshift({
            id: passNumber,
            type: "visitor",
            name: visitorName,
            email: email || "",
            department: officeOrDepartment || "",
            purpose: purposeOfVisit === "Other" ? otherPurpose : purposeOfVisit,
            timestamp: approvedAt,
            status: "Approved"
          });
          localStorage.setItem('realtime_logs', JSON.stringify(logs));
          
          setApprovalStatus("approved");
          setQrCodeUrl(result.qrCodeUrl);
          setApprovalReasons([]);
          toast.success("Pass Approved! 🎉", {
            description: `Your visitor pass has been automatically approved! QR code sent to your ${notificationMethod}.`,
            duration: 6000,
          });
        } else {
          // Needs manual approval - store in visitor_passes with pending status
          setApprovalStatus("pending");
          const needsManualApproval = checkIfNeedsManualApproval();
          setApprovalReasons(needsManualApproval.reasons);
          
          // Store pending pass so guards can see it
          const visitorPassesArr = JSON.parse(localStorage.getItem('visitor_passes') || '[]');
          visitorPassesArr.push({
            id: passNumber,
            pass_code: passNumber,
            qr_number: "",
            qr_code_url: "",
            full_name: visitorName,
            email: email || "",
            contact_number: contactNumber || "",
            address: address,
            visitor_id_type: idType || "",
            visitor_id_number: "",
            purpose: purposeOfVisit === "Other" ? otherPurpose : purposeOfVisit,
            person_to_visit: personToMeet || "",
            person_type: personType || "",
            office_department: officeOrDepartment || "",
            visit_date: visitDate,
            visit_time: visitTime,
            dangerous_items: "",
            dangerous_items_category: "",
            dangerous_items_reason: "",
            status: "pending_guard_approval",
            requires_manual_approval: true,
            approval_reasons: needsManualApproval.reasons,
            approval_method: "",
            approved_by: null,
            approved_at: null,
            created_at: new Date().toISOString(),
            time_in: null,
            time_out: null
          });
          localStorage.setItem('visitor_passes', JSON.stringify(visitorPassesArr));
          
          toast.warning("Manual Approval Required", {
            description: `Your visitor pass request requires review by security or office personnel. We'll send approval notification to your ${notificationMethod}.`,
            duration: 6000,
          });
        }
      } else {
        toast.error("Submission Failed", {
          description: result.error || "Failed to create visitor pass. Please try again.",
          duration: 4000,
        });
        setApprovalStatus("draft");
      }
    } catch (error) {
      console.error("Error submitting visitor pass:", error);
      toast.error("Connection Error", {
        description: "Failed to submit visitor pass. Please check your connection and try again.",
        duration: 4000,
      });
      setApprovalStatus("draft");
    }
  };

  const checkIfNeedsManualApproval = () => {
    const reasons: string[] = [];
    
    console.log("=== APPROVAL CHECK DEBUG ===");
    console.log("purposeOfVisit:", purposeOfVisit);
    console.log("visitTime:", visitTime);
    console.log("visitDate:", visitDate);
    console.log("officeOrDepartment:", officeOrDepartment);
    console.log("personToMeet:", personToMeet);
    
    // 1. High-risk purposes that need approval
    const highRiskPurposes = ["Business Meeting", "Vendor/Supplier", "Guest Speaker", "Other"];
    const currentPurpose = purposeOfVisit === "Other" ? otherPurpose : purposeOfVisit;
    if (highRiskPurposes.includes(purposeOfVisit)) {
      console.log("❌ Triggered: High-risk purpose");
      reasons.push(`Purpose of visit requires approval: ${currentPurpose}`);
    }
    
    // 2. After-hours visit (before 7 AM or after 6 PM)
    const visitHour = parseInt(visitTime.split(':')[0]);
    console.log("Visit hour:", visitHour);
    if (visitHour < 7 || visitHour >= 18) {
      console.log("❌ Triggered: After-hours visit");
      reasons.push("After-hours visit requires approval");
    }
    
    // 3. Future date visit (more than 1 day in advance)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const visitDateObj = new Date(visitDate);
    visitDateObj.setHours(0, 0, 0, 0);
    const daysDifference = Math.floor((visitDateObj.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    console.log("Days difference:", daysDifference);
    
    if (daysDifference > 1) {
      console.log("❌ Triggered: Advance booking");
      reasons.push("Advance booking (more than 1 day) requires approval");
    }
    
    // 4. Sensitive departments requiring pre-approval
    const sensitiveDepartments = ["President's Office", "Finance Office", "Human Resources"];
    if (officeOrDepartment && sensitiveDepartments.includes(officeOrDepartment)) {
      console.log("❌ Triggered: Sensitive department");
      reasons.push(`Visit to ${officeOrDepartment} requires pre-approval`);
    }
    
    // 5. No contact person for certain visit types
    const needsContactPurposes = ["Business Meeting", "Guest Speaker"];
    if (needsContactPurposes.includes(purposeOfVisit) && !personToMeet) {
      console.log("❌ Triggered: Missing contact person");
      reasons.push("Contact person required for this type of visit");
    }
    
    console.log("Total reasons for manual approval:", reasons.length);
    console.log("Reasons:", reasons);
    console.log("=========================");
    
    return {
      required: reasons.length > 0,
      reasons
    };
  };

  const handlePrint = () => {
    window.print();
  };

  const displayPurpose = purposeOfVisit === "Other" ? otherPurpose : purposeOfVisit;

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100">
      {/* Header */}
      <header className="bg-white shadow-md print:shadow-none">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-center gap-4">
            <img src={logo} alt="Initao College Logo" className="w-16 h-16" />
            <div className="text-center">
              <h1 className="text-2xl text-orange-600">Initao College</h1>
              <p className="text-sm text-gray-600">Visitor Pass System</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8 print:hidden">
            <h2 className="text-3xl text-gray-900 mb-2">Visitor Registration</h2>
            <p className="text-gray-600">Scan your ID and provide visit details</p>
          </div>

          <div className={approvalStatus === "draft" ? "max-w-2xl mx-auto" : "grid lg:grid-cols-2 gap-8"}>
            {/* Pass Preview - Only show after submission */}
            {approvalStatus !== "draft" && (
            <div className="flex justify-center">
              <Card className="w-full max-w-[400px] bg-white shadow-2xl overflow-hidden print:shadow-none">
                {/* Header */}
                <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white p-6 text-center">
                  <img src={logo} alt="Initao College Logo" className="w-16 h-16 mx-auto mb-2" />
                  <h1>INITAO COLLEGE</h1>
                </div>

                {/* Visitor Badge */}
                <div className="bg-orange-400 py-3 text-center">
                  <p className="text-lg tracking-wider text-white">VISITOR</p>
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

                    {email && (
                      <div className="border-b pb-2">
                        <p className="text-xs text-gray-500">Email</p>
                        <p className="text-sm break-all">{email}</p>
                      </div>
                    )}

                    {contactNumber && (
                      <div className="border-b pb-2">
                        <p className="text-xs text-gray-500">Contact Number</p>
                        <p className="text-sm">{contactNumber}</p>
                      </div>
                    )}

                    {address && (
                      <div className="border-b pb-2">
                        <p className="text-xs text-gray-500">Address</p>
                        <p className="text-sm">{address}</p>
                      </div>
                    )}

                    {idType && (
                      <div className="border-b pb-2">
                        <p className="text-xs text-gray-500">ID Type</p>
                        <p className="text-sm">{idType}</p>
                      </div>
                    )}

                    {idFilePreview && (
                      <div className="border-b pb-2">
                        <p className="text-xs text-gray-500">ID Preview</p>
                        <img src={idFilePreview} alt="ID Preview" className="w-32 h-32" />
                      </div>
                    )}

                    <div className="border-b pb-2">
                      <p className="text-xs text-gray-500">Purpose of Visit</p>
                      <p className="text-sm">{displayPurpose || "________________"}</p>
                    </div>

                    {personToMeet && (
                      <div className="border-b pb-2">
                        <p className="text-xs text-gray-500">Meeting With</p>
                        <p className="text-sm">{personToMeet} {personType && `(${personType})`}</p>
                      </div>
                    )}

                    {officeOrDepartment && (
                      <div className="border-b pb-2">
                        <p className="text-xs text-gray-500">Office/Department</p>
                        <p className="text-sm">{officeOrDepartment}</p>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-4 pt-2">
                      <div>
                        <div className="flex items-center gap-2 text-gray-600 mb-1">
                          <Calendar className="w-4 h-4" />
                          <p className="text-xs">Date</p>
                        </div>
                        <p className="text-sm">{visitDate}</p>
                      </div>

                      <div>
                        <div className="flex items-center gap-2 text-gray-600 mb-1">
                          <Clock className="w-4 h-4" />
                          <p className="text-xs">Time</p>
                        </div>
                        <p className="text-sm">{visitTime}</p>
                      </div>
                    </div>
                  </div>

                  {/* QR Code - Only show when approved */}
                  {approvalStatus === "approved" && qrCodeUrl && (
                    <div className="pt-4 border-t">
                      <div className="flex flex-col items-center gap-2">
                        <img src={qrCodeUrl} alt="Visitor Pass QR Code" className="w-48 h-48" />
                        <p className="text-xs text-gray-600">Scan at security checkpoint</p>
                        <div className="bg-green-50 border border-green-200 rounded-lg p-2 mt-2 w-full">
                          <p className="text-xs text-green-900 text-center">
                            📧 QR code sent to your {email && contactNumber ? "email & SMS" : email ? "email" : "SMS"}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Pass Number */}
                  <div className={`${approvalStatus === "approved" ? "" : "pt-4 border-t"}`}>
                    <div className="flex flex-col items-center gap-2">
                      <p className="text-xs text-gray-500">Pass Number</p>
                      <p className="text-sm">{passNumber}</p>
                    </div>
                  </div>

                  {/* Status Badge */}
                  <div className="flex justify-center pt-2">
                    {approvalStatus === "pending" && (
                      <div className="bg-yellow-100 text-yellow-800 px-4 py-2 rounded-full text-sm">
                        Pending Approval
                      </div>
                    )}
                    {approvalStatus === "approved" && (
                      <div className="bg-green-100 text-green-800 px-4 py-2 rounded-full text-sm flex items-center gap-2">
                        <Check className="w-4 h-4" />
                        Approved
                      </div>
                    )}
                    {approvalStatus === "rejected" && (
                      <div className="bg-red-100 text-red-800 px-4 py-2 rounded-full text-sm">
                        Rejected
                      </div>
                    )}
                  </div>

                  {/* Safety Notice */}
                  {approvalStatus === "approved" && (
                    <div className="bg-orange-50 border border-orange-200 rounded p-3 mt-4">
                      <div className="flex items-start gap-2">
                        <Shield className="w-4 h-4 text-orange-600 mt-0.5 flex-shrink-0" />
                        <div className="text-xs text-orange-800">
                          <p>This pass must be worn visibly at all times. Return to main office before leaving.</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            </div>
            )}

            {/* Input Form */}
            <div className="print:hidden space-y-6">
              {/* Status Alerts */}
              {approvalStatus === "pending" && (
                <Alert className="bg-yellow-50 border-yellow-200">
                  <AlertCircle className="h-4 w-4 text-yellow-600" />
                  <AlertDescription className="text-yellow-800">
                    <p className="font-semibold mb-2">⏳ Your visitor pass request requires manual approval.</p>
                    {approvalReasons.length > 0 && (
                      <div className="mt-2">
                        <p className="text-sm">Reason(s):</p>
                        <ul className="list-disc list-inside text-sm mt-1 space-y-1">
                          {approvalReasons.map((reason, index) => (
                            <li key={index}>{reason}</li>
                          ))}
                        </ul>
                        <p className="text-sm mt-3 bg-blue-50 p-2 rounded border border-blue-200">
                          📧 <strong>Notification:</strong> The relevant department/person will be notified. You will receive approval/rejection updates via {email && contactNumber ? "email and SMS" : email ? "email" : "SMS"}.
                        </p>
                      </div>
                    )}
                  </AlertDescription>
                </Alert>
              )}

              {approvalStatus === "approved" && (
                <Alert className="bg-green-50 border-green-200">
                  <Check className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-800">
                    <p className="font-semibold mb-1">✅ Your visitor pass has been approved!</p>
                    <p className="text-sm">A QR code has been generated and sent to your {email && contactNumber ? "email and SMS" : email ? "email" : "SMS"}. You can also print it below for security checkpoint verification.</p>
                  </AlertDescription>
                </Alert>
              )}

              {/* Personal Information */}
              <Card className="bg-white p-6 shadow-lg">
                <h2 className="text-2xl mb-4 text-gray-900">Personal Information</h2>
                
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="visitorName">Full Name *</Label>
                    <Input
                      id="visitorName"
                      placeholder="Enter your full name"
                      value={visitorName}
                      onChange={(e) => setVisitorName(e.target.value)}
                      className="border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                      disabled={approvalStatus !== "draft"}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address *</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="your.email@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                        disabled={approvalStatus !== "draft"}
                      />
                      <p className="text-xs text-gray-500">For sending QR code & notifications</p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="contactNumber">Contact Number</Label>
                      <Input
                        id="contactNumber"
                        placeholder="+63 XXX XXX XXXX"
                        value={contactNumber}
                        onChange={(e) => setContactNumber(e.target.value)}
                        className="border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                        disabled={approvalStatus !== "draft"}
                      />
                      <p className="text-xs text-gray-500">For SMS notifications (optional)</p>
                    </div>
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                      <p className="text-xs text-blue-900">
                        <strong>Notification System:</strong> Provide at least an email or phone number. We'll send your QR pass and approval status updates via email and/or SMS.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="address">Complete Address *</Label>
                    <Input
                      id="address"
                      placeholder="Street, Barangay, City/Municipality, Province"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                      disabled={approvalStatus !== "draft"}
                    />
                  </div>

                  {/* ID Upload Section - Now Optional */}
                  <div className="border-t pt-4 mt-4">
                    <h3 className="text-lg mb-3 text-gray-800">ID Verification (Optional)</h3>
                    <p className="text-sm text-gray-600 mb-3">You can create an appointment without ID verification, but providing ID helps speed up the check-in process.</p>
                    
                    <div className="space-y-2">
                      <Label htmlFor="idType">ID Type (Optional)</Label>
                      <Select value={idType} onValueChange={(value) => {
                        setIdType(value);
                        setIdTypeError(false); // Clear error when ID type is selected
                      }} disabled={approvalStatus !== "draft"}>
                        <SelectTrigger className="border-gray-300 focus:border-orange-500 focus:ring-orange-500">
                          <SelectValue placeholder="Select ID type (if uploading)" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Driver's License">Driver's License</SelectItem>
                          <SelectItem value="National ID">National ID</SelectItem>
                          <SelectItem value="Passport">Passport</SelectItem>
                          <SelectItem value="SSS ID">SSS ID</SelectItem>
                          <SelectItem value="GSIS ID">GSIS ID</SelectItem>
                          <SelectItem value="Philhealth ID">Philhealth ID</SelectItem>
                          <SelectItem value="Postal ID">Postal ID</SelectItem>
                          <SelectItem value="Voter's ID">Voter's ID</SelectItem>
                          <SelectItem value="Company ID">Company ID</SelectItem>
                          <SelectItem value="Student ID">Student ID</SelectItem>
                          <SelectItem value="Senior Citizen ID">Senior Citizen ID</SelectItem>
                          <SelectItem value="PWD ID">PWD ID</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Error message if trying to upload without selecting ID type */}
                    {idTypeError && (
                      <Alert className="bg-red-50 border-red-200">
                        <AlertCircle className="h-4 w-4 text-red-600" />
                        <AlertDescription className="text-red-800">
                          Please select an ID type before uploading your ID.
                        </AlertDescription>
                      </Alert>
                    )}

                  {idType && (
                    <div className="space-y-2">
                      <Label htmlFor="idFile">Upload {idType} *</Label>
                      <div className="border-2 border-dashed border-orange-300 rounded-lg p-4 text-center hover:border-orange-500 transition-colors">
                        <input
                          type="file"
                          id="idFile"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            // Check if ID type is selected
                            if (!idType) {
                              setIdTypeError(true);
                              e.target.value = ""; // Clear the file input
                              return;
                            }
                            
                            const file = e.target.files?.[0];
                            if (file) {
                              setIdFile(file);
                              const reader = new FileReader();
                              reader.onloadend = () => {
                                setIdFilePreview(reader.result as string);
                                
                                // Simulate OCR/ID scanning - auto-fill info after upload (only if fields are empty)
                                setTimeout(() => {
                                  if (!visitorName) setVisitorName("Juan Dela Cruz");
                                  if (!contactNumber) setContactNumber("+63 912 345 6789");
                                  if (!address) setAddress("123 Main Street, Initao, Misamis Oriental");
                                }, 1000);
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                          disabled={approvalStatus !== "draft"}
                        />
                        <label htmlFor="idFile" className={approvalStatus === "draft" ? "cursor-pointer" : "cursor-not-allowed opacity-50"}>
                          <Upload className="w-8 h-8 text-orange-500 mx-auto mb-2" />
                          <p className="text-sm text-gray-600">
                            {idFile ? `${idFile.name}` : `Click to upload your ${idType}`}
                          </p>
                          <p className="text-xs text-gray-400 mt-1">PNG, JPG, or PDF (Max 5MB)</p>
                        </label>
                      </div>
                      {idFilePreview && (
                        <div className="mt-2 flex justify-center">
                          <img src={idFilePreview} alt="ID Preview" className="max-w-[200px] max-h-[150px] rounded border-2 border-gray-300" />
                        </div>
                      )}
                    </div>
                  )}
                  </div>
                </div>
              </Card>

              {/* Appointment Information */}
              <Card className="bg-white p-6 shadow-lg">
                <h2 className="text-2xl mb-4 text-gray-900">Appointment Information</h2>
                
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="purposeOfVisit">Purpose of Visit *</Label>
                    <Select value={purposeOfVisit} onValueChange={setPurposeOfVisit} disabled={approvalStatus !== "draft"}>
                      <SelectTrigger className="border-gray-300 focus:border-orange-500 focus:ring-orange-500">
                        <SelectValue placeholder="Select purpose of visit" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Parent-Teacher Conference">Parent-Teacher Conference</SelectItem>
                        <SelectItem value="Student Inquiry">Student Inquiry</SelectItem>
                        <SelectItem value="Job Application">Job Application</SelectItem>
                        <SelectItem value="Business Meeting">Business Meeting</SelectItem>
                        <SelectItem value="Guest Speaker">Guest Speaker</SelectItem>
                        <SelectItem value="Vendor/Supplier">Vendor/Supplier</SelectItem>
                        <SelectItem value="Alumni Visit">Alumni Visit</SelectItem>
                        <SelectItem value="Document Pickup">Document Pickup</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {purposeOfVisit === "Other" && (
                    <div className="space-y-2">
                      <Label htmlFor="otherPurpose">Please Specify *</Label>
                      <Textarea
                        id="otherPurpose"
                        placeholder="Describe your purpose of visit"
                        value={otherPurpose}
                        onChange={(e) => setOtherPurpose(e.target.value)}
                        className="border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                        rows={3}
                        disabled={approvalStatus !== "draft"}
                      />
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="personToMeet">Person to Meet (Optional)</Label>
                    <Input
                      id="personToMeet"
                      placeholder="Name of person you're meeting"
                      value={personToMeet}
                      onChange={(e) => setPersonToMeet(e.target.value)}
                      className="border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                      disabled={approvalStatus !== "draft"}
                    />
                  </div>

                  {personToMeet && (
                    <div className="space-y-2">
                      <Label htmlFor="personType">Person Type</Label>
                      <Select value={personType} onValueChange={setPersonType} disabled={approvalStatus !== "draft"}>
                        <SelectTrigger className="border-gray-300 focus:border-orange-500 focus:ring-orange-500">
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Student">Student</SelectItem>
                          <SelectItem value="Employee">Employee</SelectItem>
                          <SelectItem value="Faculty">Faculty</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="officeOrDepartment">Office/Department (Optional)</Label>
                    <Select value={officeOrDepartment} onValueChange={setOfficeOrDepartment} disabled={approvalStatus !== "draft"}>
                      <SelectTrigger className="border-gray-300 focus:border-orange-500 focus:ring-orange-500">
                        <SelectValue placeholder="Select office or department" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Student">Student</SelectItem>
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

                  {/* Date/Time Restrictions Info */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                      <div className="text-xs text-blue-900">
                        <p className="font-semibold mb-1">⏰ Scheduling Restrictions:</p>
                        <ul className="list-disc list-inside space-y-0.5">
                          <li>Cannot schedule appointments for past dates or times</li>
                          <li>Maximum advance booking: 30 days</li>
                          <li>Today's appointments must be in the future</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="visitDate">Date of Visit *</Label>
                      <Input
                        id="visitDate"
                        type="date"
                        value={visitDate}
                        onChange={(e) => handleDateChange(e.target.value)}
                        min={new Date().toISOString().split('T')[0]}
                        max={new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}
                        className={`border-gray-300 focus:border-orange-500 focus:ring-orange-500 ${dateError ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`}
                        disabled={approvalStatus !== "draft"}
                      />
                      {dateError && (
                        <Alert className="bg-red-50 border-red-200 p-2">
                          <AlertCircle className="h-4 w-4 text-red-600" />
                          <AlertDescription className="text-red-800 text-xs ml-2">
                            {dateError}
                          </AlertDescription>
                        </Alert>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="visitTime">Time of Visit *</Label>
                      <Input
                        id="visitTime"
                        type="time"
                        value={visitTime}
                        onChange={(e) => handleTimeChange(e.target.value)}
                        className={`border-gray-300 focus:border-orange-500 focus:ring-orange-500 ${timeError ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`}
                        disabled={approvalStatus !== "draft"}
                      />
                      {timeError && (
                        <Alert className="bg-red-50 border-red-200 p-2">
                          <AlertCircle className="h-4 w-4 text-red-600" />
                          <AlertDescription className="text-red-800 text-xs ml-2">
                            {timeError}
                          </AlertDescription>
                        </Alert>
                      )}
                    </div>
                  </div>
                </div>
              </Card>

              {/* Approval Information */}
              {approvalStatus === "draft" && (
                <Card className="bg-blue-50 border-blue-200 p-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                    <div className="text-sm text-blue-900">
                      <p className="mb-2">
                        <strong>Smart Approval System:</strong> Your pass will be automatically approved if:
                      </p>
                      <ul className="list-disc list-inside space-y-1 text-xs text-green-900">
                        <li>Visit is during regular hours (7 AM - 6 PM)</li>
                        <li>Visit is scheduled within the next day</li>
                        <li>Low-risk purpose (student inquiry, document pickup, etc.)</li>
                      </ul>
                      
                      <p className="mt-3 mb-2">
                        <strong>Manual Approval Required:</strong> Your pass will require security guard review if:
                      </p>
                      <ul className="list-disc list-inside space-y-1 text-xs">
                        <li>Purpose requires pre-approval (Business Meeting, Vendor, Guest Speaker)</li>
                        <li>Visit is scheduled after-hours (before 7 AM or after 6 PM)</li>
                        <li>Visit is scheduled more than 1 day in advance</li>
                        <li>Visiting sensitive departments (President's Office, Finance, HR)</li>
                        <li>Business meetings or guest speaker visits without a contact person</li>
                      </ul>
                      
                      <p className="mt-3 text-xs bg-blue-50 p-2 rounded border border-blue-200">
                        <strong>📧 Notifications:</strong> Whether approved automatically or manually, you'll receive your QR pass and status updates via email and/or SMS. Make sure to provide valid contact information!
                      </p>
                    </div>
                  </div>
                </Card>
              )}

              {/* Submit Buttons */}
              <Card className="bg-white p-6 shadow-lg">
                <div className="flex gap-3">
                  {approvalStatus === "draft" && (
                    <>
                      <Button 
                        className="flex-1 bg-orange-600 hover:bg-orange-700 gap-2"
                        onClick={handleSubmit}
                      >
                        <Check className="w-4 h-4" />
                        Submit Request
                      </Button>
                      <Button 
                        variant="outline" 
                        className="flex-1 border-orange-600 text-orange-600 hover:bg-orange-50 gap-2"
                        onClick={handleReset}
                      >
                        <RotateCcw className="w-4 h-4" />
                        Reset
                      </Button>
                    </>
                  )}

                  {approvalStatus === "approved" && (
                    <>
                      <Button 
                        className="flex-1 bg-green-600 hover:bg-green-700 gap-2"
                        onClick={handlePrint}
                      >
                        <Printer className="w-4 h-4" />
                        Print Visitor Pass
                      </Button>
                      <Button 
                        variant="outline" 
                        className="flex-1 border-gray-600 text-gray-600 hover:bg-gray-50 gap-2"
                        onClick={handleReset}
                      >
                        <RotateCcw className="w-4 h-4" />
                        New Request
                      </Button>
                    </>
                  )}
                </div>
              </Card>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white mt-12 py-6 print:hidden">
        <div className="container mx-auto px-4 text-center text-sm text-gray-600">
          <p>&copy; 2025 Initao College - Security Office</p>
        </div>
      </footer>

      {/* Print Styles */}
      <style>{`
        @media print {
          body {
            background: white !important;
          }
          .print\\:hidden {
            display: none !important;
          }
          header {
            display: none !important;
          }
          footer {
            display: none !important;
          }
          main {
            padding: 0 !important;
          }
          .lg\\:grid-cols-2 {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}