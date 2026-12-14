# Requirements Document

## Introduction

The catalog-core spec defines the minimum viable scope for the **PiolAPIs Catalog hackathon demo**. It enables teams to register OpenAPI contracts, organize them by project, and explore endpoints. This spec supports the hackathon flow: *register an API → view endpoints → audit (future)*.

The scope is narrowly focused on data persistence, API registration, and endpoint browsing. AI auditing, entity management, standards configuration, and export are out of scope for this sprint.

## Glossary

- **Project:** A container that groups APIs, entities, and standards. Each project has a name and belongs to one "account" (implicit in the demo).
- **API:** A RESTful service registered via OpenAPI 3.x document (JSON or YAML). Stored with name, version, owner, base path, and parsed endpoints.
- **Endpoint:** A single operation (GET, POST, etc.) on a path. Contains method, path, summary, parameters, request and response schemas.
- **OpenAPI Document:** An industry-standard contract (OAS 3.0 or 3.1) that describes an API's structure, versioning, and operations.
- **Zod Schema:** TypeScript validation schema colocated with the backend in `shared/contracts/` for request and response shapes.
- **Persistence:** PostgreSQL on Amazon RDS with Drizzle ORM. Migrations as SQL files, run separately before app startup.

## Requirements

### Requirement 1: Project Management — Create, List, Select

#### User Story
As a developer, I want to organize multiple APIs into projects so that I can manage related APIs together (team APIs, versioned APIs, audit runs per project).

#### Description
The app must support creating projects, listing all projects, and selecting one as the active context for API registration and browsing.

#### Acceptance Criteria

**1.1 Create Project**
- GIVEN a user is on the Projects view
- WHEN the user clicks "New Project" and enters a project name and description
- THEN the project is created in PostgreSQL and appears in the project list
- AND the new project is automatically selected as active

**1.2 List Projects with Pagination**
- GIVEN the Projects view is open
- WHEN projects exist in the database
- THEN all projects are listed with name, API count, and date created
- AND the list supports pagination (limit 10 per page by default)

**1.3 Select Project**
- GIVEN the Projects list is displayed
- WHEN a user clicks on a project
- THEN the project becomes active
- AND all subsequent operations (register API, view endpoints) operate within that project's scope

**1.4 Delete Project** *(optional for demo but useful)*
- GIVEN a project is selected
- WHEN the user clicks delete and confirms
- THEN the project and all its associated APIs are deleted from the database

### Requirement 2: API Registration — Import OpenAPI Document

#### User Story
As a developer, I want to register my API by uploading an OpenAPI 3.x contract (JSON or YAML) so that the catalog automatically parses and stores its endpoints and metadata.

#### Description
Users can upload or paste an OpenAPI document. The backend parses the document, extracts metadata and endpoints, validates the structure, and stores everything in PostgreSQL. The frontend shows parsed metadata and allows manual override of extracted fields.

#### Acceptance Criteria

**2.1 Upload OpenAPI File**
- GIVEN the user is in the APIs section of an active project
- WHEN the user clicks "Register API" and selects a JSON or YAML file
- THEN the file is sent to the backend for parsing
- AND the backend validates the OpenAPI structure (version 3.0 or 3.1)
- AND if valid, the parsed metadata is returned to the frontend

**2.2 Paste OpenAPI Content**
- GIVEN the register API modal is open
- WHEN the user clicks "Paste JSON/YAML" and pastes a valid OpenAPI document
- THEN the same parsing and validation occurs as file upload
- AND the backend rejects invalid content with an error message

**2.3 Extract and Display Metadata**
- GIVEN an OpenAPI document has been parsed
- WHEN the parsing completes successfully
- THEN the frontend displays extracted fields:
  - API name (from `info.title`)
  - Version (from `info.version`)
  - Owner (optional, manually entered or from `info.x-owner` extension)
  - Base path (computed from `servers[0].url` or default to `/api/v1`)
  - Number of endpoints detected
- AND the user can edit all fields except the endpoint count before saving

