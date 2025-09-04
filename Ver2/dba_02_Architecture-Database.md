# NEXUS Backend V2 - Database Architecture

> **Document**: Database Architecture Design for DBA Team  
> **Version**: 2.0.0  
> **Last Updated**: 2025-01-04  
> **Status**: Draft

## 🗄️ Database Architecture Overview

### Database Technology Stack

| Component | Technology | Version | Purpose |
|-----------|------------|---------|---------|
| Primary Database | PostgreSQL | 15+ | Main data storage |
| Cache | Redis | 7+ | Session & cache storage |
| Migration Tool | Flyway | 9+ | Schema versioning |
| Connection Pool | HikariCP | 5+ | Connection management |
| Monitoring | pgAdmin | 4+ | Database administration |

### Schema Organization Strategy

```sql
-- Database: nexus_hrms

-- Schema Separation by Business Domain
┌─────────────┬──────────────────────────────────────┬─────────────┐
│ Schema      │ Purpose                              │ Owner       │
├─────────────┼──────────────────────────────────────┼─────────────┤
│ system      │ Users, roles, permissions           │ DBA Team    │
│ masters     │ Company, reference data             │ DBA Team    │
│ employee    │ Employee information                │ DBA Team    │
│ attendance  │ Time tracking, shifts               │ DBA Team    │
│ leave       │ Leave management                    │ DBA Team    │
│ payroll     │ Salary, payslips                   │ DBA Team    │
│ audit       │ Audit trails, change logs          │ DBA Team    │
└─────────────┴──────────────────────────────────────┴─────────────┘
```

## 📊 Entity Relationship Architecture

```mermaid
erDiagram
    %% System Schema - Core Authentication
    USER ||--o{ USER_ROLE : has
    USER_ROLE }o--|| ROLE : references
    ROLE ||--o{ ROLE_PERMISSION : has
    ROLE_PERMISSION }o--|| PERMISSION : references
    
    %% Employee Schema - HR Core
    USER ||--o| EMPLOYEE : represents
    EMPLOYEE }o--|| COMPANY : works_for
    EMPLOYEE }o--|| DEPARTMENT : belongs_to
    EMPLOYEE }o--|| POSITION : holds
    EMPLOYEE }o--o| EMPLOYEE : reports_to
    
    %% Masters Schema - Reference Data
    COMPANY }o--|| COUNTRY : located_in
    COMPANY }o--|| CURRENCY : uses
    DEPARTMENT }o--|| COMPANY : part_of
    POSITION }o--|| DEPARTMENT : within
    
    %% Attendance Schema - Time Tracking
    EMPLOYEE ||--o{ ATTENDANCE_LOG : records
    ATTENDANCE_LOG }o--|| SHIFT : during
    SHIFT }o--|| COMPANY : defined_by
    
    %% Leave Schema - Leave Management
    EMPLOYEE ||--o{ LEAVE_REQUEST : submits
    LEAVE_REQUEST }o--|| LEAVE_TYPE : of_type
    EMPLOYEE ||--o{ LEAVE_BALANCE : has
    LEAVE_BALANCE }o--|| LEAVE_TYPE : for_type
    
    %% Payroll Schema - Compensation
    EMPLOYEE ||--|| SALARY : earns
    EMPLOYEE ||--o{ PAYSLIP : receives
    PAYSLIP }o--|| PAYROLL_RUN : part_of
    SALARY ||--o{ SALARY_COMPONENT : includes
    
    %% Audit Schema - Change Tracking
    USER ||--o{ AUDIT_LOG : generates
    EMPLOYEE ||--o{ AUDIT_LOG : tracked_in
```

## 🔧 Database Performance Architecture

### Indexing Strategy

