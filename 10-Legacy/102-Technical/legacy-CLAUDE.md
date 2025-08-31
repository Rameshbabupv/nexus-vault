# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## ⚠️ CRITICAL: Code Modification Rules

**LEGACY SYSTEM - NO MODIFICATIONS ALLOWED**
- **NO changes** to any files in `Angular/` directory (legacy Angular 6 codebase)
- **NO changes** to any files in `NodeJs/` directory (legacy Node.js/Express codebase)
- **NO changes** to any files in `docs/` directory (immutable business requirements)
- **NO changes** to this main `CLAUDE.md` file (legacy documentation)

**NEXUS SYSTEM - MODIFICATIONS ALLOWED**
- **ALL modifications** must be made ONLY in `nexus-frontend/` directory
- **ALL modifications** must be made ONLY in `nexus-backend/` directory  
- **ALL modifications** must be made ONLY in `docs/look_n_feel/` directory (NEXUS design system)

**If you need to modify legacy code documentation, you are in the WRONG location.**
**Use `/docs/look_n_feel/CLAUDE.md` for NEXUS development guidelines.**

## Project Structure

This is a MEAN stack HRMS (Human Resource Management System) application with:

### Frontend (Angular)
- **Location**: `Angular/`
- **Framework**: Angular 6.x with Angular CLI 7.1.4
- **Key Features**: Employee management, attendance tracking, payroll, leave management, loan/advance management
- **Authentication**: Keycloak integration for SSO
- **UI Components**: Angular Material, Bootstrap 4, Syncfusion components

### Backend (Node.js)
- **Location**: `NodeJs/`
- **Framework**: Express.js with MongoDB (Mongoose)
- **Authentication**: Keycloak integration, JWT tokens
- **Database**: MongoDB with comprehensive schema models
- **Additional Features**: Biometric integration, SMS/email notifications, report generation

## Development Commands

### Angular Frontend
```bash
cd Angular/
npm install                    # Install dependencies
npm start                     # Start dev server (with increased memory: --max_old_space_size=8192)
ng serve                      # Alternative dev server command
npm run build                 # Build for production
ng build --prod               # Production build with optimization
npm run test                  # Run unit tests with Karma/Jasmine
ng test --watch=false         # Run tests once without watch mode
npm run lint                  # Run TSLint for code quality
ng lint                       # Alternative linting command
npm run e2e                   # Run end-to-end tests with Protractor
ng e2e                        # Alternative e2e command
ng generate component <name>  # Generate new Angular component
ng generate service <name>    # Generate new Angular service
ng generate module <name>     # Generate new Angular module
```

### Node.js Backend
```bash
cd NodeJs/
npm install                   # Install dependencies
npm start                     # Start server with nodemon (auto-restart)
node app.js                   # Start server without auto-restart
node server/server.js         # Direct server start
```

### Development Workflow
```bash
# Start both frontend and backend simultaneously
# Terminal 1:
cd Angular && npm start

# Terminal 2:
cd NodeJs && npm start

# The Angular app runs on http://localhost:4200
# The Node.js API runs on the port specified in config (typically 6070)
```

## Architecture Overview

### Module Organization
The Angular application is organized into feature modules:
- **Admin**: User management, system configuration, developer settings
- **Employee**: Employee master, batch creation, HR requests, resignation
- **Attendance**: Time tracking, shifts, holidays, biometric integration
- **Leave**: Leave applications, approvals, compensation off, permissions
- **Payroll**: Salary processing, pay templates, PF/ESI management
- **Loan-Advance**: Employee loans, advances, recovery, financial transactions
- **Registers**: Various HR reports and analytics
- **General**: Master data (company, department, designation, etc.)

### Backend Architecture
- **Models**: Comprehensive Mongoose schemas for all HR entities
- **Controllers**: Business logic organized by feature area
- **Routes**: RESTful API endpoints
- **Middleware**: Authentication, error handling, logging
- **Integration**: External systems (biometric devices, accounting software)

### Key Features
- **Multi-database Support**: MongoDB primary, with SQL Server/MySQL integration capabilities
- **Biometric Integration**: Employee attendance through biometric devices
- **Complex Payroll**: Advanced payroll calculations with PF, ESI, tax deductions
- **Workflow Management**: Multi-level approvals for leaves, advances, etc.
- **Reporting**: Extensive reporting capabilities with PDF/Excel export
- **Multi-tenant**: Support for multiple companies/divisions

