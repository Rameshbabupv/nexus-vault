---
task_id: TASK-001B
title: "Create Enhanced Company Master Core Table"
tags: [backend, database, schema, company-master, core]
created: 2025-08-31
priority: P0
status: pending
estimated_hours: 2
phase: "Phase 1A: Database Foundation"
sprint: "Sprint 1"
parent_task: TASK-001
dependencies: [TASK-001A]
---
yes 
# TASK-001B: Create Enhanced Company Master Core Table

## 📋 Task Overview

**Description**: Enhance the existing companies table or create new company_masters table in the masters_mgmt schema with all fields required for the Company Info tab (Tab 1 of 11).

**Acceptance Criteria**:
- [ ] Enhanced company_masters table in masters_mgmt schema
- [ ] All Company Info tab fields supported
- [ ] Foreign key relationships to master data tables
- [ ] Proper constraints and validation rules
- [ ] Migration from existing companies table (if applicable)

## 🎯 Scope - What's Included

### Company Master Core Table
Complete table structure supporting the Company Info tab with:
- Basic company information
- Address with cascading dropdown support
- Contact information
- Regulatory information (PAN, GST, Registration)
- Logo and branding fields

### Key Fields Mapping (Frontend → Database)
```typescript
// Frontend Company Info Tab → Database Fields
companyName         → company_name
companyCode         → company_code (unique)
registrationNumber  → registration_number (unique)
panNumber          → pan_number
gstNumber          → gst_number
email              → email (unique within company context)
phone              → phone_number
website            → website_url
address            → address_line1, address_line2
countryId          → country_id (FK)
stateId            → state_id (FK) 
cityId             → city_id (FK)
pincode            → postal_code
contactPerson      → primary_contact_person
designation        → primary_contact_designation
landlineNo         → landline_number
officeMobile       → office_mobile_number
currency           → currency_code
remarks            → remarks
logoUrl            → logo_url
```

## 💻 Technical Specifications

### Table Structure
```sql
CREATE TABLE masters_mgmt.company_masters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Basic Company Information
    company_name VARCHAR(100) NOT NULL,
    company_code VARCHAR(20) NOT NULL UNIQUE,
    registration_number VARCHAR(50) NOT NULL UNIQUE,
    
    -- Regulatory Information
    pan_number VARCHAR(10), -- PAN format: ABCDE1234F
    gst_number VARCHAR(15), -- GST format: 15 characters
    
    -- Contact Information
    email VARCHAR(100) NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
    website_url VARCHAR(255),
    
    -- Address Information
    address_line1 VARCHAR(255) NOT NULL,
    address_line2 VARCHAR(255),
    country_id UUID NOT NULL REFERENCES masters_mgmt.countries(id),
    state_id UUID NOT NULL REFERENCES masters_mgmt.states(id),
    city_id UUID NOT NULL REFERENCES masters_mgmt.cities(id),
    postal_code VARCHAR(10) NOT NULL,
    
    -- Primary Contact
    primary_contact_person VARCHAR(100),
    primary_contact_designation VARCHAR(100),
    landline_number VARCHAR(20),
    office_mobile_number VARCHAR(20),
    
    -- Financial & Settings
    currency_code VARCHAR(3) NOT NULL DEFAULT 'INR',
    
    -- Additional Information
    remarks TEXT,
    logo_url VARCHAR(500),
    
    -- Status & Audit
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by UUID,
    updated_by UUID,
    version INTEGER DEFAULT 1,
    
    -- Constraints
    CONSTRAINT chk_pan_format CHECK (pan_number IS NULL OR pan_number ~ '^[A-Z]{5}[0-9]{4}[A-Z]{1}$'),
    CONSTRAINT chk_gst_format CHECK (gst_number IS NULL OR LENGTH(gst_number) = 15),
    CONSTRAINT chk_email_format CHECK (email ~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
    CONSTRAINT chk_postal_code CHECK (postal_code ~ '^[0-9]{6}$'),
    CONSTRAINT chk_company_name_length CHECK (LENGTH(company_name) >= 2),
    CONSTRAINT chk_company_code_length CHECK (LENGTH(company_code) >= 2)
);
```

