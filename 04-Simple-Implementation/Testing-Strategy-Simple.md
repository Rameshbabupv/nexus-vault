# Testing Strategy (Simple)
## NEXUS Backend HRMS - Test-Driven Development Approach

**Version**: 1.0  
**Created**: August 31, 2025  
**Model Used**: Claude Opus 4.1 (claude-opus-4-1-20250805)  
**Approach**: Test-Driven Development (TDD) methodology  
**Target**: Small-to-medium organizations with practical testing needs  

---

## 🎯 Testing Philosophy

### Test-Driven Development (TDD) First
```
Red → Green → Refactor
 ↓      ↓        ↓
Fail → Pass → Improve
```

**Core Principles:**
1. **Write tests FIRST** - No production code without a failing test
2. **Minimal implementation** - Write just enough code to pass the test
3. **Refactor with confidence** - Tests provide safety net for improvements
4. **Living documentation** - Tests serve as executable specifications

### Testing Pyramid for NEXUS
```
        /\
       /E2E\     ← Few, expensive, slow (5%)
      /____\
     /      \
    /Integration\ ← Some, moderate cost/speed (25%)
   /____________\
  /              \
 /   Unit Tests   \ ← Many, cheap, fast (70%)
/________________\
```

---

## 📋 Test Categories and Strategy

### 1. Unit Tests (70% of tests)

#### Purpose
- Test individual components in isolation
- Fast execution (< 1 second per test)
- No external dependencies (database, network, file system)
- High code coverage target (>90%)

#### What to Test
```yaml
Service Layer:
  - Business logic validation
  - Error handling scenarios  
  - Input validation
  - Domain calculations

Repository Layer:
  - Custom query methods
  - Data mapping correctness
  - Repository method behavior

Utility Classes:
  - Helper functions
  - Data transformations
  - Calculations and algorithms

GraphQL Resolvers:
  - Data fetching logic
  - Input validation
  - Authorization checks
```

#### Unit Test Example - TDD Approach
```java
// Step 1: RED - Write failing test first
@ExtendWith(MockitoExtension.class)
@DisplayName("Employee Service Unit Tests")
class EmployeeServiceTest {
    
    @Mock private EmployeeRepository employeeRepository;
    @Mock private DepartmentService departmentService;
    
    private EmployeeService employeeService;
    
    @BeforeEach
    void setUp() {
        employeeService = new EmployeeService(employeeRepository, departmentService);
    }
    
    @Test
    @DisplayName("Should create employee with valid data")
    void shouldCreateEmployeeWithValidData() {
        // Given - Test data setup
        CreateEmployeeCommand command = CreateEmployeeCommand.builder()
                .firstName("John")
                .lastName("Doe")
                .email("john.doe@company.com")
                .employeeCode("EMP001")
                .departmentId(UUID.randomUUID())
                .build();
                
        Department department = Department.builder()
                .id(command.getDepartmentId())
                .name("Engineering")
                .build();
                
        Employee expectedEmployee = Employee.builder()
                .id(UUID.randomUUID())
                .firstName("John")
                .lastName("Doe")
                .email("john.doe@company.com")
                .employeeCode("EMP001")
                .department(department)
                .status(EmployeeStatus.ACTIVE)
                .build();
        
        // Mock dependencies
        when(departmentService.findById(command.getDepartmentId()))
                .thenReturn(Optional.of(department));
        when(employeeRepository.existsByEmployeeCode("EMP001"))
                .thenReturn(false);
        when(employeeRepository.save(any(Employee.class)))
                .thenReturn(expectedEmployee);
        
        // When - Execute the method under test
        Employee result = employeeService.createEmployee(command);
        
        // Then - Verify behavior and results
        assertThat(result).isNotNull();
        assertThat(result.getFirstName()).isEqualTo("John");
        assertThat(result.getLastName()).isEqualTo("Doe");
        assertThat(result.getEmployeeCode()).isEqualTo("EMP001");
        assertThat(result.getStatus()).isEqualTo(EmployeeStatus.ACTIVE);
        
        // Verify interactions
        verify(departmentService).findById(command.getDepartmentId());
        verify(employeeRepository).existsByEmployeeCode("EMP001");
        verify(employeeRepository).save(argThat(employee -> 
            employee.getFirstName().equals("John") &&
            employee.getLastName().equals("Doe")
        ));
    }
    
    @Test
    @DisplayName("Should throw exception for duplicate employee code")
    void shouldThrowExceptionForDuplicateEmployeeCode() {
        // Given
        CreateEmployeeCommand command = CreateEmployeeCommand.builder()
                .employeeCode("EMP001")
                .firstName("John")
                .lastName("Doe")
                .email("john.doe@company.com")
                .build();
        
        when(employeeRepository.existsByEmployeeCode("EMP001"))
                .thenReturn(true);
        
        // When & Then
        assertThatThrownBy(() -> employeeService.createEmployee(command))
                .isInstanceOf(DuplicateEmployeeCodeException.class)
                .hasMessageContaining("EMP001");
        
        verify(employeeRepository).existsByEmployeeCode("EMP001");
        verify(employeeRepository, never()).save(any(Employee.class));
    }
    
    @Test
    @DisplayName("Should calculate leave balance correctly")
    void shouldCalculateLeaveBalanceCorrectly() {
        // Given - TDD: Write test for leave balance calculation
        UUID employeeId = UUID.randomUUID();
        int year = 2025;
        
        List<LeaveBalance> leaveBalances = Arrays.asList(
            createLeaveBalance("ANNUAL", 21, 5),
            createLeaveBalance("SICK", 12, 2),
            createLeaveBalance("CASUAL", 12, 8)
        );
        
        when(employeeRepository.existsById(employeeId)).thenReturn(true);
        when(leaveBalanceRepository.findByEmployeeIdAndYear(employeeId, year))
                .thenReturn(leaveBalances);
        
        // When
        LeaveBalanceSummary result = employeeService.getLeaveBalanceSummary(employeeId, year);
        
        // Then
        assertThat(result.getTotalAllocated()).isEqualTo(45); // 21+12+12
        assertThat(result.getTotalUsed()).isEqualTo(15); // 5+2+8
        assertThat(result.getTotalRemaining()).isEqualTo(30); // 45-15
        assertThat(result.getBalancesByType()).hasSize(3);
    }
    
    private LeaveBalance createLeaveBalance(String type, int allocated, int used) {
        return LeaveBalance.builder()
                .leaveType(LeaveType.builder().code(type).build())
                .allocatedDays(BigDecimal.valueOf(allocated))
                .usedDays(BigDecimal.valueOf(used))
                .build();
    }
}
```

