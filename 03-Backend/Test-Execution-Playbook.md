# Test Execution Playbook - NEXUS Backend

**Document Version**: 1.0  
**Created**: 2025-08-31  
**Target Audience**: QA Engineers & Test Execution Teams  
**Prerequisites**: Environment setup completed, API testing knowledge gained  

---

## 🎯 Overview

This playbook provides step-by-step procedures for executing comprehensive tests on the NEXUS Backend HRMS application. It covers unit tests, integration tests, API tests, security tests, and performance tests.

**Test Environment**: Local development setup  
**Test Execution Time**: 2-4 hours for full test suite  

---

## 📋 Pre-Test Execution Checklist

### Environment Verification
```bash
# 1. Check Java version
java -version | grep "17"

# 2. Verify Maven installation
mvn -version

# 3. Confirm PostgreSQL is running
podman ps | grep pgdb

# 4. Test database connectivity
podman exec pgdb psql -U admin -d nexus_hrms_dev -c "SELECT 'Connected!' as status;"

# 5. Ensure application builds successfully
cd /path/to/nexus-backend
mvn clean compile
```

### Test Data Preparation
```bash
# Reset test database to clean state
./scripts/reset_test_database.sh

# Load fresh test data
./scripts/load_test_data.sh

# Verify test data
podman exec pgdb psql -U admin -d nexus_hrms_test -c "
SELECT 'Departments' as table_name, COUNT(*) as count FROM departments
UNION ALL
SELECT 'Employees', COUNT(*) FROM employees;"
```

---

## 🧪 Unit Test Execution

### Running All Unit Tests
```bash
# Execute complete unit test suite
mvn clean test

# Expected output indicators:
# ✅ [INFO] Tests run: X, Failures: 0, Errors: 0, Skipped: 0
# ✅ [INFO] BUILD SUCCESS
```

### Running Specific Test Categories
```bash
# Run only service layer tests
mvn test -Dtest="**/*ServiceTest"

# Run only repository tests  
mvn test -Dtest="**/*RepositoryTest"

# Run only security tests
mvn test -Dtest="**/*SecurityTest"

# Run GraphQL resolver tests
mvn test -Dtest="**/*ResolverTest"
```

### Unit Test Coverage Analysis
```bash
# Generate test coverage report
mvn clean test jacoco:report

# View coverage report
open target/site/jacoco/index.html

# Expected coverage targets:
# - Line coverage: >80%
# - Branch coverage: >75%
# - Method coverage: >90%
```

### Unit Test Results Validation
**Success Criteria:**
- All unit tests pass (0 failures)
- Coverage targets met
- No critical warnings in output
- Test execution time < 5 minutes

**Common Issues and Solutions:**
```bash
# Issue: Tests fail due to missing test containers
# Solution: Ensure TestContainers are properly configured
docker pull postgres:16

# Issue: Port conflicts during tests
# Solution: Use random ports for test containers
# Check application-test.yml for proper configuration
```

---

## 🔗 Integration Test Execution

### Running Integration Tests
```bash
# Execute integration test suite
mvn clean verify

# Run only integration tests (skip unit tests)
mvn clean verify -DskipUnitTests=true

# Run with specific profile
mvn clean verify -Dspring.profiles.active=test
```

### Database Integration Tests
```bash
# Test database connectivity and operations
mvn test -Dtest="**/*RepositoryTest"

# Verify test results:
# ✅ Employee repository operations
# ✅ Department repository operations  
# ✅ Leave request repository operations
# ✅ User repository operations
```

### GraphQL Integration Tests
```bash
# Run GraphQL endpoint integration tests
mvn test -Dtest="**/*GraphQLIntegrationTest"

# Manual verification using GraphiQL:
# 1. Start application: mvn spring-boot:run
# 2. Open http://localhost:8080/graphiql
# 3. Execute sample queries from test suite
```

---

## 🌐 API Test Execution

### GraphQL API Testing

#### Authentication Tests
```bash
# Start the application
mvn spring-boot:run -Dspring-boot.run.profiles=dev

# In another terminal, test authentication
curl -X POST http://localhost:8080/graphql \
  -H "Content-Type: application/json" \
  -d '{
    "query": "mutation { login(input: {username: \"john.doe\", password: \"password123\"}) { accessToken refreshToken } }"
  }'
```

#### CRUD Operations Testing
**Test Sequence:**
1. Authenticate and get JWT token
2. Test CREATE operations
3. Test READ operations  
4. Test UPDATE operations
5. Test DELETE operations

**Create Employee Test:**
```json
POST http://localhost:8080/graphql
Content-Type: application/json
Authorization: Bearer <your-token>

{
  "query": "mutation CreateEmployee($input: CreateEmployeeInput!) { createEmployee(input: $input) { id employeeCode firstName lastName email } }",
  "variables": {
    "input": {
      "employeeCode": "TEST001",
      "firstName": "Test",
      "lastName": "Employee",
      "email": "test.employee@nexus.com",
      "hireDate": "2024-01-01",
      "departmentId": "550e8400-e29b-41d4-a716-446655440001"
    }
  }
}
```

