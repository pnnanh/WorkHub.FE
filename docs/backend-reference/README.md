# 📚 Backend Reference Documentation

**Purpose:** Comprehensive backend reference for frontend integration - Streamlined from 19 → 6 files for easier navigation

---

## 🎯 What This Folder Contains

This folder contains **essential backend documentation** that frontend developers need for API integration:

✅ **API Endpoints & Contracts** - What to call and what to expect  
✅ **Business Rules & Validation** - Domain logic and constraints  
✅ **Technical Implementation** - Configuration, patterns, and optimization  
✅ **Database Schema** - Entity relationships and structure

> **Consolidation:** Streamlined from 19 files → 6 core documents (68% reduction) while preserving all critical information.

---

## 📖 Core Documents (6 Files)

### 🎯 Quick Reference Files

**[API_REFERENCE.md](API_REFERENCE.md)** — 149 REST Endpoints  
Complete API endpoint reference with request/response formats, status codes, and authentication requirements.  
**Use when:** You need to know what endpoint to call and what data format is expected.

**[GRAPHQL.md](GRAPHQL.md)** — GraphQL Schema  
GraphQL queries, mutations, subscriptions, and real-time event documentation.  
**Use when:** Working with GraphQL or SignalR real-time features.

**[DATABASE_ER_DIAGRAM.md](DATABASE_ER_DIAGRAM.md)** — Database Diagrams  
Visual entity-relationship diagrams showing table structures and relationships.  
**Use when:** Need to understand data relationships and foreign key constraints.

### 📚 Comprehensive Guides

**[BACKEND_GUIDE.md](BACKEND_GUIDE.md)** — Technical Implementation (62KB)  
**Consolidated technical reference** covering configuration, advanced features, database optimization, and implementation status.  

### Contents

- **Part 1:** Configuration Reference (Connection strings, JWT, Redis, SMTP, Logging)
- **Part 2:** Advanced Features (Outbox Pattern, Idempotency, Background Jobs, Rate Limiting, Caching)
- **Part 3:** Database Optimization (30 indexes, EF Core optimization, query patterns)
- **Part 4:** Implementation Status (11 modules, 149 endpoints, roles & permissions)

**Use when:** Need technical implementation details, configuration settings, or backend architecture patterns.

**[BUSINESS_RULES.md](BUSINESS_RULES.md)** — Business Logic (98KB)  
**Consolidated business rules reference** for all 11 modules with domain models, validation logic, and workflows.

### Modules Covered

1. Auth - Authentication & token management
2. Users - Profile management
3. Organization - Company structure
4. Teams - Team collaboration
5. Tasks - Work tracking (26 endpoints)
6. Calendar - Event scheduling
7. Meetings - Meeting coordination
8. Chat - Real-time messaging
9. Notifications - User alerts
10. FileStorage - File management (50MB max)
11. AuditLog - Activity tracking

**Use when:** Need to understand domain logic, validation rules, status workflows, or access control for any module.

---

## 🤔 Quick Navigation Guide

### What Do You Need

| I Need To... | Use This Document |
| -------------- | ------------------- |
| Find an API endpoint | [API_REFERENCE.md](API_REFERENCE.md) |
| Understand business rules for Tasks | [BUSINESS_RULES.md](BUSINESS_RULES.md) → Tasks Module |
| Learn validation rules for Users | [BUSINESS_RULES.md](BUSINESS_RULES.md) → Users Module |
| Configure JWT settings | [BACKEND_GUIDE.md](BACKEND_GUIDE.md) → Part 1: Configuration |
| Understand Outbox Pattern | [BACKEND_GUIDE.md](BACKEND_GUIDE.md) → Part 2: Advanced Features |
| See database indexes | [BACKEND_GUIDE.md](BACKEND_GUIDE.md) → Part 3: Database |
| Check implementation status | [BACKEND_GUIDE.md](BACKEND_GUIDE.md) → Part 4: Status |
| View database schema | [DATABASE_ER_DIAGRAM.md](DATABASE_ER_DIAGRAM.md) |
| Use GraphQL/SignalR | [GRAPHQL.md](GRAPHQL.md) |

---

## 🚀 Common Integration Workflows

### Workflow 1: Implementing a New API Integration

### Example: Adding Task Creation Feature

```  ext
Step 1: Find the endpoint
  → Read: API_REFERENCE.md
  → Find: POST /api/v1/tasks
  → Note: Request/response format

Step 2: Understand business rules
  → Read: BUSINESS_RULES.md → Tasks Module
  → Learn: Title required (max 200), DueDate must be future, Status workflow

Step 3: Implement frontend
  → Create TypeScript types matching DTOs
  → Build API service function
  → Create React Query mutation
  → Build UI with validation

Step 4: Test integration
  → Use Postman/curl first
  → Verify validation rules work
  → Test error handling
```

### Workflow 2: Understanding a Domain Feature

### Example: Learning How Meetings Work

```  ext
Step 1: Read domain model
  → BUSINESS_RULES.md → Meetings Module
  → Understand: Meeting aggregate, attendees, agenda, status workflow

Step 2: Check API endpoints
  → API_REFERENCE.md → Meetings section
  → Note: 20 available endpoints

Step 3: Review database schema
  → DATABASE_ER_DIAGRAM.md → Meetings tables
  → See: meetings.Meetings, meetings.Attendees, meetings.AgendaItems

Step 4: Check real-time features
  → GRAPHQL.md → Meetings subscriptions (if any)
```

### Workflow 3: Debugging API Issues

### Example: Task Assignment Fails

