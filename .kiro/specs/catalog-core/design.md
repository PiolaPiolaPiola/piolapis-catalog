# Design Document

## Overview

The catalog-core design defines the data model, API routes, database schema, and folder structure for the minimum viable scope: projects, API registration via OpenAPI import, and endpoint browsing.

**Key principles:**
- **Single source of truth:** PostgreSQL is state; frontend reads and writes only through the backend.
- **Type safety:** Zod at the route boundary; TypeScript throughout.
- **Demo-first:** Every task preserves the hackathon demo flow (register API → view endpoints).
- **Standard responses:** All endpoints use the same error shape with open error codes.

---

## Folder Layout

Follows `project-conventions` and the structure from `docs/structure.md`:

```
piolapis-catalog/
├── backend/
│   ├── src/
│   │   ├── app.ts                     # Express app setup, middleware, error handler
│   │   ├── server.ts                  # Entry point
│   │   ├── config/
│   │   │   └── env.ts                 # Environment validation with zod
│   │   ├── routes/
│   │   │   ├── projects.routes.ts     # POST /projects, GET /projects, GET /projects/:id, DELETE
│   │   │   ├── apis.routes.ts         # POST /apis (register), GET /projects/:id/apis, GET /apis/:id
│   │   │   └── endpoints.routes.ts    # GET /apis/:id/endpoints, GET /endpoints/:id
│   │   ├── controllers/
│   │   │   ├── projects.controller.ts
│   │   │   ├── apis.controller.ts
│   │   │   └── endpoints.controller.ts
│   │   ├── services/
│   │   │   ├── projects.service.ts
│   │   │   ├── apis.service.ts       # OpenAPI parsing, endpoint extraction
│   │   │   └── endpoints.service.ts
│   │   ├── db/
│   │   │   ├── connection.ts          # Drizzle client
│   │   │   ├── schema/
│   │   │   │   ├── projects.ts
│   │   │   │   ├── apis.ts
│   │   │   │   └── endpoints.ts
│   │   │   └── migrations/
│   │   │       ├── 001_create_projects.sql
│   │   │       ├── 002_create_apis.sql
│   │   │       └── 003_create_endpoints.sql
│   │   ├── utils/
│   │   │   └── openapi-parser.ts      # Parse OpenAPI 3.x, extract endpoints
│   │   └── middleware/
│   │       ├── validation.ts          # Zod validation middleware
│   │       └── error-handler.ts       # Centralized error handling
│   ├── drizzle.config.ts
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── main.tsx
│   │   ├── App.tsx
│   │   ├── pages/
│   │   │   ├── ProjectsPage.tsx       # List, create, select projects
│   │   │   ├── ApisPage.tsx           # List APIs, register new
│   │   │   ├── RegisterApiModal.tsx   # Upload/paste OpenAPI, confirm metadata
│   │   │   ├── EndpointsPage.tsx      # List endpoints, search, filter
│   │   │   └── EndpointDetailPanel.tsx # View full endpoint contract
│   │   ├── components/
│   │   │   ├── ProjectSelector.tsx    # Dropdown or modal to pick active project
│   │   │   ├── ApiCard.tsx
│   │   │   ├── EndpointTable.tsx
│   │   │   ├── SchemaViewer.tsx       # Render JSON schema in tree
│   │   │   └── ErrorAlert.tsx
│   │   ├── hooks/
│   │   │   ├── useProjects.ts
│   │   │   ├── useApis.ts
│   │   │   └── useEndpoints.ts
│   │   ├── services/
│   │   │   ├── api-client.ts          # Axios instance, base URL
│   │   │   ├── projects-api.ts
│   │   │   ├── apis-api.ts
│   │   │   └── endpoints-api.ts
│   │   ├── constants/
│   │   │   └── texts.ts               # Spanish UI text
│   │   ├── styles/
│   │   │   ├── variables.css           # Design tokens (colors, spacing, fonts)
│   │   │   └── globals.css
│   │   └── types/
│   │       ├── projects.ts
│   │       ├── apis.ts
│   │       └── endpoints.ts
│   ├── vite.config.ts
│   ├── tsconfig.json
│   └── package.json
├── shared/
│   └── contracts/
│       ├── common/
│       │   ├── errors.schemas.ts      # API error shape
│       │   ├── pagination.schemas.ts
│       │   └── envelope.schemas.ts
│       ├── projects/
│       │   └── projects.schemas.ts    # Create, list, delete
│       ├── apis/
│       │   └── apis.schemas.ts        # Register, list
│       ├── endpoints/
│       │   └── endpoints.schemas.ts   # List, detail
│       └── index.ts                   # Re-export all
├── docs/
│   ├── project-config.md
│   ├── hackathon-requirements.md
│   └── mockup/
│       ├── src/main.jsx               # UI reference (read-only)
│       └── ...
├── .gitignore
├── .env.example
└── package.json (workspace root)
```

