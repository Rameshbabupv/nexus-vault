# Database Design Document - NEXUS Backend

**Document Version**: 1.0  
**Created**: 2025-08-30  
**Last Updated**: 2025-08-30  
**Author**: Database Architect & Technical Lead  
**Status**: Draft  

---

## Executive Summary

This Database Design Document provides comprehensive schema specifications for all NEXUS Backend microservices. The design follows a database-per-service pattern using PostgreSQL 15+ with strong consistency, ACID compliance, and comprehensive audit trails.

### Key Design Principles
- **Database Per Service**: Each microservice owns its data with clear boundaries
- **Strong Consistency**: ACID transactions for critical HR operations
- **Audit Trail**: Complete change tracking for compliance and debugging
- **Performance Optimization**: Strategic indexing and query optimization
- **Data Security**: Encryption at rest and in transit with field-level security

---

## 1. Database Architecture Overview

### 1.1 Service Database Distribution

```mermaid
graph TB
    subgraph "Gateway Service"
        GW_CACHE[(Redis Cache<br/>Session & Rate Limiting)]
    end
    
    subgraph "Employee Service"
        EMP_DB[(nexus_employee_db<br/>PostgreSQL 15+)]
    end
    
    subgraph "Leave Service"
        LEAVE_DB[(nexus_leave_db<br/>PostgreSQL 15+)]
    end
    
    subgraph "Attendance Service"
        ATT_DB[(nexus_attendance_db<br/>PostgreSQL 15+)]
    end
    
    subgraph "Payroll Service"
        PAY_DB[(nexus_payroll_db<br/>PostgreSQL 15+)]
    end
    
    subgraph "Admin Service"
        ADM_DB[(nexus_admin_db<br/>PostgreSQL 15+)]
    end
    
    subgraph "Notification Service"
        NOT_DB[(nexus_notification_db<br/>PostgreSQL 15+)]
        NOT_QUEUE[(Message Queue<br/>Events & Notifications)]
    end
    
    subgraph "Reporting Service"
        REP_DB[(nexus_reporting_db<br/>PostgreSQL 15+)]
        REP_CACHE[(Redis Cache<br/>Report Results)]
    end
    
    subgraph "Shared Infrastructure"
        AUDIT_DB[(nexus_audit_db<br/>Centralized Audit Store)]
        FILE_STORE[(File Storage<br/>Documents & Reports)]
    end
```

### 1.2 Cross-Service Data Relationships

```yaml
# Cross-service references (by ID only)
cross_service_references:
  employee_service:
    references_from:
      - leave_service.leave_applications.employee_id
      - attendance_service.attendance.employee_id
      - payroll_service.salary_structures.employee_id
      - admin_service.users.employee_id
      - notification_service.notifications.user_id
  
  admin_service:
    references_from:
      - all_services.audit_log.changed_by
      - all_services.created_by_fields
      - all_services.approved_by_fields

# Data consistency patterns
consistency_patterns:
  eventual_consistency:
    - Employee profile updates across services
    - Leave balance calculations
    - Attendance statistics aggregations
  
  strong_consistency:
    - Payroll calculations within payroll service
    - Leave approvals within leave service
    - User authentication within admin service
```

---

## 2. Employee Service Database Schema

### 2.1 Core Tables

```sql
-- Create database
CREATE DATABASE nexus_employee_db 
    WITH OWNER = nexus_admin
    ENCODING = 'UTF8'
    LC_COLLATE = 'en_US.UTF-8'
    LC_CTYPE = 'en_US.UTF-8';

-- Connect to database
\c nexus_employee_db;

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Departments table
CREATE TABLE departments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    code VARCHAR(20) UNIQUE NOT NULL,
    description TEXT,
    parent_department_id UUID REFERENCES departments(id),
    head_employee_id UUID, -- Will reference employees.id
    cost_center VARCHAR(50),
    budget_code VARCHAR(50),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_by UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_by UUID,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE NULL,
    
    -- Constraints
    CONSTRAINT dept_code_format CHECK (code ~ '^[A-Z0-9_]{2,20}$'),
    CONSTRAINT dept_name_length CHECK (LENGTH(name) >= 2)
);

-- Designations table
CREATE TABLE designations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(100) NOT NULL,
    code VARCHAR(20) UNIQUE NOT NULL,
    level INTEGER NOT NULL,
    department_id UUID REFERENCES departments(id),
    job_description TEXT,
    minimum_experience INTEGER DEFAULT 0,
    preferred_qualifications TEXT[],
    salary_range_min DECIMAL(15,2),
    salary_range_max DECIMAL(15,2),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_by UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_by UUID,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE NULL,
    
    -- Constraints
    CONSTRAINT desig_code_format CHECK (code ~ '^[A-Z0-9_]{2,20}$'),
    CONSTRAINT desig_level_positive CHECK (level > 0),
    CONSTRAINT salary_range_valid CHECK (salary_range_max IS NULL OR salary_range_min IS NULL OR salary_range_max >= salary_range_min)
);

-- Employees table (main entity)
CREATE TABLE employees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id VARCHAR(50) UNIQUE NOT NULL,
    
    -- Personal Information
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    display_name VARCHAR(200) GENERATED ALWAYS AS (first_name || ' ' || last_name) STORED,
    date_of_birth DATE,
    gender VARCHAR(20) CHECK (gender IN ('MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY')),
    marital_status VARCHAR(20) CHECK (marital_status IN ('SINGLE', 'MARRIED', 'DIVORCED', 'WIDOWED', 'SEPARATED')),
    nationality VARCHAR(50),
    blood_group VARCHAR(5),
    profile_picture_url VARCHAR(500),
    
    -- Contact Information
    email VARCHAR(255) UNIQUE NOT NULL,
    alternate_email VARCHAR(255),
    phone VARCHAR(20) NOT NULL,
    alternate_phone VARCHAR(20),
    
    -- Work Information
    join_date DATE NOT NULL,
    confirmation_date DATE,
    probation_end_date DATE,
    employment_type VARCHAR(20) NOT NULL CHECK (employment_type IN ('FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERN', 'CONSULTANT')),
    work_location VARCHAR(100),
    work_mode VARCHAR(20) NOT NULL DEFAULT 'OFFICE' CHECK (work_mode IN ('OFFICE', 'REMOTE', 'HYBRID')),
    shift_pattern VARCHAR(50),
    cost_center VARCHAR(50),
    grade VARCHAR(10),
    band VARCHAR(10),
    
    -- Organizational Hierarchy
    department_id UUID REFERENCES departments(id),
    designation_id UUID REFERENCES designations(id),
    reporting_manager_id UUID REFERENCES employees(id),
    
    -- Status and Metadata
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE', 'TERMINATED', 'ON_LEAVE', 'SUSPENDED')),
    termination_date DATE,
    termination_reason VARCHAR(500),
    rehire_eligible BOOLEAN DEFAULT TRUE,
    
    -- Timestamps
    created_by UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_by UUID,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE NULL,
    
    -- Constraints
    CONSTRAINT emp_id_format CHECK (employee_id ~ '^[A-Z0-9]{3,20}$'),
    CONSTRAINT email_format CHECK (email ~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$'),
    CONSTRAINT join_date_valid CHECK (join_date <= CURRENT_DATE),
    CONSTRAINT confirmation_after_join CHECK (confirmation_date IS NULL OR confirmation_date >= join_date),
    CONSTRAINT probation_after_join CHECK (probation_end_date IS NULL OR probation_end_date >= join_date),
    CONSTRAINT termination_after_join CHECK (termination_date IS NULL OR termination_date >= join_date),
    CONSTRAINT phone_format CHECK (phone ~ '^\+?[1-9]\d{1,14}$')
);

-- Employee Addresses
CREATE TABLE employee_addresses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    address_type VARCHAR(20) NOT NULL CHECK (address_type IN ('CURRENT', 'PERMANENT', 'COMMUNICATION')),
    address_line1 VARCHAR(200) NOT NULL,
    address_line2 VARCHAR(200),
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    country VARCHAR(100) NOT NULL DEFAULT 'India',
    postal_code VARCHAR(20) NOT NULL,
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Unique constraint for primary addresses
    UNIQUE (employee_id, address_type, is_primary) DEFERRABLE INITIALLY DEFERRED
);

-- Emergency Contacts
CREATE TABLE emergency_contacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    relationship VARCHAR(50) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    alternate_phone VARCHAR(20),
    email VARCHAR(255),
    address_line1 VARCHAR(200),
    address_line2 VARCHAR(200),
    city VARCHAR(100),
    state VARCHAR(100),
    country VARCHAR(100),
    postal_code VARCHAR(20),
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT ec_phone_format CHECK (phone ~ '^\+?[1-9]\d{1,14}$')
);

-- Employee Documents
CREATE TABLE employee_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    document_type VARCHAR(50) NOT NULL CHECK (document_type IN (
        'IDENTITY_PROOF', 'ADDRESS_PROOF', 'EDUCATION_CERTIFICATE', 
        'EXPERIENCE_LETTER', 'PHOTO', 'RESUME', 'OFFER_LETTER', 
        'CONTRACT', 'OTHER'
    )),
    document_number VARCHAR(100), -- For ID documents
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_size BIGINT NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    
    -- Document status and verification
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING_VERIFICATION' CHECK (status IN (
        'PENDING_VERIFICATION', 'VERIFIED', 'REJECTED', 'EXPIRED'
    )),
    verified_by UUID,
    verified_at TIMESTAMP WITH TIME ZONE,
    verification_comments TEXT,
    expiry_date DATE,
    
    -- Metadata
    uploaded_by UUID NOT NULL,
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT file_size_positive CHECK (file_size > 0),
    CONSTRAINT file_size_limit CHECK (file_size <= 10 * 1024 * 1024), -- 10MB limit
    CONSTRAINT expiry_future CHECK (expiry_date IS NULL OR expiry_date > CURRENT_DATE)
);

-- Employee Bank Details (Encrypted)
CREATE TABLE employee_bank_details (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    bank_name VARCHAR(100) NOT NULL,
    branch_name VARCHAR(100) NOT NULL,
    account_number VARCHAR(255) NOT NULL, -- Will be encrypted
    account_type VARCHAR(20) NOT NULL CHECK (account_type IN ('SAVINGS', 'CURRENT', 'SALARY')),
    ifsc_code VARCHAR(11) NOT NULL,
    account_holder_name VARCHAR(100) NOT NULL,
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT ifsc_format CHECK (ifsc_code ~ '^[A-Z]{4}0[A-Z0-9]{6}$'),
    UNIQUE (employee_id, is_primary) WHERE is_primary = TRUE
);

-- Employee Skills
CREATE TABLE employee_skills (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    skill_name VARCHAR(100) NOT NULL,
    skill_category VARCHAR(50) NOT NULL,
    proficiency_level VARCHAR(20) NOT NULL CHECK (proficiency_level IN ('BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT')),
    years_of_experience DECIMAL(3,1),
    is_certified BOOLEAN DEFAULT FALSE,
    certification_name VARCHAR(200),
    certification_expiry DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE (employee_id, skill_name)
);
```