### 2. Integration Tests (25% of tests)

#### Purpose
- Test component interactions
- Database integration testing
- GraphQL API testing
- Security integration testing

#### What to Test
```yaml
Repository Integration:
  - Database queries and updates
  - Transaction behavior
  - Constraint validation
  - Custom queries

GraphQL Integration:
  - Query and mutation execution
  - Schema validation
  - Error handling
  - Authentication/authorization

Service Integration:
  - Multi-service workflows
  - Event publishing/handling
  - External service integration
  - Cache behavior
```

#### Integration Test Example
```java
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
@Testcontainers
@Transactional
@DisplayName("Employee GraphQL Integration Tests")
class EmployeeGraphQLIntegrationTest {
    
    @Container
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:15-alpine")
            .withDatabaseName("nexus_test")
            .withUsername("nexus_test")
            .withPassword("test_password");
    
    @Autowired
    private GraphQlTester graphQlTester;
    
    @Autowired
    private EmployeeRepository employeeRepository;
    
    @Autowired
    private DepartmentRepository departmentRepository;
    
    @Test
    @DisplayName("Should create employee via GraphQL mutation")
    void shouldCreateEmployeeViaGraphQLMutation() {
        // Given - Setup test data
        Department department = departmentRepository.save(
            Department.builder()
                    .name("Engineering")
                    .description("Software Engineering Department")
                    .build()
        );
        
        String mutation = """
            mutation CreateEmployee($input: CreateEmployeeInput!) {
                createEmployee(input: $input) {
                    id
                    firstName
                    lastName
                    email
                    employeeCode
                    department {
                        id
                        name
                    }
                    status
                    createdAt
                }
            }
        """;
        
        Map<String, Object> input = Map.of(
            "firstName", "John",
            "lastName", "Doe", 
            "email", "john.doe@company.com",
            "employeeCode", "EMP001",
            "departmentId", department.getId().toString()
        );
        
        // When - Execute GraphQL mutation
        graphQlTester
                .document(mutation)
                .variable("input", input)
                .execute()
                .path("createEmployee")
                .satisfies(employee -> {
                    // Then - Verify response
                    assertThat(employee)
                            .extracting("firstName", "lastName", "email", "employeeCode")
                            .containsExactly("John", "Doe", "john.doe@company.com", "EMP001");
                    
                    assertThat(employee)
                            .extracting("department.name")
                            .isEqualTo("Engineering");
                            
                    assertThat(employee)
                            .extracting("status")
                            .isEqualTo("ACTIVE");
                });
        
        // Verify database state
        Optional<Employee> savedEmployee = employeeRepository.findByEmployeeCode("EMP001");
        assertThat(savedEmployee).isPresent();
        assertThat(savedEmployee.get().getFirstName()).isEqualTo("John");
    }
    
    @Test
    @DisplayName("Should fetch employee with attendance records")
    void shouldFetchEmployeeWithAttendanceRecords() {
        // Given - Create test employee with attendance
        Employee employee = createTestEmployee();
        createTestAttendanceRecords(employee);
        
        String query = """
            query GetEmployeeWithAttendance($id: ID!, $dateRange: DateRangeInput) {
                employee(id: $id) {
                    id
                    firstName
                    lastName
                    attendanceRecords(dateRange: $dateRange) {
                        id
                        date
                        checkIn
                        checkOut
                        totalHours
                        status
                    }
                }
            }
        """;
        
        Map<String, Object> dateRange = Map.of(
            "startDate", "2025-08-01",
            "endDate", "2025-08-31"
        );
        
        // When & Then
        graphQlTester
                .document(query)
                .variable("id", employee.getId().toString())
                .variable("dateRange", dateRange)
                .execute()
                .path("employee.attendanceRecords")
                .entityList(AttendanceRecord.class)
                .hasSize(20) // Created 20 test records
                .satisfies(records -> {
                    assertThat(records)
                            .allSatisfy(record -> {
                                assertThat(record.getTotalHours()).isBetween(7.0, 9.0);
                                assertThat(record.getStatus()).isIn("PRESENT", "LATE");
                            });
                });
    }
    
    @Test
    @DisplayName("Should handle authorization for employee access")
    @WithMockUser(roles = "EMPLOYEE")
    void shouldHandleAuthorizationForEmployeeAccess() {
        // Given - Employee trying to access other employee's data
        Employee employee1 = createTestEmployee("EMP001");
        Employee employee2 = createTestEmployee("EMP002");
        
        String query = """
            query GetEmployee($id: ID!) {
                employee(id: $id) {
                    id
                    salary
                }
            }
        """;
        
        // When & Then - Should not be able to access other employee's salary
        graphQlTester
                .document(query)
                .variable("id", employee2.getId().toString())
                .execute()
                .errors()
                .satisfy(errors -> {
                    assertThat(errors).hasSize(1);
                    assertThat(errors.get(0).getMessage())
                            .contains("Access denied");
                });
    }
    
    private Employee createTestEmployee() {
        return createTestEmployee("EMP" + System.currentTimeMillis());
    }
    
    private Employee createTestEmployee(String employeeCode) {
        Department dept = departmentRepository.save(
            Department.builder().name("Test Dept").build()
        );
        
        return employeeRepository.save(
            Employee.builder()
                    .firstName("Test")
                    .lastName("User")
                    .email("test@company.com")
                    .employeeCode(employeeCode)
                    .department(dept)
                    .status(EmployeeStatus.ACTIVE)
                    .build()
        );
    }
}
```

