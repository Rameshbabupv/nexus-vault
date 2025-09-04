---
task_id: TASK-002
title: "Create JPA Entity Classes for Company Master"
tags: [backend, jpa, entities, company-master, orm]
created: 2025-08-31
priority: P0
status: pending
estimated_hours: 12
phase: "Phase 1: Database & Entities"
sprint: "Sprint 1"
dependencies: [TASK-001]
---

# TASK-002: Create JPA Entity Classes for Company Master

## 📋 Task Overview

**Description**: Implement complete JPA entity classes for all Company Master sections with proper relationships, validations, and audit fields following the existing codebase patterns.

**Acceptance Criteria**:
- [ ] All 13 main entity classes created extending BaseEntity
- [ ] Master data entities for Country, State, City, Currency
- [ ] Proper JPA annotations and relationships configured
- [ ] Bean validation annotations applied
- [ ] Audit fields implemented consistently
- [ ] Entity relationships tested with sample data

## 🎯 Requirements

### Core Entity Classes

#### 1. Main Aggregate Entity
- **CompanyMaster.java** - Main aggregate root entity

#### 2. Company Configuration Entities
- **CompanyInfo.java** - Basic company information (Embeddable)
- **StatutoryInfo.java** - Statutory compliance data (Embeddable)
- **CompanyLocation.java** - Site/branch locations
- **GeneralSettings.java** - General system settings (Embeddable)
- **AttendanceSettings.java** - Attendance policies (Embeddable)
- **IncentiveSettings.java** - Incentive configurations (Embeddable)
- **BankDetail.java** - Banking information
- **HRYearSettings.java** - HR year configuration (Embeddable)
- **SymbolicSettings.java** - Symbolic code mappings (Embeddable)
- **ProfessionalTaxConfig.java** - Professional tax settings (Embeddable)
- **ProfessionalTaxSlab.java** - Tax calculation slabs
- **PrintConfiguration.java** - Print settings (Embeddable)

#### 3. Master Data Entities
- **Country.java** - Country master data
- **State.java** - State/province master data  
- **City.java** - City master data
- **Currency.java** - Currency master data

### Entity Design Requirements

#### Base Structure
```java
@Entity
@Table(name = "table_name", schema = "masters_mgmt")
public class EntityName extends BaseEntity {
    // Entity fields with proper annotations
}
```

#### Required Annotations
- `@Entity` - JPA entity marker
- `@Table` - Table mapping with schema
- `@NotNull`, `@NotBlank` - Validation annotations
- `@Size`, `@Email`, `@Pattern` - Format validation
- `@OneToMany`, `@ManyToOne` - Relationship mappings
- `@Embedded`, `@Embeddable` - Value objects

#### Relationship Patterns
- CompanyMaster → CompanyLocation (One-to-Many)
- CompanyMaster → BankDetail (One-to-Many) 
- CompanyMaster → ProfessionalTaxSlab (One-to-Many)
- CompanyInfo → Country/State/City (Many-to-One)
- All entities extend BaseEntity for audit fields

## 💻 Technical Specifications

### Technology Stack
- **JPA Version**: 3.x (Spring Boot 3.x)
- **Database**: PostgreSQL with UUID primary keys
- **Validation**: Bean Validation 3.0
- **Schema**: masters_mgmt

### Validation Requirements
- **Company Code**: Unique, 2-20 chars, alphanumeric
- **Registration Number**: Unique across companies
- **PAN Number**: PAN format validation (ABCDE1234F)
- **GST Number**: 15-character GST format
- **Email**: Valid email format, unique within company
- **Phone**: International phone format
- **Professional Tax Slabs**: No overlapping ranges

### Performance Considerations
- Lazy loading for collections
- Fetch strategies optimized for common queries
- Proper cascade configurations
- Index hints where necessary

## 📁 Deliverables

