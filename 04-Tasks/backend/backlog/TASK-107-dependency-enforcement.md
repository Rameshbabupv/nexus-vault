# TASK-107: Implement Dependency Enforcement

## Objective
Implement architectural constraints and dependency rules enforcement to maintain modular monolith integrity and prevent architectural degradation.

## Dependency Rules to Enforce

### ✅ Allowed Dependencies
```
modules/masters/     → shared/*, audit/*
modules/employee/    → shared/*, audit/*, modules/masters/service/* (only)
modules/attendance/  → shared/*, audit/*, modules/employee/service/* (only)
modules/leave/       → shared/*, audit/*, modules/employee/service/* (only)
modules/payroll/     → shared/*, audit/*, modules/employee/service/*, modules/masters/service/*
modules/system/      → shared/*, audit/*, modules/employee/service/* (only)

app/                 → ALL (wiring layer)
shared/              → NO modules (only infra, audit)
infra/               → shared/* (only)
audit/               → shared/* (only)
```

### ❌ Prohibited Dependencies
```
modules/moduleA      ❌→ modules/moduleB/entity/*     (No direct entity access)
modules/moduleA      ❌→ modules/moduleB/repository/* (No direct repository access)
modules/moduleA      ❌→ modules/moduleB/dto/*        (No direct DTO access)
shared/              ❌→ modules/*                    (Shared cannot depend on modules)
infra/               ❌→ modules/*                    (Infrastructure is foundational)
```

## Implementation Strategy

### 1. ArchUnit Tests for Architecture Validation
**src/test/java/com/systech/nexus/architecture/ArchitectureTest.java**
```java
@AnalyzeClasses(packages = "com.systech.nexus")
public class ArchitectureTest {

    // Module isolation rules
    @ArchTest
    static final ArchRule modules_should_not_depend_on_each_other_directly = 
        noClasses()
            .that().resideInAPackage("..modules.(.*)..") 
            .should().dependOnClassesThat()
            .resideInAPackage("..modules.(!$1)..")
            .because("Modules should not directly depend on other modules");

    // Shared layer rules  
    @ArchTest
    static final ArchRule shared_should_not_depend_on_modules =
        noClasses()
            .that().resideInAPackage("..shared..")
            .should().dependOnClassesThat()
            .resideInAPackage("..modules..")
            .because("Shared layer cannot depend on business modules");

    // Infrastructure rules
    @ArchTest  
    static final ArchRule infra_should_not_depend_on_modules =
        noClasses()
            .that().resideInAPackage("..infra..")
            .should().dependOnClassesThat()
            .resideInAPackage("..modules..")
            .because("Infrastructure layer is foundational");

    // Layer access rules
    @ArchTest
    static final ArchRule modules_should_only_access_service_layer =
        classes()
            .that().resideInAPackage("..modules.(.*)..") 
            .and().areNotInPackage("..modules.($1)..")
            .should().onlyAccessClassesThat()
            .resideInAnyPackage("..modules.($2).service..", "..shared..", "..audit..")
            .because("Modules should only access service layer of other modules");
            
    // Entity protection rules
    @ArchTest
    static final ArchRule entities_should_not_be_accessed_from_other_modules =
        noClasses()
            .that().resideInAPackage("..modules.(.*)..") 
            .and().areNotInPackage("..modules.($1)..")
            .should().accessClassesThat()
            .resideInAPackage("..modules.($2).entity..")
            .because("Entities should not be accessed from other modules");

    // Repository protection rules  
    @ArchTest
    static final ArchRule repositories_should_not_be_accessed_from_other_modules =
        noClasses()
            .that().resideInAPackage("..modules.(.*)..") 
            .and().areNotInPackage("..modules.($1)..")
            .should().accessClassesThat()  
            .resideInAPackage("..modules.($2).repository..")
            .because("Repositories should not be accessed from other modules");
}
```

### 2. Module Interface Definitions
Create explicit service interfaces for cross-module communication:

**modules/employee/api/EmployeeModuleAPI.java**
```java
// Public API contract for employee module
public interface EmployeeModuleAPI {
    
    // Read-only operations allowed from other modules
    Optional<EmployeeResponse> findById(UUID employeeId);
    List<EmployeeResponse> findByDepartmentId(UUID departmentId);
    List<EmployeeResponse> findByManagerId(UUID managerId);
    boolean existsById(UUID employeeId);
    
    // Write operations not exposed (internal only)
    // Employee createEmployee(CreateEmployeeRequest request);  // Not in API
}
```

**modules/employee/service/EmployeeService.java**
```java
@Service
public class EmployeeService implements EmployeeModuleAPI {
    
    // Public API methods (accessible from other modules)
    @Override
    public Optional<EmployeeResponse> findById(UUID employeeId) {
        return employeeRepository.findById(employeeId)
            .map(EmployeeResponse::from);
    }
    
    // Internal methods (package private - not in API)
    Employee createEmployeeInternal(CreateEmployeeRequest request) {
        // Internal business logic
        return employeeRepository.save(request.toEntity());
    }
}
```

