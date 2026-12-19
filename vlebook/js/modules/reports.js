import{computeBusinessIntelligence as A}from"../core/accounting.js";import{getAllRecords as b,getRecord as O,putRecord as N}from"../core/db.js";import{getCurrentUser as $}from"../core/auth.js";import{todayISO as f,resolveDateRange as I,isDateInRange as x,formatINR as t,fromPaise as w,esc as u,exportToCSV as k,exportToExcel as L,generateSimplePDFBlob as M,downloadFile as E}from"../core/utils.js";let d="SERVICE_PROFIT",h="month",F="",D="";const T=new Set(["STAFF","AUDIT","MONTHLY"]),R=()=>{const a=$();return!a||a.role==="OWNER"};async function C(a){d==="AUDIT"&&!R()&&(d="SERVICE_PROFIT");const{start:o,end:n}=I(h,F,D),[c,p,g,e,S,P]=await Promise.all([A(o,n),O("settings","CENTRE_CONFIG"),b("bills"),b("customers"),b("payments"),b("commissions")]),r=y(d,c,g.filter(i=>i.status!=="CANCELLED"&&x(i.date,o,n)),e,S,P.filter(i=>x(i.date,o,n))),m=c.totals;if(a.innerHTML=`
    <div class="module-header">
      <div class="module-title-group">
        <h1>Business Intelligence, Real Profit Engine & Financial Reports</h1>
        <p>Centralized financial & operational statements (${u(o)} to ${u(n)})</p>
      </div>
      <div class="module-actions">
        <button class="btn btn-sm btn-primary" id="rep-exp-pdf">Export PDF</button>
        <button class="btn btn-sm btn-teal" id="rep-exp-xls">Export Excel</button>
        <button class="btn btn-sm btn-outline" id="rep-exp-csv">Export CSV</button>
        <button class="btn btn-sm btn-outline" id="rep-exp-json">{ } JSON</button>
        <button class="btn btn-sm btn-outline" id="rep-exp-txt">TXT</button>
      </div>
    </div>

    <!-- Filter & Expense Allocation Rule Bar -->
    <div class="card" style="padding:12px 16px;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
        <div class="pill-tabs" id="rep-date-tabs">
          ${[["today","Today"],["week","This Week"],["month","This Month"],["fy","Financial Year"],["all","All Time"]].map(([i,s])=>`<button class="pill-tab ${h===i?"active":""}" data-preset="${i}">${s}</button>`).join("")}
        </div>

        <div style="display:flex; align-items:center; gap:8px;">
          <label class="form-label" style="margin:0;">OpEx Allocation Rule:</label>
          <select class="form-control" id="rep-alloc-method" style="width:210px;">
            <option value="REVENUE_SHARE" ${p?.expenseAllocationMethod==="REVENUE_SHARE"?"selected":""}>Proportional to Service Revenue</option>
            <option value="TX_COUNT" ${p?.expenseAllocationMethod==="TX_COUNT"?"selected":""}>Proportional to Transaction Count</option>
            <option value="EQUAL" ${p?.expenseAllocationMethod==="EQUAL"?"selected":""}>Equal Split Across Active Services</option>
          </select>
        </div>
      </div>

      <div class="pill-tabs" id="rep-type-tabs" style="margin-top:10px;">
        ${[["SERVICE_PROFIT","Service-Wise Real Profit BI"],["PNL","Profit & Loss Statement"],["CUSTOMER_DUES","Customer Dues, Advances & Refunds"],["COMMISSIONS","Partner Commission Reconciliation"],["GST_SUMMARY","GST Sales Summary"],["STAFF","Staff-wise Business"],...R()?[["AUDIT","Owner's Audit Report"]]:[],["MONTHLY","Monthly Owner Report"]].map(([i,s])=>`<button class="pill-tab ${d===i?"active":""}" data-rpt="${i}">${s}</button>`).join("")}
      </div>
    </div>

    <div id="rep-owner"></div>
    <div id="rep-bi" ${T.has(d)?"hidden":""}>
    <!-- BI Highlights Strip -->
    <div class="grid-kpi">
      <div class="kpi-card navy">
        <div class="kpi-label">Most Profitable Service</div>
        <div class="kpi-value" style="font-size:15px;">${u(c.rankings.mostProfitableServices[0]?.serviceName||"—")}</div>
        <div class="kpi-sub">Contribution: ${t(c.rankings.mostProfitableServices[0]?.serviceContributionPaise||0)}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Highest Volume Service</div>
        <div class="kpi-value" style="font-size:15px;">${u(c.rankings.highestVolumeServices[0]?.serviceName||"—")}</div>
        <div class="kpi-sub">${c.rankings.highestVolumeServices[0]?.qtyCount||0} units delivered</div>
      </div>
      <div class="kpi-card success">
        <div class="kpi-label">Total Service Contribution</div>
        <div class="kpi-value">${t(m.totalServiceContributionPaise)}</div>
        <div class="kpi-sub">Before Common OpEx (${t(m.commonOperatingExpensesPaise)})</div>
      </div>
      <div class="kpi-card gold">
        <div class="kpi-label">Net Operating Profit</div>
        <div class="kpi-value">${t(m.netOperatingProfitPaise)}</div>
        <div class="kpi-sub">True Bottom-Line Earnings</div>
      </div>
    </div>

    <!-- Active Report Table -->
    <div class="card">
      <div class="card-header">
        <div class="card-title">${u(r.title)}</div>
        <span class="badge badge-info">${r.rows.length} rows</span>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              ${r.headers.map(i=>`<th>${u(i)}</th>`).join("")}
            </tr>
          </thead>
          <tbody>
            ${r.rows.length===0?`<tr><td colspan="${r.headers.length}" style="text-align:center; padding:18px; color:var(--color-text-muted);">No records found for this report in the selected period.</td></tr>`:r.rows.map(i=>`
                  <tr>
                    ${i.map(s=>`<td>${u(s)}</td>`).join("")}
                  </tr>`).join("")}
          </tbody>
        </table>
      </div>
    </div>
    </div>
  `,T.has(d)){const i=a.querySelector(".module-actions");i&&(i.style.display="none");const s=a.querySelector("#rep-bi");s&&(s.style.display="none");const{renderOwnerReport:l}=await import("./owner-reports.js");await l(a.querySelector("#rep-owner"),d,{start:o,end:n})}a.querySelectorAll("#rep-date-tabs .pill-tab").forEach(i=>{i.addEventListener("click",()=>{h=i.getAttribute("data-preset"),C(a)})}),a.querySelectorAll("#rep-type-tabs .pill-tab").forEach(i=>{i.addEventListener("click",()=>{d=i.getAttribute("data-rpt"),C(a)})}),a.querySelector("#rep-alloc-method")?.addEventListener("change",async i=>{await N("settings",{...p,expenseAllocationMethod:i.target.value}),await C(a)});const v=`VLEBook_${d}_${f()}`;a.querySelector("#rep-exp-csv")?.addEventListener("click",()=>{k(r.headers,r.rows,`${v}.csv`)}),a.querySelector("#rep-exp-xls")?.addEventListener("click",()=>{L(d,r.headers,r.rows,`${v}.xls`)}),a.querySelector("#rep-exp-pdf")?.addEventListener("click",()=>{const i=M(r.title,`Period: ${o} to ${n} | Generated: ${f()}`,r.headers,r.rows,[`Net Operating Profit: Rs.${w(m.netOperatingProfitPaise).toFixed(2)}`]);E(i,`${v}.pdf`,"application/pdf")}),a.querySelector("#rep-exp-json")?.addEventListener("click",()=>{E(JSON.stringify({report:r.title,period:{start:o,end:n},headers:r.headers,rows:r.rows},null,2),`${v}.json`,"application/json")}),a.querySelector("#rep-exp-txt")?.addEventListener("click",()=>{const i=[r.title,`Period: ${o} to ${n}`,"-".repeat(80),r.headers.join(" | "),"-".repeat(80),...r.rows.map(s=>s.join(" | "))].join(`
`);E(i,`${v}.txt`,"text/plain")})}function y(a,o,n,c,p,g){if(a==="SERVICE_PROFIT")return{title:"Service-Wise Real Profit & Contribution Analysis",headers:["Service Name","Qty","Customer Collection","Less Govt Fee","Centre Service Charge","Less linked expenses","Add Comm. Earned","Service Contribution","Less Alloc. OpEx","Net Operating Profit","Margin %"],rows:o.rankings.mostProfitableServices.map(e=>[e.serviceName,String(e.qtyCount),t(e.customerCollectionPaise),t(e.govtFeePaise+e.thirdPartyPaise),t(e.serviceChargePaise),t(e.directCostPaise),t(e.commissionEarnedPaise),t(e.serviceContributionPaise),t(e.allocatedOpExPaise),t(e.netOperatingProfitPaise),`${e.marginPercent}%`])};if(a==="PNL"){const e=o.totals;return{title:"True Profit & Loss Statement (Separating Govt Pass-Through Collections)",headers:["Accounting Line Item","Category","Amount (INR)","Notes"],rows:[["1. Gross Customer Collections (Billed)","Inflow",t(e.grossCollectionsPaise),"Includes Govt Challan & Taxes"],["2. Less: Government & Statutory Challan Fees","Pass-Through",t(e.govtFeesTotalPaise),"Not Centre Revenue"],["3. Less: Third-Party Portal Charges","Pass-Through",t(e.thirdPartyTotalPaise),"Pass-through cost"],["4. Equals: Centre Net Service Charges","Core Revenue",t(e.centreServiceChargesPaise),"Taxable Operator Earnings"],["5. Add: Partner & AEPS Commissions Earned","Commission Income",t(e.commissionEarnedTotalPaise),`Received: ${t(e.commissionReceivedTotalPaise)}`],["6. Less: Purchases & direct expenses","Expenses",t(e.directCostsTotalPaise),"Paper, toner, PVC etc. as entered in Accounts (no separate per-service cost)"],["7. Equals: Total Service Contribution (Gross Profit)","Contribution",t(e.totalServiceContributionPaise),"4 + 5 - 6"],["8. Less: Common Operating Expenses (OpEx)","Operating Expense",t(e.commonOperatingExpensesPaise),"Rent, broadband, electricity, salary"],["9. Equals: Estimated Net Operating Profit","Net Bottom-Line",t(e.netOperatingProfitPaise),"7 - 8"]]}}return a==="CUSTOMER_DUES"?{title:"Customer Outstanding Dues, Advances & Pending Refunds Report",headers:["Customer ID","Customer Name","Mobile","Total Billed","Outstanding Due","Available Advance","Pending Refund"],rows:c.map(e=>{const S=n.filter(s=>s.customerId===e.id),P=p.filter(s=>s.customerId===e.id),r=S.reduce((s,l)=>s+(l.grandTotalPaise||0),0),m=S.reduce((s,l)=>s+(l.duePaise||0),0),v=Math.max(0,P.filter(s=>s.type==="ADVANCE").reduce((s,l)=>s+(l.amountPaise||0),0)-P.filter(s=>s.type==="ADVANCE_ADJUST").reduce((s,l)=>s+(l.amountPaise||0),0)),i=P.filter(s=>s.type==="PENDING_REFUND").reduce((s,l)=>s+(l.amountPaise||0),0);return[e.id,e.name,e.mobile,t(r),t(m),t(v),t(i)]})}:a==="COMMISSIONS"?{title:"Commission Earned vs Received Partner Reconciliation",headers:["Date","Partner","Service / Batch","Reference","Expected","Earned","Received","Pending"],rows:g.map(e=>[e.date,e.partnerName,e.serviceName||e.category||"",e.txRef||e.id,t(e.expectedPaise||0),t(e.earnedPaise||0),t(e.receivedPaise||0),t(Math.max(0,(e.earnedPaise||0)-(e.receivedPaise||0)))])}:a==="GST_SUMMARY"?{title:"GST Sales & Taxable Service Charge Summary",headers:["Invoice No","Date","Customer","Taxable Service Charge","CGST","SGST","IGST","Total Invoice"],rows:n.map(e=>[e.invoiceNo,e.date,e.customerName,t(e.serviceChargeTotalPaise),t(e.cgstPaise||0),t(e.sgstPaise||0),t(e.igstPaise||0),t(e.grandTotalPaise)])}:y("SERVICE_PROFIT",o,n,c,p,g)}export{C as renderReportsModule};
