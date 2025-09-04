# NEXUS Backend Startup Guide

## Quick Start

### Prerequisites Check
```bash
# Verify Java 17
java -version
# Should show: openjdk version "17.0.x" or similar

# Verify Maven
mvn -version
# Should show: Apache Maven 3.9.x or higher

# Verify PostgreSQL is running (make sure PostgreSQL is in PATH first)
export PATH="/opt/homebrew/opt/postgresql@15/bin:$PATH"
psql -h localhost -p 5432 -U admin -d nexus_hrms_dev -c "SELECT version();"
```

### Start the Application
```bash
# Navigate to project directory
cd /Users/rameshbabu/data/projects/systech/nexus/nexus-backend

# Start Spring Boot application (skip tests for faster startup)
mvn spring-boot:run -Dmaven.test.skip=true

# To stop the application:
# Method 1: Press Ctrl + C in the terminal running Maven
# Method 2: In a new terminal, run: pkill -f "spring-boot:run"
# Method 3: Find and kill by port: lsof -i :8080, then kill -9 <PID>
```

**Expected Output:**
- Server starts on port 8080
- Database tables are created automatically
- GraphQL endpoint available at `/graphql`
- Look for: `Started NexusApplication` in logs

---

## GraphQL Testing

### Method 1: curl Commands

#### Health Check Query
```bash
curl -X POST http://localhost:8080/graphql \
  -H "Content-Type: application/json" \
  -d '{"query": "query { health }"}'
```

**Expected Response:**
```json
{"data":{"health":"NEXUS Backend is running!"}}
```

#### Echo Query with Parameter
```bash
curl -X POST http://localhost:8080/graphql \
  -H "Content-Type: application/json" \
  -d '{"query": "query { echo(message: \"Hello World\") }"}'
```

**Expected Response:**
```json
{"data":{"echo":"Echo: Hello World"}}
```

### Method 2: Browser Console (Quick Interactive Testing)
```javascript
// Open Chrome DevTools Console and run:
fetch('http://localhost:8080/graphql', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ query: '{ health }' })
}).then(r => r.json()).then(console.log)
```

### Method 3: Postman/Insomnia
- **Method**: POST
- **URL**: `http://localhost:8080/graphql`
- **Headers**: `Content-Type: application/json`
- **Body (raw JSON)**:
```json
{
  "query": "query { health }"
}
```

---

## Available Test Queries

### Basic Health Check
```json
{
  "query": "query { health }"
}
```

### Echo with Message
```json
{
  "query": "query { echo(message: \"Your message here\") }"
}
```

### Echo without Message (uses default)
```json
{
  "query": "query { echo }"
}
```

---

## How to Stop the Application

### Quick Stop Commands
```bash
# Method 1: Kill Spring Boot processes
pkill -f "spring-boot:run"

# Method 2: Find process using port 8080 and kill it
lsof -i :8080
kill -9 <PID>  # Replace <PID> with actual process ID

# Method 3: Kill all Java processes (use with caution)
pkill java
```

### Verify Application is Stopped
```bash
# Check port 8080 is free (should return nothing)
lsof -i :8080

# Check no Spring Boot processes are running
ps aux | grep "spring-boot:run"
```

### Clean Restart
```bash
# Stop everything and restart fresh
pkill -f "spring-boot:run"
cd /Users/rameshbabu/data/projects/systech/nexus/nexus-backend
mvn spring-boot:run -Dmaven.test.skip=true
```

---

## Troubleshooting

### Common Issues

#### Port 8080 Already in Use
```bash
# Find process using port 8080
lsof -i :8080

# Kill the process (replace PID with actual process ID)
kill -9 <PID>
```

#### Database Connection Issues
```bash
# Check if PostgreSQL is running
brew services list | grep postgresql

# Start PostgreSQL if not running
brew services start postgresql

# Verify database exists
export PATH="/opt/homebrew/opt/postgresql@15/bin:$PATH"
psql -h localhost -p 5432 -U admin -l | grep nexus_hrms_dev
```

