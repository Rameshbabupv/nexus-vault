# ADR-004: GraphQL API Design

**Status**: ✅ Accepted  
**Date**: 2025-08-30  
**Deciders**: Technical Lead, Frontend Lead, API Architect  
**Technical Story**: API design pattern selection for NEXUS frontend-backend communication  

---

## Context

NEXUS requires a flexible, efficient API design that supports:
- Module Federation frontend with varying data requirements
- Complex nested data relationships in HR domain
- Real-time updates for dashboard and notifications
- Mobile-first responsive design with bandwidth considerations
- Type-safe client-server communication
- Efficient data fetching to minimize over-fetching/under-fetching
- Strong schema evolution and versioning support

### Current Frontend Requirements
- **React Module Federation**: Multiple independent frontend modules
- **Dashboard Widgets**: Dynamic data aggregation from multiple services
- **Form Validation**: Client-side validation with server schema alignment
- **Real-time Updates**: Live notifications and status changes
- **Mobile Optimization**: Reduced payload sizes for mobile networks
- **Developer Experience**: Auto-generated TypeScript types

### Evaluated API Design Patterns

#### 1. GraphQL (Schema-First)
- **Pros**: Flexible queries, type system, single endpoint, real-time subscriptions
- **Cons**: Learning curve, caching complexity, query complexity analysis needed

#### 2. REST API (Resource-Based)
- **Pros**: Simple, cacheable, well-understood, HTTP semantics
- **Cons**: Over-fetching, multiple round trips, versioning challenges

#### 3. tRPC (TypeScript RPC)
- **Pros**: End-to-end type safety, great DX, auto-completion
- **Cons**: TypeScript lock-in, limited ecosystem, not suitable for public APIs

#### 4. JSON:API
- **Pros**: Standardized format, sparse fieldsets, relationship loading
- **Cons**: Complex specification, limited real-time capabilities

---

## Decision

**We have chosen GraphQL as the primary API design pattern with REST fallback for specific use cases.**

### GraphQL-First Approach
- **Primary Interface**: All new features use GraphQL
- **Schema-First Development**: Define schema before implementation
- **Code Generation**: Auto-generate TypeScript types and React hooks
- **Subscription Support**: Real-time updates via WebSocket subscriptions

### REST Fallback Strategy
- **File Operations**: File uploads/downloads via REST endpoints
- **Webhooks**: External system integrations via REST
- **Health Checks**: Standard REST endpoints for monitoring
- **Legacy Support**: Gradual migration support for existing integrations

---

## GraphQL Implementation Strategy

### Schema Design Principles

#### 1. Domain-Driven Schema
```graphql
# Employee domain schema
type Employee {
  id: ID!
  employeeId: String!
  personalInfo: PersonalInfo!
  workInfo: WorkInfo!
  documents: [Document!]!
  leaveBalance: LeaveBalance
  attendanceStats: AttendanceStats
}

type PersonalInfo {
  firstName: String!
  lastName: String!
  email: String!
  phone: String
  address: Address
}

type WorkInfo {
  department: Department!
  designation: Designation!
  manager: Employee
  joinDate: Date!
  status: EmployeeStatus!
}
```

#### 2. Connection Pattern for Pagination
```graphql
type Query {
  employees(
    first: Int
    after: String
    filter: EmployeeFilter
    sort: EmployeeSort
  ): EmployeeConnection!
}

type EmployeeConnection {
  edges: [EmployeeEdge!]!
  pageInfo: PageInfo!
  totalCount: Int!
}

type EmployeeEdge {
  node: Employee!
  cursor: String!
}
```

#### 3. Input Types for Mutations
```graphql
input CreateEmployeeInput {
  employeeId: String!
  personalInfo: PersonalInfoInput!
  workInfo: WorkInfoInput!
}

input PersonalInfoInput {
  firstName: String!
  lastName: String!
  email: String!
  phone: String
}

type Mutation {
  createEmployee(input: CreateEmployeeInput!): CreateEmployeePayload!
  updateEmployee(id: ID!, input: UpdateEmployeeInput!): UpdateEmployeePayload!
  deleteEmployee(id: ID!): DeleteEmployeePayload!
}
```

### Service Integration Pattern

#### Gateway Schema Stitching
```java
@Component
public class GraphQLSchemaProvider {
    
    @Bean
    public GraphQLSchema graphqlSchema() {
        return GraphQLSchema.newSchema()
            .query(buildQueryType())
            .mutation(buildMutationType())
            .subscription(buildSubscriptionType())
            .build();
    }
    
    private GraphQLObjectType buildQueryType() {
        return GraphQLObjectType.newObject()
            .name("Query")
            .field(employeeFields())
            .field(leaveFields())
            .field(attendanceFields())
            .field(payrollFields())
            .build();
    }
}
```

