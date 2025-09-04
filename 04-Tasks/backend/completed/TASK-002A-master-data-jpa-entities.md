---
task_id: TASK-002A
title: "Create Master Data JPA Entities"
tags: [backend, jpa, entities, master-data, spring-boot]
created: 2025-08-31
priority: P0
status: in_progress
estimated_hours: 2
phase: "Phase 2A: Application Layer - Entities"
sprint: "Sprint 2"
parent_task: TASK-002
dependencies: [TASK-001A, TASK-001B, TASK-001C]
---

# TASK-002A: Create Master Data JPA Entities

## 📋 Task Overview

**Description**: Create JPA entity classes for the master data tables created in TASK-001A. This includes Country, State, City, and Currency entities with proper JPA mappings, relationships, and constraints.

**Acceptance Criteria**:
- [ ] Country JPA entity with proper mapping
- [ ] State JPA entity with Country relationship  
- [ ] City JPA entity with State relationship
- [ ] Currency JPA entity with validation
- [ ] All entities extend BaseEntity for audit fields
- [ ] Proper JPA relationships (OneToMany, ManyToOne)
- [ ] Validation annotations for constraints
- [ ] Unit tests for entity validation

## 🎯 Scope - What's Included

### JPA Entity Classes
Complete entity mapping for:
- **Country**: ISO codes, phone codes, status management
- **State**: Country relationship, unique constraints  
- **City**: State relationship, cascading operations
- **Currency**: ISO currency codes, symbols, validation

### Key Features
- **BaseEntity Pattern**: Common audit fields (id, createdAt, updatedAt, version)
- **JPA Relationships**: Proper foreign key mappings
- **Validation Annotations**: Bean validation for constraints
- **Performance Optimizations**: Lazy loading, fetch strategies

## 💻 Technical Specifications

### BaseEntity Class
```java
@MappedSuperclass
@EntityListeners(AuditingEntityListener.class)
public abstract class BaseEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;
    
    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    @LastModifiedDate  
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @Version
    private Integer version;
    
    @Column(name = "is_active")
    private Boolean isActive = true;
}
```

### Country Entity
```java
@Entity
@Table(name = "countries", schema = "masters_mgmt")
public class Country extends BaseEntity {
    @NotBlank
    @Size(max = 100)
    @Column(name = "name", nullable = false, unique = true)
    private String name;
    
    @NotBlank  
    @Size(min = 3, max = 3)
    @Column(name = "code", nullable = false, unique = true)
    private String code;
    
    @Size(min = 2, max = 2)
    @Column(name = "iso_code_2", unique = true)
    private String isoCode2;
    
    @Size(max = 10)
    @Column(name = "phone_code")
    private String phoneCode;
    
    @OneToMany(mappedBy = "country", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Set<State> states = new HashSet<>();
}
```

### State Entity  
```java
@Entity
@Table(name = "states", schema = "masters_mgmt",
    uniqueConstraints = {
        @UniqueConstraint(columnNames = {"country_id", "code"}),
        @UniqueConstraint(columnNames = {"country_id", "name"})
    }
)
public class State extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "country_id", nullable = false)
    private Country country;
    
    @NotBlank
    @Size(max = 100) 
    @Column(name = "name", nullable = false)
    private String name;
    
    @NotBlank
    @Size(max = 10)
    @Column(name = "code", nullable = false)
    private String code;
    
    @OneToMany(mappedBy = "state", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Set<City> cities = new HashSet<>();
}
```

### City Entity
```java
@Entity
@Table(name = "cities", schema = "masters_mgmt",
    uniqueConstraints = @UniqueConstraint(columnNames = {"state_id", "name"})
)
public class City extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "state_id", nullable = false)
    private State state;
    
    @NotBlank
    @Size(max = 100)
    @Column(name = "name", nullable = false)
    private String name;
}
```

### Currency Entity
```java
@Entity
@Table(name = "currencies", schema = "masters_mgmt")
public class Currency extends BaseEntity {
    @NotBlank
    @Size(min = 3, max = 3)
    @Column(name = "code", nullable = false, unique = true)
    private String code;
    
    @NotBlank
    @Size(max = 100)
    @Column(name = "name", nullable = false)
    private String name;
    
    @Size(max = 10)
    @Column(name = "symbol")
    private String symbol;
}
```

## 📁 Deliverables

### 1. Entity Classes
- `com.systech.nexus.masters.entity.BaseEntity`
- `com.systech.nexus.masters.entity.Country` 
- `com.systech.nexus.masters.entity.State`
- `com.systech.nexus.masters.entity.City`
- `com.systech.nexus.masters.entity.Currency`

