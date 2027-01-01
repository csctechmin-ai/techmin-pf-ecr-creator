import{getCurrentUser as Ze,can as Y}from"../core/auth.js";import{reviewUrlProblem as ye}from"../core/dayclose.js";function et(a,l){const p=String(a?.googleReviewUrl||"").trim();return!a?.googleReviewQrEnabled||!p||ye(p)?"":`

${{en:"If you were happy with our service, please review us on Google:",ml:"ഞങ്ങളുടെ സേവനം ഇഷ്ടപ്പെട്ടെങ്കിൽ ഗൂഗിളിൽ അഭിപ്രായം രേഖപ്പെടുത്തുക:",hi:"हमारी सेवा पसंद आई हो तो कृपया गूगल पर समीक्षा दें:"}[l]||"If you were happy with our service, please review us on Google:"} ${p}`}function tt(a){const l=String(a?.googleReviewUrl||"").trim();if(!a?.googleReviewQrEnabled||!l||ye(l))return"";try{const p=Ue(l,"M"),c=p.size+8;let S="";for(let v=0;v<p.size;v++)for(let I=0;I<p.size;I++)p.modules[v][I]&&(S+=`M${I+4} ${v+4}h1v1h-1z`);const b=Math.min(40,Math.max(15,Number(a.googleReviewQrSizeMm)||22));return`<div style="text-align:center; margin-top:6px;"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${c} ${c}" style="width:${b}mm; height:${b}mm;" role="img" aria-label="QR code to review us on Google" shape-rendering="crispEdges"><rect width="${c}" height="${c}" fill="#fff"/><path d="${S}" fill="#000"/></svg><div style="font-size:10px;">Happy with our service? Scan to review us on Google</div></div>`}catch{return""}}import{logoImgTag as at,isValidLogo as it}from"../core/branding.js";import{invoiceModel as De,invoiceA4HTML as st,invoicePDFBlob as lt}from"../core/invoicelayout.js";import{getLicenceState as ot,BASIC_DAILY_BILLS as nt}from"../core/licence.js";import{getAllRecords as F,getRecord as Me,putRecord as Fe,deleteRecord as Be}from"../core/db.js";import{STATES as Oe,ratesInForce as rt}from"../core/gst.js";import{gstRegistrationOf as ct,resolveBillGstMode as dt,calculateInvoiceLine as pt,lineGstRate as L,lineRefs as ut,roundToRupeePaise as mt,createMultiServiceInvoice as vt,editInvoice as ft,cancelInvoiceWithReversal as gt,peekNextInvoiceNo as bt,getCustomer360Profile as yt,notifyCrossTabSync as ht}from"../core/accounting.js";import{SERVICE_CATEGORIES as Pt}from"./services.js";import{uid as B,todayISO as X,nowISO as $t,formatINR as n,fromPaise as D,toPaise as T,amountInWordsINR as St,esc as s,buildWhatsAppURL as xt,downloadFile as It,printDocumentSheet as wt}from"../core/utils.js";import{formatWhatsAppTemplate as Tt,getLang as he,t as g}from"../core/i18n.js";import{billUpi as _e,upiLine as Ct}from"../core/upi.js";import{generateQRMatrix as Ue}from"../core/qrcode.js";import*as K from"../core/loyalty.js";import{attachCustomerSuggest as je}from"../core/custsuggest.js";let r=[],m=null,k="NONE",y={gstin:"",pos:""};const ze=!0;let J=null,$=null,Z="A4",V=null,ue=null,Pe=!1,A={mobile:"",name:""},C=0,G=(()=>{try{return localStorage.getItem("vlebook_last_staff")||""}catch{return""}})();async function O(){await Fe("drafts",{id:"DRAFT_BILLING_VISIT",currentLines:r,selectedCustomerId:m?.id||null,typedCustomer:A,gstMode:k,billGst:y,applyRoundOff:ze,savedAt:$t()})}async function f(a,l){const[p,c,S,b,v,I,Xe]=await Promise.all([F("services"),F("customers"),F("bills"),Me("settings","CENTRE_CONFIG"),Me("drafts","DRAFT_BILLING_VISIT"),F("staff"),F("inventory")]),Ke=(await F("accounts")).filter(e=>e.active!==!1),N=ct(b||{},X());!y.gstin&&m?.gstin&&N.type==="REGULAR"&&(y.gstin=m.gstin);try{k=dt(b||{},{requested:"",placeOfSupply:y.pos,customerGstin:y.gstin})}catch{k=N.type==="REGULAR"?"INTRA":N.type==="COMPOSITION"?"COMPOSITION":"NONE"}const q=k==="INTRA"||k==="INTER",Je=q?await rt(X()):[],H=[...Xe].sort((e,t)=>String(e.name).localeCompare(String(t.name))),ee={};r.filter(e=>e.kind==="PRODUCT").forEach(e=>ee[e.itemId]=(ee[e.itemId]||0)+(Number(e.qty)||0));const _=e=>{const t=H.find(i=>i.id===e);return t?Math.round(((Number(t.currentStock)||0)-(ee[e]||0))*1e3)/1e3:null},Q=I.filter(e=>e.active!==!1).sort((e,t)=>e.name.localeCompare(t.name));G&&!Q.some(e=>e.id===G)&&(G="");const te=Ze();te?.staffId&&te.role==="OPERATOR"&&Q.some(e=>e.id===te.staffId)&&(G=te.staffId),!Pe&&v&&Array.isArray(v.currentLines)&&v.currentLines.length>0&&(r=v.currentLines,v.selectedCustomerId&&(m=c.find(e=>e.id===v.selectedCustomerId)||null),v.typedCustomer&&(A={mobile:"",name:"",...v.typedCustomer}),v.gstMode&&(k=v.gstMode),v.billGst&&(y=v.billGst),Pe=!0),Pe=!0;const $e=sessionStorage.getItem("vlebook_preview_bill_id");$e&&(sessionStorage.removeItem("vlebook_preview_bill_id"),J=$e);const Se=sessionStorage.getItem("vlebook_preselect_customer");if(Se){sessionStorage.removeItem("vlebook_preselect_customer");const e=c.find(t=>t.id===Se);e&&(m=e)}const xe=sessionStorage.getItem("vlebook_workbench_bill_item");if(xe){sessionStorage.removeItem("vlebook_workbench_bill_item");try{const e=JSON.parse(xe);r.push(e)}catch{}}const ae=m?await yt(m.id):null,me=ae?.metrics?.availableAdvancePaise||0,ie=await K.loyaltyConfig(),M=m&&ie.enabled?await K.balance(m.id):0;C>M&&(C=M);const se=r.map(e=>pt(e,k)),Ie=se.reduce((e,t)=>e+t.lineGovtFeePaise,0),we=se.reduce((e,t)=>e+t.lineServiceChargePaise,0),Te=se.reduce((e,t)=>e+t.totalTaxPaise,0),Ce=Ie+we+Te,U=mt(Ce),Ne=U-Ce,le=[...S].sort((e,t)=>String(t.createdAt||t.date).localeCompare(String(e.createdAt||e.date))),P=J?S.find(e=>e.id===J):le[0];a.innerHTML=`
    <div class="module-header">
      <div class="module-title-group">
        <h1>Unified Counter Multi-Service Billing & Invoicing</h1>
        <p>Bill multiple services in one citizen visit, separate government fees from service revenue, and print A4 or Thermal receipts</p>
      </div>
      <div class="module-actions">
        <span class="badge badge-info">Next Invoice: ${s(await bt(b))}</span>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <div class="card-title">Create Multi-Service Counter Invoice</div>
        <div style="display:flex; gap:8px; align-items:center;">
          ${N.type==="UNREGISTERED"?`<span class="badge badge-info" title="${s(g("Your centre is not GST registered, so bills carry no GST. Add your GSTIN in Books & GST → GST profile if you register."))}">${g("Bill (no GST)")}</span>`:N.type==="COMPOSITION"?`<span class="badge badge-warning" title="${s(g("Composition dealer: Bill of Supply, no GST is collected from customers."))}">${g("Bill of Supply (composition)")}</span>`:`<span class="badge badge-success">${g("Tax Invoice")} · ${k==="INTER"?"IGST":"CGST + SGST"}</span>
          <input class="form-control" id="bill-cust-gstin" style="width:175px;" maxlength="15" placeholder="${s(g("Customer GSTIN (optional)"))}" title="${s(g("Give the GSTIN of a registered customer so they can claim input tax credit (B2B)."))}" aria-label="Customer GSTIN" value="${s(y.gstin)}">
          <select class="form-control" id="bill-pos" style="width:190px;" aria-label="Place of supply" title="${s(g("Place of supply. Your own State gives CGST + SGST; another State gives IGST."))}"><option value="">${g("Place of supply")}: ${s(Oe[N.stateCode]||N.stateCode)}</option>${Object.entries(Oe).filter(([e])=>e!==N.stateCode&&!["97","99"].includes(e)).map(([e,t])=>`<option value="${e}" ${y.pos===e?"selected":""}>${e} ${s(t)}</option>`).join("")}</select>`}
          <span id="bill-gstin-msg" style="font-size:12px; color:#B42318;"></span>
        </div>
      </div>

      <!-- Customer Lookup Strip -->
      <div class="grid-3" style="margin-bottom:14px; background:var(--color-surface-alt); padding:12px; border-radius:var(--radius-sm);">
        <div class="form-group">
          <label class="form-label">Customer Mobile (type to search) <span class="req">*</span></label>
          <input type="tel" class="form-control" id="bill-cust-mobile" maxlength="10" placeholder="Type part of the mobile or 10 digits..." value="${s(m?.mobile||A.mobile||"")}">
        </div>
        <div class="form-group">
          <label class="form-label">Customer Full Name <span class="req">*</span></label>
          <input type="text" class="form-control" id="bill-cust-name" placeholder="Citizen Full Name" value="${s(m?.name||A.name||"")}">
        </div>
        <div class="form-group">
          <label class="form-label">Invoice Date</label>
          <input type="date" class="form-control" id="bill-date" value="${$?s($.date):X()}" ${$?'disabled title="A revised invoice keeps the date of the original"':""}>
        </div>
      </div>

      ${ae?`<div class="callout success" style="margin-bottom:12px;">
              <div>
                <strong>Matched Customer 360°:</strong> ${s(m.name)} (${s(m.id)}) |
                Previous Visits: <strong>${ae.metrics.totalVisits}</strong> |
                Pending Due: <strong>${n(ae.metrics.outstandingDuePaise)}</strong> |
                Available Advance: <strong>${n(me)}</strong>
                ${ie.enabled?` | Loyalty points: <strong id="bill-loy-bal">${M}</strong> (worth ${n(Math.round(M*ie.pointValueRupees*100))})${M>0&&!$?` <label style="display:inline-flex; gap:4px; align-items:center; margin-left:6px;">Use <input type="number" min="0" max="${M}" step="1" class="form-control" id="bill-loy-use" value="${C||""}" style="width:80px; display:inline-block; padding:2px 6px;"> points on this bill</label>`:""}`:""}
              </div>
              <button type="button" class="btn btn-xs btn-outline" id="bill-clear-cust">Clear</button>
            </div>`:""}

      <!-- Quick Service Picker Bar -->
      <div style="display:flex; gap:8px; align-items:center; margin-bottom:12px; flex-wrap:wrap;">
        <select class="form-control" id="bill-add-service-select" style="max-width:340px;">
          ${p.filter(e=>e.active!==!1).map(e=>`<option value="${s(e.id)}" ${ue===e.id?"selected":""}>${s(e.name)} — ${n(e.customerPricePaise)} (Govt: ${n(e.govtFeePaise)})</option>`).join("")}
        </select>
        <button type="button" class="btn btn-teal" id="bill-add-line-btn">Add Service to Visit</button>
        <button type="button" class="btn btn-outline" id="bill-quick-edit-srv-btn" title="Edit the selected service in the catalogue">Edit Selected Service</button>
        <button type="button" class="btn btn-gold" id="bill-quick-new-srv-btn" title="Create a brand-new service and add to list">Create New Service</button>
        <button type="button" class="btn btn-outline" id="bill-add-five-demo-btn" title="Add 5 common citizen services in one click">5-Service Preset</button>
      </div>
      ${H.length?`<div style="display:flex; gap:8px; align-items:center; margin:-4px 0 12px; flex-wrap:wrap;">
        <select class="form-control" id="bill-add-item-select" style="max-width:420px;">
          ${H.map(e=>`<option value="${s(e.id)}">${s(e.name)} — ${n(e.sellingPricePaise||0)} ${e.priceIncludesGst?"(incl. GST)":"(excl. GST)"} · stock ${s(e.currentStock)} ${s(e.unit||"")}</option>`).join("")}
        </select>
        <button type="button" class="btn btn-outline" id="bill-add-item-btn" title="Sell an item from Stock & Inventory on this bill">Add Item from Stock</button>
      </div>`:""}

      ${V?(()=>{const e=V==="EDIT"?p.find(t=>t.id===ue)||p[0]:null;return`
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
                      ${Pt.map(t=>`<option value="${s(t)}" ${e?.category===t?"selected":""}>${s(t)}</option>`).join("")}
                    </select>
                  </div>
                  <div class="form-group">
                    <label class="form-label">Customer Price (₹) <span class="req">*</span></label>
                    <input type="number" step="0.01" min="0" class="form-control" name="customerPrice" required value="${e?D(e.customerPricePaise):"100"}">
                  </div>
                  <div class="form-group">
                    <label class="form-label">Govt / Challan Fee (₹)</label>
                    <input type="number" step="0.01" min="0" class="form-control" name="govtFee" value="${e?D(e.govtFeePaise):"0"}">
                  </div>
                  ${N.type==="REGULAR"?`<div class="form-group">
                    <label class="form-label">${g("GST on this price")}</label>
                    <select class="form-control" name="gstPricing">
                      <option value="PLUS" ${e?.priceIncludesGst?"":"selected"}>${g("Price + GST (GST added on top)")}</option>
                      <option value="INCL" ${e?.priceIncludesGst?"selected":""}>${g("Price includes GST")}</option>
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
              ${q?'<th style="width:110px;">GST %</th>':""}
              <th class="num">Service Rev</th>
              <th class="num">Line Total</th>
              <th>Track App?</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            ${se.map((e,t)=>`
              <tr>
                <td>${t+1}</td>
                <td>
                  <input type="text" class="form-control" data-ln-field="serviceName" data-idx="${t}" value="${s(e.serviceName)}">
                  ${e.kind==="PRODUCT"?`<small style="color:var(--color-text-muted);">Stock item${e.sac?` · HSN ${s(e.sac)}`:""} · price ${e.priceIncludesGst?"includes":"excludes"} GST${_(e.itemId)!==null&&_(e.itemId)<0?` · <strong style="color:var(--color-danger);">Stock will go negative (${s(_(e.itemId))})</strong>`:_(e.itemId)!==null?` · stock after bill ${s(_(e.itemId))}`:""}</small>`:""}
                </td>
                <td>
                  <input type="number" min="${e.kind==="PRODUCT"?"0.001":"1"}" step="${e.kind==="PRODUCT"?"any":"1"}" class="form-control" data-ln-field="qty" data-idx="${t}" value="${e.qty}">
                </td>
                <td>
                  <input type="number" step="0.01" min="0" class="form-control" data-ln-field="rate" data-idx="${t}" value="${D(e.unitRatePaise)}">
                </td>
                <td>
                  ${e.kind==="PRODUCT"?'<span style="color:var(--color-text-muted);">—</span>':`<input type="number" step="0.01" min="0" class="form-control" data-ln-field="govtFee" data-idx="${t}" value="${D(e.unitGovtFeePaise)}">`}
                </td>
                <td>
                  <input type="number" step="0.01" min="0" class="form-control" data-ln-field="discount" data-idx="${t}" value="${D(e.discountPaise)}">
                </td>
                ${q?`<td><select class="form-control" data-ln-field="gstRate" data-idx="${t}" title="GST on the service charge only (never on the government fee)">${!r[t]?.gstExempt&&(e.gstRate===null||e.gstRate===void 0||e.gstRate==="")?'<option value="" selected>Choose</option>':""}${[...new Set([...Je,...e.gstRate!==""&&e.gstRate!=null?[Number(e.gstRate)]:[]])].sort((i,o)=>i-o).map(i=>`<option value="${i}" ${!r[t]?.gstExempt&&e.gstRate===i?"selected":""}>${i}%</option>`).join("")}<option value="EX" ${r[t]?.gstExempt?"selected":""}>${g("Exempt")}</option></select>
                    <label style="font-size:11px; display:flex; gap:4px; align-items:center; margin-top:2px;" title="${s(g("Tick when the rate you typed already includes GST"))}"><input type="checkbox" data-ln-field="priceIncludesGst" data-idx="${t}" ${r[t]?.priceIncludesGst?"checked":""}> ${g("incl. GST")}</label></td>`:""}
                <td class="num" style="color:var(--color-success); font-weight:600;">${n(e.lineServiceChargePaise)}</td>
                <td class="num"><strong>${n(e.lineTotalPaise)}</strong></td>
                <td>
                  ${e.kind==="PRODUCT"?"—":`<input type="checkbox" data-ln-field="createPendingTask" data-idx="${t}" ${e.createPendingTask?"checked":""} title="Create Application Tracking record">`}
                </td>
                <td>
                  <button type="button" class="btn btn-xs btn-danger" data-remove-ln="${t}">×</button>
                </td>
              </tr>
              ${e.kind==="PRODUCT"?"":`<tr class="ln-refs-row"><td></td><td colspan="${q?10:9}" style="padding-top:0;">
                <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;"><small style="color:var(--color-text-muted);">Reference numbers (optional, printed on the invoice):</small>
                <input type="text" class="form-control" style="max-width:190px; padding:4px 6px; font-size:12px;" maxlength="60" data-ln-field="appRefNo" data-idx="${t}" value="${s(/^REF-\d+$/.test(e.appRefNo||"")?"":e.appRefNo||"")}" placeholder="Application No.">
                <input type="text" class="form-control" style="max-width:190px; padding:4px 6px; font-size:12px;" maxlength="60" data-ln-field="ackNo" data-idx="${t}" value="${s(e.ackNo||"")}" placeholder="Acknowledgement No.">
                <input type="text" class="form-control" style="max-width:190px; padding:4px 6px; font-size:12px;" maxlength="60" data-ln-field="trackNo" data-idx="${t}" value="${s(e.trackNo||"")}" placeholder="Tracking No.">
                </div>${(e.lineGovtFeePaise||0)+(e.lineThirdPartyPaise||0)>0?`<div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center; margin-top:4px;"><small style="color:var(--color-text-muted);">Govt / portal fee ${n((e.lineGovtFeePaise||0)+(e.lineThirdPartyPaise||0))} paid from:</small>
                <select class="form-control" style="max-width:200px; padding:4px 6px; font-size:12px;" data-ln-field="feePaidFrom" data-idx="${t}" aria-label="Account the government fee was paid from"><option value="">Not paid to portal yet</option>${Ke.map(i=>`<option value="${s(i.id)}" ${r[t]?.feePaidFrom===i.id?"selected":""}>${s(i.name)}</option>`).join("")}</select>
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
              ${Q.map(e=>`<option value="${s(e.id)}" ${e.id===G?"selected":""}>${s(e.name)}${e.role?` (${s(e.role)})`:""}</option>`).join("")}
            </select>
            ${Q.length===0?'<span class="form-hint">Add staff in Staff Commission to track commission per bill.</span>':""}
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
              <input type="number" step="0.01" min="0" max="${D(me)}" class="form-control" id="bill-advance-adj" value="0">
              <span class="form-hint">Available Advance: ${n(me)}</span>
            </div>
            <div class="form-group">
              <label class="form-label">Amount Paid Now (₹)</label>
              <input type="number" step="0.01" min="0" class="form-control" id="bill-paid-now" value="${D(U).toFixed(2)}">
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
            <strong style="font-family:var(--font-mono); color:var(--color-warning);">${n(Ie)}</strong>
          </div>
          <div style="display:flex; justify-content:space-between; margin-bottom:5px;">
            <span>Centre Taxable Service Revenue:</span>
            <strong style="font-family:var(--font-mono); color:var(--color-success);">${n(we)}</strong>
          </div>
          ${q?`<div style="display:flex; justify-content:space-between; margin-bottom:5px;">
                  <span>${k==="INTRA"?"CGST + SGST":"IGST"} on Service Charge:</span>
                  <strong style="font-family:var(--font-mono);">${n(Te)}</strong>
                </div>`:""}
          <div style="display:flex; justify-content:space-between; margin-bottom:8px; font-size:12px; color:var(--color-text-muted);">
            <span title="${s(g("Every bill is rounded to the nearest rupee: 49 paise or less down, 50 paise or more up."))}">${g("Round off (to the nearest rupee)")}</span>
            <span>${Ne<0?"−":"+"}${n(Math.abs(Ne))}</span>
          </div>
          <div style="display:flex; justify-content:space-between; padding-top:8px; border-top:2px solid var(--color-border-strong); font-size:17px; font-weight:800;">
            <span>Grand Total Payable:</span>
            <span style="font-family:var(--font-mono); color:var(--color-navy);">${n(U)}</span>
          </div>
          <div style="font-size:11.5px; color:var(--color-text-muted); margin:6px 0 12px;">
            <em>${s(St(U))}</em>
          </div>
          ${$?`<div class="callout warning" id="bill-edit-box" style="margin-bottom:8px; display:block;">
              <strong>Editing invoice <span data-no-i18n>${s($.invoiceNo)}</span>.</strong> Saving issues the revised invoice <b data-no-i18n>${s($.nextNo)}</b> with the same date and cancels the original with a credit note (money, stock and books are reversed and posted again).
              <div class="form-group" style="margin-top:6px;"><label class="form-label" for="bill-edit-reason">Reason for editing <span class="req">*</span></label><input type="text" class="form-control" id="bill-edit-reason" maxlength="150" placeholder="e.g. wrong service selected, customer name corrected"></div>
              <button type="button" class="btn btn-xs btn-outline" id="bill-edit-stop">Stop editing</button>
            </div>`:""}
          <button type="button" class="btn btn-primary" id="bill-submit-btn" style="width:100%; padding:10px; font-size:14px;">
            ${$?"Save revised invoice":"Generate Invoice & Post to Ledger"}
          </button>
        </div>
      </div>
    </div>

    <!-- Bottom Section: Invoice Register & Print / Thermal Receipt Preview -->
    <div class="grid-2">
      <div class="card">
        <div class="card-header">
          <div class="card-title">Recent Invoices (${le.length})</div>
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
              ${le.length===0?'<tr><td colspan="7" style="text-align:center; padding:18px;">No invoices generated yet.</td></tr>':le.map(e=>`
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
                          ${e.status!=="CANCELLED"&&Y("cancel_invoice")?`<button class="btn btn-xs btn-outline" data-edit-bill="${s(e.id)}" title="Edit this invoice: a revised invoice is issued and the original is cancelled with a credit note">Edit</button>`:""}
                          ${e.status!=="CANCELLED"&&(e.duePaise||0)>0&&Y("reverse_voucher")?`<button class="btn btn-xs btn-outline" data-credit-note="${s(e.id)}" title="Reduce the service charge on this bill after billing">Credit note</button>`:""}
                          ${(e.govtFeeTotalPaise||0)+(e.thirdPartyTotalPaise||0)>0&&Y("view_books")?`<button class="btn btn-xs btn-outline" data-fee-chain="${s(e.id)}" title="Government fee: paid to portal and recovered from customer">Fee chain</button>`:""}
                          ${e.status!=="CANCELLED"&&Y("cancel_invoice")?`<button class="btn btn-xs btn-danger" data-cancel-bill="${s(e.id)}" title="Cancel with Credit Note">Cancel</button>`:""}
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
                    <button class="pill-tab ${Z==="A4"?"active":""}" data-fmt="A4">A4 Invoice</button>
                    <button class="pill-tab ${Z==="THERMAL"?"active":""}" data-fmt="THERMAL">80mm Thermal</button>
                  </div>
                  <button class="btn btn-xs btn-primary" id="bill-print-btn">Print</button>
                  <button class="btn btn-xs btn-outline" id="bill-pdf-btn">PDF</button>
                  <a href="${s(xt(P.customerMobile,Tt(he(),"invoice",{customerName:P.customerName,centreName:b?.centreName||"VLE360 Centre",invoiceNo:P.invoiceNo,totalAmount:n(P.grandTotalPaise),paidAmount:n(P.paidPaise),dueAmount:n(P.duePaise)},b?.whatsappTemplates)+(_e(P,b||{})?`

${Ct(he(),n(P.duePaise),b.upiId)}`:"")+et(b,he())))}" target="_blank" rel="noopener" class="btn btn-xs btn-success">WhatsApp</a>
                </div>`:""}
        </div>
        <div id="printable-area">
          ${P?We(P,b,Z):'<p style="padding:20px; color:var(--color-text-muted); text-align:center;">Generate or select an invoice to preview A4 and Thermal layouts.</p>'}
        </div>
      </div>
    </div>
  `;const j=a.querySelector("#bill-cust-mobile"),oe=a.querySelector("#bill-cust-name");if(j?.addEventListener("input",()=>{const e=j.value.replace(/\D/g,"").slice(-10);if(m||(A.mobile=j.value),e.length===10){const t=c.filter(i=>i.mobile===e);if(t.length===1)m=t[0],f(a,l);else if(t.length>1){let i=a.querySelector("#bill-family-pick");i||(i=document.createElement("div"),i.id="bill-family-pick",i.className="callout info",j.closest(".form-group, div")?.after(i)),i.innerHTML=`<div><strong>This mobile is used by a family:</strong> ${t.map(o=>`<button type="button" class="btn btn-xs btn-outline" data-pickcust="${s(o.id)}"><span data-no-i18n>${s(o.name)}</span>${o.relation?` · ${s(o.relation)}`:""}</button>`).join(" ")}</div>`,i.querySelectorAll("[data-pickcust]").forEach(o=>o.addEventListener("click",()=>{m=t.find(d=>d.id===o.dataset.pickcust),f(a,l)}))}}}),oe?.addEventListener("input",()=>{m||(A.name=oe.value)}),!m){const e=t=>{m=t,f(a,l)};je(j,{getList:()=>c,onPick:e,mode:"mobile"}),je(oe,{getList:()=>c,onPick:e,mode:"name"})}a.querySelector("#bill-loy-use")?.addEventListener("change",e=>{C=Math.max(0,Math.min(M,Math.floor(Number(e.target.value)||0))),e.target.value=C||""}),a.querySelector("#bill-clear-cust")?.addEventListener("click",()=>{m=null,C=0,A={mobile:"",name:""},f(a,l)}),a.querySelector("#bill-add-line-btn")?.addEventListener("click",()=>{const e=a.querySelector("#bill-add-service-select")?.value,t=p.find(i=>i.id===e)||p[0];t&&(r.push({id:B("LN"),serviceId:t.id,serviceName:t.name,category:t.category,qty:1,ratePaise:t.customerPricePaise,govtFeePaise:t.govtFeePaise,thirdPartyPaise:t.thirdPartyPaise||0,priceIncludesGst:!!t.priceIncludesGst,gstExempt:!!t.gstExempt,commissionPaise:t.commissionPaise||0,discountPaise:0,gstApplicable:L(t)>0,gstRate:L(t),sac:t.sac||"",createPendingTask:t.category==="Government & Citizen Services"}),O().catch(()=>{}),f(a,l))}),a.querySelector("#bill-add-item-btn")?.addEventListener("click",()=>{const e=H.find(t=>t.id===a.querySelector("#bill-add-item-select")?.value);e&&(r.push({id:B("LN"),kind:"PRODUCT",itemId:e.id,unit:e.unit||"",serviceName:e.name,qty:1,ratePaise:Number(e.sellingPricePaise)||0,directCostPaise:Number(e.purchasePricePaise)||0,priceIncludesGst:!!e.priceIncludesGst,gstRate:e.gstRate===void 0||e.gstRate===null||e.gstRate===""?null:Number(e.gstRate),gstApplicable:L(e)>0,sac:e.hsn||"",discountPaise:0}),Number(e.sellingPricePaise)>0||alert("This item has no selling price yet. Type the price in the Rate column, or set it in Stock & Inventory → Items."),O().catch(()=>{}),f(a,l))}),a.querySelector("#bill-quick-edit-srv-btn")?.addEventListener("click",()=>{ue=a.querySelector("#bill-add-service-select")?.value||p[0]?.id,V="EDIT",f(a,l)}),a.querySelector("#bill-quick-new-srv-btn")?.addEventListener("click",()=>{V="CREATE",f(a,l)}),a.querySelector("#bill-close-quick-srv")?.addEventListener("click",()=>{V=null,f(a,l)}),a.querySelector("#bill-quick-srv-form")?.addEventListener("submit",async e=>{e.preventDefault();const t=new FormData(e.target),i=!t.get("id"),o=T(t.get("customerPrice")),d=T(t.get("govtFee")),w=i?null:p.find(R=>R.id===t.get("id")),h=await Fe("services",{...w,id:t.get("id")||B("SRV"),name:t.get("name").trim(),category:t.get("category"),state:w?.state||"Kerala / All India",customerPricePaise:o,govtFeePaise:d,thirdPartyPaise:0,serviceChargePaise:Math.max(0,o-d),priceIncludesGst:t.get("gstPricing")?t.get("gstPricing")==="INCL":!!w?.priceIncludesGst,commissionPaise:w?.commissionPaise||0,gstApplicable:L(w||{})>0,gstRate:L(w||{}),sac:w?.sac||"",turnaroundTime:w?.turnaroundTime||"Same Day",checklist:w?.checklist||"",active:!0});ue=h.id,V=null,i?r.push({id:B("LN"),serviceId:h.id,serviceName:h.name,category:h.category,qty:1,ratePaise:h.customerPricePaise,govtFeePaise:h.govtFeePaise,thirdPartyPaise:0,priceIncludesGst:!!h.priceIncludesGst,commissionPaise:0,discountPaise:0,gstApplicable:L(h)>0,gstRate:L(h),createPendingTask:h.category==="Government & Citizen Services"}):r.forEach(R=>{R.serviceId===h.id&&(R.serviceName=h.name,R.ratePaise=h.customerPricePaise,R.govtFeePaise=h.govtFeePaise,R.priceIncludesGst=!!h.priceIncludesGst)}),ht("SERVICE_UPDATED",{id:h.id}),await f(a,l)}),a.querySelector("#bill-add-five-demo-btn")?.addEventListener("click",()=>{r=p.slice(0,5).map(e=>({id:B("LN"),serviceId:e.id,serviceName:e.name,category:e.category,qty:e.id==="SRV-PRINT-BW"?10:1,ratePaise:e.customerPricePaise,govtFeePaise:e.govtFeePaise,thirdPartyPaise:e.thirdPartyPaise||0,priceIncludesGst:!!e.priceIncludesGst,gstExempt:!!e.gstExempt,commissionPaise:e.commissionPaise||0,discountPaise:0,gstApplicable:L(e)>0,gstRate:L(e),sac:e.sac||"",createPendingTask:e.category==="Government & Citizen Services"})),f(a,l)}),a.querySelectorAll("[data-ln-field]").forEach(e=>{e.addEventListener("change",async()=>{const t=Number(e.getAttribute("data-idx")),i=e.getAttribute("data-ln-field"),o=r[t];o&&(i==="serviceName"?o.serviceName=e.value:i==="qty"?o.qty=o.kind==="PRODUCT"?Math.max(.001,Math.round((Number(e.value)||1)*1e3)/1e3):Math.max(1,Number(e.value)||1):i==="appRefNo"||i==="ackNo"||i==="trackNo"?o[i]=String(e.value||"").trim().slice(0,60):i==="feePaidFrom"?o.feePaidFrom=e.value||"":i==="feeProviderRef"?o.feeProviderRef=String(e.value||"").trim().slice(0,80):i==="feeStatus"?o.feeStatus=e.value==="PENDING"?"PENDING":"SUCCESS":i==="rate"?o.ratePaise=T(e.value):i==="govtFee"?o.govtFeePaise=T(e.value):i==="discount"?o.discountPaise=T(e.value):i==="gstRate"?(o.gstExempt=e.value==="EX",o.gstRate=e.value===""?null:e.value==="EX"?0:Math.max(0,Number(e.value)||0),o.gstApplicable=o.gstRate>0):i==="priceIncludesGst"?o.priceIncludesGst=e.checked:i==="createPendingTask"&&(o.createPendingTask=e.checked),await O(),f(a,l))})}),a.querySelectorAll("[data-fee-warn]").forEach(async e=>{const t=r[Number(e.getAttribute("data-fee-warn"))];if(t?.feePaidFrom)try{const{walletWarning:i}=await import("../core/wallets.js");e.textContent=await i(t.feePaidFrom,((t.govtFeePaise||0)+(t.thirdPartyPaise||0))*(t.qty||1))}catch{}}),["#bill-cust-gstin","#bill-pos"].forEach(e=>a.querySelector(e)?.addEventListener("change",async t=>{if(e==="#bill-cust-gstin"){const i=String(t.target.value||"").toUpperCase().replace(/[^0-9A-Z]/g,"");if(i){const{gstinProblem:o}=await import("../core/gst.js"),d=o(i);if(d){a.querySelector("#bill-gstin-msg").textContent=d;return}}y.gstin=i,i&&!y.pos&&(y.pos=i.slice(0,2)===N.stateCode?"":i.slice(0,2))}else y.pos=String(t.target.value||"").replace(/\D/g,"").slice(0,2);await O(),f(a,l)})),a.querySelectorAll("[data-remove-ln]").forEach(e=>{e.addEventListener("click",async()=>{const t=Number(e.getAttribute("data-remove-ln"));t>=0&&t<r.length&&(r.splice(t,1),await O(),f(a,l))})});const E=a.querySelector("#bill-paid-now"),ne=a.querySelector("#bill-advance-adj"),Ee=a.querySelector("#bill-due-preview"),x=a.querySelector("#bill-pay-mode");a.querySelector("#bill-staff")?.addEventListener("change",e=>{G=e.target.value;try{localStorage.setItem("vlebook_last_staff",G)}catch{}});const re=()=>{const e=T(E?.value||0),t=T(ne?.value||0),i=Math.max(0,U-e-t);Ee&&(Ee.value=n(i))};E?.addEventListener("input",re),ne?.addEventListener("input",re);const ke=a.querySelector("#bill-split"),ce=[...a.querySelectorAll("[data-split]")],ve=()=>ce.map(e=>({mode:e.dataset.split,amountPaise:T(e.value||0)})).filter(e=>e.amountPaise>0),Ae=()=>{if(x?.value!=="SPLIT"||!E)return;const e=ve().reduce((o,d)=>o+d.amountPaise,0);E.value=D(e).toFixed(2);const t=Math.max(0,U-T(ne?.value||0)),i=a.querySelector("#bill-split-sum");i&&(i.textContent=e>t?`The parts add up to ${n(e)}, more than the bill (${n(t)}). Correct an amount.`:`Paid now: ${n(e)} of ${n(t)}.`,i.style.color=e>t?"var(--color-danger)":""),re()};ce.forEach(e=>e.addEventListener("input",Ae));const fe=a.querySelector("#bill-split-btn");fe?.addEventListener("click",()=>{x&&(x.value=x.value==="SPLIT"?"CASH":"SPLIT",x.dispatchEvent(new Event("change")),x.value==="SPLIT"&&ce[0]?.focus())}),x?.addEventListener("change",()=>{fe&&(fe.textContent=x.value==="SPLIT"?"✕ Single payment mode":"＋ Split payment (cash + UPI / bank)")}),x?.addEventListener("change",()=>{const e=x.value==="SPLIT";if(ke&&(ke.hidden=!e),E&&(E.readOnly=e),e){const t=ce.find(i=>i.dataset.split==="CASH");t&&!ve().length&&(t.value=E?.value||""),Ae()}x.value==="CREDIT"&&E&&(E.value="0.00",re())}),a.querySelector("#bill-submit-btn")?.addEventListener("click",async()=>{const e=j?.value.trim()||"",t=oe?.value.trim()||"Walk-in Citizen",i=a.querySelector("#bill-date")?.value||X(),o=x?.value||"CASH",d=o==="SPLIT"?ve():[];if(o==="SPLIT"&&!d.length){alert(g("Split payment: enter the amount received in cash, UPI, bank or card."));return}const w=o==="CREDIT"?0:o==="SPLIT"?d.reduce((u,W)=>u+W.amountPaise,0):T(E?.value||0),h=T(ne?.value||0),R=a.querySelector("#bill-notes")?.value||"";if(r.length===0){alert("Add at least one service to the visit before generating the invoice.");return}const Re=e.replace(/\D/g,"");if(Re&&Re.length!==10){alert("Customer mobile must be 10 digits (or leave it blank for a walk-in).");return}if((await ot()).tier==="BASIC"){const u=X(),W=z=>{if(z.date)return String(z.date).slice(0,10);const pe=new Date(z.createdAt||0);return Number.isNaN(pe.getTime())?"":`${pe.getFullYear()}-${String(pe.getMonth()+1).padStart(2,"0")}-${String(pe.getDate()).padStart(2,"0")}`};if((await F("bills")).filter(z=>W(z)===u&&z.status!=="CANCELLED").length>=nt){alert("Basic mode allows one invoice a day, and today's invoice is already made. Buy or renew a licence in Users & Licence to make unlimited invoices.");return}}const Le=q?r.filter(u=>u.kind==="PRODUCT"&&(u.gstRate===null||u.gstRate===void 0||u.gstRate==="")):[];if(Le.length){alert(`${g("Choose the GST rate for these items in the GST % column (or in Stock & Inventory):")} ${Le.map(u=>u.serviceName).join(", ")}`);return}const Ge=Object.keys(ee).map(u=>({id:u,left:_(u),name:H.find(W=>W.id===u)?.name})).filter(u=>u.left!==null&&u.left<0);if(Ge.length&&!confirm(`Negative stock alert:
${Ge.map(u=>`${u.name}: stock after this bill ${u.left}`).join(`
`)}

The software stock is less than the quantity billed. Save the bill anyway? (Record the missing purchase or a physical stock check later.)`))return;const qe=$?(a.querySelector("#bill-edit-reason")?.value||"").trim():"";if($&&qe.length<5){alert(g("Enter the reason for editing this invoice (at least 5 characters).")),a.querySelector("#bill-edit-reason")?.focus();return}let ge=r,de={points:0,paise:0};!$&&C>0&&m&&(ge=structuredClone(r),de=K.applyRedemption(ge,C,ie,await K.balance(m.id)));let be;try{be=await($?u=>ft($.id,u,qe):vt)({date:i,customerId:m?.id||null,customerName:t,customerMobile:e,gstMode:k,...q&&y.gstin?{customerGstin:y.gstin}:{},...q&&y.pos?{placeOfSupply:y.pos}:{},applyRoundOff:ze,items:ge,paidPaise:w,advanceAdjustedPaise:h,paymentMode:o==="SPLIT"?d.length===1?d[0].mode:"SPLIT":o,...o==="SPLIT"?{splits:d}:{},staffId:G||null,staffName:Q.find(u=>u.id===G)?.name||"",notes:R})}catch(u){alert(u.message||"Could not create the invoice.");return}de.points&&await K.recordRedemption(be,de.points,de.paise).catch(()=>{}),C=0,J=be.id,$=null,y={gstin:"",pos:""},r=[],m=null,C=0,A={mobile:"",name:""},await Be("drafts","DRAFT_BILLING_VISIT",{notifyAutosave:!1}),await f(a,l)}),a.querySelectorAll("[data-view-bill]").forEach(e=>{e.addEventListener("click",()=>{J=e.getAttribute("data-view-bill"),f(a,l)})}),a.querySelectorAll("[data-dup-bill]").forEach(e=>{e.addEventListener("click",async()=>{const t=S.find(i=>i.id===e.getAttribute("data-dup-bill"));t&&(r=(t.items||[]).map(i=>({...i,id:B("LN"),ratePaise:i.unitRatePaise,govtFeePaise:i.unitGovtFeePaise,thirdPartyPaise:i.unitThirdPartyPaise,directCostPaise:i.unitDirectCostPaise,commissionPaise:i.unitCommissionPaise})),await O(),f(a,l))})}),a.querySelectorAll("[data-edit-bill]").forEach(e=>e.addEventListener("click",async()=>{const t=S.find(d=>d.id===e.getAttribute("data-edit-bill"));if(!t||r.length&&!confirm(g("The bill you are making now will be replaced by the invoice to edit. Continue?")))return;r=(t.items||[]).map(d=>({...d,id:B("LN"),ratePaise:d.unitRatePaise,govtFeePaise:d.unitGovtFeePaise,thirdPartyPaise:d.unitThirdPartyPaise,directCostPaise:d.unitDirectCostPaise,commissionPaise:d.unitCommissionPaise})),m=c.find(d=>d.id===t.customerId)||null,A={mobile:t.customerMobile||"",name:t.customerName||""},y={gstin:t.customerGstin||"",pos:t.placeOfSupply||""};const i=String(t.invoiceNo).replace(/-R\d+$/,"");let o=1;for(;S.some(d=>d.invoiceNo===`${i}-R${o}`);)o++;$={id:t.id,invoiceNo:t.invoiceNo,date:t.date,nextNo:`${i}-R${o}`},await O(),await f(a,l),a.querySelector("#bill-edit-reason")?.scrollIntoView({block:"center"})})),a.querySelector("#bill-edit-stop")?.addEventListener("click",async()=>{$=null,r=[],m=null,C=0,A={mobile:"",name:""},y={gstin:"",pos:""},await Be("drafts","DRAFT_BILLING_VISIT",{notifyAutosave:!1}),await f(a,l)}),a.querySelectorAll("[data-credit-note]").forEach(e=>e.addEventListener("click",async()=>{const{creditNoteDialog:t}=await import("./books-ops.js");t(e.getAttribute("data-credit-note"),()=>f(a,l))})),a.querySelectorAll("[data-fee-chain]").forEach(e=>e.addEventListener("click",async()=>{const{showFeeChain:t}=await import("./books.js");t(e.getAttribute("data-fee-chain")).catch(i=>alert(i.message))})),a.querySelectorAll("[data-cancel-bill]").forEach(e=>{e.addEventListener("click",async()=>{const t=e.getAttribute("data-cancel-bill");if(!Y("cancel_invoice"))return alert("You do not have permission to do this. Please ask the Owner.");await gt(t,"Operator issued cancellation & credit note"),await f(a,l)})}),a.querySelectorAll("[data-jump-c360]").forEach(e=>{e.addEventListener("click",t=>{t.preventDefault();const i=e.getAttribute("data-jump-c360");l("customers",i)})}),a.querySelectorAll("[data-fmt]").forEach(e=>{e.addEventListener("click",()=>{Z=e.getAttribute("data-fmt"),f(a,l)})}),a.querySelector("#bill-print-btn")?.addEventListener("click",()=>{P&&wt(We(P,b,Z))}),a.querySelector("#bill-pdf-btn")?.addEventListener("click",async()=>{if(!P)return;const e=await lt(De(P,b||{},{reviewUrl:Ye(b)}));It(e,`Invoice_${P.invoiceNo}.pdf`,"application/pdf")})}function Ve(a){const l=a?.documentType||(Qe(a)?"TAX_INVOICE":"BILL");return l==="TAX_INVOICE"?"TAX INVOICE":l==="BILL_OF_SUPPLY"?"BILL OF SUPPLY":""}function He(a){return a?.gstMode==="COMPOSITION"?"Composition taxable person, not eligible to collect tax on supplies.":""}function Qe(a){return a?.gstMode==="INTRA"||a?.gstMode==="INTER"}function Wt(a){return(a?.items||[]).some(l=>l.sac)}function Nt(a){if(!Qe(a))return"";const l=(p,c)=>`<div style="display:flex; justify-content:space-between;"><span>${p}:</span><span>${n(c)}</span></div>`;return a.gstMode==="INTER"?l("IGST",a.igstPaise||0):l("CGST",a.cgstPaise||0)+l("SGST",a.sgstPaise||0)}function Et(a,l){const p=_e(a,l||{});if(!p)return"";try{const c=Ue(p.url,"M"),S=c.size+8;let b="";for(let v=0;v<c.size;v++)for(let I=0;I<c.size;I++)c.modules[v][I]&&(b+=`M${I+4} ${v+4}h1v1h-1z`);return`<div style="text-align:center; margin-top:6px;"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}" style="width:30mm;height:30mm;" role="img" aria-label="UPI QR code" shape-rendering="crispEdges"><rect width="${S}" height="${S}" fill="#fff"/><path d="${b}" fill="#000"/></svg><div style="font-size:10px;"><b>Scan to pay by UPI</b> <b data-no-i18n>${n(p.duePaise)}</b></div><div style="font-size:9px;" data-no-i18n>${s(p.id)}</div></div>`}catch{return""}}function We(a,l,p="A4"){return p==="THERMAL"?`
      <div class="invoice-sheet-thermal">
        <div style="text-align:center; border-bottom:1px dashed #000; padding-bottom:6px; margin-bottom:6px;">
          ${at(l,"display:block; margin:0 auto 4px; max-height:42px; max-width:60%; filter:grayscale(1);")}
          <strong style="font-size:13px;">${s(l?.centreName||"VLE360 Centre")}</strong><br>
          <span>${s(l?.address||"")}</span><br>
          <span>Mob: ${s(l?.mobile||"")}</span>
          ${a.centreGstin||a.gstMode&&a.gstMode!=="NONE"&&l?.gstin?`<br><span>GSTIN: ${s(a.centreGstin||l.gstin)}</span>`:""}${l?.akshayaId?`<br><span>Akshaya ID: ${s(l.akshayaId)}</span>`:""}${l?.cscId?`<br><span>CSC ID: ${s(l.cscId)}</span>`:""}
        </div>
        <div>
          ${Ve(a)?`<div style="text-align:center; font-weight:700;">${Ve(a)}</div>`:""}${He(a)?`<div style="text-align:center; font-size:9px;">${He(a)}</div>`:""}
          ${a.customerGstin?`<div>Cust GSTIN: ${s(a.customerGstin)}</div>`:""}
          <strong>Inv: ${s(a.invoiceNo)}</strong> | Date: ${s(a.date)}<br>
          Cust: ${s(a.customerName)} (${s(a.customerMobile||"")})
        </div>
        <div style="border-top:1px dashed #000; border-bottom:1px dashed #000; margin:6px 0; padding:4px 0;">
          ${(a.items||[]).map(c=>`
            <div style="display:flex; justify-content:space-between;">
              <span>${s(c.serviceName.slice(0,20))} x${c.qty}</span>
              <span>${n(c.lineTotalPaise)}</span>
            </div>${ut(c).map(([S,b])=>`<div style="font-size:10px;">${s(S)}: ${s(b)}</div>`).join("")}`).join("")}
        </div>
        <div style="display:flex; justify-content:space-between;"><span>Govt Fees:</span><span>${n(a.govtFeeTotalPaise)}</span></div>
        <div style="display:flex; justify-content:space-between;"><span>Service Charges:</span><span>${n(a.serviceChargeTotalPaise)}</span></div>
        ${Nt(a)}
        <div style="display:flex; justify-content:space-between;"><span>Round off:</span><span>${Number(a.roundOffPaise||0)<0?"-":"+"}${n(Math.abs(Number(a.roundOffPaise||0)))}</span></div>
        <div style="display:flex; justify-content:space-between; font-weight:700; font-size:13px; margin-top:4px;">
          <span>TOTAL:</span><span>${n(a.grandTotalPaise)}</span>
        </div>
        ${Array.isArray(a.paymentSplits)&&a.paymentSplits.length>1?a.paymentSplits.map(c=>`<div style="display:flex; justify-content:space-between;"><span>Paid (${s(c.mode)}):</span><span>${n(c.amountPaise)}</span></div>`).join(""):`<div style="display:flex; justify-content:space-between;"><span>Paid (${s(a.paymentMode)}):</span><span>${n(a.paidPaise)}</span></div>`}
        <div style="display:flex; justify-content:space-between;"><span>Balance Due:</span><span>${n(a.duePaise)}</span></div>
        ${Et(a,l)}
        ${it(l?.signatureImage)?`<div style="text-align:right; margin-top:8px;"><img src="${l.signatureImage}" alt="Signature" style="max-height:30px; max-width:55%; object-fit:contain; filter:grayscale(1);"><div style="font-size:9px;">Authorised Signatory</div></div>`:""}
        ${tt(l)}
        <div style="text-align:center; margin-top:8px; font-size:10px;">
          ${s(l?.footerNote||"Thank you for visiting!")}
        </div>
      </div>
    `:st(De(a,l||{},{reviewUrl:Ye(l)}))}function Ye(a){const l=String(a?.googleReviewUrl||"").trim();return a?.googleReviewQrEnabled&&l&&!ye(l)?l:""}export{f as renderBillingModule};
