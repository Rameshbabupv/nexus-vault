# 03 - PostgreSQL Database Setup Guide

## Overview
This guide provides comprehensive instructions for setting up PostgreSQL 15+ for the NEXUS HRMS backend, including database creation, user management, and initial schema setup.

## Prerequisites
- PostgreSQL 15+ installed (see [01 - Environment Setup Guide](01-environment-setup-guide.md))
- Podman/Docker setup completed (see [02 - Podman Setup Guide](02-podman-setup-guide.md))
- Basic knowledge of SQL and PostgreSQL administration

## 1. PostgreSQL Installation Verification

### Check Installation
```bash
# Check PostgreSQL version
psql --version
# Expected: psql (PostgreSQL) 15.x

# Check if PostgreSQL service is running
# On macOS with Homebrew
brew services list | grep postgresql

# On Ubuntu/Debian
sudo systemctl status postgresql
```

### Start PostgreSQL Service
```bash
# On macOS with Homebrew
brew services start postgresql@15

# On Ubuntu/Debian
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

## 2. Database Server Configuration

### Basic PostgreSQL Configuration
Edit PostgreSQL configuration file (location varies by OS):

#### Find Configuration Files
```bash
# Find postgresql.conf location
sudo -u postgres psql -c 'SHOW config_file;'

# Common locations:
# macOS (Homebrew): /usr/local/var/postgres/postgresql.conf
# Ubuntu/Debian: /etc/postgresql/15/main/postgresql.conf
```

#### Edit postgresql.conf
```bash
# Important settings for development
sudo nano /path/to/postgresql.conf

# Key settings to modify:
listen_addresses = 'localhost'          # or '*' for all interfaces
port = 5432                            # default port
max_connections = 100                  # adjust based on needs
shared_buffers = 256MB                 # 25% of RAM for dedicated server
effective_cache_size = 1GB             # 75% of RAM
work_mem = 4MB                         # per connection
maintenance_work_mem = 64MB            # for maintenance operations
checkpoint_completion_target = 0.9     # for better performance
wal_buffers = 16MB                     # for write-ahead logging
default_statistics_target = 100        # for query planning

# Logging (useful for development)
log_destination = 'stderr'
logging_collector = on
log_directory = 'log'
log_filename = 'postgresql-%Y-%m-%d_%H%M%S.log'
log_statement = 'all'                  # 'none', 'ddl', 'mod', 'all'
log_min_duration_statement = 0         # log all statements (dev only)
```

#### Edit pg_hba.conf (Authentication Configuration)
```bash
# Edit pg_hba.conf for authentication
sudo nano /path/to/pg_hba.conf

# Add or modify these lines:
# TYPE  DATABASE        USER            ADDRESS                 METHOD

# Local connections
local   all             postgres                                peer
local   all             nexus_user                              scram-sha-256
local   nexus_hrms_dev  nexus_user                              scram-sha-256
local   nexus_hrms_test nexus_user                              scram-sha-256

# IPv4 local connections
host    all             postgres        127.0.0.1/32            scram-sha-256
host    nexus_hrms_dev  nexus_user      127.0.0.1/32            scram-sha-256
host    nexus_hrms_test nexus_user      127.0.0.1/32            scram-sha-256

# IPv6 local connections
host    all             postgres        ::1/128                 scram-sha-256
host    nexus_hrms_dev  nexus_user      ::1/128                 scram-sha-256
host    nexus_hrms_test nexus_user      ::1/128                 scram-sha-256

# For container access (adjust IP range as needed)
host    all             nexus_user      172.16.0.0/16           scram-sha-256
```

### Restart PostgreSQL
```bash
# After configuration changes, restart PostgreSQL
# On macOS with Homebrew
brew services restart postgresql@15

# On Ubuntu/Debian
sudo systemctl restart postgresql
```

## 3. Database and User Creation

### Connect to PostgreSQL as Superuser
```bash
# Connect as postgres user
sudo -u postgres psql

# Or on some systems
psql -U postgres -h localhost
```

### Create Database User
```sql
-- Create the nexus user with secure password
CREATE USER nexus_user WITH 
    PASSWORD 'nexus_password'
    CREATEDB
    LOGIN;

