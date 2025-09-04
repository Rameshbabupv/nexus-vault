# NEXUS Backend V2 - Application Architecture

> **Document**: SpringBoot Application Architecture for Development Team  
> **Version**: 2.0.0  
> **Last Updated**: 2025-01-04  
> **Status**: Draft

## 🏗️ Clean Architecture Overview

### Architecture Layers

```mermaid
graph TB
    subgraph "External Layer"
        API[GraphQL/REST API]
        UI[Frontend Apps]
        EXT[External Services]
    end
    
    subgraph "Interface Adapters"
        CTRL[Controllers/Resolvers]
        PRES[Presenters/DTOs]
        GATEWAY[External Gateways]
    end
    
    subgraph "Application Layer"
        UC[Use Cases/Services]
        DTO[Request/Response DTOs]
        MAPPER[Mappers]
        VALID[Validation]
    end
    
    subgraph "Domain Layer"
        ENT[Domain Entities]
        VO[Value Objects]
        DS[Domain Services]
        DE[Domain Events]
        REPO[Repository Interfaces]
    end
    
    subgraph "Infrastructure Layer"
        JPA[JPA Repositories]
        DB[(PostgreSQL)]
        CACHE[(Redis)]
        MSG[Message Queues]
    end
    
    UI --> API
    API --> CTRL
    CTRL --> UC
    UC --> DS
    UC --> REPO
    DS --> ENT
    REPO --> JPA
    JPA --> DB
    UC --> CACHE
    DE --> MSG
```

## 📦 SpringBoot Project Structure

### Package Organization

