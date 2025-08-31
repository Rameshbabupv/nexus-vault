# GraphQL API Testing Guide - NEXUS Backend

**Document Version**: 1.0  
**Created**: 2025-08-31  
**Target Audience**: QA Engineers & API Testers  
**Prerequisites**: [QA Environment Setup Guide](QA-Environment-Setup-Guide.md) completed  

---

## 🎯 Overview

This guide provides comprehensive instructions for testing the NEXUS Backend GraphQL API. It covers both manual testing using GraphiQL and automated testing using Postman/REST clients.

**API Endpoint**: `http://localhost:8080/graphql`  
**Interactive Interface**: `http://localhost:8080/graphiql`  

---

## 📚 GraphQL Basics for Testers

### What is GraphQL?
GraphQL is a query language and runtime for APIs that allows clients to:
- Request exactly the data they need
- Get multiple resources in a single request
- Have a strongly typed schema

### GraphQL vs REST
| Aspect | GraphQL | REST |
|--------|---------|------|
| Endpoints | Single endpoint `/graphql` | Multiple endpoints |
| Data Fetching | Specific fields only | Complete resource |
| Versioning | Schema evolution | URL/Header versioning |
| Caching | Complex | HTTP-based |

### GraphQL Operations
1. **Query**: Read/fetch data (like GET in REST)
2. **Mutation**: Write/modify data (like POST/PUT/DELETE in REST)
3. **Subscription**: Real-time data updates

---

## 🔍 Using GraphiQL Interface

### Accessing GraphiQL
1. Start NEXUS Backend application
2. Open browser: `http://localhost:8080/graphiql`
3. You'll see the GraphiQL IDE with:
   - Query editor (left panel)
   - Results panel (right panel)
   - Schema documentation (right sidebar)

### GraphiQL Features
- **Auto-completion**: Ctrl+Space for suggestions
- **Schema Documentation**: Click "Docs" to explore available operations
- **Query History**: Access previous queries
- **Variables Panel**: Add dynamic variables to queries

---

## 🔐 Authentication Testing

### JWT Token Authentication
Most GraphQL operations require authentication via JWT tokens.

#### Step 1: Login and Get Token
```graphql
mutation Login {
  login(input: {
    username: "john.doe"
    password: "password123"
  }) {
    accessToken
    refreshToken
    user {
      id
      username
      employee {
        firstName
        lastName
        email
      }
    }
  }
}
```

#### Step 2: Using Token in Headers
After getting the token, add to HTTP headers:
```json
{
  "Authorization": "Bearer your-jwt-token-here"
}
```

#### Step 3: Token Refresh
```graphql
mutation RefreshToken {
  refreshToken(input: {
    refreshToken: "your-refresh-token-here"
  }) {
    accessToken
    refreshToken
  }
}
```

---

## 📊 Employee Management Testing

### Query Operations

#### Get All Employees
```graphql
query GetAllEmployees {
  employees {
    id
    employeeCode
    firstName
    lastName
    fullName
    email
    phone
    hireDate
    status
    department {
      id
      name
    }
    position {
      id
      title
    }
    salary
    createdAt
    updatedAt
  }
}
```

#### Get Employee by ID
```graphql
query GetEmployeeById($id: ID!) {
  employee(id: $id) {
    id
    employeeCode
    firstName
    lastName
    email
    phone
    dateOfBirth
    hireDate
    department {
      id
      name
      manager {
        firstName
        lastName
      }
    }
    position {
      title
      level
    }
    manager {
      firstName
      lastName
    }
    employmentType
    status
    salary
  }
}
```

**Variables:**
```json
{
  "id": "660e8400-e29b-41d4-a716-446655440001"
}
```

#### Search Employees by Name
```graphql
query SearchEmployees($searchTerm: String!) {
  searchEmployees(searchTerm: $searchTerm) {
    id
    employeeCode
    firstName
    lastName
    fullName
    email
    department {
      name
    }
  }
}
```

### Mutation Operations

#### Create New Employee
```graphql
mutation CreateEmployee($input: CreateEmployeeInput!) {
  createEmployee(input: $input) {
    id
    employeeCode
    firstName
    lastName
    email
    hireDate
    department {
      name
    }
    status
  }
}
```

**Variables:**
```json
{
  "input": {
    "employeeCode": "EMP003",
    "firstName": "Alice",
    "lastName": "Johnson",
    "email": "alice.johnson@nexus.com",
    "phone": "+1234567890",
    "hireDate": "2024-01-15",
    "departmentId": "550e8400-e29b-41d4-a716-446655440001",
    "employmentType": "FULL_TIME",
    "salary": 75000.00
  }
}
```

