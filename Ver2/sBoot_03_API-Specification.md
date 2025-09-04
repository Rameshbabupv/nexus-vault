# NEXUS Backend V2 - API Specification

> **Document**: GraphQL API Documentation  
> **Version**: 2.0.0  
> **Last Updated**: 2025-01-04  
> **Status**: Draft

## 📡 API Overview

### Endpoint Information

| Environment | GraphQL Endpoint | GraphiQL Playground |
|-------------|------------------|---------------------|
| Local | `http://localhost:8080/graphql` | `http://localhost:8080/graphiql` |
| Development | `https://dev.nexus.com/graphql` | `https://dev.nexus.com/graphiql` |
| Staging | `https://staging.nexus.com/graphql` | Disabled |
| Production | `https://api.nexus.com/graphql` | Disabled |

### Authentication

```http
POST /graphql
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

## 🔐 Authentication & Authorization

### Login Mutation

```graphql
mutation Login {
  login(input: {
    username: "john.doe"
    password: "SecurePass123!"
  }) {
    accessToken
    refreshToken
    expiresIn
    tokenType
    user {
      id
      username
      email
      roles {
        name
        permissions {
          name
        }
      }
    }
  }
}
```

### Refresh Token

```graphql
mutation RefreshToken {
  refreshToken(token: "your-refresh-token-here") {
    accessToken
    refreshToken
    expiresIn
  }
}
```

### Logout

```graphql
mutation Logout {
  logout
}
```

## 📊 Schema Types

### Scalar Types

```graphql
"""
Custom scalar types
"""
scalar DateTime   # ISO 8601 date-time
scalar Date      # ISO 8601 date
scalar Time      # ISO 8601 time
scalar UUID      # UUID v4
scalar JSON      # JSON object
scalar BigDecimal # Arbitrary precision decimal
scalar Email     # Valid email address
scalar URL       # Valid URL
```

### Common Types

```graphql
"""
Pagination input
"""
input PageInput {
  page: Int! = 0
  size: Int! = 20
  sort: [SortInput!]
}

input SortInput {
  field: String!
  direction: SortDirection! = ASC
}

enum SortDirection {
  ASC
  DESC
}

"""
Generic page response
"""
interface Page {
  content: [Node!]!
  totalElements: Int!
  totalPages: Int!
  number: Int!
  size: Int!
  first: Boolean!
  last: Boolean!
}

"""
Node interface for all entities
"""
interface Node {
  id: ID!
  createdAt: DateTime!
  updatedAt: DateTime!
}
```

## 👤 System Module API

### User Queries

```graphql
type Query {
  """
  Get current authenticated user
  """
  me: User!
  
  """
  Get user by ID
  """
  user(id: ID!): User
  
  """
  List users with pagination and filtering
  """
  users(
    filter: UserFilter
    page: PageInput
  ): UserPage!
  
  """
  Check if username is available
  """
  isUsernameAvailable(username: String!): Boolean!
  
  """
  Check if email is available
  """
  isEmailAvailable(email: String!): Boolean!
}

input UserFilter {
  username: String
  email: String
  status: UserStatus
  roleIds: [ID!]
  createdAfter: DateTime
  createdBefore: DateTime
}

type User implements Node {
  id: ID!
  username: String!
  email: String!
  status: UserStatus!
  employee: Employee
  roles: [Role!]!
  permissions: [Permission!]!
  lastLogin: DateTime
  createdAt: DateTime!
  updatedAt: DateTime!
}

enum UserStatus {
  PENDING_ACTIVATION
  ACTIVE
  INACTIVE
  SUSPENDED
  DELETED
}
```

### User Mutations

```graphql
type Mutation {
  """
  Create a new user
  """
  createUser(input: CreateUserInput!): User!
  
  """
  Update existing user
  """
  updateUser(id: ID!, input: UpdateUserInput!): User!
  
  """
  Change user password
  """
  changePassword(input: ChangePasswordInput!): Boolean!
  
  """
  Reset user password
  """
  resetPassword(email: String!): Boolean!
  
  """
  Activate user account
  """
  activateUser(token: String!): User!
  
  """
  Suspend user account
  """
  suspendUser(id: ID!, reason: String!): User!
  
  """
  Delete user (soft delete)
  """
  deleteUser(id: ID!): Boolean!
}

input CreateUserInput {
  username: String! @Size(min: 3, max: 50)
  email: String! @Email
  password: String! @Size(min: 8)
  employeeId: ID
  roleIds: [ID!]!
}

input UpdateUserInput {
  email: String @Email
  roleIds: [ID!]
  status: UserStatus
}

