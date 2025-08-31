# Database Testing Procedures - NEXUS Backend

**Document Version**: 1.0  
**Created**: 2025-08-31  
**Target Audience**: QA Engineers & Database Testers  
**Prerequisites**: [QA Environment Setup Guide](QA-Environment-Setup-Guide.md) completed  

---

## 🎯 Overview

This guide provides comprehensive procedures for database testing, backup/restore operations, and test data management for the NEXUS Backend HRMS application using PostgreSQL.

**Database System**: PostgreSQL 16  
**Development Database**: `nexus_hrms_dev`  
**Test Database**: `nexus_hrms_test`  

---

## 🏗️ Database Schema Overview

### NEXUS Database Architecture
The NEXUS system uses 6 logical schemas in PostgreSQL:

| Schema | Purpose | Key Tables |
|--------|---------|------------|
| **employee_mgmt** | Employee data | employees, departments, positions |
| **attendance_mgmt** | Time tracking | attendance_records, shifts, overtime |
| **leave_mgmt** | Leave management | leave_requests, leave_types, balances |
| **payroll_mgmt** | Payroll processing | salary_components, payslips, tax_data |
| **system_mgmt** | User management | users, roles, permissions |
| **audit_mgmt** | Audit trails | audit_logs, change_tracking |

### Core Tables Structure
```sql
-- Key tables for testing
SELECT 
    table_name,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_schema = 'public' 
  AND table_name IN ('employees', 'departments', 'users', 'leave_requests')
ORDER BY table_name, ordinal_position;
```

---

## 💾 Database Backup Procedures

### Creating Full Database Backup
```bash
#!/bin/bash
# Full database backup script

# Variables
BACKUP_DIR="$HOME/nexus-backups"
DATE_STAMP=$(date +%Y%m%d_%H%M%S)
DB_HOST="localhost"
DB_PORT="5432"
DB_USER="admin"

# Create backup directory
mkdir -p $BACKUP_DIR

# Backup development database
echo "Creating backup of nexus_hrms_dev..."
podman exec pgdb pg_dump \
    -h localhost \
    -p 5432 \
    -U admin \
    -d nexus_hrms_dev \
    --no-password \
    --verbose \
    --format=custom \
    --file=/tmp/nexus_dev_$DATE_STAMP.backup

# Copy backup from container to host
podman cp pgdb:/tmp/nexus_dev_$DATE_STAMP.backup $BACKUP_DIR/

echo "Backup completed: $BACKUP_DIR/nexus_dev_$DATE_STAMP.backup"
```

### Creating Schema-Only Backup
```bash
# Backup only database structure (no data)
podman exec pgdb pg_dump \
    -U admin \
    -d nexus_hrms_dev \
    --schema-only \
    --verbose \
    > $HOME/nexus-backups/schema_only_$(date +%Y%m%d).sql
```

### Creating Data-Only Backup
```bash
# Backup only data (no structure)
podman exec pgdb pg_dump \
    -U admin \
    -d nexus_hrms_dev \
    --data-only \
    --verbose \
    > $HOME/nexus-backups/data_only_$(date +%Y%m%d).sql
```

### Creating Selective Table Backup
```bash
# Backup specific tables
podman exec pgdb pg_dump \
    -U admin \
    -d nexus_hrms_dev \
    --table=employees \
    --table=departments \
    --table=users \
    > $HOME/nexus-backups/core_tables_$(date +%Y%m%d).sql
```

---

## 🔄 Database Restore Procedures

### Full Database Restore
```bash
#!/bin/bash
# Full database restore script

BACKUP_FILE="$1"
NEW_DB_NAME="${2:-nexus_hrms_test_restored}"

if [ -z "$BACKUP_FILE" ]; then
    echo "Usage: $0 <backup_file> [new_database_name]"
    exit 1
fi

echo "Restoring from: $BACKUP_FILE"
echo "Target database: $NEW_DB_NAME"

# Create new database
podman exec pgdb psql -U admin -d postgres -c "DROP DATABASE IF EXISTS $NEW_DB_NAME;"
podman exec pgdb psql -U admin -d postgres -c "CREATE DATABASE $NEW_DB_NAME OWNER admin;"

# Copy backup file to container
podman cp "$BACKUP_FILE" pgdb:/tmp/restore_backup.backup

# Restore database
podman exec pgdb pg_restore \
    -U admin \
    -d $NEW_DB_NAME \
    --verbose \
    --no-owner \
    --no-privileges \
    /tmp/restore_backup.backup

echo "Restore completed for database: $NEW_DB_NAME"
```

