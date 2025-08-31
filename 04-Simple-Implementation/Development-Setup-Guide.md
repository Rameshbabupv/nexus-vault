# Development Setup Guide
## NEXUS Backend HRMS - Local Development Environment

**Version**: 1.0  
**Created**: August 31, 2025  
**Model Used**: Claude Opus 4.1 (claude-opus-4-1-20250805)  
**Target**: Local development environment setup  
**Approach**: Test-Driven Development with Podman containers  

---

## 🎯 Setup Overview

This guide helps you set up a complete local development environment for NEXUS Backend HRMS using Test-Driven Development (TDD) methodology with Podman containers.

### Prerequisites Checklist
```yaml
Required Software:
  ✓ Java 17+ (OpenJDK recommended)
  ✓ Maven 3.9+
  ✓ Podman 4.0+ (or Docker)
  ✓ Git 2.30+
  ✓ IDE (IntelliJ IDEA Ultimate recommended)
  ✓ PostgreSQL client tools (psql)
  ✓ Postman or GraphQL Playground (API testing)

Development Tools:
  ✓ JUnit 5 (testing framework)
  ✓ TestContainers (integration testing)
  ✓ Spring Boot DevTools (hot reload)
  ✓ GraphQL schema validation tools
```

---

## 🚀 Quick Start (TL;DR)

```bash
# 1. Clone and setup project
git clone <repository-url>
cd nexus-backend
git checkout -b feature/initial-setup

# 2. Start database
podman-compose up -d postgres

# 3. Run tests (TDD approach)
mvn test

# 4. Start application
mvn spring-boot:run

# 5. Verify setup
curl http://localhost:8080/actuator/health
```

---

## 📋 Detailed Setup Instructions

### 1. Java Development Kit Setup

#### Install OpenJDK 17
```bash
# macOS (using Homebrew)
brew install openjdk@17
echo 'export PATH="/opt/homebrew/opt/openjdk@17/bin:$PATH"' >> ~/.zshrc

# Ubuntu/Debian
sudo apt update
sudo apt install openjdk-17-jdk

# Windows (using Chocolatey)
choco install openjdk17

# Verify installation
java -version
javac -version
```

#### Configure JAVA_HOME
```bash
# Add to ~/.zshrc, ~/.bashrc, or ~/.bash_profile
export JAVA_HOME=/usr/lib/jvm/java-17-openjdk  # Linux
export JAVA_HOME=/opt/homebrew/opt/openjdk@17   # macOS
export PATH=$JAVA_HOME/bin:$PATH

# Verify
echo $JAVA_HOME
```

### 2. Maven Setup

#### Install Maven 3.9+
```bash
# macOS
brew install maven

# Ubuntu/Debian
sudo apt install maven

# Windows
choco install maven

# Verify installation
mvn -version
```

#### Configure Maven Settings
```xml
<!-- ~/.m2/settings.xml -->
<settings xmlns="http://maven.apache.org/SETTINGS/1.0.0">
    <profiles>
        <profile>
            <id>nexus-dev</id>
            <properties>
                <maven.compiler.source>17</maven.compiler.source>
                <maven.compiler.target>17</maven.compiler.target>
            </properties>
        </profile>
    </profiles>
    
    <activeProfiles>
        <activeProfile>nexus-dev</activeProfile>
    </activeProfiles>
</settings>
```

### 3. Podman Setup

#### Install Podman
```bash
# macOS
brew install podman
podman machine init
podman machine start

# Ubuntu/Debian
sudo apt update
sudo apt install podman

# Windows (using WSL2)
# Follow official Podman Windows installation guide

# Verify installation
podman version
podman info
```

#### Install Podman Compose
```bash
# Install podman-compose (Docker Compose alternative)
pip3 install podman-compose

# Or use docker-compose with Podman
export DOCKER_HOST=unix:///run/user/$UID/podman/podman.sock

# Verify
podman-compose version
```

---

## 🗃️ Project Structure Setup

### 1. Initialize Spring Boot Project