### 2.2 Indexes for Performance

```sql
-- Primary indexes are created automatically for PRIMARY KEY and UNIQUE constraints

-- Employee search and filtering indexes
CREATE INDEX idx_employees_status ON employees(status) WHERE deleted_at IS NULL;
CREATE INDEX idx_employees_department ON employees(department_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_employees_designation ON employees(designation_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_employees_manager ON employees(reporting_manager_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_employees_join_date ON employees(join_date);
CREATE INDEX idx_employees_employment_type ON employees(employment_type);
CREATE INDEX idx_employees_work_location ON employees(work_location);

-- Full-text search index for employee names and emails
CREATE INDEX idx_employees_search ON employees 
USING gin(to_tsvector('english', first_name || ' ' || last_name || ' ' || email)) 
WHERE deleted_at IS NULL;

-- Department hierarchy index
CREATE INDEX idx_departments_parent ON departments(parent_department_id);
CREATE INDEX idx_departments_head ON departments(head_employee_id);

-- Document-related indexes
CREATE INDEX idx_employee_documents_type ON employee_documents(document_type);
CREATE INDEX idx_employee_documents_status ON employee_documents(status);
CREATE INDEX idx_employee_documents_expiry ON employee_documents(expiry_date) WHERE expiry_date IS NOT NULL;

-- Address indexes
CREATE INDEX idx_employee_addresses_type ON employee_addresses(employee_id, address_type);
CREATE INDEX idx_employee_addresses_primary ON employee_addresses(employee_id) WHERE is_primary = TRUE;

-- Composite indexes for common queries
CREATE INDEX idx_employees_dept_status ON employees(department_id, status) WHERE deleted_at IS NULL;
CREATE INDEX idx_employees_manager_status ON employees(reporting_manager_id, status) WHERE deleted_at IS NULL;

-- Updated_at index for synchronization
CREATE INDEX idx_employees_updated_at ON employees(updated_at);
CREATE INDEX idx_departments_updated_at ON departments(updated_at);
CREATE INDEX idx_designations_updated_at ON designations(updated_at);
```

---

## 3. Leave Service Database Schema

### 3.1 Core Tables

```sql
-- Create database
CREATE DATABASE nexus_leave_db 
    WITH OWNER = nexus_admin
    ENCODING = 'UTF8'
    LC_COLLATE = 'en_US.UTF-8'
    LC_CTYPE = 'en_US.UTF-8';

\c nexus_leave_db;

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Leave Types
CREATE TABLE leave_types (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    code VARCHAR(20) UNIQUE NOT NULL,
    description TEXT,
    
    -- Leave allocation rules
    max_days_per_year DECIMAL(5,2) NOT NULL DEFAULT 0,
    max_consecutive_days DECIMAL(5,2) NOT NULL DEFAULT 0,
    min_days_per_application DECIMAL(3,1) NOT NULL DEFAULT 0.5,
    
    -- Approval and documentation
    requires_approval BOOLEAN NOT NULL DEFAULT TRUE,
    approval_levels INTEGER NOT NULL DEFAULT 1,
    document_required BOOLEAN NOT NULL DEFAULT FALSE,
    advance_notice_days INTEGER NOT NULL DEFAULT 0,
    
    -- Carry forward and encashment
    can_carry_forward BOOLEAN NOT NULL DEFAULT FALSE,
    max_carry_forward_days DECIMAL(5,2) DEFAULT 0,
    carry_forward_expiry_months INTEGER DEFAULT 12,
    can_encash BOOLEAN NOT NULL DEFAULT FALSE,
    encashment_min_balance DECIMAL(5,2) DEFAULT 0,
    
    -- Applicability
    applicable_genders VARCHAR(20)[] DEFAULT ARRAY['MALE', 'FEMALE', 'OTHER'],
    applicable_employment_types VARCHAR(20)[] DEFAULT ARRAY['FULL_TIME', 'PART_TIME'],
    applicable_after_months INTEGER DEFAULT 0, -- Probation period
    
    -- Settings
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    sort_order INTEGER DEFAULT 100,
    color_code VARCHAR(7), -- Hex color for calendar display
    
    created_by UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_by UUID,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT leave_type_code_format CHECK (code ~ '^[A-Z_]{2,20}$'),
    CONSTRAINT max_days_positive CHECK (max_days_per_year >= 0),
    CONSTRAINT carry_forward_logic CHECK (
        (can_carry_forward = FALSE AND max_carry_forward_days IS NULL) OR
        (can_carry_forward = TRUE AND max_carry_forward_days >= 0)
    )
);

-- Leave Policies (grouping leave types by employee categories)
CREATE TABLE leave_policies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    code VARCHAR(20) UNIQUE NOT NULL,
    description TEXT,
    effective_from DATE NOT NULL,
    effective_to DATE,
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    
    -- Applicability filters
    applicable_departments UUID[], -- References to employee_service.departments
    applicable_designations UUID[], -- References to employee_service.designations
    applicable_employment_types VARCHAR(20)[],
    applicable_work_locations VARCHAR(100)[],
    
    created_by UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_by UUID,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT policy_date_range CHECK (effective_to IS NULL OR effective_to > effective_from),
    UNIQUE (is_default) WHERE is_default = TRUE -- Only one default policy
);

-- Leave Policy - Leave Type mapping
CREATE TABLE policy_leave_types (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    policy_id UUID NOT NULL REFERENCES leave_policies(id) ON DELETE CASCADE,
    leave_type_id UUID NOT NULL REFERENCES leave_types(id) ON DELETE CASCADE,
    
    -- Policy-specific overrides
    max_days_override DECIMAL(5,2),
    carry_forward_override BOOLEAN,
    encashment_override BOOLEAN,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE (policy_id, leave_type_id)
);

-- Employee Leave Balances
CREATE TABLE leave_balances (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID NOT NULL, -- References employee_service.employees
    leave_type_id UUID NOT NULL REFERENCES leave_types(id),
    year INTEGER NOT NULL,
    
    -- Balance details
    allocated_days DECIMAL(5,2) NOT NULL DEFAULT 0,
    used_days DECIMAL(5,2) NOT NULL DEFAULT 0,
    pending_days DECIMAL(5,2) NOT NULL DEFAULT 0, -- For pending applications
    available_days DECIMAL(5,2) GENERATED ALWAYS AS (allocated_days - used_days - pending_days) STORED,
    
    -- Carry forward from previous year
    carried_forward_days DECIMAL(5,2) NOT NULL DEFAULT 0,
    carry_forward_expires_on DATE,
    
    -- Encashment
    encashed_days DECIMAL(5,2) NOT NULL DEFAULT 0,
    
    -- Metadata
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_by UUID,
    
    UNIQUE (employee_id, leave_type_id, year),
    
    CONSTRAINT balance_year_valid CHECK (year >= 2020 AND year <= EXTRACT(YEAR FROM CURRENT_DATE) + 5),
    CONSTRAINT balance_days_valid CHECK (
        allocated_days >= 0 AND 
        used_days >= 0 AND 
        pending_days >= 0 AND
        carried_forward_days >= 0 AND
        encashed_days >= 0
    )
);

-- Leave Applications
CREATE TABLE leave_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_number VARCHAR(50) UNIQUE NOT NULL,
    employee_id UUID NOT NULL, -- References employee_service.employees
    leave_type_id UUID NOT NULL REFERENCES leave_types(id),
    
    -- Leave details
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    total_days DECIMAL(4,1) NOT NULL,
    half_day_type VARCHAR(20) CHECK (half_day_type IN ('FIRST_HALF', 'SECOND_HALF')),
    
    -- Application details
    reason TEXT,
    alternative_contact VARCHAR(20),
    alternative_email VARCHAR(255),
    address_during_leave TEXT,
    
    -- Status and workflow
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN (
        'DRAFT', 'PENDING', 'APPROVED', 'REJECTED', 'CANCELLED', 'WITHDRAWN'
    )),
    
    -- Timing
    applied_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_action_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Cancellation details
    cancelled_by UUID,
    cancelled_date TIMESTAMP WITH TIME ZONE,
    cancel_reason TEXT,
    
    -- Metadata
    created_by UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_by UUID,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT app_date_range CHECK (end_date >= start_date),
    CONSTRAINT app_total_days_positive CHECK (total_days > 0),
    CONSTRAINT app_future_dates CHECK (start_date >= CURRENT_DATE - INTERVAL '30 days'), -- Allow some past applications
    CONSTRAINT app_number_format CHECK (application_number ~ '^LA\d{8}$'),
    CONSTRAINT half_day_single_day CHECK (
        half_day_type IS NULL OR 
        (half_day_type IS NOT NULL AND start_date = end_date AND total_days = 0.5)
    )
);

-- Leave Approvals (workflow)
CREATE TABLE leave_approvals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    leave_application_id UUID NOT NULL REFERENCES leave_applications(id) ON DELETE CASCADE,
    approver_id UUID NOT NULL, -- References admin_service.users or employee_service.employees
    level INTEGER NOT NULL,
    
    -- Approval status
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN (
        'PENDING', 'APPROVED', 'REJECTED', 'DELEGATED', 'TIMEOUT'
    )),
    decision VARCHAR(20) CHECK (decision IN ('APPROVED', 'REJECTED')),
    comments TEXT,
    
    -- Delegation
    delegated_to UUID,
    delegated_reason TEXT,
    
    -- Timing
    assigned_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    action_date TIMESTAMP WITH TIME ZONE,
    due_date TIMESTAMP WITH TIME ZONE, -- SLA for approval
    
    -- Metadata
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE (leave_application_id, level),
    CONSTRAINT approval_action_date_after_assigned CHECK (action_date IS NULL OR action_date >= assigned_date),
    CONSTRAINT approval_decision_requires_action CHECK (
        (decision IS NULL AND action_date IS NULL) OR
        (decision IS NOT NULL AND action_date IS NOT NULL)
    )
);

-- Leave Application Documents
CREATE TABLE leave_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    leave_application_id UUID NOT NULL REFERENCES leave_applications(id) ON DELETE CASCADE,
    document_type VARCHAR(50) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_size BIGINT NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    uploaded_by UUID NOT NULL,
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT leave_doc_file_size CHECK (file_size > 0 AND file_size <= 5 * 1024 * 1024) -- 5MB limit
);

-- Leave Calendar/Holidays
CREATE TABLE holidays (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    date DATE NOT NULL,
    type VARCHAR(20) NOT NULL CHECK (type IN ('NATIONAL', 'REGIONAL', 'COMPANY', 'OPTIONAL')),
    description TEXT,
    
    -- Applicability
    applicable_locations VARCHAR(100)[],
    is_mandatory BOOLEAN NOT NULL DEFAULT TRUE,
    
    created_by UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE (date, type, name)
);

-- Leave Transactions (for audit and balance calculations)
CREATE TABLE leave_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID NOT NULL,
    leave_type_id UUID NOT NULL REFERENCES leave_types(id),
    transaction_type VARCHAR(20) NOT NULL CHECK (transaction_type IN (
        'ALLOCATION', 'USAGE', 'ADJUSTMENT', 'CARRY_FORWARD', 'ENCASHMENT', 'EXPIRY'
    )),
    
    -- Transaction details
    days DECIMAL(5,2) NOT NULL,
    balance_before DECIMAL(5,2) NOT NULL,
    balance_after DECIMAL(5,2) NOT NULL,
    
    -- References
    reference_type VARCHAR(20), -- 'LEAVE_APPLICATION', 'MANUAL_ADJUSTMENT', etc.
    reference_id UUID,
    
    -- Description and metadata
    description TEXT,
    transaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
    financial_year INTEGER NOT NULL,
    
    created_by UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT leave_tx_days_not_zero CHECK (days != 0),
    CONSTRAINT leave_tx_balance_calculation CHECK (balance_after = balance_before + days)
);
```