-- Create readonly user for reporting/analytics
CREATE USER nexus_readonly WITH 
    PASSWORD 'readonly_password'
    LOGIN;

-- List users to verify creation
\du
```

### Create Databases
```sql
-- Create development database
CREATE DATABASE nexus_hrms_dev
    WITH 
    OWNER = nexus_user
    ENCODING = 'UTF8'
    LC_COLLATE = 'en_US.UTF-8'
    LC_CTYPE = 'en_US.UTF-8'
    TABLESPACE = pg_default
    TEMPLATE = template0;

-- Create test database
CREATE DATABASE nexus_hrms_test
    WITH 
    OWNER = nexus_user
    ENCODING = 'UTF8'
    LC_COLLATE = 'en_US.UTF-8'
    LC_CTYPE = 'en_US.UTF-8'
    TABLESPACE = pg_default
    TEMPLATE = template0;

-- List databases to verify creation
\l

-- Exit psql
\q
```

### Grant Permissions
```bash
# Connect to the development database
psql -U postgres -d nexus_hrms_dev

# Grant permissions
GRANT ALL PRIVILEGES ON DATABASE nexus_hrms_dev TO nexus_user;
GRANT ALL PRIVILEGES ON SCHEMA public TO nexus_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO nexus_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO nexus_user;

-- Set default privileges for future objects
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO nexus_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO nexus_user;

-- Grant readonly access
GRANT CONNECT ON DATABASE nexus_hrms_dev TO nexus_readonly;
GRANT USAGE ON SCHEMA public TO nexus_readonly;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO nexus_readonly;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON TABLES TO nexus_readonly;

-- Exit
\q

# Repeat for test database
psql -U postgres -d nexus_hrms_test
-- (Execute the same grant statements as above)
\q
```

## 4. Database Extensions and Functions

### Install Required Extensions
```sql
-- Connect to development database
psql -U nexus_user -d nexus_hrms_dev

-- Install UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Install trigram extension for fuzzy text search
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Install cryptographic functions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Install additional text search capabilities
CREATE EXTENSION IF NOT EXISTS "unaccent";

-- List installed extensions
\dx

-- Exit
\q
```

### Create Common Functions
Create `scripts/database/common-functions.sql`:
```sql
-- Function to generate unique employee codes
CREATE OR REPLACE FUNCTION generate_employee_code()
RETURNS TEXT AS $$
DECLARE
    new_code TEXT;
    max_num INTEGER;
BEGIN
    -- Get the highest existing employee number
    SELECT COALESCE(MAX(CAST(SUBSTRING(employee_code FROM 4) AS INTEGER)), 0)
    INTO max_num
    FROM employees
    WHERE employee_code ~ '^EMP\d+$';
    
    -- Generate new code
    new_code := 'EMP' || LPAD((max_num + 1)::TEXT, 3, '0');
    
    RETURN new_code;
END;
$$ LANGUAGE plpgsql;

-- Function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function for soft delete
CREATE OR REPLACE FUNCTION soft_delete_record()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'DELETE' THEN
        -- Instead of deleting, update the deleted_at timestamp
        UPDATE TABLE_NAME SET deleted_at = CURRENT_TIMESTAMP WHERE id = OLD.id;
        RETURN NULL;
    END IF;
    RETURN OLD;
END;
$$ LANGUAGE plpgsql;

-- Function to calculate age from date of birth
CREATE OR REPLACE FUNCTION calculate_age(birth_date DATE)
RETURNS INTEGER AS $$
BEGIN
    RETURN EXTRACT(YEAR FROM AGE(birth_date));
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Function to format full name
CREATE OR REPLACE FUNCTION format_full_name(first_name TEXT, last_name TEXT, middle_name TEXT DEFAULT NULL)
RETURNS TEXT AS $$
BEGIN
    IF middle_name IS NOT NULL AND middle_name <> '' THEN
        RETURN first_name || ' ' || middle_name || ' ' || last_name;
    ELSE
        RETURN first_name || ' ' || last_name;
    END IF;
