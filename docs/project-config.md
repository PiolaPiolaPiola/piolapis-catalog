# Project configuration

The `project-*` skills read this file for every project-specific value.
Items marked `TO CONFIRM` must be answered before the first bootstrap.

## Required

| Field | Value |
|---|---|
| Product name | PiolAPIs Catalog |
| Business domain (one line) | API catalog: standardize API contracts, audit them with AI, and export them |
| Repository (frontend and backend in one repo) | `C:\Users\piola\piolapis-catalog` (remote: https://github.com/PiolaPiolaPiola/piolapis-catalog) |
| Base branch | master |
| Feature branch prefix | `feat/` |
| User interface language (text the end user sees) | `es` |
| Cloud provider | GitHub (repositories, CI/CD with GitHub Actions) |
| Deploy target | pending (ADR when chosen) |
| CI/CD included | No |
| Tests included from the start | No |
| UI tests (Playwright) | No |
| Database engine | PostgreSQL |
| Working mode | delivery |

## Fixed stack (change only with approval)

| Layer | Stack |
|---|---|
| Frontend | React + TypeScript (Vite), MUI, React Router, React Hook Form with zod, Axios |
| Backend | Node.js + TypeScript, Express |
| Database access | Drizzle ORM (relational engines only) |
| Tests | Vitest, Testing Library, supertest; Playwright only when UI tests are `yes` |

## Optional

| Field | Value |
|---|---|
| Mockup or interface spec (source of truth) | `docs/mockup/` (local reference for Kiro, listed in `.gitignore`, never committed; copied from https://claude.ai/artifact/39e3s3q7gZSmQdXdsfwqJf) |
| AI provider for the audit and entity analysis | Amazon Bedrock (AWS credits). Called only through an adapter; the mockup's local analysis is only a stand-in |
| AWS region | us-east-2 (Ohio). Confirm each Bedrock model is available in this region |
| AI model selector | Like a code assistant chat: a select in the UI lists the available models. Default: Amazon Bedrock. Other options: a free open-model API (OpenRouter or Groq, to choose) |
| Bedrock default model | `us.amazon.nova-lite-v1:0` (inference profile, ACTIVE in us-east-2, verified 13 Dec 2026). CONFIRMED by the user on 13 Dec 2026. Use the `us.` profile IDs for invocation |
| Bedrock other models (verified ACTIVE in us-east-2) | `us.amazon.nova-micro-v1:0` (cheapest), `us.amazon.nova-pro-v1:0`, `us.anthropic.claude-haiku-5-5`, `us.anthropic.claude-sonnet-5-5`, `us.amazon.nova-2-lite-v1:0`, Gemma 3 (`google.gemma-3-4b-it`, `google.gemma-3-12b-it`, `google.gemma-3-27b-it`, foundation model IDs) |
| Bedrock pricing | NOT verified. The AWS Pricing API did not return the Nova usage types from this machine. Check the prices in the AWS console before the demo; the figures in the pasted analysis are unconfirmed |
| AWS access | `aws login` done on 13 Dec 2026, region us-east-2, role AccountFullAccessRole. Credentials come from the login and are not stored in the repository |
| AI query limit | 150 queries per day on the paid Bedrock model, global (no login, so no per-user limit). Stored as a daily counter in PostgreSQL; set by environment variable. When reached, the app offers a free model and says so. CONFIRMED by the user on 13 Dec 2026. Budget reference: USD 10 per month is about USD 0.33 per day; 150 queries at the conservative price is about USD 0.28 per day |
| Token strategy | 1) Deterministic rules run first, no tokens. 2) Send only changed endpoints. 3) Compact JSON output with finding IDs and short patches. 4) Prompt caching with static content first. 5) Result cache keyed by a hash of contract, standards, model and prompt version. 6) Summarize long documents once. 7) Maximum input and output tokens per call |
| OpenRouter (free API) | ENABLED. Verified 13 Dec 2026 with a public call to its model catalog: 466 models, 14 with zero price, including the router `openrouter/free`. Use only `:free` models |
| Groq (free API) | ENABLED. Verified 13 Dec 2026: the key lists 11 models; the chat test with `openai/gpt-oss-20b` returned HTTP 200. `meta-llama/llama-4-scout-17b-16e-instruct` is NOT available on this account (`model_not_found`), so it is not offered. Other chat models listed: `openai/gpt-oss-120b`, `qwen/qwen3.8-27b`, `allam-2-7b`. Free-tier limits apply and are not shown by the API. The key is stored only in the environment variable `GROQ_API_KEY` (never in the repository) |
| Verification rule | Before listing a provider or model in the selector, the backend checks that it responds and that it is free. If a check fails, the provider is disabled and only Bedrock remains |
| AWS credentials | Not configured on this machine (`aws sts get-caller-identity` fails). Set them with `aws login` before verifying Bedrock |
| Team | One person (solo) |
| Hosting (frontend and backend) | AWS Amplify (Hosting for the frontend, Amplify backend for the API) |
| Database | PostgreSQL on Amazon RDS (decided: the app is relational, modules reference each other, and the stack keeps Drizzle) |
| Business rules file | `docs/business-rules.md` |
| Checklist | `docs/checklist.md` |
| Glossary | `docs/glossary.md` |
| Auth model | none |
| Function and role matrix | not applicable |

## Usage

- Repository paths are local to this machine.
- Values stay in this file. Other files read them from here.
- Any change to the fixed stack needs approval before the skills adapt to it.