### 3.2 Indexes and Constraints

```sql
-- Primary performance indexes
CREATE INDEX idx_leave_applications_employee ON leave_applications(employee_id);
CREATE INDEX idx_leave_applications_status ON leave_applications(status);
CREATE INDEX idx_leave_applications_dates ON leave_applications(start_date, end_date);
CREATE INDEX idx_leave_applications_type ON leave_applications(leave_type_id);

-- Approval workflow indexes
CREATE INDEX idx_leave_approvals_approver ON leave_approvals(approver_id, status);
CREATE INDEX idx_leave_approvals_pending ON leave_approvals(status, due_date) WHERE status = 'PENDING';

-- Balance calculation indexes
CREATE INDEX idx_leave_balances_employee_year ON leave_balances(employee_id, year);
CREATE INDEX idx_leave_balances_type_year ON leave_balances(leave_type_id, year);

-- Transaction audit indexes
CREATE INDEX idx_leave_transactions_employee ON leave_transactions(employee_id, transaction_date);
CREATE INDEX idx_leave_transactions_reference ON leave_transactions(reference_type, reference_id);

-- Calendar and search indexes
CREATE INDEX idx_holidays_date ON holidays(date);
CREATE INDEX idx_holidays_type_location ON holidays(type, applicable_locations);
CREATE INDEX idx_leave_applications_search ON leave_applications 
USING gin(to_tsvector('english', application_number || ' ' || COALESCE(reason, '')));
```

---

## 4. Attendance Service Database Schema

### 4.1 Core Tables

```sql
-- Create database
CREATE DATABASE nexus_attendance_db 
    WITH OWNER = nexus_admin
    ENCODING = 'UTF8'
    LC_COLLATE = 'en_US.UTF-8'
    LC_CTYPE = 'en_US.UTF-8';

\c nexus_attendance_db;

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "postgis"; -- For location data

-- Shifts
CREATE TABLE shifts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    code VARCHAR(20) UNIQUE NOT NULL,
    description TEXT,
    
    -- Shift timing
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    total_hours DECIMAL(4,2) NOT NULL,
    break_duration DECIMAL(3,1) NOT NULL DEFAULT 0,
    
    -- Grace periods and overtime
    late_grace_period INTEGER NOT NULL DEFAULT 0, -- minutes
    early_out_grace_period INTEGER NOT NULL DEFAULT 0, -- minutes
    overtime_threshold DECIMAL(4,2) DEFAULT 8.0, -- hours after which overtime applies
    
    -- Shift properties
    is_flexible BOOLEAN NOT NULL DEFAULT FALSE,
    is_night_shift BOOLEAN NOT NULL DEFAULT FALSE,
    applicable_days INTEGER[] DEFAULT ARRAY[1,2,3,4,5], -- 1=Monday to 7=Sunday
    
    -- Weekend and holiday rules
    weekend_overtime_multiplier DECIMAL(3,2) DEFAULT 1.5,
    holiday_overtime_multiplier DECIMAL(3,2) DEFAULT 2.0,
    
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_by UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_by UUID,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT shift_code_format CHECK (code ~ '^[A-Z0-9_]{2,20}$'),
    CONSTRAINT shift_hours_positive CHECK (total_hours > 0),
    CONSTRAINT break_duration_valid CHECK (break_duration >= 0),
    CONSTRAINT grace_periods_valid CHECK (late_grace_period >= 0 AND early_out_grace_period >= 0),
    CONSTRAINT overtime_multiplier_valid CHECK (
        weekend_overtime_multiplier >= 1.0 AND holiday_overtime_multiplier >= 1.0
    )
);

-- Shift Assignments
CREATE TABLE shift_assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID NOT NULL, -- References employee_service.employees
    shift_id UUID NOT NULL REFERENCES shifts(id),
    effective_from DATE NOT NULL,
    effective_to DATE,
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    assigned_by UUID NOT NULL,
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT shift_assign_date_range CHECK (effective_to IS NULL OR effective_to >= effective_from),
    CONSTRAINT shift_assign_future_start CHECK (effective_from >= CURRENT_DATE - INTERVAL '1 year')
);

-- Biometric Devices
CREATE TABLE biometric_devices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    device_id VARCHAR(50) UNIQUE NOT NULL,
    device_name VARCHAR(100) NOT NULL,
    device_type VARCHAR(20) NOT NULL CHECK (device_type IN ('FINGERPRINT', 'FACE', 'IRIS', 'CARD', 'PIN')),
    location VARCHAR(100) NOT NULL,
    ip_address INET,
    mac_address MACADDR,
    
    -- Device configuration
    timezone VARCHAR(50) NOT NULL DEFAULT 'Asia/Kolkata',
    sync_interval INTEGER DEFAULT 300, -- seconds
    max_records INTEGER DEFAULT 1000,
    
    -- Status
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    last_sync_time TIMESTAMP WITH TIME ZONE,
    last_heartbeat TIMESTAMP WITH TIME ZONE,
    
    -- Metadata
    installed_date DATE NOT NULL DEFAULT CURRENT_DATE,
    warranty_expiry DATE,
    
    created_by UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_by UUID,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT device_id_format CHECK (device_id ~ '^[A-Z0-9_-]{3,50}$')
);

-- Device Employee Registration
CREATE TABLE device_employee_registrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    device_id UUID NOT NULL REFERENCES biometric_devices(id) ON DELETE CASCADE,
    employee_id UUID NOT NULL,
    registration_id VARCHAR(50) NOT NULL, -- Device-specific employee ID
    biometric_template BYTEA, -- Encrypted biometric data
    registration_quality DECIMAL(3,1), -- Quality score 0-100
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    registered_by UUID NOT NULL,
    registered_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_verified TIMESTAMP WITH TIME ZONE,
    
    UNIQUE (device_id, employee_id),
    UNIQUE (device_id, registration_id),
    CONSTRAINT quality_score_valid CHECK (registration_quality >= 0 AND registration_quality <= 100)
);

-- Attendance Records
CREATE TABLE attendance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID NOT NULL,
    attendance_date DATE NOT NULL,
    
    -- Clock in/out times
    clock_in_time TIMESTAMP WITH TIME ZONE,
    clock_out_time TIMESTAMP WITH TIME ZONE,
    
    -- Calculated hours
    total_hours DECIMAL(4,2),
    regular_hours DECIMAL(4,2) NOT NULL DEFAULT 0,
    overtime_hours DECIMAL(4,2) NOT NULL DEFAULT 0,
    break_time DECIMAL(3,1) NOT NULL DEFAULT 0,
    
    -- Status
    status VARCHAR(20) NOT NULL DEFAULT 'PRESENT' CHECK (status IN (
        'PRESENT', 'ABSENT', 'HALF_DAY', 'ON_LEAVE', 'HOLIDAY', 'WEEKEND', 'WORK_FROM_HOME'
    )),
    
    -- Location data
    clock_in_location GEOGRAPHY(POINT, 4326),
    clock_out_location GEOGRAPHY(POINT, 4326),
    work_location VARCHAR(100),
    
    -- Method of attendance marking
    clock_in_method VARCHAR(20) NOT NULL DEFAULT 'MANUAL' CHECK (clock_in_method IN (
        'BIOMETRIC', 'WEB_APPLICATION', 'MOBILE_APPLICATION', 'MANUAL_ENTRY', 'AUTOMATIC_SYNC'
    )),
    clock_out_method VARCHAR(20) CHECK (clock_out_method IN (
        'BIOMETRIC', 'WEB_APPLICATION', 'MOBILE_APPLICATION', 'MANUAL_ENTRY', 'AUTOMATIC_SYNC'
    )),
    
    -- Device references
    clock_in_device_id UUID REFERENCES biometric_devices(id),
    clock_out_device_id UUID REFERENCES biometric_devices(id),
    
    -- Flags for policy violations
    is_late BOOLEAN NOT NULL DEFAULT FALSE,
    is_early_out BOOLEAN NOT NULL DEFAULT FALSE,
    late_minutes INTEGER DEFAULT 0,
    early_out_minutes INTEGER DEFAULT 0,
    
    -- Approval workflow for corrections
    needs_approval BOOLEAN NOT NULL DEFAULT FALSE,
    approved_by UUID,
    approved_at TIMESTAMP WITH TIME ZONE,
    
    -- Comments and metadata
    remarks TEXT,
    system_generated BOOLEAN NOT NULL DEFAULT FALSE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_by UUID,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE (employee_id, attendance_date),
    
    CONSTRAINT att_clock_sequence CHECK (
        clock_out_time IS NULL OR 
        (clock_in_time IS NOT NULL AND clock_out_time > clock_in_time)
    ),
    CONSTRAINT att_date_not_future CHECK (attendance_date <= CURRENT_DATE + INTERVAL '1 day'),
    CONSTRAINT att_times_on_date CHECK (
        (clock_in_time IS NULL OR DATE(clock_in_time AT TIME ZONE 'UTC') = attendance_date) AND
        (clock_out_time IS NULL OR DATE(clock_out_time AT TIME ZONE 'UTC') IN (attendance_date, attendance_date + 1))
    )
);

-- Raw attendance logs (from devices)
CREATE TABLE attendance_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    device_id UUID NOT NULL REFERENCES biometric_devices(id),
    employee_id UUID,
    registration_id VARCHAR(50), -- Device-specific employee ID
    log_time TIMESTAMP WITH TIME ZONE NOT NULL,
    event_type VARCHAR(20) NOT NULL CHECK (event_type IN ('IN', 'OUT', 'BREAK_OUT', 'BREAK_IN')),
    verification_mode VARCHAR(20) NOT NULL CHECK (verification_mode IN (
        'FINGERPRINT', 'FACE', 'IRIS', 'CARD', 'PIN', 'MANUAL'
    )),
    verification_status VARCHAR(20) NOT NULL CHECK (verification_status IN (
        'SUCCESS', 'FAILED', 'DUPLICATE', 'INVALID'
    )),
    
    -- Raw device data
    template_quality DECIMAL(3,1),
    device_user_id VARCHAR(50),
    
    -- Processing status
    processed BOOLEAN NOT NULL DEFAULT FALSE,
    processed_at TIMESTAMP WITH TIME ZONE,
    attendance_record_id UUID REFERENCES attendance(id),
    
    -- Metadata
    sync_batch_id UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Attendance Corrections (for manual adjustments)
CREATE TABLE attendance_corrections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    attendance_id UUID NOT NULL REFERENCES attendance(id),
    employee_id UUID NOT NULL,
    
    -- Original values
    original_clock_in TIMESTAMP WITH TIME ZONE,
    original_clock_out TIMESTAMP WITH TIME ZONE,
    original_status VARCHAR(20),
    original_hours DECIMAL(4,2),
    
    -- Corrected values
    corrected_clock_in TIMESTAMP WITH TIME ZONE,
    corrected_clock_out TIMESTAMP WITH TIME ZONE,
    corrected_status VARCHAR(20),
    corrected_hours DECIMAL(4,2),
    
    -- Request details
    reason TEXT NOT NULL,
    supporting_documents VARCHAR(500)[],
    
    -- Workflow
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN (
        'PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'
    )),
    
    -- Approval
    requested_by UUID NOT NULL,
    requested_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    approved_by UUID,
    approved_at TIMESTAMP WITH TIME ZONE,
    approval_comments TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Monthly attendance summary (for performance)
CREATE TABLE monthly_attendance_summary (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID NOT NULL,
    month DATE NOT NULL, -- First day of the month
    
    -- Summary statistics
    total_working_days INTEGER NOT NULL DEFAULT 0,
    present_days INTEGER NOT NULL DEFAULT 0,
    absent_days INTEGER NOT NULL DEFAULT 0,
    half_days DECIMAL(3,1) NOT NULL DEFAULT 0,
    late_days INTEGER NOT NULL DEFAULT 0,
    early_out_days INTEGER NOT NULL DEFAULT 0,
    overtime_days INTEGER NOT NULL DEFAULT 0,
    
    -- Hours summary
    total_working_hours DECIMAL(6,2) NOT NULL DEFAULT 0,
    regular_hours DECIMAL(6,2) NOT NULL DEFAULT 0,
    overtime_hours DECIMAL(6,2) NOT NULL DEFAULT 0,
    break_hours DECIMAL(5,2) NOT NULL DEFAULT 0,
    
    -- Calculated metrics
    attendance_percentage DECIMAL(5,2) NOT NULL DEFAULT 0,
    average_daily_hours DECIMAL(4,2) NOT NULL DEFAULT 0,
    average_clock_in_time TIME,
    average_clock_out_time TIME,
    
    -- Metadata
    last_calculated TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    is_final BOOLEAN NOT NULL DEFAULT FALSE, -- True when month is complete
    
    UNIQUE (employee_id, month),
    CONSTRAINT month_first_day CHECK (EXTRACT(DAY FROM month) = 1),
    CONSTRAINT attendance_percentage_valid CHECK (attendance_percentage >= 0 AND attendance_percentage <= 100)
);
```