**2.4 Validate Required Fields**
- GIVEN the parsed data is ready to save
- WHEN the user clicks "Save and Register"
- THEN the backend validates that name, version, and projectId are provided
- AND if any are missing, the frontend shows field-level errors
- AND the API is not registered until all required fields are filled

**2.5 Store API in Database**
- GIVEN all metadata is valid
- WHEN the user confirms registration
- THEN the API record is inserted into the `projects_apis` table with:
  - id (UUID)
  - projectId (FK to projects)
  - name, version, owner, basePath
  - openApiDocument (full JSON as text)
  - parsedEndpointsCount
  - createdAt, updatedAt
- AND each endpoint from the OpenAPI document is inserted into `projects_endpoints` table

**2.6 Prevent Duplicate Registration**
- GIVEN an API with the same name and version already exists in the project
- WHEN a user tries to register it again
- THEN the backend returns a 409 Conflict error
- AND the frontend shows a message: "API [name] v[version] is already registered in this project"

### Requirement 3: Endpoints — List and View

#### User Story
As a developer, I want to see all endpoints of a registered API and view the details of each one (method, path, parameters, request/response schemas) so that I can understand and audit the contract.

#### Description
Users can browse endpoints within an API. Each endpoint shows full contract details: method, path, description, parameters, request body schema, and response schemas for each HTTP status code.

#### Acceptance Criteria

**3.1 List Endpoints for an API**
- GIVEN a project is selected and an API is chosen
- WHEN the Endpoints view is opened
- THEN all endpoints are listed in a table with columns:
  - Method (GET, POST, etc., color-coded)
  - Path
  - Summary (one-line description)
  - Parameters count (number of path/query params)
  - Request body (yes/no indicator)
- AND the list is sorted by method then path

**3.2 Search and Filter Endpoints**
- GIVEN the endpoints list is visible
- WHEN the user types in the search box
- THEN endpoints are filtered by path or summary (substring match, case-insensitive)
- AND the results update in real-time

**3.3 View Endpoint Details**
- GIVEN an endpoint is selected or clicked
- WHEN the detail view opens
- THEN the following are displayed:
  - Full path with method (e.g., "GET /api/v1/payments/{id}")
  - Summary and description
  - Parameters: path, query, and header parameters with type and requirement
  - Request body: JSON schema (if present) in a formatted view
  - Responses: for each HTTP status code (200, 201, 400, etc.):
    - Status code and reason phrase
    - Response schema (formatted JSON)
    - Description

**3.4 Display Schemas in Readable Format**
- GIVEN an endpoint detail is shown
- WHEN schemas are rendered
- THEN JSON schemas are displayed in a collapsible tree with:
  - Field name and type (string, integer, object, array, etc.)
  - Required indicator (*)
  - Description (if present)
- AND nested objects can be expanded/collapsed

**3.5 Copy Schema as JSON**
- GIVEN a schema is displayed in the detail view
- WHEN the user clicks "Copy" on the schema section
- THEN the JSON is copied to the clipboard
- AND a toast shows "Copied to clipboard"

### Requirement 4: Persistence — PostgreSQL with Drizzle ORM

#### User Story
As a backend developer, I want to persist projects, APIs, and endpoints reliably so that data survives restarts and can be queried efficiently.

#### Description
The backend uses PostgreSQL on Amazon RDS with Drizzle ORM for type-safe queries. Database schema is defined in `src/db/schema/` and migrations are SQL files in `src/db/migrations/` run outside the app startup.

#### Acceptance Criteria

**4.1 Database Schema**
- GIVEN the app is deployed
- WHEN migrations have been run (`npm run db:migrate`)
- THEN the following tables exist:
  - `projects` (id, name, description, createdAt, updatedAt)
  - `projects_apis` (id, projectId, name, version, owner, basePath, openApiDocument, createdAt, updatedAt)
  - `projects_endpoints` (id, apiId, method, path, summary, parameters, requestBody, responses, createdAt)
- AND foreign keys enforce referential integrity

