# Database Schema Design
## NEXUS Backend HRMS - Single PostgreSQL Database

**Version**: 1.0  
**Created**: August 31, 2025  
**Model Used**: Claude Opus 4.1 (claude-opus-4-1-20250805)  
**Database**: PostgreSQL 15+  
**Approach**: Single database with multiple schemas  

---

## 📊 Database Overview

Single PostgreSQL database with logically separated schemas for different business domains, optimized for small-to-medium organizations.

### Schema Organization
```sql
-- Core Business Schemas
CREATE SCHEMA employee_mgmt;    -- Employee data and organizational structure
CREATE SCHEMA attendance_mgmt;  -- Time tracking and attendance records
CREATE SCHEMA leave_mgmt;       -- Leave requests, policies, and approvals
CREATE SCHEMA payroll_mgmt;     -- Salary, payroll processing, and tax data
CREATE SCHEMA system_mgmt;      -- Users, roles, and system configuration
CREATE SCHEMA audit_mgmt;       -- Audit trails and change tracking
```

---

## 👥 Employee Management Schema

### Core Employee Tables
```sql
-- Departments
CREATE TABLE employee_mgmt.departments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    description TEXT,
    manager_id UUID,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Positions/Job Titles
CREATE TABLE employee_mgmt.positions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(100) NOT NULL,
    description TEXT,
    department_id UUID REFERENCES employee_mgmt.departments(id),
    level VARCHAR(20), -- ENTRY, JUNIOR, SENIOR, LEAD, MANAGER, DIRECTOR
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Employees (Core table)
CREATE TABLE employee_mgmt.employees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_code VARCHAR(20) UNIQUE NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    middle_name VARCHAR(100),
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    date_of_birth DATE,
    hire_date DATE NOT NULL,
    termination_date DATE,
    department_id UUID REFERENCES employee_mgmt.departments(id),
    position_id UUID REFERENCES employee_mgmt.positions(id),
    manager_id UUID REFERENCES employee_mgmt.employees(id),
    employment_type VARCHAR(20) DEFAULT 'FULL_TIME', -- FULL_TIME, PART_TIME, CONTRACT
    status VARCHAR(20) DEFAULT 'ACTIVE', -- ACTIVE, INACTIVE, TERMINATED
    salary DECIMAL(10,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID NOT NULL,
    updated_by UUID
);

-- Employee Addresses
CREATE TABLE employee_mgmt.employee_addresses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID REFERENCES employee_mgmt.employees(id) ON DELETE CASCADE,
    address_type VARCHAR(20) DEFAULT 'CURRENT', -- CURRENT, PERMANENT
    street_address VARCHAR(200),
    city VARCHAR(100),
    state VARCHAR(100),
    postal_code VARCHAR(20),
    country VARCHAR(100) DEFAULT 'India',
    is_primary BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Emergency Contacts
CREATE TABLE employee_mgmt.emergency_contacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID REFERENCES employee_mgmt.employees(id) ON DELETE CASCADE,
    contact_name VARCHAR(100) NOT NULL,
    relationship VARCHAR(50),
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(255),
    is_primary BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for Employee Management
CREATE INDEX idx_employees_employee_code ON employee_mgmt.employees(employee_code);
CREATE INDEX idx_employees_email ON employee_mgmt.employees(email);
CREATE INDEX idx_employees_department ON employee_mgmt.employees(department_id);
CREATE INDEX idx_employees_manager ON employee_mgmt.employees(manager_id);
CREATE INDEX idx_employees_status ON employee_mgmt.employees(status);
```

---

## ⏰ Attendance Management Schema