### 4.2 Indexes and Performance Optimization

```sql
-- Primary attendance indexes
CREATE INDEX idx_attendance_employee_date ON attendance(employee_id, attendance_date);
CREATE INDEX idx_attendance_date ON attendance(attendance_date);
CREATE INDEX idx_attendance_status ON attendance(status);
CREATE INDEX idx_attendance_needs_approval ON attendance(needs_approval) WHERE needs_approval = TRUE;

-- Time-based indexes for reporting
CREATE INDEX idx_attendance_clock_times ON attendance(clock_in_time, clock_out_time);
CREATE INDEX idx_attendance_late ON attendance(employee_id, is_late) WHERE is_late = TRUE;
CREATE INDEX idx_attendance_overtime ON attendance(employee_id, overtime_hours) WHERE overtime_hours > 0;

-- Device and log indexes
CREATE INDEX idx_attendance_logs_device_time ON attendance_logs(device_id, log_time);
CREATE INDEX idx_attendance_logs_employee ON attendance_logs(employee_id, log_time);
CREATE INDEX idx_attendance_logs_processed ON attendance_logs(processed, created_at) WHERE processed = FALSE;

-- Shift assignment indexes
CREATE INDEX idx_shift_assignments_employee ON shift_assignments(employee_id, effective_from, effective_to);
CREATE INDEX idx_shift_assignments_active ON shift_assignments(employee_id) 
WHERE effective_to IS NULL OR effective_to >= CURRENT_DATE;

-- Summary table indexes
CREATE INDEX idx_monthly_summary_employee ON monthly_attendance_summary(employee_id, month);
CREATE INDEX idx_monthly_summary_month ON monthly_attendance_summary(month);

-- Geospatial indexes for location tracking
CREATE INDEX idx_attendance_clock_in_location ON attendance USING GIST(clock_in_location);
CREATE INDEX idx_attendance_clock_out_location ON attendance USING GIST(clock_out_location);

-- Correction workflow indexes
CREATE INDEX idx_attendance_corrections_status ON attendance_corrections(status, requested_at);
CREATE INDEX idx_attendance_corrections_approver ON attendance_corrections(approved_by) WHERE approved_by IS NOT NULL;
```

---

## 5. Payroll Service Database Schema

### 5.1 Core Tables