input ChangePasswordInput {
  currentPassword: String!
  newPassword: String! @Size(min: 8)
  confirmPassword: String!
}
```

### Role & Permission API

```graphql
type Role implements Node {
  id: ID!
  name: String!
  description: String
  permissions: [Permission!]!
  userCount: Int!
  isSystem: Boolean!
  createdAt: DateTime!
  updatedAt: DateTime!
}

type Permission implements Node {
  id: ID!
  name: String!
  resource: String!
  action: String!
  description: String
  createdAt: DateTime!
  updatedAt: DateTime!
}

extend type Query {
  roles: [Role!]!
  role(id: ID!): Role
  permissions: [Permission!]!
  permission(id: ID!): Permission
}

extend type Mutation {
  createRole(input: CreateRoleInput!): Role!
  updateRole(id: ID!, input: UpdateRoleInput!): Role!
  deleteRole(id: ID!): Boolean!
  
  assignPermissionsToRole(
    roleId: ID!
    permissionIds: [ID!]!
  ): Role!
  
  removePermissionsFromRole(
    roleId: ID!
    permissionIds: [ID!]!
  ): Role!
}
```

## 🏢 Masters Module API

### Company Queries

```graphql
extend type Query {
  """
  List all companies
  """
  companies(
    filter: CompanyFilter
    page: PageInput
  ): CompanyPage!
  
  """
  Get company by ID
  """
  company(id: ID!): Company
  
  """
  Search companies by name
  """
  searchCompanies(query: String!): [Company!]!
}

type Company implements Node {
  id: ID!
  code: String!
  name: String!
  legalName: String
  registrationNumber: String
  taxId: String
  
  # Address
  address: Address!
  
  # Contact
  email: String!
  phone: String!
  website: String
  
  # Configuration
  fiscalYearStart: Int!
  fiscalYearEnd: Int!
  currency: Currency!
  timeZone: String!
  
  # Related data
  employees: [Employee!]!
  departments: [Department!]!
  locations: [Location!]!
  
  # Metadata
  isActive: Boolean!
  createdAt: DateTime!
  updatedAt: DateTime!
}

type Address {
  line1: String!
  line2: String
  city: String!
  state: String!
  country: String!
  postalCode: String!
}
```

### Reference Data Queries

```graphql
extend type Query {
  """
  List all countries
  """
  countries: [Country!]!
  
  """
  Get states by country
  """
  states(countryId: ID!): [State!]!
  
  """
  Get cities by state
  """
  cities(stateId: ID!): [City!]!
  
  """
  List all currencies
  """
  currencies: [Currency!]!
  
  """
  List all time zones
  """
  timeZones: [TimeZone!]!
}

type Country {
  id: ID!
  code: String!
  name: String!
  phoneCode: String
  currency: Currency
  states: [State!]!
}

type State {
  id: ID!
  code: String!
  name: String!
  country: Country!
  cities: [City!]!
}

type City {
  id: ID!
  name: String!
  state: State!
  postalCode: String
}

type Currency {
  id: ID!
  code: String!
  name: String!
  symbol: String!
  decimalPlaces: Int!
}
```

## 👥 Employee Module API

### Employee Queries

```graphql
extend type Query {
  """
  List employees with pagination
  """
  employees(
    filter: EmployeeFilter
    page: PageInput
  ): EmployeePage!
  
  """
  Get employee by ID
  """
  employee(id: ID!): Employee
  
  """
  Get employee by code
  """
  employeeByCode(code: String!): Employee
  
  """
  Search employees
  """
  searchEmployees(query: String!): [Employee!]!
  
  """
  Get employee hierarchy
  """
  employeeHierarchy(employeeId: ID!): EmployeeHierarchy!
}

type Employee implements Node {
  id: ID!
  code: String!
  
  # Personal Information
  firstName: String!
  middleName: String
  lastName: String!
  fullName: String!
  dateOfBirth: Date
  gender: Gender!
  maritalStatus: MaritalStatus
  
  # Contact Information
  email: String!
  personalEmail: String
  phone: String!
  alternatePhone: String
  address: Address!
  
  # Employment Information
  department: Department!
  position: Position!
  manager: Employee
  joiningDate: Date!
  confirmationDate: Date
  employmentType: EmploymentType!
  employmentStatus: EmploymentStatus!
  
  # Related Data
  user: User
  subordinates: [Employee!]!
  attendanceLogs: [AttendanceLog!]!
  leaveRequests: [LeaveRequest!]!
  payslips: [Payslip!]!
  
  # Metadata
  createdAt: DateTime!
  updatedAt: DateTime!
}

enum Gender {
  MALE
  FEMALE
  OTHER
  PREFER_NOT_TO_SAY
}

