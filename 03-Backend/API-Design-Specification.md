# API Design Specification - NEXUS Backend

**Document Version**: 1.0  
**Created**: 2025-08-30  
**Last Updated**: 2025-08-30  
**Author**: Technical Lead & API Architect  
**Status**: Draft  

---

## Executive Summary

This API Design Specification provides comprehensive GraphQL schemas, REST endpoints, and WebSocket subscriptions for all NEXUS Backend services. The design follows GraphQL-first principles with REST fallbacks for specific use cases like file operations and webhooks.

### Key Design Principles
- **GraphQL-First**: Primary API interface using schema-driven development
- **Type Safety**: Strong typing with auto-generated client types
- **Federation Ready**: Service-specific schemas composable at gateway level
- **Real-time Capable**: WebSocket subscriptions for live updates
- **Backward Compatible**: Versioning strategy for schema evolution

---

## 1. API Architecture Overview

### 1.1 API Gateway Schema Federation

```mermaid
graph TB
    subgraph "API Gateway (Port 8080)"
        SCHEMA[Federated GraphQL Schema]
        REST_ENDPOINTS[REST Endpoints]
        WS_SUBSCRIPTIONS[WebSocket Subscriptions]
    end
    
    subgraph "Service Schemas"
        EMP_SCHEMA[Employee Schema]
        LEAVE_SCHEMA[Leave Schema]
        ATT_SCHEMA[Attendance Schema]
        PAY_SCHEMA[Payroll Schema]
        ADMIN_SCHEMA[Admin Schema]
        NOT_SCHEMA[Notification Schema]
        REP_SCHEMA[Reporting Schema]
    end
    
    SCHEMA --> EMP_SCHEMA
    SCHEMA --> LEAVE_SCHEMA
    SCHEMA --> ATT_SCHEMA
    SCHEMA --> PAY_SCHEMA
    SCHEMA --> ADMIN_SCHEMA
    SCHEMA --> NOT_SCHEMA
    SCHEMA --> REP_SCHEMA
```

### 1.2 Gateway Schema Composition

```graphql
# Gateway Root Schema
type Query {
  # Employee Service
  employee(id: ID!): Employee
  employees(filter: EmployeeFilter, pagination: PaginationInput): EmployeeConnection!
  searchEmployees(query: String!): [Employee!]!
  departments: [Department!]!
  designations: [Designation!]!
  
  # Leave Service
  leaveApplication(id: ID!): LeaveApplication
  leaveApplications(filter: LeaveFilter, pagination: PaginationInput): LeaveApplicationConnection!
  leaveBalance(employeeId: ID!, year: Int!): [LeaveBalance!]!
  leaveTypes: [LeaveType!]!
  
  # Attendance Service
  attendance(employeeId: ID!, date: Date!): Attendance
  monthlyAttendance(employeeId: ID!, month: YearMonth!): MonthlyAttendance!
  attendanceReport(filter: AttendanceReportFilter!): AttendanceReport!
  
  # Payroll Service
  payroll(employeeId: ID!, month: YearMonth!): PayrollProcessing
  payslip(employeeId: ID!, month: YearMonth!): Payslip
  salaryStructure(employeeId: ID!): SalaryStructure
  
  # Admin Service
  users(filter: UserFilter): [User!]!
  roles: [Role!]!
  permissions: [Permission!]!
  systemConfiguration: SystemConfiguration!
  
  # Notification Service
  notifications(userId: ID!, filter: NotificationFilter): [Notification!]!
  notificationTemplates: [NotificationTemplate!]!
  
  # Reporting Service
  reports(category: ReportCategory): [ReportDefinition!]!
  generateReport(reportId: ID!, parameters: ReportParameters!): ReportResult!
}

type Mutation {
  # Employee Operations
  createEmployee(input: CreateEmployeeInput!): CreateEmployeePayload!
  updateEmployee(id: ID!, input: UpdateEmployeeInput!): UpdateEmployeePayload!
  deleteEmployee(id: ID!): DeleteEmployeePayload!
  
  # Leave Operations
  applyLeave(input: ApplyLeaveInput!): ApplyLeavePayload!
  approveLeave(applicationId: ID!, decision: ApprovalDecision!, comments: String): ApproveLeavePayload!
  cancelLeave(applicationId: ID!, reason: String!): CancelLeavePayload!
  
  # Attendance Operations
  clockIn(input: ClockInInput!): ClockInPayload!
  clockOut(input: ClockOutInput!): ClockOutPayload!
  markAttendance(input: MarkAttendanceInput!): MarkAttendancePayload!
  
  # Payroll Operations
  processPayroll(input: ProcessPayrollInput!): ProcessPayrollPayload!
  updateSalaryStructure(employeeId: ID!, input: SalaryStructureInput!): UpdateSalaryStructurePayload!
  
  # Admin Operations
  createUser(input: CreateUserInput!): CreateUserPayload!
  assignRole(userId: ID!, roleId: ID!): AssignRolePayload!
  updateSystemConfiguration(input: SystemConfigInput!): UpdateSystemConfigPayload!
  
  # Notification Operations
  sendNotification(input: SendNotificationInput!): SendNotificationPayload!
  markNotificationRead(notificationId: ID!): MarkNotificationReadPayload!
}

type Subscription {
  # Real-time updates
  employeeStatusChanged(employeeId: ID): Employee!
  leaveApplicationUpdated(managerId: ID): LeaveApplication!
  attendanceUpdated(employeeId: ID): Attendance!
  payrollProcessed(departmentId: ID): PayrollProcessing!
  notificationReceived(userId: ID!): Notification!
  systemAlert: SystemAlert!
}
```

---

## 2. Employee Service API

### 2.1 GraphQL Schema

