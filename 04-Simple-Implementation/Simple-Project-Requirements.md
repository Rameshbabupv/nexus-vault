# Simple Project Requirements (SPR)
## NEXUS Backend HRMS - Small-to-Medium Clients

**Version**: 1.0  
**Created**: August 31, 2025  
**Model Used**: Claude Opus 4.1 (claude-opus-4-1-20250805)  
**Target Audience**: 50-500 employees  
**Implementation**: Monolithic Spring Boot + PostgreSQL  

---

## 🎯 Project Overview

Build a practical, easy-to-deploy HRMS system for small-to-medium organizations using monolithic architecture with essential HR functionality.

### Core Objectives
- **Simple Setup**: Deploy in hours, not weeks
- **Single Database**: One PostgreSQL instance
- **GraphQL API**: Minimal endpoints, maximum flexibility
- **TDD Development**: Test-first approach
- **Podman Deployment**: Container-based, lightweight

---

## 👥 User Roles

### 1. Employee (Self-Service)
- View personal information and pay stubs
- Clock in/out for attendance
- Request leave and view leave balance
- Update personal contact information

### 2. Manager
- Approve/reject team leave requests
- View team attendance reports
- Access team member information
- Generate basic team reports

### 3. HR Admin
- Manage all employee records
- Process payroll
- Configure leave policies
- Generate company-wide reports

### 4. System Admin
- User account management
- System configuration
- Data backup and maintenance

---

## ⭐ Core Features

### 1. Employee Management
```yaml
Essential Features:
  - Employee CRUD operations
  - Department and position management
  - Employee search and filtering
  - Basic reporting

User Stories:
  - As HR Admin, I can add/edit/deactivate employees
  - As Employee, I can view and update my profile
  - As Manager, I can view my team members
```

### 2. Attendance Tracking
```yaml
Essential Features:
  - Manual clock in/out
  - Daily/weekly/monthly attendance reports
  - Overtime calculation
  - Leave integration

User Stories:
  - As Employee, I can clock in/out daily
  - As Manager, I can view team attendance
  - As HR Admin, I can generate attendance reports
```

### 3. Leave Management
```yaml
Essential Features:
  - Leave request creation and approval
  - Leave balance tracking
  - Leave calendar view
  - Leave policy configuration

User Stories:
  - As Employee, I can request leave and check balance
  - As Manager, I can approve/reject leave requests
  - As HR Admin, I can configure leave policies
```

### 4. Basic Payroll
```yaml
Essential Features:
  - Salary management
  - Basic tax calculation
  - Pay stub generation
  - Payroll reports

User Stories:
  - As HR Admin, I can process monthly payroll
  - As Employee, I can view my pay stubs
  - As Manager, I can view team payroll summary
```

### 5. Reporting
```yaml
Essential Features:
  - Employee reports (headcount, demographics)
  - Attendance reports (monthly summaries)
  - Leave reports (usage, balance)
  - Basic payroll reports

User Stories:
  - As HR Admin, I can generate company reports
  - As Manager, I can generate team reports
  - As Employee, I can view my personal reports
```

---

## 🔧 Technical Requirements

### Technology Stack
```yaml
Backend: Spring Boot 3.x (Java 17+)
Database: PostgreSQL 15+
API: GraphQL (primary) + REST (minimal)
Authentication: JWT with Spring Security
Testing: JUnit 5 + TestContainers
Deployment: Podman containers
Build: Maven
```

### Performance Targets
```yaml
Response Time: < 500ms for 95% requests
Concurrent Users: Up to 100
Database Size: Up to 10GB
Uptime: 99% (8.76 hours downtime/year)
```

### Security Requirements
```yaml
Authentication: JWT-based login
Authorization: Role-based access control (RBAC)
Data Encryption: HTTPS for transmission
Password Policy: Minimum 8 characters
Session Timeout: 8 hours
```

---

## 🚫 Excluded Features (Phase 1)

### Not Included in Simple Version
- Biometric integration
- Mobile app
- Advanced analytics/dashboards
- Multi-company support
- Advanced workflow engine
- Integration with external systems
- Advanced reporting/BI tools
- Multi-language support

### Future Enhancements
- Can be added in Phase 2 based on client needs
- Migration path to enterprise version available
- Plugin architecture for easy feature addition

---

## 📊 Success Criteria

### Functional Success
- ✅ All core features working as specified
- ✅ User roles and permissions properly implemented
- ✅ GraphQL API responding correctly
- ✅ Basic reports generating successfully

### Technical Success
- ✅ All tests passing (TDD approach)
- ✅ Application deployable via Podman
- ✅ Database schema properly designed
- ✅ Performance targets met

### User Success
- ✅ HR Admin can manage employees and process payroll
- ✅ Managers can approve leave and view team data
- ✅ Employees can use self-service features
- ✅ System Admin can maintain the application

---

## 📋 Development Phases

### Phase 1: Core Setup (Week 1)
- Project structure and TDD setup
- Database schema creation
- Basic authentication implementation
- Employee CRUD operations

### Phase 2: Essential Features (Weeks 2-3)
- Attendance tracking
- Leave management
- Basic payroll functionality
- User role implementation

### Phase 3: Reports & Polish (Week 4)
- Basic reporting functionality
- UI/API refinements
- Testing completion
- Deployment setup

### Phase 4: Testing & Deployment (Week 5)
- End-to-end testing
- Performance testing
- Production deployment
- User training materials

---

## 🎯 Acceptance Criteria

### Core Functionality
```yaml
Employee Management:
  ✓ Can create, read, update, deactivate employees
  ✓ Can organize by departments and positions
  ✓ Can search and filter employees
  
Attendance:
  ✓ Employees can clock in/out
  ✓ System calculates work hours
  ✓ Managers can view team attendance
  
Leave Management:
  ✓ Employees can request leave
  ✓ Managers can approve/reject requests
  ✓ System tracks leave balances
  
Payroll:
  ✓ HR can process payroll
  ✓ System generates pay stubs
  ✓ Basic tax calculations working
```

### Technical Acceptance
```yaml
Testing:
  ✓ 80%+ test coverage
  ✓ All tests passing
  ✓ TDD approach followed
  
Performance:
  ✓ GraphQL queries < 500ms
  ✓ Supports 50+ concurrent users
  ✓ Database operations optimized
  
Security:
  ✓ JWT authentication working
  ✓ RBAC properly implemented
  ✓ Data validation in place
  
Deployment:
  ✓ Runs in Podman containers
  ✓ Easy setup and configuration
  ✓ Basic monitoring available
```

---

## 📝 Documentation Requirements

### Essential Documentation
1. **README.md**: Quick start guide
2. **API Documentation**: GraphQL schema and examples
3. **Database Schema**: ERD and table descriptions
4. **Deployment Guide**: Podman setup instructions
5. **User Guide**: Basic feature usage

### Optional Documentation
- Troubleshooting guide
- Performance tuning tips
- Migration guide (if needed)

---

**Document Control:**
- **Next Review**: After Phase 1 completion
- **Updates**: Based on development feedback
- **Approval**: Development team lead

**Tags**: #simple-requirements #monolithic #core-features #tdd #small-clients