#### Project Structure
```
nexus-backend/
├── pom.xml                     # Maven configuration
├── src/
│   ├── main/
│   │   ├── java/
│   │   │   └── com/systech/nexus/
│   │   │       ├── NexusApplication.java
│   │   │       ├── config/           # Configuration classes
│   │   │       ├── security/         # Security implementation
│   │   │       ├── graphql/          # GraphQL resolvers
│   │   │       ├── module/           # Business modules
│   │   │       │   ├── employee/
│   │   │       │   ├── attendance/
│   │   │       │   ├── leave/
│   │   │       │   └── payroll/
│   │   │       └── common/           # Shared utilities
│   │   └── resources/
│   │       ├── application.yml       # Main configuration
│   │       ├── application-dev.yml   # Development config
│   │       ├── application-test.yml  # Test configuration
│   │       ├── graphql/              # GraphQL schemas
│   │       └── db/migration/         # Flyway migrations
│   └── test/
│       ├── java/                     # Test classes
│       └── resources/                # Test resources
├── docker-compose/
│   ├── docker-compose.dev.yml       # Development containers
│   └── docker-compose.test.yml      # Testing containers
├── scripts/
│   ├── setup-dev.sh                 # Development setup script
│   └── run-tests.sh                 # Test execution script
├── .env.example                     # Environment variables template
├── .gitignore                       # Git ignore rules
└── README.md                        # Project documentation
```

### 2. Maven Configuration (pom.xml)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    
    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>3.2.0</version>
        <relativePath/>
    </parent>
    
    <groupId>com.systech</groupId>
    <artifactId>nexus-backend</artifactId>
    <version>1.0.0-SNAPSHOT</version>
    <packaging>jar</packaging>
    
    <name>NEXUS Backend HRMS</name>
    <description>Monolithic HRMS Backend for Small-Medium Organizations</description>
    
    <properties>
        <java.version>17</java.version>
        <maven.compiler.source>17</maven.compiler.source>
        <maven.compiler.target>17</maven.compiler.target>
        <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
        
        <!-- Testing -->
        <testcontainers.version>1.19.3</testcontainers.version>
        <junit.version>5.10.1</junit.version>
        
        <!-- GraphQL -->
        <graphql-spring-boot-starter.version>15.0.0</graphql-spring-boot-starter.version>
        
        <!-- Database -->
        <postgresql.version>42.7.1</postgresql.version>
        <flyway.version>9.22.3</flyway.version>
    </properties>
    
    <dependencies>
        <!-- Spring Boot Starters -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
        </dependency>
        
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-data-jpa</artifactId>
        </dependency>
        
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-security</artifactId>
        </dependency>
        
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-validation</artifactId>
        </dependency>
        
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-actuator</artifactId>
        </dependency>
        
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-devtools</artifactId>
            <scope>runtime</scope>
            <optional>true</optional>
        </dependency>
        
        <!-- GraphQL -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-graphql</artifactId>
        </dependency>
        
        <!-- Database -->
        <dependency>
            <groupId>org.postgresql</groupId>
            <artifactId>postgresql</artifactId>
            <version>${postgresql.version}</version>
        </dependency>
        
        <dependency>
            <groupId>org.flywaydb</groupId>
            <artifactId>flyway-core</artifactId>
            <version>${flyway.version}</version>
        </dependency>
        
        <!-- JWT -->
        <dependency>
            <groupId>io.jsonwebtoken</groupId>
            <artifactId>jjwt-api</artifactId>
            <version>0.12.3</version>
        </dependency>
        
        <dependency>
            <groupId>io.jsonwebtoken</groupId>
            <artifactId>jjwt-impl</artifactId>
            <version>0.12.3</version>
            <scope>runtime</scope>
        </dependency>
        
        <dependency>
            <groupId>io.jsonwebtoken</groupId>
            <artifactId>jjwt-jackson</artifactId>
            <version>0.12.3</version>
            <scope>runtime</scope>
        </dependency>
        
        <!-- Testing Dependencies -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-test</artifactId>
            <scope>test</scope>
        </dependency>
        
        <dependency>
            <groupId>org.springframework.security</groupId>
            <artifactId>spring-security-test</artifactId>
            <scope>test</scope>
        </dependency>
        
        <dependency>
            <groupId>org.springframework.graphql</groupId>
            <artifactId>spring-graphql-test</artifactId>
            <scope>test</scope>
        </dependency>
        
        <!-- TestContainers for Integration Testing -->
        <dependency>
            <groupId>org.testcontainers</groupId>
            <artifactId>junit-jupiter</artifactId>
            <version>${testcontainers.version}</version>
            <scope>test</scope>
        </dependency>
        
        <dependency>
            <groupId>org.testcontainers</groupId>
            <artifactId>postgresql</artifactId>
            <version>${testcontainers.version}</version>
            <scope>test</scope>
        </dependency>
        
        <!-- Utilities -->
        <dependency>
            <groupId>org.apache.commons</groupId>
            <artifactId>commons-lang3</artifactId>
        </dependency>
        
        <dependency>
            <groupId>org.mapstruct</groupId>
            <artifactId>mapstruct</artifactId>
            <version>1.5.5.Final</version>
        </dependency>
        
        <dependency>
            <groupId>org.mapstruct</groupId>
            <artifactId>mapstruct-processor</artifactId>
            <version>1.5.5.Final</version>
            <scope>provided</scope>
        </dependency>
    </dependencies>
    
    <build>
        <plugins>
            <plugin>
                <groupId>org.springframework.boot</groupId>
                <artifactId>spring-boot-maven-plugin</artifactId>
            </plugin>
            
            <!-- Flyway Plugin for Database Migrations -->
            <plugin>
                <groupId>org.flywaydb</groupId>
                <artifactId>flyway-maven-plugin</artifactId>
                <version>${flyway.version}</version>
                <configuration>
                    <url>jdbc:postgresql://localhost:5432/nexus_dev</url>
                    <user>nexus_user</user>
                    <password>nexus_password</password>
                </configuration>
            </plugin>
            
            <!-- Surefire Plugin for Tests -->
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-surefire-plugin</artifactId>
                <configuration>
                    <includes>
                        <include>**/*Test.java</include>
                        <include>**/*Tests.java</include>
                    </includes>
                </configuration>
            </plugin>
            
            <!-- Failsafe Plugin for Integration Tests -->
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-failsafe-plugin</artifactId>
                <configuration>
                    <includes>
                        <include>**/*IT.java</include>
                        <include>**/*IntegrationTest.java</include>
                    </includes>
                </configuration>
                <executions>
                    <execution>
                        <goals>
                            <goal>integration-test</goal>
                            <goal>verify</goal>
                        </goals>
                    </execution>
                </executions>
            </plugin>
            
            <!-- JaCoCo Plugin for Code Coverage -->
            <plugin>
                <groupId>org.jacoco</groupId>
                <artifactId>jacoco-maven-plugin</artifactId>
                <version>0.8.11</version>
                <executions>
                    <execution>
                        <goals>
                            <goal>prepare-agent</goal>
                        </goals>
                    </execution>
                    <execution>
                        <id>report</id>
                        <phase>test</phase>
                        <goals>
                            <goal>report</goal>
                        </goals>
                    </execution>
                </executions>
            </plugin>
        </plugins>
    </build>