```graphql
# Employee Service Schema (Port 8081)
scalar Date
scalar DateTime
scalar UUID

type Employee {
  id: ID!
  employeeId: String!
  personalInfo: PersonalInfo!
  workInfo: WorkInfo!
  contactInfo: ContactInfo!
  emergencyContacts: [EmergencyContact!]!
  documents: [EmployeeDocument!]!
  department: Department
  designation: Designation
  reportingManager: Employee
  directReports: [Employee!]!
  status: EmployeeStatus!
  createdAt: DateTime!
  updatedAt: DateTime!
  # Cross-service relationships
  leaveBalance: LeaveBalance # From Leave Service
  attendanceStats: AttendanceStats # From Attendance Service
  currentSalary: SalaryStructure # From Payroll Service
}

type PersonalInfo {
  firstName: String!
  lastName: String!
  displayName: String!
  dateOfBirth: Date
  gender: Gender
  maritalStatus: MaritalStatus
  nationality: String
  bloodGroup: String
  profilePicture: String
}

type WorkInfo {
  joinDate: Date!
  confirmationDate: Date
  probationEndDate: Date
  employmentType: EmploymentType!
  workLocation: String
  workMode: WorkMode!
  shiftPattern: String
  costCenter: String
  grade: String
  band: String
}

type ContactInfo {
  email: String!
  alternateEmail: String
  phone: String!
  alternatePhone: String
  address: Address!
  permanentAddress: Address
}

type Address {
  addressLine1: String!
  addressLine2: String
  city: String!
  state: String!
  country: String!
  postalCode: String!
}

type EmergencyContact {
  id: ID!
  name: String!
  relationship: String!
  phone: String!
  alternatePhone: String
  address: Address
}

type EmployeeDocument {
  id: ID!
  documentType: DocumentType!
  fileName: String!
  filePath: String!
  fileSize: Int!
  uploadedAt: DateTime!
  uploadedBy: String!
  status: DocumentStatus!
  expiryDate: Date
  verified: Boolean!
}

type Department {
  id: ID!
  name: String!
  code: String!
  description: String
  parentDepartment: Department
  subDepartments: [Department!]!
  head: Employee
  employees: [Employee!]!
  costCenter: String
  isActive: Boolean!
  createdAt: DateTime!
}

type Designation {
  id: ID!
  title: String!
  code: String!
  level: Int!
  department: Department
  employees: [Employee!]!
  salaryRange: SalaryRange
  isActive: Boolean!
  createdAt: DateTime!
}

enum EmployeeStatus {
  ACTIVE
  INACTIVE
  TERMINATED
  ON_LEAVE
  SUSPENDED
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
  SEPARATED
}

enum EmploymentType {
  FULL_TIME
  PART_TIME
  CONTRACT
  INTERN
  CONSULTANT
}

enum WorkMode {
  OFFICE
  REMOTE
  HYBRID
}

enum DocumentType {
  IDENTITY_PROOF
  ADDRESS_PROOF
  EDUCATION_CERTIFICATE
  EXPERIENCE_LETTER
  PHOTO
  RESUME
  OFFER_LETTER
  CONTRACT
  OTHER
}

enum DocumentStatus {
  PENDING_VERIFICATION
  VERIFIED
  REJECTED
  EXPIRED
}

# Input Types
input CreateEmployeeInput {
  employeeId: String!
  personalInfo: PersonalInfoInput!
  workInfo: WorkInfoInput!
  contactInfo: ContactInfoInput!
  emergencyContacts: [EmergencyContactInput!]
}

input PersonalInfoInput {
  firstName: String!
  lastName: String!
  dateOfBirth: Date
  gender: Gender
  maritalStatus: MaritalStatus
  nationality: String
  bloodGroup: String
}

input WorkInfoInput {
  joinDate: Date!
  confirmationDate: Date
  probationEndDate: Date
  employmentType: EmploymentType!
  departmentId: ID!
  designationId: ID!
  reportingManagerId: ID
  workLocation: String
  workMode: WorkMode!
  shiftPattern: String
  costCenter: String
  grade: String
  band: String
}

input ContactInfoInput {
  email: String!
  alternateEmail: String
  phone: String!
  alternatePhone: String
  address: AddressInput!
  permanentAddress: AddressInput
}

input AddressInput {
  addressLine1: String!
  addressLine2: String
  city: String!
  state: String!
  country: String!
  postalCode: String!
}

input EmergencyContactInput {
  name: String!
  relationship: String!
  phone: String!
  alternatePhone: String
  address: AddressInput
}

input EmployeeFilter {
  departmentIds: [ID!]
  designationIds: [ID!]
  status: EmployeeStatus
  employmentType: EmploymentType
  workLocation: String
  joinDateFrom: Date
  joinDateTo: Date
  managerId: ID
  searchQuery: String
}

# Payload Types
type CreateEmployeePayload {
  employee: Employee
  success: Boolean!
  errors: [ErrorPayload!]
}

type UpdateEmployeePayload {
  employee: Employee
  success: Boolean!
  errors: [ErrorPayload!]
}

type DeleteEmployeePayload {
  success: Boolean!
  errors: [ErrorPayload!]
}

type ErrorPayload {
  field: String
  message: String!
  code: String!
}

# Connection Types for Pagination
type EmployeeConnection {
  edges: [EmployeeEdge!]!
  pageInfo: PageInfo!
  totalCount: Int!
}

type EmployeeEdge {
  node: Employee!
  cursor: String!
}

type PageInfo {
  hasNextPage: Boolean!
  hasPreviousPage: Boolean!
  startCursor: String
  endCursor: String
}

input PaginationInput {
  first: Int = 20
  after: String
  last: Int
  before: String
}

# Queries
type Query {
  employee(id: ID!): Employee
  employeeByEmployeeId(employeeId: String!): Employee
  employees(filter: EmployeeFilter, pagination: PaginationInput): EmployeeConnection!
  searchEmployees(query: String!, limit: Int = 10): [Employee!]!
  
  department(id: ID!): Department
  departments(parentId: ID): [Department!]!
  
  designation(id: ID!): Designation
  designations(departmentId: ID): [Designation!]!
  
  organizationChart(rootEmployeeId: ID): OrganizationNode!
}

type Mutation {
  # Employee Management
  createEmployee(input: CreateEmployeeInput!): CreateEmployeePayload!
  updateEmployee(id: ID!, input: UpdateEmployeeInput!): UpdateEmployeePayload!
  deleteEmployee(id: ID!): DeleteEmployeePayload!
  uploadEmployeeDocument(employeeId: ID!, file: Upload!, documentType: DocumentType!): UploadDocumentPayload!
  verifyDocument(documentId: ID!, verified: Boolean!): VerifyDocumentPayload!
  
  # Department Management
  createDepartment(input: CreateDepartmentInput!): CreateDepartmentPayload!
  updateDepartment(id: ID!, input: UpdateDepartmentInput!): UpdateDepartmentPayload!
  
  # Designation Management
  createDesignation(input: CreateDesignationInput!): CreateDesignationPayload!
  updateDesignation(id: ID!, input: UpdateDesignationInput!): UpdateDesignationPayload!
}

type Subscription {
  employeeCreated: Employee!
  employeeUpdated: Employee!
  employeeStatusChanged(employeeId: ID): Employee!
  documentVerificationUpdated(employeeId: ID!): EmployeeDocument!
}
```

### 2.2 REST Endpoints (File Operations)

```yaml
# Employee Service REST Endpoints
POST /api/v1/employees/{employeeId}/documents/upload
  - Multipart file upload
  - Returns: {"documentId": "uuid", "status": "uploaded"}

GET /api/v1/employees/{employeeId}/documents/{documentId}/download
  - File download with proper content-type headers
  - Supports range requests for large files

DELETE /api/v1/employees/{employeeId}/documents/{documentId}
  - Soft delete document
  - Returns: {"success": true}

GET /api/v1/employees/export
  - Export employees as CSV/Excel
  - Query parameters: format, filter, fields
  - Returns: File download

POST /api/v1/employees/import
  - Bulk employee import from CSV/Excel
  - Returns: {"imported": 100, "errors": [...]}
```

---

## 3. Leave Service API

### 3.1 GraphQL Schema

