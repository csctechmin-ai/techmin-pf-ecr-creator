/* Home page of the EPFO Member Registration File Generator (shown before the tool). */
(function () {
  "use strict";
  var A = function () { return window.EPAPP; };
  function enter(page) { try { sessionStorage.setItem("ep-entered", "1"); } catch (e) {} A().go(page || "dashboard"); }
  function auth(mode) { if (window.EPACC && window.EPACC.enabled()) window.EPACC.openAuth(mode); else enter("dashboard"); }
  function signedIn() { return !!(window.EPACC && window.EPACC.signedIn()); }

  var FAQ = [
    ["What does the tool produce?", "A plain UTF-8 text file with one line per member and exactly 30 fields separated by #~#, named EPFOMEMBER.txt, in the layout the EPFO portal accepts."],
    ["Is my employee data uploaded anywhere?", "No. Employees are entered, checked and saved only in your own browser. Techmin keeps just your establishment account details and payment record."],
    ["What is free and what is paid?", "Adding, importing, checking, backups and the employee PDF are free and need no account. Downloading the EPFO TXT file needs a prepaid monthly subscription of Rs 176 (Rs 149 plus 18% GST), after a simple employer registration."],
    ["Does the subscription renew by itself?", "No. You pay for one month at a time. Renewal opens 7 days before your end date, adds a month after the current end date, and we e-mail a reminder 5 days before it ends."],
    ["Does it submit the file to EPFO?", "No. You upload the file yourself on the EPFO portal after checking it. This is an independent working aid and not an official EPFO application."],
    ["Do I get an invoice?", "You get a payment receipt by e-mail for every successful payment. A GST tax invoice is issued separately by Techmin on request."]
  ];

  function page(main) {
    var h = A().h, btn = A().btn, si = signedIn();
    var ctas = si
      ? h("div", { class: "hm-cta" }, btn("Open my dashboard", function () { enter("dashboard"); }, "primary big"), btn("Go to Generate EPFO TXT", function () { enter("generate"); }, "big"))
      : h("div", { class: "hm-cta" }, btn("Register your establishment", function () { auth("register"); }, "primary big"), btn("Sign in", function () { auth("login"); }, "big"));
    var free = si ? null : h("p", { class: "hm-free" }, "Just want to check a file? ", h("button", { type: "button", class: "link", onclick: function () { enter("dashboard"); } }, "Use the free tools without an account"), ".");

    function ck(t, s) { return h("li", null, h("span", { class: "hm-tick", "aria-hidden": "true", text: "✓" }), h("span", null, h("b", { text: t }), " ", s)); }
    var preview = h("figure", { class: "hm-prev", "aria-label": "Example of the checks the tool runs on every employee" },
      h("figcaption", null, "Every employee is checked before the file is made"),
      h("ul", null,
        ck("Aadhaar", "12 digits, check digit correct"),
        ck("PAN", "format AAAAA9999A"),
        ck("IFSC", "bank code and branch format"),
        ck("Dates", "date of birth before date of joining"),
        ck("International worker", "passport and country of origin"),
        ck("File layout", "30 fields, #~# separated")),
      h("pre", { class: "hm-code", "aria-hidden": "true", text: "…#~#RAVI KUMAR#~#04/06/1994#~#01/12/2026#~#M#~#…" }));

    var hero = h("section", { class: "hm-hero" },
      h("div", { class: "hm-hero-t" },
        h("h1", { text: "EPFO member registration file, ready to upload" }),
        h("p", { class: "hm-lead", text: "Add or import your employees, fix every Aadhaar, PAN, IFSC and date error, and download the 30-field EPFO TXT file. Employee data never leaves your browser." }),
        ctas, free,
        h("p", { class: "hm-price" }, "Generate EPFO TXT: ", h("b", { text: "Rs 176 a month" }), " (Rs 149 + 18% GST). Prepaid, no auto-renewal.")),
      preview);

    var trust = h("section", { class: "hm-trust", "aria-label": "Why employers use it" },
      h("div", null, h("b", { text: "Private by design" }), h("span", { text: "Employee records stay on your device. Nothing is uploaded." })),
      h("div", null, h("b", { text: "Built for the EPFO layout" }), h("span", { text: "The 30-field #~# TXT that the portal accepts." })),
      h("div", null, h("b", { text: "Pay only when you file" }), h("span", { text: "One month at a time, no auto-renewal." })),
      h("div", null, h("b", { text: "Made in Kerala" }), h("span", { text: "By Techmin HR Solutions, Aluva." })));

    var steps = [
      ["Add or import employees", "Type them in, or import an Excel, JSON or EPFO TXT file. Templates are provided."],
      ["Fix what the checks find", "The Validation Centre lists every error against the employee and the field."],
      ["Download EPFOMEMBER.txt", "Choose the records and download the file with an active subscription."],
      ["Upload on the EPFO portal", "Check the file and upload it yourself on the EPFO portal."]
    ];
    var how = h("section", { class: "hm-sec", id: "how" }, h("h2", { text: "How to create the EPFO member registration file" }),
      h("ol", { class: "hm-steps" }, steps.map(function (s, i) { return h("li", null, h("span", { class: "hm-no", text: String(i + 1) }), h("h3", { text: s[0] }), h("p", { text: s[1] })); })));

    var feats = [
      ["Excel, JSON and TXT import", "Map your own columns, preview the rows and see an error report before anything is saved."],
      ["Aadhaar, PAN and IFSC checks", "Format and check-digit checks while you type. They are typing checks, not authentication."],
      ["International workers", "Country of origin (189 EPFO codes), passport number and validity dates, all cross-checked."],
      ["Employee PDF", "A PDF of all registered employees, one employee per page, for your records."],
      ["Auto-save and backup", "Work is saved in your browser as you go. Download a backup file whenever you like."],
      ["Works offline", "After the first visit the tool opens without internet, except for sign-in and payment."]
    ];
    var feat = h("section", { class: "hm-sec" }, h("h2", { text: "What you get" }),
      h("div", { class: "hm-feats" }, feats.map(function (f) { return h("div", { class: "hm-feat" }, h("h3", { text: f[0] }), h("p", { text: f[1] })); })));

    var pricing = h("section", { class: "hm-sec", id: "pricing" }, h("h2", { text: "Pricing" }),
      h("div", { class: "hm-plans" },
        h("div", { class: "hm-plan on" }, h("h3", { text: "Generate EPFO TXT" }), h("p", { class: "hm-amt" }, "Rs 176 ", h("small", { text: "per month" })),
          h("p", { class: "small muted", text: "Rs 149 + GST 18% (Rs 26.82), rounded to the nearest rupee." }),
          h("ul", null, ["Download EPFOMEMBER.txt for one month", "Payment receipt by e-mail", "Activity and download log in My Account", "Renew from 7 days before the end date", "Prepaid, no auto-renewal", "Adding, importing, checking and the employee PDF are included"].map(function (t) { return h("li", { text: t }); })),
          si ? btn("Open Generate EPFO TXT", function () { enter("generate"); }, "primary") : btn("Register and subscribe", function () { auth("register"); }, "primary"))));

    var faq = h("section", { class: "hm-sec", id: "faq" }, h("h2", { text: "Questions" }),
      FAQ.map(function (q) { return h("details", { class: "hm-q" }, h("summary", { text: q[0] }), h("p", { text: q[1] })); }));

    function doc(label, key) { return h("button", { type: "button", class: "link", onclick: function () { A().openDoc(key); } }, label); }
    var foot = h("section", { class: "hm-foot" },
      h("p", null, "Read before you register: ", doc("Terms of service", "terms"), " · ", doc("Refund and cancellation", "refund"), " · ", doc("Privacy policy", "privacy"), " · ", doc("Security", "security"), " · ", doc("Support and grievance", "support"), " · ", doc("User guide", "guide"), "."),
      h("p", { class: "small muted", text: "An independent data preparation utility by Techmin HR Solutions. It is not an official EPFO application and does not submit data to EPFO." }));

    var wrap = h("div", { class: "hm" }, hero, trust, how, feat, pricing, faq, foot);
    main.appendChild(wrap);
  }
  window.EPHOME = { page: page, entered: function () { try { return sessionStorage.getItem("ep-entered") === "1"; } catch (e) { return false; } } };
})();
