# Technical Design Document (TDD) - NEXUS Backend Services

**Document Version**: 1.0  
**Created**: 2025-08-30  
**Last Updated**: 2025-08-30  
**Author**: Technical Lead & System Architect  
**Status**: Draft  
**Review Status**: Pending Architecture Review  

---

## Executive Summary

This Technical Design Document (TDD) provides comprehensive technical specifications for implementing the NEXUS HRMS Backend services. The design is based on microservices architecture using Spring Boot 3.x, PostgreSQL 15+, and GraphQL, as established in the corresponding ADRs and PRD.

### Key Design Principles
- **Domain-Driven Design**: Services aligned with HR business domains
- **API-First Development**: GraphQL schemas drive implementation
- **Event-Driven Architecture**: Asynchronous communication between services
- **Security by Design**: Authentication, authorization, and audit trails built-in
- **Cloud-Native**: Containerized, scalable, and observable services

---

## 1. System Architecture Overview

### 1.1 High-Level Architecture

```mermaid
graph TB
    subgraph "Client Layer"
        FE[Frontend Modules]
        MOB[Mobile Apps]
        EXT[External Systems]
    end
    
    subgraph "API Gateway Layer"
        GW[NEXUS Gateway<br/>Port 8080]
    end
    
    subgraph "Business Services Layer"
        EMP[Employee Service<br/>Port 8081]
        ATT[Attendance Service<br/>Port 8082]
        LEA[Leave Service<br/>Port 8083]
        PAY[Payroll Service<br/>Port 8084]
        ADM[Admin Service<br/>Port 8085]
        NOT[Notification Service<br/>Port 8086]
        REP[Reporting Service<br/>Port 8087]
    end
    
    subgraph "Data Layer"
        DB1[(Employee DB)]
        DB2[(Attendance DB)]
        DB3[(Leave DB)]
        DB4[(Payroll DB)]
        DB5[(Admin DB)]
        DB6[(Notification DB)]
        DB7[(Reporting DB)]
    end
    
    subgraph "Infrastructure Layer"
        MQ[Message Queue]
        CACHE[Redis Cache]
        STORAGE[File Storage]
        MONITOR[Monitoring Stack]
    end
    
    FE --> GW
    MOB --> GW
    EXT --> GW
    
    GW --> EMP
    GW --> ATT
    GW --> LEA
    GW --> PAY
    GW --> ADM
    GW --> NOT
    GW --> REP
    
    EMP --> DB1
    ATT --> DB2
    LEA --> DB3
    PAY --> DB4
    ADM --> DB5
    NOT --> DB6
    REP --> DB7
    
    EMP -.-> MQ
    ATT -.-> MQ
    LEA -.-> MQ
    PAY -.-> MQ
    NOT -.-> MQ
    
    ALL_SERVICES --> CACHE
    ALL_SERVICES --> MONITOR
```

### 1.2 Service Communication Patterns

#### Synchronous Communication (GraphQL/HTTP)
- **Client-Gateway**: GraphQL over HTTP/HTTPS
- **Gateway-Services**: GraphQL federation and HTTP for service queries
- **Service-Service**: REST HTTP for direct synchronous communication

#### Asynchronous Communication (Events)
- **Event Bus**: Apache Kafka/RabbitMQ for inter-service events
- **Event Types**: Domain events (EmployeeCreated, LeaveApproved, etc.)
- **Event Store**: Event sourcing for audit trails and state reconstruction

---

## 2. Service-by-Service Technical Design

### 2.1 NEXUS Gateway Service

#### 2.1.1 Responsibilities
- API Gateway and routing
- Authentication and authorization
- Rate limiting and throttling
- Request/response transformation
- Circuit breaker implementation
- API versioning and schema federation

#### 2.1.2 Technical Specifications
```yaml
Service: nexus-gateway
Port: 8080
Technology: Spring Cloud Gateway
Database: Redis (for session and rate limiting)
Dependencies:
  - Spring Cloud Gateway
  - Spring Security OAuth2
  - Redis Template
  - Micrometer
```

#### 2.1.3 Configuration Structure
```yaml
# application.yml
spring:
  cloud:
    gateway:
      routes:
        - id: employee-service
          uri: lb://employee-service
          predicates:
            - Path=/graphql/employee/**
          filters:
            - name: RequestRateLimiter
              args:
                redis-rate-limiter.replenishRate: 100
                redis-rate-limiter.burstCapacity: 200
        - id: leave-service
          uri: lb://leave-service
          predicates:
            - Path=/graphql/leave/**
          filters:
            - StripPrefix=1
  
  security:
    oauth2:
      resourceserver:
        jwt:
          issuer-uri: http://localhost:8080/auth/realms/nexus
```

#### 2.1.4 GraphQL Schema Federation
```java
@Configuration
public class GraphQLFederationConfig {
    
    @Bean
    public GraphQLSchema federatedSchema() {
        return GraphQLSchema.newSchema()
            .query(buildFederatedQueryType())
            .mutation(buildFederatedMutationType())
            .subscription(buildFederatedSubscriptionType())
            .build();
    }
    
    private GraphQLObjectType buildFederatedQueryType() {
        return GraphQLObjectType.newObject()
            .name("Query")
            .field(FieldWiring.newFieldWiring("employees")
                .dataFetcher(employeeServiceDataFetcher))
            .field(FieldWiring.newFieldWiring("leaves")
                .dataFetcher(leaveServiceDataFetcher))
            .build();
    }
}
```

### 2.2 Employee Management Service

#### 2.2.1 Service Overview
- **Domain**: Employee lifecycle and profile management
- **Port**: 8081
- **Database**: nexus_employee_db
- **Key Entities**: Employee, Department, Designation, Document

