# TASK-108: Comprehensive Testing Strategy for Modular Monolith

## Objective
Implement comprehensive testing strategy that validates modular monolith architecture, cross-module interactions, and maintains high code quality across all modules.

## Testing Pyramid for Modular Monolith

```
                    E2E Tests (GraphQL API)
                 /                          \
            Integration Tests              Contract Tests  
           /                \            /                \
      Module Tests      Cross-Module   API Contract    Architecture
     /          \         Tests        Tests           Tests
  Unit Tests   Service                            
              Tests                              
```

## 1. Unit Tests (Foundation Layer)

### Module-Level Unit Tests
Each module maintains its own unit tests:

**modules/masters/service/CompanyMasterServiceTest.java**
```java
@ExtendWith(MockitoExtension.class)
class CompanyMasterServiceTest {
    
    @Mock private CompanyMasterRepository companyRepository;
    @Mock private CountryService countryService;
    @Mock private Validator validator;
    
    @InjectMocks private CompanyMasterService companyService;
    
    @Test
    @DisplayName("Should create company with valid data")
    void shouldCreateCompanyWithValidData() {
        // Given
        CreateCompanyRequest request = CreateCompanyRequest.builder()
            .name("Test Company")
            .code("TEST001")
            .build();
            
        CompanyMaster savedCompany = new CompanyMaster();
        when(companyRepository.save(any(CompanyMaster.class))).thenReturn(savedCompany);
        
        // When
        CompanyResponse result = companyService.createCompany(request);
        
        // Then
        assertThat(result).isNotNull();
        verify(companyRepository).save(any(CompanyMaster.class));
    }
    
    @Test
    @DisplayName("Should validate PAN format during company creation")
    void shouldValidatePANFormat() {
        // Test business validation logic
        CreateCompanyRequest request = CreateCompanyRequest.builder()
            .pan("INVALID_PAN")
            .build();
            
        assertThatThrownBy(() -> companyService.createCompany(request))
            .isInstanceOf(ValidationException.class)
            .hasMessageContaining("Invalid PAN format");
    }
}
```

### Repository Tests with TestContainers
**modules/masters/repository/CompanyMasterRepositoryTest.java**
```java
@DataJpaTest
@TestPropertySource(properties = {
    "spring.test.database.replace=none",
    "spring.datasource.url=jdbc:tc:postgresql:15:///testdb"
})
class CompanyMasterRepositoryTest {
    
    @Autowired private TestEntityManager entityManager;
    @Autowired private CompanyMasterRepository companyRepository;
    
    @Test
    @DisplayName("Should find companies by country with custom query")
    void shouldFindCompaniesByCountry() {
        // Given
        Country country = createTestCountry();
        CompanyMaster company = createTestCompany(country);
        entityManager.persistAndFlush(country);
        entityManager.persistAndFlush(company);
        
        // When
        List<CompanyMaster> result = companyRepository.findByCountryAndActive(country.getId());
        
        // Then
        assertThat(result)
            .hasSize(1)
            .extracting(CompanyMaster::getName)
            .contains("Test Company");
    }
}
```

## 2. Integration Tests (Module Interaction)

### Cross-Module Integration Tests
**src/test/java/com/systech/nexus/integration/CrossModuleIntegrationTest.java**
```java
@SpringBootTest
@TestPropertySource(properties = "spring.datasource.url=jdbc:tc:postgresql:15:///testdb")
class CrossModuleIntegrationTest {
    
    @Autowired private EmployeeService employeeService;
    @Autowired private DepartmentService departmentService;
    @Autowired private CompanyMasterService companyService;
    
    @Test
    @DisplayName("Employee should reference department from masters module")
    @Transactional
    void employeeShouldReferenceDepartmentFromMastersModule() {
        // Given - Create company and department in masters module
        CompanyResponse company = createTestCompany();
        DepartmentResponse department = createTestDepartment(company.getId());
        
        // When - Create employee referencing the department
        CreateEmployeeRequest employeeRequest = CreateEmployeeRequest.builder()
            .firstName("John")
            .lastName("Doe") 
            .departmentId(department.getId())
            .build();
            
        EmployeeResponse employee = employeeService.createEmployee(employeeRequest);
        
        // Then - Employee should have department reference
        assertThat(employee.getDepartment())
            .isNotNull()
            .extracting(DepartmentResponse::getName)
            .isEqualTo(department.getName());
    }
    
    @Test
    @DisplayName("Department deletion should be prevented if employees exist")
    void departmentDeletionShouldBePreventedIfEmployeesExist() {
        // Test referential integrity across modules
        CompanyResponse company = createTestCompany();
        DepartmentResponse department = createTestDepartment(company.getId());
        EmployeeResponse employee = createTestEmployee(department.getId());
        
        assertThatThrownBy(() -> departmentService.deleteDepartment(department.getId()))
            .isInstanceOf(ReferentialIntegrityException.class)
            .hasMessageContaining("Department has active employees");
    }
}
```

## 3. GraphQL API Tests

