# VLE360 Release Notes

Published by {{entity}}. The version you are using is shown in **Settings** and in the footer of exported reports.

## Version 4.12.0 — 2 January 2027

- **Event Passes** (new, in Digital Studio; paid plans and trial; not for the Accountant role). Passes for school days, weddings, seminars, camps and club programmes, checked at the gate with a signed QR code:
  - **You decide everything:** first make the *event* — its name, organiser, date (and last day for events of several days), time, venue and logo; the details each guest has (*+ Add a field*, for example Mobile, Seat, Class — marked *Front* to print on the pass or *Back* to keep only in the list); pass types if you want them (for example Parent, Guest, Volunteer); the entry rule (*one entry per pass*, *one entry per pass each day* or *any number of entries* for attendance only); the most passes allowed (0 = no limit); the number prefix; the size (card 86 × 54 mm — 8 on an A4 sheet, ticket 190 × 64 mm — 4 on A4, badge 95 × 135 mm — 4 on A4); one of 3 designs and a colour.
  - **Make a pass** one at a time with a live preview, or **From Excel**: download the event's guest list template (its details as columns), give it to the organiser, choose the filled file, see each row with its problems, then make and sign all the ready rows at once.
  - Every pass is numbered (e.g. ANV-0001) and its QR code is signed on the centre's computer with the same key as ID Cards and Certificates. Print the passes on A4 sheets with cut marks (at 100%), or save one pass as a picture (JPEG) to send from the centre's own phone or WhatsApp — VLE360 itself sends nothing.
  - **Check-in** at the gate: scan with a USB or Bluetooth QR scanner (it types into the box by itself), with the camera where the browser can read QR codes, or type the pass number. The screen shows in large letters **LET IN**, **ALREADY ENTERED** (with the time), **CANCELLED PASS**, **PASS FOR ANOTHER EVENT**, **FAKE OR ALTERED PASS** or **NOT FOR TODAY**, with a sound. *Undo this entry* removes an entry made by mistake. It works without internet.
  - **Two computers at the gates:** each records its own entries, and the entries of both are kept when they sync. A pass used at both gates before the computers sync is caught only after they sync.
  - **Passes & attendance:** how many passes, entered, not yet entered and cancelled (also per pass type); search; print the ticked passes; change, picture or cancel a pass (a cancelled pass is refused at the gate); **Attendance report (Excel)** with every pass and every entry.
  - The public check page also checks passes: it shows GENUINE EVENT PASS with the name, number, event and date. It cannot see whether a pass was already used or cancelled.