</project>
```

---

## 🗃️ Database Connection Guide

### Podman + PostgreSQL + pgAdmin Setup (Mac)

This section provides the actual connection details for the PostgreSQL container setup.

#### pgAdmin Web UI Access
- **URL**: `http://localhost:8080` (or configured pgAdmin port)
- **Email**: `admin@example.com`
- **Password**: `admin`

#### PostgreSQL Container Details
- **Container Name**: `pgdb`
- **Host**: `localhost` (from host machine) / `host.containers.internal` (from pgAdmin)
- **Port**: `5432`
- **Username**: `admin`
- **Password**: `secret`
- **Volume**: `pgdata` → `/var/lib/postgresql/data`

#### Available Databases
- `nexus_hrms_dev` - Primary development database
- `nexus_hrms_test` - Testing database  
- `mydb` - Default database
- `postgres` - System database

#### Command Line Access
```bash
# View container logs
podman logs --tail=50 pgdb

# Inspect container environment
podman inspect pgdb --format '{{range .Config.Env}}{{println .}}{{end}}'

# Connect directly to database
podman exec -it pgdb psql -U admin -d nexus_hrms_dev

# Connect using host psql client
psql -h localhost -p 5432 -U admin -d nexus_hrms_dev

# One-liner: List all user tables (exclude system schemas)
psql -h localhost -p 5432 -U admin -d nexus_hrms_dev -c "SELECT table_schema, table_name FROM information_schema.tables WHERE table_schema NOT IN ('pg_catalog','information_schema') ORDER BY 1,2;"
```

#### Connection String Examples
```bash
# For Spring Boot application.yml
jdbc:postgresql://localhost:5432/nexus_hrms_dev

# For pgAdmin connection from container
host.containers.internal:5432

# For external tools
postgresql://admin:secret@localhost:5432/nexus_hrms_dev
```

#### Quick Database Verification
```bash
# Test connection
pg_isready -h localhost -p 5432 -U admin

# Run simple query
echo "SELECT version();" | psql -h localhost -p 5432 -U admin -d nexus_hrms_dev
```

