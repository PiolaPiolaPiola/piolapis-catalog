---
inclusion: always
---

# Product: PiolAPIs Catalog

PiolAPIs Catalog is an internal catalog of APIs. Teams register their APIs, the catalog checks them against company standards, an AI analysis suggests fixes and normalizes data entities, and the contracts can be exported (OpenAPI 3.1, Postman Collection v2.1, integration guide).

## Users and value

- API owners register an API from an OpenAPI contract (Contract-First) or from its data entities (Data-First).
- Reviewers see a maturity score, the findings, and the fixes, and apply them.
- Consumers get the exported documentation.

## Main views (from the mockup)

1. Catalog: APIs, endpoints, parameters, request and response.
2. Entities: data dictionary (SQL DDL, Mermaid, DBML or manual). Entities feed the endpoints.
3. Standards: company rules per project (headers, pagination, envelope, casing, error codes).
4. Audit: score, findings with pagination (one finding per page), fixes, badges.
5. Export: OpenAPI, Postman, integration guide.

Projects group APIs, entities and standards. The project selector is in the sidebar and the header.

## Source of truth

- Interface: `docs/mockup/` (the React + MUI mockup). It is a local reference only: it is listed in `.gitignore` and must not be copied into `frontend/` or committed. When the mockup and a confirmed rule disagree, the rule wins and the mockup is marked outdated.
- AI analysis: the mockup fakes it with local rules. The real provider is not chosen yet (see `docs/project-config.md`). Calls to it go through one adapter, so the provider can change.
- Business rules: `docs/business-rules.md` (IDs such as BR-004). Confirm with the user before any change.
- Current state: the mockup stores data in the browser (localStorage). The real backend, persistence and AI analysis are not built yet.

## Language

- Code, comments, documentation, commits, ADRs and the checklist: English.
- Text the end user sees (labels, messages, errors): Spanish (`es`).
