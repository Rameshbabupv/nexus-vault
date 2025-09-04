# NEXUS Backend V2 - Deployment Guide

> **Document**: Deployment and DevOps Guide  
> **Version**: 2.0.0  
> **Last Updated**: 2025-01-04  
> **Status**: Draft

## 🚀 Deployment Overview

### Deployment Architecture

```mermaid
graph TB
    subgraph "Production Environment"
        LB[Load Balancer]
        subgraph "Application Tier"
            APP1[App Instance 1]
            APP2[App Instance 2]
            APP3[App Instance 3]
        end
        subgraph "Data Tier"
            PG[(PostgreSQL Primary)]
            PGR[(PostgreSQL Replica)]
            REDIS[(Redis Cluster)]
        end
        subgraph "Monitoring"
            PROM[Prometheus]
            GRAF[Grafana]
            ELK[ELK Stack]
        end
    end
    
    LB --> APP1
    LB --> APP2
    LB --> APP3
    APP1 --> PG
    APP2 --> PG
    APP3 --> PG
    PG --> PGR
    APP1 --> REDIS
    APP2 --> REDIS
    APP3 --> REDIS
    APP1 --> PROM
    APP2 --> PROM
    APP3 --> PROM
```

## 📦 Build Pipeline

### Multi-Stage Docker Build

```dockerfile
# Dockerfile
# Stage 1: Build
FROM maven:3.9-eclipse-temurin-17-alpine AS builder
WORKDIR /app

# Cache dependencies
COPY pom.xml .
RUN mvn dependency:go-offline -B

# Build application
COPY src ./src
RUN mvn clean package -DskipTests -Pproduction

# Stage 2: Runtime
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app

# Security: Create non-root user
RUN addgroup -g 1001 -S nexus && \
    adduser -u 1001 -S nexus -G nexus

# Install health check dependencies
RUN apk add --no-cache curl

# Copy JAR from builder
COPY --from=builder --chown=nexus:nexus /app/target/nexus-backend-*.jar app.jar

# JVM optimization flags
ENV JAVA_OPTS="-XX:+UseG1GC \
    -XX:MaxRAMPercentage=75.0 \
    -XX:+HeapDumpOnOutOfMemoryError \
    -XX:HeapDumpPath=/tmp \
    -Djava.security.egd=file:/dev/./urandom"

# Switch to non-root user
USER nexus

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=60s --retries=3 \
    CMD curl -f http://localhost:8080/actuator/health || exit 1

# Expose port
EXPOSE 8080

# Run application
ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]
```

### Build Script

```bash
#!/bin/bash
# build.sh

set -e

VERSION=${1:-latest}
REGISTRY=${2:-nexus-registry.example.com}
IMAGE_NAME="nexus-backend"

echo "Building NEXUS Backend v${VERSION}"

# Run tests
echo "Running tests..."
mvn clean test

# Build JAR
echo "Building application..."
mvn clean package -DskipTests

# Build Docker image
echo "Building Docker image..."
docker build \
    --build-arg VERSION=${VERSION} \
    -t ${REGISTRY}/${IMAGE_NAME}:${VERSION} \
    -t ${REGISTRY}/${IMAGE_NAME}:latest \
    .

# Run security scan
echo "Running security scan..."
trivy image ${REGISTRY}/${IMAGE_NAME}:${VERSION}

# Push to registry
echo "Pushing to registry..."
docker push ${REGISTRY}/${IMAGE_NAME}:${VERSION}
docker push ${REGISTRY}/${IMAGE_NAME}:latest

echo "Build complete: ${REGISTRY}/${IMAGE_NAME}:${VERSION}"
```

## 🌍 Environment Configuration

### Environment-Specific Configurations

