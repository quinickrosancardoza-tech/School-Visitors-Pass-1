import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js@2";
import * as kv from "./kv_store.tsx";
const app = new Hono();

// Initialize Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
);

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-5f5c8038/health", (c) => {
  return c.json({ status: "ok" });
});

// Employee signup endpoint
app.post("/make-server-5f5c8038/signup", async (c) => {
  try {
    const body = await c.req.json();
    const { 
      email, 
      password, 
      first_name, 
      last_name, 
      employee_id, 
      department, 
      position, 
      contact_number,
      is_office_head 
    } = body;

    if (!email || !password || !first_name || !last_name || !employee_id || !department || !position || !contact_number) {
      return c.json({ error: "All fields are required" }, 400);
    }

    // Create user in Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { 
        first_name, 
        last_name, 
        employee_id, 
        department, 
        position, 
        contact_number,
        is_office_head: is_office_head || false
      },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    });

    if (authError) {
      console.error("Auth error during signup:", authError);
      
      // Handle specific error codes
      if (authError.code === "email_exists") {
        return c.json({ error: "An employee account with this email address already exists" }, 422);
      }
      
      return c.json({ error: authError.message }, 400);
    }

    // Store employee details in KV store instead of database table
    const employeeData = {
      email,
      first_name,
      last_name,
      employee_id,
      department,
      position,
      contact_number,
      is_office_head: is_office_head || false,
      user_id: authData.user.id,
      created_at: new Date().toISOString()
    };

    await kv.set(`employee:${authData.user.id}`, employeeData);

    // Also store by email for easy lookup
    await kv.set(`employee_by_email:${email}`, employeeData);

    // Also store by employee_id for easy lookup
    await kv.set(`employee_by_id:${employee_id}`, employeeData);

    return c.json({
      success: true,
      message: "Employee account created successfully"
    });
  } catch (error) {
    console.error("Signup error:", error);
    return c.json({ error: "Internal server error during signup" }, 500);
  }
});

// Get employee details by email
app.post("/make-server-5f5c8038/get-employee", async (c) => {
  try {
    const body = await c.req.json();
    const { email } = body;

    if (!email) {
      return c.json({ error: "Email is required" }, 400);
    }

    // Fetch employee from KV store
    const employee = await kv.get(`employee_by_email:${email}`);

    if (!employee) {
      console.error("Employee not found for email:", email);
      return c.json({ 
        error: "Employee record not found. This account may have been created before the system update. Please contact the administrator to re-create your account with the new registration form." 
      }, 404);
    }

    return c.json({
      success: true,
      employee
    });
  } catch (error) {
    console.error("Get employee error:", error);
    return c.json({ error: "Internal server error while fetching employee data" }, 500);
  }
});

// Generate QR code for approved gate pass
app.post("/make-server-5f5c8038/generate-qr", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken) {
      return c.json({ error: "Unauthorized - No access token provided" }, 401);
    }

    // Verify user is authenticated
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (authError || !user) {
      console.error("Authorization error while generating QR code:", authError);
      return c.json({ error: "Unauthorized - Invalid access token" }, 401);
    }

    const body = await c.req.json();
    const { requestId } = body;

    if (!requestId) {
      return c.json({ error: "Request ID is required" }, 400);
    }

    // Get gate pass request from KV store
    const request = await kv.get(`gate_pass:${requestId}`);

    if (!request) {
      console.error("Error fetching gate pass request: Not found");
      return c.json({ error: "Gate pass request not found" }, 404);
    }

    // Generate QR code data
    const qrData = JSON.stringify({
      id: request.id,
      employeeName: request.employee_name,
      department: request.department,
      purpose: request.purpose,
      destination: request.destination,
      exitDate: request.exit_date,
      exitTime: request.exit_time,
      expectedReturn: request.expected_return_time,
      approvedAt: request.approved_at
    });

    // Import QRCode library dynamically
    const QRCode = (await import("npm:qrcode@1.5.3")).default;
    
    const qrCodeUrl = await QRCode.toDataURL(qrData, {
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });

    // Update request with QR code in KV store
    request.qr_code_url = qrCodeUrl;
    await kv.set(`gate_pass:${requestId}`, request);

    return c.json({
      success: true,
      qr_code_url: qrCodeUrl
    });
  } catch (error) {
    console.error("QR generation error:", error);
    return c.json({ error: "Internal server error during QR generation" }, 500);
  }
});

