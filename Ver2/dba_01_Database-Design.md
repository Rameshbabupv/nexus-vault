# NEXUS Backend V2 - Database Design

> **Document**: Database Schema and Design  
> **Version**: 2.0.0  
> **Last Updated**: 2025-01-04  
> **Status**: Draft

## 🗄️ Database Overview

### Technology Stack

| Component | Technology | Version | Purpose |
|-----------|------------|---------|---------|
| Primary Database | PostgreSQL | 15+ | Main data storage |
| Cache | Redis | 7+ | Session & cache storage |
| Migration Tool | Flyway | 9+ | Schema versioning |
| Connection Pool | HikariCP | 5+ | Connection management |

### Schema Organization

```sql
-- Database: nexus_hrms

-- Schemas
┌─────────────┬──────────────────────────────────────┐
│ Schema      │ Purpose                              │
├─────────────┼──────────────────────────────────────┤
│ system      │ Users, roles, permissions           │
│ masters     │ Company, reference data             │
│ employee    │ Employee information                │
│ attendance  │ Time tracking, shifts               │
│ leave       │ Leave management                    │
│ payroll     │ Salary, payslips                   │
│ audit       │ Audit trails, change logs          │
└─────────────┴──────────────────────────────────────┘
```

## 📊 Entity Relationship Diagram

```mermaid
erDiagram
    %% System Module
    USER ||--o{ USER_ROLE : has
    USER_ROLE }o--|| ROLE : references
    ROLE ||--o{ ROLE_PERMISSION : has
    ROLE_PERMISSION }o--|| PERMISSION : references
    
    %% Employee Module
    USER ||--o| EMPLOYEE : represents
    EMPLOYEE }o--|| COMPANY : works_for
    EMPLOYEE }o--|| DEPARTMENT : belongs_to
    EMPLOYEE }o--|| POSITION : holds
    EMPLOYEE }o--o| EMPLOYEE : reports_to
    
    %% Masters Module
    COMPANY }o--|| COUNTRY : located_in
    COMPANY }o--|| CURRENCY : uses
    DEPARTMENT }o--|| COMPANY : part_of
    
    %% Attendance Module
    EMPLOYEE ||--o{ ATTENDANCE_LOG : records
    ATTENDANCE_LOG }o--|| SHIFT : during
    
    %% Leave Module
    EMPLOYEE ||--o{ LEAVE_REQUEST : submits
    LEAVE_REQUEST }o--|| LEAVE_TYPE : of_type
    EMPLOYEE ||--o{ LEAVE_BALANCE : has
    
    %% Payroll Module
    EMPLOYEE ||--|| SALARY : earns
    EMPLOYEE ||--o{ PAYSLIP : receives
    PAYSLIP }o--|| PAYROLL_RUN : part_of
```

## 🔐 System Schema

### users Table

```sql
CREATE TABLE system.users (
    -- Primary Key
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    
    -- Authentication
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    
    -- Status
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING_ACTIVATION',
    email_verified BOOLEAN DEFAULT FALSE,
    
    -- Security
    two_factor_enabled BOOLEAN DEFAULT FALSE,
    two_factor_secret VARCHAR(255),
    last_login_at TIMESTAMP WITH TIME ZONE,
    last_login_ip INET,
    failed_login_attempts INT DEFAULT 0,
    locked_until TIMESTAMP WITH TIME ZONE,
    
    -- Password Management
    password_changed_at TIMESTAMP WITH TIME ZONE,
    password_reset_token VARCHAR(255),
    password_reset_expires TIMESTAMP WITH TIME ZONE,
    
    -- Audit
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by UUID,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_by UUID,
    version BIGINT DEFAULT 0,
    
    -- Constraints
    CONSTRAINT users_status_check CHECK (status IN (
        'PENDING_ACTIVATION', 'ACTIVE', 'INACTIVE', 'SUSPENDED', 'DELETED'
    ))
);

-- Indexes
CREATE INDEX idx_users_username ON system.users(username);
CREATE INDEX idx_users_email ON system.users(email);
CREATE INDEX idx_users_status ON system.users(status);
CREATE INDEX idx_users_created_at ON system.users(created_at);
```

### roles Table

