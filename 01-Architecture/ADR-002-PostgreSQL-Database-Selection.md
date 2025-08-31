# ADR-002: PostgreSQL Database Selection

**Status**: ✅ Accepted  
**Date**: 2025-08-30  
**Deciders**: Technical Lead, Database Architect, Senior Backend Developer  
**Technical Story**: Selection of primary database technology for NEXUS HRMS  

---

## Context

The NEXUS Backend requires a robust, ACID-compliant database to replace the legacy MongoDB implementation. The database must support:
- Complex relational data with referential integrity
- ACID transactions for financial/payroll operations
- Advanced querying capabilities for reporting
- Full-text search for employee and document searches
- JSON data storage for flexible schema requirements
- High concurrency with read replicas
- Backup and point-in-time recovery
- Strong consistency for audit trails
- Regulatory compliance (GDPR, SOX)

### Current Legacy System
- **MongoDB 4.x**: Document-based NoSQL database
- **Issues**: Lack of ACID transactions, inconsistent data, complex joins, limited reporting capabilities
- **Data Volume**: ~10GB with 100+ collections
- **Constraints**: No foreign key relationships, data duplication, manual consistency management

### Evaluated Alternatives

#### 1. PostgreSQL 15+ (Relational)
- **Pros**: ACID compliance, JSON support, advanced indexing, mature ecosystem, excellent performance
- **Cons**: Vertical scaling limits, more complex setup than NoSQL

#### 2. MySQL 8.0 (Relational)
- **Pros**: Wide adoption, good performance, JSON support, cloud availability
- **Cons**: Less advanced features than PostgreSQL, licensing concerns (Oracle)

#### 3. MongoDB 6.x (Document)
- **Pros**: Familiar to current team, flexible schema, horizontal scaling
- **Cons**: Eventual consistency issues, complex transactions, limited join capabilities

#### 4. Microsoft SQL Server (Relational)
- **Pros**: Enterprise features, excellent tooling, strong Windows integration
- **Cons**: Licensing costs, platform dependency, team learning curve

#### 5. Oracle Database (Relational)
- **Pros**: Enterprise-grade, advanced features, proven scalability
- **Cons**: High licensing costs, complexity, vendor lock-in

---

## Decision

**We have chosen PostgreSQL 15+ as the primary database for NEXUS Backend.**

### Key Factors in Decision

1. **ACID Compliance**: Critical for payroll and financial transactions
2. **Data Integrity**: Foreign key constraints and referential integrity
3. **Advanced Features**: JSON/JSONB support, full-text search, window functions
4. **Performance**: Excellent query optimization and indexing capabilities
5. **Cost**: Open-source with no licensing fees
6. **Ecosystem**: Excellent integration with Spring Boot and Java ecosystem
7. **Scalability**: Read replicas, partitioning, and connection pooling support
8. **Compliance**: Built-in features for audit trails and data retention

### Specific Version: PostgreSQL 15.x
- Improved performance with better query planning
- Enhanced JSON/JSONB operations
- Advanced indexing options (BRIN, GiST, GIN)
- Logical replication improvements
- Better monitoring and observability features

---

## Consequences

### Positive Consequences

#### Data Integrity Benefits
- **ACID Transactions**: Guaranteed consistency for financial operations
- **Foreign Key Constraints**: Prevent orphaned records and ensure data relationships
- **Check Constraints**: Data validation at database level
- **Triggers**: Automated audit trail generation
- **Views**: Simplified complex queries for reporting

#### Performance Benefits
- **Advanced Indexing**: B-tree, Hash, GiST, GIN, BRIN indices for optimal performance
- **Query Optimization**: Sophisticated query planner with cost-based optimization
- **Partitioning**: Table partitioning for large datasets (audit logs, attendance records)
- **Parallel Queries**: Automatic parallelization for complex analytical queries
- **Connection Pooling**: Efficient connection management with PgBouncer

#### Feature Benefits
- **JSON/JSONB Support**: Flexible schema for configuration and metadata
- **Full-Text Search**: Built-in search capabilities for employee and document searches
- **Window Functions**: Advanced analytics for reporting and dashboards
- **CTEs**: Complex recursive queries for organizational hierarchies
- **Extensions**: PostGIS for location data, pg_stat_statements for monitoring