```graphql
# Leave Service Schema (Port 8083)
type LeaveApplication {
  id: ID!
  applicationNumber: String!
  employeeId: ID!
  employee: Employee! # Cross-service reference
  leaveType: LeaveType!
  startDate: Date!
  endDate: Date!
  totalDays: Float!
  halfDayType: HalfDayType
  status: LeaveStatus!
  reason: String
  appliedDate: DateTime!
  approvals: [LeaveApproval!]!
  documents: [LeaveDocument!]!
  cancelReason: String
  cancelledDate: DateTime
  # Computed fields
  isEditable: Boolean!
  isCancellable: Boolean!
  daysRemaining: Int!
}

type LeaveApproval {
  id: ID!
  leaveApplication: LeaveApplication!
  approverId: ID!
  approver: Employee! # Cross-service reference
  level: Int!
  status: ApprovalStatus!
  decision: ApprovalDecision
  comments: String
  actionDate: DateTime
  createdDate: DateTime!
  isCurrentApprover: Boolean!
}

type LeaveBalance {
  id: ID!
  employeeId: ID!
  employee: Employee! # Cross-service reference
  leaveType: LeaveType!
  year: Int!
  allocatedDays: Float!
  usedDays: Float!
  pendingDays: Float!
  availableDays: Float!
  carriedForwardDays: Float!
  encashedDays: Float!
  lastUpdated: DateTime!
}

type LeaveType {
  id: ID!
  name: String!
  code: String!
  description: String
  maxDaysPerYear: Float!
  maxConsecutiveDays: Float!
  minDaysPerApplication: Float!
  requiresApproval: Boolean!
  canCarryForward: Boolean!
  maxCarryForwardDays: Float!
  canEncash: Boolean!
  isActive: Boolean!
  applicableGenders: [Gender!]
  applicableEmploymentTypes: [EmploymentType!]
  documentRequired: Boolean!
  advanceNoticeDays: Int!
}

type LeavePolicy {
  id: ID!
  name: String!
  effectiveFrom: Date!
  effectiveTo: Date
  leaveTypes: [LeaveType!]!
  rules: [LeaveRule!]!
  isDefault: Boolean!
  applicableDepartments: [Department!]!
  applicableDesignations: [Designation!]!
}

enum LeaveStatus {
  DRAFT
  PENDING
  APPROVED
  REJECTED
  CANCELLED
  WITHDRAWN
}

enum ApprovalStatus {
  PENDING
  APPROVED
  REJECTED
  DELEGATED
}

enum ApprovalDecision {
  APPROVED
  REJECTED
}

enum HalfDayType {
  FIRST_HALF
  SECOND_HALF
}

# Input Types
input ApplyLeaveInput {
  employeeId: ID!
  leaveTypeId: ID!
  startDate: Date!
  endDate: Date!
  halfDayType: HalfDayType
  reason: String
  documents: [Upload!]
}

input LeaveFilter {
  employeeIds: [ID!]
  leaveTypeIds: [ID!]
  status: LeaveStatus
  startDateFrom: Date
  startDateTo: Date
  appliedDateFrom: DateTime
  appliedDateTo: DateTime
  managerId: ID
}

# Mutations
type Mutation {
  applyLeave(input: ApplyLeaveInput!): ApplyLeavePayload!
  updateLeaveApplication(id: ID!, input: UpdateLeaveInput!): UpdateLeavePayload!
  cancelLeaveApplication(id: ID!, reason: String!): CancelLeavePayload!
  withdrawLeaveApplication(id: ID!): WithdrawLeavePayload!
  
  # Approval Operations
  approveLeave(applicationId: ID!, comments: String): ApproveLeavePayload!
  rejectLeave(applicationId: ID!, comments: String!): RejectLeavePayload!
  delegateApproval(applicationId: ID!, delegateToId: ID!, comments: String): DelegateApprovalPayload!
  
  # Leave Balance Operations
  adjustLeaveBalance(employeeId: ID!, leaveTypeId: ID!, adjustment: Float!, reason: String!): AdjustBalancePayload!
  encashLeave(employeeId: ID!, leaveTypeId: ID!, days: Float!): EncashLeavePayload!
  
  # Leave Type Management
  createLeaveType(input: CreateLeaveTypeInput!): CreateLeaveTypePayload!
  updateLeaveType(id: ID!, input: UpdateLeaveTypeInput!): UpdateLeaveTypePayload!
}

# Queries
type Query {
  leaveApplication(id: ID!): LeaveApplication
  leaveApplications(filter: LeaveFilter, pagination: PaginationInput): LeaveApplicationConnection!
  myLeaveApplications(employeeId: ID!, status: LeaveStatus): [LeaveApplication!]!
  teamLeaveApplications(managerId: ID!, status: ApprovalStatus): [LeaveApplication!]!
  
  leaveBalance(employeeId: ID!, leaveTypeId: ID, year: Int): [LeaveBalance!]!
  leaveCalendar(departmentId: ID, month: YearMonth!): LeaveCalendar!
  
  leaveTypes(isActive: Boolean = true): [LeaveType!]!
  leavePolicies: [LeavePolicy!]!
  
  # Reports
  leaveReport(filter: LeaveReportFilter!): LeaveReport!
  leaveBalanceReport(departmentId: ID, year: Int!): [LeaveBalanceReport!]!
}

# Subscriptions
type Subscription {
  leaveApplicationCreated(managerId: ID): LeaveApplication!
  leaveApplicationUpdated(employeeId: ID): LeaveApplication!
  leaveApprovalRequired(approverId: ID!): LeaveApplication!
  leaveBalanceUpdated(employeeId: ID!): LeaveBalance!
}
```

---

## 4. Attendance Service API

### 4.1 GraphQL Schema

```graphql
# Attendance Service Schema (Port 8082)
type Attendance {
  id: ID!
  employeeId: ID!
  employee: Employee! # Cross-service reference
  attendanceDate: Date!
  clockInTime: DateTime
  clockOutTime: DateTime
  totalHours: Float
  regularHours: Float!
  overtimeHours: Float!
  breakTime: Float!
  status: AttendanceStatus!
  workLocation: String
  clockInLocation: Location
  clockOutLocation: Location
  clockInMethod: ClockMethod!
  clockOutMethod: ClockMethod
  isHalfDay: Boolean!
  remarks: String
  approvedBy: ID
  approvedAt: DateTime
  # Computed fields
  isLate: Boolean!
  isEarlyOut: Boolean!
  workingHours: Float!
}

type MonthlyAttendance {
  employeeId: ID!
  employee: Employee!
  month: YearMonth!
  totalDays: Int!
  workingDays: Int!
  presentDays: Int!
  absentDays: Int!
  halfDays: Int!
  lateDays: Int!
  earlyOutDays: Int!
  totalWorkingHours: Float!
  totalOvertimeHours: Float!
  averageWorkingHours: Float!
  attendancePercentage: Float!
  attendances: [Attendance!]!
}

type AttendanceStats {
  employeeId: ID!
  currentMonth: MonthlyAttendance!
  previousMonth: MonthlyAttendance!
  yearToDate: YearlyAttendance!
  averageClockIn: String!
  averageClockOut: String!
  mostProductiveDay: DayOfWeek!
}

type Shift {
  id: ID!
  name: String!
  code: String!
  startTime: LocalTime!
  endTime: LocalTime!
  totalHours: Float!
  breakDuration: Float!
  lateGracePeriod: Int! # minutes
  earlyOutGracePeriod: Int! # minutes
  overtimeThreshold: Float!
  isFlexible: Boolean!
  isActive: Boolean!
  applicableDays: [DayOfWeek!]!
}

type ShiftAssignment {
  id: ID!
  employeeId: ID!
  employee: Employee!
  shift: Shift!
  effectiveFrom: Date!
  effectiveTo: Date
  isDefault: Boolean!
  assignedBy: ID!
  assignedAt: DateTime!
}

type BiometricDevice {
  id: ID!
  deviceId: String!
  deviceName: String!
  location: String!
  ipAddress: String!
  isActive: Boolean!
  lastSyncTime: DateTime
  registeredEmployees: [ID!]!
}

type Location {
  latitude: Float!
  longitude: Float!
  address: String
  accuracy: Float
}

enum AttendanceStatus {
  PRESENT
  ABSENT
  HALF_DAY
  ON_LEAVE
  HOLIDAY
  WEEKEND
  WORK_FROM_HOME
}

enum ClockMethod {
  BIOMETRIC
  WEB_APPLICATION
  MOBILE_APPLICATION
  MANUAL_ENTRY
  AUTOMATIC_SYNC
}

enum DayOfWeek {
  MONDAY
  TUESDAY
  WEDNESDAY
  THURSDAY
  FRIDAY
  SATURDAY
  SUNDAY
}

# Input Types
input ClockInInput {
  employeeId: ID!
  clockInTime: DateTime!
  location: LocationInput
  method: ClockMethod!
  deviceId: String
  workLocation: String
}

input ClockOutInput {
  employeeId: ID!
  clockOutTime: DateTime!
  location: LocationInput
  method: ClockMethod!
  deviceId: String
}

input LocationInput {
  latitude: Float!
  longitude: Float!
  address: String
  accuracy: Float
}

input AttendanceFilter {
  employeeIds: [ID!]
  dateFrom: Date
  dateTo: Date
  status: AttendanceStatus
  departmentIds: [ID!]
  shiftIds: [ID!]
  isLate: Boolean
  isEarlyOut: Boolean
}

input MarkAttendanceInput {
  employeeId: ID!
  date: Date!
  clockInTime: DateTime!
  clockOutTime: DateTime
  status: AttendanceStatus!
  remarks: String
  workLocation: String
}

# Mutations
type Mutation {
  # Clock Operations
  clockIn(input: ClockInInput!): ClockInPayload!
  clockOut(input: ClockOutInput!): ClockOutPayload!
  
  # Manual Attendance
  markAttendance(input: MarkAttendanceInput!): MarkAttendancePayload!
  bulkMarkAttendance(inputs: [MarkAttendanceInput!]!): BulkMarkAttendancePayload!
  
  # Attendance Corrections
  requestAttendanceCorrection(input: AttendanceCorrectionInput!): AttendanceCorrectionPayload!
  approveAttendanceCorrection(correctionId: ID!, approved: Boolean!, comments: String): ApproveAttendanceCorrectionPayload!
  
  # Shift Management
  createShift(input: CreateShiftInput!): CreateShiftPayload!
  updateShift(id: ID!, input: UpdateShiftInput!): UpdateShiftPayload!
  assignShift(input: AssignShiftInput!): AssignShiftPayload!
  
  # Device Management
  registerBiometricDevice(input: RegisterDeviceInput!): RegisterDevicePayload!
  syncBiometricData(deviceId: String!): SyncBiometricPayload!
}

# Queries
type Query {
  attendance(employeeId: ID!, date: Date!): Attendance
  attendances(filter: AttendanceFilter, pagination: PaginationInput): AttendanceConnection!
  monthlyAttendance(employeeId: ID!, month: YearMonth!): MonthlyAttendance!
  
  shifts(isActive: Boolean = true): [Shift!]!
  shiftAssignments(employeeId: ID, effectiveDate: Date): [ShiftAssignment!]!
  
  biometricDevices(isActive: Boolean = true): [BiometricDevice!]!
  
  # Reports
  attendanceReport(filter: AttendanceReportFilter!): AttendanceReport!
  overtimeReport(filter: OvertimeReportFilter!): OvertimeReport!
  lateComersReport(filter: LateComersReportFilter!): LateComersReport!
}

# Subscriptions
type Subscription {
  attendanceUpdated(employeeId: ID): Attendance!
  clockInAlert(managerId: ID!): ClockInAlert!
  overtimeAlert(managerId: ID!): OvertimeAlert!
}
```