```sql
-- Create database
CREATE DATABASE nexus_payroll_db 
    WITH OWNER = nexus_admin
    ENCODING = 'UTF8'
    LC_COLLATE = 'en_US.UTF-8'
    LC_CTYPE = 'en_US.UTF-8';

\c nexus_payroll_db;

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Salary Components (master data for building salary structures)
CREATE TABLE salary_components (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    code VARCHAR(20) UNIQUE NOT NULL,
    description TEXT,
    
    -- Component classification
    component_type VARCHAR(20) NOT NULL CHECK (component_type IN (
        'EARNING', 'DEDUCTION', 'EMPLOYER_CONTRIBUTION'
    )),
    component_category VARCHAR(30) NOT NULL CHECK (component_category IN (
        'BASIC', 'ALLOWANCE', 'INCENTIVE', 'OVERTIME', 'BONUS', 
        'STATUTORY_DEDUCTION', 'VOLUNTARY_DEDUCTION', 'LOAN', 'ADVANCE'
    )),
    
    -- Calculation rules
    calculation_type VARCHAR(20) NOT NULL CHECK (calculation_type IN (
        'FIXED_AMOUNT', 'PERCENTAGE_OF_BASIC', 'PERCENTAGE_OF_GROSS', 'FORMULA', 'MANUAL'
    )),
    calculation_value DECIMAL(10,4), -- Percentage or fixed amount
    calculation_formula TEXT, -- For complex calculations
    
    -- Limits and validation
    minimum_amount DECIMAL(15,2) DEFAULT 0,
    maximum_amount DECIMAL(15,2),
    
    -- Tax and statutory settings
    is_taxable BOOLEAN NOT NULL DEFAULT TRUE,
    is_pf_applicable BOOLEAN NOT NULL DEFAULT FALSE,
    is_esi_applicable BOOLEAN NOT NULL DEFAULT FALSE,
    is_pt_applicable BOOLEAN NOT NULL DEFAULT FALSE,
    
    -- Display settings
    display_order INTEGER DEFAULT 100,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    
    created_by UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_by UUID,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT sal_comp_code_format CHECK (code ~ '^[A-Z0-9_]{2,20}$')
);

-- Salary Structures (template for employee salaries)
CREATE TABLE salary_structures (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID NOT NULL,
    
    -- Version and timing
    version INTEGER NOT NULL DEFAULT 1,
    effective_from DATE NOT NULL,
    effective_to DATE,
    
    -- Basic salary structure
    basic_salary DECIMAL(15,2) NOT NULL,
    hra DECIMAL(15,2) NOT NULL DEFAULT 0,
    special_allowance DECIMAL(15,2) NOT NULL DEFAULT 0,
    transport_allowance DECIMAL(15,2) NOT NULL DEFAULT 0,
    medical_allowance DECIMAL(15,2) NOT NULL DEFAULT 0,
    other_allowances DECIMAL(15,2) NOT NULL DEFAULT 0,
    
    -- Variable components
    performance_bonus DECIMAL(15,2) NOT NULL DEFAULT 0,
    incentive_eligible BOOLEAN NOT NULL DEFAULT FALSE,
    overtime_eligible BOOLEAN NOT NULL DEFAULT FALSE,
    overtime_rate DECIMAL(8,2) NOT NULL DEFAULT 0,
    
    -- Statutory settings
    pf_eligible BOOLEAN NOT NULL DEFAULT TRUE,
    pf_rate DECIMAL(5,2) NOT NULL DEFAULT 12.0,
    esi_eligible BOOLEAN NOT NULL DEFAULT FALSE,
    pt_applicable BOOLEAN NOT NULL DEFAULT TRUE,
    
    -- Calculated totals
    fixed_salary DECIMAL(15,2) GENERATED ALWAYS AS (
        basic_salary + hra + special_allowance + transport_allowance + 
        medical_allowance + other_allowances
    ) STORED,
    variable_salary DECIMAL(15,2) NOT NULL DEFAULT 0,
    gross_salary DECIMAL(15,2) GENERATED ALWAYS AS (
        basic_salary + hra + special_allowance + transport_allowance + 
        medical_allowance + other_allowances + performance_bonus
    ) STORED,
    ctc DECIMAL(15,2) NOT NULL DEFAULT 0, -- Cost to Company (includes employer contributions)
    
    -- Status and approvals
    status VARCHAR(20) NOT NULL DEFAULT 'DRAFT' CHECK (status IN (
        'DRAFT', 'ACTIVE', 'SUPERSEDED', 'TERMINATED'
    )),
    
    -- Metadata
    created_by UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    approved_by UUID,
    approved_at TIMESTAMP WITH TIME ZONE,
    
    CONSTRAINT sal_struct_date_range CHECK (effective_to IS NULL OR effective_to >= effective_from),
    CONSTRAINT sal_struct_amounts_positive CHECK (
        basic_salary > 0 AND hra >= 0 AND special_allowance >= 0 AND
        transport_allowance >= 0 AND medical_allowance >= 0 AND other_allowances >= 0
    ),
    CONSTRAINT sal_struct_pf_rate CHECK (pf_rate >= 0 AND pf_rate <= 100),
    UNIQUE (employee_id, effective_from)
);

-- Salary Structure Components (detailed breakdown)
CREATE TABLE salary_structure_components (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    salary_structure_id UUID NOT NULL REFERENCES salary_structures(id) ON DELETE CASCADE,
    salary_component_id UUID NOT NULL REFERENCES salary_components(id),
    
    -- Component value for this structure
    amount DECIMAL(15,2) NOT NULL,
    percentage DECIMAL(5,2), -- If calculated as percentage
    
    -- Component-specific settings
    is_variable BOOLEAN NOT NULL DEFAULT FALSE,
    min_amount DECIMAL(15,2),
    max_amount DECIMAL(15,2),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE (salary_structure_id, salary_component_id),
    CONSTRAINT sal_struct_comp_amount_positive CHECK (amount >= 0)
);

-- Payroll Processing (monthly payroll runs)
CREATE TABLE payroll_processing (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID NOT NULL,
    payroll_month DATE NOT NULL, -- First day of the month
    
    -- Reference data
    salary_structure_id UUID NOT NULL REFERENCES salary_structures(id),
    
    -- Attendance data (from attendance service)
    working_days INTEGER NOT NULL,
    present_days INTEGER NOT NULL,
    absent_days INTEGER NOT NULL DEFAULT 0,
    paid_leave_days INTEGER NOT NULL DEFAULT 0,
    unpaid_leave_days INTEGER NOT NULL DEFAULT 0,
    half_days DECIMAL(3,1) NOT NULL DEFAULT 0,
    overtime_hours DECIMAL(5,2) NOT NULL DEFAULT 0,
    
    -- Earnings breakdown
    basic_salary DECIMAL(15,2) NOT NULL,
    hra DECIMAL(15,2) NOT NULL DEFAULT 0,
    special_allowance DECIMAL(15,2) NOT NULL DEFAULT 0,
    transport_allowance DECIMAL(15,2) NOT NULL DEFAULT 0,
    medical_allowance DECIMAL(15,2) NOT NULL DEFAULT 0,
    other_allowances DECIMAL(15,2) NOT NULL DEFAULT 0,
    overtime_amount DECIMAL(15,2) NOT NULL DEFAULT 0,
    incentives DECIMAL(15,2) NOT NULL DEFAULT 0,
    bonus DECIMAL(15,2) NOT NULL DEFAULT 0,
    arrears DECIMAL(15,2) NOT NULL DEFAULT 0,
    gross_salary DECIMAL(15,2) NOT NULL,
    
    -- Deductions breakdown
    provident_fund DECIMAL(15,2) NOT NULL DEFAULT 0,
    esi DECIMAL(15,2) NOT NULL DEFAULT 0,
    professional_tax DECIMAL(15,2) NOT NULL DEFAULT 0,
    income_tax DECIMAL(15,2) NOT NULL DEFAULT 0,
    loan_deduction DECIMAL(15,2) NOT NULL DEFAULT 0,
    advance_deduction DECIMAL(15,2) NOT NULL DEFAULT 0,
    other_deductions DECIMAL(15,2) NOT NULL DEFAULT 0,
    loss_of_pay DECIMAL(15,2) NOT NULL DEFAULT 0,
    total_deductions DECIMAL(15,2) NOT NULL,
    
    -- Net calculation
    net_salary DECIMAL(15,2) NOT NULL,
    
    -- Employer contributions
    employer_pf DECIMAL(15,2) NOT NULL DEFAULT 0,
    employer_esi DECIMAL(15,2) NOT NULL DEFAULT 0,
    
    -- Status and workflow
    status VARCHAR(20) NOT NULL DEFAULT 'DRAFT' CHECK (status IN (
        'DRAFT', 'CALCULATED', 'APPROVED', 'PROCESSED', 'FINALIZED', 'CANCELLED'
    )),
    
    -- Processing dates
    calculated_date TIMESTAMP WITH TIME ZONE,
    calculated_by UUID,
    approved_date TIMESTAMP WITH TIME ZONE,
    approved_by UUID,
    processed_date TIMESTAMP WITH TIME ZONE,
    processed_by UUID,
    
    -- Payment details
    payment_method VARCHAR(20) DEFAULT 'BANK_TRANSFER' CHECK (payment_method IN (
        'BANK_TRANSFER', 'CASH', 'CHEQUE', 'DIGITAL_WALLET'
    )),
    payment_reference VARCHAR(100),
    payment_date DATE,
    
    -- Remarks and notes
    remarks TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_by UUID,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE (employee_id, payroll_month),
    CONSTRAINT payroll_month_first_day CHECK (EXTRACT(DAY FROM payroll_month) = 1),
    CONSTRAINT payroll_amounts_valid CHECK (
        gross_salary >= 0 AND total_deductions >= 0 AND net_salary >= 0
    ),
    CONSTRAINT payroll_net_calculation CHECK (net_salary = gross_salary - total_deductions),
    CONSTRAINT payroll_days_valid CHECK (
        working_days > 0 AND present_days >= 0 AND 
        absent_days >= 0 AND paid_leave_days >= 0 AND unpaid_leave_days >= 0
    )
);

-- Payslips (generated documents)
CREATE TABLE payslips (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    payroll_processing_id UUID NOT NULL REFERENCES payroll_processing(id) ON DELETE CASCADE,
    payslip_number VARCHAR(50) UNIQUE NOT NULL,
    
    -- File details
    file_path VARCHAR(500),
    file_size BIGINT,
    mime_type VARCHAR(50) DEFAULT 'application/pdf',
    
    -- Delivery status
    generated_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    generated_by UUID NOT NULL,
    email_sent BOOLEAN NOT NULL DEFAULT FALSE,
    email_sent_date TIMESTAMP WITH TIME ZONE,
    download_count INTEGER NOT NULL DEFAULT 0,
    last_downloaded_date TIMESTAMP WITH TIME ZONE,
    last_downloaded_by UUID,
    
    -- Security
    access_token VARCHAR(255), -- For secure downloads
    token_expires_at TIMESTAMP WITH TIME ZONE,
    
    CONSTRAINT payslip_number_format CHECK (payslip_number ~ '^PS\d{10}$')
);

-- Tax Computations (annual tax calculations)
CREATE TABLE tax_computations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID NOT NULL,
    financial_year VARCHAR(9) NOT NULL, -- Format: 2024-2025
    
    -- Annual salary components
    annual_basic_salary DECIMAL(15,2) NOT NULL DEFAULT 0,
    annual_hra DECIMAL(15,2) NOT NULL DEFAULT 0,
    annual_allowances DECIMAL(15,2) NOT NULL DEFAULT 0,
    annual_bonus DECIMAL(15,2) NOT NULL DEFAULT 0,
    annual_gross_salary DECIMAL(15,2) NOT NULL DEFAULT 0,
    
    -- Tax exemptions and deductions
    standard_deduction DECIMAL(15,2) NOT NULL DEFAULT 50000,
    hra_exemption DECIMAL(15,2) NOT NULL DEFAULT 0,
    section_80c DECIMAL(15,2) NOT NULL DEFAULT 0,
    section_80d DECIMAL(15,2) NOT NULL DEFAULT 0,
    section_80g DECIMAL(15,2) NOT NULL DEFAULT 0,
    section_80tta DECIMAL(15,2) NOT NULL DEFAULT 0,
    other_exemptions DECIMAL(15,2) NOT NULL DEFAULT 0,
    total_exemptions DECIMAL(15,2) NOT NULL DEFAULT 0,
    
    -- Taxable income calculation
    taxable_income DECIMAL(15,2) NOT NULL DEFAULT 0,
    
    -- Tax calculation
    tax_on_total_income DECIMAL(15,2) NOT NULL DEFAULT 0,
    education_cess DECIMAL(15,2) NOT NULL DEFAULT 0,
    total_tax DECIMAL(15,2) NOT NULL DEFAULT 0,
    
    -- Monthly distribution
    monthly_tax DECIMAL(15,2) NOT NULL DEFAULT 0,
    
    -- Tax paid and balance
    tax_paid_till_date DECIMAL(15,2) NOT NULL DEFAULT 0,
    tax_balance DECIMAL(15,2) NOT NULL DEFAULT 0,
    
    -- Metadata
    computed_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    computed_by UUID NOT NULL,
    is_final BOOLEAN NOT NULL DEFAULT FALSE,
    
    UNIQUE (employee_id, financial_year),
    CONSTRAINT fy_format CHECK (financial_year ~ '^\d{4}-\d{4}$'),
    CONSTRAINT tax_amounts_valid CHECK (
        annual_gross_salary >= 0 AND total_exemptions >= 0 AND 
        taxable_income >= 0 AND total_tax >= 0
    )
);

-- Tax Declarations (employee tax investment declarations)
CREATE TABLE tax_declarations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID NOT NULL,
    financial_year VARCHAR(9) NOT NULL,
    
    -- Section 80C declarations
    pf_amount DECIMAL(15,2) NOT NULL DEFAULT 0,
    life_insurance_premium DECIMAL(15,2) NOT NULL DEFAULT 0,
    elss_investment DECIMAL(15,2) NOT NULL DEFAULT 0,
    ppf_amount DECIMAL(15,2) NOT NULL DEFAULT 0,
    nsc_amount DECIMAL(15,2) NOT NULL DEFAULT 0,
    home_loan_principal DECIMAL(15,2) NOT NULL DEFAULT 0,
    tuition_fees DECIMAL(15,2) NOT NULL DEFAULT 0,
    other_80c_investments DECIMAL(15,2) NOT NULL DEFAULT 0,
    total_80c DECIMAL(15,2) GENERATED ALWAYS AS (
        pf_amount + life_insurance_premium + elss_investment + ppf_amount + 
        nsc_amount + home_loan_principal + tuition_fees + other_80c_investments
    ) STORED,
    
    -- Section 80D declarations
    medical_insurance_self DECIMAL(15,2) NOT NULL DEFAULT 0,
    medical_insurance_parents DECIMAL(15,2) NOT NULL DEFAULT 0,
    health_checkup DECIMAL(15,2) NOT NULL DEFAULT 0,
    total_80d DECIMAL(15,2) GENERATED ALWAYS AS (
        medical_insurance_self + medical_insurance_parents + health_checkup
    ) STORED,
    
    -- Other declarations
    home_loan_interest DECIMAL(15,2) NOT NULL DEFAULT 0,
    hra_receipts_amount DECIMAL(15,2) NOT NULL DEFAULT 0,
    
    -- Status
    status VARCHAR(20) NOT NULL DEFAULT 'DRAFT' CHECK (status IN (
        'DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED'
    )),
    
    -- Submission and approval
    submitted_date TIMESTAMP WITH TIME ZONE,
    submitted_by UUID,
    approved_by UUID,
    approved_date TIMESTAMP WITH TIME ZONE,
    approval_comments TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE (employee_id, financial_year),
    CONSTRAINT tax_decl_amounts_positive CHECK (
        pf_amount >= 0 AND life_insurance_premium >= 0 AND elss_investment >= 0 AND
        ppf_amount >= 0 AND nsc_amount >= 0 AND home_loan_principal >= 0 AND
        tuition_fees >= 0 AND other_80c_investments >= 0 AND medical_insurance_self >= 0 AND
        medical_insurance_parents >= 0 AND health_checkup >= 0 AND home_loan_interest >= 0
    ),
    CONSTRAINT tax_decl_80c_limit CHECK (total_80c <= 150000), -- Current 80C limit
    CONSTRAINT tax_decl_80d_limit CHECK (total_80d <= 75000) -- Current 80D limit
);

-- Reimbursements
CREATE TABLE reimbursements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID NOT NULL,
    category VARCHAR(30) NOT NULL CHECK (category IN (
        'MEDICAL', 'TRAVEL', 'COMMUNICATION', 'FOOD', 'FUEL', 'EDUCATION', 
        'INTERNET', 'MOBILE', 'OTHER'
    )),
    
    -- Reimbursement details
    description TEXT NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'INR',
    bill_date DATE NOT NULL,
    bill_number VARCHAR(100),
    
    -- Supporting documents
    document_paths VARCHAR(500)[],
    
    -- Approval workflow
    status VARCHAR(20) NOT NULL DEFAULT 'SUBMITTED' CHECK (status IN (
        'SUBMITTED', 'PENDING_APPROVAL', 'APPROVED', 'REJECTED', 'PROCESSED', 'PAID'
    )),
    
    -- Workflow tracking
    submitted_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    submitted_by UUID NOT NULL,
    approved_by UUID,
    approved_date TIMESTAMP WITH TIME ZONE,
    approval_comments TEXT,
    
    -- Processing details
    processed_in_payroll DATE, -- Payroll month when processed
    payment_reference VARCHAR(100),
    paid_date DATE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT reimb_amount_positive CHECK (amount > 0),
    CONSTRAINT reimb_bill_date_valid CHECK (bill_date <= CURRENT_DATE)
);

-- Loan Management
CREATE TABLE employee_loans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID NOT NULL,
    loan_type VARCHAR(20) NOT NULL CHECK (loan_type IN ('PERSONAL', 'EDUCATION', 'VEHICLE', 'HOME')),
    
    -- Loan details
    loan_amount DECIMAL(15,2) NOT NULL,
    interest_rate DECIMAL(5,2) NOT NULL DEFAULT 0,
    tenure_months INTEGER NOT NULL,
    monthly_deduction DECIMAL(15,2) NOT NULL,
    
    -- Loan status
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN (
        'PENDING_APPROVAL', 'APPROVED', 'ACTIVE', 'COMPLETED', 'CANCELLED', 'DEFAULT'
    )),
    
    -- Amounts tracking
    disbursed_amount DECIMAL(15,2) NOT NULL DEFAULT 0,
    repaid_amount DECIMAL(15,2) NOT NULL DEFAULT 0,
    outstanding_amount DECIMAL(15,2) NOT NULL,
    
    -- Dates
    approved_date DATE,
    disbursed_date DATE,
    first_deduction_month DATE,
    completion_date DATE,
    
    -- References
    approved_by UUID,
    disbursed_by UUID,
    
    created_by UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT loan_amount_positive CHECK (loan_amount > 0),
    CONSTRAINT loan_tenure_positive CHECK (tenure_months > 0),
    CONSTRAINT loan_interest_valid CHECK (interest_rate >= 0),
    CONSTRAINT loan_monthly_deduction_positive CHECK (monthly_deduction > 0),
    CONSTRAINT loan_outstanding_valid CHECK (outstanding_amount >= 0)
);
```