---

## Database Schema

**Table: `projects`**
```sql
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Table: `projects_apis`**
```sql
CREATE TABLE projects_apis (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  version VARCHAR(50) NOT NULL,
  owner VARCHAR(255),
  base_path VARCHAR(255) DEFAULT '/api/v1',
  open_api_document TEXT NOT NULL,
  parsed_endpoints_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(project_id, name, version)
);
```

**Table: `projects_endpoints`**
```sql
CREATE TABLE projects_endpoints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  api_id UUID NOT NULL REFERENCES projects_apis(id) ON DELETE CASCADE,
  method VARCHAR(10) NOT NULL,
  path VARCHAR(500) NOT NULL,
  summary TEXT,
  description TEXT,
  parameters JSONB DEFAULT '[]',
  request_body JSONB,
  responses JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Indexes for performance:**
```sql
CREATE INDEX idx_projects_apis_project_id ON projects_apis(project_id);
CREATE INDEX idx_projects_endpoints_api_id ON projects_endpoints(api_id);
CREATE INDEX idx_projects_endpoints_path ON projects_endpoints(path);
```

---

## API Routes

### Projects

**POST /projects**
- Request: `createProjectSchema` → { name, description }
- Response: 201 `projectResponseSchema`
- Error: 400 (validation), 409 (name conflict)

**GET /projects**
- Query: `page=1&pageSize=10` (optional)
- Response: 200 `projectListResponseSchema` with pagination metadata
- Error: 400 (invalid pagination)

**GET /projects/:id**
- Response: 200 `projectResponseSchema`
- Error: 404 (not found)

**DELETE /projects/:id**
- Response: 204 (no content)
- Error: 404 (not found)

### APIs

**POST /projects/:projectId/apis**
- Body: { name, version, owner?, basePath?, openApiDocument }
- OpenAPI document is parsed; endpoints are extracted
- Response: 201 `apiResponseSchema` (includes endpointCount)
- Error: 400 (invalid OpenAPI), 409 (duplicate name+version), 404 (project not found)

**GET /projects/:projectId/apis**
- Query: `page=1&pageSize=10`
- Response: 200 `apiListResponseSchema`
- Error: 404 (project not found)

**GET /apis/:apiId**
- Response: 200 `apiResponseSchema`
- Error: 404 (not found)

**DELETE /apis/:apiId**
- Response: 204
- Error: 404 (not found)

### Endpoints

**GET /apis/:apiId/endpoints**
- Query: `search=` (optional, filters path/summary), `page=1&pageSize=20`
- Response: 200 `endpointListResponseSchema`
- Error: 404 (API not found)

**GET /endpoints/:endpointId**
- Response: 200 `endpointResponseSchema` (full details: method, path, parameters, schemas)
- Error: 404 (not found)

---

## Zod Contracts

### common/errors.schemas.ts
```typescript
export const apiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.array(z.object({
      field: z.string(),
      message: z.string(),
    })).optional(),
    requestId: z.string().optional(),
  }),
});
export type ApiError = z.infer<typeof apiErrorSchema>;
```

### common/pagination.schemas.ts
```typescript
export const metaSchema = z.object({
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  pageSize: z.number().int().positive(),
});
export const paginationSchema = z.object({
  page: z.number().int().positive().optional().default(1),
  pageSize: z.number().int().positive().max(100).optional().default(10),
});
```

### projects/projects.schemas.ts
```typescript
export const createProjectSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().optional(),
});

export const projectSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  description: z.string().nullable(),
  apiCount: z.number().int().nonnegative(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export const projectListSchema = z.object({
  data: z.array(projectSchema),
  meta: metaSchema,
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type Project = z.infer<typeof projectSchema>;
```

### apis/apis.schemas.ts
```typescript
export const registerApiSchema = z.object({
  name: z.string().min(1).max(255),
  version: z.string().min(1).max(50),
  owner: z.string().optional(),
  basePath: z.string().optional().default('/api/v1'),
  openApiDocument: z.string(),
});

export const apiSchema = z.object({
  id: z.string().uuid(),
  projectId: z.string().uuid(),
  name: z.string(),
  version: z.string(),
  owner: z.string().nullable(),
  basePath: z.string(),
  endpointCount: z.number().int().nonnegative(),
  createdAt: z.string().datetime(),
});

export const apiListSchema = z.object({
  data: z.array(apiSchema),
  meta: metaSchema,
});

export type RegisterApiInput = z.infer<typeof registerApiSchema>;
export type Api = z.infer<typeof apiSchema>;
```

