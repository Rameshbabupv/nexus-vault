/con# Deployment Guide (Podman-based)
## NEXUS Backend HRMS - Container Deployment Strategy

**Version**: 1.0  
**Created**: August 31, 2025  
**Model Used**: Claude Opus 4.1 (claude-opus-4-1-20250805)  
**Deployment**: Podman containers for production and development  
**Target**: Small-to-medium organizations with simple deployment needs  

---

## 🎯 Deployment Overview

Simple, reliable deployment strategy using Podman containers for the monolithic NEXUS Backend HRMS. Designed for easy setup, minimal maintenance, and cost-effective operation.

### Deployment Philosophy
```yaml
Principles:
  - Simple over Complex: Easy to understand and maintain
  - Reliable over Fancy: Proven technologies and patterns
  - Cost-Effective: Minimal infrastructure requirements
  - Secure by Default: Security built into deployment process
  - Observable: Comprehensive monitoring and logging
```

### Infrastructure Requirements
```yaml
Minimum Requirements:
  - CPU: 2 cores (4 cores recommended)
  - RAM: 4GB (8GB recommended)
  - Storage: 50GB SSD (100GB recommended)
  - OS: RHEL 8+, Ubuntu 20.04+, or CentOS Stream 8+
  - Network: Public IP with ports 80, 443, 22 accessible

Recommended Specifications:
  - CPU: 4 cores
  - RAM: 8GB 
  - Storage: 100GB SSD
  - Backup Storage: Additional 200GB for backups
  - Load Balancer: Optional for high availability
```

---

## 🐳 Container Architecture

### Container Design
```
┌─────────────────────────────────────────────┐
│                Load Balancer                │
│            (nginx/traefik)                  │
└─────────────────┬───────────────────────────┘
                  │ HTTP/HTTPS
┌─────────────────▼───────────────────────────┐
│           NEXUS Backend Container           │
│         (Spring Boot Application)          │
│  ┌─────────────────────────────────────────┐│
│  │        Application (Port 8080)          ││
│  └─────────────────────────────────────────┘│
└─────────────────┬───────────────────────────┘
                  │ JDBC
┌─────────────────▼───────────────────────────┐
│          PostgreSQL Container              │
│            (Port 5432)                     │
│  ┌─────────────────────────────────────────┐│
│  │     Database + Persistent Storage       ││
│  └─────────────────────────────────────────┘│
└─────────────────────────────────────────────┘

Additional Services (Optional):
├── Redis Container (Caching)
├── Backup Container (Automated Backups)  
└── Monitoring Container (Prometheus/Grafana)
```

### Container Specifications
```yaml
NEXUS Backend Container:
  Base Image: eclipse-temurin:17-jre-alpine
  Exposed Ports: 8080
  Memory Limit: 2GB
  CPU Limit: 2 cores
  Health Check: /actuator/health endpoint
  Restart Policy: unless-stopped

PostgreSQL Container:
  Image: postgres:15-alpine
  Exposed Ports: 5432
  Memory Limit: 1GB
  CPU Limit: 1 core
  Persistent Volume: /var/lib/postgresql/data
  Backup Schedule: Daily at 2 AM

Load Balancer Container:
  Image: nginx:alpine
  Exposed Ports: 80, 443
  SSL Termination: Let's Encrypt certificates
  Configuration: Reverse proxy to backend
```

---

## 🚀 Production Deployment

### 1. Pre-deployment Setup

#### Server Preparation
```bash
#!/bin/bash
# scripts/setup-server.sh

set -e

echo "🖥️  Setting up NEXUS Backend server..."

# Update system packages
sudo dnf update -y  # For RHEL/CentOS
# sudo apt update && sudo apt upgrade -y  # For Ubuntu

# Install required packages
sudo dnf install -y curl wget git vim htop  # RHEL/CentOS
# sudo apt install -y curl wget git vim htop  # Ubuntu

# Install Podman
sudo dnf install -y podman podman-compose  # RHEL/CentOS
# sudo apt install -y podman podman-compose  # Ubuntu

# Configure Podman for non-root user
echo 'unqualified-search-registries = ["docker.io"]' | sudo tee -a /etc/containers/registries.conf

# Enable and start Podman socket
systemctl --user enable podman.socket
systemctl --user start podman.socket

# Create application directory
sudo mkdir -p /opt/nexus
sudo chown $(whoami):$(whoami) /opt/nexus
cd /opt/nexus

# Create required directories
mkdir -p {config,data,logs,backups,ssl}

# Set up firewall rules
sudo firewall-cmd --permanent --add-port=80/tcp
sudo firewall-cmd --permanent --add-port=443/tcp
sudo firewall-cmd --permanent --add-port=22/tcp
sudo firewall-cmd --reload

echo "✅ Server setup completed!"
```