### Attendance Tables
```sql
-- Attendance Records
CREATE TABLE attendance_mgmt.attendance_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID REFERENCES employee_mgmt.employees(id) ON DELETE CASCADE,
    work_date DATE NOT NULL,
    check_in_time TIMESTAMP,
    check_out_time TIMESTAMP,
    total_hours DECIMAL(4,2),
    break_hours DECIMAL(4,2) DEFAULT 0,
    overtime_hours DECIMAL(4,2) DEFAULT 0,
    status VARCHAR(20) DEFAULT 'PRESENT', -- PRESENT, ABSENT, HALF_DAY, LATE, EARLY_OUT
    notes TEXT,
    approved_by UUID REFERENCES employee_mgmt.employees(id),
    approved_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(employee_id, work_date)
);

-- Work Schedules
CREATE TABLE attendance_mgmt.work_schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID REFERENCES employee_mgmt.employees(id) ON DELETE CASCADE,
    schedule_name VARCHAR(100),
    monday_start TIME,
    monday_end TIME,
    tuesday_start TIME,
    tuesday_end TIME,
    wednesday_start TIME,
    wednesday_end TIME,
    thursday_start TIME,
    thursday_end TIME,
    friday_start TIME,
    friday_end TIME,
    saturday_start TIME,
    saturday_end TIME,
    sunday_start TIME,
    sunday_end TIME,
    total_weekly_hours DECIMAL(4,2),
    is_active BOOLEAN DEFAULT true,
    effective_from DATE NOT NULL,
    effective_to DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Holidays
CREATE TABLE attendance_mgmt.holidays (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    holiday_date DATE NOT NULL,
    description TEXT,
    is_optional BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(holiday_date)
);

-- Indexes for Attendance Management
CREATE INDEX idx_attendance_employee_date ON attendance_mgmt.attendance_records(employee_id, work_date);
CREATE INDEX idx_attendance_date_range ON attendance_mgmt.attendance_records(work_date);
CREATE INDEX idx_attendance_status ON attendance_mgmt.attendance_records(status);
```

---

## 🏖️ Leave Management Schema

### Leave Tables
```sql
-- Leave Types
CREATE TABLE leave_mgmt.leave_types (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    code VARCHAR(20) UNIQUE NOT NULL, -- ANNUAL, SICK, MATERNITY, etc.
    description TEXT,
    max_days_per_year INTEGER,
    carry_forward_allowed BOOLEAN DEFAULT false,
    max_carry_forward_days INTEGER,
    requires_medical_certificate BOOLEAN DEFAULT false,
    is_paid BOOLEAN DEFAULT true,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Employee Leave Balances
CREATE TABLE leave_mgmt.leave_balances (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID REFERENCES employee_mgmt.employees(id) ON DELETE CASCADE,
    leave_type_id UUID REFERENCES leave_mgmt.leave_types(id),
    year INTEGER NOT NULL,
    allocated_days DECIMAL(5,2) NOT NULL,
    used_days DECIMAL(5,2) DEFAULT 0,
    carry_forward_days DECIMAL(5,2) DEFAULT 0,
    remaining_days DECIMAL(5,2) GENERATED ALWAYS AS (allocated_days + carry_forward_days - used_days) STORED,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(employee_id, leave_type_id, year)
);

-- Leave Requests
CREATE TABLE leave_mgmt.leave_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID REFERENCES employee_mgmt.employees(id) ON DELETE CASCADE,
    leave_type_id UUID REFERENCES leave_mgmt.leave_types(id),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    total_days DECIMAL(5,2) NOT NULL,
    reason TEXT,
    status VARCHAR(20) DEFAULT 'PENDING', -- PENDING, APPROVED, REJECTED, CANCELLED
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    approved_by UUID REFERENCES employee_mgmt.employees(id),
    approved_at TIMESTAMP,
    rejection_reason TEXT,
    medical_certificate_provided BOOLEAN DEFAULT false,
    emergency_contact_notified BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Leave Request Approvals (for tracking approval workflow)
CREATE TABLE leave_mgmt.leave_approvals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    leave_request_id UUID REFERENCES leave_mgmt.leave_requests(id) ON DELETE CASCADE,
    approver_id UUID REFERENCES employee_mgmt.employees(id),
    approval_level INTEGER, -- 1=Manager, 2=HR, etc.
    status VARCHAR(20), -- PENDING, APPROVED, REJECTED
    comments TEXT,
    approved_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for Leave Management
CREATE INDEX idx_leave_requests_employee ON leave_mgmt.leave_requests(employee_id);
CREATE INDEX idx_leave_requests_dates ON leave_mgmt.leave_requests(start_date, end_date);
CREATE INDEX idx_leave_requests_status ON leave_mgmt.leave_requests(status);
CREATE INDEX idx_leave_balances_employee_year ON leave_mgmt.leave_balances(employee_id, year);
```

---

## 💰 Payroll Management Schema