#### Maven Build Issues
```bash
# Clean and rebuild
mvn clean install -DskipTests

# If still issues, clean Maven cache
rm -rf ~/.m2/repository/com/systech/nexus
mvn clean install -DskipTests
```

### Log Levels
To enable debug logging, add to `application.yml`:
```yaml
logging:
  level:
    com.systech.nexus: DEBUG
    org.springframework.graphql: DEBUG
```

---

## Development Workflow

### 1. Start Development Session
```bash
# Pull latest changes
git pull origin develop

# Start server
mvn spring-boot:run -Dmaven.test.skip=true
```

### 2. Test Basic Functionality
```bash
# Quick health check
curl -X POST http://localhost:8080/graphql \
  -H "Content-Type: application/json" \
  -d '{"query": "query { health }"}'
```

### 3. Development Testing
- Use GraphiQL interface for interactive testing
- Test new GraphQL resolvers as you develop them
- Use curl for automated testing scripts

### 4. Stop Server
- **Method 1**: Press `Ctrl + C` in the terminal where Maven is running
- **Method 2**: Kill the process: `pkill -f "spring-boot:run"`
- **Method 3**: Find and kill by port: `lsof -i :8080` then `kill -9 <PID>`
- **Verify stopped**: `lsof -i :8080` should return nothing

---

## Current System Status

### ✅ Working Components
- **Server**: Spring Boot 3.2.0 on port 8080
- **Database**: PostgreSQL with all schemas created
- **GraphQL**: Basic endpoint with test resolvers
- **Security**: Temporarily disabled for development

### ⚠️ Temporarily Disabled
- JWT Authentication (files with `.disabled` extension)
- Most GraphQL resolvers (will be re-enabled gradually)
- Method-level security annotations

### 🔄 Development Mode Features
- Hot reload with Spring DevTools
- DDL auto-generation (creates tables on startup)
- Simplified security configuration
- Debug logging enabled

---

## Next Development Steps

1. **Test Current Functionality**
   - Verify both test queries work
   - Confirm database connectivity

2. **Gradual Feature Re-enabling**
   - Re-enable service implementations one by one
   - Test each component thoroughly
   - Restore security features when ready

3. **Integration Testing**
   - Implement TestContainers
   - Add comprehensive test suite
   - Set up CI/CD pipeline

---

## Important Notes

- **Security**: Currently disabled for development - do not deploy to production
- **Database**: Using `create-drop` mode - data is lost on restart
- **Performance**: Not optimized for production workloads
- **Testing**: Manual testing only - automated tests to be implemented

---

## Support Commands

### Server Management
```bash
# Check if server is running
lsof -i :8080

# View server logs (in separate terminal)
tail -f logs/nexus-backend.log

# Restart server quickly
pkill -f "spring-boot:run" && mvn spring-boot:run -Dmaven.test.skip=true
```

### Database Inspection
```bash
# Connect to database
export PATH="/opt/homebrew/opt/postgresql@15/bin:$PATH"
psql -h localhost -p 5432 -U admin -d nexus_hrms_dev

# List all tables
\dt *.*

# View specific table
\d employee_mgmt.employees
```

### GraphQL Schema Inspection
```bash
# Get GraphQL schema
curl -X POST http://localhost:8080/graphql \
  -H "Content-Type: application/json" \
  -d '{"query": "query IntrospectionQuery { __schema { types { name kind description } } }"}'
```




  ## **Department Queries
```json
  {
    "query": "query { departments { id name description isActive } }"
  }
```

  {
    "query": "query { departments { id name description isActive } }"
  }

  Employee Queries

  {
    "query": "query { employees { content { id firstName lastName email employeeCode } } }"
  }

  Position Queries

  {
    "query": "query { positions { id title description isActive } }"
  }

  Leave Type Queries

  {
    "query": "query { leaveTypes { id name code maxDaysPerYear isPaid } }"
  }
  

---

*Last Updated: August 31, 2025*
*Server Status: ✅ Running and Ready for Development*