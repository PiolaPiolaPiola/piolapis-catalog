# PiolAPIs Catalog

Catalog and standardization for API contracts. Register APIs (from an OpenAPI document or from scratch), browse their endpoints, check them against your team's standards, fix the findings, and export the contract as OpenAPI, Postman or a cURL guide.

Built for the "Hackathon AWS desde Cero" (Código Facilito), challenge 5, "Productividad laboral".

## The problem

Teams publish APIs with inconsistent contracts: different pagination, error shapes, naming and missing documentation. Reviewing them by hand is slow, and the same mistakes repeat across services.

## The solution

- **Projects** group the APIs of one product and their shared rules.
- **Standards** define the rules once per project: route prefix, pagination, required headers, response envelope, casing and error codes.
- **Catalog** registers APIs in two ways: *contract-first* (paste or upload an OpenAPI 3.x document in JSON or YAML) or *data-first* (define endpoints in the UI).
- **Audit** scores each API deterministically against the standards and the team's ADRs, lists findings and applies one-click fixes. Optional AI suggestions come from Amazon Bedrock.
- **Entities** keep a data dictionary, imported from SQL DDL, Mermaid ER or DBML, and the audit checks that contract fields match it.
- **Export** generates OpenAPI (YAML or JSON), a Postman collection and a cURL guide.

## Architecture

```mermaid
flowchart LR
  U[User browser] -->|HTTPS| FE[Amplify Hosting: React + MUI]
  FE -->|REST JSON| APIGW[Amazon API Gateway]
  APIGW --> L[AWS Lambda: Express API]
  L -->|SQL inside the VPC| RDS[(Amazon RDS PostgreSQL)]
  L -->|Converse API| BR[Amazon Bedrock: Nova Lite]
  subgraph Shared
    C[shared/contracts: zod schemas]
  end
  FE -. imports .-> C
  L -. imports .-> C
```

| Part | Technology |
| --- | --- |
| Frontend | React 19, Vite, MUI 7, lucide-react |
| Backend | Node.js 22, Express 4, TypeScript, zod, Drizzle ORM, pg |
| Shared contracts | zod schemas in `shared/contracts`, used by both sides |
| Infrastructure | Amplify Gen 2 (Lambda, API Gateway, VPC wiring in `amplify/backend.ts`) |

Request path: the frontend loads a project with one call (`GET /projects/:id/workspace`), which returns the standards, entities, APIs and their audits in a fixed number of queries. Writes return the new state and the screen reloads that workspace.

## AWS services

| Service | Use in this project | Status |
| --- | --- | --- |
| **AWS Amplify Hosting** | Serves the React frontend from a Git branch | Live: https://piolapis-catalog.amplify.app |
| **AWS Amplify Gen 2 + Lambda** | Runs the Express API as one Lambda function (`serverless-http`) | Deployed from a sandbox; branch deployment pending |
| **Amazon API Gateway** | Public HTTPS entry point that proxies every path to the Lambda | Created by the Amplify backend definition |
| **Amazon RDS for PostgreSQL** | Relational storage for projects, APIs, endpoints, standards, entities and the AI daily counter | Provisioned; migrations 004–008 pending (see below) |
| **Amazon Bedrock** | AI suggestions for audit findings through the Converse API, model `us.amazon.nova-lite-v1:0`, limited to 150 calls per day | Implemented. Blocked: the account has a quota of 0 for Nova Lite in us-east-2 |
| **Amazon VPC** | Places the Lambda next to RDS and restricts database access to it | In use |

The app returns a clear Spanish message when Bedrock has no quota, so the rest of the audit keeps working without AI.

## Run it locally

Requirements: Node.js 22 or later and a PostgreSQL 14+ database (local Docker, a native install or any hosted instance).

```powershell
# 1. Install all workspace dependencies (from the repository root)
npm install

# 2. Backend configuration
Copy-Item backend/.env.example backend/.env   # then set DATABASE_URL

# 3. Create the tables (before the first start and after new migrations)
npm run db:migrate -w backend

# 4. Optional demo data: projects "Pagos Legacy" and "Core Usuarios v2"
npm run db:seed -w backend

# 5. Start the API (http://localhost:3000)
npm run dev -w backend

# 6. In another terminal, start the frontend (http://localhost:5173)
Copy-Item frontend/.env.example frontend/.env
npm run dev -w frontend
```

