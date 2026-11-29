import{localScriptFields as H,wireLocalScript as J,micButton as O}from"./localscript.js";import{getAllRecords as R,getRecord as K,putRecord as Q}from"../core/db.js";import{saveCustomerRecord as Z,getCustomer360Profile as X,recordCustomerLedgerPayment as Y}from"../core/accounting.js";import{restoreScopeDraft as ee,clearScopeDraft as te}from"../core/autosave.js";import{uid as se,todayISO as N,formatINR as b,formatDate as I,toPaise as ae,esc as s,buildWhatsAppURL as B,exportToCSV as le,exportToExcel as ie,generateSimplePDFBlob as oe,downloadFile as re}from"../core/utils.js";import{formatWhatsAppTemplate as _,getLang as F}from"../core/i18n.js";import{validUpiId as de,upiLine as ne}from"../core/upi.js";let q="",D=null,k=null,g=!1;function he(){g=!0,D=null}async function y(a,n,m=null){const r=m==="directory";r&&(m=null),m&&(D=m);const[p,x,w,i]=await Promise.all([R("customers"),R("bills"),R("payments"),K("settings","CENTRE_CONFIG")]),o=p.map(e=>{const c=x.filter(d=>d.customerId===e.id&&d.status!=="CANCELLED"),$=w.filter(d=>d.customerId===e.id),A=c.reduce((d,C)=>d+(C.grandTotalPaise||0),0),T=c.reduce((d,C)=>d+(C.duePaise||0),0),U=$.filter(d=>d.type==="ADVANCE").reduce((d,C)=>d+(C.amountPaise||0),0),V=$.filter(d=>d.type==="ADVANCE_ADJUST").reduce((d,C)=>d+(C.amountPaise||0),0),W=Math.max(0,U-V),j=$.filter(d=>d.type==="PENDING_REFUND").reduce((d,C)=>d+(C.amountPaise||0),0),z=c.length?c[c.length-1].date:e.registrationDate,G=c.filter(d=>(d.duePaise||0)>0).map(d=>String(d.date||"")).sort()[0]||"";return{...e,visits:c.length,totalSpentPaise:A,duePaise:T,advancePaise:W,pendingRefundPaise:j,lastVisit:z,oldestDue:G}}),v=q.trim().toLowerCase(),h=o.filter(e=>(!g||e.duePaise>0)&&(!v||e.name.toLowerCase().includes(v)||String(e.mobile||"").includes(v)||String(e.id||"").toLowerCase().includes(v)));g&&h.sort((e,c)=>c.duePaise-e.duePaise);const L=o.reduce((e,c)=>e+Math.max(0,c.duePaise),0),t=o.filter(e=>e.duePaise>0).length,u=e=>e?Math.max(0,Math.round((Date.parse(N())-Date.parse(e))/864e5)):0,f=e=>{const c=_(F(),"due_reminder",{customerName:e.name,centreName:i?.centreName||"VLE360 Centre",dueAmount:b(e.duePaise)},i?.whatsappTemplates),$=i?.upiId&&i?.upiOnBills!==!1&&de(i.upiId)?`

${ne(F(),b(e.duePaise),i.upiId)}`:"";return B(e.mobile,c+$)},l=k?p.find(e=>e.id===k):null,P=D?await X(D):null;a.innerHTML=`
    <div class="module-header">
      <div class="module-title-group">
        <h1>${r?"Customer Directory":"Customer CRM & 360° Unified Ledger"}</h1>
        <p>${r?"One customer list shared by billing, Job Tracking, appointments, complaints and website requests — VLE Operations":"Central citizen intelligence connecting visits, multi-service bills, dues, advances, studio jobs & applications"}</p>
      </div>
      <div class="module-actions">
        <button class="btn btn-outline" id="cust-dup-review">Review possible duplicates</button>
        <button class="btn btn-outline" id="cust-export-csv">Export CSV</button>
        <button class="btn btn-outline" id="cust-export-xls">Export Excel</button>
        <button class="btn btn-teal" id="cust-new-bill-shortcut">Go to Counter Billing</button>
      </div>
    </div>

    <div class="grid-sidebar-right">
      <!-- Left Column: Customer Directory or Customer 360° View -->
      <div>
        ${P?ce(P,i):`
          <div class="card">
            <div class="card-header">
              <div class="card-title">${g?`Dues — customers who owe money (${h.length})`:`Registered Citizens & Customers (${h.length})`}</div>
              <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
                <button type="button" class="btn btn-sm ${g?"btn-primary":"btn-outline"}" id="cust-dues-toggle" aria-pressed="${g}">Dues: <span data-no-i18n>${b(L)}</span> (${t})</button>
                <input type="search" class="form-control" id="cust-search-input" placeholder="Search by Name, 10-digit Mobile or ID..." value="${s(q)}" style="max-width:290px;">
              </div>
            </div>
            ${g?`<div class="form-hint" style="margin:0 0 8px;">Largest dues first. “WhatsApp” opens a ready reminder${i?.upiId?" with your UPI ID":""}; you check and press Send. Record the payment in the customer's 360° Ledger when it arrives.</div>`:""}
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Customer ID & Name</th>
                    <th>Mobile</th>
                    <th>Category / Location</th>
                    <th class="num">Total Spend</th>
                    <th class="num">Pending Due</th>
                    <th class="num">Advance</th>
                    <th>${g?"Oldest unpaid bill":"Last Visit"}</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  ${h.length===0?'<tr><td colspan="8" style="text-align:center; padding:20px; color:var(--color-text-muted);">No matching customers found. Register a customer using the form on the right.</td></tr>':h.map(e=>`
                        <tr>
                          <td>
                            <strong>${s(e.name)}</strong>${e.mergedInto?` <span class="badge badge-neutral" title="Merged duplicate">merged into ${s(e.mergedInto)}</span>`:""}<br>
                            <small style="color:var(--color-text-muted); font-family:var(--font-mono);">${s(e.id)}</small>
                          </td>
                          <td><strong>${s(e.mobile)}</strong></td>
                          <td>${s(e.category)}<br><small style="color:var(--color-text-muted);">${s(e.district||e.state)}</small></td>
                          <td class="num">${b(e.totalSpentPaise)}</td>
                          <td class="num">
                            ${e.duePaise>0?`<span class="badge badge-danger">${b(e.duePaise)}</span>`:'<span class="badge badge-success">₹0.00</span>'}
                          </td>
                          <td class="num">
                            ${e.advancePaise>0?`<span class="badge badge-info">${b(e.advancePaise)}</span>`:"—"}
                          </td>
                          <td>${g?`${s(I(e.oldestDue))}<br><small style="color:var(--color-text-muted);">${u(e.oldestDue)} days</small>`:s(I(e.lastVisit))}</td>
                          <td>
                            <div style="display:flex; gap:4px; flex-wrap:wrap;">
                              <button class="btn btn-xs btn-teal" data-open-360="${s(e.id)}">360° Ledger</button>
                              <button class="btn btn-xs btn-outline" data-edit-cust="${s(e.id)}">Edit</button>
                              <button class="btn btn-xs btn-gold" data-bill-cust="${s(e.id)}">Bill</button>
                              ${g&&e.mobile?`<a class="btn btn-xs btn-success" href="${s(f(e))}" target="_blank" rel="noopener">WhatsApp</a>`:""}
                            </div>
                          </td>
                        </tr>`).join("")}
                </tbody>
              </table>
            </div>
          </div>
        `}
      </div>

      <!-- Right Column: Add / Edit Customer Form (with Autosave & Duplicate Mobile Check) -->
      <div>
        <div class="card" data-autosave-scope="customer_form">
          <div class="card-header">
            <div class="card-title">${l?`Edit Customer (${s(l.id)})`:"Register New Customer"}</div>
            ${l?'<button class="btn btn-xs btn-outline" id="cust-cancel-edit">Cancel</button>':""}
          </div>
          <div id="cust-form-feedback"></div>
          <form id="customer-entry-form" class="form-grid" style="grid-template-columns:1fr;">
            <input type="hidden" name="id" value="${s(l?.id||"")}">
            <div class="form-group">
              <label class="form-label">Full Name <span class="req">*</span></label>
              <div class="ls-row"><input type="text" class="form-control" name="name" id="cust-name" required placeholder="e.g. Rajesh Kumar Nair" value="${s(l?.name||"")}">${O("cust-name")}</div>
            </div>
            <div class="grid-2" style="gap:10px;">
              <div class="form-group">
                <label class="form-label">Mobile Number <span class="req">*</span></label>
                <input type="tel" class="form-control" name="mobile" id="cust-mobile" maxlength="10" required placeholder="10-digit mobile" value="${s(l?.mobile||"")}">
              </div>
              <div class="form-group">
                <label class="form-label">Alternate Mobile</label>
                <input type="tel" class="form-control" name="altMobile" maxlength="10" placeholder="Optional" value="${s(l?.altMobile||"")}">
              </div>
            </div>
            <div class="grid-2" style="gap:10px;">
              <div class="form-group">
                <label class="form-label">Customer Category</label>
                <select class="form-control" name="category">
                  ${["General Citizen","Regular Citizen","Farmer / Agri","Student","Business / MSME","Senior Citizen","BPL / Priority"].map(e=>`<option value="${e}" ${l?.category===e?"selected":""}>${e}</option>`).join("")}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Email Address</label>
                <input type="email" class="form-control" name="email" placeholder="citizen@example.in" value="${s(l?.email||"")}">
              </div>
              <div class="form-group">
                <label class="form-label">GSTIN (optional, for business customers)</label>
                <input type="text" class="form-control" name="gstin" maxlength="15" autocomplete="off" spellcheck="false" style="text-transform:uppercase;" placeholder="e.g. 32ABCDE1234F1Z5" value="${s(l?.gstin||"")}">
                <div class="form-hint">Printed on tax invoices so the customer can claim input tax credit.</div>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Street / Ward / Village Address</label>
              <div class="ls-row"><input type="text" class="form-control" name="address" id="cust-address" placeholder="House No., Ward, Post Office" value="${s(l?.address||"")}">${O("cust-address")}</div>
            </div>
            ${H(l||{},(l?.state||i?.state||"Kerala")==="Kerala"?"ml":"hi")}
            <div class="grid-3" style="gap:8px;">
              <div class="form-group">
                <label class="form-label">District</label>
                <input type="text" class="form-control" name="district" value="${s(l?.district||i?.district||"")}">
              </div>
              <div class="form-group">
                <label class="form-label">State</label>
                <input type="text" class="form-control" name="state" value="${s(l?.state||i?.state||"Kerala")}">
              </div>
              <div class="form-group">
                <label class="form-label">PIN Code</label>
                <input type="text" class="form-control" name="pinCode" maxlength="6" value="${s(l?.pinCode||i?.pinCode||"")}">
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Operator Notes & Document Retention Note</label>
              <textarea class="form-control" name="notes" rows="2" placeholder="Important citizen preferences (never store Aadhaar OTP/PIN here)">${s(l?.notes||"")}</textarea>
            </div>
            <div class="grid-2" style="gap:10px;">
              <div class="form-group">
                <label class="form-label" for="cust-family">Family of (head's mobile or customer ID)</label>
                <input type="text" class="form-control" name="familyOf" id="cust-family" maxlength="40" placeholder="Leave empty for the head of the family" value="${s(l?.familyId&&l.familyId!==l.id?l.familyId:"")}">
                <div class="form-hint">A family member may use the head's mobile number.</div>
              </div>
              <div class="form-group">
                <label class="form-label" for="cust-relation">Relation to the head</label>
                <select class="form-control" name="relation" id="cust-relation">${["","Spouse","Son","Daughter","Father","Mother","Brother","Sister","Grandchild","Other"].map(e=>`<option value="${e}" ${l?.relation===e?"selected":""}>${e||"—"}</option>`).join("")}</select>
              </div>
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%;">
              ${l?"Update Customer Record":"Save Customer & Open 360° Profile"}
            </button>
          </form>
        </div>
      </div>
    </div>
  `;const E=a.querySelector('[data-autosave-scope="customer_form"]');!l&&E&&await ee("customer_form",E),J(a,{name:()=>a.querySelector("#cust-name")?.value,address:()=>a.querySelector("#cust-address")?.value});const M=a.querySelector("#cust-mobile"),S=a.querySelector("#cust-form-feedback");M?.addEventListener("input",()=>{const e=M.value.replace(/\D/g,"").slice(-10);if(e.length===10){const c=p.find($=>$.mobile===e&&$.id!==k);c&&S?(S.innerHTML=`
          <div class="callout warning">
            <div>
              <strong>Existing Customer Found:</strong> ${s(c.name)} (${s(c.id)}) already uses ${s(e)}.
            </div>
            <button type="button" class="btn btn-xs btn-teal" id="jump-existing-cust">Open 360°</button>
          </div>`,S.querySelector("#jump-existing-cust")?.addEventListener("click",()=>{D=c.id,y(a,n)})):S&&(S.innerHTML="")}}),a.querySelector("#cust-dues-toggle")?.addEventListener("click",()=>{g=!g,y(a,n)}),a.querySelector("#cust-search-input")?.addEventListener("input",e=>{q=e.target.value,y(a,n)}),a.querySelector("#customer-entry-form")?.addEventListener("submit",async e=>{e.preventDefault();const c=new FormData(e.target),$=Object.fromEntries(c.entries());try{const A=await Z($,!!k);await te("customer_form"),k=null,D=A.id,await y(a,n)}catch(A){S&&(S.innerHTML=`<div class="callout danger"><span>${s(A.message)}</span></div>`)}}),a.querySelector("#cust-cancel-edit")?.addEventListener("click",()=>{k=null,y(a,n)}),a.querySelectorAll("[data-open-360]").forEach(e=>{e.addEventListener("click",()=>{D=e.getAttribute("data-open-360"),y(a,n)})}),a.querySelectorAll("[data-edit-cust]").forEach(e=>{e.addEventListener("click",()=>{k=e.getAttribute("data-edit-cust"),y(a,n)})}),a.querySelectorAll("[data-bill-cust]").forEach(e=>{e.addEventListener("click",()=>{const c=e.getAttribute("data-bill-cust");sessionStorage.setItem("vlebook_preselect_customer",c),n("billing")})}),a.querySelector("#cust-new-bill-shortcut")?.addEventListener("click",()=>n("billing")),a.querySelector("#cust-dup-review")?.addEventListener("click",async()=>{const{openDuplicateReview:e}=await import("./ops-customers.js");e(()=>y(a,n,r?"directory":null))}),a.querySelector("#cust-export-csv")?.addEventListener("click",()=>{le(["Customer ID","Name","Mobile","Category","District","State","Total Spend INR","Pending Due INR","Advance INR"],o.map(e=>[e.id,e.name,e.mobile,e.category,e.district,e.state,(e.totalSpentPaise/100).toFixed(2),(e.duePaise/100).toFixed(2),(e.advancePaise/100).toFixed(2)]),`VLEBook_Customers_${N()}.csv`)}),a.querySelector("#cust-export-xls")?.addEventListener("click",()=>{ie("Customers",["Customer ID","Name","Mobile","Category","District","State","Total Spend INR","Pending Due INR","Advance INR"],o.map(e=>[e.id,e.name,e.mobile,e.category,e.district,e.state,e.totalSpentPaise/100,e.duePaise/100,e.advancePaise/100]),`VLEBook_Customers_${N()}.xls`)}),P&&ue(a,P,i,n)}function ce(a,n){const{customer:m,metrics:r,frequentServices:p,bills:x,timeline:w,applications:i=[],family:o=[]}=a,v=[];(x||[]).filter(t=>t.status!=="CANCELLED").forEach(t=>(t.items||[]).filter(u=>u.kind!=="PRODUCT").forEach(u=>{const f=i.find(l=>l.billId===t.id&&(l.lineId?l.lineId===u.id:l.serviceId===u.serviceId));v.push({date:t.date,service:u.serviceName,invoiceNo:t.invoiceNo,refs:f?{...u,appRefNo:f.appRefNo||u.appRefNo,ackNo:f.ackNo||u.ackNo,trackNo:f.trackNo||u.trackNo}:u,status:f?.status||"",target:f?`app:${f.id}`:`line:${t.id}:${u.id}`})})),i.filter(t=>!t.billId).forEach(t=>v.push({date:t.appDate,service:t.serviceName,invoiceNo:"",refs:t,status:t.status,target:`app:${t.id}`})),v.sort((t,u)=>String(u.date||"").localeCompare(String(t.date||"")));const h=_(F(),r.outstandingDuePaise>0?"due_reminder":"followup",{customerName:m.name,centreName:n?.centreName||"VLE360 Centre",dueAmount:b(r.outstandingDuePaise)},n?.whatsappTemplates),L=B(m.mobile,h);return`
    <div class="card">
      <div class="card-header">
        <div>
          <button class="btn btn-xs btn-outline" id="cust-back-dir" style="margin-bottom:6px;">← Back to Customer Directory</button>
          <div class="card-title">Customer 360° Intelligence: ${s(m.name)} <span class="badge badge-info">${s(m.id)}</span></div>
          <small style="color:var(--color-text-muted);">${s(m.mobile)} | ${s(m.address||"")} ${s(m.district||"")}, ${s(m.state||"")} | Category: ${s(m.category)}</small>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button class="btn btn-sm btn-gold" id="c360-bill-btn">New Bill for Customer</button>
          <button class="btn btn-sm btn-teal" id="c360-workbench-btn">Open in Document Workbench</button>
          <button class="btn btn-sm btn-outline" id="c360-statement-pdf">Download Statement PDF</button>
          <a href="${s(L)}" target="_blank" rel="noopener" class="btn btn-sm btn-success">WhatsApp</a>
          <button class="btn btn-sm btn-outline" id="c360-reminder-btn" title="Remind this customer before a document or policy expires">+ Expiry reminder</button>
        </div>
      </div>

      ${o.length?`<div class="callout info" style="margin:6px 0 10px;"><div><strong>Family${m.relation?` (${s(m.relation)})`:""}:</strong> ${o.map(t=>`<button type="button" class="btn btn-xs btn-outline" data-open-360="${s(t.id)}"><span data-no-i18n>${s(t.name)}</span>${t.relation?` · ${s(t.relation)}`:""}${t.duePaise>0?` · <b>due ${b(t.duePaise)}</b>`:""}${t.openApps?` · ${t.openApps} open`:""}</button>`).join(" ")}</div></div>`:""}
            <!-- 360° Metrics Strip -->
      <div class="grid-kpi" style="grid-template-columns: repeat(auto-fill, minmax(155px, 1fr));">
        <div class="kpi-card navy">
          <div class="kpi-label">Total Business</div>
          <div class="kpi-value">${b(r.totalBilledPaise)}</div>
          <div class="kpi-sub">${r.totalVisits} Total Visits</div>
        </div>
        <div class="kpi-card success">
          <div class="kpi-label">Total Payments</div>
          <div class="kpi-value">${b(r.totalReceiptsPaise)}</div>
          <div class="kpi-sub">Last Visit: ${s(I(r.lastVisitDate))}</div>
        </div>
        <div class="kpi-card danger">
          <div class="kpi-label">Outstanding Due</div>
          <div class="kpi-value">${b(r.outstandingDuePaise)}</div>
          <div class="kpi-sub">Across unpaid/partial bills</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Advance Balance</div>
          <div class="kpi-value">${b(r.availableAdvancePaise)}</div>
          <div class="kpi-sub">Pending Refund: ${b(r.pendingRefundPaise)}</div>
        </div>
        <div class="kpi-card gold">
          <div class="kpi-label">Connected Jobs</div>
          <div class="kpi-value">${r.totalApplications} Apps</div>
          <div class="kpi-sub">${r.totalWorkbenchJobs} Studio Jobs</div>
        </div>
      </div>

      <!-- Quick Ledger Entry & Follow-up Bar -->
      <div class="grid-2" style="margin-bottom:16px;">
        <form id="c360-ledger-form" class="card" style="margin-bottom:0; background:var(--color-surface-alt);">
          <div class="card-title" style="margin-bottom:10px; font-size:13.5px;">Record Customer Receipt / Advance / Refund</div>
          <div class="grid-2" style="gap:8px;">
            <div class="form-group">
              <label class="form-label">Entry Type</label>
              <select class="form-control" name="type" id="c360-pay-type">
                <option value="RECEIPT">Receive Pending Due</option>
                <option value="ADVANCE">Receive Customer Advance</option>
                <option value="REFUND">Pay Customer Refund</option>
                <option value="PENDING_REFUND">Log Pending Refund</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Link to Invoice (Optional)</label>
              <select class="form-control" name="billId">
                <option value="">— General Ledger —</option>
                ${x.filter(t=>t.duePaise>0).map(t=>`<option value="${s(t.id)}">${s(t.invoiceNo)} (Due: ${b(t.duePaise)})</option>`).join("")}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Amount (₹) <span class="req">*</span></label>
              <input type="number" step="0.01" min="1" class="form-control" name="amount" required value="${r.outstandingDuePaise>0?(r.outstandingDuePaise/100).toFixed(2):""}">
            </div>
            <div class="form-group">
              <label class="form-label">Payment Mode</label>
              <select class="form-control" name="mode">
                <option value="CASH">Cash</option>
                <option value="UPI">UPI</option>
                <option value="BANK">Bank Transfer</option>
                <option value="WALLET">Wallet</option>
              </select>
            </div>
          </div>
          <div class="form-group" style="margin-top:8px;">
            <input type="text" class="form-control" name="notes" placeholder="Receipt remark / transaction reference">
          </div>
          <button type="submit" class="btn btn-sm btn-teal" style="margin-top:8px;">Post to Unified Ledger</button>
        </form>

        <form id="c360-followup-form" class="card" style="margin-bottom:0; background:var(--color-surface-alt);">
          <div class="card-title" style="margin-bottom:10px; font-size:13.5px;">Log Follow-Up, Reminder or Complaint</div>
          <div class="grid-2" style="gap:8px;">
            <div class="form-group">
              <label class="form-label">Record Type</label>
              <select class="form-control" name="type">
                <option value="FOLLOWUP">Follow-Up Reminder</option>
                <option value="COMPLAINT">Service Complaint</option>
                <option value="NOTE">Customer Note</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Due / Follow-Up Date</label>
              <input type="date" class="form-control" name="dueDate" value="${N()}">
            </div>
          </div>
          <div class="form-group" style="margin-top:8px;">
            <label class="form-label">Summary <span class="req">*</span></label>
            <input type="text" class="form-control" name="summary" required placeholder="e.g. Call customer when Income Certificate is approved">
          </div>
          <button type="submit" class="btn btn-sm btn-primary" style="margin-top:8px;">Add to Customer Timeline</button>
        </form>
      </div>

      <!-- Most Frequently Used Services -->
      <div style="margin-bottom:14px;">
        <strong style="font-size:12px; color:var(--color-text-muted); text-transform:uppercase;">Most Frequently Used Services:</strong>
        <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:6px;">
          ${p.length===0?'<span class="badge badge-neutral">No billed services yet</span>':p.map(t=>`<span class="badge badge-info">${s(t.name)} ×${t.count} (${b(t.totalPaise)})</span>`).join("")}
        </div>
      </div>

      <!-- Applications & reference numbers -->
      <div class="card-title" style="margin-bottom:8px;">Applications & reference numbers</div>
      <div class="table-wrap" style="margin-bottom:16px;">
        <table class="data-table">
          <thead><tr><th>Date</th><th>Service</th><th>Invoice</th><th>Application No.</th><th>Acknowledgement No.</th><th>Tracking No.</th><th>Status</th><th></th></tr></thead>
          <tbody>
            ${v.length?v.map(t=>`<tr><td>${s(I(t.date))}</td><td data-no-i18n>${s(t.service)}</td><td>${s(t.invoiceNo||"—")}</td>
                  <td style="font-family:var(--font-mono);">${s(/^REF-\d+$/.test(t.refs.appRefNo||"")?"":t.refs.appRefNo||"")||"—"}</td>
                  <td style="font-family:var(--font-mono);">${s(t.refs.ackNo||"")||"—"}</td>
                  <td style="font-family:var(--font-mono);">${s(t.refs.trackNo||"")||"—"}</td>
                  <td>${t.status?`<span class="badge badge-info">${s(t.status)}</span>`:"—"}</td>
                  <td><button class="btn btn-xs btn-outline" data-c360-refs="${s(t.target)}">Edit numbers</button></td></tr>`).join(""):'<tr><td colspan="8" style="text-align:center; padding:12px;">No services or applications yet.</td></tr>'}
          </tbody>
        </table>
      </div>

      <!-- Chronological 360° Activity & Ledger Timeline -->
      <div class="card-title" style="margin-bottom:8px;">Chronological 360° Activity & Unified Financial Statement</div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Type</th>
              <th>Activity / Particulars</th>
              <th class="num">Billed / Debit</th>
              <th class="num">Paid / Credit</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${w.length===0?'<tr><td colspan="6" style="text-align:center; padding:16px;">No activities recorded for this customer yet.</td></tr>':w.map(t=>`
                  <tr>
                    <td>${s(I(t.date))}</td>
                    <td><span class="badge badge-neutral">${s(t.kind)}</span></td>
                    <td>
                      <strong>${s(t.title)}</strong><br>
                      <small style="color:var(--color-text-muted);">${s(t.subtitle)}</small>
                    </td>
                    <td class="num">${t.debitPaise>0?b(t.debitPaise):"—"}</td>
                    <td class="num" style="color:var(--color-success);">${t.creditPaise>0?b(t.creditPaise):"—"}</td>
                    <td><span class="badge ${t.status==="PAID"||t.status==="Completed"||t.status==="COMPLETED"?"badge-success":"badge-warning"}">${s(t.status)}</span></td>
                  </tr>`).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `}function ue(a,n,m,r){a.querySelector("#c360-reminder-btn")?.addEventListener("click",async()=>{const{addReminderFor:i}=await import("./reminders.js");i({customerId:n.customer.id,customerName:n.customer.name,mobile:n.customer.mobile})}),a.querySelectorAll("[data-c360-refs]").forEach(i=>i.addEventListener("click",async()=>{const[o,v,h]=i.getAttribute("data-c360-refs").split(":"),{editReferenceNumbers:L}=await import("./pending-work.js");let t,u={},f="";if(o==="app"){const l=(n.applications||[]).find(P=>P.id===v);t={appId:v},u=l||{},f=`${l?.serviceName||""}${l?.invoiceNo?` — Invoice ${l.invoiceNo}`:""}`}else{const l=(n.bills||[]).find(E=>E.id===v),P=(l?.items||[]).find(E=>E.id===h)||{};t={billId:v,lineId:h},u=P,f=`${P.serviceName||""} — Invoice ${l?.invoiceNo||""}`}await L(t,u,f)&&y(a,r,n.customer.id)}));const{customer:p,metrics:x,timeline:w}=n;a.querySelector("#cust-back-dir")?.addEventListener("click",()=>{D=null,y(a,r)}),a.querySelector("#c360-bill-btn")?.addEventListener("click",()=>{sessionStorage.setItem("vlebook_preselect_customer",p.id),r("billing")}),a.querySelector("#c360-workbench-btn")?.addEventListener("click",()=>{sessionStorage.setItem("vlebook_preselect_customer",p.id),r("studio")}),a.querySelector("#c360-ledger-form")?.addEventListener("submit",async i=>{i.preventDefault();const o=new FormData(i.target);await Y({customerId:p.id,customerName:p.name,billId:o.get("billId")||null,type:o.get("type"),amountPaise:ae(o.get("amount")),mode:o.get("mode"),notes:o.get("notes")}),await y(a,r)}),a.querySelector("#c360-followup-form")?.addEventListener("submit",async i=>{i.preventDefault();const o=new FormData(i.target);await Q("followups",{id:se("FLW"),date:N(),dueDate:o.get("dueDate")||N(),customerId:p.id,customerName:p.name,customerMobile:p.mobile,type:o.get("type")||"FOLLOWUP",status:"OPEN",summary:o.get("summary")}),await y(a,r)}),a.querySelector("#c360-statement-pdf")?.addEventListener("click",()=>{const i=oe(`${m?.centreName||"VLE360 Centre"} - Customer 360 Statement`,`Customer: ${p.name} (${p.id}) | Mobile: ${p.mobile} | Date: ${N()}`,["Date","Type","Particulars","Debit (Rs)","Credit (Rs)","Status"],w.map(o=>[o.date,o.kind,o.title.slice(0,28),(o.debitPaise/100).toFixed(2),(o.creditPaise/100).toFixed(2),o.status]),[`Total Billed: Rs.${(x.totalBilledPaise/100).toFixed(2)} | Total Paid: Rs.${(x.totalReceiptsPaise/100).toFixed(2)}`,`Outstanding Due: Rs.${(x.outstandingDuePaise/100).toFixed(2)} | Available Advance: Rs.${(x.availableAdvancePaise/100).toFixed(2)}`]);re(i,`Customer_Statement_${p.id}_${N()}.pdf`,"application/pdf")})}export{y as renderCustomersModule,he as showDuesNext};
