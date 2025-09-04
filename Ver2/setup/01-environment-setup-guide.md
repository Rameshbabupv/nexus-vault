# 01 - Environment Setup Guide

## Overview
This guide provides step-by-step instructions for setting up the complete development environment for NEXUS Backend HRMS system.

## Prerequisites

### System Requirements
- **Operating System**: macOS 10.15+ or Ubuntu 18.04+
- **Memory**: Minimum 8GB RAM (16GB recommended)
- **Storage**: At least 10GB free disk space
- **Network**: Stable internet connection for downloading dependencies

### Required Software Versions
- **Java**: OpenJDK 17 LTS
- **Maven**: 3.9.0 or higher
- **PostgreSQL**: 15.0 or higher
- **Podman**: 4.0+ (preferred over Docker)
- **Git**: Latest stable version

## 1. Java Development Kit (JDK) Installation

### On macOS
```bash
# Using Homebrew (recommended)
brew install openjdk@17

# Add to your shell profile (~/.bashrc, ~/.zshrc, etc.)
export JAVA_HOME=/usr/local/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home
export PATH="$JAVA_HOME/bin:$PATH"

# Alternative: Using SDKMAN
curl -s "https://get.sdkman.io" | bash
sdk install java 17.0.8-tem
```

### On Ubuntu/Debian
```bash
# Update package list
sudo apt update

# Install OpenJDK 17
sudo apt install openjdk-17-jdk openjdk-17-jre

# Verify installation
java -version
javac -version

# Set JAVA_HOME (add to ~/.bashrc)
echo 'export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64' >> ~/.bashrc
echo 'export PATH="$JAVA_HOME/bin:$PATH"' >> ~/.bashrc
source ~/.bashrc
```


### Verification
```bash
java -version
# Expected output: openjdk version "17.x.x" ...

javac -version
# Expected output: javac 17.x.x

echo $JAVA_HOME
# Should show the Java installation path
```

## 2. Maven Installation

### On macOS
```bash
# Using Homebrew
brew install maven

# Verify installation
mvn -version
```

### On Ubuntu/Debian
```bash
# Install Maven
sudo apt install maven

# Verify installation
mvn -version
```


### Maven Configuration
Create or update `~/.m2/settings.xml`:
```xml
<?xml version="1.0" encoding="UTF-8"?>
<settings xmlns="http://maven.apache.org/SETTINGS/1.0.0"
          xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
          xsi:schemaLocation="http://maven.apache.org/SETTINGS/1.0.0
                              http://maven.apache.org/xsd/settings-1.0.0.xsd">
  
  <localRepository>~/.m2/repository</localRepository>
  
  <profiles>
    <profile>
      <id>dev</id>
      <properties>
        <spring.profiles.active>dev</spring.profiles.active>
      </properties>
    </profile>
  </profiles>
  
  <activeProfiles>
    <activeProfile>dev</activeProfile>
  </activeProfiles>
</settings>
```

## 3. Git Setup

### Installation
```bash
# On macOS
brew install git

# On Ubuntu/Debian
sudo apt install git

```

### Configuration
```bash
# Configure user information
git config --global user.name "Your Name"
git config --global user.email "your.email@company.com"

# Set default branch name
git config --global init.defaultBranch main

# Configure line endings (macOS/Ubuntu)
git config --global core.autocrlf input

# Set up useful aliases
git config --global alias.co checkout
git config --global alias.br branch
git config --global alias.ci commit
git config --global alias.st status
git config --global alias.unstage 'reset HEAD --'
git config --global alias.last 'log -1 HEAD'
git config --global alias.visual '!gitk'
```

## 4. IDE Setup (IntelliJ IDEA)

### Installation
Download IntelliJ IDEA Ultimate from https://www.jetbrains.com/idea/

