# TECHMIN Bank Reconciliation — Release notes v2.0.0

- **Release date:** 4 December 2026
- **Address:** https://tools.complypro.co.in/bank-reconciliation/ (Tool 17 on the ComplyPro tools page)
- **Publisher:** Techmin Wealth Partners

## Summary
Version 2.0.0 moves the v1.2.0 bank reconciliation application onto the ComplyPro tools site. Users register once and sign in with a code e-mailed to them. Their verified e-mail is recorded on the audit trail. Saving is visible and backups are much safer. The accounting engine is unchanged and passes every v1.2.0 test.

## Added
- **Online access** at tools.complypro.co.in. No ZIP, local server or `START-LOCAL-WINDOWS.bat` is needed.
- **Registration and sign-in by e-mailed code** through the shared Techmin sign-in used by the other ComplyPro tools. New registrations are e-mailed to the Techmin administrator and listed in the Techmin console under *Free tools: registered users*, where accounts can be disabled or re-enabled.
- **Verified identity on the audit trail**: each entry records the signed-in e-mail, plus the acting employee and role if one is chosen.
- **Save status** in the top bar (Saving…, Saved, Offline, Save failed) and a warning before leaving the page while a change is still being saved.
- **First-run storage guide**. It requires acknowledging that keeping backups is the user's responsibility, and offers an optional **save folder**: a full checksummed workspace copy written after each change (Chrome or Edge on a computer).
- **Scoped JSON backups**: complete workspace, one company, one project, or the projects assigned to one employee. Source rows and the audit trail are optional. Each file carries a schema version, export time, workspace ID, a contents list (manifest) and a SHA-256 checksum. Scoped backups leave out other companies' projects, registers and audit entries.
- **Restore with preview and dry run**. Three choices: add new projects only; add and overwrite projects with the same ID; or replace the whole workspace. A safety backup is downloaded automatically before restoring, and v1.1.0 and v1.2.0 backups are accepted.
- **Team & employees**: employee profiles (name, code, designation, department, role label, joining date, optional work contact), deactivate, reactivate and archive, project assignments, and the acting employee.
- **Download counter**: every exported file is counted by type, written to the audit trail and reported to the Techmin service.
- **Activity reporting** to the Techmin service: app opened, file downloaded (file type only), backup downloaded, backup restored; plus daily counts of actions by type from the audit trail, sent through the same `tool.activity` call the other ComplyPro tools use, so the tool appears in the console's *Tool activity, last 30 days*. No amounts, narrations, account numbers, company names or file contents are sent. Visible in the Techmin console under *Free-tool activity and downloads*.
- **Help & guide**, a searchable **Error codes** page (75 codes, including the shared sign-in service codes) and a **Disclaimer & privacy** page.
- **Search and sharing**: page title, description, canonical address, Open Graph and structured data; a Tool 17 card on the tools page; sitemap and llms.txt entries.
- Documentation: Detailed User Guide v2.0.0 (PDF, Word, Markdown), these release notes (PDF, Markdown), Error Codes and Solutions (PDF, Markdown), and a combined guide-and-release-notes PDF linked from the Help page.

## Changed
- **Demo companies open in demo mode.** In v1.2.0, "Load demo companies" replaced the browser workspace. In v2.0.0, "Try demo mode" opens the fictional companies in a separate store for that browser tab, with a red banner, Reset demo and Exit demo. Demo backups cannot be restored into a real workspace, and real backups cannot be opened in demo mode.
- BRS and other reports end with "Generated … using TECHMIN Bank Reconciliation v2.0.0 by Techmin Wealth Partners", plus "DEMO DATA — NOT REAL" in demo mode.
- The top bar wraps on phone-sized screens.
- Security: the content security policy allows only the Techmin accounts service and the existing CDNs, and a clickjacking guard was added.

## Fixed
- The sidebar version label showed "Browser Edition 1.1.0" in v1.2.0.
- The saved-reconciliation JSON export recorded version 1.1.0; it now records 2.0.0.
- On the tools page, three version numbers in the structured data had a stray quote mark, which made the first structured-data block unreadable to search engines.

## Unchanged
- Matching engine (exact reference, signed amount with date tolerance, narration similarity, bounded grouped matches, ambiguity handling), ledger mapping, BRS calculation, import parsing and the worker: `engine.js`, `ledger-mapping.js`, `accounting-tools.js`, `import-engine.js` and `matching-worker.js` are byte-for-byte identical to v1.2.0.
- All v1.2.0 screens and outputs: bank rules, outstanding items, adjustments (suggestions only), cheque and suspense registers with ageing, calendar and period lock, PDF/OCR review drafts, Tally XML inspection and draft journal XML, email-ready summary, CSV/HTML/Excel reports.

## Techmin accounts service (Apps Script)
Deployed on 4 December 2026 as version 13 of the existing web-app deployment, so the address used by the tools did not change. Changes:
- `BANK_RECONCILIATION` added to the list of tools.
- `export_download` added to the activity events the service accepts.
- New admin call `admin.tool_audit`, used by the console's *Free-tool activity and downloads* card.

After deployment, the service accepted the new tool and still rejected unknown products. GSTR-7 sign-in was unaffected.

## Testing
- All 7 v1.2.0 test suites pass unchanged (engine, advanced, import engine, end-to-end sample, advanced features, demo workspace, DOM contract).
- New suite `test-backup-v2.mjs` covers checksums, tamper detection, v1.2.0 import, the four scopes, the three restore strategies, the error-code catalogue, and checks that every code the app shows is documented.
- Browser test `tests/e2e_browser.py`: 44 of 44 checks pass in Chromium (desktop and phone-sized screens). It signs in against a stand-in service with a test signing key.
- Other tools that share the updated sign-in files (GSTR-7, Partnership Deed Maker, PF ECR, console, tools page) were opened to confirm that they load without errors.

## Known limitations
- Data stays in each browser and save folder. There is no shared server database or real-time collaboration; colleagues exchange work by backup and restore.
- Role labels are recorded on the audit trail but do not restrict actions in the browser.
- Download counts are recorded by the page and sent to the service; a static site cannot count downloads on a server.
- The save folder needs Chrome or Edge on a computer, and the browser asks for permission again after a restart.
- Excel, PDF and OCR libraries are loaded from their official CDNs, so those features need the internet. CSV works offline once signed in.
- Automated browser testing covered Chromium only; Firefox and Safari were not tested.
- PDF/OCR output is review-only, Tally journal XML is a draft, and nothing is posted to accounting books.

## Upgrading from v1.2.0
1. In the v1.2.0 local application, choose **Backup** and save the JSON file.
2. Open https://tools.complypro.co.in/bank-reconciliation/, register and sign in.
3. Complete the storage guide, then go to Settings & backup → **Restore JSON backup**, choose the file, check the preview and restore.
4. If you had loaded the v1.2.0 demo over real data, restore the backup made before loading the demo (DEMO-004).
