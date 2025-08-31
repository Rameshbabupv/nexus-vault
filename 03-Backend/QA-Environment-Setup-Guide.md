# QA Environment Setup Guide - NEXUS Backend

**Document Version**: 1.0  
**Created**: 2025-08-31  
**Target Audience**: QA Engineers & Backend Testers  
**Status**: Active  

---

## 🎯 Overview

This guide provides step-by-step instructions for QA engineers to set up a complete testing environment for the NEXUS Backend HRMS application. The setup includes PostgreSQL database, Spring Boot application, and GraphQL API testing tools.

**Estimated Setup Time**: 45-60 minutes  
**Environment Type**: Local development with containerized database

---

## ✅ Prerequisites

### System Requirements
- **Operating System**: macOS 10.15+ or Windows 10+ or Ubuntu 18.04+
- **RAM**: Minimum 8GB, Recommended 16GB
- **Storage**: 10GB free space
- **Network**: Stable internet connection for downloads

### Required Software Installation

#### 1. Java Development Kit (JDK) 17
**macOS/Linux:**
```bash
# Using SDKMAN (Recommended)
curl -s "https://get.sdkman.io" | bash
source ~/.sdkman/bin/sdkman-init.sh
sdk install java 17.0.7-tem
sdk use java 17.0.7-tem

# Verify installation
java -version
javac -version
```