```
src/main/java/com/systech/nexus/
├── NexusApplication.java           # Main Spring Boot entry point
├── 
├── core/                           # Core infrastructure
│   ├── config/                    # Configuration classes
│   │   ├── SecurityConfig.java    # Spring Security setup
│   │   ├── GraphQLConfig.java     # GraphQL configuration
│   │   ├── JpaConfig.java         # JPA & Hibernate setup
│   │   ├── CacheConfig.java       # Redis cache configuration
│   │   └── WebConfig.java         # Web MVC configuration
│   ├── security/                  # Security infrastructure
│   │   ├── jwt/
│   │   │   ├── JwtService.java    # JWT token management
│   │   │   ├── JwtFilter.java     # JWT authentication filter
│   │   │   └── JwtUtils.java      # JWT utilities
│   │   ├── AuthenticationService.java
│   │   └── SecurityContextService.java
│   ├── exception/                 # Global exception handling
│   │   ├── GlobalExceptionHandler.java
│   │   ├── BusinessException.java
│   │   ├── ValidationException.java
│   │   └── ResourceNotFoundException.java
│   └── base/                      # Base classes
│       ├── BaseEntity.java        # JPA base entity
│       ├── AuditableEntity.java   # Auditing support
│       └── DomainEvent.java       # Domain event base
│
├── domain/                         # Domain layer (Business Logic)
│   ├── system/                    # System domain
│   │   ├── entity/                # Domain entities
│   │   │   ├── User.java          # User aggregate root
│   │   │   ├── Role.java          # Role entity
│   │   │   └── Permission.java    # Permission entity
│   │   ├── valueobject/           # Value objects
│   │   │   ├── UserId.java        # Strongly typed IDs
│   │   │   ├── Username.java      # Username value object
│   │   │   ├── Email.java         # Email value object
│   │   │   └── HashedPassword.java # Password value object
│   │   ├── repository/            # Repository interfaces
│   │   │   ├── UserRepository.java
│   │   │   ├── RoleRepository.java
│   │   │   └── PermissionRepository.java
│   │   ├── service/               # Domain services
│   │   │   ├── PasswordService.java
│   │   │   ├── UserValidationService.java
│   │   │   └── RoleAssignmentService.java
│   │   └── event/                # Domain events
│   │       ├── UserCreatedEvent.java
│   │       ├── UserActivatedEvent.java
│   │       └── RoleAssignedEvent.java
│   ├── masters/                   # Masters domain
│   │   ├── entity/
│   │   │   ├── Company.java
│   │   │   ├── Country.java
│   │   │   ├── State.java
│   │   │   ├── City.java
│   │   │   └── Currency.java
│   │   ├── valueobject/
│   │   │   ├── CompanyId.java
│   │   │   ├── CompanyCode.java
│   │   │   └── TaxId.java
│   │   ├── repository/
│   │   └── service/
│   ├── employee/                  # Employee domain
│   │   ├── entity/
│   │   │   ├── Employee.java      # Employee aggregate
│   │   │   ├── Department.java
│   │   │   └── Position.java
│   │   ├── valueobject/
│   │   │   ├── EmployeeId.java
│   │   │   ├── EmployeeNumber.java
│   │   │   └── SalaryAmount.java
│   │   ├── repository/
│   │   ├── service/
│   │   └── event/
│   ├── attendance/                # Attendance domain
│   ├── leave/                     # Leave domain
│   └── payroll/                   # Payroll domain
│
├── application/                    # Application layer (Use Cases)
│   ├── system/
│   │   ├── service/               # Application services
│   │   │   ├── UserApplicationService.java
│   │   │   ├── RoleApplicationService.java
│   │   │   └── AuthenticationApplicationService.java
│   │   ├── usecase/               # Specific use cases
│   │   │   ├── CreateUserUseCase.java
│   │   │   ├── ActivateUserUseCase.java
│   │   │   ├── LoginUserUseCase.java
│   │   │   └── AssignRoleUseCase.java
│   │   ├── dto/                   # Data transfer objects
│   │   │   ├── request/
│   │   │   │   ├── CreateUserRequest.java
│   │   │   │   ├── UpdateUserRequest.java
│   │   │   │   └── LoginRequest.java
│   │   │   ├── response/
│   │   │   │   ├── UserResponse.java
│   │   │   │   ├── LoginResponse.java
│   │   │   │   └── RoleResponse.java
│   │   │   └── internal/
│   │   │       └── UserInternalDTO.java
│   │   ├── mapper/                # Object mappers
│   │   │   ├── UserMapper.java
│   │   │   ├── RoleMapper.java
│   │   │   └── PermissionMapper.java
│   │   └── validation/            # Application validation
│   │       ├── UserValidation.java
│   │       └── RoleValidation.java
│   └── [other modules...]
│
├── infrastructure/                 # Infrastructure layer
│   ├── persistence/               # Data persistence
│   │   ├── jpa/
│   │   │   ├── entity/           # JPA entities
│   │   │   │   ├── UserJpaEntity.java
│   │   │   │   ├── RoleJpaEntity.java
│   │   │   │   └── PermissionJpaEntity.java
│   │   │   ├── repository/       # JPA repositories
│   │   │   │   ├── UserJpaRepository.java
│   │   │   │   ├── RoleJpaRepository.java
│   │   │   │   └── PermissionJpaRepository.java
│   │   │   └── adapter/          # Repository adapters
│   │   │       ├── UserRepositoryAdapter.java
│   │   │       ├── RoleRepositoryAdapter.java
│   │   │       └── PermissionRepositoryAdapter.java
│   │   └── mapper/               # Persistence mappers
│   │       ├── UserPersistenceMapper.java
│   │       └── RolePersistenceMapper.java
│   ├── graphql/                  # GraphQL infrastructure
│   │   ├── scalar/               # Custom scalars
│   │   │   ├── DateTimeScalar.java
│   │   │   ├── UUIDScalar.java
│   │   │   └── EmailScalar.java
│   │   ├── directive/            # GraphQL directives
│   │   │   ├── AuthDirective.java
│   │   │   └── ValidateDirective.java
│   │   ├── dataloader/           # DataLoader for N+1 prevention
│   │   │   ├── UserDataLoader.java
│   │   │   └── RoleDataLoader.java
│   │   └── context/              # GraphQL context
│   │       └── GraphQLContext.java
│   ├── cache/                    # Caching infrastructure
│   │   ├── CacheService.java
│   │   └── RedisConfig.java
│   ├── messaging/                # Event messaging
│   │   ├── EventPublisher.java
│   │   └── EventListener.java
│   └── external/                 # External service clients
│       ├── EmailService.java
│       └── NotificationService.java
│
└── api/                            # API layer (Controllers)
    ├── graphql/                   # GraphQL API
    │   ├── resolver/              # GraphQL resolvers
    │   │   ├── query/
    │   │   │   ├── UserQueryResolver.java
    │   │   │   ├── RoleQueryResolver.java
    │   │   │   └── PermissionQueryResolver.java
    │   │   ├── mutation/
    │   │   │   ├── UserMutationResolver.java
    │   │   │   ├── RoleMutationResolver.java
    │   │   │   └── AuthMutationResolver.java
    │   │   └── subscription/
    │   │       └── UserSubscriptionResolver.java
    │   ├── input/                 # GraphQL input types
    │   │   ├── CreateUserInput.java
    │   │   ├── UpdateUserInput.java
    │   │   ├── LoginInput.java
    │   │   └── AssignRoleInput.java
    │   ├── type/                  # GraphQL output types
    │   │   ├── UserType.java
    │   │   ├── RoleType.java
    │   │   ├── PermissionType.java
    │   │   └── LoginPayload.java
    │   └── payload/               # GraphQL payloads
    │       ├── CreateUserPayload.java
    │       ├── UpdateUserPayload.java
    │       └── LoginPayload.java
    └── rest/                      # REST API (if needed)
        ├── controller/
        │   └── HealthController.java
        └── dto/
```