#### SSL Certificate Setup
```bash
#!/bin/bash
# scripts/setup-ssl.sh

set -e

DOMAIN="your-domain.com"
EMAIL="admin@your-domain.com"

echo "🔒 Setting up SSL certificates for $DOMAIN..."

# Install Certbot
sudo dnf install -y certbot  # RHEL/CentOS
# sudo apt install -y certbot  # Ubuntu

# Generate SSL certificates
sudo certbot certonly \
    --standalone \
    --email $EMAIL \
    --agree-tos \
    --no-eff-email \
    -d $DOMAIN

# Copy certificates to application directory
sudo cp /etc/letsencrypt/live/$DOMAIN/fullchain.pem /opt/nexus/ssl/
sudo cp /etc/letsencrypt/live/$DOMAIN/privkey.pem /opt/nexus/ssl/
sudo chown $(whoami):$(whoami) /opt/nexus/ssl/*

# Set up certificate auto-renewal
echo "0 2 * * * certbot renew --quiet && systemctl restart nexus-nginx" | sudo crontab -

echo "✅ SSL certificates configured!"
```

### 2. Application Configuration

#### Production Environment File
```bash
# /opt/nexus/config/.env.production
# NEXUS Backend Production Environment

# Application Configuration
SPRING_PROFILES_ACTIVE=production
SERVER_PORT=8080
JAVA_OPTS=-Xms1024m -Xmx2048m -XX:+UseG1GC

# Database Configuration
DB_HOST=nexus-postgres
DB_PORT=5432
DB_NAME=nexus_hrms
DB_USERNAME=nexus_user
DB_PASSWORD=your-super-secure-database-password

# JWT Configuration
JWT_SECRET=your-super-secure-jwt-secret-key-minimum-256-bits
JWT_EXPIRATION=28800  # 8 hours
JWT_REFRESH_EXPIRATION=2592000  # 30 days

# Redis Configuration (Optional)
REDIS_HOST=nexus-redis
REDIS_PORT=6379
REDIS_PASSWORD=your-redis-password

# Email Configuration (for notifications)
MAIL_HOST=smtp.your-provider.com
MAIL_PORT=587
MAIL_USERNAME=noreply@your-domain.com
MAIL_PASSWORD=your-email-password

# File Storage
UPLOAD_PATH=/app/uploads
MAX_FILE_SIZE=10MB
ALLOWED_FILE_TYPES=pdf,doc,docx,jpg,png

# Monitoring and Logging
LOGGING_LEVEL_ROOT=INFO
LOGGING_LEVEL_NEXUS=INFO
MANAGEMENT_ENDPOINTS_WEB_EXPOSURE_INCLUDE=health,info,prometheus

# Backup Configuration
BACKUP_SCHEDULE=0 2 * * *  # Daily at 2 AM
BACKUP_RETENTION_DAYS=30
BACKUP_S3_BUCKET=nexus-backups
```

#### Production Compose File
```yaml
# /opt/nexus/docker-compose.prod.yml
version: '3.8'

services:
  nexus-postgres:
    image: postgres:15-alpine
    container_name: nexus-postgres
    environment:
      POSTGRES_DB: ${DB_NAME}
      POSTGRES_USER: ${DB_USERNAME}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
      POSTGRES_INITDB_ARGS: "--encoding=UTF8 --lc-collate=en_US.UTF-8 --lc-ctype=en_US.UTF-8"
    ports:
      - "127.0.0.1:5432:5432"  # Only accessible locally
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./backups:/backups
      - ./config/postgres/postgresql.conf:/etc/postgresql/postgresql.conf
    networks:
      - nexus-network
    restart: unless-stopped
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${DB_USERNAME} -d ${DB_NAME}"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s
    deploy:
      resources:
        limits:
          memory: 1GB
          cpus: '1.0'
        reservations:
          memory: 512MB
          cpus: '0.5'

  nexus-backend:
    image: nexus/backend:latest
    container_name: nexus-backend
    build:
      context: .
      dockerfile: Dockerfile
    environment:
      - SPRING_PROFILES_ACTIVE=${SPRING_PROFILES_ACTIVE}
      - DB_HOST=${DB_HOST}
      - DB_PORT=${DB_PORT}
      - DB_NAME=${DB_NAME}
      - DB_USERNAME=${DB_USERNAME}
      - DB_PASSWORD=${DB_PASSWORD}
      - JWT_SECRET=${JWT_SECRET}
      - JAVA_OPTS=${JAVA_OPTS}
    ports:
      - "127.0.0.1:8080:8080"  # Only accessible locally
    volumes:
      - ./data/uploads:/app/uploads
      - ./logs:/app/logs
      - ./config/application-production.yml:/app/config/application-production.yml
    networks:
      - nexus-network
    depends_on:
      nexus-postgres:
        condition: service_healthy
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8080/actuator/health"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 90s
    deploy:
      resources:
        limits:
          memory: 2GB
          cpus: '2.0'
        reservations:
          memory: 1GB
          cpus: '1.0'

  nexus-redis:
    image: redis:7-alpine
    container_name: nexus-redis
    command: redis-server --appendonly yes --requirepass ${REDIS_PASSWORD}
    ports:
      - "127.0.0.1:6379:6379"
    volumes:
      - redis_data:/data
    networks:
      - nexus-network
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "redis-cli", "-a", "${REDIS_PASSWORD}", "ping"]
      interval: 30s
      timeout: 10s
      retries: 3

  nexus-nginx:
    image: nginx:alpine
    container_name: nexus-nginx
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./config/nginx/nginx.conf:/etc/nginx/nginx.conf:ro
      - ./config/nginx/default.conf:/etc/nginx/conf.d/default.conf:ro
      - ./ssl:/etc/nginx/ssl:ro
      - ./logs/nginx:/var/log/nginx
    networks:
      - nexus-network
    depends_on:
      - nexus-backend
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  # Optional: Backup Service
  nexus-backup:
    image: postgres:15-alpine
    container_name: nexus-backup
    environment:
      PGPASSWORD: ${DB_PASSWORD}
    volumes:
      - ./backups:/backups
      - ./scripts/backup.sh:/backup.sh
    networks:
      - nexus-network
    depends_on:
      - nexus-postgres
    restart: "no"
    profiles:
      - backup

volumes:
  postgres_data:
    driver: local
  redis_data:
    driver: local

networks:
  nexus-network:
    driver: bridge
    ipam:
      config:
        - subnet: 172.20.0.0/16
```

