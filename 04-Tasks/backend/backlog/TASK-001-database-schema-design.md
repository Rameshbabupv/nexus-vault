---
task_id: TASK-001
title: "Design Database Schema for Company Master"
tags: [backend, database, schema, company-master, architecture]
created: 2025-08-31
priority: P0
status: pending
estimated_hours: 8
phase: "Phase 1: Database & Entities"
sprint: "Sprint 1"
---
# TASK-001: Design Database Schema for Company Master

## 📋 Task Overview

**Description**: Design and document the complete database schema for Company Master with 11 configuration sections supporting the frontend requirements.

**Acceptance Criteria**:
- [ ] Complete schema design for `masters_mgmt` PostgreSQL schema
- [ ] All 11 company configuration sections represented as tables
- [ ] Proper foreign key relationships and constraints defined
- [ ] Indexing strategy documented for performance
- [ ] Migration scripts prepared for schema creation
- [ ] Schema documentation with ER diagram

## 🎯 Requirements

### Core Tables Required
1. **company_masters** (main aggregate table)
2. **company_info** (basic company information)
3. **company_statutory_info** (statutory compliance data)
4. **company_locations** (site/branch locations)
5. **company_general_settings** (general system settings)
6. **company_attendance_settings** (attendance policies)
7. **company_incentive_settings** (incentive configurations)
8. **company_bank_details** (banking information)
9. **company_hr_year_settings** (HR year configuration)
10. **company_symbolic_settings** (symbolic code mappings)
11. **company_professional_tax_config** (professional tax settings)
12. **company_professional_tax_slabs** (tax calculation slabs)
13. **company_print_configuration** (print settings)

### Master Data Tables
1. **countries** (country master data)
2. **states** (state/province master data)
3. **cities** (city master data)
4. **currencies** (currency master data)

### Schema Design Requirements
- All tables must use UUID primary keys
- Proper audit fields (created_at, updated_at, created_by, updated_by)
- Foreign key constraints with appropriate cascade rules
- Check constraints for data integrity
- Proper indexing for cascading dropdown queries
- Support for soft deletes where applicable

## 💻 Technical Specifications

### Database Technology
- **Database**: PostgreSQL 15+
- **Schema**: `masters_mgmt`
- **Migration Tool**: Flyway

### Performance Considerations
- Index on frequently queried fields
- Composite indexes for filter combinations
- Partial indexes for active records
- Foreign key indexes for join performance

## 📁 Deliverables

1. **Schema SQL Files**:
   - `V1__Create_masters_mgmt_schema.sql`
   - `V2__Create_company_master_tables.sql`
   - `V3__Create_master_data_tables.sql`
   - `V4__Create_indexes_and_constraints.sql`
   - `V5__Insert_initial_master_data.sql`

2. **Documentation**:
   - Database schema documentation
   - ER diagram (visual representation)
   - Table relationship documentation
   - Performance optimization notes

3. **Sample Data**:
   - Country/State/City sample data
   - Currency master data
   - Test company data for development

## 🔗 Dependencies

### Blocking Dependencies
- None (first task in the sequence)

### Following Tasks Dependent On This
- TASK-002: Create JPA Entity Classes
- TASK-003: Create Repository Layer
- All subsequent backend tasks

## 🧪 Validation Criteria

- [ ] Schema passes PostgreSQL validation
- [ ] All foreign key relationships work correctly
- [ ] Cascading dropdowns queries are optimized (<100ms)
- [ ] Sample data insertion successful
- [ ] Migration scripts run without errors
- [ ] Schema supports all 11 frontend tabs

## 📊 Success Metrics

- **Schema Creation**: All 17 tables created successfully
- **Data Integrity**: All constraints enforced properly
- **Performance**: Dropdown queries under 100ms
- **Documentation**: Complete schema documentation provided

## 🚨 Risks & Mitigation

| Risk | Impact | Mitigation |
|------|--------|------------|
| Schema changes during development | Medium | Version-controlled migrations |
| Performance issues with complex queries | High | Early performance testing |
| Foreign key constraint violations | Medium | Comprehensive constraint testing |

## 📅 Timeline

- **Start Date**: TBD
- **Estimated Hours**: 8 hours
- **Target Completion**: 1 day
- **Critical Path**: Yes (blocks all other tasks)

## 👥 Assignment

- **Primary Owner**: Backend Architect
- **Reviewer**: Technical Lead
- **Stakeholders**: Frontend Team (for schema review)

## 📞 Definition of Done

- [ ] All database tables created with proper structure
- [ ] Flyway migration scripts tested and working
- [ ] ER diagram and documentation completed
- [ ] Master data populated with sample records
- [ ] Performance benchmarks established
- [ ] Code review completed and approved
- [ ] Frontend team schema review completed

---

**Created**: 2025-08-31  
**Last Updated**: 2025-08-31  
**Status**: Ready for Assignment