/* Minimal PDF writer for the EPFO Member Registration File Generator. No external code. Built-in Helvetica fonts, A4 pages.
   EPPDF.employees(items, meta, codes) returns a Blob with one employee per page. */
(function () {
  "use strict";
  var W = [278, 278, 355, 556, 556, 889, 667, 222, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 222, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584];
  var NAVY = [0.043, 0.165, 0.188], TEAL = [0.059, 0.541, 0.549], GREY = [0.36, 0.43, 0.47], INK = [0.09, 0.15, 0.18], LINE = [0.84, 0.88, 0.9];

  function clean(s) { s = String(s === undefined || s === null ? "" : s).replace(/[–—]/g, "-").replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/•/g, "*").replace(/ /g, " "); var o = ""; for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); o += c >= 32 && c < 127 ? s.charAt(i) : (c >= 160 && c < 256 ? s.charAt(i) : (c === 9 || c === 10 || c === 13 ? " " : "?")); } return o; }
  function esc(s) { return s.replace(/[\\()]/g, "\\$&"); }
  function width(s, size, bold) { var w = 0; for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); w += (c >= 32 && c < 127 ? W[c - 32] : 556); } return w * size / 1000 * (bold ? 1.07 : 1); }
  function wrap(s, size, bold, maxW) {
    s = clean(s); if (!s) return [""]; var words = s.split(" "), lines = [], cur = "";
    words.forEach(function (w) {
      while (width(w, size, bold) > maxW) { var k = w.length; while (k > 1 && width(w.slice(0, k), size, bold) > maxW) k--; if (cur) { lines.push(cur); cur = ""; } lines.push(w.slice(0, k)); w = w.slice(k); }
      var t = cur ? cur + " " + w : w; if (width(t, size, bold) <= maxW) cur = t; else { if (cur) lines.push(cur); cur = w; }
    });
    if (cur) lines.push(cur); return lines.length ? lines : [""];
  }
  function col(c) { return c[0].toFixed(3) + " " + c[1].toFixed(3) + " " + c[2].toFixed(3); }

  function Page() { this.o = []; }
  Page.prototype.text = function (x, y, s, size, bold, color) { this.o.push("BT " + col(color || INK) + " rg /" + (bold ? "F2" : "F1") + " " + size + " Tf " + x.toFixed(2) + " " + y.toFixed(2) + " Td (" + esc(clean(s)) + ") Tj ET"); };
  Page.prototype.rect = function (x, y, w, h, fill) { this.o.push(col(fill) + " rg " + x.toFixed(2) + " " + y.toFixed(2) + " " + w.toFixed(2) + " " + h.toFixed(2) + " re f"); };
  Page.prototype.line = function (x1, y1, x2, y2, color, lw) { this.o.push(col(color || LINE) + " RG " + (lw || 0.6) + " w " + x1.toFixed(2) + " " + y1.toFixed(2) + " m " + x2.toFixed(2) + " " + y2.toFixed(2) + " l S"); };

  function build(pages) {
    var objs = [], n = pages.length;
    objs[1] = "<< /Type /Catalog /Pages 2 0 R >>";
    var kids = []; for (var i = 0; i < n; i++) kids.push((5 + i * 2) + " 0 R");
    objs[2] = "<< /Type /Pages /Kids [" + kids.join(" ") + "] /Count " + n + " >>";
    objs[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>";
    objs[4] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>";
    pages.forEach(function (p, i) {
      var pn = 5 + i * 2, cn = pn + 1, stream = p.o.join("\n");
      objs[pn] = "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents " + cn + " 0 R >>";
      objs[cn] = "<< /Length " + stream.length + " >>\nstream\n" + stream + "\nendstream";
    });
    var out = "%PDF-1.4\n", offs = [];
    for (var k = 1; k < objs.length; k++) { offs[k] = out.length; out += k + " 0 obj\n" + objs[k] + "\nendobj\n"; }
    var xref = out.length; out += "xref\n0 " + objs.length + "\n0000000000 65535 f \n";
    for (k = 1; k < objs.length; k++) out += ("0000000000" + offs[k]).slice(-10) + " 00000 n \n";
    out += "trailer\n<< /Size " + objs.length + " /Root 1 0 R >>\nstartxref\n" + xref + "\n%%EOF";
    var u = new Uint8Array(out.length); for (k = 0; k < out.length; k++) u[k] = out.charCodeAt(k) & 255;
    return new Blob([u], { type: "application/pdf" });
  }

  function pick(tbl, v) { v = String(v || ""); if (!v) return ""; for (var i = 0; i < (tbl || []).length; i++) if (String(tbl[i][0]) === v) return tbl[i][1]; return v; }
  function yn(v) { return String(v) === "Y" ? "Yes" : "No"; }

  /* items: [{ d: record, status: "green|amber|red", issues: [{level, code, msg}] }] */
  function employees(items, meta, C) {
    meta = meta || {}; C = C || {};
    var pages = [], total = items.length, MX = 40, CW = 595.28 - 2 * MX, colW = (CW - 14) / 2;
    items.forEach(function (it, idx) {
      var d = it.d || {}, p = new Page(), y;
      p.rect(0, 786, 595.28, 56, NAVY); p.rect(0, 782, 595.28, 4, TEAL);
      p.text(MX, 818, "EPFO Member Registration - Employee details", 14, true, [1, 1, 1]);
      p.text(MX, 800, (meta.employer ? meta.employer + "  |  " : "") + "Techmin HR Solutions", 8.5, false, [0.78, 0.9, 0.92]);
      var pg = "Employee " + (idx + 1) + " of " + total; p.text(595.28 - MX - width(pg, 9, true), 818, pg, 9, true, [1, 1, 1]);
      var nm = clean(d.memberName || "(name not entered)"); while (nm.length > 1 && width(nm, 17, true) > CW) nm = nm.slice(0, -2); p.text(MX, 756, nm, 17, true, INK);
      var st = it.status === "green" ? "Valid" : it.status === "amber" ? "Warnings" : "Errors", stc = it.status === "green" ? [0.09, 0.47, 0.29] : it.status === "amber" ? [0.6, 0.38, 0] : [0.71, 0.14, 0.09];
      var sw = width(st, 8.5, true) + 16; p.rect(MX, 727, sw, 16, [stc[0] * 0.12 + 0.88, stc[1] * 0.12 + 0.88, stc[2] * 0.12 + 0.88]); p.text(MX + 8, 732, st, 8.5, true, stc);
      p.text(MX + sw + 10, 732, "UAN: " + (d.UAN || "not allotted yet") + "     Date of joining: " + (d.DOJ || "-"), 9, false, GREY);
      y = 708;
      function section(title, cells) {
        p.text(MX, y, title, 10.5, true, TEAL); y -= 5; p.line(MX, y, MX + CW, y, TEAL, 0.9); y -= 4;
        for (var i = 0; i < cells.length; i += 2) {
          var rowH = 0, pair = [cells[i], cells[i + 1]];
          var wr = pair.map(function (c) { return c ? wrap(c[1] || "-", 9.5, false, colW - 4) : [""]; });
          rowH = 11 + Math.max.apply(null, wr.map(function (l) { return l.length; })) * 11.5 + 3;
          pair.forEach(function (c, j) { if (!c) return; var x = MX + j * (colW + 14); p.text(x, y - 9, c[0], 7.5, false, GREY); wr[j].forEach(function (ln, k) { p.text(x, y - 20.5 - k * 11.5, ln, 9.5, false, INK); }); });
          y -= rowH; p.line(MX, y + 1, MX + CW, y + 1, LINE, 0.4);
        }
        y -= 12;
      }
      var mask = meta.mask;
      function m(v, keep) { v = String(v || ""); if (!mask || !v) return v; return v.length <= keep ? v : v.slice(0, -keep).replace(/[0-9A-Za-z]/g, "X") + v.slice(-keep); }
      section("A. Previous employment / UAN", [["UAN", d.UAN || "Not allotted yet"], ["Previous member ID", d.prvMemberId || "-"]]);
      section("B. Personal details", [["Salutation", pick(C.salutation, d.salutation) || "-"], ["Member name (as per Aadhaar)", d.memberName], ["Date of birth", d.DOB], ["Gender", d.Gender === "M" ? "Male" : d.Gender === "F" ? "Female" : d.Gender === "T" ? "Transgender" : d.Gender], ["Father's / Husband's name", d.fatherHusbandName], ["Relation", pick(C.relation, d.relation)], ["Marital status", pick(C.maritalStatus, d.maritalStatus)], ["Nationality", pick(C.nationality, d.nationality)], ["Mobile number", d.mobileNo], ["Email ID", d.emailId], ["Qualification", pick(C.qualification, d.qualification) || "-"]]);
      section("C. Employment", [["Date of joining", d.DOJ], ["EPF wages at joining (Rs per month)", d.epfWages]]);
      var iw = String(d.isInternationalWorker) === "Y", da = String(d.isPhisicalHandicap) === "Y";
      section("D. International worker", iw ? [["International worker", "Yes"], ["Country of origin", pick(C.countryOfOrigin, d.countryOfOrigin)], ["Passport number", m(d.passportNumber, 3)], ["Passport valid from", d.passportValidFrom], ["Passport valid till", d.passportValidTill]] : [["International worker", "No"]]);
      var types = []; if (String(d.locomotive) === "Y") types.push("Locomotive"); if (String(d.hearing) === "Y") types.push("Hearing"); if (String(d.visual) === "Y") types.push("Visual");
      section("E. Differently abled", da ? [["Differently abled", "Yes"], ["Type(s)", types.join(", ") || "-"]] : [["Differently abled", "No"]]);
      section("F. KYC and bank", [["Aadhaar number", mask ? "XXXX XXXX " + String(d.AadhaarNo || "").slice(8) : String(d.AadhaarNo || "").replace(/(\d{4})(\d{4})(\d{4})/, "$1 $2 $3")], ["Name as per Aadhaar", d.NameAsPerAadhaar], ["Aadhaar consent", yn(d.aadhaarConsent)], ["PAN", m(d.PAN, 4) || "-"], ["Name as per PAN", d.NameAsPerPan || "-"], ["Bank account number", m(d.BankAccNo, 4) || "-"], ["IFSC", d.Ifsc || "-"], ["Name as per bank", d.NameAsPerBank || "-"]]);
      var bad = (it.issues || []).filter(function (x) { return x.level === "error" || x.level === "warn" || x.level === "warning"; });
      if (bad.length && y > 120) {
        p.text(MX, y, "G. Checks to review", 10.5, true, TEAL); y -= 5; p.line(MX, y, MX + CW, y, TEAL, 0.9); y -= 12;
        bad.slice(0, 6).forEach(function (x) { wrap((x.level === "error" ? "Error" : "Warning") + " (" + (x.code || "") + "): " + x.msg, 8.5, false, CW).forEach(function (ln, k) { if (y > 70) { p.text(MX + (k ? 10 : 0), y, ln, 8.5, false, x.level === "error" ? [0.71, 0.14, 0.09] : [0.6, 0.38, 0]); y -= 11; } }); });
      }
      p.line(MX, 52, MX + CW, 52, LINE, 0.6);
      p.text(MX, 38, "Generated through EPFO Member Registration File Generator v" + (meta.version || "") + " by Techmin HR Solutions | tools.complypro.co.in", 7.5, false, GREY);
      var pgn = "Page " + (idx + 1) + " of " + total; p.text(595.28 - MX - width(pgn, 7.5, false), 38, pgn, 7.5, false, GREY);
      p.text(MX, 28, "Generated on " + (meta.generated || "") + (mask ? ". Aadhaar, PAN, bank and passport numbers are partly hidden." : ". Contains personal data: keep it safe.") + " Independent working aid; not an official EPFO document.", 7, false, GREY);
      pages.push(p);
    });
    return build(pages);
  }
  window.EPPDF = { employees: employees, _wrap: wrap, _clean: clean };
})();