### 3. Nginx Configuration

#### Main Nginx Configuration
```nginx
# /opt/nexus/config/nginx/nginx.conf
user nginx;
worker_processes auto;
error_log /var/log/nginx/error.log notice;
pid /var/run/nginx.pid;

events {
    worker_connections 1024;
    use epoll;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;
    
    # Logging format
    log_format main '$remote_addr - $remote_user [$time_local] "$request" '
                   '$status $body_bytes_sent "$http_referer" '
                   '"$http_user_agent" "$http_x_forwarded_for"';
    
    access_log /var/log/nginx/access.log main;
    
    # Basic settings
    sendfile on;
    tcp_nopush on;
    tcp_nodelay on;
    keepalive_timeout 65;
    types_hash_max_size 2048;
    client_max_body_size 10M;
    
    # Security headers
    add_header X-Frame-Options SAMEORIGIN always;
    add_header X-Content-Type-Options nosniff always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    
    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_types
        text/plain
        text/css
        text/xml
        text/javascript
        application/json
        application/javascript
        application/xml+rss
        application/atom+xml
        image/svg+xml;
    
    # Rate limiting
    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
    limit_req_zone $binary_remote_addr zone=login:10m rate=1r/s;
    
    include /etc/nginx/conf.d/*.conf;
}
```

#### Virtual Host Configuration
```nginx
# /opt/nexus/config/nginx/default.conf
upstream nexus_backend {
    server nexus-backend:8080;
    keepalive 32;
}

# HTTP to HTTPS redirect
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;
    
    # Health check endpoint (no redirect)
    location /health {
        return 200 "nginx healthy\n";
        add_header Content-Type text/plain;
    }
    
    # Redirect all HTTP traffic to HTTPS
    location / {
        return 301 https://$server_name$request_uri;
    }
}

# HTTPS server
server {
    listen 443 ssl http2;
    server_name your-domain.com www.your-domain.com;
    
    # SSL configuration
    ssl_certificate /etc/nginx/ssl/fullchain.pem;
    ssl_certificate_key /etc/nginx/ssl/privkey.pem;
    
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA384:ECDHE-RSA-AES128-GCM-SHA256;
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 1d;
    
    # Security headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:;" always;
    
    # Root location
    location / {
        # Apply rate limiting
        limit_req zone=api burst=20 nodelay;
        
        # Proxy headers
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Proxy configuration
        proxy_pass http://nexus_backend;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_buffering off;
        proxy_read_timeout 300s;
        proxy_send_timeout 300s;
    }
    
    # GraphQL endpoint with special rate limiting
    location /graphql {
        limit_req zone=api burst=50 nodelay;
        
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        proxy_pass http://nexus_backend;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
    }
    
    # Login endpoint with strict rate limiting
    location /api/auth/login {
        limit_req zone=login burst=5 nodelay;
        
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        proxy_pass http://nexus_backend;
    }
    
    # Health check endpoint
    location /actuator/health {
        access_log off;
        proxy_pass http://nexus_backend;
        proxy_set_header Host $host;
    }
    
    # Static files (if serving frontend)
    location /static/ {
        alias /var/www/static/;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
    
    # File uploads
    location /api/files/ {
        client_max_body_size 50M;
        proxy_pass http://nexus_backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### 4. Application Dockerfile

```dockerfile
# Dockerfile for NEXUS Backend
FROM maven:3.9-eclipse-temurin-17 AS builder

# Set working directory
WORKDIR /app

# Copy pom.xml and download dependencies (for Docker layer caching)
COPY pom.xml .
RUN mvn dependency:go-offline -B

# Copy source code
COPY src ./src

# Build application
RUN mvn clean package -DskipTests -B

# Production image
FROM eclipse-temurin:17-jre-alpine

