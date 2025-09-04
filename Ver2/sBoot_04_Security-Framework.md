# NEXUS Backend V2 - Security Framework

> **Document**: Security Implementation Guide  
> **Version**: 2.0.0  
> **Last Updated**: 2025-01-04  
> **Status**: Draft

## 🔒 Security Architecture Overview

### Security Layers

```mermaid
graph TB
    subgraph "External Layer"
        CLIENT[Client Application]
        API[API Gateway]
    end
    
    subgraph "Authentication Layer"
        AUTH[Authentication Service]
        JWT[JWT Provider]
        OAUTH[OAuth2 Provider]
    end
    
    subgraph "Authorization Layer"
        RBAC[Role-Based Access Control]
        ABAC[Attribute-Based Access Control]
        PERM[Permission Engine]
    end
    
    subgraph "Application Layer"
        SEC[Security Filters]
        VAL[Input Validation]
        AUD[Audit Logging]
    end
    
    subgraph "Data Layer"
        ENC[Encryption Service]
        HASH[Password Hashing]
        MASK[Data Masking]
    end
    
    CLIENT --> API
    API --> AUTH
    AUTH --> JWT
    AUTH --> RBAC
    RBAC --> PERM
    SEC --> VAL
    VAL --> AUD
    ENC --> HASH
```

## 🎯 Authentication Implementation

### JWT Token Structure

```java
package com.systech.nexus.core.security.jwt;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.time.Instant;
import java.util.Date;
import java.util.UUID;

@Service
public class JwtTokenProvider {
    
    private final SecretKey key;
    private final long accessTokenValidity;
    private final long refreshTokenValidity;
    
    public JwtTokenProvider(
            @Value("${security.jwt.secret}") String secret,
            @Value("${security.jwt.access-token-validity}") long accessValidity,
            @Value("${security.jwt.refresh-token-validity}") long refreshValidity) {
        this.key = Keys.hmacShaKeyFor(secret.getBytes());
        this.accessTokenValidity = accessValidity;
        this.refreshTokenValidity = refreshValidity;
    }
    
    public TokenPair generateTokenPair(UserPrincipal principal) {
        Instant now = Instant.now();
        
        String accessToken = Jwts.builder()
            .setId(UUID.randomUUID().toString())
            .setSubject(principal.getUserId().toString())
            .claim("username", principal.getUsername())
            .claim("roles", principal.getRoles())
            .claim("permissions", principal.getPermissions())
            .setIssuedAt(Date.from(now))
            .setExpiration(Date.from(now.plusSeconds(accessTokenValidity)))
            .signWith(key, SignatureAlgorithm.HS512)
            .compact();
        
        String refreshToken = Jwts.builder()
            .setId(UUID.randomUUID().toString())
            .setSubject(principal.getUserId().toString())
            .claim("type", "refresh")
            .setIssuedAt(Date.from(now))
            .setExpiration(Date.from(now.plusSeconds(refreshTokenValidity)))
            .signWith(key, SignatureAlgorithm.HS512)
            .compact();
        
        return new TokenPair(accessToken, refreshToken);
    }
    
    public Claims validateToken(String token) {
        try {
            return Jwts.parserBuilder()
                .setSigningKey(key)
                .build()
                .parseClaimsJws(token)
                .getBody();
        } catch (JwtException | IllegalArgumentException e) {
            throw new InvalidTokenException("Invalid JWT token", e);
        }
    }
}
```

### Authentication Filter