### Environment variables

| Name | Where | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | backend | PostgreSQL connection string |
| `DATABASE_SSL` | backend | `true` on RDS (uses the Amazon RDS CA bundle), `false` locally |
| `DB_POOL_MAX` | backend | Connections per process (default 10; the Lambda uses 2) |
| `FRONTEND_URL` | backend | Origin allowed by CORS (default `http://localhost:5173`) |
| `AI_DAILY_LIMIT` | backend | Bedrock calls per day, shared by the whole app (default 150) |
| `BEDROCK_MODEL_ID` | backend | Model or inference profile (default `us.amazon.nova-lite-v1:0`) |
| `VITE_API_BASE_URL` | frontend | API base URL (default `http://localhost:3000`) |

Never commit `.env` files; `.gitignore` already excludes them.

## Demo flow

1. Open the app and pick a project (or create one).
2. In **Catálogo**, open an API and browse its endpoints, or register one with **Nueva API**.
3. In **Estándares**, change a rule and save: every API is re-audited and the toast shows the score change.
4. In **Auditoría**, apply a fix. The contract changes and the maturity score updates.
5. In **Entidades**, import a DDL, Mermaid or DBML sample.
6. In **Exportar**, download the OpenAPI file, the Postman collection or the cURL guide.

## API overview

Successful responses are `{ "data": ... }`. Errors share one shape: `{ "error": { "code", "message", "details?", "requestId" } }`. Messages shown to users are in Spanish.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/health`, `/ready` | Liveness and database readiness |
| GET / POST | `/projects` | List (paginated) and create projects |
| GET / DELETE | `/projects/:id` | Read or delete a project |
| GET | `/projects/:projectId/workspace` | Everything one project screen needs, in one call |
| GET / PUT | `/projects/:projectId/standards` | Read or save the project's rules |
| GET / POST | `/projects/:projectId/apis` | List (with scores) and register APIs |
| GET / DELETE | `/apis/:apiId` | Read or delete an API |
| POST | `/apis/:apiId/endpoints` | Add an endpoint from a draft |
| POST | `/apis/:apiId/endpoints/preview` | Preview the OpenAPI, Postman or cURL output for a draft |
| GET | `/apis/:apiId/audit` | Audit result: score, findings, badges |
| POST | `/apis/:apiId/audit/findings/:findingId/apply` | Apply one finding's fix |
| POST | `/apis/:apiId/audit/ai` | AI suggestions for the open findings (Bedrock) |
| GET | `/apis/:apiId/export?format=&openapi=` | Export as OpenAPI, Postman or cURL |
| GET / POST | `/projects/:projectId/entities` | List and create entities |
| POST | `/projects/:projectId/entities/import` | Import DDL, Mermaid or DBML |
| DELETE | `/entities/:entityId` | Delete an entity |
| POST / DELETE | `/entities/:entityId/fields[/:fieldName]` | Add or remove a field |

## Project layout

```
amplify/        Amplify Gen 2 backend: Lambda, API Gateway, VPC wiring
backend/        Express API: domain logic, services, routes, Drizzle schema, migrations, seed
frontend/       React application: api client, features, reusable components, hooks
shared/         zod contracts used by both sides
docs/           hackathon notes, demo checklist and examples
```

The backend keeps domain logic in `src/domain` (audit rules, parsers, exporters) with no I/O, so it can be tested in isolation. Services combine the domain with the database. Routes validate input with the shared zod schemas before the controllers run.

## Status and next steps

- Done: projects, standards, API registration (contract and data first), endpoint editing, audit with fixes, entities, exports, workspace endpoint, Spanish error messages.
- Pending before the final deploy: apply migrations 004–008 to RDS (007 drops legacy OpenAPI columns, so it needs a backup first), run the seed if the demo should start with data, and set `VITE_API_BASE_URL` and `FRONTEND_URL` in the Amplify environment.
- Pending for AI: Bedrock quota for Nova Lite in us-east-2. The Lambda also needs the Bedrock VPC endpoint (`ENABLE_BEDROCK_VPC_ENDPOINT=true`) because it runs in private subnets without NAT.
- Security follow-ups: move `DATABASE_URL` from the Lambda environment to AWS Secrets Manager, and scope the Bedrock IAM permissions to the model ARN.

## Team

One person.