### Performance Indexes
```sql
-- Core performance indexes
CREATE INDEX idx_company_masters_company_code ON masters_mgmt.company_masters(company_code);
CREATE INDEX idx_company_masters_registration_number ON masters_mgmt.company_masters(registration_number);
CREATE INDEX idx_company_masters_email ON masters_mgmt.company_masters(email);
CREATE INDEX idx_company_masters_is_active ON masters_mgmt.company_masters(is_active);
CREATE INDEX idx_company_masters_country_state_city ON masters_mgmt.company_masters(country_id, state_id, city_id);
```

## 📁 Deliverables

### 1. Migration File
- `V2__Create_company_masters_table.sql`

### 2. Data Migration (if needed)
- Script to migrate data from existing `companies` table
- Validation queries to ensure data integrity

### 3. Sample Data
- 2-3 sample companies for testing
- Covers different countries/states for validation

### 4. Constraint Validation
- Test PAN number format validation
- Test GST number format validation
- Test email format validation
- Test postal code validation

## 🔗 Dependencies

### Blocking Dependencies
- **TASK-001A**: Master data tables must exist
- Database schema `masters_mgmt` must be created

### Following Tasks Dependent On This
- **TASK-002A**: Company Info entity creation
- **TASK-003A**: Company repository implementation

## 🧪 Validation Criteria

### Functional Validation
- [ ] Table created successfully in masters_mgmt schema
- [ ] All foreign key relationships work correctly
- [ ] Constraint validation working (PAN, GST, email formats)
- [ ] Unique constraints enforced (company_code, registration_number)
- [ ] Sample company data inserted successfully

### Data Integrity Validation
- [ ] Cannot insert duplicate company codes
- [ ] Cannot insert invalid PAN format
- [ ] Cannot insert invalid GST format
- [ ] Email format validation working
- [ ] Postal code format validation working

### Performance Validation
- [ ] Company lookup by code: < 50ms
- [ ] Company search queries: < 100ms
- [ ] Address validation queries: < 75ms

## 📊 Success Metrics

- **Table Structure**: Complete company_masters table with all 25+ fields
- **Constraints**: 6+ validation constraints working
- **Foreign Keys**: 3 working relationships to master data
- **Performance**: All queries within SLA limits

## 🚨 Migration Strategy

### Option 1: New Table (Recommended)
- Create new `masters_mgmt.company_masters` table
- Migrate data from existing `public.companies` table
- Update application to use new table

### Option 2: Enhance Existing
- Add missing fields to existing `companies` table
- Move table to `masters_mgmt` schema
- Update all references

## 📅 Timeline

- **Estimated Hours**: 2 hours
- **Target Completion**: 0.25 day
- **Critical Path**: YES - Enables company form testing

## 👥 Assignment

- **Primary Owner**: Backend Developer
- **Reviewer**: Backend Architect
- **Migration Validation**: Database Administrator (optional)

## 📞 Definition of Done

- [ ] Enhanced company_masters table created in correct schema
- [ ] All validation constraints working properly
- [ ] Foreign key relationships to master data functional
- [ ] Sample data inserted and validated
- [ ] Performance benchmarks achieved
- [ ] Migration from existing companies table (if applicable)
- [ ] Code review completed

## 🎯 Frontend Integration Impact

**✅ Immediate Benefits:**
- Company Info tab (Tab 1 of 11) can be fully tested
- Cascading dropdown integration works end-to-end
- Form validation can be tested with backend constraints

**🔄 Next Integration Point:**
- TASK-001C will enable Statutory Info tab testing

---

**Created**: 2025-08-31  
**Status**: Ready for Assignment  
**Duration**: 2 hours  
**Depends On**: TASK-001A completion