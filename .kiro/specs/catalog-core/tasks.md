# Implementation Plan: catalog-core (Hackathon Demo)

## Overview

This is a **delivery plan** for the hackathon demo scope: projects, API registration, and endpoint browsing. Each task leaves the app working and preserves the demo flow (register API → view endpoints). After each task, run `npm run dev` and confirm no console errors, then commit with a conventional message.

**Commits:** One per task. Use `feat(scope): description (REQ-X)` format with requirement reference.

**Demo Flow Checklist After Each Task:**
- [ ] `npm run dev` starts without errors
- [ ] Frontend loads at http://localhost:5173 without 404s
- [ ] Backend API responds at http://localhost:3000
- [ ] No console warnings or red errors

---

## Tasks

- [x] 0 Git Branch: Create feat/catalog-core
  - Create branch `feat/catalog-core` from `master` (done on 13 Dec 2026, no commit needed)
  - Confirm `git branch --show-current` returns `feat/catalog-core`
  - All later commits go to this branch. Never commit to `master`.

- [ ] 1 Backend Setup: Express, TypeScript, Environment
  - Initialize Node.js backend with Express and TypeScript
  - Set up environment validation with zod (`src/config/env.ts`)
  - Configure CORS, body parsing, request logging middleware
  - Create centralized error handler middleware
  - Add health check endpoint `GET /health` (no auth required)
  - **Commit:** `feat(backend): setup express server with middleware`

- [ ] 2 Database: PostgreSQL Connection and Drizzle ORM
  - Install Drizzle ORM and PostgreSQL adapter
  - Create `src/db/connection.ts` for Drizzle client
  - Set up `drizzle.config.ts` for migrations
  - Create `src/db/migrations/` folder and first migration placeholder
  - **Commit:** `feat(database): setup drizzle orm and postgres connection`

- [ ] 3 Shared Contracts: Zod Schemas for All Endpoints
  - Create `shared/contracts/` folder structure
  - Implement `common/errors.schemas.ts` with API error shape
  - Implement `common/pagination.schemas.ts`
  - Implement `projects/projects.schemas.ts` (create, list)
  - Implement `apis/apis.schemas.ts` (register, list)
  - Implement `endpoints/endpoints.schemas.ts` (list, detail)
  - Create `shared/contracts/index.ts` with re-exports
  - **Commit:** `feat(contracts): define zod schemas for all endpoints (REQ-7)`

- [ ] 4 Database Schema: Create Projects, APIs, Endpoints Tables
  - Create `src/db/schema/projects.ts` with Drizzle table definitions
  - Create `src/db/schema/apis.ts` with projects_apis table
  - Create `src/db/schema/endpoints.ts` with projects_endpoints table
  - Export all from `src/db/schema/index.ts`
  - Create migration SQL files in `src/db/migrations/`:
    - `001_create_projects.sql`
    - `002_create_apis.sql`
    - `003_create_endpoints.sql`
  - **Commit:** `feat(database): create projects, apis, endpoints tables (REQ-4)`

- [ ] 4a Database Migration Scripts (runs right after task 4)
  - Create `npm run db:migrate` script in `backend/package.json`:
    - Runs Drizzle migrations from `src/db/migrations/`
    - Runs sequentially, tracks applied migrations
  - Migrations run as a separate command, never at app startup
  - Create `npm run db:rollback` script (optional, for development)
  - Document in README: "Before running the app, run migrations"
  - Verify migrations work on a fresh database
  - **Commit:** `feat(database): add migration scripts and documentation (REQ-4)`

- [ ] 5 Backend: Validation Middleware and Error Handler
  - Create `src/middleware/validation.ts` to validate requests with zod
  - Create `src/middleware/error-handler.ts` to catch and format errors
  - Register both in Express app (`src/app.ts`)
  - Ensure all error responses follow standard shape with `requestId`
  - **Commit:** `feat(backend): add zod validation and error handling middleware (REQ-5)`

- [ ] 6 Backend: Projects Routes and Controller
  - Create `src/routes/projects.routes.ts` with:
    - `POST /projects` (create)
    - `GET /projects` (list with pagination)
    - `GET /projects/:id` (get one)
    - `DELETE /projects/:id` (delete)
  - Create `src/controllers/projects.controller.ts` with handler functions
  - Create `src/services/projects.service.ts` with database queries
  - Register routes in `src/app.ts`
  - Test manually with curl or Postman
  - **Commit:** `feat(projects): implement create, list, delete endpoints (REQ-1)`

