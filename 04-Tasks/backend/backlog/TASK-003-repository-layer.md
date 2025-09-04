---
task_id: TASK-003
title: "Implement Repository Layer for Company Master"
tags: [backend, repository, data-access, jpa, company-master]
created: 2025-08-31
priority: P0
status: pending
estimated_hours: 8
phase: "Phase 1: Database & Entities"
sprint: "Sprint 1"
dependencies: [TASK-002]
---

# TASK-003: Implement Repository Layer for Company Master

## 📋 Task Overview

**Description**: Create comprehensive repository interfaces for all Company Master entities with custom query methods supporting the frontend requirements including cascading dropdowns, validation queries, and complex searches.

**Acceptance Criteria**:
- [ ] Repository interfaces created for all entities
- [ ] Custom query methods for validation and lookup
- [ ] Cascading dropdown query methods implemented
- [ ] Performance-optimized queries for complex operations
- [ ] Repository tests with comprehensive coverage
- [ ] Integration with existing BaseEntity audit pattern

## 🎯 Requirements

### Core Repository Interfaces

#### 1. Main Aggregate Repository
```java
public interface CompanyMasterRepository extends JpaRepository<CompanyMaster, UUID> {
    // Basic CRUD + custom methods
}
```

#### 2. Configuration Entity Repositories
- **CompanyLocationRepository** - Location management
- **BankDetailRepository** - Banking information
- **ProfessionalTaxSlabRepository** - Tax slab management

#### 3. Master Data Repositories  
- **CountryRepository** - Country master data
- **StateRepository** - State/province data with country filtering
- **CityRepository** - City data with state filtering
- **CurrencyRepository** - Currency master data

### Required Custom Query Methods

#### CompanyMasterRepository Methods
```java
// Validation queries
Optional<CompanyMaster> findByCompanyInfoCompanyCodeAndIdNot(String code, UUID excludeId);
Optional<CompanyMaster> findByCompanyInfoRegistrationNumberAndIdNot(String regNum, UUID excludeId);
boolean existsByCompanyInfoCompanyCode(String companyCode);
boolean existsByCompanyInfoRegistrationNumber(String registrationNumber);

// Search and filter queries
Page<CompanyMaster> findByCompanyInfoCompanyNameContainingIgnoreCase(String name, Pageable pageable);
List<CompanyMaster> findByCompanyInfoStatusAndIsActiveTrue(String status);

// Complex queries for reporting
List<CompanyMaster> findCompaniesWithStatutoryInfoEnabled();
List<CompanyMaster> findCompaniesByCountryAndState(UUID countryId, UUID stateId);
```

#### StateRepository Methods
```java
List<State> findByCountryIdAndIsActiveTrueOrderByName(UUID countryId);
List<State> findByCountryCodeAndIsActiveTrueOrderByName(String countryCode);
```

#### CityRepository Methods  
```java
List<City> findByStateIdAndIsActiveTrueOrderByName(UUID stateId);
List<City> findByStateCodeAndIsActiveTrueOrderByName(String stateCode);
```

#### ProfessionalTaxSlabRepository Methods
```java
List<ProfessionalTaxSlab> findByCompanyMasterIdOrderByGrossSalaryFromAsc(UUID companyId);
List<ProfessionalTaxSlab> findOverlappingSalaryRanges(UUID companyId, BigDecimal fromSalary, BigDecimal toSalary);
```

## 💻 Technical Specifications

### Technology Stack
- **Spring Data JPA**: 3.x
- **Database**: PostgreSQL with UUID primary keys
- **Query Methods**: Derived and custom @Query annotations
- **Transactions**: Repository-level transaction support

### Performance Requirements
- **Cascading Dropdowns**: < 100ms response time
- **Company Master Queries**: < 300ms for complete data load
- **Validation Queries**: < 150ms for real-time checks
- **Search Operations**: Support pagination for large datasets

### Query Optimization Strategies
- Use appropriate fetch strategies
- Implement efficient JOIN queries
- Leverage database indexes effectively
- Minimize N+1 query problems

## 📁 Deliverables

### 1. Main Repository Interfaces
- `src/main/java/com/systech/nexus/masters/repository/CompanyMasterRepository.java`
- `src/main/java/com/systech/nexus/masters/repository/CompanyLocationRepository.java`
- `src/main/java/com/systech/nexus/masters/repository/BankDetailRepository.java`
- `src/main/java/com/systech/nexus/masters/repository/ProfessionalTaxSlabRepository.java`