## Important Configuration Files

### Frontend Configuration
- `Angular/src/environments/`: Environment-specific settings (dev/prod)
  - `environment.ts`: Development environment settings
  - `environment.prod.ts`: Production environment settings
- `Angular/src/app/app.constant.ts`: Frontend constants and API endpoints
- `Angular/angular.json`: Angular CLI configuration, build settings
- `Angular/package.json`: Dependencies and npm scripts
- `Angular/src/tsconfig.app.json`: TypeScript configuration for app
- `Angular/karma.conf.js`: Unit test configuration
- `Angular/protractor.conf.js`: E2E test configuration

### Backend Configuration
- `NodeJs/server/config/config.js`: Database connections, Keycloak, email settings
- `NodeJs/package.json`: Server dependencies and scripts
- `NodeJs/app.js`: Main application entry point
- `NodeJs/server/server.js`: Express server setup and configuration
- `NodeJs/imports/utility/`: Shared utilities and helper functions
  - `CustomError.js`: Custom error handling
  - `responseCodes.js`: HTTP response code mappings
  - `queryHelper.js`: Database query utilities

## Authentication & Security

- Keycloak integration for enterprise SSO
- JWT token-based authentication
- Role-based access control through user privileges
- Session management with idle timeout

## Database Schema

The application uses MongoDB with over 100+ models covering:
- Employee master data and history tracking
- Attendance and shift management
- Leave and permission tracking
- Payroll calculations and templates
- Financial transactions (loans, advances)
- System configuration and audit trails

## Development Notes

### Frontend Technical Details
- **Angular Version**: 6.0.5 with CLI 7.1.4 (legacy version requiring specific Node.js compatibility)
- **Routing**: Uses HashLocationStrategy for routing (`/#/` URLs)
- **UI Framework**: Combination of Angular Material 6.4.7 and Bootstrap 4.6.1
- **Key Libraries**: 
  - Syncfusion EJ2 components for advanced data grids and pivot views
  - AG-Grid for data tables
  - Angular Calendar for date management
  - ngx-spinner for loading states
  - Moment.js for date handling
- **State Management**: Service-based state management (no NgRx)
- **Authentication**: Keycloak Angular 5.1.0 integration
- **File Operations**: jsPDF for PDF generation, XLSX for Excel export
- **Memory Configuration**: Uses `--max_old_space_size=8192` for large builds

### Backend Technical Details
- **Node.js Framework**: Express.js with Babel transpilation
- **Database**: MongoDB with Mongoose ODM (100+ models)
- **Authentication**: Keycloak integration with JWT tokens
- **Additional Databases**: MySQL/SQL Server integration capabilities
- **Real-time Features**: WebSocket connections for attendance updates
- **External Integrations**: Biometric device APIs, accounting software APIs
- **File Processing**: PDF generation, Excel import/export
- **Email/SMS**: Nodemailer integration for notifications
- **Scheduling**: Node-schedule for automated tasks

### Testing Setup
- **Frontend**: Karma + Jasmine for unit tests, Protractor for E2E tests
- **Backend**: No formal test framework currently implemented
- **Test Files**: Limited test coverage in Angular, minimal backend tests

### Performance Considerations
- Large codebase requires increased Node.js memory allocation
- Complex payroll calculations require optimization
- Heavy use of synchronized data between multiple modules
- Real-time attendance processing with biometric devices

---

## Documentation Standards

### Business Requirements Document (BRD) Structure

When creating or updating BRDs for HRMS modules, follow this professional document structure to ensure comprehensive business logic capture and migration success:

#### Required Document Structure:

```markdown
# Business Requirements Document (BRD)
## [Module Name] Module

**Document Version:** 1.0  
**Date:** [Date]  
**Module:** [Module Name] Module  
**System:** HRMS (Human Resource Management System)  
**Document Type:** Business Requirements Document (BRD)  

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Business Context](#business-context)
3. [Current State Analysis](#current-state-analysis)
4. [Business Requirements](#business-requirements)
5. [Functional Requirements](#functional-requirements)
6. [Business Rules](#business-rules)
7. [User Roles and Permissions](#user-roles-and-permissions)
8. [Business Processes](#business-processes)
9. [Integration Requirements](#integration-requirements)
10. [Reporting Requirements](#reporting-requirements)
11. [Compliance Requirements](#compliance-requirements)
12. [Success Criteria](#success-criteria)
```

