# TASK-100: Modular Monolith Architecture Restructure

## Overview
Transform current layered monolith Spring Boot application into modular monolith following schema-per-module pattern with unified GraphQL facade.

**Key Principle**: DB stays modular via schemas; GraphQL schema is the unified façade the frontend consumes.

## Current State Analysis
- ✅ Database: Already schema-per-module ready (`masters_mgmt` schema)
- ❌ Code: Traditional layered monolith structure
- ❌ GraphQL: Resolvers separated from modules
- ❌ Missing: Complete module boundaries and self-contained modules

## Target Architecture
```
nexus-backend/
├── app/                    # Application wiring layer
├── modules/               # Business modules (schema-aligned)
│   ├── masters/          # masters_mgmt schema
│   ├── employee/         # employee_mgmt schema  
│   ├── attendance/       # attendance_mgmt schema
│   ├── leave/            # leave_mgmt schema
│   ├── payroll/          # payroll_mgmt schema
│   └── system/           # system_mgmt schema
├── shared/               # Cross-cutting concerns
├── infra/               # Infrastructure layer
└── audit/               # audit_mgmt schema (cross-cutting)
```

## Success Criteria
- [ ] Each module is self-contained with all layers (entity, repository, service, graphql, dto)
- [ ] Modules can only depend on shared/ and infra/, not on each other
- [ ] Single unified GraphQL schema exposed to frontend
- [ ] Database schemas align 1:1 with application modules
- [ ] Clean dependency boundaries enforced

## Dependencies
- Current masters module implementation (entities, repositories, services)
- Database migrations (V1, V2, V3 already compatible)

## Estimated Effort
**Total: 32 hours (8 tasks × 4 hours each)**

## Risk Assessment
- **Medium Risk**: Large refactoring affecting entire codebase structure
- **Mitigation**: Incremental approach with thorough testing at each step

## Next Steps
Break down into 8 progressive subtasks (TASK-101 through TASK-108)