# NEXUS GraphQL - Insomnia Quick Start

## 🛠️ **Setup Instructions**

### 1. **Create New Request in Insomnia**
- Method: `POST`
- URL: `http://localhost:8080/graphql`
- Header: `Content-Type: application/json`

### 2. **Body Format**
Always use this JSON structure:
```json
{
  "query": "YOUR_GRAPHQL_QUERY_HERE",
  "variables": {
    // Optional variables here
  }
}
```

---

## 🧪 **Quick Test Queries (Copy & Paste)**

### **1. System Health Check**
```json
{
  "query": "query { health }"
}
```

### **2. Test All Services**
```json
{
  "query": "query { health departments { id name description isActive } employees { content { id firstName lastName email employeeCode } } positions { id title description isActive } leaveTypes { id name code maxDaysPerYear isPaid } }"
}
```

### **3. Get All Departments (with Department Data)**
```json
{
  "query": "query { departments { id name description isActive employeeCount createdAt updatedAt } }"
}
```

### **4. Get All Employees (Paginated)**
```json
{
  "query": "query { employees { content { id employeeCode firstName lastName fullName email phone status department { id name } position { id title } createdAt } totalElements totalPages number size first last } }"
}
```

### **5. Get All Positions**
```json
{
  "query": "query { positions { id title description level isActive department { id name } employeeCount createdAt updatedAt } }"
}
```

### **6. Get All Leave Types**
```json
{
  "query": "query { leaveTypes { id name code description maxDaysPerYear carryForwardAllowed requiresMedicalCertificate isPaid isActive createdAt } }"
}
```

---

## ✏️ **Create Data Queries (With Variables)**

### **7. Create Department**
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

### **8. Create Position** 
```json
{
  "query": "mutation CreatePosition($input: CreatePositionInput!) { createPosition(input: $input) { id title description level isActive department { name } createdAt } }",
  "variables": {
    "input": {
      "title": "Senior QA Engineer",
      "description": "Senior level quality assurance position",
      "departmentId": "REPLACE_WITH_DEPARTMENT_UUID",
      "level": "SENIOR"
    }
  }
}
```

### **9. Create Leave Type**
```json
{
  "query": "mutation CreateLeaveType($input: CreateLeaveTypeInput!) { createLeaveType(input: $input) { id name code description maxDaysPerYear isPaid createdAt } }",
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

### **10. Create Employee**
```json
{
  "query": "mutation CreateEmployee($input: CreateEmployeeInput!) { createEmployee(input: $input) { id employeeCode firstName lastName email status hireDate department { name } createdAt } }",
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

---

## 🔍 **Query by ID (Replace UUIDs with actual values)**

### **11. Get Department by ID**
```json
{
  "query": "query GetDepartmentById($id: UUID!) { department(id: $id) { id name description isActive employeeCount employees { id firstName lastName } createdAt updatedAt } }",
  "variables": {
    "id": "REPLACE_WITH_ACTUAL_DEPARTMENT_UUID"
  }
}
```

### **12. Get Employee by ID**
```json
{
  "query": "query GetEmployeeById($id: UUID!) { employee(id: $id) { id employeeCode firstName lastName fullName email phone department { name } position { title } status salary createdAt updatedAt } }",
  "variables": {
    "id": "REPLACE_WITH_ACTUAL_EMPLOYEE_UUID"
  }
}
```

---

## 🔄 **Update Operations**

### **13. Update Department**
```json
{
  "query": "mutation UpdateDepartment($id: UUID!, $input: UpdateDepartmentInput!) { updateDepartment(id: $id, input: $input) { id name description isActive updatedAt } }",
  "variables": {
    "id": "REPLACE_WITH_DEPARTMENT_UUID",
    "input": {
      "name": "Updated Department Name",
      "description": "Updated department description",
      "managerId": null
    }
  }
}
```

---

## ❌ **Delete Operations**

### **14. Deactivate Department**
```json
{
  "query": "mutation DeactivateDepartment($id: UUID!) { deactivateDepartment(id: $id) }",
  "variables": {
    "id": "REPLACE_WITH_DEPARTMENT_UUID"
  }
}
```

### **15. Activate Department**
```json
{
  "query": "mutation ActivateDepartment($id: UUID!) { activateDepartment(id: $id) }",
  "variables": {
    "id": "REPLACE_WITH_DEPARTMENT_UUID"
  }
}
```

---

## 🎯 **Testing Workflow**

### **Phase 1: System Check**
1. Run Health Check (#1)
2. Run Test All Services (#2) 
3. Verify all return empty arrays `[]` (expected for fresh database)

### **Phase 2: Create Test Data**
1. Create Department (#7)
2. Create Position using Department UUID (#8)
3. Create Leave Type (#9)
4. Create Employee using Department & Position UUIDs (#10)

### **Phase 3: Verify Created Data**  
1. Get All Departments (#3) - should show created department
2. Get All Employees (#4) - should show created employee
3. Get All Positions (#5) - should show created position
4. Get All Leave Types (#6) - should show created leave type

### **Phase 4: Test Relationships**
1. Get Department by ID (#11) - should show employee count
2. Get Employee by ID (#12) - should show department and position names

### **Phase 5: Test Updates**
1. Update Department (#13)
2. Verify changes with Get Department by ID (#11)

### **Phase 6: Test Deactivation**
1. Deactivate Department (#14) - should fail if has employees
2. Move employee to different department first
3. Try deactivate again - should succeed

---

## 💡 **Insomnia Tips**

### **Environment Variables**
1. Go to **Environment** → **Manage Environments**
2. Create variables:
   ```json
   {
     "baseUrl": "http://localhost:8080",
     "departmentId": "uuid-from-created-department",
     "employeeId": "uuid-from-created-employee",
     "positionId": "uuid-from-created-position"
   }
   ```
3. Use in queries: `"{{departmentId}}"` instead of `"REPLACE_WITH_DEPARTMENT_UUID"`

### **GraphQL Features**
- Insomnia has GraphQL schema detection
- Auto-completion for fields
- Query validation
- Schema explorer

### **Request Organization**
Create folders in Insomnia:
- 📁 **System Tests** (Health, Echo)  
- 📁 **Department CRUD**
- 📁 **Employee CRUD**
- 📁 **Position CRUD**
- 📁 **LeaveType CRUD**

---

## 🚨 **Common Issues & Solutions**

### **Error: "Field declared as non null but returned null"**
- **Cause**: Service not enabled or returning null
- **Solution**: Check if all services are running correctly

### **Error: "Cannot find symbol/method"**
- **Cause**: Repository method missing or service not implementing interface
- **Solution**: Check server logs, ensure services are properly enabled

### **Error: "Variables validation error"**
- **Cause**: Variable type mismatch in query
- **Solution**: Check variable types match GraphQL schema

---

*Ready for Insomnia GraphQL Testing! 🚀*