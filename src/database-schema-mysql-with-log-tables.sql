SET default_storage_engine = InnoDB;
SET NAMES utf8mb4;

CREATE TABLE Positions (
    PositionID int NOT NULL AUTO_INCREMENT,
    PositionName varchar(100) NOT NULL,
    IsSecurityRole tinyint(1) DEFAULT 0,
    IsAdminRole tinyint(1) DEFAULT 0,
    PRIMARY KEY (PositionID)
);

CREATE TABLE Departments (
    DepartmentID int NOT NULL AUTO_INCREMENT,
    DepartmentName varchar(100) NOT NULL,
    DepartmentCode varchar(20),
    PRIMARY KEY (DepartmentID)
);

CREATE TABLE Employees (
    EmployeeID int NOT NULL AUTO_INCREMENT,
    EmployeeNumber varchar(50) NOT NULL,
    FirstName varchar(100) NOT NULL,
    LastName varchar(100) NOT NULL,
    Email varchar(255) NOT NULL,
    PhoneNumber varchar(20),
    PositionID int NOT NULL,
    DepartmentID int NOT NULL,
    IsActive tinyint(1) DEFAULT 1,
    PRIMARY KEY (EmployeeID),
    FOREIGN KEY (PositionID) REFERENCES Positions(PositionID),
    FOREIGN KEY (DepartmentID) REFERENCES Departments(DepartmentID)
);

CREATE TABLE Visitors (
    VisitorID int NOT NULL AUTO_INCREMENT,
    IDNumber varchar(100) NOT NULL,
    FirstName varchar(100) NOT NULL,
    LastName varchar(100) NOT NULL,
    Email varchar(255),
    PhoneNumber varchar(20),
    Company varchar(200),
    PRIMARY KEY (VisitorID)
);

CREATE TABLE VisitorAppointments (
    AppointmentID int NOT NULL AUTO_INCREMENT,
    PassNumber varchar(50) NOT NULL,
    VisitorID int NOT NULL,
    PersonToVisit varchar(200) NOT NULL,
    DepartmentID int NOT NULL,
    PurposeOfVisit text NOT NULL,
    VisitDate date NOT NULL,
    VisitTime time NOT NULL,
    NumberOfCompanions int DEFAULT 0,
    ApprovalStatus varchar(20) DEFAULT 'pending',
    ApprovedBy int,
    IsHighRisk tinyint(1) DEFAULT 0,
    CheckedIn tinyint(1) DEFAULT 0,
    CheckedOut tinyint(1) DEFAULT 0,
    PRIMARY KEY (AppointmentID),
    FOREIGN KEY (VisitorID) REFERENCES Visitors(VisitorID),
    FOREIGN KEY (DepartmentID) REFERENCES Departments(DepartmentID),
    FOREIGN KEY (ApprovedBy) REFERENCES Employees(EmployeeID)
);

CREATE TABLE EmployeeGatePasses (
    PassID int NOT NULL AUTO_INCREMENT,
    PassNumber varchar(50) NOT NULL,
    EmployeeID int NOT NULL,
    PassType varchar(50) NOT NULL,
    Purpose text NOT NULL,
    Destination varchar(200),
    DepartureDate date NOT NULL,
    DepartureTime time NOT NULL,
    ApprovalStatus varchar(20) DEFAULT 'pending',
    ApprovedBy int,
    CheckedOut tinyint(1) DEFAULT 0,
    CheckedIn tinyint(1) DEFAULT 0,
    PRIMARY KEY (PassID),
    FOREIGN KEY (EmployeeID) REFERENCES Employees(EmployeeID),
    FOREIGN KEY (ApprovedBy) REFERENCES Employees(EmployeeID)
);

CREATE TABLE RiskFactorTypes (
    RiskFactorID int NOT NULL AUTO_INCREMENT,
    FactorName varchar(100) NOT NULL,
    SeverityLevel varchar(20),
    PRIMARY KEY (RiskFactorID)
);

CREATE TABLE VisitorRiskFactors (
    ID int NOT NULL AUTO_INCREMENT,
    AppointmentID int NOT NULL,
    RiskFactorID int NOT NULL,
    DetectedValue text,
    PRIMARY KEY (ID),
    FOREIGN KEY (AppointmentID) REFERENCES VisitorAppointments(AppointmentID),
    FOREIGN KEY (RiskFactorID) REFERENCES RiskFactorTypes(RiskFactorID)
);