## 🎯 Key Design Patterns

### 1. Repository Pattern with Adapter

```java
// Domain layer - Repository interface (no Spring dependencies)
package com.systech.nexus.domain.system.repository;

public interface UserRepository {
    Optional<User> findById(UserId id);
    Optional<User> findByUsername(Username username);
    Optional<User> findByEmail(Email email);
    User save(User user);
    void delete(UserId id);
    Page<User> findAll(Pageable pageable);
}

// Infrastructure layer - JPA Repository
package com.systech.nexus.infrastructure.persistence.jpa.repository;

@Repository
public interface UserJpaRepository extends JpaRepository<UserJpaEntity, UUID> {
    Optional<UserJpaEntity> findByUsername(String username);
    Optional<UserJpaEntity> findByEmail(String email);
    
    @Query("SELECT u FROM UserJpaEntity u WHERE u.status = :status")
    List<UserJpaEntity> findByStatus(@Param("status") String status);
}

// Infrastructure layer - Repository Adapter
package com.systech.nexus.infrastructure.persistence.adapter;

@Component
public class UserRepositoryAdapter implements UserRepository {
    
    private final UserJpaRepository jpaRepository;
    private final UserPersistenceMapper mapper;
    
    public UserRepositoryAdapter(UserJpaRepository jpaRepository, 
                               UserPersistenceMapper mapper) {
        this.jpaRepository = jpaRepository;
        this.mapper = mapper;
    }
    
    @Override
    public Optional<User> findById(UserId id) {
        return jpaRepository.findById(id.value())
            .map(mapper::toDomain);
    }
    
    @Override
    public User save(User user) {
        UserJpaEntity entity = mapper.toJpaEntity(user);
        UserJpaEntity saved = jpaRepository.save(entity);
        return mapper.toDomain(saved);
    }
}
```

### 2. Use Case Pattern

```java
// Application layer - Use Case
package com.systech.nexus.application.system.usecase;

@Service
@Transactional
public class CreateUserUseCase {
    
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordService passwordService;
    private final ApplicationEventPublisher eventPublisher;
    private final UserMapper userMapper;
    
    public CreateUserUseCase(UserRepository userRepository,
                           RoleRepository roleRepository,
                           PasswordService passwordService,
                           ApplicationEventPublisher eventPublisher,
                           UserMapper userMapper) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordService = passwordService;
        this.eventPublisher = eventPublisher;
        this.userMapper = userMapper;
    }
    
    public UserResponse execute(CreateUserRequest request) {
        // Validate business rules
        validateUniqueUsername(request.getUsername());
        validateUniqueEmail(request.getEmail());
        
        // Get roles
        Set<Role> roles = roleRepository.findByIds(request.getRoleIds());
        
        // Create domain entity
        User user = User.create(
            Username.of(request.getUsername()),
            Email.of(request.getEmail()),
            passwordService.hash(request.getPassword()),
            roles
        );
        
        // Save user
        User savedUser = userRepository.save(user);
        
        // Publish domain event
        eventPublisher.publishEvent(new UserCreatedEvent(savedUser.getId()));
        
        // Return response
        return userMapper.toResponse(savedUser);
    }
    
    private void validateUniqueUsername(String username) {
        if (userRepository.findByUsername(Username.of(username)).isPresent()) {
            throw new ValidationException("Username already exists: " + username);
        }
    }
    
    private void validateUniqueEmail(String email) {
        if (userRepository.findByEmail(Email.of(email)).isPresent()) {
            throw new ValidationException("Email already exists: " + email);
        }
    }
}
```