END;
$$ LANGUAGE plpgsql IMMUTABLE;
```

Load the functions:
```bash
psql -U nexus_user -d nexus_hrms_dev -f scripts/database/common-functions.sql
psql -U nexus_user -d nexus_hrms_test -f scripts/database/common-functions.sql
```

## 5. Initial Schema Creation

### Using Flyway Migrations (Recommended)
The application uses Flyway for database migrations. The schema will be created automatically when you run the application for the first time.

#### Migration File Structure
```
src/main/resources/db/migration/
├── V1__Create_base_tables.sql
├── V2__Create_employee_tables.sql
├── V3__Create_attendance_tables.sql
├── V4__Create_leave_tables.sql
├── V5__Create_payroll_tables.sql
├── V6__Insert_master_data.sql
└── V7__Create_indexes.sql
```

### Manual Schema Creation (Alternative)
If you need to create the schema manually:

```bash
# Create the base schema
psql -U nexus_user -d nexus_hrms_dev -f docs/database-schemas/01-employee-service-schema.sql
psql -U nexus_user -d nexus_hrms_dev -f docs/database-schemas/02-attendance-service-schema.sql
psql -U nexus_user -d nexus_hrms_dev -f docs/database-schemas/03-leave-service-schema.sql
# ... continue with other schema files
```

## 6. Database Connection Testing

### Connection String Format
```
jdbc:postgresql://localhost:5432/nexus_hrms_dev?useSSL=false&serverTimezone=UTC
```

### Test Connection with psql
```bash
# Test connection with nexus_user
psql -U nexus_user -h localhost -d nexus_hrms_dev

# Test connection string
psql "postgresql://nexus_user:nexus_password@localhost:5432/nexus_hrms_dev"

# Execute a simple query
SELECT version();
SELECT current_database();
SELECT current_user;

# Check available tables (should be empty if using Flyway)
\dt

# Exit
\q
```

### Test Connection with Java (Optional)
Create `scripts/database/test-connection.java`:
```java
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.ResultSet;
import java.sql.Statement;

public class TestConnection {
    public static void main(String[] args) {
        String url = "jdbc:postgresql://localhost:5432/nexus_hrms_dev";
        String username = "nexus_user";
        String password = "nexus_password";
        
        try {
            Connection conn = DriverManager.getConnection(url, username, password);
            System.out.println("Connected successfully!");
            
            Statement stmt = conn.createStatement();
            ResultSet rs = stmt.executeQuery("SELECT version()");
            
            while (rs.next()) {
                System.out.println("PostgreSQL Version: " + rs.getString(1));
            }
            
            conn.close();
        } catch (Exception e) {
            System.err.println("Connection failed: " + e.getMessage());
        }
    }
}
```

Compile and run:
```bash
# Download PostgreSQL JDBC driver
curl -O https://jdbc.postgresql.org/download/postgresql-42.7.1.jar

# Compile and run
javac -cp postgresql-42.7.1.jar TestConnection.java
java -cp .:postgresql-42.7.1.jar TestConnection
```

## 7. Database Backup and Restore

### Create Backup Scripts
Create `scripts/database/backup-database.sh`:
```bash
#!/bin/bash

# Configuration
DB_NAME="nexus_hrms_dev"
DB_USER="nexus_user"
DB_HOST="localhost"
DB_PORT="5432"
BACKUP_DIR="./backups"
DATE=$(date +%Y%m%d_%H%M%S)

# Create backup directory if it doesn't exist
mkdir -p $BACKUP_DIR

# Create full database backup
echo "Creating full backup of $DB_NAME..."
pg_dump -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME \
    --verbose --clean --create --if-exists \
    --file="$BACKUP_DIR/${DB_NAME}_full_${DATE}.sql"

# Create schema-only backup
echo "Creating schema-only backup of $DB_NAME..."
pg_dump -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME \
    --schema-only --verbose \
    --file="$BACKUP_DIR/${DB_NAME}_schema_${DATE}.sql"

# Create data-only backup
echo "Creating data-only backup of $DB_NAME..."
pg_dump -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME \
    --data-only --verbose \
    --file="$BACKUP_DIR/${DB_NAME}_data_${DATE}.sql"

# Create custom format backup (smaller, faster)
echo "Creating custom format backup of $DB_NAME..."
pg_dump -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME \
    --format=custom --verbose \
    --file="$BACKUP_DIR/${DB_NAME}_${DATE}.backup"