```java
package com.systech.nexus.core.security.filter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {
    
    private static final String BEARER_PREFIX = "Bearer ";
    private static final String AUTHORIZATION_HEADER = "Authorization";
    
    private final JwtTokenProvider tokenProvider;
    private final UserDetailsService userDetailsService;
    
    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {
        
        String token = extractToken(request);
        
        if (token != null) {
            try {
                Claims claims = tokenProvider.validateToken(token);
                String userId = claims.getSubject();
                
                UserPrincipal principal = userDetailsService.loadUserById(UUID.fromString(userId));
                
                UsernamePasswordAuthenticationToken authentication = 
                    new UsernamePasswordAuthenticationToken(
                        principal,
                        null,
                        principal.getAuthorities()
                    );
                
                SecurityContextHolder.getContext().setAuthentication(authentication);
            } catch (Exception e) {
                logger.error("Failed to authenticate user", e);
            }
        }
        
        filterChain.doFilter(request, response);
    }
    
    private String extractToken(HttpServletRequest request) {
        String bearerToken = request.getHeader(AUTHORIZATION_HEADER);
        if (bearerToken != null && bearerToken.startsWith(BEARER_PREFIX)) {
            return bearerToken.substring(BEARER_PREFIX.length());
        }
        return null;
    }
}
```

## 🛡️ Authorization Framework

### Role-Based Access Control (RBAC)

```java
package com.systech.nexus.core.security.rbac;

import org.springframework.security.access.prepost.PreAuthorize;
import java.lang.annotation.*;

// Custom security annotations
@Target({ElementType.METHOD, ElementType.TYPE})
@Retention(RetentionPolicy.RUNTIME)
@PreAuthorize("hasRole('ADMIN')")
public @interface RequiresAdmin {}

@Target({ElementType.METHOD, ElementType.TYPE})
@Retention(RetentionPolicy.RUNTIME)
@PreAuthorize("hasRole('HR') or hasRole('ADMIN')")
public @interface RequiresHR {}

@Target({ElementType.METHOD, ElementType.TYPE})
@Retention(RetentionPolicy.RUNTIME)
@PreAuthorize("hasRole('MANAGER') or hasRole('HR') or hasRole('ADMIN')")
public @interface RequiresManager {}

@Target({ElementType.METHOD, ElementType.TYPE})
@Retention(RetentionPolicy.RUNTIME)
@PreAuthorize("isAuthenticated()")
public @interface RequiresAuthentication {}
```

### Permission-Based Security

```java
package com.systech.nexus.core.security.permission;

@Service
public class PermissionEvaluator {
    
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    
    @PreAuthorize("@permissionEvaluator.hasPermission(#userId, 'USER', 'READ')")
    public UserDTO getUser(UUID userId) {
        // Implementation
    }
    
    @PreAuthorize("@permissionEvaluator.hasPermission(#employeeId, 'EMPLOYEE', 'UPDATE')")
    public EmployeeDTO updateEmployee(UUID employeeId, UpdateEmployeeRequest request) {
        // Implementation
    }
    
    public boolean hasPermission(UUID resourceId, String resourceType, String action) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            return false;
        }
        
        UserPrincipal principal = (UserPrincipal) auth.getPrincipal();
        
        // Check direct permissions
        if (principal.getPermissions().contains(resourceType + ":" + action)) {
            return true;
        }
        
        // Check resource ownership
        if (isResourceOwner(principal.getUserId(), resourceId, resourceType)) {
            return hasOwnerPermission(action);
        }
        
        // Check hierarchical permissions
        return checkHierarchicalPermission(principal, resourceId, resourceType, action);
    }
}
```

## 🔐 Data Security

### Password Hashing

```java
package com.systech.nexus.core.security.crypto;

import org.springframework.security.crypto.argon2.Argon2PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class PasswordService {
    
    private final Argon2PasswordEncoder encoder;
    
    public PasswordService() {
        this.encoder = new Argon2PasswordEncoder(
            16,     // Salt length
            32,     // Hash length
            1,      // Parallelism
            4096,   // Memory
            3       // Iterations
        );
    }
    
    public String hashPassword(String plainPassword) {
        validatePasswordStrength(plainPassword);
        return encoder.encode(plainPassword);
    }
    
    public boolean verifyPassword(String plainPassword, String hashedPassword) {
        return encoder.matches(plainPassword, hashedPassword);
    }
    
    private void validatePasswordStrength(String password) {
        if (password.length() < 8) {
            throw new WeakPasswordException("Password must be at least 8 characters");
        }
        
        boolean hasUpper = password.chars().anyMatch(Character::isUpperCase);
        boolean hasLower = password.chars().anyMatch(Character::isLowerCase);
        boolean hasDigit = password.chars().anyMatch(Character::isDigit);
        boolean hasSpecial = password.chars().anyMatch(ch -> "!@#$%^&*()".indexOf(ch) >= 0);
        
        if (!hasUpper || !hasLower || !hasDigit || !hasSpecial) {
            throw new WeakPasswordException(
                "Password must contain uppercase, lowercase, digit, and special character"
            );
        }
    }
}
```