### Payroll Tables
```sql
-- Salary Components (Basic, HRA, Allowances, etc.)
CREATE TABLE payroll_mgmt.salary_components (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    code VARCHAR(20) UNIQUE NOT NULL, -- BASIC, HRA, DA, etc.
    component_type VARCHAR(20) NOT NULL, -- EARNING, DEDUCTION
    is_taxable BOOLEAN DEFAULT true,
    is_percentage BOOLEAN DEFAULT false, -- true if calculated as % of basic
    default_percentage DECIMAL(5,2),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Employee Salary Structure
CREATE TABLE payroll_mgmt.employee_salaries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID REFERENCES employee_mgmt.employees(id) ON DELETE CASCADE,
    salary_component_id UUID REFERENCES payroll_mgmt.salary_components(id),
    amount DECIMAL(10,2) NOT NULL,
    percentage DECIMAL(5,2), -- if component is percentage-based
    effective_from DATE NOT NULL,
    effective_to DATE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Payroll Processing Records
CREATE TABLE payroll_mgmt.payroll_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID REFERENCES employee_mgmt.employees(id) ON DELETE CASCADE,
    pay_period_start DATE NOT NULL,
    pay_period_end DATE NOT NULL,
    gross_salary DECIMAL(10,2) NOT NULL,
    total_deductions DECIMAL(10,2) DEFAULT 0,
    net_salary DECIMAL(10,2) NOT NULL,
    working_days INTEGER,
    present_days INTEGER,
    leave_days DECIMAL(5,2),
    overtime_hours DECIMAL(5,2),
    overtime_amount DECIMAL(10,2) DEFAULT 0,
    status VARCHAR(20) DEFAULT 'DRAFT', -- DRAFT, PROCESSED, PAID
    processed_by UUID REFERENCES employee_mgmt.employees(id),
    processed_at TIMESTAMP,
    paid_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(employee_id, pay_period_start, pay_period_end)
);

-- Payroll Details (breakdown of each component)
CREATE TABLE payroll_mgmt.payroll_details (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    payroll_record_id UUID REFERENCES payroll_mgmt.payroll_records(id) ON DELETE CASCADE,
    salary_component_id UUID REFERENCES payroll_mgmt.salary_components(id),
    amount DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tax Brackets (Simple tax calculation)
CREATE TABLE payroll_mgmt.tax_brackets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    min_amount DECIMAL(10,2) NOT NULL,
    max_amount DECIMAL(10,2),
    tax_rate DECIMAL(5,2) NOT NULL,
    financial_year INTEGER NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for Payroll Management
CREATE INDEX idx_payroll_records_employee ON payroll_mgmt.payroll_records(employee_id);
CREATE INDEX idx_payroll_records_period ON payroll_mgmt.payroll_records(pay_period_start, pay_period_end);
CREATE INDEX idx_employee_salaries_employee ON payroll_mgmt.employee_salaries(employee_id);
CREATE INDEX idx_employee_salaries_effective ON payroll_mgmt.employee_salaries(effective_from, effective_to);
```

---

## 🔐 System Management Schema

### User and Security Tables
```sql
-- User Accounts
CREATE TABLE system_mgmt.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    employee_id UUID UNIQUE REFERENCES employee_mgmt.employees(id),
    is_active BOOLEAN DEFAULT true,
    is_locked BOOLEAN DEFAULT false,
    failed_login_attempts INTEGER DEFAULT 0,
    last_login TIMESTAMP,
    last_password_change TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    password_expires_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Roles
CREATE TABLE system_mgmt.roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(50) UNIQUE NOT NULL, -- EMPLOYEE, MANAGER, HR_ADMIN, SYSTEM_ADMIN
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User Roles (Many-to-Many)
CREATE TABLE system_mgmt.user_roles (
    user_id UUID REFERENCES system_mgmt.users(id) ON DELETE CASCADE,
    role_id UUID REFERENCES system_mgmt.roles(id) ON DELETE CASCADE,
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    assigned_by UUID REFERENCES system_mgmt.users(id),
    
    PRIMARY KEY (user_id, role_id)
);

-- Permissions
CREATE TABLE system_mgmt.permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) UNIQUE NOT NULL, -- READ_EMPLOYEE, WRITE_EMPLOYEE, etc.
    resource VARCHAR(50) NOT NULL, -- EMPLOYEE, ATTENDANCE, LEAVE, PAYROLL
    action VARCHAR(20) NOT NULL, -- READ, WRITE, DELETE, APPROVE
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Role Permissions
CREATE TABLE system_mgmt.role_permissions (
    role_id UUID REFERENCES system_mgmt.roles(id) ON DELETE CASCADE,
    permission_id UUID REFERENCES system_mgmt.permissions(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    PRIMARY KEY (role_id, permission_id)
);

-- System Configuration
CREATE TABLE system_mgmt.system_config (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    config_key VARCHAR(100) UNIQUE NOT NULL,
    config_value TEXT,
    description TEXT,
    is_encrypted BOOLEAN DEFAULT false,
    updated_by UUID REFERENCES system_mgmt.users(id),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for System Management
CREATE INDEX idx_users_username ON system_mgmt.users(username);
CREATE INDEX idx_users_employee ON system_mgmt.users(employee_id);
CREATE INDEX idx_users_active ON system_mgmt.users(is_active);
```