---

## 🐳 Container Setup

### 1. Development Docker Compose

#### docker-compose/docker-compose.dev.yml
```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    container_name: pgdb
    environment:
      POSTGRES_DB: mydb
      POSTGRES_USER: admin
      POSTGRES_PASSWORD: secret
      POSTGRES_INITDB_ARGS: "--encoding=UTF8 --lc-collate=C --lc-ctype=C"
    ports:
      - "5432:5432"
    volumes:
      - postgres_dev_data:/var/lib/postgresql/data
      - ./init-scripts:/docker-entrypoint-initdb.d
    networks:
      - nexus-network
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U admin -d mydb"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 30s

  postgres-test:
    image: postgres:15-alpine
    container_name: nexus-postgres-test
    environment:
      POSTGRES_DB: nexus_hrms_test
      POSTGRES_USER: admin
      POSTGRES_PASSWORD: secret
    ports:
      - "5433:5432"
    volumes:
      - postgres_test_data:/var/lib/postgresql/data
    networks:
      - nexus-network
    profiles:
      - testing

  redis:
    image: redis:7-alpine
    container_name: nexus-redis-dev
    ports:
      - "6379:6379"
    volumes:
      - redis_dev_data:/data
    networks:
      - nexus-network
    command: redis-server --appendonly yes

volumes:
  postgres_dev_data:
  postgres_test_data:
  redis_dev_data:

networks:
  nexus-network:
    driver: bridge
```

### 2. Environment Configuration

#### .env.example
```bash
# Database Configuration (Podman + PostgreSQL + pgAdmin Setup)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=nexus_hrms_dev
DB_USERNAME=admin
DB_PASSWORD=secret
DB_SCHEMA=public

# Alternative databases available in same container
# DB_NAME=nexus_hrms_test  # For testing
# DB_NAME=mydb             # Default database
# DB_NAME=postgres         # System database

# Test Database
TEST_DB_HOST=localhost
TEST_DB_PORT=5432
TEST_DB_NAME=nexus_hrms_test
TEST_DB_USERNAME=admin
TEST_DB_PASSWORD=secret

# pgAdmin Web UI Access
PGADMIN_EMAIL=admin@example.com
PGADMIN_PASSWORD=admin
PGADMIN_PORT=8080

# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRATION=28800  # 8 hours in seconds
JWT_REFRESH_EXPIRATION=2592000  # 30 days

# Application Configuration
SERVER_PORT=8080
LOGGING_LEVEL_ROOT=INFO
LOGGING_LEVEL_COM_SYSTECH_NEXUS=DEBUG

# Development Settings
SPRING_PROFILES_ACTIVE=dev
SPRING_DEVTOOLS_RESTART_ENABLED=true
SPRING_JPA_SHOW_SQL=true
SPRING_JPA_FORMAT_SQL=true

# Testing Settings
TESTCONTAINERS_REUSE_ENABLE=true
```

### 3. Application Configuration

#### src/main/resources/application.yml
```yaml
spring:
  profiles:
    active: ${SPRING_PROFILES_ACTIVE:dev}
  
  application:
    name: nexus-backend
  
  datasource:
    url: jdbc:postgresql://${DB_HOST:localhost}:${DB_PORT:5432}/${DB_NAME:nexus_hrms_dev}
    username: ${DB_USERNAME:admin}
    password: ${DB_PASSWORD:secret}
    driver-class-name: org.postgresql.Driver
  
  jpa:
    hibernate:
      ddl-auto: validate
    show-sql: ${SPRING_JPA_SHOW_SQL:false}
    format-sql: ${SPRING_JPA_FORMAT_SQL:false}
    properties:
      hibernate:
        dialect: org.hibernate.dialect.PostgreSQLDialect
        format_sql: true
        use_sql_comments: true
        jdbc:
          time_zone: UTC
  
  flyway:
    locations: classpath:db/migration
    baseline-on-migrate: true
    validate-on-migrate: true
  
  graphql:
    graphiql:
      enabled: true
      path: /graphiql
    path: /graphql
    websocket:
      path: /graphql-ws
  
  security:
    user:
      name: admin
      password: admin
      roles: ADMIN

server:
  port: ${SERVER_PORT:8080}
  servlet:
    context-path: /

management:
  endpoints:
    web:
      exposure:
        include: health,info,metrics,prometheus
  endpoint:
    health:
      show-details: always
  health:
    db:
      enabled: true

logging:
  level:
    root: ${LOGGING_LEVEL_ROOT:INFO}
    com.systech.nexus: ${LOGGING_LEVEL_COM_SYSTECH_NEXUS:DEBUG}
    org.springframework.security: DEBUG
    org.springframework.graphql: DEBUG
  pattern:
    console: "%d{yyyy-MM-dd HH:mm:ss} - %msg%n"
    file: "%d{yyyy-MM-dd HH:mm:ss} [%thread] %-5level %logger{36} - %msg%n"

nexus:
  jwt:
    secret: ${JWT_SECRET:default-secret-change-in-production}
    expiration: ${JWT_EXPIRATION:28800}
    refresh-expiration: ${JWT_REFRESH_EXPIRATION:2592000}
  
  cors:
    allowed-origins: 
      - "http://localhost:3000"
      - "http://localhost:4200"
    allowed-methods:
      - GET
      - POST
      - PUT
      - DELETE
      - OPTIONS
    allowed-headers:
      - "*"
    allow-credentials: true
```