// Submit gate pass request
app.post("/make-server-5f5c8038/submit-gate-pass", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken) {
      return c.json({ error: "Unauthorized - No access token provided" }, 401);
    }

    // Verify user is authenticated
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (authError || !user) {
      console.error("Authorization error while submitting gate pass:", authError);
      return c.json({ error: "Unauthorized - Invalid access token" }, 401);
    }

    const body = await c.req.json();
    const {
      employee_email,
      employee_name,
      employee_id,
      department,
      position,
      contact_number,
      purpose,
      destination,
      exit_date,
      exit_time,
      expected_return_time
    } = body;

    if (!employee_email || !employee_name || !employee_id || !department || !position || !contact_number || !purpose || !destination || !exit_date || !exit_time || !expected_return_time) {
      return c.json({ error: "All fields are required" }, 400);
    }

    // Generate unique ID
    const requestId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const requestData = {
      id: requestId,
      employee_email,
      employee_name,
      employee_id,
      department,
      position,
      contact_number,
      purpose,
      destination,
      exit_date,
      exit_time,
      expected_return_time,
      status: "pending",
      created_at: new Date().toISOString(),
    };

    // Store in KV store
    await kv.set(`gate_pass:${requestId}`, requestData);
    
    // Also store in user's request list for easy retrieval
    const userRequestsKey = `gate_pass_list:${employee_email}`;
    const existingRequests = (await kv.get(userRequestsKey)) || [];
    existingRequests.push(requestId);
    await kv.set(userRequestsKey, existingRequests);

    return c.json({
      success: true,
      message: "Gate pass request submitted successfully",
      request: requestData
    });
  } catch (error) {
    console.error("Submit gate pass error:", error);
    return c.json({ error: "Internal server error while submitting gate pass request" }, 500);
  }
});

// Get gate pass requests for an employee
app.post("/make-server-5f5c8038/get-gate-pass-requests", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken) {
      return c.json({ error: "Unauthorized - No access token provided" }, 401);
    }

    // Verify user is authenticated
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (authError || !user) {
      console.error("Authorization error while fetching gate pass requests:", authError);
      return c.json({ error: "Unauthorized - Invalid access token" }, 401);
    }

    const body = await c.req.json();
    const { employee_email } = body;

    if (!employee_email) {
      return c.json({ error: "Employee email is required" }, 400);
    }

    // Get list of request IDs for this user
    const userRequestsKey = `gate_pass_list:${employee_email}`;
    const requestIds = (await kv.get(userRequestsKey)) || [];

    if (requestIds.length === 0) {
      return c.json({
        success: true,
        requests: []
      });
    }

    // Fetch all requests
    const requests = [];
    for (const requestId of requestIds) {
      const request = await kv.get(`gate_pass:${requestId}`);
      if (request) {
        requests.push(request);
      }
    }

    // Sort by created_at descending
    requests.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    return c.json({
      success: true,
      requests
    });
  } catch (error) {
    console.error("Get gate pass requests error:", error);
    return c.json({ error: "Internal server error while fetching gate pass requests" }, 500);
  }
});

// Get all gate pass requests for a department (Office Head)
app.post("/make-server-5f5c8038/get-all-gate-pass-requests", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken) {
      return c.json({ error: "Unauthorized - No access token provided" }, 401);
    }

    // Verify user is authenticated
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (authError || !user) {
      console.error("Authorization error while fetching all gate pass requests:", authError);
      return c.json({ error: "Unauthorized - Invalid access token" }, 401);
    }

    const body = await c.req.json();
    const { department } = body;

    if (!department) {
      return c.json({ error: "Department is required" }, 400);
    }

    // Get all gate pass requests
    const allRequests = await kv.getByPrefix("gate_pass:");
    
    // Filter by department
    const departmentRequests = allRequests.filter((req: any) => req.department === department);

    // Sort by created_at descending
    departmentRequests.sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    return c.json({
      success: true,
      requests: departmentRequests
    });
  } catch (error) {
    console.error("Get all gate pass requests error:", error);
    return c.json({ error: "Internal server error while fetching all gate pass requests" }, 500);
  }
});

