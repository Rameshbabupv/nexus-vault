# NEXUS Backend V2 - Development Guide

> **Document**: Developer Setup and Guidelines  
> **Version**: 2.0.0  
> **Last Updated**: 2025-01-04  
> **Status**: Draft

## 🚀 Quick Start

### Prerequisites

| Tool | Version | Required | Installation |
|------|---------|----------|--------------|
| Java | 17+ | ✅ | `brew install openjdk@17` |
| Maven | 3.9+ | ✅ | `brew install maven` |
| PostgreSQL | 15+ | ✅ | `brew install postgresql@15` |
| Docker | 20+ | ✅ | `brew install docker` |
| Git | 2.30+ | ✅ | `brew install git` |
| IntelliJ IDEA | Latest | Recommended | [Download](https://www.jetbrains.com/idea/) |
| Postman | Latest | Optional | [Download](https://www.postman.com/) |

### Initial Setup

```bash
# 1. Clone the repository
git clone https://github.com/systech/nexus-backend-v2.git
cd nexus-backend-v2

# 2. Set up database
docker-compose up -d postgres

# 3. Configure environment
cp .env.example .env
# Edit .env with your settings

# 4. Install dependencies
mvn clean install

# 5. Run the application
mvn spring-boot:run

# 6. Access GraphQL Playground
open http://localhost:8080/graphiql
```

## 📁 Project Structure

### Module Organization

```
nexus-backend-v2/
├── .github/               # GitHub Actions workflows
├── docker/               # Docker configurations
├── docs/                 # API documentation
├── scripts/              # Utility scripts
├── src/
│   ├── main/
│   │   ├── java/        # Source code
│   │   └── resources/   # Configuration files
│   └── test/            # Test code
├── .env.example         # Environment template
├── .gitignore
├── docker-compose.yml   # Local development
├── pom.xml             # Maven configuration
└── README.md
```

## 🛠️ Development Workflow

### 1. Feature Development

```bash
# Create feature branch
git checkout -b feature/NEXUS-123-user-management

# Make changes
# ... code ...

# Run tests
mvn test

# Commit with conventional commits
git commit -m "feat(user): add user creation endpoint"

# Push and create PR
git push origin feature/NEXUS-123-user-management
```

### 2. Conventional Commits

| Type | Description | Example |
|------|-------------|---------|
| `feat` | New feature | `feat(auth): add JWT refresh token` |
| `fix` | Bug fix | `fix(user): correct email validation` |
| `docs` | Documentation | `docs: update API documentation` |
| `style` | Code style | `style: format code with prettier` |
| `refactor` | Code refactoring | `refactor(user): extract validation logic` |
| `test` | Tests | `test(auth): add integration tests` |
| `chore` | Maintenance | `chore: update dependencies` |

## 💻 Coding Standards

### Java Code Style

```java
package com.systech.nexus.domain.user.entity;

import lombok.Getter;
import lombok.Builder;
import java.util.UUID;
import java.time.Instant;

/**
 * User domain entity.
 * 
 * @author NEXUS Team
 * @since 2.0.0
 */
@Getter
@Builder
public class User extends AuditableEntity {
    
    private static final int MIN_USERNAME_LENGTH = 3;
    private static final int MAX_USERNAME_LENGTH = 50;
    
    private final UserId id;
    private final Username username;
    private final Email email;
    private final HashedPassword password;
    private final UserStatus status;
    
    /**
     * Creates a new user.
     * 
     * @param username the username
     * @param email the email address
     * @param password the hashed password
     * @return a new User instance
     * @throws ValidationException if validation fails
     */
    public static User create(
            Username username,
            Email email,
            HashedPassword password) {
        
        validateUsername(username);
        validateEmail(email);
        
        return User.builder()
            .id(UserId.generate())
            .username(username)
            .email(email)
            .password(password)
            .status(UserStatus.PENDING_ACTIVATION)
            .build();
    }
    
    // Business methods
    public void activate() {
        if (this.status != UserStatus.PENDING_ACTIVATION) {
            throw new IllegalStateException("User is not pending activation");
        }
        this.status = UserStatus.ACTIVE;
    }
    
    // Private validation methods
    private static void validateUsername(Username username) {
        if (username.value().length() < MIN_USERNAME_LENGTH) {
            throw new ValidationException("Username too short");
        }
    }
}
```

### GraphQL Schema Style

```graphql
"""
User type representing system users
"""
type User {
  "Unique identifier"
  id: ID!
  
  "Username for login"
  username: String!
  
  "Email address"
  email: String!
  
  "User activation status"
  status: UserStatus!
  
  "Associated employee if exists"
  employee: Employee
  
  "User roles"
  roles: [Role!]!
  
  "Creation timestamp"
  createdAt: DateTime!
  
  "Last update timestamp"
  updatedAt: DateTime!
}

"""
Input for creating a new user
"""
input CreateUserInput {
  username: String! @Size(min: 3, max: 50)
  email: String! @Email
  password: String! @Size(min: 8)
  roleIds: [ID!]!
}
```

## 🧪 Testing Guidelines

### Test Structure

```java
@SpringBootTest
@AutoConfigureMockMvc
@TestContainers
class UserIntegrationTest {
    
    @Container
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:15")
            .withDatabaseName("nexus_test")
            .withUsername("test")
            .withPassword("test");
    
    @Autowired
    private MockMvc mockMvc;
    
    @Test
    @DisplayName("Should create user successfully")
    void createUser_WithValidData_ShouldReturnCreatedUser() throws Exception {
        // Given
        String mutation = """
            mutation {
                createUser(input: {
                    username: "john.doe"
                    email: "john@example.com"
                    password: "SecurePass123!"
                    roleIds: ["role-id-1"]
                }) {
                    id
                    username
                    email
                }
            }
            """;
        
        // When & Then
        mockMvc.perform(post("/graphql")
                .contentType(MediaType.APPLICATION_JSON)
                .content(graphqlRequest(mutation)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.createUser.username").value("john.doe"))
                .andExpect(jsonPath("$.data.createUser.email").value("john@example.com"));
    }
}
```

### Test Categories

| Type | Location | Naming Convention | Example |
|------|----------|-------------------|---------|
| Unit | `/src/test/java/unit/` | `*Test.java` | `UserTest.java` |
| Integration | `/src/test/java/integration/` | `*IntegrationTest.java` | `UserIntegrationTest.java` |
| API | `/src/test/java/api/` | `*ApiTest.java` | `UserApiTest.java` |
| Architecture | `/src/test/java/architecture/` | `*ArchTest.java` | `LayerArchTest.java` |

## 🗄️ Database Development

### Migration Naming

```
V{version}__{description}.sql

Examples:
V2.0.0__create_system_schema.sql
V2.0.1__create_user_tables.sql
V2.1.0__add_employee_module.sql
```

### Migration Template

```sql
-- V2.0.1__create_user_tables.sql
-- Author: Developer Name
-- Date: 2025-01-04
-- Description: Create user management tables

-- Create table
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

-- Create indexes
CREATE INDEX idx_users_username ON system.users(username);
CREATE INDEX idx_users_email ON system.users(email);
CREATE INDEX idx_users_status ON system.users(status);

-- Add comments
COMMENT ON TABLE system.users IS 'System users table';
COMMENT ON COLUMN system.users.id IS 'Unique identifier';
COMMENT ON COLUMN system.users.username IS 'Username for authentication';
```

## 🔧 Local Development

### Environment Variables

```bash
# .env file
# Application
SPRING_PROFILES_ACTIVE=local
SERVER_PORT=8080

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=nexus_dev
DB_USERNAME=nexus
DB_PASSWORD=nexus123
DB_SCHEMA=public

# Security
JWT_SECRET=your-256-bit-secret-key-for-development
JWT_EXPIRATION_MS=86400000
JWT_REFRESH_EXPIRATION_MS=604800000

# GraphQL
GRAPHQL_PLAYGROUND_ENABLED=true
GRAPHQL_INTROSPECTION_ENABLED=true

# Logging
LOGGING_LEVEL_ROOT=INFO
LOGGING_LEVEL_APP=DEBUG
LOGGING_LEVEL_SQL=DEBUG
```

### Docker Compose

```yaml
# docker-compose.yml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    container_name: nexus-postgres
    environment:
      POSTGRES_DB: nexus_dev
      POSTGRES_USER: nexus
      POSTGRES_PASSWORD: nexus123
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./scripts/init.sql:/docker-entrypoint-initdb.d/init.sql
    networks:
      - nexus-network

  redis:
    image: redis:7-alpine
    container_name: nexus-redis
    ports:
      - "6379:6379"
    networks:
      - nexus-network

  mailhog:
    image: mailhog/mailhog
    container_name: nexus-mailhog
    ports:
      - "1025:1025"  # SMTP
      - "8025:8025"  # Web UI
    networks:
      - nexus-network

volumes:
  postgres_data:

networks:
  nexus-network:
    driver: bridge
```

## 🐛 Debugging

### IntelliJ IDEA Configuration

1. **Run Configuration**
   - Main class: `com.systech.nexus.NexusApplication`
   - VM options: `-Dspring.profiles.active=local`
   - Environment variables: Load from `.env` file

2. **Remote Debugging**
   ```bash
   mvn spring-boot:run -Dspring-boot.run.jvmArguments="-agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=*:5005"
   ```

3. **Hot Reload**
   - Enable DevTools in `pom.xml`
   - Settings → Build → Compiler → "Build project automatically"
   - Registry → Enable "compiler.automake.allow.when.app.running"

### Common Issues

| Issue | Solution |
|-------|----------|
| Port already in use | `lsof -i :8080` and kill process |
| Database connection failed | Check PostgreSQL is running |
| Flyway migration failed | Check migration syntax and version |
| JWT token invalid | Verify secret key configuration |

## 📊 Performance Profiling

### Application Metrics

```java
// Add to application.yml
management:
  endpoints:
    web:
      exposure:
        include: health,info,metrics,prometheus
  metrics:
    export:
      prometheus:
        enabled: true
```

### Query Optimization

```java
// Enable SQL logging
logging:
  level:
    org.hibernate.SQL: DEBUG
    org.hibernate.type.descriptor.sql.BasicBinder: TRACE
```

## 🚀 Build & Deploy

### Build Commands

```bash
# Development build
mvn clean compile

# Run tests
mvn test

# Package application
mvn clean package

# Build Docker image
docker build -t nexus-backend:2.0.0 .

# Run with Docker
docker run -p 8080:8080 nexus-backend:2.0.0
```

### CI/CD Pipeline

```yaml
# .github/workflows/build.yml
name: Build and Test

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    
    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_PASSWORD: postgres
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
    
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-java@v3
        with:
          java-version: '17'
          distribution: 'temurin'
      
      - name: Cache Maven dependencies
        uses: actions/cache@v3
        with:
          path: ~/.m2
          key: ${{ runner.os }}-m2-${{ hashFiles('**/pom.xml') }}
      
      - name: Run tests
        run: mvn clean verify
      
      - name: Generate coverage report
        run: mvn jacoco:report
      
      - name: Upload coverage to Codecov
        uses: codecov/codecov-action@v3
```

---

**Previous**: [[Ver2/01-Architecture|← Architecture]]  
**Next**: [[Ver2/03-API-Specification|API Specification →]]