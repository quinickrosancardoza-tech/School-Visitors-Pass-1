-- ============================================
-- INITAO COLLEGE VISITOR PASS SYSTEM
-- 4NF NORMALIZED DATABASE SCHEMA
-- ============================================

-- ============================================
-- ENTITY RELATIONSHIP DIAGRAM WITH CARDINALITY
-- ============================================

/*
CARDINALITY NOTATION:
  1      = Exactly one
  0..1   = Zero or one
  1..*   = One or many
  0..*   = Zero or many

==============================================
CORE ENTITY RELATIONSHIPS
==============================================

┌─────────────┐
│  positions  │
└──────┬──────┘
       │ 1
       │
       │ *
┌──────┴──────────┐
│   employees     │────────────┐
└──────┬──────────┘            │
       │ 1                     │ 1
       │                       │
       │ *                     │ *
┌──────┴──────────┐    ┌───────┴────────────┐
│  departments    │    │ login_history      │
└─────────────────┘    └────────────────────┘


==============================================
VISITOR APPOINTMENT SYSTEM RELATIONSHIPS
==============================================

┌──────────────┐         ┌─────────────────────┐
│   id_types   │ 1    *  │      visitors       │
└──────────────┘─────────└──────────┬──────────┘
                                    │ 1
                                    │
                                    │ *
                         ┌──────────┴──────────────────┐
                         │  visitor_appointments       │
                         └──────────┬──────────────────┘
                                    │ 1
        ┌───────────────────────────┼───────────────────────────┐
        │                           │                           │
        │ *                         │ *                         │ *
┌───────┴────────────┐   ┌──────────┴──────────┐   ┌──────────┴──────────────┐
│  employees         │   │ visit_purposes      │   │ visitor_entry_exit_logs │
│ (to_visit)         │   └─────────────────────┘   └──────────┬──────────────┘
└────────────────────┘                                        │
        │ 1 (approver)                                        │ *
        │                                                     │
        └─────────────────────────────────────────────────────┘
                                                              │ *
                                                              │
                                                              │ 1
                                                   ┌──────────┴──────────┐
                                                   │  employees          │
                                                   │  (security_guard)   │
                                                   └─────────────────────┘

┌─────────────────┐
│ gate_locations  │ 1
└────────┬────────┘
         │
         │ *
┌────────┴───────────────────┐
│ visitor_entry_exit_logs    │
└────────────────────────────┘


==============================================
EMPLOYEE GATE PASS SYSTEM RELATIONSHIPS
==============================================

┌─────────────────────┐
│ gate_pass_purposes  │ 1
└──────────┬──────────┘
           │
           │ *
┌──────────┴──────────────────┐
│  employee_gate_passes       │
└──────────┬──────────────────┘
           │ 1
    ┌──────┼──────┐
    │      │      │
    │ *    │ *    │ *
┌───┴────┐ │   ┌──┴────────────────────────┐
│employees│ │   │ employee_gate_pass_logs   │
│(owner) │ │   └──────────┬────────────────┘
└────────┘ │              │ *
           │              │
           │ 1 (approver) │ 1
           └──────────────┤
                   ┌──────┴──────────────┐
                   │  employees          │
                   │  (security_guard)   │
                   └─────────────────────┘

┌─────────────────┐
│ gate_locations  │ 1
└────────┬────────┘
         │
         │ *
┌────────┴──────────────────┐
│ employee_gate_pass_logs   │
└───────────────────────────┘


==============================================
IT SUPPORT SYSTEM RELATIONSHIPS
==============================================

┌──────────────────────┐
│  ticket_categories   │ 1
└──────────┬───────────┘
           │
           │ *
┌──────────┴──────────────────┐
│  it_support_tickets         │
└──────────┬──────────────────┘
           │ 1
    ┌──────┼────────────────┬─────────────┐
    │      │                │             │
    │ *    │ *              │ *           │ *
┌───┴────┐ │      ┌─────────┴────────┐ ┌─┴──────────────────┐
│employees│ │      │ ticket_comments  │ │ ticket_attachments │
│(creator)│ │      └─────────┬────────┘ └─────────┬──────────┘
└────────┘ │                │ *                   │ *
           │ 1 (assigned)   │                     │
           │                │ 1                   │ 1
           │                └─────────┬───────────┘
           │ 1 (resolver)             │
           └──────────────────────────┤
                             ┌────────┴────────┐
                             │   employees     │
                             └─────────────────┘


==============================================
SECURITY INCIDENT SYSTEM RELATIONSHIPS
==============================================

┌──────────────────┐
│ incident_types   │ 1
└────────┬─────────┘
         │
         │ *
┌────────┴────────────────────┐
│  security_incidents         │
└────────┬────────────────────┘
         │ 1
    ┌────┼─────────────────┬──────────────────────┬─────────────────┐
    │    │                 │                      │                 │
    │ *  │ *               │ *                    │ *               │ *
┌───┴──┐ │   ┌─────────────┴──────────┐ ┌────────┴──────────┐  ┌──┴────────────────────┐
│employees│   │ incident_attachments   │ │ gate_locations    │  │ incident_persons_      │
│(reporter)   └────────────┬───────────┘ └───────────────────┘  │ involved              │
└────────┘                 │ *                                   └──────┬────────────────┘
         │ 1 (resolver)    │                                            │ *
         └─────────────────┤                                            │
                  ┌────────┴────────┐                          ┌────────┼────────┐
                  │   employees     │                          │        │        │
                  └─────────────────┘                          │ 0..1   │ 0..1   │ 0..1
                                                        ┌──────┴──┐  ┌──┴────┐   │
                                                        │employees│  │visitors│   │ (other_person)
                                                        └─────────┘  └────────┘


==============================================
AUDIT & LOGGING RELATIONSHIPS
==============================================

┌─────────────────┐
│   employees     │ 1
└────────┬────────┘
         │
    ┌────┼────┐
    │    │    │
    │ *  │ *  │ *
┌───┴──┐ │  ┌─┴──────────────┐
│audit_│ │  │ login_history  │
│logs  │ │  └────────────────┘
└──────┘ │
         │
         └──> (references any table via table_name + record_id)


==============================================
DETAILED RELATIONSHIP SPECIFICATIONS
==============================================

TABLE: employees
├─ positions (N:1) - Each employee has ONE position
│  Foreign Key: position_id → positions.position_id
│  Cardinality: MANY employees : ONE position
│
├─ departments (N:1) - Each employee belongs to ONE department (optional)
│  Foreign Key: department_id → departments.department_id
│  Cardinality: MANY employees : ONE department (nullable)
│
└─ Self-referential relationships as:
   ├─ Appointment Approver (1:N)
   ├─ Gate Pass Approver (1:N)
   ├─ Security Guard logging entries (1:N)
   ├─ Ticket Creator (1:N)
   ├─ Ticket Resolver (1:N)
   ├─ Incident Reporter (1:N)
   └─ Incident Resolver (1:N)

TABLE: visitors
├─ id_types (N:1) - Each visitor has ONE ID type
│  Foreign Key: id_type_id → id_types.id_type_id
│  Cardinality: MANY visitors : ONE id_type
│
└─ visitor_appointments (1:N) - One visitor can have MANY appointments
   Foreign Key: visitor_appointments.visitor_id → visitors.visitor_id
   Cardinality: ONE visitor : MANY appointments

TABLE: visitor_appointments
├─ visitors (N:1) - Each appointment belongs to ONE visitor
│  Foreign Key: visitor_id → visitors.visitor_id
│  Cardinality: MANY appointments : ONE visitor
│
├─ employees (N:1) - Each appointment is with ONE employee (to visit)
│  Foreign Key: employee_to_visit_id → employees.employee_id
│  Cardinality: MANY appointments : ONE employee
│
├─ employees (N:1) - Each appointment may be approved by ONE employee (optional)
│  Foreign Key: approved_by → employees.employee_id
│  Cardinality: MANY appointments : ONE approver (nullable)
│
├─ visit_purposes (N:1) - Each appointment has ONE purpose
│  Foreign Key: purpose_id → visit_purposes.purpose_id
│  Cardinality: MANY appointments : ONE purpose
│
├─ departments (N:1) - Each appointment is for ONE department (optional)
│  Foreign Key: department_id → departments.department_id
│  Cardinality: MANY appointments : ONE department (nullable)
│
└─ visitor_entry_exit_logs (1:N) - One appointment can have MANY entry/exit logs
   Foreign Key: visitor_entry_exit_logs.appointment_id → visitor_appointments.appointment_id
   Cardinality: ONE appointment : MANY logs

TABLE: visitor_entry_exit_logs
├─ visitor_appointments (N:1) - Each log belongs to ONE appointment
│  Foreign Key: appointment_id → visitor_appointments.appointment_id
│  Cardinality: MANY logs : ONE appointment
│
├─ employees (N:1) - Each log is created by ONE security guard
│  Foreign Key: security_guard_id → employees.employee_id
│  Cardinality: MANY logs : ONE security guard
│
└─ gate_locations (N:1) - Each log is at ONE gate location (optional)
   Foreign Key: gate_location_id → gate_locations.location_id
   Cardinality: MANY logs : ONE location (nullable)

TABLE: employee_gate_passes
├─ employees (N:1) - Each gate pass belongs to ONE employee
│  Foreign Key: employee_id → employees.employee_id
│  Cardinality: MANY gate passes : ONE employee
│
├─ employees (N:1) - Each gate pass may be approved by ONE employee (optional)
│  Foreign Key: approved_by → employees.employee_id
│  Cardinality: MANY gate passes : ONE approver (nullable)
│
├─ gate_pass_purposes (N:1) - Each gate pass has ONE purpose
│  Foreign Key: gate_purpose_id → gate_pass_purposes.gate_purpose_id
│  Cardinality: MANY gate passes : ONE purpose
│
└─ employee_gate_pass_logs (1:N) - One gate pass can have MANY logs
   Foreign Key: employee_gate_pass_logs.gate_pass_id → employee_gate_passes.gate_pass_id
   Cardinality: ONE gate pass : MANY logs

TABLE: employee_gate_pass_logs
├─ employee_gate_passes (N:1) - Each log belongs to ONE gate pass
│  Foreign Key: gate_pass_id → employee_gate_passes.gate_pass_id
│  Cardinality: MANY logs : ONE gate pass
│
├─ employees (N:1) - Each log is created by ONE security guard
│  Foreign Key: security_guard_id → employees.employee_id
│  Cardinality: MANY logs : ONE security guard
│
└─ gate_locations (N:1) - Each log is at ONE gate location (optional)
   Foreign Key: gate_location_id → gate_locations.location_id
   Cardinality: MANY logs : ONE location (nullable)

TABLE: it_support_tickets
├─ employees (N:1) - Each ticket is created by ONE employee
│  Foreign Key: employee_id → employees.employee_id
│  Cardinality: MANY tickets : ONE creator
│
├─ employees (N:1) - Each ticket may be assigned to ONE employee (optional)
│  Foreign Key: assigned_to → employees.employee_id
│  Cardinality: MANY tickets : ONE assignee (nullable)
│
├─ employees (N:1) - Each ticket may be resolved by ONE employee (optional)
│  Foreign Key: resolved_by → employees.employee_id
│  Cardinality: MANY tickets : ONE resolver (nullable)
│
├─ ticket_categories (N:1) - Each ticket has ONE category
│  Foreign Key: category_id → ticket_categories.category_id
│  Cardinality: MANY tickets : ONE category
│
├─ ticket_comments (1:N) - One ticket can have MANY comments
│  Foreign Key: ticket_comments.ticket_id → it_support_tickets.ticket_id
│  Cardinality: ONE ticket : MANY comments
│
└─ ticket_attachments (1:N) - One ticket can have MANY attachments
   Foreign Key: ticket_attachments.ticket_id → it_support_tickets.ticket_id
   Cardinality: ONE ticket : MANY attachments

TABLE: ticket_comments
└─ employees (N:1) - Each comment is created by ONE employee
   Foreign Key: employee_id → employees.employee_id
   Cardinality: MANY comments : ONE employee

TABLE: ticket_attachments
└─ employees (N:1) - Each attachment is uploaded by ONE employee
   Foreign Key: uploaded_by → employees.employee_id
   Cardinality: MANY attachments : ONE uploader

TABLE: security_incidents
├─ incident_types (N:1) - Each incident has ONE type
│  Foreign Key: incident_type_id → incident_types.incident_type_id
│  Cardinality: MANY incidents : ONE type
│
├─ employees (N:1) - Each incident is reported by ONE employee
│  Foreign Key: reported_by → employees.employee_id
│  Cardinality: MANY incidents : ONE reporter
│
├─ employees (N:1) - Each incident may be resolved by ONE employee (optional)
│  Foreign Key: resolved_by → employees.employee_id
│  Cardinality: MANY incidents : ONE resolver (nullable)
│
├─ gate_locations (N:1) - Each incident may occur at ONE location (optional)
│  Foreign Key: location_id → gate_locations.location_id
│  Cardinality: MANY incidents : ONE location (nullable)
│
├─ incident_attachments (1:N) - One incident can have MANY attachments
│  Foreign Key: incident_attachments.incident_id → security_incidents.incident_id
│  Cardinality: ONE incident : MANY attachments
│
└─ incident_persons_involved (1:N) - One incident can involve MANY persons
   Foreign Key: incident_persons_involved.incident_id → security_incidents.incident_id
   Cardinality: ONE incident : MANY persons

TABLE: incident_persons_involved
├─ employees (N:1) - Each involved person may be ONE employee (optional)
│  Foreign Key: employee_id → employees.employee_id
│  Cardinality: MANY persons : ONE employee (nullable, if person_type='employee')
│
└─ visitors (N:1) - Each involved person may be ONE visitor (optional)
   Foreign Key: visitor_id → visitors.visitor_id
   Cardinality: MANY persons : ONE visitor (nullable, if person_type='visitor')

TABLE: incident_attachments
└─ employees (N:1) - Each attachment is uploaded by ONE employee
   Foreign Key: uploaded_by → employees.employee_id
   Cardinality: MANY attachments : ONE uploader

TABLE: audit_logs
└─ employees (N:1) - Each audit log may be performed by ONE employee (optional)
   Foreign Key: performed_by → employees.employee_id
   Cardinality: MANY audit logs : ONE employee (nullable)
   Note: Polymorphic relationship via table_name + record_id to any table

TABLE: login_history
└─ employees (N:1) - Each login attempt belongs to ONE employee
   Foreign Key: employee_id → employees.employee_id
   Cardinality: MANY login attempts : ONE employee

==============================================
RELATIONSHIP SUMMARY BY CARDINALITY TYPE
==============================================

ONE-TO-MANY (1:N) RELATIONSHIPS: 35
├─ positions → employees
├─ departments → employees
├─ id_types → visitors
├─ visitors → visitor_appointments
├─ employees → visitor_appointments (employee_to_visit)
├─ employees → visitor_appointments (approver)
├─ visit_purposes → visitor_appointments
├─ departments → visitor_appointments
├─ visitor_appointments → visitor_entry_exit_logs
├─ employees → visitor_entry_exit_logs (security_guard)
├─ gate_locations → visitor_entry_exit_logs
├─ employees → employee_gate_passes (owner)
├─ employees → employee_gate_passes (approver)
├─ gate_pass_purposes → employee_gate_passes
├─ employee_gate_passes → employee_gate_pass_logs
├─ employees → employee_gate_pass_logs (security_guard)
├─ gate_locations → employee_gate_pass_logs
├─ employees → it_support_tickets (creator)
├─ employees → it_support_tickets (assigned)
├─ employees → it_support_tickets (resolver)
├─ ticket_categories → it_support_tickets
├─ it_support_tickets → ticket_comments
├─ it_support_tickets → ticket_attachments
├─ employees → ticket_comments
├─ employees → ticket_attachments (uploader)
├─ incident_types → security_incidents
├─ employees → security_incidents (reporter)
├─ employees → security_incidents (resolver)
├─ gate_locations → security_incidents
├─ security_incidents → incident_attachments
├─ security_incidents → incident_persons_involved
├─ employees → incident_persons_involved
├─ visitors → incident_persons_involved
├─ employees → incident_attachments (uploader)
└─ employees → login_history

MANY-TO-MANY (M:N) RELATIONSHIPS: 1
└─ security_incidents ↔ (employees + visitors + others)
   via incident_persons_involved junction table

POLYMORPHIC RELATIONSHIPS: 1
└─ audit_logs → any table (via table_name + record_id)

*/

