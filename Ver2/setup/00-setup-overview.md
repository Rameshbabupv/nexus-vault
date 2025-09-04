# 00 - NEXUS Backend Setup Overview

## Quick Start Guide
This document provides an overview of the complete setup process for the NEXUS Backend HRMS system. Follow the numbered guides in order for a smooth setup experience.

## 📋 Setup Checklist

### Prerequisites
- [ ] Java 17+ installed and configured
- [ ] Maven 3.9.0+ installed
- [ ] Git configured with user details
- [ ] PostgreSQL 15+ installed
- [ ] Podman 4.0+ installed (preferred over Docker)
- [ ] IDE configured (IntelliJ IDEA recommended)

### Setup Process
- [ ] **Step 1**: Complete environment setup ([01-environment-setup-guide.md](01-environment-setup-guide.md))
- [ ] **Step 2**: Configure Podman for containerization ([02-podman-setup-guide.md](02-podman-setup-guide.md))
- [ ] **Step 3**: Set up PostgreSQL database ([03-postgresql-setup-guide.md](03-postgresql-setup-guide.md))
- [ ] **Step 4**: Configure and run Spring Boot applications ([04-spring-boot-setup-guide.md](04-spring-boot-setup-guide.md))

## 🏗️ Architecture Overview

### System Architecture
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Web Client    │    │  Mobile Client  │    │   Admin Panel   │
│  (React/Vue)    │    │ (React Native)  │    │   (Angular)     │
└─────────┬───────┘    └─────────┬───────┘    └─────────┬───────┘
          │                      │                      │
          └──────────────────────┼──────────────────────┘
                                 │
                    ┌─────────────┴───────────────┐
                    │      API Gateway            │
                    │    (Spring Cloud Gateway)   │
                    │        Port: 8080           │
                    └─────────────┬───────────────┘
                                 │
            ┌────────────────────┼────────────────────┐
            │                    │                    │
    ┌───────▼───────┐   ┌────────▼────────┐  ┌───────▼───────┐
    │   Employee     │   │   Attendance    │  │     Leave     │
    │   Service      │   │    Service      │  │    Service    │
    │  Port: 8081    │   │   Port: 8082    │  │  Port: 8083   │
    └────────────────┘   └─────────────────┘  └───────────────┘
            │                    │                    │
            └────────────────────┼────────────────────┘
                                 │
                    ┌─────────────▼───────────────┐
                    │       PostgreSQL            │
                    │     Database Cluster        │
                    │        Port: 5432           │
                    └─────────────────────────────┘
```

### Service Ports
| Service | Port | Purpose |
|---------|------|---------|
| API Gateway | 8080 | Main entry point |
| Employee Service | 8081 | Employee management |
| Attendance Service | 8082 | Time tracking |
| Leave Service | 8083 | Leave management |
| Payroll Service | 8084 | Payroll processing |
| Admin Service | 8085 | System administration |
| Notification Service | 8086 | Notifications |
| Reporting Service | 8087 | Reports and analytics |

## 🚀 Quick Commands Reference

### Development Environment
```bash
# Start infrastructure containers
./scripts/container-start.sh

# Build all modules
mvn clean install

# Start all services
./scripts/start-all-services.sh

# Health check
./scripts/health-check.sh

# Stop all services
./scripts/stop-all-services.sh

# Stop containers
./scripts/container-stop.sh
```

### Individual Service Commands
```bash
# Start specific service
cd nexus-employee-service
mvn spring-boot:run -Dspring-boot.run.profiles=dev

# Run tests
mvn test -pl nexus-employee-service

# Build specific service
mvn clean install -pl nexus-employee-service
```

### Database Commands
```bash
# Connect to database
psql -U nexus_user -h localhost -d nexus_hrms_dev

# Run migrations
mvn flyway:migrate -pl nexus-employee-service

# Check migration status
mvn flyway:info -pl nexus-employee-service

# Backup database
./scripts/database/backup-database.sh
```

### Container Commands
```bash
# Start development environment
podman-compose -f docker-compose/docker-compose.dev.yml up -d

# View container logs
podman logs nexus-postgres-dev

# Stop containers
podman-compose -f docker-compose/docker-compose.dev.yml down
```

## 🔧 Configuration Files

### Key Configuration Locations
```
nexus-backend/
├── .env                                    # Environment variables
├── docker-compose/
│   ├── .env                               # Container environment
│   └── docker-compose.dev.yml            # Development containers
├── scripts/
│   ├── start-all-services.sh             # Start all services
│   ├── stop-all-services.sh              # Stop all services
│   └── health-check.sh                   # Service health check
└── nexus-{service}/src/main/resources/
    ├── application.yml                    # Base configuration
    ├── application-dev.yml                # Development config
    └── application-test.yml               # Test configuration
```

### Environment Variables
Create `.env` file in project root:
```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=nexus_hrms_dev
DB_USERNAME=nexus_user
DB_PASSWORD=nexus_password

