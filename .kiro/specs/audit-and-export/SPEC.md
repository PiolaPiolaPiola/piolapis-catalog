# Spec: audit-and-export

Scope for the hackathon submission (14 Dec 2026). Follows `catalog-core`.
Source of truth for screens: `docs/mockup/src/main.jsx` (local, not committed).

## Scope decision

In scope tonight:

1. **Standards** — one global standards configuration stored in PostgreSQL. Read and update it from the UI.
2. **Deterministic audit** — rules evaluated on the endpoints already stored for an API. No tokens, no AI.
3. **AI suggestions** — Amazon Bedrock (`us.amazon.nova-lite-v1:0` by default) explains the findings and proposes fixes. Limited to 150 calls per day (global counter in PostgreSQL).
4. **Export** — OpenAPI (original document) and Postman collection (v2.1), downloadable from the UI.

Deferred (documented, not built):

- Entities module and DDL / Mermaid / DBML parsing.
- Applying automatic patches from findings.
- Free-model fallback (Groq / OpenRouter) when the daily limit is reached. Tonight the API returns `AI_LIMIT_REACHED` instead.
- Result cache for AI suggestions.
- Integration guide export (markdown).

## Requirements

- R1 Standards: `GET /standards` returns the current configuration (defaults when none is saved). `PUT /standards` validates and saves it.
- R2 Audit: `GET /apis/:apiId/audit` returns a score (0–100) and findings. Rules:
  - `STD-URL-01` (error, 6): endpoint path starts with the standard prefix.
  - `STD-HDR-02` (error, 12): each required header is declared as a parameter (`in: header`).
  - `STD-RES-01` (error, 12): 2xx response (except 204) declares a JSON schema with the envelope keys.
  - `STD-RES-03` (error, 12): POST responses include the expected creation code (201).
  - `STD-RES-04` (warning, 2): other methods include their expected code.
  - `STD-ERR-01` (warning, 4): paths with parameters document at least one 4xx response.
  - Score = 100 minus the sum of finding weights, never below 0.
- R3 AI: `POST /apis/:apiId/audit/ai` returns suggestions for up to 30 findings. Counts against `AI_DAILY_LIMIT` (default 150). Over the limit: HTTP 429, `AI_LIMIT_REACHED`.
- R4 Export: `GET /apis/:apiId/export/openapi` returns the stored document; `GET /apis/:apiId/export/postman` returns a generated collection with `{{baseUrl}}`.
- R5 UI: audit page per API with score, findings and AI button; standards page; export buttons. All user-facing text in Spanish.

## Design notes

- Tables: `standards` (single row, id = 1, jsonb config), `ai_usage` (day primary key, count).
- Migrations `004_create_standards.sql` and `005_create_ai_usage.sql`. Run with `npm run db:migrate -w backend` (never at startup).
- Bedrock is called with the Converse API from the backend (`@aws-sdk/client-bedrock-runtime`).
- Lambda runs in private subnets without NAT, so Bedrock needs a VPC interface endpoint. The CDK stack creates it only when `ENABLE_BEDROCK_VPC_ENDPOINT=true` (it has a monthly cost; enabling it is a deployment decision).

## Tasks

1. Contracts: `shared/contracts/standards` and `shared/contracts/audit`.
2. Migrations 004 and 005.
3. Backend: standards service and routes.
4. Backend: audit engine and route.
5. Backend: AI adapter (Bedrock) with the daily limit.
6. Backend: export routes.
7. Frontend: standards page, audit page, export actions, navigation.
8. Verify: type-check, local run against `catalog-pg`, manual flow in the browser.
9. Docs: README and DEMO_CHECKLIST.
