# Changelog

This file records the initial app capabilities and the notable product, deployment, and bug-fix work completed for Inkwell.

## 2026-12-11

### Initial app

- Set up the React 19 and Vite frontend with a Convex backend.
- Added email/password and anonymous authentication.
- Added document creation, listing, title editing, searching, deletion, and sharing with existing accounts.
- Added the collaborative rich-text editor, presence indicators, and Markdown/text/HTML import and export.
- Added optional PIN-protected documents, account settings, appearance controls, and accessibility preferences.

### Interface and documentation

- Refreshed the writing studio with a sharper, modern visual style, improved empty states, and clearer workspace layouts.
- Applied the Merriweather and Caveat fonts across the sign-in experience, workspace, document UI, and reading-font preference.
- Updated the README with project structure, local development, Vercel/Convex deployment, owner-account configuration, and authentication setup.

### Authentication and deployment fixes

- Normalized `VITE_CONVEX_URL` by trimming whitespace and trailing slashes, and added a clear startup error when it is missing. This prevents malformed Convex WebSocket paths.
- Added explicit pending, error, and reset handling for password and anonymous sign-in attempts so failed requests do not leave the controls stuck.
- Configured Convex Auth's `SITE_URL`, `JWT_PRIVATE_KEY`, and `JWKS` on the development and production deployments. Secret values are stored in Convex and are not included in this repository.

### Document and editor fixes

- Enforced PIN unlocks in the ProseMirror backend as well as the UI. Unlock grants are user- and document-specific, expire after 15 minutes, and are cleared when the PIN changes or the document is deleted.
- Kept the collaborative editor unmounted until a locked document is unlocked and reset unlock state when switching documents.
- Required a valid, matching PIN when PIN protection is enabled during document creation.
- Made document selection nullable on deletion, clear the editor before deleting its active document, restore selection on delete failure, and report errors.
- Kept title state synchronized when another update changes the document, prevented overlapping title saves, and separated the email inputs used for sharing and public visibility.
- Deferred object-URL revocation for exported files so downloads can consume the generated content.

### Deployment and verification

- Deployed the updated Convex functions to the production deployment.
- Ran `npm.cmd run lint`, which passed frontend and backend type checks, Convex validation, and the production build.
- Smoke-tested anonymous sign-in, password sign-up/sign-in and retry after an incorrect password, document creation/editing/title updates/search/import/export/deletion, settings, and PIN rejection/unlock.
- Multi-user sharing and public-owner permissions were not end-to-end tested because they require separate accounts.

## 2026-12-12

### Deployment status

- Pushed the code changes, this changelog, and its README link to GitHub `main` as `cc2a894`; verified the remote branch matches the local commit.
- The public Vercel site still serves `index-BNgNqIdj.js`, while the current build produces `index-D8YQiNNC.js`. The latest push did not update the live bundle.
- The Vercel project settings require account sign-in, so its Git connection or deployment cannot be changed from the available dashboard session.

### Document rendering regression

- Fixed a missing React `useEffect` import that caused the document screen to crash when a document was selected.
- Updated the lint script to type-check `tsconfig.app.json`, ensuring frontend source files are checked rather than only the root project-reference file.
- Verified anonymous sign-in, document creation, editor initialization, text persistence through reload, reopening the document, and test-document cleanup in the local app.

### Login support contact

- Added a visible support contact link to the sign-in page that opens an email to `rayanr.business1607@gmail.com`.
