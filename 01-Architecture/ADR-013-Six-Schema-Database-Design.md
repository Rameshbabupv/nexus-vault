# ADR-013: Six-Schema Database Design Pattern

**Status**: ✅ Accepted  
**Date**: 2025-08-31  
**Context**: NEXUS Backend HRMS - Database Architecture  
**Decision Maker**: Technical Lead  
**Model**: Claude Opus 4.1 (claude-opus-4-1-20250805)  

---

## Context

For the NEXUS Backend HRMS monolithic Spring Boot application, we needed to decide on the database schema organization approach. The system needs to manage complex HR data including employees, attendance, leave management, payroll, and system administration within a single PostgreSQL database.

**Options Considered:**
1. **Single Schema Approach**: All tables in the default `public` schema
2. **Table Prefix Approach**: Prefixed table names (e.g., `emp_employees`, `att_records`)
3. **Multiple Schema Approach**: Domain-separated schemas with logical boundaries

**Requirements:**
- Support small-to-medium organizations (up to 500 employees)
- Maintain data consistency with ACID transactions
- Enable clear separation of concerns for development teams
- Provide foundation for potential future microservices migration
- Support granular access control and security
- Facilitate easier maintenance and debugging

---

## Decision

We will implement a **6-schema database design pattern** with the following domain-separated schemas:

```sql
employee_mgmt    → Employee data and organizational structure
attendance_mgmt  → Time tracking and attendance records  
leave_mgmt       → Leave requests, policies, and approvals
payroll_mgmt     → Salary, payroll processing, and tax data
system_mgmt      → Users, roles, and system configuration
audit_mgmt       → Audit trails and change tracking
```

**Architecture Pattern:**
- **Hub-and-spoke model**: `employee_mgmt.employees` as central entity
- **Cross-schema relationships**: All other schemas reference employees
- **Domain-driven boundaries**: Each schema represents a clear business domain
- **Monolithic deployment**: Single application, single database

---

## Rationale

### ✅ **Benefits of 6-Schema Approach**

#### **1. Domain-Driven Design Alignment**
- Clear business domain boundaries following DDD principles
- Logical separation of HR concerns (employee data vs payroll vs attendance)
- Easier to understand and navigate for developers and business users
- Maps directly to Spring Boot package structure

#### **2. Security and Access Control**
- **Granular permissions**: Different user roles access different schemas
- **Role-based schema access**:
  - HR Admin: Full `employee_mgmt`, limited `payroll_mgmt`
  - Payroll Officer: Full `payroll_mgmt`, read-only `employee_mgmt`
  - Managers: Limited `employee_mgmt` for their teams
  - Employees: Read-only access to own data across schemas
- **Database-level security**: Can set PostgreSQL schema-level permissions

#### **3. Development and Maintenance Benefits**
- **Clear ownership**: Different teams can own different schemas
- **Easier debugging**: Know exactly where to look for domain-specific issues
- **Migration management**: Schema-specific database migrations
- **Better tooling**: pgAdmin and IDEs show schemas clearly
- **Organized codebase**: JPA entities, repositories, and services aligned with schemas

#### **4. Future Scalability Path**
- **Microservices migration**: Each schema can become a separate service
- **Performance optimization**: Schema-specific indexing and optimization
- **Selective data archiving**: Archive old payroll data without affecting employee records
- **Service boundaries**: Clear API boundaries already established

#### **5. Operational Advantages**
- **Backup strategies**: Can backup/restore specific business domains
- **Performance tuning**: Domain-specific query optimization
- **Data governance**: Clear data ownership and stewardship
- **Compliance**: Easier to implement data retention policies per domain

### ❌ **Rejected Alternatives**

#### **Single Schema Approach**
```sql
-- All tables in public schema
CREATE TABLE employees (...)
CREATE TABLE departments (...)  
CREATE TABLE attendance_records (...)
-- 40+ tables mixed together
```

**Why rejected:**
- No logical separation of 40+ tables
- Difficult to manage permissions granularly
- Harder to understand data relationships
- No clear migration path to microservices
- Complex debugging and maintenance

#### **Table Prefix Approach**
```sql  
CREATE TABLE emp_employees (...)
CREATE TABLE emp_departments (...)
CREATE TABLE att_records (...)
CREATE TABLE pay_salary_components (...)
```

**Why rejected:**
- Cluttered table names with prefixes
- No database-native namespace separation
- Limited tooling support compared to schemas
- Still lacks clear organizational boundaries
- Prefix management complexity