#### 2.2.2 Domain Model
```java
@Entity
@Table(name = "employees")
@EntityListeners(AuditingEntityListener.class)
public class Employee {
    @Id
    @GeneratedValue(generator = "UUID")
    private UUID id;
    
    @Column(name = "employee_id", unique = true, nullable = false, length = 50)
    private String employeeId;
    
    @Embedded
    private PersonalInfo personalInfo;
    
    @Embedded
    private WorkInfo workInfo;
    
    @Embedded
    private ContactInfo contactInfo;
    
    @OneToMany(mappedBy = "employee", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Set<EmployeeDocument> documents = new HashSet<>();
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "department_id")
    private Department department;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "designation_id")
    private Designation designation;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reporting_manager_id")
    private Employee reportingManager;
    
    @Enumerated(EnumType.STRING)
    private EmployeeStatus status;
    
    @CreationTimestamp
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    private LocalDateTime updatedAt;
    
    @Column(name = "deleted_at")
    private LocalDateTime deletedAt;
}

@Embeddable
public class PersonalInfo {
    @Column(name = "first_name", nullable = false, length = 100)
    private String firstName;
    
    @Column(name = "last_name", nullable = false, length = 100)
    private String lastName;
    
    @Column(name = "date_of_birth")
    private LocalDate dateOfBirth;
    
    @Enumerated(EnumType.STRING)
    private Gender gender;
    
    @Column(name = "marital_status")
    @Enumerated(EnumType.STRING)
    private MaritalStatus maritalStatus;
}

@Embeddable
public class WorkInfo {
    @Column(name = "join_date", nullable = false)
    private LocalDate joinDate;
    
    @Column(name = "confirmation_date")
    private LocalDate confirmationDate;
    
    @Column(name = "probation_end_date")
    private LocalDate probationEndDate;
    
    @Enumerated(EnumType.STRING)
    private EmploymentType employmentType;
    
    @Column(name = "work_location", length = 100)
    private String workLocation;
}
```

#### 2.2.3 GraphQL Schema
```graphql
# Employee Service Schema
type Employee {
  id: ID!
  employeeId: String!
  personalInfo: PersonalInfo!
  workInfo: WorkInfo!
  contactInfo: ContactInfo!
  department: Department
  designation: Designation
  reportingManager: Employee
  documents: [EmployeeDocument!]!
  status: EmployeeStatus!
  createdAt: DateTime!
  updatedAt: DateTime!
}

type PersonalInfo {
  firstName: String!
  lastName: String!
  dateOfBirth: Date
  gender: Gender
  maritalStatus: MaritalStatus
}

type WorkInfo {
  joinDate: Date!
  confirmationDate: Date
  probationEndDate: Date
  employmentType: EmploymentType!
  workLocation: String
}

enum EmployeeStatus {
  ACTIVE
  INACTIVE
  TERMINATED
  ON_LEAVE
}

type Query {
  employee(id: ID!): Employee
  employees(filter: EmployeeFilter, pagination: PaginationInput): EmployeeConnection!
  searchEmployees(query: String!, limit: Int = 10): [Employee!]!
}

type Mutation {
  createEmployee(input: CreateEmployeeInput!): CreateEmployeePayload!
  updateEmployee(id: ID!, input: UpdateEmployeeInput!): UpdateEmployeePayload!
  deleteEmployee(id: ID!): DeleteEmployeePayload!
  uploadEmployeeDocument(employeeId: ID!, file: Upload!): UploadDocumentPayload!
}

type Subscription {
  employeeStatusChanged(employeeId: ID): Employee!
  employeeCreated: Employee!
  employeeUpdated: Employee!
}
```

#### 2.2.4 Service Layer Implementation
```java
@Service
@Transactional
@PreAuthorize("hasRole('HR_ADMIN')")
public class EmployeeService {
    
    @Autowired
    private EmployeeRepository employeeRepository;
    
    @Autowired
    private DepartmentRepository departmentRepository;
    
    @Autowired
    private ApplicationEventPublisher eventPublisher;
    
    @Autowired
    private EmployeeMapper employeeMapper;
    
    public Employee createEmployee(CreateEmployeeCommand command) {
        // Validate employee ID uniqueness
        if (employeeRepository.existsByEmployeeId(command.getEmployeeId())) {
            throw new EmployeeIdAlreadyExistsException(command.getEmployeeId());
        }
        
        // Validate department exists
        Department department = departmentRepository.findById(command.getDepartmentId())
            .orElseThrow(() -> new DepartmentNotFoundException(command.getDepartmentId()));
        
        // Create employee entity
        Employee employee = Employee.builder()
            .employeeId(command.getEmployeeId())
            .personalInfo(command.getPersonalInfo())
            .workInfo(command.getWorkInfo())
            .department(department)
            .status(EmployeeStatus.ACTIVE)
            .build();
        
        // Save employee
        Employee savedEmployee = employeeRepository.save(employee);
        
        // Publish domain event
        EmployeeCreatedEvent event = new EmployeeCreatedEvent(
            savedEmployee.getId(),
            savedEmployee.getEmployeeId(),
            savedEmployee.getPersonalInfo().getFirstName(),
            savedEmployee.getPersonalInfo().getLastName(),
            savedEmployee.getDepartment().getId()
        );
        eventPublisher.publishEvent(event);
        
        return savedEmployee;
    }
    
    @Cacheable(value = "employees", key = "#id")
    public Optional<Employee> findById(UUID id) {
        return employeeRepository.findByIdAndDeletedAtIsNull(id);
    }
    
    public Page<Employee> findEmployees(EmployeeFilter filter, Pageable pageable) {
        return employeeRepository.findAll(
            EmployeeSpecifications.withFilter(filter),
            pageable
        );
    }
    
    @CacheEvict(value = "employees", key = "#result.id")
    public Employee updateEmployee(UUID id, UpdateEmployeeCommand command) {
        Employee employee = employeeRepository.findById(id)
            .orElseThrow(() -> new EmployeeNotFoundException(id));
        
        // Update fields
        employeeMapper.updateEmployeeFromCommand(employee, command);
        
        Employee updatedEmployee = employeeRepository.save(employee);
        
        // Publish update event
        eventPublisher.publishEvent(new EmployeeUpdatedEvent(updatedEmployee));
        
        return updatedEmployee;
    }
    
    @CacheEvict(value = "employees", key = "#id")
    public void deleteEmployee(UUID id) {
        Employee employee = employeeRepository.findById(id)
            .orElseThrow(() -> new EmployeeNotFoundException(id));
        
        // Soft delete
        employee.setDeletedAt(LocalDateTime.now());
        employee.setStatus(EmployeeStatus.TERMINATED);
        
        employeeRepository.save(employee);
        
        // Publish deletion event
        eventPublisher.publishEvent(new EmployeeDeletedEvent(employee));
    }
}
```

