import{getAllRecords as C,putRecord as L}from"../core/db.js";import{DENOMINATIONS as I,computeAccountBalances as q,computeDailyCounterSummary as j,calculateDenominationTotalPaise as x,saveDailyCounterClosing as M,recordAccountTransaction as U,txCashEffectPaise as $}from"../core/accounting.js";import{todayISO as w,formatINR as o,fromPaise as r,toPaise as m,esc as n,generateSimplePDFBlob as F,downloadFile as z}from"../core/utils.js";const W=["Rent","Electricity","Internet & Broadband","Staff Salary","Stationery","Printing Paper","Ink & Toner","Printer & PC Maintenance","Travel & Courier","Banking & Portal Charges","Software & Subscriptions","Other Expenses"];let p=w(),d={500:0,200:0,100:0,50:0,20:0,10:0,5:0,2:0,1:0};async function h(c){const[y,D,a,T,B]=await Promise.all([q(),C("transactions"),j(p),C("services"),C("bills")]),O=new Set(B.filter(e=>e.status==="CANCELLED").map(e=>e.id));a.existingClosing?.denominations&&(d={...d,...a.existingClosing.denominations});const P=x(d),b=P-a.expectedCashPaise,A=[...D].sort((e,t)=>String(t.createdAt||t.date).localeCompare(String(e.createdAt||e.date)));c.innerHTML=`
    <div class="module-header">
      <div class="module-title-group">
        <h1>Accounts, Day Book & Smart Counter Reconciliation</h1>
        <p>Multi-account balances, expense & transfer ledger, and physical denomination counter closing</p>
      </div>
      <div class="module-actions">
        <input type="date" class="form-control" id="acc-counter-date" value="${n(p)}" style="width:155px;">
        <button class="btn btn-outline" id="acc-export-closing-pdf">Download Counter Closing PDF</button>
      </div>
    </div>

    <!-- Account Balances Strip -->
    <div class="grid-kpi">
      ${y.map(e=>`
        <div class="kpi-card ${e.id==="ACC-CASH"?"success":e.id==="ACC-BANK"?"navy":"gold"}">
          <div class="kpi-label">${n(e.name)}</div>
          <div class="kpi-value">${o(e.currentBalancePaise)}</div>
          <div class="kpi-sub">
            Opening: ${o(e.openingPaise)}
            <button class="btn btn-xs btn-outline" data-edit-open="${n(e.id)}" style="margin-left:4px; padding:0 5px;">Set Opening</button>
          </div>
        </div>`).join("")}
    </div>

    <div class="grid-2">
      <!-- Smart Counter & Daily Denomination Reconciliation -->
      <div class="card">
        <div class="card-header">
          <div class="card-title">Smart Counter & Daily Cash Reconciliation (${n(p)})</div>
          ${a.existingClosing?.locked?'<span class="badge badge-warning">Day Locked</span>':'<span class="badge badge-info">Open for Reconciliation</span>'}
        </div>

        <div class="grid-2" style="gap:12px; margin-bottom:14px; font-size:12.5px; background:var(--color-surface-alt); padding:12px; border-radius:var(--radius-sm);">
          <div>
            <div style="display:flex; justify-content:space-between;"><span>Opening Cash:</span><strong>${o(a.openingCashPaise)}</strong></div>
            <div style="display:flex; justify-content:space-between; color:var(--color-success);"><span>+ Cash Receipts & Advances:</span><strong>${o(a.cashReceiptsPaise+a.cashAdvancesPaise)}</strong></div>
            <div style="display:flex; justify-content:space-between; color:var(--color-success);"><span>+ AEPS Cash Deposits / DMT:</span><strong>${o(a.aepsCashInPaise)}</strong></div>
            <div style="display:flex; justify-content:space-between; color:var(--color-success);"><span>+ Cash Transfers In:</span><strong>${o(a.cashTransfersInPaise)}</strong></div>
          </div>
          <div>
            <div style="display:flex; justify-content:space-between; color:var(--color-danger);"><span>- Cash Expenses:</span><strong>${o(a.cashExpensesPaise)}</strong></div>
            <div style="display:flex; justify-content:space-between; color:var(--color-danger);"><span>- Cash Refunds:</span><strong>${o(a.cashRefundsPaise)}</strong></div>
            <div style="display:flex; justify-content:space-between; color:var(--color-danger);"><span>- AEPS Cash Withdrawals:</span><strong>${o(a.aepsCashOutPaise)}</strong></div>
            <div style="display:flex; justify-content:space-between; color:var(--color-danger);"><span>- Cash Transfers Out:</span><strong>${o(a.cashTransfersOutPaise)}</strong></div>
          </div>
        </div>

        <!-- Indian Currency Denomination Table -->
        <div class="table-wrap" style="margin-bottom:12px;">
          <table class="data-table">
            <thead>
              <tr>
                <th>Note / Coin</th>
                <th style="width:120px;">Physical Count</th>
                <th class="num">Amount</th>
              </tr>
            </thead>
            <tbody>
              ${I.map(e=>`
                <tr>
                  <td><strong>₹${e}</strong></td>
                  <td>
                    <input type="number" min="0" class="form-control denom-input" data-denom="${e}" value="${Number(d[e]||0)}" style="padding:4px 8px;">
                  </td>
                  <td class="num" id="denom-sub-${e}">${o(m(e*Number(d[e]||0)))}</td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>

        <div class="card" style="background:var(--color-surface-alt); margin-bottom:12px;">
          <div style="display:flex; justify-content:space-between; font-size:13px;">
            <span>System Expected Closing Cash:</span>
            <strong id="expected-cash-val">${o(a.expectedCashPaise)}</strong>
          </div>
          <div style="display:flex; justify-content:space-between; font-size:14px; margin-top:4px;">
            <span>Physical Denomination Total:</span>
            <strong id="physical-cash-val" style="color:var(--color-teal);">${o(P)}</strong>
          </div>
          <div style="display:flex; justify-content:space-between; font-size:14px; margin-top:4px; padding-top:6px; border-top:1px solid var(--color-border);">
            <span>Reconciliation Difference:</span>
            <strong id="diff-cash-val" style="color:${b===0?"var(--color-success)":"var(--color-danger)"};">
              ${b===0?"₹0.00 (Matched)":`${b>0?"+":""}${o(b)}`}
            </strong>
          </div>
        </div>

        <form id="counter-close-form" class="form-grid" style="grid-template-columns:1fr;">
          <div class="grid-3" style="gap:8px;">
            <div class="form-group">
              <label class="form-label">Actual Bank Bal (₹)</label>
              <input type="number" step="0.01" class="form-control" name="actualBank" value="${r(a.existingClosing?.actualBankPaise??a.expectedBankPaise)}">
            </div>
            <div class="form-group">
              <label class="form-label">Actual UPI Bal (₹)</label>
              <input type="number" step="0.01" class="form-control" name="actualUpi" value="${r(a.existingClosing?.actualUpiPaise??a.expectedUpiPaise)}">
            </div>
            <div class="form-group">
              <label class="form-label">Actual Wallet Bal (₹)</label>
              <input type="number" step="0.01" class="form-control" name="actualWallet" value="${r(a.existingClosing?.actualWalletPaise??a.expectedWalletPaise)}">
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Discrepancy Explanation / Closing Remarks</label>
            <input type="text" class="form-control" name="discrepancyNote" placeholder="Reason for any cash difference or counter closing verification note" value="${n(a.existingClosing?.discrepancyNote||"")}">
          </div>
          <div style="display:flex; gap:14px; flex-wrap:wrap; font-size:12px;">
            <label><input type="checkbox" name="postAuthorizedAdjustment"> Post Authorized Adjustment Entry for Cash Difference</label>
            <label><input type="checkbox" name="lockDay" checked> Lock Day After Closing</label>
            ${a.existingClosing?.locked?'<label style="color:var(--color-warning); font-weight:700;"><input type="checkbox" name="authorizeUnlock"> Authorize Unlock of Past Closed Day</label>':""}
          </div>
          <div id="counter-close-feedback"></div>
          <button type="submit" class="btn btn-primary">Save Daily Counter Closing & Reconciliation</button>
        </form>
      </div>

      <!-- Right Column: Record Expense, Income or Transfer + Day Book Ledger -->
      <div>
        <div class="card" data-autosave-scope="account_tx_form">
          <div class="card-header">
            <div class="card-title">Record Expense, Income or Inter-Account Transfer</div>
          </div>
          <form id="account-tx-form" class="form-grid" style="grid-template-columns:1fr;">
            <div class="grid-2" style="gap:10px;">
              <div class="form-group">
                <label class="form-label">Transaction Type</label>
                <select class="form-control" name="type" id="tx-type-select">
                  <option value="EXPENSE">Expense Outflow</option>
                  <option value="INCOME">Miscellaneous Income</option>
                  <option value="TRANSFER">Cash / Bank Transfer</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Date</label>
                <input type="date" class="form-control" name="date" value="${n(p)}">
              </div>
            </div>

            <div class="grid-2" style="gap:10px;">
              <div class="form-group">
                <label class="form-label">Category</label>
                <select class="form-control" name="category">
                  ${W.map(e=>`<option value="${n(e)}">${n(e)}</option>`).join("")}
                  <option value="Counter Cash Deposit to Bank">Counter Cash Deposit to Bank</option>
                  <option value="Wallet Top-up Transfer">Wallet Top-up Transfer</option>
                  <option value="Other Income">Other Income</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Cost Classification</label>
                <select class="form-control" name="expenseType">
                  <option value="OPERATING">Common Operating Expense (OpEx)</option>
                  <option value="DIRECT">Direct Service Cost</option>
                </select>
              </div>
            </div>

            <div class="grid-2" style="gap:10px;">
              <div class="form-group">
                <label class="form-label">From / Primary Account</label>
                <select class="form-control" name="accountId">
                  ${y.map(e=>`<option value="${n(e.id)}">${n(e.name)}</option>`).join("")}
                </select>
              </div>
              <div class="form-group" id="tx-to-acc-wrap" style="display:none;">
                <label class="form-label">Transfer To Account</label>
                <select class="form-control" name="toAccountId">
                  ${y.map(e=>`<option value="${n(e.id)}" ${e.id==="ACC-BANK"?"selected":""}>${n(e.name)}</option>`).join("")}
                </select>
              </div>
              <div class="form-group" id="tx-srv-link-wrap">
                <label class="form-label">Link to a service (optional)</label>
                <select class="form-control" name="serviceId">
                  <option value="">— Unallocated / Common —</option>
                  ${T.map(e=>`<option value="${n(e.id)}">${n(e.name)}</option>`).join("")}
                </select>
              </div>
            </div>

            <div class="grid-2" style="gap:10px;">
              <div class="form-group">
                <label class="form-label">Amount (₹) <span class="req">*</span></label>
                <input type="number" step="0.01" min="1" class="form-control" name="amount" required placeholder="0.00">
              </div>
              <div class="form-group">
                <label class="form-label">Payment Mode</label>
                <select class="form-control" name="paymentMode">
                  <option value="CASH">Cash</option>
                  <option value="UPI">UPI</option>
                  <option value="BANK">Bank Transfer</option>
                  <option value="WALLET">Wallet</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Particulars / Voucher Note</label>
              <input type="text" class="form-control" name="notes" placeholder="e.g. Purchased 5 reams A4 paper / Paid broadband bill">
            </div>

            <button type="submit" class="btn btn-teal">Record Transaction in Day Book</button>
          </form>
        </div>

        <div class="card">
          <div class="card-header">
            <div class="card-title">Unified Day Book Transactions (${A.length})</div>
          </div>
          <div class="table-wrap" style="max-height:360px; overflow-y:auto;">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Particulars</th>
                  <th>Account</th>
                  <th class="num">Amount</th>
                </tr>
              </thead>
              <tbody>
                ${A.slice(0,50).map(e=>`
                  <tr>
                    <td>${n(e.date)}</td>
                    <td><span class="badge ${e.type==="EXPENSE"||e.type==="REFUND"||e.type==="REVERSAL"?"badge-danger":e.type==="TRANSFER"?"badge-info":"badge-success"}">${e.type==="REVERSAL"?"CANCELLED":n(e.type)}</span>${O.has(e.billId)&&e.type==="INCOME"?' <span class="badge badge-warning">Cancelled</span>':""}</td>
                    <td><strong>${n(e.category)}</strong><br><small style="color:var(--color-text-muted);">${n(e.notes||e.reference||"")}</small></td>
                    <td>${n(e.accountId)}${e.toAccountId?` → ${n(e.toAccountId)}`:""}</td>
                    <td class="num" style="font-weight:700; color:${$(e)<0?"var(--color-danger)":"var(--color-success)"};" title="${e.type==="INCOME"&&Number(e.grossPaise||0)!==Number(e.collectedPaise??e.grossPaise??0)?`Bill total ${n(o(e.grossPaise||0))}`:""}">
                      ${$(e)<0?"−":""}${o(Math.abs($(e)))}
                    </td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `,c.querySelector("#acc-counter-date")?.addEventListener("change",e=>{p=e.target.value||w(),h(c)}),c.querySelectorAll("[data-edit-open]").forEach(e=>{e.addEventListener("click",async()=>{const t=e.getAttribute("data-edit-open"),l=y.find(i=>i.id===t);if(!l)return;const s=prompt(`Enter Opening Balance (INR) for ${l.name}:`,String(r(l.openingPaise)));s!==null&&!isNaN(Number(s))&&(await L("accounts",{id:l.id,name:l.name,type:l.type,bankName:l.bankName,accountNo:l.accountNo,openingBalancePaise:m(s)}),await h(c))})}),c.querySelectorAll(".denom-input").forEach(e=>{e.addEventListener("input",()=>{const t=Number(e.getAttribute("data-denom")),l=Math.max(0,Math.floor(Number(e.value)||0));d[t]=l;const s=c.querySelector(`#denom-sub-${t}`);s&&(s.textContent=o(m(t*l)));const i=x(d),u=i-a.expectedCashPaise,f=c.querySelector("#physical-cash-val"),g=c.querySelector("#diff-cash-val");f&&(f.textContent=o(i)),g&&(g.textContent=u===0?"₹0.00 (Matched)":`${u>0?"+":""}${o(u)}`,g.style.color=u===0?"var(--color-success)":"var(--color-danger)")})}),c.querySelector("#counter-close-form")?.addEventListener("submit",async e=>{e.preventDefault();const t=new FormData(e.target),l=c.querySelector("#counter-close-feedback");try{await M({date:p,denominations:d,actualBankPaise:m(t.get("actualBank")),actualUpiPaise:m(t.get("actualUpi")),actualWalletPaise:m(t.get("actualWallet")),discrepancyNote:t.get("discrepancyNote"),postAuthorizedAdjustment:t.get("postAuthorizedAdjustment")==="on",lockDay:t.get("lockDay")==="on",authorizeUnlock:t.get("authorizeUnlock")==="on"}),await h(c)}catch(s){l&&(l.innerHTML=`<div class="callout danger"><span>${n(s.message)}</span></div>`)}});const E=c.querySelector("#tx-type-select"),S=c.querySelector("#tx-to-acc-wrap"),R=c.querySelector("#tx-srv-link-wrap");E?.addEventListener("change",()=>{const e=E.value==="TRANSFER";S&&(S.style.display=e?"flex":"none"),R&&(R.style.display=e?"none":"flex")});const v=c.querySelector("#account-tx-form");if(v){const e=s=>y.find(i=>i.id===s)?.currentBalancePaise||0,t=s=>{let i=s.parentElement.querySelector(".tx-bal");return i||(i=document.createElement("div"),i.className="form-hint tx-bal",i.setAttribute("aria-live","polite"),s.after(i)),i},l=()=>{const s=v.querySelector("[name=type]").value,i=m(v.querySelector("[name=amount]").value||0),u=v.querySelector("[name=accountId]"),f=v.querySelector("[name=toAccountId]"),g=e(u.value),N=g+(s==="INCOME"?i:-i);if(t(u).textContent=`Balance ${o(g)}${i?` → after this entry ${o(N)}`:""}`,t(u).classList.toggle("text-danger",i>0&&N<0),f){const k=e(f.value);t(f).textContent=`Balance ${o(k)}${i&&s==="TRANSFER"?` → after this entry ${o(k+i)}`:""}`}};v.querySelectorAll("[name=type],[name=accountId],[name=toAccountId]").forEach(s=>s.addEventListener("change",l)),v.querySelector("[name=amount]")?.addEventListener("input",l),l()}c.querySelector("#account-tx-form")?.addEventListener("submit",async e=>{e.preventDefault();const t=new FormData(e.target);await U({date:t.get("date")||p,type:t.get("type"),category:t.get("category"),expenseType:t.get("expenseType"),accountId:t.get("accountId"),toAccountId:t.get("type")==="TRANSFER"?t.get("toAccountId"):null,serviceId:t.get("serviceId")||null,amountPaise:m(t.get("amount")),paymentMode:t.get("paymentMode"),notes:t.get("notes")}),await h(c)}),c.querySelector("#acc-export-closing-pdf")?.addEventListener("click",()=>{const e=x(d),t=e-a.expectedCashPaise,l=F(`VLE360 Smart Counter Closing Report - ${p}`,`Opening Cash: Rs.${r(a.openingCashPaise)} | Expected Closing: Rs.${r(a.expectedCashPaise)} | Physical Count: Rs.${r(e)}`,["Denomination","Note/Coin Count","Amount (Rs)"],I.map(s=>[`Rs.${s}`,String(d[s]||0),String(s*Number(d[s]||0))]),[`Cash Receipts: Rs.${r(a.cashReceiptsPaise)} | Cash Expenses: Rs.${r(a.cashExpensesPaise)}`,`AEPS Cash In: Rs.${r(a.aepsCashInPaise)} | AEPS Cash Out: Rs.${r(a.aepsCashOutPaise)}`,`Reconciliation Difference: Rs.${r(t)} | Note: ${a.existingClosing?.discrepancyNote||"Verified"}`]);z(l,`Counter_Closing_${p}.pdf`,"application/pdf")})}export{W as EXPENSE_CATEGORIES,h as renderAccountsModule};
