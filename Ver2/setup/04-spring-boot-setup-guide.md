# 04 - Spring Boot Application Setup Guide

## Overview
This guide covers the setup, configuration, and running of the NEXUS Backend Spring Boot microservices, including application properties, profiles, and service orchestration.

## Prerequisites
- Environment setup completed ([01 - Environment Setup Guide](01-environment-setup-guide.md))
- Podman/Docker configured ([02 - Podman Setup Guide](02-podman-setup-guide.md))
- PostgreSQL database ready ([03 - PostgreSQL Setup Guide](03-postgresql-setup-guide.md))
- Project cloned and dependencies installed

## 1. Project Structure Overview

### Multi-Module Maven Structure
```
nexus-backend/
├── pom.xml                           # Parent POM
├── nexus-common/                     # Shared utilities and configurations
├── nexus-gateway/                    # API Gateway service
├── nexus-employee-service/           # Employee management service
├── nexus-attendance-service/         # Attendance tracking service
├── nexus-leave-service/             # Leave management service
├── nexus-payroll-service/           # Payroll processing service
├── nexus-admin-service/             # User management service
├── nexus-notification-service/      # Notification service
├── nexus-reporting-service/         # Reporting service
├── scripts/                         # Utility scripts
└── docs/                           # Documentation
```

### Service Architecture
- **API Gateway (Port 8080)**: Entry point for all requests
- **Employee Service (Port 8081)**: Core HR functionality
- **Attendance Service (Port 8082)**: Time tracking and attendance
- **Leave Service (Port 8083)**: Leave requests and approvals
- **Payroll Service (Port 8084)**: Salary and payroll processing
- **Admin Service (Port 8085)**: User and system administration
- **Notification Service (Port 8086)**: Email, SMS, and push notifications
- **Reporting Service (Port 8087)**: Report generation and analytics

## 2. Initial Project Build

### Clean and Install All Modules
```bash
# Navigate to project root
cd nexus-backend

# Clean previous builds
mvn clean

# Install dependencies and build all modules
mvn clean install -DskipTests

# Build with tests (run after database setup)
mvn clean install
```

### Build Specific Service
```bash
# Build only employee service
mvn clean install -pl nexus-employee-service

# Build multiple services
mvn clean install -pl nexus-employee-service,nexus-gateway

# Build with dependencies
mvn clean install -pl nexus-employee-service -am
```

## 3. Application Configuration

### Environment-Specific Configuration Files

#### Development Configuration
Create `src/main/resources/application-dev.yml` for each service:

```yaml
# Employee Service - application-dev.yml
server:
  port: 8081
  servlet:
    context-path: /employee-service

spring:
  application:
    name: nexus-employee-service
    
  profiles:
    active: dev
    
  datasource:
    url: jdbc:postgresql://localhost:5432/nexus_hrms_dev
    username: ${DB_USERNAME:nexus_user}
    password: ${DB_PASSWORD:nexus_password}
    driver-class-name: org.postgresql.Driver
    
    # Connection pool configuration
    hikari:
      pool-name: EmployeeServiceHikariPool
      maximum-pool-size: 20
      minimum-idle: 5
      idle-timeout: 300000
      max-lifetime: 1200000
      connection-timeout: 20000
      leak-detection-threshold: 60000
      
  # JPA Configuration
  jpa:
    hibernate:
      ddl-auto: validate  # Flyway handles schema creation
    show-sql: false
    properties:
      hibernate:
        dialect: org.hibernate.dialect.PostgreSQLDialect
        format_sql: true
        use_sql_comments: true
        jdbc:
          batch_size: 20
        order_inserts: true
        order_updates: true
        generate_statistics: true
        
  # Flyway Configuration
  flyway:
    enabled: true
    locations: classpath:db/migration
    baseline-on-migrate: true
    validate-on-migrate: true
    clean-disabled: true
    table: flyway_schema_history_employee
    
  # GraphQL Configuration
  graphql:
    websocket:
      path: /graphql-ws
    path: /graphql
    
  # Security Configuration
  security:
    oauth2:
      resourceserver:
        jwt:
          jwk-set-uri: http://localhost:8080/auth/realms/nexus/protocol/openid-connect/certs
          
  # Redis Configuration (for caching)
  redis:
    host: localhost
    port: 6379
    timeout: 2000ms
    database: 0
    
  # Email Configuration (for notifications)
  mail:
    host: localhost
    port: 1025
    username: 
    password: 
    properties:
      mail:
        smtp:
          auth: false
          starttls:
            enable: false

# Management and Monitoring
management:
  endpoints:
    web:
      exposure:
        include: health,info,metrics,prometheus
      base-path: /actuator
  endpoint:
    health:
      show-details: when-authorized
  metrics:
    export:
      prometheus:
        enabled: true

# Custom Application Properties
nexus:
  employee:
    default-pagination-size: 20
    max-pagination-size: 100
    employee-code-prefix: "EMP"
    
  security:
    cors:
      allowed-origins: http://localhost:3000,http://localhost:4200
      allowed-methods: GET,POST,PUT,DELETE,OPTIONS
      allowed-headers: "*"
      allow-credentials: true
      
  notifications:
    email:
      enabled: true
      from: noreply@nexus.com
      templates-location: classpath:templates/email/
      
# Logging Configuration
logging:
  level:
    root: INFO
    com.systech.nexus: DEBUG
    org.springframework.graphql: DEBUG
    org.springframework.security: INFO
    org.hibernate.SQL: DEBUG
    org.hibernate.type.descriptor.sql.BasicBinder: TRACE
  pattern:
    console: "%d{yyyy-MM-dd HH:mm:ss} [%thread] %-5level %logger{36} - %msg%n"
    file: "%d{yyyy-MM-dd HH:mm:ss} [%thread] %-5level %logger{36} - %msg%n"
  file:
    name: logs/nexus-employee-service.log
```