**Windows:**
1. Download Oracle JDK 17 from [Oracle's website](https://www.oracle.com/java/technologies/javase/jdk17-archive-downloads.html)
2. Run installer and follow setup wizard
3. Add JAVA_HOME to system environment variables
4. Verify: Open Command Prompt → `java -version`

#### 2. Apache Maven 3.9+
**macOS/Linux:**
```bash
# Using SDKMAN
sdk install maven 3.9.4

# Or using package manager
# macOS: brew install maven
# Ubuntu: sudo apt install maven

# Verify installation
mvn -version
```

**Windows:**
1. Download Maven from [Apache Maven website](https://maven.apache.org/download.cgi)
2. Extract to `C:\Program Files\Apache\maven`
3. Add Maven bin directory to PATH environment variable
4. Verify: `mvn -version`

#### 3. Podman (Container Platform)
**macOS:**
```bash
# Install using Homebrew
brew install podman
podman machine init
podman machine start

# Verify installation
podman version
```

**Windows:**
1. Download Podman Desktop from [containers.github.io](https://podman.io/)
2. Install Podman Desktop application
3. Start Podman machine from the desktop app
4. Verify: `podman version`

**Linux:**
```bash
# Ubuntu/Debian
sudo apt-get update
sudo apt-get install podman

# Verify installation
podman version
```

#### 4. Git Version Control
**Installation:**
- macOS: `brew install git` or download from [git-scm.com](https://git-scm.com/)
- Windows: Download from [git-scm.com](https://git-scm.com/)
- Linux: `sudo apt install git`

**Verify:** `git --version`

---

## 🗄️ Database Setup with Podman

### Step 1: Start Podman Services
```bash
# Start Podman machine (required on macOS/Windows)
podman machine start

# Verify Podman is running
podman info
```

### Step 2: Create PostgreSQL Container
```bash
# Create and start PostgreSQL 16 container
podman run -d \
  --name pgdb \
  -e POSTGRES_USER=admin \
  -e POSTGRES_PASSWORD=secret \
  -e POSTGRES_DB=mydb \
  -p 5432:5432 \
  postgres:16

# Verify container is running
podman ps
```

### Step 3: Create pgAdmin Container (Optional - Web Interface)
```bash
# Create pgAdmin container for database management
podman run -d \
  --name pgadmin \
  -e PGADMIN_DEFAULT_EMAIL=admin@nexus.com \
  -e PGADMIN_DEFAULT_PASSWORD=admin123 \
  -p 8080:80 \
  dpage/pgadmin4:latest

# Verify pgAdmin is accessible
curl -I http://localhost:8080
```

### Step 4: Create NEXUS Databases
```bash
# Connect to PostgreSQL container
podman exec -it pgdb psql -U admin -d mydb

# Inside PostgreSQL prompt, create NEXUS databases:
CREATE DATABASE nexus_hrms_dev OWNER admin;
CREATE DATABASE nexus_hrms_test OWNER admin;

# Verify databases were created
\l

# Exit PostgreSQL prompt
\q
```

### Step 5: Test Database Connectivity
```bash
# Test development database connection
podman exec pgdb psql -U admin -d nexus_hrms_dev -c "SELECT 'Development DB Connected!' as status;"

# Test test database connection
podman exec pgdb psql -U admin -d nexus_hrms_test -c "SELECT 'Test DB Connected!' as status;"
```

---

## 🔧 NEXUS Backend Application Setup

### Step 1: Clone Repository
```bash
# Clone the backend repository
git clone https://github.com/your-org/nexus-backend.git
cd nexus-backend

# Verify project structure
ls -la
```

### Step 2: Configure Application Properties
Create or verify `src/main/resources/application-dev.yml`:
```yaml
spring:
  application:
    name: nexus-backend-dev
  
  datasource:
    url: jdbc:postgresql://localhost:5432/nexus_hrms_dev
    username: admin
    password: secret
    driver-class-name: org.postgresql.Driver
  
  jpa:
    hibernate:
      ddl-auto: update
    show-sql: true
    properties:
      hibernate:
        format_sql: true
        dialect: org.hibernate.dialect.PostgreSQLDialect
  
  graphql:
    graphiql:
      enabled: true
      path: /graphiql
    path: /graphql
  
  security:
    jwt:
      secret: test-secret-key-for-development-only
      expiration: 28800000 # 8 hours
      refresh-expiration: 2592000000 # 30 days

server:
  port: 8080

logging:
  level:
    com.systech.nexus: DEBUG
    org.springframework.graphql: DEBUG
```

### Step 3: Build and Test the Application
```bash
# Clean and install dependencies
mvn clean install

# Run tests to verify setup
mvn test

# Start the application in development mode
mvn spring-boot:run -Dspring-boot.run.profiles=dev
```

### Step 4: Verify Application Startup
**Check application logs for:**
- ✅ "Started NexusApplication in X.XXX seconds"
- ✅ Database connection successful
- ✅ GraphQL schema loaded
- ✅ No startup errors

**Test endpoints:**
```bash
# Health check
curl http://localhost:8080/actuator/health

# GraphiQL interface (open in browser)
open http://localhost:8080/graphiql
```

---

## 🧪 Database Backup and Restore Setup

### Creating Database Backup
```bash
# Create backup directory
mkdir -p ~/nexus-backups

# Backup development database
podman exec pgdb pg_dump -U admin -d nexus_hrms_dev > ~/nexus-backups/nexus_dev_$(date +%Y%m%d_%H%M%S).sql

# Backup test database
podman exec pgdb pg_dump -U admin -d nexus_hrms_test > ~/nexus-backups/nexus_test_$(date +%Y%m%d_%H%M%S).sql
```

### Restoring Database from Backup
```bash
# Stop application first
# Ctrl+C in the terminal running Spring Boot

# Drop and recreate database (CAREFUL!)
podman exec -it pgdb psql -U admin -d mydb -c "DROP DATABASE IF EXISTS nexus_hrms_dev;"
podman exec -it pgdb psql -U admin -d mydb -c "CREATE DATABASE nexus_hrms_dev OWNER admin;"

# Restore from backup
cat ~/nexus-backups/nexus_dev_backup.sql | podman exec -i pgdb psql -U admin -d nexus_hrms_dev
```

### Creating Test Data Script
Create `~/nexus-backups/sample-test-data.sql`:
```sql
-- Sample test data for QA testing
-- Connect to nexus_hrms_dev database first

-- Insert sample departments
INSERT INTO departments (id, name, description, is_active) VALUES 
('550e8400-e29b-41d4-a716-446655440001', 'Engineering', 'Software Development Team', true),
('550e8400-e29b-41d4-a716-446655440002', 'Human Resources', 'HR and Talent Management', true),
('550e8400-e29b-41d4-a716-446655440003', 'Finance', 'Finance and Accounting', true);

-- Insert sample employees
INSERT INTO employees (id, employee_code, first_name, last_name, email, hire_date, employment_type, status, department_id) VALUES
('660e8400-e29b-41d4-a716-446655440001', 'EMP001', 'John', 'Doe', 'john.doe@nexus.com', CURRENT_DATE, 'FULL_TIME', 'ACTIVE', '550e8400-e29b-41d4-a716-446655440001'),
('660e8400-e29b-41d4-a716-446655440002', 'EMP002', 'Jane', 'Smith', 'jane.smith@nexus.com', CURRENT_DATE, 'FULL_TIME', 'ACTIVE', '550e8400-e29b-41d4-a716-446655440002');

-- Insert sample users
INSERT INTO users (id, username, employee_id, is_active, is_locked) VALUES
('770e8400-e29b-41d4-a716-446655440001', 'john.doe', '660e8400-e29b-41d4-a716-446655440001', true, false),
('770e8400-e29b-41d4-a716-446655440002', 'jane.smith', '660e8400-e29b-41d4-a716-446655440002', true, false);
```

---

## 📋 Environment Validation Checklist

### ✅ Validation Steps
Run these commands to verify your setup:

```bash
# 1. Java version check
java -version | grep "17"

# 2. Maven version check
mvn -version | grep "Apache Maven 3.9"

# 3. Podman status check
podman ps | grep pgdb

# 4. Database connectivity check
podman exec pgdb psql -U admin -d nexus_hrms_dev -c "\l"

# 5. Spring Boot application health check
curl -s http://localhost:8080/actuator/health | grep '"status":"UP"'

# 6. GraphiQL interface check
curl -I http://localhost:8080/graphiql | grep "200"
```

### ✅ Expected Results
- Java 17.x.x installed ✓
- Maven 3.9.x installed ✓
- PostgreSQL container running ✓
- Databases created and accessible ✓
- Spring Boot application starts successfully ✓
- GraphiQL interface accessible ✓

---

## 🔧 Troubleshooting Common Issues

### Issue 1: Java Version Conflicts
**Problem**: Multiple Java versions installed
**Solution:**
```bash
# List all Java versions
sdk list java

# Switch to Java 17
sdk use java 17.0.7-tem

# Make it default
sdk default java 17.0.7-tem
```

### Issue 2: Podman Connection Issues
**Problem**: Can't connect to Podman containers
**Solution:**
```bash
# Restart Podman machine
podman machine stop
podman machine start

# Check container status
podman ps -a

# Restart PostgreSQL container
podman restart pgdb
```

### Issue 3: Database Connection Failed
**Problem**: Spring Boot can't connect to database
**Solution:**
```bash
# Check if PostgreSQL is accepting connections
podman exec pgdb pg_isready -U admin

# Check PostgreSQL logs
podman logs pgdb

# Verify database exists
podman exec pgdb psql -U admin -l | grep nexus_hrms
```

### Issue 4: Port Conflicts
**Problem**: Port 8080 or 5432 already in use
**Solution:**
```bash
# Find process using port
lsof -i :8080
lsof -i :5432

# Kill process or change port in application.yml
# For Spring Boot, add: server.port=8081
```

### Issue 5: Maven Build Failures
**Problem**: Dependencies not downloading
**Solution:**
```bash
# Clear Maven cache
rm -rf ~/.m2/repository

# Retry build with debug
mvn clean install -X

# Skip tests if needed temporarily
mvn clean install -DskipTests
```

---

## 📞 Support and Next Steps

### Getting Help
- **Technical Issues**: Contact Backend Team Lead
- **Environment Issues**: Contact DevOps Team
- **Testing Questions**: Contact QA Lead

### Next Steps
Once your environment is set up:
1. Review [GraphQL API Testing Guide](GraphQL-API-Testing-Guide.md)
2. Set up [Postman Collections](Postman-Collection-Documentation.md)
3. Learn [Database Testing Procedures](Database-Testing-Procedures.md)
4. Start with [Test Execution Playbook](Test-Execution-Playbook.md)

---

**Document Maintained By**: QA Team  
**Last Updated**: August 31, 2025  
**Review Schedule**: Monthly during active development

*Environment setup complete! Ready for comprehensive NEXUS Backend testing! 🚀*