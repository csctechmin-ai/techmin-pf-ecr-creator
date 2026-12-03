import{getCurrentUser as Qe,can as Q}from"../core/auth.js";import{reviewUrlProblem as Ne}from"../core/dayclose.js";function We(a){const l=String(a?.googleReviewUrl||"").trim();if(!a?.googleReviewQrEnabled||!l||Ne(l))return"";try{const u=Fe(l,"M"),p=u.size+8;let $="";for(let m=0;m<u.size;m++)for(let I=0;I<u.size;I++)u.modules[m][I]&&($+=`M${I+4} ${m+4}h1v1h-1z`);const b=Math.min(40,Math.max(15,Number(a.googleReviewQrSizeMm)||22));return`<div style="text-align:center; margin-top:6px;"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${p} ${p}" style="width:${b}mm; height:${b}mm;" role="img" aria-label="QR code to review us on Google" shape-rendering="crispEdges"><rect width="${p}" height="${p}" fill="#fff"/><path d="${$}" fill="#000"/></svg><div style="font-size:10px;">Happy with our service? Scan to review us on Google</div></div>`}catch{return""}}import{logoImgTag as Ye,isValidLogo as Xe}from"../core/branding.js";import{invoiceModel as Ee,invoiceA4HTML as Ke,invoicePDFBlob as Je}from"../core/invoicelayout.js";import{getLicenceState as Ze,BASIC_DAILY_BILLS as ke}from"../core/licence.js";import{getAllRecords as D,getRecord as Ae,putRecord as Re,deleteRecord as Le}from"../core/db.js";import{STATES as Ge,ratesInForce as et}from"../core/gst.js";import{gstRegistrationOf as tt,resolveBillGstMode as at,calculateInvoiceLine as it,lineGstRate as R,lineRefs as st,roundToRupeePaise as lt,createMultiServiceInvoice as ot,editInvoice as nt,cancelInvoiceWithReversal as rt,peekNextInvoiceNo as ct,getCustomer360Profile as dt,notifyCrossTabSync as pt}from"../core/accounting.js";import{SERVICE_CATEGORIES as ut}from"./services.js";import{uid as F,todayISO as W,nowISO as mt,formatINR as n,fromPaise as q,toPaise as T,amountInWordsINR as vt,esc as s,buildWhatsAppURL as ft,downloadFile as gt,printDocumentSheet as bt}from"../core/utils.js";import{formatWhatsAppTemplate as yt,getLang as qe,t as v}from"../core/i18n.js";import{billUpi as De,upiLine as ht}from"../core/upi.js";import{generateQRMatrix as Fe}from"../core/qrcode.js";let r=[],g=null,E="NONE",y={gstin:"",pos:""};const Me=!0;let Y=null,S=null,X="A4",U=null,oe=null,pe=!1,k={mobile:"",name:""},L=(()=>{try{return localStorage.getItem("vlebook_last_staff")||""}catch{return""}})();async function M(){await Re("drafts",{id:"DRAFT_BILLING_VISIT",currentLines:r,selectedCustomerId:g?.id||null,typedCustomer:k,gstMode:E,billGst:y,applyRoundOff:Me,savedAt:mt()})}async function f(a,l){const[u,p,$,b,m,I,ze]=await Promise.all([D("services"),D("customers"),D("bills"),Ae("settings","CENTRE_CONFIG"),Ae("drafts","DRAFT_BILLING_VISIT"),D("staff"),D("inventory")]),Ve=(await D("accounts")).filter(e=>e.active!==!1),C=tt(b||{},W());!y.gstin&&g?.gstin&&C.type==="REGULAR"&&(y.gstin=g.gstin);try{E=at(b||{},{requested:"",placeOfSupply:y.pos,customerGstin:y.gstin})}catch{E=C.type==="REGULAR"?"INTRA":C.type==="COMPOSITION"?"COMPOSITION":"NONE"}const G=E==="INTRA"||E==="INTER",He=G?await et(W()):[],j=[...ze].sort((e,t)=>String(e.name).localeCompare(String(t.name))),K={};r.filter(e=>e.kind==="PRODUCT").forEach(e=>K[e.itemId]=(K[e.itemId]||0)+(Number(e.qty)||0));const B=e=>{const t=j.find(i=>i.id===e);return t?Math.round(((Number(t.currentStock)||0)-(K[e]||0))*1e3)/1e3:null},z=I.filter(e=>e.active!==!1).sort((e,t)=>e.name.localeCompare(t.name));L&&!z.some(e=>e.id===L)&&(L="");const J=Qe();J?.staffId&&J.role==="OPERATOR"&&z.some(e=>e.id===J.staffId)&&(L=J.staffId),!pe&&m&&Array.isArray(m.currentLines)&&m.currentLines.length>0&&(r=m.currentLines,m.selectedCustomerId&&(g=p.find(e=>e.id===m.selectedCustomerId)||null),m.typedCustomer&&(k={mobile:"",name:"",...m.typedCustomer}),m.gstMode&&(E=m.gstMode),m.billGst&&(y=m.billGst),pe=!0),pe=!0;const ue=sessionStorage.getItem("vlebook_preview_bill_id");ue&&(sessionStorage.removeItem("vlebook_preview_bill_id"),Y=ue);const me=sessionStorage.getItem("vlebook_preselect_customer");if(me){sessionStorage.removeItem("vlebook_preselect_customer");const e=p.find(t=>t.id===me);e&&(g=e)}const ve=sessionStorage.getItem("vlebook_workbench_bill_item");if(ve){sessionStorage.removeItem("vlebook_workbench_bill_item");try{const e=JSON.parse(ve);r.push(e)}catch{}}const Z=g?await dt(g.id):null,ne=Z?.metrics?.availableAdvancePaise||0,ee=r.map(e=>it(e,E)),fe=ee.reduce((e,t)=>e+t.lineGovtFeePaise,0),ge=ee.reduce((e,t)=>e+t.lineServiceChargePaise,0),be=ee.reduce((e,t)=>e+t.totalTaxPaise,0),ye=fe+ge+be,O=lt(ye),he=O-ye,te=[...$].sort((e,t)=>String(t.createdAt||t.date).localeCompare(String(e.createdAt||e.date))),P=Y?$.find(e=>e.id===Y):te[0];a.innerHTML=`
    <div class="module-header">
      <div class="module-title-group">
        <h1>Unified Counter Multi-Service Billing & Invoicing</h1>
        <p>Bill multiple services in one citizen visit, separate government fees from service revenue, and print A4 or Thermal receipts</p>
      </div>
      <div class="module-actions">
        <span class="badge badge-info">Next Invoice: ${s(await ct(b))}</span>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <div class="card-title">Create Multi-Service Counter Invoice</div>
        <div style="display:flex; gap:8px; align-items:center;">
          ${C.type==="UNREGISTERED"?`<span class="badge badge-info" title="${s(v("Your centre is not GST registered, so bills carry no GST. Add your GSTIN in Books & GST → GST profile if you register."))}">${v("Bill (no GST)")}</span>`:C.type==="COMPOSITION"?`<span class="badge badge-warning" title="${s(v("Composition dealer: Bill of Supply, no GST is collected from customers."))}">${v("Bill of Supply (composition)")}</span>`:`<span class="badge badge-success">${v("Tax Invoice")} · ${E==="INTER"?"IGST":"CGST + SGST"}</span>
          <input class="form-control" id="bill-cust-gstin" style="width:175px;" maxlength="15" placeholder="${s(v("Customer GSTIN (optional)"))}" title="${s(v("Give the GSTIN of a registered customer so they can claim input tax credit (B2B)."))}" aria-label="Customer GSTIN" value="${s(y.gstin)}">
          <select class="form-control" id="bill-pos" style="width:190px;" aria-label="Place of supply" title="${s(v("Place of supply. Your own State gives CGST + SGST; another State gives IGST."))}"><option value="">${v("Place of supply")}: ${s(Ge[C.stateCode]||C.stateCode)}</option>${Object.entries(Ge).filter(([e])=>e!==C.stateCode&&!["97","99"].includes(e)).map(([e,t])=>`<option value="${e}" ${y.pos===e?"selected":""}>${e} ${s(t)}</option>`).join("")}</select>`}
          <span id="bill-gstin-msg" style="font-size:12px; color:#B42318;"></span>
        </div>
      </div>

      <!-- Customer Lookup Strip -->
      <div class="grid-3" style="margin-bottom:14px; background:var(--color-surface-alt); padding:12px; border-radius:var(--radius-sm);">
        <div class="form-group">
          <label class="form-label">Customer Mobile (Auto-Lookup) <span class="req">*</span></label>
          <input type="tel" class="form-control" id="bill-cust-mobile" maxlength="10" placeholder="Enter 10-digit mobile..." value="${s(g?.mobile||k.mobile||"")}">
        </div>
        <div class="form-group">
          <label class="form-label">Customer Full Name <span class="req">*</span></label>
          <input type="text" class="form-control" id="bill-cust-name" placeholder="Citizen Full Name" value="${s(g?.name||k.name||"")}">
        </div>
        <div class="form-group">
          <label class="form-label">Invoice Date</label>
          <input type="date" class="form-control" id="bill-date" value="${S?s(S.date):W()}" ${S?'disabled title="A revised invoice keeps the date of the original"':""}>
        </div>
      </div>

      ${Z?`<div class="callout success" style="margin-bottom:12px;">
              <div>
                <strong>Matched Customer 360°:</strong> ${s(g.name)} (${s(g.id)}) |
                Previous Visits: <strong>${Z.metrics.totalVisits}</strong> |
                Pending Due: <strong>${n(Z.metrics.outstandingDuePaise)}</strong> |
                Available Advance: <strong>${n(ne)}</strong>
              </div>
              <button type="button" class="btn btn-xs btn-outline" id="bill-clear-cust">Clear</button>
            </div>`:""}

      <!-- Quick Service Picker Bar -->
      <div style="display:flex; gap:8px; align-items:center; margin-bottom:12px; flex-wrap:wrap;">
        <select class="form-control" id="bill-add-service-select" style="max-width:340px;">
          ${u.filter(e=>e.active!==!1).map(e=>`<option value="${s(e.id)}" ${oe===e.id?"selected":""}>${s(e.name)} — ${n(e.customerPricePaise)} (Govt: ${n(e.govtFeePaise)})</option>`).join("")}
        </select>
        <button type="button" class="btn btn-teal" id="bill-add-line-btn">Add Service to Visit</button>
        <button type="button" class="btn btn-outline" id="bill-quick-edit-srv-btn" title="Edit the selected service in the catalogue">Edit Selected Service</button>
        <button type="button" class="btn btn-gold" id="bill-quick-new-srv-btn" title="Create a brand-new service and add to list">Create New Service</button>
        <button type="button" class="btn btn-outline" id="bill-add-five-demo-btn" title="Add 5 common citizen services in one click">5-Service Preset</button>
      </div>
      ${j.length?`<div style="display:flex; gap:8px; align-items:center; margin:-4px 0 12px; flex-wrap:wrap;">
        <select class="form-control" id="bill-add-item-select" style="max-width:420px;">
          ${j.map(e=>`<option value="${s(e.id)}">${s(e.name)} — ${n(e.sellingPricePaise||0)} ${e.priceIncludesGst?"(incl. GST)":"(excl. GST)"} · stock ${s(e.currentStock)} ${s(e.unit||"")}</option>`).join("")}
        </select>
        <button type="button" class="btn btn-outline" id="bill-add-item-btn" title="Sell an item from Stock & Inventory on this bill">Add Item from Stock</button>
      </div>`:""}

      ${U?(()=>{const e=U==="EDIT"?u.find(t=>t.id===oe)||u[0]:null;return`
              <div class="card" style="background:var(--color-surface-alt); border:2px solid var(--color-teal); margin-bottom:14px;">
                <div class="card-header" style="padding-bottom:8px; margin-bottom:10px;">
                  <div class="card-title" style="font-size:14px;">
                    ${e?`Edit Present Service: ${s(e.name)}`:"Create New Service & Add to Service List"}
                  </div>
                  <button type="button" class="btn btn-xs btn-outline" id="bill-close-quick-srv">Close</button>
                </div>
                <form id="bill-quick-srv-form" class="grid-3" style="gap:10px; align-items:end;">
                  <input type="hidden" name="id" value="${s(e?.id||"")}">
                  <div class="form-group">
                    <label class="form-label">Service Name <span class="req">*</span></label>
                    <input type="text" class="form-control" name="name" required placeholder="e.g. Color Print / Birth Certificate" value="${s(e?.name||"")}">
                  </div>
                  <div class="form-group">
                    <label class="form-label">Category</label>
                    <select class="form-control" name="category">
                      ${ut.map(t=>`<option value="${s(t)}" ${e?.category===t?"selected":""}>${s(t)}</option>`).join("")}
                    </select>
                  </div>
                  <div class="form-group">
                    <label class="form-label">Customer Price (₹) <span class="req">*</span></label>
                    <input type="number" step="0.01" min="0" class="form-control" name="customerPrice" required value="${e?q(e.customerPricePaise):"100"}">
                  </div>
                  <div class="form-group">
                    <label class="form-label">Govt / Challan Fee (₹)</label>
                    <input type="number" step="0.01" min="0" class="form-control" name="govtFee" value="${e?q(e.govtFeePaise):"0"}">
                  </div>
                  ${C.type==="REGULAR"?`<div class="form-group">
                    <label class="form-label">${v("GST on this price")}</label>
                    <select class="form-control" name="gstPricing">
                      <option value="PLUS" ${e?.priceIncludesGst?"":"selected"}>${v("Price + GST (GST added on top)")}</option>
                      <option value="INCL" ${e?.priceIncludesGst?"selected":""}>${v("Price includes GST")}</option>
                    </select>
                  </div>`:""}
                  <div>
                    <button type="submit" class="btn btn-primary" style="width:100%;">
                      ${e?"Save Service Changes":"Create Service & Add to Bill"}
                    </button>
                  </div>
                </form>
              </div>`})():""}

      <!-- Multi-Service Line Items Table -->
      <div class="table-wrap" style="margin-bottom:14px;">
        <table class="data-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Service Particulars</th>
              <th style="width:75px;">Qty</th>
              <th style="width:105px;">Rate (₹)</th>
              <th style="width:105px;">Govt Fee (₹)</th>
              <th style="width:95px;">Discount (₹)</th>
              ${G?'<th style="width:110px;">GST %</th>':""}
              <th class="num">Service Rev</th>
              <th class="num">Line Total</th>
              <th>Track App?</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            ${ee.map((e,t)=>`
              <tr>
                <td>${t+1}</td>
                <td>
                  <input type="text" class="form-control" data-ln-field="serviceName" data-idx="${t}" value="${s(e.serviceName)}">
                  ${e.kind==="PRODUCT"?`<small style="color:var(--color-text-muted);">Stock item${e.sac?` · HSN ${s(e.sac)}`:""} · price ${e.priceIncludesGst?"includes":"excludes"} GST${B(e.itemId)!==null&&B(e.itemId)<0?` · <strong style="color:var(--color-danger);">Stock will go negative (${s(B(e.itemId))})</strong>`:B(e.itemId)!==null?` · stock after bill ${s(B(e.itemId))}`:""}</small>`:""}
                </td>
                <td>
                  <input type="number" min="${e.kind==="PRODUCT"?"0.001":"1"}" step="${e.kind==="PRODUCT"?"any":"1"}" class="form-control" data-ln-field="qty" data-idx="${t}" value="${e.qty}">
                </td>
                <td>
                  <input type="number" step="0.01" min="0" class="form-control" data-ln-field="rate" data-idx="${t}" value="${q(e.unitRatePaise)}">
                </td>
                <td>
                  ${e.kind==="PRODUCT"?'<span style="color:var(--color-text-muted);">—</span>':`<input type="number" step="0.01" min="0" class="form-control" data-ln-field="govtFee" data-idx="${t}" value="${q(e.unitGovtFeePaise)}">`}
                </td>
                <td>
                  <input type="number" step="0.01" min="0" class="form-control" data-ln-field="discount" data-idx="${t}" value="${q(e.discountPaise)}">
                </td>
                ${G?`<td><select class="form-control" data-ln-field="gstRate" data-idx="${t}" title="GST on the service charge only (never on the government fee)">${!r[t]?.gstExempt&&(e.gstRate===null||e.gstRate===void 0||e.gstRate==="")?'<option value="" selected>Choose</option>':""}${[...new Set([...He,...e.gstRate!==""&&e.gstRate!=null?[Number(e.gstRate)]:[]])].sort((i,o)=>i-o).map(i=>`<option value="${i}" ${!r[t]?.gstExempt&&e.gstRate===i?"selected":""}>${i}%</option>`).join("")}<option value="EX" ${r[t]?.gstExempt?"selected":""}>${v("Exempt")}</option></select>
                    <label style="font-size:11px; display:flex; gap:4px; align-items:center; margin-top:2px;" title="${s(v("Tick when the rate you typed already includes GST"))}"><input type="checkbox" data-ln-field="priceIncludesGst" data-idx="${t}" ${r[t]?.priceIncludesGst?"checked":""}> ${v("incl. GST")}</label></td>`:""}
                <td class="num" style="color:var(--color-success); font-weight:600;">${n(e.lineServiceChargePaise)}</td>
                <td class="num"><strong>${n(e.lineTotalPaise)}</strong></td>
                <td>
                  ${e.kind==="PRODUCT"?"—":`<input type="checkbox" data-ln-field="createPendingTask" data-idx="${t}" ${e.createPendingTask?"checked":""} title="Create Application Tracking record">`}
                </td>
                <td>
                  <button type="button" class="btn btn-xs btn-danger" data-remove-ln="${t}">×</button>
                </td>
              </tr>
              ${e.kind==="PRODUCT"?"":`<tr class="ln-refs-row"><td></td><td colspan="${G?10:9}" style="padding-top:0;">
                <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;"><small style="color:var(--color-text-muted);">Reference numbers (optional, printed on the invoice):</small>
                <input type="text" class="form-control" style="max-width:190px; padding:4px 6px; font-size:12px;" maxlength="60" data-ln-field="appRefNo" data-idx="${t}" value="${s(/^REF-\d+$/.test(e.appRefNo||"")?"":e.appRefNo||"")}" placeholder="Application No.">
                <input type="text" class="form-control" style="max-width:190px; padding:4px 6px; font-size:12px;" maxlength="60" data-ln-field="ackNo" data-idx="${t}" value="${s(e.ackNo||"")}" placeholder="Acknowledgement No.">
                <input type="text" class="form-control" style="max-width:190px; padding:4px 6px; font-size:12px;" maxlength="60" data-ln-field="trackNo" data-idx="${t}" value="${s(e.trackNo||"")}" placeholder="Tracking No.">
                </div>${(e.lineGovtFeePaise||0)+(e.lineThirdPartyPaise||0)>0?`<div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center; margin-top:4px;"><small style="color:var(--color-text-muted);">Govt / portal fee ${n((e.lineGovtFeePaise||0)+(e.lineThirdPartyPaise||0))} paid from:</small>
                <select class="form-control" style="max-width:200px; padding:4px 6px; font-size:12px;" data-ln-field="feePaidFrom" data-idx="${t}" aria-label="Account the government fee was paid from"><option value="">Not paid to portal yet</option>${Ve.map(i=>`<option value="${s(i.id)}" ${r[t]?.feePaidFrom===i.id?"selected":""}>${s(i.name)}</option>`).join("")}</select>
                ${r[t]?.feePaidFrom?`<input type="text" class="form-control" style="max-width:170px; padding:4px 6px; font-size:12px;" maxlength="80" data-ln-field="feeProviderRef" data-idx="${t}" value="${s(r[t].feeProviderRef||"")}" placeholder="Portal transaction ref."><select class="form-control" style="max-width:120px; padding:4px 6px; font-size:12px;" data-ln-field="feeStatus" data-idx="${t}" aria-label="Portal payment status"><option value="SUCCESS">Successful</option><option value="PENDING" ${r[t].feeStatus==="PENDING"?"selected":""}>Pending</option></select><small class="fee-warn" data-fee-warn="${t}" style="color:#B42318;"></small>`:""}
                </div>`:""}</td></tr>`}`).join("")}
          </tbody>
        </table>
      </div>

      <!-- Invoice Totals & Payment Settlement Bar -->
      <div class="grid-2" style="align-items:start;">
        <div class="card" style="background:var(--color-surface-alt); margin-bottom:0;">
          <div class="card-title" style="font-size:13.5px; margin-bottom:10px;">Payment Allocation & Settlement</div>
          <div class="form-group" style="margin-bottom:10px;">
            <label class="form-label">Handled by (Staff)</label>
            <select class="form-control" id="bill-staff">
              <option value="">— Owner / No staff commission —</option>
              ${z.map(e=>`<option value="${s(e.id)}" ${e.id===L?"selected":""}>${s(e.name)}${e.role?` (${s(e.role)})`:""}</option>`).join("")}
            </select>
            ${z.length===0?'<span class="form-hint">Add staff in Staff Commission to track commission per bill.</span>':""}
          </div>
          <div class="grid-2" style="gap:10px;">
            <div class="form-group">
              <label class="form-label">Payment Mode</label>
              <select class="form-control" id="bill-pay-mode">
                <option value="CASH">Cash</option>
                <option value="UPI">UPI QR</option>
                <option value="BANK">Bank Transfer / NEFT</option>
                <option value="CARD">Card / POS</option>
                <option value="WALLET">CSC / Portal Wallet</option>
                <option value="AEPS">AEPS Settlement</option>
                <option value="SPLIT">Split — part cash, part UPI / bank</option>
                <option value="CREDIT">Full Credit (Unpaid)</option>
              </select>
              <button type="button" class="btn btn-xs btn-outline" id="bill-split-btn" style="margin-top:6px">＋ Split payment (cash + UPI / bank)</button>
            </div>
            <div class="form-group">
              <label class="form-label">Adjust Customer Advance (₹)</label>
              <input type="number" step="0.01" min="0" max="${q(ne)}" class="form-control" id="bill-advance-adj" value="0">
              <span class="form-hint">Available Advance: ${n(ne)}</span>
            </div>
            <div class="form-group">
              <label class="form-label">Amount Paid Now (₹)</label>
              <input type="number" step="0.01" min="0" class="form-control" id="bill-paid-now" value="${q(O).toFixed(2)}">
              <span class="form-hint">Enter lower amount for partial payment / credit due</span>
            </div>
            <div class="form-group">
              <label class="form-label">Balance Due (₹)</label>
              <input type="text" class="form-control" id="bill-due-preview" readonly value="₹0.00" style="font-weight:700; color:var(--color-danger);">
            </div>
          </div>
          <div id="bill-split" class="card" hidden style="margin-top:8px;padding:10px;background:var(--color-surface-alt)">
            <div class="form-label" style="margin-bottom:6px">Split payment — enter what the customer paid in each way</div>
            <div class="grid-2" style="gap:8px">
              <label class="form-label">Cash (₹)<input type="number" step="0.01" min="0" class="form-control" data-split="CASH" placeholder="0.00"></label>
              <label class="form-label">UPI QR (₹)<input type="number" step="0.01" min="0" class="form-control" data-split="UPI" placeholder="0.00"></label>
              <label class="form-label">Bank Transfer / NEFT (₹)<input type="number" step="0.01" min="0" class="form-control" data-split="BANK" placeholder="0.00"></label>
              <label class="form-label">Card / POS (₹)<input type="number" step="0.01" min="0" class="form-control" data-split="CARD" placeholder="0.00"></label>
            </div>
            <span class="form-hint" id="bill-split-sum" aria-live="polite">Amount Paid Now is the total of these parts. Each part goes into its own account (cash, UPI, bank) in the day's counter and the books.</span>
          </div>
          <div class="form-group" style="margin-top:8px;">
            <input type="text" class="form-control" id="bill-notes" placeholder="Optional invoice remark / application references">
          </div>
        </div>

        <div class="card" style="background:var(--color-surface-alt); margin-bottom:0;">
          <div style="display:flex; justify-content:space-between; margin-bottom:5px;">
            <span>Government / Challan Pass-through:</span>
            <strong style="font-family:var(--font-mono); color:var(--color-warning);">${n(fe)}</strong>
          </div>
          <div style="display:flex; justify-content:space-between; margin-bottom:5px;">
            <span>Centre Taxable Service Revenue:</span>
            <strong style="font-family:var(--font-mono); color:var(--color-success);">${n(ge)}</strong>
          </div>
          ${G?`<div style="display:flex; justify-content:space-between; margin-bottom:5px;">
                  <span>${E==="INTRA"?"CGST + SGST":"IGST"} on Service Charge:</span>
                  <strong style="font-family:var(--font-mono);">${n(be)}</strong>
                </div>`:""}
          <div style="display:flex; justify-content:space-between; margin-bottom:8px; font-size:12px; color:var(--color-text-muted);">
            <span title="${s(v("Every bill is rounded to the nearest rupee: 49 paise or less down, 50 paise or more up."))}">${v("Round off (to the nearest rupee)")}</span>
            <span>${he<0?"−":"+"}${n(Math.abs(he))}</span>
          </div>
          <div style="display:flex; justify-content:space-between; padding-top:8px; border-top:2px solid var(--color-border-strong); font-size:17px; font-weight:800;">
            <span>Grand Total Payable:</span>
            <span style="font-family:var(--font-mono); color:var(--color-navy);">${n(O)}</span>
          </div>
          <div style="font-size:11.5px; color:var(--color-text-muted); margin:6px 0 12px;">
            <em>${s(vt(O))}</em>
          </div>
          ${S?`<div class="callout warning" id="bill-edit-box" style="margin-bottom:8px; display:block;">
              <strong>Editing invoice <span data-no-i18n>${s(S.invoiceNo)}</span>.</strong> Saving issues the revised invoice <b data-no-i18n>${s(S.nextNo)}</b> with the same date and cancels the original with a credit note (money, stock and books are reversed and posted again).
              <div class="form-group" style="margin-top:6px;"><label class="form-label" for="bill-edit-reason">Reason for editing <span class="req">*</span></label><input type="text" class="form-control" id="bill-edit-reason" maxlength="150" placeholder="e.g. wrong service selected, customer name corrected"></div>
              <button type="button" class="btn btn-xs btn-outline" id="bill-edit-stop">Stop editing</button>
            </div>`:""}
          <button type="button" class="btn btn-primary" id="bill-submit-btn" style="width:100%; padding:10px; font-size:14px;">
            ${S?"Save revised invoice":"Generate Invoice & Post to Ledger"}
          </button>
        </div>
      </div>
    </div>

    <!-- Bottom Section: Invoice Register & Print / Thermal Receipt Preview -->
    <div class="grid-2">
      <div class="card">
        <div class="card-header">
          <div class="card-title">Recent Invoices (${te.length})</div>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Customer</th>
                <th class="num">Total</th>
                <th class="num">Paid</th>
                <th class="num">Due</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${te.length===0?'<tr><td colspan="7" style="text-align:center; padding:18px;">No invoices generated yet.</td></tr>':te.map(e=>`
                    <tr>
                      <td><strong>${s(e.invoiceNo)}</strong><br><small style="color:var(--color-text-muted);">${s(e.date)}</small></td>
                      <td>
                        <a href="#" data-jump-c360="${s(e.customerId)}" style="color:var(--color-teal); font-weight:600;">${s(e.customerName)}</a><br>
                        <small style="color:var(--color-text-muted);">${(e.items||[]).length} services</small>
                      </td>
                      <td class="num">${n(e.grandTotalPaise)}</td>
                      <td class="num" style="color:var(--color-success);">${n(e.paidPaise)}</td>
                      <td class="num" style="color:${e.duePaise>0?"var(--color-danger)":"var(--color-text-muted)"};">${n(e.duePaise)}</td>
                      <td>
                        <span class="badge ${e.status==="PAID"?"badge-success":e.status==="PARTIAL"?"badge-warning":e.status==="CANCELLED"?"badge-neutral":"badge-danger"}">${s(e.status)}</span>
                      </td>
                      <td>
                        <div style="display:flex; gap:4px; flex-wrap:wrap;">
                          <button class="btn btn-xs btn-teal" data-view-bill="${s(e.id)}">View/Print</button>
                          <button class="btn btn-xs btn-outline" data-dup-bill="${s(e.id)}" title="Duplicate items into new bill">Dup</button>
                          ${e.status!=="CANCELLED"&&Q("cancel_invoice")?`<button class="btn btn-xs btn-outline" data-edit-bill="${s(e.id)}" title="Edit this invoice: a revised invoice is issued and the original is cancelled with a credit note">Edit</button>`:""}
                          ${e.status!=="CANCELLED"&&(e.duePaise||0)>0&&Q("reverse_voucher")?`<button class="btn btn-xs btn-outline" data-credit-note="${s(e.id)}" title="Reduce the service charge on this bill after billing">Credit note</button>`:""}
                          ${(e.govtFeeTotalPaise||0)+(e.thirdPartyTotalPaise||0)>0&&Q("view_books")?`<button class="btn btn-xs btn-outline" data-fee-chain="${s(e.id)}" title="Government fee: paid to portal and recovered from customer">Fee chain</button>`:""}
                          ${e.status!=="CANCELLED"&&Q("cancel_invoice")?`<button class="btn btn-xs btn-danger" data-cancel-bill="${s(e.id)}" title="Cancel with Credit Note">Cancel</button>`:""}
                        </div>
                      </td>
                    </tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title">Invoice & Thermal Receipt Preview</div>
          ${P?`<div style="display:flex; gap:6px; flex-wrap:wrap;">
                  <div class="pill-tabs">
                    <button class="pill-tab ${X==="A4"?"active":""}" data-fmt="A4">A4 Invoice</button>
                    <button class="pill-tab ${X==="THERMAL"?"active":""}" data-fmt="THERMAL">80mm Thermal</button>
                  </div>
                  <button class="btn btn-xs btn-primary" id="bill-print-btn">Print</button>
                  <button class="btn btn-xs btn-outline" id="bill-pdf-btn">PDF</button>
                  <a href="${s(ft(P.customerMobile,yt(qe(),"invoice",{customerName:P.customerName,centreName:b?.centreName||"VLE360 Centre",invoiceNo:P.invoiceNo,totalAmount:n(P.grandTotalPaise),paidAmount:n(P.paidPaise),dueAmount:n(P.duePaise)},b?.whatsappTemplates)+(De(P,b||{})?`

${ht(qe(),n(P.duePaise),b.upiId)}`:"")))}" target="_blank" rel="noopener" class="btn btn-xs btn-success">WhatsApp</a>
                </div>`:""}
        </div>
        <div id="printable-area">
          ${P?Ue(P,b,X):'<p style="padding:20px; color:var(--color-text-muted); text-align:center;">Generate or select an invoice to preview A4 and Thermal layouts.</p>'}
        </div>
      </div>
    </div>
  `;const V=a.querySelector("#bill-cust-mobile"),re=a.querySelector("#bill-cust-name");V?.addEventListener("input",()=>{const e=V.value.replace(/\D/g,"").slice(-10);if(g||(k.mobile=V.value),e.length===10){const t=p.filter(i=>i.mobile===e);if(t.length===1)g=t[0],f(a,l);else if(t.length>1){let i=a.querySelector("#bill-family-pick");i||(i=document.createElement("div"),i.id="bill-family-pick",i.className="callout info",V.closest(".form-group, div")?.after(i)),i.innerHTML=`<div><strong>This mobile is used by a family:</strong> ${t.map(o=>`<button type="button" class="btn btn-xs btn-outline" data-pickcust="${s(o.id)}"><span data-no-i18n>${s(o.name)}</span>${o.relation?` · ${s(o.relation)}`:""}</button>`).join(" ")}</div>`,i.querySelectorAll("[data-pickcust]").forEach(o=>o.addEventListener("click",()=>{g=t.find(c=>c.id===o.dataset.pickcust),f(a,l)}))}}}),re?.addEventListener("input",()=>{g||(k.name=re.value)}),a.querySelector("#bill-clear-cust")?.addEventListener("click",()=>{g=null,k={mobile:"",name:""},f(a,l)}),a.querySelector("#bill-add-line-btn")?.addEventListener("click",()=>{const e=a.querySelector("#bill-add-service-select")?.value,t=u.find(i=>i.id===e)||u[0];t&&(r.push({id:F("LN"),serviceId:t.id,serviceName:t.name,category:t.category,qty:1,ratePaise:t.customerPricePaise,govtFeePaise:t.govtFeePaise,thirdPartyPaise:t.thirdPartyPaise||0,priceIncludesGst:!!t.priceIncludesGst,gstExempt:!!t.gstExempt,commissionPaise:t.commissionPaise||0,discountPaise:0,gstApplicable:R(t)>0,gstRate:R(t),sac:t.sac||"",createPendingTask:t.category==="Government & Citizen Services"}),M().catch(()=>{}),f(a,l))}),a.querySelector("#bill-add-item-btn")?.addEventListener("click",()=>{const e=j.find(t=>t.id===a.querySelector("#bill-add-item-select")?.value);e&&(r.push({id:F("LN"),kind:"PRODUCT",itemId:e.id,unit:e.unit||"",serviceName:e.name,qty:1,ratePaise:Number(e.sellingPricePaise)||0,directCostPaise:Number(e.purchasePricePaise)||0,priceIncludesGst:!!e.priceIncludesGst,gstRate:e.gstRate===void 0||e.gstRate===null||e.gstRate===""?null:Number(e.gstRate),gstApplicable:R(e)>0,sac:e.hsn||"",discountPaise:0}),Number(e.sellingPricePaise)>0||alert("This item has no selling price yet. Type the price in the Rate column, or set it in Stock & Inventory → Items."),M().catch(()=>{}),f(a,l))}),a.querySelector("#bill-quick-edit-srv-btn")?.addEventListener("click",()=>{oe=a.querySelector("#bill-add-service-select")?.value||u[0]?.id,U="EDIT",f(a,l)}),a.querySelector("#bill-quick-new-srv-btn")?.addEventListener("click",()=>{U="CREATE",f(a,l)}),a.querySelector("#bill-close-quick-srv")?.addEventListener("click",()=>{U=null,f(a,l)}),a.querySelector("#bill-quick-srv-form")?.addEventListener("submit",async e=>{e.preventDefault();const t=new FormData(e.target),i=!t.get("id"),o=T(t.get("customerPrice")),c=T(t.get("govtFee")),w=i?null:u.find(A=>A.id===t.get("id")),h=await Re("services",{...w,id:t.get("id")||F("SRV"),name:t.get("name").trim(),category:t.get("category"),state:w?.state||"Kerala / All India",customerPricePaise:o,govtFeePaise:c,thirdPartyPaise:0,serviceChargePaise:Math.max(0,o-c),priceIncludesGst:t.get("gstPricing")?t.get("gstPricing")==="INCL":!!w?.priceIncludesGst,commissionPaise:w?.commissionPaise||0,gstApplicable:R(w||{})>0,gstRate:R(w||{}),sac:w?.sac||"",turnaroundTime:w?.turnaroundTime||"Same Day",checklist:w?.checklist||"",active:!0});oe=h.id,U=null,i?r.push({id:F("LN"),serviceId:h.id,serviceName:h.name,category:h.category,qty:1,ratePaise:h.customerPricePaise,govtFeePaise:h.govtFeePaise,thirdPartyPaise:0,priceIncludesGst:!!h.priceIncludesGst,commissionPaise:0,discountPaise:0,gstApplicable:R(h)>0,gstRate:R(h),createPendingTask:h.category==="Government & Citizen Services"}):r.forEach(A=>{A.serviceId===h.id&&(A.serviceName=h.name,A.ratePaise=h.customerPricePaise,A.govtFeePaise=h.govtFeePaise,A.priceIncludesGst=!!h.priceIncludesGst)}),pt("SERVICE_UPDATED",{id:h.id}),await f(a,l)}),a.querySelector("#bill-add-five-demo-btn")?.addEventListener("click",()=>{r=u.slice(0,5).map(e=>({id:F("LN"),serviceId:e.id,serviceName:e.name,category:e.category,qty:e.id==="SRV-PRINT-BW"?10:1,ratePaise:e.customerPricePaise,govtFeePaise:e.govtFeePaise,thirdPartyPaise:e.thirdPartyPaise||0,priceIncludesGst:!!e.priceIncludesGst,gstExempt:!!e.gstExempt,commissionPaise:e.commissionPaise||0,discountPaise:0,gstApplicable:R(e)>0,gstRate:R(e),sac:e.sac||"",createPendingTask:e.category==="Government & Citizen Services"})),f(a,l)}),a.querySelectorAll("[data-ln-field]").forEach(e=>{e.addEventListener("change",async()=>{const t=Number(e.getAttribute("data-idx")),i=e.getAttribute("data-ln-field"),o=r[t];o&&(i==="serviceName"?o.serviceName=e.value:i==="qty"?o.qty=o.kind==="PRODUCT"?Math.max(.001,Math.round((Number(e.value)||1)*1e3)/1e3):Math.max(1,Number(e.value)||1):i==="appRefNo"||i==="ackNo"||i==="trackNo"?o[i]=String(e.value||"").trim().slice(0,60):i==="feePaidFrom"?o.feePaidFrom=e.value||"":i==="feeProviderRef"?o.feeProviderRef=String(e.value||"").trim().slice(0,80):i==="feeStatus"?o.feeStatus=e.value==="PENDING"?"PENDING":"SUCCESS":i==="rate"?o.ratePaise=T(e.value):i==="govtFee"?o.govtFeePaise=T(e.value):i==="discount"?o.discountPaise=T(e.value):i==="gstRate"?(o.gstExempt=e.value==="EX",o.gstRate=e.value===""?null:e.value==="EX"?0:Math.max(0,Number(e.value)||0),o.gstApplicable=o.gstRate>0):i==="priceIncludesGst"?o.priceIncludesGst=e.checked:i==="createPendingTask"&&(o.createPendingTask=e.checked),await M(),f(a,l))})}),a.querySelectorAll("[data-fee-warn]").forEach(async e=>{const t=r[Number(e.getAttribute("data-fee-warn"))];if(t?.feePaidFrom)try{const{walletWarning:i}=await import("../core/wallets.js");e.textContent=await i(t.feePaidFrom,((t.govtFeePaise||0)+(t.thirdPartyPaise||0))*(t.qty||1))}catch{}}),["#bill-cust-gstin","#bill-pos"].forEach(e=>a.querySelector(e)?.addEventListener("change",async t=>{if(e==="#bill-cust-gstin"){const i=String(t.target.value||"").toUpperCase().replace(/[^0-9A-Z]/g,"");if(i){const{gstinProblem:o}=await import("../core/gst.js"),c=o(i);if(c){a.querySelector("#bill-gstin-msg").textContent=c;return}}y.gstin=i,i&&!y.pos&&(y.pos=i.slice(0,2)===C.stateCode?"":i.slice(0,2))}else y.pos=String(t.target.value||"").replace(/\D/g,"").slice(0,2);await M(),f(a,l)})),a.querySelectorAll("[data-remove-ln]").forEach(e=>{e.addEventListener("click",async()=>{const t=Number(e.getAttribute("data-remove-ln"));t>=0&&t<r.length&&(r.splice(t,1),await M(),f(a,l))})});const N=a.querySelector("#bill-paid-now"),ae=a.querySelector("#bill-advance-adj"),Pe=a.querySelector("#bill-due-preview"),x=a.querySelector("#bill-pay-mode");a.querySelector("#bill-staff")?.addEventListener("change",e=>{L=e.target.value;try{localStorage.setItem("vlebook_last_staff",L)}catch{}});const ie=()=>{const e=T(N?.value||0),t=T(ae?.value||0),i=Math.max(0,O-e-t);Pe&&(Pe.value=n(i))};N?.addEventListener("input",ie),ae?.addEventListener("input",ie);const $e=a.querySelector("#bill-split"),se=[...a.querySelectorAll("[data-split]")],ce=()=>se.map(e=>({mode:e.dataset.split,amountPaise:T(e.value||0)})).filter(e=>e.amountPaise>0),Se=()=>{if(x?.value!=="SPLIT"||!N)return;const e=ce().reduce((o,c)=>o+c.amountPaise,0);N.value=q(e).toFixed(2);const t=Math.max(0,O-T(ae?.value||0)),i=a.querySelector("#bill-split-sum");i&&(i.textContent=e>t?`The parts add up to ${n(e)}, more than the bill (${n(t)}). Correct an amount.`:`Paid now: ${n(e)} of ${n(t)}.`,i.style.color=e>t?"var(--color-danger)":""),ie()};se.forEach(e=>e.addEventListener("input",Se));const de=a.querySelector("#bill-split-btn");de?.addEventListener("click",()=>{x&&(x.value=x.value==="SPLIT"?"CASH":"SPLIT",x.dispatchEvent(new Event("change")),x.value==="SPLIT"&&se[0]?.focus())}),x?.addEventListener("change",()=>{de&&(de.textContent=x.value==="SPLIT"?"✕ Single payment mode":"＋ Split payment (cash + UPI / bank)")}),x?.addEventListener("change",()=>{const e=x.value==="SPLIT";if($e&&($e.hidden=!e),N&&(N.readOnly=e),e){const t=se.find(i=>i.dataset.split==="CASH");t&&!ce().length&&(t.value=N?.value||""),Se()}x.value==="CREDIT"&&N&&(N.value="0.00",ie())}),a.querySelector("#bill-submit-btn")?.addEventListener("click",async()=>{const e=V?.value.trim()||"",t=re?.value.trim()||"Walk-in Citizen",i=a.querySelector("#bill-date")?.value||W(),o=x?.value||"CASH",c=o==="SPLIT"?ce():[];if(o==="SPLIT"&&!c.length){alert(v("Split payment: enter the amount received in cash, UPI, bank or card."));return}const w=o==="CREDIT"?0:o==="SPLIT"?c.reduce((d,H)=>d+H.amountPaise,0):T(N?.value||0),h=T(ae?.value||0),A=a.querySelector("#bill-notes")?.value||"";if(r.length===0){alert("Add at least one service to the visit before generating the invoice.");return}const xe=e.replace(/\D/g,"");if(xe&&xe.length!==10){alert("Customer mobile must be 10 digits (or leave it blank for a walk-in).");return}if((await Ze()).tier==="BASIC"){const d=W(),H=_=>{if(_.date)return String(_.date).slice(0,10);const le=new Date(_.createdAt||0);return Number.isNaN(le.getTime())?"":`${le.getFullYear()}-${String(le.getMonth()+1).padStart(2,"0")}-${String(le.getDate()).padStart(2,"0")}`};if((await D("bills")).filter(_=>H(_)===d&&_.status!=="CANCELLED").length>=ke){alert(`Basic mode allows ${ke} invoices a day, and today's limit is reached. Buy or renew a licence in Users & Licence to make unlimited invoices.`);return}}const Ie=G?r.filter(d=>d.kind==="PRODUCT"&&(d.gstRate===null||d.gstRate===void 0||d.gstRate==="")):[];if(Ie.length){alert(`${v("Choose the GST rate for these items in the GST % column (or in Stock & Inventory):")} ${Ie.map(d=>d.serviceName).join(", ")}`);return}const we=Object.keys(K).map(d=>({id:d,left:B(d),name:j.find(H=>H.id===d)?.name})).filter(d=>d.left!==null&&d.left<0);if(we.length&&!confirm(`Negative stock alert:
${we.map(d=>`${d.name}: stock after this bill ${d.left}`).join(`
`)}

The software stock is less than the quantity billed. Save the bill anyway? (Record the missing purchase or a physical stock check later.)`))return;const Te=S?(a.querySelector("#bill-edit-reason")?.value||"").trim():"";if(S&&Te.length<5){alert(v("Enter the reason for editing this invoice (at least 5 characters).")),a.querySelector("#bill-edit-reason")?.focus();return}let Ce;try{Ce=await(S?d=>nt(S.id,d,Te):ot)({date:i,customerId:g?.id||null,customerName:t,customerMobile:e,gstMode:E,...G&&y.gstin?{customerGstin:y.gstin}:{},...G&&y.pos?{placeOfSupply:y.pos}:{},applyRoundOff:Me,items:r,paidPaise:w,advanceAdjustedPaise:h,paymentMode:o==="SPLIT"?c.length===1?c[0].mode:"SPLIT":o,...o==="SPLIT"?{splits:c}:{},staffId:L||null,staffName:z.find(d=>d.id===L)?.name||"",notes:A})}catch(d){alert(d.message||"Could not create the invoice.");return}Y=Ce.id,S=null,y={gstin:"",pos:""},r=[],g=null,k={mobile:"",name:""},await Le("drafts","DRAFT_BILLING_VISIT",{notifyAutosave:!1}),await f(a,l)}),a.querySelectorAll("[data-view-bill]").forEach(e=>{e.addEventListener("click",()=>{Y=e.getAttribute("data-view-bill"),f(a,l)})}),a.querySelectorAll("[data-dup-bill]").forEach(e=>{e.addEventListener("click",async()=>{const t=$.find(i=>i.id===e.getAttribute("data-dup-bill"));t&&(r=(t.items||[]).map(i=>({...i,id:F("LN"),ratePaise:i.unitRatePaise,govtFeePaise:i.unitGovtFeePaise,thirdPartyPaise:i.unitThirdPartyPaise,directCostPaise:i.unitDirectCostPaise,commissionPaise:i.unitCommissionPaise})),await M(),f(a,l))})}),a.querySelectorAll("[data-edit-bill]").forEach(e=>e.addEventListener("click",async()=>{const t=$.find(c=>c.id===e.getAttribute("data-edit-bill"));if(!t||r.length&&!confirm(v("The bill you are making now will be replaced by the invoice to edit. Continue?")))return;r=(t.items||[]).map(c=>({...c,id:F("LN"),ratePaise:c.unitRatePaise,govtFeePaise:c.unitGovtFeePaise,thirdPartyPaise:c.unitThirdPartyPaise,directCostPaise:c.unitDirectCostPaise,commissionPaise:c.unitCommissionPaise})),g=p.find(c=>c.id===t.customerId)||null,k={mobile:t.customerMobile||"",name:t.customerName||""},y={gstin:t.customerGstin||"",pos:t.placeOfSupply||""};const i=String(t.invoiceNo).replace(/-R\d+$/,"");let o=1;for(;$.some(c=>c.invoiceNo===`${i}-R${o}`);)o++;S={id:t.id,invoiceNo:t.invoiceNo,date:t.date,nextNo:`${i}-R${o}`},await M(),await f(a,l),a.querySelector("#bill-edit-reason")?.scrollIntoView({block:"center"})})),a.querySelector("#bill-edit-stop")?.addEventListener("click",async()=>{S=null,r=[],g=null,k={mobile:"",name:""},y={gstin:"",pos:""},await Le("drafts","DRAFT_BILLING_VISIT",{notifyAutosave:!1}),await f(a,l)}),a.querySelectorAll("[data-credit-note]").forEach(e=>e.addEventListener("click",async()=>{const{creditNoteDialog:t}=await import("./books-ops.js");t(e.getAttribute("data-credit-note"),()=>f(a,l))})),a.querySelectorAll("[data-fee-chain]").forEach(e=>e.addEventListener("click",async()=>{const{showFeeChain:t}=await import("./books.js");t(e.getAttribute("data-fee-chain")).catch(i=>alert(i.message))})),a.querySelectorAll("[data-cancel-bill]").forEach(e=>{e.addEventListener("click",async()=>{const t=e.getAttribute("data-cancel-bill");if(!Q("cancel_invoice"))return alert("You do not have permission to do this. Please ask the Owner.");await rt(t,"Operator issued cancellation & credit note"),await f(a,l)})}),a.querySelectorAll("[data-jump-c360]").forEach(e=>{e.addEventListener("click",t=>{t.preventDefault();const i=e.getAttribute("data-jump-c360");l("customers",i)})}),a.querySelectorAll("[data-fmt]").forEach(e=>{e.addEventListener("click",()=>{X=e.getAttribute("data-fmt"),f(a,l)})}),a.querySelector("#bill-print-btn")?.addEventListener("click",()=>{P&&bt(Ue(P,b,X))}),a.querySelector("#bill-pdf-btn")?.addEventListener("click",async()=>{if(!P)return;const e=await Je(Ee(P,b||{},{reviewUrl:je(b)}));gt(e,`Invoice_${P.invoiceNo}.pdf`,"application/pdf")})}function Be(a){const l=a?.documentType||(_e(a)?"TAX_INVOICE":"BILL");return l==="TAX_INVOICE"?"TAX INVOICE":l==="BILL_OF_SUPPLY"?"BILL OF SUPPLY":""}function Oe(a){return a?.gstMode==="COMPOSITION"?"Composition taxable person, not eligible to collect tax on supplies.":""}function _e(a){return a?.gstMode==="INTRA"||a?.gstMode==="INTER"}function Bt(a){return(a?.items||[]).some(l=>l.sac)}function Pt(a){if(!_e(a))return"";const l=(u,p)=>`<div style="display:flex; justify-content:space-between;"><span>${u}:</span><span>${n(p)}</span></div>`;return a.gstMode==="INTER"?l("IGST",a.igstPaise||0):l("CGST",a.cgstPaise||0)+l("SGST",a.sgstPaise||0)}function $t(a,l){const u=De(a,l||{});if(!u)return"";try{const p=Fe(u.url,"M"),$=p.size+8;let b="";for(let m=0;m<p.size;m++)for(let I=0;I<p.size;I++)p.modules[m][I]&&(b+=`M${I+4} ${m+4}h1v1h-1z`);return`<div style="text-align:center; margin-top:6px;"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${$} ${$}" style="width:30mm;height:30mm;" role="img" aria-label="UPI QR code" shape-rendering="crispEdges"><rect width="${$}" height="${$}" fill="#fff"/><path d="${b}" fill="#000"/></svg><div style="font-size:10px;"><b>Scan to pay by UPI</b> <b data-no-i18n>${n(u.duePaise)}</b></div><div style="font-size:9px;" data-no-i18n>${s(u.id)}</div></div>`}catch{return""}}function Ue(a,l,u="A4"){return u==="THERMAL"?`
      <div class="invoice-sheet-thermal">
        <div style="text-align:center; border-bottom:1px dashed #000; padding-bottom:6px; margin-bottom:6px;">
          ${Ye(l,"display:block; margin:0 auto 4px; max-height:42px; max-width:60%; filter:grayscale(1);")}
          <strong style="font-size:13px;">${s(l?.centreName||"VLE360 Centre")}</strong><br>
          <span>${s(l?.address||"")}</span><br>
          <span>Mob: ${s(l?.mobile||"")}</span>
          ${a.centreGstin||a.gstMode&&a.gstMode!=="NONE"&&l?.gstin?`<br><span>GSTIN: ${s(a.centreGstin||l.gstin)}</span>`:""}${l?.akshayaId?`<br><span>Akshaya ID: ${s(l.akshayaId)}</span>`:""}${l?.cscId?`<br><span>CSC ID: ${s(l.cscId)}</span>`:""}
        </div>
        <div>
          ${Be(a)?`<div style="text-align:center; font-weight:700;">${Be(a)}</div>`:""}${Oe(a)?`<div style="text-align:center; font-size:9px;">${Oe(a)}</div>`:""}
          ${a.customerGstin?`<div>Cust GSTIN: ${s(a.customerGstin)}</div>`:""}
          <strong>Inv: ${s(a.invoiceNo)}</strong> | Date: ${s(a.date)}<br>
          Cust: ${s(a.customerName)} (${s(a.customerMobile||"")})
        </div>
        <div style="border-top:1px dashed #000; border-bottom:1px dashed #000; margin:6px 0; padding:4px 0;">
          ${(a.items||[]).map(p=>`
            <div style="display:flex; justify-content:space-between;">
              <span>${s(p.serviceName.slice(0,20))} x${p.qty}</span>
              <span>${n(p.lineTotalPaise)}</span>
            </div>${st(p).map(([$,b])=>`<div style="font-size:10px;">${s($)}: ${s(b)}</div>`).join("")}`).join("")}
        </div>
        <div style="display:flex; justify-content:space-between;"><span>Govt Fees:</span><span>${n(a.govtFeeTotalPaise)}</span></div>
        <div style="display:flex; justify-content:space-between;"><span>Service Charges:</span><span>${n(a.serviceChargeTotalPaise)}</span></div>
        ${Pt(a)}
        <div style="display:flex; justify-content:space-between;"><span>Round off:</span><span>${Number(a.roundOffPaise||0)<0?"-":"+"}${n(Math.abs(Number(a.roundOffPaise||0)))}</span></div>
        <div style="display:flex; justify-content:space-between; font-weight:700; font-size:13px; margin-top:4px;">
          <span>TOTAL:</span><span>${n(a.grandTotalPaise)}</span>
        </div>
        ${Array.isArray(a.paymentSplits)&&a.paymentSplits.length>1?a.paymentSplits.map(p=>`<div style="display:flex; justify-content:space-between;"><span>Paid (${s(p.mode)}):</span><span>${n(p.amountPaise)}</span></div>`).join(""):`<div style="display:flex; justify-content:space-between;"><span>Paid (${s(a.paymentMode)}):</span><span>${n(a.paidPaise)}</span></div>`}
        <div style="display:flex; justify-content:space-between;"><span>Balance Due:</span><span>${n(a.duePaise)}</span></div>
        ${$t(a,l)}
        ${Xe(l?.signatureImage)?`<div style="text-align:right; margin-top:8px;"><img src="${l.signatureImage}" alt="Signature" style="max-height:30px; max-width:55%; object-fit:contain; filter:grayscale(1);"><div style="font-size:9px;">Authorised Signatory</div></div>`:""}
        ${We(l)}
        <div style="text-align:center; margin-top:8px; font-size:10px;">
          ${s(l?.footerNote||"Thank you for visiting!")}
        </div>
      </div>
    `:Ke(Ee(a,l||{},{reviewUrl:je(l)}))}function je(a){const l=String(a?.googleReviewUrl||"").trim();return a?.googleReviewQrEnabled&&l&&!Ne(l)?l:""}export{f as renderBillingModule};