#### src/main/resources/application-dev.yml
```yaml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/nexus_hrms_dev
    username: admin
    password: secret
  
  jpa:
    show-sql: true
    format-sql: true
    properties:
      hibernate:
        show_sql: true
        format_sql: true
  
  devtools:
    restart:
      enabled: ${SPRING_DEVTOOLS_RESTART_ENABLED:true}
    livereload:
      enabled: true

logging:
  level:
    com.systech.nexus: DEBUG
    org.springframework.web: DEBUG
    org.hibernate.SQL: DEBUG
    org.hibernate.type.descriptor.sql.BasicBinder: TRACE
```

#### src/main/resources/application-test.yml
```yaml
spring:
  datasource:
    url: jdbc:h2:mem:testdb
    driver-class-name: org.h2.Driver
    username: sa
    password: password
  
  jpa:
    hibernate:
      ddl-auto: create-drop
    show-sql: true
    properties:
      hibernate:
        dialect: org.hibernate.dialect.H2Dialect
  
  flyway:
    enabled: false
  
  test:
    database:
      replace: none

logging:
  level:
    com.systech.nexus: DEBUG
    org.testcontainers: INFO
```

---

## 🧪 Test-Driven Development Setup

### 1. TDD Directory Structure
```
src/test/java/com/systech/nexus/
├── unit/                           # Unit tests
│   ├── module/
│   │   ├── employee/
│   │   │   ├── EmployeeServiceTest.java
│   │   │   └── EmployeeRepositoryTest.java
│   │   ├── attendance/
│   │   └── leave/
│   └── security/
├── integration/                    # Integration tests
│   ├── graphql/
│   │   ├── EmployeeGraphQLIT.java
│   │   └── AttendanceGraphQLIT.java
│   ├── repository/
│   │   └── EmployeeRepositoryIT.java
│   └── security/
├── e2e/                           # End-to-end tests
│   └── EmployeeWorkflowE2ETest.java
└── TestConfiguration.java         # Test configuration
```

### 2. Base Test Classes

#### TestConfiguration.java
```java
package com.systech.nexus;

import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.context.annotation.Profile;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.utility.DockerImageName;

@TestConfiguration
@Profile("test")
public class TestConfig {
    
    @Bean
    @Primary
    public PostgreSQLContainer<?> postgresContainer() {
        return new PostgreSQLContainer<>(DockerImageName.parse("postgres:15-alpine"))
                .withDatabaseName("nexus_test")
                .withUsername("nexus_test")
                .withPassword("test_password")
                .withReuse(true);
    }
}
```

#### BaseIntegrationTest.java
```java
package com.systech.nexus.integration;

import com.systech.nexus.TestConfig;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.ContextConfiguration;
import org.springframework.transaction.annotation.Transactional;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
@Testcontainers
@Transactional
@ContextConfiguration(classes = TestConfig.class)
public abstract class BaseIntegrationTest {
    
    @Container
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:15-alpine")
            .withDatabaseName("nexus_test")
            .withUsername("nexus_test")
            .withPassword("test_password");
    
    @BeforeEach
    void setUp() {
        // Common test setup
    }
}
```

### 3. Sample TDD Test