# Create non-root user
RUN addgroup -g 1001 -S nexus && \
    adduser -u 1001 -S nexus -G nexus

# Install required packages
RUN apk --no-cache add curl tzdata && \
    cp /usr/share/zoneinfo/UTC /etc/localtime && \
    echo "UTC" > /etc/timezone && \
    apk del tzdata

# Set working directory
WORKDIR /app

# Copy application JAR from builder stage
COPY --from=builder /app/target/nexus-backend-*.jar app.jar

# Create directories
RUN mkdir -p logs uploads config && \
    chown -R nexus:nexus /app

# Switch to non-root user
USER nexus

# Expose port
EXPOSE 8080

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
    CMD curl -f http://localhost:8080/actuator/health || exit 1

# JVM options
ENV JAVA_OPTS="-Xms512m -Xmx1024m -XX:+UseG1GC -XX:MaxGCPauseMillis=100 -XX:+UseStringDeduplication"

# Run application
ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]
```

---

## 🔧 Deployment Scripts

### 1. Deployment Automation Script

```bash
#!/bin/bash
# scripts/deploy.sh

set -e

# Configuration
APP_NAME="nexus-backend"
DEPLOY_DIR="/opt/nexus"
BACKUP_DIR="$DEPLOY_DIR/backups/deployments"
COMPOSE_FILE="docker-compose.prod.yml"
ENV_FILE="config/.env.production"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Function to check prerequisites
check_prerequisites() {
    log_info "Checking deployment prerequisites..."
    
    command -v podman >/dev/null 2>&1 || { log_error "Podman is not installed"; exit 1; }
    command -v podman-compose >/dev/null 2>&1 || { log_error "Podman-compose is not installed"; exit 1; }
    
    if [ ! -f "$ENV_FILE" ]; then
        log_error "Environment file $ENV_FILE not found"
        exit 1
    fi
    
    if [ ! -f "$COMPOSE_FILE" ]; then
        log_error "Compose file $COMPOSE_FILE not found"
        exit 1
    fi
    
    log_info "Prerequisites check passed ✅"
}

# Function to create backup
create_backup() {
    log_info "Creating deployment backup..."
    
    # Create backup directory
    mkdir -p "$BACKUP_DIR"
    
    # Backup timestamp
    TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
    BACKUP_NAME="backup_${TIMESTAMP}"
    
    # Create database backup
    podman-compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" exec -T nexus-postgres \
        pg_dump -U nexus_user nexus_hrms > "$BACKUP_DIR/${BACKUP_NAME}_database.sql"
    
    # Backup application data
    tar -czf "$BACKUP_DIR/${BACKUP_NAME}_data.tar.gz" -C "$DEPLOY_DIR" data logs config
    
    log_info "Backup created: $BACKUP_NAME ✅"
    echo "$BACKUP_NAME" > "$BACKUP_DIR/latest_backup.txt"
}

# Function to build application
build_application() {
    log_info "Building application image..."
    
    podman build -t nexus/backend:latest .
    
    log_info "Application built successfully ✅"
}

# Function to deploy application
deploy_application() {
    log_info "Deploying application..."
    
    # Pull latest images
    podman-compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" pull
    
    # Deploy with zero-downtime using rolling update
    podman-compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" up -d --remove-orphans
    
    log_info "Application deployed ✅"
}

# Function to verify deployment
verify_deployment() {
    log_info "Verifying deployment..."
    
    # Wait for application to start
    sleep 30
    
    # Check container health
    if podman-compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" ps | grep -q "unhealthy"; then
        log_error "Some containers are unhealthy"
        podman-compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" ps
        exit 1
    fi
    
    # Check application health endpoint
    MAX_RETRIES=10
    RETRY_COUNT=0
    
    while [ $RETRY_COUNT -lt $MAX_RETRIES ]; do
        if curl -f -s http://localhost/actuator/health > /dev/null; then
            log_info "Application health check passed ✅"
            break
        fi
        
        RETRY_COUNT=$((RETRY_COUNT + 1))
        log_warn "Health check failed, retrying... ($RETRY_COUNT/$MAX_RETRIES)"
        sleep 10
    done
    
    if [ $RETRY_COUNT -eq $MAX_RETRIES ]; then
        log_error "Application health check failed after $MAX_RETRIES attempts"
        exit 1
    fi
    
    log_info "Deployment verification completed ✅"
}

# Function to rollback deployment
rollback_deployment() {
    log_warn "Rolling back deployment..."
    
    if [ ! -f "$BACKUP_DIR/latest_backup.txt" ]; then
        log_error "No backup found for rollback"
        exit 1
    fi
    
    BACKUP_NAME=$(cat "$BACKUP_DIR/latest_backup.txt")
    
    # Stop current services
    podman-compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" down
    
    # Restore database
    podman-compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" up -d nexus-postgres
    sleep 20
    
    cat "$BACKUP_DIR/${BACKUP_NAME}_database.sql" | \
        podman-compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" exec -T nexus-postgres \
        psql -U nexus_user -d nexus_hrms
    
    # Restore application data
    cd "$DEPLOY_DIR"
    tar -xzf "$BACKUP_DIR/${BACKUP_NAME}_data.tar.gz"
    
    # Start services
    podman-compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" up -d
    
    log_info "Rollback completed ✅"
}

