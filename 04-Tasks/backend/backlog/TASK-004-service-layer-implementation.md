---
task_id: TASK-004
title: "Implement Service Layer with Business Logic and Validation"
tags: [backend, service, business-logic, validation, company-master]
created: 2025-08-31
priority: P0
status: pending
estimated_hours: 16
phase: "Phase 2: Business Logic"
sprint: "Sprint 2"
dependencies: [TASK-003]
---

# TASK-004: Implement Service Layer with Business Logic and Validation

## 📋 Task Overview

**Description**: Implement comprehensive service layer for Company Master with business logic, validation rules, and transaction management. Create services for all CRUD operations, cross-tab validation, and support for the 11-tab frontend requirements.

**Acceptance Criteria**:
- [ ] Service interfaces and implementations for all entities
- [ ] Comprehensive business validation rules implemented
- [ ] Cross-tab validation logic for form dependencies
- [ ] Transaction management with proper rollback scenarios
- [ ] Real-time validation services for frontend
- [ ] Error handling with detailed validation messages
- [ ] Service layer tests with 90%+ coverage

## 🎯 Requirements

### Core Service Classes

#### 1. Primary Business Services
- **CompanyMasterService** - Main aggregate service
- **CompanyMasterServiceImpl** - Implementation with all business logic

#### 2. Supporting Services
- **LocationService** - Cascading dropdown and master data
- **ValidationService** - Cross-tab and business rule validation
- **FileUploadService** - Company logo upload handling

### Key Service Methods

#### CompanyMasterService Interface
```java
public interface CompanyMasterService {
    // CRUD Operations
    CompanyMaster createCompanyMaster(CreateCompanyMasterInput input);
    CompanyMaster updateCompanyMaster(UUID id, UpdateCompanyMasterInput input);
    CompanyMaster updateCompanyTab(UUID companyId, CompanyTabKey tabKey, Object tabData);
    void deleteCompanyMaster(UUID id, String confirmationCode);
    
    // Query Operations
    CompanyMaster getCompanyMasterById(UUID id);
    Page<CompanyMaster> getCompaniesByFilter(CompanyFilter filter, Pageable pageable);
    
    // Validation Operations
    ValidationResult validateCompanyCode(String code, UUID excludeId);
    ValidationResult validateRegistrationNumber(String number, UUID excludeId);
    ValidationResult validateTabData(UUID companyId, CompanyTabKey tabKey, Object data);
    
    // Business Operations
    CompanyMaster activateCompany(UUID id);
    CompanyMaster deactivateCompany(UUID id);
    List<ValidationError> validateCompleteCompanyData(UUID companyId);
}
```

#### LocationService Interface
```java
public interface LocationService {
    List<Country> getAllCountries();
    List<State> getStatesByCountry(UUID countryId);
    List<City> getCitiesByState(UUID stateId);
    List<Currency> getActiveCurrencies();
}
```

#### ValidationService Interface
```java
public interface ValidationService {
    ValidationResult validateUniqueness(String field, String value, UUID excludeId);
    ValidationResult validateFormat(String field, String value);
    ValidationResult validateBusinessRules(CompanyTabKey tabKey, Object data);
    List<ValidationError> validateCrossTabs(CompanyMaster companyMaster);
    ValidationResult validateStatutoryDependencies(StatutoryInfo statutory);
    ValidationResult validateProfessionalTaxSlabs(List<ProfessionalTaxSlab> slabs);
}
```

## 💻 Technical Specifications

### Technology Stack
- **Spring Framework**: 6.x with Spring Boot 3.x
- **Transaction Management**: @Transactional annotations
- **Validation**: Bean Validation + custom validators
- **Error Handling**: Custom exception hierarchy
- **Logging**: Structured logging with correlation IDs

### Business Validation Rules

#### 1. Uniqueness Validation
- Company code must be unique across all companies
- Registration number must be unique across all companies
- Email must be unique within company context

#### 2. Format Validation
- **PAN Number**: Standard PAN format (ABCDE1234F)
- **GST Number**: 15-character GST format validation
- **Phone Numbers**: International format validation
- **Email**: Valid email format with domain validation

#### 3. Business Rules Validation
- **Statutory Dependencies**: If PF enabled, PF details required
- **Date Validations**: Effective dates cannot be in future
- **Percentage Constraints**: Contribution percentages ≤ 100%
- **Professional Tax Slabs**: No overlapping salary ranges

#### 4. Cross-Tab Validation
- HR Year settings affect leave calculations
- Attendance settings impact payroll processing
- Statutory settings validate against incentive configurations
- Location settings validate against tax configurations

### Transaction Management
```java
@Transactional(rollbackFor = Exception.class)
public CompanyMaster createCompanyMaster(CreateCompanyMasterInput input) {
    // Implementation with proper transaction boundaries
}

@Transactional(readOnly = true)
public CompanyMaster getCompanyMasterById(UUID id) {
    // Read-only transaction for queries
}
```

## 📁 Deliverables

### 1. Service Interfaces
- `src/main/java/com/systech/nexus/masters/service/CompanyMasterService.java`
- `src/main/java/com/systech/nexus/masters/service/LocationService.java`
- `src/main/java/com/systech/nexus/masters/service/ValidationService.java`
- `src/main/java/com/systech/nexus/masters/service/FileUploadService.java`

