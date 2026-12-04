# Changelog

## 2.0.0 — 4 December 2026 — ComplyPro hub edition
Published at https://tools.complypro.co.in/bank-reconciliation/.

Added
- Techmin registration and sign-in by e-mailed code through the shared gate; product `BANK_RECONCILIATION` registered in the accounts service; welcome page, logo and colours.
- Signed-in e-mail (and acting employee) on every audit entry.
- Save status in the top bar and a warning before leaving with unsaved changes.
- First-run storage guide with backup-responsibility acknowledgement; optional save folder receiving a checksummed workspace copy.
- Scoped backups (workspace, company, project, employee) with schema version, manifest, workspace ID and SHA-256 checksum; option to leave out source rows or audit.
- Restore with preview, dry run, three strategies and an automatic safety backup; v1.1.0/v1.2.0 backups accepted; damaged files (TBR-RST-002) and demo backups in real workspaces (TBR-RST-004) refused.
- Team & employees view: profiles, deactivate/archive, project assignments, acting employee.
- Download counter; activity events to the Techmin service (action and file type only); free-tool activity view in the Techmin console (`admin.tool_audit`).
- Help & guide, searchable Error codes (75 codes: all v1.2.0 codes kept, new v2 codes, and the shared sign-in service codes), Disclaimer & privacy views; guide and release notes PDF.
- SEO: title, description, canonical, Open Graph, SoftwareApplication structured data; listed as Tool 17 on the hub, in the sitemap and llms.txt.
- Daily action counts sent through the shared `TGSYNC` → `tool.activity` path, so the tool appears in the console's *Tool activity, last 30 days*.
- Documents: Detailed User Guide v2.0.0 (PDF, Word, Markdown), Release notes (PDF, Markdown), Error codes and solutions (PDF, Markdown), quick guide and release notes (PDF).
- Techmin accounts service (Apps Script) deployed as version 13 on 4 December 2026.
- Tests: v2.0.0 backup/restore suite; 46-check Chromium end-to-end test.

Changed
- Demo companies open in a separate demo store for the browser tab ("Try demo mode") instead of replacing the workspace (fixes DEMO-004 / DEMO-008 risk in v1.2.0).
- BRS report footer: "Generated … using TECHMIN Bank Reconciliation v2.0.0 by Techmin Wealth Partners" (and DEMO DATA in demo mode).
- Content Security Policy allows only the Techmin accounts service and the existing CDNs; clickjacking guard added.
- Sidebar version label corrected (v1.2.0 still showed "Browser Edition 1.1.0"); reconciliation snapshot export now records version 2.0.0 (was 1.1.0).
- Top bar wraps on phone-sized screens.

Unchanged
- `engine.js`, `ledger-mapping.js`, `accounting-tools.js`, `import-engine.js`, `matching-worker.js` — identical to v1.2.0.

## 1.2.0 — 28 November 2026 — Demo edition
See `docs/RELEASE-NOTES-v1.2.0.md`.

## 1.1.0 — Advanced Operations Upgrade
- Added company/bank account register, advanced search, cheque register and cheque-reference scan.
- Added suspense tracking and ageing, bank charge/interest suggestions and controlled bulk/automatic match approval.
- Added reconciliation calendar, period lock controls, explicit reconciliation snapshot save/export and import history.
- Added PDF text extraction, scanned PDF OCR fallback and review-only CSV draft generation.
- Added Tally XML inspection, voucher-line CSV conversion and draft journal XML export.
- Added email-ready summary workflow and expanded audit events.

## 1.0.0
- Production-hardening release candidate with paise-based matching, BRS, import mapping, worker matching, local storage, audit view, backup/restore and regression tests.