### 3. Spring Configuration for Module APIs
**app/config/ModuleConfiguration.java**
```java
@Configuration
public class ModuleConfiguration {
    
    // Expose only API interfaces as beans for cross-module injection
    @Bean
    @Primary
    public EmployeeModuleAPI employeeModuleAPI(EmployeeService employeeService) {
        return employeeService; // Service implements the API
    }
    
    @Bean  
    @Primary
    public MastersModuleAPI mastersModuleAPI(CompanyMasterService companyService,
                                           DepartmentService departmentService) {
        return new MastersModuleAPIImpl(companyService, departmentService);
    }
}
```

### 4. Package Visibility Control
Use package-private access to restrict internal module access:

```java
// modules/masters/entity/CompanyMaster.java
@Entity
@Table(name = "company_masters", schema = "masters_mgmt")
class CompanyMaster extends BaseEntity {  // package-private
    // Only accessible within masters module
}

// modules/masters/repository/CompanyMasterRepository.java  
interface CompanyMasterRepository extends JpaRepository<CompanyMaster, UUID> {
    // package-private - only accessible within masters module
}

// modules/masters/service/CompanyMasterService.java
@Service
public class CompanyMasterService implements MastersModuleAPI {
    // public - implements API contract
}
```

### 5. Maven Enforcer Plugin
**pom.xml**
```xml
<plugin>
    <groupId>org.apache.maven.plugins</groupId>
    <artifactId>maven-enforcer-plugin</artifactId>
    <version>3.1.0</version>
    <executions>
        <execution>
            <id>enforce-architecture</id>
            <goals>
                <goal>enforce</goal>
            </goals>
            <configuration>
                <rules>
                    <banCircularDependencies/>
                    <requireUpperBoundDeps/>
                </rules>
            </configuration>
        </execution>
    </executions>
</plugin>
```

### 6. Custom Architecture Annotations
**shared/architecture/ModuleAPI.java**
```java
@Target(ElementType.TYPE)
@Retention(RetentionPolicy.RUNTIME)
@Documented
public @interface ModuleAPI {
    String moduleName();
    String description() default "";
}

@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)  
@Documented
public @interface CrossModuleAccess {
    String description() default "";
}
```

**Usage:**
```java
@ModuleAPI(moduleName = "employee", description = "Employee module public API")
public interface EmployeeModuleAPI {
    
    @CrossModuleAccess(description = "Find employee by ID for cross-module references")
    Optional<EmployeeResponse> findById(UUID employeeId);
}
```

### 7. Build-Time Architecture Validation
**maven-surefire-plugin configuration:**
```xml
<plugin>
    <groupId>org.apache.maven.plugins</groupId>
    <artifactId>maven-surefire-plugin</artifactId>
    <configuration>
        <includes>
            <include>**/*Test.java</include>
            <include>**/*ArchitectureTest.java</include>
        </includes>
        <systemPropertyVariables>
            <archunit.freeze.store.default.path>architecture-rules</archunit.freeze.store.default.path>
        </systemPropertyVariables>
    </configuration>
</plugin>
```

### 8. IDE Support (IntelliJ IDEA)
**Create custom inspection rules:**
```xml
<!-- .idea/inspectionProfiles/Project_Default.xml -->
<component name="InspectionProjectProfileManager">
  <profile version="1.0">
    <option name="myName" value="Project Default" />
    <inspection_tool class="IllegalDependencyInspection" enabled="true" level="ERROR">
      <option name="FORBIDDEN_DEPENDENCIES">
        <list>
          <option value="modules.*.entity:modules.*.(!$1)" />
          <option value="modules.*.repository:modules.*.(!$1)" />
        </list>
      </option>
    </inspection_tool>
  </profile>
</component>
```

## Monitoring and Reporting

### 1. Architecture Health Dashboard
**ArchitectureHealthService.java**
```java
@Service
public class ArchitectureHealthService {
    
    public ArchitectureHealthReport generateHealthReport() {
        return ArchitectureHealthReport.builder()
            .totalModules(getTotalModules())
            .dependencyViolations(checkDependencyViolations())
            .cyclicDependencies(checkCyclicDependencies())
            .apiContractCompliance(checkAPICompliance())
            .build();
    }
}
```

### 2. CI/CD Integration
**GitHub Actions workflow:**
```yaml
- name: Validate Architecture
  run: |
    mvn test -Dtest=ArchitectureTest
    if [ $? -ne 0 ]; then
      echo "Architecture validation failed!"
      exit 1  
    fi
```

## Benefits

### ✅ Architectural Integrity
- Prevents accidental breaking of module boundaries
- Maintains clean dependency direction
- Enforces interface-based communication

### ✅ Code Quality  
- Reduces coupling between modules
- Improves testability and maintainability
- Prevents architectural drift over time

### ✅ Team Productivity
- Clear boundaries for team ownership
- Prevents merge conflicts across modules
- Faster development cycles within modules

## Acceptance Criteria
- [ ] ArchUnit tests created and passing
- [ ] Module API interfaces defined for all modules
- [ ] Package visibility properly configured
- [ ] Build-time architecture validation enabled
- [ ] IDE inspection rules configured  
- [ ] Architecture health reporting implemented
- [ ] CI/CD architecture validation integrated

## Time Estimate: 4 hours

## Next Task: TASK-108 - Comprehensive testing strategy