### 1. Main Entity Classes
- `src/main/java/com/systech/nexus/masters/entity/CompanyMaster.java`
- `src/main/java/com/systech/nexus/masters/entity/CompanyInfo.java`
- `src/main/java/com/systech/nexus/masters/entity/StatutoryInfo.java`
- `src/main/java/com/systech/nexus/masters/entity/CompanyLocation.java`
- `src/main/java/com/systech/nexus/masters/entity/GeneralSettings.java`
- `src/main/java/com/systech/nexus/masters/entity/AttendanceSettings.java`
- `src/main/java/com/systech/nexus/masters/entity/IncentiveSettings.java`
- `src/main/java/com/systech/nexus/masters/entity/BankDetail.java`
- `src/main/java/com/systech/nexus/masters/entity/HRYearSettings.java`
- `src/main/java/com/systech/nexus/masters/entity/SymbolicSettings.java`
- `src/main/java/com/systech/nexus/masters/entity/ProfessionalTaxConfig.java`
- `src/main/java/com/systech/nexus/masters/entity/ProfessionalTaxSlab.java`
- `src/main/java/com/systech/nexus/masters/entity/PrintConfiguration.java`

### 2. Master Data Entities
- `src/main/java/com/systech/nexus/masters/entity/Country.java`
- `src/main/java/com/systech/nexus/masters/entity/State.java`
- `src/main/java/com/systech/nexus/masters/entity/City.java`
- `src/main/java/com/systech/nexus/masters/entity/Currency.java`

### 3. Enum Classes
- `src/main/java/com/systech/nexus/masters/enums/CompanyTabKey.java`
- `src/main/java/com/systech/nexus/masters/enums/ProfessionalTaxDeduction.java`
- `src/main/java/com/systech/nexus/masters/enums/SiteType.java`

### 4. Unit Tests
- Entity validation tests
- Relationship mapping tests
- Constraint violation tests

## 🔗 Dependencies

### Blocking Dependencies
- **TASK-001**: Database schema must be complete
- Database migration scripts executed

### Following Tasks Dependent On This
- **TASK-003**: Repository layer implementation
- **TASK-004**: Service layer implementation
- All GraphQL implementation tasks

## 🧪 Validation Criteria

### Entity Validation
- [ ] All entities compile without errors
- [ ] JPA annotations properly configured
- [ ] Database tables map correctly to entities
- [ ] Validation annotations work as expected
- [ ] Relationships function correctly

### Integration Testing
- [ ] Entities can be persisted to database
- [ ] Relationships cascade properly
- [ ] Constraints are enforced
- [ ] Audit fields populate automatically
- [ ] Sample data insertion successful

## 📊 Success Metrics

- **Entity Count**: 17 entities created successfully
- **Test Coverage**: 95%+ for entity validation
- **Integration**: All entities work with database
- **Performance**: Entity loading under 100ms

## 🚨 Risks & Mitigation

| Risk | Impact | Mitigation |
|------|--------|------------|
| Complex relationship mappings | High | Incremental testing approach |
| Validation annotation errors | Medium | Comprehensive validation tests |
| Performance issues with eager loading | High | Lazy loading by default |
| Database constraint violations | Medium | Thorough constraint testing |

## 📅 Timeline

- **Start Date**: After TASK-001 completion
- **Estimated Hours**: 12 hours
- **Target Completion**: 1.5 days
- **Critical Path**: Yes (blocks repository layer)

## 👥 Assignment

- **Primary Owner**: Backend Developer
- **Reviewer**: Backend Architect
- **Code Review**: Required before merge

## 📞 Definition of Done

- [ ] All 17 entity classes implemented with proper structure
- [ ] JPA annotations correctly configured
- [ ] Validation annotations properly applied
- [ ] Entity relationships tested and working
- [ ] Unit tests written and passing (95%+ coverage)
- [ ] Integration tests with database successful
- [ ] Code review completed and approved
- [ ] Entities follow existing BaseEntity pattern
- [ ] No SonarQube critical/major issues

## 🔍 Code Quality Checklist

- [ ] Follows existing codebase naming conventions
- [ ] Proper JavaDoc comments for complex logic
- [ ] No hardcoded values
- [ ] Consistent field ordering
- [ ] Proper toString(), equals(), hashCode() methods
- [ ] No PMD or Checkstyle violations

---

**Created**: 2025-08-31  
**Last Updated**: 2025-08-31  
**Status**: Ready for Assignment  
**Blocked By**: TASK-001 (Database Schema)