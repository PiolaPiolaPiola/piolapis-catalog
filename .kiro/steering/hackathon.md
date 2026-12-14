---
inclusion: always
---

# Hackathon constraints (AWS desde Cero, by Código Facilito)

The full rules are in `docs/hackathon-requirements.md`. These constraints apply to every spec and task.

## Hard rules

- The project MUST use AWS services. Each feature that needs AI, storage, compute or database must use an AWS service unless the user says otherwise.
- The work is original and developed on 11 to 14 December 2026. Do not import finished code from outside the repository.
- Submission deadline: 14 December 2026, 23:59 (Mexico time). Scope must allow a working demo before then.
- The demo video is at most 5 minutes and must show a working flow end to end.
- The repository is public on GitHub and has a README that explains the problem, architecture, AWS services used and how to run it.
- The live demo must be reachable from a public URL.

## Scope for the hackathon (MVP first)

The demo flow, in this order, is the priority:

1. Register an API from an OpenAPI contract (Contract-First).
2. Standardize it against the project's standards and score its maturity.
3. Run the AI audit (findings and suggested fixes) on the AWS AI service.
4. Apply a fix and see the score change.
5. Export the contract (OpenAPI 3.1, Postman, integration guide).

Anything outside this flow is optional and goes last: Data-First entities, the endpoint builder, multiple projects, badges.

## Judging weights (plan for them)

- Use of AWS services: 35%. Several services, each with a clear role, explained in the README.
- Impact: 25%. A real problem for developers and teams.
- Innovation: 25%. A technical advantage over existing options.
- Working software and deliverables: 15%.

## Specs and tasks

- Each task must leave the app working. Do not leave a task that breaks the demo flow.
- Tasks that need AWS resources state the service and the configuration they need, without real secrets.
- Secrets and AWS credentials never go in the repository (use environment variables and the AWS credential chain).