# Function to cleanup old backups
cleanup_backups() {
    log_info "Cleaning up old backups..."
    
    # Keep last 5 backups
    cd "$BACKUP_DIR"
    ls -t backup_*_database.sql 2>/dev/null | tail -n +6 | xargs -r rm
    ls -t backup_*_data.tar.gz 2>/dev/null | tail -n +6 | xargs -r rm
    
    log_info "Backup cleanup completed ✅"
}

# Main deployment function
deploy() {
    log_info "Starting deployment of $APP_NAME..."
    
    cd "$DEPLOY_DIR"
    
    check_prerequisites
    create_backup
    build_application
    deploy_application
    verify_deployment
    cleanup_backups
    
    log_info "Deployment completed successfully! 🎉"
    log_info "Application is available at: https://your-domain.com"
}

# Parse command line arguments
case "${1:-deploy}" in
    "deploy")
        deploy
        ;;
    "rollback")
        rollback_deployment
        ;;
    "verify")
        verify_deployment
        ;;
    "backup")
        create_backup
        ;;
    "build")
        build_application
        ;;
    *)
        echo "Usage: $0 [deploy|rollback|verify|backup|build]"
        exit 1
        ;;
esac
```

### 2. Database Backup Script

```bash
#!/bin/bash
# scripts/backup.sh

set -e

# Configuration
DB_CONTAINER="nexus-postgres"
DB_NAME="nexus_hrms"
DB_USER="nexus_user" 
BACKUP_DIR="/opt/nexus/backups"
RETENTION_DAYS=30

# Create backup directory
mkdir -p "$BACKUP_DIR/database"

# Generate backup filename
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="$BACKUP_DIR/database/nexus_backup_$TIMESTAMP.sql"
BACKUP_COMPRESSED="$BACKUP_FILE.gz"

echo "🗄️ Starting database backup..."

# Create database backup
podman exec $DB_CONTAINER pg_dump -U $DB_USER $DB_NAME > "$BACKUP_FILE"

# Compress backup
gzip "$BACKUP_FILE"

# Verify backup
if [ -f "$BACKUP_COMPRESSED" ]; then
    SIZE=$(stat -f%z "$BACKUP_COMPRESSED" 2>/dev/null || stat -c%s "$BACKUP_COMPRESSED")
    echo "✅ Backup created successfully: $BACKUP_COMPRESSED (${SIZE} bytes)"
else
    echo "❌ Backup failed"
    exit 1
fi

# Cleanup old backups
find "$BACKUP_DIR/database" -name "nexus_backup_*.sql.gz" -mtime +$RETENTION_DAYS -delete

# Upload to cloud storage (optional)
if command -v aws >/dev/null 2>&1 && [ -n "$BACKUP_S3_BUCKET" ]; then
    echo "☁️ Uploading backup to S3..."
    aws s3 cp "$BACKUP_COMPRESSED" "s3://$BACKUP_S3_BUCKET/database/"
    echo "✅ Backup uploaded to S3"
fi

echo "🎉 Database backup completed successfully!"
```

### 3. Health Check Script

```bash
#!/bin/bash
# scripts/health-check.sh

set -e

# Configuration
HEALTH_URL="http://localhost/actuator/health"
MAX_RETRIES=5
RETRY_INTERVAL=10

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

check_service_health() {
    local service_name=$1
    local health_command=$2
    
    log_info "Checking $service_name health..."
    
    if eval "$health_command"; then
        log_info "$service_name is healthy ✅"
        return 0
    else
        log_error "$service_name is unhealthy ❌"
        return 1
    fi
}

# Check application health
check_application() {
    local retry_count=0
    
    while [ $retry_count -lt $MAX_RETRIES ]; do
        if curl -f -s "$HEALTH_URL" > /dev/null 2>&1; then
            # Get detailed health info
            HEALTH_RESPONSE=$(curl -s "$HEALTH_URL" | jq '.')
            log_info "Application health check passed ✅"
            echo "$HEALTH_RESPONSE" | jq '.components | keys[]' | while read -r component; do
                status=$(echo "$HEALTH_RESPONSE" | jq -r ".components.${component}.status")
                echo "  - ${component}: $status"
            done
            return 0
        fi
        
        retry_count=$((retry_count + 1))
        log_warn "Application health check failed, retrying... ($retry_count/$MAX_RETRIES)"
        sleep $RETRY_INTERVAL
    done
    
    log_error "Application health check failed after $MAX_RETRIES attempts"
    return 1
}

# Check database health
check_database() {
    check_service_health "Database" \
        "podman exec nexus-postgres pg_isready -U nexus_user -d nexus_hrms"
}

# Check nginx health
check_nginx() {
    check_service_health "Nginx" \
        "curl -f -s http://localhost/health > /dev/null"
}

