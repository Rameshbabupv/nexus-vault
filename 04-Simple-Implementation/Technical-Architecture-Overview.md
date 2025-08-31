# Technical Architecture Overview
## NEXUS Backend HRMS - Monolithic Architecture

**Version**: 1.0  
**Created**: August 31, 2025  
**Model Used**: Claude Opus 4.1 (claude-opus-4-1-20250805)  
**Architecture**: Monolithic Spring Boot  
**Target**: Small-to-Medium Organizations  

---

## 🏗️ Architecture Overview

Simple, practical monolithic architecture designed for easy deployment and maintenance.

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (Web)                       │
│                 (Angular/React)                         │
└─────────────────────┬───────────────────────────────────┘
                      │ HTTP/HTTPS
                      │ GraphQL + REST
┌─────────────────────▼───────────────────────────────────┐
│                NEXUS Backend                            │
│              Spring Boot 3.x                           │
│  ┌─────────────────────────────────────────────────────┐│
│  │            Security Layer                           ││
│  │        JWT + Spring Security                        ││
│  └─────────────────────────────────────────────────────┘│
│  ┌─────────────────────────────────────────────────────┐│
│  │               GraphQL API                           ││
│  │          (Primary Interface)                        ││
│  └─────────────────────────────────────────────────────┘│
│  ┌─────────────────────────────────────────────────────┐│
│  │              Business Logic                         ││
│  │   ┌─────────┬─────────┬─────────┬─────────────┐     ││
│  │   │Employee │Attendance│ Leave   │   Payroll   │     ││
│  │   │ Module  │ Module  │ Module  │   Module    │     ││
│  │   └─────────┴─────────┴─────────┴─────────────┘     ││
│  │   ┌─────────┬─────────────────────────────────┐     ││
│  │   │ Reports │       Admin/User                │     ││
│  │   │ Module  │       Management                │     ││
│  │   └─────────┴─────────────────────────────────┘     ││
│  └─────────────────────────────────────────────────────┘│
│  ┌─────────────────────────────────────────────────────┐│
│  │             Data Access Layer                       ││
│  │          Spring Data JPA                            ││
│  └─────────────────────────────────────────────────────┘│
└─────────────────────┬───────────────────────────────────┘
                      │ JDBC
┌─────────────────────▼───────────────────────────────────┐
│               PostgreSQL Database                       │
│    ┌─────────┬─────────┬─────────┬─────────────────┐    │
│    │Employee │Attendance│ Leave   │     Payroll     │    │
│    │ Schema  │ Schema  │ Schema  │     Schema      │    │
│    └─────────┴─────────┴─────────┴─────────────────┘    │
│    ┌─────────┬─────────────────────────────────────┐    │
│    │ System  │       Audit/Logs                    │    │
│    │ Schema  │       Schema                        │    │
│    └─────────┴─────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────┘
```

---

## 🎯 Key Architectural Decisions

### 1. Monolithic over Microservices
```yaml
Rationale:
  - Simpler deployment and maintenance
  - Lower operational complexity
  - Better performance for small-medium scale
  - Single database simplifies transactions
  - Easier debugging and monitoring

Trade-offs:
  - Less scalable for very large organizations
  - All components share same runtime
  - Single point of failure (mitigated by redundancy)
```

### 2. Single Database Design
```yaml
Benefits:
  - ACID transactions across all modules
  - Simpler data consistency
  - Easier backup and recovery
  - Lower infrastructure costs
  - Simpler development and testing

Structure:
  - Multiple schemas for logical separation
  - Shared reference data (users, roles)
  - Proper foreign key relationships
  - Optimized for reporting queries
```

### 3. GraphQL-First API
```yaml
Why GraphQL:
  - Fewer endpoints to maintain
  - Client-driven data fetching
  - Strong typing and validation
  - Built-in documentation
  - Excellent for varied frontend needs

Fallback REST:
  - File uploads/downloads
  - Webhook endpoints
  - Health checks
  - Integration endpoints
```

---

## 📦 Application Structure

### Spring Boot Package Organization
```
com.systech.nexus/
├── NexusApplication.java
├── config/
│   ├── SecurityConfig.java
│   ├── GraphQLConfig.java
│   ├── DatabaseConfig.java
│   └── CacheConfig.java
├── security/
│   ├── JwtAuthenticationFilter.java
│   ├── JwtTokenProvider.java
│   └── UserDetailsServiceImpl.java
├── graphql/
│   ├── resolver/
│   │   ├── EmployeeResolver.java
│   │   ├── AttendanceResolver.java
│   │   ├── LeaveResolver.java
│   │   └── PayrollResolver.java
│   └── scalar/
│       └── CustomScalars.java
├── module/
│   ├── employee/
│   │   ├── entity/Employee.java
│   │   ├── repository/EmployeeRepository.java
│   │   ├── service/EmployeeService.java
│   │   └── dto/EmployeeDto.java
│   ├── attendance/
│   │   ├── entity/AttendanceRecord.java
│   │   ├── repository/AttendanceRepository.java
│   │   ├── service/AttendanceService.java
│   │   └── dto/AttendanceDto.java
│   ├── leave/
│   ├── payroll/
│   ├── reports/
│   └── admin/
├── common/
│   ├── entity/BaseEntity.java
│   ├── exception/GlobalExceptionHandler.java
│   ├── util/DateTimeUtil.java
│   └── validation/
└── rest/
    ├── FileController.java
    └── HealthController.java
