# TASK-106: Future Module Implementation Roadmap

## Overview

**Objective**: Plan the systematic implementation of the remaining 5 modules in the NEXUS Backend modular monolith architecture.

**Context**: With the masters module successfully implemented as the foundation, we now need a strategic roadmap for implementing employee, attendance, leave, payroll, and system modules while maintaining the architectural principles established.

**Key Principle**: Each module should be self-contained with clear boundaries, following the established patterns from the masters module.

## Implementation Strategy

### Phase-Based Approach

**Phase 1: Core Foundation Modules (Weeks 1-4)**
- Employee Module (Week 1-2)
- System Module (Week 3-4)

**Phase 2: Operational Modules (Weeks 5-8)**
- Attendance Module (Week 5-6) 
- Leave Module (Week 7-8)

**Phase 3: Advanced Business Logic (Weeks 9-12)**
- Payroll Module (Week 9-12)

### Module Implementation Order Rationale

1. **Employee Module (Priority 1)**: Foundation for all other modules
   - Required by attendance, leave, and payroll modules
   - Provides organizational structure (departments, locations, designations)
   - Establishes employee hierarchy and reporting relationships

2. **System Module (Priority 2)**: Security and user management foundation  
   - User authentication and authorization
   - Role-based access control (RBAC)
   - Required for secure access to other modules

3. **Attendance Module (Priority 3)**: Operational foundation
   - Time tracking capabilities
   - Integration with employee module
   - Foundation for payroll calculations

4. **Leave Module (Priority 4)**: HR operations
   - Leave policy management
   - Approval workflows
   - Integration with attendance for leave deductions

5. **Payroll Module (Priority 5)**: Complex business logic
   - Depends on all other modules
   - Complex calculations and regulatory compliance
   - Integration with attendance and leave data

## Detailed Module Plans

### 1. Employee Module Implementation

**Database Schema**: `employee_mgmt`

**Core Entities**:
```java
// Primary entities
Employee (employee_masters)
Department (department_masters) 
Location (location_masters)
Designation (designation_masters)
Position (position_masters)

// Relationship entities  
EmployeeDepartment (employee_departments)
EmployeeReporting (employee_reporting_hierarchy)
EmployeeSkills (employee_skills)
```

**GraphQL Schema Extensions**:
```graphql
type Employee {
    id: UUID!
    employeeCode: String!
    firstName: String!
    lastName: String!
    fullName: String!
    email: String!
    department: Department
    location: Location
    designation: Designation
    manager: Employee
    directReports: [Employee!]!
    isActive: Boolean!
    createdAt: DateTime!
    updatedAt: DateTime!
}

type Department {
    id: UUID!
    name: String!
    code: String!
    company: CompanyMaster!
    parent: Department
    employees: [Employee!]!
    isActive: Boolean!
}
```

**Key Services**:
- `EmployeeService`: CRUD operations, employee hierarchy
- `DepartmentService`: Department management, hierarchy
- `LocationService`: Company location management
- `DesignationService`: Job title/position management

**DTOs Required**:
- Input: `CreateEmployeeInput`, `UpdateEmployeeInput`
- Output: `EmployeeOutput`, `EmployeeSummaryOutput`, `DepartmentOutput`

**Integration Points**:
- Masters module: Company, Country, State, City relationships
- System module: User account creation
- Future modules: Attendance, Leave, Payroll data

**Estimated Effort**: 16 hours (2 weeks)

### 2. System Module Implementation

**Database Schema**: `system_mgmt`

**Core Entities**:
```java
// Security entities
User (users)
Role (roles) 
Permission (permissions)
UserRole (user_roles)
RolePermission (role_permissions)

// Audit entities
AuditEvent (audit_events)
UserSession (user_sessions)
SystemConfiguration (system_configurations)
```

**GraphQL Schema Extensions**:
```graphql
type User {
    id: UUID!
    username: String!
    email: String!
    employee: Employee
    roles: [Role!]!
    permissions: [Permission!]!
    isActive: Boolean!
    lastLogin: DateTime
    createdAt: DateTime!
}

type Role {
    id: UUID!
    name: String!
    description: String
    permissions: [Permission!]!
    users: [User!]!
}
```

