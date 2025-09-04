# NEXUS Backend GraphQL Testing Collections

*For Manual QA Testing - Organized by Domain with Full CRUD Operations*

## 🔗 Server Information
- **Endpoint**: `http://localhost:8080/graphql`
- **Method**: `POST`
- **Headers**: `Content-Type: application/json`

---

## 🏢 **1. DEPARTMENT DOMAIN**

### 📋 **Read Operations**

#### Get All Departments
```json
{
  "query": "query GetAllDepartments { departments { id name description isActive employeeCount createdAt updatedAt } }"
}
```

#### Get Department by ID
```json
{
  "query": "query GetDepartmentById($id: UUID!) { department(id: $id) { id name description isActive employeeCount employees { id firstName lastName } createdAt updatedAt } }",
  "variables": {
    "id": "REPLACE_WITH_ACTUAL_UUID"
  }
}
```

#### Get Department by Name
```json
{
  "query": "query GetDepartmentByName($name: String!) { departmentByName(name: $name) { id name description isActive employeeCount createdAt updatedAt } }",
  "variables": {
    "name": "Engineering"
  }
}
```

### ✏️ **Create Operations**

#### Create Department
```json
{
  "query": "mutation CreateDepartment($input: CreateDepartmentInput!) { createDepartment(input: $input) { id name description isActive createdAt } }",
  "variables": {
    "input": {
      "name": "Quality Assurance",
      "description": "Software Quality Assurance Team",
      "managerId": null
    }
  }
}
```

#### Create Department with Manager
```json
{
  "query": "mutation CreateDepartmentWithManager($input: CreateDepartmentInput!) { createDepartment(input: $input) { id name description isActive createdAt } }",
  "variables": {
    "input": {
      "name": "Marketing",
      "description": "Marketing and Communications",
      "managerId": "REPLACE_WITH_MANAGER_UUID"
    }
  }
}
```

### 🔄 **Update Operations**

#### Update Department
```json
{
  "query": "mutation UpdateDepartment($id: UUID!, $input: UpdateDepartmentInput!) { updateDepartment(id: $id, input: $input) { id name description isActive updatedAt } }",
  "variables": {
    "id": "REPLACE_WITH_DEPARTMENT_UUID",
    "input": {
      "name": "Software Engineering",
      "description": "Updated Software Engineering Department",
      "managerId": null
    }
  }
}
```

### ❌ **Delete Operations**

#### Deactivate Department
```json
{
  "query": "mutation DeactivateDepartment($id: UUID!) { deactivateDepartment(id: $id) }",
  "variables": {
    "id": "REPLACE_WITH_DEPARTMENT_UUID"
  }
}
```

#### Activate Department
```json
{
  "query": "mutation ActivateDepartment($id: UUID!) { activateDepartment(id: $id) }",
  "variables": {
    "id": "REPLACE_WITH_DEPARTMENT_UUID"
  }
}
```

---

## 👥 **2. EMPLOYEE DOMAIN**

### 📋 **Read Operations**

#### Get All Employees (Paginated)
```json
{
  "query": "query GetAllEmployees($filter: EmployeeFilter, $pagination: Pagination) { employees(filter: $filter, pagination: $pagination) { content { id employeeCode firstName lastName email phone status department { id name } position { id title } createdAt } totalElements totalPages number size first last } }",
  "variables": {
    "filter": null,
    "pagination": {
      "page": 0,
      "size": 10,
      "sort": "createdAt",
      "direction": "DESC"
    }
  }
}
```

#### Get Employee by ID
```json
{
  "query": "query GetEmployeeById($id: UUID!) { employee(id: $id) { id employeeCode firstName lastName middleName fullName email phone dateOfBirth hireDate terminationDate department { id name } position { id title } manager { id fullName } employmentType status salary createdAt updatedAt } }",
  "variables": {
    "id": "REPLACE_WITH_EMPLOYEE_UUID"
  }
}
```

#### Get Employee by Code
```json
{
  "query": "query GetEmployeeByCode($code: String!) { employeeByCode(code: $code) { id employeeCode firstName lastName email status department { name } position { title } } }",
  "variables": {
    "code": "EMP001"
  }
}
```