### 3. End-to-End Tests (5% of tests)

#### Purpose
- Test complete user workflows
- Verify system behavior from user perspective
- Test critical business scenarios
- Validate system integration

#### E2E Test Example
```java
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
@Testcontainers
@DisplayName("Employee Lifecycle E2E Tests")
class EmployeeLifecycleE2ETest {
    
    @Container
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:15-alpine");
    
    @Autowired
    private TestRestTemplate restTemplate;
    
    @Autowired
    private GraphQlTester graphQlTester;
    
    @Test
    @DisplayName("Complete employee lifecycle - hire to payroll")
    void completeEmployeeLifecycle() {
        // Step 1: HR Admin creates new employee
        Employee employee = createEmployee();
        assertThat(employee.getStatus()).isEqualTo(EmployeeStatus.ACTIVE);
        
        // Step 2: Employee logs in and updates profile
        String jwtToken = loginAsEmployee(employee);
        updateEmployeeProfile(employee.getId(), jwtToken);
        
        // Step 3: Employee records attendance for a week
        recordWeeklyAttendance(employee.getId(), jwtToken);
        
        // Step 4: Employee requests leave
        LeaveRequest leaveRequest = submitLeaveRequest(employee.getId(), jwtToken);
        assertThat(leaveRequest.getStatus()).isEqualTo(LeaveStatus.PENDING);
        
        // Step 5: Manager approves leave
        String managerToken = loginAsManager();
        approveLeaveRequest(leaveRequest.getId(), managerToken);
        
        // Step 6: HR processes monthly payroll
        String hrToken = loginAsHR();
        PayrollRecord payroll = processPayroll(employee.getId(), hrToken);
        
        // Step 7: Verify complete workflow
        assertThat(payroll.getNetSalary()).isGreaterThan(BigDecimal.ZERO);
        assertThat(payroll.getStatus()).isEqualTo(PayrollStatus.PROCESSED);
        
        // Step 8: Generate reports
        EmployeeReport report = generateEmployeeReport(employee.getId(), hrToken);
        assertThat(report.getAttendanceData()).isNotEmpty();
        assertThat(report.getLeaveData()).isNotEmpty();
        assertThat(report.getPayrollData()).isNotEmpty();
    }
    
    private Employee createEmployee() {
        // Implementation details...
    }
    
    private String loginAsEmployee(Employee employee) {
        // JWT authentication implementation...
    }
    
    // Other helper methods...
}
```

