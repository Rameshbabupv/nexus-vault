# TASK-106: Plan Future Module Implementation

## Objective
Create detailed implementation plans for remaining modules based on the module map, ensuring proper schema alignment and cross-module relationships.

## Module Map Reference
Based on the provided module schema mapping:

| Module | Schema | Core Entities | GraphQL Types | Cross-links |
|--------|--------|---------------|---------------|-------------|
| employee_mgmt | employee, employment, contact, role_map | Employee, Employment, Contact | Employee.department, Employee.manager |
| attendance_mgmt | attendance_log, shift, calendar | AttendanceLog, Shift, Workday | AttendanceLog.employee, Shift.employees |  
| leave_mgmt | leave_type, leave_balance, leave_request | LeaveType, LeaveBalance, LeaveRequest | LeaveRequest.employee, LeaveRequest.approver |
| payroll_mgmt | payroll_run, payslip, earning, deduction | PayrollRun, Payslip, PayComponent | Payslip.employee, PayrollRun.payslips |
| system_mgmt | user_account, permission | User, Permission | User.employee |
| audit_mgmt | audit_event | AuditEvent | AuditEvent.actorEmployee |

## Future Module Detailed Plans

### 1. Employee Module (employee_mgmt)
**Priority: High** (Required for other modules)

**Database Schema:**
```sql
CREATE SCHEMA IF NOT EXISTS employee_mgmt;

-- Core employee table
CREATE TABLE employee_mgmt.employees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_code VARCHAR(20) NOT NULL UNIQUE,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) UNIQUE,
    phone VARCHAR(15),
    date_of_birth DATE,
    date_of_joining DATE NOT NULL,
    department_id UUID REFERENCES masters_mgmt.departments(id),
    designation_id UUID REFERENCES masters_mgmt.designations(id),
    location_id UUID REFERENCES masters_mgmt.locations(id),
    manager_id UUID REFERENCES employee_mgmt.employees(id),
    company_id UUID NOT NULL REFERENCES masters_mgmt.company_masters(id),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Employment details
CREATE TABLE employee_mgmt.employments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID NOT NULL REFERENCES employee_mgmt.employees(id),
    employment_type VARCHAR(20) NOT NULL, -- PERMANENT, CONTRACT, INTERN
    salary_mode VARCHAR(10) NOT NULL,     -- MONTHLY, HOURLY
    basic_salary DECIMAL(12,2),
    effective_from DATE NOT NULL,
    effective_to DATE,
    is_active BOOLEAN DEFAULT true
);

-- Contact information
CREATE TABLE employee_mgmt.contacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID NOT NULL REFERENCES employee_mgmt.employees(id),
    contact_type VARCHAR(20) NOT NULL,    -- EMERGENCY, PERSONAL, PROFESSIONAL
    name VARCHAR(100) NOT NULL,
    relationship VARCHAR(50),
    phone VARCHAR(15),
    email VARCHAR(100),
    address TEXT
);
```

**Cross-Module Dependencies:**
- **Depends on Masters**: Department, Designation, Location, Company
- **Provides to Others**: Employee entity for all other modules

**GraphQL Cross-Links:**
```graphql
# In employee module
type Employee {
    id: ID!
    employeeCode: String!
    department: Department!     # Cross-module to masters
    designation: Designation!   # Cross-module to masters  
    location: Location!         # Cross-module to masters
    manager: Employee
}

# In masters module (cross-reference)
type Department {
    id: ID!
    name: String!
    employees: [Employee!]!     # Cross-module to employee
}
```

### 2. Attendance Module (attendance_mgmt)
**Priority: Medium** (Depends on Employee)

**Database Schema:**
```sql
CREATE SCHEMA IF NOT EXISTS attendance_mgmt;

CREATE TABLE attendance_mgmt.shifts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(50) NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    grace_period_minutes INTEGER DEFAULT 15,
    company_id UUID NOT NULL REFERENCES masters_mgmt.company_masters(id)
);

CREATE TABLE attendance_mgmt.attendance_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID NOT NULL REFERENCES employee_mgmt.employees(id),
    log_date DATE NOT NULL,
    check_in_time TIMESTAMP,
    check_out_time TIMESTAMP,
    total_hours DECIMAL(4,2),
    shift_id UUID REFERENCES attendance_mgmt.shifts(id),
    status VARCHAR(20) NOT NULL -- PRESENT, ABSENT, PARTIAL, HOLIDAY
);
```

### 3. Leave Module (leave_mgmt)  
**Priority: Medium** (Depends on Employee)

