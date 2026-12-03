/*! GSTR-2B Reconciliation analysis v1.0.0 - supplier-wise, tax-head-wise and dashboard figures. Pure logic (no DOM). Money in integer paise. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.GRAN = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var HEADS = ["igst", "cgst", "sgst", "cess"];
  var HEAD_LABEL = { igst: "IGST", cgst: "CGST", sgst: "SGST / UTGST", cess: "Cess" };
  var STATUSES = ["Matched", "Mismatch", "Probable match", "Amended in 2B", "Not in Books", "Not in 2B"];

  function sum(arr, f) { var t = 0; for (var i = 0; i < arr.length; i++) t += arr[i][f] || 0; return t; }
  function zero() { return { taxable: 0, igst: 0, cgst: 0, sgst: 0, cess: 0, tax: 0 }; }
  function addInto(o, docs, sign) { docs.forEach(function (d) { ["taxable", "igst", "cgst", "sgst", "cess", "tax"].forEach(function (k) { o[k] += sign * (d[k] || 0); }); }); return o; }
  function pct(a, b) { return b ? Math.round(a * 1000 / b) / 10 : 0; }

  /* ---- ITC statement split by tax head: A - B + C + D = E in every head ---- */
  function headStatement(R) {
    var A = addInto(zero(), R.docs2b, 1), E = addInto(zero(), R.docsBooks, 1), B = zero(), C = zero(), D = zero(), notAvl = zero();
    R.docs2b.forEach(function (d) { if (d.itcavl === "N") addInto(notAvl, [d], 1); });
    R.rows.forEach(function (r) {
      if (!r.bk.length) addInto(B, r.b2, 1);
      else if (!r.b2.length) addInto(C, r.bk, 1);
      else { addInto(D, r.bk, 1); addInto(D, r.b2, -1); }
    });
    var chk = zero(); ["taxable"].concat(HEADS, ["tax"]).forEach(function (k) { chk[k] = A[k] - B[k] + C[k] + D[k]; });
    var ok = ["taxable"].concat(HEADS, ["tax"]).every(function (k) { return chk[k] === E[k]; });
    return { A: A, B: B, C: C, D: D, E: E, notAvl2B: notAvl, ok: ok };
  }

  /* ---- tax by status and by tax head (2B against books) ---- */
  function headByStatus(R) {
    var out = {};
    STATUSES.forEach(function (s) { out[s] = { n: 0, b2: zero(), bk: zero() }; });
    R.rows.forEach(function (r) { var o = out[r.status]; if (!o) return; o.n++; addInto(o.b2, r.b2, 1); addInto(o.bk, r.bk, 1); });
    return out;
  }

  /* ---- supplier-wise analysis ---- */
  function supplierAnalysis(R, vendorSummary) {
    var risk = {}; (vendorSummary || []).forEach(function (v) { risk[v.gstin] = v; });
    var m = {}, list = [];
    R.rows.forEach(function (r) {
      var key = r.gstin || ("(no GSTIN) " + (r.name || "unknown"));
      var o = m[key];
      if (!o) { o = m[key] = { key: key, gstin: r.gstin || "", name: r.name || "", docs: 0, by: {}, b2: zero(), bk: zero(), dup: 0, taxMatched: 0 }; STATUSES.forEach(function (s) { o.by[s] = 0; }); list.push(o); }
      o.name = o.name || r.name; o.docs++; if (o.by[r.status] !== undefined) o.by[r.status]++;
      addInto(o.b2, r.b2, 1); addInto(o.bk, r.bk, 1); if (r.dup) o.dup++;
      if (r.status === "Matched") o.taxMatched += Math.max(Math.abs(r.tax2), Math.abs(r.taxBk));
    });
    var tot2 = 0; list.forEach(function (o) { tot2 += Math.abs(o.b2.tax); });
    list.forEach(function (o) {
      o.diff = o.bk.tax - o.b2.tax;
      o.matchRate = pct(o.by["Matched"], o.docs);
      var big = Math.max(Math.abs(o.b2.tax), Math.abs(o.bk.tax)); o.valueMatchRate = big ? pct(o.taxMatched, Math.max(Math.abs(o.b2.tax), Math.abs(o.bk.tax))) : 0;
      o.issues = o.docs - o.by["Matched"];
      o.atRisk = risk[o.gstin] ? risk[o.gstin].atRisk : 0;
      o.share2b = pct(Math.abs(o.b2.tax), tot2);
      o.grade = o.issues === 0 ? "Clean" : (o.by["Not in 2B"] + o.by["Mismatch"] > 0 ? "Follow up" : "Review");
    });
    list.sort(function (a, b) { return Math.abs(b.diff) - Math.abs(a.diff) || b.issues - a.issues || Math.abs(b.b2.tax) - Math.abs(a.b2.tax); });
    return list;
  }

  /* ---- month-wise (by invoice date) ---- */
  function monthly(R) {
    var m = {};
    function put(d, who) { var k = (d.dt || "").slice(0, 7) || "undated"; var o = m[k] = m[k] || { month: k, b2: 0, bk: 0, n2: 0, nb: 0 }; if (who === 2) { o.b2 += d.tax; o.n2++; } else { o.bk += d.tax; o.nb++; } }
    R.docs2b.forEach(function (d) { put(d, 2); }); R.docsBooks.forEach(function (d) { put(d, 1); });
    return Object.keys(m).sort().map(function (k) { return m[k]; });
  }

  /* ---- dashboard KPIs ---- */
  function dashboard(R, ctx) {
    ctx = ctx || {};
    var st = R.statement, hs = headStatement(R), n = R.rows.length, by = R.byStatus;
    var matchedN = by["Matched"] ? by["Matched"].n : 0, matchedTax = by["Matched"] ? Math.max(Math.abs(by["Matched"].tax2), Math.abs(by["Matched"].taxBk)) : 0;
    var atRisk = st.C; R.rows.forEach(function (r) { if (r.status === "Mismatch" && r.taxBk > r.tax2) atRisk += r.taxBk - r.tax2; });
    var sup = supplierAnalysis(R, ctx.vendorSummary);
    var withIssues = sup.filter(function (s) { return s.issues > 0; }).length;
    var dupBooks = R.rows.filter(function (r) { return r.dup; }).length;
    var bigBase = Math.max(Math.abs(st.A), Math.abs(st.E)) || 1;
    return {
      docs: n, docs2b: R.docs2b.length, docsBooks: R.docsBooks.length,
      itc2b: st.A, itcBooks: st.E, itcDiff: st.E - st.A, eligible2B: st.eligible2B, notAvl2B: st.notAvl2B,
      atRisk: atRisk, blocked: ctx.blocked || 0, reviewing: ctx.review || 0,
      matchRateCount: pct(matchedN, n), matchRateValue: pct(matchedTax, bigBase),
      suppliers: sup.length, suppliersWithIssues: withIssues, duplicates: dupBooks,
      deadlinesSoon: ctx.deadlinesSoon || 0, balanced: st.ok && hs.ok, heads: hs
    };
  }

  /* ---- top-N helper for charts ---- */
  function topSuppliers(list, n) { return list.filter(function (s) { return s.diff !== 0; }).slice(0, n); }

  return { HEADS: HEADS, HEAD_LABEL: HEAD_LABEL, STATUSES: STATUSES, headStatement: headStatement, headByStatus: headByStatus, supplierAnalysis: supplierAnalysis, monthly: monthly, dashboard: dashboard, topSuppliers: topSuppliers, pct: pct };
});