#### Operational Benefits
- **Backup and Recovery**: Point-in-time recovery with Write-Ahead Logging (WAL)
- **Replication**: Streaming replication for high availability and read scaling
- **Monitoring**: Rich set of system views and statistics
- **Security**: Row-level security, SSL connections, role-based access control
- **Compliance**: Audit logging and data retention policies

### Negative Consequences

#### Technical Challenges
- **Vertical Scaling**: Limited to single-node write operations
- **Learning Curve**: Team needs training on SQL and relational design
- **Schema Migrations**: More rigid schema changes compared to NoSQL
- **Complex Queries**: Advanced SQL required for complex reporting

#### Operational Challenges
- **Database Administration**: Requires dedicated DBA knowledge for optimization
- **Backup Complexity**: More complex backup strategies than document databases
- **Connection Limits**: Connection pooling required for high-concurrency applications
- **Disk I/O**: Higher disk I/O requirements for complex queries

#### Migration Challenges
- **Data Transformation**: Complex migration from MongoDB document structure
- **Schema Design**: Need to design normalized relational schema
- **Application Changes**: Significant changes to data access patterns
- **Testing**: Extensive testing required for data consistency

---

## Migration Strategy

### Phase 1: Schema Design and Setup
```sql
-- Example core tables structure
CREATE TABLE employees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id VARCHAR(50) UNIQUE NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    department_id UUID REFERENCES departments(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL
);

CREATE INDEX idx_employees_email ON employees(email);
CREATE INDEX idx_employees_department ON employees(department_id);
CREATE INDEX idx_employees_deleted_at ON employees(deleted_at) WHERE deleted_at IS NULL;
```

### Phase 2: Data Migration Pipeline
```yaml
# Migration configuration
migration:
  source:
    type: mongodb
    connection: "mongodb://localhost:27017/legacy_hrms"
  target:
    type: postgresql
    connection: "postgresql://localhost:5432/nexus_hrms"
  batch_size: 1000
  parallel_workers: 4
  validation: true
```

### Phase 3: Application Integration
```java
// Spring Data JPA configuration
@Entity
@Table(name = "employees")
public class Employee {
    @Id
    @GeneratedValue(generator = "UUID")
    private UUID id;
    
    @Column(name = "employee_id", unique = true, nullable = false)
    private String employeeId;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "department_id")
    private Department department;
    
    @CreationTimestamp
    private Timestamp createdAt;
    
    @UpdateTimestamp
    private Timestamp updatedAt;
    
    @Column(name = "deleted_at")
    private Timestamp deletedAt;
}
```

---

## Performance Optimization

### Database Configuration
```postgresql
-- postgresql.conf optimizations
max_connections = 200
shared_buffers = 256MB
effective_cache_size = 1GB
work_mem = 4MB
maintenance_work_mem = 64MB
checkpoint_completion_target = 0.7
wal_buffers = 16MB
default_statistics_target = 100
```

### Indexing Strategy
```sql
-- Core performance indexes
CREATE INDEX CONCURRENTLY idx_attendance_employee_date 
ON attendance(employee_id, attendance_date);

CREATE INDEX CONCURRENTLY idx_leave_applications_status 
ON leave_applications(status, created_at);

CREATE INDEX CONCURRENTLY idx_payroll_month_year 
ON payroll(employee_id, pay_month, pay_year);

-- Full-text search indexes
CREATE INDEX CONCURRENTLY idx_employees_search 
ON employees USING gin(to_tsvector('english', first_name || ' ' || last_name || ' ' || email));
```

### Connection Pooling
```yaml
# HikariCP configuration
spring:
  datasource:
    hikari:
      maximum-pool-size: 20
      minimum-idle: 5
      idle-timeout: 300000
      max-lifetime: 1200000
      connection-timeout: 20000
      leak-detection-threshold: 60000
```

---

## Security Configuration

### Access Control
```sql
-- Role-based access control
CREATE ROLE nexus_app;
CREATE ROLE nexus_readonly;
CREATE ROLE nexus_admin;

-- Grant appropriate permissions
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO nexus_app;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO nexus_readonly;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO nexus_admin;
```

