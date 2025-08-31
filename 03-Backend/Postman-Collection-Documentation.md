# Postman Collection Documentation - NEXUS Backend

**Document Version**: 1.0  
**Created**: 2025-08-31  
**Target Audience**: QA Engineers & API Testers  
**Prerequisites**: [QA Environment Setup Guide](QA-Environment-Setup-Guide.md) and [GraphQL API Testing Guide](GraphQL-API-Testing-Guide.md) completed  

---

## 🎯 Overview

This guide provides comprehensive instructions for setting up and using Postman collections to test the NEXUS Backend GraphQL API. It includes pre-configured requests, automated tests, environment variables, and authentication flows.

**API Base URL**: `http://localhost:8080/graphql`  
**Postman Version**: v10.x or higher recommended  

---

## 📦 Postman Collection Structure

### Collection Organization
```
NEXUS Backend GraphQL API/
├── Authentication/
│   ├── Login
│   ├── Refresh Token  
│   └── Logout
├── Employee Management/
│   ├── Get All Employees
│   ├── Get Employee by ID
│   ├── Create Employee
│   ├── Update Employee
│   └── Search Employees
├── Department Management/
│   ├── Get All Departments
│   ├── Get Department by ID
│   ├── Create Department
│   └── Update Department
├── Leave Management/
│   ├── Get Leave Types
│   ├── Get Leave Requests
│   ├── Create Leave Request
│   ├── Approve Leave Request
│   └── Get Leave Balance
├── User Management/
│   ├── Get All Users
│   ├── Create User
│   ├── Update User
│   └── Assign Role
├── Payroll Management/
│   ├── Get Salary Components
│   ├── Create Salary Structure
│   ├── Process Payroll
│   └── Generate Payslip
└── Test Scripts/
    ├── Pre-request Scripts
    ├── Test Assertions
    └── Environment Setup
```

---

## 🔧 Environment Setup

### Environment Variables
Create a new environment in Postman called "NEXUS Development" with the following variables:

```json
{
  "baseUrl": "http://localhost:8080",
  "graphqlEndpoint": "{{baseUrl}}/graphql",
  "graphiqlEndpoint": "{{baseUrl}}/graphiql",
  "accessToken": "",
  "refreshToken": "",
  "userId": "",
  "employeeId": "",
  "departmentId": "",
  "leaveTypeId": ""
}
```

### Global Variables for Test Data
```json
{
  "testEmployeeCode": "TEST001",
  "testEmployeeEmail": "test.employee@nexus.com", 
  "testDepartmentName": "Test Department",
  "currentTimestamp": "{{$timestamp}}",
  "randomString": "{{$randomAlphaNumeric}}",
  "uuid": "{{$guid}}"
}
```

---

## 🔐 Authentication Configuration

### Login Request Setup
**Request Name**: `Login`  
**Method**: `POST`  
**URL**: `{{graphqlEndpoint}}`  
**Headers**:
```json
{
  "Content-Type": "application/json"
}
```

**Body** (GraphQL):
```json
{
  "query": "mutation Login($input: LoginInput!) { login(input: $input) { accessToken refreshToken user { id username employee { id firstName lastName email } } } }",
  "variables": {
    "input": {
      "username": "john.doe",
      "password": "password123"
    }
  }
}
```

**Tests Script**:
```javascript
pm.test("Login successful", function () {
    pm.response.to.have.status(200);
    
    const responseJson = pm.response.json();
    pm.expect(responseJson.errors).to.be.undefined;
    pm.expect(responseJson.data.login).to.not.be.null;
    
    // Extract tokens and user info
    const loginData = responseJson.data.login;
    pm.environment.set("accessToken", loginData.accessToken);
    pm.environment.set("refreshToken", loginData.refreshToken);
    pm.environment.set("userId", loginData.user.id);
    pm.environment.set("employeeId", loginData.user.employee.id);
    
    console.log("Access token set:", loginData.accessToken);
});

pm.test("Response contains required fields", function () {
    const responseJson = pm.response.json();
    const loginData = responseJson.data.login;
    
    pm.expect(loginData.accessToken).to.be.a("string");
    pm.expect(loginData.refreshToken).to.be.a("string");
    pm.expect(loginData.user).to.be.an("object");
    pm.expect(loginData.user.username).to.equal("john.doe");
});
```