---

## 5. Payroll Service API

### 5.1 GraphQL Schema

```graphql
# Payroll Service Schema (Port 8084)
type PayrollProcessing {
  id: ID!
  employeeId: ID!
  employee: Employee! # Cross-service reference
  payrollMonth: YearMonth!
  salaryStructure: SalaryStructure!
  
  # Earnings
  basicSalary: Money!
  hra: Money!
  specialAllowance: Money!
  transportAllowance: Money!
  medicalAllowance: Money!
  otherAllowances: Money!
  overtimeAmount: Money!
  incentives: Money!
  bonus: Money!
  grossSalary: Money!
  
  # Deductions
  providentFund: Money!
  esi: Money!
  professionalTax: Money!
  incomeTax: Money!
  loanDeduction: Money!
  advanceDeduction: Money!
  lossOfPay: Money!
  otherDeductions: Money!
  totalDeductions: Money!
  
  # Net Calculation
  netSalary: Money!
  
  # Attendance Data
  workingDays: Int!
  presentDays: Int!
  absentDays: Int!
  paidLeaveDays: Int!
  unpaidLeaveDays: Int!
  halfDays: Float!
  overtimeHours: Float!
  
  # Status and Metadata
  status: PayrollStatus!
  calculatedDate: DateTime!
  approvedBy: ID
  approvedDate: DateTime
  processedDate: DateTime
  remarks: String
  
  # Related Documents
  payslip: Payslip
  taxComputations: [TaxComputation!]!
  reimbursements: [Reimbursement!]!
}

type SalaryStructure {
  id: ID!
  employeeId: ID!
  employee: Employee!
  effectiveFrom: Date!
  effectiveTo: Date
  
  # Fixed Components
  basicSalary: Money!
  hra: Money!
  specialAllowance: Money!
  transportAllowance: Money!
  medicalAllowance: Money!
  otherAllowances: Money!
  
  # Variable Components
  performanceBonus: Money!
  incentiveEligible: Boolean!
  overtimeEligible: Boolean!
  overtimeRate: Money!
  
  # Statutory Settings
  pfEligible: Boolean!
  pfRate: Float!
  esiEligible: Boolean!
  ptApplicable: Boolean!
  
  # Totals
  fixedSalary: Money!
  variableSalary: Money!
  ctc: Money!
  
  status: SalaryStructureStatus!
  createdBy: ID!
  createdAt: DateTime!
  approvedBy: ID
  approvedAt: DateTime
}

type Payslip {
  id: ID!
  payrollProcessing: PayrollProcessing!
  payslipNumber: String!
  generatedDate: DateTime!
  filePath: String
  emailSent: Boolean!
  sentDate: DateTime
  downloadCount: Int!
  lastDownloadDate: DateTime
}

type TaxComputation {
  id: ID!
  employeeId: ID!
  employee: Employee!
  financialYear: String!
  
  # Annual Salary
  annualBasicSalary: Money!
  annualHra: Money!
  annualAllowances: Money!
  annualGrossSalary: Money!
  
  # Exemptions and Deductions
  standardDeduction: Money!
  section80C: Money!
  section80D: Money!
  section80G: Money!
  otherExemptions: Money!
  totalExemptions: Money!
  
  # Tax Calculation
  taxableIncome: Money!
  incomeTax: Money!
  educationCess: Money!
  totalTax: Money!
  
  # Monthly Distribution
  monthlyTax: Money!
  taxPaidTillDate: Money!
  taxBalance: Money!
  
  computedDate: DateTime!
  computedBy: ID!
}

type Reimbursement {
  id: ID!
  employeeId: ID!
  employee: Employee!
  category: ReimbursementCategory!
  description: String!
  amount: Money!
  billDate: Date!
  submittedDate: DateTime!
  
  documents: [ReimbursementDocument!]!
  
  status: ReimbursementStatus!
  approvals: [ReimbursementApproval!]!
  
  processedInPayroll: YearMonth
  remarks: String
}

type Money {
  amount: Float!
  currency: String!
}

enum PayrollStatus {
  DRAFT
  CALCULATED
  APPROVED
  PROCESSED
  FINALIZED
}

enum SalaryStructureStatus {
  DRAFT
  ACTIVE
  SUPERSEDED
  TERMINATED
}

enum ReimbursementCategory {
  MEDICAL
  TRAVEL
  COMMUNICATION
  FOOD
  FUEL
  EDUCATION
  OTHER
}

enum ReimbursementStatus {
  SUBMITTED
  PENDING_APPROVAL
  APPROVED
  REJECTED
  PROCESSED
}

# Input Types
input ProcessPayrollInput {
  employeeIds: [ID!]
  month: YearMonth!
  includeVariablePay: Boolean = true
  includeAdjustments: Boolean = true
}

input SalaryStructureInput {
  employeeId: ID!
  effectiveFrom: Date!
  basicSalary: Float!
  hra: Float!
  specialAllowance: Float!
  transportAllowance: Float!
  medicalAllowance: Float!
  otherAllowances: Float!
  pfEligible: Boolean!
  esiEligible: Boolean!
  ptApplicable: Boolean!
}

input ReimbursementInput {
  employeeId: ID!
  category: ReimbursementCategory!
  description: String!
  amount: Float!
  billDate: Date!
  documents: [Upload!]
}

input PayrollFilter {
  employeeIds: [ID!]
  months: [YearMonth!]
  departmentIds: [ID!]
  status: PayrollStatus
  salaryRangeFrom: Float
  salaryRangeTo: Float
}

# Mutations
type Mutation {
  # Payroll Processing
  processPayroll(input: ProcessPayrollInput!): ProcessPayrollPayload!
  approvePayroll(payrollIds: [ID!]!): ApprovePayrollPayload!
  finalizePayroll(payrollIds: [ID!]!): FinalizePayrollPayload!
  
  # Salary Structure Management
  createSalaryStructure(input: SalaryStructureInput!): CreateSalaryStructurePayload!
  updateSalaryStructure(id: ID!, input: SalaryStructureInput!): UpdateSalaryStructurePayload!
  revisionSalaryStructure(input: RevisionSalaryStructureInput!): RevisionSalaryStructurePayload!
  
  # Tax Management
  computeTax(employeeId: ID!, financialYear: String!): ComputeTaxPayload!
  updateTaxDeclaration(input: TaxDeclarationInput!): UpdateTaxDeclarationPayload!
  
  # Reimbursement Management
  submitReimbursement(input: ReimbursementInput!): SubmitReimbursementPayload!
  approveReimbursement(reimbursementId: ID!, approved: Boolean!, comments: String): ApproveReimbursementPayload!
  
  # Payslip Operations
  generatePayslips(payrollIds: [ID!]!): GeneratePayslipsPayload!
  emailPayslips(payrollIds: [ID!]!): EmailPayslipsPayload!
}

# Queries
type Query {
  payroll(employeeId: ID!, month: YearMonth!): PayrollProcessing
  payrolls(filter: PayrollFilter, pagination: PaginationInput): PayrollConnection!
  
  salaryStructure(employeeId: ID!, effectiveDate: Date): SalaryStructure
  salaryHistory(employeeId: ID!): [SalaryStructure!]!
  
  payslip(employeeId: ID!, month: YearMonth!): Payslip
  
  taxComputation(employeeId: ID!, financialYear: String!): TaxComputation
  
  reimbursements(filter: ReimbursementFilter, pagination: PaginationInput): ReimbursementConnection!
  
  # Reports
  payrollSummary(month: YearMonth!, departmentId: ID): PayrollSummary!
  statutoryReports(month: YearMonth!): StatutoryReports!
  costCenterReport(month: YearMonth!, costCenter: String!): CostCenterReport!
}

# Subscriptions
type Subscription {
  payrollProcessed(departmentId: ID): PayrollProcessing!
  salaryRevision(employeeId: ID!): SalaryStructure!
  reimbursementSubmitted(managerId: ID!): Reimbursement!
}
```

