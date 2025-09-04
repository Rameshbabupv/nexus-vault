---
task_id: TASK-001C
title: "Create Statutory Information Tables"
tags: [backend, database, schema, statutory, compliance]
created: 2025-08-31
priority: P0
status: pending
estimated_hours: 3
phase: "Phase 1B: Configuration Tables"
sprint: "Sprint 1"
parent_task: TASK-001
dependencies: [TASK-001B]
---

# TASK-001C: Create Statutory Information Tables

## 📋 Task Overview

**Description**: Create database tables for statutory compliance information (Tab 2 of 11). This includes PF, ESI, professional tax, and other regulatory compliance data required for payroll processing.

**Acceptance Criteria**:
- [ ] company_statutory_info table created with complete structure
- [ ] Support for PF, ESI, and professional tax configuration
- [ ] Proper data types and constraints for compliance fields
- [ ] Relationship to company_masters table established
- [ ] Sample statutory data for testing

## 🎯 Scope - What's Included

### Statutory Information Table
Complete support for:
- **Company Registration Details**: CIN, LIN, TAN numbers
- **Service Age & Factory Act**: Compliance settings  
- **Provident Fund (PF)**: Configuration and contribution rates
- **Employee State Insurance (ESI)**: Settings and rates
- **Professional Tax**: Basic configuration (detailed slabs in separate table)

### Key Fields Mapping (Frontend → Database)
```typescript
// Frontend Statutory Tab → Database Fields
cinNo                    → cin_number
linNo                    → lin_number  
tanNo                    → tan_number
panNo                    → pan_number
serviceAge               → service_age_years
indianFactoriesAct       → indian_factories_act_applicable
enablePF                 → pf_enabled
enableESI                → esi_enabled
pfEffectiveFrom          → pf_effective_date
esiEffectiveFrom         → esi_effective_date
pfEmployeeContribution   → pf_employee_contribution_rate
esiEmployeeContribution  → esi_employee_contribution_rate
pfEmployerContribution   → pf_employer_contribution_rate
employeePensionContribution → employee_pension_contribution_rate
esiEmployerContribution  → esi_employer_contribution_rate
pfCeilingAmount          → pf_ceiling_amount
esiCeilingAmount         → esi_ceiling_amount
pfRegistrationCode       → pf_registration_code
esiRegistrationCode      → esi_registration_code
```

## 💻 Technical Specifications

### Table Structure
```sql
CREATE TABLE masters_mgmt.company_statutory_info (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES masters_mgmt.company_masters(id) ON DELETE CASCADE,
    
    -- Government Registration Numbers
    cin_number VARCHAR(21), -- Corporate Identity Number
    lin_number VARCHAR(50), -- Labour Identification Number
    tan_number VARCHAR(10), -- Tax Deduction Account Number (format: ABCD12345E)
    pan_number VARCHAR(10), -- PAN Number (can override company PAN)
    
    -- Service & Compliance Settings
    service_age_years INTEGER, -- Years of service for benefits
    indian_factories_act_applicable BOOLEAN NOT NULL DEFAULT false,
    
    -- Provident Fund (PF) Configuration
    pf_enabled BOOLEAN NOT NULL DEFAULT false,
    pf_effective_date DATE,
    pf_employee_contribution_rate DECIMAL(5,2) DEFAULT 12.00, -- Percentage
    pf_employer_contribution_rate DECIMAL(5,2) DEFAULT 12.00,
    employee_pension_contribution_rate DECIMAL(5,2) DEFAULT 8.33,
    pf_ceiling_amount DECIMAL(10,2), -- Monthly ceiling for PF calculation
    pf_registration_code VARCHAR(50),
    
    -- Employee State Insurance (ESI) Configuration
    esi_enabled BOOLEAN NOT NULL DEFAULT false,
    esi_effective_date DATE,
    esi_employee_contribution_rate DECIMAL(5,2) DEFAULT 1.75, -- Percentage
    esi_employer_contribution_rate DECIMAL(5,2) DEFAULT 4.75,
    esi_ceiling_amount DECIMAL(10,2), -- Monthly ceiling for ESI calculation
    esi_registration_code VARCHAR(50),
    
    -- Professional Tax (Basic Config - detailed slabs in separate table)
    professional_tax_enabled BOOLEAN NOT NULL DEFAULT false,
    professional_tax_state VARCHAR(50), -- State where PT is applicable
    
    -- Additional Statutory Settings
    bonus_applicable BOOLEAN NOT NULL DEFAULT false,
    gratuity_applicable BOOLEAN NOT NULL DEFAULT false,
    leave_encashment_applicable BOOLEAN NOT NULL DEFAULT false,
    
    -- Audit Fields
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by UUID,
    updated_by UUID,
    version INTEGER DEFAULT 1,
    
    -- Constraints
    CONSTRAINT chk_cin_format CHECK (cin_number IS NULL OR LENGTH(cin_number) = 21),
    CONSTRAINT chk_tan_format CHECK (tan_number IS NULL OR tan_number ~ '^[A-Z]{4}[0-9]{5}[A-Z]{1}$'),
    CONSTRAINT chk_pan_format CHECK (pan_number IS NULL OR pan_number ~ '^[A-Z]{5}[0-9]{4}[A-Z]{1}$'),
    CONSTRAINT chk_service_age CHECK (service_age_years IS NULL OR service_age_years BETWEEN 0 AND 100),
    CONSTRAINT chk_pf_rates CHECK (
        pf_employee_contribution_rate BETWEEN 0 AND 100 AND
        pf_employer_contribution_rate BETWEEN 0 AND 100 AND
        employee_pension_contribution_rate BETWEEN 0 AND 100
    ),
    CONSTRAINT chk_esi_rates CHECK (
        esi_employee_contribution_rate BETWEEN 0 AND 100 AND
        esi_employer_contribution_rate BETWEEN 0 AND 100
    ),
    CONSTRAINT chk_pf_effective_date CHECK (pf_effective_date IS NULL OR pf_effective_date <= CURRENT_DATE),
    CONSTRAINT chk_esi_effective_date CHECK (esi_effective_date IS NULL OR esi_effective_date <= CURRENT_DATE),
    -- Business Rule: If PF enabled, effective date and registration required
    CONSTRAINT chk_pf_config CHECK (
        NOT pf_enabled OR (pf_effective_date IS NOT NULL AND pf_registration_code IS NOT NULL)
    ),
    -- Business Rule: If ESI enabled, effective date and registration required  
    CONSTRAINT chk_esi_config CHECK (
        NOT esi_enabled OR (esi_effective_date IS NOT NULL AND esi_registration_code IS NOT NULL)
    )
);
```

