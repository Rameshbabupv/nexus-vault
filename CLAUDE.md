# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Overview

This is the **Nexus HRMS Knowledge Vault** - an Obsidian-based documentation repository for a comprehensive HRMS (Human Resource Management System) project. The repository contains detailed project documentation, architectural decisions, business requirements, and development guidelines for building a modern HRMS solution using a micro-frontend architecture with Spring Boot backend.

## Key Architecture

### Frontend Architecture
- **Micro-frontend**: Vite Module Federation architecture
- **Shell Application**: Main orchestrator running on port 3000
- **Remote Modules**: 
  - Employee Module (port 3001)
  - Masters Module (port 3002) 
  - Future modules: Payroll (3003), Reports (3004)
- **Technology Stack**: React 18.3.1, TypeScript, Material-UI 5.18.0, Tailwind CSS
- **State Management**: React Context API (standardized pattern)
- **Design System**: Comprehensive UI patterns with mandatory dark mode support

### Backend Architecture (Planned)
- **Framework**: Spring Boot 3.x with Java 17+
- **Database**: PostgreSQL with flyway migrations
- **API**: GraphQL with GraphiQL interface
- **Architecture Pattern**: Microservices with domain-driven design
- **Containerization**: Podman containers for local development
- **Testing**: TDD approach with JUnit 5, TestContainers

## Important Directory Structure

```
nexus-vault/
├── 00-Dashboard/              # Project overview & quick access
├── 01-Architecture/           # ADRs and system design decisions
├── 02-Modules/               # Per-module documentation
├── 03-Backend/               # Backend specifications and guides
├── 04-Simple-Implementation/ # Simplified implementation approach
├── 04-Tasks/                 # Task management
├── 05-daily-notes/           # Development journals
├── 07-Knowledge-Base/        # Learning resources
├── 08-Templates/             # Reusable templates
├── 09-AI-Sessions/           # AI interaction history
├── 10-Legacy/                # Legacy HRMS analysis (100+ models)
├── docs/                     # Additional documentation
└── _assets/                  # Project assets
```

## Development Commands

### Frontend Development (Module Federation)
```bash
# Start all micro-frontends in development mode
./start-all.sh

# Stop all applications
./stop-all.sh

# Check application status
./status.sh

# Individual module development
cd modules/employee-module && npm run dev
cd modules/masters-module && npm run dev
npm run dev  # Shell application
```

### Backend Development (Spring Boot)
```bash
# Prerequisites setup
podman run -d --name pgdb -e POSTGRES_USER=admin -e POSTGRES_PASSWORD=secret -p 5432:5432 postgres:16

# Build and run application
mvn clean install
mvn spring-boot:run -Dspring-boot.run.profiles=dev

# Run tests (TDD approach)
mvn test                              # Unit tests
mvn test -Dtest="**/integration/**/*IT"  # Integration tests
mvn verify                            # Full test suite

# Database operations
mvn flyway:migrate                    # Run migrations
podman exec -it pgdb psql -U admin -d nexus_hrms_dev  # Database access

# Development helper scripts
./scripts/setup-dev.sh               # Environment setup
./scripts/run-tests.sh unit          # Specific test types
./scripts/dev-helper.sh start-dev    # Start dev environment
```

### Documentation Management
```bash
# This is an Obsidian vault - open with Obsidian for best experience
# Key entry points:
# - 00-Dashboard/README.md (main dashboard)
# - README.md (vault overview)
# - 03-Backend/Quick-Start-Checklist.md (backend setup)
```

## Key Configuration Files

### Frontend Configuration
- `vite.config.ts` - Shell application Module Federation config
- `modules/*/vite.config.ts` - Remote module configurations
- Ports: Shell (3000), Employee (3001), Masters (3002)
- Shared dependencies: React 18.3.1, Material-UI 5.18.0

### Backend Configuration
- `application.yml` - Main Spring Boot configuration
- `application-dev.yml` - Development profile
- `application-test.yml` - Test profile
- Database: PostgreSQL on localhost:5432
- GraphQL endpoint: http://localhost:8080/graphql
- GraphiQL UI: http://localhost:8080/graphiql

## Code Standards & Patterns

### Frontend Standards (Mandatory)
- **Layout Pattern**: Sidebar + Header + Tabs + Main + Footer structure
- **Icons**: Only Lucide React icons allowed
- **Styling**: Tailwind CSS with semantic color system
- **Dark Mode**: All components must support dark/light themes
- **TypeScript**: Strict typing required for all props and interfaces
- **Testing**: React Testing Library with 80%+ coverage
- **Performance**: React.memo, useMemo, useCallback for optimization

### Backend Standards (TDD Approach)
- **Testing First**: Write failing tests before implementation
- **Architecture**: Domain-driven design with clear service boundaries  
- **Database**: PostgreSQL schemas with proper indexing
- **API Design**: GraphQL with schema-first approach
- **Security**: JWT authentication with role-based access
- **Code Quality**: SonarLint integration, comprehensive JavaDoc

## Development Workflow

### Daily Development
1. Check daily notes in `05-daily-notes/`
2. Review active tasks in `04-Tasks/`
3. Follow TDD approach for backend development
4. Use Module Federation testing for frontend
5. Update documentation in relevant sections

### Key Health Checks
```bash
# Frontend health checks
curl http://localhost:3000  # Shell app
curl http://localhost:3001  # Employee module
curl http://localhost:3002  # Masters module

# Backend health checks
curl http://localhost:8080/actuator/health
curl -X POST http://localhost:8080/graphql -H "Content-Type: application/json" -d '{"query":"query{__typename}"}'
```

## Business Context

This HRMS system is designed for small-to-medium organizations with these core modules:
- **Foundation**: Employee management, departments, organizational structure
- **Daily Operations**: Attendance tracking, leave management
- **Payroll**: Salary processing, deductions, tax calculations  
- **Advanced Features**: Loans/advances, reporting, mobile integration
- **Legacy Migration**: Migrating from existing MEAN stack system (100+ MongoDB models)

The `10-Legacy/` directory contains comprehensive analysis of the existing system including 13 Business Requirements Documents (BRDs) and technical specifications.

## Important Notes

- This is primarily a **documentation repository** using Obsidian for knowledge management
- The actual source code would be in separate repositories
- Module Federation requires build artifacts - always run in preview mode for testing
- PostgreSQL container setup is essential for backend development
- All frontend components must follow the established design system patterns
- TDD approach is mandatory for backend development
- Regular updates to project status and daily notes are expected

## Testing Strategy

### Frontend Testing
- Component testing with React Testing Library
- Module Federation integration tests
- Visual regression testing for design system
- Accessibility testing (WCAG 2.1 AA compliance)

### Backend Testing  
- Unit tests with JUnit 5 and Mockito
- Integration tests with TestContainers
- GraphQL schema validation tests
- Database migration tests
- Performance and load testing

For detailed setup instructions, refer to:
- `03-Backend/Quick-Start-Checklist.md` - Backend setup guide
- `04-Simple-Implementation/Development-Setup-Guide.md` - Comprehensive development setup
- `01-Architecture/module-federation-architecture.md` - Frontend architecture details