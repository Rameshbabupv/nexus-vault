# NEXUS Backend V2 - Migration Plan

> **Document**: V1 to V2 Migration Strategy  
> **Version**: 2.0.0  
> **Last Updated**: 2025-01-04  
> **Status**: Draft

## 🎯 Migration Overview

### Migration Objectives

| Objective | Description | Priority |
|-----------|-------------|----------|
| **Zero Downtime** | Migrate without service interruption | P0 |
| **Data Integrity** | Preserve all existing data | P0 |
| **Rollback Capability** | Ability to revert to V1 if needed | P0 |
| **Performance Improvement** | Better response times post-migration | P1 |
| **Technical Debt Reduction** | Clean architecture implementation | P1 |

### Migration Timeline

```mermaid
gantt
    title Migration Phases
    dateFormat  YYYY-MM-DD
    section Phase 1
    Analysis & Planning     :2025-01-10, 3d
    Environment Setup       :3d
    section Phase 2
    Data Migration Scripts  :5d
    API Compatibility Layer :5d
    section Phase 3
    Pilot Migration        :3d
    Performance Testing    :2d
    section Phase 4
    Production Migration   :2d
    Monitoring            :5d
    section Phase 5
    V1 Decommission       :2d
```

## 📊 Current State Analysis

### V1 Architecture Issues

```
Current Problems:
├── Mixed package structure
├── Incomplete modular separation
├── GraphQL resolvers disabled
├── Test coverage < 30%
├── No proper domain boundaries
├── Direct database access from controllers
└── Missing audit trails
```

### Data Migration Requirements

| Module | Tables | Records (Est.) | Complexity |
|--------|--------|---------------|------------|
| System | 5 | 10K | Low |
| Masters | 12 | 50K | Medium |
| Employee | 8 | 100K | High |
| Attendance | 4 | 1M | High |
| Leave | 6 | 200K | Medium |
| Payroll | 10 | 500K | High |

## 🔄 Migration Strategy

### Phase 1: Parallel Deployment

```mermaid
graph LR
    Client[Client Apps]
    LB[Load Balancer]
    V1[NEXUS V1]
    V2[NEXUS V2]
    DB[(Shared Database)]
    
    Client --> LB
    LB -->|Current Traffic| V1
    LB -->|Test Traffic| V2
    V1 --> DB
    V2 --> DB
```

### Phase 2: Gradual Migration

```mermaid
graph LR
    Client[Client Apps]
    APIGateway[API Gateway]
    V1[V1 Services]
    V2[V2 Services]
    
    Client --> APIGateway
    APIGateway -->|Legacy Endpoints| V1
    APIGateway -->|New Endpoints| V2
    
    subgraph "Traffic Distribution"
        direction TB
        Week1[Week 1: 90% V1, 10% V2]
        Week2[Week 2: 70% V1, 30% V2]
        Week3[Week 3: 30% V1, 70% V2]
        Week4[Week 4: 0% V1, 100% V2]
    end
```

## 🗄️ Data Migration

### Migration Scripts

```sql
-- 01_create_v2_schemas.sql
-- Create V2 schema structure
CREATE SCHEMA IF NOT EXISTS system_v2;
CREATE SCHEMA IF NOT EXISTS masters_v2;
CREATE SCHEMA IF NOT EXISTS employee_v2;
CREATE SCHEMA IF NOT EXISTS attendance_v2;
CREATE SCHEMA IF NOT EXISTS leave_v2;
CREATE SCHEMA IF NOT EXISTS payroll_v2;
CREATE SCHEMA IF NOT EXISTS audit_v2;

-- 02_migrate_system_data.sql
-- Migrate system tables
BEGIN;

-- Users table migration
INSERT INTO system_v2.users (
    id,
    username,
    email,
    password_hash,
    status,
    created_at,
    updated_at,
    version
)
SELECT 
    id,
    username,
    email,
    password,
    CASE 
        WHEN is_active THEN 'ACTIVE'
        ELSE 'INACTIVE'
    END as status,
    created_at,
    updated_at,
    0 as version
FROM public.users
ON CONFLICT (id) DO NOTHING;

-- Roles migration
INSERT INTO system_v2.roles (
    id,
    name,
    description,
    created_at
)
SELECT 
    id,
    role_name,
    description,
    COALESCE(created_at, NOW())
FROM public.roles
ON CONFLICT (id) DO NOTHING;

COMMIT;
```

### Data Validation Script