**Key Services**:
- `UserService`: User management, authentication
- `RoleService`: Role management, RBAC
- `PermissionService`: Permission management
- `AuditService`: System audit logging
- `SystemConfigService`: Application configuration

**Security Integration**:
- JWT token management
- Spring Security configuration
- Method-level security annotations
- Cross-module authorization

**DTOs Required**:
- Input: `CreateUserInput`, `UpdateUserInput`, `RoleAssignmentInput`
- Output: `UserOutput`, `UserSummaryOutput`, `RoleOutput`

**Estimated Effort**: 16 hours (2 weeks)

### 3. Attendance Module Implementation

**Database Schema**: `attendance_mgmt`

**Core Entities**:
```java
// Attendance entities
AttendanceLog (attendance_logs)
Shift (shifts)
ShiftAssignment (shift_assignments)
AttendancePolicy (attendance_policies)
OvertimeLog (overtime_logs)

// Configuration entities
WorkCalendar (work_calendars)
Holiday (holidays)
AttendanceRule (attendance_rules)
```

**GraphQL Schema Extensions**:
```graphql
type AttendanceLog {
    id: UUID!
    employee: Employee!
    logDate: Date!
    checkInTime: DateTime
    checkOutTime: DateTime
    totalHours: Decimal
    overtimeHours: Decimal
    status: AttendanceStatus!
    shift: Shift
}

type Shift {
    id: UUID!
    name: String!
    startTime: String!
    endTime: String!
    gracePeriodMinutes: Int!
    company: CompanyMaster!
    employees: [Employee!]!
}
```

**Key Services**:
- `AttendanceService`: Time tracking, calculations
- `ShiftService`: Shift management and assignment
- `OvertimeService`: Overtime calculation and approval
- `AttendancePolicyService`: Policy configuration

**Business Logic**:
- Automatic attendance calculation
- Overtime rules and calculations
- Late arrival and early departure tracking
- Integration with biometric systems (future)

**DTOs Required**:
- Input: `RecordAttendanceInput`, `CreateShiftInput`
- Output: `AttendanceLogOutput`, `AttendanceSummaryOutput`

**Integration Points**:
- Employee module: Employee data, shift assignments
- Leave module: Leave deductions from attendance
- Payroll module: Attendance data for salary calculations

**Estimated Effort**: 16 hours (2 weeks)

### 4. Leave Module Implementation

**Database Schema**: `leave_mgmt`

**Core Entities**:
```java
// Leave entities
LeaveRequest (leave_requests)
LeaveType (leave_types)
LeavePolicy (leave_policies)
LeaveBalance (leave_balances)
LeaveApproval (leave_approvals)

// Configuration entities
LeaveQuota (leave_quotas)
HolidayCalendar (holiday_calendars)
LeaveRule (leave_rules)
```

**GraphQL Schema Extensions**:
```graphql
type LeaveRequest {
    id: UUID!
    employee: Employee!
    leaveType: LeaveType!
    fromDate: Date!
    toDate: Date!
    daysRequested: Decimal!
    reason: String
    status: LeaveStatus!
    approver: Employee
    approvedAt: DateTime
}

type LeaveType {
    id: UUID!
    name: String!
    code: String!
    maxDaysPerYear: Int
    isCarryForward: Boolean!
    company: CompanyMaster!
}
```

**Key Services**:
- `LeaveRequestService`: Leave request processing
- `LeaveApprovalService`: Approval workflow management
- `LeaveBalanceService`: Leave balance calculation
- `LeavePolicyService`: Leave policy configuration

**Business Logic**:
- Multi-level approval workflows
- Leave balance calculations
- Automatic leave encashment
- Calendar integration for holidays

**DTOs Required**:
- Input: `CreateLeaveRequestInput`, `ApproveLeaveInput`
- Output: `LeaveRequestOutput`, `LeaveBalanceOutput`

**Integration Points**:
- Employee module: Employee hierarchy, approver chains
- Attendance module: Leave deduction from attendance
- Payroll module: Leave encashment calculations