**4.2 Migrations Run Separately**
- GIVEN the app code is deployed
- WHEN migrations are run (`npm run db:migrate`)
- THEN all pending migrations execute sequentially
- AND the app startup does NOT run migrations (migrations are a separate step)
- AND rolling back or replaying migrations is possible with `npm run db:rollback`

**4.3 Type-Safe Queries**
- GIVEN Drizzle ORM is configured
- WHEN backend code queries projects, APIs, or endpoints
- THEN queries are type-checked at build time (TypeScript)
- AND invalid column names or types result in compile errors

**4.4 Zod Validation at Route Boundary**
- GIVEN an HTTP request arrives at the backend
- WHEN the route handler is invoked
- THEN the request body, params, and query are validated against zod schemas from `shared/contracts/`
- AND if validation fails, a 400 error is returned with structured error details

### Requirement 5: Backend — Express, TypeScript, Error Handling

#### User Story
As a backend engineer, I want a type-safe, standards-compliant Express server with centralized validation and error handling so that all APIs respond consistently.

#### Description
The backend is Node.js + TypeScript with Express. All requests are validated with zod at the route boundary. All responses follow a standard shape with open error codes (never enum). Database access uses Drizzle ORM.

#### Acceptance Criteria

**5.1 Express Server Setup**
- GIVEN the backend is started (`npm run dev`)
- WHEN the server initializes
- THEN it listens on port 3000 (or configurable via `PORT` env var)
- AND middleware includes:
  - JSON body parsing (limit: 1MB)
  - CORS (allow requests from frontend origin)
  - Request logging (method, path, response status)
  - Error handling (centralized error middleware)

**5.2 Routes with Zod Validation**
- GIVEN a route receives a request
- WHEN the route handler is called
- THEN the request body/params/query are validated with zod before controller logic runs
- AND the validation middleware returns 400 with structured error if validation fails
- AND the error response includes field-level details (field name, message)