### Authentication Header Pre-request Script
Add this to collection or folder level pre-request script:
```javascript
// Set Authorization header if token exists
const accessToken = pm.environment.get("accessToken");
if (accessToken) {
    pm.request.headers.add({
        key: "Authorization",
        value: `Bearer ${accessToken}`
    });
}
```

---

## 👥 Employee Management Requests

### Get All Employees
**Request Name**: `Get All Employees`  
**Method**: `POST`  
**URL**: `{{graphqlEndpoint}}`  
**Headers**: Authorization required

**Body**:
```json
{
  "query": "query GetAllEmployees { employees { id employeeCode firstName lastName fullName email phone hireDate status department { id name } position { id title } salary createdAt updatedAt } }"
}
```

**Tests**:
```javascript
pm.test("Get all employees successful", function () {
    pm.response.to.have.status(200);
    
    const responseJson = pm.response.json();
    pm.expect(responseJson.errors).to.be.undefined;
    pm.expect(responseJson.data.employees).to.be.an("array");
    
    if (responseJson.data.employees.length > 0) {
        const employee = responseJson.data.employees[0];
        pm.expect(employee).to.have.property("id");
        pm.expect(employee).to.have.property("employeeCode");
        pm.expect(employee).to.have.property("firstName");
        pm.expect(employee).to.have.property("lastName");
        pm.expect(employee).to.have.property("email");
    }
});

pm.test("Response time is less than 500ms", function () {
    pm.expect(pm.response.responseTime).to.be.below(500);
});
```

### Create Employee
**Request Name**: `Create Employee`  
**Method**: `POST`  
**URL**: `{{graphqlEndpoint}}`  
**Headers**: Authorization required

**Body**:
```json
{
  "query": "mutation CreateEmployee($input: CreateEmployeeInput!) { createEmployee(input: $input) { id employeeCode firstName lastName email hireDate department { name } status createdAt } }",
  "variables": {
    "input": {
      "employeeCode": "{{testEmployeeCode}}-{{$randomInt}}",
      "firstName": "Test",
      "lastName": "Employee",
      "email": "test.employee.{{$randomInt}}@nexus.com",
      "phone": "+1234567890",
      "hireDate": "2024-01-01",
      "departmentId": "{{departmentId}}",
      "employmentType": "FULL_TIME",
      "salary": 75000.00
    }
  }
}
```

**Tests**:
```javascript
pm.test("Create employee successful", function () {
    pm.response.to.have.status(200);
    
    const responseJson = pm.response.json();
    pm.expect(responseJson.errors).to.be.undefined;
    
    const employee = responseJson.data.createEmployee;
    pm.expect(employee).to.have.property("id");
    pm.expect(employee).to.have.property("employeeCode");
    pm.expect(employee.status).to.equal("ACTIVE");
    
    // Store created employee ID for cleanup
    pm.environment.set("lastCreatedEmployeeId", employee.id);
});

pm.test("Email format is valid", function () {
    const responseJson = pm.response.json();
    const email = responseJson.data.createEmployee.email;
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    pm.expect(email).to.match(emailRegex);
});
```

---

## 🏢 Department Management Requests

### Get All Departments
**Request Name**: `Get All Departments`  
**Method**: `POST`  
**URL**: `{{graphqlEndpoint}}`

**Body**:
```json
{
  "query": "query GetAllDepartments { departments { id name description isActive manager { firstName lastName } employees { id firstName lastName } employeeCount createdAt } }"
}
```

**Tests**:
```javascript
pm.test("Get departments successful", function () {
    pm.response.to.have.status(200);
    
    const responseJson = pm.response.json();
    pm.expect(responseJson.data.departments).to.be.an("array");
    
    if (responseJson.data.departments.length > 0) {
        // Store first department ID for other tests
        const firstDepartment = responseJson.data.departments[0];
        pm.environment.set("departmentId", firstDepartment.id);
    }
});
```

### Create Department
**Request Name**: `Create Department`  
**Method**: `POST`  
**URL**: `{{graphqlEndpoint}}`

**Body**:
```json
{
  "query": "mutation CreateDepartment($input: CreateDepartmentInput!) { createDepartment(input: $input) { id name description isActive createdAt } }",
  "variables": {
    "input": {
      "name": "{{testDepartmentName}} {{$randomInt}}",
      "description": "Test department created via API",
      "managerId": "{{employeeId}}"
    }
  }
}
```

