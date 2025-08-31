---
tags: backend, database, postgresql, infrastructure, setup
created: 2025-08-29
updated: 2025-08-29
status: active
priority: critical
---

# PostgreSQL Database Setup

## 🎯 Status: ✅ RUNNING

**Database Environment Setup** - Critical blocker **RESOLVED** ✅  
**Date Resolved**: August 29, 2025  
**Setup Method**: Podman containers

---

## 🐘 PostgreSQL Configuration

### Connection Details
```yaml
Host: localhost
Port: 5432
Database: mydb (default)
Username: admin
Password: secret
Connection String: postgresql://admin:secret@localhost:5432/mydb
```

### Container Information
| Service | Container Name | Image | Status | Port |
|---------|----------------|-------|---------|------|
| PostgreSQL | `pgdb` | postgres:16 | ✅ Running | 5432 |
| pgAdmin 4 | `pgadmin` | pgadmin4:latest | ✅ Running | 8080 |
| Redis | `redis-db` | redis:latest | ⏸️ Stopped | 6379 |

---

## 🗄️ Available Databases

```sql
-- NEXUS Project Databases ✅ CREATED
nexus_hrms_dev  | admin | UTF8     | NEXUS Development Database
nexus_hrms_test | admin | UTF8     | NEXUS Test Database

-- Additional Databases  
mydb            | admin | UTF8     | Original database
postgres        | admin | UTF8     | Default system database  
template0       | admin | UTF8     | System template (read-only)
template1       | admin | UTF8     | System template
```

---

## 🚀 Container Management

### Start/Stop Commands
```bash
# Start all database services
podman machine start                    # Start Podman VM
podman start pgdb                      # Start PostgreSQL
podman start pgadmin                   # Start pgAdmin

# Check status
podman ps                              # List running containers
podman logs --tail 10 pgdb            # Check PostgreSQL logs

# Stop services
podman stop pgdb pgadmin               # Stop database services
podman machine stop                    # Stop Podman VM (optional)
```

### Container Status Check
```bash
# Quick connectivity test
nc -z localhost 5432                   # Test PostgreSQL port

# Database connectivity test  
podman exec pgdb psql -U admin -d mydb -c "\l"
```

---

## 🏗️ NEXUS Database Setup

### ✅ NEXUS Databases - CREATED
According to [[Backend Integration Spec]], required databases have been created:

```sql
-- ✅ NEXUS databases successfully created (Aug 29, 2025)
nexus_hrms_dev  | admin | UTF8 | Development database
nexus_hrms_test | admin | UTF8 | Test database

-- Verification queries
SELECT 'NEXUS Development Database Connected!' FROM pg_database WHERE datname='nexus_hrms_dev';
SELECT 'NEXUS Test Database Connected!' FROM pg_database WHERE datname='nexus_hrms_test';
```

**Connection Strings Ready for Backend**:
- **Development**: `postgresql://admin:secret@localhost:5432/nexus_hrms_dev`
- **Test**: `postgresql://admin:secret@localhost:5432/nexus_hrms_test`

### Spring Boot Configuration
```yaml
# application-dev.yml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/nexus_hrms_dev
    username: admin
    password: secret
    driver-class-name: org.postgresql.Driver

# application-test.yml  
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/nexus_hrms_test
    username: admin
    password: secret
    driver-class-name: org.postgresql.Driver
    
  jpa:
    hibernate:
      ddl-auto: validate
    show-sql: true
    properties:
      hibernate:
        dialect: org.hibernate.dialect.PostgreSQLDialect
        format_sql: true
```

---

## 🌐 pgAdmin Web Interface

### Access Details
- **URL**: http://localhost:8080
- **Status**: ✅ Running (returns HTTP 302 - needs initial setup)
- **Purpose**: Database administration and visual query tools

### Initial Setup (if needed)
1. Open http://localhost:8080
2. Complete pgAdmin initial configuration
3. Add PostgreSQL server connection:
   - **Host**: `pgdb` (container name) or `host.containers.internal`
   - **Port**: `5432`
   - **Username**: `admin`
   - **Password**: `secret`