#### Filter Employees by Department
```json
{
  "query": "query GetEmployeesByDepartment($filter: EmployeeFilter) { employees(filter: $filter) { content { id employeeCode firstName lastName email department { name } position { title } status } totalElements } }",
  "variables": {
    "filter": {
      "departmentId": "REPLACE_WITH_DEPARTMENT_UUID",
      "status": "ACTIVE"
    }
  }
}
```

#### Search Employees
```json
{
  "query": "query SearchEmployees($filter: EmployeeFilter) { employees(filter: $filter) { content { id employeeCode firstName lastName email department { name } status } totalElements } }",
  "variables": {
    "filter": {
      "searchTerm": "john"
    }
  }
}
```

### ✏️ **Create Operations**

#### Create Employee (Basic)
```json
{
  "query": "mutation CreateEmployee($input: CreateEmployeeInput!) { createEmployee(input: $input) { id employeeCode firstName lastName email status hireDate createdAt } }",
  "variables": {
    "input": {
      "employeeCode": "EMP001",
      "firstName": "John",
      "lastName": "Doe",
      "email": "john.doe@nexus.com",
      "hireDate": "2024-01-15",
      "departmentId": "REPLACE_WITH_DEPARTMENT_UUID",
      "positionId": "REPLACE_WITH_POSITION_UUID",
      "salary": 75000.00
    }
  }
}
```

#### Create Employee (Complete)
```json
{
  "query": "mutation CreateEmployeeComplete($input: CreateEmployeeInput!) { createEmployee(input: $input) { id employeeCode firstName lastName middleName email phone dateOfBirth hireDate department { name } position { title } status createdAt } }",
  "variables": {
    "input": {
      "employeeCode": "EMP002",
      "firstName": "Jane",
      "lastName": "Smith", 
      "middleName": "Marie",
      "email": "jane.smith@nexus.com",
      "phone": "+1-555-0123",
      "dateOfBirth": "1990-06-15",
      "hireDate": "2024-02-01",
      "departmentId": "REPLACE_WITH_DEPARTMENT_UUID",
      "positionId": "REPLACE_WITH_POSITION_UUID",
      "managerId": "REPLACE_WITH_MANAGER_UUID",
      "employmentType": "FULL_TIME",
      "salary": 85000.00
    }
  }
}
```

### 🔄 **Update Operations**

#### Update Employee
```json
{
  "query": "mutation UpdateEmployee($id: UUID!, $input: UpdateEmployeeInput!) { updateEmployee(id: $id, input: $input) { id employeeCode firstName lastName email phone department { name } position { title } salary updatedAt } }",
  "variables": {
    "id": "REPLACE_WITH_EMPLOYEE_UUID",
    "input": {
      "firstName": "John",
      "lastName": "Updated",
      "email": "john.updated@nexus.com",
      "phone": "+1-555-9999",
      "departmentId": "REPLACE_WITH_NEW_DEPARTMENT_UUID",
      "salary": 80000.00
    }
  }
}
```

### ❌ **Delete Operations**

#### Deactivate Employee
```json
{
  "query": "mutation DeactivateEmployee($id: UUID!) { deactivateEmployee(id: $id) }",
  "variables": {
    "id": "REPLACE_WITH_EMPLOYEE_UUID"
  }
}
```

#### Activate Employee
```json
{
  "query": "mutation ActivateEmployee($id: UUID!) { activateEmployee(id: $id) }",
  "variables": {
    "id": "REPLACE_WITH_EMPLOYEE_UUID"
  }
}
```

---

## 💼 **3. POSITION DOMAIN**

### 📋 **Read Operations**

#### Get All Positions
```json
{
  "query": "query GetAllPositions { positions { id title description level isActive department { id name } employeeCount createdAt updatedAt } }"
}
```