#### Section Content Requirements:

**1. Executive Summary:**
- Module purpose and scope
- Key business functions (5-7 bullet points)
- Business impact with quantified benefits
- Integration with other HRMS modules

**2. Business Context:**
- Business objectives (6-8 specific objectives)
- Operational complexity description
- Primary and secondary stakeholders
- Technical users and compliance officers

**3. Current State Analysis:**
- **Existing System Components** - Map Angular components (`Angular/src/app/[module]/`)
- **Backend Data Models** - Document NodeJS models (`NodeJs/server/models/`)
- **Current System Strengths** (6-8 points)
- **Current System Challenges** (6-8 points with technology debt focus)

**4. Business Requirements:**
- **BR-001 through BR-008** format with:
  - Priority level (Critical/High/Medium)
  - Detailed description
  - Specific requirements (5-7 bullet points each)

**5. Functional Requirements:**
- **FR-001 through FR-004** format with sub-sections:
  - Input/Process/Output specifications
  - Business rules integration
  - Error handling requirements

**6. Business Rules:**
- **Comprehensive rule categories** (5-6 categories)
- **Numbered rules within categories** (5-10 rules per category)
- **Specific business logic** that must not be lost during migration
- **Calculation formulas and algorithms**

**7. User Roles and Permissions:**
- **6+ user roles** with detailed permissions
- **Restricted actions** clearly defined
- **Role-based access control** specifications

**8. Business Processes:**
- **4+ detailed processes** with:
  - Trigger conditions
  - Duration estimates
  - Step-by-step workflows (6+ steps each)
  - Participant roles and responsibilities

**9. Integration Requirements:**
- **Internal system integrations** (3+ systems)
- **External system integrations** where applicable
- **API requirements and specifications**
- **Real-time vs batch processing requirements**

**10. Reporting Requirements:**
- **Operational Reports** (4+ reports)
- **Management Reports** (4+ reports)
- **Compliance Reports** (2+ reports)
- **Report specifications** with purpose, frequency, users, metrics, filters

**11. Compliance Requirements:**
- **Legal and regulatory compliance**
- **Internal policy compliance**
- **Audit and control requirements**
- **Data security and privacy requirements**

**12. Success Criteria:**
- **Operational Excellence** (5+ measurable criteria)
- **Business Performance** (5+ financial/operational metrics)
- **User Satisfaction** (3+ user experience metrics)
- **Technology Performance** (5+ technical metrics)

#### Critical Requirements for Migration Success:

1. **Comprehensive Business Logic Capture:**
   - Document ALL calculation formulas and algorithms
   - Capture complex business rules and validation logic
   - Map data relationships and dependencies
   - Document integration points and data flows

2. **Angular Component Mapping:**
   - Map existing Angular 6 components to new architecture
   - Document component relationships and dependencies
   - Capture routing and navigation logic
   - Document shared services and utilities

3. **Backend Model Analysis:**
   - Document MongoDB schema structures
   - Capture business logic in controllers
   - Map API endpoints and their purposes
   - Document data validation and processing rules

4. **Integration Dependencies:**
   - Document all system integrations
   - Capture data synchronization requirements
   - Map external API dependencies
   - Document real-time processing requirements

#### Quality Assurance Checklist:

Before finalizing any BRD, ensure:

- [ ] **Comprehensive Coverage:** No business functionality gaps
- [ ] **Technical Detail:** Sufficient detail for developers
- [ ] **Business Rules:** All calculation logic documented
- [ ] **User Workflows:** Complete process documentation
- [ ] **Integration Specs:** All system connections mapped
- [ ] **Success Metrics:** Measurable criteria defined
- [ ] **Professional Format:** Consistent structure and formatting
- [ ] **Migration Focus:** All legacy logic captured for new system

#### Document Maintenance:

- **Version Control:** Maintain version history with change logs
- **Regular Reviews:** Quarterly BRD reviews and updates
- **Stakeholder Validation:** Business user validation required
- **Technical Review:** Developer and architect review mandatory
- **Compliance Check:** Legal and audit team validation

This structure ensures that no critical business functionality is missed during the Angular 17/18 and NestJS migration process.

---

## NEXUS Development Environment

### New Development Strategy

The project is transitioning to a **dual-development approach**:
1. **Legacy System**: Current MEAN stack (Angular 6 + Node.js + MongoDB) for maintenance and reference
2. **NEXUS System**: New futuristic architecture (React 18 + Spring Boot + PostgreSQL) for next-generation development

### NEXUS Architecture Overview

**NEXUS** is the codename for the next-generation HRMS application featuring:
- **Frontend**: ReactJS 18+ with Material UI v5, Tailwind CSS, GraphQL Apollo Client
- **Backend**: Spring Boot 3.x with PostgreSQL, GraphQL, Microservices architecture
- **Containerization**: Podman (instead of Docker) for development and deployment
- **Development Methodology**: Test-Driven Development (TDD) with comprehensive testing
- **Deployment**: Flexible on-premise or cloud deployment options
- **Independence**: Minimal dependencies for module deployment and development

### Documentation Structure

#### Legacy System Documentation (Current)
- **Location**: `/docs/` directory
- **Purpose**: Business Requirements Documents (BRDs) and Technical Requirements Documents (TRDs) for understanding existing system
- **Status**: IMMUTABLE - These documents capture legacy business logic and must not be modified
- **Usage**: Reference for understanding current functionality and business rules

#### NEXUS System Documentation
- **Location**: `/docs/look_n_feel/` directory
- **Purpose**: Design patterns, component specifications, and development guidelines for new system
- **Key Files**:
  - `CLAUDE.md`: Mandatory design patterns and development rules
  - `hrms_nexus_sample_page.tsx`: Reference implementation demonstrating all approved patterns
- **Status**: ACTIVE - These documents guide new development

### Development Environment Setup

#### Frontend Development (React + Material UI + Tailwind)
When the NEXUS frontend environment is created, it will follow this structure:
```
nexus-frontend/
├── src/
│   ├── pages/                 # Main page components
│   ├── components/            # Reusable UI components
│   │   ├── ui/               # Basic UI components
│   │   ├── layout/           # Layout components
│   │   └── forms/            # Form components
│   ├── hooks/                # Custom React hooks
│   ├── services/             # API services (GraphQL)
│   ├── types/                # TypeScript definitions
│   ├── utils/                # Utility functions
│   └── styles/               # Theme and styling
├── docs/                     # Component documentation
└── tests/                    # Test files
```

#### Backend Development (Spring Boot + PostgreSQL + GraphQL)
When the NEXUS backend environment is created, it will follow this structure:
```
nexus-backend/
├── nexus-employee-service/   # Employee microservice
├── nexus-attendance-service/ # Attendance microservice
├── nexus-leave-service/      # Leave microservice
├── nexus-payroll-service/    # Payroll microservice
├── nexus-admin-service/      # Admin microservice
├── nexus-notification-service/ # Notification microservice
├── nexus-reporting-service/  # Reporting microservice
├── nexus-gateway/            # API Gateway
└── nexus-common/             # Shared utilities
```

### Development Guidelines

#### For NEXUS Development
1. **Follow Design System**: All components must conform to patterns in `/docs/look_n_feel/CLAUDE.md`
2. **Reference Implementation**: Use `hrms_nexus_sample_page.tsx` as the gold standard
3. **TypeScript First**: All code must be strongly typed
4. **Component-Based**: Use the mandatory layout and component patterns
5. **Dark Mode Support**: All components must support dark/light themes
6. **Accessibility**: WCAG 2.1 AA compliance required
7. **Performance**: Implement React.memo, useMemo, useCallback appropriately
8. **Testing**: TDD approach with comprehensive test coverage

#### Design Pattern Enforcement
- **Mandatory Layout**: Sidebar + Header + Tab Navigation + Main Content + Footer
- **Component Standards**: TypeScript interfaces, proper props, accessibility
- **Styling Standards**: Tailwind CSS classes, semantic colors, responsive design
- **Icon Standards**: Lucide React icons only
- **State Management**: React hooks with proper memoization

