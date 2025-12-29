-- ============================================
-- Initao College Visitor Pass System
-- Database Schema - Simple Version
-- 13 Tables with Foreign Key References
-- ============================================

-- CORE TABLES (5)
-- ============================================

-- Positions Table
CREATE TABLE Positions (
    PositionID INT NOT NULL AUTO_INCREMENT,
    PositionName VARCHAR(100) NOT NULL,
    IsSecurityRole TINYINT DEFAULT 0,
    IsAdminRole TINYINT DEFAULT 0,
    PRIMARY KEY (PositionID)
);

-- Departments Table
CREATE TABLE Departments (
    DepartmentID INT NOT NULL AUTO_INCREMENT,
    DepartmentName VARCHAR(100) NOT NULL,
    DepartmentCode VARCHAR(20),
    PRIMARY KEY (DepartmentID)
);

-- Employees Table
CREATE TABLE Employees (
    EmployeeID INT NOT NULL AUTO_INCREMENT,
    EmployeeNumber VARCHAR(50) NOT NULL,
    FirstName VARCHAR(100) NOT NULL,
    LastName VARCHAR(100) NOT NULL,
    Email VARCHAR(255) NOT NULL,
    PhoneNumber VARCHAR(20),
    PositionID INT NOT NULL,
    DepartmentID INT NOT NULL,
    IsActive TINYINT DEFAULT 1,
    PRIMARY KEY (EmployeeID),
    FOREIGN KEY (PositionID) REFERENCES Positions(PositionID),
    FOREIGN KEY (DepartmentID) REFERENCES Departments(DepartmentID)
);

-- Visitors Table
CREATE TABLE Visitors (
    VisitorID INT NOT NULL AUTO_INCREMENT,
    IDNumber VARCHAR(100) NOT NULL,
    FirstName VARCHAR(100) NOT NULL,
    LastName VARCHAR(100) NOT NULL,
    Email VARCHAR(255),
    PhoneNumber VARCHAR(20),
    Company VARCHAR(200),
    PRIMARY KEY (VisitorID)
);

-- RiskFactorTypes Table
CREATE TABLE RiskFactorTypes (
    RiskFactorID INT NOT NULL AUTO_INCREMENT,
    FactorName VARCHAR(100) NOT NULL,
    SeverityLevel VARCHAR(20),
    PRIMARY KEY (RiskFactorID)
);


-- TRANSACTIONAL TABLES (6)
-- ============================================

-- VisitorAppointments Table
CREATE TABLE VisitorAppointments (
    AppointmentID INT NOT NULL AUTO_INCREMENT,
    PassNumber VARCHAR(50) NOT NULL,
    VisitorID INT NOT NULL,
    PersonToVisit VARCHAR(200) NOT NULL,
    DepartmentID INT NOT NULL,
    PurposeOfVisit TEXT NOT NULL,
    VisitDate DATE NOT NULL,
    VisitTime TIME NOT NULL,
    NumberOfCompanions INT DEFAULT 0,
    ApprovalStatus VARCHAR(20) DEFAULT 'pending',
    ApprovedBy INT,
    IsHighRisk TINYINT DEFAULT 0,
    CheckedIn TINYINT DEFAULT 0,
    CheckedOut TINYINT DEFAULT 0,
    PRIMARY KEY (AppointmentID),
    FOREIGN KEY (VisitorID) REFERENCES Visitors(VisitorID),
    FOREIGN KEY (DepartmentID) REFERENCES Departments(DepartmentID),
    FOREIGN KEY (ApprovedBy) REFERENCES Employees(EmployeeID)
);

-- EmployeeGatePasses Table
CREATE TABLE EmployeeGatePasses (
    PassID INT NOT NULL AUTO_INCREMENT,
    PassNumber VARCHAR(50) NOT NULL,
    EmployeeID INT NOT NULL,
    PassType VARCHAR(50) NOT NULL,
    Purpose TEXT NOT NULL,
    Destination VARCHAR(200),
    DepartureDate DATE NOT NULL,
    DepartureTime TIME NOT NULL,
    ApprovalStatus VARCHAR(20) DEFAULT 'pending',
    ApprovedBy INT,
    CheckedOut TINYINT DEFAULT 0,
    CheckedIn TINYINT DEFAULT 0,
    PRIMARY KEY (PassID),
    FOREIGN KEY (EmployeeID) REFERENCES Employees(EmployeeID),
    FOREIGN KEY (ApprovedBy) REFERENCES Employees(EmployeeID)
);

-- VisitorRiskFactors Table
CREATE TABLE VisitorRiskFactors (
    ID INT NOT NULL AUTO_INCREMENT,
    AppointmentID INT NOT NULL,
    RiskFactorID INT NOT NULL,
    DetectedValue TEXT,
    PRIMARY KEY (ID),
    FOREIGN KEY (AppointmentID) REFERENCES VisitorAppointments(AppointmentID),
    FOREIGN KEY (RiskFactorID) REFERENCES RiskFactorTypes(RiskFactorID)
);

-- SecurityLogs Table
CREATE TABLE SecurityLogs (
    LogID INT NOT NULL AUTO_INCREMENT,
    LogType VARCHAR(20) NOT NULL,
    AppointmentID INT,
    PassID INT,
    ScannedBy INT NOT NULL,
    ScanLocation VARCHAR(100),
    Action VARCHAR(20) NOT NULL,
    ScanTimestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (LogID),
    FOREIGN KEY (AppointmentID) REFERENCES VisitorAppointments(AppointmentID),
    FOREIGN KEY (PassID) REFERENCES EmployeeGatePasses(PassID),
    FOREIGN KEY (ScannedBy) REFERENCES Employees(EmployeeID)
);