#### Test Configuration
Create `src/test/resources/application-test.yml`:

```yaml
spring:
  application:
    name: nexus-employee-service-test
    
  profiles:
    active: test
    
  datasource:
    url: jdbc:tc:postgresql:15:///testdb
    driver-class-name: org.testcontainers.jdbc.ContainerDatabaseDriver
    
  jpa:
    hibernate:
      ddl-auto: create-drop
    show-sql: true
    properties:
      hibernate:
        format_sql: true
        
  flyway:
    enabled: false  # Let Hibernate create schema for tests
    
  # Disable Redis for tests
  cache:
    type: none
    
# Test-specific configuration
nexus:
  employee:
    default-pagination-size: 5
    max-pagination-size: 20
    
logging:
  level:
    root: WARN
    com.systech.nexus: DEBUG
```

### Global Configuration in Common Module
Create `nexus-common/src/main/resources/application.yml`:

```yaml
# Common configuration shared across all services
spring:
  jackson:
    serialization:
      write-dates-as-timestamps: false
    time-zone: UTC
    default-property-inclusion: NON_NULL
    
  # Common JPA settings
  jpa:
    open-in-view: false
    properties:
      hibernate:
        connection:
          provider_disables_autocommit: true
        jdbc:
          time_zone: UTC
        id:
          new_generator_mappings: true
        cache:
          use_second_level_cache: false
          use_query_cache: false
          
# Common management endpoints
management:
  endpoints:
    web:
      exposure:
        include: health,info,metrics
  endpoint:
    health:
      show-details: never
  info:
    env:
      enabled: true
  metrics:
    tags:
      application: ${spring.application.name}
      
# Common security settings
nexus:
  security:
    jwt:
      header: Authorization
      prefix: Bearer 
      expiration: 86400  # 24 hours in seconds
```

## 4. Service-Specific Setup

### Employee Service Setup
```bash
# Navigate to employee service
cd nexus-employee-service

# Copy configuration templates
cp src/main/resources/application.yml.template src/main/resources/application.yml
cp src/main/resources/application-dev.yml.template src/main/resources/application-dev.yml

# Build the service
mvn clean compile

# Run Flyway migrations
mvn flyway:migrate

# Start the service
mvn spring-boot:run -Dspring-boot.run.profiles=dev
```

### Gateway Service Setup
```bash
# Navigate to gateway service
cd nexus-gateway

# Configure routes in application-dev.yml
cat > src/main/resources/application-dev.yml << EOF
server:
  port: 8080

spring:
  application:
    name: nexus-gateway
  profiles:
    active: dev
  cloud:
    gateway:
      routes:
        - id: employee-service
          uri: lb://nexus-employee-service
          predicates:
            - Path=/api/employees/**
          filters:
            - StripPrefix=1
        - id: attendance-service
          uri: lb://nexus-attendance-service
          predicates:
            - Path=/api/attendance/**
          filters:
            - StripPrefix=1
        # Add more routes for other services
      discovery:
        locator:
          enabled: true
          lower-case-service-id: true

# Service discovery (if using Consul/Eureka)
eureka:
  client:
    service-url:
      defaultZone: http://localhost:8761/eureka/
  instance:
    prefer-ip-address: true

logging:
  level:
    org.springframework.cloud.gateway: DEBUG
EOF

# Start the gateway
mvn spring-boot:run -Dspring-boot.run.profiles=dev
```