#### Update Employee
```graphql
mutation UpdateEmployee($id: ID!, $input: UpdateEmployeeInput!) {
  updateEmployee(id: $id, input: $input) {
    id
    firstName
    lastName
    email
    phone
    department {
      name
    }
    salary
    updatedAt
  }
}
```

---

## 🏢 Department Management Testing

### Query Operations

#### Get All Departments
```graphql
query GetAllDepartments {
  departments {
    id
    name
    description
    isActive
    manager {
      firstName
      lastName
      email
    }
    employees {
      id
      firstName
      lastName
      employeeCode
    }
    employeeCount
    createdAt
  }
}
```

#### Get Department with Positions
```graphql
query GetDepartmentWithPositions($id: ID!) {
  department(id: $id) {
    id
    name
    description
    manager {
      firstName
      lastName
    }
    positions {
      id
      title
      description
      level
      employeeCount
    }
    employees {
      id
      firstName
      lastName
      position {
        title
      }
    }
    employeeCount
  }
}
```

### Mutation Operations

#### Create Department
```graphql
mutation CreateDepartment($input: CreateDepartmentInput!) {
  createDepartment(input: $input) {
    id
    name
    description
    isActive
    createdAt
  }
}
```

**Variables:**
```json
{
  "input": {
    "name": "Quality Assurance",
    "description": "QA and Testing Department",
    "managerId": "660e8400-e29b-41d4-a716-446655440001"
  }
}
```

---

## 📅 Leave Management Testing

### Query Operations

#### Get Leave Requests
```graphql
query GetLeaveRequests {
  leaveRequests {
    id
    employee {
      firstName
      lastName
      employeeCode
    }
    leaveType {
      name
      code
    }
    startDate
    endDate
    totalDays
    reason
    status
    appliedAt
    approver {
      firstName
      lastName
    }
    approvedAt
  }
}
```

#### Get Leave Types
```graphql
query GetLeaveTypes {
  leaveTypes {
    id
    name
    code
    description
    maxDaysPerYear
    carryForwardAllowed
    maxCarryForwardDays
    isPaid
    requiresMedicalCertificate
    isActive
  }
}
```

### Mutation Operations

#### Create Leave Request
```graphql
mutation CreateLeaveRequest($input: CreateLeaveRequestInput!) {
  createLeaveRequest(input: $input) {
    id
    employee {
      firstName
      lastName
    }
    leaveType {
      name
    }
    startDate
    endDate
    totalDays
    reason
    status
    appliedAt
  }
}
```

**Variables:**
```json
{
  "input": {
    "employeeId": "660e8400-e29b-41d4-a716-446655440001",
    "leaveTypeId": "550e8400-e29b-41d4-a716-446655440001",
    "startDate": "2024-02-15",
    "endDate": "2024-02-17",
    "totalDays": 3.0,
    "reason": "Family vacation",
    "emergencyContactNotified": true
  }
}
```

#### Approve Leave Request
```graphql
mutation ApproveLeaveRequest($input: ApproveLeaveRequestInput!) {
  approveLeaveRequest(input: $input) {
    id
    status
    approver {
      firstName
      lastName
    }
    approvedAt
    employee {
      firstName
      lastName
    }
  }
}
```

---

## 👥 User and Role Management Testing

### Query Operations

#### Get Users
```graphql
query GetUsers {
  users {
    id
    username
    employee {
      firstName
      lastName
      email
    }
    isActive
    isLocked
    lastLogin
    roles {
      id
      name
      description
    }
    createdAt
  }
}
```

#### Get Roles with Permissions
```graphql
query GetRolesWithPermissions {
  roles {
    id
    name
    description
    isActive
    permissions {
      id
      name
      resource
      action
      description
    }
    userCount
  }
}
```

---

## ⚡ Performance Testing

### Load Testing Scenarios

#### High-Volume Employee Query
```graphql
query LoadTestEmployees {
  employees(first: 1000) {
    id
    firstName
    lastName
    email
    department {
      name
    }
  }
}
```

#### Complex Nested Query
```graphql
query ComplexNestedQuery {
  departments {
    id
    name
    employees {
      id
      firstName
      lastName
      leaveRequests {
        id
        startDate
        endDate
        status
        leaveType {
          name
        }
      }
    }
  }
}
```

### Performance Benchmarks
- Simple queries: < 100ms
- Complex nested queries: < 500ms
- Mutations: < 200ms
- Authentication: < 150ms

---

## 🔒 Security Testing

### Authentication Tests

#### Test Invalid Credentials
```graphql
mutation InvalidLogin {
  login(input: {
    username: "invalid.user"
    password: "wrongpassword"
  }) {
    accessToken
  }
}
```

**Expected Result**: Authentication error

#### Test Expired Token
Use an expired JWT token and attempt any authenticated operation.
**Expected Result**: Token expired error