### Field-Level Encryption

```java
package com.systech.nexus.core.security.crypto;

import javax.crypto.Cipher;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.security.SecureRandom;
import java.util.Base64;

@Service
public class FieldEncryptionService {
    
    private static final String ALGORITHM = "AES/GCM/NoPadding";
    private static final int GCM_IV_LENGTH = 12;
    private static final int GCM_TAG_LENGTH = 16;
    
    private final SecretKeySpec keySpec;
    private final SecureRandom random = new SecureRandom();
    
    public FieldEncryptionService(@Value("${security.encryption.key}") String key) {
        byte[] keyBytes = Base64.getDecoder().decode(key);
        this.keySpec = new SecretKeySpec(keyBytes, "AES");
    }
    
    public String encrypt(String plaintext) {
        try {
            byte[] iv = new byte[GCM_IV_LENGTH];
            random.nextBytes(iv);
            
            Cipher cipher = Cipher.getInstance(ALGORITHM);
            GCMParameterSpec parameterSpec = new GCMParameterSpec(GCM_TAG_LENGTH * 8, iv);
            cipher.init(Cipher.ENCRYPT_MODE, keySpec, parameterSpec);
            
            byte[] ciphertext = cipher.doFinal(plaintext.getBytes());
            byte[] encrypted = new byte[iv.length + ciphertext.length];
            
            System.arraycopy(iv, 0, encrypted, 0, iv.length);
            System.arraycopy(ciphertext, 0, encrypted, iv.length, ciphertext.length);
            
            return Base64.getEncoder().encodeToString(encrypted);
        } catch (Exception e) {
            throw new EncryptionException("Failed to encrypt data", e);
        }
    }
    
    public String decrypt(String encryptedText) {
        try {
            byte[] encrypted = Base64.getDecoder().decode(encryptedText);
            byte[] iv = new byte[GCM_IV_LENGTH];
            byte[] ciphertext = new byte[encrypted.length - GCM_IV_LENGTH];
            
            System.arraycopy(encrypted, 0, iv, 0, iv.length);
            System.arraycopy(encrypted, iv.length, ciphertext, 0, ciphertext.length);
            
            Cipher cipher = Cipher.getInstance(ALGORITHM);
            GCMParameterSpec parameterSpec = new GCMParameterSpec(GCM_TAG_LENGTH * 8, iv);
            cipher.init(Cipher.DECRYPT_MODE, keySpec, parameterSpec);
            
            byte[] plaintext = cipher.doFinal(ciphertext);
            return new String(plaintext);
        } catch (Exception e) {
            throw new EncryptionException("Failed to decrypt data", e);
        }
    }
}
```

## 🚨 Security Headers

### Security Configuration

```java
package com.systech.nexus.core.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;

@Configuration
@EnableMethodSecurity
public class SecurityConfig {
    
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .sessionManagement(session -> 
                session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/graphql").permitAll()
                .requestMatchers("/graphiql").permitAll()
                .requestMatchers("/actuator/health").permitAll()
                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtAuthenticationFilter(), UsernamePasswordAuthenticationFilter.class)
            .headers(headers -> headers
                .frameOptions(frame -> frame.sameOrigin())
                .xssProtection(xss -> xss.enable())
                .contentSecurityPolicy(csp -> 
                    csp.policyDirectives("default-src 'self'; script-src 'self' 'unsafe-inline'")
                )
            );
        
        return http.build();
    }
    
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(Arrays.asList("http://localhost:3000"));
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(Arrays.asList("*"));
        configuration.setAllowCredentials(true);
        configuration.setMaxAge(3600L);
        
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}
```

## 📝 Audit Logging

### Audit Event Capture