```

---

## 🔐 Security Architecture

### Authentication & Authorization
```yaml
Authentication:
  Method: JWT (JSON Web Tokens)
  Provider: Spring Security
  Token Expiry: 8 hours
  Refresh Token: 30 days

Authorization:
  Model: Role-Based Access Control (RBAC)
  Roles: EMPLOYEE, MANAGER, HR_ADMIN, SYSTEM_ADMIN
  Method: Method-level @PreAuthorize annotations
  
Security Features:
  - Password encryption (BCrypt)
  - CORS configuration
  - CSRF protection (stateless)
  - Request rate limiting
  - Input validation and sanitization
```

### Data Security
```yaml
Database Security:
  - Connection encryption (SSL)
  - Prepared statements (SQL injection prevention)
  - Database user with minimal privileges
  - Regular backup encryption

Application Security:
  - HTTPS only in production
  - Sensitive data masking in logs
  - Environment-specific configurations
  - Security headers (HSTS, CSP, etc.)
```

---

## 💾 Database Design

### Schema Organization
```sql
-- Main Schemas
CREATE SCHEMA employee_mgmt;    -- Employee data and org structure
CREATE SCHEMA attendance_mgmt;  -- Time tracking and schedules  
CREATE SCHEMA leave_mgmt;       -- Leave requests and policies
CREATE SCHEMA payroll_mgmt;     -- Salary and payroll data
CREATE SCHEMA system_mgmt;      -- Users, roles, system config
CREATE SCHEMA audit_mgmt;       -- Audit logs and tracking

-- Example Core Tables
CREATE TABLE employee_mgmt.employees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_code VARCHAR(20) UNIQUE NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    department_id UUID REFERENCES employee_mgmt.departments(id),
    status VARCHAR(20) DEFAULT 'ACTIVE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE system_mgmt.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    employee_id UUID REFERENCES employee_mgmt.employees(id),
    role VARCHAR(20) NOT NULL,
    is_active BOOLEAN DEFAULT true,
    last_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Data Relationships
```yaml
Core Relationships:
  - Employee -> Department (Many-to-One)
  - Employee -> User (One-to-One)
  - Employee -> AttendanceRecord (One-to-Many)
  - Employee -> LeaveRequest (One-to-Many)
  - Employee -> PayrollRecord (One-to-Many)
  - Manager -> Employee (One-to-Many via manager_id)

Cross-Schema References:
  - All tables reference employee_mgmt.employees
  - User management in system_mgmt schema
  - Audit trails reference original records
```

---

## 🌐 API Design

### GraphQL Schema Structure
```graphql
# Core Types
type Employee {
    id: ID!
    employeeCode: String!
    firstName: String!
    lastName: String!
    email: String!
    department: Department
    position: Position
    manager: Employee
    attendanceRecords(dateRange: DateRangeInput): [AttendanceRecord!]!
    leaveRequests: [LeaveRequest!]!
}

type AttendanceRecord {
    id: ID!
    employee: Employee!
    date: Date!
    checkIn: DateTime
    checkOut: DateTime
    totalHours: Float
    status: AttendanceStatus!
}

# Query Operations
type Query {
    # Employee queries
    employee(id: ID!): Employee
    employees(filter: EmployeeFilter, pagination: Pagination): EmployeeConnection
    
    # Attendance queries  
    attendanceRecord(id: ID!): AttendanceRecord
    attendanceRecords(employeeId: ID!, dateRange: DateRangeInput): [AttendanceRecord!]!
    
    # Leave queries
    leaveRequest(id: ID!): LeaveRequest
    leaveRequests(employeeId: ID, status: LeaveStatus): [LeaveRequest!]!
    
    # Reports
    employeeReport(filter: ReportFilter): EmployeeReport
    attendanceReport(employeeId: ID, dateRange: DateRangeInput): AttendanceReport
}

# Mutation Operations
type Mutation {
    # Employee operations
    createEmployee(input: CreateEmployeeInput!): Employee!
    updateEmployee(id: ID!, input: UpdateEmployeeInput!): Employee!
    
    # Attendance operations
    clockIn(employeeId: ID!): AttendanceRecord!
    clockOut(employeeId: ID!): AttendanceRecord!
    
    # Leave operations
    createLeaveRequest(input: CreateLeaveRequestInput!): LeaveRequest!
    approveLeaveRequest(id: ID!, comment: String): LeaveRequest!
    rejectLeaveRequest(id: ID!, comment: String!): LeaveRequest!
}
```