- [ ] 7 Backend: OpenAPI Parser Utility
  - Create `src/utils/openapi-parser.ts` with function:
    - `parseOpenApiDocument(content: string): { name, version, owner?, basePath, endpoints }`
  - Parse JSON/YAML OpenAPI 3.0 or 3.1
  - Validate against OpenAPI schema
  - Extract endpoints: for each path and method, collect method, path, summary, parameters, requestBody, responses
  - Return parsed metadata and endpoint list
  - Handle errors gracefully (invalid JSON, unsupported version, missing fields)
  - **Commit:** `feat(utils): implement openapi parser for contract extraction (REQ-2)`

- [ ] 8 Backend: APIs Routes and Controller (Register, List)
  - Create `src/routes/apis.routes.ts` with:
    - `POST /projects/:projectId/apis` (register API with OpenAPI)
    - `GET /projects/:projectId/apis` (list APIs in project)
    - `GET /apis/:apiId` (get one API)
    - `DELETE /apis/:apiId` (delete)
  - Create `src/controllers/apis.controller.ts`
  - Create `src/services/apis.service.ts`:
    - Call OpenAPI parser on uploaded document
    - Validate uniqueness (projectId + name + version)
    - Insert API and all extracted endpoints into database
  - Register routes in `src/app.ts`
  - **Demo step 1 works:** Register an API
  - **Commit:** `feat(apis): implement register and list endpoints (REQ-2)`

- [ ] 9 Backend: Endpoints Routes and Controller (List, Detail)
  - Create `src/routes/endpoints.routes.ts` with:
    - `GET /apis/:apiId/endpoints` (list endpoints, support search and pagination)
    - `GET /endpoints/:endpointId` (get one endpoint with full details)
  - Create `src/controllers/endpoints.controller.ts`
  - Create `src/services/endpoints.service.ts`
  - Implement search filter on path and summary (substring, case-insensitive)
  - Return full schemas (parameters, requestBody, responses) in detail view
  - Register routes in `src/app.ts`
  - **Demo step 2 works:** View endpoints
  - **Commit:** `feat(endpoints): implement list and detail endpoints (REQ-3)`

- [ ] 10 Frontend: Vite Project Setup and MUI Theme
  - Initialize frontend with `npm create vite -- --template react-ts`
  - Install MUI: `@mui/material @emotion/react @emotion/styled`
  - Install other deps: `axios react-router-dom react-hook-form zod`
  - Create `src/styles/variables.css` with design tokens (colors, spacing, fonts) from mockup
  - Create MUI theme in `src/theme.ts` using tokens
  - Create global styles in `src/styles/globals.css`
  - Set up routing in `src/App.tsx` (placeholder routes)
  - **Commit:** `feat(frontend): initialize vite react project with mui theme`

- [ ] 11 Frontend: Spanish UI Constants
  - Create `src/constants/texts.ts` with all user-facing text in Spanish
  - Include keys for:
    - Project management (create, list, select, delete)
    - API registration (upload, paste, metadata form, validation messages)
    - Endpoints browser (table headers, search, detail view)
    - Error messages, loading states, success messages
  - Export as single `T` object for use throughout app
  - **Commit:** `feat(frontend): add spanish ui constants (REQ-6)`

- [ ] 12 Frontend: API Client Services
  - Create `src/services/api-client.ts` with axios instance:
    - Base URL from env (`VITE_API_BASE_URL` or localhost:3000)
    - Request/response interceptors for logging
    - Error handling that maps API errors to frontend
  - Create `src/services/projects-api.ts` with functions:
    - `createProject(data)`, `listProjects(pagination)`, `getProject(id)`, `deleteProject(id)`
  - Create `src/services/apis-api.ts`:
    - `registerApi(projectId, data)`, `listApis(projectId, pagination)`, `getApi(id)`, `deleteApi(id)`
  - Create `src/services/endpoints-api.ts`:
    - `listEndpoints(apiId, { search?, page?, pageSize? })`, `getEndpoint(id)`
  - All services use types from `shared/contracts/`
  - **Commit:** `feat(frontend): implement api client services (REQ-6)`

- [ ] 13 Frontend: Custom Hooks for Data Fetching
  - Create `src/hooks/useProjects.ts`: fetch projects, create, delete
  - Create `src/hooks/useApis.ts`: fetch APIs for a project, register new
  - Create `src/hooks/useEndpoints.ts`: fetch endpoints for an API, search
  - Each hook handles loading, error, and data states
  - Each hook includes functions to trigger API calls
  - **Commit:** `feat(frontend): implement custom hooks for data fetching`