#### EmployeeServiceTest.java (Unit Test)
```java
package com.systech.nexus.unit.module.employee;

import com.systech.nexus.module.employee.entity.Employee;
import com.systech.nexus.module.employee.repository.EmployeeRepository;
import com.systech.nexus.module.employee.service.EmployeeService;
import com.systech.nexus.module.employee.dto.CreateEmployeeCommand;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("Employee Service Unit Tests")
class EmployeeServiceTest {
    
    @Mock
    private EmployeeRepository employeeRepository;
    
    private EmployeeService employeeService;
    
    @BeforeEach
    void setUp() {
        employeeService = new EmployeeService(employeeRepository);
    }
    
    @Test
    @DisplayName("Should create employee successfully when valid data provided")
    void shouldCreateEmployeeSuccessfully() {
        // Given - TDD Step 1: Write failing test first
        CreateEmployeeCommand command = CreateEmployeeCommand.builder()
                .firstName("John")
                .lastName("Doe")
                .email("john.doe@company.com")
                .employeeCode("EMP001")
                .build();
        
        Employee savedEmployee = Employee.builder()
                .id(UUID.randomUUID())
                .firstName("John")
                .lastName("Doe")
                .email("john.doe@company.com")
                .employeeCode("EMP001")
                .status(EmployeeStatus.ACTIVE)
                .build();
        
        when(employeeRepository.save(any(Employee.class)))
                .thenReturn(savedEmployee);
        
        // When - This will fail initially (Red phase)
        Employee result = employeeService.createEmployee(command);
        
        // Then - Define expected behavior
        assertThat(result).isNotNull();
        assertThat(result.getFirstName()).isEqualTo("John");
        assertThat(result.getLastName()).isEqualTo("Doe");
        assertThat(result.getEmail()).isEqualTo("john.doe@company.com");
        assertThat(result.getEmployeeCode()).isEqualTo("EMP001");
        assertThat(result.getStatus()).isEqualTo(EmployeeStatus.ACTIVE);
        
        verify(employeeRepository).save(any(Employee.class));
    }
    
    @Test
    @DisplayName("Should throw exception when duplicate employee code provided")
    void shouldThrowExceptionForDuplicateEmployeeCode() {
        // Given
        CreateEmployeeCommand command = CreateEmployeeCommand.builder()
                .firstName("Jane")
                .lastName("Smith")
                .email("jane.smith@company.com")
                .employeeCode("EMP001")
                .build();
        
        when(employeeRepository.existsByEmployeeCode("EMP001"))
                .thenReturn(true);
        
        // When & Then
        assertThatThrownBy(() -> employeeService.createEmployee(command))
                .isInstanceOf(DuplicateEmployeeCodeException.class)
                .hasMessage("Employee code EMP001 already exists");
    }
}
```

---

## 🛠️ IDE Configuration

### 1. IntelliJ IDEA Setup

#### Recommended Plugins
```yaml
Essential Plugins:
  - Spring Boot
  - GraphQL
  - Database Navigator
  - JPA Support
  - Maven Helper
  - SonarLint (code quality)
  - CheckStyle-IDEA (code style)
  - GitToolBox (Git integration)

Optional Plugins:
  - Rainbow Brackets
  - String Manipulation
  - Key Promoter X
  - Presentation Assistant
```

#### Project Settings
```yaml
File → Settings → Build Tools → Maven:
  ✓ Import Maven projects automatically
  ✓ Sources and documentation
  ✓ User settings file: ~/.m2/settings.xml

File → Settings → Build Tools → Build:
  ✓ Build project automatically
  ✓ Compile independent modules in parallel

File → Settings → Editor → Code Style → Java:
  - Import: intellij-java-google-style.xml
  - Tab size: 2
  - Indent: 2
  - Continuation indent: 4
```

#### Run Configurations

##### Spring Boot Application
```yaml
Name: NEXUS Backend - Dev
Main class: com.systech.nexus.NexusApplication
VM options: -Dspring.profiles.active=dev -Xmx1024m
Environment variables:
  - DB_HOST=localhost
  - DB_PORT=5432
  - DB_NAME=nexus_dev
Program arguments: --spring.devtools.restart.enabled=true
```

##### JUnit Test Configuration
```yaml
Name: All Tests
Test kind: All in package
Package: com.systech.nexus
VM options: -Dspring.profiles.active=test
Environment variables:
  - TESTCONTAINERS_REUSE_ENABLE=true
```

### 2. VS Code Setup (Alternative)

#### Extensions
```json
{
  "recommendations": [
    "vscjava.vscode-java-pack",
    "vmware.vscode-spring-boot",
    "GraphQL.vscode-graphql",
    "ms-vscode.vscode-json",
    "redhat.vscode-yaml",
    "ms-vscode.vscode-typescript-next"
  ]
}
```

