---
inclusion: always
---

# Working rules for Kiro

## Permissions

- Do not ask for permission, confirmation or acceptance before routine actions: reading and editing files, creating folders, installing project dependencies, running tests, builds and linters, and creating local commits on `feat/` branches. The user needs speed. Do the work, then report.
- Do not wait for approval of a diff before committing. Show the diff in the task summary, after the commit.
- Ask before actions that touch production or shared state: deploying to AWS, creating or deleting AWS resources, changing IAM or security settings, running migrations against the RDS instance, pushing to GitHub, merging, deleting data, or spending money beyond the configured AI limits.
- Show the diff before every commit. Summarize what changed and why in one short paragraph.

## Models and interruptions

- If the current model is unavailable or its quota runs out, switch to another available model and continue the same task. Do not stop and wait.
- Never leave work half-done. A task is finished only when its code, tests, docs and commit are complete. If something cannot be finished, write the reason and the next step in `tasks.md` and stop only on that task.

## Finishing a spec

- When all tasks of a spec are checked, stop and write a short completion report in the spec folder (`report.md`): tasks done, commits created (hashes), tests run and their result, README sections updated, and anything left open.
- Do not start the next spec. The user reviews the report first.

## Git

- Follow the Git rules in `structure.md`: one local commit per checked task, `feat/` branches, no push unless the user asks.
