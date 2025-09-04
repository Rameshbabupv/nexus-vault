# 02 - Podman Setup Guide

## Overview
This guide covers the installation and configuration of Podman for containerized development environment. Podman provides better security, rootless operation, and Kubernetes compatibility.

## What is Podman?
Podman is a daemonless container engine for developing, managing, and running OCI containers. It provides enhanced security through rootless containers and native pod support.

## Benefits of Using Podman
- **Rootless containers**: Run containers without root privileges
- **Daemonless**: No background service required
- **OCI compatible**: Works with standard container images
- **Pod support**: Native support for Kubernetes-style pods
- **Enhanced security**: Better isolation and security features

## 1. Podman Installation

### On macOS
```bash
# Using Homebrew (recommended)
brew install podman

# Start and initialize the Podman machine
podman machine init
podman machine start

# Verify installation
podman --version
podman info
```

### On Ubuntu/Debian (20.04+)
```bash
# Update package list
sudo apt update

# Install Podman
sudo apt install podman

# For Ubuntu 20.04, you may need to add the repository
# sudo sh -c "echo 'deb http://download.opensuse.org/repositories/devel:/kubic:/libcontainers:/stable/xUbuntu_20.04/ /' > /etc/apt/sources.list.d/devel:kubic:libcontainers:stable.list"
# wget -nv https://download.opensuse.org/repositories/devel:kubic:libcontainers:stable/xUbuntu_20.04/Release.key -O- | sudo apt-key add -
# sudo apt update
# sudo apt install podman

# Verify installation
podman --version
```


## 2. Podman Configuration

### Configure Registries
Create or edit `/etc/containers/registries.conf`:
```toml
# Default registries to search for images
[registries.search]
registries = ['docker.io', 'quay.io', 'registry.fedoraproject.org']

[registries.insecure]
registries = []

[registries.block]
registries = []
```

### Configure Storage (Optional)
Edit `/etc/containers/storage.conf` for custom storage settings:
```toml
[storage]
driver = "overlay"
runroot = "/tmp/containers-user-1000/containers"
graphroot = "/home/user/.local/share/containers/storage"

[storage.options]
mount_program = "/usr/bin/fuse-overlayfs"
```

### Rootless Configuration
Enable rootless containers:
```bash
# Enable user namespaces (may require system reboot)
echo 'user.max_user_namespaces=28633' | sudo tee -a /etc/sysctl.d/userns.conf
sudo sysctl --system

# Configure subuid and subgid
echo "$USER:100000:65536" | sudo tee -a /etc/subuid
echo "$USER:100000:65536" | sudo tee -a /etc/subgid

# Enable linger for user (systemd)
sudo loginctl enable-linger $USER
```

## 3. Podman Compose Setup

### Installation
```bash
# On macOS
brew install podman-compose

# On Ubuntu/Debian
sudo apt install podman-compose
# Or install via pip
pip3 install podman-compose


# Verify installation
podman-compose --version
```

## 4. NEXUS Project Container Setup

### Directory Structure
Create the following directory structure in your project:
```
nexus-backend/
├── compose/
│   ├── compose.dev.yml
│   ├── compose.test.yml
│   ├── compose.prod.yml
│   └── .env.example
├── containers/
│   ├── postgres/
│   │   └── init/
│   ├── app/
│   │   └── Containerfile
│   └── nginx/
│       └── nginx.conf
└── scripts/
    ├── container-start.sh
    ├── container-stop.sh
    └── container-cleanup.sh
```

