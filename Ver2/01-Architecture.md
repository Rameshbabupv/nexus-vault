# NEXUS Backend V2 - Architecture Design

> **Document**: Architecture Design  
> **Version**: 2.0.0  
> **Last Updated**: 2025-01-04  
> **Status**: Draft

## 📐 Architecture Overview

### Clean Architecture Layers

```mermaid
graph TB
    subgraph "External Layer"
        API[GraphQL/REST API]
        DB[(PostgreSQL)]
        EXT[External Services]
    end
    
    subgraph "Interface Adapters"
        CTRL[Controllers/Resolvers]
        REPO[Repositories]
        PRES[Presenters]
    end
    
    subgraph "Application Layer"
        UC[Use Cases]
        DTO[DTOs]
        MAPPER[Mappers]
    end
    
    subgraph "Domain Layer"
        ENT[Entities]
        VO[Value Objects]
        DS[Domain Services]
        DE[Domain Events]
    end
    
    API --> CTRL
    CTRL --> UC
    UC --> DS
    DS --> ENT
    UC --> REPO
    REPO --> DB
```

## 🏗️ Project Structure

### Package Organization

```
com.systech.nexus/
├── NexusApplication.java           # Main entry point
├── core/                           # Core functionality
│   ├── config/                    # Configuration classes
│   │   ├── SecurityConfig.java
│   │   ├── GraphQLConfig.java
│   │   ├── DatabaseConfig.java
│   │   └── CacheConfig.java
│   ├── security/                  # Security infrastructure
│   │   ├── jwt/
│   │   │   ├── JwtService.java
│   │   │   └── JwtFilter.java
│   │   └── AuthenticationService.java
│   ├── exception/                 # Global exception handling
│   │   ├── BusinessException.java
│   │   ├── ValidationException.java
│   │   └── GlobalExceptionHandler.java
│   └── base/                      # Base classes
│       ├── BaseEntity.java
│       ├── AuditableEntity.java
│       └── DomainEvent.java
│
├── domain/                         # Domain layer (Business Logic)
│   ├── system/
│   │   ├── entity/
│   │   │   ├── User.java
│   │   │   ├── Role.java
│   │   │   └── Permission.java
│   │   ├── valueobject/
│   │   │   ├── UserId.java
│   │   │   └── Username.java
│   │   ├── repository/           # Repository interfaces
│   │   │   └── UserRepository.java
│   │   ├── service/              # Domain services
│   │   │   └── PasswordService.java
│   │   └── event/               # Domain events
│   │       └── UserCreatedEvent.java
│   ├── masters/
│   ├── employee/
│   ├── attendance/
│   ├── leave/
│   └── payroll/
│
├── application/                    # Application layer (Use Cases)
│   ├── system/
│   │   ├── service/
│   │   │   └── UserApplicationService.java
│   │   ├── dto/
│   │   │   ├── UserDTO.java
│   │   │   ├── CreateUserRequest.java
│   │   │   └── UpdateUserRequest.java
│   │   └── mapper/
│   │       └── UserMapper.java
│   └── [other modules...]
│
├── infrastructure/                 # Infrastructure layer
│   ├── persistence/
│   │   ├── jpa/
│   │   │   ├── entity/          # JPA entities
│   │   │   │   └── UserJpaEntity.java
│   │   │   ├── repository/      # JPA repositories
│   │   │   │   └── UserJpaRepository.java
│   │   │   └── adapter/         # Repository implementations
│   │   │       └── UserRepositoryAdapter.java
│   │   └── mapper/
│   │       └── PersistenceMapper.java
│   ├── graphql/
│   │   ├── scalar/
│   │   ├── directive/
│   │   └── dataloader/
│   └── external/
│       └── [external service clients]
│
└── api/                            # API layer
    ├── graphql/
    │   ├── resolver/
    │   │   ├── UserQueryResolver.java
    │   │   └── UserMutationResolver.java
    │   ├── input/
    │   │   └── UserInput.java
    │   └── type/
    │       └── UserType.java
    └── rest/
        └── [REST controllers if needed]
```

## 🎯 Design Patterns

### 1. Repository Pattern

```java
// Domain layer - Repository interface
public interface UserRepository {
    Optional<User> findById(UserId id);
    Optional<User> findByUsername(Username username);
    User save(User user);
    void delete(UserId id);
}

// Infrastructure layer - Implementation
@Repository
public class UserRepositoryAdapter implements UserRepository {
    private final UserJpaRepository jpaRepository;
    private final PersistenceMapper mapper;
    
    @Override
    public Optional<User> findById(UserId id) {
        return jpaRepository.findById(id.value())
            .map(mapper::toDomain);
    }
}
```

### 2. Use Case Pattern

```java
@Service
@Transactional
public class CreateUserUseCase {
    private final UserRepository userRepository;
    private final PasswordService passwordService;
    private final EventPublisher eventPublisher;
    
    public UserDTO execute(CreateUserRequest request) {
        // Validate business rules
        validateUniqueUsername(request.getUsername());
        
        // Create domain entity
        User user = User.create(
            Username.of(request.getUsername()),
            passwordService.encode(request.getPassword()),
            Email.of(request.getEmail())
        );
        
        // Save
        User savedUser = userRepository.save(user);
        
        // Publish domain event
        eventPublisher.publish(new UserCreatedEvent(savedUser.getId()));
        
        // Return DTO
        return UserMapper.toDTO(savedUser);
    }
}
```

### 3. Domain Event Pattern

```java
// Domain event
public record UserCreatedEvent(
    UserId userId,
    Instant occurredAt
) implements DomainEvent {
    public UserCreatedEvent(UserId userId) {
        this(userId, Instant.now());
    }
}

// Event handler
@Component
public class UserEventHandler {
    @EventListener
    @Async
    public void handle(UserCreatedEvent event) {
        // Send welcome email
        // Initialize user preferences
        // Log audit trail
    }
}
```