// Process gate pass request (Approve/Reject)
app.post("/make-server-5f5c8038/process-gate-pass", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken) {
      return c.json({ error: "Unauthorized - No access token provided" }, 401);
    }

    // Verify user is authenticated
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (authError || !user) {
      console.error("Authorization error while processing gate pass:", authError);
      return c.json({ error: "Unauthorized - Invalid access token" }, 401);
    }

    const body = await c.req.json();
    const { request_id, action, office_head_notes, approved_by } = body;

    if (!request_id || !action || !approved_by) {
      return c.json({ error: "Request ID, action, and approver name are required" }, 400);
    }

    if (action !== "approve" && action !== "reject") {
      return c.json({ error: "Action must be 'approve' or 'reject'" }, 400);
    }

    // Get the request
    const request = await kv.get(`gate_pass:${request_id}`);

    if (!request) {
      return c.json({ error: "Request not found" }, 404);
    }

    if (request.status !== "pending") {
      return c.json({ error: "Request has already been processed" }, 400);
    }

    // Update request
    request.status = action === "approve" ? "approved" : "rejected";
    request.office_head_notes = office_head_notes || "";
    request.approved_at = new Date().toISOString();
    request.approved_by = approved_by;

    // If approved, generate QR code
    if (action === "approve") {
      const QRCode = (await import("npm:qrcode@1.5.3")).default;
      
      const qrData = JSON.stringify({
        id: request.id,
        employeeName: request.employee_name,
        employeeId: request.employee_id,
        department: request.department,
        purpose: request.purpose,
        destination: request.destination,
        exitDate: request.exit_date,
        exitTime: request.exit_time,
        expectedReturn: request.expected_return_time,
        approvedAt: request.approved_at,
        approvedBy: approved_by
      });

      const qrCodeUrl = await QRCode.toDataURL(qrData, {
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });

      request.qr_code_url = qrCodeUrl;
    }

    // Save updated request
    await kv.set(`gate_pass:${request_id}`, request);

    return c.json({
      success: true,
      message: `Request ${action}d successfully`,
      request
    });
  } catch (error) {
    console.error("Process gate pass error:", error);
    return c.json({ error: "Internal server error while processing gate pass" }, 500);
  }
});