### REST Endpoints (Minimal)
```yaml
Health & Monitoring:
  GET  /health          # Application health check
  GET  /info            # Application information
  GET  /metrics         # Basic metrics

File Operations:
  POST /api/files/upload     # File upload
  GET  /api/files/{id}       # File download
  
Authentication:
  POST /api/auth/login       # User login
  POST /api/auth/refresh     # Token refresh
  POST /api/auth/logout      # User logout
```

---

## 🚀 Performance Considerations

### Database Optimization
```yaml
Indexing Strategy:
  - Primary keys (UUID) with proper indexing
  - Foreign key indexes for joins
  - Composite indexes for common queries
  - Full-text search indexes where needed

Connection Pooling:
  - HikariCP connection pool
  - Initial pool size: 5 connections
  - Maximum pool size: 20 connections
  - Connection timeout: 30 seconds

Query Optimization:
  - JPA query optimization
  - Lazy loading for associations
  - Pagination for large datasets
  - GraphQL DataLoader for N+1 prevention
```

### Application Performance
```yaml
Caching Strategy:
  - Spring Cache abstraction
  - Caffeine for in-memory caching
  - Cache employees and reference data
  - TTL: 15 minutes for reference data

JVM Tuning:
  - Initial heap: 512MB
  - Maximum heap: 2GB
  - G1GC garbage collector
  - JVM monitoring enabled
```

---

## 📊 Monitoring & Observability

### Built-in Monitoring
```yaml
Spring Boot Actuator:
  - Health checks (/actuator/health)
  - Metrics endpoint (/actuator/metrics)
  - Info endpoint (/actuator/info)
  - Environment details (/actuator/env)

Application Metrics:
  - GraphQL query performance
  - Database connection pool stats
  - JVM memory and CPU usage
  - Custom business metrics

Logging:
  - Structured JSON logging
  - Different levels per environment
  - Request/response logging
  - Error tracking and alerting
```

### External Monitoring (Optional)
```yaml
Basic Monitoring:
  - Prometheus metrics export
  - Grafana dashboards
  - Log aggregation (ELK stack)
  - Alerting rules for critical events
```

---

## 🐳 Deployment Architecture

### Podman Container Setup
```yaml
Application Container:
  Base Image: eclipse-temurin:17-jre-alpine
  Port Exposure: 8080
  Resource Limits: 2GB RAM, 1 CPU
  Health Check: Spring Actuator endpoint

Database Container:
  Image: postgres:15-alpine
  Port: 5432
  Volumes: Persistent data storage
  Environment: Configured via .env file

Container Network:
  - Custom bridge network
  - Container-to-container communication
  - External access via port mapping
```

### Environment Configuration
```yaml
Development:
  - Local Podman containers
  - H2 database (optional)
  - Hot reload enabled
  - Debug logging

Staging:
  - Podman containers
  - PostgreSQL container
  - Production-like configuration
  - Performance monitoring

Production:
  - Podman containers
  - External PostgreSQL (recommended)
  - SSL certificates
  - Backup and monitoring
```

---

## 🔄 Development Workflow

### TDD Workflow Integration
```yaml
Test-First Development:
  1. Write failing test
  2. Implement minimal code to pass
  3. Refactor and optimize
  4. Repeat for each feature

Testing Layers:
  - Unit Tests: Business logic testing
  - Integration Tests: Database and API testing  
  - Contract Tests: GraphQL schema validation
  - E2E Tests: Complete workflow testing
```

### Build & Deploy Process
```yaml
Local Development:
  1. Run tests (maven test)
  2. Build application (maven package)
  3. Start containers (podman-compose up)
  4. Run integration tests

Production Deploy:
  1. CI/CD pipeline runs all tests
  2. Build container image
  3. Push to container registry
  4. Deploy to production environment
  5. Run smoke tests
```

---

## 📈 Scalability Considerations

### Current Architecture Limits
```yaml
Recommended Limits:
  - Employees: Up to 500
  - Concurrent Users: Up to 100
  - Database Size: Up to 10GB
  - Request Rate: 1000 requests/minute

Performance Targets:
  - Response Time: <500ms (95th percentile)
  - Availability: 99% uptime
  - Data Consistency: ACID compliance
```

### Migration Path to Microservices
```yaml
When to Consider:
  - >500 employees
  - >100 concurrent users
  - Multiple organizations
  - Advanced integration needs

Migration Strategy:
  - Extract modules to separate services
  - Implement API gateway
  - Migrate to event-driven architecture
  - Use enterprise documentation as guide
```

---

## 🎯 Success Metrics

### Technical Metrics
- Response time <500ms for 95% of requests
- Test coverage >80%
- Zero critical security vulnerabilities
- Deployment time <10 minutes

### Business Metrics
- Employee self-service adoption >90%
- Manager approval workflow usage >80%
- HR admin productivity improvement >25%
- System downtime <1% per month

---

**Next Document**: [Database Schema Design](./Database-Schema-Design.md)

**Tags**: #technical-architecture #monolithic #spring-boot #postgresql #graphql #simple-implementation