```sql
CREATE TABLE system.roles (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    display_name VARCHAR(100) NOT NULL,
    description TEXT,
    is_system BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Audit
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    version BIGINT DEFAULT 0
);

-- Default Roles
INSERT INTO system.roles (name, display_name, is_system) VALUES
    ('SUPER_ADMIN', 'Super Administrator', true),
    ('ADMIN', 'Administrator', true),
    ('HR_MANAGER', 'HR Manager', true),
    ('HR_EXECUTIVE', 'HR Executive', true),
    ('EMPLOYEE', 'Employee', true),
    ('MANAGER', 'Manager', false),
    ('TEAM_LEAD', 'Team Lead', false);
```

### permissions Table

```sql
CREATE TABLE system.permissions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    resource VARCHAR(50) NOT NULL,
    action VARCHAR(50) NOT NULL,
    description TEXT,
    
    -- Audit
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Unique constraint
    CONSTRAINT unique_resource_action UNIQUE (resource, action)
);

-- Sample Permissions
INSERT INTO system.permissions (name, resource, action) VALUES
    ('USER_CREATE', 'USER', 'CREATE'),
    ('USER_READ', 'USER', 'READ'),
    ('USER_UPDATE', 'USER', 'UPDATE'),
    ('USER_DELETE', 'USER', 'DELETE'),
    ('EMPLOYEE_CREATE', 'EMPLOYEE', 'CREATE'),
    ('EMPLOYEE_READ', 'EMPLOYEE', 'READ'),
    ('EMPLOYEE_UPDATE', 'EMPLOYEE', 'UPDATE'),
    ('EMPLOYEE_DELETE', 'EMPLOYEE', 'DELETE'),
    ('ATTENDANCE_CREATE', 'ATTENDANCE', 'CREATE'),
    ('ATTENDANCE_READ', 'ATTENDANCE', 'READ'),
    ('LEAVE_APPROVE', 'LEAVE', 'APPROVE'),
    ('PAYROLL_PROCESS', 'PAYROLL', 'PROCESS');
```

### Junction Tables

```sql
-- User Roles
CREATE TABLE system.user_roles (
    user_id UUID NOT NULL REFERENCES system.users(id) ON DELETE CASCADE,
    role_id UUID NOT NULL REFERENCES system.roles(id) ON DELETE CASCADE,
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    assigned_by UUID,
    PRIMARY KEY (user_id, role_id)
);

-- Role Permissions
CREATE TABLE system.role_permissions (
    role_id UUID NOT NULL REFERENCES system.roles(id) ON DELETE CASCADE,
    permission_id UUID NOT NULL REFERENCES system.permissions(id) ON DELETE CASCADE,
    granted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    granted_by UUID,
    PRIMARY KEY (role_id, permission_id)
);
```

## 🏢 Masters Schema

### companies Table

```sql
CREATE TABLE masters.companies (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    
    -- Basic Information
    code VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(200) NOT NULL,
    legal_name VARCHAR(200),
    
    -- Registration
    registration_number VARCHAR(50),
    tax_id VARCHAR(50),
    incorporation_date DATE,
    
    -- Address
    address_line1 VARCHAR(255) NOT NULL,
    address_line2 VARCHAR(255),
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    country_id UUID NOT NULL REFERENCES masters.countries(id),
    postal_code VARCHAR(20),
    
    -- Contact
    email VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    fax VARCHAR(20),
    website VARCHAR(255),
    
    -- Configuration
    fiscal_year_start INT NOT NULL CHECK (fiscal_year_start BETWEEN 1 AND 12),
    fiscal_year_end INT NOT NULL CHECK (fiscal_year_end BETWEEN 1 AND 12),
    currency_id UUID NOT NULL REFERENCES masters.currencies(id),
    time_zone VARCHAR(50) NOT NULL DEFAULT 'UTC',
    date_format VARCHAR(20) DEFAULT 'YYYY-MM-DD',
    
    -- Logo
    logo_url VARCHAR(500),
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Audit
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    version BIGINT DEFAULT 0
);

CREATE INDEX idx_companies_code ON masters.companies(code);
CREATE INDEX idx_companies_name ON masters.companies(name);
CREATE INDEX idx_companies_country ON masters.companies(country_id);
```

### Reference Data Tables

