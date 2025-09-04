# TASK-102: Migrate Existing Masters Module Code

## Objective
Move existing masters module code (entities, repositories, services) into the new modular structure and address schema alignment with module map.

## Current vs Target Schema Analysis

### Current masters_mgmt Schema (Our Implementation)
- ✅ countries, states, cities (geographical masters)
- ✅ currencies (financial masters)
- ✅ company_masters, company_statutory_info (company configuration)

### Module Map masters_mgmt Expectation
- ❌ department, location, designation (organizational masters)

## Resolution Strategy
**Expand masters_mgmt to include both geographical AND organizational masters:**

```sql
-- Current (keep as-is)
masters_mgmt.countries
masters_mgmt.states  
masters_mgmt.cities
masters_mgmt.currencies
masters_mgmt.company_masters
masters_mgmt.company_statutory_info

-- Add organizational masters (new migration V4)
masters_mgmt.departments      -- Organizational departments
masters_mgmt.locations        -- Office locations/branches  
masters_mgmt.designations     -- Job titles/positions
```

## Migration Tasks

### 1. Move Existing Code to New Structure
```
FROM: src/main/java/com/systech/nexus/masters/
TO:   src/main/java/com/systech/nexus/modules/masters/
```

**Entity Migration:**
- Move BaseEntity.java → shared/entity/BaseEntity.java
- Move Country.java → modules/masters/entity/Country.java
- Move State.java → modules/masters/entity/State.java  
- Move City.java → modules/masters/entity/City.java
- Move Currency.java → modules/masters/entity/Currency.java
- Move CompanyMaster.java → modules/masters/entity/CompanyMaster.java
- Move CompanyStatutoryInfo.java → modules/masters/entity/CompanyStatutoryInfo.java

**Repository Migration:**
- Move all repository interfaces to modules/masters/repository/
- Update package imports

**Service Migration:**
- Move all service classes to modules/masters/service/
- Update package imports and dependencies

### 2. Create New Organizational Master Entities
Create missing entities from module map:

**Department.java**
```java
@Entity
@Table(name = "departments", schema = "masters_mgmt")
public class Department extends BaseEntity {
    private String name;
    private String code;
    private String description;
    private Department parent;      // For nested departments
    private CompanyMaster company;  // Link to company
    
    // Employee relationship will be in employee module
    // GraphQL: Department.employees (cross-module)
}
```

**Location.java**
```java
@Entity  
@Table(name = "locations", schema = "masters_mgmt")
public class Location extends BaseEntity {
    private String name;
    private String code;
    private String address;
    private City city;              // Link to geographical city
    private CompanyMaster company;  // Link to company
    
    // Employee relationship will be in employee module
    // GraphQL: Location.employees (cross-module)
}
```

**Designation.java**
```java
@Entity
@Table(name = "designations", schema = "masters_mgmt") 
public class Designation extends BaseEntity {
    private String title;
    private String code;
    private String level;           // Junior, Senior, Manager, etc.
    private CompanyMaster company;  // Link to company
    
    // Employee relationship will be in employee module
    // GraphQL: Designation.employees (cross-module)
}
```

### 3. Update Package Structure
**New Package Organization:**
```
modules/masters/
├── entity/
│   ├── geographical/      # Country, State, City
│   ├── financial/         # Currency
│   ├── company/          # CompanyMaster, CompanyStatutoryInfo  
│   └── organizational/   # Department, Location, Designation
├── repository/
│   ├── geographical/     # CountryRepository, StateRepository, CityRepository
│   ├── financial/        # CurrencyRepository
│   ├── company/         # CompanyMasterRepository, CompanyStatutoryInfoRepository
│   └── organizational/  # DepartmentRepository, LocationRepository, DesignationRepository
└── service/
    ├── geographical/    # CountryService, StateService, CityService
    ├── financial/       # CurrencyService
    ├── company/        # CompanyMasterService, CompanyStatutoryInfoService
    └── organizational/ # DepartmentService, LocationService, DesignationService
```

### 4. Database Migration Required
Create V4__Create_organizational_masters.sql:
```sql
-- Add organizational master tables to masters_mgmt schema
CREATE TABLE masters_mgmt.departments (...);
CREATE TABLE masters_mgmt.locations (...);
CREATE TABLE masters_mgmt.designations (...);
```

## Cross-Module GraphQL Relationships
Plan for future cross-module relationships:
- Department.employees → Will resolve in unified GraphQL schema
- Location.employees → Will resolve in unified GraphQL schema  
- Designation.employees → Will resolve in unified GraphQL schema

## Acceptance Criteria
- [ ] All existing masters code moved to modules/masters/
- [ ] New organizational entities created (Department, Location, Designation)
- [ ] Package structure organized by subdomain
- [ ] All imports updated and code compiles
- [ ] Database migration V4 created for new tables
- [ ] Existing functionality preserved

## Time Estimate: 6 hours

## Next Task: TASK-103 - Create shared utilities and base classes