### Development Compose File
Create `compose/compose.dev.yml`:
```yaml
version: '3.8'

services:
  # PostgreSQL Database
  postgres:
    image: postgres:15-alpine
    container_name: nexus-postgres-dev
    environment:
      POSTGRES_DB: ${DB_NAME:-nexus_hrms_dev}
      POSTGRES_USER: ${DB_USERNAME:-nexus_user}
      POSTGRES_PASSWORD: ${DB_PASSWORD:-nexus_password}
      POSTGRES_INITDB_ARGS: "--auth-host=scram-sha-256"
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./containers/postgres/init:/docker-entrypoint-initdb.d
    networks:
      - nexus-network
    restart: unless-stopped
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${DB_USERNAME:-nexus_user}"]
      interval: 30s
      timeout: 10s
      retries: 3

  # PostgreSQL Test Database
  postgres-test:
    image: postgres:15-alpine
    container_name: nexus-postgres-test
    environment:
      POSTGRES_DB: ${TEST_DB_NAME:-nexus_hrms_test}
      POSTGRES_USER: ${DB_USERNAME:-nexus_user}
      POSTGRES_PASSWORD: ${DB_PASSWORD:-nexus_password}
    ports:
      - "5433:5432"
    volumes:
      - postgres_test_data:/var/lib/postgresql/data
    networks:
      - nexus-network
    restart: unless-stopped

  # Redis for Caching
  redis:
    image: redis:7-alpine
    container_name: nexus-redis-dev
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    networks:
      - nexus-network
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 30s
      timeout: 10s
      retries: 3

  # pgAdmin for Database Management
  pgadmin:
    image: dpage/pgadmin4:latest
    container_name: nexus-pgadmin-dev
    environment:
      PGADMIN_DEFAULT_EMAIL: admin@nexus.com
      PGADMIN_DEFAULT_PASSWORD: admin123
      PGADMIN_CONFIG_SERVER_MODE: 'False'
    ports:
      - "8080:80"
    volumes:
      - pgadmin_data:/var/lib/pgadmin
    networks:
      - nexus-network
    restart: unless-stopped
    depends_on:
      - postgres

  # Mailhog for Email Testing
  mailhog:
    image: mailhog/mailhog:latest
    container_name: nexus-mailhog-dev
    ports:
      - "1025:1025"  # SMTP port
      - "8025:8025"  # Web interface
    networks:
      - nexus-network
    restart: unless-stopped

volumes:
  postgres_data:
  postgres_test_data:
  redis_data:
  pgadmin_data:

networks:
  nexus-network:
    driver: bridge
```

### Environment File for Containers
Create `compose/.env.example`:
```env
# Database Configuration
DB_NAME=nexus_hrms_dev
TEST_DB_NAME=nexus_hrms_test
DB_USERNAME=nexus_user
DB_PASSWORD=nexus_password
DB_HOST=postgres
DB_PORT=5432

# Redis Configuration
REDIS_HOST=redis
REDIS_PORT=6379

# Application Configuration
SPRING_PROFILES_ACTIVE=dev
SERVER_PORT=8080

# Email Configuration (for development)
MAIL_HOST=mailhog
MAIL_PORT=1025
MAIL_USERNAME=
MAIL_PASSWORD=

# Logging
LOG_LEVEL=INFO
```

### PostgreSQL Initialization Script
Create `containers/postgres/init/01-init-database.sql`:
```sql
-- Create additional databases if needed
CREATE DATABASE nexus_hrms_test;

-- Create extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create roles
DO $$ BEGIN
   IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'nexus_readonly') THEN
      CREATE ROLE nexus_readonly;
   END IF;
END $$;

-- Grant permissions
GRANT CONNECT ON DATABASE nexus_hrms_dev TO nexus_readonly;
GRANT USAGE ON SCHEMA public TO nexus_readonly;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO nexus_readonly;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON TABLES TO nexus_readonly;
```

## 5. Container Management Scripts

### Start Development Environment
Create `scripts/container-start.sh`:
```bash
#!/bin/bash

# Start development containers using Podman Compose
echo "Starting NEXUS development environment..."

# Check if .env file exists
if [ ! -f compose/.env ]; then
    echo "Creating .env file from template..."
    cp compose/.env.example compose/.env
    echo "Please edit compose/.env with your settings"
fi

# Start containers
cd compose
podman-compose -f compose.dev.yml up -d

# Wait for services to be ready
echo "Waiting for services to start..."
sleep 10

# Check service health
echo "Checking service health..."
podman-compose -f compose.dev.yml ps

echo "Development environment started!"
echo "Services available at:"
echo "  - PostgreSQL: localhost:5432"
echo "  - pgAdmin: http://localhost:8080"
echo "  - Redis: localhost:6379"
echo "  - Mailhog: http://localhost:8025"
```