- [ ] 14 Frontend: Projects View (List, Create, Select)
  - Create `src/pages/ProjectsPage.tsx`:
    - Display list of projects with name, API count, creation date
    - "Create Project" button opens modal
    - Clicking a project selects it and navigates to APIs view
  - Create `src/components/ProjectForm.tsx` (modal for creating project)
  - Create `src/components/ProjectCard.tsx` (display project info)
  - Use `useProjects()` hook for data
  - Show loading and error states
  - **Demo works:** Select or create project
  - **Commit:** `feat(frontend): implement projects list and creation (REQ-1)`

- [ ] 15 Frontend: API Registration Flow (Upload/Paste OpenAPI, Confirm Metadata)
  - Create `src/pages/RegisterApiModal.tsx` (modal or page):
    - File upload input (accept .json, .yaml, .yml)
    - Or: "Paste JSON/YAML" textarea
    - On file/paste: send to backend for parsing
    - Display parsed metadata form:
      - name (editable, extracted or manual)
      - version (editable, extracted or manual)
      - owner (optional)
      - basePath (optional)
      - Endpoint count (readonly)
    - "Save" and "Cancel" buttons
    - Show validation errors inline
  - Create `src/components/OpenApiUploadField.tsx` (file or text input)
  - Use `useApis()` hook to register
  - After successful registration, show success message and redirect to APIs view
  - **Demo works:** Register an API
  - **Commit:** `feat(frontend): implement api registration flow (REQ-2)`

- [ ] 16 Frontend: APIs List View (Show Registered APIs)
  - Create `src/pages/ApisPage.tsx`:
    - Display list of APIs in selected project
    - Each API card shows: name, version, owner, endpoint count, creation date
    - "Register API" button opens RegisterApiModal
    - Click on API card to view endpoints
  - Use `useApis(projectId)` hook
  - Show loading and error states
  - Support delete with confirmation
  - **Commit:** `feat(frontend): implement apis list view (REQ-2)`

- [ ] 17 Frontend: Endpoints Table (List Endpoints with Search)
  - Create `src/pages/EndpointsPage.tsx`:
    - Display table of endpoints for selected API
    - Columns: method (color-coded), path, summary, parameters count, request body (yes/no)
    - Search box: filters path and summary (real-time)
    - Click row to view endpoint details
  - Create `src/components/EndpointTable.tsx`
  - Create `src/components/MethodChip.tsx` (color-coded GET, POST, etc.)
  - Use `useEndpoints(apiId, { search })` hook
  - Support pagination if many endpoints
  - **Demo works:** View endpoints list
  - **Commit:** `feat(frontend): implement endpoints table with search (REQ-3)`

- [ ] 18 Frontend: Endpoint Detail View (Full Contract)
  - Create `src/pages/EndpointDetailPanel.tsx` (side panel or modal):
    - Display full endpoint contract:
      - Method + path
      - Summary and description
      - Parameters (table: name, in [path/query/header], type, required, description)
      - Request body schema (if present)
      - Responses (by status code: 200, 201, 400, etc. with schema)
  - Create `src/components/SchemaViewer.tsx` (render JSON schema in tree):
    - Collapsible fields
    - Type indicators (string, integer, object, array, etc.)
    - Required indicator (*)
    - Description inline
    - "Copy" button copies schema to clipboard
  - Use `useEndpoints().getEndpoint(id)` to fetch full details
  - **Demo works:** View endpoint details
  - **Commit:** `feat(frontend): implement endpoint detail view with schema viewer (REQ-3)`

- [ ] 19 Frontend: Routing and Navigation
  - Set up React Router in `src/App.tsx`:
    - Route `/projects` → ProjectsPage
    - Route `/projects/:projectId/apis` → ApisPage
    - Route `/projects/:projectId/apis/:apiId/endpoints` → EndpointsPage
    - Route `/endpoints/:endpointId` → EndpointDetailPanel (overlay or modal)
  - Add top navigation bar with:
    - App logo and name
    - Project selector (dropdown or button)
    - Breadcrumb or nav links
  - Persist selected project in component state (or URL param)
  - **Commit:** `feat(frontend): setup react router and navigation`

- [ ] 20 Frontend: Error and Loading UI Components
  - Create `src/components/ErrorAlert.tsx`: display error messages with code and details
  - Create `src/components/LoadingSpinner.tsx`: centered spinner
  - Create `src/components/ConfirmDialog.tsx`: confirm before delete
  - Use in all pages/components for consistency
  - **Commit:** `feat(frontend): add error and loading ui components`