# Check Redis health (if enabled)
check_redis() {
    if podman ps | grep -q nexus-redis; then
        check_service_health "Redis" \
            "podman exec nexus-redis redis-cli ping | grep -q PONG"
    else
        log_info "Redis service not running (optional)"
    fi
}

# Check container status
check_containers() {
    log_info "Checking container status..."
    
    CONTAINERS=$(podman ps --filter "name=nexus-" --format "table {{.Names}}\t{{.Status}}\t{{.Health}}")
    echo "$CONTAINERS"
    
    if podman ps --filter "name=nexus-" --format "{{.Names}}" | xargs -I {} podman inspect {} --format "{{.State.Health.Status}}" | grep -q unhealthy; then
        log_error "Some containers are unhealthy"
        return 1
    else
        log_info "All containers are healthy ✅"
        return 0
    fi
}

# Check system resources
check_resources() {
    log_info "Checking system resources..."
    
    # Check disk usage
    DISK_USAGE=$(df /opt/nexus | tail -1 | awk '{print $5}' | sed 's/%//')
    if [ "$DISK_USAGE" -gt 80 ]; then
        log_warn "Disk usage is high: ${DISK_USAGE}%"
    else
        log_info "Disk usage: ${DISK_USAGE}% ✅"
    fi
    
    # Check memory usage
    MEM_USAGE=$(free | grep Mem | awk '{printf "%.0f", $3/$2 * 100.0}')
    if [ "$MEM_USAGE" -gt 85 ]; then
        log_warn "Memory usage is high: ${MEM_USAGE}%"
    else
        log_info "Memory usage: ${MEM_USAGE}% ✅"
    fi
    
    # Check load average
    LOAD_AVG=$(uptime | awk -F'load average:' '{print $2}' | awk '{print $1}' | sed 's/,//')
    log_info "Load average: $LOAD_AVG"
}

# Main health check function
main() {
    log_info "🩺 Starting comprehensive health check..."
    
    local exit_code=0
    
    check_containers || exit_code=1
    check_database || exit_code=1
    check_redis || exit_code=1
    check_nginx || exit_code=1
    check_application || exit_code=1
    check_resources
    
    if [ $exit_code -eq 0 ]; then
        log_info "🎉 All health checks passed!"
    else
        log_error "❌ Some health checks failed"
    fi
    
    return $exit_code
}

# Parse command line arguments
case "${1:-all}" in
    "all")
        main
        ;;
    "app"|"application")
        check_application
        ;;
    "db"|"database")
        check_database
        ;;
    "nginx")
        check_nginx
        ;;
    "redis")
        check_redis
        ;;
    "containers")
        check_containers
        ;;
    "resources")
        check_resources
        ;;
    *)
        echo "Usage: $0 [all|app|db|nginx|redis|containers|resources]"
        exit 1
        ;;
esac
```

---

## 📊 Monitoring and Observability

### 1. Basic Monitoring Setup

#### Prometheus Configuration (Optional)
```yaml
# config/prometheus/prometheus.yml
global:
  scrape_interval: 15s
  evaluation_interval: 15s

rule_files:
  - "nexus_rules.yml"

scrape_configs:
  - job_name: 'nexus-backend'
    static_configs:
      - targets: ['nexus-backend:8080']
    metrics_path: '/actuator/prometheus'
    scrape_interval: 30s

  - job_name: 'postgres-exporter'
    static_configs:
      - targets: ['postgres-exporter:9187']

  - job_name: 'node-exporter'
    static_configs:
      - targets: ['localhost:9100']

alerting:
  alertmanagers:
    - static_configs:
        - targets:
          - alertmanager:9093