---

## 6. Admin Service API

### 6.1 GraphQL Schema

```graphql
# Admin Service Schema (Port 8085)
type User {
  id: ID!
  username: String!
  email: String!
  firstName: String!
  lastName: String!
  employeeId: ID
  employee: Employee # Cross-service reference
  roles: [Role!]!
  permissions: [Permission!]!
  isActive: Boolean!
  lastLoginDate: DateTime
  loginCount: Int!
  passwordChangedDate: DateTime
  mustChangePassword: Boolean!
  isLocked: Boolean!
  lockReason: String
  lockedDate: DateTime
  createdBy: ID!
  createdAt: DateTime!
  updatedAt: DateTime!
}

type Role {
  id: ID!
  name: String!
  code: String!
  description: String
  permissions: [Permission!]!
  users: [User!]!
  isSystemRole: Boolean!
  isActive: Boolean!
  createdAt: DateTime!
  updatedAt: DateTime!
}

type Permission {
  id: ID!
  name: String!
  code: String!
  resource: String!
  action: String!
  description: String
  module: String!
  isSystemPermission: Boolean!
}

type SystemConfiguration {
  id: ID!
  category: ConfigCategory!
  key: String!
  value: String!
  dataType: ConfigDataType!
  description: String
  isEncrypted: Boolean!
  isEditable: Boolean!
  validation: String
  updatedBy: ID!
  updatedAt: DateTime!
}

type AuditLog {
  id: ID!
  tableName: String!
  operation: String!
  rowId: String!
  oldValues: JSON
  newValues: JSON
  changedBy: ID!
  changedAt: DateTime!
  serviceName: String!
  requestId: String
  ipAddress: String
  userAgent: String
}

type LoginAttempt {
  id: ID!
  username: String!
  ipAddress: String!
  userAgent: String
  success: Boolean!
  failureReason: String
  attemptTime: DateTime!
}

type SystemAlert {
  id: ID!
  type: AlertType!
  severity: AlertSeverity!
  title: String!
  message: String!
  details: JSON
  isResolved: Boolean!
  resolvedBy: ID
  resolvedAt: DateTime
  createdAt: DateTime!
}

enum ConfigCategory {
  GENERAL
  SECURITY
  EMAIL
  SMS
  INTEGRATION
  FEATURE_FLAGS
  BUSINESS_RULES
}

enum ConfigDataType {
  STRING
  INTEGER
  FLOAT
  BOOLEAN
  JSON
  ENCRYPTED
}

enum AlertType {
  SECURITY
  PERFORMANCE
  SYSTEM_ERROR
  BUSINESS_RULE
  INTEGRATION
}

enum AlertSeverity {
  LOW
  MEDIUM
  HIGH
  CRITICAL
}

# Input Types
input CreateUserInput {
  username: String!
  email: String!
  firstName: String!
  lastName: String!
  employeeId: ID
  roleIds: [ID!]!
  mustChangePassword: Boolean = true
  sendWelcomeEmail: Boolean = true
}

input UpdateUserInput {
  email: String
  firstName: String
  lastName: String
  employeeId: ID
  isActive: Boolean
}

input CreateRoleInput {
  name: String!
  code: String!
  description: String
  permissionIds: [ID!]!
}

input SystemConfigInput {
  category: ConfigCategory!
  key: String!
  value: String!
  description: String
  dataType: ConfigDataType!
  isEncrypted: Boolean = false
  validation: String
}

input UserFilter {
  searchQuery: String
  roleIds: [ID!]
  isActive: Boolean
  employeeIds: [ID!]
  lastLoginFrom: DateTime
  lastLoginTo: DateTime
}

input AuditFilter {
  tableName: String
  operation: String
  changedBy: ID
  dateFrom: DateTime
  dateTo: DateTime
  serviceName: String
}

# Mutations
type Mutation {
  # User Management
  createUser(input: CreateUserInput!): CreateUserPayload!
  updateUser(id: ID!, input: UpdateUserInput!): UpdateUserPayload!
  deactivateUser(id: ID!, reason: String!): DeactivateUserPayload!
  resetPassword(userId: ID!, sendEmail: Boolean = true): ResetPasswordPayload!
  unlockUser(userId: ID!): UnlockUserPayload!
  
  # Role Management
  createRole(input: CreateRoleInput!): CreateRolePayload!
  updateRole(id: ID!, input: UpdateRoleInput!): UpdateRolePayload!
  assignRole(userId: ID!, roleId: ID!): AssignRolePayload!
  removeRole(userId: ID!, roleId: ID!): RemoveRolePayload!
  
  # System Configuration
  updateSystemConfiguration(input: SystemConfigInput!): UpdateSystemConfigPayload!
  toggleFeatureFlag(key: String!, enabled: Boolean!): ToggleFeatureFlagPayload!
  
  # System Management
  clearCache(cacheNames: [String!]): ClearCachePayload!
  resolveAlert(alertId: ID!, resolution: String!): ResolveAlertPayload!
  
  # Data Management
  exportData(tables: [String!]!, format: ExportFormat!): ExportDataPayload!
  purgeOldData(tableName: String!, retentionDays: Int!): PurgeDataPayload!
}

# Queries
type Query {
  user(id: ID!): User
  users(filter: UserFilter, pagination: PaginationInput): UserConnection!
  currentUser: User!
  
  role(id: ID!): Role
  roles(isActive: Boolean = true): [Role!]!
  
  permissions(module: String): [Permission!]!
  
  systemConfiguration(category: ConfigCategory): [SystemConfiguration!]!
  featureFlags: [SystemConfiguration!]!
  
  auditLogs(filter: AuditFilter, pagination: PaginationInput): AuditLogConnection!
  loginAttempts(username: String, dateFrom: DateTime, dateTo: DateTime): [LoginAttempt!]!
  
  systemAlerts(isResolved: Boolean): [SystemAlert!]!
  systemHealth: SystemHealthStatus!
  
  # Analytics
  userActivityReport(dateFrom: DateTime!, dateTo: DateTime!): UserActivityReport!
  systemUsageReport(dateFrom: DateTime!, dateTo: DateTime!): SystemUsageReport!
}

# Subscriptions
type Subscription {
  systemAlert: SystemAlert!
  userLogin(userId: ID): LoginAttempt!
  configurationChanged(category: ConfigCategory): SystemConfiguration!
}
```

---

## 7. Notification Service API

### 7.1 GraphQL Schema