### Row-Level Security
```sql
-- Example: Users can only see their own data
ALTER TABLE employee_documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY employee_documents_policy ON employee_documents
    FOR ALL TO nexus_app
    USING (employee_id = current_setting('app.current_employee_id')::uuid);
```

### Audit Logging
```sql
-- Audit trigger function
CREATE OR REPLACE FUNCTION audit_trigger()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO audit_log (
        table_name, operation, row_id, old_values, new_values, 
        changed_by, changed_at
    ) VALUES (
        TG_TABLE_NAME, TG_OP, 
        COALESCE(NEW.id, OLD.id),
        row_to_json(OLD), row_to_json(NEW),
        current_setting('app.current_user_id'),
        CURRENT_TIMESTAMP
    );
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;
```

---

## Monitoring and Maintenance

### Key Metrics to Monitor
```sql
-- Query performance monitoring
SELECT query, calls, total_time, mean_time
FROM pg_stat_statements 
ORDER BY total_time DESC 
LIMIT 10;

-- Connection and activity monitoring
SELECT state, count(*) 
FROM pg_stat_activity 
GROUP BY state;

-- Index usage monitoring
SELECT schemaname, tablename, indexname, idx_tup_read, idx_tup_fetch
FROM pg_stat_user_indexes
WHERE idx_tup_read = 0;
```

### Maintenance Tasks
```bash
# Regular maintenance script
#!/bin/bash
# Daily vacuum and analyze
psql -d nexus_hrms -c "VACUUM ANALYZE;"

# Weekly full backup
pg_dump nexus_hrms > backup_$(date +%Y%m%d).sql

# Monthly index maintenance
psql -d nexus_hrms -c "REINDEX DATABASE nexus_hrms;"
```

---

## Disaster Recovery Plan

### Backup Strategy
- **Daily**: Incremental WAL backups
- **Weekly**: Full database dumps
- **Monthly**: Long-term archival backups
- **Retention**: 30 days online, 1 year archival

### Recovery Procedures
1. **Point-in-Time Recovery**: WAL replay for specific timestamp
2. **Full Restore**: Complete database restoration from backup
3. **Partial Recovery**: Table-specific recovery when possible
4. **Failover**: Automatic promotion of read replica

---

## Success Metrics

### Performance Targets
- **Query Response Time**: <100ms for 95% of simple queries
- **Complex Report Queries**: <5 seconds for dashboard queries
- **Concurrent Connections**: Support 200 concurrent users
- **Data Consistency**: Zero data inconsistency issues
- **Backup/Recovery**: <15 minutes RTO, <1 hour RPO

### Operational Metrics
- **Database Uptime**: 99.9% availability
- **Query Performance**: No queries slower than 10 seconds
- **Storage Growth**: Predictable growth patterns
- **Migration Success**: Zero data loss during migration

---

## Future Considerations

### Scaling Options
- **Read Replicas**: For report generation and read-heavy workloads
- **Partitioning**: For large historical data (attendance, audit logs)
- **Sharding**: Consider for extreme scale requirements
- **Cloud Migration**: Evaluate AWS RDS, Azure Database for PostgreSQL

### Technology Evolution
- **PostgreSQL 16+**: Evaluate new features as they become available
- **Extensions**: Consider specialized extensions (TimescaleDB for time-series data)
- **Connection Pooling**: Evaluate PgBouncer vs application-level pooling

---

## Related ADRs
- [[ADR-001-Spring-Boot-Framework-Selection]] - Framework integration
- [[ADR-009-Data-Migration-Strategy]] - Migration approach from MongoDB
- [[ADR-011-Security-Architecture]] - Database security implementation

---

**Tags**: #architecture #database #postgresql #data-migration #performance #adr

**Review Date**: 2025-12-30 (Annual review)  
**Next Review**: Evaluate PostgreSQL 16+ features when stable  

---

*This decision establishes PostgreSQL as the foundational data store for NEXUS, providing ACID compliance, data integrity, and advanced querying capabilities essential for enterprise HRMS operations.*