# Demo checklist

Run before recording the demo or sending the submission. All checks are manual.

## Setup

- [x] `npm install` at the repository root finishes without errors.
- [x] `npm run db:migrate -w backend` reports all migrations applied, on an empty database.
- [x] `npm run dev -w backend` starts without errors and `GET /health` returns 200.
- [x] `npm run dev -w frontend` starts and http://localhost:5173 loads.

## Flow

- [x] Create a project. It appears in the list with 0 APIs.
- [x] Register `docs/examples/demo-openapi.yaml`. The API shows 4 endpoints.
- [ ] Registering the same document again shows the duplicate message in Spanish.
- [x] The endpoints table lists GET, POST, GET and DELETE, with method colors.
- [ ] Searching `payments` filters the table; searching a term without matches shows the empty message.
- [x] Opening `POST /payments` shows the request body schema and the 201 and 400 responses.
- [ ] Deleting the API and the project works after a confirmation dialog.

## Audit and export

- [ ] Open **Auditoría** for the demo API. The score is 0 and the findings list the standard rules (prefix, Authorization header, envelope, status codes, error documentation).
- [ ] Change the standard on **Estándares** (for example, add `meta` to the envelope keys) and save. The message in Spanish appears, and the audit score updates.
- [ ] Download the OpenAPI file and the Postman collection from the audit page. Both files open.
- [ ] **Pedir sugerencias con IA** either shows suggestions or the Spanish message about the Bedrock quota, without a blank screen.

## Quality

- [x] No errors in the browser console during the flow.
- [x] No errors in the backend log except the intended 4xx responses.
- [x] `npm run build -w frontend` finishes without errors.
- [x] `npm run type-check -w backend` finishes without errors.
- [x] No `.env` file, secret or `docs/mockup/` file is committed (`git ls-files | grep -E '\.env$|mockup'` prints nothing).
- [ ] All user-facing text is in Spanish; code and comments are in English.

## Submission

- [ ] Public GitHub repository with this README.
- [ ] Live demo URL (AWS Amplify) added to the README.
- [ ] Video of 5 minutes or less.