### endpoints/endpoints.schemas.ts
```typescript
export const parameterSchema = z.object({
  name: z.string(),
  in: z.enum(['path', 'query', 'header']),
  required: z.boolean().optional().default(false),
  schema: z.object({
    type: z.string(),
  }).optional(),
  description: z.string().optional(),
});

export const endpointSchema = z.object({
  id: z.string().uuid(),
  apiId: z.string().uuid(),
  method: z.enum(['GET', 'POST', 'PUT', 'DELETE', 'PATCH']),
  path: z.string(),
  summary: z.string().optional(),
  description: z.string().optional(),
  parameters: z.array(parameterSchema).optional().default([]),
  requestBody: z.any().optional(),
  responses: z.record(z.string(), z.any()),
  createdAt: z.string().datetime(),
});

export const endpointListSchema = z.object({
  data: z.array(endpointSchema),
  meta: metaSchema,
});

export type Endpoint = z.infer<typeof endpointSchema>;
```

---

## Error Handling

**All errors returned with:**
```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "User-facing Spanish message",
    "details": [{ "field": "...", "message": "..." }],
    "requestId": "req-uuid"
  }
}
```

**Standard error codes (open strings, not enum):**
- `VALIDATION_ERROR` (400)
- `NOT_FOUND` (404)
- `CONFLICT` (409) — duplicate name/version
- `INVALID_OPENAPI` (400) — unparseable document
- `INTERNAL_ERROR` (500)

---

## OpenAPI Parsing

**Function: `parseOpenApiDocument(content: string): ParsedApi | null`**

1. Parse JSON/YAML content
2. Validate against OpenAPI 3.0 or 3.1 schema
3. Extract:
   - `info.title` → API name (fallback: filename)
   - `info.version` → version
   - `info.x-owner` or manual override → owner
   - `servers[0].url` or manual override → basePath
   - Each path in `paths` with each method (GET, POST, etc.) → endpoint
4. For each endpoint, extract:
   - method, path, `summary`, `description`
   - `parameters` array (with `in`, `required`, `schema`)
   - `requestBody` schema (if present)
   - `responses` object (by status code)
5. Return parsed metadata and endpoint list

**Error handling:**
- If JSON/YAML parsing fails → throw error
- If OpenAPI version is not 3.0 or 3.1 → throw error
- If required fields are missing → throw error
- If endpoints cannot be extracted → still save API with 0 endpoints

---

## Frontend State Management

**Simple approach (suitable for hackathon):**
- Use React hooks (`useState`, `useEffect`) for local component state
- Use custom hooks in `/src/hooks/` for API calls and data fetching
- Store active project ID in component state (or URL param if needed)
- API client in `/src/services/` wraps axios; all calls go through it

**Example hook:**
```typescript
export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProjects = async () => {
    setIsLoading(true);
    try {
      const res = await projectsApi.listProjects({ page: 1, pageSize: 10 });
      setProjects(res.data);
    } catch (err) {
      setError((err as ApiError).error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return { projects, isLoading, error, fetchProjects };
}
```

---

## Validation Strategy

**Backend (Express + Zod):**
1. Middleware validates request body/params/query before controller
2. If validation fails: 400 response with field details
3. If validation passes: controller receives typed data

**Frontend (React Hook Form + Zod):**
1. Form uses `useForm({ resolver: zodResolver(schema) })`
2. Displays inline validation errors as user types
3. Submit disabled until form is valid
4. API call happens only after client-side validation passes

---

## Deployment Considerations (for future)

- PostgreSQL: AWS RDS (provided by infrastructure team or demo setup)
- Backend: AWS Amplify or EC2 (simplest: Amplify)
- Frontend: AWS Amplify Hosting
- Environment variables in `.env` (not committed)
- Database URL passed via `DATABASE_URL` env var
- Migrations run once during deployment or as a pre-deployment step

---

## Correctness Properties

1. **Data Consistency:** All projects, APIs, and endpoints are stored in PostgreSQL; no local state diverges from the database.
2. **Type Safety:** All request/response shapes validated with zod; TypeScript enforces types at compile time.
3. **Error Transparency:** All errors include a stable `code` for clients to handle programmatically.
4. **Demo Stability:** Every task preserves the core flow: register API → view endpoints.

