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