#### Get Position by ID
```json
{
  "query": "query GetPositionById($id: UUID!) { position(id: $id) { id title description level isActive department { id name } employees { id firstName lastName } employeeCount createdAt updatedAt } }",
  "variables": {
    "id": "REPLACE_WITH_POSITION_UUID"
  }
}
```

#### Get Positions by Department
```json
{
  "query": "query GetPositionsByDepartment($departmentId: UUID!) { positionsByDepartment(departmentId: $departmentId) { id title description level isActive employeeCount } }",
  "variables": {
    "departmentId": "REPLACE_WITH_DEPARTMENT_UUID"
  }
}
```

### ✏️ **Create Operations**

#### Create Position
```json
{
  "query": "mutation CreatePosition($input: CreatePositionInput!) { createPosition(input: $input) { id title description level isActive department { name } createdAt } }",
  "variables": {
    "input": {
      "title": "Senior Software Engineer",
      "description": "Senior level software development position",
      "departmentId": "REPLACE_WITH_DEPARTMENT_UUID",
      "level": "SENIOR"
    }
  }
}
```

#### Create Entry Level Position
```json
{
  "query": "mutation CreateEntryPosition($input: CreatePositionInput!) { createPosition(input: $input) { id title description level isActive createdAt } }",
  "variables": {
    "input": {
      "title": "Junior QA Engineer",
      "description": "Entry level quality assurance position",
      "departmentId": "REPLACE_WITH_DEPARTMENT_UUID",
      "level": "JUNIOR"
    }
  }
}
```

### 🔄 **Update Operations**

#### Update Position
```json
{
  "query": "mutation UpdatePosition($id: UUID!, $input: UpdatePositionInput!) { updatePosition(id: $id, input: $input) { id title description level isActive updatedAt } }",
  "variables": {
    "id": "REPLACE_WITH_POSITION_UUID",
    "input": {
      "title": "Lead Software Engineer",
      "description": "Leadership role in software development",
      "level": "LEAD"
    }
  }
}
```

### ❌ **Delete Operations**

#### Deactivate Position
```json
{
  "query": "mutation DeactivatePosition($id: UUID!) { deactivatePosition(id: $id) }",
  "variables": {
    "id": "REPLACE_WITH_POSITION_UUID"
  }
}
```

---

## 🏖️ **4. LEAVE TYPE DOMAIN**

### 📋 **Read Operations**

#### Get All Leave Types
```json
{
  "query": "query GetAllLeaveTypes { leaveTypes { id name code description maxDaysPerYear carryForwardAllowed maxCarryForwardDays requiresMedicalCertificate isPaid isActive createdAt } }"
}
```

#### Get Leave Type by ID
```json
{
  "query": "query GetLeaveTypeById($id: UUID!) { leaveType(id: $id) { id name code description maxDaysPerYear carryForwardAllowed maxCarryForwardDays requiresMedicalCertificate isPaid isActive createdAt updatedAt } }",
  "variables": {
    "id": "REPLACE_WITH_LEAVE_TYPE_UUID"
  }
}
```

#### Get Leave Type by Code
```json
{
  "query": "query GetLeaveTypeByCode($code: String!) { leaveTypeByCode(code: $code) { id name code description maxDaysPerYear isPaid isActive } }",
  "variables": {
    "code": "AL"
  }
}
```

#### Get Paid Leave Types
```json
{
  "query": "query GetPaidLeaveTypes { paidLeaveTypes { id name code description maxDaysPerYear isPaid } }"
}
```

### ✏️ **Create Operations**

#### Create Annual Leave Type
```json
{
  "query": "mutation CreateAnnualLeave($input: CreateLeaveTypeInput!) { createLeaveType(input: $input) { id name code description maxDaysPerYear carryForwardAllowed isPaid createdAt } }",
  "variables": {
    "input": {
      "name": "Annual Leave",
      "code": "AL",
      "description": "Yearly vacation days for employees",
      "maxDaysPerYear": 21,
      "carryForwardAllowed": true,
      "maxCarryForwardDays": 5,
      "requiresMedicalCertificate": false,
      "isPaid": true
    }
  }
}
```

