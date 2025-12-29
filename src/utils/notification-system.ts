// Comprehensive Notification System for Initao College Visitor Pass System
// Handles Email & SMS notifications for all user types

export interface Notification {
  id: string;
  type: 'visitor_approved' | 'visitor_rejected' | 'visitor_entry' | 'visitor_exit' | 
        'employee_approved' | 'employee_rejected' | 'employee_entry' | 'employee_exit' |
        'profile_updated' | 'pass_expiring' | 'pass_expired' |
        'employee_request_pending' | 'office_head_request_pending' | 'visitor_dangerous_items' |
        'employee_exit_confirmed';
  recipient_email: string;
  recipient_phone?: string;
  subject: string;
  message: string;
  timestamp: string;
  read: boolean;
  data?: any;
}

export interface NotificationPreferences {
  email: boolean;
  sms: boolean;
}

class NotificationService {
  private notifications: Notification[] = [];

  constructor() {
    // Load existing notifications from localStorage
    const stored = localStorage.getItem('system_notifications');
    if (stored) {
      this.notifications = JSON.parse(stored);
    }
  }

  private saveNotifications() {
    localStorage.setItem('system_notifications', JSON.stringify(this.notifications));
  }

  private generateId(): string {
    return `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  // Generate a 6-digit OTP
  private generateOTP(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  // Public method to generate OTP for external use
  public generateOTPCode(): string {
    return this.generateOTP();
  }

  // Send notification via email and SMS
  async sendNotification(
    type: Notification['type'],
    recipientEmail: string,
    recipientPhone: string | undefined,
    subject: string,
    message: string,
    data?: any
  ): Promise<void> {
    const notification: Notification = {
      id: this.generateId(),
      type,
      recipient_email: recipientEmail,
      recipient_phone: recipientPhone,
      subject,
      message,
      timestamp: new Date().toISOString(),
      read: false,
      data
    };

    this.notifications.push(notification);
    this.saveNotifications();

    // Trigger storage event to update notification badges in real-time
    window.dispatchEvent(new Event('storage'));

    // In production, this would call actual email/SMS services
    console.log('📧 Email Notification:', {
      to: recipientEmail,
      subject,
      message
    });

    if (recipientPhone) {
      console.log('📱 SMS Notification:', {
        to: recipientPhone,
        message: message.substring(0, 160) // SMS character limit
      });
    }
  }

  // Visitor pass approved
  async notifyVisitorApproved(
    visitorEmail: string,
    visitorPhone: string | undefined,
    visitorName: string,
    qrCodeUrl: string
  ): Promise<void> {
    const subject = '✅ Your Visitor Pass Has Been Approved - Initao College';
    const message = `
Dear ${visitorName},

Great news! Your visitor pass request has been approved by the security team.

Your pass is now ready to use. Please present the QR code when you arrive at Initao College.

⚠️ IMPORTANT: This pass will expire 12 hours after first use or if not used within 12 hours.

Pass Details:
• Status: Approved
• Valid for: 12 hours from first use
• QR Code: Attached

Please arrive during your scheduled appointment time and have your QR code ready for scanning.

Thank you for visiting Initao College!

---
Initao College Security System
This is an automated message. Please do not reply.
    `.trim();

    await this.sendNotification(
      'visitor_approved',
      visitorEmail,
      visitorPhone,
      subject,
      message,
      { qrCodeUrl }
    );
  }

  // Visitor pass rejected
  async notifyVisitorRejected(
    visitorEmail: string,
    visitorPhone: string | undefined,
    visitorName: string,
    reason: string
  ): Promise<void> {
    const subject = '❌ Visitor Pass Request - Action Required - Initao College';
    const message = `
Dear ${visitorName},

We regret to inform you that your visitor pass request requires attention.

Security Review Notes:
${reason}

What to do next:
• Contact the security office for clarification
• Provide additional information if requested
• Submit a new request with corrected details

For assistance, please contact:
📞 Security Office: [Contact Number]
📧 Email: security@initaocollege.edu

We apologize for any inconvenience.

---
Initao College Security System
    `.trim();

    await this.sendNotification(
      'visitor_rejected',
      visitorEmail,
      visitorPhone,
      subject,
      message,
      { reason }
    );
  }

  // Employee gate pass approved
  async notifyEmployeeApproved(
    employeeEmail: string,
    employeePhone: string | undefined,
    employeeName: string,
    approvedBy: string,
    purpose: string,
    qrCodeUrl: string
  ): Promise<void> {
    const subject = '✅ Gate Pass Approved - Initao College';
    const message = `
Dear ${employeeName},

Your gate pass request has been approved by ${approvedBy}.

Purpose: ${purpose}

⚠️ IMPORTANT EXPIRATION NOTICE:
• This pass expires 12 hours after approval if not used
• Once you time-in after leaving, the pass expires immediately
• For single use only

Your QR code is attached. Please present it at the security gate when leaving campus.

Stay safe and return promptly as scheduled.

---
Initao College Gate Pass System
    `.trim();

    await this.sendNotification(
      'employee_approved',
      employeeEmail,
      employeePhone,
      subject,
      message,
      { qrCodeUrl, approvedBy, purpose }
    );
  }

  // Employee gate pass rejected
  async notifyEmployeeRejected(
    employeeEmail: string,
    employeePhone: string | undefined,
    employeeName: string,
    rejectedBy: string,
    reason: string
  ): Promise<void> {
    const subject = '❌ Gate Pass Request Denied - Initao College';
    const message = `
Dear ${employeeName},

Your gate pass request has been reviewed by ${rejectedBy}.

Status: Not Approved

Reason:
${reason}

If you need to discuss this decision or submit additional information, please contact your office head directly.

You may submit a new request with the necessary corrections or documentation.

---
Initao College Gate Pass System
    `.trim();

    await this.sendNotification(
      'employee_rejected',
      employeeEmail,
      employeePhone,
      subject,
      message,
      { rejectedBy, reason }
    );
  }

  // Profile updated notification to admin
  async notifyAdminProfileUpdate(
    userEmail: string,
    userName: string,
    userRole: string,
    changes: { field: string; oldValue: string; newValue: string }[]
  ): Promise<void> {
    const adminEmail = 'admin@initaocollege.edu';
    const subject = `🔔 Profile Updated - ${userName} (${userRole})`;
    
    const changesList = changes
      .map(c => `• ${c.field}: "${c.oldValue}" → "${c.newValue}"`)
      .join('\n');

    const message = `
PROFILE UPDATE NOTIFICATION

User: ${userName}
Role: ${userRole}
Email: ${userEmail}
Timestamp: ${new Date().toLocaleString()}

Changes Made:
${changesList}

Please review these changes in the admin portal.

---
Initao College System - Automated Alert
    `.trim();

    await this.sendNotification(
      'profile_updated',
      adminEmail,
      undefined,
      subject,
      message,
      { userEmail, userName, userRole, changes }
    );
  }

  // Pass expiring soon warning
  async notifyPassExpiring(
    email: string,
    phone: string | undefined,
    name: string,
    passType: 'visitor' | 'employee',
    hoursRemaining: number
  ): Promise<void> {
    const subject = `⚠️ Your ${passType === 'visitor' ? 'Visitor' : 'Gate'} Pass Expires Soon`;
    const message = `
Dear ${name},

This is a reminder that your ${passType} pass will expire in ${hoursRemaining} hour(s).

Please make sure to use your pass before it expires.

${passType === 'visitor' 
  ? 'If you do not check in within the expiration time, you will need to request a new visitor pass.'
  : 'If you do not use your gate pass, you will need to request a new one from your office head.'
}

---
Initao College Pass Management System
    `.trim();

    await this.sendNotification(
      'pass_expiring',
      email,
      phone,
      subject,
      message,
      { passType, hoursRemaining }
    );
  }

  // Pass expired notification
  async notifyPassExpired(
    email: string,
    phone: string | undefined,
    name: string,
    passType: 'visitor' | 'employee',
    reason: 'time_limit' | 'used'
  ): Promise<void> {
    const subject = `🔴 Your ${passType === 'visitor' ? 'Visitor' : 'Gate'} Pass Has Expired`;
    const reasonText = reason === 'used' 
      ? 'it has been used' 
      : 'the 12-hour time limit has been reached';
    
    const message = `
Dear ${name},

Your ${passType} pass has expired because ${reasonText}.

${passType === 'visitor'
  ? 'If you need to visit again, please submit a new visitor pass request.'
  : 'If you need to leave campus again, please submit a new gate pass request to your office head.'
}

Thank you for your understanding.

---
Initao College Pass Management System
    `.trim();

    await this.sendNotification(
      'pass_expired',
      email,
      phone,
      subject,
      message,
      { passType, reason }
    );
  }

  // Guard action notifications
  async notifyVisitorEntry(
    visitorEmail: string,
    visitorPhone: string | undefined,
    visitorName: string,
    timeIn: string
  ): Promise<void> {
    const message = `Welcome to Initao College, ${visitorName}! You checked in at ${timeIn}. Your pass will expire when you check out. Have a great visit!`;
    
    await this.sendNotification(
      'visitor_entry',
      visitorEmail,
      visitorPhone,
      '✓ Check-In Confirmed - Initao College',
      message,
      { timeIn }
    );
  }

  async notifyVisitorExit(
    visitorEmail: string,
    visitorPhone: string | undefined,
    visitorName: string,
    timeOut: string
  ): Promise<void> {
    const message = `Thank you for visiting Initao College, ${visitorName}! You checked out at ${timeOut}. Your pass has now expired. We hope to see you again soon!`;
    
    await this.sendNotification(
      'visitor_exit',
      visitorEmail,
      visitorPhone,
      '✓ Check-Out Confirmed - Initao College',
      message,
      { timeOut }
    );
  }

  // NEW: Send OTP for visitor entry
  async sendVisitorEntryOTP(
    visitorEmail: string,
    visitorPhone: string | undefined,
    visitorName: string,
    timeIn: string,
    otp: string
  ): Promise<void> {
    const subject = '🔐 Entry Confirmation OTP - Initao College';
    const message = `
Welcome to Initao College, ${visitorName}!

Your entry has been recorded at ${timeIn}.

Your One-Time Password (OTP): ${otp}

This OTP confirms your successful check-in at our facility. Please keep this code for your records.

⚠️ Security Note: This OTP is valid for this entry only and should not be shared.

Have a great visit!

---
Initao College Security System
This is an automated message.
    `.trim();
    
    await this.sendNotification(
      'visitor_entry',
      visitorEmail,
      visitorPhone,
      subject,
      message,
      { timeIn, otp }
    );

    console.log(`🔐 OTP Generated for Entry: ${otp}`);
  }

  // NEW: Send OTP for visitor exit
  async sendVisitorExitOTP(
    visitorEmail: string,
    visitorPhone: string | undefined,
    visitorName: string,
    timeOut: string,
    otp: string
  ): Promise<void> {
    const subject = '🔐 Exit Confirmation OTP - Initao College';
    const message = `
Thank you for visiting Initao College, ${visitorName}!

Your exit has been recorded at ${timeOut}.

Your One-Time Password (OTP): ${otp}

This OTP confirms your successful check-out from our facility. Your visitor pass has now expired.

⚠️ Security Note: This OTP is valid for this exit only and should not be shared.

We hope to see you again soon!

---
Initao College Security System
This is an automated message.
    `.trim();
    
    await this.sendNotification(
      'visitor_exit',
      visitorEmail,
      visitorPhone,
      subject,
      message,
      { timeOut, otp }
    );

    console.log(`🔐 OTP Generated for Exit: ${otp}`);
  }

  async notifyEmployeeExit(
    employeeEmail: string,
    employeePhone: string | undefined,
    employeeName: string,
    timeOut: string
  ): Promise<void> {
    const message = `Gate pass recorded, ${employeeName}! You departed at ${timeOut}. Please return safely by your scheduled time. Drive/travel safely!`;
    
    await this.sendNotification(
      'employee_exit',
      employeeEmail,
      employeePhone,
      '✓ Exit Recorded - Initao College',
      message,
      { timeOut }
    );
  }

  async notifyEmployeeEntry(
    employeeEmail: string,
    employeePhone: string | undefined,
    employeeName: string,
    timeIn: string
  ): Promise<void> {
    const message = `Welcome back, ${employeeName}! Return logged at ${timeIn}. Your gate pass has now expired. Thank you for your punctuality!`;
    
    await this.sendNotification(
      'employee_entry',
      employeeEmail,
      employeePhone,
      '✓ Return Confirmed - Initao College',
      message,
      { timeIn }
    );
  }

  // Get notifications for a specific user
  getNotificationsForUser(email: string): Notification[] {
    return this.notifications
      .filter(n => n.recipient_email === email)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  // Get unread count
  getUnreadCount(email: string): number {
    return this.notifications
      .filter(n => n.recipient_email === email && !n.read)
      .length;
  }

  // Mark as read
  markAsRead(notificationId: string): void {
    const notification = this.notifications.find(n => n.id === notificationId);
    if (notification) {
      notification.read = true;
      this.saveNotifications();
    }
  }

  // Mark all as read for a user
  markAllAsRead(email: string): void {
    this.notifications
      .filter(n => n.recipient_email === email)
      .forEach(n => n.read = true);
    this.saveNotifications();
  }

  // NEW: Notify office head when employee submits gate pass request
  async notifyOfficeHeadNewRequest(
    officeHeadEmail: string,
    employeeName: string,
    employeeId: string,
    purpose: string,
    exitDate: string,
    exitTime: string,
    expectedReturn: string
  ): Promise<void> {
    const subject = '🔔 New Gate Pass Request - Initao College';
    const message = `
NEW GATE PASS REQUEST

An employee has submitted a new gate pass request for your approval.

Employee Details:
• Name: ${employeeName}
• Employee ID: ${employeeId}

Request Details:
• Purpose: ${purpose}
• Exit Date: ${exitDate}
• Exit Time: ${exitTime}
• Expected Return: ${expectedReturn}

Please log in to your Office Head Dashboard to review and approve/reject this request.

---
Initao College Gate Pass System
This is an automated notification.
    `.trim();

    await this.sendNotification(
      'employee_request_pending',
      officeHeadEmail,
      undefined,
      subject,
      message,
      { employeeName, employeeId, purpose, exitDate, exitTime, expectedReturn }
    );
  }

  // NEW: Notify admin when office head submits gate pass request
  async notifyAdminOfficeHeadRequest(
    officeHeadName: string,
    officeHeadId: string,
    department: string,
    purpose: string,
    exitDate: string,
    exitTime: string,
    expectedReturn: string
  ): Promise<void> {
    const adminEmail = 'admin@initaocollege.edu';
    const subject = '🔔 Office Head Gate Pass Request - Initao College';
    const message = `
NEW OFFICE HEAD GATE PASS REQUEST

An office head has submitted a gate pass request for your approval.

Office Head Details:
• Name: ${officeHeadName}
• Employee ID: ${officeHeadId}
• Department: ${department}

Request Details:
• Purpose: ${purpose}
• Exit Date: ${exitDate}
• Exit Time: ${exitTime}
• Expected Return: ${expectedReturn}

Please log in to the Admin Dashboard to review and approve/reject this request.

---
Initao College Gate Pass System
This is an automated notification.
    `.trim();

    await this.sendNotification(
      'office_head_request_pending',
      adminEmail,
      undefined,
      subject,
      message,
      { officeHeadName, officeHeadId, department, purpose, exitDate, exitTime, expectedReturn }
    );
  }

  // NEW: Notify security guards about visitor with dangerous items
  async notifyGuardDangerousItems(
    guardEmail: string,
    visitorName: string,
    itemsDescription: string,
    visitPurpose: string,
    visitDate: string,
    visitTime: string
  ): Promise<void> {
    const subject = '⚠️ ALERT: Visitor with Dangerous Items - Initao College';
    const message = `
SECURITY ALERT - MANUAL REVIEW REQUIRED

A visitor has declared bringing dangerous items that require your manual approval.

Visitor Details:
• Name: ${visitorName}
• Visit Date: ${visitDate}
• Visit Time: ${visitTime}
• Purpose: ${visitPurpose}

Dangerous Items Declared:
${itemsDescription}

⚠️ ACTION REQUIRED:
Please review this visitor request in the Security Guard Portal and manually approve or reject after proper verification.

---
Initao College Security System
This is an automated security alert.
    `.trim();

    await this.sendNotification(
      'visitor_dangerous_items',
      guardEmail,
      undefined,
      subject,
      message,
      { visitorName, itemsDescription, visitPurpose, visitDate, visitTime }
    );
  }

  // NEW: Notify office head when employee successfully exits campus
  async notifyOfficeHeadEmployeeExit(
    officeHeadEmail: string,
    employeeName: string,
    employeeId: string,
    purpose: string,
    exitTimestamp: string,
    expectedReturn: string
  ): Promise<void> {
    const subject = '✓ Employee Exit Confirmed - Initao College';
    const message = `
EMPLOYEE EXIT NOTIFICATION

An employee you approved has successfully exited the campus.

Employee Details:
• Name: ${employeeName}
• Employee ID: ${employeeId}

Gate Pass Details:
• Purpose: ${purpose}
• Exit Time: ${exitTimestamp}
• Expected Return: ${expectedReturn}

The employee's exit has been logged in the system. You will receive another notification when they return.

---
Initao College Gate Pass System
This is an automated notification.
    `.trim();

    await this.sendNotification(
      'employee_exit_confirmed',
      officeHeadEmail,
      undefined,
      subject,
      message,
      { employeeName, employeeId, purpose, exitTimestamp, expectedReturn }
    );
  }
}

// Export singleton instance
export const notificationService = new NotificationService();