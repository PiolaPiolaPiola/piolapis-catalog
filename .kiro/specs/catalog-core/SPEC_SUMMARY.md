# catalog-core Spec Summary

## 🎯 Scope

The **catalog-core** spec defines the minimum viable scope for the **PiolAPIs Catalog hackathon demo**. It enables:

1. **Projects:** Create, list, and select projects to organize APIs
2. **API Registration:** Upload an OpenAPI 3.x document (JSON/YAML) to register an API
3. **Endpoints:** Browse and view full contract details of endpoints
4. **Persistence:** PostgreSQL + Drizzle ORM with SQL migrations
5. **Backend:** Express + TypeScript, Zod validation, standard error responses
6. **Frontend:** React + TypeScript (Vite) + MUI, Spanish UI text

## ❌ Out of Scope (for this sprint)

- Audit (deterministic or semantic with Bedrock)
- Entity management and data-first validation
- Standards configuration
- Export (Postman, OpenAPI, Markdown)
- Deployment (AWS infrastructure)
- Automated testing
- Authentication

---

## 📋 Key Requirements

### 1. Projects (REQ-1)
- Create, list, delete projects
- Select active project for API operations
- Each project groups APIs and entities

### 2. API Registration (REQ-2)
- Upload/paste OpenAPI 3.x document (JSON or YAML)
- Backend parses and validates OpenAPI
- Extracts: name, version, owner, basePath, endpoints
- User can edit extracted metadata before saving
- Prevent duplicate name+version per project

### 3. Endpoints (REQ-3)
- List all endpoints in an API
- Search by path or summary (real-time filter)
- View full endpoint details:
  - Method, path, summary, description
  - Parameters (path, query, header) with types and requirements
  - Request body schema
  - Response schemas by status code

### 4. Database (REQ-4)
- PostgreSQL on Amazon RDS
- Tables: `projects`, `projects_apis`, `projects_endpoints`
- Drizzle ORM for type-safe queries
- SQL migrations in `src/db/migrations/` run separately (not at app startup)

### 5. Backend (REQ-5)
- Express server with TypeScript
- Zod validation at route boundary
- Standard error shape with open error codes
- Routes for projects, APIs, endpoints

### 6. Frontend (REQ-6)
- React + TypeScript (Vite) + MUI
- All user-facing text in Spanish from `src/constants/texts.ts`
- Code and documentation in English
- Responsive design matching mockup color scheme

### 7. Shared Contracts (REQ-7)
- Zod schemas in `shared/contracts/`
- Defined: projects, apis, endpoints, common (errors, pagination)
- Both backend and frontend use the same schemas
- Type-safe across the full stack

### 8. Demo Flow (REQ-8)
- **Every task leaves the app working**
- Demo flow: register API → view endpoints → no errors
- After each task, verify with `npm run dev` and manual testing

---

## 🗂️ Folder Structure

```
backend/
├── src/
│   ├── app.ts                      # Express setup
│   ├── server.ts                   # Entry point
│   ├── config/env.ts               # Env validation
│   ├── routes/
│   │   ├── projects.routes.ts
│   │   ├── apis.routes.ts
│   │   └── endpoints.routes.ts
│   ├── controllers/                # Route handlers
│   ├── services/                   # Business logic
│   ├── db/
│   │   ├── connection.ts           # Drizzle client
│   │   ├── schema/                 # Table definitions
│   │   └── migrations/             # SQL migration files
│   ├── utils/openapi-parser.ts    # Parse OpenAPI
│   └── middleware/
│       ├── validation.ts           # Zod middleware
│       └── error-handler.ts        # Error formatting

frontend/
├── src/
│   ├── pages/
│   │   ├── ProjectsPage.tsx
│   │   ├── ApisPage.tsx
│   │   ├── RegisterApiModal.tsx
│   │   ├── EndpointsPage.tsx
│   │   └── EndpointDetailPanel.tsx
│   ├── components/                 # Reusable components
│   ├── hooks/                      # Custom hooks for data
│   ├── services/                   # API client
│   ├── constants/texts.ts         # Spanish UI text
│   └── theme.ts                    # MUI theme

shared/contracts/
├── common/
│   ├── errors.schemas.ts
│   ├── pagination.schemas.ts
│   └── envelope.schemas.ts
├── projects/projects.schemas.ts
├── apis/apis.schemas.ts
├── endpoints/endpoints.schemas.ts
└── index.ts                        # Re-exports
```

---

## 🔌 API Routes

