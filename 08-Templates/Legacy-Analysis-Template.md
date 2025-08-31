# Legacy Analysis Template 📋

Use this template for analyzing legacy system components and planning their migration to NEXUS.

---

## Basic Information

**Document Type**: [ ] Business Analysis | [ ] Technical Analysis | [ ] Migration Planning  
**Component/Module**: _[Name of legacy component being analyzed]_  
**Analyzer**: _[Your name]_  
**Date**: _[Analysis date]_  
**Status**: [ ] In Progress | [ ] Complete | [ ] Needs Review

---

## Legacy Component Analysis

### Current Implementation
**Location**: _[File paths or module locations]_  
**Technology**: _[Angular 6, Node.js, MongoDB, etc.]_  
**Dependencies**: _[List key dependencies]_  
**Last Modified**: _[If known]_

### Functionality Overview
_[Brief description of what this component does]_

**Key Features:**
- [ ] Feature 1
- [ ] Feature 2  
- [ ] Feature 3

**Business Rules:**
- [ ] Rule 1
- [ ] Rule 2
- [ ] Rule 3

### Current State Assessment

**Strengths:**
- ✅ _[What works well]_
- ✅ _[Business value provided]_
- ✅ _[User satisfaction areas]_

**Challenges:**
- ❌ _[Performance issues]_
- ❌ _[User experience problems]_
- ❌ _[Technical debt]_
- ❌ _[Maintenance issues]_

**Technical Debt Score**: _[1-10, where 10 is highest debt]_

---

## Business Impact Analysis

### Stakeholders Affected
- **Primary Users**: _[Who uses this directly]_
- **Secondary Users**: _[Who is impacted indirectly]_
- **Business Owners**: _[Who owns the business process]_

### Usage Metrics
- **Daily Usage**: _[How often used per day]_
- **Peak Usage**: _[Busy periods]_
- **User Count**: _[Number of users]_
- **Data Volume**: _[Amount of data processed]_

### Business Criticality
**Priority Level**: [ ] Critical | [ ] High | [ ] Medium | [ ] Low

**Impact of Downtime:**
- [ ] Operations stop completely
- [ ] Significant workflow disruption  
- [ ] Minor inconvenience
- [ ] Workaround available

---

## NEXUS Migration Planning

### Target NEXUS Implementation
**Proposed Location**: _[Which NEXUS module/service]_  
**Target Technology**: _[React, Spring Boot, PostgreSQL, etc.]_  
**Migration Approach**: [ ] Direct Port | [ ] Redesign | [ ] Replace | [ ] Retire

### Feature Mapping
| Legacy Feature | NEXUS Implementation | Status | Notes |
|---|---|---|---|
| _[Feature 1]_ | _[NEXUS equivalent]_ | [ ] Planned [ ] In Progress [ ] Complete | _[Notes]_ |
| _[Feature 2]_ | _[NEXUS equivalent]_ | [ ] Planned [ ] In Progress [ ] Complete | _[Notes]_ |
| _[Feature 3]_ | _[NEXUS equivalent]_ | [ ] Planned [ ] In Progress [ ] Complete | _[Notes]_ |

### Enhancement Opportunities
- 🚀 _[User experience improvements]_
- 🚀 _[Performance optimizations]_  
- 🚀 _[New features to add]_
- 🚀 _[Integration improvements]_

---

## Technical Migration Details

### Data Migration Requirements
**Data Models Affected:**
- [ ] _[Model 1]_ → _[PostgreSQL equivalent]_
- [ ] _[Model 2]_ → _[PostgreSQL equivalent]_
- [ ] _[Model 3]_ → _[PostgreSQL equivalent]_

**Data Transformation Needed:**
- [ ] Simple field mapping
- [ ] Complex data transformation
- [ ] Data cleansing required
- [ ] Relationship restructuring

### API Changes
**Current API Endpoints:**
- `GET /api/legacy-endpoint1` → `GraphQL Query: newQuery`
- `POST /api/legacy-endpoint2` → `GraphQL Mutation: newMutation`