---

## 📋 Audit Management Schema

### Audit and Logging Tables
```sql
-- Audit Log
CREATE TABLE audit_mgmt.audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    table_name VARCHAR(100) NOT NULL,
    record_id UUID NOT NULL,
    operation VARCHAR(20) NOT NULL, -- INSERT, UPDATE, DELETE
    old_values JSONB,
    new_values JSONB,
    changed_by UUID REFERENCES system_mgmt.users(id),
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ip_address INET,
    user_agent TEXT
);

-- Login History
CREATE TABLE audit_mgmt.login_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES system_mgmt.users(id) ON DELETE CASCADE,
    login_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    logout_time TIMESTAMP,
    ip_address INET,
    user_agent TEXT,
    login_status VARCHAR(20), -- SUCCESS, FAILED, LOCKED_OUT
    failure_reason TEXT
);

-- System Events
CREATE TABLE audit_mgmt.system_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_type VARCHAR(50) NOT NULL, -- PAYROLL_PROCESSED, BACKUP_COMPLETED, etc.
    event_description TEXT,
    severity VARCHAR(20) DEFAULT 'INFO', -- DEBUG, INFO, WARN, ERROR, CRITICAL
    additional_data JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for Audit Management
CREATE INDEX idx_audit_log_table_record ON audit_mgmt.audit_log(table_name, record_id);
CREATE INDEX idx_audit_log_changed_at ON audit_mgmt.audit_log(changed_at);
CREATE INDEX idx_login_history_user ON audit_mgmt.login_history(user_id);
CREATE INDEX idx_login_history_time ON audit_mgmt.login_history(login_time);
```

---

## 🔗 Key Relationships & Constraints

### Foreign Key Relationships
```sql
-- Employee Management Relationships
ALTER TABLE employee_mgmt.departments 
    ADD CONSTRAINT fk_department_manager 
    FOREIGN KEY (manager_id) REFERENCES employee_mgmt.employees(id);

-- Cross-Schema Relationships
ALTER TABLE attendance_mgmt.attendance_records 
    ADD CONSTRAINT fk_attendance_employee 
    FOREIGN KEY (employee_id) REFERENCES employee_mgmt.employees(id);

ALTER TABLE leave_mgmt.leave_requests 
    ADD CONSTRAINT fk_leave_employee 
    FOREIGN KEY (employee_id) REFERENCES employee_mgmt.employees(id);

ALTER TABLE payroll_mgmt.payroll_records 
    ADD CONSTRAINT fk_payroll_employee 
    FOREIGN KEY (employee_id) REFERENCES employee_mgmt.employees(id);

ALTER TABLE system_mgmt.users 
    ADD CONSTRAINT fk_user_employee 
    FOREIGN KEY (employee_id) REFERENCES employee_mgmt.employees(id);
```

### Check Constraints
```sql
-- Business Rule Constraints
ALTER TABLE employee_mgmt.employees 
    ADD CONSTRAINT chk_hire_date_not_future 
    CHECK (hire_date <= CURRENT_DATE);

ALTER TABLE attendance_mgmt.attendance_records 
    ADD CONSTRAINT chk_work_hours_positive 
    CHECK (total_hours >= 0 AND total_hours <= 24);

ALTER TABLE leave_mgmt.leave_requests 
    ADD CONSTRAINT chk_leave_dates 
    CHECK (start_date <= end_date);

ALTER TABLE payroll_mgmt.payroll_records 
    ADD CONSTRAINT chk_salary_positive 
    CHECK (gross_salary > 0 AND net_salary >= 0);
```

---

## 📊 Database Functions & Triggers