# Application Configuration
SPRING_PROFILES_ACTIVE=dev
JWT_SECRET=your-secret-key-here

# Service URLs
GATEWAY_URL=http://localhost:8080
EMPLOYEE_SERVICE_URL=http://localhost:8081
```

## 📊 Service Status Dashboard

### Health Check URLs
| Service | Health Check | GraphQL Playground |
|---------|--------------|-------------------|
| Gateway | http://localhost:8080/actuator/health | - |
| Employee | http://localhost:8081/actuator/health | http://localhost:8081/graphiql |
| Attendance | http://localhost:8082/actuator/health | http://localhost:8082/graphiql |
| Leave | http://localhost:8083/actuator/health | http://localhost:8083/graphiql |

### Container Status
| Container | URL | Credentials |
|-----------|-----|-------------|
| PostgreSQL | localhost:5432 | nexus_user / nexus_password |
| pgAdmin | http://localhost:8080 | admin@nexus.com / admin123 |
| Redis | localhost:6379 | - |
| Mailhog | http://localhost:8025 | - |

## 🛠️ Development Workflow

### Daily Startup Routine
1. **Start Infrastructure**
   ```bash
   ./scripts/container-start.sh
   ```

2. **Build Project** (if needed)
   ```bash
   mvn clean install
   ```

3. **Start Services**
   ```bash
   ./scripts/start-all-services.sh
   ```

4. **Verify Health**
   ```bash
   ./scripts/health-check.sh
   ```

### Development Best Practices
- **Use profiles**: Always run with appropriate profile (dev, test, prod)
- **Check logs**: Monitor service logs for errors
- **Health checks**: Verify service health before development
- **Database backups**: Regular backups during development
- **Clean shutdown**: Always stop services gracefully

### Testing Workflow
```bash
# Run unit tests
mvn test

# Run integration tests
mvn verify

# Run specific test
mvn test -Dtest=EmployeeServiceTest -pl nexus-employee-service
```

## 📚 Documentation Structure

### Setup Guides (Start Here)
1. **[01 - Environment Setup Guide](01-environment-setup-guide.md)** - Java, Maven, Git, IDE setup
2. **[02 - Podman Setup Guide](02-podman-setup-guide.md)** - Container platform setup
3. **[03 - PostgreSQL Setup Guide](03-postgresql-setup-guide.md)** - Database configuration
4. **[04 - Spring Boot Setup Guide](04-spring-boot-setup-guide.md)** - Application configuration

### Additional Documentation
- **[Development Guide](development-guide.md)** - Comprehensive development practices
- **[API Documentation](api-documentation.md)** - API specifications
- **[Deployment Guide](deployment-guide.md)** - Production deployment
- **[Database Schemas](database-schemas/)** - Database design documentation

## 🔍 Troubleshooting Quick Reference

### Common Issues

#### Services Won't Start
```bash
# Check port conflicts
lsof -i :8081

# Check logs
tail -f logs/nexus-employee-service.log

# Restart with clean state
./scripts/stop-all-services.sh
mvn clean
./scripts/start-all-services.sh
```

#### Database Connection Issues
```bash
# Test database connectivity
psql -U nexus_user -h localhost -d nexus_hrms_dev

# Check container status
podman ps | grep postgres

# Restart database container
podman restart nexus-postgres-dev
```

#### Memory Issues
```bash
# Increase Maven memory
export MAVEN_OPTS="-Xmx2g -Xms1g"

# Check system resources
free -h
df -h
```

## 📞 Getting Help

### Self-Help Resources
1. Check the specific setup guide for your issue
2. Review troubleshooting sections in each guide
3. Check service logs for error messages
4. Verify all prerequisites are met

### Team Support
- Review project documentation in `/docs`
- Check project Wiki or Knowledge Base
- Reach out to development team leads
- Post questions in team communication channels

### External Resources
- [Spring Boot Documentation](https://spring.io/projects/spring-boot)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Podman Documentation](https://docs.podman.io/)
- [GraphQL Documentation](https://graphql.org/learn/)

## 🎯 Success Criteria

Your setup is complete when:
- [ ] All health check endpoints return status "UP"
- [ ] Database connections are successful
- [ ] GraphQL playgrounds are accessible
- [ ] Sample queries execute successfully
- [ ] Tests pass without errors
- [ ] Services start and stop cleanly

## 🔄 Next Steps After Setup

1. **Explore GraphQL APIs**: Use GraphQL Playground to test queries
2. **Run Sample Queries**: Execute employee management operations
3. **Review Code Structure**: Understand the codebase organization
4. **Set Up IDE Integration**: Configure debugging and development tools
5. **Join Development Workflow**: Start contributing to the project

---

**Need Help?** If you encounter issues during setup, refer to the troubleshooting sections in each guide or reach out to the development team.

**Last Updated**: 2024-01-15  
**Version**: 1.0.0