---

## 🛠️ Testing Tools and Framework

### Core Testing Stack
```yaml
Testing Framework:
  - JUnit 5 (Jupiter): Modern testing framework
  - AssertJ: Fluent assertions library
  - Mockito: Mocking framework for unit tests
  - TestContainers: Integration testing with real databases
  - Spring Boot Test: Spring-specific testing support

GraphQL Testing:
  - Spring GraphQL Test: GraphQL-specific testing utilities
  - GraphQL Java: Schema validation and testing

Database Testing:
  - TestContainers PostgreSQL: Real database testing
  - H2 Database: In-memory database for fast unit tests
  - DbUnit: Database state management (if needed)

Performance Testing:
  - JMeter: Load testing (optional)
  - Spring Boot Test: Performance testing utilities
```

### Test Configuration Setup

#### TestContainers Configuration
```java
@TestConfiguration
public class TestConfig {
    
    @Bean
    @Primary
    @Profile("test")
    public DataSource testDataSource() {
        PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:15-alpine")
                .withDatabaseName("nexus_test")
                .withUsername("nexus_test")
                .withPassword("test_password")
                .withReuse(true);
        
        postgres.start();
        
        HikariConfig config = new HikariConfig();
        config.setJdbcUrl(postgres.getJdbcUrl());
        config.setUsername(postgres.getUsername());
        config.setPassword(postgres.getPassword());
        config.setMaximumPoolSize(5);
        
        return new HikariDataSource(config);
    }
    
    @Bean
    @Profile("test")
    public GraphQlTester graphQlTester(WebApplicationContext context) {
        return MockMvcGraphQlTester.builder(context)
                .configureClient(client -> client.defaultHeader("Authorization", "Bearer test-token"))
                .build();
    }
}
```

#### Custom Test Annotations
```java
@Target(ElementType.TYPE)
@Retention(RetentionPolicy.RUNTIME)
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
@Testcontainers
@Transactional
public @interface NexusIntegrationTest {
}

@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
@WithMockUser(roles = "HR_ADMIN")
public @interface WithHRAdmin {
}

@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
@WithMockUser(roles = "EMPLOYEE")
public @interface WithEmployee {
}
```

---

## 📊 Test Data Management

### Test Data Builders
```java
public class TestDataBuilder {
    
    public static Employee.EmployeeBuilder defaultEmployee() {
        return Employee.builder()
                .id(UUID.randomUUID())
                .firstName("Test")
                .lastName("Employee")
                .email("test.employee@company.com")
                .employeeCode("EMP" + System.currentTimeMillis())
                .status(EmployeeStatus.ACTIVE)
                .createdAt(Instant.now())
                .updatedAt(Instant.now());
    }
    
    public static CreateEmployeeCommand.CreateEmployeeCommandBuilder defaultCreateCommand() {
        return CreateEmployeeCommand.builder()
                .firstName("New")
                .lastName("Employee")
                .email("new.employee@company.com")
                .employeeCode("EMP" + System.currentTimeMillis());
    }
    
    public static AttendanceRecord.AttendanceRecordBuilder defaultAttendance(Employee employee) {
        LocalDate today = LocalDate.now();
        return AttendanceRecord.builder()
                .id(UUID.randomUUID())
                .employee(employee)
                .workDate(today)
                .checkInTime(today.atTime(9, 0))
                .checkOutTime(today.atTime(17, 30))
                .totalHours(BigDecimal.valueOf(8.5))
                .status(AttendanceStatus.PRESENT);
    }
    
    public static List<Employee> createEmployeeList(int count) {
        return IntStream.range(0, count)
                .mapToObj(i -> defaultEmployee()
                        .firstName("Employee" + i)
                        .employeeCode("EMP" + String.format("%03d", i))
                        .email("employee" + i + "@company.com")
                        .build())
                .collect(Collectors.toList());
    }
}
```