### Utility Functions
```sql
-- Calculate working days between two dates (excluding weekends and holidays)
CREATE OR REPLACE FUNCTION calculate_working_days(start_date DATE, end_date DATE)
RETURNS INTEGER AS $$
DECLARE
    working_days INTEGER := 0;
    current_date DATE := start_date;
    holiday_count INTEGER;
BEGIN
    -- Count weekdays
    WHILE current_date <= end_date LOOP
        IF EXTRACT(DOW FROM current_date) NOT IN (0, 6) THEN -- Not Sunday (0) or Saturday (6)
            working_days := working_days + 1;
        END IF;
        current_date := current_date + 1;
    END LOOP;
    
    -- Subtract holidays
    SELECT COUNT(*) INTO holiday_count
    FROM attendance_mgmt.holidays
    WHERE holiday_date BETWEEN start_date AND end_date
    AND EXTRACT(DOW FROM holiday_date) NOT IN (0, 6);
    
    RETURN working_days - holiday_count;
END;
$$ LANGUAGE plpgsql;

-- Auto-generate employee code
CREATE OR REPLACE FUNCTION generate_employee_code()
RETURNS TEXT AS $$
DECLARE
    next_number INTEGER;
    employee_code TEXT;
BEGIN
    SELECT COALESCE(MAX(CAST(SUBSTRING(employee_code FROM 4) AS INTEGER)), 0) + 1
    INTO next_number
    FROM employee_mgmt.employees
    WHERE employee_code ~ '^EMP[0-9]+$';
    
    employee_code := 'EMP' || LPAD(next_number::TEXT, 4, '0');
    RETURN employee_code;
END;
$$ LANGUAGE plpgsql;
```

### Audit Triggers
```sql
-- Generic audit trigger function
CREATE OR REPLACE FUNCTION audit_trigger_function()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'DELETE' THEN
        INSERT INTO audit_mgmt.audit_log(table_name, record_id, operation, old_values)
        VALUES (TG_TABLE_NAME, OLD.id, TG_OP, row_to_json(OLD));
        RETURN OLD;
    ELSIF TG_OP = 'UPDATE' THEN
        INSERT INTO audit_mgmt.audit_log(table_name, record_id, operation, old_values, new_values)
        VALUES (TG_TABLE_NAME, NEW.id, TG_OP, row_to_json(OLD), row_to_json(NEW));
        RETURN NEW;
    ELSIF TG_OP = 'INSERT' THEN
        INSERT INTO audit_mgmt.audit_log(table_name, record_id, operation, new_values)
        VALUES (TG_TABLE_NAME, NEW.id, TG_OP, row_to_json(NEW));
        RETURN NEW;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Apply audit triggers to important tables
CREATE TRIGGER audit_employees_trigger
    AFTER INSERT OR UPDATE OR DELETE ON employee_mgmt.employees
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

CREATE TRIGGER audit_payroll_trigger
    AFTER INSERT OR UPDATE OR DELETE ON payroll_mgmt.payroll_records
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

CREATE TRIGGER audit_leave_trigger
    AFTER INSERT OR UPDATE OR DELETE ON leave_mgmt.leave_requests
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();
```

---

## 🗂️ Sample Data Setup

### Initial Data Scripts
```sql
-- Insert default roles
INSERT INTO system_mgmt.roles (name, description) VALUES
('SYSTEM_ADMIN', 'System administrator with full access'),
('HR_ADMIN', 'HR administrator for employee management'),
('MANAGER', 'Manager with team oversight capabilities'),
('EMPLOYEE', 'Basic employee with self-service access');

-- Insert default permissions
INSERT INTO system_mgmt.permissions (name, resource, action, description) VALUES
('READ_ALL_EMPLOYEES', 'EMPLOYEE', 'READ', 'View all employee information'),
('WRITE_ALL_EMPLOYEES', 'EMPLOYEE', 'WRITE', 'Create and modify all employees'),
('READ_OWN_DATA', 'EMPLOYEE', 'READ', 'View own employee data'),
('WRITE_OWN_DATA', 'EMPLOYEE', 'WRITE', 'Update own profile information'),
('APPROVE_LEAVE', 'LEAVE', 'APPROVE', 'Approve leave requests'),
('PROCESS_PAYROLL', 'PAYROLL', 'WRITE', 'Process payroll calculations');

-- Insert default leave types
INSERT INTO leave_mgmt.leave_types (name, code, max_days_per_year, is_paid) VALUES
('Annual Leave', 'ANNUAL', 21, true),
('Sick Leave', 'SICK', 12, true),
('Casual Leave', 'CASUAL', 12, true),
('Maternity Leave', 'MATERNITY', 180, true),
('Paternity Leave', 'PATERNITY', 15, true);

-- Insert default salary components
INSERT INTO payroll_mgmt.salary_components (name, code, component_type, is_taxable) VALUES
('Basic Salary', 'BASIC', 'EARNING', true),
('House Rent Allowance', 'HRA', 'EARNING', true),
('Dearness Allowance', 'DA', 'EARNING', true),
('Transport Allowance', 'TRANSPORT', 'EARNING', false),
('Provident Fund', 'PF', 'DEDUCTION', false),
('Professional Tax', 'PT', 'DEDUCTION', false),
('Income Tax', 'IT', 'DEDUCTION', false);
```

