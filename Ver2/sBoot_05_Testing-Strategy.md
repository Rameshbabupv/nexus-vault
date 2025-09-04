# NEXUS Backend V2 - Testing Strategy

> **Document**: Testing Strategy and Standards  
> **Version**: 2.0.0  
> **Last Updated**: 2025-01-04  
> **Status**: Draft

## 🎯 Testing Philosophy

### Testing Pyramid

```
                    /\
                   /  \     E2E Tests (5%)
                  /____\    - Full system integration
                 /      \   - User journey validation
                /________\  Integration Tests (20%)
               /          \ - Database integration
              /            \- API contract testing
             /______________\Unit Tests (75%)
            /                \- Business logic
           /__________________\- Domain validation
```

## 🧪 Test Categories

### Test Organization

```
src/test/java/
├── unit/                      # Fast, isolated tests
│   ├── domain/               # Domain entity tests
│   ├── service/              # Service layer tests
│   └── util/                 # Utility tests
├── integration/               # Component integration
│   ├── repository/           # Database tests
│   ├── graphql/              # API tests
│   └── security/             # Security tests
├── architecture/              # Architecture validation
│   ├── LayerDependencyTest.java
│   └── PackageStructureTest.java
├── performance/               # Performance tests
│   └── LoadTest.java
└── e2e/                      # End-to-end tests
    └── UserJourneyTest.java
```

## 🔧 Unit Testing

### Domain Entity Testing

```java
package unit.domain.system;

import com.systech.nexus.domain.system.entity.User;
import com.systech.nexus.domain.system.valueobject.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;

import static org.assertj.core.api.Assertions.*;

class UserTest {
    
    @Nested
    @DisplayName("User Creation")
    class UserCreation {
        
        @Test
        @DisplayName("Should create user with valid data")
        void createUser_WithValidData_ShouldSucceed() {
            // Given
            Username username = Username.of("john.doe");
            Email email = Email.of("john@example.com");
            HashedPassword password = HashedPassword.of("hashed_password");
            
            // When
            User user = User.create(username, email, password);
            
            // Then
            assertThat(user).isNotNull();
            assertThat(user.getId()).isNotNull();
            assertThat(user.getUsername()).isEqualTo(username);
            assertThat(user.getEmail()).isEqualTo(email);
            assertThat(user.getStatus()).isEqualTo(UserStatus.PENDING_ACTIVATION);
        }
        
        @Test
        @DisplayName("Should reject null username")
        void createUser_WithNullUsername_ShouldThrowException() {
            // Given
            Email email = Email.of("john@example.com");
            HashedPassword password = HashedPassword.of("hashed_password");
            
            // When/Then
            assertThatThrownBy(() -> User.create(null, email, password))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessage("Username cannot be null");
        }
    }
    
    @Nested
    @DisplayName("User Activation")
    class UserActivation {
        
        @Test
        @DisplayName("Should activate pending user")
        void activate_PendingUser_ShouldChangeStatus() {
            // Given
            User user = createPendingUser();
            
            // When
            user.activate();
            
            // Then
            assertThat(user.getStatus()).isEqualTo(UserStatus.ACTIVE);
            assertThat(user.getActivatedAt()).isNotNull();
        }
        
        @Test
        @DisplayName("Should not activate already active user")
        void activate_ActiveUser_ShouldThrowException() {
            // Given
            User user = createActiveUser();
            
            // When/Then
            assertThatThrownBy(() -> user.activate())
                .isInstanceOf(IllegalStateException.class)
                .hasMessage("User is already active");
        }
    }
}
```

### Service Layer Testing

```java
package unit.application.system;

import com.systech.nexus.application.system.service.UserApplicationService;
import com.systech.nexus.domain.system.repository.UserRepository;
import com.systech.nexus.domain.system.service.PasswordService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.BDDMockito.*;

@ExtendWith(MockitoExtension.class)
class UserApplicationServiceTest {
    
    @Mock
    private UserRepository userRepository;
    
    @Mock
    private PasswordService passwordService;
    
    @Mock
    private EventPublisher eventPublisher;
    
    private UserApplicationService service;
    
    @BeforeEach
    void setUp() {
        service = new UserApplicationService(
            userRepository,
            passwordService,
            eventPublisher
        );
    }
    
    @Test
    @DisplayName("Should create user and publish event")
    void createUser_WithValidData_ShouldSaveAndPublishEvent() {
        // Given
        CreateUserRequest request = CreateUserRequest.builder()
            .username("john.doe")
            .email("john@example.com")
            .password("SecurePass123!")
            .build();
        
        User savedUser = createUser();
        
        given(userRepository.existsByUsername(any())).willReturn(false);
        given(userRepository.existsByEmail(any())).willReturn(false);
        given(passwordService.hash(anyString())).willReturn("hashed_password");
        given(userRepository.save(any())).willReturn(savedUser);
        
        // When
        UserDTO result = service.createUser(request);
        
        // Then
        then(userRepository).should().save(any(User.class));
        then(eventPublisher).should().publish(any(UserCreatedEvent.class));
        assertThat(result.getUsername()).isEqualTo("john.doe");
    }
}
```

