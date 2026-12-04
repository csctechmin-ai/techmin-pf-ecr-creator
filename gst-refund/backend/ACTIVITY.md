# GST Refund counts (added 4 December 2026)

The GST Refund registration script (Google Apps Script, account admin@techmincsc.in) has an `activity` action.
A signed-in user's browser sends counts only: date, kind of action, number. No GSTIN, client name, invoice data or text.
The counts are stored in the sheet `Tool_Activity` of the "Techmin GST Refund - Users" spreadsheet (columns date, product, email, category, count, updated).
The EPFO service (`epfo-member-generator/backend/Code.gs`, `gstActivityRows_`) adds those rows to the Console totals.
The page side is the small script before `shared/ws.js` in `gst-refund/index.html` (`window.TGSYNC`).
