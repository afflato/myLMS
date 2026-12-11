---
name: frontend-dto-sync
description: Use when adding or fixing lms-frontend form fields/payloads so they match lms-backend DTO contracts.
---

# Frontend DTO Sync

Use for form/payload mismatches between `lms-frontend` and `lms-backend`. Keep edits minimal.

## Workflow

1. **Read backend contract first (targeted only).**
   - Open the relevant controller + DTO in `lms-backend/src/main/java/.../web` and `.../dto` (and entity only if needed).
   - Note required fields, names, types, validation, and HTTP method/path.

2. **Read only the affected frontend files.**
   - Check `lms-frontend/src/api/client.ts` usage, the relevant `store/*Slice.ts`, and the specific `pages/*Page.tsx` form/state.
   - Do not scan unrelated pages, slices, or styles.

3. **Patch the minimal frontend surface.**
   - Update types/payloads to match DTO field names and types exactly.
   - Adjust form inputs/state/submit handler only where needed; keep API calls via `apiFetch` and existing Redux patterns.
   - Preserve Tokyo Night UI styles (`src/index.css` / existing class/style conventions); no visual redesign.

4. **Verify narrowly.**
   - Run `npm run lint && npm run build` in `lms-frontend`.
   - Report changed files and any backend constraint the UI now enforces.