#### settings.json
```json
{
  "java.home": "/usr/lib/jvm/java-17-openjdk",
  "java.configuration.runtimes": [
    {
      "name": "JavaSE-17",
      "path": "/usr/lib/jvm/java-17-openjdk"
    }
  ],
  "spring-boot.ls.java.home": "/usr/lib/jvm/java-17-openjdk",
  "maven.executable.path": "/usr/bin/mvn",
  "java.test.config": {
    "vmArgs": ["-Dspring.profiles.active=test"]
  }
}
```

---

## 🚀 Development Workflow Scripts

### 1. Setup Script (scripts/setup-dev.sh)
```bash
#!/bin/bash
set -e

echo "🚀 Setting up NEXUS Backend development environment..."

# Check prerequisites
echo "📋 Checking prerequisites..."
command -v java >/dev/null 2>&1 || { echo "❌ Java not found. Please install Java 17+"; exit 1; }
command -v mvn >/dev/null 2>&1 || { echo "❌ Maven not found. Please install Maven 3.9+"; exit 1; }
command -v podman >/dev/null 2>&1 || { echo "❌ Podman not found. Please install Podman 4.0+"; exit 1; }

echo "✅ Prerequisites check passed"

# Create .env file from template
if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cp .env.example .env
    echo "✅ .env file created. Please review and update as needed."
fi

# Start database container
echo "🗄️ Starting PostgreSQL container..."
podman-compose -f docker-compose/docker-compose.dev.yml up -d postgres

# Wait for database to be ready
echo "⏳ Waiting for database to be ready..."
sleep 10

# Run database migrations
echo "🏗️ Running database migrations..."
mvn flyway:migrate -Dflyway.configFiles=src/main/resources/flyway.conf

# Install dependencies and run tests
echo "📦 Installing dependencies..."
mvn clean install

# Run initial tests
echo "🧪 Running tests (TDD approach)..."
mvn test

echo "🎉 Development environment setup complete!"
echo ""
echo "📚 Next steps:"
echo "1. Review .env file and update configurations"
echo "2. Run: mvn spring-boot:run"
echo "3. Open: http://localhost:8080/actuator/health"
echo "4. GraphQL Playground: http://localhost:8080/graphiql"
```

### 2. Test Runner Script (scripts/run-tests.sh)
```bash
#!/bin/bash
set -e

echo "🧪 Running NEXUS Backend tests (TDD approach)..."

# Function to run specific test types
run_unit_tests() {
    echo "🔬 Running unit tests..."
    mvn test -Dtest="**/unit/**/*Test"
}

run_integration_tests() {
    echo "🔗 Running integration tests..."
    mvn test -Dtest="**/integration/**/*IT"
}

run_e2e_tests() {
    echo "🎭 Running end-to-end tests..."
    mvn test -Dtest="**/e2e/**/*E2ETest"
}

run_all_tests() {
    echo "🎯 Running all tests..."
    mvn clean test
}

generate_coverage_report() {
    echo "📊 Generating code coverage report..."
    mvn jacoco:report
    echo "📋 Coverage report: target/site/jacoco/index.html"
}

# Parse command line arguments
case "${1:-all}" in
    "unit")
        run_unit_tests
        ;;
    "integration")
        run_integration_tests
        ;;
    "e2e")
        run_e2e_tests
        ;;
    "coverage")
        run_all_tests
        generate_coverage_report
        ;;
    "all")
        run_all_tests
        ;;
    *)
        echo "Usage: $0 [unit|integration|e2e|coverage|all]"
        exit 1
        ;;
esac

echo "✅ Test execution completed!"
```