### 2. Service Implementations
- `src/main/java/com/systech/nexus/masters/service/CompanyMasterServiceImpl.java`
- `src/main/java/com/systech/nexus/masters/service/LocationServiceImpl.java`
- `src/main/java/com/systech/nexus/masters/service/ValidationServiceImpl.java`
- `src/main/java/com/systech/nexus/masters/service/FileUploadServiceImpl.java`

### 3. DTO Classes
- `src/main/java/com/systech/nexus/masters/dto/ValidationResult.java`
- `src/main/java/com/systech/nexus/masters/dto/ValidationError.java`
- `src/main/java/com/systech/nexus/masters/dto/CompanyFilter.java`
- `src/main/java/com/systech/nexus/masters/dto/FileUploadResult.java`

### 4. Exception Classes
- `src/main/java/com/systech/nexus/masters/exception/CompanyMasterException.java`
- `src/main/java/com/systech/nexus/masters/exception/ValidationException.java`
- `src/main/java/com/systech/nexus/masters/exception/DuplicateEntityException.java`

### 5. Custom Validators
- `src/main/java/com/systech/nexus/masters/validator/PANValidator.java`
- `src/main/java/com/systech/nexus/masters/validator/GSTValidator.java`
- `src/main/java/com/systech/nexus/masters/validator/ProfessionalTaxSlabValidator.java`

### 6. Service Tests
- Complete unit test suite for all service methods
- Integration tests for complex business logic
- Performance tests for validation operations

## 🔗 Dependencies

### Blocking Dependencies
- **TASK-003**: Repository layer must be complete
- **TASK-002**: Entity classes must be available

### Following Tasks Dependent On This
- **TASK-006**: GraphQL schema definition
- **TASK-007**: GraphQL resolver implementation
- All API and frontend integration tasks

## 🧪 Validation Criteria

### Functional Validation
- [ ] All CRUD operations work correctly
- [ ] Business validation rules enforced properly
- [ ] Cross-tab validation detects dependencies
- [ ] Error handling provides meaningful messages
- [ ] Transaction rollback works for failures

### Performance Validation
- [ ] Service operations complete within SLA
- [ ] Validation queries optimized for real-time use
- [ ] Memory usage remains stable under load
- [ ] No performance degradation with complex data

### Integration Testing
- [ ] Services integrate properly with repository layer
- [ ] Transaction boundaries maintained correctly
- [ ] Exception propagation works as expected
- [ ] Audit logging captures all operations

## 📊 Success Metrics

- **Service Coverage**: All required services implemented
- **Validation Rules**: 25+ business rules implemented
- **Test Coverage**: 90%+ service test coverage
- **Performance**: Operations within defined SLA
- **Error Handling**: Comprehensive error scenarios covered

## 🚨 Risks & Mitigation

| Risk | Impact | Mitigation |
|------|--------|------------|
| Complex cross-tab validation logic | High | Incremental development with extensive testing |
| Performance issues with validation | High | Optimize queries and add caching where needed |
| Transaction boundary problems | High | Comprehensive transaction testing |
| Business rule changes during development | Medium | Flexible validation framework design |

## 📅 Timeline

- **Start Date**: After TASK-003 completion
- **Estimated Hours**: 16 hours
- **Target Completion**: 2 days
- **Critical Path**: Yes (blocks GraphQL implementation)

## 👥 Assignment

- **Primary Owner**: Backend Developer
- **Business Logic Review**: Business Analyst
- **Code Review**: Backend Architect

## 📞 Definition of Done

- [ ] All service interfaces and implementations complete
- [ ] 25+ business validation rules implemented and tested
- [ ] Cross-tab validation logic working correctly
- [ ] Transaction management properly configured
- [ ] Exception handling provides clear error messages
- [ ] Service tests achieve 90%+ coverage
- [ ] Performance benchmarks meet requirements
- [ ] Code review completed and approved
- [ ] Integration tests pass successfully
- [ ] No SonarQube critical/major issues

## 🔍 Code Quality Checklist

- [ ] Services follow interface + implementation pattern
- [ ] Proper use of @Transactional annotations
- [ ] Comprehensive input validation
- [ ] Meaningful exception messages
- [ ] Proper logging at appropriate levels
- [ ] No business logic in repository layer
- [ ] Consistent error handling patterns
- [ ] Documentation for complex business rules

## 🎯 Business Rules Examples

### Statutory Validation Rule
```java
public ValidationResult validateStatutorySettings(StatutoryInfo statutory) {
    if (statutory.isEnablePF() && statutory.getPfRegistrationCode() == null) {
        return ValidationResult.error("PF registration code required when PF is enabled");
    }
    // Additional validation logic
}
```

### Professional Tax Slab Validation
```java
public ValidationResult validateProfessionalTaxSlabs(List<ProfessionalTaxSlab> slabs) {
    // Check for overlapping salary ranges
    // Validate continuous coverage
    // Ensure no gaps in salary ranges
}
```

### Cross-Tab Dependency Example
```java
public List<ValidationError> validateCrossTabs(CompanyMaster company) {
    List<ValidationError> errors = new ArrayList<>();
    
    // If attendance is required for payroll, attendance settings must be configured
    if (company.getAttendance().isRunPayrollBasedOnAttendance() && 
        !company.getAttendance().isProperlyConfigured()) {
        errors.add(new ValidationError("attendance", "Attendance configuration required for payroll processing"));
    }
    
    return errors;
}
```

---

**Created**: 2025-08-31  
**Last Updated**: 2025-08-31  
**Status**: Ready for Assignment  
**Blocked By**: TASK-003 (Repository Layer)