**Breaking Changes:**
- [ ] Request format changes
- [ ] Response format changes
- [ ] Authentication changes
- [ ] New validation rules

### Integration Points
**External Systems:**
- [ ] _[System 1]_ - _[Impact level: None/Low/High]_
- [ ] _[System 2]_ - _[Impact level: None/Low/High]_
- [ ] _[System 3]_ - _[Impact level: None/Low/High]_

---

## Migration Execution Plan

### Phase Assignment
**Migration Phase**: [ ] Phase 1 (Foundation) | [ ] Phase 2 (Daily Ops) | [ ] Phase 3 (Advanced) | [ ] Phase 4 (Optimization)

### Dependencies
**Depends On:**
- [ ] _[Component A must be migrated first]_
- [ ] _[Infrastructure requirement B]_
- [ ] _[Third-party integration C]_

**Blocks:**
- [ ] _[Component X cannot proceed until this is done]_
- [ ] _[Feature Y depends on this]_

### Effort Estimation
**Development Effort**: _[Person-days]_  
**Testing Effort**: _[Person-days]_  
**Documentation Effort**: _[Person-days]_  
**Total Effort**: _[Person-days]_

**Complexity Level**: [ ] Simple | [ ] Medium | [ ] Complex | [ ] Very Complex

---

## Risk Assessment

### Technical Risks
- [ ] **High**: _[Risk description and mitigation]_
- [ ] **Medium**: _[Risk description and mitigation]_
- [ ] **Low**: _[Risk description and mitigation]_

### Business Risks
- [ ] **High**: _[Risk description and mitigation]_
- [ ] **Medium**: _[Risk description and mitigation]_  
- [ ] **Low**: _[Risk description and mitigation]_

### Mitigation Strategies
1. _[Strategy 1]_
2. _[Strategy 2]_
3. _[Strategy 3]_

---

## Success Criteria

### Functional Success
- [ ] All legacy features preserved or improved
- [ ] All business rules correctly implemented
- [ ] All user workflows functional
- [ ] All integrations working

### Non-Functional Success  
- [ ] Performance meets or exceeds targets
- [ ] User experience significantly improved
- [ ] Security enhanced
- [ ] Maintainability improved

### User Acceptance
- [ ] User training completed
- [ ] User acceptance testing passed
- [ ] Stakeholder sign-off received
- [ ] Go-live approval granted

---

## Next Steps & Action Items

### Immediate Actions
- [ ] _[Action item 1]_ - Assigned to: _[Name]_ - Due: _[Date]_
- [ ] _[Action item 2]_ - Assigned to: _[Name]_ - Due: _[Date]_
- [ ] _[Action item 3]_ - Assigned to: _[Name]_ - Due: _[Date]_

### Follow-up Required
- [ ] _[Follow-up item 1]_
- [ ] _[Follow-up item 2]_
- [ ] _[Follow-up item 3]_

---

## Related Documentation

### Legacy System References
- [[10-Legacy/101-Business/BRDs/]] - Related BRD
- [[10-Legacy/102-Technical/]] - Technical documentation
- [[10-Legacy/104-Assets/]] - Screenshots and diagrams

### NEXUS References  
- [[01-Architecture/]] - Target architecture
- [[02-Modules/]] - NEXUS module development
- [[03-Backend/]] - NEXUS backend design

### Migration Planning
- [[10-Legacy/103-Migration/Business-Mapping/]] - Feature mapping
- [[10-Legacy/103-Migration/Data-Migration/]] - Data migration plans
- [[04-Tasks/]] - Related tasks

---

## Tags
`#legacy-analysis` `#migration-planning` `#[module-name]` `#[priority-level]` `#[complexity-level]`

---

*Template Version: 1.0*  
*Created: 2025-08-28*  
*For Use With: Legacy HRMS to NEXUS Migration*