```yaml
# application-production.yml
spring:
  profiles:
    active: production
  
  datasource:
    url: jdbc:postgresql://${DB_HOST}:${DB_PORT}/${DB_NAME}
    username: ${DB_USERNAME}
    password: ${DB_PASSWORD}
    hikari:
      maximum-pool-size: 20
      minimum-idle: 5
      connection-timeout: 30000
      idle-timeout: 600000
      max-lifetime: 1800000
  
  jpa:
    hibernate:
      ddl-auto: validate
    properties:
      hibernate:
        default_schema: public
        jdbc:
          batch_size: 25
        order_inserts: true
        order_updates: true
  
  cache:
    type: redis
    redis:
      time-to-live: 3600000
      cache-null-values: false
  
  redis:
    host: ${REDIS_HOST}
    port: ${REDIS_PORT}
    password: ${REDIS_PASSWORD}
    lettuce:
      pool:
        max-active: 10
        max-idle: 8
        min-idle: 2

management:
  endpoints:
    web:
      exposure:
        include: health,info,metrics,prometheus
  metrics:
    export:
      prometheus:
        enabled: true
    tags:
      application: ${spring.application.name}
      environment: production

logging:
  level:
    root: WARN
    com.systech.nexus: INFO
  pattern:
    console: "%d{ISO8601} [%thread] %-5level %logger{36} - %msg%n"
  file:
    name: /var/log/nexus/application.log
    max-size: 100MB
    max-history: 30
```

### Secret Management

```yaml
# kubernetes/secrets.yaml
apiVersion: v1
kind: Secret
metadata:
  name: nexus-secrets
  namespace: nexus
type: Opaque
data:
  db-password: <base64-encoded-password>
  jwt-secret: <base64-encoded-jwt-secret>
  encryption-key: <base64-encoded-encryption-key>
  redis-password: <base64-encoded-redis-password>
```

## ☸️ Kubernetes Deployment

### Deployment Manifest

```yaml
# kubernetes/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: nexus-backend
  namespace: nexus
  labels:
    app: nexus-backend
    version: v2.0.0
spec:
  replicas: 3
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels:
      app: nexus-backend
  template:
    metadata:
      labels:
        app: nexus-backend
        version: v2.0.0
      annotations:
        prometheus.io/scrape: "true"
        prometheus.io/port: "8080"
        prometheus.io/path: "/actuator/prometheus"
    spec:
      serviceAccountName: nexus-backend
      securityContext:
        runAsNonRoot: true
        runAsUser: 1001
        fsGroup: 1001
      
      initContainers:
      - name: wait-for-db
        image: busybox:1.35
        command: ['sh', '-c', 'until nc -z ${DB_HOST} ${DB_PORT}; do echo waiting for db; sleep 2; done']
        env:
        - name: DB_HOST
          valueFrom:
            configMapKeyRef:
              name: nexus-config
              key: db-host
        - name: DB_PORT
          value: "5432"
      
      containers:
      - name: nexus-backend
        image: nexus-registry.example.com/nexus-backend:2.0.0
        imagePullPolicy: IfNotPresent
        
        ports:
        - containerPort: 8080
          name: http
          protocol: TCP
        
        env:
        - name: SPRING_PROFILES_ACTIVE
          value: "production,kubernetes"
        - name: DB_HOST
          valueFrom:
            configMapKeyRef:
              name: nexus-config
              key: db-host
        - name: DB_NAME
          valueFrom:
            configMapKeyRef:
              name: nexus-config
              key: db-name
        - name: DB_USERNAME
          valueFrom:
            secretKeyRef:
              name: nexus-secrets
              key: db-username
        - name: DB_PASSWORD
          valueFrom:
            secretKeyRef:
              name: nexus-secrets
              key: db-password
        - name: JWT_SECRET
          valueFrom:
            secretKeyRef:
              name: nexus-secrets
              key: jwt-secret
        
        resources:
          requests:
            memory: "512Mi"
            cpu: "250m"
          limits:
            memory: "2Gi"
            cpu: "1000m"
        
        livenessProbe:
          httpGet:
            path: /actuator/health/liveness
            port: 8080
          initialDelaySeconds: 120
          periodSeconds: 30
          timeoutSeconds: 5
          failureThreshold: 3
        
        readinessProbe:
          httpGet:
            path: /actuator/health/readiness
            port: 8080
          initialDelaySeconds: 60
          periodSeconds: 10
          timeoutSeconds: 5
          failureThreshold: 3
        
        volumeMounts:
        - name: config-volume
          mountPath: /app/config
        - name: logs-volume
          mountPath: /var/log/nexus
      
      volumes:
      - name: config-volume
        configMap:
          name: nexus-config
      - name: logs-volume
        emptyDir: {}
```