---

## 📅 Leave Management Requests

### Get Leave Types
**Request Name**: `Get Leave Types`  
**Method**: `POST`  
**URL**: `{{graphqlEndpoint}}`

**Body**:
```json
{
  "query": "query GetLeaveTypes { leaveTypes { id name code description maxDaysPerYear carryForwardAllowed isPaid requiresMedicalCertificate isActive } }"
}
```

**Tests**:
```javascript
pm.test("Get leave types successful", function () {
    pm.response.to.have.status(200);
    
    const responseJson = pm.response.json();
    pm.expect(responseJson.data.leaveTypes).to.be.an("array");
    
    if (responseJson.data.leaveTypes.length > 0) {
        const leaveType = responseJson.data.leaveTypes[0];
        pm.environment.set("leaveTypeId", leaveType.id);
        
        pm.expect(leaveType.maxDaysPerYear).to.be.a("number");
        pm.expect(leaveType.isPaid).to.be.a("boolean");
    }
});
```

### Create Leave Request
**Request Name**: `Create Leave Request`  
**Method**: `POST`  
**URL**: `{{graphqlEndpoint}}`

**Pre-request Script**:
```javascript
// Calculate future dates for leave request
const today = new Date();
const startDate = new Date(today);
startDate.setDate(today.getDate() + 7); // Start leave in 7 days

const endDate = new Date(startDate);
endDate.setDate(startDate.getDate() + 2); // 3-day leave

pm.environment.set("leaveStartDate", startDate.toISOString().split('T')[0]);
pm.environment.set("leaveEndDate", endDate.toISOString().split('T')[0]);
```

**Body**:
```json
{
  "query": "mutation CreateLeaveRequest($input: CreateLeaveRequestInput!) { createLeaveRequest(input: $input) { id employee { firstName lastName } leaveType { name } startDate endDate totalDays reason status appliedAt } }",
  "variables": {
    "input": {
      "employeeId": "{{employeeId}}",
      "leaveTypeId": "{{leaveTypeId}}",
      "startDate": "{{leaveStartDate}}",
      "endDate": "{{leaveEndDate}}",
      "totalDays": 3.0,
      "reason": "Personal work - API Test",
      "emergencyContactNotified": true
    }
  }
}
```

---

## 🔒 Security Testing Requests

### Invalid Token Test
**Request Name**: `Invalid Token Test`  
**Method**: `POST`  
**URL**: `{{graphqlEndpoint}}`  
**Headers**:
```json
{
  "Authorization": "Bearer invalid_token_123",
  "Content-Type": "application/json"
}
```

**Body**:
```json
{
  "query": "{ employees { id firstName } }"
}
```

**Tests**:
```javascript
pm.test("Invalid token returns authentication error", function () {
    pm.response.to.have.status(200);
    
    const responseJson = pm.response.json();
    pm.expect(responseJson.errors).to.not.be.undefined;
    pm.expect(responseJson.errors[0].message).to.include("authentication");
});
```

### SQL Injection Test
**Request Name**: `SQL Injection Test`  
**Method**: `POST`  
**URL**: `{{graphqlEndpoint}}`

**Body**:
```json
{
  "query": "mutation { createEmployee(input: { firstName: \"John'; DROP TABLE employees; --\", lastName: \"Doe\", email: \"malicious@test.com\", employeeCode: \"MAL001\", hireDate: \"2024-01-01\" }) { id } }"
}
```

**Tests**:
```javascript
pm.test("SQL injection attempt blocked", function () {
    const responseJson = pm.response.json();
    
    // Should either return validation error or sanitized data
    if (responseJson.errors) {
        pm.expect(responseJson.errors[0].message).to.include("validation");
    } else {
        // If successful, name should be sanitized
        const firstName = responseJson.data.createEmployee?.firstName;
        pm.expect(firstName).to.not.include("DROP TABLE");
    }
});
```

---

## 📊 Performance Testing Requests

### Load Test - Multiple Employees
**Request Name**: `Load Test - Get Employees`  
**Method**: `POST`  
**URL**: `{{graphqlEndpoint}}`

**Body**:
```json
{
  "query": "query LoadTest { employees(first: 1000) { id firstName lastName email department { name } position { title } } }"
}
```

