# Spreadsheet library vendoring

The application currently loads the SheetJS Community Edition standalone browser build from the official versioned CDN URL in `index.html`:

`https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js`

This means XLS/XLSX import and Excel workbook export require the CDN to be reachable when the application is opened. CSV/TSV/semicolon/pipe import remains local and does not depend on SheetJS.

For an offline deployment, download the official 0.20.3 standalone build from SheetJS, place `xlsx.full.min.js` in this folder, change the script source in `index.html` to `vendor/xlsx.full.min.js`, and retain the applicable Apache 2.0 licence notice. Do not substitute an unverified third-party build.
