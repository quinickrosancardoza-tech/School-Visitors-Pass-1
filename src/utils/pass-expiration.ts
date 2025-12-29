// Pass Expiration Management System
// Handles expiration based on user's expected time

import { notificationService } from './notification-system';

export interface PassExpirationData {
  id: string;
  type: 'visitor' | 'employee' | 'office_head';
  approved_at: string;
  expected_end_time?: string; // Expected departure/return time
  first_use_at?: string;
  expired_at?: string;
  expiration_reason?: 'time_limit' | 'used' | 'manual';
  is_expired: boolean;
  user_email: string;
  user_phone?: string;
  user_name: string;
}

const EXPIRATION_HOURS = 12;
const EXPIRATION_MS = EXPIRATION_HOURS * 60 * 60 * 1000;

class PassExpirationService {
  private checkInterval: NodeJS.Timeout | null = null;

  constructor() {
    // Start monitoring on initialization
    this.startMonitoring();
  }

  // Start monitoring passes for expiration
  startMonitoring() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
    }

    // Check every 5 minutes
    this.checkInterval = setInterval(() => {
      this.checkAllPasses();
    }, 5 * 60 * 1000);

    // Also check immediately
    this.checkAllPasses();
  }

  // Stop monitoring
  stopMonitoring() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
  }

  // Check if a pass is expired
  isPassExpired(pass: PassExpirationData): { expired: boolean; reason?: string; hoursRemaining?: number; minutesRemaining?: number } {
    if (pass.is_expired) {
      return { expired: true, reason: pass.expiration_reason };
    }

    const now = new Date().getTime();
    const approvedAt = new Date(pass.approved_at).getTime();

    // Check if first use happened (pass was already used)
    if (pass.first_use_at) {
      // For visitors: expires after time-out (when first_use_at is set, it means they checked out)
      // For employees: expires after time-in return (when first_use_at is set, it means they returned)
      return { expired: true, reason: 'used' };
    }

    // PRIORITY 1: Check if expected_end_time is provided
    if (pass.expected_end_time) {
      try {
        // Parse expected_end_time which could be:
        // - Just time (HH:MM) - use with approval date
        // - Date and time (ISO string or Date string)
        let expectedEndDateTime: Date;
        
        if (pass.expected_end_time.includes('T') || pass.expected_end_time.includes(' ')) {
          // Full datetime string
          expectedEndDateTime = new Date(pass.expected_end_time);
        } else if (pass.expected_end_time.includes(':')) {
          // Just time (HH:MM), combine with approval date
          const approvalDate = new Date(pass.approved_at);
          const [hours, minutes] = pass.expected_end_time.split(':').map(Number);
          expectedEndDateTime = new Date(approvalDate);
          expectedEndDateTime.setHours(hours, minutes, 0, 0);
          
          // If the expected time is earlier than approval time, assume it's for the next day
          if (expectedEndDateTime.getTime() < approvedAt) {
            expectedEndDateTime.setDate(expectedEndDateTime.getDate() + 1);
          }
        } else {
          // Invalid format, fall through to 12-hour limit
          throw new Error('Invalid expected_end_time format');
        }

        const expectedEndTime = expectedEndDateTime.getTime();
        
        // Check if current time has passed the expected end time
        if (now >= expectedEndTime) {
          return { expired: true, reason: 'time_limit' };
        }

        // Calculate time remaining
        const timeRemaining = expectedEndTime - now;
        const hoursRemaining = Math.ceil(timeRemaining / (60 * 60 * 1000));
        const minutesRemaining = Math.ceil(timeRemaining / (60 * 1000));

        return { expired: false, hoursRemaining, minutesRemaining };
      } catch (err) {
        console.error('Error parsing expected_end_time:', err);
        // Fall through to 12-hour limit check
      }
    }

    // PRIORITY 2: Fallback to 12-hour time limit from approval
    const timeSinceApproval = now - approvedAt;
    if (timeSinceApproval >= EXPIRATION_MS) {
      return { expired: true, reason: 'time_limit' };
    }

    // Calculate hours remaining for 12-hour limit
    const hoursRemaining = Math.ceil((EXPIRATION_MS - timeSinceApproval) / (60 * 60 * 1000));
    const minutesRemaining = Math.ceil((EXPIRATION_MS - timeSinceApproval) / (60 * 1000));

    return { expired: false, hoursRemaining, minutesRemaining };
  }

  // Get expiration status with detailed info
  getExpirationStatus(pass: PassExpirationData): {
    status: 'active' | 'expiring_soon' | 'expired';
    message: string;
    hoursRemaining?: number;
    minutesRemaining?: number;
    expiredReason?: string;
  } {
    const { expired, reason, hoursRemaining, minutesRemaining } = this.isPassExpired(pass);

    if (expired) {
      let reasonText;
      if (reason === 'used') {
        reasonText = pass.type === 'visitor' ? 'after check-out' : 'after return';
      } else if (pass.expected_end_time) {
        reasonText = `after expected ${pass.type === 'visitor' ? 'departure' : 'return'} time`;
      } else {
        reasonText = 'due to 12-hour time limit';
      }

      return {
        status: 'expired',
        message: `This pass has expired ${reasonText}`,
        expiredReason: reason
      };
    }

    // If expiring soon (less than or equal to 2 hours)
    if (hoursRemaining !== undefined && hoursRemaining <= 2) {
      const timeDesc = hoursRemaining === 0 && minutesRemaining 
        ? `${minutesRemaining} minute${minutesRemaining !== 1 ? 's' : ''}`
        : `${hoursRemaining} hour${hoursRemaining !== 1 ? 's' : ''}`;
      
      const expiryType = pass.expected_end_time 
        ? `at expected ${pass.type === 'visitor' ? 'departure' : 'return'} time`
        : 'due to time limit';
      
      return {
        status: 'expiring_soon',
        message: `This pass will expire in ${timeDesc} ${expiryType}`,
        hoursRemaining,
        minutesRemaining
      };
    }

    const validityType = pass.expected_end_time
      ? `until ${pass.type === 'visitor' ? 'departure' : 'return'} time`
      : 'from approval';

    return {
      status: 'active',
      message: `This pass is valid for ${hoursRemaining} more hours ${validityType}`,
      hoursRemaining,
      minutesRemaining
    };
  }

  // Mark pass as used (triggers immediate expiration)
  async markPassAsUsed(
    passId: string,
    passType: 'visitor' | 'employee' | 'office_head',
    action: 'entry' | 'exit'
  ): Promise<void> {
    try {
      // Update visitor passes
      if (passType === 'visitor') {
        const visitorPasses = JSON.parse(localStorage.getItem('visitor_passes') || '[]');
        const updatedPasses = visitorPasses.map((pass: any) => {
          if (pass.id === passId) {
            // For visitors: expire on time-out (exit)
            if (action === 'exit' && !pass.is_expired) {
              return {
                ...pass,
                first_use_at: new Date().toISOString(),
                is_expired: true,
                expired_at: new Date().toISOString(),
                expiration_reason: 'used'
              };
            }
          }
          return pass;
        });
        localStorage.setItem('visitor_passes', JSON.stringify(updatedPasses));

        // Send expiration notification
        const expiredPass = updatedPasses.find((p: any) => p.id === passId && p.is_expired);
        if (expiredPass && action === 'exit') {
          await notificationService.notifyPassExpired(
            expiredPass.email,
            expiredPass.contact_number,
            expiredPass.full_name,
            'visitor',
            'used'
          );
        }
      }

      // Update employee/office head passes
      if (passType === 'employee' || passType === 'office_head') {
        const gatePassRequests = JSON.parse(localStorage.getItem('gate_pass_requests') || '[]');
        const updatedRequests = gatePassRequests.map((pass: any) => {
          if (pass.id === passId) {
            // For employees: expire on time-in after exit (entry after they left)
            if (action === 'entry' && !pass.is_expired) {
              return {
                ...pass,
                first_use_at: new Date().toISOString(),
                is_expired: true,
                expired_at: new Date().toISOString(),
                expiration_reason: 'used'
              };
            }
          }
          return pass;
        });
        localStorage.setItem('gate_pass_requests', JSON.stringify(updatedRequests));

        // Send expiration notification
        const expiredPass = updatedRequests.find((p: any) => p.id === passId && p.is_expired);
        if (expiredPass && action === 'entry') {
          await notificationService.notifyPassExpired(
            expiredPass.employee_email,
            expiredPass.contact_number,
            expiredPass.employee_name,
            'employee',
            'used'
          );
        }
      }
    } catch (err) {
      console.error('Error marking pass as used:', err);
    }
  }

  // Check all passes for expiration
  async checkAllPasses(): Promise<void> {
    try {
      // Check visitor passes
      const visitorPasses = JSON.parse(localStorage.getItem('visitor_passes') || '[]');
      let visitorPassesUpdated = false;

      const updatedVisitorPasses = await Promise.all(
        visitorPasses.map(async (pass: any) => {
          if (pass.status === 'approved' && !pass.is_expired && pass.approved_at) {
            const expirationData: PassExpirationData = {
              id: pass.id,
              type: 'visitor',
              approved_at: pass.approved_at,
              first_use_at: pass.first_use_at,
              expired_at: pass.expired_at,
              expiration_reason: pass.expiration_reason,
              is_expired: pass.is_expired || false,
              user_email: pass.email,
              user_phone: pass.contact_number,
              user_name: pass.full_name
            };

            const { expired, reason, hoursRemaining } = this.isPassExpired(expirationData);

            // Send warning if expiring soon (1 hour remaining)
            if (!expired && hoursRemaining === 1 && !pass.expiration_warning_sent) {
              await notificationService.notifyPassExpiring(
                pass.email,
                pass.contact_number,
                pass.full_name,
                'visitor',
                hoursRemaining
              );
              visitorPassesUpdated = true;
              return { ...pass, expiration_warning_sent: true };
            }

            // Expire if needed
            if (expired && !pass.is_expired) {
              await notificationService.notifyPassExpired(
                pass.email,
                pass.contact_number,
                pass.full_name,
                'visitor',
                reason as 'time_limit' | 'used'
              );
              visitorPassesUpdated = true;
              return {
                ...pass,
                is_expired: true,
                expired_at: new Date().toISOString(),
                expiration_reason: reason
              };
            }
          }
          return pass;
        })
      );

      if (visitorPassesUpdated) {
        localStorage.setItem('visitor_passes', JSON.stringify(updatedVisitorPasses));
      }

      // Check employee/office head gate passes
      const gatePassRequests = JSON.parse(localStorage.getItem('gate_pass_requests') || '[]');
      let gatePassesUpdated = false;

      const updatedGatePasses = await Promise.all(
        gatePassRequests.map(async (pass: any) => {
          if (pass.status === 'approved' && !pass.is_expired && pass.approved_at) {
            const expirationData: PassExpirationData = {
              id: pass.id,
              type: pass.is_office_head ? 'office_head' : 'employee',
              approved_at: pass.approved_at,
              expected_end_time: pass.expected_return_time, // Use expected_return_time from the pass
              first_use_at: pass.first_use_at,
              expired_at: pass.expired_at,
              expiration_reason: pass.expiration_reason,
              is_expired: pass.is_expired || false,
              user_email: pass.employee_email,
              user_phone: pass.contact_number,
              user_name: pass.employee_name
            };

            const { expired, reason, hoursRemaining } = this.isPassExpired(expirationData);

            // Send warning if expiring soon (1 hour remaining)
            if (!expired && hoursRemaining === 1 && !pass.expiration_warning_sent) {
              await notificationService.notifyPassExpiring(
                pass.employee_email,
                pass.contact_number,
                pass.employee_name,
                'employee',
                hoursRemaining
              );
              gatePassesUpdated = true;
              return { ...pass, expiration_warning_sent: true };
            }

            // Expire if needed
            if (expired && !pass.is_expired) {
              await notificationService.notifyPassExpired(
                pass.employee_email,
                pass.contact_number,
                pass.employee_name,
                'employee',
                reason as 'time_limit' | 'used'
              );
              gatePassesUpdated = true;
              return {
                ...pass,
                is_expired: true,
                expired_at: new Date().toISOString(),
                expiration_reason: reason
              };
            }
          }
          return pass;
        })
      );

      if (gatePassesUpdated) {
        localStorage.setItem('gate_pass_requests', JSON.stringify(updatedGatePasses));
      }
    } catch (err) {
      console.error('Error checking passes for expiration:', err);
    }
  }

  // Manual expiration (e.g., by admin or security)
  async expirePass(
    passId: string,
    passType: 'visitor' | 'employee' | 'office_head',
    reason: string = 'Manual expiration by admin'
  ): Promise<void> {
    try {
      if (passType === 'visitor') {
        const visitorPasses = JSON.parse(localStorage.getItem('visitor_passes') || '[]');
        const updatedPasses = visitorPasses.map((pass: any) => {
          if (pass.id === passId && !pass.is_expired) {
            return {
              ...pass,
              is_expired: true,
              expired_at: new Date().toISOString(),
              expiration_reason: 'manual',
              manual_expiration_reason: reason
            };
          }
          return pass;
        });
        localStorage.setItem('visitor_passes', JSON.stringify(updatedPasses));
      } else {
        const gatePassRequests = JSON.parse(localStorage.getItem('gate_pass_requests') || '[]');
        const updatedRequests = gatePassRequests.map((pass: any) => {
          if (pass.id === passId && !pass.is_expired) {
            return {
              ...pass,
              is_expired: true,
              expired_at: new Date().toISOString(),
              expiration_reason: 'manual',
              manual_expiration_reason: reason
            };
          }
          return pass;
        });
        localStorage.setItem('gate_pass_requests', JSON.stringify(updatedRequests));
      }
    } catch (err) {
      console.error('Error expiring pass manually:', err);
    }
  }
}

// Export singleton instance
export const passExpirationService = new PassExpirationService();