```java
package com.systech.nexus.core.audit;

import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.stereotype.Component;

@Aspect
@Component
public class AuditAspect {
    
    private final AuditService auditService;
    
    @Around("@annotation(auditable)")
    public Object audit(ProceedingJoinPoint joinPoint, Auditable auditable) throws Throwable {
        AuditEvent event = AuditEvent.builder()
            .action(auditable.action())
            .resourceType(auditable.resourceType())
            .userId(getCurrentUserId())
            .timestamp(Instant.now())
            .ipAddress(getClientIpAddress())
            .build();
        
        try {
            Object result = joinPoint.proceed();
            event.setStatus(AuditStatus.SUCCESS);
            event.setResult(summarize(result));
            return result;
        } catch (Exception e) {
            event.setStatus(AuditStatus.FAILURE);
            event.setErrorMessage(e.getMessage());
            throw e;
        } finally {
            auditService.log(event);
        }
    }
}
```

## 🔍 Input Validation

### GraphQL Input Validation

```java
package com.systech.nexus.core.validation;

import graphql.GraphQLError;
import graphql.execution.DataFetcherExceptionHandler;
import graphql.execution.DataFetcherExceptionHandlerParameters;
import graphql.execution.DataFetcherExceptionHandlerResult;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.ConstraintViolationException;
import org.springframework.stereotype.Component;

@Component
public class GraphQLValidationExceptionHandler implements DataFetcherExceptionHandler {
    
    @Override
    public DataFetcherExceptionHandlerResult onException(
            DataFetcherExceptionHandlerParameters params) {
        
        Throwable exception = params.getException();
        
        if (exception instanceof ConstraintViolationException) {
            ConstraintViolationException cve = (ConstraintViolationException) exception;
            
            List<GraphQLError> errors = cve.getConstraintViolations().stream()
                .map(this::toGraphQLError)
                .collect(Collectors.toList());
            
            return DataFetcherExceptionHandlerResult.newResult()
                .errors(errors)
                .build();
        }
        
        return DataFetcherExceptionHandlerResult.newResult()
            .error(GraphQLError.newError()
                .message(exception.getMessage())
                .build())
            .build();
    }
    
    private GraphQLError toGraphQLError(ConstraintViolation<?> violation) {
        return GraphQLError.newError()
            .message(violation.getMessage())
            .extensions(Map.of(
                "field", violation.getPropertyPath().toString(),
                "rejectedValue", violation.getInvalidValue(),
                "constraint", violation.getConstraintDescriptor().getAnnotation().annotationType().getSimpleName()
            ))
            .build();
    }
}
```

## 🚀 OAuth2 Integration

### OAuth2 Configuration

```java
package com.systech.nexus.core.security.oauth2;

@Configuration
@EnableWebSecurity
public class OAuth2Config {
    
    @Bean
    public OAuth2AuthorizedClientManager authorizedClientManager(
            ClientRegistrationRepository clientRegistrationRepository,
            OAuth2AuthorizedClientRepository authorizedClientRepository) {
        
        OAuth2AuthorizedClientProvider authorizedClientProvider =
            OAuth2AuthorizedClientProviderBuilder.builder()
                .authorizationCode()
                .refreshToken()
                .build();
        
        DefaultOAuth2AuthorizedClientManager authorizedClientManager =
            new DefaultOAuth2AuthorizedClientManager(
                clientRegistrationRepository, authorizedClientRepository);
        
        authorizedClientManager.setAuthorizedClientProvider(authorizedClientProvider);
        
        return authorizedClientManager;
    }
}
```

## 🛡️ API Rate Limiting

### Rate Limiter Implementation