### 3. Rich Domain Model

```java
// Domain layer - Rich entity with business logic
package com.systech.nexus.domain.system.entity;

@Entity
@Table(schema = "system", name = "users")
public class User extends AuditableEntity {
    
    @Id
    @Column(name = "id")
    private UserId id;
    
    @Embedded
    @AttributeOverride(name = "value", column = @Column(name = "username"))
    private Username username;
    
    @Embedded
    @AttributeOverride(name = "value", column = @Column(name = "email"))
    private Email email;
    
    @Embedded
    @AttributeOverride(name = "value", column = @Column(name = "password_hash"))
    private HashedPassword password;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "status")
    private UserStatus status;
    
    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Set<UserRole> userRoles = new HashSet<>();
    
    // Factory method
    public static User create(Username username, Email email, 
                            HashedPassword password, Set<Role> roles) {
        User user = new User();
        user.id = UserId.generate();
        user.username = username;
        user.email = email;
        user.password = password;
        user.status = UserStatus.PENDING_ACTIVATION;
        
        // Assign roles
        roles.forEach(user::assignRole);
        
        // Add domain event
        user.addDomainEvent(new UserCreatedEvent(user.id));
        
        return user;
    }
    
    // Business methods
    public void activate() {
        if (this.status != UserStatus.PENDING_ACTIVATION) {
            throw new IllegalStateException("User is not pending activation");
        }
        this.status = UserStatus.ACTIVE;
        this.addDomainEvent(new UserActivatedEvent(this.id));
    }
    
    public void deactivate() {
        if (this.status == UserStatus.INACTIVE) {
            throw new IllegalStateException("User is already inactive");
        }
        this.status = UserStatus.INACTIVE;
        this.addDomainEvent(new UserDeactivatedEvent(this.id));
    }
    
    public void assignRole(Role role) {
        UserRole userRole = UserRole.create(this, role);
        this.userRoles.add(userRole);
        this.addDomainEvent(new RoleAssignedEvent(this.id, role.getId()));
    }
    
    public void removeRole(Role role) {
        this.userRoles.removeIf(ur -> ur.getRole().equals(role));
        this.addDomainEvent(new RoleRemovedEvent(this.id, role.getId()));
    }
    
    public boolean hasRole(String roleName) {
        return userRoles.stream()
            .anyMatch(ur -> ur.getRole().getName().equals(roleName));
    }
    
    public boolean hasPermission(String permissionName) {
        return userRoles.stream()
            .flatMap(ur -> ur.getRole().getPermissions().stream())
            .anyMatch(p -> p.getName().equals(permissionName));
    }
    
    // Getters (no setters for immutability)
    public UserId getId() { return id; }
    public Username getUsername() { return username; }
    public Email getEmail() { return email; }
    public UserStatus getStatus() { return status; }
    public Set<Role> getRoles() {
        return userRoles.stream()
            .map(UserRole::getRole)
            .collect(Collectors.toSet());
    }
}
```

### 4. Value Objects for Type Safety

