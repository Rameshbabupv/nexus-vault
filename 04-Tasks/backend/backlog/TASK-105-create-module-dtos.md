# TASK-105: Create DTOs and Validation Within Modules

## Objective
Create Data Transfer Objects (DTOs) within each module for clean API boundaries and proper validation, eliminating direct entity exposure.

## Current Issue
- ❌ Entities exposed directly in GraphQL resolvers
- ❌ No input validation layer
- ❌ No clear API contract boundaries

## Target DTO Architecture

### 1. Masters Module DTOs
**modules/masters/dto/**
```
request/                    # Input DTOs
├── CreateCompanyRequest.java
├── UpdateCompanyRequest.java  
├── CreateDepartmentRequest.java
├── CountrySearchRequest.java
└── CompanySearchRequest.java

response/                   # Output DTOs  
├── CompanyResponse.java
├── CountryResponse.java
├── DepartmentResponse.java
├── CompanyStatisticsResponse.java
└── ComplianceReportResponse.java

internal/                   # Module-internal DTOs
├── CompanyValidationResult.java
└── StatutoryCalculationResult.java
```

### 2. DTO Design Patterns

**Input DTOs (Request Objects)**
```java
// modules/masters/dto/request/CreateCompanyRequest.java
@Valid
public class CreateCompanyRequest {
    
    @NotBlank(message = "Company name is required")
    @Size(max = 100, message = "Company name cannot exceed 100 characters")
    private String name;
    
    @NotBlank(message = "Company code is required") 
    @Pattern(regexp = "[A-Z0-9]{3,10}", message = "Invalid company code format")
    private String code;
    
    @Valid
    @NotNull(message = "Country is required")
    private CountryReference country;
    
    @Pattern(regexp = "[A-Z]{5}[0-9]{4}[A-Z]{1}", message = "Invalid PAN format")
    private String pan;
    
    // Convert to entity
    public CompanyMaster toEntity() {
        CompanyMaster company = new CompanyMaster();
        company.setName(this.name);
        company.setCode(this.code);
        // ... other mappings
        return company;
    }
}
```

**Output DTOs (Response Objects)**  
```java
// modules/masters/dto/response/CompanyResponse.java
public class CompanyResponse {
    private UUID id;
    private String name;
    private String code;
    private String legalName;
    private CountryResponse country;
    private StateResponse state; 
    private CityResponse city;
    private LocalDateTime createdAt;
    
    // Convert from entity
    public static CompanyResponse from(CompanyMaster entity) {
        return CompanyResponse.builder()
            .id(entity.getId())
            .name(entity.getName())
            .code(entity.getCode())
            .country(CountryResponse.from(entity.getCountry()))
            .build();
    }
    
    // Batch conversion
    public static List<CompanyResponse> from(List<CompanyMaster> entities) {
        return entities.stream()
            .map(CompanyResponse::from)
            .collect(toList());
    }
}
```

**Reference DTOs (For relationships)**
```java
// modules/masters/dto/request/CountryReference.java
public class CountryReference {
    @NotNull(message = "Country ID is required")
    private UUID id;
    
    private String code;  // Optional for validation
    
    public Country toEntity(CountryService countryService) {
        return countryService.findById(this.id)
            .orElseThrow(() -> new EntityNotFoundException("Country not found: " + this.id));
    }
}
```

### 3. Validation Layer Integration

**Custom Validators**
```java
// modules/masters/dto/validation/ValidPAN.java
@Target({ElementType.FIELD})
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = PANValidator.class)
public @interface ValidPAN {
    String message() default "Invalid PAN format";
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};
}

// modules/masters/dto/validation/PANValidator.java
public class PANValidator implements ConstraintValidator<ValidPAN, String> {
    private static final Pattern PAN_PATTERN = Pattern.compile("[A-Z]{5}[0-9]{4}[A-Z]{1}");
    
    @Override
    public boolean isValid(String value, ConstraintValidatorContext context) {
        return value == null || PAN_PATTERN.matcher(value).matches();
    }
}
```

**Conditional Validation**
```java  
// modules/masters/dto/request/CompanyStatutoryRequest.java
@ValidStatutoryConfiguration  // Custom class-level validator
public class CompanyStatutoryRequest {
    
    @NotNull
    private Boolean pfApplicable;
    
    @NotNull(when = "pfApplicable == true", message = "PF establishment code required when PF is applicable")
    @ValidEstablishmentCode
    private String establishmentCode;
    
    @DecimalMax(value = "50.0", message = "PF rate cannot exceed 50%")
    @DecimalMin(value = "0.0", message = "PF rate cannot be negative")  
    private BigDecimal pfEmployeeRate;
}
```

### 4. Service Layer Integration

**Updated Service Methods**
```java
// modules/masters/service/CompanyMasterService.java
public class CompanyMasterService {
    
    // Input DTOs for clean API
    public CompanyResponse createCompany(CreateCompanyRequest request) {
        // Validate request
        validateCreateCompanyRequest(request);
        
        // Convert to entity
        CompanyMaster company = request.toEntity();
        
        // Business logic
        CompanyMaster savedCompany = createCompany(company);
        
        // Convert to response DTO
        return CompanyResponse.from(savedCompany);
    }
    
    // Keep internal entity methods for module-internal use
    CompanyMaster createCompany(CompanyMaster company) {
        // Internal business logic
        return companyMasterRepository.save(company);
    }
}
```

### 5. GraphQL Integration

**Updated GraphQL Resolvers**
```java
// modules/masters/graphql/resolver/MastersMutationResolver.java
@Controller
public class MastersMutationResolver {
    
    @MutationMapping
    public CompanyResponse createCompany(@Argument @Valid CreateCompanyRequest input) {
        return companyMasterService.createCompany(input);
    }
    
    @QueryMapping  
    public List<CompanyResponse> companies(@Argument CompanySearchRequest search) {
        return companyMasterService.searchCompanies(search);
    }
}
```

**GraphQL Input/Output Types**
```graphql
# Update schema.graphqls to use DTOs
input CreateCompanyInput {
    name: String!
    code: String!
    legalName: String
    country: CountryReferenceInput!
    state: StateReferenceInput
    pan: String
    gstNumber: String
}

type CompanyPayload {
    id: ID!
    name: String!
    code: String!
    legalName: String
    country: Country!
    state: State
    createdAt: DateTime!
}
```

## Implementation Tasks

### 1. Create DTO Base Classes
**shared/dto/BaseRequest.java**
```java
public abstract class BaseRequest {
    // Common validation methods
    public abstract void validate();
}
```

**shared/dto/BaseResponse.java**
```java  
public abstract class BaseResponse {
    protected UUID id;
    protected LocalDateTime createdAt;
    protected LocalDateTime updatedAt;
    
    // Common response fields
}
```

### 2. Implement Masters Module DTOs
- Create all request/response DTOs for masters entities
- Add validation annotations
- Implement to/from entity conversion methods
- Create reference DTOs for relationships

### 3. Update Service Layer
- Add DTO-based methods to all services
- Keep entity-based methods for internal use
- Add DTO validation logic

### 4. Update GraphQL Layer  
- Modify resolvers to use DTOs
- Update GraphQL schema to match DTO structure
- Add input validation

### 5. Error Handling Enhancement
```java
// shared/exception/ValidationException.java
public class ValidationException extends NexusBusinessException {
    private final Map<String, List<String>> fieldErrors;
    
    public ValidationException(String message, Map<String, List<String>> fieldErrors) {
        super(message);
        this.fieldErrors = fieldErrors;
    }
}
```

## Benefits of DTO Pattern

### ✅ API Stability  
- Changes to entities don't break API contracts
- Versioning support through different DTO versions

### ✅ Validation Layer
- Input validation at API boundary  
- Business rule validation separated from persistence

### ✅ Security
- No accidental exposure of internal entity fields
- Control exactly what data is sent/received

### ✅ Performance
- Optimized data transfer (no lazy loading issues)
- Projection-based queries for large entities

## Acceptance Criteria
- [ ] All modules have request/response DTO structure
- [ ] Input validation implemented with Bean Validation
- [ ] Service layer provides DTO-based methods  
- [ ] GraphQL resolvers use DTOs instead of entities
- [ ] Entity-to-DTO conversion is efficient and tested
- [ ] No entities exposed directly in API responses

## Time Estimate: 6 hours

## Next Task: TASK-106 - Plan future module structure