enum MaritalStatus {
  SINGLE
  MARRIED
  DIVORCED
  WIDOWED
}

enum EmploymentType {
  PERMANENT
  CONTRACT
  TEMPORARY
  INTERN
  CONSULTANT
}

enum EmploymentStatus {
  ACTIVE
  INACTIVE
  TERMINATED
  RESIGNED
  RETIRED
}
```

### Employee Mutations

```graphql
extend type Mutation {
  """
  Create new employee
  """
  createEmployee(input: CreateEmployeeInput!): Employee!
  
  """
  Update employee information
  """
  updateEmployee(
    id: ID!
    input: UpdateEmployeeInput!
  ): Employee!
  
  """
  Update employee contact
  """
  updateEmployeeContact(
    id: ID!
    input: UpdateContactInput!
  ): Employee!
  
  """
  Transfer employee to different department
  """
  transferEmployee(
    id: ID!
    input: TransferEmployeeInput!
  ): Employee!
  
  """
  Terminate employee
  """
  terminateEmployee(
    id: ID!
    input: TerminateEmployeeInput!
  ): Employee!
}

input CreateEmployeeInput {
  # Personal Information
  firstName: String!
  middleName: String
  lastName: String!
  dateOfBirth: Date!
  gender: Gender!
  
  # Contact
  email: String! @Email
  phone: String!
  
  # Address
  address: AddressInput!
  
  # Employment
  departmentId: ID!
  positionId: ID!
  managerId: ID
  joiningDate: Date!
  employmentType: EmploymentType!
  
  # Optional: Create user account
  createUserAccount: Boolean! = false
}
```

## ⏰ Attendance Module API

### Attendance Queries

```graphql
extend type Query {
  """
  Get attendance logs for an employee
  """
  attendanceLogs(
    employeeId: ID!
    fromDate: Date!
    toDate: Date!
  ): [AttendanceLog!]!
  
  """
  Get today's attendance summary
  """
  todayAttendance(
    departmentId: ID
  ): AttendanceSummary!
  
  """
  Get attendance report
  """
  attendanceReport(
    filter: AttendanceReportFilter!
  ): AttendanceReport!
}

type AttendanceLog implements Node {
  id: ID!
  employee: Employee!
  date: Date!
  checkIn: DateTime
  checkOut: DateTime
  totalHours: Float
  overtime: Float
  status: AttendanceStatus!
  shift: Shift
  remarks: String
  createdAt: DateTime!
  updatedAt: DateTime!
}

enum AttendanceStatus {
  PRESENT
  ABSENT
  HALF_DAY
  LATE
  EARLY_LEAVE
  HOLIDAY
  WEEKEND
  ON_LEAVE
}
```

### Attendance Mutations

```graphql
extend type Mutation {
  """
  Record check-in
  """
  checkIn(
    employeeId: ID!
    timestamp: DateTime
    location: LocationInput
  ): AttendanceLog!
  
  """
  Record check-out
  """
  checkOut(
    employeeId: ID!
    timestamp: DateTime
    location: LocationInput
  ): AttendanceLog!
  
  """
  Mark attendance manually
  """
  markAttendance(
    input: MarkAttendanceInput!
  ): AttendanceLog!
  
  """
  Bulk upload attendance
  """
  bulkUploadAttendance(
    file: Upload!
  ): BulkUploadResult!
}
```

## 🏖️ Leave Module API

### Leave Queries

```graphql
extend type Query {
  """
  Get leave types
  """
  leaveTypes: [LeaveType!]!
  
  """
  Get employee leave balance
  """
  leaveBalance(
    employeeId: ID!
    year: Int
  ): [LeaveBalance!]!
  
  """
  Get leave requests
  """
  leaveRequests(
    filter: LeaveRequestFilter
    page: PageInput
  ): LeaveRequestPage!
  
  """
  Get leave request by ID
  """
  leaveRequest(id: ID!): LeaveRequest
  
  """
  Get pending approvals
  """
  pendingLeaveApprovals: [LeaveRequest!]!
}

type LeaveRequest implements Node {
  id: ID!
  employee: Employee!
  leaveType: LeaveType!
  fromDate: Date!
  toDate: Date!
  totalDays: Float!
  reason: String!
  status: LeaveStatus!
  approver: Employee
  approverRemarks: String
  appliedAt: DateTime!
  approvedAt: DateTime
  documents: [Document!]!
  createdAt: DateTime!
  updatedAt: DateTime!
}

