import { useState, useEffect } from "react";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Switch } from "../ui/switch";
import { Alert, AlertDescription } from "../ui/alert";
import { CheckCircle, AlertCircle, Mail } from "lucide-react";
import { projectId, publicAnonKey } from "../../utils/supabase/info";

interface AutoReportProps {
  adminEmail: string;
}

export function AutoReport({ adminEmail }: AutoReportProps) {
  const [enabled, setEnabled] = useState(false);
  const [frequency, setFrequency] = useState<"daily" | "weekly" | "monthly">("daily");
  const [recipientEmail, setRecipientEmail] = useState(adminEmail);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadAutoReportSettings();
  }, []);

  const loadAutoReportSettings = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-5f5c8038/get-auto-report-settings`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${publicAnonKey}`
          }
        }
      );

      const result = await response.json();
      if (result.success && result.settings) {
        setEnabled(result.settings.enabled);
        setFrequency(result.settings.frequency);
        setRecipientEmail(result.settings.email);
      }
    } catch (err) {
      console.error("Error loading auto-report settings:", err);
    }
  };

  const saveSettings = async () => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-5f5c8038/save-auto-report-settings`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${publicAnonKey}`
          },
          body: JSON.stringify({
            enabled,
            frequency,
            email: recipientEmail
          })
        }
      );

      const result = await response.json();
      if (result.success) {
        setSuccess("Auto-report settings saved successfully!");
      } else {
        setError(result.error || "Failed to save settings");
      }
    } catch (err) {
      console.error("Error saving settings:", err);
      setError("An error occurred while saving settings");
    } finally {
      setLoading(false);
    }
  };

  const sendTestReport = async () => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-5f5c8038/send-test-report`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${publicAnonKey}`
          },
          body: JSON.stringify({ email: recipientEmail })
        }
      );

      const result = await response.json();
      if (result.success) {
        setSuccess("Test report sent successfully! Check your email.");
      } else {
        setError(result.error || "Failed to send test report");
      }
    } catch (err) {
      console.error("Error sending test report:", err);
      setError("An error occurred while sending test report");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="bg-white p-6">
        <div className="mb-6">
          <h2 className="text-2xl text-gray-900">Auto-Report Settings</h2>
          <p className="text-sm text-gray-600">Configure automatic email reports to be sent to the administrator</p>
        </div>

        {success && (
          <Alert className="mb-6 bg-green-50 border-green-200">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">{success}</AlertDescription>
          </Alert>
        )}

        {error && (
          <Alert className="mb-6 bg-red-50 border-red-200">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-800">{error}</AlertDescription>
          </Alert>
        )}

        <div className="space-y-6">
          {/* Enable/Disable */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <Label htmlFor="enabled" className="text-base">Enable Auto-Reports</Label>
              <p className="text-sm text-gray-600">Automatically send reports via email</p>
            </div>
            <Switch
              id="enabled"
              checked={enabled}
              onCheckedChange={setEnabled}
            />
          </div>

          {/* Frequency */}
          <div className="space-y-2">
            <Label>Report Frequency</Label>
            <Select value={frequency} onValueChange={(value: any) => setFrequency(value)} disabled={!enabled}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="daily">Daily (Every morning at 8:00 AM)</SelectItem>
                <SelectItem value="weekly">Weekly (Every Monday at 8:00 AM)</SelectItem>
                <SelectItem value="monthly">Monthly (1st of each month at 8:00 AM)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Recipient Email */}
          <div className="space-y-2">
            <Label>Recipient Email Address</Label>
            <Input
              type="email"
              value={recipientEmail}
              onChange={(e) => setRecipientEmail(e.target.value)}
              placeholder="admin@initao.edu"
              disabled={!enabled}
            />
            <p className="text-xs text-gray-600">Reports will be sent to this email address</p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              onClick={saveSettings}
              disabled={loading}
              className="flex-1 bg-orange-600 hover:bg-orange-700"
            >
              {loading ? "Saving..." : "Save Settings"}
            </Button>
            <Button
              onClick={sendTestReport}
              disabled={loading || !recipientEmail}
              variant="outline"
              className="gap-2"
            >
              <Mail className="w-4 h-4" />
              Send Test Report
            </Button>
          </div>

          {/* Information Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-blue-900 mb-2">What's included in auto-reports?</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Summary of visitor entries</li>
              <li>• Employee gate pass statistics</li>
              <li>• Pending, approved, and rejected requests</li>
              <li>• Department-wise breakdown</li>
              <li>• Trend analysis and comparisons</li>
            </ul>
          </div>

          {enabled && (
            <Alert className="bg-green-50 border-green-200">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                <strong>Auto-reports are enabled.</strong> The next {frequency} report will be sent to {recipientEmail}
              </AlertDescription>
            </Alert>
          )}
        </div>
      </Card>
    </div>
  );
}
