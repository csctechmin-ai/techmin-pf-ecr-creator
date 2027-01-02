import{computeBusinessIntelligence as tt,computeAccountBalances as et}from"../core/accounting.js";import{getAllRecords as f,getRecord as st}from"../core/db.js";import{isValidLogo as at}from"../core/branding.js";import{formatINR as s,fromPaise as k,resolveDateRange as it,isDateInRange as V,renderCanvasChart as L,esc as d}from"../core/utils.js";import{loadOptionalAcceptanceDataset as rt}from"../core/sample-data.js";import{APP_VERSION as U,APP_UPDATED as G}from"../core/utils.js";import{getLang as P}from"../core/i18n.js";import{getCurrentUser as D}from"../core/auth.js";const W=`${U}|${G}`,I=()=>`vlebook_wn_hidden_${D()?.username||""}`;function nt(){try{return localStorage.getItem(I())===W}catch{return!1}}function ot(){const e=["hi","ml"].includes(P())?P():"en",r=G.split("-").reverse().join("-"),u=`<span class="wn-ver"><span>VLE360</span> <strong data-no-i18n>${U}</strong> · <span>Updated</span> <span data-no-i18n>${r}</span></span>`;return nt()?`<div class="dash-wn-mini" id="dash-whatsnew">${u} · <button type="button" class="btn-link" id="wn-show">Show what's new</button></div>`:`<div class="card dash-whatsnew" id="dash-whatsnew">
      <img class="wn-gif" src="help/learn/img/whatsnew-${e}.gif" alt="What's new in VLE360" loading="lazy" width="640" height="360">
      <div class="wn-body">
        ${u}
        <h3>What's new</h3>
        <ul>
          <li>Event Passes: your own guest details, passes from Excel, scan at the gate — also on the organiser’s phones through your mini website (4.12.0)</li>
          <li>Certificates and mark sheets with a signed QR code, your own fields, subjects and wording, single or from Excel (4.11.0)</li>
          <li>Visiting Cards: 20 designs, your choice of fonts and text style, and the logo on a white panel when needed (4.10.2)</li>
          <li>Browser data cleared? Restore my centre with my registered e-mail brings back the same centre and licence (4.10.1)</li>
          <li>Visiting Cards: tick the details, show the customer 10 designs with their own details and logo, then print (4.10)</li>
          <li>Print preview shows every copy on your paper: A4, A3, 12 × 18, 13 × 19 inch, ready-cut sheets or a PVC printer (4.10)</li>
          <li>ID Cards: fields decided by the school or office, with an Excel template to fill and import (4.10)</li>
          <li>ID Cards with a signed QR code, register, reissue and import from Excel (4.9)</li>
          <li>Basic mode: one invoice a day (4.10.1)</li>
          <li>Also new: Seva Directory, VLE360 Connect, owner reports and year-end archive (4.5–4.8)</li>
        </ul>
        <div class="wn-actions"><button type="button" class="btn btn-sm btn-primary" id="wn-notes">All release notes</button><button type="button" class="btn btn-sm btn-outline" id="wn-hide">Hide until next update</button></div>
      </div>
    </div>`}const F=()=>`vlebook_seen_rename360_${D()?.username||""}`;async function dt(){try{if(localStorage.getItem(F()))return}catch{return}let e="";try{e=localStorage.getItem("vle360_first_run")||""}catch{}const u=(e?await f("audit_logs"):[]).some(o=>{const l=String(o.timestamp||o.createdAt||"");return l&&Date.parse(l)<Date.parse(e)-6e4});try{localStorage.setItem(F(),new Date().toISOString())}catch{}u&&import("./books-kit.js").then(({modal:o})=>{const l=o("VLEBook is now VLE360",`<div class="rn-360"><img src="icons/vle360-logo.svg" alt="VLE360 — The Operating System for VLEs" width="300" height="72" style="max-width:100%">
      <p><b>Why the name changed</b></p>
      <ul>
        <li>Another company sells a different product called “VLE Book” to centres like yours. A clearly different name avoids mix-ups when you search for help, recommend the software or pay for your plan.</li>
        <li>VLE360 is a name that belongs only to this software and to Techmin.</li>
        <li>“360” because the software now covers the whole centre: billing and books, customers, applications, documents and studio, reminders and partner programmes.</li>
      </ul>
      <p><b>What does not change:</b> your data, your licence and plan price, the web address, your backups, your sign-in and how every screen works. Nothing needs to be done.</p>
      <div style="text-align:right"><button type="button" class="btn btn-primary" id="rn-ok">OK</button></div></div>`);l.el.querySelector("#rn-ok").addEventListener("click",l.close)})}let x="today",j="",K="";async function $(e,r){const u=await st("settings","CENTRE_CONFIG"),{start:o,end:l}=it(x,j,K),[C,g,N,Y,Q]=await Promise.all([tt(o,l),et(),f("bills"),f("pending_work"),f("inventory")]),{stockAlerts:z}=await import("../core/stock.js"),b=z(Q,u),Z=(b.negative.length?`<div class="callout danger"><div><strong>Negative stock:</strong> ${b.negative.map(t=>`<span data-no-i18n>${d(t.name)}</span> (${d(t.currentStock)} ${d(t.unit||"")})`).join(", ")}. <button class="btn btn-xs btn-outline" data-dash-stock>Open Stock & Inventory</button></div></div>`:"")+(b.checkDue?`<div class="callout warning"><div><strong>Physical stock check due:</strong> ${b.last?`last check ${d(b.last)} (${b.daysSince} days ago)`:"no physical stock check yet"}. <button class="btn btn-xs btn-outline" data-dash-stock="PHYSICAL">Count stock now</button></div></div>`:"");let R="";try{const{can:t,canAccess:n}=await import("../core/auth.js"),w=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata"}).format(new Date),v=[];if(n("reminders")){const m=(await f("reminders")).filter(y=>y.status==="ACTIVE"),i=m.filter(y=>(y.dueDate||y.expiryDate)<w).length,c=m.filter(y=>(y.dueDate||y.expiryDate)===w).length;(i||c)&&v.push(`<div class="callout warning"><div><strong>Renewal reminders:</strong> ${i} overdue, ${c} due today. <button class="btn btn-xs btn-outline" data-dash-go="reminders">Open reminders</button></div></div>`)}if(n("privacy")){const i=await(await import("../core/privacy.js")).privacyDashboard(w),c=[];i.custody.OVERDUE&&c.push(`${i.custody.OVERDUE} original document(s) overdue for return`),i.custody.MISSING&&c.push(`${i.custody.MISSING} reported missing`),i.custody.HELD_LONG&&c.push(`${i.custody.HELD_LONG} held for a long time`),i.custody.NO_ACK&&c.push(`${i.custody.NO_ACK} receipt(s) not acknowledged`),t("manage_privacy")&&i.retentionDue&&c.push(`${i.retentionDue} record(s) past their retention period`),t("handle_privacy_requests")&&i.openRequests&&c.push(`${i.openRequests} open customer privacy request(s)${i.overdueRequests?` — ${i.overdueRequests} older than 30 days`:""}`),c.length&&v.push(`<div class="callout ${i.custody.OVERDUE||i.custody.MISSING||i.overdueRequests?"danger":"warning"}"><div><strong>Originals & privacy:</strong> ${c.join(" · ")}. <button class="btn btn-xs btn-outline" data-dash-go="privacy">Open</button></div></div>`)}const{kvGet:h}=await import("../core/devicestore.js"),A=Number(await h("supportUpdates")||0);A&&v.push(`<div class="callout info"><div><strong>Techmin support:</strong> ${A} ticket(s) with a new reply. <button class="btn btn-xs btn-outline" data-dash-go="support">Open Help & Support</button></div></div>`);const M=await import("../core/upgradehints.js"),{t:H}=await import("../core/i18n.js"),T=await M.currentUpgradeHint(D(),{lang:P(),label:m=>H(`nav_${m}`)!==`nav_${m}`&&H(`nav_${m}`)||m});T&&v.push(M.hintHtml(T,d,P())),R=v.join("")}catch{}const J=g.find(t=>t.id==="ACC-CASH")?.currentBalancePaise||0,X=g.find(t=>t.id==="ACC-BANK")?.currentBalancePaise||0,q=g.find(t=>t.id==="ACC-UPI")?.currentBalancePaise||0,_=(g.find(t=>t.id==="ACC-WALLET")?.currentBalancePaise||0)+(g.find(t=>t.id==="ACC-AEPS")?.currentBalancePaise||0),a=C.totals;e.innerHTML=`
    <div class="module-header">
      ${at(u?.centreLogo)?`<img class="dash-centre-logo" src="${u.centreLogo}" alt="">`:""}
      <div class="module-title-group" style="flex:1;">
        <h1>${u?.centreName?`<span data-no-i18n>${d(u.centreName)}</span> — `:""}Financial Overview</h1>
        <p>Period: <strong>${d(o)}</strong> to <strong>${d(l)}</strong> • Real-time transaction & profitability metrics</p>
      </div>
      <div class="module-actions">
        ${a.totalCustomers===0?'<button class="btn btn-gold" id="dash-load-demo-btn" title="Load optional realistic acceptance dataset">Load Sample Data</button>':""}
        <button class="btn btn-outline" id="dash-workbench-btn">Document Workbench</button>
        ${["OWNER","MANAGER"].includes(D()?.role)?`<button class="btn btn-outline" id="dash-day-summary-btn">Today's summary</button>`:""}
        <button class="btn btn-outline" id="dash-counter-close-btn">Counter Reconciliation</button>
        <button class="btn btn-primary" id="dash-new-bill-btn">+ New Counter Invoice</button>
      </div>
    </div>
    ${Z}${R}
    <div id="dash-connect-hl"></div>
    ${ot()}
    <div id="dash-backup"></div>
    <div id="dash-svc"></div>

    <!-- Clean Period Selector Bar -->
    <div class="filter-bar" style="justify-content:space-between;">
      <div class="pill-tabs" id="dash-period-tabs">
        ${[["today","Today"],["yesterday","Yesterday"],["week","7 Days"],["month","This Month"],["prev_month","Last Month"],["fy","Financial Year"],["all","All Time"],["custom","Custom"]].map(([t,n])=>`<button class="pill-tab ${x===t?"active":""}" data-preset="${t}">${n}</button>`).join("")}
      </div>
      <div style="display:${x==="custom"?"flex":"none"}; gap:8px; align-items:center;" id="dash-custom-dates">
        <input type="date" class="form-control" id="dash-date-from" value="${d(o)}" style="width:140px;">
        <span style="color:var(--color-text-muted);">to</span>
        <input type="date" class="form-control" id="dash-date-to" value="${d(l)}" style="width:140px;">
        <button class="btn btn-sm btn-primary" id="dash-apply-custom">Apply</button>
      </div>
    </div>

    <!-- 4 Primary Executive Financial Cards -->
    <div class="grid-kpi">
      <div class="kpi-card navy">
        <div class="kpi-label">
          <span>Gross Customer Billing</span>
          <span class="kpi-dot"></span>
        </div>
        <div class="kpi-value">${s(a.grossCollectionsPaise)}</div>
        <div class="kpi-sub">Govt Challan Pass-through: ${s(a.govtFeesTotalPaise)}</div>
      </div>

      <div class="kpi-card">
        <div class="kpi-label">
          <span>Centre Service Revenue</span>
          <span class="kpi-dot"></span>
        </div>
        <div class="kpi-value">${s(a.centreServiceChargesPaise)}</div>
        <div class="kpi-sub">Pure operator service charges</div>
      </div>

      <div class="kpi-card success">
        <div class="kpi-label">
          <span>Actual Collections</span>
          <span class="kpi-dot"></span>
        </div>
        <div class="kpi-value">${s(a.actualCollectedPaise)}</div>
        <div class="kpi-sub">Cash, UPI, Bank & Wallet inflows</div>
      </div>

      <div class="kpi-card highlight">
        <div class="kpi-label">
          <span>True Service Contribution</span>
          <span class="badge badge-info">Net Profit: ${s(a.netOperatingProfitPaise)}</span>
        </div>
        <div class="kpi-value" style="color:var(--color-brand);">${s(a.totalServiceContributionPaise)}</div>
        <div class="kpi-sub">After expenses entered in Accounts, plus commissions</div>
      </div>
    </div>

    <!-- Unified 8-Metric Operational & Balance Strip (Uncluttered) -->
    <div class="metric-strip">
      <div class="metric-strip-item">
        <div class="metric-strip-label">Cash in Hand (Drawer)</div>
        <div class="metric-strip-val" style="color:var(--color-success);">${s(J)}</div>
        <div class="metric-strip-sub">Physical counter balance</div>
      </div>
      <div class="metric-strip-item">
        <div class="metric-strip-label">Bank, UPI & Wallets</div>
        <div class="metric-strip-val">${s(X+q+_)}</div>
        <div class="metric-strip-sub">UPI: ${s(q)} • Wallet: ${s(_)}</div>
      </div>
      <div class="metric-strip-item">
        <div class="metric-strip-label">Pending Customer Dues</div>
        <div class="metric-strip-val" style="color:${a.pendingCustomerDuesPaise>0?"var(--color-danger)":"var(--color-text)"};">${s(a.pendingCustomerDuesPaise)}</div>
        <div class="metric-strip-sub">Advances Held: ${s(a.customerAdvancesPaise)}${a.pendingCustomerDuesPaise>0?' · <button type="button" class="btn btn-xs btn-outline" id="dash-open-dues">See dues</button>':""}</div>
      </div>
      <div class="metric-strip-item">
        <div class="metric-strip-label">Commissions Earned</div>
        <div class="metric-strip-val">${s(a.commissionEarnedTotalPaise)}</div>
        <div class="metric-strip-sub">Recvd: ${s(a.commissionReceivedTotalPaise)} • Due: ${s(a.commissionPendingTotalPaise)}</div>
      </div>
      <div class="metric-strip-item">
        <div class="metric-strip-label">Total Expenses</div>
        <div class="metric-strip-val">${s(a.totalExpensesPaise)}</div>
        <div class="metric-strip-sub">Purchases: ${s(a.directCostsTotalPaise)} • Other expenses: ${s(a.commonOperatingExpensesPaise)}</div>
      </div>
      <div class="metric-strip-item">
        <div class="metric-strip-label">Applications Tracker</div>
        <div class="metric-strip-val">${a.pendingApplications} Pending</div>
        <div class="metric-strip-sub">${a.completedApplications} Completed / Approved</div>
      </div>
      <div class="metric-strip-item">
        <div class="metric-strip-label">Registered Customers</div>
        <div class="metric-strip-val">${a.totalCustomers} Citizens</div>
        <div class="metric-strip-sub">+${a.newCustomersInPeriod} New • Refunds Due: ${s(a.pendingRefundsPaise)}</div>
      </div>
      <div class="metric-strip-item">
        <div class="metric-strip-label">Print Volume</div>
        <div class="metric-strip-val">${a.totalPagesPrinted} Pages</div>
        <div class="metric-strip-sub">Printing services billed in period</div>
      </div>
    </div>

    <!-- Analytics Charts Grid -->
    <div class="grid-2">
      <div class="card">
        <div class="card-header">
          <div class="card-title">Service-Wise True Contribution (INR)</div>
        </div>
        <div class="chart-box"><canvas id="chart-service-profit"></canvas></div>
      </div>
      <div class="card">
        <div class="card-header">
          <div class="card-title">Payment Mode Breakdown</div>
        </div>
        <div class="chart-box"><canvas id="chart-payment-modes"></canvas></div>
      </div>
      <div class="card">
        <div class="card-header">
          <div class="card-title">Daily Billing Trend</div>
        </div>
        <div class="chart-box"><canvas id="chart-daily-trend"></canvas></div>
      </div>
      <div class="card">
        <div class="card-header">
          <div class="card-title">Application Pipeline Status</div>
        </div>
        <div class="chart-box"><canvas id="chart-app-status"></canvas></div>
      </div>
    </div>

    <!-- Service-Wise True Profit Intelligence Table -->
    <div class="card">
      <div class="card-header">
        <div>
          <div class="card-title">Service-Wise Profitability Breakdown</div>
          <small style="color:var(--color-text-muted);">Automatically separates Government Challan fees from your Centre's actual earnings</small>
        </div>
        <button class="btn btn-sm btn-outline" id="dash-go-reports">Full Profit BI Reports →</button>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Service Name</th>
              <th class="num">Qty</th>
              <th class="num">Gross Billed</th>
              <th class="num">Govt / 3rd Party</th>
              <th class="num">Service Revenue</th>
              <th class="num">Linked expenses</th>
              <th class="num">Comm. Earned</th>
              <th class="num">Contribution</th>
              <th class="num">Alloc. OpEx</th>
              <th class="num">Est. Net Profit</th>
            </tr>
          </thead>
          <tbody>
            ${C.rankings.mostProfitableServices.length===0?'<tr><td colspan="10" style="text-align:center; padding:24px; color:var(--color-text-muted);">No service transactions recorded in this period. Click <strong>+ New Counter Invoice</strong> or <strong>Load Sample Data</strong> above to get started.</td></tr>':C.rankings.mostProfitableServices.map(t=>`
                  <tr>
                    <td>
                      <strong style="color:var(--color-text);">${d(t.serviceName)}</strong><br>
                      <small style="color:var(--color-text-muted);">${d(t.category)}</small>
                    </td>
                    <td class="num">${t.qtyCount}</td>
                    <td class="num">${s(t.customerCollectionPaise)}</td>
                    <td class="num" style="color:var(--color-text-muted);">${s(t.govtFeePaise+t.thirdPartyPaise)}</td>
                    <td class="num">${s(t.serviceChargePaise)}</td>
                    <td class="num" style="color:var(--color-danger);">${s(t.directCostPaise)}</td>
                    <td class="num" style="color:var(--color-brand);">${s(t.commissionEarnedPaise)}</td>
                    <td class="num"><strong>${s(t.serviceContributionPaise)}</strong></td>
                    <td class="num" style="color:var(--color-text-muted);">${s(t.allocatedOpExPaise)}</td>
                    <td class="num" style="color:${t.netOperatingProfitPaise>=0?"var(--color-success)":"var(--color-danger)"}; font-weight:700;">
                      ${s(t.netOperatingProfitPaise)}
                    </td>
                  </tr>`).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `,e.querySelectorAll("[data-dash-go]").forEach(t=>t.addEventListener("click",()=>r(t.getAttribute("data-dash-go")))),e.querySelectorAll("[data-upgrade-go]").forEach(t=>t.addEventListener("click",()=>r("account"))),e.querySelectorAll("[data-upgrade-hide]").forEach(t=>t.addEventListener("click",async()=>{const{hideUpgradeHint:n}=await import("../core/upgradehints.js");await n(),t.closest(".upgrade-hint")?.remove()})),import("./connect-hl.js").then(t=>t.renderConnectHighlights(e.querySelector("#dash-connect-hl"))).catch(()=>{}),e.querySelector("#dash-day-summary-btn")?.addEventListener("click",()=>import("./daysummary-ui.js").then(t=>t.openDaySummary())),e.querySelectorAll("[data-dash-stock]").forEach(t=>t.addEventListener("click",()=>r("inventory",t.getAttribute("data-dash-stock")||void 0))),e.querySelector("#dash-new-bill-btn")?.addEventListener("click",()=>r("billing")),e.querySelector("#dash-open-dues")?.addEventListener("click",async()=>{(await import("./customers.js")).showDuesNext(),r("customers")}),dt().catch(()=>{}),import("./opportunities.js").then(t=>t.dashboardCard(e.querySelector("#dash-svc"),r)).catch(()=>{}),import("../core/auth.js").then(({canAccess:t})=>{t("backup")&&import("./backupstatus-ui.js").then(n=>n.renderBackupStatusCard(e.querySelector("#dash-backup"),r)).catch(n=>console.warn("backup card",n))}),e.querySelector("#wn-hide")?.addEventListener("click",()=>{try{localStorage.setItem(I(),W)}catch{}$(e,r)}),e.querySelector("#wn-show")?.addEventListener("click",()=>{try{localStorage.removeItem(I())}catch{}$(e,r)}),e.querySelector("#wn-notes")?.addEventListener("click",async()=>{await r("help");const{renderHelpModule:t}=await import("./help.js");t(document.getElementById("workspace-content"),{docId:"release",lang:P()}).catch(()=>{})}),e.querySelector("#dash-counter-close-btn")?.addEventListener("click",()=>r("accounts")),e.querySelector("#dash-workbench-btn")?.addEventListener("click",()=>r("studio")),e.querySelector("#dash-go-reports")?.addEventListener("click",()=>r("reports")),e.querySelector("#dash-load-demo-btn")?.addEventListener("click",async()=>{await rt(),await $(e,r)}),e.querySelectorAll("#dash-period-tabs .pill-tab").forEach(t=>{t.addEventListener("click",()=>{x=t.getAttribute("data-preset"),$(e,r)})}),e.querySelector("#dash-apply-custom")?.addEventListener("click",()=>{j=e.querySelector("#dash-date-from")?.value||"",K=e.querySelector("#dash-date-to")?.value||"",$(e,r)});const B=C.rankings.mostProfitableServices.slice(0,6);L(e.querySelector("#chart-service-profit"),{type:"bar",labels:B.map(t=>t.serviceName.slice(0,14)),values:B.map(t=>k(t.serviceContributionPaise))});const p=new Map;N.filter(t=>t.status!=="CANCELLED"&&V(t.date,o,l)).forEach(t=>{if(Array.isArray(t.paymentSplits)&&t.paymentSplits.length>1){const w=t.paymentSplits.reduce((h,A)=>h+Number(A.amountPaise||0),0);t.paymentSplits.forEach(h=>p.set(h.mode,(p.get(h.mode)||0)+k(h.amountPaise)));const v=Number(t.grandTotalPaise||0)-w;v>0&&p.set("CREDIT",(p.get("CREDIT")||0)+k(v));return}const n=t.paymentMode||"CASH";p.set(n,(p.get(n)||0)+k(t.grandTotalPaise))}),L(e.querySelector("#chart-payment-modes"),{type:"doughnut",labels:Array.from(p.keys()),values:Array.from(p.values())});const S=new Map;N.filter(t=>t.status!=="CANCELLED"&&V(t.date,o,l)).forEach(t=>{S.set(t.date,(S.get(t.date)||0)+k(t.grandTotalPaise))});const O=Array.from(S.keys()).sort();L(e.querySelector("#chart-daily-trend"),{type:"line",labels:O.map(t=>t.slice(5)),values:O.map(t=>S.get(t))});const E=new Map;Y.forEach(t=>{const n=t.status||"New";E.set(n,(E.get(n)||0)+1)}),L(e.querySelector("#chart-app-status"),{type:"doughnut",labels:Array.from(E.keys()),values:Array.from(E.values())})}export{$ as renderDashboardModule};