### API Test Results Validation
**Success Criteria:**
- All CRUD operations work correctly
- Proper error handling for invalid inputs
- Authentication and authorization working
- Response times within acceptable limits

---

## 🔒 Security Test Execution

### Authentication Security Tests
```bash
# Test 1: Invalid credentials
curl -X POST http://localhost:8080/graphql \
  -H "Content-Type: application/json" \
  -d '{
    "query": "mutation { login(input: {username: \"invalid\", password: \"wrong\"}) { accessToken } }"
  }'

# Expected: Authentication error response

# Test 2: Expired token handling  
# Use an expired token and attempt authenticated operations
curl -X POST http://localhost:8080/graphql \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer expired-token" \
  -d '{"query": "{ employees { id firstName } }"}'

# Expected: Token expired error
```

### Input Validation Tests
```bash
# Test SQL injection prevention
curl -X POST http://localhost:8080/graphql \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <valid-token>" \
  -d '{
    "query": "mutation { createEmployee(input: {firstName: \"John\'; DROP TABLE employees; --\", lastName: \"Doe\", email: \"test@example.com\", employeeCode: \"EMP999\", hireDate: \"2024-01-01\"}) { id } }"
  }'

# Expected: Input validation error or sanitized input
```

### Authorization Tests
```bash
# Test role-based access control
# 1. Login as regular employee
# 2. Attempt admin-only operations
# 3. Verify access denied

curl -X POST http://localhost:8080/graphql \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <employee-token>" \
  -d '{
    "query": "mutation { createDepartment(input: {name: \"Test Dept\"}) { id } }"
  }'

# Expected: Insufficient permissions error
```

---

## ⚡ Performance Test Execution

### Load Testing Setup
```bash
# Install Apache Bench (if not available)
# macOS: brew install httpie
# Linux: sudo apt install apache2-utils

# Simple load test
ab -n 1000 -c 10 -T "application/json" \
  -H "Authorization: Bearer <token>" \
  -p query.json http://localhost:8080/graphql
```

### Database Performance Tests
```sql
-- Run performance test queries
\timing on

-- Test 1: Simple employee query
SELECT COUNT(*) FROM employees;

-- Test 2: Complex join query  
SELECT 
    e.first_name,
    e.last_name,
    d.name as department,
    COUNT(lr.id) as leave_requests
FROM employees e
JOIN departments d ON e.department_id = d.id
LEFT JOIN leave_requests lr ON e.id = lr.employee_id
GROUP BY e.id, d.id
ORDER BY leave_requests DESC;

-- Test 3: Large dataset query
SELECT * FROM employees 
WHERE hire_date >= '2023-01-01' 
  AND status = 'ACTIVE'
ORDER BY last_name, first_name
LIMIT 1000;
```

### Performance Benchmarks
**Acceptable Performance Targets:**
- Simple GraphQL queries: < 100ms
- Complex queries with joins: < 500ms
- Database operations: < 200ms
- Authentication: < 150ms
- Application startup: < 30 seconds

---

## 📊 Test Reporting and Documentation

### Test Execution Report Template
```markdown
# Test Execution Report - NEXUS Backend
**Date**: [Execution Date]
**Environment**: Development/Test
**Build Version**: [Build Number]
**Executor**: [Tester Name]

## Test Summary
- **Total Test Cases**: [Number]
- **Passed**: [Number] 
- **Failed**: [Number]
- **Blocked/Skipped**: [Number]
- **Pass Rate**: [Percentage]

## Test Categories
### Unit Tests
- Executed: [Number]
- Passed: [Number]
- Coverage: [Percentage]

### Integration Tests  
- Executed: [Number]
- Passed: [Number]
- Database Tests: [Status]

### API Tests
- Authentication: [Status]
- CRUD Operations: [Status]
- Error Handling: [Status]

### Security Tests
- Input Validation: [Status]
- Authorization: [Status]
- Authentication: [Status]

### Performance Tests
- Load Tests: [Status]
- Response Times: [Average/Max]
- Database Performance: [Status]

## Failed Test Cases
| Test ID | Test Name | Error Description | Priority |
|---------|-----------|------------------|----------|
| TC_001  | Employee Creation | Validation error | High |

## Recommendations
- [List of recommendations for fixes]

## Next Steps
- [Action items for development team]
```