#### 2.2.5 GraphQL Controller Implementation
```java
@Controller
public class EmployeeGraphQLController {
    
    @Autowired
    private EmployeeService employeeService;
    
    @QueryMapping
    public Employee employee(@Argument String id) {
        return employeeService.findById(UUID.fromString(id))
            .orElseThrow(() -> new EmployeeNotFoundException(id));
    }
    
    @QueryMapping
    public EmployeeConnection employees(
            @Argument EmployeeFilter filter,
            @Argument PaginationInput pagination) {
        
        Pageable pageable = PageRequest.of(
            pagination.getOffset() / pagination.getLimit(),
            pagination.getLimit(),
            Sort.by("createdAt").descending()
        );
        
        Page<Employee> employeePage = employeeService.findEmployees(filter, pageable);
        
        return EmployeeConnection.builder()
            .edges(employeePage.getContent().stream()
                .map(emp -> EmployeeEdge.builder()
                    .node(emp)
                    .cursor(Base64.getEncoder().encodeToString(emp.getId().toString().getBytes()))
                    .build())
                .collect(Collectors.toList()))
            .pageInfo(PageInfo.builder()
                .hasNextPage(employeePage.hasNext())
                .hasPreviousPage(employeePage.hasPrevious())
                .startCursor(employeePage.getContent().isEmpty() ? null : 
                    Base64.getEncoder().encodeToString(employeePage.getContent().get(0).getId().toString().getBytes()))
                .endCursor(employeePage.getContent().isEmpty() ? null :
                    Base64.getEncoder().encodeToString(employeePage.getContent().get(employeePage.getContent().size() - 1).getId().toString().getBytes()))
                .build())
            .totalCount((int) employeePage.getTotalElements())
            .build();
    }
    
    @MutationMapping
    @PreAuthorize("hasRole('HR_ADMIN')")
    public CreateEmployeePayload createEmployee(@Argument CreateEmployeeInput input) {
        try {
            CreateEmployeeCommand command = employeeMapper.toCommand(input);
            Employee employee = employeeService.createEmployee(command);
            
            return CreateEmployeePayload.builder()
                .employee(employee)
                .success(true)
                .build();
        } catch (Exception e) {
            return CreateEmployeePayload.builder()
                .success(false)
                .errors(List.of(
                    ErrorPayload.builder()
                        .message(e.getMessage())
                        .code("EMPLOYEE_CREATION_FAILED")
                        .build()
                ))
                .build();
        }
    }
    
    @SchemaMapping
    public CompletableFuture<Department> department(Employee employee, DataLoader<UUID, Department> departmentLoader) {
        return departmentLoader.load(employee.getDepartment().getId());
    }
    
    @SubscriptionMapping
    public Flux<Employee> employeeStatusChanged(@Argument String employeeId) {
        return employeeEventPublisher.getEmployeeUpdates()
            .filter(event -> employeeId == null || event.getEmployeeId().equals(employeeId))
            .map(event -> employeeService.findById(UUID.fromString(event.getEmployeeId())).orElse(null))
            .filter(Objects::nonNull);
    }
}
```

### 2.3 Leave Management Service

#### 2.3.1 Service Overview
- **Domain**: Leave applications, approvals, and balance management
- **Port**: 8083
- **Database**: nexus_leave_db
- **Key Entities**: LeaveApplication, LeaveBalance, LeaveType, LeavePolicy

#### 2.3.2 Domain Model
```java
@Entity
@Table(name = "leave_applications")
public class LeaveApplication {
    @Id
    @GeneratedValue(generator = "UUID")
    private UUID id;
    
    @Column(name = "application_number", unique = true)
    private String applicationNumber;
    
    @Column(name = "employee_id", nullable = false)
    private UUID employeeId;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "leave_type_id")
    private LeaveType leaveType;
    
    @Column(name = "start_date", nullable = false)
    private LocalDate startDate;
    
    @Column(name = "end_date", nullable = false)
    private LocalDate endDate;
    
    @Column(name = "total_days", nullable = false)
    private BigDecimal totalDays;
    
    @Enumerated(EnumType.STRING)
    private LeaveStatus status;
    
    @Column(name = "reason", length = 1000)
    private String reason;
    
    @Column(name = "applied_date")
    private LocalDateTime appliedDate;
    
    @OneToMany(mappedBy = "leaveApplication", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<LeaveApproval> approvals = new ArrayList<>();
    
    @OneToMany(mappedBy = "leaveApplication", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Set<LeaveDocument> documents = new HashSet<>();
}

@Entity
@Table(name = "leave_balances")
public class LeaveBalance {
    @Id
    @GeneratedValue(generator = "UUID")
    private UUID id;
    
    @Column(name = "employee_id", nullable = false)
    private UUID employeeId;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "leave_type_id")
    private LeaveType leaveType;
    
    @Column(name = "year", nullable = false)
    private Integer year;
    
    @Column(name = "allocated_days", precision = 10, scale = 2)
    private BigDecimal allocatedDays;
    
    @Column(name = "used_days", precision = 10, scale = 2)
    private BigDecimal usedDays;
    
    @Column(name = "pending_days", precision = 10, scale = 2)
    private BigDecimal pendingDays;
    
    @Column(name = "available_days", precision = 10, scale = 2)
    private BigDecimal availableDays;
}
```