### GraphQL Integration Tests
**src/test/java/com/systech/nexus/graphql/GraphQLIntegrationTest.java**
```java
@GraphQlTest
@Import({MastersModule.class, EmployeeModule.class})
class GraphQLIntegrationTest {
    
    @Autowired private WebGraphQlTester graphQlTester;
    
    @MockBean private CompanyMasterService companyService;
    @MockBean private EmployeeService employeeService;
    
    @Test
    @DisplayName("Should resolve department employees via GraphQL")
    void shouldResolveDepartmentEmployeesViaGraphQL() {
        // Given
        UUID departmentId = UUID.randomUUID();
        List<EmployeeResponse> employees = List.of(
            EmployeeResponse.builder().id(UUID.randomUUID()).firstName("John").build()
        );
        
        when(employeeService.findByDepartmentId(departmentId)).thenReturn(employees);
        
        // When & Then
        graphQlTester.document("""
            query GetDepartmentWithEmployees($id: ID!) {
                department(id: $id) {
                    id
                    name
                    employees {
                        id
                        firstName
                    }
                }
            }
            """)
            .variable("id", departmentId.toString())
            .execute()
            .path("department.employees")
            .entityList(EmployeeResponse.class)
            .hasSize(1)
            .entity(0)
            .path("firstName")
            .entity(String.class)
            .isEqualTo("John");
    }
    
    @Test 
    @DisplayName("Should handle cross-module GraphQL errors gracefully")
    void shouldHandleCrossModuleGraphQLErrorsGracefully() {
        // Test error handling in cross-module GraphQL resolution
        UUID departmentId = UUID.randomUUID();
        when(employeeService.findByDepartmentId(departmentId))
            .thenThrow(new ServiceUnavailableException("Employee service unavailable"));
            
        graphQlTester.document("""
            query GetDepartmentWithEmployees($id: ID!) {
                department(id: $id) {
                    employees { id }
                }
            }
            """)
            .variable("id", departmentId.toString())
            .execute()
            .errors()
            .expect(error -> error.getMessage().contains("Employee service unavailable"));
    }
}
```

## 4. Contract Tests (Module APIs)

### API Contract Testing
**modules/employee/contract/EmployeeModuleAPIContractTest.java**
```java
@SpringBootTest
class EmployeeModuleAPIContractTest {
    
    @Autowired private EmployeeModuleAPI employeeAPI;
    
    @Test
    @DisplayName("Employee API should comply with contract")
    void employeeAPIShouldComplyWithContract() {
        // Test that API methods return expected types
        assertThat(employeeAPI.findById(UUID.randomUUID()))
            .isInstanceOf(Optional.class);
            
        assertThat(employeeAPI.findByDepartmentId(UUID.randomUUID()))
            .isInstanceOf(List.class);
    }
    
    @Test  
    @DisplayName("Employee API should not expose internal entities")
    void employeeAPIShouldNotExposeInternalEntities() {
        // Verify that API only returns DTOs, never entities
        Method[] methods = EmployeeModuleAPI.class.getDeclaredMethods();
        
        for (Method method : methods) {
            Class<?> returnType = method.getReturnType();
            
            // Check return types don't contain internal entities
            assertThat(returnType.getPackageName())
                .doesNotContain(".entity.")
                .as("API method %s should not return internal entities", method.getName());
        }
    }
}
```

## 5. Architecture Tests (Structure Validation)

### Extended ArchUnit Tests  
**src/test/java/com/systech/nexus/architecture/ModularMonolithArchitectureTest.java**
```java
@AnalyzeClasses(packages = "com.systech.nexus")
class ModularMonolithArchitectureTest {
    
    @ArchTest
    static final ArchRule modules_should_be_properly_structured =
        classes()
            .that().resideInAPackage("..modules..")
            .should().resideInAnyPackage(
                "..modules.(.+).entity..",
                "..modules.(.+).repository..", 
                "..modules.(.+).service..",
                "..modules.(.+).graphql..",
                "..modules.(.+).dto..",
                "..modules.(.+).exception.."
            )
            .because("Modules should follow standard package structure");
    
    @ArchTest
    static final ArchRule services_should_implement_module_apis =
        classes()
            .that().resideInAPackage("..modules.(.+).service..")
            .and().areAnnotatedWith(Service.class)
            .and().haveSimpleNameEndingWith("Service")
            .should().implement(JavaClass.Predicates.resideInAPackage("..api.."))
            .because("Services should implement module API contracts");
            
    @ArchTest
    static final ArchRule dtos_should_not_expose_entities = 
        noFields()
            .that().areDeclaredInClassesThat().resideInAPackage("..dto..")
            .should().haveRawType(belongToAnyOf(resideInAPackage("..entity..")))
            .because("DTOs should not expose internal entities");
}
```

## 6. Performance Tests