**Tests**:
```javascript
pm.test("Load test response time under 1 second", function () {
    pm.expect(pm.response.responseTime).to.be.below(1000);
});

pm.test("Large dataset query successful", function () {
    pm.response.to.have.status(200);
    
    const responseJson = pm.response.json();
    pm.expect(responseJson.errors).to.be.undefined;
    pm.expect(responseJson.data.employees).to.be.an("array");
});
```

---

## 🧪 Collection-Level Test Scripts

### Pre-request Script (Collection Level)
```javascript
// Global pre-request script for all requests
console.log(`Executing request: ${pm.info.requestName}`);

// Add request timestamp
pm.environment.set("requestTimestamp", new Date().toISOString());

// Auto-refresh token if expired (simplified version)
const accessToken = pm.environment.get("accessToken");
if (accessToken && pm.info.requestName !== "Login") {
    // Add logic to check token expiry and refresh if needed
    console.log("Using access token for authenticated request");
}
```

### Test Script (Collection Level)
```javascript
// Global test script for all requests
pm.test("Response status is 200", function () {
    pm.response.to.have.status(200);
});

pm.test("Response has valid GraphQL structure", function () {
    const responseJson = pm.response.json();
    
    // Should have either data or errors (or both)
    pm.expect(responseJson).to.satisfy((json) => {
        return json.hasOwnProperty('data') || json.hasOwnProperty('errors');
    });
});

pm.test("Response time under 2 seconds", function () {
    pm.expect(pm.response.responseTime).to.be.below(2000);
});

// Log response for debugging
console.log(`Response time: ${pm.response.responseTime}ms`);
```

---

## 🔄 Test Runners and Automation

### Collection Runner Configuration
**Iteration Data**: Create CSV file `test-data.csv`:
```csv
employeeCode,firstName,lastName,email,departmentName
EMP001,John,Doe,john.doe@nexus.com,Engineering
EMP002,Jane,Smith,jane.smith@nexus.com,HR
EMP003,Bob,Johnson,bob.johnson@nexus.com,Finance
```

### Newman Command Line
```bash
# Install Newman
npm install -g newman

# Run collection
newman run "NEXUS Backend GraphQL API.postman_collection.json" \
  -e "NEXUS Development.postman_environment.json" \
  -d test-data.csv \
  --reporters cli,html \
  --reporter-html-export newman-report.html

# Run with specific folder
newman run collection.json -e environment.json \
  --folder "Employee Management" \
  --reporters cli,json \
  --reporter-json-export results.json
```

### Monitor Setup
**Monitoring Schedule**:
- **Smoke Tests**: Every 5 minutes
- **Full Regression**: Every hour
- **Load Tests**: Daily at 2 AM

**Monitor Configuration**:
```json
{
  "name": "NEXUS Backend API Health Check",
  "collection": "collection-id",
  "environment": "environment-id",
  "schedule": {
    "cron": "*/5 * * * *",
    "timezone": "Asia/Kolkata"
  },
  "regions": ["us-east-1", "ap-south-1"]
}
```

---

## 📝 Data Management Scripts

### Test Data Setup Script
```javascript
// Pre-request script for test data setup
pm.sendRequest({
    url: pm.environment.get("graphqlEndpoint"),
    method: 'POST',
    header: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${pm.environment.get("accessToken")}`
    },
    body: {
        mode: 'raw',
        raw: JSON.stringify({
            query: `mutation {
                createDepartment(input: {
                    name: "Test Department"
                    description: "For testing purposes"
                }) {
                    id
                    name
                }
            }`
        })
    }
}, function(err, res) {
    if (!err && res.json().data) {
        pm.environment.set("testDepartmentId", res.json().data.createDepartment.id);
    }
});
```

### Cleanup Script
```javascript
// Test script for cleanup
const employeeId = pm.environment.get("lastCreatedEmployeeId");