#### 2.3.3 Leave Approval Workflow
```java
@Service
@Transactional
public class LeaveApprovalService {
    
    @Autowired
    private LeaveApplicationRepository leaveApplicationRepository;
    
    @Autowired
    private EmployeeServiceClient employeeServiceClient;
    
    @Autowired
    private NotificationService notificationService;
    
    @Autowired
    private ApplicationEventPublisher eventPublisher;
    
    public LeaveApplication applyForLeave(ApplyLeaveCommand command) {
        // Validate leave balance
        LeaveBalance balance = leaveBalanceService.getBalance(
            command.getEmployeeId(), 
            command.getLeaveTypeId(), 
            command.getStartDate().getYear()
        );
        
        if (balance.getAvailableDays().compareTo(command.getTotalDays()) < 0) {
            throw new InsufficientLeaveBalanceException(
                command.getEmployeeId(), 
                command.getLeaveTypeId(), 
                balance.getAvailableDays()
            );
        }
        
        // Create leave application
        LeaveApplication application = LeaveApplication.builder()
            .applicationNumber(generateApplicationNumber())
            .employeeId(command.getEmployeeId())
            .leaveType(leaveTypeRepository.findById(command.getLeaveTypeId())
                .orElseThrow(() -> new LeaveTypeNotFoundException(command.getLeaveTypeId())))
            .startDate(command.getStartDate())
            .endDate(command.getEndDate())
            .totalDays(command.getTotalDays())
            .reason(command.getReason())
            .status(LeaveStatus.PENDING)
            .appliedDate(LocalDateTime.now())
            .build();
        
        LeaveApplication savedApplication = leaveApplicationRepository.save(application);
        
        // Update pending balance
        leaveBalanceService.addPendingDays(
            command.getEmployeeId(), 
            command.getLeaveTypeId(), 
            command.getTotalDays()
        );
        
        // Start approval workflow
        initiateApprovalWorkflow(savedApplication);
        
        // Publish event
        eventPublisher.publishEvent(new LeaveApplicationCreatedEvent(savedApplication));
        
        return savedApplication;
    }
    
    private void initiateApprovalWorkflow(LeaveApplication application) {
        // Get reporting manager from Employee Service
        Employee employee = employeeServiceClient.getEmployee(application.getEmployeeId());
        
        if (employee.getReportingManager() != null) {
            LeaveApproval approval = LeaveApproval.builder()
                .leaveApplication(application)
                .approverId(employee.getReportingManager().getId())
                .level(1)
                .status(ApprovalStatus.PENDING)
                .createdDate(LocalDateTime.now())
                .build();
            
            leaveApprovalRepository.save(approval);
            
            // Send notification to manager
            notificationService.sendLeaveApprovalNotification(approval);
        }
    }
    
    @EventListener
    @Async
    public void handleApprovalDecision(LeaveApprovalDecisionEvent event) {
        LeaveApplication application = leaveApplicationRepository.findById(event.getApplicationId())
            .orElseThrow(() -> new LeaveApplicationNotFoundException(event.getApplicationId()));
        
        if (event.getDecision() == ApprovalDecision.APPROVED) {
            // Check if all required approvals are completed
            if (areAllApprovalsCompleted(application)) {
                application.setStatus(LeaveStatus.APPROVED);
                
                // Update leave balance
                leaveBalanceService.consumeLeave(
                    application.getEmployeeId(),
                    application.getLeaveType().getId(),
                    application.getTotalDays()
                );
                
                // Publish approved event
                eventPublisher.publishEvent(new LeaveApprovedEvent(application));
            }
        } else {
            application.setStatus(LeaveStatus.REJECTED);
            
            // Restore pending balance
            leaveBalanceService.restorePendingDays(
                application.getEmployeeId(),
                application.getLeaveType().getId(),
                application.getTotalDays()
            );
            
            // Publish rejected event
            eventPublisher.publishEvent(new LeaveRejectedEvent(application));
        }
        
        leaveApplicationRepository.save(application);
    }
}
```

### 2.4 Payroll Management Service

#### 2.4.1 Service Overview
- **Domain**: Salary calculations, tax computations, and payslip generation
- **Port**: 8084
- **Database**: nexus_payroll_db
- **Key Entities**: SalaryStructure, PayrollProcessing, TaxCalculation, Payslip