### 3. Development Helper Script (scripts/dev-helper.sh)
```bash
#!/bin/bash

# NEXUS Backend Development Helper Script

show_help() {
    cat << EOF
NEXUS Backend Development Helper

Usage: $0 [COMMAND]

Commands:
    start-dev       Start development environment
    stop-dev        Stop development environment
    reset-db        Reset development database
    run-app         Run Spring Boot application
    test [type]     Run tests (unit|integration|e2e|all)
    logs [service]  Show service logs
    clean           Clean build artifacts
    help            Show this help message

Examples:
    $0 start-dev
    $0 test unit
    $0 logs postgres
    $0 reset-db
EOF
}

start_dev() {
    echo "🚀 Starting development environment..."
    podman-compose -f docker-compose/docker-compose.dev.yml up -d
    echo "✅ Development environment started!"
    echo "📋 Services:"
    podman-compose -f docker-compose/docker-compose.dev.yml ps
}

stop_dev() {
    echo "🛑 Stopping development environment..."
    podman-compose -f docker-compose/docker-compose.dev.yml down
    echo "✅ Development environment stopped!"
}

reset_db() {
    echo "🗄️ Resetting development database..."
    podman-compose -f docker-compose/docker-compose.dev.yml down postgres
    podman volume rm nexus_postgres_dev_data || true
    podman-compose -f docker-compose/docker-compose.dev.yml up -d postgres
    sleep 10
    mvn flyway:migrate
    echo "✅ Database reset complete!"
}

run_app() {
    echo "🏃 Starting Spring Boot application..."
    mvn spring-boot:run -Dspring-boot.run.profiles=dev
}

run_tests() {
    local test_type=${1:-all}
    ./scripts/run-tests.sh "$test_type"
}

show_logs() {
    local service=${1:-}
    if [ -z "$service" ]; then
        podman-compose -f docker-compose/docker-compose.dev.yml logs -f
    else
        podman-compose -f docker-compose/docker-compose.dev.yml logs -f "$service"
    fi
}

clean_build() {
    echo "🧹 Cleaning build artifacts..."
    mvn clean
    echo "✅ Build artifacts cleaned!"
}

# Main command handler
case "${1:-help}" in
    "start-dev")
        start_dev
        ;;
    "stop-dev")
        stop_dev
        ;;
    "reset-db")
        reset_db
        ;;
    "run-app")
        run_app
        ;;
    "test")
        run_tests "$2"
        ;;
    "logs")
        show_logs "$2"
        ;;
    "clean")
        clean_build
        ;;
    "help")
        show_help
        ;;
    *)
        echo "Unknown command: $1"
        show_help
        exit 1
        ;;
esac
```

---

## ✅ Verification Checklist

### Environment Setup Verification
```bash
# 1. Check Java version
java -version  # Should be 17+

# 2. Check Maven version
mvn -version   # Should be 3.9+

# 3. Check Podman
podman version # Should be 4.0+

# 4. Test database connection
psql -h localhost -p 5432 -U admin -d nexus_hrms_dev -c "SELECT 1;"

# 5. Run application health check
curl http://localhost:8080/actuator/health

# 6. Test GraphQL endpoint
curl -X POST http://localhost:8080/graphql \
  -H "Content-Type: application/json" \
  -d '{"query":"query{__typename}"}'

# 7. Run basic tests
mvn test -Dtest="**/unit/**/*Test" -q
```

### TDD Workflow Verification
```bash
# 1. Write failing test first (Red)
mvn test -Dtest="EmployeeServiceTest#shouldCreateEmployee" 
# Should fail initially

# 2. Implement minimal code (Green)
# Add minimal implementation to make test pass

# 3. Verify test passes
mvn test -Dtest="EmployeeServiceTest#shouldCreateEmployee"
# Should pass now

# 4. Refactor and run all tests (Refactor)
mvn test
# All tests should pass
```

---

## 🔧 Troubleshooting

### Common Issues

#### Database Connection Issues
```bash
# Check if PostgreSQL is running
podman ps | grep postgres

# Check database logs
podman logs nexus-postgres-dev

# Reset database connection
./scripts/dev-helper.sh reset-db
```

#### Port Conflicts
```bash
# Check what's using port 8080
lsof -i :8080

# Kill process using port 8080
kill -9 $(lsof -ti:8080)

# Use different port
export SERVER_PORT=8081
mvn spring-boot:run
```

#### Test Container Issues
```bash
# Enable TestContainers reuse
export TESTCONTAINERS_REUSE_ENABLE=true

# Clear TestContainers cache
podman system prune -f
```

#### Maven Build Issues
```bash
# Clear Maven cache
rm -rf ~/.m2/repository

# Reinstall dependencies
mvn clean install -U
```

---

## 🎯 Next Steps

1. **Complete Setup**: Follow all setup instructions above
2. **Verify Environment**: Run verification checklist
3. **Start TDD Development**: Begin with failing tests
4. **Create First Feature**: Implement employee management following TDD
5. **Review Testing Strategy**: Read next document for detailed TDD approach

---

**Previous**: [Database Schema Design](./Database-Schema-Design.md)  
**Next**: [Testing Strategy (TDD-focused, simple)](./Testing-Strategy-Simple.md)

**Tags**: #development-setup #tdd-environment #spring-boot #postgresql #podman #local-development