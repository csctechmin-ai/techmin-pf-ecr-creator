import{getRecord as S}from"../core/db.js";import{getAllRecords as R}from"../core/db.js";import{esc as a,formatDate as I}from"../core/utils.js";import{getLicenceState as T,activateLicence as U,refreshRemoteStatus as q}from"../core/licence.js";import{listUsers as O,createUser as P,updateUser as D,setPassword as H,regenerateRecoveryCode as M,getCurrentUser as L,ROLES as f,ROLE_HELP as j}from"../core/auth.js";import{getVendor as V}from"../core/feed.js";import{licenceSummary as k,planName as _,recoveryCodeHTML as B,bindRecoveryCode as G,openChangePasswordDialog as F}from"./gate.js";import{allowNextUnload as W}from"../core/closeguard.js";let y=null,h="";async function x(c){const[s,p,w,g]=await Promise.all([T(),O(),R("staff"),V()]),n=L(),E=p.filter(e=>e.active!==!1).length,v=s.maxUsers||0,r=y?p.find(e=>e.id===y):null,C={ACTIVE:"success",TRIAL:"navy",EXPIRING:"warning",GRACE:"danger",BASIC:"danger"}[s.status]||"danger",A={TRIAL:"Full-version trial",EXPIRING:"Expiring soon",GRACE:"Ended – grace days",BASIC:"Basic mode",ACTIVE:"Active"}[s.status]||"Active",u=String(g.whatsapp||"").replace(/\D/g,""),N=encodeURIComponent(`Hello ${g.name}, please renew my VLE360 licence.
Centre: ${s.centre||""}
Device Code: ${s.deviceCode}`);c.innerHTML=`
    <div class="module-header">
      <div class="module-title-group">
        <h1>Users & Licence</h1>
        <p>Your VLE360 subscription, this computer's Device Code, and staff sign-in accounts</p>
      </div>
    </div>
    ${h?`<div class="callout success"><div><strong>${a(h)}</strong></div></div>`:""}
    <div id="acc-upgrade-hint"></div>
    ${s.testKey?'<div class="callout warning"><div><strong>Test signing key in use.</strong> Before giving VLE360 to customers, create your own key in the Techmin console and replace js/core/licence-pubkey.js.</div></div>':""}

    <div class="grid-kpi">
      <div class="kpi-card ${C}"><div class="kpi-label">Licence Status</div><div class="kpi-value" style="font-size:20px;">${a(A)}</div><div class="kpi-sub">${a(k(s))}</div></div>
      <div class="kpi-card"><div class="kpi-label">Plan</div><div class="kpi-value" style="font-size:20px;">${a(_(s))}</div><div class="kpi-sub">${s.centre?`Licensed to <span data-no-i18n>${a(s.centre)}</span>`:"Not yet licensed"}</div></div>
      <div class="kpi-card"><div class="kpi-label">Licence valid for</div><div class="kpi-value" style="font-size:20px;">${a(s.status==="BASIC"?"0 days":s.daysLeft==null?s.payload?"Lifetime":"—":`${s.daysLeft} day(s)`)}</div><div class="kpi-sub">${s.validTill?`till ${a(I(s.validTill))}`:""}</div></div>
      <div class="kpi-card navy"><div class="kpi-label">Users</div><div class="kpi-value">${E}${v?` / ${v}`:""}</div><div class="kpi-sub">${v?"Active / allowed by plan":"Unlimited users"}</div></div>
    </div>

    ${n?.role==="OWNER"||!n?'<div id="acc-subscribe"></div>':""}
    <div id="acc-twostep"></div>
    ${n?.role==="OWNER"?'<div id="acc-referral"></div><div id="acc-beta"></div>':""}

    <div class="grid-sidebar-right">
      <div class="card">
        <div class="card-header"><div class="card-title">Renew or change licence</div></div>
        <div class="auth-device" style="margin-bottom:10px;">
          <div><small>This computer's Device Code</small><div class="device-code" id="acc-device" data-no-i18n>${a(s.deviceCode)}</div></div>
          <button type="button" class="btn btn-sm btn-outline" id="acc-copy-device">Copy</button>
          ${u?`<a class="btn btn-sm btn-success" target="_blank" rel="noopener" href="https://wa.me/${u.length===10?"91"+u:u}?text=${N}">Ask ${a(g.name)} to renew</a>`:""}
        </div>
        <form id="acc-licence-form" class="auth-form">
          <label class="form-label">New licence key</label>
          <textarea class="form-control" name="key" rows="3" placeholder="Paste the licence key (starts with VLE1.)" data-no-i18n required></textarea>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="submit" class="btn btn-primary">Activate Licence</button>
            <label class="btn btn-outline" style="cursor:pointer;">Open licence file<input type="file" id="acc-licence-file" accept=".vlelic,.txt" hidden></label>
            <button type="button" class="btn btn-outline" id="acc-check-online">Check licence online</button>
          </div>
          <div class="auth-error" id="acc-licence-error"></div>
        </form>
      </div>
      <div class="card">
        <div class="card-header"><div class="card-title">My account</div></div>
        <p style="margin:0 0 10px;">Signed in as <strong data-no-i18n>${a(n?.displayName||"")}</strong> (<span data-no-i18n>${a(n?.username||"")}</span>) · ${a(f[n?.role]||"")}</p>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn btn-outline btn-sm" id="acc-change-pass">Change my password</button>
          ${n?.role==="OWNER"?'<button type="button" class="btn btn-outline btn-sm" id="acc-new-recovery">Make a new recovery code</button>':""}
        </div>
        <div id="acc-recovery-box" style="margin-top:12px;"></div>
      </div>
    </div>

    <div class="grid-sidebar-right" style="margin-top:16px;">
      <div class="card">
        <div class="card-header"><div class="card-title">Staff sign-in accounts</div><button class="btn btn-sm btn-primary" id="acc-user-new">+ Add User</button></div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Name</th><th>User name</th><th>Role</th><th>Linked staff</th><th>Status</th><th>Last sign-in</th><th></th></tr></thead>
            <tbody>
              ${p.map(e=>`<tr style="${e.active===!1?"opacity:0.55;":""}">
                <td><strong data-no-i18n>${a(e.displayName)}</strong>${e.id===n?.id?" <small>(you)</small>":""}</td>
                <td data-no-i18n>${a(e.username)}</td>
                <td><span class="badge ${e.role==="OWNER"?"badge-success":e.role==="MANAGER"?"badge-info":"badge-neutral"}">${a(f[e.role])}</span></td>
                <td data-no-i18n>${a(w.find(t=>t.id===e.staffId)?.name||"—")}</td>
                <td>${e.active===!1?"Inactive":"Active"}</td>
                <td>${e.lastLoginAt?a(new Date(e.lastLoginAt).toLocaleString()):"—"}</td>
                <td style="white-space:nowrap;"><button class="btn btn-xs btn-outline" data-user-edit="${a(e.id)}">Edit</button> <button class="btn btn-xs btn-outline" data-user-reset="${a(e.id)}">Reset password</button></td>
              </tr>`).join("")}
            </tbody>
          </table>
        </div>
        <ul class="tool-help-list" style="margin-top:12px;">
          ${Object.entries(j).map(([e,t])=>`<li><strong>${a(f[e])}:</strong> ${a(t)}</li>`).join("")}
        </ul>
      </div>
      <div class="card">
        <div class="card-header"><div class="card-title">${r?"Edit User":"Add User"}</div></div>
        <form id="acc-user-form" class="auth-form">
          <label class="form-label">Name</label>
          <input class="form-control" name="displayName" required value="${a(r?.displayName||"")}" data-no-i18n>
          <label class="form-label">User name</label>
          <input class="form-control" name="username" required ${r?"disabled":""} value="${a(r?.username||"")}" placeholder="e.g. anjali" data-no-i18n>
          ${r?"":'<label class="form-label">Password</label><input class="form-control" type="password" name="password" required minlength="8" autocomplete="new-password">'}
          <label class="form-label">Role</label>
          <select class="form-control" name="role">${Object.entries(f).map(([e,t])=>`<option value="${e}" ${(r?.role||"OPERATOR")===e?"selected":""}>${a(t)}</option>`).join("")}</select>
          <label class="form-label">Linked staff (for commission)</label>
          <select class="form-control" name="staffId"><option value="">— None —</option>${w.map(e=>`<option value="${a(e.id)}" ${r?.staffId===e.id?"selected":""} data-no-i18n>${a(e.name)}</option>`).join("")}</select>
          ${r?`<label class="auth-check"><input type="checkbox" name="active" ${r.active!==!1?"checked":""}> Active (can sign in)</label>`:""}
          <button type="submit" class="btn btn-primary">${r?"Save Changes":"Add User"}</button>
          <div class="auth-error" id="acc-user-error"></div>
        </form>
      </div>
    </div>`,import("./twostep-ui.js").then(e=>e.renderTwoStepCard(c.querySelector("#acc-twostep"))).catch(()=>{}),import("./referral-ui.js").then(e=>{e.renderReferralCard(c.querySelector("#acc-referral")),e.renderBetaCard(c.querySelector("#acc-beta"))}).catch(()=>{}),import("../core/upgradehints.js").then(async e=>{const{t,getLang:l}=await import("../core/i18n.js"),o=await e.currentUpgradeHint(L(),{ignoreHidden:!0,lang:l(),label:b=>t(`nav_${b}`)!==`nav_${b}`&&t(`nav_${b}`)||b}),m=c.querySelector("#acc-upgrade-hint");!m||!o||(m.innerHTML=e.hintHtml(o,a,l()),m.querySelector("[data-upgrade-hide]")?.remove(),m.querySelector("[data-upgrade-go]")?.addEventListener("click",()=>c.querySelector("#acc-subscribe")?.scrollIntoView({behavior:"smooth",block:"start"})))}).catch(()=>{});const $=c.querySelector("#acc-subscribe");if($){const e=await S("settings","CENTRE_CONFIG")||{};import("./subscribe.js").then(t=>t.renderSubscribe($,{centre:e,onLicence:()=>setTimeout(()=>x(c),1500)})).catch(()=>{})}const i=e=>c.querySelector(e),d=(e="")=>(h=e,x(c));i("#acc-copy-device").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(s.deviceCode)}catch{}i("#acc-copy-device").textContent="Copied ✓"}),i("#acc-licence-file").addEventListener("change",async e=>{const t=e.target.files?.[0];t&&(i("#acc-licence-form [name=key]").value=(await t.text()).trim())}),i("#acc-licence-form").addEventListener("submit",async e=>{e.preventDefault();try{const t=await U(new FormData(e.target).get("key"));await d(`Licence activated: ${k(t)}. VLE360 will restart in a moment.`),setTimeout(()=>{W(),window.location.reload()},1500)}catch(t){i("#acc-licence-error").textContent=t.message}}),i("#acc-check-online").addEventListener("click",async()=>{const e=await q();await d(e?"Licence checked online.":"Could not reach the internet. Licence will be checked next time you are online.")}),i("#acc-change-pass").addEventListener("click",F),i("#acc-new-recovery")?.addEventListener("click",async()=>{if(!confirm("Make a new recovery code? The old code will stop working."))return;const e=await M(n.id);i("#acc-recovery-box").innerHTML=B(e),G(i("#acc-recovery-box"),e)}),i("#acc-user-new").addEventListener("click",()=>{y=null,d()}),c.querySelectorAll("[data-user-edit]").forEach(e=>e.addEventListener("click",()=>{y=e.getAttribute("data-user-edit"),d()})),c.querySelectorAll("[data-user-reset]").forEach(e=>e.addEventListener("click",async()=>{const t=p.find(o=>o.id===e.getAttribute("data-user-reset")),l=prompt(`New password for ${t.displayName} (at least 6 characters):`);if(l)try{await H(t.id,l,"reset"),await d(`Password reset for ${t.displayName}.`)}catch(o){alert(o.message)}})),i("#acc-user-form").addEventListener("submit",async e=>{e.preventDefault();const t=new FormData(e.target);try{r?(await D(r.id,{displayName:String(t.get("displayName")).trim(),role:t.get("role"),staffId:t.get("staffId")||"",active:t.get("active")==="on"},{maxUsers:v}),await d(`User updated: ${t.get("displayName")}.`)):(await P({displayName:t.get("displayName"),username:t.get("username"),password:t.get("password"),role:t.get("role"),staffId:t.get("staffId")},{maxUsers:v}),await d(`User added: ${t.get("displayName")}.`))}catch(l){i("#acc-user-error").textContent=l.message}})}export{x as renderAccountModule};