-- ApprovalHistory Table
CREATE TABLE ApprovalHistory (
    HistoryID INT NOT NULL AUTO_INCREMENT,
    AppointmentID INT,
    PassID INT,
    ApprovalType VARCHAR(20) NOT NULL,
    Action VARCHAR(20) NOT NULL,
    ApprovedBy INT,
    Reason TEXT,
    CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (HistoryID),
    FOREIGN KEY (AppointmentID) REFERENCES VisitorAppointments(AppointmentID),
    FOREIGN KEY (PassID) REFERENCES EmployeeGatePasses(PassID),
    FOREIGN KEY (ApprovedBy) REFERENCES Employees(EmployeeID)
);

-- Notifications Table
CREATE TABLE Notifications (
    NotificationID INT NOT NULL AUTO_INCREMENT,
    EmployeeID INT NOT NULL,
    NotificationType VARCHAR(50) NOT NULL,
    Title VARCHAR(200) NOT NULL,
    Message TEXT NOT NULL,
    IsRead TINYINT DEFAULT 0,
    CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (NotificationID),
    FOREIGN KEY (EmployeeID) REFERENCES Employees(EmployeeID)
);

-- RealTimeLogs Table
CREATE TABLE RealTimeLogs (
    RealTimeLogID INT NOT NULL AUTO_INCREMENT,
    ActivityType VARCHAR(50) NOT NULL,
    Description TEXT NOT NULL,
    EntityType VARCHAR(20),
    EntityID INT,
    PerformedBy INT,
    DepartmentID INT,
    Timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    Severity VARCHAR(20) DEFAULT 'normal',
    IsArchived TINYINT DEFAULT 0,
    PRIMARY KEY (RealTimeLogID),
    FOREIGN KEY (PerformedBy) REFERENCES Employees(EmployeeID),
    FOREIGN KEY (DepartmentID) REFERENCES Departments(DepartmentID)
);


-- REPORTING TABLES (2)
-- ============================================

-- WeeklyLogs Table
CREATE TABLE WeeklyLogs (
    WeeklyLogID INT NOT NULL AUTO_INCREMENT,
    WeekYear INT NOT NULL,
    WeekNumber INT NOT NULL,
    WeekStartDate DATE NOT NULL,
    WeekEndDate DATE NOT NULL,
    TotalVisitors INT DEFAULT 0,
    VisitorsCheckedIn INT DEFAULT 0,
    VisitorsCheckedOut INT DEFAULT 0,
    VisitorsApproved INT DEFAULT 0,
    VisitorsRejected INT DEFAULT 0,
    VisitorsPending INT DEFAULT 0,
    HighRiskVisitors INT DEFAULT 0,
    TotalEmployeePasses INT DEFAULT 0,
    EmployeePassesApproved INT DEFAULT 0,
    EmployeePassesRejected INT DEFAULT 0,
    EmployeePassesPending INT DEFAULT 0,
    EmployeeCheckOuts INT DEFAULT 0,
    EmployeeCheckIns INT DEFAULT 0,
    DepartmentBreakdown TEXT,
    TotalSecurityScans INT DEFAULT 0,
    TotalApprovals INT DEFAULT 0,
    TotalRejections INT DEFAULT 0,
    AverageRiskScore DECIMAL(5,2) DEFAULT 0.00,
    SecurityIncidents INT DEFAULT 0,
    GeneratedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    GeneratedBy INT,
    PRIMARY KEY (WeeklyLogID),
    FOREIGN KEY (GeneratedBy) REFERENCES Employees(EmployeeID)
);

-- MonthlyLogs Table
CREATE TABLE MonthlyLogs (
    MonthlyLogID INT NOT NULL AUTO_INCREMENT,
    LogYear INT NOT NULL,
    LogMonth INT NOT NULL,
    MonthStartDate DATE NOT NULL,
    MonthEndDate DATE NOT NULL,
    TotalVisitors INT DEFAULT 0,
    VisitorsCheckedIn INT DEFAULT 0,
    VisitorsCheckedOut INT DEFAULT 0,
    VisitorsApproved INT DEFAULT 0,
    VisitorsRejected INT DEFAULT 0,
    VisitorsPending INT DEFAULT 0,
    HighRiskVisitors INT DEFAULT 0,
    AverageDailyVisitors DECIMAL(10,2) DEFAULT 0.00,
    TotalEmployeePasses INT DEFAULT 0,
    EmployeePassesApproved INT DEFAULT 0,
    EmployeePassesRejected INT DEFAULT 0,
    EmployeePassesPending INT DEFAULT 0,
    EmployeeCheckOuts INT DEFAULT 0,
    EmployeeCheckIns INT DEFAULT 0,
    AverageDailyPasses DECIMAL(10,2) DEFAULT 0.00,
    DepartmentBreakdown TEXT,
    TopDepartments TEXT,
    TotalSecurityScans INT DEFAULT 0,
    TotalApprovals INT DEFAULT 0,
    TotalRejections INT DEFAULT 0,
    ApprovalRate DECIMAL(5,2) DEFAULT 0.00,
    AverageRiskScore DECIMAL(5,2) DEFAULT 0.00,
    SecurityIncidents INT DEFAULT 0,
    HighRiskPercentage DECIMAL(5,2) DEFAULT 0.00,
    PeakActivityHour INT,
    PeakActivityDay VARCHAR(20),
    MostActiveEmployee INT,
    TotalActiveEmployees INT DEFAULT 0,
    GeneratedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    GeneratedBy INT,
    PRIMARY KEY (MonthlyLogID),
    FOREIGN KEY (GeneratedBy) REFERENCES Employees(EmployeeID),
    FOREIGN KEY (MostActiveEmployee) REFERENCES Employees(EmployeeID)
);