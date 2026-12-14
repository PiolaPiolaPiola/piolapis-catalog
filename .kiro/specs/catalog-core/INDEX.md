# catalog-core Spec Index

This is the **complete specification for the PiolAPIs Catalog hackathon demo**.

## 📄 Document Structure

### 1. **SPEC_SUMMARY.md** ← **Start here**
   Quick overview: scope, requirements, structure, demo flow
   - 2-min read
   - Best for: Understanding the big picture
   - Use this to brief anyone new to the project

### 2. **requirements.md** ← **User stories + acceptance criteria**
   Detailed functional and non-functional requirements in EARS format
   - 8 requirements covering projects, APIs, endpoints, database, backend, frontend, contracts, demo
   - Each requirement: user story, description, acceptance criteria (GIVEN/WHEN/THEN)
   - Cross-references to task numbers
   - Use this for: Validating implementation against spec

### 3. **design.md** ← **Technical architecture**
   System design, folder structure, database schema, API routes, Zod contracts
   - Database schema (3 tables, migrations)
   - API routes (13 endpoints organized by resource)
   - Zod contracts for all request/response shapes
   - OpenAPI parsing logic
   - Frontend state management approach
   - Error handling strategy
   - Use this for: Code implementation guidance

### 4. **tasks.md** ← **Ordered implementation checklist**
   25 ordered tasks organized in 6 waves
   - Each task leaves the app working
   - Each task has: description, what to do, demo verification, commit message
   - Demo flow preserved after every task
   - Task dependency graph
   - Implementation notes
   - Use this for: Executing the work step by step

### 5. **This file: INDEX.md** ← **Navigation**
   You are here

---

## 🎯 Quick Reference

| Need | Go to |
|------|-------|
| **What am I building?** | SPEC_SUMMARY.md |
| **What are the requirements?** | requirements.md |
| **How is the system designed?** | design.md |
| **What's the first task?** | tasks.md → Task 1 |
| **Which requirement covers X?** | requirements.md → Find req number → Check tasks.md |
| **Is the demo flow working?** | tasks.md → Task 8.2 (demo steps) |

---

## 🚀 Getting Started

1. Read **SPEC_SUMMARY.md** (5 min)
2. Skim **requirements.md** to understand acceptance criteria (10 min)
3. Read **design.md** sections:
   - Folder Layout
   - Database Schema
   - API Routes
   (15 min total — enough to start coding)
4. Open **tasks.md** in your editor and start Task 1
5. After each task, refer to **requirements.md** to verify completion

---

## 📋 What's In Each Document

### SPEC_SUMMARY.md (1 page)
```
- Scope (what's included)
- Out of scope (what's not)
- 8 key requirements (1 line each)
- Folder structure
- 13 API routes
- Database schema (3 tables)
- 25 tasks in 6 waves
- Demo flow checklist
- Design principles
- Commits format
```

### requirements.md (8 requirements)
```
REQ-1: Project Management (create, list, select)
REQ-2: API Registration (upload OpenAPI, parse, store)
REQ-3: Endpoints (list, detail, search, filter)
REQ-4: Persistence (PostgreSQL, Drizzle, migrations)
REQ-5: Backend (Express, TypeScript, error handling)
REQ-6: Frontend (React, MUI, Spanish text)
REQ-7: Shared Contracts (Zod schemas)
REQ-8: Demo Flow (every task leaves app working)
```

### design.md (Technical Details)
```
- Complete folder layout (file by file)
- Database schema (SQL, with migrations)
- 13 API routes (request/response shapes)
- Zod contract examples (5 contract files)
- Error handling (standard response shape)
- OpenAPI parsing logic
- Frontend state management
- Deployment notes (future)
```

### tasks.md (25 Ordered Tasks)
```
Wave 0: Foundation (3 tasks) — Backend, DB, Contracts
Wave 1: Validation (2 tasks) — Schema, Error handler
Wave 2: Backend API (4 tasks) — Projects, APIs, Endpoints
Wave 3: Frontend Setup (4 tasks) — React, Hooks, Services
Wave 4: Frontend UI (7 tasks) — Pages, Components, Router
Wave 5: Integration (5 tasks) — Demo, Docs, Config, Migration

After Task 1: `npm run dev` and verify no errors
After Task 25: Demo is production-ready
```

