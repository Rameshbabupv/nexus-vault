---
task_id: TASK-005
title: "Define Complete GraphQL Schema for Company Master API"
tags: [backend, graphql, schema, api-contract, company-master]
created: 2025-08-31
priority: P0
status: pending
estimated_hours: 12
phase: "Phase 3: API Definition"
sprint: "Sprint 2"
dependencies: [TASK-004]
frontend_blocking: true
---

# TASK-005: Define Complete GraphQL Schema for Company Master API

## 📋 Task Overview

**Description**: Define the complete GraphQL schema for Company Master API matching the frontend requirements exactly. This includes all 11 tab sections, cascading dropdown queries, validation mutations, subscriptions, and input/output types as specified in the API contract.

**⚠️ CRITICAL**: This task blocks frontend development. Any delays here directly impact frontend integration timeline.

**Acceptance Criteria**:
- [ ] Complete GraphQL schema defined in `schema.graphqls`
- [ ] All 15 required queries implemented in schema
- [ ] All 8 required mutations defined with proper input types
- [ ] 2 subscription types for real-time updates
- [ ] All input/output types exactly match frontend specifications
- [ ] Enum types defined for dropdown values
- [ ] Schema validation passes with GraphQL tools
- [ ] TypeScript types can be generated from schema

## 🎯 Requirements

### Query Operations Required

#### 1. Core Company Master Queries
```graphql
# Main company data retrieval
query GetCompanyMaster($companyId: ID!) {
  companyMaster(id: $companyId) {
    # Complete company structure with all 11 tabs
  }
}

# List view for company management
query GetCompanyMasters($filter: CompanyFilter, $pagination: Pagination) {
  companyMasters(filter: $filter, pagination: $pagination) {
    # Paginated company list
  }
}
```

#### 2. Cascading Dropdown Queries
```graphql
query GetCountries {
  countries { id name code isActive }
}

query GetStatesByCountry($countryId: ID!) {
  states(countryId: $countryId) { id name code isActive }
}

query GetCitiesByState($stateId: ID!) {
  cities(stateId: $stateId) { id name isActive }
}

query GetCurrencies {
  currencies { id code name symbol isActive }
}
```

#### 3. Validation Queries
```graphql
query ValidateCompanyCode($companyCode: String!, $excludeId: ID) {
  validateCompanyCode(code: $companyCode, excludeId: $excludeId) {
    isValid message
  }
}

query ValidateRegistrationNumber($registrationNumber: String!, $excludeId: ID) {
  validateRegistrationNumber(number: $registrationNumber, excludeId: $excludeId) {
    isValid message
  }
}
```

### Mutation Operations Required

#### 1. Company Master Mutations
```graphql
mutation CreateCompanyMaster($input: CreateCompanyMasterInput!) {
  createCompanyMaster(input: $input) {
    success errors { field message code tabKey } data { id }
  }
}

mutation UpdateCompanyMaster($id: ID!, $input: UpdateCompanyMasterInput!) {
  updateCompanyMaster(id: $id, input: $input) {
    success errors { field message code tabKey } data { id }
  }
}

mutation UpdateCompanyTab($companyId: ID!, $tabKey: CompanyTabKey!, $tabData: JSON!) {
  updateCompanyTab(companyId: $companyId, tabKey: $tabKey, tabData: $tabData) {
    success errors { field message code } data { tabKey isValid }
  }
}
```

#### 2. File Upload Mutations
```graphql
mutation UploadCompanyLogo($companyId: ID!, $file: Upload!) {
  uploadCompanyLogo(companyId: $companyId, file: $file) {
    success errors { field message code } data { logoUrl fileName }
  }
}
```

#### 3. Professional Tax Management
```graphql
mutation AddProfessionalTaxSlab($companyId: ID!, $slab: ProfessionalTaxSlabInput!) {
  addProfessionalTaxSlab(companyId: $companyId, slab: $slab) {
    success errors data { id grossSalaryFrom grossSalaryTo tax }
  }
}
```

### Subscription Operations Required

#### 1. Real-time Company Updates
```graphql
subscription CompanyMasterUpdated($companyId: ID!) {
  companyMasterUpdated(companyId: $companyId) {
    id tabKey updatedSection updatedAt updatedBy { id name }
    changes { field oldValue newValue }
  }
}

subscription CompanyValidationUpdated($companyId: ID!) {
  companyValidationUpdated(companyId: $companyId) {
    companyId overallValid
    tabValidations { tabKey isValid errors warnings }
  }
}
```

## 💻 Technical Specifications

### Schema Structure Requirements

#### 1. Type Definitions
All types must match frontend TypeScript interfaces exactly:
```graphql
type CompanyMaster {
  id: ID!
  company: CompanyInfo!
  statutory: StatutoryInfo!
  locations: [CompanyLocation!]!
  general: GeneralSettings!
  attendance: AttendanceSettings!
  incentives: IncentiveSettings!
  bankDetails: [BankDetail!]!
  hrYear: HRYearSettings!
  symbolic: SymbolicSettings!
  professionalTax: ProfessionalTaxSettings!
  printConfiguration: PrintConfiguration!
  createdAt: DateTime!
  updatedAt: DateTime!
}
```

#### 2. Input Types
Complex nested input types for all sections:
```graphql
input CreateCompanyMasterInput {
  company: CompanyInput!
  statutory: StatutoryInput
  locations: [LocationInput!]
  general: GeneralSettingsInput
  attendance: AttendanceSettingsInput
  incentives: IncentiveSettingsInput
  bankDetails: [BankDetailInput!]
  hrYear: HRYearSettingsInput
  symbolic: SymbolicSettingsInput
  professionalTax: ProfessionalTaxInput
  printConfiguration: PrintConfigurationInput
}
```