```sql
-- Countries
CREATE TABLE masters.countries (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    code VARCHAR(3) UNIQUE NOT NULL,
    name VARCHAR(100) UNIQUE NOT NULL,
    phone_code VARCHAR(10),
    currency_id UUID REFERENCES masters.currencies(id),
    is_active BOOLEAN DEFAULT TRUE
);

-- States
CREATE TABLE masters.states (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    code VARCHAR(10),
    name VARCHAR(100) NOT NULL,
    country_id UUID NOT NULL REFERENCES masters.countries(id),
    is_active BOOLEAN DEFAULT TRUE,
    UNIQUE(country_id, code)
);

-- Cities
CREATE TABLE masters.cities (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    state_id UUID NOT NULL REFERENCES masters.states(id),
    postal_code VARCHAR(20),
    is_active BOOLEAN DEFAULT TRUE
);

-- Currencies
CREATE TABLE masters.currencies (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    code VARCHAR(3) UNIQUE NOT NULL,
    name VARCHAR(50) NOT NULL,
    symbol VARCHAR(5),
    decimal_places INT DEFAULT 2
);

-- Departments
CREATE TABLE masters.departments (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    code VARCHAR(20) NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    company_id UUID NOT NULL REFERENCES masters.companies(id),
    parent_id UUID REFERENCES masters.departments(id),
    head_employee_id UUID,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(company_id, code)
);

-- Positions
CREATE TABLE masters.positions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    code VARCHAR(20) NOT NULL,
    title VARCHAR(100) NOT NULL,
    description TEXT,
    company_id UUID NOT NULL REFERENCES masters.companies(id),
    department_id UUID REFERENCES masters.departments(id),
    level INT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(company_id, code)
);
```

## 👥 Employee Schema

### employees Table

```sql
CREATE TABLE employee.employees (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    
    -- Employee Code
    employee_code VARCHAR(50) NOT NULL,
    company_id UUID NOT NULL REFERENCES masters.companies(id),
    
    -- Personal Information
    first_name VARCHAR(100) NOT NULL,
    middle_name VARCHAR(100),
    last_name VARCHAR(100) NOT NULL,
    display_name VARCHAR(200),
    date_of_birth DATE NOT NULL,
    gender VARCHAR(20) NOT NULL,
    marital_status VARCHAR(20),
    blood_group VARCHAR(10),
    nationality VARCHAR(50),
    
    -- Contact Information
    email VARCHAR(100) UNIQUE NOT NULL,
    personal_email VARCHAR(100),
    phone VARCHAR(20) NOT NULL,
    alternate_phone VARCHAR(20),
    emergency_contact_name VARCHAR(100),
    emergency_contact_phone VARCHAR(20),
    
    -- Address
    current_address_line1 VARCHAR(255),
    current_address_line2 VARCHAR(255),
    current_city VARCHAR(100),
    current_state VARCHAR(100),
    current_country VARCHAR(100),
    current_postal_code VARCHAR(20),
    permanent_address_same BOOLEAN DEFAULT FALSE,
    permanent_address_line1 VARCHAR(255),
    permanent_address_line2 VARCHAR(255),
    permanent_city VARCHAR(100),
    permanent_state VARCHAR(100),
    permanent_country VARCHAR(100),
    permanent_postal_code VARCHAR(20),
    
    -- Employment Information
    department_id UUID NOT NULL REFERENCES masters.departments(id),
    position_id UUID NOT NULL REFERENCES masters.positions(id),
    reporting_manager_id UUID REFERENCES employee.employees(id),
    joining_date DATE NOT NULL,
    confirmation_date DATE,
    employment_type VARCHAR(20) NOT NULL,
    employment_status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    
    -- User Account
    user_id UUID UNIQUE REFERENCES system.users(id),
    
    -- Documents
    photo_url VARCHAR(500),
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Audit
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by UUID,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_by UUID,
    version BIGINT DEFAULT 0,
    
    -- Constraints
    UNIQUE(company_id, employee_code),
    CONSTRAINT gender_check CHECK (gender IN ('MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY')),
    CONSTRAINT employment_type_check CHECK (employment_type IN ('PERMANENT', 'CONTRACT', 'TEMPORARY', 'INTERN', 'CONSULTANT')),
    CONSTRAINT employment_status_check CHECK (employment_status IN ('ACTIVE', 'INACTIVE', 'TERMINATED', 'RESIGNED', 'RETIRED'))
);

-- Indexes
CREATE INDEX idx_employees_code ON employee.employees(employee_code);
CREATE INDEX idx_employees_company ON employee.employees(company_id);
CREATE INDEX idx_employees_department ON employee.employees(department_id);
CREATE INDEX idx_employees_manager ON employee.employees(reporting_manager_id);
CREATE INDEX idx_employees_email ON employee.employees(email);
CREATE INDEX idx_employees_status ON employee.employees(employment_status);
```

