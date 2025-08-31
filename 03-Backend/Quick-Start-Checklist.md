# Quick Start Checklist - NEXUS Backend QA Testing

**Document Version**: 1.0  
**Created**: 2025-08-31  
**Target Audience**: New QA Engineers & Quick Reference  
**Print-Friendly**: Yes ✓  

---

## 🚀 Day 1: Environment Setup (60 mins)

### ✅ Prerequisites Installation
- [ ] **Java 17** installed and configured (`java -version`)
- [ ] **Maven 3.9+** installed (`mvn -version`)  
- [ ] **Podman** installed and running (`podman version`)
- [ ] **Git** installed (`git --version`)
- [ ] **Postman** desktop app installed

### ✅ Database Setup
- [ ] Start Podman machine (`podman machine start`)
- [ ] Create PostgreSQL container (`podman run -d --name pgdb -e POSTGRES_USER=admin -e POSTGRES_PASSWORD=secret -p 5432:5432 postgres:16`)
- [ ] Create NEXUS databases:
  ```sql
  CREATE DATABASE nexus_hrms_dev OWNER admin;
  CREATE DATABASE nexus_hrms_test OWNER admin;
  ```
- [ ] Test connection (`podman exec pgdb psql -U admin -d nexus_hrms_dev -c "SELECT 'Connected!' as status;"`)

### ✅ Application Setup
- [ ] Clone repository (`git clone <repo-url>`)
- [ ] Build application (`mvn clean install`)
- [ ] Run tests (`mvn test`)
- [ ] Start application (`mvn spring-boot:run -Dspring-boot.run.profiles=dev`)
- [ ] Verify GraphiQL (`http://localhost:8080/graphiql`)

---

## 🧪 Day 2: Basic Testing (45 mins)

### ✅ GraphQL API Testing
- [ ] **Authentication Test**:
  ```graphql
  mutation { login(input: {username: "john.doe", password: "password123"}) { accessToken } }
  ```
- [ ] **Get Employees** (with auth token):
  ```graphql
  query { employees { id firstName lastName email } }
  ```
- [ ] **Create Employee**:
  ```graphql
  mutation { createEmployee(input: {employeeCode: "TEST001", firstName: "Test", lastName: "User", email: "test@nexus.com", hireDate: "2024-01-01"}) { id } }
  ```

### ✅ Database Validation
- [ ] Check data created: `SELECT COUNT(*) FROM employees WHERE first_name = 'Test';`
- [ ] Verify audit logs: `SELECT * FROM audit_log ORDER BY changed_at DESC LIMIT 5;`

---

## 📋 Daily Testing Routine (30 mins)

### Morning Health Check
- [ ] PostgreSQL container running (`podman ps | grep pgdb`)
- [ ] Application starts successfully (`mvn spring-boot:run`)
- [ ] GraphiQL accessible (`curl -I http://localhost:8080/graphiql`)
- [ ] Authentication working (login mutation test)

### Core Functionality Tests
- [ ] **CRUD Operations**: Create → Read → Update → Delete employee
- [ ] **Department Management**: List, create, update departments
- [ ] **Leave Requests**: Create, approve/reject leave requests
- [ ] **Security**: Test invalid tokens, unauthorized access

---

## 🔧 Essential Commands Cheat Sheet

### Podman Commands
```bash
# Start/stop database
podman start pgdb
podman stop pgdb

# Database access
podman exec -it pgdb psql -U admin -d nexus_hrms_dev

# Check logs
podman logs pgdb --tail 20
```

### Maven Commands  
```bash
# Quick build
mvn clean compile

# Run tests
mvn test
mvn verify  # Integration tests

# Start application
mvn spring-boot:run
mvn spring-boot:run -Dspring-boot.run.profiles=dev
```

### Database Commands
```sql
-- Quick health check
SELECT COUNT(*) FROM employees;
SELECT COUNT(*) FROM departments;

-- Recent activity
SELECT * FROM audit_log ORDER BY changed_at DESC LIMIT 10;

-- Reset test data
DELETE FROM employees WHERE employee_code LIKE 'TEST%';
```

### cURL Commands
```bash
# Health check
curl http://localhost:8080/actuator/health

# GraphQL test
curl -X POST http://localhost:8080/graphql \
  -H "Content-Type: application/json" \
  -d '{"query": "{ employees { id firstName } }"}'
```

---

## 🚨 Common Issues & Quick Fixes

### Issue: "Port 5432 already in use"
**Fix**: `lsof -i :5432` then `kill -9 <PID>` or use different port

### Issue: "Connection refused to PostgreSQL" 
**Fix**: 
1. `podman restart pgdb`
2. Wait 30 seconds
3. Test connection

### Issue: "Maven build fails"
**Fix**:
1. `mvn clean`
2. `rm -rf ~/.m2/repository` (if needed)
3. `mvn clean install`

### Issue: "Application won't start"
**Fix**:
1. Check Java version (`java -version` = 17)
2. Check port 8080 free (`lsof -i :8080`)
3. Check application.yml database config

### Issue: "GraphQL mutation fails"
**Fix**:
1. Check Authorization header format: `Bearer <token>`
2. Verify token not expired
3. Check request Content-Type: `application/json`