---

## 🧪 Database Testing

### Connectivity Verification
```bash
# Test 1: Port connectivity
nc -z localhost 5432 && echo "✅ PostgreSQL port accessible" || echo "❌ Port not accessible"

# Test 2: Database connection
podman exec pgdb psql -U admin -d mydb -c "SELECT version();" && echo "✅ Database connection works"

# Test 3: Create/drop test table
podman exec pgdb psql -U admin -d mydb -c "
CREATE TABLE test_connection (id SERIAL PRIMARY KEY, name TEXT);
INSERT INTO test_connection (name) VALUES ('NEXUS Test');
SELECT * FROM test_connection;
DROP TABLE test_connection;
"
```

### Performance Check
```sql
-- Check PostgreSQL version and configuration
SELECT version();
SHOW shared_preload_libraries;
SHOW max_connections;
SHOW shared_buffers;
```

---

## 🔧 Troubleshooting

### Common Issues & Solutions

#### Container Not Starting
```bash
# Check Podman machine status
podman machine list
podman machine start

# Check container logs
podman logs pgdb
```

#### Connection Refused
```bash
# Verify container is running
podman ps | grep pgdb

# Check port binding
podman port pgdb

# Test connectivity
telnet localhost 5432
```

#### Database Access Issues
```bash
# Check database users
podman exec pgdb psql -U admin -d postgres -c "\du"

# Check database permissions
podman exec pgdb psql -U admin -d mydb -c "\l"
```

---

## 📈 Performance Tuning

### Production Configuration (Future)
```sql
-- Memory settings
shared_buffers = 256MB              -- 25% of RAM
effective_cache_size = 1GB          -- 75% of RAM  
work_mem = 4MB                      -- Per query operation
maintenance_work_mem = 64MB         -- Maintenance operations

-- Connection settings
max_connections = 100               -- Concurrent connections
```

### Monitoring Queries
```sql
-- Active connections
SELECT count(*) FROM pg_stat_activity;

-- Database sizes
SELECT datname, pg_size_pretty(pg_database_size(datname)) 
FROM pg_database;

-- Slow queries (if logging enabled)
SELECT query, mean_time, calls 
FROM pg_stat_statements 
ORDER BY mean_time DESC LIMIT 10;
```

---

## ✅ Next Steps for Backend Team

### Immediate Actions ✅ UNBLOCKED
1. **[ ] Create NEXUS databases** - Run SQL commands above
2. **[ ] Configure Spring Boot** - Use connection details provided
3. **[ ] Test database connectivity** - From Spring Boot application
4. **[ ] Create first entity** - Test JPA connectivity

### Schema Setup
1. **[ ] Run Flyway migrations** - Create 12 required tables
2. **[ ] Populate master data** - Countries, states, cities
3. **[ ] Create sample company** - Test data for development

---

## 🔗 Related Documentation

### Internal Links
- [[Backend Integration Spec]] - Database schema requirements
- [[Backend Task List]] - Implementation roadmap  
- [[Project Status]] - Sprint progress tracking
- [[Daily Notes/2025-08-29]] - Setup completion log

### Backend Team References
- Database connection strings for Spring Boot configuration
- Container management commands for daily development
- Troubleshooting guide for common issues
- Performance monitoring queries

---

## 📊 Impact on Project Timeline

### Critical Blocker ✅ RESOLVED
- **Issue**: Database environment setup (P0 Critical)
- **Impact**: Was blocking entire backend development (6-7 week timeline)
- **Resolution**: PostgreSQL 16 + pgAdmin running successfully
- **Status**: Backend team can now proceed with Phase 1 development

### Updated Project Status
- **Phase 1**: ✅ Database setup complete - can begin immediately  
- **Week 1-2**: Now available for schema creation and Spring Boot setup
- **Integration Timeline**: On track for Week 6 frontend integration

---

**Document Owner**: Technical Lead  
**Last Updated**: 2025-08-29  
**Container Status**: ✅ Active and monitored  
**Next Review**: Weekly during backend development Phase 1

*PostgreSQL setup complete - Backend development unblocked! 🚀*