-- ============================================
-- LOOKUP TABLES (Reference Data)
-- ============================================

-- Standardized position titles
CREATE TABLE positions (
    position_id SERIAL PRIMARY KEY,
    position_name VARCHAR(100) NOT NULL UNIQUE,
    position_category VARCHAR(50) NOT NULL, -- 'security', 'faculty', 'admin', 'staff'
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Department lookup
CREATE TABLE departments (
    department_id SERIAL PRIMARY KEY,
    department_name VARCHAR(100) NOT NULL UNIQUE,
    department_code VARCHAR(20) UNIQUE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ID types for visitor identification
CREATE TABLE id_types (
    id_type_id SERIAL PRIMARY KEY,
    id_type_name VARCHAR(50) NOT NULL UNIQUE, -- 'Driver License', 'National ID', 'Passport', etc.
    requires_expiry BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true
);

-- Visit purposes
CREATE TABLE visit_purposes (
    purpose_id SERIAL PRIMARY KEY,
    purpose_name VARCHAR(100) NOT NULL UNIQUE,
    risk_level VARCHAR(20) NOT NULL CHECK (risk_level IN ('low', 'high')),
    requires_approval BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true
);

-- Gate pass purposes
CREATE TABLE gate_pass_purposes (
    gate_purpose_id SERIAL PRIMARY KEY,
    purpose_name VARCHAR(100) NOT NULL UNIQUE,
    requires_approval BOOLEAN DEFAULT true,
    is_active BOOLEAN DEFAULT true
);

-- IT ticket categories
CREATE TABLE ticket_categories (
    category_id SERIAL PRIMARY KEY,
    category_name VARCHAR(100) NOT NULL UNIQUE,
    default_priority VARCHAR(20) DEFAULT 'medium',
    is_active BOOLEAN DEFAULT true
);

-- Security incident types
CREATE TABLE incident_types (
    incident_type_id SERIAL PRIMARY KEY,
    type_name VARCHAR(100) NOT NULL UNIQUE,
    default_severity VARCHAR(20) DEFAULT 'medium',
    requires_immediate_action BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true
);

-- Gate locations
CREATE TABLE gate_locations (
    location_id SERIAL PRIMARY KEY,
    location_name VARCHAR(100) NOT NULL UNIQUE,
    location_code VARCHAR(20) UNIQUE,
    is_active BOOLEAN DEFAULT true
);

-- ============================================
-- CORE ENTITIES
-- ============================================

-- Employee accounts (includes security guards, admins, faculty)
CREATE TABLE employees (
    employee_id SERIAL PRIMARY KEY,
    employee_number VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    position_id INTEGER NOT NULL REFERENCES positions(position_id),
    department_id INTEGER REFERENCES departments(department_id),
    phone_number VARCHAR(20),
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
    hire_date DATE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    last_login TIMESTAMPTZ
);

-- Visitors information
CREATE TABLE visitors (
    visitor_id SERIAL PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    middle_name VARCHAR(100),
    id_number VARCHAR(100) NOT NULL,
    id_type_id INTEGER NOT NULL REFERENCES id_types(id_type_id),
    phone_number VARCHAR(20),
    email VARCHAR(255),
    address TEXT,
    company_organization VARCHAR(255),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(id_number, id_type_id)
);

-- ============================================
-- VISITOR APPOINTMENT SYSTEM
-- ============================================

-- Visitor appointments
CREATE TABLE visitor_appointments (
    appointment_id SERIAL PRIMARY KEY,
    visitor_id INTEGER NOT NULL REFERENCES visitors(visitor_id) ON DELETE CASCADE,
    employee_to_visit_id INTEGER NOT NULL REFERENCES employees(employee_id),
    purpose_id INTEGER NOT NULL REFERENCES visit_purposes(purpose_id),
    purpose_description TEXT,
    visit_date DATE NOT NULL,
    visit_time TIME NOT NULL,
    expected_duration_minutes INTEGER,
    department_id INTEGER REFERENCES departments(department_id),
    approval_status VARCHAR(20) DEFAULT 'pending' CHECK (
        approval_status IN ('pending', 'auto_approved', 'approved', 'rejected', 'cancelled')
    ),
    risk_level VARCHAR(20) NOT NULL CHECK (risk_level IN ('low', 'high')),
    approved_by INTEGER REFERENCES employees(employee_id),
    approval_timestamp TIMESTAMPTZ,
    approval_notes TEXT,
    rejection_reason TEXT,
    pass_qr_code TEXT UNIQUE,
    check_in_time TIMESTAMPTZ,
    check_out_time TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- EMPLOYEE GATE PASS SYSTEM
-- ============================================

-- Employee gate passes
CREATE TABLE employee_gate_passes (
    gate_pass_id SERIAL PRIMARY KEY,
    employee_id INTEGER NOT NULL REFERENCES employees(employee_id) ON DELETE CASCADE,
    gate_purpose_id INTEGER NOT NULL REFERENCES gate_pass_purposes(gate_purpose_id),
    purpose_description TEXT,
    destination VARCHAR(255),
    departure_time TIMESTAMPTZ NOT NULL,
    expected_return_time TIMESTAMPTZ,
    actual_return_time TIMESTAMPTZ,
    approval_status VARCHAR(20) DEFAULT 'pending' CHECK (
        approval_status IN ('pending', 'approved', 'rejected', 'cancelled', 'completed')
    ),
    approved_by INTEGER REFERENCES employees(employee_id),
    approval_timestamp TIMESTAMPTZ,
    approval_notes TEXT,
    rejection_reason TEXT,
    pass_qr_code TEXT UNIQUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- ENTRY/EXIT LOGGING SYSTEM
-- ============================================

-- Visitor entry/exit logs (normalized from polymorphic relationship)
CREATE TABLE visitor_entry_exit_logs (
    log_id SERIAL PRIMARY KEY,
    appointment_id INTEGER NOT NULL REFERENCES visitor_appointments(appointment_id) ON DELETE CASCADE,
    action_type VARCHAR(20) NOT NULL CHECK (action_type IN ('entry', 'exit')),
    timestamp TIMESTAMPTZ DEFAULT NOW(),
    security_guard_id INTEGER NOT NULL REFERENCES employees(employee_id),
    gate_location_id INTEGER REFERENCES gate_locations(location_id),
    temperature_reading DECIMAL(4,2),
    health_declaration_status VARCHAR(20),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Employee gate pass logs (normalized from polymorphic relationship)
CREATE TABLE employee_gate_pass_logs (
    log_id SERIAL PRIMARY KEY,
    gate_pass_id INTEGER NOT NULL REFERENCES employee_gate_passes(gate_pass_id) ON DELETE CASCADE,
    action_type VARCHAR(20) NOT NULL CHECK (action_type IN ('departure', 'return')),
    timestamp TIMESTAMPTZ DEFAULT NOW(),
    security_guard_id INTEGER NOT NULL REFERENCES employees(employee_id),
    gate_location_id INTEGER REFERENCES gate_locations(location_id),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- IT SUPPORT SYSTEM
-- ============================================

-- IT support tickets
CREATE TABLE it_support_tickets (
    ticket_id SERIAL PRIMARY KEY,
    ticket_number VARCHAR(50) NOT NULL UNIQUE,
    employee_id INTEGER NOT NULL REFERENCES employees(employee_id) ON DELETE CASCADE,
    category_id INTEGER NOT NULL REFERENCES ticket_categories(category_id),
    subject VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
    status VARCHAR(20) DEFAULT 'open' CHECK (
        status IN ('open', 'in_progress', 'waiting_response', 'resolved', 'closed')
    ),
    assigned_to INTEGER REFERENCES employees(employee_id),
    resolved_by INTEGER REFERENCES employees(employee_id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    resolved_at TIMESTAMPTZ,
    closed_at TIMESTAMPTZ
);

-- IT ticket comments/updates
CREATE TABLE ticket_comments (
    comment_id SERIAL PRIMARY KEY,
    ticket_id INTEGER NOT NULL REFERENCES it_support_tickets(ticket_id) ON DELETE CASCADE,
    employee_id INTEGER NOT NULL REFERENCES employees(employee_id),
    comment_text TEXT NOT NULL,
    is_internal BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- IT ticket attachments
CREATE TABLE ticket_attachments (
    attachment_id SERIAL PRIMARY KEY,
    ticket_id INTEGER NOT NULL REFERENCES it_support_tickets(ticket_id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_path TEXT NOT NULL,
    file_size_bytes INTEGER,
    uploaded_by INTEGER NOT NULL REFERENCES employees(employee_id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- SECURITY INCIDENT SYSTEM
-- ============================================

-- Security incidents
CREATE TABLE security_incidents (
    incident_id SERIAL PRIMARY KEY,
    incident_number VARCHAR(50) NOT NULL UNIQUE,
    incident_type_id INTEGER NOT NULL REFERENCES incident_types(incident_type_id),
    reported_by INTEGER NOT NULL REFERENCES employees(employee_id),
    incident_timestamp TIMESTAMPTZ NOT NULL,
    location_id INTEGER REFERENCES gate_locations(location_id),
    location_description TEXT,
    severity VARCHAR(20) DEFAULT 'medium' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    description TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'reported' CHECK (
        status IN ('reported', 'investigating', 'resolved', 'closed')
    ),
    resolution_notes TEXT,
    resolved_by INTEGER REFERENCES employees(employee_id),
    resolved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- People involved in incidents (many-to-many normalized)
CREATE TABLE incident_persons_involved (
    id SERIAL PRIMARY KEY,
    incident_id INTEGER NOT NULL REFERENCES security_incidents(incident_id) ON DELETE CASCADE,
    person_type VARCHAR(20) NOT NULL CHECK (person_type IN ('employee', 'visitor', 'other')),
    employee_id INTEGER REFERENCES employees(employee_id),
    visitor_id INTEGER REFERENCES visitors(visitor_id),
    other_person_name VARCHAR(255),
    involvement_description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CHECK (
        (person_type = 'employee' AND employee_id IS NOT NULL) OR
        (person_type = 'visitor' AND visitor_id IS NOT NULL) OR
        (person_type = 'other' AND other_person_name IS NOT NULL)
    )
);

-- Incident evidence/attachments
CREATE TABLE incident_attachments (
    attachment_id SERIAL PRIMARY KEY,
    incident_id INTEGER NOT NULL REFERENCES security_incidents(incident_id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_path TEXT NOT NULL,
    file_type VARCHAR(50),
    uploaded_by INTEGER NOT NULL REFERENCES employees(employee_id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- AUDIT & SYSTEM LOGS
-- ============================================

-- System audit trail
CREATE TABLE audit_logs (
    audit_id SERIAL PRIMARY KEY,
    table_name VARCHAR(100) NOT NULL,
    record_id INTEGER NOT NULL,
    action_type VARCHAR(20) NOT NULL CHECK (action_type IN ('INSERT', 'UPDATE', 'DELETE')),
    performed_by INTEGER REFERENCES employees(employee_id),
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Employee login history
CREATE TABLE login_history (
    login_id SERIAL PRIMARY KEY,
    employee_id INTEGER NOT NULL REFERENCES employees(employee_id) ON DELETE CASCADE,
    login_timestamp TIMESTAMPTZ DEFAULT NOW(),
    ip_address INET,
    user_agent TEXT,
    login_status VARCHAR(20) CHECK (login_status IN ('success', 'failed', 'locked')),
    failure_reason TEXT
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

-- Employee indexes
CREATE INDEX idx_employees_email ON employees(email);
CREATE INDEX idx_employees_employee_number ON employees(employee_number);
CREATE INDEX idx_employees_position ON employees(position_id);
CREATE INDEX idx_employees_department ON employees(department_id);
CREATE INDEX idx_employees_status ON employees(status);

-- Visitor indexes
CREATE INDEX idx_visitors_id_number ON visitors(id_number);
CREATE INDEX idx_visitors_email ON visitors(email);

-- Appointment indexes
CREATE INDEX idx_appointments_visitor ON visitor_appointments(visitor_id);
CREATE INDEX idx_appointments_employee ON visitor_appointments(employee_to_visit_id);
CREATE INDEX idx_appointments_date ON visitor_appointments(visit_date);
CREATE INDEX idx_appointments_status ON visitor_appointments(approval_status);
CREATE INDEX idx_appointments_qr ON visitor_appointments(pass_qr_code);

-- Gate pass indexes
CREATE INDEX idx_gate_passes_employee ON employee_gate_passes(employee_id);
CREATE INDEX idx_gate_passes_departure ON employee_gate_passes(departure_time);
CREATE INDEX idx_gate_passes_status ON employee_gate_passes(approval_status);
CREATE INDEX idx_gate_passes_qr ON employee_gate_passes(pass_qr_code);

-- Log indexes
CREATE INDEX idx_visitor_logs_appointment ON visitor_entry_exit_logs(appointment_id);
CREATE INDEX idx_visitor_logs_guard ON visitor_entry_exit_logs(security_guard_id);
CREATE INDEX idx_visitor_logs_timestamp ON visitor_entry_exit_logs(timestamp);
CREATE INDEX idx_employee_logs_gate_pass ON employee_gate_pass_logs(gate_pass_id);
CREATE INDEX idx_employee_logs_guard ON employee_gate_pass_logs(security_guard_id);
CREATE INDEX idx_employee_logs_timestamp ON employee_gate_pass_logs(timestamp);

-- Ticket indexes
CREATE INDEX idx_tickets_employee ON it_support_tickets(employee_id);
CREATE INDEX idx_tickets_status ON it_support_tickets(status);
CREATE INDEX idx_tickets_category ON it_support_tickets(category_id);
CREATE INDEX idx_tickets_created ON it_support_tickets(created_at);

-- Incident indexes
CREATE INDEX idx_incidents_type ON security_incidents(incident_type_id);
CREATE INDEX idx_incidents_reported_by ON security_incidents(reported_by);
CREATE INDEX idx_incidents_status ON security_incidents(status);
CREATE INDEX idx_incidents_timestamp ON security_incidents(incident_timestamp);

-- ============================================
-- TRIGGERS FOR AUTOMATIC UPDATES
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at trigger to relevant tables
CREATE TRIGGER update_employees_updated_at BEFORE UPDATE ON employees
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_visitors_updated_at BEFORE UPDATE ON visitors
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_appointments_updated_at BEFORE UPDATE ON visitor_appointments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_gate_passes_updated_at BEFORE UPDATE ON employee_gate_passes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tickets_updated_at BEFORE UPDATE ON it_support_tickets
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_incidents_updated_at BEFORE UPDATE ON security_incidents
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- INITIAL SEED DATA
-- ============================================

-- Seed positions
INSERT INTO positions (position_name, position_category) VALUES
('Security Guard', 'security'),
('Chief Security Officer', 'security'),
('System Administrator', 'admin'),
('IT Support Specialist', 'admin'),
('Faculty - Professor', 'faculty'),
('Faculty - Associate Professor', 'faculty'),
('Faculty - Assistant Professor', 'faculty'),
('Faculty - Instructor', 'faculty'),
('Administrative Staff', 'staff'),
('HR Manager', 'staff'),
('Registrar', 'staff'),
('Librarian', 'staff'),
('Maintenance Staff', 'staff');

-- Seed departments
INSERT INTO departments (department_name, department_code) VALUES
('Information Technology', 'IT'),
('Human Resources', 'HR'),
('Security Office', 'SEC'),
('Registrar Office', 'REG'),
('Library', 'LIB'),
('Engineering', 'ENG'),
('Business Administration', 'BA'),
('Education', 'EDU'),
('Arts and Sciences', 'AS'),
('Maintenance', 'MAINT');

-- Seed ID types
INSERT INTO id_types (id_type_name, requires_expiry) VALUES
('National ID', false),
('Driver License', true),
('Passport', true),
('SSS ID', false),
('PhilHealth ID', false),
('Voter ID', false),
('PRC ID', true),
('Company ID', false);

-- Seed visit purposes
INSERT INTO visit_purposes (purpose_name, risk_level, requires_approval) VALUES
('Meeting with Faculty', 'low', false),
('Student Inquiry', 'low', false),
('Document Submission', 'low', false),
('Document Pick-up', 'low', false),
('Job Application', 'low', false),
('Vendor Delivery', 'high', true),
('Contractor Work', 'high', true),
('Official Business', 'low', false),
('Parent-Teacher Conference', 'low', false),
('Guest Speaker', 'high', true),
('Maintenance/Repair', 'high', true),
('Other', 'high', true);

-- Seed gate pass purposes
INSERT INTO gate_pass_purposes (purpose_name, requires_approval) VALUES
('Official Business - Meeting', true),
('Official Business - Training', true),
('Personal Emergency', true),
('Medical Appointment', true),
('Bank Transaction', true),
('Government Office', true),
('Lunch Break', false),
('Other', true);

-- Seed ticket categories
INSERT INTO ticket_categories (category_name, default_priority) VALUES
('Login Issue', 'high'),
('Password Reset', 'medium'),
('System Error', 'high'),
('Feature Request', 'low'),
('Access Permission', 'medium'),
('Hardware Issue', 'medium'),
('Network Issue', 'high'),
('Software Installation', 'low'),
('Report Issue', 'medium'),
('Other', 'medium');

-- Seed incident types
INSERT INTO incident_types (type_name, default_severity, requires_immediate_action) VALUES
('Unauthorized Entry', 'high', true),
('Suspicious Activity', 'medium', true),
('Lost Item', 'low', false),
('Found Item', 'low', false),
('Medical Emergency', 'critical', true),
('Fire Emergency', 'critical', true),
('Theft', 'high', true),
('Vandalism', 'medium', false),
('Disturbance', 'medium', true),
('Safety Violation', 'medium', false),
('Equipment Damage', 'low', false),
('Other', 'medium', false);

-- Seed gate locations
INSERT INTO gate_locations (location_name, location_code) VALUES
('Main Gate', 'MAIN'),
('East Gate', 'EAST'),
('West Gate', 'WEST'),
('North Gate', 'NORTH'),
('South Gate', 'SOUTH'),
('Administration Building Entrance', 'ADMIN'),
('Library Entrance', 'LIB');

-- ============================================
-- VIEWS FOR COMMON QUERIES
-- ============================================

-- Active appointments with full details
CREATE VIEW vw_active_appointments AS
SELECT 
    va.appointment_id,
    va.visit_date,
    va.visit_time,
    va.approval_status,
    va.check_in_time,
    va.check_out_time,
    v.first_name || ' ' || v.last_name AS visitor_name,
    v.phone_number AS visitor_phone,
    v.email AS visitor_email,
    it.id_type_name,
    v.id_number,
    e.full_name AS employee_to_visit,
    e.phone_number AS employee_phone,
    d.department_name,
    vp.purpose_name,
    va.purpose_description,
    va.risk_level,
    va.pass_qr_code,
    approver.full_name AS approved_by_name,
    va.approval_timestamp
FROM visitor_appointments va
JOIN visitors v ON va.visitor_id = v.visitor_id
JOIN employees e ON va.employee_to_visit_id = e.employee_id
JOIN visit_purposes vp ON va.purpose_id = vp.purpose_id
JOIN id_types it ON v.id_type_id = it.id_type_id
LEFT JOIN departments d ON va.department_id = d.department_id
LEFT JOIN employees approver ON va.approved_by = approver.employee_id
WHERE va.approval_status NOT IN ('rejected', 'cancelled');

-- Active gate passes with full details
CREATE VIEW vw_active_gate_passes AS
SELECT 
    egp.gate_pass_id,
    egp.departure_time,
    egp.expected_return_time,
    egp.actual_return_time,
    egp.approval_status,
    e.full_name AS employee_name,
    e.employee_number,
    e.phone_number AS employee_phone,
    p.position_name,
    d.department_name,
    gpp.purpose_name,
    egp.purpose_description,
    egp.destination,
    egp.pass_qr_code,
    approver.full_name AS approved_by_name,
    egp.approval_timestamp
FROM employee_gate_passes egp
JOIN employees e ON egp.employee_id = e.employee_id
JOIN positions p ON e.position_id = p.position_id
JOIN gate_pass_purposes gpp ON egp.gate_purpose_id = gpp.gate_purpose_id
LEFT JOIN departments d ON e.department_id = d.department_id
LEFT JOIN employees approver ON egp.approved_by = approver.employee_id
WHERE egp.approval_status NOT IN ('rejected', 'cancelled', 'completed');

-- Security guard information
CREATE VIEW vw_security_guards AS
SELECT 
    e.employee_id,
    e.employee_number,
    e.full_name,
    e.email,
    e.phone_number,
    e.status,
    d.department_name
FROM employees e
JOIN positions p ON e.position_id = p.position_id
LEFT JOIN departments d ON e.department_id = d.department_id
WHERE p.position_category = 'security'
    AND e.status = 'active';

-- Recent entry/exit activity
CREATE VIEW vw_recent_activity AS
SELECT 
    'visitor' AS activity_type,
    vel.log_id,
    vel.timestamp,
    vel.action_type,
    v.first_name || ' ' || v.last_name AS person_name,
    sg.full_name AS security_guard,
    gl.location_name,
    vel.notes
FROM visitor_entry_exit_logs vel
JOIN visitor_appointments va ON vel.appointment_id = va.appointment_id
JOIN visitors v ON va.visitor_id = v.visitor_id
JOIN employees sg ON vel.security_guard_id = sg.employee_id
LEFT JOIN gate_locations gl ON vel.gate_location_id = gl.location_id

UNION ALL

SELECT 
    'employee' AS activity_type,
    epl.log_id,
    epl.timestamp,
    epl.action_type,
    e.full_name AS person_name,
    sg.full_name AS security_guard,
    gl.location_name,
    epl.notes
FROM employee_gate_pass_logs epl
JOIN employee_gate_passes egp ON epl.gate_pass_id = egp.gate_pass_id
JOIN employees e ON egp.employee_id = e.employee_id
JOIN employees sg ON epl.security_guard_id = sg.employee_id
LEFT JOIN gate_locations gl ON epl.gate_location_id = gl.location_id

ORDER BY timestamp DESC;

-- ============================================
-- COMMENTS FOR DOCUMENTATION
-- ============================================

COMMENT ON TABLE employees IS 'Core employee table including security guards, faculty, and administrative staff';
COMMENT ON TABLE visitor_appointments IS 'Visitor appointment requests with approval workflow';
COMMENT ON TABLE employee_gate_passes IS 'Employee gate pass requests for leaving campus';
COMMENT ON TABLE visitor_entry_exit_logs IS 'Entry and exit logs for visitor appointments';
COMMENT ON TABLE employee_gate_pass_logs IS 'Departure and return logs for employee gate passes';
COMMENT ON TABLE it_support_tickets IS 'IT support ticket system for employees';
COMMENT ON TABLE security_incidents IS 'Security incident reporting and tracking';

-- ============================================
-- END OF SCHEMA
-- ============================================