#### Test Unauthorized Access
Remove Authorization header and attempt authenticated operations.
**Expected Result**: Unauthorized error

### Input Validation Tests

#### SQL Injection Attempt
```graphql
mutation SQLInjectionTest {
  createEmployee(input: {
    firstName: "'; DROP TABLE employees; --"
    lastName: "Test"
    email: "test@evil.com"
    employeeCode: "EMP999"
    hireDate: "2024-01-01"
  }) {
    id
  }
}
```

**Expected Result**: Input validation error

#### XSS Attempt
```graphql
mutation XSSTest {
  createEmployee(input: {
    firstName: "<script>alert('XSS')</script>"
    lastName: "Test"
    email: "test@example.com"
    employeeCode: "EMP998"
    hireDate: "2024-01-01"
  }) {
    firstName
  }
}
```

**Expected Result**: Sanitized input

---

## ❌ Error Testing

### Common Error Scenarios

#### Invalid UUID Format
```graphql
query InvalidUUID {
  employee(id: "invalid-uuid-format") {
    firstName
  }
}
```

#### Missing Required Fields
```graphql
mutation MissingFields {
  createEmployee(input: {
    firstName: "John"
    # Missing required lastName, email, employeeCode, hireDate
  }) {
    id
  }
}
```

#### Non-existent Resource
```graphql
query NonExistentEmployee {
  employee(id: "00000000-0000-0000-0000-000000000000") {
    firstName
  }
}
```

### Expected Error Responses
```json
{
  "errors": [
    {
      "message": "Employee not found",
      "locations": [{"line": 2, "column": 3}],
      "path": ["employee"],
      "extensions": {
        "code": "NOT_FOUND",
        "exception": {
          "stacktrace": ["..."]
        }
      }
    }
  ],
  "data": {
    "employee": null
  }
}
```

---

## 📋 Test Case Templates

### Functional Test Case Template
```
Test Case ID: TC_GQL_001
Title: Create Employee with Valid Data
Preconditions: User authenticated, valid department exists
Steps:
1. Execute createEmployee mutation with valid input
2. Verify response contains employee data
3. Query created employee to verify persistence
Expected Result: Employee created successfully
Actual Result: [Fill after execution]
Status: [Pass/Fail]
```

### Security Test Case Template
```
Test Case ID: TC_SEC_001
Title: Unauthorized GraphQL Access
Preconditions: No authentication token provided
Steps:
1. Execute authenticated query without token
2. Verify error response
Expected Result: 401 Unauthorized error
Actual Result: [Fill after execution]
Status: [Pass/Fail]
```

---

## 🛠️ Testing Tools and Extensions

### Browser Extensions
- **GraphiQL Explorer**: Enhanced GraphiQL interface
- **Apollo Client DevTools**: For Apollo-based applications
- **JSON Viewer**: Format and view JSON responses

### Testing Libraries
- **GraphQL Playground**: Alternative to GraphiQL
- **Insomnia**: REST/GraphQL client with test suites
- **Postman**: API testing with GraphQL support

---

## 📊 Test Reporting

### Test Execution Summary Template
```
Test Execution Report - GraphQL API
Date: [Execution Date]
Environment: Development/Test
Total Test Cases: [Number]
Passed: [Number]
Failed: [Number]
Blocked: [Number]
Pass Rate: [Percentage]

Failed Test Cases:
- TC_001: Authentication failure - Invalid token handling
- TC_015: Performance issue - Complex query timeout

Recommendations:
- Fix token validation logic
- Optimize database queries for complex operations
```

---

## 🆘 Troubleshooting

### Common Issues and Solutions

#### GraphiQL Not Loading
**Problem**: GraphiQL interface shows blank page
**Solution**: 
- Check if application is running on correct port
- Verify GraphQL endpoint is responding: `curl http://localhost:8080/graphql`
- Check browser console for JavaScript errors

#### Authentication Errors
**Problem**: All authenticated queries return 401
**Solution**:
- Verify JWT token is not expired
- Check Authorization header format: `Bearer <token>`
- Ensure token was obtained from login mutation

#### Query Timeout
**Problem**: Complex queries time out
**Solution**:
- Limit data requested (use pagination)
- Remove unnecessary nested fields
- Check database connection and query performance

#### CORS Issues
**Problem**: Browser blocks GraphQL requests
**Solution**:
- Check CORS configuration in Spring Boot
- Use GraphiQL interface instead of external tools
- Configure proper Access-Control headers

---

**Document Maintained By**: QA Team  
**Last Updated**: August 31, 2025  
**Review Schedule**: Weekly during active development  

*Master GraphQL API testing for comprehensive NEXUS Backend validation! 🔍*