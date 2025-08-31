---
tags: backend, integration, graphql, spring-boot
created: 2025-08-27
updated: 2025-08-27
status: specification-complete
priority: high
---

# Backend Integration Specification

*Imported from [[../../docs/BACKEND_INTEGRATION_SPEC.md|BACKEND_INTEGRATION_SPEC.md]]*

## 📋 Overview

**Project**: Nexus HRMS - Masters Module Backend Integration  
**Frontend Architecture**: Module Federation with React Context API  
**Backend Requirements**: Spring Boot + GraphQL + Database  
**Communication Protocol**: GraphQL over HTTP  

---

## 🏗️ Frontend Architecture Context

### Current Implementation
- **Shell Application**: Port 3000 (Navigation orchestration)
- **Masters Module**: Port 3002 (Company Master micro-frontend)  
- **State Management**: [[React Context API Standard]]
- **UI Framework**: Material-UI v5.18.0
- **Module Federation**: [[Module Federation Architecture]]

### Masters Module Structure
```
Masters Module (Port 3002)
├── Company Master (11 tabs)
│   ├── Company Info ✅
│   ├── Statutory Info ⏳ 
│   ├── Locations ⏳
│   ├── General Settings ⏳
│   ├── Attendance Settings ⏳
│   ├── Incentives ⏳
│   ├── Bank Details ⏳
│   ├── HR Year ⏳
│   ├── Symbolic Codes ⏳
│   ├── Professional Tax ⏳
│   └── Print Configuration ⏳
├── Employee Master (Future)
└── Department Master (Future)
```

---

## 🎯 Backend Technology Stack

### Required Technologies
```yaml
Framework: Spring Boot 3.x
Language: Java 17+
Database: PostgreSQL 15+ (recommended) or MySQL 8+
API: GraphQL (Spring GraphQL)
Authentication: Spring Security
Testing: JUnit 5 + TestContainers
Build: Maven/Gradle
```

### Key Dependencies
- Spring Boot Starter GraphQL
- Spring Data JPA
- PostgreSQL/MySQL Driver
- Spring Boot Validation
- Spring Boot Security
- Liquibase (database migrations)

---

## 🗄️ Database Schema

### Core Tables Required

#### 1. companies
**Purpose**: Main company information
```sql
CREATE TABLE companies (
    id UUID PRIMARY KEY,
    company_name VARCHAR(255) NOT NULL UNIQUE,
    address_line1 VARCHAR(255) NOT NULL,
    address_line2 VARCHAR(255),
    country VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    city VARCHAR(100) NOT NULL,
    pincode VARCHAR(20) NOT NULL,
    email_id VARCHAR(255) NOT NULL,
    website VARCHAR(255),
    contact_person VARCHAR(255) NOT NULL,
    designation VARCHAR(255) NOT NULL,
    landline_no VARCHAR(20),
    office_mobile VARCHAR(20),
    currency VARCHAR(10) NOT NULL,
    remarks TEXT,
    logo_path VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### 2. company_statutory_info
**Purpose**: PF, ESI, tax information
```sql
CREATE TABLE company_statutory_info (
    id UUID PRIMARY KEY,
    company_id UUID NOT NULL,
    cin_no VARCHAR(50),
    lin_no VARCHAR(50),
    tan_no VARCHAR(50),
    pan_no VARCHAR(50),
    service_age INTEGER,
    indian_factories_act BOOLEAN DEFAULT FALSE,
    enable_pf BOOLEAN DEFAULT FALSE,
    enable_esi BOOLEAN DEFAULT FALSE,
    pf_effective_from DATE,
    esi_effective_from DATE,
    pf_employee_contribution DECIMAL(5,2),
    esi_employee_contribution DECIMAL(5,2),
    pf_employer_contribution DECIMAL(5,2),
    employee_pension_contribution DECIMAL(5,2),
    esi_employer_contribution DECIMAL(5,2),
    pf_ceiling_amount DECIMAL(10,2),
    esi_ceiling_amount DECIMAL(10,2),
    pf_registration_code VARCHAR(50),
    esi_registration_code VARCHAR(50),
    FOREIGN KEY (company_id) REFERENCES companies(id)
);
```

*[Additional 10 tables documented in full specification]*

---

## 🌐 GraphQL API Design

### Query Operations

#### Get Company Master Data
```graphql
type Query {
  # Get single company with all details
  company(id: ID!): CompanyMaster
  
  # Get list of companies (basic info)
  companies(
    limit: Int = 10
    offset: Int = 0
    search: String
  ): CompanyConnection
  
  # Master data for dropdowns
  countries: [Country!]!
  states(countryId: ID!): [State!]!
  cities(stateId: ID!): [City!]!
}
```

#### GraphQL Types
```graphql
type CompanyMaster {
  id: ID!
  company: CompanyInfo!
  statutory: StatutoryInfo
  locations: [LocationInfo!]!
  general: GeneralSettings
  attendance: AttendanceSettings
  incentives: IncentiveSettings
  bank: [BankInfo!]!
  hrYear: HRYearSettings
  symbolic: SymbolicSettings
  professionalTax: ProfessionalTaxConfig
  printConfiguration: PrintConfiguration
  createdAt: String!
  updatedAt: String!
}