enum LeaveStatus {
  DRAFT
  PENDING
  APPROVED
  REJECTED
  CANCELLED
}
```

### Leave Mutations

```graphql
extend type Mutation {
  """
  Apply for leave
  """
  applyLeave(input: ApplyLeaveInput!): LeaveRequest!
  
  """
  Update leave request
  """
  updateLeaveRequest(
    id: ID!
    input: UpdateLeaveInput!
  ): LeaveRequest!
  
  """
  Cancel leave request
  """
  cancelLeave(
    id: ID!
    reason: String!
  ): LeaveRequest!
  
  """
  Approve leave request
  """
  approveLeave(
    id: ID!
    remarks: String
  ): LeaveRequest!
  
  """
  Reject leave request
  """
  rejectLeave(
    id: ID!
    reason: String!
  ): LeaveRequest!
}
```

## 💰 Payroll Module API

### Payroll Queries

```graphql
extend type Query {
  """
  Get salary structures
  """
  salaryStructures: [SalaryStructure!]!
  
  """
  Get employee salary
  """
  employeeSalary(employeeId: ID!): Salary
  
  """
  Get payslips
  """
  payslips(
    employeeId: ID!
    year: Int
    month: Int
  ): [Payslip!]!
  
  """
  Get payroll summary
  """
  payrollSummary(
    month: Int!
    year: Int!
  ): PayrollSummary!
}

type Payslip implements Node {
  id: ID!
  employee: Employee!
  month: Int!
  year: Int!
  
  # Earnings
  basicSalary: BigDecimal!
  allowances: [PayComponent!]!
  grossSalary: BigDecimal!
  
  # Deductions
  deductions: [PayComponent!]!
  totalDeductions: BigDecimal!
  
  # Net Pay
  netSalary: BigDecimal!
  
  # Status
  status: PayslipStatus!
  paidOn: DateTime
  paymentMethod: PaymentMethod
  
  createdAt: DateTime!
  updatedAt: DateTime!
}

type PayComponent {
  name: String!
  code: String!
  amount: BigDecimal!
  type: ComponentType!
}

enum ComponentType {
  EARNING
  DEDUCTION
}

enum PayslipStatus {
  DRAFT
  APPROVED
  PAID
  CANCELLED
}
```

## 🔔 Subscriptions

```graphql
type Subscription {
  """
  Real-time attendance updates
  """
  attendanceUpdated(departmentId: ID): AttendanceLog!
  
  """
  Leave request status updates
  """
  leaveRequestUpdated(employeeId: ID!): LeaveRequest!
  
  """
  Payroll processing updates
  """
  payrollProcessingUpdate: PayrollProcessingStatus!
  
  """
  System notifications
  """
  notification(userId: ID!): Notification!
}

type Notification {
  id: ID!
  type: NotificationType!
  title: String!
  message: String!
  data: JSON
  read: Boolean!
  createdAt: DateTime!
}

enum NotificationType {
  INFO
  WARNING
  ERROR
  SUCCESS
  LEAVE_REQUEST
  ATTENDANCE
  PAYROLL
}
```

## 🔍 Error Handling

### Error Response Format

```json
{
  "errors": [
    {
      "message": "Validation error",
      "extensions": {
        "code": "VALIDATION_ERROR",
        "field": "email",
        "value": "invalid-email",
        "classification": "ValidationError",
        "timestamp": "2025-01-04T10:30:00Z"
      },
      "path": ["createUser", "input", "email"],
      "locations": [
        {
          "line": 3,
          "column": 5
        }
      ]
    }
  ]
}
```

### Error Codes

| Code | Description | HTTP Status |
|------|-------------|-------------|
| `AUTHENTICATION_ERROR` | Invalid credentials | 401 |
| `AUTHORIZATION_ERROR` | Insufficient permissions | 403 |
| `VALIDATION_ERROR` | Input validation failed | 400 |
| `NOT_FOUND` | Resource not found | 404 |
| `CONFLICT` | Resource conflict | 409 |
| `INTERNAL_ERROR` | Internal server error | 500 |
| `RATE_LIMIT_EXCEEDED` | Too many requests | 429 |

## 📚 Examples

### Complete User Creation Flow

```graphql
# Step 1: Check availability
query CheckAvailability {
  isUsernameAvailable(username: "john.doe")
  isEmailAvailable(email: "john@example.com")
}

# Step 2: Get roles
query GetRoles {
  roles {
    id
    name
  }
}

# Step 3: Create user
mutation CreateUser {
  createUser(input: {
    username: "john.doe"
    email: "john@example.com"
    password: "SecurePass123!"
    roleIds: ["role-id-1", "role-id-2"]
  }) {
    id
    username
    email
    roles {
      name
    }
  }
}

# Step 4: Send activation email (handled by backend)
```

---

**Previous**: [[Ver2/02-Development-Guide|← Development Guide]]  
**Next**: [[Ver2/04-Database-Design|Database Design →]]