### Restore from SQL Dump
```bash
# Restore from plain SQL file
podman exec pgdb psql -U admin -d nexus_hrms_test < backup_file.sql
```

### Point-in-Time Recovery Setup
```sql
-- Enable Point-in-Time Recovery (PITR) - Production use
ALTER SYSTEM SET wal_level = replica;
ALTER SYSTEM SET archive_mode = on;
ALTER SYSTEM SET archive_command = 'cp %p /var/lib/postgresql/wal_archive/%f';
SELECT pg_reload_conf();
```

---

## 🧪 Test Data Management

### Creating Test Data Sets

#### Sample Departments Data
```sql
-- File: test-data/sample_departments.sql
INSERT INTO departments (id, name, description, is_active, created_at) VALUES 
('550e8400-e29b-41d4-a716-446655440001', 'Engineering', 'Software Development and Engineering', true, NOW()),
('550e8400-e29b-41d4-a716-446655440002', 'Human Resources', 'HR and Talent Management', true, NOW()),
('550e8400-e29b-41d4-a716-446655440003', 'Finance', 'Finance and Accounting Department', true, NOW()),
('550e8400-e29b-41d4-a716-446655440004', 'Marketing', 'Marketing and Communications', true, NOW()),
('550e8400-e29b-41d4-a716-446655440005', 'Quality Assurance', 'QA and Testing Department', true, NOW());
```

#### Sample Employees Data
```sql
-- File: test-data/sample_employees.sql
INSERT INTO employees (
    id, employee_code, first_name, last_name, email, phone, 
    hire_date, employment_type, status, department_id, salary, created_at
) VALUES 
('660e8400-e29b-41d4-a716-446655440001', 'EMP001', 'John', 'Doe', 'john.doe@nexus.com', '+1234567890',
 '2023-01-15', 'FULL_TIME', 'ACTIVE', '550e8400-e29b-41d4-a716-446655440001', 75000.00, NOW()),

('660e8400-e29b-41d4-a716-446655440002', 'EMP002', 'Jane', 'Smith', 'jane.smith@nexus.com', '+1234567891', 
 '2023-02-01', 'FULL_TIME', 'ACTIVE', '550e8400-e29b-41d4-a716-446655440002', 68000.00, NOW()),

('660e8400-e29b-41d4-a716-446655440003', 'EMP003', 'Mike', 'Johnson', 'mike.johnson@nexus.com', '+1234567892',
 '2023-03-10', 'PART_TIME', 'ACTIVE', '550e8400-e29b-41d4-a716-446655440003', 50000.00, NOW()),

('660e8400-e29b-41d4-a716-446655440004', 'EMP004', 'Sarah', 'Wilson', 'sarah.wilson@nexus.com', '+1234567893',
 '2023-04-05', 'CONTRACT', 'ACTIVE', '550e8400-e29b-41d4-a716-446655440004', 45000.00, NOW()),

('660e8400-e29b-41d4-a716-446655440005', 'EMP005', 'David', 'Brown', 'david.brown@nexus.com', '+1234567894',
 '2023-05-20', 'FULL_TIME', 'INACTIVE', '550e8400-e29b-41d4-a716-446655440005', 72000.00, NOW());
```