- [ ] 21 Integration Test: Register API → View Endpoints (Full Demo Flow)
  - Start backend: `npm run dev` in backend folder
  - Start frontend: `npm run dev` in frontend folder
  - Manually test full flow:
    1. Create a project
    2. Register demo API using `docs/examples/demo-openapi.yaml`. Create this file in this task if it does not exist: a small valid OpenAPI 3.1 document committed to the repo. Do not use `docs/mockup/` (it is gitignored)
    3. View API endpoints
    4. Click an endpoint, view full details
    5. Search endpoints, verify filtering
    6. Test error cases (invalid OpenAPI, duplicate name)
  - Verify no console errors or warnings
  - Verify all data persists across page reloads
  - **Commit:** `feat(demo): full integration test of register and browse flow (REQ-8)`

- [ ] 22 Documentation: README for Hackathon Submission
  - Create `README.md` in repo root with:
    - **Problem:** API contract standardization and audit
    - **Solution:** One-line description of catalog-core scope
    - **Architecture:** Diagram or description of backend/frontend/database
    - **AWS Services Used:** PostgreSQL RDS, Bedrock (future), Amplify (deployment)
    - **How to Run:**
      - Backend: `cd backend && npm install && npm run db:migrate && npm run dev`
      - Frontend: `cd frontend && npm install && npm run dev`
    - **Demo Flow:** Step-by-step instructions for judges
    - **Team:** One person (or list team members)
  - Create `.env.example` with required variables:
    - `DATABASE_URL`
    - `NODE_ENV`
    - `PORT`
    - `VITE_API_BASE_URL` (frontend)
  - **Commit:** `docs: add readme and env.example for hackathon submission`

- [ ] 24 Environment Variables and Configuration
  - Create `backend/.env.example` with:
    - `DATABASE_URL=postgresql://user:pass@localhost:5432/catalog`
    - `NODE_ENV=development`
    - `PORT=3000`
  - Create `frontend/.env.example` with:
    - `VITE_API_BASE_URL=http://localhost:3000`
  - Add `.env*` to `.gitignore` (never commit local secrets)
  - Create `backend/src/config/env.ts` to validate env at startup
  - **Commit:** `feat(config): add environment variables and validation`

- [ ] 25 Final Demo Verification
  - Confirm demo flow works end-to-end without errors
  - Verify no console warnings
  - Test on fresh database (drop and recreate)
  - Verify repo is clean (no uncommitted changes)
  - Verify all code is in English except user-facing text (Spanish)
  - Verify commits follow convention (`feat(...): ..., (REQ-X)`)
  - Create a demo checklist document: `docs/DEMO_CHECKLIST.md`
  - **Commit:** `docs: add demo checklist and final verification`

---

## Task Dependency Graph

```json
{
  "waves": [
    {
      "id": 0,
      "name": "Foundation",
      "tasks": ["1", "2", "3"]
    },
    {
      "id": 1,
      "name": "Database and Validation",
      "tasks": ["4", "4a", "5"]
    },
    {
      "id": 2,
      "name": "Backend API",
      "tasks": ["6", "7", "8", "9"]
    },
    {
      "id": 3,
      "name": "Frontend Setup",
      "tasks": ["10", "11", "12", "13"]
    },
    {
      "id": 4,
      "name": "Frontend Pages and Components",
      "tasks": ["14", "15", "16", "17", "18", "19", "20"]
    },
    {
      "id": 5,
      "name": "Integration and Docs",
      "tasks": ["21", "22", "24", "25"]
    }
  ]
}
```

---

## Notes

- **Demo Priority:** Every task preserves the demo flow. If a task would break the flow, restructure the work.
- **Commits:** One commit per task, never skip or combine. Commit message is the task title + REQ reference.
- **Testing:** Manual testing each task. Automated tests are out of scope for hackathon.
- **Database:** Fresh PostgreSQL instance for each test run. Reset with `DROP SCHEMA public CASCADE; CREATE SCHEMA public;`
- **OpenAPI Parsing:** Start simple (parse JSON, extract paths and methods). Advanced features (request/response validation, schema deref) are future work.
- **Frontend:** No external state management (Redux, Zustand). Use React hooks and custom hooks for simplicity.
- **Error Handling:** All errors follow the standard shape. Never expose stack traces or SQL to the frontend.