```  ext
Step 1: Check API contract
  → API_REFERENCE.md → PUT /api/v1/tasks/{id}/assign
  → Verify request format

Step 2: Review business rules
  → BUSINESS_RULES.md → Tasks Module → Assign Task operation
  → Rule: "If team task, assignee must be team member"
  → Rule: "Cannot assign cancelled/completed tasks"

Step 3: Validate permissions
  → BUSINESS_RULES.md → Tasks Module → Access Control
  → Check: User has Creator or Assignee role

Step 4: Check error response
  → BUSINESS_RULES.md → Global Error Codes
  → 400 = Validation, 403 = Forbidden, 409 = Business Rule Violation
```

---

## 🎯 When to Use Each Document

### Use API_REFERENCE.md When

- Need endpoint URL and HTTP method
- Integrating with a backend API endpoint
- Checking request/response format
- Verifying status codes
- Looking up authentication requirements

### Use BUSINESS_RULES.md When

- Understanding domain logic for a module
- Learning validation rules and constraints
- Checking status workflows and transitions
- Understanding access control policies
- Finding out what domain events are raised

### Use BACKEND_GUIDE.md When

- Need configuration settings (JWT, Redis, Database)
- Learning backend architectural patterns
- Understanding performance optimization
- Checking database indexes and query patterns
- Reviewing implementation completeness

### Use DATABASE_ER_DIAGRAM.md When

- Need visual schema representation
- Understanding table relationships
- Checking foreign key constraints
- Learning entity structure

### Use GRAPHQL.md When

- Using GraphQL queries or mutations
- Working with real-time SignalR
- Need subscription event documentation

---

## 💡 Tips for Frontend Developers

### 1. Start with Business Rules

Before implementing a feature, **read the relevant module in BUSINESS_RULES.md** to understand:

- ✅ What the domain model looks like
- ✅ What validation rules exist
- ✅ What state transitions are valid
- ✅ What permissions are required

### 2. Cross-Reference Documents

Typical workflow:

1. **BUSINESS_RULES.md** — Understand domain logic
2. **API_REFERENCE.md** — Find specific endpoint
3. **Frontend implementation** — Build TypeScript types, API service, React Query hook
4. **Testing** — Verify against documented behavior

### 3. Bookmark Key Sections

For frequently-used modules:

- Tasks: BUSINESS_RULES.md → Section 5
- Auth: BUSINESS_RULES.md → Section 1
- Users: BUSINESS_RULES.md → Section 2
- Organizations: BUSINESS_RULES.md → Section 3

### 4. Understand Error Responses

**All modules use standard error format** (see BUSINESS_RULES.md → Global Error Codes):

```typescript
{
  "type": "https://example.com/errors/validation",
  "title": "Validation Failed",
  "status": 400,
  "errors": { "Title": ["Title is required"] }
}
```

### 5. Check Implementation Status

**Before relying on a feature**, verify it's implemented:
→ BACKEND_GUIDE.md → Part 4: Implementation Status

---

## 📊 Documentation Statistics

| Metric | Value |
| -------- | ------- |
| **Total Files** | 6 (reduced from 19) |
| **Reduction** | 68% fewer files |
| **Total Modules** | 11 |
| **Total Endpoints** | 149 REST endpoints |
| **SignalR Hubs** | 2 (Chat, Notifications) |
| **Database Indexes** | 30 optimized indexes |
| **Documentation Size** | ~200KB total |

---

## 🔗 Related Documentation

### Frontend Documentation

For frontend-specific guides, see:

- [Documentation Index](../INDEX.md) - Main documentation hub
- [Module Guides](../modules/) - Frontend module documentation
- [Development Workflow](../development/01_WORKFLOW.md) - Dev process
- [API Integration Guide](../development/05_API_INTEGRATION.md) - How to call APIs from React

### Architecture

- [Project Structure](../PROJECT_STRUCTURE.md) - Overall project organization
- [Component Guidelines](../code-component.md) - Frontend component patterns

---

## ❓ FAQ

**Q: Why were 19 files consolidated into 6?**  
A: To improve discoverability and reduce navigation overhead. Related technical docs merged into BACKEND_GUIDE.md, and all 11 module business logic docs merged into BUSINESS_RULES.md.

**Q: Is any information lost in consolidation?**  
A: No. All original content preserved, just better organized with comprehensive table of contents.

**Q: Which file should I read first?**  
A: Start with BUSINESS_RULES.md for the module you're working on, then reference API_REFERENCE.md for specific endpoints.

**Q: Can I update these docs?**  
A: These are backend-owned. Report discrepancies to backend team rather than editing directly.

**Q: Where's the old CONFIGURATION.md?**  
A: Merged into BACKEND_GUIDE.md → Part 1: Configuration Reference

**Q: Where's the old TASKS_BUSINESS_LOGIC.md?**  
A: Merged into BUSINESS_RULES.md → Section 5: Tasks Module

---

## 🤝 When Backend Docs Don't Match Reality

If you encounter discrepancies:

### Step 1: Verify with Backend Team

- Check if backend implementation recently changed
- Confirm expected behavior

### Step 2: Test the Actual API

- Use Postman, curl, or frontend dev tools
- Check Swagger/OpenAPI docs (if available)
- Validate actual response format

### Step 3: Report Issues

- Document the discrepancy clearly
- Provide examples of expected vs actual behavior
- Submit to backend team for documentation update

---

**Last Updated:** March 2026  
**Consolidation:** Option A executed (19 files → 6 files)  
**Status:** Production Ready