type CompanyInfo {
  companyName: String!
  addressLine1: String!
  addressLine2: String
  country: String!
  state: String!
  city: String!
  pincode: String!
  emailId: String!
  website: String
  contactPerson: String!
  designation: String!
  landlineNo: String
  officeMobile: String
  currency: String!
  remarks: String
  logo: String
}
```

### Mutation Operations

#### Create/Update Company
```graphql
type Mutation {
  # Create new company master
  createCompany(input: CompanyMasterInput!): CompanyMaster!
  
  # Update existing company
  updateCompany(
    id: ID!
    input: CompanyMasterInput!
  ): CompanyMaster!
  
  # Delete company (soft delete)
  deleteCompany(id: ID!): Boolean!
}

input CompanyMasterInput {
  company: CompanyInfoInput!
  statutory: StatutoryInfoInput
  locations: [LocationInfoInput!]
  general: GeneralSettingsInput
  attendance: AttendanceSettingsInput
  incentives: IncentiveSettingsInput
  bank: [BankInfoInput!]
  hrYear: HRYearSettingsInput
  symbolic: SymbolicSettingsInput
  professionalTax: ProfessionalTaxConfigInput
  printConfiguration: PrintConfigurationInput
}
```

---

## 🔧 Implementation Architecture

### Spring Boot Structure
```
src/main/java/com/nexus/hrms/
├── config/
│   ├── GraphQLConfig.java
│   ├── DatabaseConfig.java
│   └── SecurityConfig.java
├── controller/
│   └── graphql/
│       ├── CompanyQueryResolver.java
│       └── CompanyMutationResolver.java
├── service/
│   ├── CompanyService.java
│   └── MasterDataService.java
├── repository/
│   ├── CompanyRepository.java
│   └── StatutoryInfoRepository.java
├── entity/
│   ├── Company.java
│   └── StatutoryInfo.java
├── dto/
│   ├── CompanyMasterDTO.java
│   └── CompanyInfoDTO.java
└── exception/
    ├── GlobalExceptionHandler.java
    └── BusinessValidationException.java
```

### Service Layer Example
```java
@Service
@Transactional
public class CompanyService {
    
    @Autowired
    private CompanyRepository companyRepository;
    
    public CompanyMaster createCompany(CompanyMasterInput input) {
        // Validation
        validateCompanyData(input);
        
        // Business logic
        Company company = convertToEntity(input);
        
        // Save and return
        Company saved = companyRepository.save(company);
        return convertToDTO(saved);
    }
    
    public CompanyMaster getCompany(String id) {
        return companyRepository.findById(UUID.fromString(id))
            .map(this::convertToDTO)
            .orElseThrow(() -> new EntityNotFoundException("Company not found"));
    }
    
    private void validateCompanyData(CompanyMasterInput input) {
        // Business validation rules
        if (companyRepository.existsByCompanyName(input.getCompany().getCompanyName())) {
            throw new BusinessValidationException("Company name already exists");
        }
        // Additional validations...
    }
}
```

---

## ⚡ Development Timeline

### Phase 1: Foundation (Week 1-2)
- [ ] Database setup and schema creation
- [ ] Spring Boot project structure
- [ ] Basic GraphQL configuration
- [ ] Entity models and repositories

### Phase 2: Core API (Week 3-4)  
- [ ] GraphQL schema implementation
- [ ] Query and mutation resolvers
- [ ] Service layer business logic
- [ ] Data validation and error handling

### Phase 3: Integration (Week 5-6)
- [ ] Frontend integration testing
- [ ] API documentation
- [ ] Performance optimization
- [ ] Security implementation

### Phase 4: Production Ready (Week 6-7)
- [ ] Comprehensive testing
- [ ] Error handling refinement
- [ ] Performance benchmarking
- [ ] Deployment preparation

---

## 🧪 Testing Strategy

### Unit Testing
- Service layer business logic
- Repository layer data operations  
- GraphQL resolver functions
- Validation logic

### Integration Testing
- Database operations
- GraphQL API endpoints
- Cross-module data relationships
- Error scenarios

### Performance Testing
- Query response times (< 200ms target)
- Mutation performance (< 500ms target)
- Concurrent user load testing
- Database optimization validation

---

## 🔗 References

### Internal Documentation
- [[Backend Task List]]
- [[Company Master Data Types]]
- [[Module Federation Architecture]]
- [[React Context API Standard]]

### External Resources
- [Spring GraphQL Documentation](https://spring.io/projects/spring-graphql)
- [GraphQL Best Practices](https://graphql.org/learn/best-practices/)
- [Spring Data JPA Reference](https://spring.io/projects/spring-data-jpa)

### Frontend Integration
- [[Frontend Type Definitions]]
- [[API Client Configuration]]
- [[Error Handling Patterns]]

---

**Status**: ✅ Specification Complete - Ready for Backend Development  
**Next Step**: Backend team to begin Phase 1 implementation  
**Contact**: Technical Lead for questions and clarifications

*Full specification available at: [[../../docs/BACKEND_INTEGRATION_SPEC.md]]*