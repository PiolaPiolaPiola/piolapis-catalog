---
inclusion: always
---

# Repository structure

This is one repository with the frontend and the backend in separate folders.

```
piolapis-catalog/
  frontend/              React + TypeScript (Vite) app
    src/
      components/common/ shared components (DataTable, FormModal, ConfirmModal, ...)
      components/<feature>/
      features/<feature>/  hooks, services, types and schemas of a feature
      context/           providers (projects, user)
      services/          HTTP client
      theme/             MUI theme built from design tokens
      styles/            variables.css (design tokens)
      constants/texts.ts user-facing text in Spanish
      utils/             pure helpers
      routes/
  backend/               Node.js + TypeScript + Express API
    src/
      config/            environment variables, validated with zod at startup
      db/schema/         Drizzle schema
      modules/<module>/  repository, service, routes, controller
    migrations/          SQL migrations (NNNN_description.sql), run outside startup
  shared/contracts/      zod schemas shared by frontend and backend
  docs/
    project-config.md    project values (read by the skills)
    mockup/              reference mockup (source of truth for the interface)
    business-rules.md    business rules with IDs
    checklist.md         progress per module
    glossary.md          business terms
    decisions/           ADRs (NNNN-title.md) and their index
    api/                 contract per module and error-codes.md
  .kiro/steering/        this context
  .kiro/specs/           specs (requirements, design, tasks)
```

## Notes

- `docs/mockup/` is reference only and is ignored by Git. Do not import code from it into `frontend/`; rebuild the screens with the shared components. It stays on disk so Kiro can read it.
- `.gitignore` at the root keeps `docs/mockup/`, `node_modules/`, build output and `.env*` out of the repo.
- The backend never keeps state on disk; data lives in PostgreSQL.
- Code names are English. User-facing text is Spanish and sits in `constants/texts.ts`.

## Conventions

- Components `PascalCase.tsx`, hooks `useX.ts`, utilities `camelCase.ts`, tests `*.test.ts(x)` next to the file.
- One component per file. No `any`. Validate external data with zod.
- Colors, spacing and fonts come from CSS variables.

## Git

- Branch: `master` is the base. Work on `feat/<short-name>`.
- One local commit per checked item, with conventional English messages and the module as scope, for example `feat(catalog): add endpoint filters`.
- Never commit `.env*`, secrets or `node_modules`.

## README

- `README.md` at the root is updated when each spec is completed, in the same commit series, not only at the end.
- Sections, kept in this order: what the project is, the problem, how to run it locally (including the environment variables by name, never values), architecture (a Mermaid diagram), AWS services used and how each one is used, the live demo URL (when it exists), and the hackathon context.
- Write it in English. Do not include secrets, account IDs or the mockup.