### Projects
- `POST /projects` → Create
- `GET /projects` → List (paginated)
- `GET /projects/:id` → Get one
- `DELETE /projects/:id` → Delete

### APIs
- `POST /projects/:projectId/apis` → Register API
- `GET /projects/:projectId/apis` → List APIs
- `GET /apis/:apiId` → Get one
- `DELETE /apis/:apiId` → Delete

### Endpoints
- `GET /apis/:apiId/endpoints` → List (search, paginate)
- `GET /endpoints/:endpointId` → Get one (full details)

---

## 💾 Database Schema

**projects**
```sql
id (UUID, PK), name, description, created_at, updated_at
```

**projects_apis**
```sql
id (UUID, PK), project_id (FK), name, version, owner, base_path,
open_api_document, parsed_endpoints_count, created_at, updated_at
UNIQUE(project_id, name, version)
```

**projects_endpoints**
```sql
id (UUID, PK), api_id (FK), method, path, summary, description,
parameters (JSONB), request_body (JSONB), responses (JSONB), created_at
```

---

## 🛠️ Implementation (25 Tasks)

### Wave 0: Foundation (3 tasks)
1. Backend setup: Express, TypeScript, middleware
2. Database: Drizzle ORM, PostgreSQL connection
3. Shared contracts: Zod schemas for all endpoints

### Wave 1: Database & Validation (2 tasks)
4. Create tables and migrations (SQL files)
5. Add validation middleware and error handler

### Wave 2: Backend API (4 tasks)
6. Projects CRUD endpoints
7. OpenAPI parser utility
8. APIs registration and listing
9. Endpoints listing and detail

### Wave 3: Frontend Setup (4 tasks)
10. Vite + React + TypeScript + MUI
11. Spanish UI constants
12. API client services
13. Custom hooks for data fetching

### Wave 4: Frontend UI (7 tasks)
14. Projects list and creation
15. API registration flow (upload/paste/confirm)
16. APIs list view
17. Endpoints table with search
18. Endpoint detail view with schema viewer
19. React Router setup
20. Error and loading UI

### Wave 5: Integration & Docs (5 tasks)
21. Full demo flow integration test
22. README for hackathon submission
23. Database migration scripts
24. Environment variables
25. Final demo verification

---

## ✅ Demo Flow (REQ-8)

After **every task**, verify:

```bash
# Terminal 1: Backend
cd backend
npm run dev

# Terminal 2: Frontend
cd frontend
npm run dev

# Terminal 3: Browser
http://localhost:5173
```

**Flow:**
1. ✅ App loads (no 404s, no console errors)
2. ✅ Create a project
3. ✅ Register an API (upload demo OpenAPI file)
4. ✅ View endpoints list
5. ✅ Click an endpoint, view full details
6. ✅ No console warnings or errors

**After task 25, demo is production-ready for judges.**

---

## 🔑 Key Design Principles

1. **Single Source of Truth:** PostgreSQL. No local state diverges.
2. **Type Safety:** Zod at route boundary. TypeScript throughout.
3. **Standard Responses:** All endpoints return structured errors with open codes.
4. **Demo Priority:** Every task preserves the core flow.
5. **No Skipped Steps:** One commit per task with conventional message format.

---

## 📝 Commits

Format: `feat(scope): description (REQ-X)`

Example:
```bash
git add .
git commit -m "feat(backend): setup express server with middleware"
git commit -m "feat(database): create projects, apis, endpoints tables (REQ-4)"
git commit -m "feat(frontend): implement projects list and creation (REQ-1)"
```

**Never push yet.** Commits stay local until the user decides.

---

## 🚀 After Hackathon

Future work (out of current scope):
- Audit with Bedrock (semantic analysis)
- Standards configuration UI
- Entity management (data-first)
- Export formats (Postman, OpenAPI, Markdown)
- AWS deployment (Amplify, RDS setup)
- Automated tests
- Authentication and multi-tenancy

---

## 📚 Reference Files

- Requirements: `.kiro/specs/catalog-core/requirements.md`
- Design: `.kiro/specs/catalog-core/design.md`
- Tasks: `.kiro/specs/catalog-core/tasks.md`
- Mockup: `docs/mockup/src/main.jsx` (read-only reference for UI)
- Project Config: `docs/project-config.md`
- Hackathon Rules: `docs/hackathon-requirements.md`

---

**Status:** ✅ Spec complete and ready for implementation.

Next step: Run task 1 to set up the backend.