### Database Seeding for Tests
```java
@Component
@Profile("test")
public class TestDataSeeder {
    
    @Autowired
    private DepartmentRepository departmentRepository;
    
    @Autowired
    private PositionRepository positionRepository;
    
    @Autowired
    private LeaveTypeRepository leaveTypeRepository;
    
    @PostConstruct
    @Transactional
    public void seedTestData() {
        seedDepartments();
        seedPositions();
        seedLeaveTypes();
    }
    
    private void seedDepartments() {
        if (departmentRepository.count() == 0) {
            List<Department> departments = Arrays.asList(
                Department.builder().name("Engineering").description("Software Development").build(),
                Department.builder().name("HR").description("Human Resources").build(),
                Department.builder().name("Finance").description("Finance and Accounting").build(),
                Department.builder().name("Marketing").description("Marketing and Sales").build()
            );
            departmentRepository.saveAll(departments);
        }
    }
    
    private void seedPositions() {
        if (positionRepository.count() == 0) {
            Department engineering = departmentRepository.findByName("Engineering").orElseThrow();
            
            List<Position> positions = Arrays.asList(
                Position.builder().title("Software Engineer").department(engineering).level("JUNIOR").build(),
                Position.builder().title("Senior Software Engineer").department(engineering).level("SENIOR").build(),
                Position.builder().title("Tech Lead").department(engineering).level("LEAD").build(),
                Position.builder().title("Engineering Manager").department(engineering).level("MANAGER").build()
            );
            positionRepository.saveAll(positions);
        }
    }
    
    private void seedLeaveTypes() {
        if (leaveTypeRepository.count() == 0) {
            List<LeaveType> leaveTypes = Arrays.asList(
                LeaveType.builder().name("Annual Leave").code("ANNUAL").maxDaysPerYear(21).isPaid(true).build(),
                LeaveType.builder().name("Sick Leave").code("SICK").maxDaysPerYear(12).isPaid(true).build(),
                LeaveType.builder().name("Casual Leave").code("CASUAL").maxDaysPerYear(12).isPaid(true).build()
            );
            leaveTypeRepository.saveAll(leaveTypes);
        }
    }
}
```

---

## 🎯 TDD Workflow Implementation

### 1. Red-Green-Refactor Cycle

#### Step 1: RED - Write Failing Test
```java
@Test
@DisplayName("Should calculate overtime pay correctly")
void shouldCalculateOvertimePayCorrectly() {
    // Given
    Employee employee = TestDataBuilder.defaultEmployee().build();
    BigDecimal regularHours = BigDecimal.valueOf(40);
    BigDecimal overtimeHours = BigDecimal.valueOf(8);
    BigDecimal hourlyRate = BigDecimal.valueOf(25.00);
    
    // When - This will fail initially as method doesn't exist
    BigDecimal overtimePay = payrollService.calculateOvertimePay(
        employee, regularHours, overtimeHours, hourlyRate);
    
    // Then
    BigDecimal expectedOvertimePay = BigDecimal.valueOf(300.00); // 8 hours * $25 * 1.5
    assertThat(overtimePay).isEqualTo(expectedOvertimePay);
}
```

#### Step 2: GREEN - Minimal Implementation
```java
public class PayrollService {
    
    public BigDecimal calculateOvertimePay(Employee employee, 
                                         BigDecimal regularHours, 
                                         BigDecimal overtimeHours, 
                                         BigDecimal hourlyRate) {
        // Minimal implementation to make test pass
        BigDecimal overtimeRate = hourlyRate.multiply(BigDecimal.valueOf(1.5));
        return overtimeHours.multiply(overtimeRate);
    }
}
```