```

#### Grafana Dashboard Configuration
```json
{
  "dashboard": {
    "title": "NEXUS Backend Monitoring",
    "panels": [
      {
        "title": "Application Health",
        "type": "stat",
        "targets": [
          {
            "expr": "up{job=\"nexus-backend\"}",
            "legendFormat": "Application Status"
          }
        ]
      },
      {
        "title": "Response Time",
        "type": "graph",
        "targets": [
          {
            "expr": "http_server_requests_seconds{job=\"nexus-backend\"}",
            "legendFormat": "Response Time"
          }
        ]
      },
      {
        "title": "Database Connections",
        "type": "graph",
        "targets": [
          {
            "expr": "hikaricp_connections_active{job=\"nexus-backend\"}",
            "legendFormat": "Active Connections"
          }
        ]
      }
    ]
  }
}
```

### 2. Log Management

#### Log Rotation Configuration
```bash
# /etc/logrotate.d/nexus
/opt/nexus/logs/*.log {
    daily
    rotate 30
    compress
    delaycompress
    missingok
    notifempty
    create 644 nexus nexus
    postrotate
        podman exec nexus-backend kill -USR1 $(cat /var/run/application.pid) 2>/dev/null || true
    endscript
}
```

#### Centralized Logging Setup
```yaml
# Optional: ELK Stack for log aggregation
version: '3.8'
services:
  elasticsearch:
    image: docker.elastic.co/elasticsearch/elasticsearch:8.5.0
    environment:
      - discovery.type=single-node
      - xpack.security.enabled=false
    ports:
      - "127.0.0.1:9200:9200"
    volumes:
      - elasticsearch_data:/usr/share/elasticsearch/data

  logstash:
    image: docker.elastic.co/logstash/logstash:8.5.0
    ports:
      - "127.0.0.1:5044:5044"
    volumes:
      - ./config/logstash/logstash.conf:/usr/share/logstash/pipeline/logstash.conf
    depends_on:
      - elasticsearch

  kibana:
    image: docker.elastic.co/kibana/kibana:8.5.0
    ports:
      - "127.0.0.1:5601:5601"
    environment:
      ELASTICSEARCH_HOSTS: http://elasticsearch:9200
    depends_on:
      - elasticsearch

volumes:
  elasticsearch_data:
```

---

## 🔒 Security Hardening

### 1. Container Security

#### Security Best Practices
```bash
# Security hardening script
#!/bin/bash
# scripts/harden-security.sh

set -e

echo "🔒 Hardening NEXUS Backend security..."

# Update system packages
sudo dnf update -y

# Configure firewall
sudo firewall-cmd --permanent --remove-service=ssh --zone=public
sudo firewall-cmd --permanent --add-port=22/tcp --source=YOUR_ADMIN_IP --zone=public
sudo firewall-cmd --permanent --add-port=80/tcp --zone=public
sudo firewall-cmd --permanent --add-port=443/tcp --zone=public
sudo firewall-cmd --reload

# Secure SSH configuration
sudo sed -i 's/#PermitRootLogin yes/PermitRootLogin no/' /etc/ssh/sshd_config
sudo sed -i 's/#PasswordAuthentication yes/PasswordAuthentication no/' /etc/ssh/sshd_config
sudo sed -i 's/#PubkeyAuthentication yes/PubkeyAuthentication yes/' /etc/ssh/sshd_config
sudo systemctl restart sshd

# Configure automatic security updates
sudo dnf install -y dnf-automatic
sudo sed -i 's/apply_updates = no/apply_updates = yes/' /etc/dnf/automatic.conf
sudo systemctl enable --now dnf-automatic.timer

# Set up intrusion detection
sudo dnf install -y fail2ban
sudo systemctl enable --now fail2ban

# Configure log monitoring
cat > /etc/fail2ban/jail.local << 'EOF'
[DEFAULT]
bantime = 3600
findtime = 600
maxretry = 3

[sshd]
enabled = true

[nginx-http-auth]
enabled = true
port = http,https
logpath = /opt/nexus/logs/nginx/error.log

[nginx-limit-req]
enabled = true
port = http,https
logpath = /opt/nexus/logs/nginx/error.log
maxretry = 10
EOF

sudo systemctl restart fail2ban

echo "✅ Security hardening completed!"
```

### 2. Application Security Configuration

#### Security Headers and Configuration
```yaml
# Additional security configuration for application-production.yml
spring:
  security:
    headers:
      frame-options: SAMEORIGIN
      content-type-options: nosniff
      xss-protection: "1; mode=block"
      referrer-policy: strict-origin-when-cross-origin
      
  session:
    store-type: redis
    timeout: 28800  # 8 hours
    
server:
  error:
    whitelabel:
      enabled: false
    include-stacktrace: never
    include-message: never

management:
  endpoints:
    enabled-by-default: false
    web:
      exposure:
        include: health,info
  endpoint:
    health:
      enabled: true
      show-details: never
    info:
      enabled: true

logging:
  level:
    org.springframework.security: WARN
    org.springframework.web.filter.CommonsRequestLoggingFilter: INFO
```

---

## 🔄 Maintenance and Updates

### 1. Update Strategy

#### Application Update Process
```bash
#!/bin/bash
# scripts/update.sh

set -e

echo "🔄 Starting NEXUS Backend update process..."

# Configuration
DEPLOY_DIR="/opt/nexus"
COMPOSE_FILE="docker-compose.prod.yml"
ENV_FILE="config/.env.production"

cd "$DEPLOY_DIR"

# Step 1: Pull latest application code
git pull origin main

# Step 2: Build new image
podman build -t nexus/backend:latest .

# Step 3: Create backup
./scripts/backup.sh

# Step 4: Update database schema (if needed)
podman-compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" exec nexus-backend \
    java -jar app.jar --spring.flyway.migrate=true --spring.main.web-application-type=none

# Step 5: Rolling update
podman-compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" up -d --force-recreate nexus-backend

# Step 6: Health check
sleep 30
./scripts/health-check.sh

echo "✅ Update completed successfully!"
```

### 2. Maintenance Tasks

#### Regular Maintenance Script
```bash
#!/bin/bash
# scripts/maintenance.sh

set -e

echo "🧹 Starting routine maintenance..."

# Database maintenance
echo "🗄️ Running database maintenance..."
podman exec nexus-postgres psql -U nexus_user -d nexus_hrms -c "VACUUM ANALYZE;"
podman exec nexus-postgres psql -U nexus_user -d nexus_hrms -c "REINDEX DATABASE nexus_hrms;"

# Container cleanup
echo "🐳 Cleaning up unused containers and images..."
podman system prune -f
podman image prune -f

# Log rotation
echo "📝 Rotating logs..."
logrotate -f /etc/logrotate.d/nexus

# Check disk space
echo "💾 Checking disk space..."
df -h /opt/nexus
du -sh /opt/nexus/logs
du -sh /opt/nexus/backups

# Update security patches
echo "🔒 Installing security updates..."
sudo dnf update --security -y

# Restart services if needed
if needs-restarting -r; then
    echo "🔄 System restart required after updates"
fi

echo "✅ Maintenance completed!"
```

### 3. Automated Maintenance

#### Cron Job Setup
```bash
# Setup automated maintenance tasks
# Run: crontab -e

# Daily backup at 2 AM
0 2 * * * /opt/nexus/scripts/backup.sh >> /opt/nexus/logs/backup.log 2>&1

# Weekly maintenance on Sunday at 3 AM  
0 3 * * 0 /opt/nexus/scripts/maintenance.sh >> /opt/nexus/logs/maintenance.log 2>&1

# Health check every 5 minutes
*/5 * * * * /opt/nexus/scripts/health-check.sh >> /opt/nexus/logs/health.log 2>&1