// Admin: Get all logs (visitors and employees)
app.post("/make-server-5f5c8038/get-all-logs", async (c) => {
  try {
    const visitorLogs = await kv.getByPrefix("visitor:");
    const gatePassLogs = await kv.getByPrefix("gate_pass:");

    const logs = [
      ...visitorLogs.map((v: any) => ({
        id: v.id || `visitor-${Date.now()}-${Math.random()}`,
        type: "visitor",
        name: `${v.firstName} ${v.lastName}`,
        email: v.email,
        department: v.personToMeet,
        purpose: v.purpose,
        timestamp: v.timestamp || new Date().toISOString(),
        status: "Checked In"
      })),
      ...gatePassLogs.map((g: any) => ({
        id: g.id,
        type: "employee",
        name: g.employee_name,
        email: g.employee_email,
        department: g.department,
        purpose: g.purpose,
        timestamp: g.created_at,
        status: g.status
      }))
    ];

    logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    return c.json({ success: true, logs });
  } catch (error) {
    console.error("Get all logs error:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Admin: Get daily summary
app.post("/make-server-5f5c8038/get-daily-summary", async (c) => {
  try {
    const body = await c.req.json();
    const { date } = body;

    const visitorLogs = await kv.getByPrefix("visitor:");
    const gatePassLogs = await kv.getByPrefix("gate_pass:");

    const dateVisitors = visitorLogs.filter((v: any) => 
      v.timestamp?.startsWith(date)
    );
    
    const dateGatePasses = gatePassLogs.filter((g: any) => 
      g.exit_date === date
    );

    const summary = {
      date,
      totalVisitors: dateVisitors.length,
      totalEmployees: dateGatePasses.length,
      pendingRequests: dateGatePasses.filter((g: any) => g.status === "pending").length,
      approvedRequests: dateGatePasses.filter((g: any) => g.status === "approved").length,
      rejectedRequests: dateGatePasses.filter((g: any) => g.status === "rejected").length
    };

    return c.json({ success: true, summary });
  } catch (error) {
    console.error("Get daily summary error:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Admin: Get weekly logs
app.post("/make-server-5f5c8038/get-weekly-logs", async (c) => {
  try {
    const body = await c.req.json();
    const { startDate } = body;

    const start = new Date(startDate);
    const weekData = [];

    for (let i = 0; i < 7; i++) {
      const currentDate = new Date(start);
      currentDate.setDate(start.getDate() + i);
      const dateStr = currentDate.toISOString().split('T')[0];

      const visitorLogs = await kv.getByPrefix("visitor:");
      const gatePassLogs = await kv.getByPrefix("gate_pass:");

      const dayVisitors = visitorLogs.filter((v: any) => 
        v.timestamp?.startsWith(dateStr)
      ).length;
      
      const dayEmployees = gatePassLogs.filter((g: any) => 
        g.exit_date === dateStr
      ).length;

      weekData.push({
        date: dateStr,
        day: currentDate.toLocaleDateString('en-US', { weekday: 'short' }),
        visitors: dayVisitors,
        employees: dayEmployees,
        total: dayVisitors + dayEmployees
      });
    }

    return c.json({ success: true, data: weekData });
  } catch (error) {
    console.error("Get weekly logs error:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Admin: Get monthly report
app.post("/make-server-5f5c8038/get-monthly-report", async (c) => {
  try {
    const body = await c.req.json();
    const { month } = body;

    const [year, monthNum] = month.split('-');
    const startDate = new Date(parseInt(year), parseInt(monthNum) - 1, 1);
    const endDate = new Date(parseInt(year), parseInt(monthNum), 0);

    const visitorLogs = await kv.getByPrefix("visitor:");
    const gatePassLogs = await kv.getByPrefix("gate_pass:");

    const monthVisitors = visitorLogs.filter((v: any) => {
      const vDate = new Date(v.timestamp);
      return vDate >= startDate && vDate <= endDate;
    });

    const monthGatePasses = gatePassLogs.filter((g: any) => {
      const gDate = new Date(g.exit_date);
      return gDate >= startDate && gDate <= endDate;
    });

    // Generate weekly data
    const weeklyData = [];
    const weeksInMonth = Math.ceil(endDate.getDate() / 7);
    
    for (let i = 0; i < weeksInMonth; i++) {
      const weekStart = new Date(startDate);
      weekStart.setDate(1 + (i * 7));
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);

      const weekVisitors = monthVisitors.filter((v: any) => {
        const vDate = new Date(v.timestamp);
        return vDate >= weekStart && vDate <= weekEnd;
      }).length;

      const weekEmployees = monthGatePasses.filter((g: any) => {
        const gDate = new Date(g.exit_date);
        return gDate >= weekStart && gDate <= weekEnd;
      }).length;

      weeklyData.push({
        week: `Week ${i + 1}`,
        visitors: weekVisitors,
        employees: weekEmployees,
        total: weekVisitors + weekEmployees
      });
    }

    // Department breakdown
    const deptMap = new Map();
    monthGatePasses.forEach((g: any) => {
      const count = deptMap.get(g.department) || 0;
      deptMap.set(g.department, count + 1);
    });

    const departmentBreakdown = Array.from(deptMap.entries()).map(([department, count]) => ({
      department,
      count
    }));

    const summary = {
      month: new Date(parseInt(year), parseInt(monthNum) - 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      totalVisitors: monthVisitors.length,
      totalEmployees: monthGatePasses.length,
      totalActivities: monthVisitors.length + monthGatePasses.length,
      weeklyData,
      departmentBreakdown
    };

    return c.json({ success: true, summary });
  } catch (error) {
    console.error("Get monthly report error:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Admin: Search logs
app.post("/make-server-5f5c8038/search-logs", async (c) => {
  try {
    const body = await c.req.json();
    const { query, type } = body;

    const visitorLogs = await kv.getByPrefix("visitor:");
    const gatePassLogs = await kv.getByPrefix("gate_pass:");

    let results: any[] = [];

    if (type === "all" || type === "visitor") {
      const matchingVisitors = visitorLogs.filter((v: any) => {
        const fullName = `${v.firstName} ${v.lastName}`.toLowerCase();
        const email = (v.email || "").toLowerCase();
        const searchTerm = query.toLowerCase();
        return fullName.includes(searchTerm) || email.includes(searchTerm);
      }).map((v: any) => ({
        id: v.id || `visitor-${Date.now()}-${Math.random()}`,
        type: "visitor",
        name: `${v.firstName} ${v.lastName}`,
        email: v.email,
        department: v.personToMeet,
        purpose: v.purpose,
        timestamp: v.timestamp || new Date().toISOString(),
        status: "Checked In"
      }));
      results = [...results, ...matchingVisitors];
    }

    if (type === "all" || type === "employee") {
      const matchingEmployees = gatePassLogs.filter((g: any) => {
        const name = (g.employee_name || "").toLowerCase();
        const email = (g.employee_email || "").toLowerCase();
        const searchTerm = query.toLowerCase();
        return name.includes(searchTerm) || email.includes(searchTerm);
      }).map((g: any) => ({
        id: g.id,
        type: "employee",
        name: g.employee_name,
        email: g.employee_email,
        department: g.department,
        purpose: g.purpose,
        timestamp: g.created_at,
        status: g.status
      }));
      results = [...results, ...matchingEmployees];
    }

    results.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    return c.json({ success: true, results });
  } catch (error) {
    console.error("Search logs error:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Admin: Get auto-report settings
app.post("/make-server-5f5c8038/get-auto-report-settings", async (c) => {
  try {
    const settings = await kv.get("auto_report_settings") || {
      enabled: false,
      frequency: "daily",
      email: "admin@initao.edu"
    };

    return c.json({ success: true, settings });
  } catch (error) {
    console.error("Get auto-report settings error:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Admin: Save auto-report settings
app.post("/make-server-5f5c8038/save-auto-report-settings", async (c) => {
  try {
    const body = await c.req.json();
    const { enabled, frequency, email } = body;

    await kv.set("auto_report_settings", { enabled, frequency, email });

    return c.json({ success: true });
  } catch (error) {
    console.error("Save auto-report settings error:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Admin: Send test report
app.post("/make-server-5f5c8038/send-test-report", async (c) => {
  try {
    const body = await c.req.json();
    const { email } = body;

    // In production, this would send an actual email
    // For now, we'll just simulate success
    console.log(`Test report would be sent to: ${email}`);

    return c.json({ success: true, message: "Test report sent successfully" });
  } catch (error) {
    console.error("Send test report error:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Admin: Get all employees
app.post("/make-server-5f5c8038/get-all-employees", async (c) => {
  try {
    const employees = await kv.getByPrefix("employee_by_email:");

    return c.json({ success: true, employees });
  } catch (error) {
    console.error("Get all employees error:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Admin: Update employee
app.post("/make-server-5f5c8038/update-employee", async (c) => {
  try {
    const body = await c.req.json();
    const { email, first_name, last_name, department, position, contact_number, is_office_head } = body;

    // Get existing employee
    const employee = await kv.get(`employee_by_email:${email}`);
    
    if (!employee) {
      return c.json({ error: "Employee not found" }, 404);
    }

    // Update employee data
    employee.first_name = first_name;
    employee.last_name = last_name;
    employee.department = department;
    employee.position = position;
    employee.contact_number = contact_number;
    employee.is_office_head = is_office_head;

    // Save updated employee
    await kv.set(`employee_by_email:${email}`, employee);
    await kv.set(`employee:${employee.user_id}`, employee);
    await kv.set(`employee_by_id:${employee.employee_id}`, employee);

    return c.json({ success: true, message: "Employee updated successfully" });
  } catch (error) {
    console.error("Update employee error:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Security Guard: Login
app.post("/make-server-5f5c8038/security-guard-login", async (c) => {
  try {
    const body = await c.req.json();
    const { guard_id, password } = body;

    if (!guard_id || !password) {
      return c.json({ error: "Employee ID and password are required" }, 400);
    }

    // Check if employee exists with this employee_id
    const employee = await kv.get(`employee_by_id:${guard_id}`);
    
    if (!employee) {
      return c.json({ error: "Invalid Employee ID or password" }, 401);
    }

    // Verify this is a security guard (check position field)
    if (!employee.position || !employee.position.toLowerCase().includes("security")) {
      return c.json({ error: "Access denied. Only security guards can login here." }, 403);
    }

    // Verify password with Supabase Auth
    const { data, error } = await supabase.auth.signInWithPassword({
      email: employee.email,
      password: password
    });

    if (error || !data.user) {
      return c.json({ error: "Invalid Employee ID or password" }, 401);
    }

    return c.json({
      success: true,
      guard_id: employee.employee_id,
      name: `${employee.first_name} ${employee.last_name}`,
    });
  } catch (error) {
    console.error("Security guard login error:", error);
    return c.json({ error: "Internal server error during login" }, 500);
  }
});

// Security Guard: Setup/Create account
app.post("/make-server-5f5c8038/setup-security-guard", async (c) => {
  try {
    const body = await c.req.json();
    const { guard_id, name, password } = body;

    if (!guard_id || !name || !password) {
      return c.json({ error: "All fields are required" }, 400);
    }

    // Check if guard already exists
    const existingGuard = await kv.get(`security_guard:${guard_id}`);
    if (existingGuard) {
      return c.json({ error: "A guard account with this ID already exists" }, 409);
    }

    // Create guard account
    const guardData = {
      guard_id,
      name,
      password,
      created_at: new Date().toISOString()
    };

    await kv.set(`security_guard:${guard_id}`, guardData);

    return c.json({
      success: true,
      message: "Security guard account created successfully"
    });
  } catch (error) {
    console.error("Setup security guard error:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Security Guard: Verify visitor pass
app.post("/make-server-5f5c8038/verify-visitor-pass", async (c) => {
  try {
    const body = await c.req.json();
    const { pass_code } = body;

    if (!pass_code) {
      return c.json({ error: "Pass code is required" }, 400);
    }

    // First check new visitor_pass storage
    const visitorPass = await kv.get(`visitor_pass:${pass_code}`);
    
    if (visitorPass) {
      // Return visitor pass information
      return c.json({
        success: true,
        visitor: {
          id: visitorPass.id,
          full_name: `${visitorPass.firstName} ${visitorPass.lastName}`,
          email: visitorPass.email || "",
          phone: visitorPass.phoneNumber,
          purpose: visitorPass.purpose,
          person_to_meet: visitorPass.personToMeet,
          office_department: visitorPass.officeDepartment,
          visit_date: visitorPass.visitDate,
          visit_time: visitorPass.visitTime,
          status: visitorPass.status
        }
      });
    }

    // Fallback to old visitor storage for backwards compatibility
    const visitors = await kv.getByPrefix("visitor:");
    const visitor = visitors.find((v: any) => v.id === pass_code || v.pass_code === pass_code);

    if (!visitor) {
      return c.json({ error: "Invalid visitor pass code" }, 404);
    }

    // Return visitor information
    return c.json({
      success: true,
      visitor: {
        id: visitor.id,
        full_name: `${visitor.firstName} ${visitor.lastName}`,
        email: visitor.email,
        phone: visitor.phoneNumber,
        purpose: visitor.purpose,
        person_to_meet: visitor.personToMeet,
        office_department: visitor.officeDepartment,
        visit_date: visitor.visitDate,
        visit_time: visitor.visitTime,
        status: "approved"
      }
    });
  } catch (error) {
    console.error("Verify visitor pass error:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Security Guard: Verify employee pass
app.post("/make-server-5f5c8038/verify-employee-pass", async (c) => {
  try {
    const body = await c.req.json();
    const { pass_code } = body;

    if (!pass_code) {
      return c.json({ error: "Pass code is required" }, 400);
    }

    // Search for gate pass with matching pass code
    const gatePasses = await kv.getByPrefix("gate_pass:");
    const gatePass = gatePasses.find((g: any) => g.id === pass_code || g.pass_code === pass_code);

    if (!gatePass) {
      return c.json({ error: "Invalid employee pass code" }, 404);
    }

    // Return gate pass information
    return c.json({
      success: true,
      pass: {
        id: gatePass.id,
        employee_name: gatePass.employee_name,
        employee_id: gatePass.employee_id,
        department: gatePass.department,
        purpose: gatePass.purpose,
        destination: gatePass.destination,
        departure_time: gatePass.departure_time,
        expected_return: gatePass.expected_return,
        status: gatePass.status,
        office_head_name: gatePass.approved_by
      }
    });
  } catch (error) {
    console.error("Verify employee pass error:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Security Guard: Approve entry/exit
app.post("/make-server-5f5c8038/approve-entry", async (c) => {
  try {
    const body = await c.req.json();
    const { pass_id, type, guard_id } = body;

    if (!pass_id || !type || !guard_id) {
      return c.json({ error: "Pass ID, type, and guard ID are required" }, 400);
    }

    // Create log entry
    const logEntry = {
      id: `log-${Date.now()}-${Math.random()}`,
      pass_id,
      type,
      guard_id,
      timestamp: new Date().toISOString(),
      action: type === "visitor" ? "Entry Approved" : "Exit Approved"
    };

    // Save log entry
    await kv.set(`security_log:${logEntry.id}`, logEntry);

    return c.json({
      success: true,
      message: "Entry/Exit logged successfully"
    });
  } catch (error) {
    console.error("Approve entry error:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Security Guard: Get security logs
app.post("/make-server-5f5c8038/get-security-logs", async (c) => {
  try {
    const logs = await kv.getByPrefix("security_log:");
    
    // Sort by timestamp (newest first)
    const sortedLogs = logs.sort((a: any, b: any) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    // Get detailed information for each log
    const detailedLogs = await Promise.all(
      sortedLogs.slice(0, 50).map(async (log: any) => {
        let name = "Unknown";
        let details = "";

        if (log.type === "visitor") {
          const visitors = await kv.getByPrefix("visitor:");
          const visitor = visitors.find((v: any) => v.id === log.pass_id);
          if (visitor) {
            name = `${visitor.firstName} ${visitor.lastName}`;
            details = `Purpose: ${visitor.purpose}`;
          }
        } else if (log.type === "employee") {
          const gatePasses = await kv.getByPrefix("gate_pass:");
          const gatePass = gatePasses.find((g: any) => g.id === log.pass_id);
          if (gatePass) {
            name = gatePass.employee_name;
            details = `Destination: ${gatePass.destination}`;
          }
        }

        return {
          id: log.id,
          type: log.type,
          name,
          timestamp: log.timestamp,
          action: log.action,
          details
        };
      })
    );

    return c.json({
      success: true,
      logs: detailedLogs
    });
  } catch (error) {
    console.error("Get security logs error:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Create visitor pass request
app.post("/make-server-5f5c8038/create-visitor-pass", async (c) => {
  try {
    const body = await c.req.json();
    const {
      passNumber,
      visitorName,
      contactNumber,
      email,
      idType,
      idNumber,
      purposeOfVisit,
      otherPurpose,
      personToMeet,
      personType,
      officeOrDepartment,
      visitDate,
      visitTime,
      hasDangerousItems,
      dangerousItemsDescription
    } = body;

    // Determine if needs manual approval
    const needsApproval = hasDangerousItems === "Yes" || 
                          ["Business Meeting", "Vendor/Supplier", "Guest Speaker", "Other"].includes(purposeOfVisit) ||
                          parseInt(visitTime.split(':')[0]) < 7 || 
                          parseInt(visitTime.split(':')[0]) >= 18;

    const status = needsApproval ? "pending" : "approved";
    const purpose = purposeOfVisit === "Other" ? otherPurpose : purposeOfVisit;

    // Create visitor pass record
    const visitorPass = {
      id: passNumber,
      pass_code: passNumber,
      firstName: visitorName.split(' ')[0] || visitorName,
      lastName: visitorName.split(' ').slice(1).join(' ') || "",
      phoneNumber: contactNumber,
      email: email || "",
      idType: idType || "",
      idNumber: idNumber || "",
      purpose,
      personToMeet: personToMeet || "",
      personType: personType || "",
      officeDepartment: officeOrDepartment || "",
      visitDate,
      visitTime,
      hasDangerousItems,
      dangerousItemsDescription: dangerousItemsDescription || "",
      status,
      created_at: new Date().toISOString(),
      approved_at: status === "approved" ? new Date().toISOString() : null,
      approved_by: status === "approved" ? "System (Auto-approved)" : null
    };

    // Generate QR code if auto-approved
    let qrCodeUrl = "";
    if (status === "approved") {
      const QRCode = (await import("npm:qrcode@1.5.3")).default;
      const qrData = JSON.stringify({
        passNumber,
        visitorName,
        purpose,
        visitDate,
        visitTime,
        approvedAt: visitorPass.approved_at
      });
      qrCodeUrl = await QRCode.toDataURL(qrData, {
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });
      visitorPass.qr_code_url = qrCodeUrl;
    }

    // Save to KV store
    await kv.set(`visitor_pass:${passNumber}`, visitorPass);

    return c.json({
      success: true,
      status,
      qrCodeUrl,
      message: status === "approved" 
        ? "Your visitor pass has been automatically approved!" 
        : "Your visitor pass requires manual approval from security."
    });
  } catch (error) {
    console.error("Create visitor pass error:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Get pending visitor passes for security guard approval
app.post("/make-server-5f5c8038/get-pending-visitor-passes", async (c) => {
  try {
    const visitorPasses = await kv.getByPrefix("visitor_pass:");
    const pendingPasses = visitorPasses.filter((pass: any) => pass.status === "pending");
    
    // Sort by creation time (newest first)
    pendingPasses.sort((a: any, b: any) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

    return c.json({
      success: true,
      passes: pendingPasses
    });
  } catch (error) {
    console.error("Get pending visitor passes error:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Security Guard: Approve or reject visitor pass
app.post("/make-server-5f5c8038/process-visitor-pass", async (c) => {
  try {
    const body = await c.req.json();
    const { pass_id, action, guard_id, guard_name, notes } = body;

    if (!pass_id || !action || !guard_id) {
      return c.json({ error: "Pass ID, action, and guard ID are required" }, 400);
    }

    if (action !== "approve" && action !== "reject") {
      return c.json({ error: "Action must be 'approve' or 'reject'" }, 400);
    }

    // Get the visitor pass
    const visitorPass = await kv.get(`visitor_pass:${pass_id}`);

    if (!visitorPass) {
      return c.json({ error: "Visitor pass not found" }, 404);
    }

    if (visitorPass.status !== "pending") {
      return c.json({ error: "This visitor pass has already been processed" }, 400);
    }

    // Update status
    visitorPass.status = action === "approve" ? "approved" : "rejected";
    visitorPass.approved_at = new Date().toISOString();
    visitorPass.approved_by = guard_name || `Guard ${guard_id}`;
    visitorPass.approval_notes = notes || "";

    // Generate QR code if approved
    if (action === "approve") {
      const QRCode = (await import("npm:qrcode@1.5.3")).default;
      const qrData = JSON.stringify({
        passNumber: visitorPass.id,
        visitorName: `${visitorPass.firstName} ${visitorPass.lastName}`,
        purpose: visitorPass.purpose,
        visitDate: visitorPass.visitDate,
        visitTime: visitorPass.visitTime,
        approvedAt: visitorPass.approved_at,
        approvedBy: visitorPass.approved_by
      });
      visitorPass.qr_code_url = await QRCode.toDataURL(qrData, {
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });
    }

    // Save updated pass
    await kv.set(`visitor_pass:${pass_id}`, visitorPass);

    return c.json({
      success: true,
      message: `Visitor pass ${action}d successfully`,
      pass: visitorPass
    });
  } catch (error) {
    console.error("Process visitor pass error:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Delete employee endpoint
app.post("/make-server-5f5c8038/delete-employee", async (c) => {
  try {
    const body = await c.req.json();
    const { employee_id, user_id } = body;

    if (!employee_id && !user_id) {
      return c.json({ error: "Employee ID or User ID is required" }, 400);
    }

    // Get employee data to find all keys
    let employeeData;
    if (user_id) {
      employeeData = await kv.get(`employee:${user_id}`);
    } else {
      employeeData = await kv.get(`employee_by_id:${employee_id}`);
    }

    if (!employeeData) {
      return c.json({ error: "Employee not found" }, 404);
    }

    // Delete from Supabase Auth
    if (employeeData.user_id) {
      const { error: deleteError } = await supabase.auth.admin.deleteUser(
        employeeData.user_id
      );
      
      if (deleteError) {
        console.error("Error deleting user from Auth:", deleteError);
        // Continue with KV deletion even if Auth deletion fails
      }
    }

    // Delete all KV entries for this employee
    await kv.del(`employee:${employeeData.user_id}`);
    await kv.del(`employee_by_email:${employeeData.email}`);
    await kv.del(`employee_by_id:${employeeData.employee_id}`);

    return c.json({
      success: true,
      message: "Employee deleted successfully"
    });
  } catch (error) {
    console.error("Delete employee error:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});

Deno.serve(app.fetch);