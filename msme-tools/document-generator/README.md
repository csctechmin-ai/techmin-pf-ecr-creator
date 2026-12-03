# MSME Document Generator

Part of **MSME Tools** by Techmin / ComplyPro. Prepare the sale-of-goods agreement, the claimant affidavit before the Facilitation Council and the buyer's declaration for a section 18 claim.

- Works fully **offline** in the browser. No server, no account, no tracking.
- Data is stored in your browser (IndexedDB) with auto save, a permanent SAVE button, JSON backup and restore, CSV and TXT import/export.
- All money is calculated in whole paise (no floating point).
- Version 1.0.2. Rule and rate data verified on 2026-11-12.

## Files

| File | Purpose |
|---|---|
| `index.html` | Open this in the browser |
| `app.js`, `core.css`, `lib/` | Application code (engine, rules and errors, shared UI) |
| `docs.js` | Built-in help |
| `manifest.webmanifest`, `sw.js`, `icon.svg` | Offline installation |
| `USER_GUIDE.md`, `LEGAL_METHODOLOGY.md`, `ERROR_CODES.md`, `TROUBLESHOOTING.md`, `RELEASE_NOTES.md`, `TEST_CASES.md`, `PRIVACY.md` | Documentation |

## Run locally

```
cd msme-tools
python3 -m http.server 8080
# open http://localhost:8080/document-generator/
```

**Limitations and professional review.** MSME Tools is a working aid. It applies the rules listed in the Legal source and rule register as understood on 12 November 2026. It does not give legal, tax or accounting advice. Several points are not settled by the statute or by the sources read (which Bank Rate applies over a long delay, the order in which part payments are appropriated, whether GST forms part of the interest base, whether suppliers who only trade are covered). The application shows each such point as a *convention*, lets you choose, and prints your choice on every report. Before sending a notice, filing a return, signing an audit report or making a claim before the Facilitation Council, have the result checked by a chartered accountant or an advocate. The built-in RBI Bank Rate table is verified up to 12 November 2026; later changes must be added by you in the Rate Master and are marked provisional until verified.


## Saving and backups (Version 1.0.2)

The tool asks where to save your data, keeps a copy in the folder you choose (Chrome or Edge on a computer) and in the browser, keeps an audit log on your device, and can download or import one company at a time. Your data stays on your computer or in this browser. Keeping backups is your responsibility. Techmin is not responsible for any loss of data.