#### 3. Enum Types
```graphql
enum CompanyTabKey {
  COMPANY
  STATUTORY
  LOCATIONS
  GENERAL
  ATTENDANCE
  INCENTIVES
  BANK
  HR_YEAR
  SYMBOLIC
  PROFESSIONAL_TAX
  PRINT_CONFIGURATION
}

enum ProfessionalTaxDeduction {
  YEARLY
  MONTHLY
  QUARTERLY
  HALF_YEARLY
}
```

### Performance Requirements
- **Schema Compilation**: Must compile without errors
- **Introspection**: Full schema introspection support
- **Type Generation**: Support TypeScript code generation
- **Validation**: All input validation rules defined

## 📁 Deliverables

### 1. Schema Definition File
- `src/main/resources/graphql/schema.graphqls` (updated with Company Master types)

### 2. Scalar Definitions
- Custom scalar types for Date, DateTime, UUID, JSON, Upload
- Proper scalar implementation classes

### 3. Type Documentation
- Complete GraphQL schema documentation
- Field-level descriptions for all complex types
- Input validation rules documented in schema

### 4. Schema Validation
- GraphQL schema validation suite
- Type compatibility tests
- Schema evolution compatibility

## 🔗 Dependencies

### Blocking Dependencies
- **TASK-004**: Service layer interfaces must be defined
- Frontend API contract specification (already provided)

### Following Tasks Dependent On This
- **TASK-006**: GraphQL resolver implementation
- **TASK-007**: GraphQL input/output DTOs
- **Frontend Integration**: Direct frontend dependency
- **TypeScript Generation**: Frontend type safety

## 🧪 Validation Criteria

### Schema Validation
- [ ] Schema compiles without errors using GraphQL Java
- [ ] All required queries, mutations, subscriptions defined
- [ ] Input/output types match frontend specifications exactly
- [ ] Enum values match frontend requirements
- [ ] Custom scalars properly defined

### Frontend Compatibility
- [ ] Schema introspection works correctly
- [ ] TypeScript types can be generated successfully
- [ ] All frontend-required fields present and correctly typed
- [ ] Cascading dropdown structure matches requirements
- [ ] Validation query structure supports real-time checks

### Documentation Quality
- [ ] All complex types have proper descriptions
- [ ] Field-level documentation complete
- [ ] Examples provided for complex input types
- [ ] Deprecation paths documented where applicable

## 📊 Success Metrics

- **Schema Completeness**: All 15 queries + 8 mutations + 2 subscriptions
- **Type Accuracy**: 100% match with frontend specifications
- **Compilation**: Zero schema compilation errors
- **Generation**: Successful TypeScript type generation
- **Documentation**: Complete field-level documentation

## 🚨 Risks & Mitigation

| Risk | Impact | Mitigation |
|------|--------|------------|
| Schema changes after frontend starts development | CRITICAL | Lock schema early with frontend team approval |
| Complex nested input type validation | High | Comprehensive input validation testing |
| Performance issues with large schemas | Medium | Schema optimization and field selection |
| Breaking changes during development | High | Version schema and maintain backwards compatibility |

## 📅 Timeline

- **Start Date**: After TASK-004 completion
- **Estimated Hours**: 12 hours
- **Target Completion**: 1.5 days
- **Critical Path**: YES - BLOCKS FRONTEND DEVELOPMENT

## 👥 Assignment

- **Primary Owner**: Backend Architect
- **Frontend Review**: Frontend Architect (REQUIRED)
- **API Review**: Technical Lead

## 📞 Definition of Done

- [ ] Complete GraphQL schema defined matching all frontend requirements
- [ ] All 25 required operations (queries/mutations/subscriptions) defined
- [ ] Schema compiles successfully with GraphQL Java
- [ ] TypeScript types successfully generated from schema
- [ ] Frontend architect approval on schema structure
- [ ] Schema documentation complete with examples
- [ ] Input validation rules defined in schema
- [ ] Custom scalars implemented and tested
- [ ] Schema versioning strategy documented
- [ ] No breaking changes from existing schema

## 🔍 Frontend Integration Checklist

- [ ] All 11 company tab sections represented in schema
- [ ] Cascading dropdown queries exactly match requirements
- [ ] Real-time validation queries support frontend UX
- [ ] File upload mutation supports company logo upload
- [ ] Professional tax slab management operations complete
- [ ] Error response structure matches frontend expectations
- [ ] Subscription structure supports real-time updates
- [ ] Pagination structure supports frontend data tables

## 🎯 Schema Examples

### Complex Input Type Example
```graphql
input CreateCompanyMasterInput {
  company: CompanyInput!
  statutory: StatutoryInput
  locations: [LocationInput!]
  # ... other sections
}

input CompanyInput {
  companyName: String!
  companyCode: String!
  registrationNumber: String!
  panNumber: String
  gstNumber: String
  email: String!
  phone: String!
  website: String
  address: String!
  countryId: ID!
  stateId: ID!
  cityId: ID!
  pincode: String!
  contactPerson: String
  designation: String
  landlineNo: String
  officeMobile: String
  currency: String!
  remarks: String
}
```

### Response Type Example
```graphql
type CompanyMasterResponse {
  success: Boolean!
  errors: [ValidationError!]
  data: CompanyMaster
}

type ValidationError {
  field: String!
  message: String!
  code: String!
  tabKey: CompanyTabKey
}
```

---

**Created**: 2025-08-31  
**Last Updated**: 2025-08-31  
**Status**: Ready for Assignment  
**Blocked By**: TASK-004 (Service Layer)  
**⚠️ FRONTEND CRITICAL**: This task directly blocks frontend integration