### Required Plugins
Install these plugins via File > Settings > Plugins:
- **Spring Boot** (usually pre-installed)
- **Spring Data JPA**
- **GraphQL** (GraphQL IntelliJ Plugin)
- **Database Navigator** or **Database Tools and SQL**
- **SonarLint** (code quality)
- **CheckStyle-IDEA** (code style)
- **Maven Helper**
- **GitToolBox** (enhanced Git integration)

### Project Configuration
1. **Import Project**: File > Open > Select project root directory
2. **Set Project SDK**: File > Project Structure > Project > Project SDK (Java 17)
3. **Configure Maven**: File > Settings > Build, Execution, Deployment > Build Tools > Maven
   - Maven home directory: `/usr/local/Cellar/maven/x.x.x/libexec` (macOS) or system path
   - User settings file: `~/.m2/settings.xml`
   - Local repository: `~/.m2/repository`
4. **Enable Annotation Processing**: File > Settings > Build, Execution, Deployment > Compiler > Annotation Processors
   - Check "Enable annotation processing"

### Code Style Setup
Import code style from project (if available) or configure:
1. File > Settings > Editor > Code Style
2. Set up Java formatting rules:
   - Indent: 4 spaces
   - Continuation indent: 8 spaces
   - Line length: 120 characters
   - Import order: java.*, javax.*, org.*, com.*, others

## 5. Environment Variables Setup

Create a `.env` file in your home directory or project root:

```bash
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=nexus_hrms_dev
DB_USERNAME=nexus_user
DB_PASSWORD=nexus_password

# Test Database
TEST_DB_NAME=nexus_hrms_test

# JWT Configuration
JWT_SECRET=your-super-secure-jwt-secret-key-here-change-in-production
JWT_EXPIRATION=86400

# Application Configuration
SERVER_PORT=8080
SPRING_PROFILES_ACTIVE=dev

# Logging
LOG_LEVEL_ROOT=INFO
LOG_LEVEL_COM_SYSTECH=DEBUG

# External Service URLs
NOTIFICATION_SERVICE_URL=http://localhost:8081
REPORTING_SERVICE_URL=http://localhost:8082
```

### Load Environment Variables

#### On macOS/Linux
Add to your shell profile (`~/.bashrc`, `~/.zshrc`, etc.):
```bash
# Source environment variables
if [ -f ~/.env ]; then
    export $(cat ~/.env | xargs)
fi

# Or use direnv (recommended)
# Install: brew install direnv
# Add to shell: eval "$(direnv hook bash)" or eval "$(direnv hook zsh)"
```


## Verification Checklist

Run these commands to verify your setup:

```bash
# Java
java -version
javac -version
echo $JAVA_HOME

# Maven
mvn -version

# Git
git --version
git config --list

# Environment variables
echo $DB_HOST
echo $SPRING_PROFILES_ACTIVE

# Test Maven with a simple command
mvn help:evaluate -Dexpression=maven.version -q -DforceStdout
```

## Common Issues and Troubleshooting

### Issue: JAVA_HOME not set
**Solution**: Ensure JAVA_HOME is properly set and added to PATH. Restart terminal/IDE after setting.

### Issue: Maven not found
**Solution**: Check if Maven bin directory is in PATH. Use `which mvn` to locate Maven.

### Issue: Permission denied errors
**Solution**: Check file permissions. Use `chmod +x` for scripts.

### Issue: Port conflicts
**Solution**: Check if ports are already in use with `lsof -i :8080`.

## Next Steps

After completing the environment setup:
1. Proceed to [02 - Podman Setup Guide](02-podman-setup-guide.md)
2. Then follow [03 - PostgreSQL Database Setup](03-postgresql-setup-guide.md)
3. Finally, complete [04 - Spring Boot Application Setup](04-spring-boot-setup-guide.md)

## Support

If you encounter issues during setup:
1. Check the troubleshooting section above
2. Consult project documentation in `/docs`
3. Reach out to the development team
4. Check project Wiki or Knowledge Base

---
**Last Updated**: 2024-01-15  
**Version**: 1.0.0