#### Step 3: REFACTOR - Improve Implementation
```java
public class PayrollService {
    
    private static final BigDecimal OVERTIME_MULTIPLIER = BigDecimal.valueOf(1.5);
    private static final BigDecimal STANDARD_WORK_WEEK = BigDecimal.valueOf(40);
    
    public BigDecimal calculateOvertimePay(Employee employee, 
                                         BigDecimal regularHours, 
                                         BigDecimal overtimeHours, 
                                         BigDecimal hourlyRate) {
        validateInputs(employee, regularHours, overtimeHours, hourlyRate);
        
        if (overtimeHours.compareTo(BigDecimal.ZERO) <= 0) {
            return BigDecimal.ZERO;
        }
        
        BigDecimal overtimeRate = hourlyRate.multiply(OVERTIME_MULTIPLIER);
        return overtimeHours.multiply(overtimeRate)
                           .setScale(2, RoundingMode.HALF_UP);
    }
    
    private void validateInputs(Employee employee, BigDecimal regularHours, 
                              BigDecimal overtimeHours, BigDecimal hourlyRate) {
        if (employee == null) {
            throw new IllegalArgumentException("Employee cannot be null");
        }
        if (hourlyRate.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Hourly rate must be positive");
        }
        // Additional validations...
    }
}
```

### 2. TDD Test Categories by Feature

#### Employee Management TDD Tests
```java
// Feature: Employee Creation
@Test void shouldCreateEmployeeWithValidData()
@Test void shouldThrowExceptionForDuplicateEmployeeCode()
@Test void shouldThrowExceptionForInvalidEmail()
@Test void shouldGenerateEmployeeCodeAutomatically()
@Test void shouldAssignDefaultDepartmentWhenNotProvided()

// Feature: Employee Updates
@Test void shouldUpdateEmployeeProfile()
@Test void shouldNotUpdateImmutableFields()
@Test void shouldTrackEmployeeStatusChanges()

// Feature: Employee Search
@Test void shouldFindEmployeeByCode()
@Test void shouldSearchEmployeesByName()
@Test void shouldFilterEmployeesByDepartment()
@Test void shouldReturnPaginatedResults()
```

#### Attendance Management TDD Tests
```java
// Feature: Clock In/Out
@Test void shouldRecordCheckInTime()
@Test void shouldRecordCheckOutTime()
@Test void shouldCalculateTotalWorkingHours()
@Test void shouldDetectLateArrival()
@Test void shouldDetectEarlyDeparture()

// Feature: Attendance Validation
@Test void shouldPreventMultipleCheckInsOnSameDay()
@Test void shouldRequireCheckInBeforeCheckOut()
@Test void shouldValidateWorkingHoursLimit()

// Feature: Attendance Reports
@Test void shouldGenerateMonthlyAttendanceReport()
@Test void shouldCalculateOvertimeHours()
@Test void shouldIdentifyAttendancePatterns()
```

### 3. GraphQL TDD Testing Strategy

#### Schema-First Testing
```java
@Test
@DisplayName("GraphQL Schema Validation Tests")
class GraphQLSchemaValidationTest {
    
    @Test
    void shouldValidateEmployeeQuerySchema() {
        String schema = """
            type Query {
                employee(id: ID!): Employee
            }
            
            type Employee {
                id: ID!
                firstName: String!
                lastName: String!
                email: String!
            }
        """;
        
        // Validate schema compiles correctly
        GraphQLSchema graphQLSchema = SchemaParser.newParser()
                .schemaString(schema)
                .build()
                .makeExecutableSchema();
                
        assertThat(graphQLSchema).isNotNull();
    }
    
    @Test
    void shouldValidateCreateEmployeeMutationSchema() {
        // Test mutation schema validation
        String mutation = """
            mutation CreateEmployee($input: CreateEmployeeInput!) {
                createEmployee(input: $input) {
                    id
                    firstName
                    lastName
                }
            }
        """;
        
        // Validate mutation structure and types
        graphQlTester
                .document(mutation)
                .variable("input", validEmployeeInput())
                .executeAndVerify();
    }
}
```

---

## 📈 Test Metrics and Quality Gates

### Code Coverage Targets
```yaml
Overall Coverage: >80%
Critical Business Logic: >95%
Service Layer: >90%
Repository Layer: >85%
GraphQL Resolvers: >85%
Utility Classes: >90%

Coverage Tools:
  - JaCoCo for Java code coverage
  - SonarQube for quality analysis
  - GitHub Actions integration
```