```sql
-- High-Performance Index Design

-- User Authentication (Critical Path)
CREATE INDEX CONCURRENTLY idx_users_username_hash 
    ON system.users USING hash(username);
CREATE INDEX CONCURRENTLY idx_users_email_hash 
    ON system.users USING hash(email);
CREATE INDEX CONCURRENTLY idx_users_status_active 
    ON system.users(status) WHERE status = 'ACTIVE';

-- Employee Queries (Heavy Read)
CREATE INDEX CONCURRENTLY idx_employees_company_dept 
    ON employee.employees(company_id, department_id) 
    WHERE status = 'ACTIVE';
CREATE INDEX CONCURRENTLY idx_employees_full_name 
    ON employee.employees USING gin(to_tsvector('english', first_name || ' ' || last_name));

-- Attendance Performance (High Volume)
CREATE INDEX CONCURRENTLY idx_attendance_employee_date 
    ON attendance.daily_logs(employee_id, attendance_date DESC);
CREATE INDEX CONCURRENTLY idx_attendance_company_date 
    ON attendance.daily_logs(company_id, attendance_date) 
    WHERE attendance_date >= CURRENT_DATE - INTERVAL '90 days';

-- Payroll Processing (Complex Joins)
CREATE INDEX CONCURRENTLY idx_payslip_employee_period 
    ON payroll.payslips(employee_id, pay_period_start, pay_period_end);
CREATE INDEX CONCURRENTLY idx_salary_components_employee 
    ON payroll.salary_components(employee_id, effective_date DESC);
```

### Partitioning Strategy

```sql
-- Time-Based Partitioning for High-Volume Tables

-- Attendance Logs - Monthly Partitions
CREATE TABLE attendance.daily_logs (
    id UUID DEFAULT gen_random_uuid(),
    employee_id UUID NOT NULL,
    company_id UUID NOT NULL,
    attendance_date DATE NOT NULL,
    -- ... other columns
    PRIMARY KEY (id, attendance_date)
) PARTITION BY RANGE (attendance_date);

-- Create 12 months of partitions
CREATE TABLE attendance.daily_logs_y2025m01 PARTITION OF attendance.daily_logs
    FOR VALUES FROM ('2025-01-01') TO ('2025-02-01');
CREATE TABLE attendance.daily_logs_y2025m02 PARTITION OF attendance.daily_logs
    FOR VALUES FROM ('2025-02-01') TO ('2025-03-01');
-- ... continue for all months

-- Audit Logs - Quarterly Partitions
CREATE TABLE audit.audit_logs (
    id UUID DEFAULT gen_random_uuid(),
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    -- ... other columns
    PRIMARY KEY (id, created_at)
) PARTITION BY RANGE (created_at);
```

## 🔒 Database Security Architecture

### Row-Level Security (RLS)

```sql
-- Enable RLS for multi-tenant data isolation
ALTER TABLE employee.employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance.daily_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE payroll.payslips ENABLE ROW LEVEL SECURITY;

-- Company-based isolation policies
CREATE POLICY employee_company_isolation ON employee.employees
    FOR ALL TO application_user
    USING (company_id = current_setting('app.current_company_id')::UUID);

CREATE POLICY attendance_company_isolation ON attendance.daily_logs
    FOR ALL TO application_user
    USING (company_id = current_setting('app.current_company_id')::UUID);

-- Role-based access policies
CREATE POLICY hr_admin_full_access ON employee.employees
    FOR ALL TO hr_admin_role
    USING (TRUE);

CREATE POLICY employee_self_access ON employee.employees
    FOR SELECT TO employee_role
    USING (user_id = current_setting('app.current_user_id')::UUID);
```

### Encryption at Rest

```sql
-- Sensitive Data Encryption
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Encrypt PII fields
ALTER TABLE employee.employees 
ADD COLUMN encrypted_ssn BYTEA,
ADD COLUMN encrypted_bank_account BYTEA;

-- Encryption functions
CREATE OR REPLACE FUNCTION encrypt_pii(data TEXT, key TEXT)
RETURNS BYTEA AS $$
BEGIN
    RETURN pgp_sym_encrypt(data, key);
END;
$$ LANGUAGE plpgsql;
```

## 📈 Database Monitoring Architecture

### Performance Monitoring