#### Sample Leave Types Data
```sql
-- File: test-data/sample_leave_types.sql
INSERT INTO leave_types (
    id, name, code, description, max_days_per_year, 
    carry_forward_allowed, is_paid, is_active, created_at
) VALUES 
('770e8400-e29b-41d4-a716-446655440001', 'Annual Leave', 'AL', 'Annual vacation leave', 25, true, true, true, NOW()),
('770e8400-e29b-41d4-a716-446655440002', 'Sick Leave', 'SL', 'Medical leave', 10, false, true, true, NOW()),
('770e8400-e29b-41d4-a716-446655440003', 'Personal Leave', 'PL', 'Personal time off', 5, false, true, true, NOW()),
('770e8400-e29b-41d4-a716-446655440004', 'Maternity Leave', 'ML', 'Maternity leave', 90, false, true, true, NOW()),
('770e8400-e29b-41d4-a716-446655440005', 'Emergency Leave', 'EL', 'Emergency situations', 3, false, false, true, NOW());
```

### Test Data Loading Script
```bash
#!/bin/bash
# File: scripts/load_test_data.sh

echo "Loading test data into nexus_hrms_test database..."

# Load departments
podman exec -i pgdb psql -U admin -d nexus_hrms_test < test-data/sample_departments.sql

# Load employees
podman exec -i pgdb psql -U admin -d nexus_hrms_test < test-data/sample_employees.sql

# Load leave types
podman exec -i pgdb psql -U admin -d nexus_hrms_test < test-data/sample_leave_types.sql

# Load users
podman exec -i pgdb psql -U admin -d nexus_hrms_test < test-data/sample_users.sql

echo "Test data loading completed!"

# Verify data loaded
echo "Verifying data..."
podman exec pgdb psql -U admin -d nexus_hrms_test -c "
SELECT 
    'Departments' as table_name, COUNT(*) as record_count FROM departments
UNION ALL
SELECT 'Employees', COUNT(*) FROM employees
UNION ALL  
SELECT 'Leave Types', COUNT(*) FROM leave_types
UNION ALL
SELECT 'Users', COUNT(*) FROM users;
"
```

---

## 🔍 Database Testing Queries

### Data Integrity Tests

#### Referential Integrity Check
```sql
-- Check for orphaned employee records
SELECT 
    e.id, 
    e.employee_code,
    e.first_name,
    e.last_name,
    d.name as department_name
FROM employees e
LEFT JOIN departments d ON e.department_id = d.id
WHERE e.department_id IS NOT NULL AND d.id IS NULL;

-- Should return 0 rows if referential integrity is maintained
```

#### Constraint Validation
```sql
-- Check email uniqueness
SELECT email, COUNT(*) 
FROM employees 
WHERE email IS NOT NULL
GROUP BY email 
HAVING COUNT(*) > 1;

-- Check employee code uniqueness
SELECT employee_code, COUNT(*) 
FROM employees 
GROUP BY employee_code 
HAVING COUNT(*) > 1;
```

#### Data Consistency Check
```sql
-- Check for employees without users
SELECT 
    e.id,
    e.employee_code,
    e.first_name,
    e.last_name,
    e.email,
    u.username
FROM employees e
LEFT JOIN users u ON e.id = u.employee_id
WHERE e.status = 'ACTIVE' AND u.id IS NULL;
```

### Performance Testing Queries

#### Large Dataset Query Performance
```sql
-- Test query performance with timing
\timing on

-- Complex join query
EXPLAIN (ANALYZE, BUFFERS) 
SELECT 
    e.employee_code,
    e.first_name || ' ' || e.last_name as full_name,
    d.name as department,
    COUNT(lr.id) as leave_requests,
    SUM(lr.total_days) as total_leave_days
FROM employees e
JOIN departments d ON e.department_id = d.id
LEFT JOIN leave_requests lr ON e.id = lr.employee_id
WHERE e.status = 'ACTIVE'
GROUP BY e.id, e.employee_code, e.first_name, e.last_name, d.name
ORDER BY total_leave_days DESC;
```

#### Index Performance Test
```sql
-- Test queries with and without indexes
EXPLAIN (ANALYZE, BUFFERS) 
SELECT * FROM employees WHERE email = 'john.doe@nexus.com';

-- Check index usage
SELECT 
    tablename,
    indexname,
    indexdef
FROM pg_indexes 
WHERE schemaname = 'public' 
  AND tablename IN ('employees', 'departments', 'users');
```

### Data Volume Tests