### Service and Ingress

```yaml
# kubernetes/service.yaml
apiVersion: v1
kind: Service
metadata:
  name: nexus-backend
  namespace: nexus
  labels:
    app: nexus-backend
spec:
  type: ClusterIP
  selector:
    app: nexus-backend
  ports:
  - port: 80
    targetPort: 8080
    protocol: TCP
    name: http

---
# kubernetes/ingress.yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: nexus-backend
  namespace: nexus
  annotations:
    nginx.ingress.kubernetes.io/rewrite-target: /
    nginx.ingress.kubernetes.io/ssl-redirect: "true"
    cert-manager.io/cluster-issuer: letsencrypt-prod
spec:
  ingressClassName: nginx
  tls:
  - hosts:
    - api.nexus.example.com
    secretName: nexus-tls
  rules:
  - host: api.nexus.example.com
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: nexus-backend
            port:
              number: 80
```

### Horizontal Pod Autoscaler

```yaml
# kubernetes/hpa.yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: nexus-backend-hpa
  namespace: nexus
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: nexus-backend
  minReplicas: 3
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
  - type: Resource
    resource:
      name: memory
      target:
        type: Utilization
        averageUtilization: 80
  behavior:
    scaleUp:
      stabilizationWindowSeconds: 60
      policies:
      - type: Percent
        value: 50
        periodSeconds: 60
    scaleDown:
      stabilizationWindowSeconds: 300
      policies:
      - type: Percent
        value: 25
        periodSeconds: 60
```

## 🔄 CI/CD Pipeline

### GitHub Actions Workflow

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    tags:
      - 'v*'