### Stop Development Environment
Create `scripts/container-stop.sh`:
```bash
#!/bin/bash

echo "Stopping NEXUS development environment..."

cd compose
podman-compose -f compose.dev.yml down

echo "Development environment stopped!"
```

### Cleanup Script
Create `scripts/container-cleanup.sh`:
```bash
#!/bin/bash

echo "Cleaning up NEXUS containers and volumes..."

cd compose

# Stop and remove containers
podman-compose -f compose.dev.yml down -v

# Remove unused images
podman image prune -f

# Remove unused volumes
podman volume prune -f

echo "Cleanup completed!"
```

### Make Scripts Executable
```bash
chmod +x scripts/container-start.sh
chmod +x scripts/container-stop.sh
chmod +x scripts/container-cleanup.sh
```

## 6. Podman Commands Cheat Sheet

### Basic Commands
```bash
# Pull an image
podman pull postgres:15

# List images
podman images

# Run a container
podman run -d --name mycontainer postgres:15

# List running containers
podman ps

# List all containers
podman ps -a

# Stop a container
podman stop mycontainer

# Remove a container
podman rm mycontainer

# View container logs
podman logs mycontainer

# Execute command in running container
podman exec -it mycontainer bash
```

### Pod Management
```bash
# Create a pod
podman pod create --name nexus-pod -p 8080:8080

# Add container to pod
podman run -d --pod nexus-pod --name app myapp:latest

# List pods
podman pod list

# Stop pod
podman pod stop nexus-pod

# Remove pod
podman pod rm nexus-pod
```

### Volume Management
```bash
# Create volume
podman volume create nexus-data

# List volumes
podman volume list

# Inspect volume
podman volume inspect nexus-data

# Remove volume
podman volume rm nexus-data

# Prune unused volumes
podman volume prune
```

## 7. Integration with IDE

### IntelliJ IDEA Integration
1. Install **Podman** plugin or **Container** plugin
2. Go to File > Settings > Build, Execution, Deployment > Containers
3. Configure Podman connection:
   - **Engine API URL**: `unix:///run/user/$UID/podman/podman.sock` (Linux)
   - **Engine API URL**: `tcp://localhost:2375` (Windows/macOS with Podman machine)

### VS Code Integration
Install the **Dev Containers** extension and configure it to use Podman:
```json
// .vscode/settings.json
{
    "remote.containers.containerPath": "podman",
    "remote.containers.composePath": "podman-compose"
}
```

## 8. Troubleshooting

### Common Issues

#### Permission Denied
```bash
# Check if user is in correct groups
groups $USER
# Should include 'wheel' or 'sudo'
```

#### Container Won't Start
```bash
# Check logs
podman logs container-name

# Check system resources
podman system df

# Check for port conflicts
ss -tulpn | grep :5432
```

#### Network Issues
```bash
# List networks
podman network list

# Inspect network
podman network inspect bridge

# Create custom network
podman network create nexus-net
```

#### Storage Issues
```bash
# Check storage usage
podman system df

# Clean up unused data
podman system prune -a

# Check storage configuration
podman info --format "{{.Store}}"
```

### Getting Help
```bash
# Podman help
podman --help
podman COMMAND --help

# Check system information
podman info

# Check version
podman version
```

## 9. Next Steps

After setting up Podman:
1. Start the development environment: `./scripts/container-start.sh`
2. Verify services are running: `podman-compose ps`
3. Proceed to [03 - PostgreSQL Database Setup](03-postgresql-setup-guide.md)
4. Configure your application to connect to containerized services

## 10. Best Practices

- **Always use specific image tags** instead of `latest`
- **Use multi-stage builds** for application images
- **Implement health checks** for all services
- **Use secrets management** for sensitive data
- **Regular cleanup** of unused images and volumes
- **Monitor resource usage** to prevent system overload

---
**Last Updated**: 2024-01-15  
**Version**: 1.0.0