CREATE TABLE SecurityLogs (
    LogID int NOT NULL AUTO_INCREMENT,
    LogType varchar(20) NOT NULL,
    AppointmentID int,
    PassID int,
    ScannedBy int NOT NULL,
    ScanLocation varchar(100),
    Action varchar(20) NOT NULL,
    ScanTimestamp timestamp DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (LogID),
    FOREIGN KEY (AppointmentID) REFERENCES VisitorAppointments(AppointmentID),
    FOREIGN KEY (PassID) REFERENCES EmployeeGatePasses(PassID),
    FOREIGN KEY (ScannedBy) REFERENCES Employees(EmployeeID)
);

CREATE TABLE ApprovalHistory (
    HistoryID int NOT NULL AUTO_INCREMENT,
    AppointmentID int,
    PassID int,
    ApprovalType varchar(20) NOT NULL,
    Action varchar(20) NOT NULL,
    ApprovedBy int,
    Reason text,
    CreatedAt timestamp DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (HistoryID),
    FOREIGN KEY (AppointmentID) REFERENCES VisitorAppointments(AppointmentID),
    FOREIGN KEY (PassID) REFERENCES EmployeeGatePasses(PassID),
    FOREIGN KEY (ApprovedBy) REFERENCES Employees(EmployeeID)
);

CREATE TABLE Notifications (
    NotificationID int NOT NULL AUTO_INCREMENT,
    EmployeeID int NOT NULL,
    NotificationType varchar(50) NOT NULL,
    Title varchar(200) NOT NULL,
    Message text NOT NULL,
    IsRead tinyint(1) DEFAULT 0,
    CreatedAt timestamp DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (NotificationID),
    FOREIGN KEY (EmployeeID) REFERENCES Employees(EmployeeID)
);

-- ============================================
-- REAL-TIME, WEEKLY, AND MONTHLY LOG TABLES
-- ============================================

-- Real-Time Activity Log (Live Dashboard Feed)
CREATE TABLE RealTimeLogs (
    RealTimeLogID int NOT NULL AUTO_INCREMENT,
    ActivityType varchar(50) NOT NULL, -- 'visitor_checkin', 'visitor_checkout', 'employee_checkout', 'employee_checkin', 'approval', 'rejection'
    Description text NOT NULL,
    EntityType varchar(20), -- 'visitor', 'employee'
    EntityID int, -- ID of visitor appointment or employee pass
    PerformedBy int, -- Employee who performed the action
    DepartmentID int,
    Timestamp timestamp DEFAULT CURRENT_TIMESTAMP,
    Severity varchar(20) DEFAULT 'normal', -- 'normal', 'warning', 'critical'
    IsArchived tinyint(1) DEFAULT 0, -- Flag for moving to historical logs
    PRIMARY KEY (RealTimeLogID),
    FOREIGN KEY (PerformedBy) REFERENCES Employees(EmployeeID),
    FOREIGN KEY (DepartmentID) REFERENCES Departments(DepartmentID),
    INDEX idx_timestamp (Timestamp),
    INDEX idx_archived (IsArchived)
);

-- Weekly Log Summary (Aggregated Weekly Statistics)
CREATE TABLE WeeklyLogs (
    WeeklyLogID int NOT NULL AUTO_INCREMENT,
    WeekYear int NOT NULL, -- Year (e.g., 2024)
    WeekNumber int NOT NULL, -- Week number (1-53)
    WeekStartDate date NOT NULL,
    WeekEndDate date NOT NULL,
    
    -- Visitor Statistics
    TotalVisitors int DEFAULT 0,
    VisitorsCheckedIn int DEFAULT 0,
    VisitorsCheckedOut int DEFAULT 0,
    VisitorsApproved int DEFAULT 0,
    VisitorsRejected int DEFAULT 0,
    VisitorsPending int DEFAULT 0,
    HighRiskVisitors int DEFAULT 0,
    
    -- Employee Gate Pass Statistics
    TotalEmployeePasses int DEFAULT 0,
    EmployeePassesApproved int DEFAULT 0,
    EmployeePassesRejected int DEFAULT 0,
    EmployeePassesPending int DEFAULT 0,
    EmployeeCheckOuts int DEFAULT 0,
    EmployeeCheckIns int DEFAULT 0,
    
    -- Department-wise breakdown (JSON format for flexibility)
    DepartmentBreakdown text, -- JSON: {"ADMIN": 50, "IT": 30, ...}
    
    -- Security Activity
    TotalSecurityScans int DEFAULT 0,
    TotalApprovals int DEFAULT 0,
    TotalRejections int DEFAULT 0,
    
    -- Risk Metrics
    AverageRiskScore decimal(5,2) DEFAULT 0.00,
    SecurityIncidents int DEFAULT 0,
    
    GeneratedAt timestamp DEFAULT CURRENT_TIMESTAMP,
    GeneratedBy int, -- Admin who generated the report
    
    PRIMARY KEY (WeeklyLogID),
    FOREIGN KEY (GeneratedBy) REFERENCES Employees(EmployeeID),
    UNIQUE KEY unique_week (WeekYear, WeekNumber),
    INDEX idx_week_date (WeekStartDate, WeekEndDate)
);