#### Data Loader Implementation
```java
@Component
public class EmployeeDataLoader {
    
    @Autowired
    private EmployeeService employeeService;
    
    public DataLoader<String, Employee> createEmployeeLoader() {
        return DataLoader.newDataLoader(employeeIds -> {
            List<Employee> employees = employeeService.findByIds(employeeIds);
            return CompletableFuture.completedFuture(employees);
        });
    }
}

@Controller
public class EmployeeGraphQLController {
    
    @SchemaMapping
    public CompletableFuture<Department> department(Employee employee, DataLoader<String, Department> departmentLoader) {
        return departmentLoader.load(employee.getDepartmentId());
    }
}
```

---

## Consequences

### Positive Consequences

#### Frontend Development Benefits
- **Flexible Queries**: Fetch exactly what's needed, reducing payload sizes
- **Type Safety**: Auto-generated TypeScript types prevent runtime errors
- **Developer Experience**: GraphQL Playground for API exploration and testing
- **Single Endpoint**: Simplified API consumption for Module Federation
- **Real-time Updates**: WebSocket subscriptions for live dashboard updates

#### Backend Development Benefits
- **Schema-First Development**: Contract-driven development with clear API boundaries
- **Code Generation**: Auto-generate resolver interfaces from schema
- **Introspection**: Self-documenting API with schema exploration
- **Validation**: Built-in input validation and type checking
- **Resolver Composition**: Composable resolvers for complex data aggregation

#### Performance Benefits
- **N+1 Query Prevention**: DataLoader pattern for efficient database queries
- **Query Optimization**: Field-level query planning and optimization
- **Caching Strategy**: Field-level caching with sophisticated cache invalidation
- **Bandwidth Optimization**: Mobile clients can request minimal data sets

### Negative Consequences

#### Complexity Challenges
- **Query Complexity**: Need query analysis and depth limiting
- **Caching Complexity**: HTTP caching less effective, need field-level caching
- **Learning Curve**: Team needs GraphQL expertise
- **Debugging**: More complex than REST for debugging failed requests
- **Tooling**: Less mature tooling compared to REST ecosystem

#### Security Concerns
- **Query Introspection**: Schema information exposure (disabled in production)
- **DoS Attacks**: Complex queries can consume excessive resources
- **Authorization**: Field-level security more complex than endpoint security
- **Rate Limiting**: More sophisticated than REST endpoint rate limiting

#### Operational Challenges
- **Monitoring**: Request-level metrics less meaningful than field-level metrics
- **Error Handling**: Partial success scenarios more complex
- **Schema Evolution**: Breaking changes require careful planning
- **Testing**: Integration testing more complex with dynamic queries

---

## Security Implementation

### Query Complexity Analysis
```java
@Configuration
public class GraphQLSecurityConfig {
    
    @Bean
    public QueryComplexityInstrumentation queryComplexityInstrumentation() {
        return QueryComplexityInstrumentation.maxQueryComplexityInstrumentation(1000);
    }
    
    @Bean
    public MaxQueryDepthInstrumentation maxQueryDepthInstrumentation() {
        return new MaxQueryDepthInstrumentation(15);
    }
}
```

### Field-Level Authorization
```java
@Controller
public class EmployeeGraphQLController {
    
    @QueryMapping
    @PreAuthorize("hasRole('HR_ADMIN') or authentication.name == #employeeId")
    public Employee employee(@Argument String employeeId) {
        return employeeService.findById(employeeId);
    }
    
    @SchemaMapping
    @PreAuthorize("hasRole('PAYROLL_ADMIN')")
    public Salary salary(Employee employee) {
        return employee.getSalary();
    }
}
```

### Input Validation
```java
public class EmployeeInputValidator {
    
    @Constraint(validatedBy = EmployeeIdValidator.class)
    @Target({ElementType.FIELD})
    @Retention(RetentionPolicy.RUNTIME)
    public @interface ValidEmployeeId {
        String message() default "Invalid employee ID format";
        Class<?>[] groups() default {};
        Class<? extends Payload>[] payload() default {};
    }
}

input CreateEmployeeInput {
  @ValidEmployeeId
  employeeId: String!
  
  @Valid
  personalInfo: PersonalInfoInput!
}
```

---

## Performance Optimization

