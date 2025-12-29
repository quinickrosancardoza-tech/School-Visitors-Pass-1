-- ============================================
-- INITAO COLLEGE VISITOR PASS SYSTEM
-- MySQL Database Schema
-- ============================================

-- Set storage engine and character set
SET default_storage_engine = InnoDB;
SET NAMES utf8mb4;

-- ============================================
-- DROP EXISTING TABLES (if needed)
-- ============================================
-- Uncomment these lines if you want to reset the database

-- DROP TABLE IF EXISTS notifications;
-- DROP TABLE IF EXISTS approval_history;
-- DROP TABLE IF EXISTS security_logs;
-- DROP TABLE IF EXISTS employee_gate_passes;
-- DROP TABLE IF EXISTS visitor_appointments;
-- DROP TABLE IF EXISTS visitors;
-- DROP TABLE IF EXISTS system_settings;
-- DROP TABLE IF EXISTS employees;

-- ============================================
-- TABLE CREATION
-- ============================================

-- 1. EMPLOYEES TABLE
-- Stores all employee information including security guards
CREATE TABLE employees (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    employee_id VARCHAR(50) UNIQUE NOT NULL,
    auth_user_id CHAR(36), -- Reference to authentication system user ID
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    middle_name VARCHAR(100),
    email VARCHAR(255) UNIQUE NOT NULL,
    phone_number VARCHAR(20),
    position VARCHAR(100) NOT NULL, -- Uses standardized dropdown values
    department VARCHAR(100) NOT NULL,
    profile_photo_url TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_email (email),
    INDEX idx_employee_id (employee_id),
    INDEX idx_position (position),
    INDEX idx_auth_user_id (auth_user_id),
    INDEX idx_department (department)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. VISITORS TABLE
-- Stores visitor personal information
CREATE TABLE visitors (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    id_number VARCHAR(100) UNIQUE NOT NULL, -- Scanned ID number
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    middle_name VARCHAR(100),
    email VARCHAR(255),
    phone_number VARCHAR(20) NOT NULL,
    address TEXT,
    id_type VARCHAR(50), -- Driver's License, National ID, Passport, etc.
    company_organization VARCHAR(200),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_id_number (id_number),
    INDEX idx_email (email),
    INDEX idx_phone (phone_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. VISITOR_APPOINTMENTS TABLE
-- Stores visitor appointment/pass requests
CREATE TABLE visitor_appointments (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    pass_number VARCHAR(50) UNIQUE NOT NULL,
    visitor_id CHAR(36) NOT NULL,
    person_to_visit VARCHAR(200) NOT NULL,
    department_to_visit VARCHAR(100) NOT NULL,
    purpose_of_visit TEXT NOT NULL,
    visit_date DATE NOT NULL,
    visit_time TIME NOT NULL,
    expected_duration INT, -- in minutes
    number_of_companions INT DEFAULT 0,
    vehicle_plate_number VARCHAR(20),
    
    -- Approval fields
    approval_status VARCHAR(20) DEFAULT 'pending', -- pending, approved, rejected, cancelled
    approval_type VARCHAR(20), -- automatic, manual
    approved_by CHAR(36),
    approved_at TIMESTAMP NULL,
    rejection_reason TEXT,
    
    -- Risk assessment
    is_high_risk BOOLEAN DEFAULT FALSE,
    risk_factors JSON, -- Stores risk assessment details
    
    -- QR Code
    qr_code_data TEXT,
    qr_code_url TEXT,
    
    -- Check-in/out
    checked_in BOOLEAN DEFAULT FALSE,
    checked_in_at TIMESTAMP NULL,
    checked_in_by CHAR(36),
    checked_out BOOLEAN DEFAULT FALSE,
    checked_out_at TIMESTAMP NULL,
    checked_out_by CHAR(36),
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign Keys
    FOREIGN KEY (visitor_id) REFERENCES visitors(id) ON DELETE CASCADE,
    FOREIGN KEY (approved_by) REFERENCES employees(id) ON DELETE SET NULL,
    FOREIGN KEY (checked_in_by) REFERENCES employees(id) ON DELETE SET NULL,
    FOREIGN KEY (checked_out_by) REFERENCES employees(id) ON DELETE SET NULL,
    
    -- Indexes
    INDEX idx_visitor_id (visitor_id),
    INDEX idx_approval_status (approval_status),
    INDEX idx_visit_date (visit_date),
    INDEX idx_pass_number (pass_number),
    INDEX idx_approved_by (approved_by),
    INDEX idx_department_to_visit (department_to_visit)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. EMPLOYEE_GATE_PASSES TABLE
-- Stores employee gate pass requests
CREATE TABLE employee_gate_passes (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    pass_number VARCHAR(50) UNIQUE NOT NULL,
    employee_id CHAR(36) NOT NULL,
    
    -- Pass details
    pass_type VARCHAR(50) NOT NULL, -- temporary_leave, official_business, personal_errand, etc.
    purpose TEXT NOT NULL,
    destination VARCHAR(200),
    departure_date DATE NOT NULL,
    departure_time TIME NOT NULL,
    expected_return_date DATE,
    expected_return_time TIME,
    
    -- Approval fields
    approval_status VARCHAR(20) DEFAULT 'pending', -- pending, approved, rejected, cancelled
    approved_by CHAR(36),
    approved_at TIMESTAMP NULL,
    rejection_reason TEXT,
    
    -- QR Code
    qr_code_data TEXT,
    qr_code_url TEXT,
    
    -- Check-out/in tracking
    checked_out BOOLEAN DEFAULT FALSE,
    checked_out_at TIMESTAMP NULL,
    checked_out_by CHAR(36),
    checked_in BOOLEAN DEFAULT FALSE,
    checked_in_at TIMESTAMP NULL,
    checked_in_by CHAR(36),
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign Keys
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
    FOREIGN KEY (approved_by) REFERENCES employees(id) ON DELETE SET NULL,
    FOREIGN KEY (checked_out_by) REFERENCES employees(id) ON DELETE SET NULL,
    FOREIGN KEY (checked_in_by) REFERENCES employees(id) ON DELETE SET NULL,
    
    -- Indexes
    INDEX idx_employee_id (employee_id),
    INDEX idx_approval_status (approval_status),
    INDEX idx_departure_date (departure_date),
    INDEX idx_pass_number (pass_number),
    INDEX idx_approved_by (approved_by),
    INDEX idx_pass_type (pass_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. SECURITY_LOGS TABLE
-- Stores all entry/exit scan logs by security guards
CREATE TABLE security_logs (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    log_type VARCHAR(20) NOT NULL, -- visitor_entry, visitor_exit, employee_exit, employee_entry
    
    -- References (one will be null depending on log_type)
    visitor_appointment_id CHAR(36),
    employee_gate_pass_id CHAR(36),
    
    -- Scan details
    scanned_by CHAR(36) NOT NULL,
    scan_method VARCHAR(20), -- qr_code, manual_entry
    scan_location VARCHAR(100), -- Main Gate, Side Gate, etc.
    
    -- Action details
    action VARCHAR(20) NOT NULL, -- check_in, check_out, approved, rejected
    status VARCHAR(20), -- success, failed, flagged
    notes TEXT,
    flagged_reason TEXT,
    
    -- Metadata
    scan_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign Keys
    FOREIGN KEY (visitor_appointment_id) REFERENCES visitor_appointments(id) ON DELETE SET NULL,
    FOREIGN KEY (employee_gate_pass_id) REFERENCES employee_gate_passes(id) ON DELETE SET NULL,
    FOREIGN KEY (scanned_by) REFERENCES employees(id) ON DELETE CASCADE,
    
    -- Indexes
    INDEX idx_log_type (log_type),
    INDEX idx_visitor_appointment_id (visitor_appointment_id),
    INDEX idx_employee_gate_pass_id (employee_gate_pass_id),
    INDEX idx_scanned_by (scanned_by),
    INDEX idx_scan_timestamp (scan_timestamp),
    INDEX idx_action (action)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. APPROVAL_HISTORY TABLE
-- Tracks all approval actions for audit trail
CREATE TABLE approval_history (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    
    -- References (one will be null depending on type)
    visitor_appointment_id CHAR(36),
    employee_gate_pass_id CHAR(36),
    
    -- Approval details
    approval_type VARCHAR(20) NOT NULL, -- automatic, manual
    action VARCHAR(20) NOT NULL, -- approved, rejected
    approved_by CHAR(36),
    reason TEXT,
    previous_status VARCHAR(20),
    new_status VARCHAR(20),
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign Keys
    FOREIGN KEY (visitor_appointment_id) REFERENCES visitor_appointments(id) ON DELETE CASCADE,
    FOREIGN KEY (employee_gate_pass_id) REFERENCES employee_gate_passes(id) ON DELETE CASCADE,
    FOREIGN KEY (approved_by) REFERENCES employees(id) ON DELETE SET NULL,
    
    -- Indexes
    INDEX idx_visitor_appointment_id (visitor_appointment_id),
    INDEX idx_employee_gate_pass_id (employee_gate_pass_id),
    INDEX idx_approved_by (approved_by),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. SYSTEM_SETTINGS TABLE
-- Stores system configuration and approval rules
CREATE TABLE system_settings (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    setting_key VARCHAR(100) UNIQUE NOT NULL,
    setting_value JSON NOT NULL,
    description TEXT,
    updated_by CHAR(36),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign Keys
    FOREIGN KEY (updated_by) REFERENCES employees(id) ON DELETE SET NULL,
    
    -- Indexes
    INDEX idx_setting_key (setting_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. NOTIFICATIONS TABLE
-- Stores notifications for users
CREATE TABLE notifications (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    employee_id CHAR(36),
    notification_type VARCHAR(50) NOT NULL, -- approval_pending, pass_approved, pass_rejected, etc.
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    link_url TEXT,
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign Keys
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
    
    -- Indexes
    INDEX idx_employee_id (employee_id),
    INDEX idx_is_read (is_read),
    INDEX idx_created_at (created_at),
    INDEX idx_notification_type (notification_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- SAMPLE DATA INSERTION
-- ============================================

-- Insert default system settings
INSERT INTO system_settings (id, setting_key, setting_value, description) VALUES
(UUID(), 'approval_rules', 
'{"auto_approve_conditions": {"max_companions": 2, "excluded_departments": ["Finance", "IT Department"], "allowed_purposes": ["Meeting", "Consultation", "Delivery"]}}', 
'Automatic approval configuration for visitor passes'),

(UUID(), 'working_hours', 
'{"start": "08:00", "end": "17:00"}', 
'Campus working hours'),

(UUID(), 'max_pass_duration', 
'{"hours": 8}', 
'Maximum duration for a single pass'),

(UUID(), 'standard_positions', 
'["Administrator", "Security Guard", "Faculty", "Department Head", "Staff", "IT Support", "HR Manager", "Finance Officer", "Registrar", "Librarian"]', 
'Standardized position titles for employee management'),

(UUID(), 'standard_departments', 
'["Administration", "Security", "Academic Affairs", "Finance", "Human Resources", "IT Department", "Registrar", "Library", "Student Affairs", "Maintenance"]', 
'Standardized department names');

-- ============================================
-- VIEWS FOR COMMON QUERIES
-- ============================================

-- View: Active Visitor Appointments with Visitor Details
CREATE VIEW vw_active_visitor_appointments AS
SELECT 
    va.id,
    va.pass_number,
    va.visit_date,
    va.visit_time,
    va.approval_status,
    va.checked_in,
    va.checked_out,
    v.first_name AS visitor_first_name,
    v.last_name AS visitor_last_name,
    v.email AS visitor_email,
    v.phone_number AS visitor_phone,
    v.company_organization,
    va.person_to_visit,
    va.department_to_visit,
    va.purpose_of_visit,
    va.number_of_companions,
    CONCAT(e.first_name, ' ', e.last_name) AS approved_by_name,
    va.approved_at,
    va.created_at
FROM visitor_appointments va
INNER JOIN visitors v ON va.visitor_id = v.id
LEFT JOIN employees e ON va.approved_by = e.id
WHERE va.approval_status != 'cancelled';

-- View: Employee Gate Passes with Employee Details
CREATE VIEW vw_employee_gate_passes AS
SELECT 
    egp.id,
    egp.pass_number,
    egp.pass_type,
    egp.departure_date,
    egp.departure_time,
    egp.expected_return_date,
    egp.expected_return_time,
    egp.approval_status,
    egp.checked_out,
    egp.checked_in,
    e.employee_id,
    CONCAT(e.first_name, ' ', e.last_name) AS employee_name,
    e.position,
    e.department,
    e.email AS employee_email,
    egp.purpose,
    egp.destination,
    CONCAT(approver.first_name, ' ', approver.last_name) AS approved_by_name,
    egp.approved_at,
    egp.created_at
FROM employee_gate_passes egp
INNER JOIN employees e ON egp.employee_id = e.id
LEFT JOIN employees approver ON egp.approved_by = approver.id;

-- View: Security Logs with Full Details
CREATE VIEW vw_security_logs_detailed AS
SELECT 
    sl.id,
    sl.log_type,
    sl.action,
    sl.status,
    sl.scan_timestamp,
    sl.scan_location,
    sl.scan_method,
    CONCAT(guard.first_name, ' ', guard.last_name) AS scanned_by_name,
    guard.position AS scanned_by_position,
    -- Visitor details
    va.pass_number AS visitor_pass_number,
    CONCAT(v.first_name, ' ', v.last_name) AS visitor_name,
    va.person_to_visit AS visitor_person_to_visit,
    -- Employee details
    egp.pass_number AS employee_pass_number,
    CONCAT(emp.first_name, ' ', emp.last_name) AS employee_name,
    emp.department AS employee_department,
    sl.notes,
    sl.flagged_reason
FROM security_logs sl
INNER JOIN employees guard ON sl.scanned_by = guard.id
LEFT JOIN visitor_appointments va ON sl.visitor_appointment_id = va.id
LEFT JOIN visitors v ON va.visitor_id = v.id
LEFT JOIN employee_gate_passes egp ON sl.employee_gate_pass_id = egp.id
LEFT JOIN employees emp ON egp.employee_id = emp.id
ORDER BY sl.scan_timestamp DESC;

-- View: Pending Approvals Dashboard
CREATE VIEW vw_pending_approvals AS
SELECT 
    'visitor' AS approval_type,
    va.id,
    va.pass_number,
    CONCAT(v.first_name, ' ', v.last_name) AS requester_name,
    v.email AS requester_email,
    va.visit_date AS scheduled_date,
    va.visit_time AS scheduled_time,
    va.purpose_of_visit AS purpose,
    va.department_to_visit AS department,
    va.is_high_risk,
    va.created_at
FROM visitor_appointments va
INNER JOIN visitors v ON va.visitor_id = v.id
WHERE va.approval_status = 'pending'

UNION ALL

SELECT 
    'employee' AS approval_type,
    egp.id,
    egp.pass_number,
    CONCAT(e.first_name, ' ', e.last_name) AS requester_name,
    e.email AS requester_email,
    egp.departure_date AS scheduled_date,
    egp.departure_time AS scheduled_time,
    egp.purpose,
    e.department,
    FALSE AS is_high_risk,
    egp.created_at
FROM employee_gate_passes egp
INNER JOIN employees e ON egp.employee_id = e.id
WHERE egp.approval_status = 'pending'
ORDER BY created_at ASC;

-- ============================================
-- STORED PROCEDURES
-- ============================================

-- Procedure: Approve Visitor Appointment
DELIMITER //
CREATE PROCEDURE sp_approve_visitor_appointment(
    IN p_appointment_id CHAR(36),
    IN p_approved_by CHAR(36),
    IN p_approval_type VARCHAR(20)
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;
    
    START TRANSACTION;
    
    -- Update appointment
    UPDATE visitor_appointments
    SET approval_status = 'approved',
        approved_by = p_approved_by,
        approved_at = CURRENT_TIMESTAMP,
        approval_type = p_approval_type
    WHERE id = p_appointment_id;
    
    -- Log approval history
    INSERT INTO approval_history (
        id, visitor_appointment_id, approval_type, action, 
        approved_by, previous_status, new_status
    ) VALUES (
        UUID(), p_appointment_id, p_approval_type, 'approved',
        p_approved_by, 'pending', 'approved'
    );
    
    COMMIT;
END //
DELIMITER ;

-- Procedure: Reject Visitor Appointment
DELIMITER //
CREATE PROCEDURE sp_reject_visitor_appointment(
    IN p_appointment_id CHAR(36),
    IN p_rejected_by CHAR(36),
    IN p_reason TEXT
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;
    
    START TRANSACTION;
    
    -- Update appointment
    UPDATE visitor_appointments
    SET approval_status = 'rejected',
        approved_by = p_rejected_by,
        approved_at = CURRENT_TIMESTAMP,
        rejection_reason = p_reason
    WHERE id = p_appointment_id;
    
    -- Log approval history
    INSERT INTO approval_history (
        id, visitor_appointment_id, approval_type, action,
        approved_by, reason, previous_status, new_status
    ) VALUES (
        UUID(), p_appointment_id, 'manual', 'rejected',
        p_rejected_by, p_reason, 'pending', 'rejected'
    );
    
    COMMIT;
END //
DELIMITER ;

-- Procedure: Check In Visitor
DELIMITER //
CREATE PROCEDURE sp_check_in_visitor(
    IN p_appointment_id CHAR(36),
    IN p_security_guard_id CHAR(36),
    IN p_scan_location VARCHAR(100),
    IN p_scan_method VARCHAR(20)
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;
    
    START TRANSACTION;
    
    -- Update appointment
    UPDATE visitor_appointments
    SET checked_in = TRUE,
        checked_in_at = CURRENT_TIMESTAMP,
        checked_in_by = p_security_guard_id
    WHERE id = p_appointment_id;
    
    -- Log security entry
    INSERT INTO security_logs (
        id, log_type, visitor_appointment_id, scanned_by,
        scan_method, scan_location, action, status
    ) VALUES (
        UUID(), 'visitor_entry', p_appointment_id, p_security_guard_id,
        p_scan_method, p_scan_location, 'check_in', 'success'
    );
    
    COMMIT;
END //
DELIMITER ;

-- Procedure: Check Out Visitor
DELIMITER //
CREATE PROCEDURE sp_check_out_visitor(
    IN p_appointment_id CHAR(36),
    IN p_security_guard_id CHAR(36),
    IN p_scan_location VARCHAR(100),
    IN p_scan_method VARCHAR(20)
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;
    
    START TRANSACTION;
    
    -- Update appointment
    UPDATE visitor_appointments
    SET checked_out = TRUE,
        checked_out_at = CURRENT_TIMESTAMP,
        checked_out_by = p_security_guard_id
    WHERE id = p_appointment_id;
    
    -- Log security exit
    INSERT INTO security_logs (
        id, log_type, visitor_appointment_id, scanned_by,
        scan_method, scan_location, action, status
    ) VALUES (
        UUID(), 'visitor_exit', p_appointment_id, p_security_guard_id,
        p_scan_method, p_scan_location, 'check_out', 'success'
    );
    
    COMMIT;
END //
DELIMITER ;

-- ============================================
-- USEFUL QUERIES (Comments for reference)
-- ============================================

/*
-- Get all pending visitor appointments
SELECT * FROM vw_pending_approvals WHERE approval_type = 'visitor';

-- Get today's visitor appointments
SELECT * FROM vw_active_visitor_appointments 
WHERE visit_date = CURDATE() 
ORDER BY visit_time;

-- Get security logs for today
SELECT * FROM vw_security_logs_detailed 
WHERE DATE(scan_timestamp) = CURDATE()
ORDER BY scan_timestamp DESC;

-- Get all active employees
SELECT * FROM employees WHERE is_active = TRUE ORDER BY last_name, first_name;

-- Get employee gate passes by status
SELECT * FROM vw_employee_gate_passes 
WHERE approval_status = 'approved' 
AND departure_date >= CURDATE();

-- Count visitors by department (for reports)
SELECT 
    department_to_visit,
    COUNT(*) as visitor_count,
    COUNT(CASE WHEN approval_status = 'approved' THEN 1 END) as approved_count
FROM visitor_appointments
WHERE visit_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
GROUP BY department_to_visit
ORDER BY visitor_count DESC;

-- Get unread notifications for an employee
SELECT * FROM notifications 
WHERE employee_id = 'YOUR_EMPLOYEE_ID' 
AND is_read = FALSE 
ORDER BY created_at DESC;
*/
