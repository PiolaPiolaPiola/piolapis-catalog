# PiolAPIs Catalog

Catalog and standardization for API contracts. Register OpenAPI documents, browse their endpoints, and check them against your team's standards.

Built for the "Hackathon AWS desde Cero" (Código Facilito), challenge 5, "Productividad laboral".

> **Status:** the catalog core (projects, API registration, endpoint browsing) works locally. The AI audit, export and AWS deployment are planned; see [Roadmap](#roadmap).

## The problem

Teams publish APIs with inconsistent contracts: different pagination, error shapes, naming and missing documentation. Finding and comparing them is manual work.

## The solution (current scope)

- **Projects** group the APIs of one product.
- **API registration** parses an OpenAPI 3.0 or 3.1 document (JSON or YAML) and stores its metadata and endpoints.
- **Endpoint browsing** lists endpoints with search and pagination, and shows the full contract: parameters, request body and responses.

## Architecture

```mermaid
flowchart LR
  UI[React + MUI frontend] -->|REST JSON| API[Express API]
  API --> VAL[zod validation]
  API --> PARSER[OpenAPI parser]
  API --> ORM[Drizzle ORM]
  ORM --> DB[(PostgreSQL)]
  CONTRACTS[shared/contracts zod schemas] -. used by .-> UI
  CONTRACTS -. used by .-> API
```

- `frontend/`: React, TypeScript (Vite), MUI, React Router, Axios, React Hook Form.
- `backend/`: Node.js, TypeScript, Express, zod, Drizzle ORM.
- `shared/contracts/`: zod schemas used by both sides, so the request and response shapes are defined once.
- `docs/`: project configuration, hackathon notes and examples. `docs/mockup/` is a local reference and is not committed.

## AWS services

The hackathon requires AWS services. Their status in this repository:

| Service | Use | Status |
| --- | --- | --- |
| Amazon RDS for PostgreSQL | Relational storage for projects, APIs and endpoints | Planned. Local development uses PostgreSQL in Docker |
| Amazon Bedrock | Semantic audit with the AI adapter (default model `us.amazon.nova-lite-v1:0`) | Planned |
| AWS Amplify | Hosting for the frontend and the backend | Planned |

## Run it locally

Requirements: Node.js 20 or later, and a PostgreSQL database.

```bash
# 1. Install all workspace dependencies (run from the repository root)
npm install

# 2. Backend configuration: copy the example and set your database URL
cp backend/.env.example backend/.env   # then edit DATABASE_URL in backend/.env

# 3. Create the tables (run before the first start, and after new migrations)
npm run db:migrate -w backend

# 4. Start the API (http://localhost:3000)
npm run dev -w backend

# 5. In another terminal, start the frontend (http://localhost:5173)
cp frontend/.env.example frontend/.env
npm run dev -w frontend
```

Environment variables:

| Name | Where | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | backend | PostgreSQL connection string |
| `PORT` | backend | API port (default 3000) |
| `FRONTEND_URL` | backend | Origin allowed by CORS (default `http://localhost:5173`) |
| `VITE_API_BASE_URL` | frontend | API base URL (default `http://localhost:3000`) |

Never commit `.env` files. The `.gitignore` already excludes them.

## Demo flow

1. Open the frontend and create a project.
2. Open the project and register an API: upload `docs/examples/demo-openapi.yaml`, or paste its content, then save.
3. Open the API to see its endpoints. Search by path or summary.
4. Open an endpoint to see its parameters, request body and responses.

## API overview

All errors share one shape: `{ "error": { "code", "message", "details?", "requestId" } }`. Messages shown to users are in Spanish.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/health` | Liveness check |
| GET | `/ready` | Readiness check |
| POST / GET | `/projects` | Create and list projects (paginated) |
| GET / DELETE | `/projects/:id` | Read or delete a project |
| POST / GET | `/projects/:projectId/apis` | Register and list APIs (paginated) |
| GET / DELETE | `/apis/:apiId` | Read or delete an API |
| GET | `/apis/:apiId/endpoints?search=&page=&pageSize=` | List endpoints |
| GET | `/endpoints/:endpointId` | Full endpoint contract |

## Project layout

```
backend/        Express API, Drizzle schema, SQL migrations
frontend/       React application
shared/         zod contracts shared by frontend and backend
docs/           project notes and examples
.kiro/          steering rules and specs used to build the project with Kiro
```

## Roadmap

- AI audit on Amazon Bedrock, with a daily query limit and a free fallback model.
- Standards configuration and scoring.
- Export to OpenAPI, Postman and an integration guide.
- Deployment on AWS Amplify with Amazon RDS.

## Team

One person.