## 5. Database Migration with Flyway

### Migration File Structure
Create migration files in `src/main/resources/db/migration/`:

```
db/migration/
├── V1__Create_base_schema.sql
├── V2__Create_employee_tables.sql
├── V3__Create_department_tables.sql
├── V4__Create_position_tables.sql
├── V5__Insert_master_data.sql
├── V6__Create_indexes.sql
└── V7__Create_triggers.sql
```

### Sample Migration File
Create `V1__Create_base_schema.sql`:
```sql
-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create audit table for tracking changes
CREATE TABLE audit_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    table_name VARCHAR(100) NOT NULL,
    operation VARCHAR(10) NOT NULL,
    old_data JSONB,
    new_data JSONB,
    changed_by VARCHAR(100),
    changed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create generic updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

### Run Migrations
```bash
# Run migrations for specific service
mvn flyway:migrate -pl nexus-employee-service

# Check migration status
mvn flyway:info -pl nexus-employee-service

# Validate migrations
mvn flyway:validate -pl nexus-employee-service

# Clean database (development only - DESTRUCTIVE)
# mvn flyway:clean -pl nexus-employee-service
```

## 6. Application Startup Scripts

### Individual Service Scripts
Create `scripts/start-employee-service.sh`:
```bash
#!/bin/bash

SERVICE_NAME="nexus-employee-service"
PROFILE="dev"
PORT="8081"

echo "Starting $SERVICE_NAME on port $PORT with profile $PROFILE..."

# Check if port is available
if lsof -Pi :$PORT -sTCP:LISTEN -t >/dev/null ; then
    echo "Port $PORT is already in use. Stopping existing service..."
    pkill -f "$SERVICE_NAME"
    sleep 2
fi

# Start the service
cd $SERVICE_NAME
mvn spring-boot:run \
    -Dspring-boot.run.profiles=$PROFILE \
    -Dspring-boot.run.jvmArguments="-Xmx1g -Xms512m" \
    -Dspring-boot.run.addResources=true &

# Store PID for later cleanup
echo $! > ../$SERVICE_NAME.pid

echo "$SERVICE_NAME started with PID $(cat ../$SERVICE_NAME.pid)"
echo "Service will be available at http://localhost:$PORT"
echo "Health check: http://localhost:$PORT/actuator/health"
```

### Full Environment Startup Script
Create `scripts/start-all-services.sh`:
```bash
#!/bin/bash

# Configuration
SERVICES=(
    "nexus-gateway:8080"
    "nexus-employee-service:8081"
    "nexus-attendance-service:8082"
    "nexus-leave-service:8083"
    "nexus-payroll-service:8084"
    "nexus-admin-service:8085"
    "nexus-notification-service:8086"
    "nexus-reporting-service:8087"
)

PROFILE="dev"
LOG_DIR="logs"

# Create logs directory
mkdir -p $LOG_DIR

echo "Starting NEXUS Backend Services..."
echo "Profile: $PROFILE"
echo "Log directory: $LOG_DIR"

# Function to start a service
start_service() {
    local service_info=$1
    local service_name=$(echo $service_info | cut -d: -f1)
    local port=$(echo $service_info | cut -d: -f2)
    
    echo "Starting $service_name on port $port..."
    
    # Check if service directory exists
    if [ ! -d "$service_name" ]; then
        echo "Warning: Directory $service_name not found. Skipping..."
        return
    fi
    
    # Check if port is available
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null ; then
        echo "Port $port is already in use. Skipping $service_name..."
        return
    fi
    
    # Start the service in background
    cd $service_name
    nohup mvn spring-boot:run \
        -Dspring-boot.run.profiles=$PROFILE \
        -Dspring-boot.run.jvmArguments="-Xmx1g -Xms512m" \
        -Dspring-boot.run.addResources=true \
        > ../$LOG_DIR/$service_name.log 2>&1 &
    
    # Store PID
    echo $! > ../$service_name.pid
    cd ..
    
    echo "$service_name started with PID $(cat $service_name.pid)"
    sleep 2
}

# Start all services
for service in "${SERVICES[@]}"; do
    start_service $service
done

echo ""
echo "All services started. Waiting for services to be ready..."
sleep 10

