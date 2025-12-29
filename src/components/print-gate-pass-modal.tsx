import { Card } from './ui/card';
import { Button } from './ui/button';
import { X, Printer, AlertTriangle, Clock, User, MapPin, Calendar } from 'lucide-react';
import logo from "figma:asset/3b2e29454b5de3085d58e72a621f9daaf163f265.png";

interface PassData {
  id: string;
  type: 'visitor' | 'employee' | 'office_head';
  name: string;
  purpose: string;
  destination?: string;
  date?: string;
  time?: string;
  exit_date?: string;
  exit_time?: string;
  expected_return_time?: string;
  qr_code_url?: string;
  qr_number?: string;
  approved_by?: string;
  approved_at?: string;
  contact_number?: string;
  department?: string;
  position?: string;
  employee_id?: string;
  visitor_id_type?: string;
  visitor_id_number?: string;
  visit_date?: string;
  appointment_time?: string;
  person_to_visit?: string;
}

interface PrintGatePassModalProps {
  passData: PassData;
  onClose: () => void;
}

export function PrintGatePassModal({ passData, onClose }: PrintGatePassModalProps) {
  const handlePrint = () => {
    window.print();
  };

  const isVisitorPass = passData.type === 'visitor';
  const isEmployeePass = passData.type === 'employee' || passData.type === 'office_head';

  return (
    <>
      <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 print:hidden">
        <Card className="bg-white w-full max-w-3xl max-h-[90vh] overflow-y-auto">
          <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white p-4 flex items-center justify-between print:hidden">
            <div className="flex items-center gap-3">
              <Printer className="w-6 h-6" />
              <div>
                <h2 className="text-xl font-semibold">Print Gate Pass</h2>
                <p className="text-sm opacity-90">Preview before printing</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="text-white hover:bg-orange-600"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* Print Preview Area */}
          <div className="p-8 print:p-0">
            <div className="border-4 border-orange-500 rounded-lg p-8 bg-white print:border-2">
              {/* Header */}
              <div className="flex items-center justify-between mb-6 pb-4 border-b-2 border-orange-200">
                <img src={logo} alt="Initao College Logo" className="w-16 h-16" />
                <div className="text-right">
                  <h1 className="text-2xl font-bold text-orange-600">INITAO COLLEGE</h1>
                  <p className="text-sm text-gray-600">
                    {isVisitorPass ? 'VISITOR PASS' : 'EMPLOYEE GATE PASS'}
                  </p>
                </div>
              </div>

              {/* Pass Details */}
              <div className="space-y-6">
                {/* QR Code Section */}
                {passData.qr_code_url && (
                  <div className="flex justify-center">
                    <div className="text-center">
                      <img 
                        src={passData.qr_code_url} 
                        alt="Gate Pass QR Code" 
                        className="w-48 h-48 border-4 border-orange-300 rounded-lg shadow-lg mx-auto mb-2" 
                      />
                      <p className="text-xs text-gray-600 font-mono bg-gray-100 px-3 py-1 rounded inline-block">
                        {passData.qr_number}
                      </p>
                    </div>
                  </div>
                )}

                {/* Personal Information */}
                <div className="bg-orange-50 rounded-lg p-4">
                  <h3 className="text-sm font-semibold text-orange-800 mb-3 uppercase tracking-wide">
                    {isVisitorPass ? 'Visitor Information' : 'Employee Information'}
                  </h3>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-gray-600 font-semibold">Name:</p>
                      <p className="text-gray-900">{passData.name}</p>
                    </div>
                    {passData.employee_id && (
                      <div>
                        <p className="text-gray-600 font-semibold">Employee ID:</p>
                        <p className="text-gray-900">{passData.employee_id}</p>
                      </div>
                    )}
                    {passData.department && (
                      <div>
                        <p className="text-gray-600 font-semibold">Department:</p>
                        <p className="text-gray-900">{passData.department}</p>
                      </div>
                    )}
                    {passData.position && (
                      <div>
                        <p className="text-gray-600 font-semibold">Position:</p>
                        <p className="text-gray-900">{passData.position}</p>
                      </div>
                    )}
                    {passData.contact_number && (
                      <div>
                        <p className="text-gray-600 font-semibold">Contact:</p>
                        <p className="text-gray-900">{passData.contact_number}</p>
                      </div>
                    )}
                    {passData.visitor_id_type && (
                      <div>
                        <p className="text-gray-600 font-semibold">ID Type:</p>
                        <p className="text-gray-900">{passData.visitor_id_type}</p>
                      </div>
                    )}
                    {passData.visitor_id_number && (
                      <div>
                        <p className="text-gray-600 font-semibold">ID Number:</p>
                        <p className="text-gray-900">{passData.visitor_id_number}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Visit/Gate Pass Details */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="text-sm font-semibold text-gray-800 mb-3 uppercase tracking-wide">
                    {isVisitorPass ? 'Visit Details' : 'Gate Pass Details'}
                  </h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-start gap-2">
                      <User className="w-4 h-4 text-orange-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-gray-600 font-semibold">Purpose:</p>
                        <p className="text-gray-900">{passData.purpose}</p>
                      </div>
                    </div>
                    
                    {passData.person_to_visit && (
                      <div className="flex items-start gap-2">
                        <User className="w-4 h-4 text-orange-600 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-gray-600 font-semibold">Person to Visit:</p>
                          <p className="text-gray-900">{passData.person_to_visit}</p>
                        </div>
                      </div>
                    )}
                    
                    {passData.destination && (
                      <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-orange-600 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-gray-600 font-semibold">Destination:</p>
                          <p className="text-gray-900">{passData.destination}</p>
                        </div>
                      </div>
                    )}
                    
                    {passData.visit_date && (
                      <div className="flex items-start gap-2">
                        <Calendar className="w-4 h-4 text-orange-600 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-gray-600 font-semibold">Visit Date:</p>
                          <p className="text-gray-900">{passData.visit_date}</p>
                        </div>
                      </div>
                    )}
                    
                    {passData.appointment_time && (
                      <div className="flex items-start gap-2">
                        <Clock className="w-4 h-4 text-orange-600 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-gray-600 font-semibold">Appointment Time:</p>
                          <p className="text-gray-900">{passData.appointment_time}</p>
                        </div>
                      </div>
                    )}
                    
                    {passData.exit_date && passData.exit_time && (
                      <div className="flex items-start gap-2">
                        <Calendar className="w-4 h-4 text-orange-600 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-gray-600 font-semibold">Exit Schedule:</p>
                          <p className="text-gray-900">{passData.exit_date} at {passData.exit_time}</p>
                        </div>
                      </div>
                    )}
                    
                    {passData.expected_return_time && (
                      <div className="flex items-start gap-2">
                        <Clock className="w-4 h-4 text-orange-600 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-gray-600 font-semibold">Expected Return:</p>
                          <p className="text-gray-900">{passData.expected_return_time}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Approval Info */}
                {passData.approved_by && (
                  <div className="bg-green-50 rounded-lg p-4">
                    <h3 className="text-sm font-semibold text-green-800 mb-2 uppercase tracking-wide">
                      Approval Information
                    </h3>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-gray-600 font-semibold">Approved By:</p>
                        <p className="text-gray-900">{passData.approved_by}</p>
                      </div>
                      {passData.approved_at && (
                        <div>
                          <p className="text-gray-600 font-semibold">Approved On:</p>
                          <p className="text-gray-900">
                            {new Date(passData.approved_at).toLocaleString()}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Important Notices */}
                <div className="bg-red-50 border-2 border-red-300 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0 mt-1" />
                    <div className="space-y-2">
                      <h3 className="text-sm font-bold text-red-900 uppercase tracking-wide">
                        ⚠️ IMPORTANT NOTICES
                      </h3>
                      <ul className="text-xs text-red-900 space-y-1 list-disc list-inside">
                        {isVisitorPass ? (
                          <>
                            <li>Present this pass and valid ID at the security gate upon entry</li>
                            <li>This pass expires immediately after check-out (time-out)</li>
                            <li>If not used within 12 hours from approval, this pass will automatically expire</li>
                            <li>Keep this pass visible at all times while on campus</li>
                            <li>Report lost or stolen passes to security immediately</li>
                            <li>Comply with all campus rules and security protocols</li>
                          </>
                        ) : (
                          <>
                            <li>Present this pass at the security gate when leaving campus</li>
                            <li>This pass expires immediately after time-in (return from exit)</li>
                            <li>If not used within 12 hours from approval, this pass will automatically expire</li>
                            <li>Return to campus by your expected return time</li>
                            <li>Contact your office head if you need to extend your time</li>
                            <li>This pass is for single use only - request a new pass for future exits</li>
                          </>
                        )}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Expiration Warning */}
                <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-3">
                  <div className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-yellow-700" />
                    <div className="text-xs text-yellow-900">
                      <p className="font-semibold">12-HOUR AUTO-EXPIRATION POLICY</p>
                      <p>
                        This pass will automatically expire {isVisitorPass 
                          ? 'after check-out or if not used within 12 hours from approval'
                          : 'after return time-in or if not used within 12 hours from approval'
                        }.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="text-center pt-4 border-t border-gray-300">
                  <p className="text-xs text-gray-600">
                    Generated on {new Date().toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Initao College Security & Gate Pass Management System
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="p-4 bg-gray-50 flex gap-3 print:hidden">
            <Button
              onClick={handlePrint}
              className="flex-1 bg-orange-600 hover:bg-orange-700 gap-2"
            >
              <Printer className="w-4 h-4" />
              Print Gate Pass
            </Button>
            <Button
              onClick={onClose}
              variant="outline"
              className="flex-1 border-gray-300"
            >
              Close Preview
            </Button>
          </div>
        </Card>
      </div>

      {/* Print-only Styles */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print\\:block {
            display: block !important;
          }
          .print\\:hidden {
            display: none !important;
          }
          .print\\:p-0 {
            padding: 0 !important;
          }
          .print\\:border-2 {
            border-width: 2px !important;
          }
        }
      `}</style>
    </>
  );
}