## 🗄️ Integration Testing

### Repository Testing with TestContainers

```java
package integration.repository;

import com.systech.nexus.infrastructure.persistence.jpa.repository.UserJpaRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

@DataJpaTest
@Testcontainers
class UserRepositoryIntegrationTest {
    
    @Container
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:15-alpine")
        .withDatabaseName("nexus_test")
        .withUsername("test")
        .withPassword("test");
    
    @DynamicPropertySource
    static void properties(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", postgres::getJdbcUrl);
        registry.add("spring.datasource.username", postgres::getUsername);
        registry.add("spring.datasource.password", postgres::getPassword);
    }
    
    @Autowired
    private UserJpaRepository repository;
    
    @Test
    @DisplayName("Should save and retrieve user")
    void saveAndFind_User_ShouldPersistCorrectly() {
        // Given
        UserJpaEntity user = UserJpaEntity.builder()
            .username("john.doe")
            .email("john@example.com")
            .passwordHash("hashed")
            .build();
        
        // When
        UserJpaEntity saved = repository.save(user);
        Optional<UserJpaEntity> found = repository.findById(saved.getId());
        
        // Then
        assertThat(found).isPresent();
        assertThat(found.get().getUsername()).isEqualTo("john.doe");
        assertThat(found.get().getCreatedAt()).isNotNull();
    }
    
    @Test
    @DisplayName("Should find user by username")
    void findByUsername_ExistingUser_ShouldReturnUser() {
        // Given
        UserJpaEntity user = createAndSaveUser("jane.doe");
        
        // When
        Optional<UserJpaEntity> found = repository.findByUsername("jane.doe");
        
        // Then
        assertThat(found).isPresent();
        assertThat(found.get().getId()).isEqualTo(user.getId());
    }
}
```

### GraphQL API Testing

```java
package integration.graphql;

import com.systech.nexus.NexusApplication;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.graphql.tester.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.graphql.test.tester.GraphQlTester;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

@SpringBootTest(classes = NexusApplication.class)
@AutoConfigureMockMvc
@Testcontainers
class UserGraphQLIntegrationTest {
    
    @Container
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:15-alpine");
    
    @DynamicPropertySource
    static void properties(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", postgres::getJdbcUrl);
        registry.add("spring.datasource.username", postgres::getUsername);
        registry.add("spring.datasource.password", postgres::getPassword);
    }
    
    @Autowired
    private GraphQlTester graphQlTester;
    
    @Test
    @WithMockUser(roles = "ADMIN")
    @DisplayName("Should create user via GraphQL mutation")
    void createUser_Mutation_ShouldReturnCreatedUser() {
        // Given
        String mutation = """
            mutation CreateUser($input: CreateUserInput!) {
                createUser(input: $input) {
                    id
                    username
                    email
                    status
                }
            }
            """;
        
        // When/Then
        graphQlTester.document(mutation)
            .variable("input", Map.of(
                "username", "john.doe",
                "email", "john@example.com",
                "password", "SecurePass123!",
                "roleIds", List.of("role-1")
            ))
            .execute()
            .path("createUser.username").entity(String.class).isEqualTo("john.doe")
            .path("createUser.email").entity(String.class).isEqualTo("john@example.com")
            .path("createUser.status").entity(String.class).isEqualTo("PENDING_ACTIVATION");
    }
    
    @Test
    @WithMockUser(username = "john.doe")
    @DisplayName("Should query current user")
    void currentUser_Query_ShouldReturnAuthenticatedUser() {
        // Given
        String query = """
            query {
                currentUser {
                    id
                    username
                    roles {
                        name
                        permissions {
                            name
                        }
                    }
                }
            }
            """;
        
        // When/Then
        graphQlTester.document(query)
            .execute()
            .path("currentUser.username").entity(String.class).isEqualTo("john.doe")
            .path("currentUser.roles").entityList(Object.class).hasSize(1);
    }
}
```

## 🏗️ Architecture Testing

### Layer Dependency Testing