#### 2.4.2 Payroll Processing Engine
```java
@Service
@Transactional
public class PayrollProcessingService {
    
    @Autowired
    private SalaryStructureRepository salaryStructureRepository;
    
    @Autowired
    private AttendanceServiceClient attendanceServiceClient;
    
    @Autowired
    private LeaveServiceClient leaveServiceClient;
    
    @Autowired
    private TaxCalculationService taxCalculationService;
    
    public PayrollProcessing processPayroll(UUID employeeId, YearMonth payrollMonth) {
        // Get salary structure
        SalaryStructure salaryStructure = salaryStructureRepository
            .findByEmployeeIdAndEffectiveDate(employeeId, payrollMonth.atDay(1))
            .orElseThrow(() -> new SalaryStructureNotFoundException(employeeId));
        
        // Get attendance data
        AttendanceData attendance = attendanceServiceClient
            .getMonthlyAttendance(employeeId, payrollMonth);
        
        // Get leave data
        LeaveData leaves = leaveServiceClient
            .getMonthlyLeaves(employeeId, payrollMonth);
        
        // Calculate earnings
        PayrollCalculation calculation = PayrollCalculation.builder()
            .employeeId(employeeId)
            .payrollMonth(payrollMonth)
            .salaryStructure(salaryStructure)
            .attendance(attendance)
            .leaves(leaves)
            .build();
        
        // Basic salary calculation
        BigDecimal basicSalary = calculateBasicSalary(calculation);
        BigDecimal hra = calculateHRA(basicSalary, salaryStructure);
        BigDecimal otherAllowances = calculateOtherAllowances(salaryStructure);
        BigDecimal overtimeAmount = calculateOvertimeAmount(attendance, salaryStructure);
        
        BigDecimal grossSalary = basicSalary
            .add(hra)
            .add(otherAllowances)
            .add(overtimeAmount);
        
        // Deduction calculations
        BigDecimal pf = calculatePF(basicSalary);
        BigDecimal esi = calculateESI(grossSalary);
        BigDecimal professionalTax = calculateProfessionalTax(grossSalary);
        BigDecimal lop = calculateLossOfPay(leaves, salaryStructure);
        
        // Tax calculation
        TaxCalculation taxCalculation = taxCalculationService
            .calculateTax(employeeId, grossSalary, payrollMonth);
        BigDecimal incomeTax = taxCalculation.getMonthlyTax();
        
        BigDecimal totalDeductions = pf
            .add(esi)
            .add(professionalTax)
            .add(lop)
            .add(incomeTax);
        
        BigDecimal netSalary = grossSalary.subtract(totalDeductions);
        
        // Create payroll record
        PayrollProcessing payroll = PayrollProcessing.builder()
            .employeeId(employeeId)
            .payrollMonth(payrollMonth)
            .salaryStructureId(salaryStructure.getId())
            .basicSalary(basicSalary)
            .hra(hra)
            .otherAllowances(otherAllowances)
            .overtimeAmount(overtimeAmount)
            .grossSalary(grossSalary)
            .providentFund(pf)
            .esi(esi)
            .professionalTax(professionalTax)
            .lossOfPay(lop)
            .incomeTax(incomeTax)
            .totalDeductions(totalDeductions)
            .netSalary(netSalary)
            .status(PayrollStatus.CALCULATED)
            .processedDate(LocalDateTime.now())
            .build();
        
        PayrollProcessing savedPayroll = payrollProcessingRepository.save(payroll);
        
        // Generate payslip
        Payslip payslip = payslipService.generatePayslip(savedPayroll);
        
        // Publish event
        eventPublisher.publishEvent(new PayrollProcessedEvent(savedPayroll, payslip));
        
        return savedPayroll;
    }
    
    private BigDecimal calculateBasicSalary(PayrollCalculation calculation) {
        BigDecimal monthlyBasic = calculation.getSalaryStructure().getBasicSalary();
        int totalDaysInMonth = calculation.getPayrollMonth().lengthOfMonth();
        int workedDays = calculation.getAttendance().getWorkedDays();
        
        // Proportionate salary for partial months
        return monthlyBasic
            .multiply(BigDecimal.valueOf(workedDays))
            .divide(BigDecimal.valueOf(totalDaysInMonth), 2, RoundingMode.HALF_UP);
    }
}
```

---

## 3. Database Design

### 3.1 Database Schema Strategy

#### Per-Service Database Design
```sql
-- Employee Service Database Schema
CREATE DATABASE nexus_employee_db;

CREATE TABLE departments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    code VARCHAR(20) UNIQUE NOT NULL,
    description TEXT,
    parent_department_id UUID REFERENCES departments(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE designations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(100) NOT NULL,
    code VARCHAR(20) UNIQUE NOT NULL,
    level INTEGER NOT NULL,
    department_id UUID REFERENCES departments(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE employees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id VARCHAR(50) UNIQUE NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    date_of_birth DATE,
    gender VARCHAR(10),
    marital_status VARCHAR(20),
    join_date DATE NOT NULL,
    confirmation_date DATE,
    probation_end_date DATE,
    employment_type VARCHAR(20) NOT NULL,
    work_location VARCHAR(100),
    department_id UUID REFERENCES departments(id),
    designation_id UUID REFERENCES designations(id),
    reporting_manager_id UUID REFERENCES employees(id),
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL
);

-- Indexes for performance
CREATE INDEX idx_employees_employee_id ON employees(employee_id);
CREATE INDEX idx_employees_email ON employees(email);
CREATE INDEX idx_employees_department ON employees(department_id);
CREATE INDEX idx_employees_manager ON employees(reporting_manager_id);
CREATE INDEX idx_employees_status ON employees(status);
CREATE INDEX idx_employees_deleted ON employees(deleted_at) WHERE deleted_at IS NULL;
```