## 🗄️ Database Architecture

### Schema Design

```sql
-- Schemas
CREATE SCHEMA system;     -- Users, roles, permissions
CREATE SCHEMA masters;    -- Company, reference data
CREATE SCHEMA employee;   -- Employee data
CREATE SCHEMA attendance; -- Time tracking
CREATE SCHEMA leave;      -- Leave management
CREATE SCHEMA payroll;    -- Compensation
CREATE SCHEMA audit;      -- Audit trails
```

### Entity Relationships

```mermaid
erDiagram
    USER ||--o{ USER_ROLE : has
    USER_ROLE }o--|| ROLE : references
    ROLE ||--o{ ROLE_PERMISSION : has
    ROLE_PERMISSION }o--|| PERMISSION : references
    USER ||--o| EMPLOYEE : represents
    EMPLOYEE }o--|| DEPARTMENT : belongs_to
    EMPLOYEE }o--|| POSITION : holds
    EMPLOYEE ||--o{ ATTENDANCE_LOG : records
    EMPLOYEE ||--o{ LEAVE_REQUEST : submits
    EMPLOYEE ||--o{ PAYSLIP : receives
```

## 🔒 Security Architecture

### JWT Token Flow

```mermaid
sequenceDiagram
    participant Client
    participant API
    participant AuthService
    participant JwtService
    participant Database
    
    Client->>API: POST /graphql (login mutation)
    API->>AuthService: authenticate(credentials)
    AuthService->>Database: verify user
    Database-->>AuthService: user data
    AuthService->>JwtService: generateToken(user)
    JwtService-->>AuthService: JWT token
    AuthService-->>API: AuthResponse
    API-->>Client: JWT + Refresh Token
    
    Client->>API: Request with JWT
    API->>JwtService: validateToken(jwt)
    JwtService-->>API: Valid/Invalid
    API->>API: Process request
    API-->>Client: Response
```

## 🔄 Module Communication

### Event-Driven Architecture

```java
// Publishing module
@Service
public class EmployeeService {
    @Autowired
    private ApplicationEventPublisher eventPublisher;
    
    public void createEmployee(CreateEmployeeCommand command) {
        Employee employee = // ... create employee
        
        // Publish event for other modules
        eventPublisher.publishEvent(
            new EmployeeCreatedEvent(employee.getId())
        );
    }
}

// Consuming module
@Component
public class SystemModuleEventListener {
    @EventListener
    @Transactional
    public void handleEmployeeCreated(EmployeeCreatedEvent event) {
        // Create user account for employee
        createUserForEmployee(event.getEmployeeId());
    }
}
```

## 📊 Performance Considerations

### Caching Strategy

```java
@Configuration
@EnableCaching
public class CacheConfig {
    
    @Bean
    public CacheManager cacheManager() {
        return new ConcurrentMapCacheManager(
            "users",
            "roles",
            "permissions",
            "employees",
            "departments"
        );
    }
}

// Usage
@Service
public class UserService {
    @Cacheable(value = "users", key = "#id")
    public UserDTO findById(UUID id) {
        // Database call
    }
    
    @CacheEvict(value = "users", key = "#id")
    public void updateUser(UUID id, UpdateUserRequest request) {
        // Update logic
    }
}
```

### Database Optimization

1. **Indexing Strategy**
   - Primary keys: UUID with B-tree index
   - Foreign keys: Indexed for joins
   - Search fields: GIN index for full-text search
   - Composite indexes for common queries

2. **Query Optimization**
   - Use projections for read-only queries
   - Implement pagination
   - N+1 query prevention with DataLoader
   - Batch operations where possible

## 🧪 Testing Architecture

### Testing Pyramid

```
         /\
        /  \    E2E Tests (5%)
       /____\
      /      \  Integration Tests (20%)
     /________\
    /          \  Unit Tests (75%)
   /____________\
```

### Test Organization

```
src/test/java/
├── unit/              # Pure unit tests
├── integration/       # Database integration tests
├── api/              # API tests
├── architecture/     # ArchUnit tests
└── performance/      # Performance tests
```

## 🚀 Deployment Architecture

### Container Structure

```yaml
version: '3.8'
services:
  nexus-backend:
    image: nexus-backend:2.0.0
    ports:
      - "8080:8080"
    environment:
      - SPRING_PROFILES_ACTIVE=production
    depends_on:
      - postgres
      - redis
  
  postgres:
    image: postgres:15-alpine
    volumes:
      - postgres_data:/var/lib/postgresql/data
  
  redis:
    image: redis:7-alpine
```

## 📈 Monitoring & Observability

### Metrics Collection

```java
@RestController
@Timed
public class MetricsController {
    private final MeterRegistry meterRegistry;
    
    @GetMapping("/metrics/custom")
    public Map<String, Object> customMetrics() {
        return Map.of(
            "activeUsers", meterRegistry.gauge("users.active", 0),
            "apiCalls", meterRegistry.counter("api.calls"),
            "responseTime", meterRegistry.timer("api.response")
        );
    }
}
```

## 🔄 Migration Strategy

### Phased Migration from V1

1. **Phase 1**: Deploy V2 alongside V1
2. **Phase 2**: Migrate read operations to V2
3. **Phase 3**: Migrate write operations to V2
4. **Phase 4**: Data migration and sync
5. **Phase 5**: Decommission V1

---

**Previous**: [[Ver2/00-Overview|← Overview]]  
**Next**: [[Ver2/02-Development-Guide|Development Guide →]]