### Module Performance Tests
**src/test/java/com/systech/nexus/performance/ModulePerformanceTest.java**
```java
@SpringBootTest
class ModulePerformanceTest {
    
    @Autowired private CompanyMasterService companyService;
    @Autowired private CountryService countryService;
    
    @Test
    @DisplayName("Country dropdown should load within 100ms")
    void countryDropdownShouldLoadWithin100ms() {
        // Warm up
        countryService.getAllCountriesForDropdown();
        
        // Measure performance
        StopWatch stopWatch = new StopWatch();
        stopWatch.start();
        
        List<CountryResponse> countries = countryService.getAllCountriesForDropdown();
        
        stopWatch.stop();
        
        assertThat(stopWatch.getTotalTimeMillis())
            .isLessThan(100L)
            .as("Country dropdown should load within 100ms");
            
        assertThat(countries).hasSizeGreaterThan(0);
    }
    
    @Test  
    @DisplayName("Cross-module GraphQL resolution should be efficient")
    @Timeout(value = 5, unit = TimeUnit.SECONDS)
    void crossModuleGraphQLResolutionShouldBeEfficient() {
        // Test N+1 query prevention with DataLoader
        List<UUID> departmentIds = createMultipleTestDepartments(100);
        
        // This should not cause N+1 queries due to DataLoader
        for (UUID departmentId : departmentIds) {
            List<EmployeeResponse> employees = employeeService.findByDepartmentId(departmentId);
            assertThat(employees).isNotNull();
        }
    }
}
```

## 7. End-to-End Tests

### Full System E2E Tests
**src/test/java/com/systech/nexus/e2e/CompanyOnboardingE2ETest.java**
```java
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@TestPropertySource(properties = "spring.datasource.url=jdbc:tc:postgresql:15:///testdb")
class CompanyOnboardingE2ETest {
    
    @Autowired private WebGraphQlTester graphQlTester;
    
    @Test
    @DisplayName("Complete company onboarding flow should work end-to-end")
    void completeCompanyOnboardingFlowShouldWorkEndToEnd() {
        // 1. Create company (masters module)
        UUID companyId = createCompanyViaGraphQL();
        
        // 2. Create departments (masters module) 
        UUID departmentId = createDepartmentViaGraphQL(companyId);
        
        // 3. Create employees (employee module)
        UUID employeeId = createEmployeeViaGraphQL(departmentId);
        
        // 4. Verify cross-module relationships
        verifyEmployeeDepartmentRelationship(employeeId, departmentId);
        
        // 5. Test cascading operations
        testCascadingOperations(companyId, departmentId, employeeId);
    }
}
```

## 8. Test Configuration

### Test Profiles and Configuration
**application-test.yml**
```yaml
spring:
  datasource:
    url: jdbc:tc:postgresql:15:///nexus_test
  jpa:
    hibernate:
      ddl-auto: create-drop
    show-sql: true
    
  cache:
    type: simple  # Use simple cache for tests
    
  graphql:
    websocket:
      path: /graphql
      
logging:
  level:
    com.systech.nexus: DEBUG
    org.springframework.graphql: DEBUG
    
test:
  containers:
    reuse:
      enable: true
```

### Test Data Builders
**src/test/java/com/systech/nexus/testdata/TestDataBuilder.java**
```java
public class TestDataBuilder {
    
    public static CreateCompanyRequest.Builder company() {
        return CreateCompanyRequest.builder()
            .name("Test Company " + UUID.randomUUID())
            .code("TEST" + System.currentTimeMillis())
            .legalName("Test Company Pvt Ltd")
            .pan("AAAPL1234C")
            .country(CountryReference.builder().id(getDefaultCountryId()).build());
    }
    
    public static CreateDepartmentRequest.Builder department(UUID companyId) {
        return CreateDepartmentRequest.builder()
            .name("Test Department " + UUID.randomUUID())
            .code("DEPT" + System.currentTimeMillis())
            .companyId(companyId);
    }
}
```

## Test Automation and CI/CD

### Maven Test Configuration
```xml
<plugin>
    <groupId>org.apache.maven.plugins</groupId>
    <artifactId>maven-surefire-plugin</artifactId>
    <configuration>
        <includes>
            <include>**/*Test.java</include>
            <include>**/*Tests.java</include>
        </includes>
        <groups>unit,integration</groups>
    </configuration>
</plugin>

<plugin>
    <groupId>org.jacoco</groupId>
    <artifactId>jacoco-maven-plugin</artifactId>
    <configuration>
        <rules>
            <rule>
                <element>BUNDLE</element>
                <limits>
                    <limit>
                        <counter>LINE</counter>
                        <value>COVEREDRATIO</value>
                        <minimum>0.85</minimum>
                    </limit>
                </limits>
            </rule>
        </rules>
    </configuration>
</plugin>
```

## Acceptance Criteria
- [ ] Unit tests for all service classes (>90% coverage)
- [ ] Integration tests for cross-module interactions
- [ ] GraphQL API tests with cross-module resolution
- [ ] Contract tests for all module APIs
- [ ] Architecture tests validating modular constraints  
- [ ] Performance tests for critical paths (<100ms)
- [ ] E2E tests for main business flows
- [ ] Test automation integrated with CI/CD pipeline

## Time Estimate: 8 hours

## Total Modular Monolith Restructure Effort: 40 hours (8 tasks × 5 hours average)