**Estimated Effort**: 16 hours (2 weeks)

### 5. Payroll Module Implementation

**Database Schema**: `payroll_mgmt`

**Core Entities**:
```java
// Payroll entities
PayrollRun (payroll_runs)
Payslip (payslips)
SalaryComponent (salary_components)
SalaryStructure (salary_structures)
EmployeeSalary (employee_salaries)

// Tax entities
TaxSlab (tax_slabs)
TaxDeduction (tax_deductions)
StatutoryDeduction (statutory_deductions)
Reimbursement (reimbursements)
```

**GraphQL Schema Extensions**:
```graphql
type PayrollRun {
    id: UUID!
    name: String!
    payPeriodFrom: Date!
    payPeriodTo: Date!
    company: CompanyMaster!
    status: PayrollStatus!
    payslips: [Payslip!]!
    totalGrossSalary: Decimal!
    totalDeductions: Decimal!
    totalNetSalary: Decimal!
}

type Payslip {
    id: UUID!
    payrollRun: PayrollRun!
    employee: Employee!
    basicSalary: Decimal!
    allowances: [SalaryComponent!]!
    deductions: [SalaryComponent!]!
    grossSalary: Decimal!
    totalDeductions: Decimal!
    netSalary: Decimal!
}
```

**Key Services**:
- `PayrollService`: Payroll processing engine
- `SalaryCalculationService`: Complex salary calculations
- `TaxCalculationService`: Income tax calculations
- `StatutoryComplianceService`: PF, ESI, PT calculations
- `PayslipService`: Payslip generation and distribution

**Business Logic**:
- Complex salary structure calculations
- Indian tax slab calculations
- Statutory compliance (PF, ESI, Professional Tax)
- Leave encashment calculations
- Overtime payment calculations
- Loan and advance deductions

**DTOs Required**:
- Input: `ProcessPayrollInput`, `CreateSalaryStructureInput`
- Output: `PayrollRunOutput`, `PayslipOutput`, `SalaryBreakdownOutput`

**Integration Points**:
- Masters module: Company statutory information
- Employee module: Employee salary structures
- Attendance module: Attendance data, overtime hours
- Leave module: Leave without pay, encashment

**Estimated Effort**: 32 hours (4 weeks)

## Cross-Module Integration Patterns

### 1. Service-to-Service Communication

**Pattern**: Use service interfaces for cross-module communication
```java
// In Employee Module
@Component
public class EmployeeServiceImpl implements EmployeeService {
    
    @Autowired
    private CompanyMasterService companyService; // From Masters module
    
    @Autowired  
    private UserService userService; // From System module
}
```

**Benefits**:
- Loose coupling between modules
- Clear dependency boundaries
- Easy to mock for testing

### 2. Event-Driven Architecture

**Pattern**: Use Spring Application Events for decoupled communication
```java
// Employee module publishes event
@Component
public class EmployeeServiceImpl {
    
    @Autowired
    private ApplicationEventPublisher eventPublisher;
    
    public Employee createEmployee(CreateEmployeeInput input) {
        Employee employee = // ... create employee
        
        // Publish event for other modules
        eventPublisher.publishEvent(new EmployeeCreatedEvent(employee));
        
        return employee;
    }
}

// System module listens for event  
@Component
public class UserCreationEventHandler {
    
    @EventListener
    public void handleEmployeeCreated(EmployeeCreatedEvent event) {
        // Create user account for new employee
        userService.createUserForEmployee(event.getEmployee());
    }
}
```

**Benefits**:
- Decoupled module communication
- Asynchronous processing capabilities
- Easy to add new event listeners

### 3. Shared Data Access Patterns

**Pattern**: Use CrossModuleResolver for GraphQL field resolution
```java
// In CrossModuleResolver
@SchemaMapping(typeName = "Employee", field = "attendanceLogs")
public CompletableFuture<List<AttendanceLog>> employeeAttendanceLogs(
        Employee employee, @Argument LocalDate fromDate, @Argument LocalDate toDate) {
    return CompletableFuture.supplyAsync(() ->
        attendanceService.findByEmployeeAndDateRange(employee.getId(), fromDate, toDate)
    );
}
```