### 2. Configuration Classes
- `com.systech.nexus.config.JpaConfig` - JPA configuration
- `application.yml` updates for JPA/Hibernate settings

### 3. Test Classes
- `CountryEntityTest.java` - Entity validation tests
- `StateEntityTest.java` - Relationship tests
- `CityEntityTest.java` - Constraint tests
- `CurrencyEntityTest.java` - Validation tests

## 🔗 Dependencies

### Blocking Dependencies
- **TASK-001A**: Master data tables must exist
- **Database migrations**: V1 migration must be applied

### Following Tasks Dependent On This
- **TASK-002B**: Company Master entity creation
- **TASK-002D**: Repository layer implementation

## 🧪 Validation Criteria

### Functional Validation
- [ ] All entities properly map to database tables
- [ ] JPA relationships work correctly (Country → State → City)
- [ ] Validation annotations enforce constraints  
- [ ] BaseEntity audit fields function properly
- [ ] Lazy loading works as expected

### Business Logic Validation
- [ ] Cannot create State without valid Country
- [ ] Cannot create City without valid State
- [ ] Country codes must be 3 characters (ISO standard)
- [ ] Currency codes must be 3 characters (ISO 4217)
- [ ] Unique constraints enforced at entity level

### Performance Validation
- [ ] Lazy loading prevents N+1 query issues
- [ ] Entity relationships optimized for cascading dropdowns
- [ ] Proper fetch strategies implemented

## 📊 Success Metrics

- **Entity Classes**: 5 entity classes (BaseEntity + 4 master data)
- **Relationships**: 2 OneToMany relationships working properly
- **Validation**: 10+ validation annotations enforced
- **Test Coverage**: 80%+ entity test coverage

## 🎯 Technical Considerations

### JPA Best Practices
- **Entity Relationships**: Proper bidirectional mapping with cascade settings
- **Lazy Loading**: Default fetch type to prevent performance issues
- **Validation**: Bean validation annotations for data integrity
- **Auditing**: Consistent audit fields across all entities

### Performance Optimizations
- **Fetch Strategies**: Lazy loading for collections
- **Cascade Operations**: Carefully configured cascade types
- **Query Optimization**: Proper entity relationships for efficient queries

### Database Integration
- **Schema Mapping**: Explicit schema mapping for multi-schema support
- **Constraint Mapping**: JPA constraints match database constraints
- **Index Support**: Entity design supports database indexes

## 📅 Timeline

- **Estimated Hours**: 2 hours
- **Target Completion**: 0.25 day
- **Critical Path**: YES - Required for all subsequent application layer tasks

## 👥 Assignment

- **Primary Owner**: Backend Developer
- **Reviewer**: Backend Architect
- **Database Review**: Optional (entities should match existing schema)

## 📞 Definition of Done

- [ ] All 5 entity classes created with proper JPA mapping
- [ ] Validation annotations enforce business rules
- [ ] Entity relationships work correctly
- [ ] BaseEntity pattern implemented consistently
- [ ] Unit tests validate entity constraints and relationships
- [ ] JPA configuration properly set up
- [ ] Code review completed
- [ ] Integration with existing database schema validated

## 🎯 Frontend Integration Impact

**✅ Immediate Benefits:**
- Foundation for REST/GraphQL API endpoints
- Proper data modeling for frontend consumption
- Validation rules that can be surfaced to frontend

**🔄 Next Integration Point:**  
- TASK-002B will create Company Master entity for actual business data
- TASK-002D will create repositories for data access operations

## 🔧 Development Environment Setup

### Required Dependencies (pom.xml)
```xml
<dependencies>
    <!-- Spring Boot JPA Starter -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-data-jpa</artifactId>
    </dependency>
    
    <!-- PostgreSQL Driver -->
    <dependency>
        <groupId>org.postgresql</groupId>
        <artifactId>postgresql</artifactId>
    </dependency>
    
    <!-- Validation -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-validation</artifactId>
    </dependency>
</dependencies>
```

### JPA Configuration (application.yml)
```yaml
spring:
  jpa:
    hibernate:
      ddl-auto: validate  # Validate against existing schema
    show-sql: true
    properties:
      hibernate:
        format_sql: true
        default_schema: masters_mgmt
    database-platform: org.hibernate.dialect.PostgreSQLDialect
```

---

**Created**: 2025-08-31  
**Status**: In Progress  
**Duration**: 2 hours  
**Sprint**: Sprint 2 - Application Layer Foundation