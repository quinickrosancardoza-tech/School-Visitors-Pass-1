-- ============================================
-- INITAO COLLEGE VISITOR PASS SYSTEM
-- MySQL Database Schema - 4NF (Fourth Normal Form)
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
-- DROP TABLE IF EXISTS visitor_appointment_risk_factors;
-- DROP TABLE IF EXISTS risk_factor_types;
-- DROP TABLE IF EXISTS visitor_appointments;
-- DROP TABLE IF EXISTS visitor_contact_methods;
-- DROP TABLE IF EXISTS contact_method_types;
-- DROP TABLE IF EXISTS visitors;
-- DROP TABLE IF EXISTS system_setting_values;
-- DROP TABLE IF EXISTS system_settings;
-- DROP TABLE IF EXISTS employees;
-- DROP TABLE IF EXISTS departments;
-- DROP TABLE IF EXISTS positions;

-- ============================================
-- REFERENCE/LOOKUP TABLES (4NF Compliance)
-- ============================================

-- 1. POSITIONS TABLE
-- Stores standardized position titles
CREATE TABLE positions (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    position_name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    is_security_role BOOLEAN DEFAULT FALSE,
    is_admin_role BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_position_name (position_name),
    INDEX idx_is_security_role (is_security_role),
    INDEX idx_is_admin_role (is_admin_role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. DEPARTMENTS TABLE
-- Stores standardized department names
CREATE TABLE departments (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    department_name VARCHAR(100) UNIQUE NOT NULL,
    department_code VARCHAR(20) UNIQUE,
    description TEXT,
    head_employee_id CHAR(36),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_department_name (department_name),
    INDEX idx_department_code (department_code),
    INDEX idx_head_employee_id (head_employee_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. CONTACT_METHOD_TYPES TABLE
-- Defines types of contact methods (email, phone, mobile, etc.)
CREATE TABLE contact_method_types (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    type_name VARCHAR(50) UNIQUE NOT NULL, -- email, mobile, landline, fax, etc.
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_type_name (type_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. RISK_FACTOR_TYPES TABLE
-- Defines types of risk factors for visitor appointments
CREATE TABLE risk_factor_types (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    factor_name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    severity_level VARCHAR(20), -- low, medium, high, critical
    requires_manual_approval BOOLEAN DEFAULT TRUE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_factor_name (factor_name),
    INDEX idx_severity_level (severity_level)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- CORE ENTITY TABLES
-- ============================================

-- 5. EMPLOYEES TABLE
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
    position_id CHAR(36) NOT NULL,
    department_id CHAR(36) NOT NULL,
    profile_photo_url TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign Keys
    FOREIGN KEY (position_id) REFERENCES positions(id) ON DELETE RESTRICT,
    FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE RESTRICT,
    
    -- Indexes
    INDEX idx_email (email),
    INDEX idx_employee_id (employee_id),
    INDEX idx_position_id (position_id),
    INDEX idx_department_id (department_id),
    INDEX idx_auth_user_id (auth_user_id),
    INDEX idx_full_name (last_name, first_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Add foreign key for department head (circular reference)
ALTER TABLE departments
ADD CONSTRAINT fk_department_head 
FOREIGN KEY (head_employee_id) REFERENCES employees(id) ON DELETE SET NULL;

-- 6. VISITORS TABLE
-- Stores visitor personal information (without contact methods - normalized separately)
CREATE TABLE visitors (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    id_number VARCHAR(100) UNIQUE NOT NULL, -- Scanned ID number
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    middle_name VARCHAR(100),
    address TEXT,
    id_type VARCHAR(50), -- Driver's License, National ID, Passport, etc.
    company_organization VARCHAR(200),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_id_number (id_number),
    INDEX idx_full_name (last_name, first_name),
    INDEX idx_company_organization (company_organization)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. VISITOR_CONTACT_METHODS TABLE (4NF - Multi-valued dependency removed)
-- Stores multiple contact methods for each visitor independently
CREATE TABLE visitor_contact_methods (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    visitor_id CHAR(36) NOT NULL,
    contact_type_id CHAR(36) NOT NULL,
    contact_value VARCHAR(255) NOT NULL,
    is_primary BOOLEAN DEFAULT FALSE,
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign Keys
    FOREIGN KEY (visitor_id) REFERENCES visitors(id) ON DELETE CASCADE,
    FOREIGN KEY (contact_type_id) REFERENCES contact_method_types(id) ON DELETE RESTRICT,
    
    -- Indexes
    INDEX idx_visitor_id (visitor_id),
    INDEX idx_contact_type_id (contact_type_id),
    INDEX idx_is_primary (is_primary),
    
    -- Unique constraint: One contact value per type per visitor
    UNIQUE KEY uk_visitor_contact (visitor_id, contact_type_id, contact_value)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. VISITOR_APPOINTMENTS TABLE
-- Stores visitor appointment/pass requests (without risk_factors JSON)
CREATE TABLE visitor_appointments (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    pass_number VARCHAR(50) UNIQUE NOT NULL,
    visitor_id CHAR(36) NOT NULL,
    person_to_visit VARCHAR(200) NOT NULL,
    department_to_visit_id CHAR(36) NOT NULL,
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
    
    -- Risk assessment (overall flag, details in separate table)
    is_high_risk BOOLEAN DEFAULT FALSE,
    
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
    FOREIGN KEY (department_to_visit_id) REFERENCES departments(id) ON DELETE RESTRICT,
    FOREIGN KEY (approved_by) REFERENCES employees(id) ON DELETE SET NULL,
    FOREIGN KEY (checked_in_by) REFERENCES employees(id) ON DELETE SET NULL,
    FOREIGN KEY (checked_out_by) REFERENCES employees(id) ON DELETE SET NULL,
    
    -- Indexes
    INDEX idx_visitor_id (visitor_id),
    INDEX idx_department_to_visit_id (department_to_visit_id),
    INDEX idx_approval_status (approval_status),
    INDEX idx_visit_date (visit_date),
    INDEX idx_pass_number (pass_number),
    INDEX idx_approved_by (approved_by),
    INDEX idx_is_high_risk (is_high_risk)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. VISITOR_APPOINTMENT_RISK_FACTORS TABLE (4NF - Multi-valued dependency removed)
-- Stores multiple independent risk factors for each appointment
CREATE TABLE visitor_appointment_risk_factors (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    appointment_id CHAR(36) NOT NULL,
    risk_factor_type_id CHAR(36) NOT NULL,
    detected_value TEXT, -- The actual value/reason that triggered this risk factor
    detection_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved BOOLEAN DEFAULT FALSE,
    resolved_by CHAR(36),
    resolved_at TIMESTAMP NULL,
    resolution_notes TEXT,
    
    -- Foreign Keys
    FOREIGN KEY (appointment_id) REFERENCES visitor_appointments(id) ON DELETE CASCADE,
    FOREIGN KEY (risk_factor_type_id) REFERENCES risk_factor_types(id) ON DELETE RESTRICT,
    FOREIGN KEY (resolved_by) REFERENCES employees(id) ON DELETE SET NULL,
    
    -- Indexes
    INDEX idx_appointment_id (appointment_id),
    INDEX idx_risk_factor_type_id (risk_factor_type_id),
    INDEX idx_resolved (resolved),
    
    -- Prevent duplicate risk factors for same appointment
    UNIQUE KEY uk_appointment_risk (appointment_id, risk_factor_type_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. EMPLOYEE_GATE_PASSES TABLE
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

-- 11. SECURITY_LOGS TABLE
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
    INDEX idx_action (action),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. APPROVAL_HISTORY TABLE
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
    INDEX idx_created_at (created_at),
    INDEX idx_action (action)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 13. SYSTEM_SETTINGS TABLE (4NF - Without JSON arrays)
-- Stores system configuration keys only
CREATE TABLE system_settings (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    setting_key VARCHAR(100) UNIQUE NOT NULL,
    setting_type VARCHAR(50) NOT NULL, -- string, integer, boolean, time, json
    description TEXT,
    updated_by CHAR(36),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign Keys
    FOREIGN KEY (updated_by) REFERENCES employees(id) ON DELETE SET NULL,
    
    -- Indexes
    INDEX idx_setting_key (setting_key),
    INDEX idx_setting_type (setting_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 14. SYSTEM_SETTING_VALUES TABLE (4NF - Normalized setting values)
-- Stores actual setting values (for settings that need multiple values)
CREATE TABLE system_setting_values (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    setting_id CHAR(36) NOT NULL,
    value_key VARCHAR(100), -- For nested JSON-like structures (e.g., 'max_companions', 'start_time')
    value_data TEXT NOT NULL,
    value_order INT DEFAULT 0, -- For ordering in arrays
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign Keys
    FOREIGN KEY (setting_id) REFERENCES system_settings(id) ON DELETE CASCADE,
    
    -- Indexes
    INDEX idx_setting_id (setting_id),
    INDEX idx_value_key (value_key),
    INDEX idx_is_active (is_active),
    
    -- Unique constraint for flat key-value pairs
    UNIQUE KEY uk_setting_key_value (setting_id, value_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 15. NOTIFICATIONS TABLE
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

-- Insert positions
INSERT INTO positions (id, position_name, description, is_security_role, is_admin_role) VALUES
(UUID(), 'Administrator', 'System administrator with full access', FALSE, TRUE),
(UUID(), 'Security Guard', 'Campus security personnel', TRUE, FALSE),
(UUID(), 'Faculty', 'Teaching staff', FALSE, FALSE),
(UUID(), 'Department Head', 'Head of department', FALSE, TRUE),
(UUID(), 'Staff', 'General staff member', FALSE, FALSE),
(UUID(), 'IT Support', 'Information technology support', FALSE, FALSE),
(UUID(), 'HR Manager', 'Human resources manager', FALSE, TRUE),
(UUID(), 'Finance Officer', 'Finance department officer', FALSE, FALSE),
(UUID(), 'Registrar', 'Office of the registrar', FALSE, FALSE),
(UUID(), 'Librarian', 'Library staff', FALSE, FALSE);

-- Insert departments
INSERT INTO departments (id, department_name, department_code, description) VALUES
(UUID(), 'Administration', 'ADMIN', 'Administrative office'),
(UUID(), 'Security', 'SEC', 'Campus security office'),
(UUID(), 'Academic Affairs', 'ACAD', 'Academic affairs office'),
(UUID(), 'Finance', 'FIN', 'Finance and accounting'),
(UUID(), 'Human Resources', 'HR', 'Human resources department'),
(UUID(), 'IT Department', 'IT', 'Information technology department'),
(UUID(), 'Registrar', 'REG', 'Office of the registrar'),
(UUID(), 'Library', 'LIB', 'Campus library'),
(UUID(), 'Student Affairs', 'SA', 'Student affairs office'),
(UUID(), 'Maintenance', 'MAINT', 'Facilities and maintenance');

-- Insert contact method types
INSERT INTO contact_method_types (id, type_name, description) VALUES
(UUID(), 'email', 'Email address'),
(UUID(), 'mobile', 'Mobile phone number'),
(UUID(), 'landline', 'Landline phone number'),
(UUID(), 'fax', 'Fax number'),
(UUID(), 'other', 'Other contact method');

-- Insert risk factor types
INSERT INTO risk_factor_types (id, factor_name, description, severity_level, requires_manual_approval) VALUES
(UUID(), 'high_value_department', 'Visit to high-security department (Finance, IT)', 'high', TRUE),
(UUID(), 'multiple_companions', 'More than 2 companions', 'medium', TRUE),
(UUID(), 'after_hours', 'Visit scheduled outside working hours', 'high', TRUE),
(UUID(), 'extended_duration', 'Visit duration exceeds 4 hours', 'medium', TRUE),
(UUID(), 'restricted_purpose', 'Purpose requires special clearance', 'high', TRUE),
(UUID(), 'first_time_visitor', 'First visit to campus', 'low', FALSE),
(UUID(), 'no_prior_appointment', 'Walk-in without appointment', 'medium', TRUE),
(UUID(), 'vehicle_entry', 'Requesting vehicle access', 'medium', FALSE);

-- Insert default system settings
INSERT INTO system_settings (id, setting_key, setting_type, description) VALUES
(UUID(), 'approval_rules', 'json', 'Automatic approval configuration rules'),
(UUID(), 'working_hours_start', 'time', 'Campus working hours start time'),
(UUID(), 'working_hours_end', 'time', 'Campus working hours end time'),
(UUID(), 'max_pass_duration_hours', 'integer', 'Maximum duration for a single pass in hours'),
(UUID(), 'auto_approve_max_companions', 'integer', 'Maximum companions for auto-approval');

-- Insert system setting values
-- Working hours
INSERT INTO system_setting_values (id, setting_id, value_key, value_data) 
SELECT UUID(), id, NULL, '08:00' FROM system_settings WHERE setting_key = 'working_hours_start';

INSERT INTO system_setting_values (id, setting_id, value_key, value_data)
SELECT UUID(), id, NULL, '17:00' FROM system_settings WHERE setting_key = 'working_hours_end';

-- Max duration
INSERT INTO system_setting_values (id, setting_id, value_key, value_data)
SELECT UUID(), id, NULL, '8' FROM system_settings WHERE setting_key = 'max_pass_duration_hours';

-- Max companions for auto-approval
INSERT INTO system_setting_values (id, setting_id, value_key, value_data)
SELECT UUID(), id, NULL, '2' FROM system_settings WHERE setting_key = 'auto_approve_max_companions';

-- ============================================
-- VIEWS FOR COMMON QUERIES (WITH 4NF JOINS)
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
    v.company_organization,
    va.person_to_visit,
    d.department_name AS department_to_visit,
    va.purpose_of_visit,
    va.number_of_companions,
    CONCAT(e.first_name, ' ', e.last_name) AS approved_by_name,
    va.approved_at,
    va.is_high_risk,
    va.created_at
FROM visitor_appointments va
INNER JOIN visitors v ON va.visitor_id = v.id
INNER JOIN departments d ON va.department_to_visit_id = d.id
LEFT JOIN employees e ON va.approved_by = e.id
WHERE va.approval_status != 'cancelled';

-- View: Visitor Contact Information
CREATE VIEW vw_visitor_contacts AS
SELECT 
    v.id AS visitor_id,
    CONCAT(v.first_name, ' ', v.last_name) AS visitor_name,
    v.id_number,
    v.company_organization,
    cmt.type_name AS contact_type,
    vcm.contact_value,
    vcm.is_primary,
    vcm.is_verified
FROM visitors v
INNER JOIN visitor_contact_methods vcm ON v.id = vcm.visitor_id
INNER JOIN contact_method_types cmt ON vcm.contact_type_id = cmt.id
ORDER BY v.last_name, v.first_name, vcm.is_primary DESC;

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
    p.position_name,
    d.department_name,
    e.email AS employee_email,
    egp.purpose,
    egp.destination,
    CONCAT(approver.first_name, ' ', approver.last_name) AS approved_by_name,
    egp.approved_at,
    egp.created_at
FROM employee_gate_passes egp
INNER JOIN employees e ON egp.employee_id = e.id
INNER JOIN positions p ON e.position_id = p.id
INNER JOIN departments d ON e.department_id = d.id
LEFT JOIN employees approver ON egp.approved_by = approver.id;

-- View: Employee Directory
CREATE VIEW vw_employee_directory AS
SELECT 
    e.id,
    e.employee_id,
    CONCAT(e.first_name, ' ', e.last_name) AS full_name,
    e.first_name,
    e.last_name,
    e.middle_name,
    e.email,
    e.phone_number,
    p.position_name,
    p.is_security_role,
    p.is_admin_role,
    d.department_name,
    d.department_code,
    e.is_active,
    e.created_at
FROM employees e
INNER JOIN positions p ON e.position_id = p.id
INNER JOIN departments d ON e.department_id = d.id;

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
    gp.position_name AS scanned_by_position,
    -- Visitor details
    va.pass_number AS visitor_pass_number,
    CONCAT(v.first_name, ' ', v.last_name) AS visitor_name,
    va.person_to_visit AS visitor_person_to_visit,
    vd.department_name AS visitor_department,
    -- Employee details
    egp.pass_number AS employee_pass_number,
    CONCAT(emp.first_name, ' ', emp.last_name) AS employee_name,
    ed.department_name AS employee_department,
    ep.position_name AS employee_position,
    sl.notes,
    sl.flagged_reason
FROM security_logs sl
INNER JOIN employees guard ON sl.scanned_by = guard.id
INNER JOIN positions gp ON guard.position_id = gp.id
LEFT JOIN visitor_appointments va ON sl.visitor_appointment_id = va.id
LEFT JOIN visitors v ON va.visitor_id = v.id
LEFT JOIN departments vd ON va.department_to_visit_id = vd.id
LEFT JOIN employee_gate_passes egp ON sl.employee_gate_pass_id = egp.id
LEFT JOIN employees emp ON egp.employee_id = emp.id
LEFT JOIN departments ed ON emp.department_id = ed.id
LEFT JOIN positions ep ON emp.position_id = ep.id
ORDER BY sl.scan_timestamp DESC;

-- View: Visitor Appointment Risk Factors
CREATE VIEW vw_appointment_risk_details AS
SELECT 
    va.id AS appointment_id,
    va.pass_number,
    CONCAT(v.first_name, ' ', v.last_name) AS visitor_name,
    va.visit_date,
    va.visit_time,
    va.is_high_risk,
    rf.factor_name,
    rf.severity_level,
    rf.requires_manual_approval,
    varf.detected_value,
    varf.detection_timestamp,
    varf.resolved,
    CONCAT(resolver.first_name, ' ', resolver.last_name) AS resolved_by_name,
    varf.resolved_at,
    varf.resolution_notes
FROM visitor_appointments va
INNER JOIN visitors v ON va.visitor_id = v.id
INNER JOIN visitor_appointment_risk_factors varf ON va.id = varf.appointment_id
INNER JOIN risk_factor_types rf ON varf.risk_factor_type_id = rf.id
LEFT JOIN employees resolver ON varf.resolved_by = resolver.id;

-- View: Pending Approvals Dashboard
CREATE VIEW vw_pending_approvals AS
SELECT 
    'visitor' AS approval_type,
    va.id,
    va.pass_number,
    CONCAT(v.first_name, ' ', v.last_name) AS requester_name,
    va.visit_date AS scheduled_date,
    va.visit_time AS scheduled_time,
    va.purpose_of_visit AS purpose,
    d.department_name AS department,
    va.is_high_risk,
    va.created_at
FROM visitor_appointments va
INNER JOIN visitors v ON va.visitor_id = v.id
INNER JOIN departments d ON va.department_to_visit_id = d.id
WHERE va.approval_status = 'pending'

UNION ALL

SELECT 
    'employee' AS approval_type,
    egp.id,
    egp.pass_number,
    CONCAT(e.first_name, ' ', e.last_name) AS requester_name,
    egp.departure_date AS scheduled_date,
    egp.departure_time AS scheduled_time,
    egp.purpose,
    d.department_name AS department,
    FALSE AS is_high_risk,
    egp.created_at
FROM employee_gate_passes egp
INNER JOIN employees e ON egp.employee_id = e.id
INNER JOIN departments d ON e.department_id = d.id
WHERE egp.approval_status = 'pending'
ORDER BY created_at ASC;

-- ============================================
-- STORED PROCEDURES (Updated for 4NF)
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

-- Procedure: Add Risk Factor to Appointment
DELIMITER //
CREATE PROCEDURE sp_add_risk_factor_to_appointment(
    IN p_appointment_id CHAR(36),
    IN p_risk_factor_name VARCHAR(100),
    IN p_detected_value TEXT
)
BEGIN
    DECLARE v_risk_factor_id CHAR(36);
    DECLARE v_requires_approval BOOLEAN;
    
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;
    
    START TRANSACTION;
    
    -- Get risk factor ID
    SELECT id, requires_manual_approval 
    INTO v_risk_factor_id, v_requires_approval
    FROM risk_factor_types 
    WHERE factor_name = p_risk_factor_name AND is_active = TRUE
    LIMIT 1;
    
    -- Insert risk factor
    INSERT INTO visitor_appointment_risk_factors (
        id, appointment_id, risk_factor_type_id, detected_value
    ) VALUES (
        UUID(), p_appointment_id, v_risk_factor_id, p_detected_value
    );
    
    -- Update appointment risk flag
    IF v_requires_approval THEN
        UPDATE visitor_appointments
        SET is_high_risk = TRUE
        WHERE id = p_appointment_id;
    END IF;
    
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
-- Get all employees with their positions and departments
SELECT * FROM vw_employee_directory WHERE is_active = TRUE ORDER BY department_name, position_name, full_name;

-- Get visitor with all contact methods
SELECT * FROM vw_visitor_contacts WHERE visitor_id = 'YOUR_VISITOR_ID';

-- Get all pending visitor appointments
SELECT * FROM vw_pending_approvals WHERE approval_type = 'visitor';

-- Get today's visitor appointments
SELECT * FROM vw_active_visitor_appointments 
WHERE visit_date = CURDATE() 
ORDER BY visit_time;

-- Get appointments with risk factors
SELECT * FROM vw_appointment_risk_details 
WHERE resolved = FALSE
ORDER BY severity_level DESC, detection_timestamp DESC;

-- Get security logs for today
SELECT * FROM vw_security_logs_detailed 
WHERE DATE(scan_timestamp) = CURDATE()
ORDER BY scan_timestamp DESC;

-- Get all security guards
SELECT * FROM vw_employee_directory 
WHERE is_security_role = TRUE AND is_active = TRUE;

-- Get all administrators
SELECT * FROM vw_employee_directory 
WHERE is_admin_role = TRUE AND is_active = TRUE;

-- Get employee gate passes by status
SELECT * FROM vw_employee_gate_passes 
WHERE approval_status = 'approved' 
AND departure_date >= CURDATE();

-- Count visitors by department (for reports)
SELECT 
    d.department_name,
    COUNT(*) as visitor_count,
    COUNT(CASE WHEN va.approval_status = 'approved' THEN 1 END) as approved_count
FROM visitor_appointments va
INNER JOIN departments d ON va.department_to_visit_id = d.id
WHERE va.visit_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
GROUP BY d.department_name
ORDER BY visitor_count DESC;

-- Get high-risk appointments requiring attention
SELECT 
    va.*,
    COUNT(varf.id) AS risk_factor_count
FROM visitor_appointments va
INNER JOIN visitor_appointment_risk_factors varf ON va.id = varf.appointment_id
WHERE va.approval_status = 'pending' AND va.is_high_risk = TRUE
GROUP BY va.id
ORDER BY risk_factor_count DESC, va.created_at ASC;

-- Get unread notifications for an employee
SELECT * FROM notifications 
WHERE employee_id = 'YOUR_EMPLOYEE_ID' 
AND is_read = FALSE 
ORDER BY created_at DESC;
*/