```java
package architecture;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import com.tngtech.archunit.core.importer.ImportOption;
import org.junit.jupiter.api.Test;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.*;
import static com.tngtech.archunit.library.Architectures.layeredArchitecture;

class LayerDependencyTest {
    
    private final JavaClasses classes = new ClassFileImporter()
        .withImportOption(ImportOption.Predefined.DO_NOT_INCLUDE_TESTS)
        .importPackages("com.systech.nexus");
    
    @Test
    void domainLayer_ShouldNotDependOnOtherLayers() {
        noClasses()
            .that().resideInAPackage("..domain..")
            .should().dependOnClassesThat()
            .resideInAnyPackage("..application..", "..infrastructure..", "..api..")
            .check(classes);
    }
    
    @Test
    void layeredArchitecture_ShouldBeRespected() {
        layeredArchitecture()
            .layer("API").definedBy("..api..")
            .layer("Application").definedBy("..application..")
            .layer("Domain").definedBy("..domain..")
            .layer("Infrastructure").definedBy("..infrastructure..")
            
            .whereLayer("API").mayNotBeAccessedByAnyLayer()
            .whereLayer("Application").mayOnlyBeAccessedByLayers("API", "Infrastructure")
            .whereLayer("Domain").mayOnlyBeAccessedByLayers("Application", "Infrastructure", "API")
            .whereLayer("Infrastructure").mayNotBeAccessedByAnyLayer()
            
            .check(classes);
    }
    
    @Test
    void services_ShouldBeAnnotatedProperly() {
        classes()
            .that().resideInAPackage("..service..")
            .and().haveSimpleNameEndingWith("Service")
            .should().beAnnotatedWith(Service.class)
            .check(classes);
    }
}
```

## 🚀 Performance Testing

### Load Testing with Gatling

```scala
package performance

import io.gatling.core.Predef._
import io.gatling.http.Predef._
import scala.concurrent.duration._

class UserApiLoadTest extends Simulation {
  
  val httpProtocol = http
    .baseUrl("http://localhost:8080")
    .acceptHeader("application/json")
    .contentTypeHeader("application/json")
    .header("Authorization", "Bearer ${jwt_token}")
  
  val createUserScenario = scenario("Create User")
    .exec(
      http("Create User Mutation")
        .post("/graphql")
        .body(StringBody("""
          {
            "query": "mutation { createUser(input: { username: \"user_${userId}\", email: \"user_${userId}@test.com\", password: \"Pass123!\" }) { id } }"
          }
        """))
        .check(jsonPath("$.data.createUser.id").saveAs("createdUserId"))
    )
    .pause(1)
    .exec(
      http("Get User Query")
        .post("/graphql")
        .body(StringBody("""
          {
            "query": "query { user(id: \"${createdUserId}\") { id username email } }"
          }
        """))
    )
  
  setUp(
    createUserScenario.inject(
      rampUsers(100) during (30 seconds),
      constantUsersPerSec(10) during (60 seconds),
      heavisideUsers(1000) during (120 seconds)
    )
  ).protocols(httpProtocol)
    .assertions(
      global.responseTime.max.lt(2000),
      global.successfulRequests.percent.gt(95),
      global.requestsPerSec.gt(50)
    )
}
```

## 🔄 Test Data Management

### Test Data Builder Pattern

```java
package test.builder;

public class UserTestDataBuilder {
    
    private String username = "test.user";
    private String email = "test@example.com";
    private String password = "Test123!";
    private UserStatus status = UserStatus.ACTIVE;
    private Set<Role> roles = new HashSet<>();
    
    public static UserTestDataBuilder aUser() {
        return new UserTestDataBuilder();
    }
    
    public UserTestDataBuilder withUsername(String username) {
        this.username = username;
        return this;
    }
    
    public UserTestDataBuilder withEmail(String email) {
        this.email = email;
        return this;
    }
    
    public UserTestDataBuilder withRole(Role role) {
        this.roles.add(role);
        return this;
    }
    
    public UserTestDataBuilder pending() {
        this.status = UserStatus.PENDING_ACTIVATION;
        return this;
    }
    
    public User build() {
        User user = User.create(
            Username.of(username),
            Email.of(email),
            HashedPassword.of(password)
        );
        
        if (status == UserStatus.ACTIVE) {
            user.activate();
        }
        
        roles.forEach(user::addRole);
        
        return user;
    }
}

// Usage
User admin = aUser()
    .withUsername("admin")
    .withEmail("admin@example.com")
    .withRole(adminRole)
    .build();
```

### Test Fixtures

```java
@Component
public class TestFixtures {
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private RoleRepository roleRepository;
    
    public User createAdminUser() {
        Role adminRole = roleRepository.findByName("ADMIN")
            .orElseGet(() -> createRole("ADMIN"));
        
        return userRepository.save(
            aUser()
                .withUsername("admin")
                .withRole(adminRole)
                .build()
        );
    }
    
    public Employee createEmployee(Department department) {
        return Employee.builder()
            .employeeCode("EMP001")
            .firstName("John")
            .lastName("Doe")
            .department(department)
            .position(createPosition("Software Engineer"))
            .build();
    }
    
    @Transactional
    public void cleanDatabase() {
        // Clean in correct order to respect foreign keys
        userRepository.deleteAll();
        roleRepository.deleteAll();
        // ... other repositories
    }
}
```