## ⏰ Attendance Schema

### attendance_logs Table

```sql
CREATE TABLE attendance.attendance_logs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    
    -- Employee Reference
    employee_id UUID NOT NULL REFERENCES employee.employees(id),
    attendance_date DATE NOT NULL,
    
    -- Check In/Out
    check_in_time TIMESTAMP WITH TIME ZONE,
    check_in_location JSONB,
    check_out_time TIMESTAMP WITH TIME ZONE,
    check_out_location JSONB,
    
    -- Duration
    total_hours NUMERIC(4,2),
    productive_hours NUMERIC(4,2),
    break_hours NUMERIC(4,2),
    overtime_hours NUMERIC(4,2),
    
    -- Status
    status VARCHAR(20) NOT NULL,
    shift_id UUID REFERENCES attendance.shifts(id),
    
    -- Remarks
    remarks TEXT,
    is_holiday BOOLEAN DEFAULT FALSE,
    is_weekend BOOLEAN DEFAULT FALSE,
    
    -- Approval (for manual entries)
    is_manual_entry BOOLEAN DEFAULT FALSE,
    approved_by UUID,
    approved_at TIMESTAMP WITH TIME ZONE,
    
    -- Audit
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    UNIQUE(employee_id, attendance_date),
    CONSTRAINT status_check CHECK (status IN ('PRESENT', 'ABSENT', 'HALF_DAY', 'LATE', 'EARLY_LEAVE', 'HOLIDAY', 'WEEKEND', 'ON_LEAVE'))
);

-- Indexes
CREATE INDEX idx_attendance_employee ON attendance.attendance_logs(employee_id);
CREATE INDEX idx_attendance_date ON attendance.attendance_logs(attendance_date);
CREATE INDEX idx_attendance_status ON attendance.attendance_logs(status);
```

### shifts Table

```sql
CREATE TABLE attendance.shifts (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL REFERENCES masters.companies(id),
    name VARCHAR(50) NOT NULL,
    code VARCHAR(20) NOT NULL,
    
    -- Timing
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    break_duration_minutes INT DEFAULT 0,
    
    -- Grace Period
    late_mark_after_minutes INT DEFAULT 15,
    early_leave_before_minutes INT DEFAULT 15,
    
    -- Configuration
    is_night_shift BOOLEAN DEFAULT FALSE,
    is_flexible BOOLEAN DEFAULT FALSE,
    minimum_hours NUMERIC(4,2),
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Audit
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(company_id, code)
);
```

## 🏖️ Leave Schema

### leave_types Table

```sql
CREATE TABLE leave.leave_types (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL REFERENCES masters.companies(id),
    code VARCHAR(20) NOT NULL,
    name VARCHAR(50) NOT NULL,
    
    -- Configuration
    days_per_year NUMERIC(4,1),
    is_carry_forward BOOLEAN DEFAULT FALSE,
    max_carry_forward_days NUMERIC(4,1),
    is_encashable BOOLEAN DEFAULT FALSE,
    is_half_day_allowed BOOLEAN DEFAULT TRUE,
    minimum_days NUMERIC(3,1) DEFAULT 1,
    maximum_days NUMERIC(3,1),
    
    -- Eligibility
    applicable_after_months INT DEFAULT 0,
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Audit
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(company_id, code)
);
```

### leave_requests Table