### 3.2 Audit Trail Implementation
```sql
-- Audit log table for all services
CREATE TABLE audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    table_name VARCHAR(50) NOT NULL,
    operation VARCHAR(10) NOT NULL, -- INSERT, UPDATE, DELETE
    row_id UUID NOT NULL,
    old_values JSONB,
    new_values JSONB,
    changed_by UUID NOT NULL,
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    service_name VARCHAR(50) NOT NULL,
    request_id VARCHAR(100)
);

-- Audit trigger function
CREATE OR REPLACE FUNCTION audit_trigger()
RETURNS TRIGGER AS $$
DECLARE
    audit_row audit_log%ROWTYPE;
BEGIN
    audit_row.table_name = TG_TABLE_NAME;
    audit_row.operation = TG_OP;
    audit_row.service_name = current_setting('app.service_name', true);
    audit_row.request_id = current_setting('app.request_id', true);
    audit_row.changed_by = current_setting('app.user_id')::UUID;
    audit_row.changed_at = CURRENT_TIMESTAMP;
    
    IF TG_OP = 'DELETE' THEN
        audit_row.row_id = OLD.id;
        audit_row.old_values = to_jsonb(OLD);
        INSERT INTO audit_log SELECT audit_row.*;
        RETURN OLD;
    ELSIF TG_OP = 'UPDATE' THEN
        audit_row.row_id = NEW.id;
        audit_row.old_values = to_jsonb(OLD);
        audit_row.new_values = to_jsonb(NEW);
        INSERT INTO audit_log SELECT audit_row.*;
        RETURN NEW;
    ELSIF TG_OP = 'INSERT' THEN
        audit_row.row_id = NEW.id;
        audit_row.new_values = to_jsonb(NEW);
        INSERT INTO audit_log SELECT audit_row.*;
        RETURN NEW;
    END IF;
    
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Apply audit trigger to all tables
CREATE TRIGGER employees_audit_trigger
    AFTER INSERT OR UPDATE OR DELETE ON employees
    FOR EACH ROW EXECUTE FUNCTION audit_trigger();
```

---

## 4. Security Implementation

### 4.1 Authentication and Authorization

#### JWT Configuration
```java
@Configuration
@EnableWebSecurity
@EnableMethodSecurity(prePostEnabled = true)
public class SecurityConfig {
    
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(authz -> authz
                .requestMatchers("/actuator/health", "/graphql-playground").permitAll()
                .requestMatchers("/graphql").authenticated()
                .anyRequest().authenticated()
            )
            .oauth2ResourceServer(oauth2 -> oauth2
                .jwt(jwt -> jwt
                    .jwtDecoder(jwtDecoder())
                    .jwtAuthenticationConverter(jwtAuthenticationConverter())
                )
            );
        
        return http.build();
    }
    
    @Bean
    public JwtDecoder jwtDecoder() {
        String jwkSetUri = "http://localhost:8080/auth/realms/nexus/protocol/openid_connect/certs";
        return JwtDecoders.fromOidcIssuerLocation(jwkSetUri);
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

#### Method-Level Security
```java
@Service
public class EmployeeService {
    
    @PreAuthorize("hasRole('HR_ADMIN') or @securityService.isEmployeeOwner(#employeeId, authentication.name)")
    public Employee getEmployee(UUID employeeId) {
        return employeeRepository.findById(employeeId)
            .orElseThrow(() -> new EmployeeNotFoundException(employeeId));
    }
    
    @PreAuthorize("hasRole('HR_ADMIN')")
    public Employee createEmployee(CreateEmployeeCommand command) {
        // Implementation
    }
    
    @PreAuthorize("hasRole('MANAGER') and @securityService.isTeamMember(#employeeId, authentication.name)")
    public List<LeaveApplication> getTeamLeaves(UUID employeeId) {
        // Implementation
    }
}
```

### 4.2 Data Encryption

#### Field-Level Encryption
```java
@Entity
public class Employee {
    
    @Column(name = "ssn")
    @Convert(converter = EncryptedStringConverter.class)
    private String socialSecurityNumber;
    
    @Column(name = "bank_account")
    @Convert(converter = EncryptedStringConverter.class)
    private String bankAccountNumber;
}

@Converter
public class EncryptedStringConverter implements AttributeConverter<String, String> {
    
    @Autowired
    private EncryptionService encryptionService;
    
    @Override
    public String convertToDatabaseColumn(String attribute) {
        return encryptionService.encrypt(attribute);
    }
    
    @Override
    public String convertToEntityAttribute(String dbData) {
        return encryptionService.decrypt(dbData);
    }
}
```

---

## 5. Event-Driven Architecture

### 5.1 Event Publishing
```java
@Component
public class DomainEventPublisher {
    
    @Autowired
    private KafkaTemplate<String, Object> kafkaTemplate;
    
    @EventListener
    @Async
    public void handleEmployeeCreatedEvent(EmployeeCreatedEvent event) {
        EmployeeCreatedMessage message = EmployeeCreatedMessage.builder()
            .employeeId(event.getEmployeeId())
            .employeeNumber(event.getEmployeeNumber())
            .firstName(event.getFirstName())
            .lastName(event.getLastName())
            .departmentId(event.getDepartmentId())
            .eventTime(event.getEventTime())
            .build();
        
        kafkaTemplate.send("employee-events", event.getEmployeeId(), message);
    }
}
```

### 5.2 Event Consumption
```java
@Component
public class PayrollEventHandler {
    
    @KafkaListener(topics = "employee-events", groupId = "payroll-service")
    public void handleEmployeeCreated(EmployeeCreatedMessage message) {
        // Create initial salary structure
        SalaryStructure defaultStructure = SalaryStructure.builder()
            .employeeId(UUID.fromString(message.getEmployeeId()))
            .basicSalary(new BigDecimal("50000"))
            .hra(new BigDecimal("20000"))
            .effectiveDate(LocalDate.now())
            .status(SalaryStructureStatus.ACTIVE)
            .build();
        
        salaryStructureRepository.save(defaultStructure);
    }
    
