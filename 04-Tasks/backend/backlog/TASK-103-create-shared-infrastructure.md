# TASK-103: Create Shared Infrastructure Layer

## Objective
Create shared/ and infra/ directories with common utilities, base classes, and infrastructure concerns that all modules can depend upon.

## Shared Layer (`shared/`)
Cross-cutting concerns that business modules can depend on.

### 1. Base Entity Pattern
**shared/entity/BaseEntity.java**
```java
@MappedSuperclass
@EntityListeners(AuditingEntityListener.class)
public abstract class BaseEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;
    
    @CreatedDate
    private LocalDateTime createdAt;
    
    @LastModifiedDate  
    private LocalDateTime updatedAt;
    
    @Version
    private Integer version;
    
    private Boolean isActive = true;
    
    // Abstract validation methods for business rules
    public abstract boolean isValid();
    public abstract List<String> getValidationErrors();
}
```

### 2. Security Layer  
**shared/security/**
- Move existing SecurityConfig.java
- JWT utilities and authentication
- Authorization annotations
- User context management

### 3. Exception Handling
**shared/exception/**
```java
// Business exception hierarchy
public abstract class NexusBusinessException extends RuntimeException
public class EntityNotFoundException extends NexusBusinessException  
public class ValidationException extends NexusBusinessException
public class DuplicateEntityException extends NexusBusinessException

// Global exception handler
@ControllerAdvice
public class GlobalExceptionHandler
```

### 4. Common Utilities
**shared/util/**
- ValidationUtils.java (regex patterns for PAN, GST, etc.)
- DateUtils.java (financial year calculations)
- StringUtils.java (code generation utilities)
- CacheUtils.java (cache key generation)

### 5. GraphQL Common Types
**shared/graphql/**
- Custom scalar types (Date, UUID, etc.)
- Common GraphQL utilities
- Connection/Edge patterns for pagination

## Infrastructure Layer (`infra/`)
Technical infrastructure that modules should NOT depend on directly.

### 1. Database Configuration  
**infra/database/**
```java
@Configuration
public class DatabaseConfig {
    // DataSource configuration
    // JPA configuration  
    // Transaction management
    // Flyway configuration
}
```

### 2. Caching Configuration
**infra/cache/**
```java
@Configuration  
@EnableCaching
public class CacheConfig {
    // Redis configuration
    // Cache manager setup
    // TTL configurations
}
```

### 3. Validation Configuration
**infra/validation/**
```java
@Configuration
public class ValidationConfig {
    // Bean Validation setup
    // Custom validators registration
}
```

### 4. External Integrations
**infra/external/**
- Email service configuration
- SMS service configuration  
- File storage configuration
- Payment gateway configuration

## Application Layer (`app/`)
Minimal wiring layer that bootstraps modules.

### 1. Main Application Class
**app/NexusApplication.java**
```java
@SpringBootApplication(scanBasePackages = {
    "com.systech.nexus.modules",
    "com.systech.nexus.shared", 
    "com.systech.nexus.infra",
    "com.systech.nexus.audit"
})
public class NexusApplication {
    public static void main(String[] args) {
        SpringApplication.run(NexusApplication.class, args);
    }
}
```

### 2. Module Configuration
**app/config/ModuleConfiguration.java**
```java
@Configuration
public class ModuleConfiguration {
    // Module-specific bean wiring
    // Cross-module integration points
    // GraphQL schema federation
}
```

## Audit Layer (`audit/`)
Cross-cutting audit functionality.

### 1. Audit Entity
**audit/entity/AuditEvent.java**
```java
@Entity
@Table(name = "audit_events", schema = "audit_mgmt")  
public class AuditEvent extends BaseEntity {
    private String eventType;
    private String entityType;
    private UUID entityId;
    private UUID actorEmployeeId;  // Cross-reference to employee
    private String changes;        // JSON of what changed
    private LocalDateTime eventTime;
}
```

### 2. Audit Aspects  
**audit/aspect/AuditAspect.java**
```java
@Aspect
@Component
public class AuditAspect {
    // AOP for automatic audit logging
    // Intercept @Auditable methods
}
```

## Package Dependencies Rules

### ✅ Allowed Dependencies
- **modules/** → **shared/** ✅
- **modules/** → **audit/** ✅ (for audit annotations)
- **app/** → **modules/**, **shared/**, **infra/**, **audit/** ✅
- **infra/** → **shared/** ✅
- **audit/** → **shared/** ✅

### ❌ Prohibited Dependencies
- **modules/moduleA** → **modules/moduleB** ❌
- **shared/** → **modules/** ❌
- **shared/** → **infra/** ❌
- **infra/** → **modules/** ❌

## Directory Structure Output
```
src/main/java/com/systech/nexus/
├── app/
│   ├── NexusApplication.java
│   └── config/
│       └── ModuleConfiguration.java
├── modules/
│   └── [each module can depend on shared/ and audit/]
├── shared/
│   ├── entity/BaseEntity.java
│   ├── security/
│   ├── exception/
│   ├── util/
│   ├── validation/
│   └── graphql/scalar/
├── infra/
│   ├── database/DatabaseConfig.java
│   ├── cache/CacheConfig.java  
│   ├── validation/ValidationConfig.java
│   └── external/
└── audit/
    ├── entity/AuditEvent.java
    ├── repository/AuditEventRepository.java
    ├── service/AuditService.java
    └── aspect/AuditAspect.java
```

## Acceptance Criteria
- [ ] All shared utilities created and functional
- [ ] Infrastructure configuration separated from business logic
- [ ] Audit framework established  
- [ ] Package dependency rules enforced via ArchUnit tests
- [ ] Application layer minimal and only does wiring
- [ ] Build compiles and tests pass

## Time Estimate: 4 hours

## Next Task: TASK-104 - Create unified GraphQL schema