---

## 🔄 Task Flow

```
Task 1-3: Setup (dev tools, database, contracts)
   ↓ (commit after each)
   ✅ App compiles, no errors

Task 4-5: Database (tables, validation)
   ↓
   ✅ App compiles, database schema ready

Task 6-9: Backend API (routes, OpenAPI parser)
   ↓
   ✅ All backend endpoints work (test with curl/Postman)
   ✅ DEMO STEP 1 WORKS: Register an API

Task 10-13: Frontend Setup (React, services, hooks)
   ↓
   ✅ Frontend loads, no 404s, calls API

Task 14-20: Frontend Pages (UI for projects, APIs, endpoints)
   ↓
   ✅ DEMO FLOW WORKS: Create project → Register API → View endpoints

Task 21-25: Integration (full demo, docs, final check)
   ↓
   ✅ PRODUCTION READY: Judges see working demo
```

---

## ✅ Success Criteria

After completing the spec:

- [ ] All 8 requirements are met (checked against requirements.md)
- [ ] All 25 tasks are done (checked against tasks.md)
- [ ] Demo flow works: Create project → Register API → Browse endpoints
- [ ] No console errors or warnings
- [ ] All code is in English except user-facing text (Spanish)
- [ ] All commits follow the format: `feat(...): ... (REQ-X)`
- [ ] README is complete and explains AWS services
- [ ] Database migrations work on fresh PostgreSQL

---

## 📞 Cross-References

**To find what implements a requirement:**

1. Go to `requirements.md`
2. Find the requirement (e.g., REQ-2)
3. Note the task references (e.g., "REQ-2: Tasks 7, 8, 15")
4. Open `tasks.md` and go to those tasks

**To find what a task covers:**

1. Go to `tasks.md`
2. Find the task (e.g., Task 8)
3. Note the references (e.g., "REQ-2")
4. Go to `requirements.md` and find REQ-2

---

## 🎓 For Code Review

Use these sections to verify completeness:

1. **Folder structure matches** `design.md` → Folder Layout
2. **Database tables match** `design.md` → Database Schema
3. **API routes match** `design.md` → API Routes
4. **Zod schemas match** `design.md` → Zod Contracts
5. **Each route validates with zod** → `requirements.md` REQ-5.2
6. **Error responses are standard** → `requirements.md` REQ-5.3
7. **UI text is in Spanish** → `requirements.md` REQ-6.4
8. **Demo flow works** → `requirements.md` REQ-8.2

---

## 💡 Tips

- **Stuck on a task?** Read the corresponding requirement in `requirements.md` to understand what success looks like
- **Not sure how to implement something?** Check the design section in `design.md` for the technical approach
- **Demo broken?** Go to `tasks.md` → Task 8.2 and check each step
- **Need to explain the project?** Use `SPEC_SUMMARY.md` for a 2-min overview
- **Reviewers want details?** Send `requirements.md` and `design.md`

---

## 📂 Files Included

```
.kiro/specs/catalog-core/
├── .config.kiro          ← Spec metadata
├── INDEX.md              ← You are here
├── SPEC_SUMMARY.md       ← Quick start
├── requirements.md       ← Detailed requirements (REQ-1 to REQ-8)
├── design.md             ← Technical design and architecture
└── tasks.md              ← 25 ordered implementation tasks
```

---

## 🏁 Next Steps

1. **Read:** SPEC_SUMMARY.md (5 min)
2. **Understand:** requirements.md, sections REQ-1 to REQ-3 (10 min)
3. **Review:** design.md sections: Folder Layout, API Routes (10 min)
4. **Start:** Open tasks.md, Task 1, and begin coding

**After 25 tasks, the hackathon demo is complete and ready for submission.**

---

**Last updated:** 13 Dec 2026  
**Status:** ✅ Complete and ready for implementation  
**Scope:** Hackathon demo (projects, API registration, endpoints)  
**Duration:** ~20-30 hours for a solo developer (all 25 tasks)