#### Generate Large Test Dataset
```sql
-- Generate 10,000 test employees (for performance testing)
INSERT INTO employees (
    id,
    employee_code, 
    first_name, 
    last_name, 
    email,
    hire_date,
    employment_type,
    status,
    department_id,
    salary,
    created_at
)
SELECT 
    gen_random_uuid(),
    'EMP' || LPAD((ROW_NUMBER() OVER())::text, 5, '0'),
    'FirstName' || (ROW_NUMBER() OVER()),
    'LastName' || (ROW_NUMBER() OVER()),
    'employee' || (ROW_NUMBER() OVER()) || '@nexus.com',
    CURRENT_DATE - (RANDOM() * 365 * 2)::int,
    CASE WHEN RANDOM() > 0.5 THEN 'FULL_TIME' ELSE 'PART_TIME' END,
    CASE WHEN RANDOM() > 0.1 THEN 'ACTIVE' ELSE 'INACTIVE' END,
    (ARRAY['550e8400-e29b-41d4-a716-446655440001',
           '550e8400-e29b-41d4-a716-446655440002',
           '550e8400-e29b-41d4-a716-446655440003'])[ceil(random()*3)],
    50000 + (RANDOM() * 50000),
    NOW()
FROM generate_series(1, 10000);
```

---

## 🧹 Database Cleanup Procedures

### Clean Test Data
```sql
-- File: scripts/cleanup_test_data.sql
-- Clean up test data in proper order (respect foreign keys)

-- Delete leave requests first
DELETE FROM leave_requests WHERE employee_id IN (
    SELECT id FROM employees WHERE employee_code LIKE 'TEST%'
);

-- Delete test users
DELETE FROM users WHERE username LIKE 'test_%';

-- Delete test employees  
DELETE FROM employees WHERE employee_code LIKE 'TEST%';

-- Delete test departments
DELETE FROM departments WHERE name LIKE 'Test%';

-- Reset sequences if needed
SELECT setval('employees_id_seq', (SELECT MAX(id) FROM employees));
```

### Reset Database to Clean State
```bash
#!/bin/bash
# File: scripts/reset_test_database.sh

echo "Resetting test database to clean state..."

# Drop and recreate test database
podman exec pgdb psql -U admin -d postgres -c "DROP DATABASE IF EXISTS nexus_hrms_test;"
podman exec pgdb psql -U admin -d postgres -c "CREATE DATABASE nexus_hrms_test OWNER admin;"

# Apply schema migrations
echo "Applying schema migrations..."
mvn flyway:migrate -Dflyway.url=jdbc:postgresql://localhost:5432/nexus_hrms_test

# Load fresh test data
echo "Loading test data..."
./scripts/load_test_data.sh

echo "Test database reset completed!"
```

---

## 📊 Database Monitoring and Analysis

### Database Statistics
```sql
-- Database size and statistics
SELECT 
    datname as database_name,
    pg_size_pretty(pg_database_size(datname)) as size,
    (SELECT count(*) FROM pg_stat_activity WHERE datname = d.datname) as connections
FROM pg_database d
WHERE datname LIKE 'nexus_hrms%';
```

### Table Statistics
```sql
-- Table sizes and row counts
SELECT 
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size,
    pg_stat_get_tuples_returned(c.oid) as rows_returned,
    pg_stat_get_tuples_fetched(c.oid) as rows_fetched
FROM pg_tables t
JOIN pg_class c ON c.relname = t.tablename
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

### Query Performance Analysis
```sql
-- Slow query analysis (requires pg_stat_statements extension)
SELECT 
    query,
    calls,
    total_time,
    mean_time,
    rows,
    100.0 * shared_blks_hit / nullif(shared_blks_hit + shared_blks_read, 0) AS hit_percent
FROM pg_stat_statements
ORDER BY mean_time DESC
LIMIT 10;
```

---

## 🔧 Database Testing Tools

### pgBench Performance Testing
```bash
# Initialize pgbench
podman exec pgdb pgbench -i -U admin nexus_hrms_test

