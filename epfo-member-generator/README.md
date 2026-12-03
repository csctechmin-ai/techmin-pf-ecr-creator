# Techmin HR Solutions - EPFO Member Registration Bulk File Generator

A browser-based tool that prepares the `#~#` delimited text file for the EPFO member registration bulk upload (30 fields, EPFO reference order).

- Employee data stays in your browser (IndexedDB); no tracking. Adding, importing, checking, backups and the employee PDF are free.
- Version 1.2.0: several establishments, save-location prompt, auto-save, audit log and data-loss notice (see the in-app release notes). Version 1.1.1: home page with Register and Sign in, a visible Sign out button, a formatted payment receipt e-mail, search markup.
- Version 1.1.0: employer registration and sign-in (account details only), a prepaid monthly subscription for Generate EPFO TXT (Rs 149 + GST 18%, rounded to Rs 176 a month, via Razorpay, no auto-renewal; a payment receipt is e-mailed, signed subscription check, single-use download tickets, and an audit log of all activity after sign-in), policies (Terms, Refund, Privacy, Security, Support) in the Help menu, and a PDF of all employees, one per page. The account service is `backend/Code.gs` (Google Apps Script); see `backend/SETUP.md`. Until `config.js` has the service URL, the tool runs ungated.
- Enter members one by one or import Excel, JSON or an EPFO TXT file. Fix errors in the Validation Centre. Generate `EPFOMEMBER.txt`.
- Back up and restore (plain or password-encrypted). Works offline after the first visit.

Folders: `templates/` (import templates in xlsx, json, txt) and `samples/` (invented sample data).

File layout (since version 1.0.3): by default the file follows the layout of a file the EPFO portal accepted (no header line, CRLF line endings, nationality as text, qualification, bank and PAN blank, Y / N). The file is saved as EPFOMEMBER.txt. Settings > File format > File layout also offers a full layout with all 30 fields filled. Check one line against a file your EPFO office accepted before uploading.

This is an independent working aid. It is not an EPFO product. Check the current EPFO instructions before uploading. Always keep a copy of your source data.