---

## 📊 Test Execution Checklist

### Before Testing
- [ ] Environment clean (database reset if needed)
- [ ] Application running and responsive
- [ ] Test data loaded (if required)
- [ ] Authentication tokens fresh

### During Testing
- [ ] Document all failed tests with screenshots
- [ ] Log response times for performance tests
- [ ] Verify data changes in database
- [ ] Test both positive and negative scenarios

### After Testing
- [ ] Clean up test data
- [ ] Export test results/reports
- [ ] Update test status in tracking system
- [ ] Create bug reports for failures

---

## 🎯 Test Priorities

### P0 - Critical (Must Test Daily)
- [ ] User authentication/login
- [ ] Employee CRUD operations
- [ ] Database connectivity
- [ ] Application startup

### P1 - High (Test 3x per week)
- [ ] Leave request creation/approval
- [ ] Department management
- [ ] GraphQL schema validation
- [ ] Security token handling

### P2 - Medium (Test weekly)
- [ ] Payroll calculations
- [ ] Report generation
- [ ] Performance tests
- [ ] Error handling

### P3 - Low (Test monthly)
- [ ] Edge case scenarios
- [ ] Load testing
- [ ] UI integration (if applicable)
- [ ] Documentation updates

---

## 📞 Quick Contact Reference

### Issue Escalation
- **Database Issues**: Check logs first, then contact DevOps
- **API Failures**: Verify in GraphiQL, then contact Backend Team
- **Environment Issues**: Try restart sequence, then contact Infrastructure Team
- **Test Failures**: Document thoroughly, contact Development Team

### Key URLs
- **Application**: http://localhost:8080
- **GraphiQL**: http://localhost:8080/graphiql
- **Health Check**: http://localhost:8080/actuator/health
- **pgAdmin** (if setup): http://localhost:8080

### Configuration Files
- **App Config**: `src/main/resources/application.yml`
- **Test Config**: `src/main/resources/application-test.yml`  
- **Database Scripts**: `scripts/` folder
- **Test Data**: `test-data/` folder

---

## 🔄 Weekly Maintenance Tasks

### Monday - Fresh Start
- [ ] Restart all containers
- [ ] Pull latest code changes
- [ ] Run full test suite
- [ ] Update test data if needed

### Wednesday - Mid-week Check
- [ ] Performance test execution
- [ ] Database maintenance (`VACUUM ANALYZE`)
- [ ] Log cleanup
- [ ] Test documentation review

### Friday - Week Wrap-up
- [ ] Export test results
- [ ] Backup test database
- [ ] Update test metrics
- [ ] Plan next week's testing priorities

---

## 📈 Success Metrics

### Daily Targets
- **Test Execution**: >95% test cases pass
- **Response Time**: <500ms for standard queries
- **Coverage**: All P0 tests executed
- **Issues**: <3 new defects per day

### Weekly Targets  
- **Automation**: >80% tests automated
- **Environment Uptime**: >99%
- **Test Data Quality**: 100% valid test scenarios
- **Documentation**: All tests documented

---

## 🚀 Graduation Checklist (End of Week 1)

### Knowledge Check
- [ ] Can set up environment from scratch in <30 mins
- [ ] Understands GraphQL query/mutation syntax
- [ ] Can debug common database connection issues
- [ ] Knows how to read application logs
- [ ] Can create and execute Postman collections

### Practical Skills
- [ ] Execute full test suite independently
- [ ] Create test data and clean up
- [ ] Document and report defects properly
- [ ] Troubleshoot 80% of common issues alone
- [ ] Explain NEXUS architecture basics

### Tools Proficiency
- [ ] **GraphiQL**: Write queries and mutations
- [ ] **Postman**: Create collections and environments
- [ ] **PostgreSQL**: Basic queries and data validation
- [ ] **Maven**: Build, test, and run applications
- [ ] **Git**: Basic version control operations

---

## 📖 Additional Resources

### Documentation Links
- [QA Environment Setup Guide](QA-Environment-Setup-Guide.md) - Complete setup instructions
- [GraphQL API Testing Guide](GraphQL-API-Testing-Guide.md) - API testing procedures
- [Database Testing Procedures](Database-Testing-Procedures.md) - Database management
- [Test Execution Playbook](Test-Execution-Playbook.md) - Test execution workflow
- [Postman Collection Documentation](Postman-Collection-Documentation.md) - API automation

### External Resources
- **GraphQL**: https://graphql.org/learn/
- **Spring Boot**: https://spring.io/guides
- **PostgreSQL**: https://www.postgresql.org/docs/
- **Postman**: https://learning.postman.com/
- **Maven**: https://maven.apache.org/guides/

---

**Last Updated**: August 31, 2025  
**Print Version**: Yes - Optimized for single-page printing  
**Mobile Friendly**: Yes - Readable on phones/tablets

*Quick reference for confident NEXUS Backend testing! 🎯*

---

**📌 Pro Tips**
- Bookmark this page for quick access
- Print and keep at your desk for offline reference  
- Update your own notes in the margins
- Share with new team members for faster onboarding