```java
// Domain layer - Value objects
package com.systech.nexus.domain.system.valueobject;

import jakarta.persistence.Embeddable;
import java.util.Objects;
import java.util.UUID;

@Embeddable
public record UserId(UUID value) {
    public UserId {
        Objects.requireNonNull(value, "UserId cannot be null");
    }
    
    public static UserId generate() {
        return new UserId(UUID.randomUUID());
    }
    
    public static UserId of(String value) {
        return new UserId(UUID.fromString(value));
    }
    
    @Override
    public String toString() {
        return value.toString();
    }
}

@Embeddable
public record Username(String value) {
    private static final int MIN_LENGTH = 3;
    private static final int MAX_LENGTH = 50;
    private static final String PATTERN = "^[a-zA-Z0-9._-]+$";
    
    public Username {
        Objects.requireNonNull(value, "Username cannot be null");
        if (value.trim().isEmpty()) {
            throw new IllegalArgumentException("Username cannot be empty");
        }
        if (value.length() < MIN_LENGTH || value.length() > MAX_LENGTH) {
            throw new IllegalArgumentException(
                String.format("Username must be between %d and %d characters", 
                             MIN_LENGTH, MAX_LENGTH)
            );
        }
        if (!value.matches(PATTERN)) {
            throw new IllegalArgumentException(
                "Username can only contain letters, numbers, dots, underscores, and hyphens"
            );
        }
    }
    
    public static Username of(String value) {
        return new Username(value);
    }
}

@Embeddable
public record Email(String value) {
    private static final String EMAIL_PATTERN = 
        "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$";
    
    public Email {
        Objects.requireNonNull(value, "Email cannot be null");
        if (!value.matches(EMAIL_PATTERN)) {
            throw new IllegalArgumentException("Invalid email format: " + value);
        }
    }
    
    public static Email of(String value) {
        return new Email(value.toLowerCase().trim());
    }
    
    public String getDomain() {
        return value.substring(value.indexOf('@') + 1);
    }
}
```

### 5. GraphQL Resolvers with Security

```java
// API layer - GraphQL resolvers
package com.systech.nexus.api.graphql.resolver.mutation;

@Controller
@PreAuthorize("hasRole('ADMIN')")
public class UserMutationResolver {
    
    private final CreateUserUseCase createUserUseCase;
    private final UpdateUserUseCase updateUserUseCase;
    private final ActivateUserUseCase activateUserUseCase;
    
    public UserMutationResolver(CreateUserUseCase createUserUseCase,
                              UpdateUserUseCase updateUserUseCase,
                              ActivateUserUseCase activateUserUseCase) {
        this.createUserUseCase = createUserUseCase;
        this.updateUserUseCase = updateUserUseCase;
        this.activateUserUseCase = activateUserUseCase;
    }
    
    @MutationMapping
    @PreAuthorize("hasPermission('USER_CREATE')")
    public CompletableFuture<CreateUserPayload> createUser(
            @Argument CreateUserInput input,
            DataFetchingEnvironment env) {
        
        return CompletableFuture
            .supplyAsync(() -> {
                CreateUserRequest request = CreateUserRequest.builder()
                    .username(input.getUsername())
                    .email(input.getEmail())
                    .password(input.getPassword())
                    .roleIds(input.getRoleIds())
                    .build();
                
                return createUserUseCase.execute(request);
            })
            .thenApply(response -> CreateUserPayload.builder()
                .user(response.getUser())
                .success(true)
                .message("User created successfully")
                .build())
            .exceptionally(throwable -> CreateUserPayload.builder()
                .success(false)
                .message(throwable.getMessage())
                .build());
    }
    
    @MutationMapping
    @PreAuthorize("hasPermission('USER_ACTIVATE') or @userService.isCurrentUser(#input.id)")
    public CompletableFuture<ActivateUserPayload> activateUser(
            @Argument ActivateUserInput input) {
        
        return CompletableFuture
            .supplyAsync(() -> {
                ActivateUserRequest request = ActivateUserRequest.builder()
                    .userId(input.getId())
                    .build();
                
                return activateUserUseCase.execute(request);
            })
            .thenApply(response -> ActivateUserPayload.builder()
                .user(response.getUser())
                .success(true)
                .message("User activated successfully")
                .build());
    }
}
```

## 🧪 Testing Architecture

### Testing Layer Structure