### 5.2 Indexes and Performance Optimization

```sql
-- Primary payroll indexes
CREATE INDEX idx_payroll_processing_employee_month ON payroll_processing(employee_id, payroll_month);
CREATE INDEX idx_payroll_processing_month ON payroll_processing(payroll_month);
CREATE INDEX idx_payroll_processing_status ON payroll_processing(status, payroll_month);

-- Salary structure indexes
CREATE INDEX idx_salary_structures_employee ON salary_structures(employee_id, effective_from);
CREATE INDEX idx_salary_structures_active ON salary_structures(employee_id, status) 
WHERE status = 'ACTIVE';

-- Tax computation indexes
CREATE INDEX idx_tax_computations_employee_fy ON tax_computations(employee_id, financial_year);
CREATE INDEX idx_tax_declarations_employee_fy ON tax_declarations(employee_id, financial_year);
CREATE INDEX idx_tax_declarations_status ON tax_declarations(status, submitted_date);

-- Reimbursement indexes
CREATE INDEX idx_reimbursements_employee ON reimbursements(employee_id, submitted_date);
CREATE INDEX idx_reimbursements_status ON reimbursements(status, submitted_date);
CREATE INDEX idx_reimbursements_approval ON reimbursements(approved_by, status) 
WHERE status IN ('PENDING_APPROVAL', 'APPROVED');

-- Payslip indexes
CREATE INDEX idx_payslips_employee ON payslips(payroll_processing_id);
CREATE INDEX idx_payslips_download ON payslips(last_downloaded_date, download_count);

-- Component and structure indexes
CREATE INDEX idx_salary_components_type ON salary_components(component_type, is_active);
CREATE INDEX idx_structure_components_structure ON salary_structure_components(salary_structure_id);

-- Loan indexes
CREATE INDEX idx_employee_loans_employee ON employee_loans(employee_id, status);
CREATE INDEX idx_employee_loans_active ON employee_loans(status, first_deduction_month) 
WHERE status = 'ACTIVE';

-- Performance optimization for reports
CREATE INDEX idx_payroll_processing_dept_month ON payroll_processing(payroll_month, status)
INCLUDE (employee_id, gross_salary, net_salary);

-- Concurrent processing optimization
CREATE INDEX idx_payroll_processing_concurrent ON payroll_processing(status, calculated_date)
WHERE status IN ('DRAFT', 'CALCULATED');
```

---

## 6. Admin Service Database Schema

### 6.1 Core Tables

