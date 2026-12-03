# Techmin HR Solutions - EPFO Member Registration Bulk File Generator

A free, browser-only tool that prepares the `#~#` delimited text file for the EPFO member registration bulk upload (30 fields, EPFO reference order).

- No server, no sign-in, no tracking, no external requests. Data is kept in your browser (IndexedDB).
- Enter members one by one or import Excel, JSON or an EPFO TXT file. Fix errors in the Validation Centre. Generate `EPFOMEMBER.txt`.
- Back up and restore (plain or password-encrypted). Works offline after the first visit.

Folders: `templates/` (import templates in xlsx, json, txt) and `samples/` (invented sample data).

File layout (version 1.0.3): by default the file follows the layout of a file the EPFO portal accepted (no header line, CRLF line endings, nationality as text, qualification, bank and PAN blank, Y / N). The file is saved as EPFOMEMBER.txt. Settings > File format > File layout also offers a full layout with all 30 fields filled. Check one line against a file your EPFO office accepted before uploading.

This is an independent working aid. It is not an EPFO product. Check the current EPFO instructions before uploading. Always keep a copy of your source data.