```java
// Unit test example
package com.systech.nexus.domain.system.entity;

@ExtendWith(MockitoExtension.class)
class UserTest {
    
    @Test
    @DisplayName("Should create user with valid data")
    void createUser_WithValidData_ShouldReturnUser() {
        // Given
        Username username = Username.of("john.doe");
        Email email = Email.of("john@example.com");
        HashedPassword password = HashedPassword.of("hashedpassword");
        Set<Role> roles = Set.of(Role.createUserRole());
        
        // When
        User user = User.create(username, email, password, roles);
        
        // Then
        assertThat(user.getId()).isNotNull();
        assertThat(user.getUsername()).isEqualTo(username);
        assertThat(user.getEmail()).isEqualTo(email);
        assertThat(user.getStatus()).isEqualTo(UserStatus.PENDING_ACTIVATION);
        assertThat(user.getRoles()).hasSize(1);
    }
    
    @Test
    @DisplayName("Should activate pending user")
    void activate_WhenPending_ShouldActivateUser() {
        // Given
        User user = createTestUser();
        
        // When
        user.activate();
        
        // Then
        assertThat(user.getStatus()).isEqualTo(UserStatus.ACTIVE);
    }
    
    @Test
    @DisplayName("Should throw exception when activating non-pending user")
    void activate_WhenNotPending_ShouldThrowException() {
        // Given
        User user = createTestUser();
        user.activate(); // Make it active first
        
        // When & Then
        assertThatThrownBy(() -> user.activate())
            .isInstanceOf(IllegalStateException.class)
            .hasMessage("User is not pending activation");
    }
}

// Integration test example
package com.systech.nexus.application.system.usecase;

@SpringBootTest
@Testcontainers
@TestPropertySource(properties = {
    "spring.datasource.url=jdbc:tc:postgresql:15:///testdb",
    "spring.jpa.hibernate.ddl-auto=create-drop"
})
class CreateUserUseCaseIntegrationTest {
    
    @Container
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:15")
            .withDatabaseName("testdb")
            .withUsername("test")
            .withPassword("test");
    
    @Autowired
    private CreateUserUseCase createUserUseCase;
    
    @Autowired
    private UserRepository userRepository;
    
    @Test
    @Transactional
    @DisplayName("Should create user and persist to database")
    void execute_WithValidRequest_ShouldCreateAndPersistUser() {
        // Given
        CreateUserRequest request = CreateUserRequest.builder()
            .username("integration.test")
            .email("integration@test.com")
            .password("TestPassword123!")
            .roleIds(List.of("role-user"))
            .build();
        
        // When
        UserResponse response = createUserUseCase.execute(request);
        
        // Then
        assertThat(response).isNotNull();
        assertThat(response.getUser().getUsername()).isEqualTo("integration.test");
        
        // Verify persistence
        Optional<User> savedUser = userRepository.findById(
            UserId.of(response.getUser().getId())
        );
        assertThat(savedUser).isPresent();
        assertThat(savedUser.get().getUsername().value()).isEqualTo("integration.test");
    }
}
```

## 🔧 SpringBoot Team Responsibilities

### Daily Development Tasks
- Implement domain entities and value objects
- Create use cases and application services
- Develop GraphQL resolvers and API endpoints
- Write unit and integration tests
- Code reviews and pair programming

### Weekly Activities
- Sprint planning and estimation
- Architecture reviews and refactoring
- Performance testing and optimization
- Security testing and vulnerability scanning
- Integration with DBA team changes

### Monthly Deliverables
- Module completion with full test coverage
- Performance benchmarking reports
- Security compliance validation
- Documentation updates
- Demo preparations

---

**Next Steps for SpringBoot Team:**
1. Set up Spring Boot 3.2+ project structure following this architecture
2. Configure Maven multi-module build
3. Implement core domain entities and value objects
4. Set up testing infrastructure with TestContainers
5. Coordinate with DBA team on JPA entity mappings

**Related Documents:**
- `sBoot_Development-Guide.md` - Development setup and standards
- `sBoot_API-Specification.md` - GraphQL API documentation
- `sBoot_Security-Framework.md` - JWT and security implementation
- `sBoot_Testing-Strategy.md` - Testing patterns and standards