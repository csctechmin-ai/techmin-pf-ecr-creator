import{esc as t}from"../core/utils.js";import{getCurrentUser as c}from"../core/auth.js";import{usageConsent as d,setUsageConsent as g,pendingUsage as l,USAGE_TEXT as m}from"../core/usage.js";async function u(a){if(!a)return;const o=c(),e=await d(),i=await l(),r=Object.keys(i).sort();a.innerHTML=`<div class="card-header"><div class="card-title">Help improve VLE360</div>${e.agreed?'<span class="badge badge-success">Sending anonymous counts</span>':'<span class="badge badge-neutral">Off</span>'}</div>
    <p style="margin-top:0;">${t(m)}</p>
    ${o?.role==="OWNER"?`<label style="display:flex;gap:8px;align-items:center;"><input type="checkbox" id="usage-on" ${e.agreed?"checked":""}> I agree to send anonymous usage counts to Techmin</label>`:'<p class="form-hint">Only the Owner can change this.</p>'}
    ${e.agreed&&e.at?`<p class="form-hint"><span>Agreed by the Owner on</span> <span data-no-i18n>${t(String(e.at).slice(0,10))} (${t(e.by||"")})</span></p>`:""}
    ${r.length?`<details><summary><span>See exactly what is waiting to be sent</span> <span data-no-i18n>(${r.length})</span></summary><pre data-no-i18n style="white-space:pre-wrap;font-size:12px;max-height:220px;overflow:auto;">${t(r.map(n=>n+`
`+Object.entries(i[n]).map(([s,p])=>`  ${s.startsWith("s:")?"screen":"action"} ${s.slice(2)}: ${p}`).join(`
`)).join(`
`))}</pre></details>`:""}
    <p class="auth-error" id="usage-err"></p>`,a.querySelector("#usage-on")?.addEventListener("change",async n=>{try{await g(n.target.checked,c()),await u(a)}catch(s){a.querySelector("#usage-err").textContent=s.message}})}export{u as renderUsageCard};
