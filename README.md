# PiolAPIs Catalog

Catalog and standardization for API contracts. Register APIs (from an OpenAPI document or from scratch), browse their endpoints, check them against your team's standards, fix the findings, and export the contract as OpenAPI, Postman or a cURL guide.

Built for the "Hackathon AWS desde Cero" (Código Facilito), challenge 5, "Productividad laboral".

- **Live app:** https://piolapis-catalog.amplify.app
- **Live API:** https://4z4uligmdi.execute-api.us-east-2.amazonaws.com/prod

## The problem

Teams publish APIs with inconsistent contracts: different pagination, error shapes, naming and missing documentation. Reviewing them by hand is slow, and the same mistakes repeat across services.

## The solution

- **Projects** group the APIs of one product and their shared rules.
- **Standards** define the rules once per project: route prefix, pagination, required headers, response envelope, casing and error codes.
- **Catalog** registers APIs in two ways: *contract-first* (paste or upload an OpenAPI 3.x document in JSON or YAML) or *data-first* (define endpoints in the UI).
- **Audit** scores each API deterministically against the standards and the team's ADRs, lists findings and applies one-click fixes. Each rule costs its weight once, scaled by the share of endpoints it breaks.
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
| Frontend | React 19, Vite, MUI 7, lucide-react. Served by Amplify Hosting from the `feat/catalog-core` branch |
| Backend | Node.js 22, Express 4, TypeScript, zod, Drizzle ORM, pg, `serverless-http` on Lambda |
| Shared contracts | zod schemas in `shared/contracts`, validated by the server on every request |
| Infrastructure | AWS CDK (`infra/`): API Gateway, Lambda in a VPC, and the connection to RDS |

Request path: the frontend loads a project with one call (`GET /projects/:id/workspace`), which returns the standards, entities, APIs and their audits in a fixed number of queries. Writes return the new state and the screen reloads that workspace.

## AWS services

| Service | Use in this project | Status |
| --- | --- | --- |
| **AWS Amplify Hosting** | Serves the React frontend from the `feat/catalog-core` branch | Live: https://piolapis-catalog.amplify.app |
| **Amazon API Gateway** | Public HTTPS entry point (stage `prod`) that proxies every path to the Lambda | Live |
| **AWS Lambda** | Runs the Express API (Node.js 22) inside the VPC | Live |
| **Amazon RDS for PostgreSQL** | Relational storage for projects, APIs, endpoints, standards, entities and the AI daily counter | Live (PostgreSQL 18) |
| **Amazon Bedrock** | AI suggestions for audit findings through the Converse API (`us.amazon.nova-lite-v1:0`), limited to 150 calls per day | Implemented, not active: the account has a quota of 0 for Nova Lite in us-east-2. The app returns a clear Spanish message and the rest of the audit keeps working |
| **Amazon VPC** | Places the Lambda next to RDS and restricts database access to it | In use |

Deploy: the stack `CatalogApiStack` is defined in `infra/` and deployed with `cdk deploy`. It needs `DATABASE_URL` and `FRONTEND_URL` at deploy time.

## Run it locally

Requirements: Node.js 22 or later and a PostgreSQL 14+ database (local Docker, a native install or any hosted instance).

```powershell
# 1. Install all workspace dependencies (from the repository root)
npm install

# 2. Backend configuration
Copy-Item backend/.env.example backend/.env   # then set DATABASE_URL

# 3. Create the tables (before the first start and after new migrations)
npm run db:migrate -w backend

# 4. Optional demo data (local database only): projects "Pagos Legacy" and "Core Usuarios v2"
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

The live app starts with four example projects, each showing a different level of compliance (scores from the audit):

| Project | API | Score | What it shows |
| --- | --- | --- | --- |
| Clínica Sonrisa Azul | Citas | 99/100 | Full ADR, pagination and correct status codes |
| Ferretería El Clavo | Inventario | 76/100 | Declared headers, but not every response uses the envelope and there is no pagination |
| Tienda Luna | Pedidos | 63/100 | Minimal contract: no responses, ADR or headers |
| Granito Studio | three APIs | 68 to 93 | A full scenario with entities, several APIs and a printable quote |

Steps to follow in the app:

1. Open **Proyectos**, pick a project, or create one with **Nuevo proyecto**.
2. In **Catálogo**, open an API and browse its endpoints, or register one with **Nueva API** (contract-first or data-first).
3. In **Estándares**, change a rule and save: every API is re-audited.
4. In **Auditoría**, review the findings and apply a fix. The contract changes and the score updates.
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
amplify/        Leftover Amplify Gen 2 template; it is not part of the current deployment
backend/        Express API: domain logic, services, routes, Drizzle schema, migrations, seed
frontend/       React application: api client, features, reusable components, hooks
infra/          AWS CDK stack: API Gateway, Lambda, VPC
shared/         zod contracts used by both sides
docs/           QA records, reviews, examples, hackathon notes and proposals
```

The backend keeps domain logic in `src/domain` (audit rules, parsers, exporters) with no I/O, so it can be tested in isolation. Services combine the domain with the database. Routes validate input with the shared zod schemas before the controllers run.

## Status and next steps

- Done: projects, standards, API registration (contract and data first), endpoint editing, audit with fixes, entities, exports, workspace endpoint, Spanish error messages, field-level validation messages.
- Done: end-to-end QA on the live app, recorded in `docs/qa/2026-12-14-end-to-end.md`.
- Pending for AI: a Bedrock quota for Nova Lite in us-east-2. The feature is implemented and degrades cleanly without it.
- Not in scope for the hackathon: **authentication**. The app has no login, by decision for this MVP. Do not use real customer data.
- Proposed, not implemented: GitHub integration, described in `docs/propuestas/integracion-github.md`.
- Security follow-ups: move `DATABASE_URL` from the Lambda environment to AWS Secrets Manager, rotate the database password after the demo, and scope the Bedrock IAM permissions to the model ARN.

## Team

One person.