**5.3 Standard Error Response Shape**
- GIVEN any error occurs (validation, not found, server error)
- WHEN the error handler is invoked
- THEN the response is JSON with structure:
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Revisa los campos marcados.",
    "details": [
      { "field": "name", "message": "Required" }
    ],
    "requestId": "req-123-abc"
  }
}
```
- AND the HTTP status matches the error (400, 404, 409, 500, etc.)
- AND error codes are open strings (not enums)

**5.4 Request/Response Tracing**
- GIVEN every HTTP request
- WHEN the request arrives
- THEN a unique `requestId` is generated
- AND it is included in error responses and logs
- AND it can be used to correlate frontend and backend logs during the demo

### Requirement 6: Frontend — React, TypeScript (Vite), MUI

#### User Story
As a frontend developer, I want a responsive UI built with React and MUI that allows users to manage projects, register APIs, and browse endpoints with a smooth experience.

#### Description
The frontend is React + TypeScript (Vite) with Material-UI components. All user-facing text is in Spanish from `src/constants/texts.ts`. Code is in English. The UI matches the mockup color scheme and layout (available in `docs/mockup/`).

#### Acceptance Criteria

**6.1 Projects View**
- GIVEN the app loads
- WHEN no project is selected
- THEN a Projects list view is shown with:
  - "Create Project" button at the top
  - List of existing projects with name, API count, creation date
  - Click on a project to select it
- AND the page is fully functional (no console errors)

**6.2 API Registration Flow**
- GIVEN a project is active
- WHEN the user clicks "Register API"
- THEN a modal/page opens with:
  - File upload input or paste area for OpenAPI document
  - After parsing: form fields for name, version, owner, basePath
  - "Save" and "Cancel" buttons
  - Validation feedback inline on the form

**6.3 Endpoints Browser**
- GIVEN an API is selected
- WHEN the Endpoints view loads
- THEN the endpoint list is shown with:
  - Table of endpoints (method, path, summary)
  - Search/filter box
  - Click an endpoint to see full details in a panel or modal
  - Details include parameters, request/response schemas

**6.4 User-Facing Text in Spanish**
- GIVEN any user-facing text in the app
- WHEN the UI renders
- THEN all text (labels, buttons, messages) is in Spanish
- AND text is sourced from `src/constants/texts.ts`
- AND code identifiers remain in English

**6.5 MUI Styling and Responsiveness**
- GIVEN the app is viewed on desktop, tablet, and mobile
- WHEN the viewport is resized
- THEN the layout adapts without breaking
- AND components use MUI's spacing, typography, and color system consistently
- AND the color scheme matches the mockup (greens, creams, limes)

### Requirement 7: Shared Contracts — Zod Schemas

#### User Story
As a full-stack engineer, I want to define request and response schemas once in `shared/contracts/` so that both backend and frontend use the same validation and types, eliminating duplication.

#### Description
Zod schemas define the contract for each API endpoint. Backend uses them for validation; frontend uses them for form handling and response parsing. Schemas are colocated in `shared/contracts/` and re-exported from an index file.

#### Acceptance Criteria

**7.1 Shared Contract Location**
- GIVEN the project structure
- THEN `shared/contracts/` exists with:
  - `common/`: envelope, error shape, pagination
  - `projects/`: project-related schemas (create, list, select)
  - `apis/`: API registration and listing schemas
  - `endpoints/`: endpoint list and detail schemas
  - `index.ts`: re-exports all schemas

**7.2 Project Schemas**
- GIVEN `shared/contracts/projects/projects.schemas.ts` exists
- THEN the following schemas are defined and exported:
  - `createProjectSchema`: { name, description }
  - `projectResponseSchema`: { id, name, description, createdAt, updatedAt, apiCount }
  - `projectListResponseSchema`: { data: Project[], meta: { total, page, pageSize } }

**7.3 API Schemas**
- GIVEN `shared/contracts/apis/apis.schemas.ts` exists
- THEN the following schemas are defined and exported:
  - `registerApiSchema`: { projectId, name, version, owner, basePath, openApiDocument }
  - `apiResponseSchema`: { id, projectId, name, version, owner, basePath, endpointCount, createdAt }
  - `apiListResponseSchema`: { data: Api[], meta: { total, page, pageSize } }

**7.4 Endpoint Schemas**
- GIVEN `shared/contracts/endpoints/endpoints.schemas.ts` exists
- THEN the following schemas are defined and exported:
  - `endpointResponseSchema`: { id, method, path, summary, parameters, requestBody, responses }
  - `endpointListResponseSchema`: { data: Endpoint[], meta: { total } }

**7.5 Error Response Schema**
- GIVEN `shared/contracts/common/errors.schemas.ts` exists
- THEN `apiErrorSchema` is defined and exported with structure:
```typescript
{
  error: {
    code: string,
    message: string,
    details?: Array<{ field: string, message: string }>,
    requestId?: string
  }
}
```
- AND all backend error responses conform to this schema

### Requirement 8: Demo Flow Preservation

#### User Story
As a hackathon judge, I want to see a smooth, working demo that shows registering an API and browsing its endpoints without errors or console warnings.

#### Description
Every task must leave the app in a working state. After each task, the demo flow (register API, view endpoints) must work. No breaking changes are introduced.

#### Acceptance Criteria

**8.1 After Each Task, App Builds and Runs**
- GIVEN a task is completed
- WHEN `npm run dev` is executed
- THEN the app starts with no errors
- AND frontend loads at http://localhost:5173 without 404s or console errors
- AND backend API responds at http://localhost:3000 without 500s

**8.2 Demo Flow: Register → View**
- GIVEN the app is running
- WHEN a user:
  1. Creates or selects a project
  2. Clicks "Register API"
  3. Uploads the demo OpenAPI file (included in repo)
  4. Confirms registration
  5. Clicks on the registered API
  6. Browses endpoints
- THEN all steps work smoothly with no errors
- AND the endpoint details are correctly parsed and displayed

**8.3 No Breaking Changes**
- GIVEN a completed task
- WHEN the full app is running
- THEN the demo flow from requirement 8.2 still works
- AND no previous functionality is broken
- AND all data persists across page reloads (database is state source, not localStorage)