### Quality Gates Configuration
```xml
<!-- JaCoCo Maven Plugin Configuration -->
<plugin>
    <groupId>org.jacoco</groupId>
    <artifactId>jacoco-maven-plugin</artifactId>
    <version>0.8.11</version>
    <executions>
        <execution>
            <id>jacoco-check</id>
            <goals>
                <goal>check</goal>
            </goals>
            <configuration>
                <rules>
                    <rule>
                        <element>BUNDLE</element>
                        <limits>
                            <limit>
                                <counter>INSTRUCTION</counter>
                                <value>COVEREDRATIO</value>
                                <minimum>0.80</minimum>
                            </limit>
                        </limits>
                    </rule>
                    <rule>
                        <element>CLASS</element>
                        <includes>
                            <include>com.systech.nexus.module.*.service.*</include>
                        </includes>
                        <limits>
                            <limit>
                                <counter>INSTRUCTION</counter>
                                <value>COVEREDRATIO</value>
                                <minimum>0.90</minimum>
                            </limit>
                        </limits>
                    </rule>
                </rules>
            </configuration>
        </execution>
    </executions>
</plugin>
```

### Test Execution Strategy
```yaml
Development Workflow:
  1. Write failing test (RED)
  2. Run specific test: mvn test -Dtest=ClassName#methodName
  3. Implement minimal code (GREEN)
  4. Run test again to verify pass
  5. Refactor code (REFACTOR)
  6. Run all related tests to ensure no regression
  7. Commit changes when all tests pass

CI/CD Pipeline:
  1. Unit tests: Run on every commit
  2. Integration tests: Run on PR creation
  3. E2E tests: Run on merge to main branch
  4. Performance tests: Run nightly
  5. Full regression: Run before release
```

---

## 🔧 Testing Best Practices

### Test Organization Principles
```yaml
Naming Conventions:
  - Test Classes: ClassNameTest (unit), ClassNameIT (integration)
  - Test Methods: shouldDoSomethingWhenCondition()
  - Display Names: Use @DisplayName with descriptive text

Test Structure (Given-When-Then):
  - Given: Setup test data and preconditions
  - When: Execute the method/behavior under test
  - Then: Verify results and interactions

Test Independence:
  - Each test should be independent
  - No shared state between tests
  - Use @BeforeEach for test-specific setup
  - Use @AfterEach for test cleanup
```

### Common Testing Patterns
```java
// Pattern 1: Testing Exceptions
@Test
void shouldThrowExceptionWhenInvalidInput() {
    assertThatThrownBy(() -> service.processInvalidData(null))
            .isInstanceOf(IllegalArgumentException.class)
            .hasMessageContaining("cannot be null");
}

// Pattern 2: Testing Collections
@Test
void shouldReturnFilteredEmployees() {
    List<Employee> result = service.findActiveEmployees();
    
    assertThat(result)
            .hasSize(5)
            .extracting(Employee::getStatus)
            .containsOnly(EmployeeStatus.ACTIVE);
}

// Pattern 3: Testing Async Operations
@Test
void shouldProcessAsyncOperation() throws Exception {
    CompletableFuture<String> future = service.processAsync();
    
    String result = future.get(5, TimeUnit.SECONDS);
    
    assertThat(result).isEqualTo("processed");
}

// Pattern 4: Testing with Time
@Test
void shouldCalculateAgeCorrectly() {
    LocalDate birthDate = LocalDate.of(1990, 1, 1);
    LocalDate currentDate = LocalDate.of(2025, 1, 1);
    
    // Use Clock for testable time-dependent code
    Clock fixedClock = Clock.fixed(currentDate.atStartOfDay().toInstant(ZoneOffset.UTC), ZoneOffset.UTC);
    service.setClock(fixedClock);
    
    int age = service.calculateAge(birthDate);
    
    assertThat(age).isEqualTo(35);
}
```

### Performance Testing Guidelines
```java
@Test
@DisplayName("Performance Test - Employee Search")
void shouldPerformEmployeeSearchWithinTimeLimit() {
    // Given - Create large dataset
    List<Employee> employees = TestDataBuilder.createEmployeeList(10000);
    employeeRepository.saveAll(employees);
    
    // When - Measure execution time
    StopWatch stopWatch = new StopWatch();
    stopWatch.start();
    
    Page<Employee> result = employeeService.searchEmployees(
        EmployeeFilter.builder().departmentName("Engineering").build(),
        PageRequest.of(0, 20)
    );
    
    stopWatch.stop();
    
    // Then - Verify performance and results
    assertThat(stopWatch.getTotalTimeMillis()).isLessThan(100); // < 100ms
    assertThat(result.getContent()).hasSize(20);
    assertThat(result.getTotalElements()).isGreaterThan(1000);
}
```

---

## 🎯 Test Automation and CI/CD