### 2. Master Data Repositories
- `src/main/java/com/systech/nexus/masters/repository/CountryRepository.java`
- `src/main/java/com/systech/nexus/masters/repository/StateRepository.java`
- `src/main/java/com/systech/nexus/masters/repository/CityRepository.java`
- `src/main/java/com/systech/nexus/masters/repository/CurrencyRepository.java`

### 3. Custom Query Implementation
- Complex queries using @Query annotation
- Native SQL queries for performance-critical operations
- Proper parameter binding and result mapping

### 4. Repository Tests
- `src/test/java/com/systech/nexus/masters/repository/CompanyMasterRepositoryTest.java`
- Integration tests for all custom query methods
- Performance tests for cascading dropdown queries
- Data integrity tests for validation methods

## 🔗 Dependencies

### Blocking Dependencies
- **TASK-002**: All entity classes must be complete
- **TASK-001**: Database schema must be operational

### Following Tasks Dependent On This
- **TASK-004**: Service layer implementation
- **TASK-006**: GraphQL schema definition
- All service and API layer tasks

## 🧪 Validation Criteria

### Functional Validation
- [ ] All repository methods compile and work correctly
- [ ] Custom queries return expected results
- [ ] Cascading dropdown queries perform within limits
- [ ] Validation queries work for uniqueness checks
- [ ] Pagination works for large datasets

### Performance Validation
- [ ] Dropdown queries complete under 100ms
- [ ] Complex queries optimized with proper joins
- [ ] No N+1 query problems detected
- [ ] Database query plans reviewed and optimized

### Integration Testing
- [ ] Repository integration tests pass
- [ ] Transaction boundaries work correctly
- [ ] Constraint violations handled properly
- [ ] Audit fields populated correctly

## 📊 Success Metrics

- **Repository Count**: 8 repositories implemented
- **Query Performance**: All queries meet SLA requirements
- **Test Coverage**: 90%+ repository test coverage
- **Integration**: Seamless integration with entity layer

## 🚨 Risks & Mitigation

| Risk | Impact | Mitigation |
|------|--------|------------|
| N+1 query performance issues | High | Implement fetch joins and query optimization |
| Complex query maintenance | Medium | Document query logic and add integration tests |
| Cascading dropdown performance | High | Optimize with proper indexes and caching |
| Database constraint violations | Medium | Comprehensive error handling and validation |

## 📅 Timeline

- **Start Date**: After TASK-002 completion
- **Estimated Hours**: 8 hours  
- **Target Completion**: 1 day
- **Critical Path**: Yes (blocks service layer)

## 👥 Assignment

- **Primary Owner**: Backend Developer
- **Reviewer**: Backend Architect
- **Performance Review**: Database Administrator (optional)

## 📞 Definition of Done

- [ ] All 8 repository interfaces implemented correctly
- [ ] Custom query methods tested and working
- [ ] Performance requirements met for all queries
- [ ] Repository integration tests pass (90%+ coverage)
- [ ] No database constraint violations in tests
- [ ] Code review completed and approved
- [ ] Query performance benchmarked and documented
- [ ] Follows existing repository patterns in codebase

## 🔍 Code Quality Checklist

- [ ] Repository interfaces follow naming conventions
- [ ] Proper method naming for derived queries
- [ ] Custom @Query annotations well-documented
- [ ] Parameter validation implemented
- [ ] Transaction boundaries clearly defined
- [ ] Error handling for database exceptions
- [ ] No hardcoded SQL strings
- [ ] Proper use of Optional return types

## 🎯 Query Examples

### Cascading Dropdown Query
```java
@Query("SELECT s FROM State s WHERE s.country.id = :countryId AND s.isActive = true ORDER BY s.name")
List<State> findActiveStatesByCountry(@Param("countryId") UUID countryId);
```

### Validation Query
```java
@Query("SELECT COUNT(cm) > 0 FROM CompanyMaster cm WHERE cm.companyInfo.companyCode = :code AND cm.id != :excludeId")
boolean existsByCompanyCodeExcludingId(@Param("code") String companyCode, @Param("excludeId") UUID excludeId);
```

### Performance-Optimized Query
```java
@Query("SELECT cm FROM CompanyMaster cm " +
       "LEFT JOIN FETCH cm.locations " +
       "LEFT JOIN FETCH cm.bankDetails " +
       "WHERE cm.id = :id")
Optional<CompanyMaster> findByIdWithAssociations(@Param("id") UUID id);
```

---

**Created**: 2025-08-31  
**Last Updated**: 2025-08-31  
**Status**: Ready for Assignment  
**Blocked By**: TASK-002 (JPA Entity Classes)