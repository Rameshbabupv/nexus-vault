# TASK-101: Create Modular Directory Structure

## Objective
Create the foundational directory structure for modular monolith architecture following the schema-per-module mapping.

## Module Schema Alignment
Based on the module map, align directory structure with database schemas:

```
modules/
├── masters/          # masters_mgmt schema
│   ├── entity/       # Countries, States, Cities, Currencies, CompanyMaster, CompanyStatutoryInfo
│   ├── repository/   # + Department, Location, Designation (organizational)
│   ├── service/      
│   ├── graphql/      # GraphQL resolvers, types, inputs
│   ├── dto/          # Data Transfer Objects
│   └── exception/    # Module-specific exceptions
├── employee/         # employee_mgmt schema (future)
│   └── [same structure]
├── attendance/       # attendance_mgmt schema (future)  
│   └── [same structure]
├── leave/           # leave_mgmt schema (future)
│   └── [same structure]
├── payroll/         # payroll_mgmt schema (future)
│   └── [same structure]
└── system/          # system_mgmt schema (future)
    └── [same structure]
```

## Tasks
1. **Create app/ directory**
   - Move NexusApplication.java
   - Create configuration wiring classes

2. **Create modules/ structure**
   - Create all 6 module directories with standard structure
   - Each module gets: entity, repository, service, graphql, dto, exception

3. **Create shared/ directory**
   - Common utilities, base classes
   - Security configuration
   - Exception handling
   - GraphQL scalars

4. **Create infra/ directory**
   - Database configuration
   - Cache configuration  
   - Validation configuration
   - External integrations

5. **Create audit/ directory**
   - Cross-cutting audit functionality
   - Maps to audit_mgmt schema

## Directory Structure Output
```
nexus-backend/src/main/java/com/systech/nexus/
├── app/
│   ├── NexusApplication.java
│   └── config/
│       └── ModuleConfiguration.java
├── modules/
│   ├── masters/
│   │   ├── entity/
│   │   ├── repository/  
│   │   ├── service/
│   │   ├── graphql/
│   │   │   ├── resolver/
│   │   │   ├── type/
│   │   │   └── input/
│   │   ├── dto/
│   │   └── exception/
│   ├── employee/ [same structure]
│   ├── attendance/ [same structure] 
│   ├── leave/ [same structure]
│   ├── payroll/ [same structure]
│   └── system/ [same structure]
├── shared/
│   ├── security/
│   ├── exception/
│   ├── util/
│   ├── validation/
│   └── graphql/
│       └── scalar/
├── infra/
│   ├── database/
│   ├── cache/
│   ├── config/
│   └── external/
└── audit/
    ├── entity/
    ├── repository/
    ├── service/
    └── aspect/
```

## Acceptance Criteria
- [ ] All directories created with proper package structure
- [ ] Each module has complete vertical slice structure
- [ ] Package-info.java files created for documentation
- [ ] Build still compiles (empty packages are okay)

## Time Estimate: 2 hours

## Next Task: TASK-102 - Move existing masters code to new structure