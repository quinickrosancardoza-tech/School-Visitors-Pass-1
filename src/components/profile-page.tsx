import { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Alert, AlertDescription } from './ui/alert';
import { User, Mail, Phone, Camera, Save, X, AlertCircle, CheckCircle } from 'lucide-react';
import { notificationService } from '../utils/notification-system';
import { toast } from 'sonner@2.0.3';

interface ProfileData {
  first_name: string;
  last_name: string;
  position: string;
  email: string;
  contact_number: string;
  employee_id?: string;
  department?: string;
  profile_picture?: string;
}

interface ProfilePageProps {
  userData: ProfileData;
  userRole: 'employee' | 'office_head' | 'guard';
  onClose: () => void;
  onUpdate: (updatedData: Partial<ProfileData>) => void;
}

export function ProfilePage({ userData, userRole, onClose, onUpdate }: ProfilePageProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [email, setEmail] = useState(userData.email);
  const [contactNumber, setContactNumber] = useState(userData.contact_number);
  const [profilePicture, setProfilePicture] = useState(userData.profile_picture || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const roleLabels = {
    employee: 'Employee',
    office_head: 'Office Head',
    guard: 'Security Guard'
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError('Image size must be less than 5MB');
        toast.error('❌ File Too Large', {
          description: 'Please choose an image smaller than 5MB',
          duration: 4000
        });
        return;
      }

      // Validate file type
      if (!file.type.startsWith('image/')) {
        setError('Please select a valid image file');
        toast.error('❌ Invalid File Type', {
          description: 'Please choose an image file (JPG, PNG, GIF)',
          duration: 4000
        });
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePicture(reader.result as string);
        toast.success('✓ Image Selected', {
          description: 'Remember to save changes to update your profile picture',
          duration: 3000
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setProfilePicture('');
    toast.info('Profile picture removed', {
      description: 'Save changes to confirm',
      duration: 2000
    });
  };

  const handleSaveChanges = async () => {
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const changes: { field: string; oldValue: string; newValue: string }[] = [];

      if (email !== userData.email) {
        changes.push({
          field: 'Email',
          oldValue: userData.email,
          newValue: email
        });
      }

      if (contactNumber !== userData.contact_number) {
        changes.push({
          field: 'Contact Number',
          oldValue: userData.contact_number,
          newValue: contactNumber
        });
      }

      if (profilePicture !== (userData.profile_picture || '')) {
        changes.push({
          field: 'Profile Picture',
          oldValue: 'Previous image',
          newValue: 'New image uploaded'
        });
      }

      if (changes.length === 0 && !showPasswordChange) {
        setError('No changes detected');
        setLoading(false);
        return;
      }

      if (showPasswordChange) {
        if (!currentPassword) {
          setError('Please enter your current password');
          setLoading(false);
          return;
        }

        if (newPassword.length < 8) {
          setError('New password must be at least 8 characters');
          setLoading(false);
          return;
        }

        if (newPassword !== confirmPassword) {
          setError('Passwords do not match');
          setLoading(false);
          return;
        }

        changes.push({
          field: 'Password',
          oldValue: '********',
          newValue: '********'
        });
      }

      // Notify admin of profile changes
      if (changes.length > 0) {
        await notificationService.notifyAdminProfileUpdate(
          userData.email,
          `${userData.first_name} ${userData.last_name}`,
          roleLabels[userRole],
          changes
        );
      }

      // Update the employee/guard record in the system if email or contact changes
      if (email !== userData.email || contactNumber !== userData.contact_number) {
        try {
          // Get all employees from localStorage
          const allEmployees = JSON.parse(localStorage.getItem('all_employees') || '[]');
          
          // Find and update the employee
          const updatedEmployees = allEmployees.map((emp: any) => {
            if (emp.email === userData.email) {
              return {
                ...emp,
                email: email,
                contact_number: contactNumber
              };
            }
            return emp;
          });
          
          // Save back to localStorage
          localStorage.setItem('all_employees', JSON.stringify(updatedEmployees));
          
          // Also update gate pass requests that reference this employee
          const allRequests = JSON.parse(localStorage.getItem('gate_pass_requests') || '[]');
          const updatedRequests = allRequests.map((req: any) => {
            if (req.employee_email === userData.email) {
              return {
                ...req,
                employee_email: email,
                contact_number: contactNumber
              };
            }
            return req;
          });
          localStorage.setItem('gate_pass_requests', JSON.stringify(updatedRequests));
          
        } catch (err) {
          console.error('Error updating employee records:', err);
          // Don't fail the whole operation if this fails
        }
      }

      // Update profile data
      const updatedData: Partial<ProfileData> = {
        email,
        contact_number: contactNumber,
        profile_picture: profilePicture
      };

      onUpdate(updatedData);

      setSuccess('Profile updated successfully! Admin has been notified.');
      toast.success('✅ Profile Updated', {
        description: 'Your changes have been saved and admin has been notified.',
        duration: 5000
      });

      setIsEditing(false);
      setShowPasswordChange(false);
      setNewPassword('');
      setConfirmPassword('');
      setCurrentPassword('');

      // Auto-close after 2 seconds
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (err) {
      console.error('Error updating profile:', err);
      setError('Failed to update profile. Please try again.');
      toast.error('❌ Update Failed', {
        description: 'Could not save your changes. Please try again.',
        duration: 4000
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setEmail(userData.email);
    setContactNumber(userData.contact_number);
    setProfilePicture(userData.profile_picture || '');
    setIsEditing(false);
    setShowPasswordChange(false);
    setNewPassword('');
    setConfirmPassword('');
    setCurrentPassword('');
    setError('');
    setSuccess('');
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold">My Profile</h2>
              <p className="text-sm opacity-90 mt-1">{roleLabels[userRole]}</p>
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
        </div>

        <div className="p-6 space-y-6">
          {error && (
            <Alert className="bg-red-50 border-red-200">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800">{error}</AlertDescription>
            </Alert>
          )}

          {success && (
            <Alert className="bg-green-50 border-green-200">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">{success}</AlertDescription>
            </Alert>
          )}

          {/* Profile Picture */}
          <div className="flex flex-col items-center">
            <div className="relative">
              <div className="w-32 h-32 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center overflow-hidden border-4 border-orange-100">
                {profilePicture ? (
                  <img src={profilePicture} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-16 h-16 text-white" />
                )}
              </div>
              {isEditing && (
                <label className="absolute bottom-0 right-0 bg-orange-600 text-white p-2 rounded-full cursor-pointer hover:bg-orange-700 shadow-lg">
                  <Camera className="w-4 h-4" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              )}
              {isEditing && profilePicture && (
                <button
                  className="absolute top-0 left-0 bg-red-600 text-white p-2 rounded-full cursor-pointer hover:bg-red-700 shadow-lg"
                  onClick={handleRemoveImage}
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <p className="text-xs text-gray-500 mt-3 text-center">
              {isEditing ? 'Click camera icon to change photo' : 'Profile Picture'}
            </p>
          </div>

          {/* Non-editable Fields */}
          <div className="space-y-4 bg-gray-50 p-4 rounded-lg">
            <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Personal Information</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-xs text-gray-600">First Name</Label>
                <Input
                  value={userData.first_name}
                  disabled
                  className="bg-white border-gray-300"
                />
                <p className="text-xs text-gray-500 mt-1">Cannot be changed</p>
              </div>
              <div>
                <Label className="text-xs text-gray-600">Last Name</Label>
                <Input
                  value={userData.last_name}
                  disabled
                  className="bg-white border-gray-300"
                />
                <p className="text-xs text-gray-500 mt-1">Cannot be changed</p>
              </div>
            </div>

            <div>
              <Label className="text-xs text-gray-600">Position</Label>
              <Input
                value={userData.position}
                disabled
                className="bg-white border-gray-300"
              />
              <p className="text-xs text-gray-500 mt-1">Cannot be changed</p>
            </div>

            {userData.employee_id && (
              <div>
                <Label className="text-xs text-gray-600">Employee ID</Label>
                <Input
                  value={userData.employee_id}
                  disabled
                  className="bg-white border-gray-300"
                />
              </div>
            )}

            {userData.department && (
              <div>
                <Label className="text-xs text-gray-600">Department</Label>
                <Input
                  value={userData.department}
                  disabled
                  className="bg-white border-gray-300"
                />
              </div>
            )}
          </div>

          {/* Editable Fields */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Contact Information</h3>
            
            <div>
              <Label>Email Address</Label>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-gray-400" />
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={!isEditing}
                  className={isEditing ? 'border-orange-300 focus:border-orange-500' : 'bg-gray-50'}
                />
              </div>
            </div>

            <div>
              <Label>Contact Number</Label>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-gray-400" />
                <Input
                  type="tel"
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                  disabled={!isEditing}
                  className={isEditing ? 'border-orange-300 focus:border-orange-500' : 'bg-gray-50'}
                />
              </div>
            </div>
          </div>

          {/* Password Change Section */}
          {isEditing && (
            <div className="space-y-4 border-t pt-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Change Password</h3>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setShowPasswordChange(!showPasswordChange)}
                  className="text-orange-600 hover:text-orange-700"
                >
                  {showPasswordChange ? 'Cancel' : 'Change Password'}
                </Button>
              </div>

              {showPasswordChange && (
                <div className="space-y-3 bg-orange-50 p-4 rounded-lg">
                  <div>
                    <Label className="text-sm">Current Password</Label>
                    <Input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Enter current password"
                      className="border-orange-300 focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <Label className="text-sm">New Password</Label>
                    <Input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new password (min. 8 characters)"
                      className="border-orange-300 focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <Label className="text-sm">Confirm New Password</Label>
                    <Input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      className="border-orange-300 focus:border-orange-500"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            {!isEditing ? (
              <Button
                onClick={() => setIsEditing(true)}
                className="flex-1 bg-orange-600 hover:bg-orange-700 gap-2"
              >
                <User className="w-4 h-4" />
                Edit Profile
              </Button>
            ) : (
              <>
                <Button
                  onClick={handleSaveChanges}
                  disabled={loading}
                  className="flex-1 bg-green-600 hover:bg-green-700 gap-2"
                >
                  <Save className="w-4 h-4" />
                  {loading ? 'Saving...' : 'Save Changes'}
                </Button>
                <Button
                  onClick={handleCancel}
                  variant="outline"
                  className="flex-1 border-gray-300 hover:bg-gray-50"
                >
                  Cancel
                </Button>
              </>
            )}
          </div>

          <p className="text-xs text-center text-gray-500 mt-4">
            ℹ️ Name and position cannot be changed. For updates, contact the admin.
            <br />
            All changes will be logged and admin will be notified.
          </p>
        </div>
      </Card>
    </div>
  );
}