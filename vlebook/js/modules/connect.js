import{openConnect as r}from"../core/connect.js";const a=e=>String(e??"").replace(/[&<>"']/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[s]);async function d(e,s,c=null){e.innerHTML=`
  <div class="card" style="max-width:880px">
    <h2 style="margin-top:0">VLE360 Connect</h2>
    <p>One common discussion for every VLE360 centre: ask questions, share circulars and answers, and see who is handling what. It opens in its own browser tab and signs you in automatically with this computer and your VLE360 user — there is no separate registration or password.</p>
    <div id="connect-status" role="status" aria-live="polite" style="margin:12px 0"></div>
    <p><button class="btn btn-primary" id="connect-open">Open VLE360 Connect</button> <button class="btn btn-outline" id="connect-kv">📚 <span>Open the Knowledge Vault</span></button></p>
    <h3>Good to know</h3>
    <ul>
      <li><strong>Everyone in Connect can read every message.</strong> There are no private chats or groups. Tagging a centre or computer with @ only sends it a notification.</li>
      <li>Do not post customer details (Aadhaar, PAN, bank, mobile numbers or customer documents). Connect is for discussion between VLEs, not for customer work.</li>
      <li>Files: JPG, JPEG, PNG, PDF and voice/audio, up to 15 MB each. Video and WebP are not accepted.</li>
      <li>Messages, files and the record of who did what are kept by Techmin (Connect service and Techmin's Google Drive). See Help → Privacy Policy.</li>
      <li>If this computer or your centre is suspended in VLE360, Connect stops working for it at once.</li>
      <li>After Connect has been opened once from this computer, the menu shows how many messages are new and how many are for you (@ tags and actions), checked every 5 minutes. The Owner can switch this off in Settings → VLE360 Connect menu count.</li>
      <li>On Help → Errors & Solutions and in the Learning Centre, <strong>Ask other centres</strong> opens Connect with only the topic typed in — you can change it, and nothing is sent until you press Send.</li>
    </ul>
  </div>`;const t=e.querySelector("#connect-status"),o=async i=>{if(!i)return;t.innerHTML='<span class="badge">Opening VLE360 Connect in a new tab…</span>';const n=await i;n.ok?t.innerHTML='<span class="badge badge-success">VLE360 Connect opened in a new tab.</span>':n.blocked?t.innerHTML=`<div class="callout">The browser blocked the new tab. <a href="${a(n.target)}" target="_blank" rel="noopener noreferrer">Open VLE360 Connect</a> (this link works once, for 90 seconds).</div>`:n.code==="NOT_CONFIGURED"?t.innerHTML='<div class="callout">Techmin has not opened VLE360 Connect yet. When it opens, this menu item will start working by itself — no update is needed.</div><p class="text-muted">Press Open VLE360 Connect to check again.</p>':t.innerHTML=`<div class="callout" style="border-color:var(--danger,#c0392b)">VLE360 Connect could not be opened: ${a(n.error)}${["NOT_ENTITLED","DEVICE_REVOKED","KEY_MISMATCH","NOT_REGISTERED"].includes(n.code)?"":" Check the internet connection and try again."}</div>`};e.querySelector("#connect-open").addEventListener("click",()=>o(r({force:!0}))),e.querySelector("#connect-kv").addEventListener("click",()=>o(r({force:!0,view:"knowledge"}))),await o(c)}export{d as renderConnectModule};
