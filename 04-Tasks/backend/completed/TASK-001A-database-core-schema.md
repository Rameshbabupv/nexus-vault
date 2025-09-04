---
task_id: TASK-001A
title: "Create Core Database Schema and Master Data Tables"
tags: [backend, database, schema, core, master-data]
created: 2025-08-31
priority: P0
status: pending
estimated_hours: 3
phase: "Phase 1A: Database Foundation"
sprint: "Sprint 1"
parent_task: TASK-001
---

# TASK-001A: Create Core Database Schema and Master Data Tables

## 📋 Task Overview

**Description**: Set up the foundation database schema and master data tables required for cascading dropdowns. This is the smallest possible first step that enables frontend dropdown testing.

**Acceptance Criteria**:
- [ ] `masters_mgmt` schema created in PostgreSQL
- [ ] Master data tables created (countries, states, cities, currencies)
- [ ] Sample master data inserted for development/testing
- [ ] Basic Flyway migration structure established
- [ ] Dropdown queries validated (<100ms performance)

## 🎯 Scope - What's Included

### Database Schema
```sql
-- Create new schema
CREATE SCHEMA IF NOT EXISTS masters_mgmt;
```

### Master Data Tables (4 Tables)
1. **countries** - Country master data for dropdown
2. **states** - State/province data linked to countries  
3. **cities** - City data linked to states
4. **currencies** - Currency master data

### Sample Data (Essential for Frontend)
- **Countries**: Top 20 countries including India, USA, UK, Canada
- **States**: All Indian states + major US states + UK regions
- **Cities**: Major cities for each state/region (100+ cities)
- **Currencies**: Major world currencies (USD, EUR, INR, GBP, etc.)

## 💻 Technical Specifications

### Migration File Structure
```
src/main/resources/db/migration/
└── V1__Create_masters_mgmt_schema_and_master_data.sql
```

### Table Structures
```sql
-- Countries Table
CREATE TABLE masters_mgmt.countries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    code VARCHAR(3) NOT NULL UNIQUE, -- ISO 3166-1 alpha-3
    iso_code_2 VARCHAR(2) UNIQUE,    -- ISO 3166-1 alpha-2
    phone_code VARCHAR(10),
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- States Table
CREATE TABLE masters_mgmt.states (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    country_id UUID NOT NULL REFERENCES masters_mgmt.countries(id),
    name VARCHAR(100) NOT NULL,
    code VARCHAR(10) NOT NULL, -- State code
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(country_id, code)
);

-- Cities Table  
CREATE TABLE masters_mgmt.cities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    state_id UUID NOT NULL REFERENCES masters_mgmt.states(id),
    name VARCHAR(100) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(state_id, name)
);

-- Currencies Table
CREATE TABLE masters_mgmt.currencies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(3) NOT NULL UNIQUE, -- ISO 4217
    name VARCHAR(100) NOT NULL,
    symbol VARCHAR(10),
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

## 📁 Deliverables

### 1. Migration File
- `V1__Create_masters_mgmt_schema_and_master_data.sql`

### 2. Performance Indexes
```sql
-- Critical indexes for dropdown performance
CREATE INDEX idx_states_country_active ON masters_mgmt.states(country_id, is_active);
CREATE INDEX idx_cities_state_active ON masters_mgmt.cities(state_id, is_active);
CREATE INDEX idx_countries_active ON masters_mgmt.countries(is_active);
CREATE INDEX idx_currencies_active ON masters_mgmt.currencies(is_active);
```

### 3. Sample Data Scripts
- Country data with major countries
- State data for India, USA, Canada, UK
- City data for major urban centers
- Currency data for international support

### 4. Validation Queries
```sql
-- Test cascading dropdown queries
SELECT * FROM masters_mgmt.countries WHERE is_active = true ORDER BY name;
SELECT * FROM masters_mgmt.states WHERE country_id = ? AND is_active = true ORDER BY name;
SELECT * FROM masters_mgmt.cities WHERE state_id = ? AND is_active = true ORDER BY name;
```

## 🔗 Dependencies

### Blocking Dependencies
- Database environment must be available
- Flyway configuration in Spring Boot

### Following Tasks Dependent On This
- **TASK-001B**: Company core table creation
- **TASK-002A**: Master data entity creation
- **Frontend**: Dropdown functionality testing

## 🧪 Validation Criteria

### Functional Validation
- [ ] Schema created successfully in PostgreSQL
- [ ] All 4 tables created with proper constraints
- [ ] Foreign key relationships working correctly
- [ ] Sample data inserted (50+ countries, 200+ states, 500+ cities)
- [ ] Cascading queries returning correct data

### Performance Validation
- [ ] Country query: < 50ms
- [ ] State by country query: < 75ms  
- [ ] City by state query: < 100ms
- [ ] No N+1 query issues in cascading lookups

## 📊 Success Metrics

- **Tables Created**: 4 master data tables
- **Data Volume**: 50+ countries, 200+ states, 500+ cities, 20+ currencies
- **Query Performance**: All dropdown queries < 100ms
- **Frontend Impact**: Enables dropdown testing immediately

## 📅 Timeline

- **Estimated Hours**: 3 hours
- **Target Completion**: 0.5 day
- **Critical Path**: YES - Enables all dependent tasks

## 👥 Assignment

- **Primary Owner**: Database Developer / Backend Developer
- **Reviewer**: Backend Architect

## 📞 Definition of Done

- [ ] Flyway migration runs successfully
- [ ] All 4 master data tables created and populated
- [ ] Indexes created for optimal dropdown performance
- [ ] Sample data covers major countries/states/cities
- [ ] Performance benchmarks meet requirements
- [ ] Code review completed

## 🎯 Frontend Integration Impact

**✅ Immediate Benefits:**
- Frontend can test country/state/city dropdowns
- Cascading dropdown functionality can be validated
- API contract for location data can be tested

**🔄 Next Integration Point:**
- TASK-001B will enable basic company form testing

---

**Created**: 2025-08-31  
**Status**: Ready for Assignment  
**Duration**: 3 hours (Quick Win!)