```sql
CREATE TABLE leave.leave_requests (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    
    -- Request Details
    employee_id UUID NOT NULL REFERENCES employee.employees(id),
    leave_type_id UUID NOT NULL REFERENCES leave.leave_types(id),
    
    -- Duration
    from_date DATE NOT NULL,
    to_date DATE NOT NULL,
    total_days NUMERIC(4,1) NOT NULL,
    is_half_day BOOLEAN DEFAULT FALSE,
    half_day_period VARCHAR(10), -- 'FIRST_HALF', 'SECOND_HALF'
    
    -- Reason
    reason TEXT NOT NULL,
    contact_during_leave VARCHAR(20),
    
    -- Status
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    
    -- Approval
    approved_by UUID REFERENCES employee.employees(id),
    approved_at TIMESTAMP WITH TIME ZONE,
    approver_remarks TEXT,
    
    -- Cancellation
    cancelled_at TIMESTAMP WITH TIME ZONE,
    cancellation_reason TEXT,
    
    -- Audit
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT status_check CHECK (status IN ('DRAFT', 'PENDING', 'APPROVED', 'REJECTED', 'CANCELLED')),
    CONSTRAINT date_check CHECK (to_date >= from_date)
);

-- Indexes
CREATE INDEX idx_leave_requests_employee ON leave.leave_requests(employee_id);
CREATE INDEX idx_leave_requests_status ON leave.leave_requests(status);
CREATE INDEX idx_leave_requests_dates ON leave.leave_requests(from_date, to_date);
```

### leave_balances Table

```sql
CREATE TABLE leave.leave_balances (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    employee_id UUID NOT NULL REFERENCES employee.employees(id),
    leave_type_id UUID NOT NULL REFERENCES leave.leave_types(id),
    year INT NOT NULL,
    
    -- Balance
    entitled_days NUMERIC(4,1) NOT NULL DEFAULT 0,
    carried_forward NUMERIC(4,1) NOT NULL DEFAULT 0,
    total_available NUMERIC(4,1) NOT NULL DEFAULT 0,
    used_days NUMERIC(4,1) NOT NULL DEFAULT 0,
    pending_days NUMERIC(4,1) NOT NULL DEFAULT 0,
    balance_days NUMERIC(4,1) NOT NULL DEFAULT 0,
    
    -- Audit
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    UNIQUE(employee_id, leave_type_id, year)
);
```

## 💰 Payroll Schema

### salary_structures Table

```sql
CREATE TABLE payroll.salary_structures (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    employee_id UUID UNIQUE NOT NULL REFERENCES employee.employees(id),
    
    -- Basic Salary
    basic_salary NUMERIC(12,2) NOT NULL,
    
    -- Allowances
    house_rent_allowance NUMERIC(12,2) DEFAULT 0,
    dearness_allowance NUMERIC(12,2) DEFAULT 0,
    conveyance_allowance NUMERIC(12,2) DEFAULT 0,
    medical_allowance NUMERIC(12,2) DEFAULT 0,
    special_allowance NUMERIC(12,2) DEFAULT 0,
    other_allowances JSONB,
    
    -- Deductions
    provident_fund NUMERIC(12,2) DEFAULT 0,
    professional_tax NUMERIC(12,2) DEFAULT 0,
    income_tax NUMERIC(12,2) DEFAULT 0,
    other_deductions JSONB,
    
    -- CTC
    gross_salary NUMERIC(12,2) GENERATED ALWAYS AS (
        basic_salary + house_rent_allowance + dearness_allowance + 
        conveyance_allowance + medical_allowance + special_allowance
    ) STORED,
    
    total_deductions NUMERIC(12,2) GENERATED ALWAYS AS (
        provident_fund + professional_tax + income_tax
    ) STORED,
    
    net_salary NUMERIC(12,2) GENERATED ALWAYS AS (
        basic_salary + house_rent_allowance + dearness_allowance + 
        conveyance_allowance + medical_allowance + special_allowance -
        provident_fund - professional_tax - income_tax
    ) STORED,
    
    -- Effective Date
    effective_from DATE NOT NULL,
    effective_to DATE,
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Audit
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

### payslips Table

```sql
CREATE TABLE payroll.payslips (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    
    -- Reference
    employee_id UUID NOT NULL REFERENCES employee.employees(id),
    payroll_run_id UUID REFERENCES payroll.payroll_runs(id),
    
    -- Period
    month INT NOT NULL CHECK (month BETWEEN 1 AND 12),
    year INT NOT NULL CHECK (year >= 2000),
    
    -- Working Days
    total_days INT NOT NULL,
    worked_days NUMERIC(4,1) NOT NULL,
    leave_days NUMERIC(4,1) DEFAULT 0,
    holidays INT DEFAULT 0,
    
    -- Earnings
    basic_salary NUMERIC(12,2) NOT NULL,
    house_rent_allowance NUMERIC(12,2) DEFAULT 0,
    dearness_allowance NUMERIC(12,2) DEFAULT 0,
    conveyance_allowance NUMERIC(12,2) DEFAULT 0,
    medical_allowance NUMERIC(12,2) DEFAULT 0,
    special_allowance NUMERIC(12,2) DEFAULT 0,
    overtime_pay NUMERIC(12,2) DEFAULT 0,
    other_earnings JSONB,
    gross_earnings NUMERIC(12,2) NOT NULL,
    
    -- Deductions
    provident_fund NUMERIC(12,2) DEFAULT 0,
    professional_tax NUMERIC(12,2) DEFAULT 0,
    income_tax NUMERIC(12,2) DEFAULT 0,
    loan_deduction NUMERIC(12,2) DEFAULT 0,
    other_deductions JSONB,
    total_deductions NUMERIC(12,2) NOT NULL,
    
    -- Net Pay
    net_salary NUMERIC(12,2) NOT NULL,
    
    -- Payment
    payment_date DATE,
    payment_method VARCHAR(20),
    payment_reference VARCHAR(100),
    
    -- Status
    status VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
    
    -- Audit
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    approved_by UUID,
    approved_at TIMESTAMP WITH TIME ZONE,
    
    -- Constraints
    UNIQUE(employee_id, month, year),
    CONSTRAINT status_check CHECK (status IN ('DRAFT', 'APPROVED', 'PAID', 'CANCELLED'))
);
```

## 📝 Audit Schema

### audit_logs Table

```sql
CREATE TABLE audit.audit_logs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    
    -- Entity Information
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID NOT NULL,
    
    -- Action Details
    action VARCHAR(20) NOT NULL,
    
    -- Changes
    old_values JSONB,
    new_values JSONB,
    changed_fields TEXT[],
    
    -- User Information
    user_id UUID,
    username VARCHAR(50),
    user_ip INET,
    user_agent TEXT,
    
    -- Timestamp
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT action_check CHECK (action IN ('CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT'))
);