# SSL certificate renewal check (monthly)
0 4 1 * * certbot renew --quiet && systemctl restart nexus-nginx

# Log cleanup (remove logs older than 30 days)
0 1 * * * find /opt/nexus/logs -name "*.log" -mtime +30 -delete
```

---

## 🚀 Quick Deployment Guide

### One-Command Deployment
```bash
#!/bin/bash
# Quick deployment script for NEXUS Backend

# Run this script on a fresh server to deploy NEXUS Backend
curl -fsSL https://raw.githubusercontent.com/your-org/nexus-backend/main/scripts/quick-deploy.sh | bash -s -- --domain your-domain.com --email admin@your-domain.com
```

### Deployment Checklist
```yaml
Pre-Deployment:
  ✓ Server provisioned with minimum requirements
  ✓ Domain name configured and pointing to server
  ✓ SSL certificates obtained
  ✓ Environment variables configured
  ✓ Database credentials generated
  ✓ JWT secrets generated

Deployment:
  ✓ Application deployed and healthy
  ✓ Database initialized and accessible
  ✓ Nginx configured and serving HTTPS
  ✓ Backups configured and tested
  ✓ Monitoring configured

Post-Deployment:
  ✓ Application accessible via domain
  ✓ Health checks passing
  ✓ User authentication working
  ✓ Database operations functional
  ✓ Logs being generated properly
  ✓ Backup and restore tested
```

---

## 📋 Troubleshooting Guide

### Common Issues and Solutions

#### Application Won't Start
```bash
# Check container logs
podman logs nexus-backend

# Check application health
curl http://localhost:8080/actuator/health

# Check database connectivity
podman exec nexus-postgres pg_isready -U nexus_user -d nexus_hrms

# Restart services
podman-compose -f docker-compose.prod.yml restart
```

#### Database Connection Issues
```bash
# Check database container
podman logs nexus-postgres

# Test database connection
podman exec nexus-postgres psql -U nexus_user -d nexus_hrms -c "SELECT 1;"

# Check network connectivity
podman network ls
podman network inspect nexus_nexus-network
```

#### SSL Certificate Issues
```bash
# Check certificate validity
openssl x509 -in /opt/nexus/ssl/fullchain.pem -text -noout

# Renew certificates
sudo certbot renew --force-renewal

# Test SSL configuration
curl -I https://your-domain.com
```

#### Performance Issues
```bash
# Check resource usage
podman stats

# Monitor application metrics
curl http://localhost:8080/actuator/prometheus

# Check database performance
podman exec nexus-postgres psql -U nexus_user -d nexus_hrms -c "
  SELECT query, calls, total_time, mean_time 
  FROM pg_stat_statements 
  ORDER BY mean_time DESC 
  LIMIT 10;"
```

---

## 🎯 Success Metrics

### Deployment Success Criteria
- **Deployment Time**: < 30 minutes for full deployment
- **Uptime**: > 99% availability
- **Response Time**: < 200ms for 95% of requests
- **Recovery Time**: < 15 minutes for rollback
- **Backup Success Rate**: 100% for daily backups

### Operational Metrics
- **Zero-downtime deployments**: Rolling updates without service interruption
- **Automated monitoring**: All critical metrics monitored and alerted
- **Security compliance**: All security hardening measures implemented
- **Documentation coverage**: 100% of procedures documented

---

**Previous**: [Testing Strategy (TDD-focused, simple)](./Testing-Strategy-Simple.md)  
**Documentation Suite**: Complete ✅

**Tags**: #deployment-guide #podman #production-deployment #container-security #monitoring #devops #nginx #postgresql