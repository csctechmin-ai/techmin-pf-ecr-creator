/* Home page of GSTR-2B Reconciliation, shown until the user has registered and signed in. */
(function () {
  "use strict";
  var FAQ = [
    ["Is it really free?", "Yes. Registration is free and there is no payment anywhere in the tool. We ask for your details so we know who is using it and can reach you about important changes."],
    ["How do I sign in later?", "Press Sign in and enter your registered e-mail address. We send a 6-digit code to it. There is no password to remember or reset."],
    ["Are my GSTR-2B and purchase files uploaded?", "No. Your files are read and matched in your own browser. Techmin stores only the registration details you give: name, firm, GSTIN if given, mobile, e-mail and how you use the tool."],
    ["Which files can I use?", "GSTR-2B as the portal JSON, Excel or the .zip; GSTR-2A; purchase books as Excel or CSV, or a Tally XML or JSON export (Busy and any register through column mapping). For sales, GSTR-1 JSON against your sales register."],
    ["What does it check besides matching?", "Section 17(5) blocked credit, the section 16(4) last date and Rule 37 (180 days to pay the supplier), with supplier follow-up messages you can copy."],
    ["Is this an official GST tool?", "No. It is an independent working aid from Techmin Wealth Partners. Verify the results before you claim credit or file a return."]
  ];
  function A() { return window.GRAPP; }
  function auth(mode) { if (window.GRACC) window.GRACC.openAuth(mode); }

  function page(main) {
    var h = A().h, btn = A().btn;
    function row(l, v, cls) { return h("tr", { class: cls || "" }, h("td", { text: l }), h("td", { class: "n", text: v })); }
    var card = h("figure", { class: "hm-stmt", "aria-label": "Example ITC reconciliation statement" },
      h("figcaption", null, "ITC reconciliation statement ", h("span", { class: "hm-tag", text: "sample" })),
      h("table", null, h("tbody", null, row("A. ITC as per GSTR-2B", "29,070.00"), row("B. Less: in 2B, not in books", "-720.00"), row("C. Add: in books, not in 2B", "5,940.00"), row("D. Paired difference", "180.00"), row("E. ITC as per books", "34,470.00", "tot"))),
      h("p", { class: "hm-ok" }, h("span", { "aria-hidden": "true", text: "✓ " }), "A less B plus C plus D equals E, in every tax head"));
    var hero = h("section", { class: "hm-hero" },
      h("div", { class: "hm-hero-t" },
        h("h1", { text: "Reconcile GSTR-2B with your purchase books before you claim ITC" }),
        h("p", { class: "hm-lead", text: "Match every supplier invoice, see the ITC at risk by supplier and by tax head, and know what to chase before the 16(4) date. Free to use. Your files stay in your browser." }),
        h("div", { class: "hm-cta" }, btn("Register free", function () { auth("register"); }, "primary big"), btn("Sign in", function () { auth("login"); }, "big")),
        h("p", { class: "hm-price" }, "No payment, no password. Sign in with a code sent to your e-mail.")),
      card);
    var trust = h("section", { class: "hm-trust", "aria-label": "Why use it" },
      [["Private by design", "Files are matched in your browser and never uploaded."], ["Free, with a quick registration", "Register once; sign in later with an e-mailed code."], ["Built for Indian GST", "GSTR-2B and 2A, Tally and Busy, 17(5), 16(4), Rule 37."], ["Made in Kerala", "By Techmin Wealth Partners, Aluva."]].map(function (x) { return h("div", null, h("b", { text: x[0] }), h("span", { text: x[1] })); }));
    var steps = [["Register and sign in", "Give your details once, confirm your e-mail with a code."], ["Add GSTR-2B and your books", "JSON, Excel or zip from the portal; Excel, CSV or Tally for books."], ["Reconcile", "Seven matching passes, with the reason written against every row."], ["Act on the findings", "Dashboard, supplier and tax-head analysis, follow-up messages, reports."]];
    var how = h("section", { class: "hm-sec", id: "how" }, h("h2", { text: "How it works" }), h("ol", { class: "hm-steps" }, steps.map(function (s, i) { return h("li", null, h("span", { class: "hm-no", text: String(i + 1) }), h("h3", { text: s[0] }), h("p", { text: s[1] })); })));
    var feats = [["Dashboard with charts", "Eight headline figures and five charts: status split, tax by head, the 2B to books bridge, top suppliers and month-wise ITC."], ["Supplier-wise analysis", "Every supplier on one line: documents, matches, tax in 2B and books, difference and ITC at risk. Sort, filter and open the documents."], ["Tax-head-wise analysis", "The ITC statement in IGST, CGST, SGST / UTGST and Cess, balanced head by head, with a note when the place of supply looks wrong."], ["Smart matching", "Invoice numbers written differently, amended documents, a GSTIN one character off, one invoice split over several entries."], ["Section 17(5), 16(4) and Rule 37", "Blocked-credit flags you confirm, last dates to claim, and the 180-day payment check."], ["Reports and follow-up", "Excel, PDF and Word reports, and ready messages to suppliers who have not reported your invoices."]];
    var feat = h("section", { class: "hm-sec" }, h("h2", { text: "What you get" }), h("div", { class: "hm-feats" }, feats.map(function (f) { return h("div", { class: "hm-feat" }, h("h3", { text: f[0] }), h("p", { text: f[1] })); })));
    var join = h("section", { class: "hm-join" }, h("div", null, h("h2", { text: "Free to use. Register in a minute." }), h("p", { text: "Name, firm, mobile and e-mail. GSTIN is optional." })), h("div", { class: "hm-cta" }, btn("Register free", function () { auth("register"); }, "primary big"), btn("Sign in", function () { auth("login"); }, "big")));
    var faq = h("section", { class: "hm-sec", id: "faq" }, h("h2", { text: "Questions" }), FAQ.map(function (q) { return h("details", { class: "hm-q" }, h("summary", { text: q[0] }), h("p", { text: q[1] })); }));
    function doc(l, k) { return h("button", { type: "button", class: "link2", onclick: function () { A().openDoc(k); } }, l); }
    var foot = h("section", { class: "hm-foot" }, h("p", null, doc("Terms of use", "terms"), " · ", doc("Privacy policy", "privacy"), " · ", doc("Support and grievance", "support"), " · ", doc("User guide", "guide"), " · ", doc("Release notes", "release")),
      h("p", { class: "small muted", text: "An independent working aid by Techmin Wealth Partners and Techmin HR Solutions. Not an official GST application, and not legal or tax advice. Demonstration data is invented." }));
    main.appendChild(h("div", { class: "hm" }, hero, trust, how, feat, join, faq, foot));
  }
  window.GRHOME = { page: page };
})();