**Database Schema:**
```sql
CREATE SCHEMA IF NOT EXISTS leave_mgmt;

CREATE TABLE leave_mgmt.leave_types (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(50) NOT NULL,
    code VARCHAR(10) NOT NULL,
    max_days_per_year INTEGER,
    is_carry_forward BOOLEAN DEFAULT false,
    company_id UUID NOT NULL REFERENCES masters_mgmt.company_masters(id)
);

CREATE TABLE leave_mgmt.leave_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID NOT NULL REFERENCES employee_mgmt.employees(id),
    leave_type_id UUID NOT NULL REFERENCES leave_mgmt.leave_types(id),
    from_date DATE NOT NULL,
    to_date DATE NOT NULL,
    days_requested DECIMAL(3,1) NOT NULL,
    reason TEXT,
    status VARCHAR(20) DEFAULT 'PENDING', -- PENDING, APPROVED, REJECTED
    approver_id UUID REFERENCES employee_mgmt.employees(id),
    approved_at TIMESTAMP
);
```

### 4. Payroll Module (payroll_mgmt)
**Priority: Low** (Depends on Employee, uses Masters statutory info)

**Database Schema:**
```sql  
CREATE SCHEMA IF NOT EXISTS payroll_mgmt;

CREATE TABLE payroll_mgmt.payroll_runs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    pay_period_from DATE NOT NULL,
    pay_period_to DATE NOT NULL,
    company_id UUID NOT NULL REFERENCES masters_mgmt.company_masters(id),
    status VARCHAR(20) DEFAULT 'DRAFT' -- DRAFT, PROCESSED, FINALIZED
);

CREATE TABLE payroll_mgmt.payslips (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    payroll_run_id UUID NOT NULL REFERENCES payroll_mgmt.payroll_runs(id),
    employee_id UUID NOT NULL REFERENCES employee_mgmt.employees(id),
    basic_salary DECIMAL(12,2) NOT NULL,
    gross_salary DECIMAL(12,2) NOT NULL,
    total_deductions DECIMAL(12,2) DEFAULT 0,
    net_salary DECIMAL(12,2) NOT NULL
);
```

### 5. System Module (system_mgmt)
**Priority: High** (Required for security)

**Database Schema:**
```sql
CREATE SCHEMA IF NOT EXISTS system_mgmt;

CREATE TABLE system_mgmt.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    employee_id UUID REFERENCES employee_mgmt.employees(id),
    is_active BOOLEAN DEFAULT true,
    last_login TIMESTAMP
);

CREATE TABLE system_mgmt.permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    module VARCHAR(50) NOT NULL -- masters, employee, attendance, etc.
);
```

## Implementation Roadmap

### Phase 1: Foundation Modules (Sprint 3)
1. **Employee Module** - 16 hours
2. **System Module** - 12 hours  
**Total: 28 hours**

### Phase 2: Operational Modules (Sprint 4)  
1. **Attendance Module** - 14 hours
2. **Leave Module** - 14 hours
**Total: 28 hours**

### Phase 3: Advanced Modules (Sprint 5)
1. **Payroll Module** - 20 hours
2. **Reporting & Analytics** - 8 hours
**Total: 28 hours**

## Cross-Module Integration Strategy

### 1. Service-to-Service Communication
```java
// Example: In attendance module, get employee details
@Service
public class AttendanceService {
    
    @Autowired
    private EmployeeService employeeService; // Cross-module dependency
    
    public AttendanceLogResponse recordAttendance(RecordAttendanceRequest request) {
        // Get employee from employee module
        Employee employee = employeeService.findById(request.getEmployeeId())
            .orElseThrow(() -> new EntityNotFoundException("Employee not found"));
            
        // Process attendance logic...
    }
}
```

### 2. GraphQL Cross-Module Resolution
```java
// In attendance module resolver
@SchemaMapping(typeName = "AttendanceLog", field = "employee")
public CompletableFuture<Employee> employee(AttendanceLog attendanceLog) {
    return CompletableFuture.supplyAsync(() -> 
        employeeService.findById(attendanceLog.getEmployeeId()).orElse(null)
    );
}
```

### 3. Event-Driven Communication (Future)
```java
// Publish events for loosely coupled communication
@EventListener
public void handleEmployeeCreated(EmployeeCreatedEvent event) {
    // Initialize leave balances for new employee
    leaveBalanceService.initializeBalances(event.getEmployeeId());
}
```

## Module Dependency Graph
```
system_mgmt (authentication/authorization)
    ↓
employee_mgmt (core HR data)
    ↓
masters_mgmt ← attendance_mgmt, leave_mgmt, payroll_mgmt
    ↑              ↑         ↑         ↑
audit_mgmt ←────────────────────────────── (cross-cutting)
```

## Acceptance Criteria
- [ ] Database migration scripts planned for all 6 modules
- [ ] Entity relationships mapped across module boundaries  
- [ ] GraphQL cross-module resolution strategy defined
- [ ] Service dependency injection strategy documented
- [ ] Implementation phases and effort estimates confirmed
- [ ] Risk assessment and mitigation strategies documented

## Time Estimate: 4 hours (planning and documentation only)

## Next Task: TASK-107 - Implement dependency enforcement