## Technical Implementation Guidelines

### 1. Module Structure Template

Each module should follow this structure:
```
modules/{module-name}/
├── entity/              # JPA entities (package-private)
├── repository/          # Data access (package-private)  
├── service/             # Business logic (public interfaces)
├── dto/
│   ├── input/          # Input DTOs with validation
│   ├── output/         # Output DTOs
│   ├── mapper/         # Entity-DTO mappers
│   └── validation/     # Custom validation
├── graphql/
│   └── resolver/       # GraphQL resolvers
└── exception/          # Module-specific exceptions
```

### 2. Testing Strategy Per Module

**Unit Tests**:
- Service layer business logic
- DTO validation rules
- Entity business methods
- Mapper transformations

**Integration Tests**:
- Repository data access
- GraphQL resolver operations  
- Cross-module service calls
- Database transaction handling

**Test Structure**:
```
src/test/java/com/systech/nexus/modules/{module}/
├── service/            # Service unit tests
├── repository/         # Repository integration tests
├── graphql/            # GraphQL integration tests
├── dto/                # DTO validation tests
└── integration/        # Full module integration tests
```

### 3. Database Migration Strategy

**Flyway Migration Pattern**:
```
src/main/resources/db/migration/
├── V001__create_masters_schema.sql     # Already exists
├── V002__create_employee_schema.sql    # Employee module
├── V003__create_system_schema.sql      # System module  
├── V004__create_attendance_schema.sql  # Attendance module
├── V005__create_leave_schema.sql       # Leave module
└── V006__create_payroll_schema.sql     # Payroll module
```

**Migration Guidelines**:
- Each module gets its own database schema
- Foreign key relationships across schemas use UUID references
- Include proper indexes for performance
- Add sample/seed data for development

## Risk Mitigation

### 1. Dependency Management

**Risk**: Circular dependencies between modules
**Mitigation**: 
- Clear dependency hierarchy: Masters → Employee → System → Attendance → Leave → Payroll
- Use events for reverse dependencies
- Regular dependency analysis with ArchUnit

### 2. Performance Considerations

**Risk**: N+1 query problems in GraphQL cross-module calls
**Mitigation**:
- Implement DataLoader pattern in CrossModuleResolver
- Use CompletableFuture for asynchronous processing
- Add caching for frequently accessed reference data

### 3. Transaction Boundaries

**Risk**: Data consistency across multiple modules
**Mitigation**:
- Keep transactions within single modules where possible
- Use Saga pattern for cross-module transactions
- Implement compensating actions for rollbacks

## Success Metrics

### Module Implementation Completion Criteria

1. **Entity Layer**: All entities implemented with proper validation
2. **Service Layer**: All business logic implemented with comprehensive tests
3. **GraphQL Layer**: All queries/mutations implemented and documented
4. **DTO Layer**: Complete input/output DTOs with validation
5. **Integration**: Cross-module relationships working correctly
6. **Testing**: 80%+ test coverage including unit and integration tests
7. **Documentation**: API documentation and technical documentation complete

### Quality Gates

1. **Code Review**: All code reviewed by senior team member
2. **Architecture Review**: Module structure follows established patterns
3. **Security Review**: Proper authorization and data protection
4. **Performance Review**: No significant performance regressions
5. **Integration Review**: Cross-module communication working correctly

## Timeline Summary

**Total Estimated Effort**: 96 hours (12 weeks)

**Phase 1 (Weeks 1-4)**: Employee + System modules
**Phase 2 (Weeks 5-8)**: Attendance + Leave modules  
**Phase 3 (Weeks 9-12)**: Payroll module

**Milestones**:
- Week 4: Core foundation complete (Employee + System)
- Week 8: Operational modules complete (Attendance + Leave)
- Week 12: Full HRMS system complete (Payroll)

This roadmap provides a systematic approach to implementing the remaining modules while maintaining the architectural integrity and patterns established in the masters module foundation.