## 📊 Test Coverage

### Coverage Requirements

| Component | Minimum Coverage | Target Coverage |
|-----------|-----------------|-----------------|
| Domain Entities | 100% | 100% |
| Domain Services | 95% | 100% |
| Application Services | 90% | 95% |
| Repositories | 80% | 90% |
| API Controllers | 80% | 90% |
| Utilities | 90% | 95% |
| **Overall** | **90%** | **95%** |

### Coverage Configuration

```xml
<!-- pom.xml -->
<plugin>
    <groupId>org.jacoco</groupId>
    <artifactId>jacoco-maven-plugin</artifactId>
    <version>0.8.10</version>
    <configuration>
        <excludes>
            <exclude>**/*Application.class</exclude>
            <exclude>**/config/**</exclude>
            <exclude>**/dto/**</exclude>
            <exclude>**/mapper/**</exclude>
        </excludes>
    </configuration>
    <executions>
        <execution>
            <goals>
                <goal>prepare-agent</goal>
            </goals>
        </execution>
        <execution>
            <id>report</id>
            <phase>test</phase>
            <goals>
                <goal>report</goal>
            </goals>
        </execution>
        <execution>
            <id>check</id>
            <goals>
                <goal>check</goal>
            </goals>
            <configuration>
                <rules>
                    <rule>
                        <element>BUNDLE</element>
                        <limits>
                            <limit>
                                <counter>LINE</counter>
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

## 🐛 Test Debugging

### Debugging Configuration

```java
@TestConfiguration
public class TestDebugConfig {
    
    @Bean
    @Profile("test-debug")
    public CommandLineRunner testDataLogger(
            UserRepository userRepository,
            RoleRepository roleRepository) {
        return args -> {
            log.debug("=== Test Data State ===");
            log.debug("Users: {}", userRepository.count());
            log.debug("Roles: {}", roleRepository.count());
            
            userRepository.findAll().forEach(user -> 
                log.debug("User: {} - Status: {}", user.getUsername(), user.getStatus())
            );
        };
    }
    
    @Bean
    @Profile("test-debug")
    public DataSourceProxy dataSourceProxy(DataSource dataSource) {
        // Log all SQL queries in tests
        return ProxyDataSourceBuilder.create(dataSource)
            .logQueryBySlf4j(SLF4JLogLevel.DEBUG)
            .multiline()
            .build();
    }
}
```

## 🚦 CI/CD Test Pipeline

### GitHub Actions Configuration

```yaml
name: Test Pipeline

on:
  pull_request:
    branches: [main, develop]
  push:
    branches: [main]

jobs:
  unit-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-java@v3
        with:
          java-version: '17'
          distribution: 'temurin'
      
      - name: Cache Maven dependencies
        uses: actions/cache@v3
        with:
          path: ~/.m2
          key: ${{ runner.os }}-m2-${{ hashFiles('**/pom.xml') }}
      
      - name: Run unit tests
        run: mvn test -Dtest="unit/**"
      
      - name: Upload coverage
        uses: codecov/codecov-action@v3
        with:
          file: ./target/site/jacoco/jacoco.xml
  
  integration-tests:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:15-alpine
        env:
          POSTGRES_PASSWORD: test
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
    
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-java@v3
        with:
          java-version: '17'
      
      - name: Run integration tests
        run: mvn verify -Dtest="integration/**"
  
  architecture-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-java@v3
        with:
          java-version: '17'
      
      - name: Run architecture tests
        run: mvn test -Dtest="architecture/**"
```

## 📝 Test Documentation

### Test Naming Conventions

```java
// Pattern: methodName_StateUnderTest_ExpectedBehavior

@Test
void createUser_WithValidData_ShouldReturnUserDTO() { }

@Test
void activateUser_WhenAlreadyActive_ShouldThrowException() { }

@Test
void findByUsername_WithNonExistentUser_ShouldReturnEmpty() { }
```

### Test Documentation Standards

```java
/**
 * Integration tests for User GraphQL API.
 * 
 * These tests verify:
 * - User creation with proper validation
 * - Authentication and authorization
 * - Error handling and response codes
 * - Database transaction boundaries
 * 
 * Test data is automatically cleaned after each test.
 */
@SpringBootTest
@AutoConfigureMockMvc
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
class UserGraphQLIntegrationTest {
    // Tests...
}
```

---

**Previous**: [[Ver2/05-Security-Framework|← Security Framework]]  
**Next**: [[Ver2/07-Deployment-Guide|Deployment Guide →]]