echo "Backup completed successfully!"
echo "Files created in $BACKUP_DIR:"
ls -la $BACKUP_DIR/*${DATE}*
```

Create `scripts/database/restore-database.sh`:
```bash
#!/bin/bash

if [ $# -ne 1 ]; then
    echo "Usage: $0 <backup_file>"
    echo "Example: $0 ./backups/nexus_hrms_dev_20240115_143022.backup"
    exit 1
fi

BACKUP_FILE=$1
DB_NAME="nexus_hrms_dev"
DB_USER="nexus_user"
DB_HOST="localhost"
DB_PORT="5432"

echo "Restoring database from $BACKUP_FILE..."

# Check if backup file exists
if [ ! -f "$BACKUP_FILE" ]; then
    echo "Error: Backup file $BACKUP_FILE not found!"
    exit 1
fi

# Determine restore method based on file extension
if [[ "$BACKUP_FILE" == *.backup ]]; then
    # Custom format restore
    pg_restore -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME \
        --verbose --clean --if-exists $BACKUP_FILE
elif [[ "$BACKUP_FILE" == *.sql ]]; then
    # SQL format restore
    psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME \
        --file=$BACKUP_FILE
else
    echo "Error: Unknown backup file format!"
    exit 1
fi

echo "Database restore completed!"
```

Make scripts executable:
```bash
chmod +x scripts/database/backup-database.sh
chmod +x scripts/database/restore-database.sh
```

## 8. Performance Tuning

### Analyze Database Performance
```sql
-- Connect to database
psql -U nexus_user -d nexus_hrms_dev

-- Check database size
SELECT pg_size_pretty(pg_database_size('nexus_hrms_dev'));

-- Check table sizes
SELECT 
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size,
    pg_size_pretty(pg_relation_size(schemaname||'.'||tablename)) as table_size,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename) - pg_relation_size(schemaname||'.'||tablename)) as index_size
FROM pg_tables 
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- Check slow queries (if log_statement is enabled)
SELECT 
    query,
    calls,
    total_time,
    mean_time,
    rows
FROM pg_stat_statements
ORDER BY mean_time DESC
LIMIT 10;

-- Check index usage
SELECT 
    t.tablename,
    indexname,
    c.reltuples AS num_rows,
    pg_size_pretty(pg_relation_size(quote_ident(t.tablename)::text)) AS table_size,
    pg_size_pretty(pg_relation_size(quote_ident(indexrelname)::text)) AS index_size,
    CASE WHEN indisunique THEN 'Y' ELSE 'N' END AS UNIQUE,
    idx_scan as number_of_scans,
    idx_tup_read as tuples_read,
    idx_tup_fetch as tuples_fetched
FROM pg_tables t
LEFT OUTER JOIN pg_class c ON c.relname=t.tablename
LEFT OUTER JOIN (
    SELECT 
        c.relname AS ctablename,
        ipg.relname AS indexname,
        x.indnatts AS number_of_columns,
        idx_scan,
        idx_tup_read,
        idx_tup_fetch,
        indexrelname,
        indisunique
    FROM pg_index x
    JOIN pg_class c ON c.oid = x.indrelid
    JOIN pg_class ipg ON ipg.oid = x.indexrelid
    JOIN pg_stat_all_indexes psai ON x.indexrelid = psai.indexrelid
) AS foo ON t.tablename = foo.ctablename
WHERE t.schemaname='public'
ORDER BY 1,2;
```

### Essential Indexes for NEXUS
```sql
-- Create indexes for better performance
-- (These will be created by Flyway migrations)

-- Employee table indexes
CREATE INDEX IF NOT EXISTS idx_employees_employee_code ON employees(employee_code);
CREATE INDEX IF NOT EXISTS idx_employees_email ON employees(email);
CREATE INDEX IF NOT EXISTS idx_employees_status ON employees(status);
CREATE INDEX IF NOT EXISTS idx_employees_department_id ON employees(department_id);
CREATE INDEX IF NOT EXISTS idx_employees_position_id ON employees(position_id);
CREATE INDEX IF NOT EXISTS idx_employees_manager_id ON employees(manager_id);
CREATE INDEX IF NOT EXISTS idx_employees_hire_date ON employees(hire_date);
CREATE INDEX IF NOT EXISTS idx_employees_created_at ON employees(created_at);

-- Composite indexes for common queries
CREATE INDEX IF NOT EXISTS idx_employees_dept_status ON employees(department_id, status);
CREATE INDEX IF NOT EXISTS idx_employees_name_search ON employees(lower(first_name), lower(last_name));

-- Full-text search index for employee search
CREATE INDEX IF NOT EXISTS idx_employees_full_text_search ON employees 
USING GIN (to_tsvector('english', first_name || ' ' || last_name || ' ' || email));
```

## 9. Monitoring and Maintenance

### Enable Statistics Collection
```sql
-- Enable query statistics (requires restart)
-- Add to postgresql.conf:
-- shared_preload_libraries = 'pg_stat_statements'
-- pg_stat_statements.track = all

-- Create extension in database
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;
```

### Regular Maintenance Tasks
Create `scripts/database/maintenance.sql`:
```sql
-- Analyze tables for better query plans
ANALYZE;

-- Update statistics for specific table
ANALYZE employees;

-- Vacuum tables to reclaim space
VACUUM ANALYZE employees;
VACUUM ANALYZE departments;
VACUUM ANALYZE positions;

-- Check for bloated tables
SELECT 
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
FROM pg_tables 
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- Reindex if needed (use with caution on large tables)
-- REINDEX TABLE employees;
```

### Automated Maintenance Script
Create `scripts/database/maintenance.sh`:
```bash
#!/bin/bash

DB_NAME="nexus_hrms_dev"
DB_USER="nexus_user"
DB_HOST="localhost"

echo "Starting database maintenance for $DB_NAME..."

# Run maintenance SQL
psql -h $DB_HOST -U $DB_USER -d $DB_NAME -f scripts/database/maintenance.sql

# Create backup before major maintenance
if [ "$1" = "--with-backup" ]; then
    echo "Creating backup before maintenance..."
    ./scripts/database/backup-database.sh
fi

echo "Database maintenance completed!"
```

## 10. Troubleshooting

### Common Issues

#### Connection Refused
```bash
# Check if PostgreSQL is running
sudo systemctl status postgresql

# Check if port is open
ss -tulpn | grep 5432

# Check PostgreSQL logs
tail -f /var/log/postgresql/postgresql-15-main.log
```

#### Authentication Failed
```bash
# Check pg_hba.conf settings
sudo nano /etc/postgresql/15/main/pg_hba.conf

# Reset user password
sudo -u postgres psql
ALTER USER nexus_user PASSWORD 'new_password';
\q
```

#### Permission Denied
```sql
-- Grant necessary permissions
GRANT ALL PRIVILEGES ON DATABASE nexus_hrms_dev TO nexus_user;
GRANT ALL PRIVILEGES ON SCHEMA public TO nexus_user;
```

#### Database Won't Start
```bash
# Check disk space
df -h

# Check PostgreSQL logs for errors
sudo journalctl -u postgresql -f

# Try starting in single-user mode
sudo -u postgres postgres --single -D /var/lib/postgresql/15/main
```

### Performance Issues
```sql
-- Check active connections
SELECT count(*) FROM pg_stat_activity;

-- Check long-running queries
SELECT 
    pid,
    now() - pg_stat_activity.query_start AS duration,
    query
FROM pg_stat_activity
WHERE (now() - pg_stat_activity.query_start) > interval '5 minutes'
AND state = 'active';

-- Terminate long-running query
SELECT pg_terminate_backend(pid);
```

## 11. Next Steps

After completing PostgreSQL setup:
1. Test database connectivity
2. Proceed to [04 - Spring Boot Application Setup](04-spring-boot-setup-guide.md)
3. Run the application and verify Flyway migrations
4. Set up database monitoring and regular backups

## 12. Security Considerations

- **Use strong passwords** for database users
- **Limit network access** through pg_hba.conf
- **Enable SSL/TLS** for production environments
- **Regular security updates** for PostgreSQL
- **Monitor database access logs**
- **Implement backup encryption** for sensitive data
- **Use connection pooling** to prevent connection exhaustion
- **Regular security audits** of database permissions

---
**Last Updated**: 2024-01-15  
**Version**: 1.0.0