env:
  REGISTRY: ghcr.io
  IMAGE_NAME: ${{ github.repository }}

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    - uses: actions/setup-java@v3
      with:
        java-version: '17'
        distribution: 'temurin'
    
    - name: Run tests
      run: mvn clean verify
    
    - name: Generate test report
      uses: dorny/test-reporter@v1
      if: success() || failure()
      with:
        name: Maven Tests
        path: target/surefire-reports/*.xml
        reporter: java-junit
  
  build-and-push:
    needs: test
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Set up Docker Buildx
      uses: docker/setup-buildx-action@v2
    
    - name: Log in to registry
      uses: docker/login-action@v2
      with:
        registry: ${{ env.REGISTRY }}
        username: ${{ github.actor }}
        password: ${{ secrets.GITHUB_TOKEN }}
    
    - name: Extract metadata
      id: meta
      uses: docker/metadata-action@v4
      with:
        images: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}
        tags: |
          type=ref,event=branch
          type=ref,event=tag
          type=semver,pattern={{version}}
          type=semver,pattern={{major}}.{{minor}}
    
    - name: Build and push
      uses: docker/build-push-action@v4
      with:
        context: .
        push: true
        tags: ${{ steps.meta.outputs.tags }}
        labels: ${{ steps.meta.outputs.labels }}
        cache-from: type=gha
        cache-to: type=gha,mode=max
    
    - name: Security scan
      uses: aquasecurity/trivy-action@master
      with:
        image-ref: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}:${{ steps.meta.outputs.version }}
        format: 'sarif'
        output: 'trivy-results.sarif'
    
    - name: Upload scan results
      uses: github/codeql-action/upload-sarif@v2
      with:
        sarif_file: 'trivy-results.sarif'
  
  deploy:
    needs: build-and-push
    runs-on: ubuntu-latest
    environment:
      name: production
      url: https://api.nexus.example.com
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup kubectl
      uses: azure/setup-kubectl@v3
      with:
        version: 'v1.27.0'
    
    - name: Configure kubectl
      run: |
        echo "${{ secrets.KUBE_CONFIG }}" | base64 -d > kubeconfig
        export KUBECONFIG=kubeconfig
    
    - name: Deploy to Kubernetes
      run: |
        kubectl set image deployment/nexus-backend \
          nexus-backend=${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}:${{ github.ref_name }} \
          -n nexus
        
        kubectl rollout status deployment/nexus-backend -n nexus
    
    - name: Verify deployment
      run: |
        kubectl get pods -n nexus -l app=nexus-backend
        kubectl logs -n nexus -l app=nexus-backend --tail=50
```

## 📊 Monitoring Setup

### Prometheus Configuration

```yaml
# monitoring/prometheus-config.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: prometheus-config
  namespace: monitoring
data:
  prometheus.yml: |
    global:
      scrape_interval: 15s
      evaluation_interval: 15s
    
    scrape_configs:
    - job_name: 'nexus-backend'
      kubernetes_sd_configs:
      - role: pod
        namespaces:
          names:
          - nexus
      relabel_configs:
      - source_labels: [__meta_kubernetes_pod_annotation_prometheus_io_scrape]
        action: keep
        regex: true
      - source_labels: [__meta_kubernetes_pod_annotation_prometheus_io_path]
        action: replace
        target_label: __metrics_path__
        regex: (.+)
      - source_labels: [__address__, __meta_kubernetes_pod_annotation_prometheus_io_port]
        action: replace
        regex: ([^:]+)(?::\d+)?;(\d+)
        replacement: $1:$2
        target_label: __address__
```

### Grafana Dashboard

```json
{
  "dashboard": {
    "title": "NEXUS Backend Monitoring",
    "panels": [
      {
        "title": "Request Rate",
        "targets": [
          {
            "expr": "rate(http_server_requests_seconds_count{application=\"nexus-backend\"}[5m])"
          }
        ]
      },
      {
        "title": "Response Time (p99)",
        "targets": [
          {
            "expr": "histogram_quantile(0.99, rate(http_server_requests_seconds_bucket{application=\"nexus-backend\"}[5m]))"
          }
        ]
      },
      {
        "title": "Error Rate",
        "targets": [
          {
            "expr": "rate(http_server_requests_seconds_count{application=\"nexus-backend\",status=~\"5..\"}[5m])"
          }
        ]
      },
      {
        "title": "JVM Memory Usage",
        "targets": [
          {
            "expr": "jvm_memory_used_bytes{application=\"nexus-backend\"}"
          }
        ]
      }
    ]
  }
}
```

## 🔐 Database Migration

### Flyway Migration Strategy

```bash
#!/bin/bash
# migrate.sh

set -e

echo "Starting database migration..."

# Set environment variables
export FLYWAY_URL="jdbc:postgresql://${DB_HOST}:${DB_PORT}/${DB_NAME}"
export FLYWAY_USER="${DB_USERNAME}"
export FLYWAY_PASSWORD="${DB_PASSWORD}"
export FLYWAY_SCHEMAS="system,masters,employee,attendance,leave,payroll,audit"

# Backup current database
echo "Creating backup..."
pg_dump -h ${DB_HOST} -U ${DB_USERNAME} -d ${DB_NAME} > backup_$(date +%Y%m%d_%H%M%S).sql

# Run migration
echo "Running migrations..."
flyway migrate

# Validate migration
echo "Validating migrations..."
flyway validate

echo "Migration completed successfully"
```

## 🔄 Rollback Strategy

### Blue-Green Deployment

```yaml
# kubernetes/blue-green-deployment.yaml
apiVersion: v1
kind: Service
metadata:
  name: nexus-backend
  namespace: nexus
spec:
  selector:
    app: nexus-backend
    version: green  # Switch between blue/green
  ports:
  - port: 80
    targetPort: 8080

---
# Green deployment (new version)
apiVersion: apps/v1
kind: Deployment
metadata:
  name: nexus-backend-green
  namespace: nexus
spec:
  replicas: 3
  selector:
    matchLabels:
      app: nexus-backend
      version: green
  template:
    metadata:
      labels:
        app: nexus-backend
        version: green
    spec:
      containers:
      - name: nexus-backend
        image: nexus-registry.example.com/nexus-backend:2.1.0

---
# Blue deployment (current version)
apiVersion: apps/v1
kind: Deployment
metadata:
  name: nexus-backend-blue
  namespace: nexus
spec:
  replicas: 3
  selector:
    matchLabels:
      app: nexus-backend
      version: blue
  template:
    metadata:
      labels:
        app: nexus-backend
        version: blue
    spec:
      containers:
      - name: nexus-backend
        image: nexus-registry.example.com/nexus-backend:2.0.0
```

### Rollback Script

```bash
#!/bin/bash
# rollback.sh

set -e

NAMESPACE="nexus"
DEPLOYMENT="nexus-backend"
PREVIOUS_VERSION=$1

if [ -z "$PREVIOUS_VERSION" ]; then
    echo "Usage: ./rollback.sh <version>"
    exit 1
fi

echo "Rolling back to version ${PREVIOUS_VERSION}..."

# Update deployment
kubectl set image deployment/${DEPLOYMENT} \
    ${DEPLOYMENT}=nexus-registry.example.com/nexus-backend:${PREVIOUS_VERSION} \
    -n ${NAMESPACE}

# Wait for rollout
kubectl rollout status deployment/${DEPLOYMENT} -n ${NAMESPACE}

# Verify
kubectl get pods -n ${NAMESPACE} -l app=${DEPLOYMENT}

echo "Rollback completed"
```

## 🏥 Health Checks

### Application Health Indicators

```java
// Custom health indicator
@Component
public class DatabaseHealthIndicator implements HealthIndicator {
    
    @Autowired
    private DataSource dataSource;
    
    @Override
    public Health health() {
        try {
            Connection connection = dataSource.getConnection();
            if (connection.isValid(1)) {
                return Health.up()
                    .withDetail("database", "PostgreSQL")
                    .withDetail("status", "Available")
                    .build();
            }
        } catch (Exception e) {
            return Health.down()
                .withDetail("error", e.getMessage())
                .build();
        }
        return Health.down().build();
    }
}
```

## 📝 Deployment Checklist

### Pre-Deployment

- [ ] All tests passing
- [ ] Security scan completed
- [ ] Database migrations tested
- [ ] Configuration reviewed
- [ ] Rollback plan prepared
- [ ] Monitoring alerts configured
- [ ] Load testing completed
- [ ] Documentation updated

### During Deployment

- [ ] Database backup created
- [ ] Migrations executed
- [ ] Application deployed
- [ ] Health checks passing
- [ ] Smoke tests executed
- [ ] Monitoring verified
- [ ] Performance metrics normal
- [ ] Error rates acceptable

### Post-Deployment

- [ ] User acceptance testing
- [ ] Performance monitoring
- [ ] Error log review
- [ ] Security audit
- [ ] Documentation update
- [ ] Team notification
- [ ] Customer communication
- [ ] Lessons learned documented

---

**Previous**: [[Ver2/06-Testing-Strategy|← Testing Strategy]]  
**Next**: [[Ver2/08-Migration-Plan|Migration Plan →]]