    @KafkaListener(topics = "leave-events", groupId = "payroll-service")
    public void handleLeaveApproved(LeaveApprovedMessage message) {
        // Update payroll calculations for leave deductions
        payrollService.updateLeaveDeductions(message.getEmployeeId(), message.getLeaveDetails());
    }
}
```

---

## 6. Monitoring and Observability

### 6.1 Application Metrics
```java
@Configuration
public class MetricsConfig {
    
    @Bean
    public TimedAspect timedAspect(MeterRegistry registry) {
        return new TimedAspect(registry);
    }
    
    @Bean
    public CounterService counterService(MeterRegistry registry) {
        return new CounterService(registry);
    }
}

@Service
public class EmployeeService {
    
    @Timed(name = "employee_creation_time", description = "Time taken to create employee")
    @Counted(name = "employee_creation_count", description = "Number of employees created")
    public Employee createEmployee(CreateEmployeeCommand command) {
        // Implementation
    }
}
```

### 6.2 Health Checks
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
                    .withDetail("database", "Available")
                    .build();
            }
        } catch (SQLException e) {
            return Health.down(e)
                .withDetail("database", "Unavailable")
                .build();
        }
        return Health.down()
            .withDetail("database", "Connection validation failed")
            .build();
    }
}
```

---

## 7. Testing Strategy

### 7.1 Unit Testing
```java
@ExtendWith(MockitoExtension.class)
class EmployeeServiceTest {
    
    @Mock
    private EmployeeRepository employeeRepository;
    
    @Mock
    private ApplicationEventPublisher eventPublisher;
    
    @InjectMocks
    private EmployeeService employeeService;
    
    @Test
    void shouldCreateEmployeeSuccessfully() {
        // Given
        CreateEmployeeCommand command = CreateEmployeeCommand.builder()
            .employeeId("EMP001")
            .firstName("John")
            .lastName("Doe")
            .build();
        
        Employee savedEmployee = Employee.builder()
            .id(UUID.randomUUID())
            .employeeId("EMP001")
            .build();
        
        when(employeeRepository.save(any(Employee.class))).thenReturn(savedEmployee);
        
        // When
        Employee result = employeeService.createEmployee(command);
        
        // Then
        assertThat(result.getEmployeeId()).isEqualTo("EMP001");
        verify(eventPublisher).publishEvent(any(EmployeeCreatedEvent.class));
    }
}
```

### 7.2 Integration Testing
```java
@SpringBootTest
@TestContainers
@Transactional
class EmployeeServiceIntegrationTest {
    
    @Container
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:15")
            .withDatabaseName("test_employee_db")
            .withUsername("test")
            .withPassword("test");
    
    @Autowired
    private EmployeeService employeeService;
    
    @Test
    void shouldPersistEmployeeInDatabase() {
        // Given
        CreateEmployeeCommand command = CreateEmployeeCommand.builder()
            .employeeId("EMP001")
            .firstName("John")
            .lastName("Doe")
            .build();
        
        // When
        Employee employee = employeeService.createEmployee(command);
        
        // Then
        assertThat(employee.getId()).isNotNull();
        
        Employee retrieved = employeeService.findById(employee.getId()).orElse(null);
        assertThat(retrieved).isNotNull();
        assertThat(retrieved.getEmployeeId()).isEqualTo("EMP001");
    }
}
```

---

## 8. Deployment Architecture

### 8.1 Container Configuration
```dockerfile
FROM openjdk:17-jre-slim

# Add application user
RUN addgroup --system nexus && adduser --system --ingroup nexus nexus

# Set working directory
WORKDIR /app

# Copy application jar
COPY target/nexus-employee-service-*.jar app.jar

# Change ownership
RUN chown nexus:nexus app.jar

# Switch to non-root user
USER nexus

# Health check
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD curl -f http://localhost:8081/actuator/health || exit 1

# Expose port
EXPOSE 8081

# Start application
ENTRYPOINT ["java", "-jar", "app.jar"]
```

### 8.2 Kubernetes Deployment
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: employee-service
  labels:
    app: employee-service
spec:
  replicas: 3
  selector:
    matchLabels:
      app: employee-service
  template:
    metadata:
      labels:
        app: employee-service
    spec:
      containers:
      - name: employee-service
        image: nexus/employee-service:latest
        ports:
        - containerPort: 8081
        env:
        - name: SPRING_PROFILES_ACTIVE
          value: "production"
        - name: DB_HOST
          valueFrom:
            secretKeyRef:
              name: database-secret
              key: host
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
            port: 8081
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /actuator/health/readiness
            port: 8081
          initialDelaySeconds: 20
          periodSeconds: 5
```

---

## 9. Performance Optimization

### 9.1 Database Query Optimization
```java
@Repository
public interface EmployeeRepository extends JpaRepository<Employee, UUID> {
    
    @Query("""
        SELECT e FROM Employee e 
        LEFT JOIN FETCH e.department d 
        LEFT JOIN FETCH e.designation des 
        WHERE e.id = :id AND e.deletedAt IS NULL
        """)
    Optional<Employee> findByIdWithDepartmentAndDesignation(@Param("id") UUID id);
    
    @Query("""
        SELECT e FROM Employee e 
        WHERE (:departmentId IS NULL OR e.department.id = :departmentId)
        AND (:status IS NULL OR e.status = :status)
        AND e.deletedAt IS NULL
        """)
    Page<Employee> findEmployeesWithFilters(
        @Param("departmentId") UUID departmentId,
        @Param("status") EmployeeStatus status,
        Pageable pageable
    );
}
```

### 9.2 Caching Strategy
```java
@Configuration
@EnableCaching
public class CacheConfig {
    