### Automated Test Results Collection
```bash
#!/bin/bash
# File: scripts/collect_test_results.sh

REPORT_DIR="test-reports/$(date +%Y%m%d_%H%M%S)"
mkdir -p $REPORT_DIR

echo "Collecting test results..."

# Copy Maven surefire reports
cp -r target/surefire-reports/* $REPORT_DIR/ 2>/dev/null || true

# Copy coverage reports
cp -r target/site/jacoco/* $REPORT_DIR/ 2>/dev/null || true

# Generate summary report
echo "# Test Execution Summary" > $REPORT_DIR/summary.md
echo "Date: $(date)" >> $REPORT_DIR/summary.md
echo "Build: $(mvn help:evaluate -Dexpression=project.version -q -DforceStdout)" >> $REPORT_DIR/summary.md

# Extract test results
TOTAL_TESTS=$(find $REPORT_DIR -name "*.xml" -exec grep -h "tests=" {} \; | grep -o 'tests="[0-9]*"' | grep -o '[0-9]*' | awk '{sum+=$1} END {print sum}')
FAILED_TESTS=$(find $REPORT_DIR -name "*.xml" -exec grep -h "failures=" {} \; | grep -o 'failures="[0-9]*"' | grep -o '[0-9]*' | awk '{sum+=$1} END {print sum}')

echo "Total Tests: $TOTAL_TESTS" >> $REPORT_DIR/summary.md
echo "Failed Tests: $FAILED_TESTS" >> $REPORT_DIR/summary.md

echo "Test results collected in: $REPORT_DIR"
```

---

## 🔄 Continuous Test Execution

### Daily Test Execution Routine
```bash
#!/bin/bash
# File: scripts/daily_test_execution.sh

echo "Starting daily test execution routine..."

# 1. Update codebase
git pull origin main

# 2. Clean and prepare environment  
mvn clean
./scripts/reset_test_database.sh

# 3. Execute full test suite
mvn clean verify -Dspring.profiles.active=test

# 4. Collect results
./scripts/collect_test_results.sh

# 5. Send notification (if configured)
# ./scripts/send_test_notification.sh

echo "Daily test execution completed!"
```

### Test Execution Monitoring
```bash
# Monitor test execution progress
tail -f target/surefire-reports/TEST-*.xml

# Watch for long-running tests
ps aux | grep java | grep maven

# Monitor database during tests
podman exec pgdb psql -U admin -d nexus_hrms_test -c "
SELECT 
    query,
    state,
    query_start
FROM pg_stat_activity 
WHERE datname = 'nexus_hrms_test'
  AND state != 'idle';"
```

---

## ⚠️ Troubleshooting Test Execution Issues

### Common Test Failures

#### Database Connection Issues
**Symptoms**: Tests fail with database connection errors
**Solutions**:
```bash
# Check PostgreSQL container status
podman ps | grep pgdb

# Restart PostgreSQL if needed
podman restart pgdb

# Verify database is accessible
podman exec pgdb pg_isready -U admin

# Check application.yml database configuration
grep -A 5 "datasource:" src/main/resources/application-test.yml
```

#### Port Conflicts
**Symptoms**: Tests fail with "Port already in use" errors
**Solutions**:
```bash
# Find processes using ports
lsof -i :8080
lsof -i :5432

# Kill conflicting processes
kill -9 <process-id>

# Use random ports in test configuration
# Configure application-test.yml with server.port=0
```

#### Test Data Issues
**Symptoms**: Tests fail due to missing or corrupted test data
**Solutions**:
```bash
# Reset test database
./scripts/reset_test_database.sh

# Reload test data
./scripts/load_test_data.sh

# Verify test data integrity
podman exec pgdb psql -U admin -d nexus_hrms_test -c "
SELECT COUNT(*) as employee_count FROM employees;
SELECT COUNT(*) as department_count FROM departments;"
```

#### Memory Issues
**Symptoms**: Tests fail with OutOfMemoryError
**Solutions**:
```bash
# Increase JVM memory for tests
export MAVEN_OPTS="-Xmx2048m -XX:MaxPermSize=512m"

# Run tests in smaller batches
mvn test -Dtest="**/service/*Test"
mvn test -Dtest="**/repository/*Test"
```

---

## 📅 Test Schedule and Maintenance

### Weekly Test Schedule
- **Monday**: Full regression test suite
- **Tuesday-Thursday**: Smoke tests after code changes
- **Friday**: Performance and security tests
- **Weekend**: Automated test maintenance

### Monthly Maintenance Tasks
- [ ] Review and update test data sets
- [ ] Analyze test execution trends
- [ ] Update test documentation
- [ ] Clean up old test reports
- [ ] Review and optimize slow tests

---

## 📞 Support and Escalation

### Test Execution Support
- **Test Infrastructure Issues**: DevOps Team
- **Test Case Failures**: Development Team Lead
- **Performance Issues**: Database Administrator
- **Security Test Failures**: Security Team

### Escalation Matrix
1. **Level 1**: QA Team Lead (0-2 hours)
2. **Level 2**: Development Team Lead (2-4 hours)
3. **Level 3**: Technical Architect (4-8 hours)
4. **Level 4**: Project Manager (Critical issues)

---

**Document Maintained By**: QA Team Lead  
**Last Updated**: August 31, 2025  
**Review Schedule**: Bi-weekly during active development

*Execute comprehensive tests with confidence! 🧪*