-- Indexes
CREATE INDEX idx_audit_entity ON audit.audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_user ON audit.audit_logs(user_id);
CREATE INDEX idx_audit_created ON audit.audit_logs(created_at);
CREATE INDEX idx_audit_action ON audit.audit_logs(action);
```

## 🔄 Migration Strategy

### Flyway Migrations

```sql
-- Naming Convention: V{major}.{minor}.{patch}__{description}.sql

-- V2.0.0__create_schemas.sql
-- V2.0.1__create_system_tables.sql
-- V2.0.2__create_masters_tables.sql
-- V2.0.3__create_employee_tables.sql
-- V2.0.4__create_attendance_tables.sql
-- V2.0.5__create_leave_tables.sql
-- V2.0.6__create_payroll_tables.sql
-- V2.0.7__create_audit_tables.sql
-- V2.0.8__insert_reference_data.sql
-- V2.1.0__add_indexes.sql
```

## 🎯 Performance Optimization

### Indexing Strategy

```sql
-- Composite Indexes for Common Queries
CREATE INDEX idx_employees_company_dept ON employee.employees(company_id, department_id);
CREATE INDEX idx_attendance_employee_date ON attendance.attendance_logs(employee_id, attendance_date);
CREATE INDEX idx_leave_employee_status ON leave.leave_requests(employee_id, status);
CREATE INDEX idx_payslips_employee_period ON payroll.payslips(employee_id, year, month);

-- Partial Indexes for Active Records
CREATE INDEX idx_users_active ON system.users(id) WHERE status = 'ACTIVE';
CREATE INDEX idx_employees_active ON employee.employees(id) WHERE is_active = true;

-- Full Text Search Indexes
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX idx_employees_name_gin ON employee.employees USING gin (
    (first_name || ' ' || last_name) gin_trgm_ops
);
```

### Partitioning Strategy

```sql
-- Partition audit logs by month
CREATE TABLE audit.audit_logs_2025_01 PARTITION OF audit.audit_logs
    FOR VALUES FROM ('2025-01-01') TO ('2025-02-01');

-- Partition attendance logs by year
CREATE TABLE attendance.attendance_logs_2025 PARTITION OF attendance.attendance_logs
    FOR VALUES FROM ('2025-01-01') TO ('2026-01-01');
```

---

**Previous**: [[Ver2/03-API-Specification|← API Specification]]  
**Next**: [[Ver2/05-Security-Framework|Security Framework →]]