```java
@Component
public class DataMigrationValidator {
    
    @Autowired
    private JdbcTemplate v1JdbcTemplate;
    
    @Autowired
    private JdbcTemplate v2JdbcTemplate;
    
    public ValidationReport validateMigration() {
        ValidationReport report = new ValidationReport();
        
        // Validate record counts
        validateRecordCounts(report);
        
        // Validate data integrity
        validateDataIntegrity(report);
        
        // Validate relationships
        validateRelationships(report);
        
        // Validate business rules
        validateBusinessRules(report);
        
        return report;
    }
    
    private void validateRecordCounts(ValidationReport report) {
        Map<String, Long> v1Counts = getTableCounts(v1JdbcTemplate, "public");
        Map<String, Long> v2Counts = getTableCounts(v2JdbcTemplate, "system_v2");
        
        for (Map.Entry<String, Long> entry : v1Counts.entrySet()) {
            String table = entry.getKey();
            Long v1Count = entry.getValue();
            Long v2Count = v2Counts.get(mapTableName(table));
            
            if (!v1Count.equals(v2Count)) {
                report.addError(String.format(
                    "Count mismatch for %s: V1=%d, V2=%d",
                    table, v1Count, v2Count
                ));
            }
        }
    }
    
    private void validateDataIntegrity(ValidationReport report) {
        // Check for null values in required fields
        String query = """
            SELECT COUNT(*) FROM system_v2.users 
            WHERE username IS NULL OR email IS NULL
            """;
        
        Long nullCount = v2JdbcTemplate.queryForObject(query, Long.class);
        if (nullCount > 0) {
            report.addError("Found " + nullCount + " users with null required fields");
        }
        
        // Check for duplicate emails
        query = """
            SELECT email, COUNT(*) as cnt 
            FROM system_v2.users 
            GROUP BY email 
            HAVING COUNT(*) > 1
            """;
        
        List<Map<String, Object>> duplicates = v2JdbcTemplate.queryForList(query);
        if (!duplicates.isEmpty()) {
            report.addError("Found duplicate emails: " + duplicates);
        }
    }
}
```

## 🔌 API Compatibility Layer

### GraphQL Schema Compatibility

```graphql
# V2 schema with V1 compatibility
type User @deprecated(reason: "Use UserV2") {
  id: ID!
  username: String!
  email: String!
  # V1 compatibility fields
  isActive: Boolean! @deprecated(reason: "Use status field")
  createdDate: DateTime! @deprecated(reason: "Use createdAt")
}

type UserV2 {
  id: ID!
  username: String!
  email: String!
  status: UserStatus!
  roles: [Role!]!
  employee: Employee
  createdAt: DateTime!
  updatedAt: DateTime!
}

extend type Query {
  # V1 compatible queries
  getUser(id: ID!): User @deprecated(reason: "Use user query")
  getAllUsers: [User!]! @deprecated(reason: "Use users query")
  
  # V2 queries
  user(id: ID!): UserV2
  users(filter: UserFilter, page: PageInput): UserConnection!
}
```

### REST API Adapter

```java
@RestController
@RequestMapping("/api/v1")
@Deprecated
public class V1CompatibilityController {
    
    private final GraphQlClient graphQlClient;
    
    // V1 compatible endpoint
    @GetMapping("/users/{id}")
    public ResponseEntity<UserV1DTO> getUser(@PathVariable String id) {
        String query = """
            query GetUser($id: ID!) {
                user(id: $id) {
                    id
                    username
                    email
                    status
                    createdAt
                }
            }
            """;
        
        UserV2DTO v2User = graphQlClient.document(query)
            .variable("id", id)
            .retrieve("user")
            .toEntity(UserV2DTO.class)
            .block();
        
        // Convert V2 to V1 format
        UserV1DTO v1User = convertToV1Format(v2User);
        
        return ResponseEntity.ok(v1User);
    }
    
    private UserV1DTO convertToV1Format(UserV2DTO v2User) {
        return UserV1DTO.builder()
            .id(v2User.getId())
            .username(v2User.getUsername())
            .email(v2User.getEmail())
            .isActive("ACTIVE".equals(v2User.getStatus()))
            .createdDate(v2User.getCreatedAt())
            .build();
    }
}
```

## 🧪 Migration Testing

### Test Strategy

```java
@SpringBootTest
@TestPropertySource(properties = {
    "migration.mode=dual-write",
    "migration.v1.enabled=true",
    "migration.v2.enabled=true"
})
class MigrationIntegrationTest {
    
    @Autowired
    private MigrationService migrationService;
    
    @Test
    @DisplayName("Should maintain data consistency during dual-write")
    void dualWrite_ShouldMaintainConsistency() {
        // Create user in V1 format
        UserV1Request v1Request = createV1UserRequest();
        UserV1Response v1Response = migrationService.createUserV1(v1Request);
        
        // Verify user exists in both databases
        assertThat(v1DatabaseHasUser(v1Response.getId())).isTrue();
        assertThat(v2DatabaseHasUser(v1Response.getId())).isTrue();
        
        // Verify data consistency
        UserV1Data v1Data = getV1User(v1Response.getId());
        UserV2Data v2Data = getV2User(v1Response.getId());
        
        assertThat(v2Data.getUsername()).isEqualTo(v1Data.getUsername());
        assertThat(v2Data.getEmail()).isEqualTo(v1Data.getEmail());
    }
    
    @Test
    @DisplayName("Should handle rollback scenarios")
    void rollback_OnV2Failure_ShouldRevertV1() {
        // Simulate V2 failure
        when(v2Repository.save(any())).thenThrow(new RuntimeException("V2 failed"));
        
        // Attempt to create user
        assertThatThrownBy(() -> 
            migrationService.createUserWithDualWrite(createUserRequest())
        ).isInstanceOf(RuntimeException.class);
        
        // Verify V1 was rolled back
        assertThat(v1DatabaseHasUser(userId)).isFalse();
    }
}
```