# Run performance test
podman exec pgdb pgbench -c 10 -j 2 -t 1000 -U admin nexus_hrms_test
```

### Custom Performance Test Script
```bash
#!/bin/bash
# File: scripts/db_performance_test.sh

echo "Running database performance tests..."

# Connection test
START_TIME=$(date +%s.%N)
podman exec pgdb psql -U admin -d nexus_hrms_test -c "SELECT 1;" > /dev/null
END_TIME=$(date +%s.%N)
CONNECTION_TIME=$(echo "$END_TIME - $START_TIME" | bc)
echo "Connection time: ${CONNECTION_TIME}s"

# Simple query test
START_TIME=$(date +%s.%N)
podman exec pgdb psql -U admin -d nexus_hrms_test -c "SELECT COUNT(*) FROM employees;" > /dev/null
END_TIME=$(date +%s.%N)
QUERY_TIME=$(echo "$END_TIME - $START_TIME" | bc)
echo "Simple query time: ${QUERY_TIME}s"

# Complex query test
START_TIME=$(date +%s.%N)
podman exec pgdb psql -U admin -d nexus_hrms_test -c "
SELECT 
    d.name,
    COUNT(e.id) as employee_count,
    AVG(e.salary) as avg_salary
FROM departments d
LEFT JOIN employees e ON d.id = e.department_id
GROUP BY d.id, d.name
ORDER BY employee_count DESC;" > /dev/null
END_TIME=$(date +%s.%N)
COMPLEX_QUERY_TIME=$(echo "$END_TIME - $START_TIME" | bc)
echo "Complex query time: ${COMPLEX_QUERY_TIME}s"
```

---

## 🚨 Database Testing Checklist

### Pre-Test Checklist
- [ ] PostgreSQL container is running
- [ ] Database connections are working  
- [ ] Test data is loaded
- [ ] Backup of clean state is created
- [ ] Application is not running (for schema changes)

### Post-Test Checklist
- [ ] Test data is cleaned up
- [ ] Database is reset to clean state
- [ ] Performance metrics are recorded
- [ ] Any schema changes are documented
- [ ] Test results are saved

### Weekly Maintenance
- [ ] Create full database backup
- [ ] Analyze database performance
- [ ] Update test data sets
- [ ] Clean up old log files
- [ ] Review and optimize slow queries

---

## ⚠️ Troubleshooting Common Issues

### Connection Issues
```bash
# Check if PostgreSQL is accepting connections
podman exec pgdb pg_isready -U admin

# Check PostgreSQL logs
podman logs pgdb --tail 50

# Test connection from host
psql -h localhost -p 5432 -U admin -d nexus_hrms_dev
```

### Performance Issues
```sql
-- Check for blocking queries
SELECT 
    blocked_locks.pid AS blocked_pid,
    blocked_activity.usename AS blocked_user,
    blocking_locks.pid AS blocking_pid,
    blocking_activity.usename AS blocking_user,
    blocked_activity.query AS blocked_statement,
    blocking_activity.query AS current_statement_in_blocking_process
FROM pg_catalog.pg_locks blocked_locks
JOIN pg_catalog.pg_stat_activity blocked_activity ON blocked_activity.pid = blocked_locks.pid
JOIN pg_catalog.pg_locks blocking_locks 
    ON blocking_locks.locktype = blocked_locks.locktype
    AND blocking_locks.DATABASE IS NOT DISTINCT FROM blocked_locks.DATABASE
    AND blocking_locks.relation IS NOT DISTINCT FROM blocked_locks.relation
JOIN pg_catalog.pg_stat_activity blocking_activity ON blocking_activity.pid = blocking_locks.pid
WHERE NOT blocked_locks.GRANTED;
```

### Data Corruption Detection
```sql
-- Check for data corruption
SELECT schemaname, tablename, attname, n_distinct, correlation
FROM pg_stats
WHERE schemaname = 'public' AND n_distinct < 0
ORDER BY schemaname, tablename;
```

---

**Document Maintained By**: QA Team & Database Administrator  
**Last Updated**: August 31, 2025  
**Review Schedule**: Monthly or after major schema changes

*Master database testing for reliable NEXUS Backend data operations! 🗄️*