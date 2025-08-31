# Technical Requirements Document (TRD) - NEXUS Backend
## Spring Boot + PostgreSQL + GraphQL

**Document Version:** 1.0  
**Date:** August 5, 2025  
**System:** NEXUS - Next-Generation HRMS  
**Team:** Backend Development Team  
**Document Type:** Technical Requirements Document (TRD)  

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Technical Architecture](#technical-architecture)
3. [Technology Stack](#technology-stack)
4. [Development Environment](#development-environment)
5. [Project Structure](#project-structure)
6. [Database Design](#database-design)
7. [GraphQL API Design](#graphql-api-design)
8. [Microservices Architecture](#microservices-architecture)
9. [Authentication & Authorization](#authentication-authorization)
10. [Data Access Layer](#data-access-layer)
11. [Business Logic Layer](#business-logic-layer)
12. [Integration Layer](#integration-layer)
13. [Configuration Management](#configuration-management)
14. [Performance Requirements](#performance-requirements)
15. [Testing Strategy](#testing-strategy)
16. [Build & Deployment](#build-deployment)
17. [Monitoring & Observability](#monitoring-observability)
18. [Security Requirements](#security-requirements)

---

## 1. Executive Summary

### Project Overview
NEXUS Backend is a modern, scalable microservices-based HRMS platform built with Spring Boot 3.x, PostgreSQL, and GraphQL. The backend provides comprehensive HR functionality through well-designed APIs, supporting both web and mobile clients with high performance and reliability.

### Key Technical Objectives
- **Microservices Architecture**: Independently deployable services with clear domain boundaries
- **GraphQL API**: Flexible, efficient data fetching with strong typing
- **Database Excellence**: PostgreSQL with proper indexing, partitioning, and performance optimization
- **Spring Boot 3.x**: Latest framework features with native compilation support
- **Cloud-Native**: Containerized deployment with health checks and monitoring
- **Test-Driven Development**: Comprehensive testing strategy with high code coverage

### Team Structure
- **Backend Team**: 6-8 developers across multiple microservices
- **Database Team**: 2 database specialists for schema design and optimization
- **DevOps Team**: 2-3 engineers for deployment and infrastructure
- **Timeline**: 8-month development cycle with 2-week sprints

---

## 2. Technical Architecture

### Overall System Architecture
```
┌─────────────────────────────────────────────────────┐
│                API Gateway                          │
│            (Spring Cloud Gateway)                   │
├─────────────────────────────────────────────────────┤
│                Service Mesh                         │
│              (Istio/Linkerd)                        │
├─────────────────────────────────────────────────────┤
│  Microservices Layer                               │
│  ├── Employee Service                              │
│  ├── Attendance Service                            │
│  ├── Leave Service                                 │
│  ├── Payroll Service                               │
│  ├── Admin Service                                 │
│  ├── Notification Service                          │
│  └── Reporting Service                             │
├─────────────────────────────────────────────────────┤
│  Data Layer                                        │
│  ├── PostgreSQL Primary                           │
│  ├── PostgreSQL Read Replicas                     │
│  ├── Redis Cache                                  │
│  └── Elasticsearch (Search)                       │
├─────────────────────────────────────────────────────┤
│  Infrastructure Layer                              │
│  ├── Podman Containers                            │
│  ├── Kubernetes Orchestration                     │
│  ├── Prometheus/Grafana                           │
│  └── Centralized Logging                          │
└─────────────────────────────────────────────────────┘
```

### Microservices Breakdown
1. **Employee Service**: Employee management, onboarding, profiles
2. **Attendance Service**: Time tracking, shifts, biometric integration
3. **Leave Service**: Leave applications, approvals, balance management
4. **Payroll Service**: Salary processing, deductions, tax calculations
5. **Admin Service**: System configuration, user management, permissions
6. **Notification Service**: Email/SMS notifications, alerts
7. **Reporting Service**: Report generation, analytics, dashboard data

---

## 3. Technology Stack

### Core Framework
```xml
<!-- pom.xml dependencies -->
<dependencies>
    <!-- Spring Boot 3.x -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-web</artifactId>
        <version>3.1.2</version>
    </dependency>
    
    <!-- Spring Data JPA -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-data-jpa</artifactId>
        <version>3.1.2</version>
    </dependency>
    
    <!-- Spring Security -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-security</artifactId>
        <version>3.1.2</version>
    </dependency>
</dependencies>
```

### GraphQL & API
```xml
<!-- GraphQL Dependencies -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-graphql</artifactId>
    <version>3.1.2</version>
</dependency>

<dependency>
    <groupId>com.graphql-java</groupId>
    <artifactId>graphql-java-extended-scalars</artifactId>
    <version>20.2</version>
</dependency>

<!-- GraphQL Tools -->
<dependency>
    <groupId>com.graphql-java-kickstart</groupId>
    <artifactId>graphql-java-tools</artifactId>
    <version>13.1.1</version>
</dependency>
```

### Database & Caching
```xml
<!-- PostgreSQL -->
<dependency>
    <groupId>org.postgresql</groupId>
    <artifactId>postgresql</artifactId>
    <version>42.6.0</version>
</dependency>

<!-- Redis -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-data-redis</artifactId>
    <version>3.1.2</version>
</dependency>

<!-- Flyway Migration -->
<dependency>
    <groupId>org.flywaydb</groupId>
    <artifactId>flyway-core</artifactId>
    <version>9.21.1</version>
</dependency>
```

### Testing & Quality
```xml
<!-- Testing Dependencies -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-test</artifactId>
    <version>3.1.2</version>
    <scope>test</scope>
</dependency>

<dependency>
    <groupId>org.testcontainers</groupId>
    <artifactId>postgresql</artifactId>
    <version>1.18.3</version>
    <scope>test</scope>
</dependency>

<dependency>
    <groupId>org.mockito</groupId>
    <artifactId>mockito-core</artifactId>
    <version>5.4.0</version>
    <scope>test</scope>
</dependency>
```

### Monitoring & Observability
```xml
<!-- Actuator for Health Checks -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-actuator</artifactId>
    <version>3.1.2</version>
</dependency>

<!-- Micrometer for Metrics -->
<dependency>
    <groupId>io.micrometer</groupId>
    <artifactId>micrometer-registry-prometheus</artifactId>
    <version>1.11.2</version>
</dependency>

<!-- Distributed Tracing -->
<dependency>
    <groupId>io.micrometer</groupId>
    <artifactId>micrometer-tracing-bridge-brave</artifactId>
    <version>1.1.3</version>
</dependency>
```

---

## 4. Development Environment

### Prerequisites
```bash
Java: OpenJDK 17 LTS or higher
Maven: v3.9.0 or higher
PostgreSQL: v15.0 or higher
Redis: v7.0 or higher
Podman: v4.5.0 or higher
Git: v2.34.0 or higher
IntelliJ IDEA: 2023.2 or higher (Ultimate recommended)
```

### Required IntelliJ Plugins
- Spring Boot
- GraphQL
- Database Tools and SQL
- Docker
- SonarLint
- Lombok
- JPA Buddy

### Environment Setup
```bash
# Clone repository
git clone <nexus-backend-repo>
cd nexus-backend

# Start PostgreSQL and Redis using Podman
podman run --name nexus-postgres -e POSTGRES_DB=nexus -e POSTGRES_USER=nexus -e POSTGRES_PASSWORD=password -p 5432:5432 -d postgres:15

podman run --name nexus-redis -p 6379:6379 -d redis:7-alpine

# Build and run
mvn clean install
mvn spring-boot:run -Dspring-boot.run.profiles=dev

# Run tests
mvn test

# Generate test coverage report
mvn jacoco:report
```

---

## 5. Project Structure

```
nexus-backend/
├── nexus-common/                 # Shared utilities and DTOs
│   ├── src/main/java/
│   │   └── com/nexus/common/
│   │       ├── dto/             # Common DTOs
│   │       ├── exception/       # Common exceptions
│   │       ├── util/            # Utility classes
│   │       └── config/          # Shared configurations
│   └── pom.xml
├── nexus-employee-service/       # Employee microservice
│   ├── src/main/java/
│   │   └── com/nexus/employee/
│   │       ├── controller/      # GraphQL controllers
│   │       ├── service/         # Business logic
│   │       ├── repository/      # Data access
│   │       ├── entity/          # JPA entities
│   │       ├── dto/             # Data transfer objects
│   │       ├── mapper/          # Entity-DTO mappers
│   │       ├── config/          # Service configuration
│   │       └── EmployeeApplication.java
│   ├── src/main/resources/
│   │   ├── graphql/            # GraphQL schemas
│   │   ├── db/migration/       # Flyway migrations
│   │   └── application.yml
│   ├── src/test/java/          # Test classes
│   ├── Dockerfile
│   └── pom.xml
├── nexus-attendance-service/     # Attendance microservice
├── nexus-leave-service/          # Leave microservice
├── nexus-payroll-service/        # Payroll microservice
├── nexus-admin-service/          # Admin microservice
├── nexus-notification-service/   # Notification microservice
├── nexus-reporting-service/      # Reporting microservice
├── nexus-gateway/               # API Gateway
├── docker-compose.yml           # Local development setup
├── k8s/                        # Kubernetes manifests
├── scripts/                    # Deployment scripts
├── docs/                       # Technical documentation
└── pom.xml                     # Parent POM
```

---

## 6. Database Design

### PostgreSQL Schema Design

#### Core Employee Schema
```sql
-- Employee Management Tables
CREATE TABLE companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    code VARCHAR(10) UNIQUE NOT NULL,
    address JSONB,
    contact_info JSONB,
    settings JSONB,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE departments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id),
    name VARCHAR(255) NOT NULL,
    code VARCHAR(20) NOT NULL,
    description TEXT,
    parent_id UUID REFERENCES departments(id),
    manager_id UUID,
    budget DECIMAL(15,2),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(company_id, code)
);

CREATE TABLE designations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id),
    title VARCHAR(255) NOT NULL,
    code VARCHAR(20) NOT NULL,
    level INTEGER,
    description TEXT,
    responsibilities TEXT[],
    requirements TEXT[],
    salary_range JSONB, -- {min, max, currency}
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(company_id, code)
);

CREATE TABLE employees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id),
    employee_code VARCHAR(20) UNIQUE NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    middle_name VARCHAR(100),
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    date_of_birth DATE,
    gender VARCHAR(10),
    marital_status VARCHAR(20),
    nationality VARCHAR(50),
    
    -- Employment Details
    department_id UUID REFERENCES departments(id),
    designation_id UUID REFERENCES designations(id),
    reporting_manager_id UUID REFERENCES employees(id),
    employee_type VARCHAR(50), -- PERMANENT, CONTRACTUAL, INTERN
    employment_status VARCHAR(50), -- ACTIVE, INACTIVE, TERMINATED
    join_date DATE NOT NULL,
    confirmation_date DATE,
    termination_date DATE,
    
    -- Contact Information
    permanent_address JSONB,
    current_address JSONB,
    emergency_contacts JSONB[],
    
    -- Professional Details
    qualification JSONB[],
    experience JSONB[],
    skills TEXT[],
    certifications JSONB[],
    
    -- Payroll Information
    salary_details JSONB,
    bank_details JSONB,
    tax_details JSONB,
    
    -- System Fields
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by UUID,
    updated_by UUID
);
```

#### Attendance Schema
```sql
-- Attendance Management Tables
CREATE TABLE shifts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id),
    name VARCHAR(255) NOT NULL,
    code VARCHAR(20) NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    break_duration INTEGER, -- minutes
    grace_period INTEGER, -- minutes
    overtime_rules JSONB,
    is_flexible BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(company_id, code)
);

CREATE TABLE employee_shifts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID NOT NULL REFERENCES employees(id),
    shift_id UUID NOT NULL REFERENCES shifts(id),
    effective_from DATE NOT NULL,
    effective_to DATE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE attendance_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID NOT NULL REFERENCES employees(id),
    attendance_date DATE NOT NULL,
    shift_id UUID REFERENCES shifts(id),
    
    -- Time Records
    check_in_time TIMESTAMP WITH TIME ZONE,
    check_out_time TIMESTAMP WITH TIME ZONE,
    total_hours DECIMAL(4,2),
    break_hours DECIMAL(4,2),
    overtime_hours DECIMAL(4,2),
    
    -- Status
    status VARCHAR(50), -- PRESENT, ABSENT, HALF_DAY, LATE, EARLY_OUT
    leave_type VARCHAR(50),
    
    -- Geolocation and Device Info
    check_in_location JSONB,
    check_out_location JSONB,
    device_info JSONB,
    
    -- Approval
    is_approved BOOLEAN DEFAULT false,
    approved_by UUID REFERENCES employees(id),
    approved_at TIMESTAMP WITH TIME ZONE,
    
    -- System Fields
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(employee_id, attendance_date)
);

-- Partitioning by month for performance
CREATE TABLE attendance_records_y2025m08 PARTITION OF attendance_records
FOR VALUES FROM ('2025-08-01') TO ('2025-09-01');
```

#### Leave Management Schema
```sql
-- Leave Management Tables
CREATE TABLE leave_types (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id),
    name VARCHAR(255) NOT NULL,
    code VARCHAR(20) NOT NULL,
    description TEXT,
    
    -- Leave Rules
    max_days_per_year INTEGER,
    max_consecutive_days INTEGER,
    carry_forward_allowed BOOLEAN DEFAULT false,
    carry_forward_limit INTEGER,
    encashment_allowed BOOLEAN DEFAULT false,
    
    -- Eligibility Rules
    eligibility_criteria JSONB,
    gender_specific VARCHAR(10), -- MALE, FEMALE, ALL
    
    -- System Fields
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(company_id, code)
);

CREATE TABLE employee_leave_balances (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID NOT NULL REFERENCES employees(id),
    leave_type_id UUID NOT NULL REFERENCES leave_types(id),
    year INTEGER NOT NULL,
    
    -- Balance Details
    opening_balance DECIMAL(5,2) DEFAULT 0,
    earned_balance DECIMAL(5,2) DEFAULT 0,
    used_balance DECIMAL(5,2) DEFAULT 0,
    carry_forward DECIMAL(5,2) DEFAULT 0,
    encashed DECIMAL(5,2) DEFAULT 0,
    current_balance DECIMAL(5,2) DEFAULT 0,
    
    -- System Fields
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(employee_id, leave_type_id, year)
);

CREATE TABLE leave_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID NOT NULL REFERENCES employees(id),
    leave_type_id UUID NOT NULL REFERENCES leave_types(id),
    
    -- Application Details
    application_date DATE NOT NULL,
    from_date DATE NOT NULL,
    to_date DATE NOT NULL,
    total_days DECIMAL(3,1) NOT NULL,
    reason TEXT,
    
    -- Contact Information
    contact_address TEXT,
    contact_phone VARCHAR(20),
    
    -- Status and Approval
    status VARCHAR(50) DEFAULT 'PENDING', -- PENDING, APPROVED, REJECTED, CANCELLED
    applied_by UUID REFERENCES employees(id),
    
    -- Approval Workflow
    approval_workflow JSONB,
    current_approver UUID REFERENCES employees(id),
    final_approver UUID REFERENCES employees(id),
    approved_at TIMESTAMP WITH TIME ZONE,
    rejected_at TIMESTAMP WITH TIME ZONE,
    rejection_reason TEXT,
    
    -- System Fields
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

### Database Indexing Strategy
```sql
-- Employee Indexes
CREATE INDEX idx_employees_company_id ON employees(company_id);
CREATE INDEX idx_employees_department_id ON employees(department_id);
CREATE INDEX idx_employees_designation_id ON employees(designation_id);
CREATE INDEX idx_employees_reporting_manager ON employees(reporting_manager_id);
CREATE INDEX idx_employees_status ON employees(employment_status);
CREATE INDEX idx_employees_join_date ON employees(join_date);

-- Attendance Indexes
CREATE INDEX idx_attendance_employee_date ON attendance_records(employee_id, attendance_date);
CREATE INDEX idx_attendance_date_range ON attendance_records(attendance_date);
CREATE INDEX idx_attendance_status ON attendance_records(status);

-- Leave Indexes
CREATE INDEX idx_leave_applications_employee ON leave_applications(employee_id);
CREATE INDEX idx_leave_applications_dates ON leave_applications(from_date, to_date);
CREATE INDEX idx_leave_applications_status ON leave_applications(status);
CREATE INDEX idx_leave_balances_employee_year ON employee_leave_balances(employee_id, year);
```

---

## 7. GraphQL API Design

### Schema Definition Language (SDL)

#### Employee Schema
```graphql
# Employee GraphQL Schema
scalar DateTime
scalar Date
scalar JSON
scalar UUID

type Query {
    # Employee Queries
    employees(filters: EmployeeFiltersInput, pagination: PaginationInput, sorting: SortingInput): EmployeeConnection!
    employee(id: ID!): Employee
    employeeByCode(code: String!): Employee
    
    # Department Queries
    departments(companyId: ID!, filters: DepartmentFiltersInput): [Department!]!
    department(id: ID!): Department
    
    # Designation Queries
    designations(companyId: ID!, filters: DesignationFiltersInput): [Designation!]!
    designation(id: ID!): Designation
}

type Mutation {
    # Employee Mutations
    createEmployee(input: CreateEmployeeInput!): CreateEmployeePayload!
    updateEmployee(id: ID!, input: UpdateEmployeeInput!): UpdateEmployeePayload!
    deactivateEmployee(id: ID!, reason: String): DeactivateEmployeePayload!
    
    # Department Mutations
    createDepartment(input: CreateDepartmentInput!): CreateDepartmentPayload!
    updateDepartment(id: ID!, input: UpdateDepartmentInput!): UpdateDepartmentPayload!
    
    # Designation Mutations
    createDesignation(input: CreateDesignationInput!): CreateDesignationPayload!
    updateDesignation(id: ID!, input: UpdateDesignationInput!): UpdateDesignationPayload!
}

type Employee {
    id: ID!
    companyId: ID!
    employeeCode: String!
    firstName: String!
    lastName: String!
    middleName: String
    fullName: String!
    email: String!
    phone: String
    
    # Personal Information
    dateOfBirth: Date
    gender: Gender
    maritalStatus: MaritalStatus
    nationality: String
    
    # Employment Details
    department: Department
    designation: Designation
    reportingManager: Employee
    employeeType: EmployeeType!
    employmentStatus: EmploymentStatus!
    joinDate: Date!
    confirmationDate: Date
    terminationDate: Date
    
    # Contact Information
    permanentAddress: Address
    currentAddress: Address
    emergencyContacts: [EmergencyContact!]!
    
    # Professional Details
    qualifications: [Qualification!]!
    experience: [Experience!]!
    skills: [String!]!
    certifications: [Certification!]!
    
    # Payroll Information (restricted by role)
    salaryDetails: SalaryDetails @auth(requires: ["HR", "ADMIN", "PAYROLL"])
    bankDetails: BankDetails @auth(requires: ["HR", "ADMIN", "PAYROLL"])
    
    # System Fields
    isActive: Boolean!
    createdAt: DateTime!
    updatedAt: DateTime!
}

type Department {
    id: ID!
    companyId: ID!
    name: String!
    code: String!
    description: String
    parent: Department
    children: [Department!]!
    manager: Employee
    employees: [Employee!]!
    budget: Float
    isActive: Boolean!
    createdAt: DateTime!
}

type Designation {
    id: ID!
    companyId: ID!
    title: String!
    code: String!
    level: Int
    description: String
    responsibilities: [String!]!
    requirements: [String!]!
    salaryRange: SalaryRange
    employees: [Employee!]!
    isActive: Boolean!
    createdAt: DateTime!
}

# Connection Types for Pagination
type EmployeeConnection {
    edges: [EmployeeEdge!]!
    pageInfo: PageInfo!
    totalCount: Int!
}

type EmployeeEdge {
    node: Employee!
    cursor: String!
}

type PageInfo {
    hasNextPage: Boolean!
    hasPreviousPage: Boolean!
    startCursor: String
    endCursor: String
}

# Input Types
input EmployeeFiltersInput {
    search: String
    departmentIds: [ID!]
    designationIds: [ID!]
    employmentStatus: [EmploymentStatus!]
    employeeType: [EmployeeType!]
    joinDateFrom: Date
    joinDateTo: Date
    isActive: Boolean
}

input CreateEmployeeInput {
    companyId: ID!
    employeeCode: String!
    firstName: String!
    lastName: String!
    middleName: String
    email: String!
    phone: String
    dateOfBirth: Date
    gender: Gender
    departmentId: ID!
    designationId: ID!
    reportingManagerId: ID
    employeeType: EmployeeType!
    joinDate: Date!
    personalDetails: PersonalDetailsInput
    professionalDetails: ProfessionalDetailsInput
}

input PaginationInput {
    first: Int
    after: String
    last: Int
    before: String
}

input SortingInput {
    field: EmployeeSortField!
    direction: SortDirection!
}

# Enums
enum Gender {
    MALE
    FEMALE
    OTHER
}

enum MaritalStatus {
    SINGLE
    MARRIED
    DIVORCED
    WIDOWED
}

enum EmployeeType {
    PERMANENT
    CONTRACTUAL
    INTERN
    CONSULTANT
}

enum EmploymentStatus {
    ACTIVE
    INACTIVE
    TERMINATED
    ON_NOTICE
}

enum EmployeeSortField {
    EMPLOYEE_CODE
    FIRST_NAME
    LAST_NAME
    JOIN_DATE
    DEPARTMENT
    DESIGNATION
}

enum SortDirection {
    ASC
    DESC
}

# Mutation Payloads
type CreateEmployeePayload {
    employee: Employee
    errors: [FieldError!]!
    success: Boolean!
}

type FieldError {
    field: String!
    message: String!
    code: String
}

# Custom Directive for Authorization
directive @auth(requires: [String!]!) on FIELD_DEFINITION
```

#### Attendance Schema
```graphql
# Attendance GraphQL Schema
type Query {
    # Attendance Queries
    attendanceRecords(
        filters: AttendanceFiltersInput!,
        pagination: PaginationInput,
        sorting: AttendanceSortingInput
    ): AttendanceConnection!
    
    attendanceRecord(id: ID!): AttendanceRecord
    employeeAttendance(employeeId: ID!, month: String!, year: Int!): [AttendanceRecord!]!
    attendanceSummary(employeeId: ID!, fromDate: Date!, toDate: Date!): AttendanceSummary!
    
    # Shift Queries
    shifts(companyId: ID!): [Shift!]!
    shift(id: ID!): Shift
    employeeShift(employeeId: ID!, date: Date): EmployeeShift
}

type Mutation {
    # Attendance Mutations
    recordCheckIn(input: CheckInInput!): CheckInPayload!
    recordCheckOut(input: CheckOutInput!): CheckOutPayload!
    updateAttendance(id: ID!, input: UpdateAttendanceInput!): UpdateAttendancePayload!
    approveAttendance(ids: [ID!]!, comments: String): ApproveAttendancePayload!
    
    # Shift Mutations
    createShift(input: CreateShiftInput!): CreateShiftPayload!
    updateShift(id: ID!, input: UpdateShiftInput!): UpdateShiftPayload!
    assignEmployeeShift(input: AssignShiftInput!): AssignShiftPayload!
}

type AttendanceRecord {
    id: ID!
    employee: Employee!
    attendanceDate: Date!
    shift: Shift
    
    # Time Records
    checkInTime: DateTime
    checkOutTime: DateTime
    totalHours: Float
    breakHours: Float
    overtimeHours: Float
    
    # Status
    status: AttendanceStatus!
    leaveType: String
    
    # Location and Device
    checkInLocation: Location
    checkOutLocation: Location
    deviceInfo: DeviceInfo
    
    # Approval
    isApproved: Boolean!
    approvedBy: Employee
    approvedAt: DateTime
    comments: String
    
    # System Fields
    createdAt: DateTime!
    updatedAt: DateTime!
}

type Shift {
    id: ID!
    companyId: ID!
    name: String!
    code: String!
    startTime: String! # HH:mm format
    endTime: String!   # HH:mm format
    breakDuration: Int # minutes
    gracePeriod: Int   # minutes
    overtimeRules: JSON
    isFlexible: Boolean!
    isActive: Boolean!
    employees: [Employee!]!
    createdAt: DateTime!
}

type AttendanceSummary {
    employeeId: ID!
    fromDate: Date!
    toDate: Date!
    totalWorkingDays: Int!
    presentDays: Int!
    absentDays: Int!
    halfDays: Int!
    lateComings: Int!
    earlyGoings: Int!
    totalHours: Float!
    overtimeHours: Float!
    averageHoursPerDay: Float!
}

# Connection Types
type AttendanceConnection {
    edges: [AttendanceEdge!]!
    pageInfo: PageInfo!
    totalCount: Int!
}

type AttendanceEdge {
    node: AttendanceRecord!
    cursor: String!
}

# Input Types
input AttendanceFiltersInput {
    employeeIds: [ID!]
    departmentIds: [ID!]
    fromDate: Date!
    toDate: Date!
    status: [AttendanceStatus!]
    isApproved: Boolean
}

input CheckInInput {
    employeeId: ID!
    checkInTime: DateTime!
    location: LocationInput
    deviceInfo: DeviceInfoInput
}

input CheckOutInput {
    attendanceRecordId: ID!
    checkOutTime: DateTime!
    location: LocationInput
    deviceInfo: DeviceInfoInput
}

input LocationInput {
    latitude: Float!
    longitude: Float!
    address: String
}

input DeviceInfoInput {
    deviceId: String!
    deviceType: String!
    ipAddress: String
    userAgent: String
}

# Enums
enum AttendanceStatus {
    PRESENT
    ABSENT
    HALF_DAY
    LATE
    EARLY_OUT
    ON_LEAVE
    HOLIDAY
}

enum AttendanceSortField {
    ATTENDANCE_DATE
    EMPLOYEE_CODE
    CHECK_IN_TIME
    CHECK_OUT_TIME
    TOTAL_HOURS
}

# Mutation Payloads
type CheckInPayload {
    attendanceRecord: AttendanceRecord
    errors: [FieldError!]!
    success: Boolean!
}
```

### GraphQL Resolvers Implementation

#### Employee Resolver
```java
@Component
public class EmployeeResolver implements GraphQLQueryResolver, GraphQLMutationResolver {

    @Autowired
    private EmployeeService employeeService;

    @Autowired
    private EmployeeMapper employeeMapper;

    // Query Resolvers
    public EmployeeConnection employees(
            EmployeeFiltersInput filters,
            PaginationInput pagination,
            SortingInput sorting,
            DataFetchingEnvironment env) {
        
        // Security check
        SecurityContext.requireAnyRole("HR", "ADMIN", "MANAGER");
        
        Page<Employee> employeePage = employeeService.findEmployees(
            employeeMapper.toFilters(filters),
            employeeMapper.toPageable(pagination, sorting)
        );
        
        return EmployeeConnectionMapper.fromPage(employeePage);
    }

    public Employee employee(String id, DataFetchingEnvironment env) {
        SecurityContext.requireAnyRole("HR", "ADMIN", "MANAGER");
        
        return employeeService.findById(UUID.fromString(id))
            .orElseThrow(() -> new EmployeeNotFoundException(id));
    }

    // Mutation Resolvers
    public CreateEmployeePayload createEmployee(
            CreateEmployeeInput input,
            DataFetchingEnvironment env) {
        
        SecurityContext.requireAnyRole("HR", "ADMIN");
        
        try {
            Employee employee = employeeService.createEmployee(
                employeeMapper.toCreateDto(input)
            );
            
            return CreateEmployeePayload.builder()
                .employee(employee)
                .success(true)
                .errors(Collections.emptyList())
                .build();
                
        } catch (ValidationException e) {
            return CreateEmployeePayload.builder()
                .success(false)
                .errors(e.getFieldErrors())
                .build();
        }
    }

    // Field Resolvers
    public DataFetcher<Department> department() {
        return env -> {
            Employee employee = env.getSource();
            if (employee.getDepartmentId() == null) {
                return null;
            }
            return departmentService.findById(employee.getDepartmentId());
        };
    }

    public DataFetcher<List<Employee>> subordinates() {
        return env -> {
            Employee employee = env.getSource();
            return employeeService.findSubordinates(employee.getId());
        };
    }
}
```

#### Service Layer Implementation
```java
@Service
@Transactional
public class EmployeeService {

    @Autowired
    private EmployeeRepository employeeRepository;

    @Autowired
    private DepartmentRepository departmentRepository;

    @Autowired
    private EmployeeValidator employeeValidator;

    @Autowired
    private EventPublisher eventPublisher;

    public Page<Employee> findEmployees(EmployeeFilters filters, Pageable pageable) {
        Specification<Employee> spec = EmployeeSpecifications.withFilters(filters);
        return employeeRepository.findAll(spec, pageable);
    }

    public Optional<Employee> findById(UUID id) {
        return employeeRepository.findById(id);
    }

    public Employee createEmployee(CreateEmployeeDto dto) {
        // Validation
        employeeValidator.validateCreate(dto);
        
        // Check for duplicate employee code
        if (employeeRepository.existsByEmployeeCode(dto.getEmployeeCode())) {
            throw new DuplicateEmployeeCodeException(dto.getEmployeeCode());
        }
        
        // Create employee entity
        Employee employee = Employee.builder()
            .companyId(dto.getCompanyId())
            .employeeCode(dto.getEmployeeCode())
            .firstName(dto.getFirstName())
            .lastName(dto.getLastName())
            .email(dto.getEmail())
            .departmentId(dto.getDepartmentId())
            .designationId(dto.getDesignationId())
            .employeeType(dto.getEmployeeType())
            .employmentStatus(EmploymentStatus.ACTIVE)
            .joinDate(dto.getJoinDate())
            .isActive(true)
            .createdAt(Instant.now())
            .build();
        
        employee = employeeRepository.save(employee);
        
        // Publish event
        eventPublisher.publishEvent(new EmployeeCreatedEvent(employee));
        
        return employee;
    }

    public Employee updateEmployee(UUID id, UpdateEmployeeDto dto) {
        Employee employee = findById(id)
            .orElseThrow(() -> new EmployeeNotFoundException(id));
        
        // Validation
        employeeValidator.validateUpdate(employee, dto);
        
        // Update fields
        if (dto.getFirstName() != null) {
            employee.setFirstName(dto.getFirstName());
        }
        if (dto.getLastName() != null) {
            employee.setLastName(dto.getLastName());
        }
        if (dto.getDepartmentId() != null) {
            employee.setDepartmentId(dto.getDepartmentId());
        }
        // ... other field updates
        
        employee.setUpdatedAt(Instant.now());
        employee = employeeRepository.save(employee);
        
        // Publish event
        eventPublisher.publishEvent(new EmployeeUpdatedEvent(employee));
        
        return employee;
    }
}
```

---

## 8. Microservices Architecture

### Service Design Principles
1. **Domain-Driven Design**: Each service owns a specific business domain
2. **Database per Service**: Independent data storage for each microservice
3. **API-First Design**: Well-defined contracts between services
4. **Resilience Patterns**: Circuit breakers, retry mechanisms, timeouts
5. **Observability**: Distributed tracing, metrics, and logging

### Inter-Service Communication

#### Synchronous Communication (GraphQL Federation)
```java
// Employee Service - Federated Schema
@Component
public class EmployeeFederatedResolver {
    
    @EntityMapping
    public Employee resolveEmployee(Map<String, Object> representation) {
        String id = (String) representation.get("id");
        return employeeService.findById(UUID.fromString(id))
            .orElse(null);
    }
}
```

#### Asynchronous Communication (Event-Driven)
```java
// Event Publishing
@Component
public class EmployeeEventPublisher {
    
    @Autowired
    private ApplicationEventPublisher eventPublisher;
    
    @Autowired
    private KafkaTemplate<String, Object> kafkaTemplate;
    
    public void publishEmployeeCreated(Employee employee) {
        EmployeeCreatedEvent event = EmployeeCreatedEvent.builder()
            .employeeId(employee.getId())
            .employeeCode(employee.getEmployeeCode())
            .companyId(employee.getCompanyId())
            .departmentId(employee.getDepartmentId())
            .timestamp(Instant.now())
            .build();
        
        // Local event
        eventPublisher.publishEvent(event);
        
        // Kafka event for other services
        kafkaTemplate.send("employee-events", event);
    }
}

// Event Listening in Attendance Service
@Component
public class AttendanceEmployeeEventListener {
    
    @KafkaListener(topics = "employee-events")
    public void handleEmployeeCreated(EmployeeCreatedEvent event) {
        // Initialize attendance settings for new employee
        attendanceService.initializeEmployeeAttendance(
            event.getEmployeeId(),
            event.getCompanyId(),
            event.getDepartmentId()
        );
    }
}
```

### API Gateway Configuration
```java
@Configuration
@EnableEurekaClient
public class GatewayConfig {
    
    @Bean
    public RouteLocator customRouteLocator(RouteLocatorBuilder builder) {
        return builder.routes()
            .route("employee-service", r -> r
                .path("/graphql/employee/**")
                .filters(f -> f
                    .stripPrefix(1)
                    .addRequestHeader("Service-Name", "employee-service"))
                .uri("lb://employee-service"))
            
            .route("attendance-service", r -> r
                .path("/graphql/attendance/**")
                .filters(f -> f
                    .stripPrefix(1)
                    .addRequestHeader("Service-Name", "attendance-service"))
                .uri("lb://attendance-service"))
            
            .route("leave-service", r -> r
                .path("/graphql/leave/**")
                .filters(f -> f
                    .stripPrefix(1)
                    .addRequestHeader("Service-Name", "leave-service"))
                .uri("lb://leave-service"))
            
            .build();
    }
    
    @Bean
    public GlobalFilter authenticationFilter() {
        return (exchange, chain) -> {
            String token = extractToken(exchange.getRequest());
            if (isValidToken(token)) {
                return chain.filter(exchange);
            } else {
                return unauthorized(exchange.getResponse());
            }
        };
    }
}
```

---

## 9. Authentication & Authorization

### JWT Token Implementation
```java
@Service
public class JwtTokenService {
    
    @Value("${app.jwt.secret}")
    private String jwtSecret;
    
    @Value("${app.jwt.expiration}")
    private int jwtExpirationMs;
    
    public String generateToken(UserPrincipal userPrincipal) {
        Date expiryDate = new Date(System.currentTimeMillis() + jwtExpirationMs);
        
        return Jwts.builder()
            .setSubject(userPrincipal.getId().toString())
            .claim("email", userPrincipal.getEmail())
            .claim("roles", userPrincipal.getAuthorities())
            .claim("companyId", userPrincipal.getCompanyId())
            .claim("employeeId", userPrincipal.getEmployeeId())
            .setIssuedAt(new Date())
            .setExpiration(expiryDate)
            .signWith(SignatureAlgorithm.HS512, jwtSecret)
            .compact();
    }
    
    public boolean validateToken(String token) {
        try {
            Jwts.parser().setSigningKey(jwtSecret).parseClaimsJws(token);
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            logger.error("Invalid JWT token: {}", e.getMessage());
            return false;
        }
    }
    
    public UUID getUserIdFromToken(String token) {
        Claims claims = Jwts.parser()
            .setSigningKey(jwtSecret)
            .parseClaimsJws(token)
            .getBody();
        
        return UUID.fromString(claims.getSubject());
    }
}
```

### Role-Based Access Control
```java
@Configuration
@EnableWebSecurity
@EnableGlobalMethodSecurity(prePostEnabled = true)
public class SecurityConfig {
    
    @Autowired
    private JwtAuthenticationEntryPoint unauthorizedHandler;
    
    @Bean
    public JwtAuthenticationFilter jwtAuthenticationFilter() {
        return new JwtAuthenticationFilter();
    }
    
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
    
    @Override
    protected void configure(HttpSecurity http) throws Exception {
        http.cors().and().csrf().disable()
            .exceptionHandling().authenticationEntryPoint(unauthorizedHandler).and()
            .sessionManagement().sessionCreationPolicy(SessionCreationPolicy.STATELESS).and()
            .authorizeRequests()
                .antMatchers("/api/auth/**").permitAll()
                .antMatchers("/actuator/**").permitAll()
                .antMatchers(HttpMethod.GET, "/graphql/employee/**").hasAnyRole("HR", "ADMIN", "MANAGER")
                .antMatchers(HttpMethod.POST, "/graphql/employee/**").hasAnyRole("HR", "ADMIN")
                .antMatchers("/graphql/payroll/**").hasAnyRole("PAYROLL", "ADMIN")
                .anyRequest().authenticated();
        
        http.addFilterBefore(jwtAuthenticationFilter(), UsernamePasswordAuthenticationFilter.class);
    }
}

// Method-level security
@Service
public class PayrollService {
    
    @PreAuthorize("hasRole('PAYROLL') or hasRole('ADMIN')")
    public SalaryDetails getSalaryDetails(UUID employeeId) {
        return payrollRepository.findSalaryDetailsByEmployeeId(employeeId);
    }
    
    @PreAuthorize("hasRole('ADMIN') or (#employeeId == authentication.principal.employeeId)")
    public PaySlip getPaySlip(UUID employeeId, String month, int year) {
        return payrollService.generatePaySlip(employeeId, month, year);
    }
}
```

### GraphQL Security
```java
@Component
public class GraphQLSecurityAspect {
    
    @Around("@annotation(secured)")
    public Object checkSecurity(ProceedingJoinPoint joinPoint, Secured secured) throws Throwable {
        String[] requiredRoles = secured.value();
        
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new AuthenticationException("Authentication required");
        }
        
        UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
        boolean hasRequiredRole = Arrays.stream(requiredRoles)
            .anyMatch(role -> userPrincipal.getAuthorities().stream()
                .anyMatch(authority -> authority.getAuthority().equals("ROLE_" + role)));
        
        if (!hasRequiredRole) {
            throw new AccessDeniedException("Insufficient privileges");
        }
        
        return joinPoint.proceed();
    }
}

// Custom GraphQL Directive
@GraphQLDirective(name = "auth", description = "Requires authentication and specific roles")
public class AuthDirective implements SchemaDirectiveWiring {
    
    @Override
    public GraphQLFieldDefinition onField(SchemaDirectiveWiringEnvironment<GraphQLFieldDefinition> env) {
        GraphQLFieldDefinition field = env.getElement();
        List<String> requiredRoles = env.getDirective().getArgument("requires").getValue();
        
        DataFetcher<?> originalDataFetcher = env.getCodeRegistry().getDataFetcher(env.getFieldsContainer(), field);
        
        DataFetcher<?> securedDataFetcher = (fetchingEnv) -> {
            SecurityContext context = fetchingEnv.getContext();
            if (!context.hasAnyRole(requiredRoles)) {
                throw new GraphQLException("Access denied");
            }
            return originalDataFetcher.get(fetchingEnv);
        };
        
        env.getCodeRegistry().dataFetcher(env.getFieldsContainer(), field, securedDataFetcher);
        return field;
    }
}
```

---

## 10. Data Access Layer

### JPA Repository Layer
```java
@Repository
public interface EmployeeRepository extends JpaRepository<Employee, UUID>, JpaSpecificationExecutor<Employee> {
    
    Optional<Employee> findByEmployeeCode(String employeeCode);
    
    boolean existsByEmployeeCode(String employeeCode);
    
    boolean existsByEmail(String email);
    
    List<Employee> findByDepartmentIdAndIsActiveTrue(UUID departmentId);
    
    List<Employee> findByReportingManagerId(UUID managerId);
    
    @Query("SELECT e FROM Employee e WHERE e.companyId = :companyId AND " +
           "(:search IS NULL OR LOWER(CONCAT(e.firstName, ' ', e.lastName)) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(e.employeeCode) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Employee> findByCompanyIdWithSearch(@Param("companyId") UUID companyId, 
                                           @Param("search") String search, 
                                           Pageable pageable);
    
    @Modifying
    @Query("UPDATE Employee e SET e.isActive = false, e.terminationDate = :terminationDate " +
           "WHERE e.id = :employeeId")
    int deactivateEmployee(@Param("employeeId") UUID employeeId, 
                          @Param("terminationDate") LocalDate terminationDate);
}
```

### Specification Pattern for Dynamic Queries
```java
public class EmployeeSpecifications {
    
    public static Specification<Employee> withFilters(EmployeeFilters filters) {
        return Specification.where(isActive())
            .and(hasCompanyId(filters.getCompanyId()))
            .and(hasSearch(filters.getSearch()))
            .and(hasDepartmentIds(filters.getDepartmentIds()))
            .and(hasDesignationIds(filters.getDesignationIds()))
            .and(hasEmploymentStatus(filters.getEmploymentStatus()))
            .and(hasEmployeeType(filters.getEmployeeType()))
            .and(hasJoinDateRange(filters.getJoinDateFrom(), filters.getJoinDateTo()));
    }
    
    private static Specification<Employee> isActive() {
        return (root, query, cb) -> cb.equal(root.get("isActive"), true);
    }
    
    private static Specification<Employee> hasCompanyId(UUID companyId) {
        return (root, query, cb) -> companyId == null ? 
            cb.conjunction() : cb.equal(root.get("companyId"), companyId);
    }
    
    private static Specification<Employee> hasSearch(String search) {
        return (root, query, cb) -> {
            if (search == null || search.trim().isEmpty()) {
                return cb.conjunction();
            }
            
            String likePattern = "%" + search.toLowerCase() + "%";
            return cb.or(
                cb.like(cb.lower(cb.concat(root.get("firstName"), 
                    cb.concat(" ", root.get("lastName")))), likePattern),
                cb.like(cb.lower(root.get("employeeCode")), likePattern),
                cb.like(cb.lower(root.get("email")), likePattern)
            );
        };
    }
    
    private static Specification<Employee> hasDepartmentIds(List<UUID> departmentIds) {
        return (root, query, cb) -> {
            if (departmentIds == null || departmentIds.isEmpty()) {
                return cb.conjunction();
            }
            return root.get("departmentId").in(departmentIds);
        };
    }
    
    private static Specification<Employee> hasJoinDateRange(LocalDate from, LocalDate to) {
        return (root, query, cb) -> {
            if (from == null && to == null) {
                return cb.conjunction();
            }
            
            if (from != null && to != null) {
                return cb.between(root.get("joinDate"), from, to);
            } else if (from != null) {
                return cb.greaterThanOrEqualTo(root.get("joinDate"), from);
            } else {
                return cb.lessThanOrEqualTo(root.get("joinDate"), to);
            }
        };
    }
}
```

### Database Connection Configuration
```yaml
# application.yml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/nexus
    username: ${DB_USERNAME:nexus}
    password: ${DB_PASSWORD:password}
    driver-class-name: org.postgresql.Driver
    hikari:
      maximum-pool-size: 20
      minimum-idle: 5
      idle-timeout: 300000
      connection-timeout: 20000
      leak-detection-threshold: 60000
  
  jpa:
    hibernate:
      ddl-auto: validate
      naming:
        physical-strategy: org.hibernate.boot.model.naming.SnakeCasePhysicalNamingStrategy
    properties:
      hibernate:
        dialect: org.hibernate.dialect.PostgreSQLDialect
        format_sql: true
        use_sql_comments: true
        jdbc:
          batch_size: 25
        order_inserts: true
        order_updates: true
    show-sql: false
  
  flyway:
    enabled: true
    locations: classpath:db/migration
    baseline-on-migrate: true
    validate-on-migrate: true

# Redis Configuration
  redis:
    host: ${REDIS_HOST:localhost}
    port: ${REDIS_PORT:6379}
    password: ${REDIS_PASSWORD:}
    timeout: 2000ms
    lettuce:
      pool:
        max-active: 8
        max-idle: 8
        min-idle: 0
```

### Caching Strategy
```java
@Configuration
@EnableCaching
public class CacheConfig {
    
    @Bean
    public CacheManager cacheManager(RedisConnectionFactory connectionFactory) {
        RedisCacheConfiguration config = RedisCacheConfiguration.defaultCacheConfig()
            .entryTtl(Duration.ofMinutes(10))
            .serializeKeysWith(RedisSerializationContext.SerializationPair
                .fromSerializer(new StringRedisSerializer()))
            .serializeValuesWith(RedisSerializationContext.SerializationPair
                .fromSerializer(new GenericJackson2JsonRedisSerializer()));
        
        return RedisCacheManager.builder(connectionFactory)
            .cacheDefaults(config)
            .transactionAware()
            .build();
    }
}

@Service
public class EmployeeService {
    
    @Cacheable(value = "employees", key = "#id")
    public Optional<Employee> findById(UUID id) {
        return employeeRepository.findById(id);
    }
    
    @Cacheable(value = "employee-department", key = "#employeeId")
    public Department getEmployeeDepartment(UUID employeeId) {
        Employee employee = findById(employeeId).orElse(null);
        if (employee == null || employee.getDepartmentId() == null) {
            return null;
        }
        return departmentService.findById(employee.getDepartmentId());
    }
    
    @CacheEvict(value = {"employees", "employee-department"}, key = "#employee.id")
    public Employee updateEmployee(Employee employee) {
        return employeeRepository.save(employee);
    }
}
```

---

## 11. Business Logic Layer

### Service Layer Architecture
```java
@Service
@Transactional
@Validated
public class AttendanceService {
    
    @Autowired
    private AttendanceRepository attendanceRepository;
    
    @Autowired
    private EmployeeService employeeService;
    
    @Autowired
    private ShiftService shiftService;
    
    @Autowired
    private AttendanceRuleEngine ruleEngine;
    
    @Autowired
    private NotificationService notificationService;
    
    @Autowired
    private AuditService auditService;
    
    public AttendanceRecord recordCheckIn(@Valid CheckInRequest request) {
        // Validation
        Employee employee = employeeService.findById(request.getEmployeeId())
            .orElseThrow(() -> new EmployeeNotFoundException(request.getEmployeeId()));
        
        LocalDate today = LocalDate.now();
        
        // Check for existing attendance record
        Optional<AttendanceRecord> existingRecord = 
            attendanceRepository.findByEmployeeIdAndDate(request.getEmployeeId(), today);
        
        if (existingRecord.isPresent() && existingRecord.get().getCheckInTime() != null) {
            throw new DuplicateCheckInException("Employee already checked in today");
        }
        
        // Get employee shift
        EmployeeShift employeeShift = shiftService.getEmployeeShift(request.getEmployeeId(), today);
        
        // Create or update attendance record
        AttendanceRecord record = existingRecord.orElse(AttendanceRecord.builder()
            .employeeId(request.getEmployeeId())
            .attendanceDate(today)
            .shiftId(employeeShift != null ? employeeShift.getShiftId() : null)
            .status(AttendanceStatus.PRESENT)
            .build());
        
        record.setCheckInTime(request.getCheckInTime());
        record.setCheckInLocation(request.getLocation());
        record.setDeviceInfo(request.getDeviceInfo());
        
        // Apply business rules
        AttendanceRuleResult ruleResult = ruleEngine.evaluateCheckIn(record, employeeShift);
        record.setStatus(ruleResult.getStatus());
        
        record = attendanceRepository.save(record);
        
        // Send notifications if late
        if (ruleResult.getStatus() == AttendanceStatus.LATE) {
            notificationService.sendLateArrivalNotification(employee, record);
        }
        
        // Audit logging
        auditService.logAttendanceEvent(AuditEvent.CHECKIN, employee.getId(), record.getId());
        
        return record;
    }
    
    public AttendanceRecord recordCheckOut(@Valid CheckOutRequest request) {
        AttendanceRecord record = attendanceRepository.findById(request.getAttendanceRecordId())
            .orElseThrow(() -> new AttendanceRecordNotFoundException(request.getAttendanceRecordId()));
        
        if (record.getCheckInTime() == null) {
            throw new InvalidCheckOutException("Cannot check out without checking in");
        }
        
        if (record.getCheckOutTime() != null) {
            throw new DuplicateCheckOutException("Employee already checked out");
        }
        
        record.setCheckOutTime(request.getCheckOutTime());
        record.setCheckOutLocation(request.getLocation());
        
        // Calculate working hours
        Duration workDuration = Duration.between(record.getCheckInTime(), record.getCheckOutTime());
        record.setTotalHours(workDuration.toHours() + (workDuration.toMinutesPart() / 60.0));
        
        // Apply business rules for check out
        EmployeeShift employeeShift = shiftService.getEmployeeShift(
            record.getEmployeeId(), record.getAttendanceDate());
        
        AttendanceRuleResult ruleResult = ruleEngine.evaluateCheckOut(record, employeeShift);
        record.setStatus(ruleResult.getStatus());
        record.setOvertimeHours(ruleResult.getOvertimeHours());
        
        record = attendanceRepository.save(record);
        
        // Audit logging
        auditService.logAttendanceEvent(AuditEvent.CHECKOUT, record.getEmployeeId(), record.getId());
        
        return record;
    }
    
    public AttendanceSummary generateSummary(UUID employeeId, LocalDate fromDate, LocalDate toDate) {
        List<AttendanceRecord> records = attendanceRepository
            .findByEmployeeIdAndDateRange(employeeId, fromDate, toDate);
        
        return AttendanceSummaryCalculator.calculate(records, fromDate, toDate);
    }
}
```

### Business Rules Engine
```java
@Component
public class AttendanceRuleEngine {
    
    public AttendanceRuleResult evaluateCheckIn(AttendanceRecord record, EmployeeShift employeeShift) {
        AttendanceRuleResult result = new AttendanceRuleResult();
        
        if (employeeShift == null) {
            result.setStatus(AttendanceStatus.PRESENT);
            return result;
        }
        
        Shift shift = employeeShift.getShift();
        LocalTime checkInTime = record.getCheckInTime().toLocalTime();
        LocalTime shiftStartTime = shift.getStartTime();
        LocalTime gracePeriodEnd = shiftStartTime.plusMinutes(shift.getGracePeriod());
        
        if (checkInTime.isAfter(gracePeriodEnd)) {
            result.setStatus(AttendanceStatus.LATE);
            result.setLateMinutes(Duration.between(shiftStartTime, checkInTime).toMinutes());
        } else {
            result.setStatus(AttendanceStatus.PRESENT);
        }
        
        return result;
    }
    
    public AttendanceRuleResult evaluateCheckOut(AttendanceRecord record, EmployeeShift employeeShift) {
        AttendanceRuleResult result = new AttendanceRuleResult();
        
        if (employeeShift == null) {
            result.setStatus(record.getStatus()); // Keep existing status
            return result;
        }
        
        Shift shift = employeeShift.getShift();
        LocalTime checkOutTime = record.getCheckOutTime().toLocalTime();
        LocalTime shiftEndTime = shift.getEndTime();
        
        // Check for early departure
        if (checkOutTime.isBefore(shiftEndTime.minusMinutes(shift.getGracePeriod()))) {
            result.setStatus(AttendanceStatus.EARLY_OUT);
        }
        
        // Calculate overtime
        if (checkOutTime.isAfter(shiftEndTime)) {
            long overtimeMinutes = Duration.between(shiftEndTime, checkOutTime).toMinutes();
            
            // Apply overtime rules from shift configuration
            OvertimeRules overtimeRules = shift.getOvertimeRules();
            if (overtimeRules != null && overtimeMinutes >= overtimeRules.getMinimumMinutes()) {
                result.setOvertimeHours(overtimeMinutes / 60.0);
            }
        }
        
        return result;
    }
}

@Data
@Builder
public class AttendanceRuleResult {
    private AttendanceStatus status;
    private long lateMinutes;
    private long earlyDepartureMinutes;
    private Double overtimeHours;
    private List<String> violations;
    private List<String> notifications;
}
```

### Validation Layer
```java
@Component
public class EmployeeValidator {
    
    @Autowired
    private EmployeeRepository employeeRepository;
    
    @Autowired
    private DepartmentRepository departmentRepository;
    
    public void validateCreate(CreateEmployeeDto dto) {
        List<ValidationError> errors = new ArrayList<>();
        
        // Basic field validation
        if (StringUtils.isBlank(dto.getFirstName())) {
            errors.add(new ValidationError("firstName", "First name is required"));
        }
        
        if (StringUtils.isBlank(dto.getLastName())) {
            errors.add(new ValidationError("lastName", "Last name is required"));
        }
        
        // Email validation
        if (!EmailValidator.getInstance().isValid(dto.getEmail())) {
            errors.add(new ValidationError("email", "Invalid email format"));
        }
        
        if (employeeRepository.existsByEmail(dto.getEmail())) {
            errors.add(new ValidationError("email", "Email already exists"));
        }
        
        // Employee code validation
        if (!isValidEmployeeCode(dto.getEmployeeCode())) {
            errors.add(new ValidationError("employeeCode", "Invalid employee code format"));
        }
        
        if (employeeRepository.existsByEmployeeCode(dto.getEmployeeCode())) {
            errors.add(new ValidationError("employeeCode", "Employee code already exists"));
        }
        
        // Department validation
        if (dto.getDepartmentId() != null && 
            !departmentRepository.existsById(dto.getDepartmentId())) {
            errors.add(new ValidationError("departmentId", "Invalid department"));
        }
        
        // Join date validation
        if (dto.getJoinDate() != null && dto.getJoinDate().isAfter(LocalDate.now())) {
            errors.add(new ValidationError("joinDate", "Join date cannot be in the future"));
        }
        
        if (!errors.isEmpty()) {
            throw new ValidationException(errors);
        }
    }
    
    private boolean isValidEmployeeCode(String employeeCode) {
        // Format: EMP followed by 4 digits
        return employeeCode != null && employeeCode.matches("^EMP\\d{4}$");
    }
}
```

---

## 12. Integration Layer

### External System Integration
```java
@Component
public class BiometricIntegrationService {
    
    @Autowired
    private RestTemplate restTemplate;
    
    @Autowired
    private AttendanceService attendanceService;
    
    @Value("${biometric.device.api.url}")
    private String biometricApiUrl;
    
    @Scheduled(fixedRate = 30000) // Every 30 seconds
    public void syncBiometricData() {
        try {
            List<BiometricDevice> devices = getActiveDevices();
            
            for (BiometricDevice device : devices) {
                List<BiometricAttendanceLog> logs = fetchAttendanceLogs(device);
                processAttendanceLogs(logs);
            }
        } catch (Exception e) {
            logger.error("Error syncing biometric data", e);
        }
    }
    
    private List<BiometricAttendanceLog> fetchAttendanceLogs(BiometricDevice device) {
        String url = biometricApiUrl + "/devices/" + device.getDeviceId() + "/attendance";
        
        HttpHeaders headers = new HttpHeaders();
        headers.set("Authorization", "Bearer " + device.getApiToken());
        
        HttpEntity<String> entity = new HttpEntity<>(headers);
        
        ResponseEntity<BiometricAttendanceResponse> response = restTemplate.exchange(
            url, HttpMethod.GET, entity, BiometricAttendanceResponse.class);
        
        return response.getBody().getLogs();
    }
    
    private void processAttendanceLogs(List<BiometricAttendanceLog> logs) {
        for (BiometricAttendanceLog log : logs) {
            try {
                // Map biometric log to attendance record
                Employee employee = employeeService.findByBiometricId(log.getEmployeeId());
                if (employee == null) {
                    logger.warn("Employee not found for biometric ID: {}", log.getEmployeeId());
                    continue;
                }
                
                AttendanceRecord record = mapBiometricLogToAttendance(log, employee);
                attendanceService.recordAttendanceFromBiometric(record);
                
                // Mark log as processed
                markLogAsProcessed(log);
                
            } catch (Exception e) {
                logger.error("Error processing biometric log: {}", log, e);
            }
        }
    }
}
```

### Email/SMS Notification Integration
```java
@Service
public class NotificationService {
    
    @Autowired
    private EmailService emailService;
    
    @Autowired
    private SmsService smsService;
    
    @Autowired
    private NotificationTemplateService templateService;
    
    @Async("notificationExecutor")
    public void sendLeaveApplicationNotification(LeaveApplication application) {
        Employee employee = employeeService.findById(application.getEmployeeId()).orElse(null);
        Employee approver = employeeService.findById(application.getCurrentApproverId()).orElse(null);
        
        if (employee == null || approver == null) {
            return;
        }
        
        // Email notification to approver
        NotificationTemplate template = templateService.getTemplate("LEAVE_APPLICATION_APPROVAL");
        
        Map<String, Object> variables = Map.of(
            "employeeName", employee.getFullName(),
            "leaveType", application.getLeaveType().getName(),
            "fromDate", application.getFromDate(),
            "toDate", application.getToDate(),
            "reason", application.getReason(),
            "approvalUrl", generateApprovalUrl(application.getId())
        );
        
        String emailContent = templateService.processTemplate(template.getEmailTemplate(), variables);
        
        emailService.sendEmail(EmailRequest.builder()
            .to(approver.getEmail())
            .subject("Leave Application Approval Required")
            .content(emailContent)
            .contentType("text/html")
            .build());
        
        // SMS notification if enabled
        if (approver.getNotificationPreferences().isSmsEnabled()) {
            String smsContent = templateService.processTemplate(template.getSmsTemplate(), variables);
            
            smsService.sendSms(SmsRequest.builder()
                .to(approver.getPhone())
                .message(smsContent)
                .build());
        }
    }
    
    @Async("notificationExecutor")
    public void sendPayrollGenerationNotification(UUID companyId, String month, int year) {
        List<Employee> hrEmployees = employeeService.findByRoles(companyId, List.of("HR", "PAYROLL"));
        
        NotificationTemplate template = templateService.getTemplate("PAYROLL_GENERATION_COMPLETE");
        
        Map<String, Object> variables = Map.of(
            "month", month,
            "year", year,
            "payrollUrl", generatePayrollUrl(companyId, month, year)
        );
        
        for (Employee hrEmployee : hrEmployees) {
            String emailContent = templateService.processTemplate(template.getEmailTemplate(), variables);
            
            emailService.sendEmail(EmailRequest.builder()
                .to(hrEmployee.getEmail())
                .subject(String.format("Payroll Generated for %s %d", month, year))
                .content(emailContent)
                .contentType("text/html")
                .build());
        }
    }
}

@Configuration
@EnableAsync
public class AsyncConfig {
    
    @Bean("notificationExecutor")
    public TaskExecutor notificationExecutor() {
        ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();
        executor.setCorePoolSize(5);
        executor.setMaxPoolSize(10);
        executor.setQueueCapacity(100);
        executor.setThreadNamePrefix("notification-");
        executor.initialize();
        return executor;
    }
}
```

### Report Generation Service
```java
@Service
public class ReportGenerationService {
    
    @Autowired
    private ReportRepository reportRepository;
    
    @Autowired
    private JasperReportsService jasperService;
    
    @Autowired
    private ExcelReportService excelService;
    
    @Autowired
    private S3Service s3Service;
    
    @Async("reportExecutor")
    public CompletableFuture<ReportResult> generateAttendanceReport(AttendanceReportRequest request) {
        try {
            // Validate request
            validateReportRequest(request);
            
            // Fetch data
            List<AttendanceReportData> data = fetchAttendanceData(request);
            
            // Generate report based on format
            byte[] reportBytes;
            String fileName;
            String contentType;
            
            switch (request.getFormat()) {
                case PDF:
                    reportBytes = jasperService.generatePdfReport("attendance-summary", data, request.getParameters());
                    fileName = String.format("attendance-report-%s.pdf", LocalDate.now());
                    contentType = "application/pdf";
                    break;
                    
                case EXCEL:
                    reportBytes = excelService.generateExcelReport(data, request.getParameters());
                    fileName = String.format("attendance-report-%s.xlsx", LocalDate.now());
                    contentType = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
                    break;
                    
                default:
                    throw new UnsupportedReportFormatException(request.getFormat());
            }
            
            // Upload to cloud storage
            String fileUrl = s3Service.uploadFile(reportBytes, fileName, contentType);
            
            // Save report metadata
            Report report = Report.builder()
                .name(request.getReportName())
                .type(ReportType.ATTENDANCE)
                .format(request.getFormat())
                .parameters(request.getParameters())
                .fileUrl(fileUrl)
                .generatedBy(request.getGeneratedBy())
                .generatedAt(Instant.now())
                .status(ReportStatus.COMPLETED)
                .build();
            
            report = reportRepository.save(report);
            
            // Send notification
            notificationService.sendReportGenerationNotification(request.getGeneratedBy(), report);
            
            return CompletableFuture.completedFuture(ReportResult.builder()
                .reportId(report.getId())
                .fileUrl(fileUrl)
                .status(ReportStatus.COMPLETED)
                .build());
                
        } catch (Exception e) {
            logger.error("Error generating attendance report", e);
            return CompletableFuture.completedFuture(ReportResult.builder()
                .status(ReportStatus.FAILED)
                .error(e.getMessage())
                .build());
        }
    }
}
```

---

## 13. Configuration Management

### Application Configuration
```yaml
# application.yml
server:
  port: ${SERVER_PORT:8080}
  servlet:
    context-path: /api/v1

spring:
  application:
    name: nexus-backend
  
  profiles:
    active: ${SPRING_PROFILES_ACTIVE:dev}
  
  datasource:
    url: jdbc:postgresql://${DB_HOST:localhost}:${DB_PORT:5432}/${DB_NAME:nexus}
    username: ${DB_USERNAME:nexus}
    password: ${DB_PASSWORD:password}
    driver-class-name: org.postgresql.Driver
    hikari:
      maximum-pool-size: ${DB_POOL_SIZE:20}
      minimum-idle: 5
      idle-timeout: 300000
      connection-timeout: 20000
      leak-detection-threshold: 60000
  
  jpa:
    hibernate:
      ddl-auto: validate
      naming:
        physical-strategy: org.hibernate.boot.model.naming.SnakeCasePhysicalNamingStrategy
    properties:
      hibernate:
        dialect: org.hibernate.dialect.PostgreSQLDialect
        format_sql: ${LOG_SQL:false}
        use_sql_comments: true
        jdbc:
          batch_size: 25
        order_inserts: true
        order_updates: true
    show-sql: ${LOG_SQL:false}
  
  redis:
    host: ${REDIS_HOST:localhost}
    port: ${REDIS_PORT:6379}
    password: ${REDIS_PASSWORD:}
    timeout: 2000ms
    lettuce:
      pool:
        max-active: 8
        max-idle: 8
        min-idle: 0

# GraphQL Configuration
graphql:
  servlet:
    mapping: /graphql
    enabled: true
  tools:
    schema-location-pattern: "**/*.graphqls"
  playground:
    enabled: ${GRAPHQL_PLAYGROUND_ENABLED:true}

# Application specific configuration
app:
  jwt:
    secret: ${JWT_SECRET:mySecretKey}
    expiration: ${JWT_EXPIRATION:86400000} # 24 hours
  
  cors:
    allowed-origins: ${CORS_ALLOWED_ORIGINS:http://localhost:3000,http://localhost:4200}
    allowed-methods: GET,POST,PUT,DELETE,OPTIONS
    allowed-headers: "*"
    allow-credentials: true
  
  file-upload:
    max-size: ${MAX_FILE_SIZE:10MB}
    allowed-types: ${ALLOWED_FILE_TYPES:jpg,jpeg,png,pdf,doc,docx}
  
  notification:
    email:
      enabled: ${EMAIL_ENABLED:true}
      smtp-host: ${SMTP_HOST:smtp.gmail.com}
      smtp-port: ${SMTP_PORT:587}
      username: ${SMTP_USERNAME}
      password: ${SMTP_PASSWORD}
      from: ${EMAIL_FROM:noreply@nexus.com}
    
    sms:
      enabled: ${SMS_ENABLED:false}
      provider: ${SMS_PROVIDER:twilio}
      api-key: ${SMS_API_KEY}
      from: ${SMS_FROM}

# Actuator Configuration
management:
  endpoints:
    web:
      exposure:
        include: health,info,metrics,prometheus
  endpoint:
    health:
      show-details: always
  metrics:
    export:
      prometheus:
        enabled: true

# Logging Configuration
logging:
  level:
    com.nexus: ${LOG_LEVEL:INFO}
    org.springframework.security: DEBUG
    org.hibernate.SQL: ${LOG_SQL:false}
    org.hibernate.type.descriptor.sql.BasicBinder: ${LOG_SQL:false}
  pattern:
    console: "%d{yyyy-MM-dd HH:mm:ss} - %msg%n"
    file: "%d{yyyy-MM-dd HH:mm:ss} [%thread] %-5level %logger{36} - %msg%n"
```

### Environment-Specific Configurations

#### Development Configuration
```yaml
# application-dev.yml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/nexus_dev
  
  jpa:
    hibernate:
      ddl-auto: update
    show-sql: true
  
  h2:
    console:
      enabled: true

graphql:
  playground:
    enabled: true

logging:
  level:
    com.nexus: DEBUG
    org.springframework.security: DEBUG
```

#### Production Configuration
```yaml
# application-prod.yml
spring:
  datasource:
    hikari:
      maximum-pool-size: 50
  
  jpa:
    hibernate:
      ddl-auto: validate
    show-sql: false

graphql:
  playground:
    enabled: false

management:
  endpoints:
    web:
      exposure:
        include: health,metrics,prometheus

logging:
  level:
    com.nexus: WARN
    org.springframework.security: WARN
  file:
    name: /var/log/nexus/application.log
```

---

## 14. Performance Requirements

### Performance Targets
- **API Response Time**: < 200ms for 95% of requests
- **Database Query Time**: < 100ms for complex queries
- **GraphQL Query Time**: < 500ms for nested queries
- **Throughput**: 1000+ requests per second
- **Memory Usage**: < 2GB per service instance
- **CPU Usage**: < 70% under normal load

### Optimization Strategies

#### Database Optimization
```java
@Entity
@Table(name = "employees", indexes = {
    @Index(name = "idx_employee_company", columnList = "company_id"),
    @Index(name = "idx_employee_department", columnList = "department_id"),
    @Index(name = "idx_employee_status", columnList = "employment_status"),
    @Index(name = "idx_employee_join_date", columnList = "join_date")
})
public class Employee {
    // Entity definition
}

// Query optimization with native queries
@Repository
public class AttendanceRepositoryImpl {
    
    @PersistenceContext
    private EntityManager entityManager;
    
    public Page<AttendanceRecord> findAttendanceWithOptimization(
            AttendanceFilters filters, Pageable pageable) {
        
        String sql = """
            SELECT a.*, e.first_name, e.last_name, d.name as department_name
            FROM attendance_records a
            JOIN employees e ON a.employee_id = e.id
            LEFT JOIN departments d ON e.department_id = d.id
            WHERE a.attendance_date BETWEEN :fromDate AND :toDate
            AND (:employeeIds IS NULL OR e.id = ANY(:employeeIds))
            ORDER BY a.attendance_date DESC, e.first_name
            """;
        
        Query query = entityManager.createNativeQuery(sql, AttendanceRecord.class);
        query.setParameter("fromDate", filters.getFromDate());
        query.setParameter("toDate", filters.getToDate());
        query.setParameter("employeeIds", filters.getEmployeeIds());
        
        return PageableExecutionUtils.getPage(
            query.getResultList(), pageable, () -> getTotalCount(filters));
    }
}
```

#### Caching Implementation
```java
@Service
public class EmployeeService {
    
    // Cache frequently accessed data
    @Cacheable(value = "employees", key = "#id", unless = "#result == null")
    public Optional<Employee> findById(UUID id) {
        return employeeRepository.findById(id);
    }
    
    // Cache expensive calculations
    @Cacheable(value = "employee-hierarchy", key = "#managerId")
    public List<Employee> getHierarchy(UUID managerId) {
        return buildHierarchy(managerId);
    }
    
    // Batch loading to reduce N+1 queries
    @Cacheable(value = "departments-batch", key = "#departmentIds")
    public Map<UUID, Department> getDepartmentsBatch(Set<UUID> departmentIds) {
        List<Department> departments = departmentRepository.findAllById(departmentIds);
        return departments.stream()
            .collect(Collectors.toMap(Department::getId, Function.identity()));
    }
}
```

#### Connection Pooling & Thread Management
```java
@Configuration
public class PerformanceConfig {
    
    @Bean
    @Primary
    public DataSource dataSource() {
        HikariConfig config = new HikariConfig();
        config.setJdbcUrl(jdbcUrl);
        config.setUsername(username);
        config.setPassword(password);
        
        // Performance tuning
        config.setMaximumPoolSize(50);
        config.setMinimumIdle(10);
        config.setConnectionTimeout(30000);
        config.setIdleTimeout(600000);
        config.setMaxLifetime(1800000);
        config.setLeakDetectionThreshold(60000);
        
        // PreparedStatement cache
        config.addDataSourceProperty("cachePrepStmts", "true");
        config.addDataSourceProperty("prepStmtCacheSize", "250");
        config.addDataSourceProperty("prepStmtCacheSqlLimit", "2048");
        
        return new HikariDataSource(config);
    }
    
    @Bean("taskExecutor")
    public TaskExecutor taskExecutor() {
        ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();
        executor.setCorePoolSize(20);
        executor.setMaxPoolSize(50);
        executor.setQueueCapacity(100);
        executor.setThreadNamePrefix("nexus-task-");
        executor.setRejectedExecutionHandler(new ThreadPoolExecutor.CallerRunsPolicy());
        executor.initialize();
        return executor;
    }
}
```

#### GraphQL Performance
```java
@Component
public class GraphQLPerformanceAspect {
    
    private final MeterRegistry meterRegistry;
    
    @Around("@annotation(com.nexus.graphql.Timed)")
    public Object timeGraphQLMethod(ProceedingJoinPoint joinPoint) throws Throwable {
        Timer.Sample sample = Timer.start(meterRegistry);
        
        try {
            return joinPoint.proceed();
        } finally {
            sample.stop(Timer.builder("graphql.resolver.duration")
                .tag("method", joinPoint.getSignature().getName())
                .register(meterRegistry));
        }
    }
}

// DataLoader for batch loading
@Component
public class EmployeeDataLoader {
    
    @Autowired
    private EmployeeService employeeService;
    
    public DataLoader<UUID, Employee> createDataLoader() {
        return DataLoader.newMappedDataLoader((Set<UUID> employeeIds) -> {
            List<Employee> employees = employeeService.findAllById(employeeIds);
            return employees.stream()
                .collect(Collectors.toMap(Employee::getId, Function.identity()));
        });
    }
}
```

---

## 15. Testing Strategy

### Testing Pyramid
1. **Unit Tests (70%)**: Service layer, utilities, business logic
2. **Integration Tests (20%)**: Repository layer, external integrations
3. **End-to-End Tests (10%)**: GraphQL API, complete workflows

### Unit Testing
```java
@ExtendWith(MockitoExtension.class)
class EmployeeServiceTest {
    
    @Mock
    private EmployeeRepository employeeRepository;
    
    @Mock
    private DepartmentRepository departmentRepository;
    
    @Mock
    private EmployeeValidator employeeValidator;
    
    @Mock
    private ApplicationEventPublisher eventPublisher;
    
    @InjectMocks
    private EmployeeService employeeService;
    
    @Test
    void createEmployee_WithValidData_ShouldCreateEmployee() {
        // Given
        CreateEmployeeDto dto = CreateEmployeeDto.builder()
            .companyId(UUID.randomUUID())
            .employeeCode("EMP0001")
            .firstName("John")
            .lastName("Doe")
            .email("john.doe@company.com")
            .departmentId(UUID.randomUUID())
            .employeeType(EmployeeType.PERMANENT)
            .joinDate(LocalDate.now())
            .build();
        
        Employee savedEmployee = Employee.builder()
            .id(UUID.randomUUID())
            .employeeCode(dto.getEmployeeCode())
            .firstName(dto.getFirstName())
            .lastName(dto.getLastName())
            .email(dto.getEmail())
            .build();
        
        when(employeeRepository.existsByEmployeeCode(dto.getEmployeeCode())).thenReturn(false);
        when(employeeRepository.save(any(Employee.class))).thenReturn(savedEmployee);
        
        // When
        Employee result = employeeService.createEmployee(dto);
        
        // Then
        assertThat(result).isNotNull();
        assertThat(result.getEmployeeCode()).isEqualTo(dto.getEmployeeCode());
        assertThat(result.getFirstName()).isEqualTo(dto.getFirstName());
        
        verify(employeeValidator).validateCreate(dto);
        verify(employeeRepository).save(any(Employee.class));
        verify(eventPublisher).publishEvent(any(EmployeeCreatedEvent.class));
    }
    
    @Test
    void createEmployee_WithDuplicateEmployeeCode_ShouldThrowException() {
        // Given
        CreateEmployeeDto dto = CreateEmployeeDto.builder()
            .employeeCode("EMP0001")
            .build();
        
        when(employeeRepository.existsByEmployeeCode(dto.getEmployeeCode())).thenReturn(true);
        
        // When & Then
        assertThatThrownBy(() -> employeeService.createEmployee(dto))
            .isInstanceOf(DuplicateEmployeeCodeException.class)
            .hasMessage("Employee code already exists: EMP0001");
        
        verify(employeeRepository, never()).save(any(Employee.class));
    }
}
```

### Integration Testing
```java
@SpringBootTest
@TestPropertySource(properties = {
    "spring.datasource.url=jdbc:h2:mem:testdb",
    "spring.jpa.hibernate.ddl-auto=create-drop"
})
@Transactional
class EmployeeRepositoryIntegrationTest {
    
    @Autowired
    private TestEntityManager entityManager;
    
    @Autowired
    private EmployeeRepository employeeRepository;
    
    @Test
    void findByCompanyIdWithSearch_WithValidSearch_ShouldReturnEmployees() {
        // Given
        Company company = Company.builder()
            .name("Test Company")
            .code("TEST")
            .build();
        entityManager.persistAndFlush(company);
        
        Employee employee1 = Employee.builder()
            .companyId(company.getId())
            .employeeCode("EMP0001")
            .firstName("John")
            .lastName("Doe")
            .email("john.doe@test.com")
            .isActive(true)
            .build();
        
        Employee employee2 = Employee.builder()
            .companyId(company.getId())
            .employeeCode("EMP0002")
            .firstName("Jane")
            .lastName("Smith")
            .email("jane.smith@test.com")
            .isActive(true)
            .build();
        
        entityManager.persistAndFlush(employee1);
        entityManager.persistAndFlush(employee2);
        
        // When
        Page<Employee> result = employeeRepository.findByCompanyIdWithSearch(
            company.getId(), "john", PageRequest.of(0, 10));
        
        // Then
        assertThat(result.getContent()).hasSize(1);
        assertThat(result.getContent().get(0).getFirstName()).isEqualTo("John");
    }
}
```

### GraphQL Integration Testing
```java
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@TestPropertySource(properties = {
    "spring.datasource.url=jdbc:h2:mem:testdb",
    "spring.jpa.hibernate.ddl-auto=create-drop"
})
class EmployeeGraphQLIntegrationTest {
    
    @Autowired
    private TestRestTemplate restTemplate;
    
    @Autowired
    private EmployeeRepository employeeRepository;
    
    @Test
    void getEmployees_WithValidQuery_ShouldReturnEmployees() {
        // Given
        Employee employee = Employee.builder()
            .employeeCode("EMP0001")
            .firstName("John")
            .lastName("Doe")
            .email("john.doe@test.com")
            .isActive(true)
            .build();
        
        employeeRepository.save(employee);
        
        String query = """
            query {
                employees(filters: { search: "john" }) {
                    edges {
                        node {
                            id
                            employeeCode
                            firstName
                            lastName
                            email
                        }
                    }
                    totalCount
                }
            }
            """;
        
        GraphQLRequest request = GraphQLRequest.builder()
            .query(query)
            .build();
        
        // When
        ResponseEntity<GraphQLResponse> response = restTemplate.postForEntity(
            "/graphql", request, GraphQLResponse.class);
        
        // Then
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        
        GraphQLResponse body = response.getBody();
        assertThat(body.getData()).isNotNull();
        
        Map<String, Object> employees = (Map<String, Object>) body.getData().get("employees");
        assertThat(employees.get("totalCount")).isEqualTo(1);
        
        List<Map<String, Object>> edges = (List<Map<String, Object>>) employees.get("edges");
        assertThat(edges).hasSize(1);
        
        Map<String, Object> node = (Map<String, Object>) edges.get(0).get("node");
        assertThat(node.get("firstName")).isEqualTo("John");
    }
}
```

### Test Configuration
```java
@TestConfiguration
public class TestConfig {
    
    @Bean
    @Primary
    public Clock testClock() {
        return Clock.fixed(Instant.parse("2025-08-05T10:00:00Z"), ZoneOffset.UTC);
    }
    
    @Bean
    @Primary
    public NotificationService mockNotificationService() {
        return Mockito.mock(NotificationService.class);
    }
    
    @Bean
    public TestDataBuilder testDataBuilder() {
        return new TestDataBuilder();
    }
}

@Component
public class TestDataBuilder {
    
    public Company buildCompany() {
        return Company.builder()
            .name("Test Company")
            .code("TEST")
            .isActive(true)
            .createdAt(Instant.now())
            .build();
    }
    
    public Employee buildEmployee(UUID companyId) {
        return Employee.builder()
            .companyId(companyId)
            .employeeCode("EMP" + String.format("%04d", new Random().nextInt(9999)))
            .firstName("Test")
            .lastName("Employee")
            .email("test@company.com")
            .employeeType(EmployeeType.PERMANENT)
            .employmentStatus(EmploymentStatus.ACTIVE)
            .joinDate(LocalDate.now())
            .isActive(true)
            .createdAt(Instant.now())
            .build();
    }
}
```

---

## 16. Build & Deployment

### Maven Configuration
```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    
    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>3.1.2</version>
        <relativePath/>
    </parent>
    
    <groupId>com.nexus</groupId>
    <artifactId>nexus-backend</artifactId>
    <version>1.0.0</version>
    <packaging>pom</packaging>
    
    <modules>
        <module>nexus-common</module>
        <module>nexus-employee-service</module>
        <module>nexus-attendance-service</module>
        <module>nexus-leave-service</module>
        <module>nexus-payroll-service</module>
        <module>nexus-admin-service</module>
        <module>nexus-notification-service</module>
        <module>nexus-reporting-service</module>
        <module>nexus-gateway</module>
    </modules>
    
    <properties>
        <java.version>17</java.version>
        <spring-boot.version>3.1.2</spring-boot.version>
        <spring-cloud.version>2022.0.4</spring-cloud.version>
        <graphql-java.version>20.2</graphql-java.version>
        <postgresql.version>42.6.0</postgresql.version>
        <testcontainers.version>1.18.3</testcontainers.version>
        <maven.compiler.source>17</maven.compiler.source>
        <maven.compiler.target>17</maven.compiler.target>
        <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
    </properties>
    
    <dependencyManagement>
        <dependencies>
            <dependency>
                <groupId>org.springframework.cloud</groupId>
                <artifactId>spring-cloud-dependencies</artifactId>
                <version>${spring-cloud.version}</version>
                <type>pom</type>
                <scope>import</scope>
            </dependency>
            
            <dependency>
                <groupId>org.testcontainers</groupId>
                <artifactId>testcontainers-bom</artifactId>
                <version>${testcontainers.version}</version>
                <type>pom</type>
                <scope>import</scope>
            </dependency>
        </dependencies>
    </dependencyManagement>
    
    <build>
        <pluginManagement>
            <plugins>
                <plugin>
                    <groupId>org.springframework.boot</groupId>
                    <artifactId>spring-boot-maven-plugin</artifactId>
                    <configuration>
                        <excludes>
                            <exclude>
                                <groupId>org.projectlombok</groupId>
                                <artifactId>lombok</artifactId>
                            </exclude>
                        </excludes>
                    </configuration>
                </plugin>
                
                <plugin>
                    <groupId>org.jacoco</groupId>
                    <artifactId>jacoco-maven-plugin</artifactId>
                    <version>0.8.8</version>
                    <executions>
                        <execution>
                            <goals>
                                <goal>prepare-agent</goal>
                            </goals>
                        </execution>
                        <execution>
                            <id>report</id>
                            <phase>test</phase>
                            <goals>
                                <goal>report</goal>
                            </goals>
                        </execution>
                    </executions>
                </plugin>
                
                <plugin>
                    <groupId>com.spotify</groupId>
                    <artifactId>dockerfile-maven-plugin</artifactId>
                    <version>1.4.13</version>
                    <configuration>
                        <repository>nexus/${project.artifactId}</repository>
                        <tag>${project.version}</tag>
                        <buildArgs>
                            <JAR_FILE>target/${project.build.finalName}.jar</JAR_FILE>
                        </buildArgs>
                    </configuration>
                </plugin>
            </plugins>
        </pluginManagement>
    </build>
</project>
```

### Dockerfile
```dockerfile
# Multi-stage build for optimized image
FROM openjdk:17-jdk-slim AS builder

WORKDIR /app
COPY pom.xml .
COPY src src/

# Build application
RUN ./mvnw clean package -DskipTests

# Runtime stage
FROM openjdk:17-jre-slim

RUN addgroup --system nexus && adduser --system --group nexus

WORKDIR /app

# Copy JAR file
COPY --from=builder /app/target/*.jar app.jar

# Create logs directory
RUN mkdir -p /app/logs && chown -R nexus:nexus /app

USER nexus

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
    CMD curl -f http://localhost:8080/actuator/health || exit 1

EXPOSE 8080

ENTRYPOINT ["java", "-XX:+UseContainerSupport", "-XX:MaxRAMPercentage=75.0", "-jar", "app.jar"]
```

### Kubernetes Deployment
```yaml
# deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: nexus-employee-service
  labels:
    app: nexus-employee-service
spec:
  replicas: 3
  selector:
    matchLabels:
      app: nexus-employee-service
  template:
    metadata:
      labels:
        app: nexus-employee-service
    spec:
      containers:
      - name: nexus-employee-service
        image: nexus/nexus-employee-service:1.0.0
        ports:
        - containerPort: 8080
        env:
        - name: SPRING_PROFILES_ACTIVE
          value: "production"
        - name: DB_HOST
          valueFrom:
            secretKeyRef:
              name: nexus-db-secret
              key: host
        - name: DB_USERNAME
          valueFrom:
            secretKeyRef:
              name: nexus-db-secret
              key: username
        - name: DB_PASSWORD
          valueFrom:
            secretKeyRef:
              name: nexus-db-secret
              key: password
        - name: REDIS_HOST
          valueFrom:
            configMapKeyRef:
              name: nexus-config
              key: redis.host
        resources:
          requests:
            memory: "512Mi"
            cpu: "500m"
          limits:
            memory: "1Gi"
            cpu: "1000m"
        livenessProbe:
          httpGet:
            path: /actuator/health/liveness
            port: 8080
          initialDelaySeconds: 60
          periodSeconds: 30
          timeoutSeconds: 10
        readinessProbe:
          httpGet:
            path: /actuator/health/readiness
            port: 8080
          initialDelaySeconds: 30
          periodSeconds: 10
          timeoutSeconds: 5
---
apiVersion: v1
kind: Service
metadata:
  name: nexus-employee-service
spec:
  selector:
    app: nexus-employee-service
  ports:
  - port: 80
    targetPort: 8080
  type: ClusterIP
```

### CI/CD Pipeline (GitHub Actions)
```yaml
# .github/workflows/ci-cd.yml
name: CI/CD Pipeline

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

env:
  REGISTRY: ghcr.io
  IMAGE_NAME: nexus/backend

jobs:
  test:
    runs-on: ubuntu-latest
    
    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_PASSWORD: postgres
          POSTGRES_DB: nexus_test
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 5432:5432
      
      redis:
        image: redis:7-alpine
        options: >-
          --health-cmd "redis-cli ping"
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 6379:6379
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Set up JDK 17
      uses: actions/setup-java@v3
      with:
        java-version: '17'
        distribution: 'temurin'
        cache: maven
    
    - name: Run tests
      run: mvn clean test
      env:
        DB_HOST: localhost
        DB_PORT: 5432
        DB_NAME: nexus_test
        DB_USERNAME: postgres
        DB_PASSWORD: postgres
        REDIS_HOST: localhost
        REDIS_PORT: 6379
    
    - name: Generate test report
      uses: dorny/test-reporter@v1
      if: success() || failure()
      with:
        name: Maven Tests
        path: '**/target/surefire-reports/*.xml'
        reporter: java-junit
    
    - name: Upload coverage to Codecov
      uses: codecov/codecov-action@v3

  build:
    needs: test
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Set up JDK 17
      uses: actions/setup-java@v3
      with:
        java-version: '17'
        distribution: 'temurin'
        cache: maven
    
    - name: Build application
      run: mvn clean package -DskipTests
    
    - name: Log in to Container Registry
      uses: docker/login-action@v2
      with:
        registry: ${{ env.REGISTRY }}
        username: ${{ github.actor }}
        password: ${{ secrets.GITHUB_TOKEN }}
    
    - name: Build and push Docker image
      uses: docker/build-push-action@v4
      with:
        context: .
        push: true
        tags: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}:${{ github.sha }}

  deploy:
    needs: build
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Deploy to staging
      run: |
        echo "Deploying to staging environment"
        # Add deployment commands here
```

---

## 17. Monitoring & Observability

### Application Metrics
```java
@Component
public class CustomMetrics {
    
    private final MeterRegistry meterRegistry;
    private final Counter employeeCreationCounter;
    private final Timer attendanceProcessingTimer;
    private final Gauge activeEmployeesGauge;
    
    public CustomMetrics(MeterRegistry meterRegistry, EmployeeService employeeService) {
        this.meterRegistry = meterRegistry;
        
        this.employeeCreationCounter = Counter.builder("employees.created")
            .description("Number of employees created")
            .tag("service", "employee")
            .register(meterRegistry);
        
        this.attendanceProcessingTimer = Timer.builder("attendance.processing.time")
            .description("Time taken to process attendance")
            .register(meterRegistry);
        
        this.activeEmployeesGauge = Gauge.builder("employees.active.count")
            .description("Number of active employees")
            .register(meterRegistry, employeeService, EmployeeService::getActiveEmployeeCount);
    }
    
    public void incrementEmployeeCreation() {
        employeeCreationCounter.increment();
    }
    
    public Timer.Sample startAttendanceProcessing() {
        return Timer.start(meterRegistry);
    }
    
    public void recordAttendanceProcessingTime(Timer.Sample sample) {
        sample.stop(attendanceProcessingTimer);
    }
}
```

### Distributed Tracing
```java
@Configuration
public class TracingConfig {
    
    @Bean
    public Sender sender() {
        return OkHttpSender.create("http://jaeger:14268/api/traces");
    }
    
    @Bean
    public AsyncReporter<Span> spanReporter() {
        return AsyncReporter.create(sender());
    }
    
    @Bean
    public Tracing tracing() {
        return Tracing.newBuilder()
            .localServiceName("nexus-backend")
            .spanReporter(spanReporter())
            .sampler(Sampler.create(1.0f)) // Sample all traces in development
            .build();
    }
}

@Component
public class TracingAspect {
    
    private final Tracer tracer;
    
    public TracingAspect(Tracing tracing) {
        this.tracer = tracing.tracer();
    }
    
    @Around("@annotation(Traced)")
    public Object trace(ProceedingJoinPoint joinPoint) throws Throwable {
        Span span = tracer.nextSpan()
            .name(joinPoint.getSignature().toShortString())
            .tag("class", joinPoint.getSignature().getDeclaringTypeName())
            .tag("method", joinPoint.getSignature().getName())
            .start();
        
        try (Tracer.SpanInScope ws = tracer.withSpanInScope(span)) {
            return joinPoint.proceed();
        } catch (Throwable ex) {
            span.tag("error", ex.getMessage());
            throw ex;
        } finally {
            span.end();
        }
    }
}
```

### Health Checks
```java
@Component
public class DatabaseHealthIndicator implements HealthIndicator {
    
    @Autowired
    private DataSource dataSource;
    
    @Override
    public Health health() {
        try (Connection connection = dataSource.getConnection()) {
            if (connection.isValid(1)) {
                return Health.up()
                    .withDetail("database", "PostgreSQL")
                    .withDetail("validationQuery", "SELECT 1")
                    .build();
            } else {
                return Health.down()
                    .withDetail("database", "PostgreSQL")
                    .withDetail("error", "Connection validation failed")
                    .build();
            }
        } catch (Exception e) {
            return Health.down()
                .withDetail("database", "PostgreSQL")
                .withDetail("error", e.getMessage())
                .build();
        }
    }
}

@Component
public class RedisHealthIndicator implements HealthIndicator {
    
    @Autowired
    private RedisTemplate<String, String> redisTemplate;
    
    @Override
    public Health health() {
        try {
            String result = redisTemplate.execute((RedisCallback<String>) connection -> {
                return connection.ping();
            });
            
            if ("PONG".equals(result)) {
                return Health.up()
                    .withDetail("redis", "Available")
                    .build();
            } else {
                return Health.down()
                    .withDetail("redis", "Unexpected response: " + result)
                    .build();
            }
        } catch (Exception e) {
            return Health.down()
                .withDetail("redis", "Connection failed")
                .withDetail("error", e.getMessage())
                .build();
        }
    }
}
```

### Logging Configuration
```java
@Configuration
public class LoggingConfig {
    
    @Bean
    public CommandLineRunner configureLogging() {
        return args -> {
            // Configure structured logging with JSON format
            Logger rootLogger = (Logger) LoggerFactory.getLogger(Logger.ROOT_LOGGER_NAME);
            
            JsonEncoder jsonEncoder = new JsonEncoder();
            jsonEncoder.setContext((LoggerContext) LoggerFactory.getILoggerFactory());
            jsonEncoder.start();
            
            ConsoleAppender<ILoggingEvent> appender = new ConsoleAppender<>();
            appender.setEncoder(jsonEncoder);
            appender.setContext((LoggerContext) LoggerFactory.getILoggerFactory());
            appender.start();
            
            rootLogger.addAppender(appender);
        };
    }
}

@Component
public class AuditLogger {
    
    private static final Logger auditLog = LoggerFactory.getLogger("AUDIT");
    
    public void logUserAction(String userId, String action, String resource, String details) {
        MDC.put("userId", userId);
        MDC.put("action", action);
        MDC.put("resource", resource);
        
        auditLog.info("User action: {}", details);
        
        MDC.clear();
    }
    
    public void logSystemEvent(String event, String details, Object... args) {
        MDC.put("eventType", "SYSTEM");
        
        auditLog.info("System event - {}: {}", event, MessageFormat.format(details, args));
        
        MDC.clear();
    }
}
```

---

## 18. Security Requirements

### Data Protection
```java
@Configuration
@EnableMethodSecurity(prePostEnabled = true)
public class DataSecurityConfig {
    
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(12);
    }
    
    @Bean
    public AESUtil aesUtil() {
        return new AESUtil(); // For sensitive data encryption
    }
}

@Entity
@Converter
public class EncryptedStringConverter implements AttributeConverter<String, String> {
    
    @Autowired
    private AESUtil aesUtil;
    
    @Override
    public String convertToDatabaseColumn(String attribute) {
        if (attribute == null) return null;
        return aesUtil.encrypt(attribute);
    }
    
    @Override
    public String convertToEntityAttribute(String dbData) {
        if (dbData == null) return null;
        return aesUtil.decrypt(dbData);
    }
}

// Usage in entities
@Entity
public class Employee {
    
    @Column(name = "social_security_number")
    @Convert(converter = EncryptedStringConverter.class)
    private String socialSecurityNumber;
    
    @Column(name = "bank_account_number")
    @Convert(converter = EncryptedStringConverter.class)
    private String bankAccountNumber;
}
```

### Input Validation & Sanitization
```java
@Component
public class InputSanitizer {
    
    private final Policy policy;
    
    public InputSanitizer() {
        this.policy = new PolicyFactory().and(
            Sanitizers.FORMATTING.and(Sanitizers.LINKS)
        );
    }
    
    public String sanitizeHtml(String input) {
        if (input == null) return null;
        return policy.sanitize(input);
    }
    
    public String sanitizeString(String input) {
        if (input == null) return null;
        
        // Remove potentially dangerous characters
        return input.replaceAll("[<>\"'%;()&+]", "")
                   .trim();
    }
}

@ControllerAdvice
public class ValidationHandler {
    
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> handleValidationExceptions(
            MethodArgumentNotValidException ex) {
        
        List<FieldError> fieldErrors = ex.getBindingResult().getFieldErrors()
            .stream()
            .map(error -> FieldError.builder()
                .field(error.getField())
                .message(error.getDefaultMessage())
                .rejectedValue(error.getRejectedValue())
                .build())
            .collect(Collectors.toList());
        
        ErrorResponse errorResponse = ErrorResponse.builder()
            .message("Validation failed")
            .fieldErrors(fieldErrors)
            .timestamp(Instant.now())
            .build();
        
        return ResponseEntity.badRequest().body(errorResponse);
    }
}
```

### API Security
```java
@Configuration
public class ApiSecurityConfig {
    
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOriginPatterns(Arrays.asList("https://*.nexus.com"));
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(Arrays.asList("*"));
        configuration.setAllowCredentials(true);
        configuration.setMaxAge(3600L);
        
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
    
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        return http
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .csrf(csrf -> csrf.disable())
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(authz -> authz
                .requestMatchers("/actuator/**").permitAll()
                .requestMatchers("/graphql").authenticated()
                .anyRequest().authenticated()
            )
            .oauth2ResourceServer(oauth2 -> oauth2.jwt(jwt -> jwt
                .jwtAuthenticationConverter(jwtAuthenticationConverter())
            ))
            .exceptionHandling(ex -> ex
                .authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED))
            )
            .build();
    }
    
    @Bean
    public JwtAuthenticationConverter jwtAuthenticationConverter() {
        JwtGrantedAuthoritiesConverter authoritiesConverter = new JwtGrantedAuthoritiesConverter();
        authoritiesConverter.setAuthorityPrefix("ROLE_");
        authoritiesConverter.setAuthoritiesClaimName("roles");
        
        JwtAuthenticationConverter converter = new JwtAuthenticationConverter();
        converter.setJwtGrantedAuthoritiesConverter(authoritiesConverter);
        return converter;
    }
}
```

### Rate Limiting
```java
@Component
public class RateLimitingAspect {
    
    @Autowired
    private RedisTemplate<String, String> redisTemplate;
    
    @Around("@annotation(RateLimit)")
    public Object rateLimit(ProceedingJoinPoint joinPoint, RateLimit rateLimit) throws Throwable {
        String key = generateKey(joinPoint, rateLimit);
        
        String currentCount = redisTemplate.opsForValue().get(key);
        int count = currentCount != null ? Integer.parseInt(currentCount) : 0;
        
        if (count >= rateLimit.maxRequests()) {
            throw new RateLimitExceededException("Rate limit exceeded");
        }
        
        // Increment counter
        redisTemplate.opsForValue().increment(key);
        redisTemplate.expire(key, Duration.ofSeconds(rateLimit.windowSeconds()));
        
        return joinPoint.proceed();
    }
    
    private String generateKey(ProceedingJoinPoint joinPoint, RateLimit rateLimit) {
        String userId = SecurityContextHolder.getContext().getAuthentication().getName();
        String methodName = joinPoint.getSignature().toShortString();
        return String.format("rate_limit:%s:%s:%s", rateLimit.name(), userId, methodName);
    }
}

@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
public @interface RateLimit {
    String name();
    int maxRequests() default 100;
    int windowSeconds() default 3600;
}
```

---

## Summary

This Technical Requirements Document provides comprehensive guidance for the NEXUS Backend development team. The architecture emphasizes:

- **Modern Spring Boot 3.x**: Latest framework with native compilation support
- **GraphQL-First API**: Flexible, efficient data access with strong typing
- **Microservices Architecture**: Independently deployable services with clear boundaries
- **PostgreSQL Excellence**: Optimized database design with proper indexing and partitioning
- **Security First**: Comprehensive security measures including encryption, validation, and rate limiting
- **Observability**: Complete monitoring, logging, and tracing capabilities
- **Test-Driven Development**: Comprehensive testing strategy with high coverage
- **Cloud-Native**: Containerized deployment with health checks and auto-scaling

The team will follow TDD principles, implement robust business logic, provide GraphQL schemas for frontend integration, and ensure high performance and security standards throughout development.

<function_calls>
<invoke name="TodoWrite">
<parameter name="todos">[{"content": "Analyze current system to extract business requirements", "status": "completed", "priority": "high", "id": "1"}, {"content": "Create Employee Management BRD", "status": "completed", "priority": "high", "id": "2"}, {"content": "Create General/Master Data BRD", "status": "completed", "priority": "high", "id": "3"}, {"content": "Create Attendance Management BRD", "status": "completed", "priority": "high", "id": "4"}, {"content": "Create Leave Management BRD - Enhanced to Professional Standard", "status": "completed", "priority": "high", "id": "5"}, {"content": "Enhance Payroll Management BRD to Professional Standard", "status": "completed", "priority": "high", "id": "6"}, {"content": "Create Loan & Advance Management BRD", "status": "completed", "priority": "high", "id": "7"}, {"content": "Update CLAUDE.md with Professional BRD Standards", "status": "completed", "priority": "high", "id": "8"}, {"content": "Enhance Employee Management BRD to Professional Standard", "status": "completed", "priority": "high", "id": "9"}, {"content": "Create Registers & Reports Management BRD", "status": "completed", "priority": "high", "id": "13"}, {"content": "Rename all BRDs with priority-based numbering system", "status": "completed", "priority": "high", "id": "15"}, {"content": "Create BRD_03_FOUND_Admin_Module", "status": "completed", "priority": "high", "id": "16"}, {"content": "Create BRD_09_DAILY_HR_Requests_Management", "status": "completed", "priority": "high", "id": "17"}, {"content": "Create BRD_10_DAILY_Resignation_Management", "status": "completed", "priority": "high", "id": "18"}, {"content": "Create BRD_11_SUPPT_Biometric_Integration", "status": "completed", "priority": "high", "id": "19"}, {"content": "Create BRD_12_SUPPT_Notification_System", "status": "completed", "priority": "high", "id": "20"}, {"content": "Create BRD_13_SUPPT_Mobile_Application", "status": "completed", "priority": "high", "id": "21"}, {"content": "Develop Product Requirements Document (PRD)", "status": "completed", "priority": "high", "id": "11"}, {"content": "Create Frontend TRD for NEXUS (ReactJS + Material UI + Tailwind + GraphQL)", "status": "completed", "priority": "high", "id": "22"}, {"content": "Create Backend TRD for NEXUS (Spring Boot + PostgreSQL + GraphQL)", "status": "completed", "priority": "high", "id": "23"}]