```sql
-- Create database
CREATE DATABASE nexus_admin_db 
    WITH OWNER = nexus_admin
    ENCODING = 'UTF8'
    LC_COLLATE = 'en_US.UTF-8'
    LC_CTYPE = 'en_US.UTF-8';

\c nexus_admin_db;

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Users (system users for authentication)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    password_salt VARCHAR(255) NOT NULL,
    
    -- Personal information
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    
    -- Employee linkage
    employee_id UUID, -- References employee_service.employees
    
    -- Account status
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    is_locked BOOLEAN NOT NULL DEFAULT FALSE,
    lock_reason VARCHAR(500),
    locked_date TIMESTAMP WITH TIME ZONE,
    locked_by UUID,
    
    -- Password management
    must_change_password BOOLEAN NOT NULL DEFAULT TRUE,
    password_changed_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    password_expires_at TIMESTAMP WITH TIME ZONE,
    failed_login_attempts INTEGER NOT NULL DEFAULT 0,
    last_failed_login TIMESTAMP WITH TIME ZONE,
    
    -- Login tracking
    last_login_date TIMESTAMP WITH TIME ZONE,
    last_login_ip INET,
    login_count BIGINT NOT NULL DEFAULT 0,
    
    -- Two-factor authentication
    two_factor_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    two_factor_secret VARCHAR(255),
    backup_codes VARCHAR(255)[],
    
    -- Metadata
    created_by UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_by UUID,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT username_format CHECK (username ~ '^[a-zA-Z0-9._-]{3,50}$'),
    CONSTRAINT email_format CHECK (email ~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$'),
    CONSTRAINT password_changed_before_expiry CHECK (
        password_expires_at IS NULL OR password_changed_date <= password_expires_at
    )
);

-- Roles (for role-based access control)
CREATE TABLE roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) UNIQUE NOT NULL,
    code VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    
    -- Role properties
    is_system_role BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    level INTEGER NOT NULL DEFAULT 1, -- Role hierarchy level
    
    -- Metadata
    created_by UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_by UUID,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT role_code_format CHECK (code ~ '^[A-Z_]{2,50}$')
);

-- Permissions (granular permissions for features)
CREATE TABLE permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    code VARCHAR(100) UNIQUE NOT NULL,
    resource VARCHAR(100) NOT NULL, -- e.g., 'employees', 'payroll', 'reports'
    action VARCHAR(50) NOT NULL, -- e.g., 'create', 'read', 'update', 'delete', 'approve'
    description TEXT,
    module VARCHAR(50) NOT NULL, -- Service module (employee, leave, payroll, etc.)
    
    -- Permission properties
    is_system_permission BOOLEAN NOT NULL DEFAULT FALSE,
    is_dangerous BOOLEAN NOT NULL DEFAULT FALSE, -- Requires extra confirmation
    
    -- Metadata
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT perm_code_format CHECK (code ~ '^[A-Z_.:]{5,100}$'),
    UNIQUE (resource, action, module)
);

-- User-Role assignments
CREATE TABLE user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    
    -- Assignment details
    assigned_by UUID NOT NULL REFERENCES users(id),
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP WITH TIME ZONE, -- Temporary role assignments
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    
    UNIQUE (user_id, role_id),
    CONSTRAINT assignment_expiry_future CHECK (expires_at IS NULL OR expires_at > assigned_at)
);

-- Role-Permission assignments
CREATE TABLE role_permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    permission_id UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
    
    -- Assignment metadata
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE (role_id, permission_id)
);

-- User Sessions (for session management)
CREATE TABLE user_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    session_token VARCHAR(255) UNIQUE NOT NULL,
    refresh_token VARCHAR(255) UNIQUE,
    
    -- Session details
    ip_address INET NOT NULL,
    user_agent VARCHAR(500),
    device_type VARCHAR(50),
    
    -- Timing
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_accessed TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    
    -- Status
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    terminated_at TIMESTAMP WITH TIME ZONE,
    termination_reason VARCHAR(100),
    
    CONSTRAINT session_token_length CHECK (LENGTH(session_token) >= 32),
    CONSTRAINT session_expiry_future CHECK (expires_at > created_at)
);

-- Login Attempts (security auditing)
CREATE TABLE login_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) NOT NULL,
    email VARCHAR(255),
    ip_address INET NOT NULL,
    user_agent VARCHAR(500),
    
    -- Attempt details
    success BOOLEAN NOT NULL DEFAULT FALSE,
    failure_reason VARCHAR(100),
    two_factor_required BOOLEAN NOT NULL DEFAULT FALSE,
    two_factor_success BOOLEAN,
    
    -- Timing
    attempt_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Results
    user_id UUID REFERENCES users(id), -- NULL for failed attempts
    session_id UUID REFERENCES user_sessions(id)
);

-- System Configuration
CREATE TABLE system_configuration (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category VARCHAR(50) NOT NULL CHECK (category IN (
        'GENERAL', 'SECURITY', 'EMAIL', 'SMS', 'INTEGRATION', 'FEATURE_FLAGS', 'BUSINESS_RULES'
    )),
    config_key VARCHAR(100) NOT NULL,
    config_value TEXT NOT NULL,
    data_type VARCHAR(20) NOT NULL CHECK (data_type IN (
        'STRING', 'INTEGER', 'FLOAT', 'BOOLEAN', 'JSON', 'ENCRYPTED'
    )),
    
    -- Configuration metadata
    description TEXT,
    is_encrypted BOOLEAN NOT NULL DEFAULT FALSE,
    is_editable BOOLEAN NOT NULL DEFAULT TRUE,
    validation_pattern VARCHAR(500), -- Regex for validation
    
    -- Change tracking
    updated_by UUID NOT NULL REFERENCES users(id),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE (category, config_key),
    CONSTRAINT config_key_format CHECK (config_key ~ '^[A-Z_]{2,100}$')
);

-- System Alerts
CREATE TABLE system_alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type VARCHAR(20) NOT NULL CHECK (type IN (
        'SECURITY', 'PERFORMANCE', 'SYSTEM_ERROR', 'BUSINESS_RULE', 'INTEGRATION'
    )),
    severity VARCHAR(10) NOT NULL CHECK (severity IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    
    -- Alert details
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    details JSONB,
    
    -- Source information
    source_service VARCHAR(50),
    source_component VARCHAR(100),
    error_code VARCHAR(50),
    
    -- Resolution
    is_resolved BOOLEAN NOT NULL DEFAULT FALSE,
    resolved_by UUID REFERENCES users(id),
    resolved_at TIMESTAMP WITH TIME ZONE,
    resolution_notes TEXT,
    
    -- Metadata
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- API Keys (for external system integration)
CREATE TABLE api_keys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key_name VARCHAR(100) NOT NULL,
    api_key VARCHAR(255) UNIQUE NOT NULL,
    api_secret VARCHAR(255),
    
    -- Key properties
    key_type VARCHAR(20) NOT NULL CHECK (key_type IN ('READ_ONLY', 'READ_WRITE', 'ADMIN')),
    allowed_services VARCHAR(50)[],
    allowed_endpoints VARCHAR(200)[],
    
    -- Rate limiting
    rate_limit_per_minute INTEGER DEFAULT 100,
    rate_limit_per_hour INTEGER DEFAULT 1000,
    rate_limit_per_day INTEGER DEFAULT 10000,
    
    -- Security
    allowed_ip_addresses INET[],
    require_https BOOLEAN NOT NULL DEFAULT TRUE,
    
    -- Status and expiry
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    expires_at TIMESTAMP WITH TIME ZONE,
    last_used_at TIMESTAMP WITH TIME ZONE,
    usage_count BIGINT NOT NULL DEFAULT 0,
    
    -- Metadata
    created_by UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT api_key_length CHECK (LENGTH(api_key) >= 32),
    CONSTRAINT rate_limits_positive CHECK (
        rate_limit_per_minute > 0 AND rate_limit_per_hour > 0 AND rate_limit_per_day > 0
    )
);

-- Data Backup Logs
CREATE TABLE backup_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    backup_type VARCHAR(20) NOT NULL CHECK (backup_type IN ('FULL', 'INCREMENTAL', 'DIFFERENTIAL')),
    database_name VARCHAR(100) NOT NULL,
    
    -- Backup details
    backup_size BIGINT NOT NULL, -- Size in bytes
    backup_path VARCHAR(500) NOT NULL,
    compression_type VARCHAR(20),
    encryption_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    
    -- Timing
    started_at TIMESTAMP WITH TIME ZONE NOT NULL,
    completed_at TIMESTAMP WITH TIME ZONE,
    duration_seconds INTEGER,
    
    -- Status
    status VARCHAR(20) NOT NULL CHECK (status IN ('RUNNING', 'COMPLETED', 'FAILED', 'CANCELLED')),
    error_message TEXT,
    
    -- Verification
    verified BOOLEAN NOT NULL DEFAULT FALSE,
    verification_date TIMESTAMP WITH TIME ZONE,
    
    CONSTRAINT backup_size_positive CHECK (backup_size > 0),
    CONSTRAINT backup_completion_after_start CHECK (
        completed_at IS NULL OR completed_at >= started_at
    )
);
```

### 6.2 Indexes and Security Optimization

```sql
-- User authentication indexes
CREATE INDEX idx_users_username ON users(username) WHERE is_active = TRUE;
CREATE INDEX idx_users_email ON users(email) WHERE is_active = TRUE;
CREATE INDEX idx_users_employee ON users(employee_id) WHERE employee_id IS NOT NULL;
CREATE INDEX idx_users_locked ON users(is_locked, locked_date) WHERE is_locked = TRUE;

-- Session management indexes
CREATE INDEX idx_user_sessions_token ON user_sessions(session_token) WHERE is_active = TRUE;
CREATE INDEX idx_user_sessions_user ON user_sessions(user_id, is_active);
CREATE INDEX idx_user_sessions_expiry ON user_sessions(expires_at, is_active) WHERE is_active = TRUE;

-- Login attempt security indexes
CREATE INDEX idx_login_attempts_username ON login_attempts(username, attempt_time);
CREATE INDEX idx_login_attempts_ip ON login_attempts(ip_address, attempt_time);
CREATE INDEX idx_login_attempts_failed ON login_attempts(ip_address, success, attempt_time) 
WHERE success = FALSE;

-- RBAC indexes
CREATE INDEX idx_user_roles_user ON user_roles(user_id, is_active) WHERE is_active = TRUE;
CREATE INDEX idx_user_roles_role ON user_roles(role_id, is_active) WHERE is_active = TRUE;
CREATE INDEX idx_role_permissions_role ON role_permissions(role_id);
CREATE INDEX idx_permissions_resource_action ON permissions(resource, action);

-- Configuration and alerts indexes
CREATE INDEX idx_system_config_category ON system_configuration(category);
CREATE INDEX idx_system_alerts_severity ON system_alerts(severity, is_resolved, created_at);
CREATE INDEX idx_system_alerts_type ON system_alerts(type, created_at);

-- API key indexes
CREATE INDEX idx_api_keys_key ON api_keys(api_key) WHERE is_active = TRUE;
CREATE INDEX idx_api_keys_usage ON api_keys(last_used_at, usage_count);

-- Backup log indexes
CREATE INDEX idx_backup_logs_database ON backup_logs(database_name, started_at);
CREATE INDEX idx_backup_logs_status ON backup_logs(status, started_at);
```

---

## 7. Centralized Audit and Logging Schema

### 7.1 Audit Database

```sql
-- Create centralized audit database
CREATE DATABASE nexus_audit_db 
    WITH OWNER = nexus_admin
    ENCODING = 'UTF8'
    LC_COLLATE = 'en_US.UTF-8'
    LC_CTYPE = 'en_US.UTF-8';

\c nexus_audit_db;

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Centralized audit log
CREATE TABLE audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Source information
    service_name VARCHAR(50) NOT NULL,
    table_name VARCHAR(100) NOT NULL,
    operation VARCHAR(10) NOT NULL CHECK (operation IN ('INSERT', 'UPDATE', 'DELETE', 'TRUNCATE')),
    
    -- Record information
    row_id UUID NOT NULL,
    old_values JSONB,
    new_values JSONB,
    
    -- Change information
    changed_by UUID NOT NULL,
    changed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    -- Request context
    request_id VARCHAR(100),
    session_id VARCHAR(100),
    ip_address INET,
    user_agent VARCHAR(500),
    
    -- Additional context
    business_context JSONB, -- Additional business context
    change_reason VARCHAR(500),
    
    CONSTRAINT audit_operation_data_consistency CHECK (
        (operation = 'INSERT' AND old_values IS NULL AND new_values IS NOT NULL) OR
        (operation = 'UPDATE' AND old_values IS NOT NULL AND new_values IS NOT NULL) OR
        (operation = 'DELETE' AND old_values IS NOT NULL AND new_values IS NULL) OR
        (operation = 'TRUNCATE')
    )
);

-- Application logs (structured logging)
CREATE TABLE application_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Source information
    service_name VARCHAR(50) NOT NULL,
    instance_id VARCHAR(100) NOT NULL,
    log_level VARCHAR(10) NOT NULL CHECK (log_level IN ('TRACE', 'DEBUG', 'INFO', 'WARN', 'ERROR', 'FATAL')),
    
    -- Log content
    logger_name VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    exception_class VARCHAR(200),
    exception_message TEXT,
    stack_trace TEXT,
    
    -- Context
    thread_name VARCHAR(100),
    method_name VARCHAR(100),
    line_number INTEGER,
    
    -- Request context
    request_id VARCHAR(100),
    session_id VARCHAR(100),
    user_id UUID,
    
    -- Additional structured data
    structured_data JSONB,
    
    -- Timing
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT log_level_valid CHECK (log_level IN ('TRACE', 'DEBUG', 'INFO', 'WARN', 'ERROR', 'FATAL'))
);

-- Performance metrics
CREATE TABLE performance_metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Source
    service_name VARCHAR(50) NOT NULL,
    metric_name VARCHAR(100) NOT NULL,
    metric_type VARCHAR(20) NOT NULL CHECK (metric_type IN ('COUNTER', 'GAUGE', 'HISTOGRAM', 'TIMER')),
    
    -- Metric data
    value DECIMAL(15,4) NOT NULL,
    unit VARCHAR(20),
    
    -- Dimensions/Tags
    tags JSONB,
    
    -- Timing
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    -- Metadata
    description TEXT
);
```

### 7.2 Audit Indexes and Partitioning