### Indexes for Performance
```sql
-- Performance indexes
CREATE INDEX idx_statutory_company_id ON masters_mgmt.company_statutory_info(company_id);
CREATE INDEX idx_statutory_pf_enabled ON masters_mgmt.company_statutory_info(pf_enabled);
CREATE INDEX idx_statutory_esi_enabled ON masters_mgmt.company_statutory_info(esi_enabled);
CREATE UNIQUE INDEX idx_statutory_company_unique ON masters_mgmt.company_statutory_info(company_id);
```

## 📁 Deliverables

### 1. Migration File
- `V3__Create_company_statutory_info_table.sql`

### 2. Sample Data
```sql
-- Sample statutory configurations for testing
INSERT INTO masters_mgmt.company_statutory_info (
    company_id, pf_enabled, esi_enabled, 
    pf_effective_date, esi_effective_date,
    pf_registration_code, esi_registration_code
) VALUES (...);
```

### 3. Validation Queries
- Test PF/ESI business rule validation
- Test contribution rate constraints
- Test format validation for government numbers

## 🔗 Dependencies

### Blocking Dependencies
- **TASK-001B**: company_masters table must exist

### Following Tasks Dependent On This
- **TASK-002B**: Statutory Info entity creation
- **TASK-001G**: Professional Tax slabs table

## 🧪 Validation Criteria

### Functional Validation
- [ ] Table created with all required fields
- [ ] Foreign key relationship to company_masters works
- [ ] All constraint validations working properly
- [ ] Business rules enforced (PF/ESI config validation)
- [ ] Sample data inserted successfully

### Business Rule Validation
- [ ] Cannot enable PF without effective date and registration code
- [ ] Cannot enable ESI without effective date and registration code
- [ ] Contribution rates must be within valid ranges (0-100%)
- [ ] Government number formats validated correctly
- [ ] Effective dates cannot be in the future

### Performance Validation
- [ ] Statutory info lookup by company: < 50ms
- [ ] PF/ESI configuration queries: < 75ms

## 📊 Success Metrics

- **Table Structure**: Complete statutory table with 25+ fields
- **Business Rules**: 6+ constraint validations working
- **Performance**: All queries within SLA limits
- **Data Integrity**: Government number format validation

## 🎯 Business Rules Implemented

### PF (Provident Fund) Rules
- If PF enabled → effective date required
- If PF enabled → registration code required
- Employee contribution: typically 12%
- Employer contribution: typically 12%
- Pension contribution: typically 8.33%

### ESI (Employee State Insurance) Rules  
- If ESI enabled → effective date required
- If ESI enabled → registration code required
- Employee contribution: typically 1.75%
- Employer contribution: typically 4.75%

### Format Validations
- **CIN**: 21 characters exactly
- **TAN**: Format ABCD12345E (4 letters + 5 digits + 1 letter)
- **PAN**: Format ABCDE1234F (5 letters + 4 digits + 1 letter)

## 📅 Timeline

- **Estimated Hours**: 3 hours
- **Target Completion**: 0.4 day
- **Critical Path**: YES - Enables statutory tab testing

## 👥 Assignment

- **Primary Owner**: Backend Developer
- **Business Rules Review**: HR/Payroll Expert
- **Reviewer**: Backend Architect

## 📞 Definition of Done

- [ ] Statutory info table created with complete structure
- [ ] All constraint validations working properly
- [ ] Business rules enforced for PF/ESI configuration
- [ ] Sample statutory data for multiple scenarios
- [ ] Performance benchmarks achieved
- [ ] Code review completed with payroll expert input

## 🎯 Frontend Integration Impact

**✅ Immediate Benefits:**
- Statutory Info tab (Tab 2 of 11) can be fully tested
- PF/ESI configuration forms can validate business rules
- Government number format validation works end-to-end

**🔄 Next Integration Point:**
- TASK-001D will enable Locations tab testing

---

**Created**: 2025-08-31  
**Status**: Ready for Assignment  
**Duration**: 3 hours  
**Depends On**: TASK-001B completion