```graphql
# Notification Service Schema (Port 8086)
type Notification {
  id: ID!
  userId: ID!
  user: User! # Cross-service reference
  type: NotificationType!
  category: NotificationCategory!
  title: String!
  message: String!
  data: JSON
  priority: NotificationPriority!
  
  # Delivery Status
  isRead: Boolean!
  readAt: DateTime
  isDelivered: Boolean!
  deliveredAt: DateTime
  deliveryAttempts: Int!
  deliveryMethod: [DeliveryMethod!]!
  
  # Scheduling
  scheduledAt: DateTime
  expiresAt: DateTime
  
  # Metadata
  sourceService: String!
  sourceEntityType: String
  sourceEntityId: String
  createdAt: DateTime!
  updatedAt: DateTime!
  
  # Actions
  actions: [NotificationAction!]!
}

type NotificationTemplate {
  id: ID!
  name: String!
  code: String!
  type: NotificationType!
  category: NotificationCategory!
  
  # Content Templates
  emailSubject: String
  emailHtmlBody: String
  emailTextBody: String
  smsTemplate: String
  pushTitle: String
  pushBody: String
  inAppTitle: String!
  inAppMessage: String!
  
  # Settings
  defaultDeliveryMethods: [DeliveryMethod!]!
  priority: NotificationPriority!
  isActive: Boolean!
  
  # Variables and Validation
  variables: [TemplateVariable!]!
  validationRules: JSON
  
  createdBy: ID!
  createdAt: DateTime!
  updatedAt: DateTime!
}

type NotificationAction {
  id: ID!
  label: String!
  actionType: ActionType!
  url: String
  method: String
  payload: JSON
  style: ActionStyle!
}

type DeliveryStatus {
  method: DeliveryMethod!
  status: DeliveryStatusType!
  attempts: Int!
  lastAttempt: DateTime
  errorMessage: String
  deliveredAt: DateTime
}

type NotificationPreference {
  userId: ID!
  user: User!
  category: NotificationCategory!
  enabledMethods: [DeliveryMethod!]!
  priority: NotificationPriority!
  quietHoursStart: LocalTime
  quietHoursEnd: LocalTime
  timezone: String!
  isActive: Boolean!
}

type BulkNotification {
  id: ID!
  name: String!
  templateId: ID!
  template: NotificationTemplate!
  recipients: [BulkRecipient!]!
  status: BulkNotificationStatus!
  
  # Progress Tracking
  totalRecipients: Int!
  sentCount: Int!
  deliveredCount: Int!
  failedCount: Int!
  
  # Scheduling
  scheduledAt: DateTime
  startedAt: DateTime
  completedAt: DateTime
  
  createdBy: ID!
  createdAt: DateTime!
}

enum NotificationType {
  EMAIL
  SMS
  PUSH
  IN_APP
  WEBHOOK
}

enum NotificationCategory {
  SYSTEM
  SECURITY
  LEAVE_MANAGEMENT
  ATTENDANCE
  PAYROLL
  EMPLOYEE_LIFECYCLE
  PERFORMANCE
  TRAINING
  COMPLIANCE
  EMERGENCY
}

enum NotificationPriority {
  LOW
  NORMAL
  HIGH
  URGENT
}

enum DeliveryMethod {
  EMAIL
  SMS
  PUSH_NOTIFICATION
  IN_APP
  WEBHOOK
}

enum DeliveryStatusType {
  PENDING
  PROCESSING
  DELIVERED
  FAILED
  BOUNCED
  BLOCKED
}

enum ActionType {
  URL
  API_CALL
  DEEP_LINK
  DISMISS
}

enum ActionStyle {
  PRIMARY
  SECONDARY
  DANGER
  SUCCESS
}

enum BulkNotificationStatus {
  DRAFT
  SCHEDULED
  PROCESSING
  COMPLETED
  FAILED
  CANCELLED
}

# Input Types
input SendNotificationInput {
  userId: ID!
  templateCode: String!
  data: JSON!
  deliveryMethods: [DeliveryMethod!]
  priority: NotificationPriority
  scheduledAt: DateTime
  expiresAt: DateTime
}

input CreateNotificationTemplateInput {
  name: String!
  code: String!
  type: NotificationType!
  category: NotificationCategory!
  emailSubject: String
  emailHtmlBody: String
  emailTextBody: String
  smsTemplate: String
  pushTitle: String
  pushBody: String
  inAppTitle: String!
  inAppMessage: String!
  defaultDeliveryMethods: [DeliveryMethod!]!
  priority: NotificationPriority!
  variables: [TemplateVariableInput!]!
}

input NotificationPreferenceInput {
  userId: ID!
  category: NotificationCategory!
  enabledMethods: [DeliveryMethod!]!
  priority: NotificationPriority!
  quietHoursStart: LocalTime
  quietHoursEnd: LocalTime
  timezone: String!
}

input BulkNotificationInput {
  name: String!
  templateCode: String!
  recipients: [BulkRecipientInput!]!
  scheduledAt: DateTime
}

input BulkRecipientInput {
  userId: ID!
  data: JSON!
  deliveryMethods: [DeliveryMethod!]
}

input NotificationFilter {
  userIds: [ID!]
  categories: [NotificationCategory!]
  types: [NotificationType!]
  priorities: [NotificationPriority!]
  isRead: Boolean
  dateFrom: DateTime
  dateTo: DateTime
}

# Mutations
type Mutation {
  # Send Notifications
  sendNotification(input: SendNotificationInput!): SendNotificationPayload!
  sendBulkNotification(input: BulkNotificationInput!): BulkNotificationPayload!
  
  # Notification Management
  markAsRead(notificationIds: [ID!]!): MarkAsReadPayload!
  markAllAsRead(userId: ID!): MarkAllAsReadPayload!
  deleteNotification(notificationId: ID!): DeleteNotificationPayload!
  
  # Template Management
  createNotificationTemplate(input: CreateNotificationTemplateInput!): CreateNotificationTemplatePayload!
  updateNotificationTemplate(id: ID!, input: UpdateNotificationTemplateInput!): UpdateNotificationTemplatePayload!
  
  # Preference Management
  updateNotificationPreferences(input: NotificationPreferenceInput!): UpdateNotificationPreferencesPayload!
  
  # Bulk Operations
  cancelBulkNotification(bulkNotificationId: ID!): CancelBulkNotificationPayload!
  retryFailedNotifications(bulkNotificationId: ID!): RetryFailedNotificationsPayload!
}

# Queries
type Query {
  notification(id: ID!): Notification
  notifications(filter: NotificationFilter, pagination: PaginationInput): NotificationConnection!
  unreadNotifications(userId: ID!): [Notification!]!
  notificationCount(userId: ID!, isRead: Boolean): Int!
  
  notificationTemplate(id: ID!): NotificationTemplate
  notificationTemplates(category: NotificationCategory, isActive: Boolean = true): [NotificationTemplate!]!
  
  notificationPreferences(userId: ID!): [NotificationPreference!]!
  
  bulkNotification(id: ID!): BulkNotification
  bulkNotifications(status: BulkNotificationStatus, pagination: PaginationInput): BulkNotificationConnection!
  
  # Analytics
  notificationAnalytics(dateFrom: DateTime!, dateTo: DateTime!): NotificationAnalytics!
  deliveryReport(templateId: ID, dateFrom: DateTime!, dateTo: DateTime!): DeliveryReport!
}

# Subscriptions
type Subscription {
  notificationReceived(userId: ID!): Notification!
  bulkNotificationProgress(bulkNotificationId: ID!): BulkNotificationProgress!
}
```

---

## 8. Reporting Service API

### 8.1 GraphQL Schema

