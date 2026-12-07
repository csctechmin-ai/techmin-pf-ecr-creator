import{localScriptFields as J,wireLocalScript as Q,micButton as B}from"./localscript.js";import{getAllRecords as F,getRecord as Z,putRecord as X}from"../core/db.js";import{saveCustomerRecord as Y,getCustomer360Profile as ee,recordCustomerLedgerPayment as q}from"../core/accounting.js";import{restoreScopeDraft as te,clearScopeDraft as se}from"../core/autosave.js";import{uid as ae,todayISO as N,formatINR as v,formatDate as A,toPaise as R,esc as s,buildWhatsAppURL as U,exportToCSV as le,exportToExcel as ie,generateSimplePDFBlob as oe,downloadFile as re}from"../core/utils.js";import{formatWhatsAppTemplate as _,getLang as O}from"../core/i18n.js";import{validUpiId as ne,upiLine as de}from"../core/upi.js";let M="",w=null,E=null,y=!1;function he(){y=!0,w=null}async function h(a,d,m=null){const r=m==="directory";r&&(m=null),m&&(w=m);const[b,x,k,o]=await Promise.all([F("customers"),F("bills"),F("payments"),Z("settings","CENTRE_CONFIG")]),l=b.map(e=>{const c=x.filter(n=>n.customerId===e.id&&n.status!=="CANCELLED"),$=k.filter(n=>n.customerId===e.id),I=c.reduce((n,S)=>n+(S.grandTotalPaise||0),0),V=c.reduce((n,S)=>n+(S.duePaise||0),0),j=$.filter(n=>n.type==="ADVANCE").reduce((n,S)=>n+(S.amountPaise||0),0),W=$.filter(n=>n.type==="ADVANCE_ADJUST").reduce((n,S)=>n+(S.amountPaise||0),0),z=Math.max(0,j-W),G=$.filter(n=>n.type==="PENDING_REFUND").reduce((n,S)=>n+(S.amountPaise||0),0),H=c.length?c[c.length-1].date:e.registrationDate,K=c.filter(n=>(n.duePaise||0)>0).map(n=>String(n.date||"")).sort()[0]||"";return{...e,visits:c.length,totalSpentPaise:I,duePaise:V,advancePaise:z,pendingRefundPaise:G,lastVisit:H,oldestDue:K}}),u=M.trim().toLowerCase(),f=l.filter(e=>(!y||e.duePaise>0)&&(!u||e.name.toLowerCase().includes(u)||String(e.mobile||"").includes(u)||String(e.id||"").toLowerCase().includes(u)));y&&f.sort((e,c)=>c.duePaise-e.duePaise);const P=l.reduce((e,c)=>e+Math.max(0,c.duePaise),0),t=l.filter(e=>e.duePaise>0).length,p=e=>e?Math.max(0,Math.round((Date.parse(N())-Date.parse(e))/864e5)):0,g=e=>{const c=_(O(),"due_reminder",{customerName:e.name,centreName:o?.centreName||"VLE360 Centre",dueAmount:v(e.duePaise)},o?.whatsappTemplates),$=o?.upiId&&o?.upiOnBills!==!1&&ne(o.upiId)?`

${de(O(),v(e.duePaise),o.upiId)}`:"";return U(e.mobile,c+$)},i=E?b.find(e=>e.id===E):null,C=w?await ee(w):null;a.innerHTML=`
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
        ${C?ce(C,o):`
          <div class="card">
            <div class="card-header">
              <div class="card-title">${y?`Dues — customers who owe money (${f.length})`:`Registered Citizens & Customers (${f.length})`}</div>
              <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
                <button type="button" class="btn btn-sm ${y?"btn-primary":"btn-outline"}" id="cust-dues-toggle" aria-pressed="${y}">Dues: <span data-no-i18n>${v(P)}</span> (${t})</button>
                <input type="search" class="form-control" id="cust-search-input" placeholder="Search by Name, 10-digit Mobile or ID..." value="${s(M)}" style="max-width:290px;">
              </div>
            </div>
            ${y?`<div class="form-hint" style="margin:0 0 8px;">Largest dues first. “WhatsApp” opens a ready reminder${o?.upiId?" with your UPI ID":""}; you check and press Send. Record the payment in the customer's 360° Ledger when it arrives.</div>`:""}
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
                    <th>${y?"Oldest unpaid bill":"Last Visit"}</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  ${f.length===0?'<tr><td colspan="8" style="text-align:center; padding:20px; color:var(--color-text-muted);">No matching customers found. Register a customer using the form on the right.</td></tr>':f.map(e=>`
                        <tr>
                          <td>
                            <strong>${s(e.name)}</strong>${e.mergedInto?` <span class="badge badge-neutral" title="Merged duplicate">merged into ${s(e.mergedInto)}</span>`:""}<br>
                            <small style="color:var(--color-text-muted); font-family:var(--font-mono);">${s(e.id)}</small>
                          </td>
                          <td><strong>${s(e.mobile)}</strong></td>
                          <td>${s(e.category)}<br><small style="color:var(--color-text-muted);">${s(e.district||e.state)}</small></td>
                          <td class="num">${v(e.totalSpentPaise)}</td>
                          <td class="num">
                            ${e.duePaise>0?`<span class="badge badge-danger">${v(e.duePaise)}</span>`:'<span class="badge badge-success">₹0.00</span>'}
                          </td>
                          <td class="num">
                            ${e.advancePaise>0?`<span class="badge badge-info">${v(e.advancePaise)}</span>`:"—"}
                          </td>
                          <td>${y?`${s(A(e.oldestDue))}<br><small style="color:var(--color-text-muted);">${p(e.oldestDue)} days</small>`:s(A(e.lastVisit))}</td>
                          <td>
                            <div style="display:flex; gap:4px; flex-wrap:wrap;">
                              <button class="btn btn-xs btn-teal" data-open-360="${s(e.id)}">360° Ledger</button>
                              <button class="btn btn-xs btn-outline" data-edit-cust="${s(e.id)}">Edit</button>
                              <button class="btn btn-xs btn-gold" data-bill-cust="${s(e.id)}">Bill</button>
                              ${y&&e.mobile?`<a class="btn btn-xs btn-success" href="${s(g(e))}" target="_blank" rel="noopener">WhatsApp</a>`:""}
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
            <div class="card-title">${i?`Edit Customer (${s(i.id)})`:"Register New Customer"}</div>
            ${i?'<button class="btn btn-xs btn-outline" id="cust-cancel-edit">Cancel</button>':""}
          </div>
          <div id="cust-form-feedback"></div>
          <div style="display:flex;justify-content:flex-end;margin-bottom:6px;"><button type="button" class="btn btn-xs btn-outline" id="cust-scanfill" title="Read a document photo on this computer and fill the form">📷 Scan to fill</button></div>
          <form id="customer-entry-form" class="form-grid" style="grid-template-columns:1fr;">
            <input type="hidden" name="id" value="${s(i?.id||"")}">
            <div class="form-group">
              <label class="form-label">Full Name <span class="req">*</span></label>
              <div class="ls-row"><input type="text" class="form-control" name="name" id="cust-name" required placeholder="e.g. Rajesh Kumar Nair" value="${s(i?.name||"")}">${B("cust-name")}</div>
            </div>
            <div class="grid-2" style="gap:10px;">
              <div class="form-group">
                <label class="form-label">Mobile Number <span class="req">*</span></label>
                <input type="tel" class="form-control" name="mobile" id="cust-mobile" maxlength="10" required placeholder="10-digit mobile" value="${s(i?.mobile||"")}">
              </div>
              <div class="form-group">
                <label class="form-label">Alternate Mobile</label>
                <input type="tel" class="form-control" name="altMobile" maxlength="10" placeholder="Optional" value="${s(i?.altMobile||"")}">
              </div>
            </div>
            <div class="grid-2" style="gap:10px;">
              <div class="form-group">
                <label class="form-label">Customer Category</label>
                <select class="form-control" name="category">
                  ${["General Citizen","Regular Citizen","Farmer / Agri","Student","Business / MSME","Senior Citizen","BPL / Priority"].map(e=>`<option value="${e}" ${i?.category===e?"selected":""}>${e}</option>`).join("")}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Email Address</label>
                <input type="email" class="form-control" name="email" placeholder="citizen@example.in" value="${s(i?.email||"")}">
              </div>
              <div class="form-group">
                <label class="form-label">GSTIN (optional, for business customers)</label>
                <input type="text" class="form-control" name="gstin" maxlength="15" autocomplete="off" spellcheck="false" style="text-transform:uppercase;" placeholder="e.g. 32ABCDE1234F1Z5" value="${s(i?.gstin||"")}">
                <div class="form-hint">Printed on tax invoices so the customer can claim input tax credit.</div>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Street / Ward / Village Address</label>
              <div class="ls-row"><input type="text" class="form-control" name="address" id="cust-address" placeholder="House No., Ward, Post Office" value="${s(i?.address||"")}">${B("cust-address")}</div>
            </div>
            ${J(i||{},(i?.state||o?.state||"Kerala")==="Kerala"?"ml":"hi")}
            <div class="grid-3" style="gap:8px;">
              <div class="form-group">
                <label class="form-label">District</label>
                <input type="text" class="form-control" name="district" value="${s(i?.district||o?.district||"")}">
              </div>
              <div class="form-group">
                <label class="form-label">State</label>
                <input type="text" class="form-control" name="state" value="${s(i?.state||o?.state||"Kerala")}">
              </div>
              <div class="form-group">
                <label class="form-label">PIN Code</label>
                <input type="text" class="form-control" name="pinCode" maxlength="6" value="${s(i?.pinCode||o?.pinCode||"")}">
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Operator Notes & Document Retention Note</label>
              <textarea class="form-control" name="notes" rows="2" placeholder="Important citizen preferences (never store Aadhaar OTP/PIN here)">${s(i?.notes||"")}</textarea>
            </div>
            <div class="grid-2" style="gap:10px;">
              <div class="form-group">
                <label class="form-label" for="cust-family">Family of (head's mobile or customer ID)</label>
                <input type="text" class="form-control" name="familyOf" id="cust-family" maxlength="40" placeholder="Leave empty for the head of the family" value="${s(i?.familyId&&i.familyId!==i.id?i.familyId:"")}">
                <div class="form-hint">A family member may use the head's mobile number.</div>
              </div>
              <div class="form-group">
                <label class="form-label" for="cust-relation">Relation to the head</label>
                <select class="form-control" name="relation" id="cust-relation">${["","Spouse","Son","Daughter","Father","Mother","Brother","Sister","Grandchild","Other"].map(e=>`<option value="${e}" ${i?.relation===e?"selected":""}>${e||"—"}</option>`).join("")}</select>
              </div>
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%;">
              ${i?"Update Customer Record":"Save Customer & Open 360° Profile"}
            </button>
          </form>
        </div>
      </div>
    </div>
  `;const L=a.querySelector('[data-autosave-scope="customer_form"]');!i&&L&&await te("customer_form",L),Q(a,{name:()=>a.querySelector("#cust-name")?.value,address:()=>a.querySelector("#cust-address")?.value});const T=a.querySelector("#cust-mobile"),D=a.querySelector("#cust-form-feedback");T?.addEventListener("input",()=>{const e=T.value.replace(/\D/g,"").slice(-10);if(e.length===10){const c=b.find($=>$.mobile===e&&$.id!==E);c&&D?(D.innerHTML=`
          <div class="callout warning">
            <div>
              <strong>Existing Customer Found:</strong> ${s(c.name)} (${s(c.id)}) already uses ${s(e)}.
            </div>
            <button type="button" class="btn btn-xs btn-teal" id="jump-existing-cust">Open 360°</button>
          </div>`,D.querySelector("#jump-existing-cust")?.addEventListener("click",()=>{w=c.id,h(a,d)})):D&&(D.innerHTML="")}}),a.querySelector("#cust-dues-toggle")?.addEventListener("click",()=>{y=!y,h(a,d)}),a.querySelector("#cust-search-input")?.addEventListener("input",e=>{M=e.target.value,h(a,d)}),a.querySelector("#cust-scanfill")?.addEventListener("click",()=>import("./scanfill-ui.js").then(e=>e.openScanFill(a.querySelector("#customer-entry-form")))),a.querySelector("#customer-entry-form")?.addEventListener("submit",async e=>{e.preventDefault();const c=new FormData(e.target),$=Object.fromEntries(c.entries());try{const I=await Y($,!!E);await se("customer_form"),E=null,w=I.id,await h(a,d)}catch(I){D&&(D.innerHTML=`<div class="callout danger"><span>${s(I.message)}</span></div>`)}}),a.querySelector("#cust-cancel-edit")?.addEventListener("click",()=>{E=null,h(a,d)}),a.querySelectorAll("[data-open-360]").forEach(e=>{e.addEventListener("click",()=>{w=e.getAttribute("data-open-360"),h(a,d)})}),a.querySelectorAll("[data-edit-cust]").forEach(e=>{e.addEventListener("click",()=>{E=e.getAttribute("data-edit-cust"),h(a,d)})}),a.querySelectorAll("[data-bill-cust]").forEach(e=>{e.addEventListener("click",()=>{const c=e.getAttribute("data-bill-cust");sessionStorage.setItem("vlebook_preselect_customer",c),d("billing")})}),a.querySelector("#cust-new-bill-shortcut")?.addEventListener("click",()=>d("billing")),a.querySelector("#cust-dup-review")?.addEventListener("click",async()=>{const{openDuplicateReview:e}=await import("./ops-customers.js");e(()=>h(a,d,r?"directory":null))}),a.querySelector("#cust-export-csv")?.addEventListener("click",()=>{le(["Customer ID","Name","Mobile","Category","District","State","Total Spend INR","Pending Due INR","Advance INR"],l.map(e=>[e.id,e.name,e.mobile,e.category,e.district,e.state,(e.totalSpentPaise/100).toFixed(2),(e.duePaise/100).toFixed(2),(e.advancePaise/100).toFixed(2)]),`VLEBook_Customers_${N()}.csv`)}),a.querySelector("#cust-export-xls")?.addEventListener("click",()=>{ie("Customers",["Customer ID","Name","Mobile","Category","District","State","Total Spend INR","Pending Due INR","Advance INR"],l.map(e=>[e.id,e.name,e.mobile,e.category,e.district,e.state,e.totalSpentPaise/100,e.duePaise/100,e.advancePaise/100]),`VLEBook_Customers_${N()}.xls`)}),C&&ue(a,C,o,d)}function ce(a,d){const{customer:m,metrics:r,frequentServices:b,bills:x,timeline:k,applications:o=[],family:l=[]}=a,u=[];(x||[]).filter(t=>t.status!=="CANCELLED").forEach(t=>(t.items||[]).filter(p=>p.kind!=="PRODUCT").forEach(p=>{const g=o.find(i=>i.billId===t.id&&(i.lineId?i.lineId===p.id:i.serviceId===p.serviceId));u.push({date:t.date,service:p.serviceName,invoiceNo:t.invoiceNo,refs:g?{...p,appRefNo:g.appRefNo||p.appRefNo,ackNo:g.ackNo||p.ackNo,trackNo:g.trackNo||p.trackNo}:p,status:g?.status||"",target:g?`app:${g.id}`:`line:${t.id}:${p.id}`})})),o.filter(t=>!t.billId).forEach(t=>u.push({date:t.appDate,service:t.serviceName,invoiceNo:"",refs:t,status:t.status,target:`app:${t.id}`})),u.sort((t,p)=>String(p.date||"").localeCompare(String(t.date||"")));const f=_(O(),r.outstandingDuePaise>0?"due_reminder":"followup",{customerName:m.name,centreName:d?.centreName||"VLE360 Centre",dueAmount:v(r.outstandingDuePaise)},d?.whatsappTemplates),P=U(m.mobile,f);return`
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
          <a href="${s(P)}" target="_blank" rel="noopener" class="btn btn-sm btn-success">WhatsApp</a>
          <button class="btn btn-sm btn-outline" id="c360-reminder-btn" title="Remind this customer before a document or policy expires">+ Expiry reminder</button>
        </div>
      </div>

      ${l.length?`<div class="callout info" style="margin:6px 0 10px;"><div><strong>Family${m.relation?` (${s(m.relation)})`:""}:</strong> ${l.map(t=>`<button type="button" class="btn btn-xs btn-outline" data-open-360="${s(t.id)}"><span data-no-i18n>${s(t.name)}</span>${t.relation?` · ${s(t.relation)}`:""}${t.duePaise>0?` · <b>due ${v(t.duePaise)}</b>`:""}${t.openApps?` · ${t.openApps} open`:""}</button>`).join(" ")}</div></div>`:""}
            <!-- 360° Metrics Strip -->
      <div class="grid-kpi" style="grid-template-columns: repeat(auto-fill, minmax(155px, 1fr));">
        <div class="kpi-card navy">
          <div class="kpi-label">Total Business</div>
          <div class="kpi-value">${v(r.totalBilledPaise)}</div>
          <div class="kpi-sub">${r.totalVisits} Total Visits</div>
        </div>
        <div class="kpi-card success">
          <div class="kpi-label">Total Payments</div>
          <div class="kpi-value">${v(r.totalReceiptsPaise)}</div>
          <div class="kpi-sub">Last Visit: ${s(A(r.lastVisitDate))}</div>
        </div>
        <div class="kpi-card danger">
          <div class="kpi-label">Outstanding Due</div>
          <div class="kpi-value">${v(r.outstandingDuePaise)}</div>
          <div class="kpi-sub">Across unpaid/partial bills</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Advance Balance</div>
          <div class="kpi-value">${v(r.availableAdvancePaise)}</div>
          <div class="kpi-sub">Pending Refund: ${v(r.pendingRefundPaise)}</div>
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
                ${x.filter(t=>t.duePaise>0).map(t=>`<option value="${s(t.id)}">${s(t.invoiceNo)} (Due: ${v(t.duePaise)})</option>`).join("")}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Amount (₹) <span class="req">*</span></label>
              <input type="number" step="0.01" min="1" class="form-control" name="amount" required value="${r.outstandingDuePaise>0?(r.outstandingDuePaise/100).toFixed(2):""}">
            </div>
            <div class="form-group">
              <label class="form-label">Payment Mode</label>
              <select class="form-control" name="mode" id="c360-mode">
                <option value="CASH">Cash</option>
                <option value="UPI">UPI</option>
                <option value="BANK">Bank Transfer</option>
                <option value="WALLET">Wallet</option>
                <option value="SPLIT">Split — part cash, part UPI / bank</option>
              </select>
            </div>
          </div>
          <div class="grid-2" id="c360-split" hidden style="gap:8px;margin-top:6px">
            <div class="form-group"><label class="form-label">Cash part (₹)</label><input type="number" step="0.01" min="0" class="form-control" name="splitCash" placeholder="0.00"></div>
            <div class="form-group"><label class="form-label">Other part (₹)</label><div style="display:flex;gap:6px"><input type="number" step="0.01" min="0" class="form-control" name="splitOther" placeholder="0.00"><select class="form-control" name="splitOtherMode" aria-label="Other part paid by" style="width:auto"><option value="UPI">UPI</option><option value="BANK">Bank Transfer</option><option value="CARD">Card</option><option value="WALLET">Wallet</option></select></div></div>
            <span class="form-hint" style="grid-column:1/-1">The two parts must add up to the amount. Each part is saved as its own receipt in its own account.</span>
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
          ${b.length===0?'<span class="badge badge-neutral">No billed services yet</span>':b.map(t=>`<span class="badge badge-info">${s(t.name)} ×${t.count} (${v(t.totalPaise)})</span>`).join("")}
        </div>
      </div>

      <!-- Applications & reference numbers -->
      <div class="card-title" style="margin-bottom:8px;">Applications & reference numbers</div>
      <div class="table-wrap" style="margin-bottom:16px;">
        <table class="data-table">
          <thead><tr><th>Date</th><th>Service</th><th>Invoice</th><th>Application No.</th><th>Acknowledgement No.</th><th>Tracking No.</th><th>Status</th><th></th></tr></thead>
          <tbody>
            ${u.length?u.map(t=>`<tr><td>${s(A(t.date))}</td><td data-no-i18n>${s(t.service)}</td><td>${s(t.invoiceNo||"—")}</td>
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
            ${k.length===0?'<tr><td colspan="6" style="text-align:center; padding:16px;">No activities recorded for this customer yet.</td></tr>':k.map(t=>`
                  <tr>
                    <td>${s(A(t.date))}</td>
                    <td><span class="badge badge-neutral">${s(t.kind)}</span></td>
                    <td>
                      <strong>${s(t.title)}</strong><br>
                      <small style="color:var(--color-text-muted);">${s(t.subtitle)}</small>
                    </td>
                    <td class="num">${t.debitPaise>0?v(t.debitPaise):"—"}</td>
                    <td class="num" style="color:var(--color-success);">${t.creditPaise>0?v(t.creditPaise):"—"}</td>
                    <td><span class="badge ${t.status==="PAID"||t.status==="Completed"||t.status==="COMPLETED"?"badge-success":"badge-warning"}">${s(t.status)}</span></td>
                  </tr>`).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `}function ue(a,d,m,r){a.querySelector("#c360-reminder-btn")?.addEventListener("click",async()=>{const{addReminderFor:o}=await import("./reminders.js");o({customerId:d.customer.id,customerName:d.customer.name,mobile:d.customer.mobile})}),a.querySelectorAll("[data-c360-refs]").forEach(o=>o.addEventListener("click",async()=>{const[l,u,f]=o.getAttribute("data-c360-refs").split(":"),{editReferenceNumbers:P}=await import("./pending-work.js");let t,p={},g="";if(l==="app"){const i=(d.applications||[]).find(C=>C.id===u);t={appId:u},p=i||{},g=`${i?.serviceName||""}${i?.invoiceNo?` — Invoice ${i.invoiceNo}`:""}`}else{const i=(d.bills||[]).find(L=>L.id===u),C=(i?.items||[]).find(L=>L.id===f)||{};t={billId:u,lineId:f},p=C,g=`${C.serviceName||""} — Invoice ${i?.invoiceNo||""}`}await P(t,p,g)&&h(a,r,d.customer.id)}));const{customer:b,metrics:x,timeline:k}=d;a.querySelector("#cust-back-dir")?.addEventListener("click",()=>{w=null,h(a,r)}),a.querySelector("#c360-bill-btn")?.addEventListener("click",()=>{sessionStorage.setItem("vlebook_preselect_customer",b.id),r("billing")}),a.querySelector("#c360-workbench-btn")?.addEventListener("click",()=>{sessionStorage.setItem("vlebook_preselect_customer",b.id),r("studio")}),a.querySelector("#c360-mode")?.addEventListener("change",o=>{const l=a.querySelector("#c360-split");l&&(l.hidden=o.target.value!=="SPLIT")}),a.querySelector("#c360-ledger-form")?.addEventListener("submit",async o=>{o.preventDefault();const l=new FormData(o.target),u={customerId:b.id,customerName:b.name,billId:l.get("billId")||null,type:l.get("type"),notes:l.get("notes")};try{if(l.get("mode")==="SPLIT"){if(!["RECEIPT","ADVANCE"].includes(l.get("type")))throw new Error("Split payment is only for receiving money (receipt or advance).");const f=R(l.get("splitCash")||0),P=R(l.get("splitOther")||0);if(f+P!==R(l.get("amount")))throw new Error(`The cash part and the other part must add up to the amount (${v(R(l.get("amount")))}).`);f>0&&await q({...u,amountPaise:f,mode:"CASH",notes:[u.notes,"Split payment: cash part"].filter(Boolean).join(" · ")}),P>0&&await q({...u,amountPaise:P,mode:l.get("splitOtherMode"),notes:[u.notes,`Split payment: ${l.get("splitOtherMode")} part`].filter(Boolean).join(" · ")})}else await q({...u,amountPaise:R(l.get("amount")),mode:l.get("mode")})}catch(f){alert(f.message||"Could not save the payment.");return}await h(a,r)}),a.querySelector("#c360-followup-form")?.addEventListener("submit",async o=>{o.preventDefault();const l=new FormData(o.target);await X("followups",{id:ae("FLW"),date:N(),dueDate:l.get("dueDate")||N(),customerId:b.id,customerName:b.name,customerMobile:b.mobile,type:l.get("type")||"FOLLOWUP",status:"OPEN",summary:l.get("summary")}),await h(a,r)}),a.querySelector("#c360-statement-pdf")?.addEventListener("click",()=>{const o=oe(`${m?.centreName||"VLE360 Centre"} - Customer 360 Statement`,`Customer: ${b.name} (${b.id}) | Mobile: ${b.mobile} | Date: ${N()}`,["Date","Type","Particulars","Debit (Rs)","Credit (Rs)","Status"],k.map(l=>[l.date,l.kind,l.title.slice(0,28),(l.debitPaise/100).toFixed(2),(l.creditPaise/100).toFixed(2),l.status]),[`Total Billed: Rs.${(x.totalBilledPaise/100).toFixed(2)} | Total Paid: Rs.${(x.totalReceiptsPaise/100).toFixed(2)}`,`Outstanding Due: Rs.${(x.outstandingDuePaise/100).toFixed(2)} | Available Advance: Rs.${(x.availableAdvancePaise/100).toFixed(2)}`]);re(o,`Customer_Statement_${b.id}_${N()}.pdf`,"application/pdf")})}export{h as renderCustomersModule,he as showDuesNext};