-- Monthly Log Summary (Aggregated Monthly Statistics)
CREATE TABLE MonthlyLogs (
    MonthlyLogID int NOT NULL AUTO_INCREMENT,
    LogYear int NOT NULL, -- Year (e.g., 2024)
    LogMonth int NOT NULL, -- Month (1-12)
    MonthStartDate date NOT NULL,
    MonthEndDate date NOT NULL,
    
    -- Visitor Statistics
    TotalVisitors int DEFAULT 0,
    VisitorsCheckedIn int DEFAULT 0,
    VisitorsCheckedOut int DEFAULT 0,
    VisitorsApproved int DEFAULT 0,
    VisitorsRejected int DEFAULT 0,
    VisitorsPending int DEFAULT 0,
    HighRiskVisitors int DEFAULT 0,
    AverageDailyVisitors decimal(10,2) DEFAULT 0.00,
    
    -- Employee Gate Pass Statistics
    TotalEmployeePasses int DEFAULT 0,
    EmployeePassesApproved int DEFAULT 0,
    EmployeePassesRejected int DEFAULT 0,
    EmployeePassesPending int DEFAULT 0,
    EmployeeCheckOuts int DEFAULT 0,
    EmployeeCheckIns int DEFAULT 0,
    AverageDailyPasses decimal(10,2) DEFAULT 0.00,
    
    -- Department-wise breakdown (JSON format)
    DepartmentBreakdown text, -- JSON: {"ADMIN": 200, "IT": 150, ...}
    
    -- Top Departments by Activity
    TopDepartments text, -- JSON array of top 5 departments
    
    -- Security Activity
    TotalSecurityScans int DEFAULT 0,
    TotalApprovals int DEFAULT 0,
    TotalRejections int DEFAULT 0,
    ApprovalRate decimal(5,2) DEFAULT 0.00, -- Percentage
    
    -- Risk Metrics
    AverageRiskScore decimal(5,2) DEFAULT 0.00,
    SecurityIncidents int DEFAULT 0,
    HighRiskPercentage decimal(5,2) DEFAULT 0.00,
    
    -- Time-based Patterns
    PeakActivityHour int, -- Hour with most activity (0-23)
    PeakActivityDay varchar(20), -- Day with most activity
    
    -- Employee Activity
    MostActiveEmployee int, -- Employee with most approvals/scans
    TotalActiveEmployees int DEFAULT 0,
    
    GeneratedAt timestamp DEFAULT CURRENT_TIMESTAMP,
    GeneratedBy int, -- Admin who generated the report
    
    PRIMARY KEY (MonthlyLogID),
    FOREIGN KEY (GeneratedBy) REFERENCES Employees(EmployeeID),
    FOREIGN KEY (MostActiveEmployee) REFERENCES Employees(EmployeeID),
    UNIQUE KEY unique_month (LogYear, LogMonth),
    INDEX idx_month_date (MonthStartDate, MonthEndDate)
);

-- ============================================
-- SAMPLE DATA
-- ============================================

INSERT INTO Positions (PositionName, IsSecurityRole, IsAdminRole) VALUES
('Administrator', 0, 1),
('Security Guard', 1, 0),
('Faculty', 0, 0),
('Department Head', 0, 1),
('Staff', 0, 0);

INSERT INTO Departments (DepartmentName, DepartmentCode) VALUES
('Administration', 'ADMIN'),
('Security', 'SEC'),
('Academic Affairs', 'ACAD'),
('Finance', 'FIN'),
('IT Department', 'IT');

INSERT INTO RiskFactorTypes (FactorName, SeverityLevel) VALUES
('High Value Department', 'high'),
('Multiple Companions', 'medium'),
('After Hours Visit', 'high'),
('Extended Duration', 'medium');