```graphql
# Reporting Service Schema (Port 8087)
type ReportDefinition {
  id: ID!
  name: String!
  code: String!
  description: String
  category: ReportCategory!
  type: ReportType!
  
  # Data Source Configuration
  dataSources: [String!]! # Service names
  sqlQuery: String
  aggregationPipeline: JSON
  
  # Parameters
  parameters: [ReportParameter!]!
  
  # Output Configuration
  outputFormats: [OutputFormat!]!
  defaultFormat: OutputFormat!
  
  # Permissions
  allowedRoles: [String!]!
  isPublic: Boolean!
  
  # Scheduling
  canBeScheduled: Boolean!
  
  # Metadata
  createdBy: ID!
  createdAt: DateTime!
  updatedAt: DateTime!
  isActive: Boolean!
  
  # Usage Statistics
  executionCount: Int!
  averageExecutionTime: Int!
  lastExecuted: DateTime
}

type ReportParameter {
  name: String!
  label: String!
  type: ParameterType!
  isRequired: Boolean!
  defaultValue: String
  possibleValues: [String!]
  validation: String
  dependsOn: String
}

type ReportExecution {
  id: ID!
  reportDefinition: ReportDefinition!
  parameters: JSON!
  status: ExecutionStatus!
  
  # Progress Tracking
  progress: Int! # 0-100
  estimatedTimeRemaining: Int # seconds
  
  # Result
  result: ReportResult
  
  # File Output
  outputFile: ReportFile
  
  # Execution Details
  startTime: DateTime!
  endTime: DateTime
  executionTime: Int # milliseconds
  executedBy: ID!
  recordCount: Int
  errorMessage: String
  
  # Sharing
  isShared: Boolean!
  shareToken: String
  shareExpiresAt: DateTime
}

type ReportResult {
  headers: [String!]!
  data: [[String]]!
  totalRecords: Int!
  summary: JSON
  charts: [ChartData!]
}

type ChartData {
  type: ChartType!
  title: String!
  data: JSON!
  options: JSON
}

type ReportFile {
  fileName: String!
  filePath: String!
  fileSize: Int!
  format: OutputFormat!
  downloadUrl: String!
  expiresAt: DateTime!
}

type ScheduledReport {
  id: ID!
  reportDefinition: ReportDefinition!
  name: String!
  parameters: JSON!
  schedule: CronExpression!
  outputFormat: OutputFormat!
  
  # Recipients
  recipients: [ReportRecipient!]!
  
  # Status
  isActive: Boolean!
  lastRun: DateTime
  nextRun: DateTime!
  lastStatus: ExecutionStatus
  
  # Configuration
  timezone: String!
  retentionDays: Int!
  
  createdBy: ID!
  createdAt: DateTime!
}

type ReportRecipient {
  type: RecipientType!
  value: String! # email, userId, roleId
  deliveryMethod: DeliveryMethod!
}

type Dashboard {
  id: ID!
  name: String!
  description: String
  layout: DashboardLayout!
  widgets: [DashboardWidget!]!
  permissions: DashboardPermissions!
  
  # Metadata
  createdBy: ID!
  createdAt: DateTime!
  updatedAt: DateTime!
  isPublic: Boolean!
  
  # Usage
  viewCount: Int!
  lastViewed: DateTime
}

type DashboardWidget {
  id: ID!
  title: String!
  type: WidgetType!
  position: WidgetPosition!
  size: WidgetSize!
  
  # Data Configuration
  reportDefinitionId: ID
  parameters: JSON
  refreshInterval: Int # minutes
  
  # Display Options
  showTitle: Boolean!
  showBorder: Boolean!
  backgroundColor: String
  
  # Chart Configuration
  chartType: ChartType
  chartOptions: JSON
  
  lastRefresh: DateTime
}

enum ReportCategory {
  EMPLOYEE
  ATTENDANCE
  LEAVE
  PAYROLL
  PERFORMANCE
  RECRUITMENT
  TRAINING
  COMPLIANCE
  CUSTOM
}

enum ReportType {
  TABULAR
  SUMMARY
  ANALYTICAL
  DASHBOARD
  REGULATORY
}

enum ParameterType {
  STRING
  INTEGER
  FLOAT
  DATE
  DATE_RANGE
  BOOLEAN
  SINGLE_SELECT
  MULTI_SELECT
  EMPLOYEE_PICKER
  DEPARTMENT_PICKER
}

enum OutputFormat {
  PDF
  EXCEL
  CSV
  JSON
  HTML
}

enum ExecutionStatus {
  QUEUED
  RUNNING
  COMPLETED
  FAILED
  CANCELLED
  TIMEOUT
}

enum ChartType {
  BAR
  LINE
  PIE
  DOUGHNUT
  AREA
  SCATTER
  TABLE
  METRIC
}

enum RecipientType {
  EMAIL
  USER
  ROLE
  DEPARTMENT
}

enum WidgetType {
  CHART
  TABLE
  METRIC
  TEXT
  IMAGE
}

# Input Types
input GenerateReportInput {
  reportDefinitionId: ID!
  parameters: JSON!
  outputFormat: OutputFormat!
  async: Boolean = false
}

input CreateReportDefinitionInput {
  name: String!
  code: String!
  description: String
  category: ReportCategory!
  type: ReportType!
  dataSources: [String!]!
  sqlQuery: String
  parameters: [ReportParameterInput!]!
  outputFormats: [OutputFormat!]!
  defaultFormat: OutputFormat!
  allowedRoles: [String!]!
  isPublic: Boolean = false
  canBeScheduled: Boolean = true
}

input ScheduleReportInput {
  reportDefinitionId: ID!
  name: String!
  parameters: JSON!
  schedule: String! # Cron expression
  outputFormat: OutputFormat!
  recipients: [ReportRecipientInput!]!
  timezone: String!
  retentionDays: Int = 30
}

input CreateDashboardInput {
  name: String!
  description: String
  layout: DashboardLayoutInput!
  widgets: [DashboardWidgetInput!]!
  isPublic: Boolean = false
}

input ReportFilter {
  categories: [ReportCategory!]
  types: [ReportType!]
  createdBy: ID
  isActive: Boolean
  searchQuery: String
}

# Mutations
type Mutation {
  # Report Execution
  generateReport(input: GenerateReportInput!): GenerateReportPayload!
  cancelReportExecution(executionId: ID!): CancelReportPayload!
  shareReport(executionId: ID!, expiryHours: Int = 24): ShareReportPayload!
  
  # Report Definition Management
  createReportDefinition(input: CreateReportDefinitionInput!): CreateReportDefinitionPayload!
  updateReportDefinition(id: ID!, input: UpdateReportDefinitionInput!): UpdateReportDefinitionPayload!
  cloneReportDefinition(id: ID!, name: String!): CloneReportDefinitionPayload!
  
  # Scheduled Reports
  scheduleReport(input: ScheduleReportInput!): ScheduleReportPayload!
  updateScheduledReport(id: ID!, input: UpdateScheduleReportInput!): UpdateScheduledReportPayload!
  toggleScheduledReport(id: ID!, active: Boolean!): ToggleScheduledReportPayload!
  
  # Dashboard Management
  createDashboard(input: CreateDashboardInput!): CreateDashboardPayload!
  updateDashboard(id: ID!, input: UpdateDashboardInput!): UpdateDashboardPayload!
  cloneDashboard(id: ID!, name: String!): CloneDashboardPayload!
  shareDashboard(id: ID!, shareWithRoles: [String!]!): ShareDashboardPayload!
}

# Queries
type Query {
  reportDefinition(id: ID!): ReportDefinition
  reportDefinitions(filter: ReportFilter, pagination: PaginationInput): ReportDefinitionConnection!
  publicReports: [ReportDefinition!]!
  
  reportExecution(id: ID!): ReportExecution
  reportExecutions(reportDefinitionId: ID, status: ExecutionStatus, pagination: PaginationInput): ReportExecutionConnection!
  myReportExecutions(limit: Int = 10): [ReportExecution!]!
  
  scheduledReport(id: ID!): ScheduledReport
  scheduledReports(isActive: Boolean, pagination: PaginationInput): ScheduledReportConnection!
  
  dashboard(id: ID!): Dashboard
  dashboards(isPublic: Boolean, pagination: PaginationInput): DashboardConnection!
  myDashboards: [Dashboard!]!
  
  # System Reports
  systemReports: [ReportDefinition!]!
  executionStatistics(dateFrom: DateTime!, dateTo: DateTime!): ExecutionStatistics!
}

# Subscriptions
type Subscription {
  reportExecutionProgress(executionId: ID!): ReportExecution!
  dashboardUpdate(dashboardId: ID!): Dashboard!
}
```

---

## 9. REST API Endpoints

### 9.1 File Operations

```yaml
# File Upload/Download Endpoints
POST /api/v1/files/upload
  - Multipart file upload
  - Returns: {"fileId": "uuid", "downloadUrl": "url"}

GET /api/v1/files/{fileId}/download
  - File download with proper headers
  - Supports range requests

DELETE /api/v1/files/{fileId}
  - Delete file
  - Returns: {"success": true}

# Report File Downloads
GET /api/v1/reports/executions/{executionId}/download
  - Download generated report file
  - Supports token-based access for sharing

# Payslip Downloads
GET /api/v1/payroll/payslips/{payslipId}/download
  - Secure payslip download
  - Requires authentication and authorization

# Bulk Data Operations
POST /api/v1/employees/import
  - Bulk employee import from CSV/Excel
  - Returns: Import status with errors

GET /api/v1/employees/export
  - Export employees as CSV/Excel
  - Query parameters for filtering

# Webhook Endpoints
POST /webhooks/attendance/biometric
  - Biometric device data sync
  - Basic auth or API key authentication

POST /webhooks/payroll/bank-response
  - Bank salary transfer status
  - Signed payload verification

# Health Check Endpoints
GET /actuator/health
  - Service health status
  - Returns: {"status": "UP", "components": {...}}

GET /actuator/metrics
  - Service metrics
  - Returns: Prometheus format metrics
```