---

## 🔍 Performance Optimization

### Database Optimization Settings
```sql
-- PostgreSQL configuration recommendations
-- Add to postgresql.conf

-- Memory settings
shared_buffers = '256MB'                  -- 25% of system RAM for small systems
effective_cache_size = '1GB'             -- 75% of system RAM
work_mem = '4MB'                          -- Per connection working memory
maintenance_work_mem = '64MB'             -- For maintenance operations

-- Connection settings
max_connections = 100                     -- Suitable for small-medium systems
shared_preload_libraries = 'pg_stat_statements'  -- Query performance monitoring

-- Logging settings (for monitoring)
log_min_duration_statement = 1000        -- Log queries taking >1 second
log_statement = 'mod'                    -- Log all data modification statements
```

### Index Maintenance
```sql
-- Query to check index usage
SELECT 
    schemaname,
    tablename,
    indexname,
    idx_tup_read,
    idx_tup_fetch,
    idx_scan
FROM pg_stat_user_indexes
ORDER BY idx_scan DESC;

-- Regular maintenance commands (run periodically)
-- Analyze tables for query planner
ANALYZE employee_mgmt.employees;
ANALYZE attendance_mgmt.attendance_records;
ANALYZE leave_mgmt.leave_requests;
ANALYZE payroll_mgmt.payroll_records;

-- Vacuum for cleanup (automatic in most cases)
VACUUM ANALYZE employee_mgmt.employees;
```

---

## 🔒 Security Considerations

### Row Level Security (RLS)
```sql
-- Enable RLS for sensitive tables
ALTER TABLE employee_mgmt.employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE payroll_mgmt.payroll_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE leave_mgmt.leave_requests ENABLE ROW LEVEL SECURITY;

-- Policy examples (implement as needed)
-- Employees can only see their own data
CREATE POLICY employee_own_data ON employee_mgmt.employees
    FOR SELECT
    USING (id = current_setting('app.current_employee_id')::UUID);

-- Managers can see their team data
CREATE POLICY manager_team_data ON employee_mgmt.employees
    FOR SELECT
    USING (
        manager_id = current_setting('app.current_employee_id')::UUID
        OR id = current_setting('app.current_employee_id')::UUID
    );
```

### Data Encryption
```sql
-- Enable pgcrypto extension for encryption functions
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Example of encrypting sensitive data
-- (implement if required by security policy)
ALTER TABLE employee_mgmt.employees 
    ADD COLUMN encrypted_ssn TEXT;

-- Function to encrypt sensitive data
CREATE OR REPLACE FUNCTION encrypt_sensitive_data(data TEXT, key TEXT)
RETURNS TEXT AS $$
BEGIN
    RETURN pgp_sym_encrypt(data, key);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

---

## 📈 Backup and Recovery

### Backup Strategy
```sql
-- Regular backup commands (implement in cron/scheduled jobs)

-- Full database backup (daily)
pg_dump -h localhost -U nexus_user -d nexus_hrms > /backup/nexus_hrms_$(date +%Y%m%d).sql

-- Schema-only backup (for development)
pg_dump -h localhost -U nexus_user -d nexus_hrms --schema-only > /backup/nexus_schema.sql

-- Data-only backup (for testing)
pg_dump -h localhost -U nexus_user -d nexus_hrms --data-only > /backup/nexus_data.sql

-- Point-in-time recovery setup (enable WAL archiving)
-- In postgresql.conf:
-- archive_mode = on
-- archive_command = 'cp %p /backup/wal/%f'
-- wal_level = replica
```

---

## 🎯 Next Steps

1. **Review Schema Design** - Validate with business requirements
2. **Set Up Development Database** - Create local PostgreSQL instance
3. **Implement JPA Entities** - Create Spring Boot entity classes
4. **Create Initial Data** - Load reference data and test data
5. **Performance Testing** - Test with realistic data volumes

---

**Previous**: [Technical Architecture Overview](./Technical-Architecture-Overview.md)  
**Next**: [Development Setup Guide](./Development-Setup-Guide.md)

**Tags**: #database-schema #postgresql #single-database #hrms-data-model #sql-design