```java
package com.systech.nexus.core.security.ratelimit;

import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import io.github.bucket4j.Refill;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class RateLimitService {
    
    private final Map<String, Bucket> buckets = new ConcurrentHashMap<>();
    
    public boolean tryConsume(String key, int tokens) {
        Bucket bucket = buckets.computeIfAbsent(key, this::createNewBucket);
        return bucket.tryConsume(tokens);
    }
    
    private Bucket createNewBucket(String key) {
        Bandwidth limit = Bandwidth.classic(
            100,  // capacity
            Refill.intervally(100, Duration.ofMinutes(1))  // 100 requests per minute
        );
        return Bucket.builder()
            .addLimit(limit)
            .build();
    }
}

@Component
public class RateLimitFilter extends OncePerRequestFilter {
    
    private final RateLimitService rateLimitService;
    
    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain chain) throws ServletException, IOException {
        
        String key = getClientKey(request);
        
        if (!rateLimitService.tryConsume(key, 1)) {
            response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
            response.getWriter().write("Rate limit exceeded");
            return;
        }
        
        chain.doFilter(request, response);
    }
    
    private String getClientKey(HttpServletRequest request) {
        // Use authenticated user ID or IP address
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated()) {
            return auth.getName();
        }
        return request.getRemoteAddr();
    }
}
```

## 📊 Security Monitoring

### Security Metrics

```java
package com.systech.nexus.core.security.monitoring;

import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.MeterRegistry;
import org.springframework.stereotype.Component;

@Component
public class SecurityMetrics {
    
    private final Counter authenticationSuccessCounter;
    private final Counter authenticationFailureCounter;
    private final Counter authorizationFailureCounter;
    private final Counter tokenValidationFailureCounter;
    
    public SecurityMetrics(MeterRegistry registry) {
        this.authenticationSuccessCounter = Counter.builder("security.authentication.success")
            .description("Successful authentication attempts")
            .register(registry);
        
        this.authenticationFailureCounter = Counter.builder("security.authentication.failure")
            .description("Failed authentication attempts")
            .register(registry);
        
        this.authorizationFailureCounter = Counter.builder("security.authorization.failure")
            .description("Authorization failures")
            .register(registry);
        
        this.tokenValidationFailureCounter = Counter.builder("security.token.validation.failure")
            .description("Token validation failures")
            .register(registry);
    }
    
    public void recordAuthenticationSuccess() {
        authenticationSuccessCounter.increment();
    }
    
    public void recordAuthenticationFailure() {
        authenticationFailureCounter.increment();
    }
}
```

## 🔐 Security Best Practices

### Configuration Checklist

| Area | Best Practice | Implementation |
|------|--------------|----------------|
| **Passwords** | Strong hashing | Argon2 with appropriate cost factors |
| **Tokens** | Short-lived access tokens | 15 minutes for access, 7 days for refresh |
| **HTTPS** | Enforce TLS 1.3 | Configure in application server |
| **Headers** | Security headers | CSP, X-Frame-Options, HSTS |
| **CORS** | Restrict origins | Whitelist specific domains |
| **Rate Limiting** | Prevent abuse | 100 requests/minute per user |
| **Audit** | Log security events | All authentication and authorization events |
| **Secrets** | External vault | HashiCorp Vault or AWS Secrets Manager |
| **Dependencies** | Regular updates | Dependabot for automatic updates |
| **OWASP** | Top 10 compliance | Regular security scanning |

### Environment Variables

```bash
# Security Configuration
SECURITY_JWT_SECRET=${JWT_SECRET}
SECURITY_JWT_ACCESS_TOKEN_VALIDITY=900
SECURITY_JWT_REFRESH_TOKEN_VALIDITY=604800
SECURITY_ENCRYPTION_KEY=${ENCRYPTION_KEY}

# OAuth2 Configuration
OAUTH2_CLIENT_ID=${OAUTH_CLIENT_ID}
OAUTH2_CLIENT_SECRET=${OAUTH_CLIENT_SECRET}
OAUTH2_REDIRECT_URI=http://localhost:8080/login/oauth2/code/google

# Rate Limiting
RATE_LIMIT_ENABLED=true
RATE_LIMIT_REQUESTS_PER_MINUTE=100

# Audit Configuration
AUDIT_ENABLED=true
AUDIT_LOG_LEVEL=INFO
```

---

**Previous**: [[Ver2/04-Database-Design|← Database Design]]  
**Next**: [[Ver2/06-Testing-Strategy|Testing Strategy →]]