## 📊 Migration Monitoring

### Monitoring Dashboard

```java
@RestController
@RequestMapping("/migration/metrics")
public class MigrationMetricsController {
    
    @Autowired
    private MigrationMetricsService metricsService;
    
    @GetMapping
    public MigrationMetrics getMetrics() {
        return MigrationMetrics.builder()
            .totalRecordsMigrated(metricsService.getTotalMigrated())
            .recordsPending(metricsService.getPendingCount())
            .migrationProgress(metricsService.getProgressPercentage())
            .errorCount(metricsService.getErrorCount())
            .averageMigrationTime(metricsService.getAverageMigrationTime())
            .estimatedCompletion(metricsService.getEstimatedCompletion())
            .build();
    }
    
    @GetMapping("/health")
    public MigrationHealth getHealth() {
        return MigrationHealth.builder()
            .v1Status(checkV1Health())
            .v2Status(checkV2Health())
            .dataSyncStatus(checkDataSync())
            .lastSyncTime(metricsService.getLastSyncTime())
            .syncLag(metricsService.getSyncLag())
            .build();
    }
}
```

## 🔄 Rollback Procedures

### Rollback Script

```bash
#!/bin/bash
# rollback_migration.sh

set -e

echo "Starting rollback to V1..."

# 1. Stop V2 services
kubectl scale deployment nexus-backend-v2 --replicas=0 -n nexus

# 2. Redirect all traffic to V1
kubectl patch service nexus-backend \
  -p '{"spec":{"selector":{"version":"v1"}}}' \
  -n nexus

# 3. Restore V1 database if needed
if [ "$1" == "--restore-db" ]; then
    echo "Restoring V1 database..."
    pg_restore -h $DB_HOST -U $DB_USER -d nexus_v1 < backup/v1_backup_latest.dump
fi

# 4. Verify V1 is working
curl -f http://api.nexus.example.com/health || exit 1

echo "Rollback completed successfully"
```

## 📝 Migration Checklist

### Pre-Migration

- [ ] Complete V1 data audit
- [ ] Backup V1 database
- [ ] Test migration scripts in staging
- [ ] Prepare rollback plan
- [ ] Train support team
- [ ] Notify stakeholders
- [ ] Schedule maintenance window

### During Migration

- [ ] Enable read-only mode on V1
- [ ] Run migration scripts
- [ ] Validate data migration
- [ ] Deploy V2 services
- [ ] Configure API gateway
- [ ] Run smoke tests
- [ ] Monitor error rates

### Post-Migration

- [ ] Verify all endpoints working
- [ ] Check data consistency
- [ ] Monitor performance metrics
- [ ] Review error logs
- [ ] Update documentation
- [ ] Communicate completion
- [ ] Plan V1 decommission

## 🚨 Risk Mitigation

### Risk Matrix

| Risk | Probability | Impact | Mitigation |
|------|------------|--------|------------|
| Data corruption | Low | High | Automated validation, backups |
| Performance degradation | Medium | Medium | Load testing, gradual rollout |
| API incompatibility | Low | High | Compatibility layer, versioning |
| Extended downtime | Low | High | Blue-green deployment |
| Rollback failure | Low | High | Tested rollback procedures |

## 📅 Decommission Plan

### V1 Sunset Timeline

```
Week 1-2: Monitor V2 stability
Week 3-4: Remove V1 from load balancer
Week 5-6: Archive V1 data
Week 7-8: Decommission V1 infrastructure
```

### Archive Strategy

```bash
# archive_v1.sh
#!/bin/bash

# Create archive directory
ARCHIVE_DIR="/archive/nexus-v1-$(date +%Y%m%d)"
mkdir -p $ARCHIVE_DIR

# Backup database
pg_dump -h $V1_DB_HOST -U $V1_DB_USER -d nexus_v1 > $ARCHIVE_DIR/database.sql

# Archive application logs
tar -czf $ARCHIVE_DIR/logs.tar.gz /var/log/nexus-v1/

# Archive configurations
cp -r /etc/nexus-v1/ $ARCHIVE_DIR/config/

# Create manifest
cat > $ARCHIVE_DIR/manifest.json <<EOF
{
  "version": "1.0.0",
  "archived_date": "$(date -u +%Y-%m-%dT%H:%M:%SZ)",
  "database_records": $(psql -h $V1_DB_HOST -U $V1_DB_USER -d nexus_v1 -t -c "SELECT COUNT(*) FROM users"),
  "final_commit": "$(git rev-parse HEAD)"
}
EOF

echo "Archive created: $ARCHIVE_DIR"
```

---

**Previous**: [[Ver2/07-Deployment-Guide|← Deployment Guide]]  
**Next**: [[Ver2/00-Overview|← Back to Overview]]