# Health check
echo ""
echo "Service Health Check:"
for service in "${SERVICES[@]}"; do
    service_name=$(echo $service | cut -d: -f1)
    port=$(echo $service | cut -d: -f2)
    
    if [ -f "$service_name.pid" ] && kill -0 $(cat $service_name.pid) 2>/dev/null; then
        health_url="http://localhost:$port/actuator/health"
        if curl -s -f $health_url >/dev/null; then
            echo "✅ $service_name - Running (Port $port)"
        else
            echo "⚠️  $service_name - Started but not responding (Port $port)"
        fi
    else
        echo "❌ $service_name - Failed to start"
    fi
done

echo ""
echo "Available endpoints:"
echo "- API Gateway: http://localhost:8080"
echo "- Employee Service: http://localhost:8081/actuator/health"
echo "- GraphQL Playground: http://localhost:8081/graphiql"
echo ""
echo "To stop all services: ./scripts/stop-all-services.sh"
```

### Service Stop Scripts
Create `scripts/stop-all-services.sh`:
```bash
#!/bin/bash

echo "Stopping all NEXUS Backend Services..."

# Stop services by PID
for pidfile in *.pid; do
    if [ -f "$pidfile" ]; then
        service_name=$(basename "$pidfile" .pid)
        pid=$(cat "$pidfile")
        
        if kill -0 $pid 2>/dev/null; then
            echo "Stopping $service_name (PID: $pid)..."
            kill $pid
            
            # Wait for graceful shutdown
            for i in {1..10}; do
                if ! kill -0 $pid 2>/dev/null; then
                    break
                fi
                sleep 1
            done
            
            # Force kill if still running
            if kill -0 $pid 2>/dev/null; then
                echo "Force stopping $service_name..."
                kill -9 $pid
            fi
        fi
        
        rm -f "$pidfile"
    fi
done

# Kill any remaining java processes (be careful!)
# pkill -f "spring-boot:run"

echo "All services stopped."
```

Make scripts executable:
```bash
chmod +x scripts/start-*.sh
chmod +x scripts/stop-*.sh
```

## 7. Development Workflow

### Daily Development Routine
```bash
# 1. Start infrastructure (database, redis, etc.)
./scripts/container-start.sh

# 2. Start application services
./scripts/start-all-services.sh

# 3. Verify everything is running
curl http://localhost:8080/actuator/health  # Gateway
curl http://localhost:8081/actuator/health  # Employee Service

# 4. After development work, stop services
./scripts/stop-all-services.sh
./scripts/container-stop.sh
```

### Hot Reload Development
For faster development cycles, enable hot reload:

```xml
<!-- Add to service pom.xml -->
<plugin>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-maven-plugin</artifactId>
    <configuration>
        <addResources>true</addResources>
        <fork>true</fork>
        <jvmArguments>
            -agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=5005
        </jvmArguments>
    </configuration>
</plugin>
```

Enable auto-restart in IDE:
1. **IntelliJ IDEA**: Enable "Build project automatically" and "Allow auto-make"
2. **VS Code**: Install Spring Boot Extension Pack

## 8. Testing Setup

### Run Tests
```bash
# Run all tests
mvn test

# Run tests for specific service
mvn test -pl nexus-employee-service

# Run integration tests
mvn verify

# Run tests with specific profile
mvn test -Dspring.profiles.active=test

# Run specific test class
mvn test -Dtest=EmployeeServiceTest -pl nexus-employee-service

# Skip tests during build
mvn clean install -DskipTests
```

### Test Configuration with TestContainers
Ensure `src/test/resources/application-test.yml` uses TestContainers:

```yaml
spring:
  datasource:
    url: jdbc:tc:postgresql:15:///testdb
    driver-class-name: org.testcontainers.jdbc.ContainerDatabaseDriver
  jpa:
    hibernate:
      ddl-auto: create-drop
```

## 9. Monitoring and Observability

### Application Metrics
Access metrics endpoints:
- Health: `http://localhost:8081/actuator/health`
- Metrics: `http://localhost:8081/actuator/metrics`
- Info: `http://localhost:8081/actuator/info`
- Prometheus: `http://localhost:8081/actuator/prometheus`

### Logging Configuration
Configure structured logging in `application-dev.yml`:

```yaml
logging:
  level:
    root: INFO
    com.systech.nexus: DEBUG
  pattern:
    console: "%d{yyyy-MM-dd HH:mm:ss} [%thread] %-5level [%X{traceId},%X{spanId}] %logger{36} - %msg%n"
  file:
    name: logs/nexus-${spring.application.name}.log
    max-size: 100MB
    max-history: 30
```

### Custom Health Indicators
Create custom health checks:

```java
@Component
public class DatabaseHealthIndicator implements HealthIndicator {
    
    @Autowired
    private DataSource dataSource;
    
    @Override
    public Health health() {
        try (Connection connection = dataSource.getConnection()) {
            if (connection.isValid(1000)) {
                return Health.up()
                    .withDetail("database", "Available")
                    .withDetail("validationQuery", "SELECT 1")
                    .build();
            }
        } catch (SQLException e) {
            return Health.down(e)
                .withDetail("database", "Unavailable")
                .build();
        }
        return Health.down()
            .withDetail("database", "Unknown")
            .build();
    }
}
```

## 10. GraphQL Development

### GraphQL Playground
Access GraphQL Playground at: `http://localhost:8081/graphiql`

### Sample Queries
Test employee service with these queries:

```graphql
# Query all employees
query GetEmployees {
  employees(
    filter: { status: ACTIVE }
    pagination: { page: 0, size: 10 }
  ) {
    edges {
      node {
        id
        employeeCode
        firstName
        lastName
        email
        status
        department {
          name
        }
        position {
          title
        }
      }
    }
    totalCount
    pageInfo {
      hasNextPage
      hasPreviousPage
    }
  }
}

# Create new employee
mutation CreateEmployee {
  createEmployee(
    input: {
      employeeCode: "EMP001"
      firstName: "John"
      lastName: "Doe"
      email: "john.doe@company.com"
      departmentId: "dept-uuid"
      positionId: "pos-uuid"
    }
  ) {
    id
    employeeCode
    firstName
    lastName
    email
    status
  }
}
```

## 11. Troubleshooting

### Common Issues

#### Port Already in Use
```bash
# Find process using port
lsof -i :8081

# Kill process
kill -9 <PID>

# Or kill all Java processes (careful!)
pkill -f java
```

#### Database Connection Issues
```bash
# Check database connectivity
psql -U nexus_user -h localhost -d nexus_hrms_dev

# Check connection pool
curl http://localhost:8081/actuator/metrics/hikaricp.connections.active
```

#### Memory Issues
```bash
# Increase heap size
export MAVEN_OPTS="-Xmx2g -Xms1g"

# Or in script
mvn spring-boot:run -Dspring-boot.run.jvmArguments="-Xmx2g -Xms1g"
```

#### ClassPath Issues
```bash
# Clean and rebuild
mvn clean compile

# Clear local maven repository
rm -rf ~/.m2/repository/com/systech/nexus
mvn clean install
```

### Service Dependencies
Ensure services start in correct order:
1. **Infrastructure**: PostgreSQL, Redis
2. **Gateway**: API Gateway service
3. **Core Services**: Employee, Admin services
4. **Supporting Services**: Notification, Reporting services

### Health Check Script
Create `scripts/health-check.sh`:
```bash
#!/bin/bash

SERVICES=(
    "Gateway:8080"
    "Employee:8081"
    "Attendance:8082"
    "Leave:8083"
    "Payroll:8084"
    "Admin:8085"
    "Notification:8086"
    "Reporting:8087"
)

echo "NEXUS Backend Health Check"
echo "=========================="

for service in "${SERVICES[@]}"; do
    name=$(echo $service | cut -d: -f1)
    port=$(echo $service | cut -d: -f2)
    
    if curl -s -f http://localhost:$port/actuator/health >/dev/null; then
        echo "✅ $name Service (Port $port) - Healthy"
    else
        echo "❌ $name Service (Port $port) - Unhealthy or Down"
    fi
done
```

## 12. Next Steps

After completing Spring Boot setup:
1. **Verify all services**: Run health checks
2. **Test GraphQL endpoints**: Use GraphQL Playground
3. **Run integration tests**: Execute test suites
4. **Set up CI/CD pipeline**: Automate builds and deployments
5. **Configure monitoring**: Set up metrics and logging
6. **Security testing**: Verify authentication and authorization
7. **Performance testing**: Load test critical endpoints

## 13. Production Considerations

### Configuration Management
- Use **Spring Cloud Config** for centralized configuration
- **Externalize secrets** using environment variables or secret management systems
- **Profile-specific configuration** for different environments

### Performance Optimization
- **Connection pooling**: Optimize database connection pools
- **Caching**: Implement Redis caching for frequently accessed data
- **Async processing**: Use `@Async` for non-blocking operations
- **Database optimization**: Monitor and optimize slow queries

### Security
- **JWT validation**: Ensure proper token validation
- **CORS configuration**: Configure appropriate CORS policies
- **Rate limiting**: Implement API rate limiting
- **Input validation**: Validate all input data

---
**Last Updated**: 2024-01-15  
**Version**: 1.0.0