```sql
-- Custom monitoring views for DBA team

-- Connection monitoring
CREATE VIEW system.connection_stats AS
SELECT 
    datname,
    usename,
    client_addr,
    state,
    COUNT(*) as connection_count,
    AVG(EXTRACT(EPOCH FROM (now() - query_start))) as avg_query_time
FROM pg_stat_activity 
WHERE state IS NOT NULL
GROUP BY datname, usename, client_addr, state;

-- Query performance monitoring
CREATE VIEW system.slow_queries AS
SELECT 
    query,
    calls,
    total_time,
    mean_time,
    stddev_time,
    rows,
    100.0 * shared_blks_hit / nullif(shared_blks_hit + shared_blks_read, 0) AS hit_percent
FROM pg_stat_statements 
WHERE mean_time > 100  -- Queries taking more than 100ms on average
ORDER BY total_time DESC;

-- Table size monitoring
CREATE VIEW system.table_sizes AS
SELECT 
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size,
    pg_total_relation_size(schemaname||'.'||tablename) as size_bytes
FROM pg_tables 
WHERE schemaname IN ('system', 'masters', 'employee', 'attendance', 'leave', 'payroll')
ORDER BY size_bytes DESC;
```

## 🚀 Database Scaling Architecture

### Read Replicas Configuration

```sql
-- Primary database configuration for replication
-- postgresql.conf settings:
-- wal_level = replica
-- max_wal_senders = 3
-- max_replication_slots = 3
-- hot_standby = on

-- Read replica setup
CREATE USER replication_user WITH REPLICATION ENCRYPTED PASSWORD 'secure_password';

-- pg_hba.conf entry:
-- host replication replication_user replica_ip/32 md5
```

### Connection Pooling Strategy

```yaml
# HikariCP Configuration for High Performance
spring:
  datasource:
    hikari:
      # Connection Pool Settings
      maximum-pool-size: 20
      minimum-idle: 5
      connection-timeout: 30000
      idle-timeout: 600000
      max-lifetime: 1800000
      
      # Performance Settings
      leak-detection-threshold: 60000
      register-mbeans: true
      
      # Database-specific settings
      data-source-properties:
        cachePrepStmts: true
        prepStmtCacheSize: 250
        prepStmtCacheSqlLimit: 2048
        useServerPrepStmts: true
        useLocalSessionState: true
        rewriteBatchedStatements: true
        cacheResultSetMetadata: true
        cacheServerConfiguration: true
        elideSetAutoCommits: true
        maintainTimeStats: false
```

## 🔄 Database Migration Architecture

### Flyway Migration Strategy

```sql
-- Migration naming convention: V{version}__{description}.sql
-- V2.0.0__create_base_schemas.sql
-- V2.0.1__create_system_tables.sql
-- V2.0.2__create_masters_tables.sql
-- V2.1.0__add_employee_module.sql

-- Example migration with rollback considerations
-- V2.0.1__create_system_tables.sql
CREATE SCHEMA IF NOT EXISTS system;

CREATE TABLE system.users (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING_ACTIVATION',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    version BIGINT DEFAULT 0
);

-- Add indexes
CREATE INDEX idx_users_username ON system.users(username);
CREATE INDEX idx_users_email ON system.users(email);
CREATE INDEX idx_users_status ON system.users(status);

-- Add comments for documentation
COMMENT ON TABLE system.users IS 'System users for authentication and authorization';
COMMENT ON COLUMN system.users.id IS 'Unique identifier using UUID v4';
COMMENT ON COLUMN system.users.version IS 'Optimistic locking version field';
```

## 📋 DBA Team Responsibilities

### Daily Operations
- Monitor database performance and query optimization
- Manage backup and recovery procedures
- Apply security patches and updates
- Review and optimize slow queries
- Monitor disk space and connection usage

### Weekly Tasks
- Review migration scripts from SpringBoot team
- Analyze database growth trends
- Optimize indexes based on query patterns
- Review and update monitoring alerts
- Coordinate with SpringBoot team on schema changes

### Monthly Activities
- Performance tuning and optimization
- Capacity planning and scaling decisions
- Security audit and compliance review
- Backup and recovery testing
- Documentation updates

---

**Next Steps for DBA Team:**
1. Set up PostgreSQL 15 environment with recommended configuration
2. Implement monitoring and alerting systems
3. Create initial schema structure following this architecture
4. Coordinate with SpringBoot team on JPA entity mappings
5. Establish backup and recovery procedures

**Related Documents:**
- `dba_Database-Design.md` - Detailed table structures and relationships
- `dba_Migration-Data.md` - Data migration strategies and scripts
- `dba_Deployment-Database.md` - Database deployment and operations guide