### DataLoader Configuration
```java
@Configuration
public class DataLoaderConfig {
    
    @Bean
    public DataLoaderRegistry dataLoaderRegistry(
        EmployeeService employeeService,
        DepartmentService departmentService) {
        
        DataLoaderRegistry registry = new DataLoaderRegistry();
        
        registry.register("employee", DataLoader.newDataLoader(
            employeeIds -> employeeService.findByIdsAsync(employeeIds),
            DataLoaderOptions.newOptions()
                .setCacheMap(new LRUCache<>(1000))
                .setBatchSize(50)
        ));
        
        return registry;
    }
}
```

### Query Optimization
```java
@Service
public class EmployeeGraphQLService {
    
    @PersistenceContext
    private EntityManager entityManager;
    
    public List<Employee> findEmployeesWithSelectionSet(List<String> ids, DataFetchingEnvironment env) {
        Set<String> requestedFields = getRequestedFields(env);
        
        CriteriaBuilder cb = entityManager.getCriteriaBuilder();
        CriteriaQuery<Employee> query = cb.createQuery(Employee.class);
        Root<Employee> root = query.from(Employee.class);
        
        // Only fetch requested fields
        if (requestedFields.contains("department")) {
            root.fetch("department", JoinType.LEFT);
        }
        if (requestedFields.contains("documents")) {
            root.fetch("documents", JoinType.LEFT);
        }
        
        query.where(root.get("id").in(ids));
        return entityManager.createQuery(query).getResultList();
    }
}
```

### Caching Strategy
```java
@Service
@CacheConfig(cacheNames = "graphql-cache")
public class CachedGraphQLService {
    
    @Cacheable(key = "#employeeId", condition = "#environment.selectionSet.contains('basicInfo')")
    public Employee getEmployeeBasicInfo(String employeeId, DataFetchingEnvironment environment) {
        return employeeService.findBasicInfoById(employeeId);
    }
    
    @CacheEvict(key = "#employee.id", allEntries = true)
    public Employee updateEmployee(Employee employee) {
        return employeeService.update(employee);
    }
}
```

---

## Schema Evolution Strategy

### Versioning Approach
```graphql
# Deprecation strategy
type Employee {
  # Old field - deprecated
  fullName: String @deprecated(reason: "Use firstName and lastName instead")
  
  # New fields
  firstName: String!
  lastName: String!
  
  # Evolution of complex fields
  address: Address @deprecated(reason: "Use addresses field for multiple addresses")
  addresses: [Address!]!
}
```

### Breaking Change Management
```java
@Configuration
public class SchemaEvolutionConfig {
    
    @Bean
    public GraphQLSchemaGenerator schemaGenerator() {
        return GraphQLSchemaGenerator.newSchemaGenerator()
            .includeDeprecatedFields(true)
            .enableFieldDeprecationWarnings(true)
            .build();
    }
    
    @EventListener
    public void onDeprecatedFieldUsed(DeprecatedFieldUsageEvent event) {
        log.warn("Deprecated field '{}' used by client '{}'", 
                event.getFieldName(), event.getClientId());
    }
}
```

---

## Real-time Subscriptions

### Subscription Implementation
```graphql
type Subscription {
  employeeStatusChanged(employeeId: ID): Employee!
  leaveApplicationUpdated(managerId: ID): LeaveApplication!
  payrollProcessed(departmentId: ID): PayrollSummary!
}
```

```java
@Controller
public class EmployeeSubscriptionController {
    
    @Autowired
    private ReactiveEventPublisher eventPublisher;
    
    @SubscriptionMapping
    public Flux<Employee> employeeStatusChanged(@Argument String employeeId) {
        return eventPublisher
            .listenFor(EmployeeStatusChangedEvent.class)
            .filter(event -> event.getEmployeeId().equals(employeeId))
            .map(event -> event.getEmployee());
    }
}
```

### WebSocket Configuration
```java
@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {
    
    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
        registry.enableStompBrokerRelay("/topic", "/queue")
               .setRelayHost("localhost")
               .setRelayPort(61613);
    }
    
    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        registry.addEndpoint("/graphql-subscriptions")
               .setAllowedOrigins("*")
               .withSockJS();
    }
}
```

---

## Development Workflow

### Schema-First Development
```yaml
# Development process
schema_development:
  1. Design GraphQL schema
  2. Generate resolver interfaces
  3. Implement business logic
  4. Generate client types
  5. Implement frontend components
  
tools:
  - graphql-codegen: Type generation
  - apollo-tooling: Schema validation
  - graphql-playground: Testing and exploration
```