if (employeeId) {
    pm.sendRequest({
        url: pm.environment.get("graphqlEndpoint"),
        method: 'POST',
        header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${pm.environment.get("accessToken")}`
        },
        body: {
            mode: 'raw',
            raw: JSON.stringify({
                query: `mutation { deactivateEmployee(id: "${employeeId}") { id status } }`
            })
        }
    }, function(err, res) {
        if (!err) {
            console.log("Test employee cleaned up");
            pm.environment.unset("lastCreatedEmployeeId");
        }
    });
}
```

---

## 📊 Reporting and Documentation

### HTML Test Report Template
Create custom HTML template for Newman:
```html
<!DOCTYPE html>
<html>
<head>
    <title>NEXUS Backend API Test Report</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .summary { background: #f5f5f5; padding: 15px; border-radius: 5px; }
        .passed { color: green; }
        .failed { color: red; }
        .request { margin: 15px 0; padding: 10px; border: 1px solid #ddd; }
    </style>
</head>
<body>
    <h1>NEXUS Backend GraphQL API Test Report</h1>
    <div class="summary">
        <h2>Test Summary</h2>
        <p><strong>Total Requests:</strong> {{summary.total}}</p>
        <p><strong>Passed:</strong> <span class="passed">{{summary.passed}}</span></p>
        <p><strong>Failed:</strong> <span class="failed">{{summary.failed}}</span></p>
        <p><strong>Duration:</strong> {{summary.duration}}ms</p>
    </div>
    
    <!-- Request details -->
    {{#each results}}
    <div class="request">
        <h3>{{name}}</h3>
        <p><strong>Status:</strong> {{status}}</p>
        <p><strong>Response Time:</strong> {{responseTime}}ms</p>
        {{#if errors}}
        <div class="failed">
            <strong>Errors:</strong>
            <ul>
                {{#each errors}}
                <li>{{message}}</li>
                {{/each}}
            </ul>
        </div>
        {{/if}}
    </div>
    {{/each}}
</body>
</html>
```

---

## 🔧 Troubleshooting Common Issues

### Authentication Issues
**Problem**: 401 Unauthorized errors
**Solutions**:
1. Check if access token is set: `console.log(pm.environment.get("accessToken"));`
2. Verify token format in Authorization header
3. Check token expiration time
4. Use refresh token to get new access token

### Environment Variable Issues
**Problem**: Variables not being set properly
**Solutions**:
```javascript
// Debug environment variables
console.log("Current environment:", pm.environment.name);
console.log("Base URL:", pm.environment.get("baseUrl"));
console.log("Access Token:", pm.environment.get("accessToken") ? "SET" : "NOT SET");

// Clear and reset variables
pm.environment.unset("accessToken");
pm.environment.set("accessToken", "new-token-value");
```

### GraphQL Error Handling
**Problem**: GraphQL errors not being caught properly
**Solutions**:
```javascript
pm.test("GraphQL query successful", function () {
    const responseJson = pm.response.json();
    
    // Check for GraphQL errors
    if (responseJson.errors) {
        console.log("GraphQL errors:", JSON.stringify(responseJson.errors, null, 2));
        pm.expect(responseJson.errors).to.be.undefined;
    }
    
    // Check for data
    pm.expect(responseJson.data).to.not.be.null;
});
```

### Performance Issues
**Problem**: Slow response times
**Solutions**:
```javascript
// Monitor and log performance
pm.test("Performance monitoring", function () {
    const responseTime = pm.response.responseTime;
    console.log(`Response time: ${responseTime}ms`);
    
    // Set different thresholds for different request types
    if (pm.info.requestName.includes("Load Test")) {
        pm.expect(responseTime).to.be.below(2000);
    } else {
        pm.expect(responseTime).to.be.below(500);
    }
});
```

---

## 📞 Support and Best Practices

### Best Practices
1. **Organization**: Group related requests in folders
2. **Naming**: Use descriptive names for requests and tests
3. **Documentation**: Add descriptions to requests and folders
4. **Variables**: Use environment variables for all dynamic data
5. **Tests**: Write comprehensive test assertions
6. **Cleanup**: Clean up test data after creation
7. **Security**: Never commit real credentials to version control

### Version Control
```bash
# Export collection and environment
postman-export collection "NEXUS Backend GraphQL API" > collection.json
postman-export environment "NEXUS Development" > environment.json

# Add to git (remove sensitive data first)
git add collection.json environment.json
git commit -m "Add Postman collection for NEXUS Backend API"
```

---

**Document Maintained By**: QA Team  
**Last Updated**: August 31, 2025  
**Review Schedule**: After every major API change

*Efficient GraphQL API testing with comprehensive Postman collections! 📮*