### Maven Test Configuration
```xml
<build>
    <plugins>
        <!-- Unit Tests -->
        <plugin>
            <groupId>org.apache.maven.plugins</groupId>
            <artifactId>maven-surefire-plugin</artifactId>
            <configuration>
                <includes>
                    <include>**/*Test.java</include>
                </includes>
                <excludes>
                    <exclude>**/*IT.java</exclude>
                    <exclude>**/*E2ETest.java</exclude>
                </excludes>
                <systemPropertyVariables>
                    <spring.profiles.active>test</spring.profiles.active>
                </systemPropertyVariables>
            </configuration>
        </plugin>
        
        <!-- Integration Tests -->
        <plugin>
            <groupId>org.apache.maven.plugins</groupId>
            <artifactId>maven-failsafe-plugin</artifactId>
            <configuration>
                <includes>
                    <include>**/*IT.java</include>
                    <include>**/*IntegrationTest.java</include>
                </includes>
                <systemPropertyVariables>
                    <spring.profiles.active>test</spring.profiles.active>
                    <testcontainers.reuse.enable>true</testcontainers.reuse.enable>
                </systemPropertyVariables>
            </configuration>
        </plugin>
    </plugins>
</build>
```

### Test Execution Scripts
```bash
#!/bin/bash
# scripts/test-runner.sh

set -e

echo "🧪 Running NEXUS Backend Tests"

# Function to run different test types
run_unit_tests() {
    echo "🔬 Running Unit Tests..."
    mvn clean test -Dtest="**/*Test" -DfailIfNoTests=false
}

run_integration_tests() {
    echo "🔗 Running Integration Tests..."
    mvn clean verify -Dtest="**/*IT" -DfailIfNoTests=false
}

run_e2e_tests() {
    echo "🎭 Running E2E Tests..."
    mvn clean verify -Dtest="**/*E2ETest" -DfailIfNoTests=false
}

run_mutation_tests() {
    echo "🧬 Running Mutation Tests..."
    mvn org.pitest:pitest-maven:mutationCoverage
}

generate_reports() {
    echo "📊 Generating Test Reports..."
    mvn jacoco:report
    mvn site:site
}

# Parse command line arguments
case "${1:-all}" in
    "unit")
        run_unit_tests
        ;;
    "integration") 
        run_integration_tests
        ;;
    "e2e")
        run_e2e_tests
        ;;
    "mutation")
        run_mutation_tests
        ;;
    "reports")
        generate_reports
        ;;
    "all")
        run_unit_tests
        run_integration_tests
        echo "✅ All tests completed successfully!"
        ;;
    *)
        echo "Usage: $0 [unit|integration|e2e|mutation|reports|all]"
        exit 1
        ;;
esac
```

---

## 📋 Testing Checklist

### Pre-Development Checklist
```yaml
✓ Test environment setup complete
✓ TestContainers configured and working
✓ Test data builders created
✓ Base test classes implemented
✓ CI/CD pipeline configured for tests
✓ Code coverage thresholds defined
```

### TDD Development Checklist
```yaml
For Each Feature:
✓ Write failing unit test first (RED)
✓ Implement minimal code to pass (GREEN) 
✓ Refactor code while keeping tests green (REFACTOR)
✓ Write integration test
✓ Write E2E test for critical workflows
✓ Achieve target code coverage
✓ All tests pass in CI/CD pipeline
```

### Code Review Checklist
```yaml
✓ Tests written before implementation code
✓ Test methods have descriptive names
✓ Tests follow Given-When-Then structure
✓ Tests are independent and isolated
✓ Edge cases and error scenarios covered
✓ Performance considerations addressed
✓ Tests run quickly (unit tests < 1s each)
✓ Integration tests use TestContainers properly
```

---

## 🎯 Success Metrics

### Quantitative Metrics
- **Code Coverage**: >80% overall, >95% for business logic
- **Test Execution Time**: Unit tests <30 seconds, Integration <5 minutes
- **Test Success Rate**: >99% in CI/CD pipeline
- **Defect Escape Rate**: <1% from TDD process

### Qualitative Metrics
- **Test Maintainability**: Tests are easy to understand and modify
- **Test Reliability**: Tests produce consistent results
- **Test Expressiveness**: Tests serve as living documentation
- **Development Confidence**: Team confident in making changes

---

**Previous**: [Development Setup Guide](./Development-Setup-Guide.md)  
**Next**: [Deployment Guide (Podman-based)](./Deployment-Guide-Podman.md)

**Tags**: #testing-strategy #tdd #junit5 #testcontainers #spring-boot-test #graphql-testing #integration-testing