### Code Generation Pipeline
```yaml
# codegen.yml
overwrite: true
schema: "http://localhost:8080/graphql"
documents: "src/**/*.graphql"
generates:
  src/generated/graphql.ts:
    plugins:
      - typescript
      - typescript-operations
      - typescript-react-apollo
    config:
      withHooks: true
      withComponent: false
      withHOC: false
```

### Testing Strategy
```java
@GraphQLTest
class EmployeeGraphQLControllerTest {
    
    @Autowired
    private GraphQlTester graphQlTester;
    
    @MockBean
    private EmployeeService employeeService;
    
    @Test
    void shouldReturnEmployeeById() {
        Employee mockEmployee = new Employee("123", "John Doe");
        when(employeeService.findById("123")).thenReturn(mockEmployee);
        
        graphQlTester.document("""
            query GetEmployee($id: ID!) {
                employee(id: $id) {
                    id
                    firstName
                    lastName
                }
            }
            """)
            .variable("id", "123")
            .execute()
            .path("employee")
            .matchesJson("""
                {
                    "id": "123",
                    "firstName": "John",
                    "lastName": "Doe"
                }
                """);
    }
}
```

---

## Migration from REST

### Gradual Migration Strategy
```java
@RestController
@RequestMapping("/api/v1/employees")
public class EmployeeRestController {
    
    @Autowired
    private EmployeeGraphQLService graphqlService;
    
    @GetMapping("/{id}")
    @Deprecated
    public ResponseEntity<Employee> getEmployee(@PathVariable String id) {
        // Delegate to GraphQL service internally
        DataFetchingEnvironment env = buildBasicDataFetchingEnvironment();
        Employee employee = graphqlService.getEmployee(id, env);
        return ResponseEntity.ok(employee);
    }
}
```

### Client Migration Guide
```typescript
// Old REST approach
const fetchEmployee = async (id: string) => {
  const response = await fetch(`/api/v1/employees/${id}`);
  return response.json();
};

// New GraphQL approach
const GET_EMPLOYEE = gql`
  query GetEmployee($id: ID!) {
    employee(id: $id) {
      id
      firstName
      lastName
      department {
        name
      }
    }
  }
`;

const { data, loading, error } = useQuery(GET_EMPLOYEE, {
  variables: { id }
});
```

---

## Success Metrics

### Performance Metrics
- **Response Time**: 95% of queries under 200ms
- **Payload Size**: 40% reduction compared to REST
- **N+1 Queries**: Zero N+1 query issues in production
- **Cache Hit Rate**: >80% for commonly accessed data
- **WebSocket Connection**: <2% connection failure rate

### Developer Experience Metrics
- **Type Safety**: 100% of frontend API calls type-safe
- **API Exploration**: 95% of developers use GraphQL Playground
- **Code Generation**: Automated type generation for all schemas
- **Documentation**: Self-documenting API with schema introspection
- **Development Speed**: 30% faster frontend development

### Operational Metrics
- **Query Complexity**: No queries exceeding complexity limits
- **Schema Evolution**: Zero breaking changes in production
- **Error Rate**: <0.1% GraphQL query errors
- **Subscription Reliability**: 99.9% message delivery rate
- **Security**: Zero unauthorized field access incidents

---

## Future Considerations

### Federation
- **Apollo Federation**: Consider for service-specific schema composition
- **Schema Stitching**: Alternative approach for service integration
- **Gateway Evolution**: Evaluate GraphQL Gateway solutions

### Advanced Features
- **Persisted Queries**: Reduce query payload sizes
- **Query Whitelisting**: Enhanced security for production
- **Automatic Persisted Queries**: Apollo Client optimization
- **Real-time Collaboration**: Operational transformations for collaborative editing

---

## Related ADRs
- [[ADR-001-Spring-Boot-Framework-Selection]] - Implementation technology
- [[ADR-003-Microservices-Architecture-Pattern]] - Service integration
- [[ADR-005-JWT-Authentication-Strategy]] - Authentication integration
- [[ADR-012-API-Gateway-Pattern]] - Gateway implementation

---

**Tags**: #architecture #graphql #api #frontend #real-time #adr

**Review Date**: 2025-12-30 (Annual review)  
**Next Review**: Evaluate GraphQL Federation and Apollo Router adoption  

---

*This decision establishes GraphQL as the primary API interface for NEXUS, providing flexible, type-safe, and efficient data fetching capabilities that align perfectly with the Module Federation frontend architecture.*