---

## Implementation Details

### **Schema Organization**
```sql
-- Core Business Schemas
CREATE SCHEMA employee_mgmt;    -- Central employee data
CREATE SCHEMA attendance_mgmt;  -- Time tracking domain
CREATE SCHEMA leave_mgmt;       -- Leave management domain
CREATE SCHEMA payroll_mgmt;     -- Payroll processing domain
CREATE SCHEMA system_mgmt;      -- Security and configuration
CREATE SCHEMA audit_mgmt;       -- Compliance and audit trails
```

### **Cross-Schema Relationships**
```sql
-- Hub-and-spoke model with employees at center
attendance_mgmt.attendance_records → employee_mgmt.employees  
leave_mgmt.leave_requests → employee_mgmt.employees
payroll_mgmt.payroll_records → employee_mgmt.employees
system_mgmt.users → employee_mgmt.employees
```

### **Spring Boot Alignment**
```java
// Package structure mirrors schema organization
com.systech.nexus.employee.entity    → employee_mgmt schema
com.systech.nexus.payroll.entity     → payroll_mgmt schema
com.systech.nexus.attendance.entity  → attendance_mgmt schema
com.systech.nexus.leave.entity       → leave_mgmt schema
```

### **GraphQL Resolver Organization**
```java
// Clear resolver responsibility boundaries
EmployeeResolver → employee_mgmt schema operations
PayrollResolver  → payroll_mgmt schema operations
AttendanceResolver → attendance_mgmt schema operations
LeaveResolver → leave_mgmt schema operations
```

---

## Consequences

### ✅ **Positive Outcomes**

1. **Clear Architectural Boundaries**: Each schema has well-defined responsibilities
2. **Enhanced Security**: Granular access control at schema level
3. **Better Developer Experience**: Clear navigation and understanding
4. **Future-Proof Design**: Easy migration to microservices if needed
5. **Operational Excellence**: Better monitoring, backup, and maintenance
6. **Industry Alignment**: Follows patterns used by SAP, Workday, Oracle HCM

### ⚠️ **Potential Challenges**

1. **Initial Complexity**: More complex than single schema for simple use cases
2. **Cross-Schema Queries**: Need to be mindful of query performance across schemas
3. **Transaction Management**: Ensure proper transaction boundaries across schemas
4. **Learning Curve**: Developers need to understand schema organization

### 🔧 **Mitigation Strategies**

1. **Documentation**: Comprehensive schema documentation and guidelines
2. **Code Generation**: Use schema-aware code generation tools
3. **Query Optimization**: Implement proper indexing and query patterns
4. **Developer Training**: Provide clear guidelines and examples

---

## Compliance and Standards

### **Industry Best Practices**
- Follows **Domain-Driven Design (DDD)** principles
- Aligns with **PostgreSQL schema best practices**
- Consistent with **enterprise HRMS architectures**
- Supports **SOC 2** and **GDPR** compliance requirements

### **Reference Implementations**
- **SAP SuccessFactors**: Module-based data separation
- **Workday**: Domain-specific data organization
- **Oracle HCM Cloud**: Schema-based functional separation

---

## Implementation Status

### **Completed (2025-08-31)**
- ✅ Created all 6 schemas in `nexus_hrms_dev` database
- ✅ Implemented 11 core tables with proper relationships
- ✅ Loaded reference data (roles, permissions, leave types, salary components)
- ✅ Verified cross-schema foreign key relationships
- ✅ Established hub-and-spoke model with employees as central entity

### **Next Steps**
- Create JPA entities mapped to schema-specific tables
- Implement schema-aware Spring Data repositories
- Develop GraphQL resolvers organized by schema domains
- Set up schema-level security policies

---

## Related ADRs

- **ADR-002**: PostgreSQL Database Selection
- **ADR-004**: GraphQL API Design
- **ADR-011**: Security Architecture

---

## Review and Updates

This ADR should be reviewed when:
- Database performance issues arise requiring schema restructuring
- Microservices migration is seriously considered
- Security requirements change significantly
- New major HR domains are added to the system

**Last Reviewed**: 2025-08-31  
**Next Review**: 2026-02-28 (6 months)  

---

**Tags**: #database-architecture #schema-design #domain-driven-design #postgresql #monolithic-architecture #hrms #data-organization

---

*This ADR establishes the foundation for all database development in the NEXUS Backend HRMS system. All database changes should respect these schema boundaries unless superseded by a future ADR.*