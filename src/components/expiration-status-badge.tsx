import { Clock, AlertTriangle, XCircle } from 'lucide-react';
import { Badge } from './ui/badge';
import { passExpirationService, PassExpirationData } from '../utils/pass-expiration';

interface ExpirationStatusBadgeProps {
  pass: PassExpirationData;
  showDetails?: boolean;
}

export function ExpirationStatusBadge({ pass, showDetails = false }: ExpirationStatusBadgeProps) {
  const status = passExpirationService.getExpirationStatus(pass);

  const getStatusStyles = () => {
    switch (status.status) {
      case 'expired':
        return {
          badge: 'bg-red-100 text-red-800 border-red-300',
          icon: <XCircle className="w-4 h-4" />,
          text: 'text-red-900',
          bg: 'bg-red-50 border-red-200'
        };
      case 'expiring_soon':
        return {
          badge: 'bg-yellow-100 text-yellow-800 border-yellow-300',
          icon: <AlertTriangle className="w-4 h-4" />,
          text: 'text-yellow-900',
          bg: 'bg-yellow-50 border-yellow-200'
        };
      default:
        return {
          badge: 'bg-green-100 text-green-800 border-green-300',
          icon: <Clock className="w-4 h-4" />,
          text: 'text-green-900',
          bg: 'bg-green-50 border-green-200'
        };
    }
  };

  const styles = getStatusStyles();

  if (!showDetails) {
    return (
      <Badge className={`px-3 py-1 flex items-center gap-1 ${styles.badge}`}>
        {styles.icon}
        {status.status === 'expired' ? 'EXPIRED' : 
         status.status === 'expiring_soon' ? 'EXPIRING SOON' : 
         'ACTIVE'}
      </Badge>
    );
  }

  return (
    <div className={`border rounded-lg p-3 ${styles.bg}`}>
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 mt-0.5">
          {styles.icon}
        </div>
        <div className={`flex-1 text-sm ${styles.text}`}>
          <p className="font-semibold mb-1">
            {status.status === 'expired' ? '🔴 Pass Expired' :
             status.status === 'expiring_soon' ? '⚠️ Pass Expiring Soon' :
             '✓ Pass Active'}
          </p>
          <p>{status.message}</p>
          
          {status.status === 'expired' && status.expiredReason && (
            <p className="text-xs mt-2 opacity-80">
              Reason: {status.expiredReason === 'used' 
                ? (pass.type === 'visitor' ? 'Used (checked out)' : 'Used (returned to campus)')
                : 'Unused for 12 hours'}
            </p>
          )}
          
          {status.status === 'expiring_soon' && (
            <p className="text-xs mt-2 opacity-80">
              ⏰ Use your pass soon or it will expire automatically
            </p>
          )}
          
          {status.status === 'active' && (
            <p className="text-xs mt-2 opacity-80">
              {pass.type === 'visitor' 
                ? 'Pass will expire after check-out or 12 hours from approval'
                : 'Pass will expire after return time-in or 12 hours from approval'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