    @Bean
    public CacheManager cacheManager() {
        RedisCacheManager.Builder builder = RedisCacheManager
            .RedisCacheManagerBuilder
            .fromConnectionFactory(redisConnectionFactory())
            .cacheDefaults(cacheConfiguration());
        
        return builder.build();
    }
    
    private RedisCacheConfiguration cacheConfiguration() {
        return RedisCacheConfiguration.defaultCacheConfig()
            .entryTtl(Duration.ofMinutes(30))
            .serializeKeysWith(RedisSerializationContext.SerializationPair
                .fromSerializer(new StringRedisSerializer()))
            .serializeValuesWith(RedisSerializationContext.SerializationPair
                .fromSerializer(new GenericJackson2JsonRedisSerializer()));
    }
}
```

---

## 10. Error Handling and Logging

### 10.1 Global Exception Handler
```java
@ControllerAdvice
public class GraphQLExceptionHandler {
    
    @ExceptionHandler(EmployeeNotFoundException.class)
    public DataFetcherExceptionResolverAdapter handleEmployeeNotFound(EmployeeNotFoundException ex) {
        return DataFetcherExceptionResolverAdapter.newResolverAdapter()
            .error(GraphqlErrorBuilder.newError()
                .message("Employee not found")
                .errorType(ErrorType.DataFetchingException)
                .extension("code", "EMPLOYEE_NOT_FOUND")
                .extension("employeeId", ex.getEmployeeId())
                .build())
            .build();
    }
    
    @ExceptionHandler(ValidationException.class)
    public DataFetcherExceptionResolverAdapter handleValidation(ValidationException ex) {
        return DataFetcherExceptionResolverAdapter.newResolverAdapter()
            .error(GraphqlErrorBuilder.newError()
                .message("Validation failed")
                .errorType(ErrorType.ValidationError)
                .extension("code", "VALIDATION_ERROR")
                .extension("violations", ex.getViolations())
                .build())
            .build();
    }
}
```

### 10.2 Structured Logging
```java
@Component
public class LoggingAspect {
    
    private static final Logger log = LoggerFactory.getLogger(LoggingAspect.class);
    
    @Around("@annotation(org.springframework.web.bind.annotation.PostMapping)")
    public Object logExecution(ProceedingJoinPoint joinPoint) throws Throwable {
        String methodName = joinPoint.getSignature().getName();
        String className = joinPoint.getTarget().getClass().getSimpleName();
        
        MDC.put("method", methodName);
        MDC.put("class", className);
        
        long startTime = System.currentTimeMillis();
        
        try {
            log.info("Executing {}.{}", className, methodName);
            Object result = joinPoint.proceed();
            
            long executionTime = System.currentTimeMillis() - startTime;
            log.info("Completed {}.{} in {}ms", className, methodName, executionTime);
            
            return result;
        } catch (Exception e) {
            long executionTime = System.currentTimeMillis() - startTime;
            log.error("Failed {}.{} after {}ms: {}", className, methodName, executionTime, e.getMessage());
            throw e;
        } finally {
            MDC.clear();
        }
    }
}
```

---

## 11. Success Metrics and KPIs

### 11.1 Technical Performance Metrics
- **API Response Time**: <200ms for 95% of GraphQL queries
- **Database Query Performance**: <100ms for 90% of database operations  
- **Service Uptime**: 99.9% availability per service
- **Error Rate**: <0.1% error rate across all endpoints
- **Memory Usage**: <1GB per service under normal load
- **CPU Utilization**: <70% under normal load

### 11.2 Development and Operational Metrics
- **Code Coverage**: >80% test coverage across all services
- **Build Time**: <5 minutes for complete build and test cycle
- **Deployment Frequency**: Daily deployments with zero downtime
- **Mean Time to Recovery**: <15 minutes for service-specific issues
- **Feature Delivery**: 40% improvement in feature development speed

---

## 12. Future Enhancements

### 12.1 Planned Improvements
- **Event Sourcing**: Implement for complete audit trails
- **CQRS**: Separate command and query responsibilities
- **GraphQL Federation**: Distribute schema ownership to services
- **Distributed Caching**: Redis Cluster for high availability
- **Circuit Breaker**: Resilience patterns for service communication

### 12.2 Technology Evolution
- **Native Compilation**: GraalVM for faster startup times
- **Reactive Streams**: WebFlux for non-blocking operations
- **Service Mesh**: Istio for advanced traffic management
- **Serverless**: Evaluate for event processing functions

---

## 13. Related Documents

### 13.1 Architecture References
- [[PRD-NEXUS-Backend]] - Product Requirements Document
- [[ADR-Index]] - Architecture Decision Records
- [[Database Design Document]] - Detailed schema specifications
- [[API Design Specification]] - Complete GraphQL schemas

### 13.2 Implementation Guides
- [[Development Roadmap]] - Phased implementation timeline
- [[Testing Strategy]] - Comprehensive testing approach
- [[Security Requirements]] - Security implementation details
- [[Deployment Strategy]] - DevOps and deployment procedures

---

**Tags**: #backend #technical-design #microservices #spring-boot #graphql #postgresql #architecture

**Review Schedule**:
- **Technical Review**: Weekly during development phase
- **Architecture Review**: Monthly with system architects
- **Security Review**: Before each major release
- **Performance Review**: Quarterly with load testing

**Document Status**: This TDD serves as the definitive technical specification for NEXUS Backend implementation. All development work should align with the designs and patterns outlined in this document.

---

*This Technical Design Document provides the blueprint for implementing a scalable, maintainable, and secure NEXUS Backend system that will serve as the foundation for modern HR management operations.*