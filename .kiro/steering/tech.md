---
inclusion: always
---

# Tech stack

The project values are in `docs/project-config.md`. The stack below is fixed; changing it needs the user's approval.

## Stack

- Frontend: React + TypeScript (Vite), MUI, React Router, React Hook Form with zod, Axios.
- Backend: Node.js + TypeScript, Express, zod for validation, Drizzle ORM.
- Database: PostgreSQL. Schema in Drizzle (`backend/src/db/schema/`); SQL migrations written by hand in `backend/migrations/`.
- Shared contracts: zod schemas in `shared/contracts/`, used by frontend and backend.
- Hosting: AWS Amplify for the frontend (Amplify Hosting) and for the backend (Amplify backend). Source code on GitHub.
- AI provider: Amazon Bedrock, paid with the AWS credits. The app calls it only through an adapter interface (for example `AiProvider`) in `backend/src/modules/ai/`. The mockup's local analysis code is a stand-in and must not be copied as the real implementation.
- AI model selection: a select in the UI, like a code assistant chat. The default is Amazon Bedrock. The other options are free open-model APIs (OpenRouter or Groq, to be chosen). Each model is a provider behind the same `AiProvider` adapter.
- Limits: the limit on the paid Bedrock model is global and per day (there is no login, so no per-user limit). Calls are counted in PostgreSQL. When the limit is reached, the app offers a free model and says so. The limit and the provider keys are set in `docs/project-config.md` and environment variables.
- Verification rule: before listing a provider or a model in the selector, the backend checks that the provider responds and that the model is free. A failed check disables that provider and leaves Bedrock as the only option. OpenRouter is enabled; Groq is disabled until a key is provided and tested.
- Default Bedrock model: `us.amazon.nova-lite-v1:0` (confirmed by the user). Invoke with the `us.` inference profile ID. The cheapest model is `us.amazon.nova-micro-v1:0`.
- AWS region: us-east-2 (Ohio).
- Daily AI limit: 150 queries per day, global (no login). Counted in PostgreSQL.
- Token strategy for every AI call: run deterministic rules first; send only changed endpoints; ask for compact JSON with finding IDs and short patches (no prose); keep static content first for prompt caching; cache results by a hash of contract, standards, model and prompt version; summarize long documents once; set maximum input and output tokens.
- Database: PostgreSQL on Amazon RDS. Chosen because the data is relational (modules reference each other). Drizzle is the access layer.
- Kiro's API is not used at runtime. Kiro is used to write the specs and the code.

## Current decisions

- CI/CD: not included yet. Tests: not included yet. UI tests: not included yet. Add them when the user asks.
- Auth: none in the mockup. The real login is not designed yet.
- Migrations never run at application startup; they run as a separate step.
- Error codes are open strings listed in `docs/api/error-codes.md`.

## Mockup-specific notes

- The mockup uses MUI, Lucide icons and js-yaml. The real frontend should keep these choices unless the user changes them.
- Design tokens (colors, fonts, spacing) come from the mockup. Put them in CSS variables, not inline values.

## Rules to follow

- Coding conventions: global steering `project-conventions` (English code, Spanish user text, four design patterns, shared components).
- API contract and security: global steering `project-api-contract`.
- Secrets and the commit/push gate: global steering `project-env-security`.
- Git: one local commit per checked checklist item. Push only when the user asks, and never to `master` unless asked. Feature branches use the `feat/` prefix. No `Co-Authored-By` lines.