### Team Workflow

#### Frontend Team
1. Start with mock data for screen/card development
2. Create GraphQL schema definitions based on UI requirements
3. Hand off schema specifications to backend team
4. Integrate with real GraphQL APIs once available

#### Backend Team
1. Implement GraphQL APIs based on frontend specifications
2. Provide database schema advice and optimization
3. Follow TDD methodology with comprehensive testing
4. Ensure microservices independence and scalability

### Migration Strategy

The NEXUS system will be developed as a **complete replacement** for the legacy MEAN stack:
1. **Business Logic Preservation**: All BRDs capture critical business rules from legacy system
2. **Incremental Development**: Build NEXUS modules independently
3. **Data Migration**: Plan for MongoDB to PostgreSQL migration
4. **User Training**: Prepare training materials for new interface
5. **Gradual Rollout**: Phase-wise deployment with fallback options

### File Organization Rules

#### Legacy Files (Do NOT Modify)
- **`Angular/`** - All existing Angular 6.x code (IMMUTABLE)
- **`NodeJs/`** - All existing Node.js/Express code (IMMUTABLE)  
- **`docs/`** - All BRD documents for business requirements (IMMUTABLE)
- **`CLAUDE.md`** - This main documentation file (IMMUTABLE)
- **All PRD and TRD documents** for legacy analysis (IMMUTABLE)

#### NEXUS Files (Active Development - MODIFICATIONS ALLOWED)
- **`nexus-frontend/`** - New React 18 + TypeScript frontend
- **`nexus-backend/`** - New Spring Boot microservices backend
- **`docs/look_n_feel/`** - NEXUS design system and development guidelines
  - **`docs/look_n_feel/CLAUDE.md`** - NEXUS-specific development instructions
  - **`docs/look_n_feel/hrms_nexus_sample_page.tsx`** - Reference implementation

### Quality Standards

All NEXUS development must meet these standards:
- **Code Quality**: ESLint, Prettier, comprehensive TypeScript typing
- **Testing**: 80%+ test coverage, unit/integration/e2e tests
- **Performance**: Core Web Vitals compliance, optimized bundle sizes
- **Accessibility**: WCAG 2.1 AA compliance, keyboard navigation
- **Documentation**: Comprehensive component documentation
- **Security**: Input validation, XSS prevention, secure authentication

---

## Troubleshooting & Common Issues

### Frontend Issues
- **Memory Issues**: If build fails with memory errors, ensure `--max_old_space_size=8192` is used
- **Node Version Compatibility**: Angular 6 requires Node.js 10.x-12.x for optimal compatibility
- **Dependency Conflicts**: Some packages have peer dependency warnings - generally safe to ignore
- **SCSS Compilation**: Uses `node-sass` which may require Python and build tools on some systems

### Backend Issues
- **MongoDB Connection**: Check connection string in `config.js` and ensure MongoDB is running
- **Port Conflicts**: Default port 6070 may conflict - check `config.js` PORT setting
- **Keycloak Integration**: Ensure Keycloak server is running and configuration matches
- **External API Issues**: Biometric and accounting integrations may fail if external services are unavailable

### Development Environment Setup
```bash
# Recommended Node.js version for this project
nvm use 12.22.12  # or similar Node 12.x version

# Clear npm cache if having dependency issues
npm cache clean --force

# Reinstall node_modules if needed
rm -rf node_modules package-lock.json
npm install
```

---

# Important Instruction Reminders
Do what has been asked; nothing more, nothing less.
NEVER create files unless they're absolutely necessary for achieving your goal.
ALWAYS prefer editing an existing file to creating a new one.
NEVER proactively create documentation files (*.md) or README files. Only create documentation files if explicitly requested by the User.

## NEXUS Development Instructions
When working on NEXUS-related tasks:
1. **Reference the Design System**: Always check `/docs/look_n_feel/CLAUDE.md` for mandatory patterns
2. **Use the Sample Implementation**: `/docs/look_n_feel/hrms_nexus_sample_page.tsx` is the reference standard
3. **Maintain Consistency**: All NEXUS components must follow the established patterns
4. **Document Changes**: Update design system documentation when new patterns are established
5. **Preserve Legacy**: Never modify legacy BRDs or existing system documentation