```sql
-- Audit log indexes
CREATE INDEX idx_audit_log_service_table ON audit_log(service_name, table_name);
CREATE INDEX idx_audit_log_changed_by ON audit_log(changed_by, changed_at);
CREATE INDEX idx_audit_log_timestamp ON audit_log(changed_at);
CREATE INDEX idx_audit_log_row_id ON audit_log(row_id, service_name);
CREATE INDEX idx_audit_log_request ON audit_log(request_id) WHERE request_id IS NOT NULL;

-- Application log indexes
CREATE INDEX idx_app_logs_service_level ON application_logs(service_name, log_level, timestamp);
CREATE INDEX idx_app_logs_timestamp ON application_logs(timestamp);
CREATE INDEX idx_app_logs_request ON application_logs(request_id) WHERE request_id IS NOT NULL;
CREATE INDEX idx_app_logs_user ON application_logs(user_id, timestamp) WHERE user_id IS NOT NULL;
CREATE INDEX idx_app_logs_error ON application_logs(log_level, timestamp) 
WHERE log_level IN ('ERROR', 'FATAL');

-- Performance metrics indexes
CREATE INDEX idx_perf_metrics_service_name ON performance_metrics(service_name, metric_name, timestamp);
CREATE INDEX idx_perf_metrics_timestamp ON performance_metrics(timestamp);
CREATE INDEX idx_perf_metrics_tags ON performance_metrics USING GIN(tags);

-- Partitioning by month for large tables
CREATE TABLE audit_log_y2025m01 PARTITION OF audit_log
    FOR VALUES FROM ('2025-01-01') TO ('2025-02-01');
CREATE TABLE audit_log_y2025m02 PARTITION OF audit_log
    FOR VALUES FROM ('2025-02-01') TO ('2025-03-01');
-- Add more partitions as needed

CREATE TABLE application_logs_y2025m01 PARTITION OF application_logs
    FOR VALUES FROM ('2025-01-01') TO ('2025-02-01');
CREATE TABLE application_logs_y2025m02 PARTITION OF application_logs
    FOR VALUES FROM ('2025-02-01') TO ('2025-03-01');
-- Add more partitions as needed
```

---

## 8. Database Security Implementation

### 8.1 Encryption and Security Functions

```sql
-- Database-level encryption functions
CREATE OR REPLACE FUNCTION encrypt_sensitive_data(data TEXT, key_id TEXT DEFAULT 'default')
RETURNS TEXT AS $$
DECLARE
    encryption_key TEXT;
BEGIN
    -- Get encryption key from secure key store
    SELECT config_value INTO encryption_key 
    FROM system_configuration 
    WHERE category = 'SECURITY' AND config_key = 'ENCRYPTION_KEY_' || key_id;
    
    -- Encrypt data using pgcrypto
    RETURN encode(encrypt(data::bytea, encryption_key::bytea, 'aes'), 'base64');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION decrypt_sensitive_data(encrypted_data TEXT, key_id TEXT DEFAULT 'default')
RETURNS TEXT AS $$
DECLARE
    encryption_key TEXT;
BEGIN
    -- Get encryption key from secure key store
    SELECT config_value INTO encryption_key 
    FROM system_configuration 
    WHERE category = 'SECURITY' AND config_key = 'ENCRYPTION_KEY_' || key_id;
    
    -- Decrypt data
    RETURN convert_from(decrypt(decode(encrypted_data, 'base64'), encryption_key::bytea, 'aes'), 'UTF8');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Audit trigger function
CREATE OR REPLACE FUNCTION audit_trigger()
RETURNS TRIGGER AS $$
BEGIN
    -- Insert audit record
    INSERT INTO nexus_audit_db.audit_log (
        service_name,
        table_name,
        operation,
        row_id,
        old_values,
        new_values,
        changed_by,
        changed_at,
        request_id,
        session_id,
        ip_address,
        user_agent
    ) VALUES (
        current_setting('app.service_name', true),
        TG_TABLE_NAME,
        TG_OP,
        COALESCE(NEW.id, OLD.id),
        CASE WHEN TG_OP != 'INSERT' THEN to_jsonb(OLD) ELSE NULL END,
        CASE WHEN TG_OP != 'DELETE' THEN to_jsonb(NEW) ELSE NULL END,
        current_setting('app.user_id')::UUID,
        CURRENT_TIMESTAMP,
        current_setting('app.request_id', true),
        current_setting('app.session_id', true),
        current_setting('app.ip_address', true)::INET,
        current_setting('app.user_agent', true)
    );
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Row Level Security function for employee data
CREATE OR REPLACE FUNCTION employee_data_policy(employee_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    -- Super admin can access all
    IF has_any_role(ARRAY['SUPER_ADMIN', 'HR_ADMIN']) THEN
        RETURN TRUE;
    END IF;
    
    -- Employee can access their own data
    IF current_setting('app.current_employee_id', true)::UUID = employee_id THEN
        RETURN TRUE;
    END IF;
    
    -- Manager can access their team members' data
    IF employee_id IN (
        SELECT e.id FROM employees e 
        WHERE e.reporting_manager_id = current_setting('app.current_employee_id', true)::UUID
    ) THEN
        RETURN TRUE;
    END IF;
    
    RETURN FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### 8.2 Row Level Security Policies

```sql
-- Enable RLS on sensitive tables
ALTER TABLE employee_bank_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE salary_structures ENABLE ROW LEVEL SECURITY;
ALTER TABLE payroll_processing ENABLE ROW LEVEL SECURITY;
ALTER TABLE tax_computations ENABLE ROW LEVEL SECURITY;

-- Bank details - only employee and HR can view
CREATE POLICY bank_details_policy ON employee_bank_details
    FOR ALL TO nexus_app_role
    USING (employee_data_policy(employee_id));

-- Salary structures - only employee, manager, and HR can view
CREATE POLICY salary_structure_policy ON salary_structures
    FOR ALL TO nexus_app_role
    USING (employee_data_policy(employee_id));

-- Payroll data - only employee and payroll team can view
CREATE POLICY payroll_processing_policy ON payroll_processing
    FOR ALL TO nexus_app_role
    USING (
        employee_data_policy(employee_id) OR
        has_any_role(ARRAY['PAYROLL_ADMIN', 'FINANCE_MANAGER'])
    );

-- Tax computations - only employee and tax team can view
CREATE POLICY tax_computation_policy ON tax_computations
    FOR ALL TO nexus_app_role
    USING (
        employee_data_policy(employee_id) OR
        has_any_role(ARRAY['TAX_ADMIN', 'FINANCE_MANAGER'])
    );
```

---

## 9. Database Maintenance and Optimization

### 9.1 Maintenance Scripts

```sql
-- Automated vacuum and analyze
CREATE OR REPLACE FUNCTION perform_maintenance()
RETURNS void AS $$
BEGIN
    -- Vacuum and analyze all tables
    VACUUM ANALYZE employees;
    VACUUM ANALYZE leave_applications;
    VACUUM ANALYZE attendance;
    VACUUM ANALYZE payroll_processing;
    VACUUM ANALYZE audit_log;
    
    -- Reindex heavily used indexes
    REINDEX INDEX CONCURRENTLY idx_employees_status;
    REINDEX INDEX CONCURRENTLY idx_leave_applications_employee;
    REINDEX INDEX CONCURRENTLY idx_attendance_employee_date;
    REINDEX INDEX CONCURRENTLY idx_payroll_processing_employee_month;
    
    -- Update statistics
    ANALYZE;
    
    RAISE NOTICE 'Maintenance completed at %', NOW();
END;
$$ LANGUAGE plpgsql;

-- Data archival function
CREATE OR REPLACE FUNCTION archive_old_data()
RETURNS void AS $$
BEGIN
    -- Archive old audit logs (older than 2 years)
    DELETE FROM audit_log 
    WHERE changed_at < CURRENT_DATE - INTERVAL '2 years';
    
    -- Archive old application logs (older than 6 months)
    DELETE FROM application_logs 
    WHERE timestamp < CURRENT_DATE - INTERVAL '6 months';
    
    -- Archive old login attempts (older than 1 year)
    DELETE FROM login_attempts 
    WHERE attempt_time < CURRENT_DATE - INTERVAL '1 year';
    
    -- Archive old performance metrics (older than 3 months)
    DELETE FROM performance_metrics 
    WHERE timestamp < CURRENT_DATE - INTERVAL '3 months';
    
    RAISE NOTICE 'Data archival completed at %', NOW();
END;
$$ LANGUAGE plpgsql;
```

### 9.2 Database Configuration

```sql
-- Recommended PostgreSQL configuration
-- postgresql.conf optimizations

-- Connection settings
max_connections = 200
shared_buffers = 256MB
effective_cache_size = 1GB

-- WAL settings
wal_buffers = 16MB
checkpoint_completion_target = 0.7
max_wal_size = 1GB
min_wal_size = 80MB

-- Query planner
random_page_cost = 1.1
seq_page_cost = 1.0
effective_io_concurrency = 200

-- Logging
log_destination = 'csvlog'
logging_collector = on
log_directory = 'pg_log'
log_filename = 'postgresql-%Y-%m-%d_%H%M%S.log'
log_min_messages = warning
log_min_duration_statement = 1000ms

-- Monitoring
track_activities = on
track_counts = on
track_functions = all
track_io_timing = on
```

---

## 10. Success Metrics and Monitoring

### 10.1 Database Performance Metrics
- **Query Performance**: 95% of queries execute within 100ms
- **Connection Pool**: Average connection utilization <80%
- **Index Efficiency**: Index hit ratio >95%
- **Lock Contention**: Average lock wait time <10ms
- **Backup Success**: 100% successful daily backups with <4 hour recovery time

### 10.2 Data Quality Metrics
- **Data Integrity**: Zero foreign key constraint violations
- **Audit Completeness**: 100% of data changes captured in audit log
- **Encryption Coverage**: 100% of sensitive data encrypted at rest
- **Data Consistency**: Zero data inconsistencies across services
- **Referential Integrity**: 100% cross-service reference consistency

---

## 11. Related Documents

- [[TDD-NEXUS-Backend-Services]] - Technical implementation details
- [[API-Design-Specification]] - GraphQL schema integration
- [[Security Requirements Document]] - Security implementation guidelines
- [[ADR-002-PostgreSQL-Database-Selection]] - Database technology decision

---

**Tags**: #database #postgresql #schema #audit #security #performance #backend

This comprehensive database design provides the foundation for a scalable, secure, and maintainable NEXUS Backend system with proper separation of concerns, comprehensive audit trails, and enterprise-grade security features.

---

*This Database Design Document serves as the definitive schema specification for all NEXUS Backend services, ensuring data integrity, security, and optimal performance across the entire HRMS ecosystem.*