#### Create Sick Leave Type
```json
{
  "query": "mutation CreateSickLeave($input: CreateLeaveTypeInput!) { createLeaveType(input: $input) { id name code description maxDaysPerYear requiresMedicalCertificate isPaid createdAt } }",
  "variables": {
    "input": {
      "name": "Sick Leave",
      "code": "SL",
      "description": "Medical leave for health issues",
      "maxDaysPerYear": 10,
      "carryForwardAllowed": false,
      "requiresMedicalCertificate": true,
      "isPaid": true
    }
  }
}
```

#### Create Unpaid Leave Type
```json
{
  "query": "mutation CreateUnpaidLeave($input: CreateLeaveTypeInput!) { createLeaveType(input: $input) { id name code description isPaid createdAt } }",
  "variables": {
    "input": {
      "name": "Personal Leave",
      "code": "PL",
      "description": "Unpaid personal leave",
      "maxDaysPerYear": 30,
      "carryForwardAllowed": false,
      "requiresMedicalCertificate": false,
      "isPaid": false
    }
  }
}
```

### 🔄 **Update Operations**

#### Update Leave Type
```json
{
  "query": "mutation UpdateLeaveType($id: UUID!, $input: UpdateLeaveTypeInput!) { updateLeaveType(id: $id, input: $input) { id name code description maxDaysPerYear carryForwardAllowed isPaid updatedAt } }",
  "variables": {
    "id": "REPLACE_WITH_LEAVE_TYPE_UUID",
    "input": {
      "name": "Annual Vacation",
      "code": "AL",
      "description": "Updated annual vacation description",
      "maxDaysPerYear": 25,
      "carryForwardAllowed": true,
      "maxCarryForwardDays": 7,
      "requiresMedicalCertificate": false,
      "isPaid": true
    }
  }
}
```

### ❌ **Delete Operations**

#### Deactivate Leave Type
```json
{
  "query": "mutation DeactivateLeaveType($id: UUID!) { deactivateLeaveType(id: $id) }",
  "variables": {
    "id": "REPLACE_WITH_LEAVE_TYPE_UUID"
  }
}
```

---

## 🧪 **5. SYSTEM TESTING QUERIES**

### Health Check
```json
{
  "query": "query HealthCheck { health }"
}
```

### Echo Test
```json
{
  "query": "query EchoTest($message: String) { echo(message: $message) }",
  "variables": {
    "message": "QA Testing Message"
  }
}
```

### Comprehensive Test Query
```json
{
  "query": "query ComprehensiveTest { health departments { id name employeeCount } employees { totalElements content { id firstName lastName department { name } } } positions { id title level } leaveTypes { id name code isPaid } }"
}
```

---

## 📝 **6. TESTING SCENARIOS**

### Scenario 1: Department Management Flow
1. Create Department → Update Department → Create Position in Department → Create Employee in Department → Deactivate Department (should fail) → Move Employee → Deactivate Department (should succeed)

### Scenario 2: Employee Lifecycle
1. Create Employee → Update Employee Details → Change Department → Change Position → Deactivate Employee → Activate Employee

### Scenario 3: Leave Management Setup  
1. Create Leave Types (Annual, Sick, Personal) → Update Leave Type Rules → Create Employee → Create Leave Request → Process Leave Request

### Scenario 4: Data Validation
1. Test duplicate names/codes → Test invalid UUIDs → Test required field validation → Test business rule validation

---

## 🛠️ **Usage Instructions**

1. **Import to Postman/Insomnia**: Copy-paste queries into your API testing tool
2. **Replace Variables**: Update `REPLACE_WITH_*` placeholders with actual UUIDs from your database
3. **Test Sequences**: Follow the testing scenarios for comprehensive validation
4. **Validate Responses**: Ensure all fields return expected data types and values
5. **Error Testing**: Test with invalid data to verify error handling

---

## 📊 **Expected Response Formats**

All queries return JSON responses with either:
- **Success**: `{"data": {...}}`
- **Error**: `{"errors": [...], "data": null}`

---

*Last Updated: August 31, 2025*
*Status: ✅ Ready for QA Testing*