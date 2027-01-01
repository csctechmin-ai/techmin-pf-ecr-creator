import{planCardsHTML as Q}from"./subscribe.js";import{TRIAL_DAYS as X}from"../core/plans.js";import{inr as Z}from"../core/plans.js";import{getRecord as L,putRecord as R,logAudit as ee}from"../core/db.js";import{safeHttpUrl as V,esc as i}from"../core/utils.js";import{getLicenceState as G,activateLicence as te,verifyResetToken as ae,refreshRemoteStatus as q,requireOnline as E,PLAN_LABELS as ne}from"../core/licence.js";import{CENTRE_TYPES as oe,isAkshaya as U,checkCentreDetails as re}from"../core/centreinfo.js";import{hasAnyUser as se,setupOwner as ie,login as B,logout as F,resumeSession as ce,recoverWithCode as le,findUser as de,setPassword as ue,changeOwnPassword as me,getCurrentUser as pe}from"../core/auth.js";import{getVendor as M}from"../core/feed.js";import{runAutoBackup as he}from"../core/autobackup.js";import{LEGAL as ge}from"../core/helpdocs.js";import{setLang as be,getLang as fe}from"../core/i18n.js";let v=null;function I(){return v||(v=document.createElement("div"),v.id="auth-gate",v.className="auth-gate",document.body.classList.remove("booting"),document.body.appendChild(v)),document.body.classList.add("gated"),v}function D(){document.body.classList.remove("gated"),v?.remove(),v=null}function ye(){const e=fe();return`<select class="form-control auth-lang" id="gate-lang" data-no-i18n>
    <option value="en" ${e==="en"?"selected":""}>English</option>
    <option value="hi" ${e==="hi"?"selected":""}>हिन्दी</option>
    <option value="ml" ${e==="ml"?"selected":""}>മലയാളം</option>
  </select>`}function we(){const e=[["🧾","Billing & GST","Multi-service bills with government fee kept apart, GST tax invoices, credit notes, GSTR-1 / 3B help"],["📒","Books kept for you","Double-entry books, day close, cash and bank books, wallets, P&L and balance sheet"],["🖨️","PDF, photo & PVC studio","PDF tools, exam photo / signature sizes, document scanner, PVC ID cards"],["🔔","Reminders & originals","Insurance, pollution and licence renewals on WhatsApp; original-document custody"],["🎓","Learn in your language","Lessons, guided tours and manuals in English, हिन्दी and മലയാളം; training mode"],["🔒","Your data stays with you","Works offline on your computer; automatic backups to your own Drive or folder"]],n=[["billing","Billing"],["books","Books & GST"],["studio","PDF & Image Studio"]];return`<aside class="auth-showcase" aria-label="About VLE360">
    <div class="sc-ribbon">${X}-day free trial · then from ${Z(249)}/month + GST</div>
    <h2>Office software for CSC, Akshaya &amp; e-Seva centres</h2>
    <p class="sc-builtby">Built by a working CSC VLE in Kerala — made from the daily work of a real centre.</p>
    <p class="sc-lead">Bill faster, keep accounts right, and give customers proper GST invoices — on your own computer, even without internet.</p>
    <ul class="sc-features">${e.map(([t,a,c])=>`<li><span class="sc-ic" aria-hidden="true">${t}</span><div><b>${a}</b><span>${c}</span></div></li>`).join("")}</ul>
    <div class="sc-shots">${n.map(([t,a])=>`<figure><img src="help/learn/img/${t}.jpg" alt="VLE360 ${a} screen (sample data)" loading="lazy"><figcaption>${a}</figcaption></figure>`).join("")}</div>
    <h3>Plans <small>(yearly: 12 months for the price of 11)</small></h3>
    ${Q({cycle:"Y",compact:!0})}
    <p class="sc-foot">Prices + 18% GST. Pay monthly or yearly by UPI, card or net banking (Razorpay); the licence is applied instantly and Techmin's GST tax invoice is emailed. <a href="about.html" target="_blank" rel="noopener">All features &amp; plans ↗</a></p>
  </aside>`}function T(e,{wide:n=!1,show:t=!1}={}){return t?`<div class="auth-layout">${T(e,{wide:n})}${we()}</div>`:`
    <div class="auth-card ${n?"wide":""}">
      <div class="auth-brand">
        <img src="icons/vle360-logo${document.documentElement.getAttribute("data-theme")==="dark"?"-dark":""}.svg" alt="VLE360" class="auth-logo">
        <span class="early-badge" title="VLE360 is in early access: features may change and some errors may remain. Keep regular backups.">Early access</span>
        ${ye()}
      </div>
      ${e}
      <p class="auth-builtby">Built by a working CSC VLE in Kerala</p>
    </div>`}function O(e,n){e.querySelector("#gate-lang")?.addEventListener("change",async t=>{be(t.target.value),await import("../core/translate.js").then(c=>c.loadTranslateLang(t.target.value)).catch(()=>{});const a=await L("settings","CENTRE_CONFIG");a&&await R("settings",{...a,language:t.target.value},{notifyAutosave:!1,skipChangeTracking:!0}),n()})}function j(e){const n=String(e.whatsapp||"").replace(/\D/g,""),t=[e.phone?`Phone: <a href="tel:${i(e.phone)}">${i(e.phone)}</a>`:"",n?`<a href="https://wa.me/${n.length===10?"91"+n:n}" target="_blank" rel="noopener">WhatsApp</a>`:"",e.email?`Email: <a href="mailto:${i(e.email)}">${i(e.email)}</a>`:"",V(e.website)?`<a href="${i(V(e.website))}" target="_blank" rel="noopener">${i(e.website.replace(/^https?:\/\//,"").replace(/\/$/,""))}</a>`:""].filter(Boolean);return`<div class="auth-contact"><strong>${i(e.name||"Techmin")} support</strong>${t.length?`<div>${t.join(" &nbsp;·&nbsp; ")}</div>`:""}</div>`}function W(e){return e.plan==="MONTHS"&&e.months?`${e.months}-month licence`:e.plan==="BASIC"?"Basic mode":`${ne[e.plan]||e.plan||""} licence`}function Y(e){return e.status==="TRIAL"?`Full-version trial · ${e.daysLeft} day(s) left`:e.status==="BASIC"?"Basic mode (trial or licence ended)":e.payload?e.validTill?`${W(e)} · valid for ${e.daysLeft} day(s), till ${e.validTill.split("-").reverse().join("-")}`:`${W(e)} · lifetime`:e.message}function ve(e){return`
    <div class="auth-device">
      <div><small>Your Device Code</small><div class="device-code" id="gate-device" data-no-i18n>${i(e.deviceCode)}</div></div>
      <button type="button" class="btn btn-sm btn-outline" id="gate-copy-device">Copy</button>
    </div>
    <p class="auth-hint">Send this Device Code to Techmin with your payment. You will receive a licence key for this computer.</p>
    <form id="gate-licence-form" class="auth-form">
      <label class="form-label">Licence key</label>
      <textarea class="form-control" name="key" rows="3" placeholder="Paste the licence key (starts with VLE1.)" data-no-i18n required></textarea>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button type="submit" class="btn btn-primary">Activate Licence</button>
        <label class="btn btn-outline" style="cursor:pointer;">Open licence file<input type="file" id="gate-licence-file" accept=".vlelic,.txt" hidden></label>
      </div>
      <div class="auth-error" id="gate-licence-error"></div>
    </form>`}function ke(e,n){e.querySelector("#gate-copy-device")?.addEventListener("click",async()=>{const t=e.querySelector("#gate-device").textContent.trim();try{await navigator.clipboard.writeText(t)}catch{}e.querySelector("#gate-copy-device").textContent="Copied ✓"}),e.querySelector("#gate-licence-file")?.addEventListener("change",async t=>{const a=t.target.files?.[0];a&&(e.querySelector("#gate-licence-form [name=key]").value=(await a.text()).trim())}),e.querySelector("#gate-licence-form")?.addEventListener("submit",async t=>{t.preventDefault();const a=e.querySelector("#gate-licence-error");a.textContent="";try{await te(new FormData(t.target).get("key")),await n()}catch(c){a.textContent=c.message}})}async function P(e,n){const t=I(),a=await M(),c={REVOKED:"Licence cancelled",SUSPENDED:"Account suspended",WRONG_DEVICE:"Licence is for another computer",CLOCK:"Check your computer date & time",NOT_STARTED:"Licence not started yet",INVALID:"Licence problem"}[e.status]||"Licence required";t.innerHTML=T(`<h2 class="auth-h">${i(c)}</h2>
     <div class="callout warning"><div>${i(e.message)}</div></div>
     ${e.status==="CLOCK"?"":ve(e)}
     <div class="auth-divider"></div>
     <p class="auth-hint"><strong>Your data is safe on this computer.</strong> You can still download a complete backup (JSON + TXT).</p>
     <button type="button" class="btn btn-outline" id="gate-backup-btn">Download backup of my data</button>
     <div class="auth-error" id="gate-backup-msg" style="color:var(--color-success);"></div>
     ${j(a)}`,{wide:!0}),O(t,()=>P(e,n)),ke(t,()=>Ee().then(n)),t.querySelector("#gate-backup-btn")?.addEventListener("click",async()=>{const k=await he({reason:"MANUAL",forceDownload:!0});t.querySelector("#gate-backup-msg").textContent=`Saved: ${k.files.join(", ")}`})}const Ce=new Set(["JanSeva & Akshaya Digital Kendra","Centre Administrator","Main Market Road, Near Taluk Office","Ernakulam / Pune","682001","9876543210","desk@vlebook.local","CSC"]),C=e=>e&&!Ce.has(String(e))?e:"";async function H(e,n){try{const o=location.hostname;if(!(new URLSearchParams(location.search).has("start")||new URLSearchParams(location.search).has("signin")||sessionStorage.getItem("vlebook_seen_about"))&&o!=="127.0.0.1"&&o!=="localhost")return sessionStorage.setItem("vlebook_seen_about","1"),location.replace("about.html"),new Promise(()=>{});sessionStorage.setItem("vlebook_seen_about","1")}catch{}const t=I(),a=await L("settings","CENTRE_CONFIG"),c=a?{...a,centreName:C(a.centreName),ownerName:C(a.ownerName),mobile:C(a.mobile),email:C(a.email),district:C(a.district),address:C(a.address),pinCode:C(a.pinCode),centreType:C(a.centreType)}:null,k=typeof window.showDirectoryPicker=="function",y=new URLSearchParams(location.search).has("signin"),{restoredCentre:S}=await import("../core/emailrestore.js"),m=await S(),u=m?.centre||{},g=(o,s)=>i(o||s||"");t.innerHTML=T(`${m?`<div class="callout success auth-restored" id="gate-restored"><div><strong data-no-i18n>${i(u.centre_name||m.centreId)}</strong> <span>is back on this computer (same centre and licence).</span> <span>Now bring your data back: choose your backup folder or your shared Google Drive folder below. No backup? Create the Owner account again below — it continues the same centre, without a new trial.</span>${m.ownerUsername?` <span>Owner user name:</span> <strong data-no-i18n>${i(m.ownerUsername)}</strong>`:""}</div></div>`:`<div class="auth-email-restore" id="gate-email-box">
       <strong>Cleared your browser data? Restore my centre with my registered e-mail</strong>
       <p class="auth-hint">If this browser's data was cleared (Cookies and other site data), VLE360 asks you to register again. Do not register a new centre: type the e-mail used when your centre was registered. Techmin e-mails a 6-digit code. After the code, the same centre and licence come back to this computer, and then your customers, bills and staff logins come back from your backup or shared Google Drive folder. Techmin does not keep your business data.</p>
       <form id="gate-email-form" class="auth-form" autocomplete="on">
         <label class="form-label">Registered e-mail</label>
         <input class="form-control" type="email" name="email" required autocomplete="email" data-no-i18n>
         <button type="submit" class="btn btn-primary" id="gate-email-send">E-mail me a code</button>
       </form>
       <form id="gate-code-form" class="auth-form" hidden>
         <label class="form-label">6-digit code from the e-mail</label>
         <input class="form-control" name="code" required inputmode="numeric" maxlength="6" pattern="[0-9]{6}" autocomplete="one-time-code" data-no-i18n>
         <button type="submit" class="btn btn-primary">Check the code</button>
       </form>
       <form id="gate-pick-form" class="auth-form" hidden>
         <p class="auth-hint">Which computer is this? Choose the one whose browser data was cleared. If the centre's other computers are still working, do not choose them.</p>
         <div id="gate-pick-list"></div>
         <button type="submit" class="btn btn-primary">Restore my centre on this computer</button>
       </form>
       <div class="auth-error" id="gate-email-msg" role="status"></div>
     </div>`}
    ${k?`<div class="auth-centre-signin ${y?"":"is-collapsed"}" id="gate-signin-help">
       <strong>Sign in to my centre</strong>
       <p class="auth-hint">There is no VLE360 account on this computer yet. If your centre already uses VLE360, enter your user name and password, then choose your centre's folder (the folder that contains VLEBook-sync, or your backup files). VLE360 checks them against your centre's own data on this computer, brings the centre here and signs you in. Nothing is sent to Techmin for this check.</p>
       <form id="gate-centre-signin" class="auth-form" autocomplete="on">
         <label class="form-label">User name</label>
         <input class="form-control" name="username" required autocomplete="username" data-no-i18n>
         <label class="form-label">Password</label>
         <input class="form-control" type="password" name="password" required autocomplete="current-password">
         <button type="submit" class="btn btn-primary">Choose the centre folder and sign in</button>
         <div class="auth-error" id="gate-centre-signin-msg" role="status"></div>
       </form>
       <button type="button" class="btn-link" id="gate-goto-restore">The backups are password-protected? Use Restore from backup folder</button>
     </div>
     ${y?"":'<button type="button" class="btn btn-outline auth-signin-open" id="gate-signin-open">I already have a user name — Sign in to my centre</button>'}`:y?'<div class="callout warning"><div>There is no VLE360 account on this computer yet. Open VLE360 in Chrome or Edge on a computer to sign in to an existing centre.</div></div>':""}
    ${k?`<div class="auth-join" id="gate-join-box">
       <strong>Does your centre already use VLE360 on another computer?</strong>
       <p class="auth-hint">Join it here: choose the same Google Drive folder that the main computer uses for backups. The centre's users, customers, services and accounts come to this computer, and staff sign in with their own user name and password. Internet is needed.</p>
       <button type="button" class="btn btn-primary" id="gate-join-folder">Join my centre (shared Google Drive folder)</button>
       <div class="auth-error" id="gate-join-msg" role="status"></div>
     </div>
     <div class="auth-or"><span>or set up a new centre</span></div>`:""}
     <h2 class="auth-h">Welcome! Create the Owner account</h2>
     <p class="auth-hint"><span>${i(Y(e))}</span>. <span>The Owner can add staff logins later in</span> <strong>Users & Licence</strong>.</p>
     <p class="auth-hint"><span>Setting up the account needs an internet connection, because the centre is activated with Techmin. After that, daily work continues offline.</span></p>
     <form id="gate-owner-form" class="auth-form">
       <label class="form-label">Centre name</label>
       <input class="form-control" name="centreName" required value="${g(c?.centreName,u.centre_name)}" data-no-i18n>
       <label class="form-label">Your name</label>
       <input class="form-control" name="displayName" required autocomplete="name" value="${g(c?.ownerName,u.owner_name)}">
       <div class="auth-row">
         <div><label class="form-label">Mobile number</label><input class="form-control" name="mobile" type="tel" inputmode="numeric" maxlength="10" pattern="[6-9][0-9]{9}" required value="${g(c?.mobile,u.mobile)}"></div>
         <div><label class="form-label">Email</label><input class="form-control" name="email" type="email" required autocomplete="email" value="${g(c?.email,u.email)}"><span class="form-hint">Your sign-in details and licence are sent here.</span>${m?"":'<span class="form-hint">Already registered with this e-mail? Use Restore my centre with my registered e-mail at the top, so your licence continues.</span>'}</div>
       </div>
       <label class="form-label">Type of centre</label>
       <select class="form-control" name="centreType" required>
         <option value="">Select…</option>
         ${oe.map(o=>`<option value="${i(o)}" ${c?.centreType===o?"selected":""}>${i(o)}</option>`).join("")}
       </select>
       <div class="auth-row">
         <div class="gate-csc"><label class="form-label">CSC ID <span class="form-hint-inline">(if registered with CSC)</span></label><input class="form-control" name="cscId" maxlength="30" value="${i(c?.cscId||"")}" data-no-i18n></div>
         <div class="gate-akshaya" hidden><label class="form-label">Akshaya Centre ID <span class="req">*</span></label><input class="form-control" name="akshayaId" maxlength="30" value="${i(c?.akshayaId||"")}" data-no-i18n></div>
       </div>
       <label class="form-label">Full address (building, street, place)</label>
       <textarea class="form-control" name="address" rows="2" required minlength="5">${i(c?.address||"")}</textarea>
       <div class="auth-row auth-row-3">
         <div><label class="form-label">District</label><input class="form-control" name="district" required value="${g(c?.district,u.district)}"></div>
         <div><label class="form-label">State</label><input class="form-control" name="state" required value="${g(c?.state,u.state)}"></div>
         <div><label class="form-label">PIN code</label><input class="form-control" name="pinCode" required inputmode="numeric" maxlength="6" pattern="[1-9][0-9]{5}" value="${g(c?.pinCode,u.pincode)}"></div>
       </div>
       <div class="auth-row">
         <div><label class="form-label">GSTIN <span class="form-hint-inline">(optional – only if the centre has GST registration)</span></label>
         <input class="form-control" name="gstin" maxlength="15" style="text-transform:uppercase" value="${i(c?.gstin||"")}" data-no-i18n></div>
         <div><label class="form-label">GST type</label>
         <select class="form-control" name="gstRegType"><option value="REGULAR" ${c?.gstRegistrationType==="COMPOSITION"?"":"selected"}>Regular (Tax Invoice)</option><option value="COMPOSITION" ${c?.gstRegistrationType==="COMPOSITION"?"selected":""}>Composition (Bill of Supply)</option></select></div>
       </div>
       <p class="auth-hint">No GSTIN → VLE360 makes only non-GST bills. You can add or change this later in Books &amp; GST → GST profile.</p>
       <label class="form-label">User name (for signing in)</label>
       <input class="form-control" name="username" required autocomplete="username" placeholder="e.g. owner" value="${i(m?.ownerUsername||"")}" data-no-i18n>
       <label class="form-label">Password</label>
       <input class="form-control" type="password" name="password" required minlength="8" autocomplete="new-password">
       <label class="form-label">Confirm password</label>
       <input class="form-control" type="password" name="confirm" required minlength="8" autocomplete="new-password">
       <label class="auth-check"><input type="checkbox" name="agree" required><span><span>I have read and agree to the</span> <a href="help.html?doc=terms" target="_blank" rel="noopener">Terms &amp; Conditions</a>, <a href="help.html?doc=privacy" target="_blank" rel="noopener">Privacy Policy</a>, <a href="help.html?doc=refunds" target="_blank" rel="noopener">Refund Policy</a> <span>and</span> <a href="help.html?doc=disclaimer" target="_blank" rel="noopener">Disclaimer</a>.<br><span>I understand that my centre's registration details (not my business data) are shared with Techmin for licensing and support.</span><br><span>I understand that my business data is kept only on my computer and in my own backups. Techmin does not keep a copy and cannot recover it.</span></span></label>
       <button type="submit" class="btn btn-primary">Create Owner Account</button>
       <div class="auth-error" id="gate-owner-error"></div>
     </form>
     ${typeof window.showDirectoryPicker=="function"?`<div class="auth-restore">
       <strong>Used VLE360 before on this or another computer?</strong>
       <p class="auth-hint"><span>Restore your centre from your backup folder (Google Drive, OneDrive, Dropbox or USB). The latest backup and the full audit log are brought back. Internet is needed.</span></p>
       <button type="button" class="btn btn-outline" id="gate-restore-folder">Restore from backup folder</button>
       <div class="auth-error" id="gate-restore-msg"></div>
     </div>`:""}`,{wide:!0,show:!0}),O(t,()=>H(e,n)),t.querySelector("#gate-join-folder")?.addEventListener("click",async o=>{const s=t.querySelector("#gate-join-msg"),l=o.currentTarget;try{const r=await window.showDirectoryPicker({id:"vlebook-backups",mode:"readwrite"});l.disabled=!0,s.textContent="Connecting to Techmin…",await E(),s.textContent="Reading the centre data from the shared folder…";const{joinCentre:p}=await import("../core/sync.js"),d=await p(r);s.textContent="Adding this computer to your centre with Techmin…",await q().catch(()=>{});const{kvGet:h}=await import("../core/devicestore.js"),b=await h("syncJoinPending");s.textContent=b?`Joined ${d.centreName} as counter ${d.counter}. Techmin could not confirm this computer yet: open VLE360 on the main computer while it is online, then reopen VLE360 here. VLE360 will restart now.`:`Joined ${d.centreName} as counter ${d.counter} (${d.records} records). Staff can now sign in on this computer. VLE360 will restart now.`,setTimeout(()=>window.location.reload(),b?6e3:2e3)}catch(r){if(l.disabled=!1,r?.name==="AbortError"){s.textContent="";return}s.textContent=r.message}});let f="",x="";const w=t.querySelector("#gate-email-msg");t.querySelector("#gate-email-form")?.addEventListener("submit",async o=>{o.preventDefault();const s=t.querySelector("#gate-email-send"),l=new FormData(o.currentTarget).get("email");try{s.disabled=!0,w.textContent="Connecting to Techmin…",await E();const{askCode:r}=await import("../core/emailrestore.js");f=await r(l),t.querySelector("#gate-code-form").hidden=!1,t.querySelector("#gate-code-form [name=code]").focus(),w.textContent="If this e-mail is registered with a centre, a 6-digit code has been sent to it. It works for 15 minutes. Check the Spam folder too."}catch(r){w.textContent=r.message}finally{s.disabled=!1}}),t.querySelector("#gate-code-form")?.addEventListener("submit",async o=>{o.preventDefault();const s=new FormData(o.currentTarget).get("code");try{w.textContent="Checking the code…";const{checkCode:l}=await import("../core/emailrestore.js"),r=await l(f,s);x=r.ticket;const p=t.querySelector("#gate-pick-list");p.innerHTML=(r.centres||[]).map(d=>`<fieldset class="auth-pick"><legend data-no-i18n>${i(d.centre_name)} · ${i(d.centre_id)}</legend>${(d.devices||[]).map((h,b)=>`<label class="auth-check"><input type="radio" name="pick" value="${i(d.centre_id)}|${i(h)}" ${r.centres.length===1&&d.devices.length===1?"checked":""} required><span><span>Computer</span> <span data-no-i18n>${b+1} · ${i(h)}</span></span></label>`).join("")}</fieldset>`).join(""),t.querySelector("#gate-code-form").hidden=!0,t.querySelector("#gate-email-form").hidden=!0,t.querySelector("#gate-pick-form").hidden=!1,w.textContent=""}catch(l){w.textContent=l.message}}),t.querySelector("#gate-pick-form")?.addEventListener("submit",async o=>{o.preventDefault();const s=String(new FormData(o.currentTarget).get("pick")||""),[l,r]=s.split("|");if(!r){w.textContent="Choose this computer.";return}try{w.textContent="Restoring your centre…";const{finishRestore:p}=await import("../core/emailrestore.js");await p(x,l,r),w.textContent="Your centre is back on this computer. Now bring your data back from your backup or shared Google Drive folder.",setTimeout(()=>window.location.reload(),1500)}catch(p){w.textContent=p.message}}),t.querySelector("#gate-signin-open")?.addEventListener("click",o=>{t.querySelector("#gate-signin-help")?.classList.remove("is-collapsed"),o.currentTarget.remove(),t.querySelector("#gate-centre-signin [name=username]")?.focus()}),t.querySelector("#gate-centre-signin")?.addEventListener("submit",async o=>{o.preventDefault();const s=o.currentTarget,l=t.querySelector("#gate-centre-signin-msg"),r=s.querySelector("button[type=submit]"),p=new FormData(s);try{const d=await window.showDirectoryPicker({id:"vlebook-backups",mode:"readwrite"});r.disabled=!0,l.textContent="Connecting to Techmin…",await E();const{signInToCentre:h}=await import("../core/centresignin.js"),b=await h(d,p.get("username"),p.get("password"),N=>l.textContent=N);await q().catch(()=>{}),l.textContent=b.kind==="sync"?`Signed in to ${b.centreName} on this computer (counter ${b.counter}). VLE360 will restart now.`:`Signed in to ${b.centreName} (restored from ${b.file}). VLE360 will restart now.`,setTimeout(()=>window.location.reload(),1800)}catch(d){if(r.disabled=!1,d?.name==="AbortError"){l.textContent="";return}l.textContent=d.message}}),t.querySelector("#gate-goto-restore")?.addEventListener("click",()=>{const o=t.querySelector("#gate-restore-folder");o?.scrollIntoView({behavior:"smooth",block:"center"}),o?.focus()}),t.querySelector("#gate-restore-folder")?.addEventListener("click",async()=>{const o=t.querySelector("#gate-restore-msg");try{const s=await window.showDirectoryPicker({id:"vlebook-backups",mode:"readwrite"});o.textContent="Connecting to Techmin…",await E(),o.textContent="Looking for the latest backup…";const{restoreLatestFromFolder:l}=await import("../core/folderrestore.js"),r=await l(s);o.textContent=`Restored ${r.file} (${r.records} records, ${r.auditImported} audit entries). VLE360 will restart now.`,setTimeout(()=>window.location.reload(),1500)}catch(s){if(s?.name==="AbortError")return;o.textContent=s.message}});const A=t.querySelector('select[name="centreType"]'),_=()=>{const o=U(A.value);t.querySelector(".gate-akshaya").hidden=!o,t.querySelector('input[name="akshayaId"]').required=o};A.addEventListener("change",_),_(),t.querySelector("#gate-owner-form").addEventListener("submit",async o=>{o.preventDefault();const s=new FormData(o.target),l=t.querySelector("#gate-owner-error");if(l.textContent="",s.get("password")!==s.get("confirm")){l.textContent="The two passwords do not match.";return}const r=h=>String(s.get(h)||"").trim(),p=re({centreType:r("centreType"),address:r("address"),district:r("district"),state:r("state"),pinCode:r("pinCode"),gstin:r("gstin"),cscId:r("cscId"),akshayaId:U(r("centreType"))?r("akshayaId"):""});if(p.error){l.textContent=p.error;return}const d=o.target.querySelector("button[type=submit]");try{d&&(d.disabled=!0),l.textContent="Connecting to Techmin to activate your account…",await E(),l.textContent=""}catch(h){l.textContent=h.message,d&&(d.disabled=!1);return}d&&(d.disabled=!1);try{const h=await L("settings","CENTRE_CONFIG"),b=String(s.get("centreName")||"").trim(),N=p.values.gstin?{gstRegistrationType:r("gstRegType")==="COMPOSITION"?"COMPOSITION":"REGULAR",gstStateCode:p.values.gstin.slice(0,2),...r("gstRegType")==="COMPOSITION"?{gstCompositionRatePct:6}:{},gstModeConfirmedAt:new Date().toISOString()}:{gstRegistrationType:"UNREGISTERED"};h&&await R("settings",{...h,...p.values,...N,centreName:b||h.centreName,ownerName:r("displayName"),mobile:r("mobile"),email:r("email")},{notifyAutosave:!1});const{recoveryCode:K,user:J}=await ie({displayName:s.get("displayName"),username:s.get("username"),password:s.get("password")});await R("users",{...J,termsAcceptedAt:new Date().toISOString(),termsVersion:ge.version},{notifyAutosave:!1}),await B(s.get("username"),s.get("password")),import("../core/autobackup.js").then(z=>z.resetAutoBackupClock()).catch(()=>{}),q().catch(()=>{}),Le(K,n)}catch(h){l.textContent=h.message}})}function Se(e){return`
    <div class="recovery-code" id="gate-recovery-code" data-no-i18n>${i(e)}</div>
    <p class="auth-hint">If you forget your password, this code lets you set a new one. <strong>Write it down or download it and keep it safe.</strong> It is shown only once.</p>
    <div style="display:flex; gap:8px; flex-wrap:wrap;">
      <button type="button" class="btn btn-outline btn-sm" id="gate-recovery-download">Download code</button>
      <button type="button" class="btn btn-outline btn-sm" id="gate-recovery-copy">Copy</button>
    </div>`}function Te(e,n){e.querySelector("#gate-recovery-download")?.addEventListener("click",async()=>{const t=await L("settings","CENTRE_CONFIG"),a=pe(),c=`VLE360 Owner recovery code
Centre: ${t?.centreName||""}
User name: ${a?.username||""}
Recovery code: ${n}
Created: ${new Date().toLocaleString()}

Keep this safe. Use it on the sign-in screen → Forgot password.`,k=new Blob([c],{type:"text/plain"}),y=document.createElement("a");y.href=URL.createObjectURL(k),y.download="VLEBook_Recovery_Code.txt",y.click(),setTimeout(()=>URL.revokeObjectURL(y.href),500)}),e.querySelector("#gate-recovery-copy")?.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(n)}catch{}})}function Le(e,n){const t=I();t.innerHTML=T(`<h2 class="auth-h">Your Owner recovery code</h2>
     ${Se(e)}
     <label class="auth-check"><input type="checkbox" id="gate-recovery-ok"> I have saved this recovery code</label>
     <button type="button" class="btn btn-primary" id="gate-recovery-continue" disabled>Continue to VLE360</button>`),Te(t,e);const a=t.querySelector("#gate-recovery-ok"),c=t.querySelector("#gate-recovery-continue");a.addEventListener("change",()=>c.disabled=!a.checked),c.addEventListener("click",()=>{D(),n()})}async function $(e,n,t="login"){const a=I(),c=await L("settings","CENTRE_CONFIG"),k=await M(),y=e.status==="ACTIVE"||e.status==="TRIAL"?`<div class="auth-licence ok">${i(Y(e))}</div>`:e.status==="BASIC"?`<div class="callout warning"><div><span>${i(e.message)}</span> <span>Only the Owner can sign in.</span></div></div>`:`<div class="callout warning"><div>${i(e.message)}</div></div>`;t==="login"?(a.innerHTML=T(`<div class="auth-centre" data-no-i18n>${i(c?.centreName||"")}</div>
       ${y}
       <form id="gate-login-form" class="auth-form">
         <label class="form-label">User name</label>
         <input class="form-control" name="username" required autocomplete="username" autofocus data-no-i18n>
         <label class="form-label">Password</label>
         <input class="form-control" type="password" name="password" required autocomplete="current-password">
         <div id="gate-code-wrap" hidden>
           <label class="form-label">6-digit code from your authenticator app</label>
           <input class="form-control" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="12" placeholder="123456" data-no-i18n>
           <p class="auth-hint">Lost your phone? Type one of your one-time backup codes instead, or ask the Owner to reset your two-step sign-in.</p>
         </div>
         <button type="submit" class="btn btn-primary">Sign In</button>
         <div class="auth-error" id="gate-login-error"></div>
       </form>
       <p class="auth-hint auth-signin-notice">For licence security and support, Techmin records each sign-in: user name, role, sign-in and sign-out time, this computer's code, its IP address and approximate city, and the browser. No customer or business data is sent. See the Privacy Policy (Help &amp; Legal).</p>
       <button type="button" class="btn-link" id="gate-forgot">Forgot password?</button>`,{show:!0}),a.querySelector("#gate-login-form").addEventListener("submit",async S=>{S.preventDefault();const m=new FormData(S.target);try{const u=await B(m.get("username"),m.get("password"),m.get("code")||"");if(e.tier==="BASIC"&&u.role!=="OWNER")throw await ee("LOGIN_REFUSED","account",u.id,`${u.username} could not sign in: Basic mode allows only the Owner`),await F(),new Error("VLE360 is in Basic mode, so only the Owner can sign in. Ask the Owner to renew the licence.");D(),n()}catch(u){if(u.code==="TOTP_REQUIRED"||u.code==="TOTP_WRONG"){const g=a.querySelector("#gate-code-wrap");g.hidden=!1;const f=g.querySelector("input");u.code==="TOTP_WRONG"&&(f.value=""),f.focus()}a.querySelector("#gate-login-error").textContent=u.message}}),a.querySelector("#gate-forgot").addEventListener("click",()=>$(e,n,"forgot"))):(a.innerHTML=T(`<h2 class="auth-h">Reset your password</h2>
       <p class="auth-hint"><strong>Staff:</strong> ask the Owner to reset your password in Users & Licence.<br><strong>Owner:</strong> use your recovery code, or a reset code from Techmin support (send them your Device Code: <span data-no-i18n>${i(e.deviceCode)}</span>).</p>
       <form id="gate-reset-form" class="auth-form">
         <label class="form-label">User name</label>
         <input class="form-control" name="username" required data-no-i18n>
         <label class="form-label">Recovery code or Techmin reset code</label>
         <textarea class="form-control" name="code" rows="2" required data-no-i18n></textarea>
         <label class="form-label">New password</label>
         <input class="form-control" type="password" name="password" required minlength="8" autocomplete="new-password">
         <button type="submit" class="btn btn-primary">Set New Password</button>
         <div class="auth-error" id="gate-reset-error"></div>
       </form>
       <button type="button" class="btn-link" id="gate-back">← Back to sign in</button>
       ${j(k)}`),a.querySelector("#gate-back").addEventListener("click",()=>$(e,n,"login")),a.querySelector("#gate-reset-form").addEventListener("submit",async S=>{S.preventDefault();const m=new FormData(S.target),u=a.querySelector("#gate-reset-error");u.textContent="";const g=String(m.get("code")||"").trim();try{if(g.startsWith("VLE1.")){const f=await de(m.get("username"));if(!f)throw new Error("No user with this user name.");const{markUsed:x}=await ae(g,f.username);await ue(f.id,String(m.get("password")),"reset_by_techmin"),await x()}else await le(m.get("username"),g,String(m.get("password")));alert("Password changed. Please sign in with the new password."),$(e,n,"login")}catch(f){u.textContent=f.message}})),O(a,()=>$(e,n,t))}function Ee(){return new Promise(async e=>{const n=await G();if(!n.allowed)return P(n,e);if(!await se())return H(n,e);const t=await ce();if(t&&!(n.tier==="BASIC"&&t.role!=="OWNER"))return D(),e();t&&await F(),$(n,e)})}async function Ge({ping:e=!1}={}){e&&await q().catch(()=>{});const n=await G();return!n.allowed&&!v&&await new Promise(t=>P(n,()=>t(window.location.reload()))),n}function Ue(){const e=document.createElement("div");e.className="modal-backdrop open",e.innerHTML=`
    <div class="modal-dialog" style="max-width:400px;">
      <div class="modal-header"><h3>Change my password</h3><button type="button" class="btn btn-sm btn-outline" data-close>✕</button></div>
      <div class="modal-body">
        <form class="auth-form" id="chg-pass-form">
          <label class="form-label">Current password</label><input class="form-control" type="password" name="old" required autocomplete="current-password">
          <label class="form-label">New password</label><input class="form-control" type="password" name="new" required minlength="8" autocomplete="new-password">
          <label class="form-label">Confirm new password</label><input class="form-control" type="password" name="confirm" required minlength="8" autocomplete="new-password">
          <button type="submit" class="btn btn-primary">Change Password</button>
          <div class="auth-error" id="chg-pass-error"></div>
        </form>
      </div>
    </div>`,document.body.appendChild(e),e.querySelector("[data-close]").addEventListener("click",()=>e.remove()),e.querySelector("#chg-pass-form").addEventListener("submit",async n=>{n.preventDefault();const t=new FormData(n.target),a=e.querySelector("#chg-pass-error");if(t.get("new")!==t.get("confirm")){a.textContent="The two passwords do not match.";return}try{await me(t.get("old"),t.get("new")),e.remove(),alert("Password changed.")}catch(c){a.textContent=c.message}})}export{Te as bindRecoveryCode,D as closeGate,Y as licenceSummary,Ue as openChangePasswordDialog,W as planName,Ge as recheckLicence,Se as recoveryCodeHTML,Ee as runGate};
