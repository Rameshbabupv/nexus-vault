# TASK-104: Create Unified GraphQL Schema Facade

## Objective  
Implement unified GraphQL schema that acts as single API facade while internally routing to modular resolvers. This is the key principle: **"DB stays modular via schemas; GraphQL schema is the unified façade the frontend consumes."**

## Current GraphQL Issue
- ❌ Resolvers are centralized in `src/.../graphql/resolver/`
- ❌ No module ownership of GraphQL layer
- ❌ Schema is fragmented across multiple files

## Target GraphQL Architecture

### 1. Single Schema Definition
**src/main/resources/graphql/schema.graphqls**
```graphql
# Unified schema that frontend consumes
type Query {
    # Masters module queries  
    countries: [Country!]!
    departments: [Department!]!
    companies: [Company!]!
    
    # Employee module queries (future)
    employees: [Employee!]!
    
    # Attendance module queries (future) 
    attendanceLogs: [AttendanceLog!]!
    
    # Leave module queries (future)
    leaveRequests: [LeaveRequest!]!
    
    # Payroll module queries (future)
    payrollRuns: [PayrollRun!]!
}

type Mutation {
    # Masters module mutations
    createCompany(input: CreateCompanyInput!): CompanyPayload!
    
    # Employee module mutations (future)
    createEmployee(input: CreateEmployeeInput!): EmployeePayload!
    
    # Other module mutations...
}

# Cross-module relationships resolved by unified schema
type Department {
    id: ID!
    name: String!
    code: String!
    company: Company!
    employees: [Employee!]!  # Resolved across modules
}

type Employee {
    id: ID!
    name: String!  
    department: Department!  # Resolved across modules
    manager: Employee
}
```

### 2. Module-Specific GraphQL Components
Each module owns its GraphQL layer:

**modules/masters/graphql/**
```
resolver/
├── CountryResolver.java
├── DepartmentResolver.java  
└── CompanyResolver.java

type/
├── CountryType.java
├── DepartmentType.java
└── CompanyType.java

input/
├── CreateCompanyInput.java
└── UpdateCompanyInput.java

payload/
├── CompanyPayload.java
└── DepartmentPayload.java
```

### 3. Cross-Module Resolution Strategy
Handle cross-module GraphQL field resolution:

**Example: Department.employees field**
```java
// In masters/graphql/resolver/DepartmentResolver.java
@SchemaMapping(typeName = "Department", field = "employees")
public CompletableFuture<List<Employee>> employees(Department department) {
    // Cross-module call to employee module
    return employeeService.findByDepartmentId(department.getId());
}
```

**DataLoader Pattern for N+1 Prevention:**
```java
@Component
public class EmployeeDataLoader {
    @BatchMapping(typeName = "Department", field = "employees")
    public Mono<Map<Department, List<Employee>>> employees(List<Department> departments) {
        // Batch load employees for multiple departments
        return employeeService.findByDepartmentIds(
            departments.stream().map(Department::getId).collect(toList())
        );
    }
}
```

## Implementation Tasks

### 1. Create Module GraphQL Structure
For each module, create complete GraphQL layer:
```java
// modules/masters/graphql/resolver/MastersQueryResolver.java
@Controller  
public class MastersQueryResolver {
    
    @QueryMapping
    public List<Country> countries() {
        return countryService.getAllCountriesForDropdown();
    }
    
    @QueryMapping
    public List<Department> departments(@Argument UUID companyId) {
        return departmentService.getByCompany(companyId);
    }
}

// modules/masters/graphql/resolver/MastersMutationResolver.java
@Controller
public class MastersMutationResolver {
    
    @MutationMapping
    public CompanyPayload createCompany(@Argument CreateCompanyInput input) {
        Company company = companyService.createCompany(input.toEntity());
        return CompanyPayload.from(company);
    }
}
```

### 2. Create Cross-Module Resolvers
**shared/graphql/resolver/CrossModuleResolver.java**
```java
@Controller
public class CrossModuleResolver {
    
    // Resolve Department.employees (masters → employee)
    @SchemaMapping(typeName = "Department", field = "employees") 
    public CompletableFuture<List<Employee>> departmentEmployees(Department department) {
        // Will delegate to employee module when implemented
        return CompletableFuture.completedFuture(List.of());
    }
    
    // Resolve Employee.department (employee → masters)
    @SchemaMapping(typeName = "Employee", field = "department")
    public CompletableFuture<Department> employeeDepartment(Employee employee) {
        return CompletableFuture.supplyAsync(() -> 
            departmentService.findById(employee.getDepartmentId()).orElse(null)
        );
    }
}
```

### 3. Move Existing Resolvers
Move current resolvers into appropriate modules:
```
FROM: src/.../graphql/resolver/EmployeeResolver.java
TO:   modules/employee/graphql/resolver/EmployeeQueryResolver.java
      modules/employee/graphql/resolver/EmployeeMutationResolver.java

FROM: src/.../graphql/resolver/TestResolver.java  
TO:   modules/masters/graphql/resolver/TestResolver.java (if masters-related)
```

### 4. Schema Federation Setup
**app/config/GraphQLConfiguration.java**
```java
@Configuration
@EnableGraphQLWebMvc
public class GraphQLConfiguration {
    
    @Bean
    public RouterFunction<ServerResponse> graphqlRoutes(
            WebGraphQlHandler handler) {
        return RouterFunctions.route()
            .path("/graphql", builder -> builder
                .POST(handler::handleRequest)
                .GET(handler::handleRequest))
            .build();
    }
    
    // Configure schema federation from multiple modules
    @Bean 
    public GraphQlWebMvc.Configurer graphqlConfigurer() {
        return configurer -> {
            configurer.queryFetcher("countries", env -> 
                mastersQueryResolver.countries());
            configurer.queryFetcher("employees", env ->
                employeeQueryResolver.employees(env));  
        };
    }
}
```

## Cross-Module Communication Pattern

### Option 1: Service-to-Service Calls (Recommended)
```java
// In masters module resolver  
@Autowired
private EmployeeService employeeService; // From employee module

@SchemaMapping(typeName = "Department", field = "employees")
public List<Employee> employees(Department department) {
    return employeeService.findByDepartmentId(department.getId());
}
```

### Option 2: Event-Driven (Future Enhancement)
```java
// Publish events for cross-module communication
@EventListener
public void handleDepartmentCreated(DepartmentCreatedEvent event) {
    // Update employee module about new department
}
```

## GraphQL Schema Organization
```
src/main/resources/graphql/
├── schema.graphqls           # Main unified schema
├── modules/
│   ├── masters.graphqls      # Masters types & operations
│   ├── employee.graphqls     # Employee types & operations  
│   ├── attendance.graphqls   # Attendance types & operations
│   ├── leave.graphqls        # Leave types & operations
│   └── payroll.graphqls      # Payroll types & operations
└── common/
    ├── scalars.graphqls      # Custom scalar types
    └── interfaces.graphqls   # Common interfaces
```

## Testing Strategy
```java
// Integration test for cross-module resolution
@GraphQLTest
class CrossModuleGraphQLTest {
    
    @Test
    void shouldResolveDepartmentEmployees() {
        // Test that Department.employees field resolves correctly
        // across module boundaries
    }
}
```

## Acceptance Criteria
- [ ] Single unified GraphQL schema accessible at `/graphql`
- [ ] Each module owns its GraphQL resolvers and types
- [ ] Cross-module field resolution works (Department.employees)
- [ ] DataLoader pattern prevents N+1 queries
- [ ] All existing GraphQL functionality preserved
- [ ] Frontend sees no breaking changes

## Time Estimate: 6 hours

## Next Task: TASK-105 - Create DTOs and validation within modules