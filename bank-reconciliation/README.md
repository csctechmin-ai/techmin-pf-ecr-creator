# TECHMIN Bank Reconciliation v2.0.0

Live at **https://tools.complypro.co.in/bank-reconciliation/** — by Techmin Wealth Partners.

Bank statement to Tally / book ledger reconciliation for several companies and bank accounts: import (CSV, TSV, XLS, XLSX), ledger and column mapping, explainable matching with scores and reasons, review and exceptions, bank rules, outstanding items, cheques and suspense with ageing, adjustments (suggestions only, never posted), audit trail, Bank Reconciliation Statement and CSV / HTML / Excel reports.

v2.0.0 is the v1.2.0 application moved onto the ComplyPro tools hub. The accounting engine (`engine.js`, `ledger-mapping.js`, `accounting-tools.js`, `import-engine.js`, `matching-worker.js`) is byte-for-byte unchanged and still passes every v1.2.0 test.

## What v2.0.0 adds

| Area | What it does | Where |
|---|---|---|
| Registration and sign-in | Shared Techmin gate: one-time registration, e-mailed single-use sign-in code, signed sign-in pass checked in the browser, new registrations notified to the Techmin administrator, user list and disable/enable in the Techmin console | `/shared/gate*.js`, Apps Script `Code.gs` |
| Verified actor on audit | Every audit entry carries the signed-in e-mail, plus the acting employee if chosen | `js/edition.js` |
| Save status | Saving… / Saved / Offline / Save failed in the top bar; warning before leaving with unsaved changes | `js/edition.js`, `js/storage.js` hooks |
| Storage set-up | First-run guide; optional save folder (File System Access API, Chrome/Edge desktop) that receives a full checksummed workspace copy after each change | `js/edition.js` |
| Backups | Full workspace, one company, one project or one employee's projects; optional source rows and audit; schema version, manifest, workspace ID, SHA-256 checksum | `js/backup.js` |
| Restore | Preview, dry run, choice of add-only / add-and-overwrite / replace-all, automatic safety backup first; accepts v1.1.0 and v1.2.0 backups; refuses damaged files and demo-into-real | `js/backup.js`, `js/edition.js` |
| Employees | Profiles (name, code, designation, department, role label, joining date, optional work contact), deactivate / archive, project assignment, acting employee | Team & employees view |
| Demo mode | Separate demo database for the browser tab, banner, Reset demo, Exit demo; can no longer replace real data (v1.2.0 defect DEMO-004) | `js/storage.js`, `js/app.js` |
| Downloads | Every exported file counted in the workspace, written to the audit trail and reported to the Techmin service | `js/edition.js` |
| Service activity | `app_open`, `export_download`, `backup_download`, `import_data` (restore) sent through the existing `report.events` call with action and file type only — never amounts, narrations, account numbers or file contents. Visible in the console under *Free tools → Free-tool activity and downloads* | `Code.gs` `admin.tool_audit` |
| Help | Help & guide, Error codes (searchable, 58 codes), Disclaimer & privacy | `js/error-codes.js` |

## Deployment (one-time steps for the owner)

1. **Push** this repository to `main`. GitHub Pages publishes it to tools.complypro.co.in within a few minutes; `_routes.json` excludes `/bank-reconciliation/` from the Cloudflare function.
2. **Update the Apps Script service.** Open the Techmin accounts Apps Script project, replace `Code.gs` with `epfo-member-generator/backend/Code.gs` from this repository, save, then *Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy*. Keep the same deployment so the web-app URL in `shared/gate-config.js` does not change. Changes: `BANK_RECONCILIATION` added to `TOOLS`, `export_download` added to the activity whitelist, new admin call `admin.tool_audit`.
   *Until this is done, registration and sign-in for this tool fail with "Unknown product" (EP-ACC-000). Other tools are not affected.*
   If the deployed script has changes that are not in this repository, apply only those three changes instead of pasting the whole file.
3. Optional: open the console (`ca-office-manager/techmin-console.html`) → *Free tools: registered users* → *Show activity* to confirm events arrive.

## Run locally / test

```bash
# from the repository root
python3 -m http.server 8080            # open http://localhost:8080/bank-reconciliation/
cd bank-reconciliation && npm test      # 7 v1.2.0 suites + v2.0.0 backup/restore suite (Node 18+)
python3 bank-reconciliation/tests/e2e_browser.py   # 44 Chromium checks (needs Playwright for Python)
```

The browser test serves the repository like GitHub Pages, checks the locked gate with the real configuration, then signs in against a fake Techmin service that uses a test signing key, and exercises set-up, demo isolation, v1.2.0 restore, employees, scoped backup and checksum, tamper refusal, downloads, audit actor, service events, help pages, BRS footer and a phone-sized screen.

## Known limitations (read before relying on it)

- **Data stays in each browser.** There is no shared server database: two employees on two computers have two separate workspaces and exchange work through backups. Role labels are recorded on the audit trail; they do not restrict actions in the browser. One sign-in per person — do not share accounts.
- **Download and activity counts** are recorded by the page and sent to the Techmin service; GitHub Pages hosting cannot count file downloads on a server because the files are generated in the browser.
- **Save folder** needs Chrome or Edge on a computer and the user's permission again after the browser restarts. Other browsers use browser storage plus JSON backups.
- SheetJS (XLS/XLSX), PDF.js and Tesseract.js are loaded from their official CDNs as in v1.2.0; without internet use CSV.
- Automated browser testing covered Chromium only; Firefox and Safari were not tested in this release.
- PDF/OCR extraction is review-only; Tally journal XML is a draft; nothing is posted to accounting books.

## Folder

```
index.html, styles.css            application page (v1.2.0 layout + v2 views)
js/engine.js … matching-worker.js unchanged v1.2.0 accounting engine
js/app.js, js/advanced-features.js v1.2.0 UI with small v2 hooks (see CHANGELOG)
js/storage.js                     IndexedDB storage + v2 save hooks and demo isolation
js/edition.js, backup.js, error-codes.js   v2.0.0 modules
samples/                          demo company data (fictional)
tests/                            Node tests and Chromium end-to-end test
docs/                             accounting method, Tally import, demo guide, licences, release notes
TECHMIN-Bank-Reconciliation-v2.0.0-Guide-and-Release-Notes.pdf
```