- ID Cards → *Check a card* also recognises event passes and points to Check-in.
- **Legal documents updated** (version 1.42): Terms (passes only for organisers who ask the centre; entry decisions stay with the organiser), Disclaimer (what the check-in does and does not do; it does not count crowds or ensure safety) and Privacy Policy (guest details and entries stay on the centre's computers, except the printed details sent to the gate on the website while it is open; what the QR code contains). No change to the Refund Policy.
- **Gate on the centre's mini website** (owner decision 02-01-2027). The organiser's gate staff check guests in on their own phones:
  - In Event Passes → **Gate on website**, press *Open the gate on my website* with a 6-digit PIN. You get a gate link (tools.complypro.co.in/your-web-address/gate) and a message for the organiser with the link, the PIN and the steps. The public website then shows an **Event gate** link.
  - Each gate phone opens the link and types the PIN once (for 6 hours). Passes made while the website is published have a QR code that is a link to the gate page, so the phone's own camera app opens the gate page with the pass and it is checked at once; the staff can also search the name or pass number. Where the browser can read QR codes itself, *Scan with the camera* also works.
  - All gate phones share the entries through Techmin's server, so a pass used at one gate is refused at the others. An altered pass is refused on the phone before anything is sent. The gate needs internet; without it no pass is checked.
  - *Send pass changes to the gate* after making, changing or cancelling passes; *Bring gate entries here* adds the gate entries to the attendance report; *Change the PIN*; *Close the gate now* deletes the guest list and entries from the website at once. Otherwise they are deleted automatically 7 days after the event's last day.
  - Needs a published mini website (paid plans, approved by Techmin). Passes printed before the website was published have only the code; at the gate, search their name or number.
  - *Add Event Passes to my website's services* adds an "Event passes with QR check-in" service page to your website draft.
- **Sent to Techmin only while a gate is open:** the event details and, for each pass, the pass number, name, pass type and the lines printed on the pass, whether it is cancelled, the centre's public signing keys, and the gate entries; the PIN only as a salted hash. Never the details marked *Back* (kept only in the list, such as mobile numbers). Techmin registry Version 34.

## Version 4.11.0 — 2 January 2027

- **Certificates & Mark Sheets** (new, in Digital Studio; paid plans and trial). Certificates (merit, participation, course completion and others) and mark sheets for schools, tuition centres, training institutes and clubs:
  - **You decide everything:** first make a *certificate set* — the institution's name, line under the name, address and logo, the heading, your own fields (for example Class, Event, Prize, Course), the wording with details such as {{name}} or {{event}} put in, up to 3 signatories with their signature pictures, the number prefix, the design and a colour. A mark sheet set also has your subjects with maximum marks and (if you want) pass marks.
  - **Mark sheets** add up the total and the percentage. A result (PASSED / NOT PASSED) is shown only when you give pass marks, and only from those pass marks. AB = absent (counted as 0).
  - **Make one** at a time with a live preview, or **From Excel**: download the set's Excel template (its fields and subjects as columns), give it to the institution, choose the filled file, see each row with its problems, then make and sign all the ready rows at once.
  - **Signed QR code:** every certificate is numbered (e.g. SMS-00001) and its QR code is signed on the centre's computer with the same key as ID Cards. The same check page now also checks certificates: it shows GENUINE CERTIFICATE with the name, number, institution and result, or FAKE OR ALTERED when the details were changed.
  - **Register:** search, print the ticked ones in one PDF (one A4 page each: certificates landscape, mark sheets portrait), change, or cancel (a cancelled certificate stays in the register, marked Cancelled).
  - Designs: 4 for certificates (Royal border, Modern band, Elegant corners, Simple frame) and 2 for mark sheets (Standard table, Boxed).
  - Use it only for documents the institution itself issues. VLE360 does not make documents that look like Government, board or university certificates.
- **Legal documents updated** (version 1.41): Terms (certificates only for institutions that ask and authorise the centre; no imitation of official certificates), Disclaimer (what the signed QR does and does not prove; VLE360 does not check marks or results) and Privacy Policy (certificate details stay on the centre's computers). No change to the Refund Policy.
- Nothing new is sent to Techmin.

## Version 4.10.2 — 2 January 2027

- **Visiting Cards — 20 designs.** Ten new designs: Logo first, Right panel, Soft waves, Corner ribbon, Tech lines, Round badge, Two tone, Bold outline, Traditional border and Big name. Buttons above the designs show *All*, *Light*, *Dark*, *Logo first*, *With photo* or *Classic*. A design keeps its number in every list, in the full-screen view and in the choices picture, so the number the customer replies with always matches.
- **Photo and business logo together.** Next to the logo box there is now *+ Add the person's photo too* (and *+ Add the business logo* when the logo is not ticked). The 8 designs marked *With photo* show the person's photo and the business logo together.
- **Logo easy to read on every design.** New *Logo on the designs* settings:
  - *White panel behind the logo*: **Automatic** (the usual choice), *Always on a white panel*, *On a white circle* or *Never*. Automatic checks the colours of the logo when it is added. A dark logo on a dark card, or a white logo on a white card, goes on a white panel; a logo with its own background is left as it is.
  - *Logo size*: small, normal or large.
- **No initials badge.** When there is no logo or photo, the designs no longer show a circle or square with the business initials or an empty picture frame; the text uses the space.
- **Fonts and text style** (applies to every design, so the customer compares them the same way):
  - separate fonts for the person's name, the business name and the other text, chosen from about 50 fonts that come with Windows or Microsoft Office. VLE360 does not download fonts: a font not installed on the computer is shown with ✕ and cannot be chosen;
  - 10 ready font pairs (Modern, Corporate, Classic, Elegant, Royal, Bold, Clean, Tech, Friendly, Signature), shown only when all their fonts are installed;
  - size of the name (75–130 %) and of the other text (80–125 %), letter spacing, thickness, italic and capital letters for the name, capital letters for the business name, and a text colour.
  - Long text still shrinks to fit its place on the card. Malayalam and Hindi letters use Nirmala UI when the chosen font has no such letters.
- Changing a font, the logo panel or the logo size after the customer approved sends the card back for approval, like any other change.
- If the approved card uses fonts that are not installed on the computer you print from, the print step warns you (the card would print in another font).
- Text on coloured bands (for example with the *Navy and gold* colours) now turns dark or white by itself, so it stays readable.
- No change to the legal documents. Nothing new is sent to Techmin; fonts, logo settings and cards stay on the centre's computers.

## Version 4.10.1 — 1 January 2027

- **Restore my centre with my registered e-mail:** if a browser's data is cleared (*Cookies and other site data*), VLE360 used to ask for a new registration, which made a new centre with a new trial, and the paid licence (made for the old Device Code) no longer applied. Now the first screen has **Cleared your browser data? Restore my centre with my registered e-mail**: type the e-mail used when the centre was registered, type the 6-digit code that Techmin e-mails (it works for 15 minutes), and choose which of the centre's computers this is. The same centre ID and Device Code come back, so the same licence comes back when the computer is online — no new trial.
  - Then bring your data back as before: **Sign in to my centre** or **Restore from backup folder** (your backup or shared Google Drive folder), after which the Owner and staff sign in with their own user names and passwords. Techmin does not keep your customers, bills or user accounts, so without a backup only the centre and licence come back; the Owner form is then filled with the centre's registered details and continues the same centre.
  - Clearing only *Cached images and files* does not sign anyone out; only clearing *Cookies and other site data* removes VLE360's data from that browser. Keep backups on.
  - Choose only the computer whose browser data was cleared. If the centre's other computers still work, do not choose them.
- **Basic mode now allows one invoice a day** (it was 10). A cancelled invoice does not count. Centres on a paid licence, the trial or the free launch licence are not limited.
- **Legal documents updated** (version 1.40): Terms (Basic mode: one invoice a day) and Privacy Policy (the restore code e-mailed to the registered e-mail). No change to the Refund Policy or Disclaimer.

## Version 4.10.0 — 1 January 2027

- **Visiting Cards (new menu item under Digital Studio):** design and print business / visiting cards for your customers. Available on paid plans and during the trial; not for the Accountant role.
  - **1 · What goes on the card:** tick the details the customer wants — name, designation, business name, tagline, mobile, second phone, WhatsApp, e-mail, website, address, GSTIN, UPI ID, services, photo and the **logo of the customer's business**. Only the ticked details are asked for. *Keep these ticks* remembers your usual choice.
  - **2 · Details:** type them once. The logo box is at the top (a PNG with a clear background looks best); add a photo if wanted. Choose a QR code (save contact, website, WhatsApp chat, UPI payment to the UPI ID with no amount, or any link), the card size (3.5 × 2 inch, PVC card size, 85 × 55 or 90 × 55 mm) and whether to print a back side.
  - **3 · Choose a design with the customer:** 10 designs are drawn with the customer's own details, front and back. Change the colours or use the customer's brand colour. *Show to the customer* opens them full screen; *Choices picture for WhatsApp* makes one picture with all designs numbered, so the customer can reply with a number. Click the chosen design and press *Customer approved the chosen design*. Changing anything afterwards needs the customer's approval again.
  - **4 · Print:** choose the printer — inkjet / laser on a sheet, ready-cut card sheets (enter columns, rows, first card position and spacing) or a PVC card printer — then the paper (A4, A3, Letter, Legal, 12 × 18 inch, 13 × 19 inch, 4 × 6 inch photo paper or a custom size), paper direction, margin, gap and copies. The **print preview** shows each sheet with every copy placed, the cut marks and the number of sheets; *Fill the sheets* rounds up so no card place is left empty. Backs are placed for two-sided printing. *Make print PDF* gives a PDF at the exact size; *Download card pictures* gives 300 DPI pictures, also usable as a digital card on WhatsApp. PVC and card printers are to be checked by you after going live.
  - **Cards made:** a list with number (VC-00001 …), customer, status (waiting for customer / approved / printed) and print history, and *Copy* for a reorder or a similar card.
- **ID Cards — fields decided by you or the institution:** each organisation now has its own list of fields (text, long text, date, number, phone, e-mail or a choice from a list; needed or not; front or back), in the order you choose, with quick-add suggestions. The headings for the name and the ID number can be changed (for example STUDENT NAME, REGISTER NO). The built-in design shows the fields, the card form asks for them, search finds their values, and a Studio design can use them as placeholders.
  - **Excel template:** *Download Excel template* (in the organisation form, the Organisations list and Import from Excel) makes an .xlsx file with exactly that organisation's columns and a *How to fill* sheet. The school or office fills one row per person and sends it back with the photos. *Check the rows* checks every value by its type (needed fields, dates, numbers, phones, e-mails, choices) before anything is saved.
  - Organisations made before this version keep their fields (class, role, date of birth, blood group, emergency contact) until you press *Choose our own fields*. Cards already made keep their details and their QR codes.
- Visiting cards, their pictures and the print settings stay on your computers (print settings on each computer separately). Nothing is sent to Techmin.
- Database version 18 (new table for visiting cards).
- **Legal documents updated** (version 1.39): Terms (customers' logos and details on visiting cards, approval before printing, QR codes; ID card fields), Privacy Policy (visiting card details, ID card fields and Excel templates) and Disclaimer (designs, QR codes, printing and Excel templates). No change to the Refund Policy.

## Version 4.9.1 — 1 January 2027

- **ID Cards — logo of the school or college:** the logo field is now at the top of the organisation form (**Add logo**), and the card shows it bigger at the top left. New choices:
  - **Logo style** — on a white square (any logo) or directly on the colour band (logos with a transparent background);
  - a faint, large **watermark** of the logo behind the details;
  - the logo on the **back**, beside the return address.
- PNG logos now keep their transparent background. The New card screen reminds you when the organisation has no logo yet, with an **Add the logo** button. The Organisations list shows each logo.
- Use only the logo the institution has given you. No change to legal documents (still version 1.38).

## Version 4.9.0 — 1 January 2027

- **ID Cards (new menu item under Digital Studio):** make identity cards for the schools, colleges, offices, clubs and events you serve.
  - **Organisations:** name, logo, colours, card number prefix (for example GHS-00001), how long cards are valid, the back side, and the card wording (for example in Malayalam). You can also use your own design from PDF & Image Studio.
  - **Cards:** photo (file or camera; phone photos are turned upright), name, ID number, class or department, role, date of birth, blood group, emergency contact, issue and valid-until dates, with a live preview.
  - **Register:** search, filter by organisation and status, edit, **Reissue** (new number; the old card becomes *Replaced*), mark **Lost** or **Cancelled**, and export a CSV list. A second active card for the same ID number needs a second confirmation.
  - **Import from Excel or CSV** with a folder of photos, matched by file name or ID number. Every row is checked before anything is saved.
  - **Printing:** A4 sheets with cut marks (8 cards per page with the standard margins, backs for two-sided printing), PVC card printers (one card per page) or PVC trays, at 600 DPI, using the printer profiles of the PVC Studio. PVC printers are to be checked by you after going live.
- **Signed QR code:** each card's QR holds the card details and a digital signature made with this centre's own key. **Verify a card** (QR scanner, camera where the browser supports it, or pasted text) shows **VALID CARD**, **FAKE OR ALTERED**, or **NOT VALID — Lost / Cancelled / Replaced / Expired**, with the photo from your register.
- **Check page for others:** share a link or QR with the school or office. Their phone can then check the signature of your cards, offline after the first opening. This page cannot know whether a card was later marked lost or cancelled; only your computers know that.
- Cards, photos and the signing key stay on your computers (backup and sync between your own computers). Nothing is sent to Techmin.
- Database version 17 (new table for ID cards).
- **Legal documents updated** (version 1.38): Terms (who may be given cards, photos and consent, your signing key), Privacy Policy (card holders' data and the check page) and Disclaimer (what a signed QR proves). No change to the Refund Policy.

## Version 4.8.1 — 21 December 2026

- **Menu fix:** if you clicked another menu item while the Dashboard (or another screen) was still loading, the slower screen could appear instead of the one you chose. Each screen now opens in its own area, so you always see the screen you clicked last.
- **What's new pictures** on the Dashboard now show the Seva Directory: search, a service with its documents, and a printed checklist (English, Hindi and Malayalam versions).
- **Seva Directory:** *Accounting software setup* is removed from the directory because it does not apply to VLE360 (owner decision); the directory now shows 1,280 services. The record stays in Techmin's source data with its ID.
- **Seva Directory wording:** all directory content is presented as Techmin's own; record TW-HBK-0483 is now named *Employment Exchange Renewal*.
- No change to legal documents (still version 1.37).

## Version 4.8.0 — 21 December 2026

- **Seva Directory (new menu item under VLE Operations):** 1,281 Kerala and Central Government services (Techmin Seva Directory, dataset v182) inside VLE360 — no separate site, no second sign-in. Search in English or Malayalam (all words, any order), filter by category, department, checklist status and link status, and open a service to see documents, steps, official links and how far its checklist has been verified. English, Malayalam or both side by side.
- **At the counter:** favourites, recently opened and often used services (kept per user on this computer); copy the details; **Print checklist** for the customer in English, Malayalam or both (A4, or Save as PDF; the customer's name on the sheet is optional and not saved).
- **Into your work:** **Start a job** for a customer (Job Tracking, with a warning before a second open job for the same customer and service) and **Add to my services** with the government fee and your own service charge kept separate.
- **Honest information:** the directory shows *not recorded* for government fees and *not verified* for document lists that are not official; it never fills these in. Of 1,281 services, 24 have an official document list, 427 conditional guidance, 60 identifiers only and 770 no verified list yet; 357 have no recorded steps. Links were not checked live for this release.
- **Correction notes:** note a mistake with an optional official link; notes stay on this computer and can be exported as CSV. Nothing is sent to Techmin.
- **Works offline:** after it has been opened once with internet on a computer, the directory (about 6 MB, checked by its SHA-256 fingerprint) is kept on that computer.
- Links such as *…#seva/TW-KER-0009* open a service directly; Back, Forward and refresh keep your place.
- **Legal documents updated** (version 1.37): Privacy Policy (the directory is downloaded from VLE360's own site; searches, favourites, notes and printed names stay on the computer) and Disclaimer (directory information, fees and external links). No change to the Terms or the Refund Policy.

## Version 4.7.0 — 19 December 2026

- **Faster start:** screens load when first opened, and the Hindi or Malayalam word list only when that language is chosen. After an update, large unchanged parts (the PDF engine and the HSN/SAC list) are not downloaded again.
- **Find a customer while typing:** in Billing and in AEPS & Banking, type 3 digits of the mobile number or 2 letters of the name and pick the customer from the list (mouse, or arrow keys and Enter).
- **New reports:** **Staff-wise Business** (bills, amounts, collections, dues, discounts and cancellations per staff member), **Owner's Audit Report** (Owner only: edits, deletions, discounts, cancelled bills and after-hours work per user, with a *Check these* list) and the **Monthly Owner Report** on one page (print or save as PDF). All are worked out on the computer.
- **Year-end archive (Owner):** in Data Ownership & Backup, move a finished financial year's fully paid or cancelled bills, their payments and finished jobs out of the daily tables; search them and restore a whole year at any time. Kept on the computer and in every backup.
- **Sync conflicts for every plan:** the conflict list (until now only in Books & GST) is in **Data Ownership & Backup → Sync conflicts**, and conflicts are now also held for customers, jobs and services, not only money records.
- **Health check with support tickets:** an optional summary of this computer's state (backup age, sharing, storage, Print Bridge, offline copy, errors) is added to the ticket, shown in full before sending.
- **VLE360 Connect 1.2:** polls and event notices in the common discussion; the Dashboard card **From VLE360 Connect** shows highlights, coming events and open polls (checked at most once a day; the Owner can switch it off in Settings).
- **Mini Website growth pack:** a page for every service with your town in the title, WhatsApp buttons with a ready message, **Book this service** choosing the service in the form, a new **Town / place** field, and **Print price list** with a QR code to your website.
- **"Built by a working CSC VLE in Kerala"** on the sign-in screen, the About page and centre websites.
- **Legal documents updated** (version 1.36): Privacy Policy (Connect highlights on the Dashboard, polls and event notices, the health check in support tickets, the year-end archive and owner reports stay on the computer, the Town field on the mini website) and Disclaimer (audit report items and the archive). No change to the Terms or the Refund Policy.

## Version 4.6.1 — 17 December 2026

- **Ask other centres on every error:** in **Help → Errors & Solutions** the button is now under each error, and each row of an error table has a small **💬** button at the end of the message (4.6.0 showed it once per section). Each opens VLE360 Connect with that error typed in; nothing is sent until you press **Send**.
- **Learning Centre:** new glossary terms (Knowledge Vault, Ask other centres, Connect menu count, Upgrade hint) and new pictures for the Settings, Learning Centre and Users & Licence lessons. The complete manual (PDF) is updated.
- No change to legal documents (still version 1.35).

## Version 4.6.0 — 17 December 2026

- **VLE360 Connect count on the menu:** after VLE360 Connect has been opened once from a computer, the menu shows next to *VLE360 Connect* how many messages are new and, after **@**, how many are for you (tags and actions) — for example *12 · @2*. It is checked every 5 minutes while VLE360 is open. Only the device code, the time and a security signature are sent, and only the two numbers come back — never message text. The Owner can switch it off in **Settings → VLE360 Connect menu count**.
- **Ask other centres:** every error in **Help → Errors & Solutions**, every Learning Centre lesson and the Learning Centre box *Something is not working?* have an **Ask other centres** button. It opens VLE360 Connect with only the topic typed in the message box (for example *Question about: …*). Nothing is sent until you press **Send** in Connect. Add your question in your own words, but never customer details.
- **Knowledge Vault from VLE360:** **Open the Knowledge Vault** on the VLE360 Connect screen and **Knowledge Vault (VLE360 Connect)** in the Learning Centre open Connect straight at the Knowledge Vault.
- **Upgrade hints for the Owner:** near the end of the free trial, in Basic mode, or when the plan allows fewer users than the centre's active staff, the Dashboard and **Users & Licence** show a short hint — what the centre actually used in the last 30 days (for example full-version screens or the busiest day's invoices) and the smallest plan that fits, with its price from the plan list (plus GST). It is worked out on the computer from the centre's own records; nothing is sent to Techmin. **Not now** hides it on the Dashboard for 14 days.
- **Legal documents updated** (version 1.35): Privacy Policy (the Connect menu count; upgrade hints are worked out on the computer) and Disclaimer (upgrade hints are suggestions). No change to the Terms or the Refund Policy.

## Version 4.5.1 — 14 December 2026

- **VLE360 Connect, before Techmin opens it:** the new tab no longer waits and then disappears. It now says plainly that Techmin has not opened VLE360 Connect yet, and you can close it. For the next 15 minutes the menu item answers at once without opening a tab; the **Open VLE360 Connect** button on the VLE360 Connect screen always checks again.
- No change to legal documents (still version 1.34).

## Version 4.5.0 — 14 December 2026

- **VLE360 Connect (new):** a common discussion for all VLE360 centres, opened from the menu **Intelligence & System → VLE360 Connect**. It opens in a new tab and signs you in automatically with this computer and your VLE360 user, using a one-time sign-in code valid for 90 seconds that Connect checks with Techmin's registry on its server. There is no separate registration or password. Connect is a separate Techmin service; VLE360's own screens and data are unchanged.
- **In Connect:** one discussion visible to everyone (no private chats or groups); replies, reactions, @tags that send notifications, edit and delete with history, actions with owner, due date and status history, Community Highlights, the Knowledge Vault, personal bookmarks, search by words or reference, voice notes, JPG/JPEG/PNG pictures and PDFs up to 15 MB each, a file record with SHA-256 fingerprint for every file, and messages that wait and retry when the connection is weak.
- **Each computer has its own Connect key**, kept only in that computer's browser — never in backups, sync or sent to Techmin; Techmin keeps only a one-way fingerprint of it. A copied device code alone cannot open Connect as another computer.
- **Immediate blocking:** when Techmin blocks a computer in Connect, suspends or closes a centre, or cancels a licence, its open Connect sessions end at once.
- **Before Techmin opens Connect** the screen says *Techmin has not opened VLE360 Connect yet*; it starts working without an update when Techmin opens it.
- **Techmin console:** new *VLE360 Connect* tab — Connect address, who may use it, open the Connect administration signed in, the computers that opened Connect, block / allow again and reset key.
- **Legal documents updated** (version 1.34): Privacy Policy (what VLE360 Connect stores and where), Terms (rules for posting in Connect), Disclaimer (content written by other centres, Knowledge Vault), Refund Policy (Connect has no separate fee).

## Version 4.4.0 — 12 December 2026

- **“Backup needed” stayed on screen — fixed:** in the default VLE360 look, a display rule kept the **Backup needed** button (and the **Sync** button) visible even after VLE360 had hidden it, so it showed all the time, even right after a backup. It now disappears as soon as the backup is taken.
- **Reminder in plain words, and only when it matters:** point at **Backup needed** to see what changed since the last backup, for example *Bills 12, Customers 3*. The button now appears after a number of changes (20 by default), after **Day Close**, or when the oldest change is more than 24 hours old — whichever comes first. The Owner or a Manager sets this in Data Ownership & Backup → *When to show “Backup needed”* (from every change up to 100 changes). Closing VLE360 with changes not yet backed up still asks for a backup first.
- **Backup status on the Dashboard:** when and where the last backup was saved, by which computer, its size, whether it was checked and encrypted, the second copy, and what is not yet in a backup. Green: within a day; amber: within 3 days; red: older or never. **Back up now** takes a backup from the card.
- **Every backup is checked:** right after saving, VLE360 reads each file again (from the folder, when one is used) and checks that it opens, its checksum matches, it decrypts with the password and the number of records is right. A file that fails is not counted as a backup and you are told.
- **Tidy backup folder:** automatic backups older than the chosen period (30 days by default) are deleted, but the last backup of each older month is kept (switch: *Keep one backup of each month for older months*). Module-selective or date-limited exports no longer count as a full backup.
- **Backup password:** set it in Data Ownership & Backup → *Backup password (encryption)*. Any user who can open that screen can set, change, show or remove it and switch encryption on or off. While it is on, every automatic and manual backup made on that computer is encrypted (AES-GCM 256). The password is kept only on that computer — never inside a backup, never in the shared sync folder, never sent to Techmin — so set the same password on each computer. Restore and test restore try it automatically. A backup made with it cannot be opened without it; Techmin cannot recover it.
- **Second copy:** choose a second folder (a USB / external drive or another cloud folder such as Google Drive for desktop). Every backup is also saved there, always encrypted, and checked.
- **Centres with more than one computer:** the last backup (time, computer, where, size; no data) is shared with the centre's other computers through sync. A backup taken on another computer counts for your changes once they had reached it.
- **Top bar:** a **More (⋯)** button lists everything the bar is not showing — items moved out to fit the screen and items the Owner hid. The Owner chooses what the top bar shows in Settings → *Top bar* (save status, last saved time, centre name, language, sync, QR, Techmin Updates, licence days, theme); **Save Now** and **Backup needed** always stay.
- **Legal documents updated** (version 1.33): Privacy Policy (backup password, second copy, shared last-backup details), Terms and Disclaimer (backup password, backup check).

## Version 4.3.1 — 10 December 2026

- **“Backup needed” no longer comes back on its own:** after a backup, VLE360 keeps a fingerprint of the backed-up data on this computer. If something is later saved again without really changing (for example a setting saved with the same value), VLE360 compares the data with the backup and removes the reminder. It stays only when the data truly differs; point at **Backup needed** to see what kind of data changed (for example customers, bills).
- **Top bar no longer overlaps:** the search box and the save status could run into each other on some screen sizes, languages or when several notices (backup folder, sync, backup needed) were showing. The bar now measures itself and hides the less important labels step by step (last-saved time, save status text, centre details, licence days, user role, then button labels) so everything stays on one line without overlapping. The hidden details are still available: point at Save Now to see the save status and last-saved time; the licence is in Users & Licence.

## Version 4.3.0 — 10 December 2026

- **Automatic renewal reminders:** in Services, set **Renews every (months)** (for example insurance 12, PUC 6), the reminder category and how many days before to remind. When such a service is billed to a customer with a mobile number, VLE360 adds the renewal reminder by itself; the customer's earlier automatic reminder for the same service is marked renewed, and cancelling the bill cancels its reminder. Nothing is sent automatically — you send the WhatsApp message from Renewal & Expiry Reminders as before. The Owner can switch this off in the reminder settings.
- **Two-step sign-in for every user:** each user can turn on sign-in with the password **and** a 6-digit code from an authenticator app (Google Authenticator, Microsoft Authenticator and similar), with 8 one-time backup codes. The Owner can make it compulsory for every user and reset it for a user who lost their phone (Users & Licence → Two-step sign-in, or the user menu → Two-step sign-in).
- **Help improve VLE360 (anonymous usage counts):** with the Owner's consent (Settings → Help improve VLE360), VLE360 sends Techmin once a day how many times each screen was opened and each kind of action was done, with the date and version only — no centre name or ID, device code, user names, customer details, amounts or text. Off until the Owner agrees; can be switched off at any time; you can see what is waiting to be sent.
- **Techmin console:** a message (for example a refusal) no longer disappears when the request view refreshes itself.
- **Legal documents updated** (version 1.32): Privacy Policy (anonymous usage counts), Terms and Disclaimer (two-step sign-in).

## Version 4.2.1 — 10 December 2026

- **Today's summary by e-mail:** the Owner or a Manager sets, once, the mail service (Gmail / Google Workspace, Outlook, or the mail app), the **sending e-mail ID**, and the **recipients** (plus an optional copy) under *E-mail settings* in the summary window. *E-mail* then opens the summary ready to send from that ID to those addresses; you press Send. The settings stay on the centre's computers and are recorded in the activity log.
- Email security for Techmin's own domains was tightened (DKIM signing and a stricter DMARC policy). Nothing changes inside VLE360.

## Version 4.2.0 — 6 December 2026

- **Today's summary** on the Dashboard (Owner and Manager): the day's bills, collections by mode, expenses, dues, jobs, tokens and loyalty points, ready to share on WhatsApp or e-mail. Totals only, no customer names.
- **Loyalty points:** customers earn points on your service charge (default 1 point per ₹200, 1 point = ₹1, set by the Owner in Settings) and use them as a discount on a later bill. Never on the government fee or products. Cancelling a bill reverses its points.
- **Google review request** at the end of the WhatsApp invoice message, and a *Review us on Google* button on the mini website, when your review link is set.
- **Recycle bin** (Data Ownership & Backup): deleted entries are kept for 30 days (7–180) and the Owner can restore them. Bills stay cancel-only and are listed under *Cancelled bills*.
- **Monthly test restore:** check that a backup file really restores, in a separate temporary database, without touching your data. Weekly reminder when due.
- **Scan to fill** (Customers): read a document photo on this computer and fill the customer form. Aadhaar numbers are never filled or saved. The text reader downloads once (8–18 MB) and then works offline.
- **Document Studio** opens old Word (.doc), PDF and RTF files (text and paragraphs).
- **Learning Centre:** search now covers the User Guide, Errors & Solutions and answers Techmin publishes from solved support questions; the complete manual can be downloaded as a PDF; 6 new lessons (recycle bin, loyalty, today's summary, security check, scan to fill, refer a centre) and refreshed screenshots.
- **Mini website — application status:** customers type only their mobile number to see their service names and status (read-only). Techmin receives a code, never the number.
- **Send to counter by QR is faster:** photos are made smaller on the phone (unless *original quality* is ticked) and files travel in parallel.
- **Refer a centre:** when a centre you referred pays for 6 months or more, Techmin reimburses you one month of your plan fee. **Beta testers** can join from Users & Licence.
- **Renewal reminder e-mails** 15, 7 and 1 day(s) before a paid plan ends.
- **Security:** Security check card in Settings; *Keep data permanently* with the Owner's consent; sign-out after the idle time when no PIN is set (15 minutes by default); passwords of 8+ characters with letters and numbers; longer pauses after repeated wrong passwords; more actions in the activity log (links, copies, QR). Support tickets always attach the masked activity log of the last 30 days.
- **Legal documents updated** (version 1.31): Privacy Policy, Terms, Disclaimer and Refund Policy describe the masked ticket log, application-status codes, referral programme, storage consent and Scan to fill. Database version 15 (two new tables: recycle bin and loyalty entries); no existing data is changed.

## Version 4.1.3 — 3 December 2026

- **Security hardening:** the *Send to counter by QR* page and the *Free tools* page now carry the same strict browser security rules as the rest of VLE360 (scripts and connections only from VLE360 and the Techmin registry). Your centre's mini website now also tells browsers to use HTTPS only and blocks being opened inside other sites. Nothing changes in how you work.

## Version 4.1.2 — 3 December 2026

- **Split payment is easier to find:** a **＋ Split payment (cash + UPI / bank)** button now sits under *Payment Mode* on the billing screen. It does the same as choosing *Split* in the list; press **✕ Single payment mode** to go back.

## Version 4.1.1 — 3 December 2026

- **Mini Website preview opens in a new tab** with exactly the page visitors will see (same design, header, cards, service categories and forms), built from what is on the screen, saved or not. A yellow bar says it is not published, and the forms do not send from the preview. Earlier the preview was a plain box inside VLE360.

## Version 4.1.0 — 3 December 2026

- **New look — VLE360 Modern** (the new default colour theme): cleaner page headings, one button shape and height, larger form boxes with a clear focus outline, lighter tables with a highlighted row under the mouse, rounded cards, figure tiles with a coloured top line, pill-shaped status badges, softer dialogs, and amounts in the normal font with lined-up digits. No screen, button or step has moved.
- **Top bar fits laptop screens:** the bell, your account and Save stay in view; less important labels hide first (the plan and days left remain on Users & Licence; *Backup needed* waits while *Choose backup folder* is shown).
- **Your choice is kept:** every computer moves once to VLE360 Modern; a centre that had chosen ERPNext style keeps it. To return to the earlier look choose *Zoho Books style (classic)* in Settings → Appearance. Night mode works with every theme.
- **What's New** on the Dashboard now lists the 4.0 and 4.1 changes, with a new animation in English, Hindi and Malayalam.
- No change to data, the database, printing or the legal documents (version 1.30).

## Version 4.0.1 — 3 December 2026

- **Split payment:** a customer can pay one bill part in cash and part by UPI, bank transfer or card (Payment Mode → *Split*), and a balance can be collected the same way from the customer's page. Each part is its own receipt in its own account — the cash counter, day close and books stay correct; the invoice prints each part; cancelling returns each part to its account.
- **Counter management** (Appointments & Tokens → Counters): add any number of counters (up to 500; earlier at most 20), assign the staff member who usually sits there, open or close a counter (a closed counter cannot call tokens or receive transfers; its waiting tokens go to any counter), switch a counter off while keeping its history, rename it (today's tokens and upcoming appointments follow), change the order, and see today's figures per counter without customer names. The TV display shows open counters only.
- **Balances while you make entries:** New voucher shows each ledger's balance (Dr / Cr) and the balance after the entry; tax payments, portal payments, expenses and supplier payments show the *Paid from* account balance and the balance after the payment; Accounts & Smart Counter shows the account balance in the new transaction form.
- **Ledger and report print:** centre letterhead (name, address, phone, GSTIN), report name and period, header repeated on each page, blank cells instead of ₹0.00, Dr / Cr balances, totals, opening and closing balance and signature lines on ledgers, page numbers, empty columns left out. Balances on the ledger screen also show Dr / Cr.
- **Mini Website:** new professional design (top bar, large heading with Book a visit / WhatsApp / Call, address, hours and contact cards, service cards with category buttons, one Get in touch box with tabs, WhatsApp button on phones). The Mini Website screen in VLE360 opens at once from the last copy on this computer and checks Techmin in the background, instead of waiting 30–40 seconds.
- **Send files to the counter by QR fixed:** after the 29 November size fix, sending stopped with *Specified permissions are not sufficient to call DriveApp.createFolder*. Techmin's registry now has the Google Drive permission it needs (registry Version 27). The same fix applies to Income Opportunities documents.
- Hindi and Malayalam screen texts added for the new and some earlier screens. Technical: counter list kept in CENTRE_CONFIG.opsConfig.counterList (older settings converted automatically); no database change. Legal documents reviewed — no change (version 1.30).

## Version 4.0.0 — 29 November 2026

- **New menu section VLE OPERATIONS**, built into VLE360 from the Techmin VLE Operations Suite (not a separate app): Operations Dashboard, Job Tracking, Appointments & Tokens, Complaints Manager, Asset Register, Mini Website, Customer Directory, Reports & Analytics.
- **Job Tracking** replaces Pending Work & Applications (older records kept and given job numbers JOB-YYYYMM-00001): eleven statuses the Owner can switch off or extend, priority, due dates and overdue marks, assignment, document checklist, notes and customer communication log, Kanban board, delivery, printable job receipt, CSV and PDF export. Jobs created from bills get job numbers too.
- **Appointments & Tokens**: appointments with clash check for the same employee or counter, check-in to a token, daily tokens with your prefix, call / recall / skip / transfer / serving / served / cancel, full-screen queue and a TV / second-screen display that shows token numbers only.
- **Complaints Manager**: categories, priorities, internal resolution targets (not statutory deadlines), acknowledgement print, escalation and resolution with reasons, internal notes, communication log, history, reports.
- **Asset Register**: assets with serial numbers, warranty and maintenance dates, assign / transfer / maintenance / repair / disposal history that is never deleted, seven asset reports.
- **Mini Website**: your centre's public page at tools.complypro.co.in/your-address with profile and service catalogue; visitors can request appointments, send enquiries and check complaint status. Paid plans only; Techmin approves new websites and changes of address or centre name. Visitor requests are deleted from Techmin when VLE360 collects them (at most 30 days).
- **Customer Directory**: one customer list for billing and operations, duplicate review with manual merge (invoices never changed).
- **Reports & Analytics**, in-app **reminders** (overdue jobs, appointments, waiting tokens, complaints, maintenance, warranty, website requests) and **import / export** with preview, including backups from the standalone Operations Suite.
- **Techmin Console → Mini websites**: approve, reject (with reason), pause and restore centre websites; live notice when a website is waiting.
- Techmin's registry: new VLEBookSites.gs; VLEBook.gs routes vle.site_*, vle.pub_* and admin.vle_site_*. The public pages are drawn by a Cloudflare Pages function (functions/[slug].js) with the 404 page as a fallback.
- Database schema 14 (new stores ops_appointments, ops_tokens, ops_complaints, ops_assets, ops_inbox); nothing existing is removed. Legal documents version 1.30: Privacy Policy, Terms, Disclaimer and Refund Policy updated for the Mini Website.

## Version 3.9.0 — 29 November 2026

- **New: Income Opportunities** (menu → Partner Programmes; Owner only; every plan and the free trial). Offer Techmin Wealth Partners' professional services (102 services in 10 categories — GST, income tax and audit, company, LLP, trademark, FSSAI and export, registrations, legal drafting, logo design) to your customers. Select one or more services (search, categories, a short description under each), describe the requirement, tick consent, attach PDF/JPG/PNG documents (10 files, 10 MB each) and submit. Your centre details come from your Techmin registration and cannot be edited; no customer contact fields; Techmin works only with you.
- **My Service Requests**: counts (open, awaiting you, awaiting Techmin, payment pending, completed), filters, and a tracking page per request with per-service status, status history, documents, quotation, payments and a two-way conversation with read marks. Dashboard card with the same counts.
- **Quotation and payment**: accept or reject Techmin's quotation (GST shown per line); pay a payment request in Razorpay's window. Marked paid only after Techmin's registry has checked it with Razorpay (also every 15 minutes for pending payments); receipt after confirmation; paying never completes a service by itself.
- **Techmin Console → Income Opportunities**: queue with filters, search, sorting and pages; each request with verified centre details, each service as a line with its own status and internal note, documents (every download logged), conversation and internal notes, quotation, payment request, Razorpay check, refund and dispute, status changes only along allowed steps, reopening with a reason, full activity record, and an editable service catalogue.
- Documents are kept in a private Techmin folder per request and deleted 180 days after the request is closed. Legal documents version 1.28: Privacy Policy, Terms, Disclaimer and Refund Policy updated for Income Opportunities.
- Techmin's registry was updated (new VLEBookServices.gs; VLEBook.gs routes vle.svc_* and admin.vle_svc_*).
- **Print Bridge 2.0.0 — now *VLE360 Print Bridge*.** The Windows files are renamed (*Install VLE360 Print Bridge.cmd*). Installing 2.0.0 stops and removes the old *VLEBook Print Bridge* (its Start-up and Start-menu shortcuts and program folder) and copies its settings and paired browsers, so nothing needs to be paired again. VLE360 shows *A newer Print Bridge is available* on computers with an older Bridge. Same-PC recognition keeps working. Download it from Print & printers.
- **Faster screen and PDF receipt:** Income Opportunities opens at once with the last copy and updates from Techmin in the background; Techmin's registry answers faster. The payment receipt downloads as an A4 PDF. Privacy Policy updated for what is kept on the computer (legal version 1.29).
- **Live updates in VLE360 and the Techmin console** for Income Opportunities and support tickets: a reply or change from the other side appears on the open screen within seconds, with a corner notice and optional desktop alerts; your own messages show at once. VLE360 checks every 8 s on these screens (30 s elsewhere, about 1 min in a background tab), sending only the device code and centre ID.

## Version 3.8.0 — 28 November 2026

- **New name: VLE360 — The Operating System for VLEs** (was VLEBook), with a new logo and app icon. Another company sells a different product called “VLE Book” to the same centres; a clearly different name avoids mix-ups. Each user who used VLEBook before sees a one-time note explaining this. Data, licences, plans and prices, the web address, backups and sign-in do not change; the sync folder *VLEBook-sync*, the backup tag *VLEBOOK_BACKUP*, database names and the Windows Print Bridge files keep their names so that nothing breaks. tools.complypro.co.in/vle360/ opens the same app.
- **Send to counter by QR** (new, every plan, no extra cost): **QR** button at the top; the customer scans, picks up to 20 photos or PDFs (10 MB each) and sends them from the phone page (English, Hindi, Malayalam). Files are encrypted on the phone (AES-GCM, key only in the QR code), pass through Techmin's relay (VLEBookDrop.gs; Google Drive) in that form, are deleted from the relay as soon as the counter has them and in any case within 30 minutes, and are never saved in VLE360's data. Open, print, download or add the pages to the bill (pages × copies).
- **UPI QR on bills**: the centre's UPI ID (Settings) gives a *Scan to pay by UPI* QR with the balance due on the A4 bill, its PDF and the 80 mm receipt, and a payment line in the WhatsApp bill. VLE360 does not receive or confirm payments.
- **Dues** view in Customers (largest first, oldest unpaid bill, WhatsApp reminder with UPI ID); *See dues* on the dashboard.
- **Family members**: link a customer to the head of the family; members may share the head's mobile; the 360° page lists the family; billing asks which person when a shared mobile is typed.
- **Quick size** (exact KB for photos, signatures and PDFs) and **Clean up a photo** (WhatsApp photos, thumb impressions) on the Studio home.
- **Passport photo sheet**: background colour, joint photo, name and date strip, saved printer settings.
- **Aadhaar prints follow UIDAI**: personal-copy confirmation with a link to UIDAI's myAadhaar portal before any Aadhaar card print or picture export; first 8 digits masked by default; a personal-copy line in the A4 margin; the job is marked as a personal copy.
- **Farmer ID (Kisan)** document type in PVC ID & Print.
- **Rate list** from the service catalogue (A4 print or image for WhatsApp, with UPI QR).
- **Reminders**: Passport, Ration card, Scholarship, Pension life certificate and Exam / job date types; reminders can be started from the customer's 360° page and from each application. New types appear also for centres that changed their reminder categories.
- **Document Studio**: 16 templates (new: marriage biodata in English, Hindi and Malayalam; rent receipt; salary slip; cover letter; authorisation letter).
- **Invoice PDF**: the centre's full name and address wrap instead of being cut short.
- **Free tools page** (free-tools.html): Quick size, photo clean-up and passport sheet for anyone, in the browser.
- **Not included:** the old-font (ML-TT / Kruti Dev) converter from Indic Document Studio — held until the licence of its character table is confirmed.
- Techmin's registry was updated (VLEBookDrop.gs; VLEBook.gs routes vle.drop_*). Legal documents version 1.27: Privacy Policy, Terms, Disclaimer and Refund Policy updated for the new name, Send to counter by QR, UPI QR and Aadhaar prints.
- **Fixed:** a new screen-lock PIN could be lost if the lock minutes were changed straight after typing it. The Google review QR on A4 receipts again has its spoken label for screen readers.

## Version 3.7.0 — 27 November 2026

- **Document Studio** (new; menu → Digital Studio), built from Techmin's Indic Document Studio 2.5.0: a document editor with Manglish → Malayalam and Hinglish → Hindi typing (offline suggestions, *My word list*, on-screen keyboard), formatting, tables, page size and margins, Word (.docx) download and opening, and Print / PDF; 9 office templates in Malayalam, Hindi and English; 85 legal drafts in 19 groups (8 of them in English, Malayalam and Hindi, the rest in English only), marked as drafts that are not legal advice; *My documents* with search, language filter, duplicate and delete.
- **Saved in VLEBook.** Documents and the word list are VLEBook records — no separate Save button, file manager, PC folder or workspace backup. They are saved a second after typing stops and when you leave the screen, and are part of backups, auto-backup and sharing with the centre's other computers. Database update 13 adds two tables; nothing existing is changed.
- **Not brought in from Indic Document Studio:** its own document manager, *Save As (PC)*, folder link and workspace backup (VLEBook's backups do this), and its font converter and image studio (removed in Indic Document Studio 2.5.0; images are done in VLEBook's PDF & Image Studio).
- **Changes made while bringing it in:** a word ended with Space or Enter before its suggestions appeared (fast typing) stayed in English — it is now converted; opened HTML files and saved documents are cleaned (no scripts, outside pictures or links that run code); printing a document no longer changes how other VLEBook pages print; typing suggestions and the legal draft preview are not changed by VLEBook's screen translation; the power-of-attorney draft no longer cites an Act for revocation (now: *may be revoked by the Principal by written notice to the Attorney*).
- **Faircent Sub DSA Partner** (new; menu → Partner Programmes, Owner only): the form *Create Sub DSA Partner* (name, mobile, PAN, Aadhaar, e-mail, address, state, city, PIN code), filled in from the registration, checked (PAN form, Aadhaar check digit, mobile, PIN code), sent to Techmin with the Owner's consent; status, Techmin's messages and *Correct and send again* in VLEBook. VLEBook keeps only masked PAN and Aadhaar after sending and never saves them as drafts. Techmin console: new *Faircent Sub DSA* tab (masked numbers; showing full numbers needs a reason and is logged; status, Faircent reference, notes; remove full numbers). Techmin's registry was updated for it (VLEBookPartners.gs).
- VLEBook's automatic drafts can now be turned off for a screen; Document Studio (saves itself) and the Faircent form use this.
- **Available to all centres** from this version: *Document Studio* (menu → Digital Studio) and *Faircent Sub DSA* (menu → Partner Programmes, Owner only).
- Legal documents version 1.26: Privacy Policy, Terms and Disclaimer have a *Document Studio* paragraph.

## Version 3.6.1 — 27 November 2026

- **Google Forms is open to all centres** (menu → Digital Studio → *Google Forms*). It was tested on the live site with two real Gmail accounts: forms created from templates in English and Malayalam, published, filled on Google, responses fetched with the right question labels, no duplicates on refresh, close / reopen, duplicate, delete to the Drive bin, both accounts' responses shown together, and one account unable to read, close or delete another account's form.
- **Fixed during that test:** Google publishes a form made through its API at once. VLEBook now sets every new form to *not published* and checks with Google before showing it as created, so a form accepts responses only after you click **Publish**.
- **Google's sign-in screen:** Google is still reviewing Techmin's app. Until then Google may show *Google hasn't verified this app* (click **Advanced → Go to VLEBook**) or *Access blocked* (send your Gmail ID to Techmin support).
- Dashboard *What's new* shows Google Forms (new animation in English, Hindi and Malayalam).

## Version 3.6.0 — 26 November 2026

- **New: Google Forms** — real Google Forms in your own Gmail account, made from VLEBook through Google's official Forms service (not an imitation). Connect a Gmail account with Google's own sign-in window (Owner; use the registration Gmail or tag another Gmail ID); choose from **30 templates** in five groups, each in English, Hindi and Malayalam, or start a blank form; review and change the questions (short answer, paragraph, multiple choice, checkboxes, dropdown, date, time, linear scale, rating, sections); create the form (unpublished), then **publish** after confirming and share by link, WhatsApp or e-mail. **Responses** are fetched from Google (Refresh, and every 5 minutes while the screen is open) and shown with search, account / form / date filters, single view, print, CSV and JSON; a dashboard shows totals, today, this month and per form. Stop / reopen responses, duplicate, edit in Google, remove from the list, delete in Google (to the Drive bin) and delete saved responses — each confirmed.
- **Plans:** free trial and Basic mode — one Gmail account and 2 forms; paid plans — any number of Gmail accounts and forms. Responses of all the centre's Gmail accounts are shown together.
- **Privacy:** the Google sign-in is kept only in the browser's memory (never saved, backed up or sent to Techmin); forms and responses stay in the VLE's own Google account and the Centre's own data. Customer answers are not written to the activity log.
- **Status:** tested with real Google accounts; opened to all centres in 3.6.1.
- Data format 12 (three new tables; nothing existing changed). Learning Centre: 48 lessons (*Google Forms: create, publish and share* and *Google Forms: see, search and export the responses*). Privacy Policy and Disclaimer updated (legal version 1.25).

## Version 3.5.1 — 26 November 2026

- **Removed at the owner's request:** the **OCR** tools (read text from pictures and scanned PDFs, and *Suggest type* in PVC ID & Print) and the **PDF Editor** (*Edit PDF*). The PDF & Image Studio keeps PDF Tools, **Redact (secure)**, Image Tools, Photo & Signature, the **Document scanner** (now its own workspace), PVC ID & Print, Print & printers and QR, Stamp & Calculators. In PVC ID & Print, choose the document type from the list.
- **No data is affected:** no table or record was changed or removed; backups and sync work as before. The OCR files kept by earlier versions (about 18 MB) are deleted from the computer automatically.
- Learning Centre: a *Document scanner* lesson replaces the OCR lesson (still 46 lessons). Privacy Policy, Disclaimer, Licences and Refunds updated (legal version 1.24).

## Version 3.5.0 — 26 November 2026

- **Always starts on the Dashboard:** every time VLEBook is opened and you sign in, the Dashboard is shown first.
- **What's new on the Dashboard:** a short animation of the latest changes in English, Hindi or Malayalam, with the VLEBook version and the date of the update. It can be hidden until the next update.
- **Counter letters:** a new computer gets the lowest free letter — letters of removed computers are given again (A, then B …).
- **Print Bridge 1.3.1 installer:** if a Bridge is already installed or running, the installer shows its version and asks before it uninstalls the old one and installs the new one (Y/N); N changes nothing. Printer connection settings are kept.
- **Learning Centre: 46 lessons** — new lessons *Sign in on a new computer or browser*, *Manage your computers*, *Install or update the Print Bridge* and *What's new and the VLEBook version on the Dashboard*, in English, Hindi and Malayalam.
- **Offline start is more reliable:** VLEBook opens without internet even on web hosts that shorten page addresses (for example *about.html* → *about*). Your data, sign-ins and licence are not affected.
- **Sign in from the Features & Plans page:** a **Sign in** button (top right) and a note for existing users. On a computer where VLEBook is not set up, VLEBook now explains that there is no account there yet and points to *Join my centre* and *Restore from backup folder*.
- **Sign in to my centre, Remove counter, same-PC check:** on a new computer or browser, type your user name and password and choose your centre's folder — VLEBook checks them against the centre's own data (nothing is sent to Techmin), brings the centre and signs you in. Browsers cannot read MAC addresses, so this replaces a hardware check. The Owner can **Remove** a counter that is no longer used: it stops sharing, its letter becomes free and Techmin stops counting it for the licence; counters unseen for 30 days are marked inactive and the next online licence covers the computers in use first. **Print Bridge 1.3.0** adds a same-PC check (hashed Windows machine ID) so a second browser on the same PC can take over an idle counter. Privacy Policy updated (legal version 1.23).

## Version 3.4.0 (update) — 22 November 2026

- **Improved: QR, Stamp & Calculators.** The centre stamp is a proper round seal: the centre name curves around the top and the place around the bottom, with the label and date (or a blank line) in the centre; the text sizes itself to fit; the preview updates as you type; 600 × 600 transparent PNG. The age calculator now counts real calendar months (it was approximate before) and shows total days and the next birthday; GST (add or find GST, CGST + SGST or IGST), loan EMI and simple / compound interest show their results as you type; text cleanup shows the result with a Copy button.
- **Learning Centre:** new lesson *QR codes, centre stamp and calculators* (now 42 lessons). The printable manual has a new cover page (contents, lesson / question / glossary counts, guide version 1.1) and prints cleanly as a PDF in English, Hindi or Malayalam.
- **Plans and online payment:** 45-day free trial (1 month + 15 days); Standard ₹249 / Professional ₹299 / Premium ₹399 a month, or 12 months for the price of 11 (+ 18% GST). Buy or renew in Users & Licence with Razorpay; the licence is applied instantly and Techmin's GST tax invoice with receipt is emailed and kept in My invoices. Early renewals start after the current licence.
- **New sign-in screen** with features, real screenshots and plans, and a new *All features & plans* page, which is now the first page for new visitors.
- **Security:** online licences are signed by a separate key on Techmin's server and accepted only within the plan limits; Techmin can stop that key remotely.
- Legal documents updated to version 1.22 (Terms: plans, online payment, tax invoices; Refunds: online payments; Privacy: Razorpay and purchase records).
- **Productivity & Tools** (new menu item, Alt+T): **training mode** with a separate practice copy (sample data, PRACTICE bills, WhatsApp / backups / sync / Techmin switched off, per browser tab, reset); **keyboard shortcuts** (Alt+N, Alt+C, Alt+S, Alt+Q, Alt+P, Alt+A, Ctrl+Enter, Esc, ?) that you can change, with browser / Windows keys refused; **System health** (storage, protected storage, database read / write, data format, last backup, offline, update, errors, backup integrity test, diagnostic report previewed before saving); **Print meter** (printer / copier counter readings with photo, pages used vs billed, roll-over, reset / replacement, corrections with history, missing-reading and unusual-jump warnings, CSV, permissions).
- **Malayalam / Hindi names and addresses:** *Suggest* transliterates an English name or address into Malayalam or Hindi letters (offline, with alternatives; a word list for names, Kerala places and address words) and saves it with the customer as the local-script name / address. **Voice typing** 🎤 in the customer form uses the browser's online speech service, after a notice and with a review step.
- **Techmin notices** can now be sent to some states, districts, app versions, roles or users of certain screens, in Hindi and Malayalam, and can ask each user to confirm *I have read and understood*. Expired notices are hidden.
- Data format 11 (two new tables for the print meter). Learning Centre: six new lessons, glossary words and questions in English, Hindi and Malayalam.
- Legal documents updated to version 1.21 (Privacy: notice confirmations and voice typing; Disclaimer: training mode, print meter and transliteration).

## Version 3.4.0 — 21 November 2026

- **Renewal & Expiry Reminders.** Vehicle insurance, pollution, tax, licences, permits, certificates and subscriptions in one list with overdue / today / 7-day / 30-day cards, a month calendar, filters and CSV. Editable schedules and message templates in English, Malayalam and Hindi. WhatsApp opens with the message ready and you press Send; VLEBook records *prepared*, *opened* and *sent (confirmed by you)*, never "delivered". Consent is required; duplicates are caught; renewals create the next reminder.
- **Original Documents & Privacy.** Register of customers' originals with printed receipt and return acknowledgement, barcode label, overdue and acknowledgement alerts, and a custody history that cannot be edited (Owner corrections with a reason). Consent register per purpose with notices in three languages, retention rules with legal hold, customer requests for a copy or deletion of their data (identity check, JSON / CSV export, deletion log), masked ID numbers.
- **Help & Support tickets.** Raise a ticket to Techmin from VLEBook, with optional screenshots that you preview and black out first; follow replies, confirm or reopen. Only what you type and choose is sent.
- **Print to any printer.** One print dialog everywhere: Windows print dialog, PDF download, or **direct to a printer** with the free **VLEBook Print Bridge** for Windows, which lists the installed printers and the features each driver reports (paper sizes, resolution, colour, two-sided, trays). New *Print & printers* workspace in the Studio prints any PDF or picture and a test page.
- **PVC ID & Print.** Open several files at once and mark any of them Front or Back in any order. Colour & quality settings can apply to front and back together (Auto) or separately, with a manual copy button. Turn the card between landscape and portrait (reflow or rotate). *Print to a printer…* sends 600 DPI front / back pages to the card printer. The *Edit profile* window was redesigned.
- **Sharper PVC cards, no shadow outlines.** A PDF area chosen for a card is now drawn again at 800 DPI instead of being enlarged from the 400 DPI preview; document pictures are no longer sharpened by default, and sharpening (when you ask for it) is limited so it cannot make light or dark outlines; card sheets are saved without JPEG compression; cards sent through the Print Bridge go at the printer's own resolution so the driver does not resample them; pictures are placed on whole pixels. The print dialog explains the card-printer settings that cause blur or a faint second image.
- **Fixed:** a second or third computer of the same centre no longer asks again for the GST registration type already saved on the main computer. Some dialogs in the Studio showed as a plain white box; they now show as normal dialogs.
- **Techmin console:** support ticket queue and a *Feedback* tab that shows the responses to every Techmin tool's feedback form.
- **Card designer:** circle, polygon / star, freehand drawing, date, serial number and watermark items; underline, letter spacing, shrink-to-fit and vertical alignment for text; crop and flip for pictures; Code 128, Code 39, EAN-13 and EAN-8 barcodes with a scan-size check; QR error correction; background picture and security pattern; safe zone; alignment to card or safe zone and distribute; warning when a font has no Malayalam or Hindi letters.
- **Templates and bulk cards:** template categories, search, duplicate and the last 10 versions; row checks for duplicate IDs, empty fields, dates, barcodes and photos, with correction in the table and *Only rows without problems*; an A4 basket for cards of different templates or orientations; the size of every print PDF is checked after it is made.
- **Card printers:** printer profile with back turned 180°, back mirror and manual two-pass two-sided printing (*Print the backs*); a two-page calibration sheet (front and back) with grid, rulers, colour patches and QR.
- **Printing everywhere:** resolution, reverse order, collate, custom scale, the printer's own settings window and printer status in the print window; a print queue with pause, reorder, retry and print again; 1 to 16 pages per sheet, label and receipt sizes and cut marks; Print buttons for invoices, receipts, reports, PDF Tools results, photo sheets, OCR results and scans; consumables with card cost, 1 / 10 / 50 / 100 card price table, usage count and low-stock warnings.
- **Privacy and support:** dashboard alerts for reminders, originals, privacy requests and support replies; retention rules for each document type (for example Aadhaar copies); a customer's data copy as a password-protected PDF with the data files attached inside; Techmin support staff sign in individually and their actions are logged.
- **Fixed:** the counts in the side menu (pending applications, low stock, reminders due, overdue originals) now change as soon as a record changes — for example when an application is marked Completed — without refreshing the page.
- **Print Bridge 1.2.0:** install once with **Install VLEBook Print Bridge.cmd** — it runs in the background with an icon in the notification area (no window), starts with Windows, and VLEBook connects to it automatically without a pairing code (only the VLEBook web address is trusted). Right-click the icon for status, log, Start with Windows and Quit. **Uninstall VLEBook Print Bridge.cmd** removes it.
- **Fixed:** Print Bridge 1.1.1 — the first download (1.1.0) did not start in Windows PowerShell 5.1 and could not take large print jobs; download it again.
- **Fixed:** the calibration sheet for A4 could not be made; alignment to the card edge left a 0.1 mm gap; choosing the same file again in Print & printers did nothing.
- **Known limits:** VLEBook does not add fonts (Malayalam and Hindi use the fonts on the computer); maker-specific card printer features are used through the printer's own settings window; VLEBook data on the computer is protected by Windows sign-in, not by separate encryption.
- **Learning Centre:** the Help screen is now *Learning Centre & Guides*. Lessons for every screen in English, Hindi and Malayalam with real screenshots, search, learning paths with progress, quick checks, guided tours that only point (never click), FAQs, glossary, What's new, and printable manuals (complete manual, quick start, staff training checklist). A **🎓 Learn** button on each screen opens its lesson. All documents are under *Guides & Legal*.
- **Fixed:** printing Help documents could give a blank page after an invoice had been printed.
- **PVC ID & Print — fit documents to the card:** a tick box (on by default) auto-crops an uploaded document to the card's edges and resizes it exactly to the PVC card; untick it to place the whole picture and resize by hand with the new *Resize to card* buttons and Zoom. Hand-marked areas keep the card shape.
- **Open-source licences:** a new page in Help lists every open-source component included in VLEBook, its licence and what it is used for; the Terms link to it.

## Version 3.3.0 — 20 November 2026

- **PDF & Image Studio.** The Document Studio and PDF & Image Tools are now one screen with workspaces: PDF Tools, PDF Editor, Image Tools, Photo & Signature, OCR & Scanner, PVC ID & Print, QR / stamp / calculators and Job history. The old *PDF & Image Tools* menu link opens the PDF Tools workspace.
- **New PDF tools:** add / duplicate / crop pages and change page size; headers, footers and stamps; fill and flatten forms; view, edit and remove metadata; AES-256 password protection; secure redaction checked after saving; result preview with page navigation; Sort A–Z; Ctrl + Enter; WebP and page ranges for PDF to images.
- **PDF Editor:** change existing text inside the PDF (when its font allows), shapes, arrows, highlights, real PDF comments, zoom, search, undo / redo, Save As; warning for digitally signed PDFs.
- **Photo & Signature Studio:** an examination database covering Kerala, UPSC, SSC, NTA, banking, railway, defence, other central recruitment, all 28 State PSCs, Union Territories and admissions, each with a verification status and history; guided candidate workflow; exact pixel and KB control with min / max / target; GREEN / AMBER / RED validation; batch processing by file name; passport photo printing on A4 or 4 × 6 inch; custom profiles; export / import.
- **OCR & Scanner:** read text in English, Malayalam and Hindi from photos and scanned PDFs, with confidence highlighting, correction, TXT and searchable PDF; phone photos of pages to a clean PDF.
- **PVC ID & Print:** millimetre card designer with full colour and quality controls, templates, bulk cards from Excel / CSV / JSON, customer ID print sheets with card detection and Aadhaar masking by default, 600 DPI print PDFs, printer profiles, calibration sheet and honest print-job states.
- **iPhone HEIC photos** open in all image tools.
- Fixed: the old studio's "Combined PDF" button now really combines files (moved to PDF Tools); photo sizes now show the real file size instead of an estimate; the built-in test portrait was removed; image limits are never silently exceeded.
- Legal documents updated to version 1.18.

## Version 3.2.4 — 19 November 2026

- **Opening balances.** A new *Opening balances* tab in Books & GST lets you add, edit and delete the opening balance of any ledger — cash, bank, UPI and wallet accounts included — as Debit or Credit, with debit and credit totals and the difference shown. Every change is in the audit log.
- **Edit posted vouchers.** Vouchers you entered can now be edited after posting: VLEBook reverses the original on its own date and posts the corrected voucher as *original-R1* (R2 …), with the reason recorded. Automatic entries are still corrected through their bill, receipt or expense; locked periods stay locked.
- Legal documents updated to version 1.17.

## Version 3.2.3 — 19 November 2026

- **Automatic software updates.** VLEBook can now update itself: in Techmin Updates choose *Update automatically when the computer is idle* (default), *Ask me before updating* or *Do not check automatically*. Automatic updates wait until the computer has been idle for 2 minutes with no window or form open, show a 15-second notice with **Later** and **Update now**, and keep your data and any unfinished bill.
- **Emails from Techmin look better.** Messages are laid out professionally (13-point text, even line spacing, headings and lists) with a single greeting, and Techmin previews every email before it is sent.
- Legal documents updated to version 1.16 (automatic updates).

## Version 3.2.2 — 19 November 2026

- Legal documents updated to version 1.15: the Privacy Policy, Terms, Disclaimer and Refund Policy now cover the built-in GST HSN / SAC list (searched on your computer, nothing sent to Techmin; the centre chooses the correct codes). The User Guide and Errors & Solutions are updated too. Each user is asked once to accept the updated documents.

## Version 3.2.1 — 19 November 2026

- **GST HSN / SAC list built in.** The HSN / SAC master now has the full GST list of 22,479 codes (HSN codes of 4, 6 and 8 digits for goods and 6-digit SAC codes for services). Search it by code or by words (for example *photocopy*, *paper*, *9985*) and click **Use** — the code and its official description are filled in. Typing a code fills its description too, and a code that is not in the GST list is flagged. The list works offline.

## Version 3.2.0 — 19 November 2026

- **Professional invoice.** The A4 invoice and the PDF download now share one clean, professional layout: centre details and logo, Tax Invoice / Bill of Supply / Invoice with *Original for recipient* and payment status, a *Billed to* box with the customer's GSTIN, invoice number, date, place of supply and reverse charge, a full items table (HSN/SAC, government fee, taxable value, GST rate, CGST + SGST or IGST), a GST rate summary, amount in words, totals and an authorised-signatory block. The PDF looks exactly like the printed page.
- **Compulsory round off.** Every bill is rounded to the nearest rupee — 49 paise or less down, 50 paise or more up (₹10.47 → ₹10, ₹10.50 → ₹11). The option to switch it off was removed.
- **Round Off ledger.** The rounding difference is posted automatically to the *Round Off* ledger, shown as a separate line in Profit & Loss (income when net rounding gained, expense when net rounding given away). Books made earlier rename "Rounding off" to "Round Off" automatically.
- **Authorised signatory's signature.** Upload a photo or scan of the signature once in Settings & Centre Setup (with the signatory's name and designation, if you like). VLEBook removes the paper background, crops and fits it, and prints it above "Authorised Signatory" on every A4 invoice, its PDF and the thermal receipt.
- **HSN / SAC master** (GST-registered centres). Add, edit and delete the HSN codes (goods) and SAC codes (services) your centre uses in Books & GST → GST → *HSN / SAC master*, then choose them in Service Management and Stock & Inventory. Codes are checked (SAC: 6 digits starting with 99; HSN: 4, 6 or 8 digits); a code in use cannot be deleted, and renaming a code updates the services and items that use it. Centres without GST registration do not see this.
- **Edit an issued invoice.** Click **Edit** in the invoice list, change the services, customer or payment, give the reason and save. VLEBook issues a revised invoice with the same date and the number *original-R1* (R2 for a later revision) and cancels the original with a credit note, so money, stock and books stay correct and both invoices remain on record. A GST month already marked as filed cannot be changed this way; use a credit note instead.
- **Blog articles** in Techmin Updates now show only the title, date and a short summary of the article text — no pictures and no page code.
- Legal documents updated to version 1.14 (signature image, editing issued invoices).

## Version 3.1.2 — 19 November 2026

- **Blog articles from complypro.co.in now appear** in Techmin Updates → Blog. Blogger does not let other websites read its feed directly, so the Techmin registry reads the latest posts and passes on only the title, date, short summary, picture and link (as plain text). VLEBook sends no centre data with this request. Posts are kept on the computer so they show offline too.

## Version 3.1.1 — 19 November 2026

- **GST billing change notice.** A centre that saved its GSTIN before version 3.1 is now told, after the update, that every bill is a Tax Invoice (regular) or a Bill of Supply (composition). The Owner, Manager or Accountant confirms the registration in the same window — Regular, Composition (with the rate) or *Not GST registered* (removes the GSTIN, so bills are non-GST again). Until it is confirmed VLEBook asks again at each sign-in; other staff see the notice once. Nothing is sent to Techmin.

## Version 3.1.0 — 19 November 2026

- **GST follows your registration.** Not registered → VLEBook makes only non-GST bills. **Regular** GST dealer → every bill is a **Tax Invoice** (the non-GST option is no longer shown); CGST + SGST or IGST is chosen automatically from the place of supply or the customer's GSTIN. **Composition** dealer → **Bill of Supply** with the composition declaration; no GST is collected from customers. Add the GSTIN and choose Regular or Composition when you register, or later in **Books & GST → GST profile**.
- **Customer GSTIN** (optional) on the bill and in the customer record, printed on the tax invoice so a registered customer can claim input tax credit. A wrong GSTIN check character is shown at once.
- **Price + GST or price including GST** for each service (Service Management) and on each bill line, with a live "customer pays" preview. Services can also be marked **Exempt** or nil-rated.
- **GST rates** can be added, edited and deleted (with valid-from / valid-to dates) in GST profile. A rate still used by a service cannot be deleted.
- **GST returns help:** GSTR-3B table and JSON, CMP-08 quarterly figures for composition dealers, **Mark as filed** (locks GST documents in that period; the Owner can reopen with a reason) and **Record GST / TDS / composition tax payment** (challan).
- **Credit notes** for part of a bill (wrong rate, discount after billing) and **debit notes** to suppliers, both in the books and in the GST tables.
- **TDS on supplier payments** (rent, contractor, professional fees …) with section and rate under the Income-tax Act, 2025, the TDS register and TDS payment.
- **Bank reconciliation** line by line, **accountant review** marks and questions on vouchers, **Export to Tally (XML)**, and new reports: TDS, tax payments, credit/debit notes, top customers, accountant review.
- **No separate "direct cost" per service.** Paper, ink and other purchases are entered once as expenses, so profit is no longer reduced twice. Profit reports now use your actual expenses.
- **Sign-in record:** each sign-in and sign-out (user, time, computer, IP address and approximate city) is sent to Techmin for licence security and support, and which Techmin notices were seen. No business data is sent. See the updated Privacy Policy.
- **Join the VLEBook WhatsApp group** button in Techmin Updates, Help and the Techmin tab of the Service Catalogue. The separate Techmin menu was removed — its links are in the Techmin tab of the catalogue.
- Legal documents updated to version 1.12.

## Version 3.0.0 — 19 November 2026

- New: **Books & GST** — full double-entry accounts for the centre, kept automatically. Every bill, receipt, refund, cancellation, expense, transfer, AEPS entry, commission and portal payment is posted to the books by VLEBook; nothing has to be entered twice. Chart of accounts with ledgers and groups, vouchers (journal, payment, receipt, contra, sales, purchase, credit and debit notes), ledger statements, **Trial Balance, Profit & Loss, Balance Sheet and Cash Flow**, cash book, bank book, day book, registers, receivables, payables and more — 22 books and reports with search, sort, Excel, CSV and print.
- New: **Government fees are never your income.** When you pay a government fee (for example ₹50 for a community certificate) to a portal from your own cash, current account, UPI or wallet, VLEBook keeps it in **Government fee clearing**, against the customer and the application, until the customer pays it back. Only your service charge is income. A part payment never closes it; a cancelled application keeps any unrecovered fee visible. **Fee chain** shows the whole story for one application: bill → paid to the portal → received from the customer → books.
- New: on the bill, choose for each service **where the government fee was paid from** (wallet, current account, UPI or cash — it can differ every time), with the portal reference and status. **Record portal payment** is also in Pending Work and in Books & GST.
- New: **Wallets & portal fees** — wallet balances, minimum-balance warnings, estimated transactions left, pending / failed / disputed payments, refunds from the portal, duplicate-reference check and **wallet reconciliation** with differences kept open until resolved.
- New: **GST returns help** — GST profile with GSTIN check, sales register, B2B, B2C large and small, credit notes, HSN/SAC summary (B2B and B2C), rate-wise summary, nil and exempt, documents issued, cancelled documents and a 3B-style tax summary; **Excel workbook**, **GSTR-1 JSON** and an **error report** that lists every row to fix. Customer GSTIN and place of supply can be entered on GST bills. VLEBook prepares; you or your accountant file on the GST portal.
- New: **Expenses and supplier bills** with input GST, approval, part payments and supplier outstanding; **recurring expenses** (weekly, monthly, quarterly, yearly) that create drafts on the due date for you to confirm — never posted on their own.
- New: **Day close** in Books & GST: expected cash worked out from every entry, denomination count, a reason required for any difference, and the day is locked. Changes to a closed day need a **correction approved by the Owner** with before/after values; everything is in the audit log.
- New: **Books settings** — lock the books up to a date, close a financial year (1 April – 31 March), choose how part payments are split (government fee first by default), treat provider charges as pass-through or income, **permissions for each role** (new **Accountant** role) and an optional **Google review QR code** on receipts using your own review link.
- New: when the same financial record is changed on two computers at the same time, VLEBook no longer keeps only the later change: the other version is held as a **sync conflict** for the Owner to decide.
- Your earlier bills and payments are converted into the books when you click **Review and convert** — nothing existing is changed. Old government fees can be marked as already paid to the portal.

## Version 2.14.0 — 16 November 2026

- New: **Work on more than one computer.** Staff can work at the same time on two or more computers of the same centre. Each computer keeps working offline and shares bills, payments, customers, services, stock, applications, users and settings with the others through the centre's own **Google Drive backup folder** (Google Drive for desktop on every computer). Changes reach the other computers in about a minute. Turn it on in **Data Ownership & Backup → Work on more than one computer** (Owner).
- New: **Join my centre** on the first screen of a new computer. Choose the same Google Drive folder: the centre's users, customers, services and accounts are loaded, and staff sign in with their own user name and password. The new computer is added to the same centre with Techmin; it is not registered as a new centre.
- New: each computer has its **own invoice series** (for example VLE-A-1001 on counter A and VLE-B-1001 on counter B), so two computers never give the same number. Stock sold on different computers adds up correctly, and centre settings changed on different computers are merged.
- New: a **Sync** indicator at the top shows the counter letter and when data was last shared; click it to see every computer of the centre. *Start fresh* on one computer clears transactions on all computers.
- Licences: Techmin can issue a licence for **Any computer**, so every computer of the centre gets the full version.
- Fixed: in the Techmin registry a newly registered centre could be listed twice in the console.

## Version 2.13.0 — 16 November 2026

- New: **Techmin** tab in Government Service Catalogue & Portal Directory with ComplyPro, Finance and Accounting Tools, the Techmin Wealth Partners website and IFSC Tracker. These links are built in and cannot be edited or deleted.
- Security: only web addresses starting with https:// or http:// can be saved and opened in the catalogue; links in Techmin notices, blog posts and support details are checked the same way before they are shown.
- New: **Edit** for your own links in Government Service Catalogue & Portal Directory (title, group, state, address, fee guide, processing time, checklist and instructions), and **Delete** now asks for confirmation. Changes are written in the audit log.
- New: **Techmin** menu on the left with the same four websites, available in every mode including Basic mode.
- Fixed: a **cancelled invoice** no longer leaves a balance in Accounts, the Day Book or the Smart Counter. Money is returned from every account it came into (also payments collected later on the bill), the advance used is returned to the customer, and its commission and linked applications are cancelled. The Day Book now shows the actual money moved, with cancelled entries in red.
- New: **Start fresh** in Settings (Owner only) — clears transactions, payments and balances to zero while keeping users, operators, customers, services, stock items and settings. Offers a backup first and asks you to type START FRESH.
- Fixed: **↻ Check for new updates** now shows that it is checking, tells you whether VLEBook is up to date or a new version is available (with *Update now*), and refreshes notices and blog articles.
- Fixed: dates now follow the computer's local (Indian) time, so bills made just after midnight count for the new day.

## Version 2.12.0 — 15 November 2026

- New: **Physical Stock Check** in Stock & Inventory. Enter the stock counted on the shelf as on a date; a shortfall is booked as *Consumption (physical check)* and an excess as *Difference on physical check*. A reminder appears when a check is due (every 30 days by default).
- New: **Sell stock items on invoices** — pens, paper, pen drives or any item in Stock & Inventory. Each item has a selling price **including or excluding GST**, a GST rate and an HSN code; on a GST bill GST is charged on the item's full value. Stock decreases with the quantity sold and comes back if the bill is cancelled.
- New: **Negative stock alert** on the bill line, before saving, on the dashboard and in Stock & Inventory.
- New: **Application No., Acknowledgement No. and Tracking No.** for each service on a bill. They print on the invoice (A4, thermal and PDF), appear in the customer's 360° ledger (*Applications & reference numbers*) and in Pending Work, and can be added later with *Edit numbers*. Every change is written in the audit log.
- Changed: invoices show an **HSN/SAC** column when codes are set.
- Changed: an item's GST rate is never assumed — choose it for each product; a GST bill is not saved while an item has no rate.
- Changed: **Service Catalogue & Pricing** no longer comes with any commission amounts. Enter only the commission you actually receive; commissions pre-filled by older versions on the starter services are cleared if you never changed them.
- New: **What's new after every update.** The first time each user opens a new version, VLEBook shows what changed since they last used it, in their language. It works offline and is recorded in the audit log; the full list stays in Help & Legal → Release Notes.

## Version 2.11.0 — 15 November 2026

- New: **CV & Resume Builder** (full version). A step-by-step questionnaire (personal details, job goal, experience, education, skills, languages, certificates and more) with a live preview. Seven designs — Classic, Modern sidebar, Professional, Executive, Minimal, Job-portal (ATS) friendly and a **CV in the Europass format** with the CEFR language grid — in six colours. Show the designs to the customer, record the customer's approval, then print / save as PDF or download a Word copy. The CV contains only what is typed; the optional summary is built only from the answers.
- New: **Cancel work** in Application & Pending Work Tracker needs a reason; the reason, user and time are kept with the work and in the audit log.
- New: the **audit log records every activity from sign-in onwards** — screens opened, every record added, changed, cancelled or deleted, prints, file downloads, outside links, backups and restores — with search by user, activity, screen and date.
- New: **Stock & Inventory** — edit an item and correct its stock (saved as a stock adjustment with a reason), delete an item with a reason, and choose which item is deducted per printed page.
- Changed: Stock & Inventory starts empty — no sample items. Unused sample items from older versions are removed automatically.
- Changed: the CV & Resume Builder is part of the full version (14-day trial or paid licence); it is not available in Basic mode.

## Version 2.10.5 — 15 November 2026

- Fixed: **GST bills** did not charge GST because the default services were stored without GST. A GST bill now charges each service's GST rate on the service charge only (never on the government fee). Each bill line has a **GST %** column; services have a *No GST (0%)* option and an optional SAC code.
- New: GST bills print as **TAX INVOICE** with the centre GSTIN, place of supply, taxable value, CGST/SGST or IGST and round off (A4, thermal and PDF). A GST bill cannot be saved until the GSTIN is entered in Settings.
- Fixed: the **Backup needed** button stayed after clicking *Save Now*. Clicking *Backup needed*, or *Save Now* when a backup is due, now takes the backup at once, and the button clears in every open VLEBook tab.

## Version 2.10.4 — 15 November 2026

- Fixed: the first-time setup could stop with "Activation needs an internet connection" while the Techmin registry was being updated, even though the computer was online.

## Version 2.10.3 — 15 November 2026

- Fixed: when VLEBook opened for the first time, the main screen briefly showed sample details before the registration screen. A start-up screen is now shown until sign-in or registration is ready.
- Fixed: Chrome asked to save JSON and TXT backup files during registration. Automatic backups now start only after someone signs in, the backup clock starts fresh for a new centre, and scheduled backups are saved only to the chosen backup folder, never as download prompts. Without a folder, a **Choose backup folder** button reminds you.

## Version 2.10.2 — 15 November 2026

- **Automatic backup to Google Drive, OneDrive or Dropbox:** choose the service and a folder inside it; every backup is saved there automatically without asking, and the service's own app uploads it to your account.
- **Audit log for every sign-in:** successful and failed sign-ins, sign-outs, backups, restores and data resets are recorded with user, date and time. Entries are linked by a hash so changes can be detected, cannot be deleted in VLEBook, survive a data reset, and are copied to the backup folder. Download the full log as CSV in Settings.
- **Restore from backup folder** on the first screen brings back the latest backup and the full audit log after the browser's data was cleared, or on a new computer.
- VLEBook asks the browser to protect its storage from automatic clean-up.
- Documents updated in all three languages: Techmin keeps no copy of business data and gives no data assurance; GST invoice for every licence payment (Techmin Wealth Partners is registered under GST).

## Version 2.10.1 — 15 November 2026

- VLEBook is now marked **Early access** on the sign-in screen, in the menu and in the welcome email.
- **Activation online:** creating the Owner account and activating a licence now need an internet connection to {{entity}}. All other work continues offline.
- Clearer wording: no claims that VLEBook is a "complete" or "guaranteed" system; the default watermark in PDF tools is now "COPY".
- Help & Legal updated in English, Hindi and Malayalam: early access, internet and offline use, total price shown before payment, grievance timelines (acknowledgement within 48 hours, resolution within one month), the Digital Personal Data Protection Rules, 2025, and seller details.

## Version 2.10.0 — 15 November 2026

- **14-day full-version trial** for every new centre: all features, up to 3 users.
- **Paid licences by the month:** {{entity}} issues licences for 1 month or more. VLEBook shows **"Licence valid for N days"** (till the end date) at the top of the screen and in Users & Licence, counting down each day.
- **Basic mode** instead of a lock: when the trial or a licence ends (after 3 grace days), VLEBook keeps working for minimal tasks — customers, up to 10 invoices a day, pending work, dashboard, service catalogue, backup and restore. Only the Owner can sign in. Other screens show a FULL tag and open again as soon as a licence is activated.
- **New registration details:** type of centre, full address with PIN code (required), GSTIN (optional, validated), CSC ID (optional) and Akshaya Centre ID (required for Akshaya centres). These can also be edited in Settings and are printed on invoices.
- **Help & Legal in three languages:** every document — User Guide, Errors & Solutions, Release Notes, Terms & Conditions, Privacy Policy, Refund Policy and Disclaimer — is now available in English, Hindi and Malayalam.
- Fixed: the Help, Terms and Privacy pages at tools.complypro.co.in/vlebook/help.html now scroll with the mouse wheel.

## Version 2.9.0 — 15 November 2026

- **VLEBook logo** in the app, the sign-in screen and the browser tab.
- **Centre logo:** upload your centre's logo in **Settings & Centre Setup → Centre logo**. It appears at the top of the screen and on the dashboard, and is printed on A4 and thermal invoices, receipts and every PDF report.
- **New documents** in Help & Legal: Release Notes, Disclaimer and Refund Policy. User Guide, Errors & Solutions, Terms & Conditions and Privacy Policy updated.
- VLEBook is now published at **tools.complypro.co.in/vlebook/** along with the other ComplyPro tools.

## Version 2.8.0 — 15 November 2026

- **Sign-in and roles:** Owner, Manager and Operator accounts with a one-time Owner recovery code.
- **Licences without a server:** 14-day trial, licences signed by {{entity}} and delivered automatically, expiry warning, 3-day grace period, cancellation and suspension. A free launch licence is given to new centres during the launch period.
- **Registration and welcome emails:** sent from admin@techmincsc.in with the user name, Centre ID, Device Code and licence key. Passwords are never emailed.
- **Techmin Updates:** notices from {{entity}} (important ones pop up) and articles from the ComplyPro blog; optional push notifications in Chrome and Edge.
- **Automatic backup:** every hour and/or at times you choose, as JSON and TXT files named `CentreName_ddmmyyyy_hhmmss_am`, into a folder you choose.
- **Help & Legal:** User Guide, Errors & Solutions, Terms & Conditions and Privacy Policy.
- Professional look: decorative symbols removed; user initials in the header.

## Version 2.7.0

- **Stock & Inventory:** inward (purchases, returns, opening stock) and outward (sales, use in service, damage) entries, stock summary with valuation, movement ledger with reversal, reorder alerts. Paper used in billing is deducted automatically and returned when a bill is cancelled.
- Source-code download removed from the app.

## Version 2.6.0

- **PDF & Image Tools:** merge, split, organise, compress, edit, watermark and page numbers, PDF to Word, Excel, images or text, images to PDF, unlock; photo resize, compress, crop and enhance. Files are processed on your computer and never uploaded.

## Version 2.5.0

- **Staff commission** payable daily and monthly.
- **Languages:** English, Hindi and Malayalam across all screens, including billing.
- **Appearance:** Zoho Books and ERPNext style colours with Night mode.
- **Close warning:** VLEBook reminds you to save and back up before closing the tab.

## Known limits

- VLEBook runs in your browser and keeps data on your computer. Use automatic backup and keep a copy outside the computer.
- Automatic backup and push notifications work while the browser is running.
- Choosing a backup folder needs Google Chrome or Microsoft Edge on a computer.
- If the Hindi or Malayalam version of a document differs from the English version, the English version prevails.