### 9.2 Authentication Endpoints

```yaml
# OAuth 2.0 / JWT Endpoints
POST /auth/login
  - User login with credentials
  - Returns: Access token and refresh token

POST /auth/refresh
  - Refresh access token
  - Returns: New access token

POST /auth/logout
  - Logout user
  - Invalidates tokens

GET /auth/me
  - Get current user info
  - Returns: User profile data

POST /auth/change-password
  - Change user password
  - Requires current password

POST /auth/forgot-password
  - Initiate password reset
  - Sends reset email

POST /auth/reset-password
  - Reset password with token
  - Returns: Success status
```

---

## 10. WebSocket Subscriptions

### 10.1 Real-time Event Subscriptions

```javascript
// WebSocket Connection Setup
const client = new ApolloClient({
  uri: 'http://localhost:8080/graphql',
  wsUri: 'ws://localhost:8080/graphql-subscriptions',
  connectionParams: {
    authorization: `Bearer ${token}`,
  },
});

// Employee Status Updates
const EMPLOYEE_STATUS_SUBSCRIPTION = gql`
  subscription EmployeeStatusChanged($employeeId: ID) {
    employeeStatusChanged(employeeId: $employeeId) {
      id
      employeeId
      status
      updatedAt
    }
  }
`;

// Leave Application Updates
const LEAVE_APPLICATION_SUBSCRIPTION = gql`
  subscription LeaveApplicationUpdated($managerId: ID) {
    leaveApplicationUpdated(managerId: $managerId) {
      id
      applicationNumber
      employee {
        firstName
        lastName
      }
      status
      leaveType {
        name
      }
    }
  }
`;

// Real-time Notifications
const NOTIFICATION_SUBSCRIPTION = gql`
  subscription NotificationReceived($userId: ID!) {
    notificationReceived(userId: $userId) {
      id
      title
      message
      priority
      category
      createdAt
    }
  }
`;

// System Alerts
const SYSTEM_ALERT_SUBSCRIPTION = gql`
  subscription SystemAlert {
    systemAlert {
      id
      type
      severity
      title
      message
      createdAt
    }
  }
`;
```

---

## 11. API Versioning Strategy

### 11.1 GraphQL Schema Versioning

```graphql
# Version 1.0 Schema
type Employee {
  fullName: String @deprecated(reason: "Use firstName and lastName")
  firstName: String!
  lastName: String!
}

# Version 2.0 Schema Evolution
type Employee {
  firstName: String!
  lastName: String!
  displayName: String! # Computed field
  # fullName field removed in v2.0
}

# Field Deprecation Warnings
directive @deprecated(
  reason: String = "No longer supported"
) on FIELD_DEFINITION | ENUM_VALUE
```

### 11.2 REST API Versioning

```yaml
# URL-based versioning
/api/v1/employees
/api/v2/employees

# Header-based versioning
Accept: application/vnd.nexus.v1+json
Accept: application/vnd.nexus.v2+json

# Backward compatibility
v1_endpoints:
  - /api/v1/employees -> redirect to GraphQL
  - /api/v1/leaves -> redirect to GraphQL
  
v2_endpoints:
  - Native GraphQL only
  - REST for file operations only
```

---

## 12. Error Handling

### 12.1 GraphQL Error Standards

```graphql
# Standard Error Response
{
  "errors": [
    {
      "message": "Employee not found",
      "locations": [{"line": 2, "column": 3}],
      "path": ["employee"],
      "extensions": {
        "code": "EMPLOYEE_NOT_FOUND",
        "employeeId": "EMP001",
        "timestamp": "2025-08-30T10:30:00Z",
        "traceId": "abc123"
      }
    }
  ],
  "data": {
    "employee": null
  }
}
```

### 12.2 HTTP Error Codes

```yaml
# Standard HTTP Status Codes
200: Success
201: Created
204: No Content
400: Bad Request
401: Unauthorized
403: Forbidden
404: Not Found
409: Conflict
422: Unprocessable Entity
429: Too Many Requests
500: Internal Server Error
503: Service Unavailable

# Custom Error Codes
NEXUS_001: Employee not found
NEXUS_002: Invalid employee ID format
NEXUS_003: Duplicate employee ID
NEXUS_004: Insufficient leave balance
NEXUS_005: Leave application already approved
NEXUS_006: Attendance already marked
NEXUS_007: Payroll already processed
NEXUS_008: Invalid salary structure
NEXUS_009: User not authorized
NEXUS_010: System configuration error
```

---

## 13. Rate Limiting

### 13.1 Rate Limiting Configuration

```yaml
# Gateway Rate Limiting
rate_limits:
  global:
    requests_per_second: 1000
    burst_capacity: 2000
  
  per_user:
    requests_per_minute: 100
    burst_capacity: 200
  
  per_endpoint:
    graphql_queries: 50/minute
    file_uploads: 10/minute
    bulk_operations: 5/minute
    reports: 20/minute

# Progressive Rate Limiting
tiers:
  tier_1: # Regular users
    queries: 50/minute
    mutations: 20/minute
    subscriptions: 5/concurrent
  
  tier_2: # Power users
    queries: 100/minute
    mutations: 50/minute
    subscriptions: 10/concurrent
  
  tier_3: # Admin users
    queries: 200/minute
    mutations: 100/minute
    subscriptions: 20/concurrent
```

---

## 14. Performance Optimization

### 14.1 Query Complexity Analysis

```javascript
// Query Complexity Rules
const complexityAnalysisRules = {
  maximumComplexity: 1000,
  scalarCost: 1,
  objectCost: 2,
  listFactor: 10,
  introspectionCost: 1000,
  
  // Field-specific costs
  fieldCosts: {
    'Employee.attendanceStats': 50,
    'Employee.payrollHistory': 100,
    'Payroll.taxCalculations': 75,
    'Report.generateReport': 200
  },
  
  // Connection costs
  connectionCosts: {
    'EmployeeConnection': {
      baseCost: 10,
      multiplierCost: 2
    }
  }
};

// Depth Limiting
const depthLimit = 15;

// Field-level caching
const cacheHints = {
  'Employee.basicInfo': 'max-age=300', // 5 minutes
  'Department.list': 'max-age=3600', // 1 hour
  'LeaveType.list': 'max-age=7200' // 2 hours
};
```

### 14.2 DataLoader Implementation

```javascript
// Service-level DataLoaders
const dataLoaders = {
  employee: new DataLoader(async (employeeIds) => {
    const employees = await employeeService.findByIds(employeeIds);
    return employeeIds.map(id => employees.find(emp => emp.id === id));
  }),
  
  department: new DataLoader(async (departmentIds) => {
    const departments = await departmentService.findByIds(departmentIds);
    return departmentIds.map(id => departments.find(dept => dept.id === id));
  }),
  
  leaveBalance: new DataLoader(async (employeeIds) => {
    const balances = await leaveService.getBalancesByEmployeeIds(employeeIds);
    return employeeIds.map(id => balances.filter(bal => bal.employeeId === id));
  })
};
```

---

## 15. Success Metrics

### 15.1 API Performance Metrics
- **Response Time**: 95% of GraphQL queries under 200ms
- **Query Complexity**: No queries exceeding complexity limits
- **Error Rate**: <0.1% error rate across all endpoints
- **Cache Hit Rate**: >80% for commonly accessed data
- **Subscription Reliability**: 99.9% message delivery rate

### 15.2 Developer Experience Metrics
- **Type Safety**: 100% of client API calls type-safe
- **API Documentation**: Interactive documentation for all endpoints
- **Schema Evolution**: Zero breaking changes in production
- **Code Generation**: Automated type generation for all schemas
- **Development Speed**: 30% faster frontend development

---

**Tags**: #api #graphql #rest #websockets #schemas #backend #architecture

This comprehensive API specification provides the foundation for implementing all NEXUS Backend services with consistent, type-safe, and performant APIs that support the Module Federation frontend architecture.

---

*This API Design Specification serves as the contract between frontend and backend teams, ensuring consistent and efficient data exchange across all NEXUS services.*