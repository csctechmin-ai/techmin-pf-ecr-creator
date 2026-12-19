import{STORES as D,getRecord as P,getStorageDiagnostics as K}from"../core/db.js";import{generateJSONBackupString as U,generateTXTBackupString as z,parseAndValidateBackup as J,restoreValidatedBackup as X}from"../core/backup.js";import{formatDate as C,esc as s,downloadFile as _}from"../core/utils.js";import{putRecord as W}from"../core/db.js";import{can as Y,getCurrentUser as V}from"../core/auth.js";import{getAutoBackupStatus as Q,getAutoBackupConfig as Z,chooseBackupFolder as ee,reconnectBackupFolder as te,forgetBackupFolder as ae,runAutoBackup as se,backupBaseName as oe,BACKUP_PROVIDERS as q,getBackupProvider as re,setBackupProvider as ne}from"../core/autobackup.js";import{auditFileName as ie}from"../core/auditlog.js";const I={GDRIVE:"Choose a folder inside your Google Drive, for example “G:\\My Drive\\VLE360 backups”. Google Drive for desktop must be signed in on this computer; it uploads every backup to your Drive automatically.",ONEDRIVE:"Choose a folder inside OneDrive, for example “C:\\Users\\(your name)\\OneDrive\\VLE360 backups”. OneDrive uploads every backup automatically.",DROPBOX:"Choose a folder inside your Dropbox folder, for example “C:\\Users\\(your name)\\Dropbox\\VLE360 backups”. Dropbox uploads every backup automatically.",LOCAL:"Choose a folder on this computer or on a USB / external drive. Keep another copy away from this computer too."};let n=null,y="";async function l(a){const[u,f]=await Promise.all([K(),P("settings","CENTRE_CONFIG")]),w=Array.isArray(f?.backupHistory)?f.backupHistory:[],o=await Q(),x=await re(),j=await ie();let k=null;try{k=await navigator.storage?.persisted?.()??null}catch{}const b=o.state.lastResult,B=e=>e?new Date(e).toLocaleString("en-IN",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"}):"—",m=await import("../core/sync.js"),$=await import("../core/devicestore.js"),g=!!await $.kvGet("syncEnabled"),v=m.getSyncStatus(),L=g?await m.listComputers().catch(()=>[]):[],O=g?null:await $.kvGet("syncRemoved"),h=V()?.role==="OWNER",T=!!o.folderName,G=e=>{const t=Math.round((Date.now()-Date.parse(e||0))/6e4);return e?t<2?"just now":t<60?`${t} min ago`:t<1440?`${Math.round(t/60)} h ago`:`${Math.round(t/1440)} day(s) ago`:"—"},M=`
    <div class="card" id="sync-card">
      <div class="card-header"><div class="card-title">Work on more than one computer (shared Google Drive folder)</div>
        <span class="badge ${g?"badge-success":"badge-info"}">${g?`On · this computer is counter ${s(v.counter||await $.kvGet("syncCounter")||"")}`:"Off"}</span></div>
      <p class="form-hint" style="margin-bottom:10px;">Staff can work at the same time on two or more computers. Each computer keeps working offline and shares its bills, payments, customers, stock and settings with the others through the centre's Google Drive backup folder. Google Drive for desktop must be installed and signed in on every computer.</p>
      <p class="form-hint" style="margin-bottom:10px;">Changes reach the other computers in about a minute. Each computer has its own invoice series, for example VLE-A-1001 on counter A and VLE-B-1001 on counter B. Your data goes only to your own Google Drive, never to Techmin.</p>
      ${g?`<div class="table-wrap"><table class="data-table"><thead><tr><th>Counter</th><th>Computer</th><th>Last seen</th><th>Signed in</th><th>Version</th>${h?"<th></th>":""}</tr></thead><tbody>
              ${L.map(e=>`<tr class="${e.inactive?"row-muted":""}" data-dev="${s(e.dev)}"><td><strong>${s(e.counter||"—")}</strong>${e.me?' <span class="badge badge-info">this computer</span>':""}${e.inactive?' <span class="badge badge-warning" title="Not seen for 30 days or more. Not preferred for the next licence.">inactive</span>':""}${e.samePc?.length?` <span class="badge badge-secondary" title="Recognised through the VLE360 Print Bridge">same PC as ${s(e.samePc.join(", "))}</span>`:""}</td><td>${s(e.dev)}</td><td>${s(G(e.lastSeen))}</td><td>${s(e.user||"—")}</td><td>${s(e.version||"")}</td>${h?`<td>${e.me?"":`<button type="button" class="btn btn-sm btn-outline sync-remove" data-dev="${s(e.dev)}" data-counter="${s(e.counter||"")}">Remove</button>`}</td>`:""}</tr>`).join("")||`<tr><td colspan="${h?6:5}">Reconnect the backup folder to see the other computers.</td></tr>`}
            </tbody></table></div>
            ${h&&L.length>1?'<p class="form-hint" style="margin:6px 0 0;">Remove a computer only when it is no longer used (old PC, another browser or profile you do not use). It stops sharing the next time it opens, its counter letter becomes free, and Techmin stops counting it for your licence. Changes made on it that never reached the folder will not come here.</p>':""}
            <p class="form-hint" style="margin:8px 0;"><span>Status:</span> <strong>${s({ok:"Synced",syncing:"Syncing…",paused:"Paused",nofolder:"Folder not connected",error:"Problem",starting:"Starting…",off:"Off"}[v.state]||v.state)}</strong>${v.lastAt?` · last ${s(new Date(v.lastAt).toLocaleTimeString())}`:""}${v.error?` · ${s(v.error)}`:""}</p>
            <div style="display:flex;gap:8px;flex-wrap:wrap;"><button type="button" class="btn btn-sm btn-primary" id="sync-now">Sync now</button>${h?'<button type="button" class="btn btn-sm btn-outline" id="sync-off">Turn off on this computer</button>':""}</div>`:`${O?`<div class="callout warning" style="margin-bottom:10px;"><div>${s(m.removedMessage(O))}</div></div>`:""}<ol style="margin:0 0 10px 18px;font-size:13.5px;line-height:1.7;">
              <li>On this main computer, connect a Google Drive folder under Automatic backup above.${T?" ✓":""}</li>
              <li>Click Turn on below. Only the Owner can do this, and the internet is needed.</li>
              <li>On each other computer, install Google Drive for desktop with the same Google account, open VLE360 in Chrome or Edge, click "Join my centre (shared Google Drive folder)" on the first screen and choose the same folder.</li>
              <li>Ask Techmin to issue your licence for "Any computer", so every computer gets the full version.</li>
            </ol>
            ${h?`<button type="button" class="btn btn-primary" id="sync-on" ${T?"":'disabled title="Connect your Google Drive backup folder first"'}>Turn on</button>`:'<p class="form-hint">Only the Owner can turn this on.</p>'}`}
      <div class="auth-error" id="sync-msg" role="status"></div>
    </div>`,F=`
    <div class="card" id="auto-backup-card">
      <div class="card-header"><div class="card-title">Automatic backup to Google Drive, OneDrive, Dropbox or a folder</div>
        <label class="switch-label"><input type="checkbox" id="ab-enabled" ${o.cfg.enabled?"checked":""}> On</label></div>
      <div class="grid-2" style="gap:16px;">
        <div>
          <label class="auth-check"><input type="checkbox" id="ab-hourly" ${o.cfg.hourly?"checked":""}> Every hour</label>
          <label class="form-label" style="margin-top:8px;">Also at these times</label>
          <div class="ab-times" id="ab-times">${o.cfg.times.map(e=>`<span class="ab-time" data-no-i18n>${s(e)} <button type="button" data-ab-del="${s(e)}" title="Remove">✕</button></span>`).join("")||'<span class="form-hint">No fixed times.</span>'}</div>
          <div style="display:flex; gap:6px; margin-top:6px;"><input type="time" class="form-control" id="ab-new-time" style="width:140px;"><button type="button" class="btn btn-sm btn-outline" id="ab-add-time">+ Add time</button></div>
          <label class="form-label" style="margin-top:10px;">Save as</label>
          <div style="display:flex; gap:14px;"><label class="auth-check"><input type="checkbox" id="ab-json" ${o.cfg.json?"checked":""}> JSON</label><label class="auth-check"><input type="checkbox" id="ab-txt" ${o.cfg.txt?"checked":""}> TXT</label></div>
          <label class="form-label" style="margin-top:10px;">Delete automatic backups older than</label>
          <select class="form-control" id="ab-retention" style="width:180px;">${[7,15,30,60,90,180,365,0].map(e=>`<option value="${e}" ${o.cfg.retentionDays===e?"selected":""}>${e?`${e} days`:"Never delete"}</option>`).join("")}</select>
          <label class="auth-check" style="margin-top:6px;"><input type="checkbox" id="ab-monthly" ${o.cfg.keepMonthly!==!1?"checked":""}> Keep one backup of each month for older months</label>
        </div>
        <div>
          <label class="form-label">Where should backups be saved?</label>
          <select class="form-control" id="ab-provider" style="max-width:280px;">${Object.entries(q).map(([e,t])=>`<option value="${e}" ${x===e?"selected":""}>${s(t)}</option>`).join("")}</select>
          <p class="form-hint" id="ab-provider-hint" style="margin:6px 0 10px;">${s(I[x])}</p>
          <label class="form-label">Backup folder</label>
          ${o.folderName?`<div class="ab-folder"><strong data-no-i18n>${s(o.folderName)}</strong> ${o.folderPermission==="granted"?'<span class="badge badge-success">Connected</span>':'<span class="badge badge-warning">Needs permission</span>'}</div>
                 <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:6px;">${o.folderPermission!=="granted"?'<button type="button" class="btn btn-sm btn-primary" id="ab-reconnect">Reconnect backup folder</button>':""}<button type="button" class="btn btn-sm btn-outline" id="ab-choose">Change folder</button><button type="button" class="btn btn-sm btn-outline" id="ab-forget">Use Downloads instead</button></div>`:`<div class="form-hint">${o.folderSupported?"Not chosen — backups go to your Downloads folder.":"This browser saves backups to the Downloads folder (choosing a folder needs Chrome or Edge)."}</div>
                 ${o.folderSupported?'<button type="button" class="btn btn-sm btn-primary" id="ab-choose" style="margin-top:6px;">Choose backup folder</button>':""}`}
          <p class="form-hint" style="margin-top:8px;">Backups are saved to this folder automatically, without asking each time, and every save is written in the audit log. The audit log is also kept in this folder as <span data-no-i18n>${s(j)}</span>.</p>
          <p class="form-hint">Keep data permanently (browser storage protection): <strong>${k===!0?"On":k===!1?"Off":"Not available in this browser"}</strong>.${k===!1&&h?' <button type="button" class="btn btn-xs btn-primary" id="ab-persist">Keep data permanently…</button>':""}</p>
          <label class="form-label" style="margin-top:8px;">File names</label>
          <div class="ab-example" data-no-i18n>${s(o.exampleName)}.json<br>${s(o.exampleName)}.txt</div>
          <div class="ab-status">
            <div>Last automatic backup: <strong>${b?s(B(Date.parse(b.at))):"—"}</strong>${b?` (${b.destination==="FOLDER"?`saved to ${s(q[x])}`:b.destination==="SKIPPED"?"not saved — no backup folder":"saved to Downloads"})`:""}</div>
            <div>Next backup: <strong>${o.cfg.enabled?s(B(o.nextDueAt)):"Automatic backup is off"}</strong></div>
            ${b?.note?`<div class="form-hint" style="color:var(--color-warning);">${s(b.note)}</div>`:""}
          </div>
          <button type="button" class="btn btn-sm btn-success" id="ab-run-now" style="margin-top:8px;">Back up now</button>
          <div class="form-hint" id="ab-msg"></div>
        </div>
      </div>
      <p class="form-hint" style="margin-top:10px;">Automatic backup runs while VLE360 is open. A backup missed while it was closed runs shortly after you open it.</p>
    </div>`;a.innerHTML=`
    <div class="module-header">
      <div class="module-title-group">
        <h1>Data Ownership, Backup & Offline Recovery Centre</h1>
        <p>Your data stays under your control: export, encrypt, validate, preview and restore the data stored on this computer</p>
      </div>
      <div class="module-actions">
      </div>
    </div>

    <div class="callout">
      <div>
        <strong>Local-First Data Ownership Notice:</strong> All primary business records belong to this browser profile and device inside <code>IndexedDB (${s(u.dbName)})</code>. VLE360 does not send these business records to Techmin or any cloud server (only the centre's registration details are sent to Techmin, as explained in the Privacy Policy). Because clearing browser site data or switching computers can remove browser-local storage, download a JSON or TXT backup regularly.
      </div>
    </div>

    ${F}
    <div id="backup-extra-host"></div>
    ${M}
    ${g?'<div class="card" id="sync-conflicts-card"></div>':""}
    <div class="card" id="archive-card"></div>
    <div id="restoretest-host"></div>
    <div id="recycle-host"></div>

    <!-- Database Health & Storage Strip -->
    <div class="grid-kpi">
      <div class="kpi-card navy">
        <div class="kpi-label">Total Database Records</div>
        <div class="kpi-value">${u.totalRecords}</div>
        <div class="kpi-sub">Across ${D.length} IndexedDB Object Stores</div>
      </div>
      <div class="kpi-card success">
        <div class="kpi-label">Database Health Check</div>
        <div class="kpi-value">HEALTHY (v${u.schemaVersion})</div>
        <div class="kpi-sub">App Version: ${s(u.appVersion)}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Browser Storage Used</div>
        <div class="kpi-value">${(u.usedBytes/1024).toFixed(1)} KB</div>
        <div class="kpi-sub">Quota Available: ~${Math.round(u.quotaBytes/(1024*1024))} MB</div>
      </div>
      <div class="kpi-card gold">
        <div class="kpi-label">Last Successful Backup</div>
        <div class="kpi-value" style="font-size:14px;">${s(C(f?.lastBackupAt,!0))}</div>
        <div class="kpi-sub">${w.length} backups logged in history</div>
      </div>
    </div>

    <div class="grid-2">
      <!-- Left Column: Export Complete / Selective / Date-Range Backup -->
      <div class="card">
        <div class="card-header">
          <div class="card-title">Export Complete, Module-Selective or Encrypted Backup</div>
        </div>

        <div class="form-grid" style="grid-template-columns:1fr;">
          <div class="grid-2" style="gap:10px;">
            <div class="form-group">
              <label class="form-label">Optional Date Range From</label>
              <input type="date" class="form-control" id="bkp-start-date">
            </div>
            <div class="form-group">
              <label class="form-label">Optional Date Range To</label>
              <input type="date" class="form-control" id="bkp-end-date">
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Optional AES-GCM-256 Encryption Password (WebCrypto PBKDF2)</label>
            <input type="password" class="form-control" id="bkp-export-pass" placeholder="Leave blank to use this computer's backup password (if set), or enter a password for this export only">
            <span class="form-hint">When a password is provided, payload records are genuinely encrypted using 256-bit AES-GCM before export.</span>
          </div>

          <div class="form-group">
            <label class="form-label">Select Modules to Include (Default: All ${D.length} Stores)</label>
            <div style="display:flex; gap:8px; flex-wrap:wrap; background:var(--color-surface-alt); padding:10px; border-radius:var(--radius-sm);">
              ${D.map(e=>`
                <label style="font-size:11.5px; display:inline-flex; align-items:center; gap:4px;">
                  <input type="checkbox" class="bkp-store-chk" value="${s(e)}" checked>
                  ${s(e)} (${u.counts[e]||0})
                </label>`).join("")}
            </div>
          </div>

          <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:6px;">
            <button type="button" class="btn btn-primary" id="bkp-export-json-btn">Export Complete JSON Backup</button>
            <button type="button" class="btn btn-teal" id="bkp-export-txt-btn">Export Structured TXT Backup (VLEBOOK_BACKUP)</button>
          </div>
        </div>

        <!-- Backup History Table -->
        <div style="margin-top:18px;">
          <div class="card-title" style="font-size:13.5px; margin-bottom:8px;">Local Backup History</div>
          <div class="table-wrap" style="max-height:210px; overflow-y:auto;">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Format</th>
                  <th class="num">Records</th>
                  <th>Encryption</th>
                </tr>
              </thead>
              <tbody>
                ${w.length===0?'<tr><td colspan="4" style="text-align:center; padding:12px; color:var(--color-text-muted);">No manual backups exported yet.</td></tr>':w.map(e=>`
                      <tr>
                        <td>${s(C(e.timestamp,!0))}</td>
                        <td><span class="badge badge-info">${s(e.format)}</span></td>
                        <td class="num">${e.totalRecords}</td>
                        <td>${e.encrypted?"AES-GCM-256":"Plain Portable"}</td>
                      </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Right Column: Validate, Preview & Restore JSON / TXT Backup -->
      <div class="card">
        <div class="card-header">
          <div class="card-title">Validate, Preview & Restore Backup (JSON or TXT)</div>
        </div>

        <div class="form-grid" style="grid-template-columns:1fr;">
          <div class="form-group">
            <label class="form-label">1. Upload Backup File (<code>.json</code> or <code>.txt</code>)</label>
            <input type="file" class="form-control" id="bkp-import-file" accept=".json,.txt">
          </div>

          <div class="form-group">
            <label class="form-label">Or Paste Backup Content Directly for Validation</label>
            <textarea class="form-control" id="bkp-import-textarea" rows="4" placeholder="Paste JSON or VLEBOOK_BACKUP TXT payload here..."></textarea>
          </div>

          <div class="form-group">
            <label class="form-label">Decryption Password (If Backup is Encrypted)</label>
            <input type="password" class="form-control" id="bkp-import-pass" placeholder="Leave blank to try this computer's backup password">
          </div>

          <button type="button" class="btn btn-outline" id="bkp-validate-btn">Validate Structure, Detect Duplicates & Preview</button>

          ${y?`<div class="callout danger"><span><strong>Validation Failed:</strong> ${s(y)}</span></div>`:""}

          ${n?`
              <div class="card" style="background:var(--color-surface-alt); margin-top:8px; margin-bottom:0;">
                <div class="card-title" style="font-size:14px; color:var(--color-success); margin-bottom:8px;">
                  Valid ${s(n.format)} Backup Verified (v${s(n.backupVersion)})
                </div>
                <div style="font-size:12px; margin-bottom:8px;">
                  <div><strong>Centre Profile:</strong> ${s(n.centreProfile?.centreName||"VLE360")} (${s(n.centreProfile?.centreType||"CSC")})</div>
                  <div><strong>Exported At:</strong> ${s(C(n.exportTimestamp,!0))}</div>
                  <div><strong>Total Incoming Records:</strong> ${n.totalIncomingRecords}</div>
                  ${n.format==="TXT"?`<div><strong>SHA-256 Checksum:</strong> <span class="badge ${n.checksumStatus==="VERIFIED"?"badge-success":"badge-warning"}">${n.checksumStatus==="VERIFIED"?"Verified — file is intact":"Not present (older backup)"}</span></div>`:""}
                  <div><strong>Duplicate Record IDs Detected:</strong> <span class="badge ${n.duplicateIdCount>0?"badge-warning":"badge-success"}">${n.duplicateIdCount}</span></div>
                  <div><strong>Duplicate Customer Mobiles Detected:</strong> <span class="badge ${n.duplicateCustomerMobileCount>0?"badge-warning":"badge-success"}">${n.duplicateCustomerMobileCount}</span></div>
                </div>

                <div class="form-group" style="margin-bottom:10px;">
                  <label class="form-label"> explicit Confirmation Required:</label>
                  <label style="font-size:12px;">
                    <input type="checkbox" id="bkp-confirm-restore-chk">
                    I have reviewed the backup preview above and confirm restoring these records.
                  </label>
                </div>

                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                  <button type="button" class="btn btn-teal" id="bkp-restore-merge-btn">Merge Backup into Existing Data</button>
                  <button type="button" class="btn btn-danger" id="bkp-restore-replace-btn">Replace Existing Local Database</button>
                </div>
              </div>`:""}
        </div>
      </div>
    </div>
  `;const H=()=>{const e=Array.from(a.querySelectorAll(".bkp-store-chk:checked")).map(p=>p.value),t=a.querySelector("#bkp-start-date")?.value||"",i=a.querySelector("#bkp-end-date")?.value||"",c=a.querySelector("#bkp-export-pass")?.value||"";return{selectedStores:e,startDate:t,endDate:i,password:c}},A=async e=>{const t=H();t.password||(t.password=await(await import("../core/backupsecret.js")).activeBackupPassword());const{verifyBackupText:i}=await import("../core/backup.js"),c=e==="json"?await U(t):await z(t),p=await i(c,t.password);if(!p.ok){(await import("../core/closeguard.js")).markDataChanged("settings"),alert(`The backup could not be checked and was not downloaded: ${p.message}`);return}_(c,`${oe(f?.centreName)}.${e}`,e==="json"?"application/json":"text/plain"),!(t.selectedStores.length&&t.selectedStores.length<a.querySelectorAll(".bkp-store-chk").length)&&!(t.startDate&&t.endDate)&&await(await import("../core/autobackup.js")).noteCentreBackup({at:new Date().toISOString(),where:"DOWNLOADS",folderName:"",sizeBytes:new Blob([c]).size,encrypted:!!t.password,verified:!0,secondCopy:""}),await l(a)},d=async e=>{const t=await P("settings","CENTRE_CONFIG"),i={...Z(t),...e};await W("settings",{...t,autoBackup:i},{notifyAutosave:!1,skipChangeTracking:!0}),await l(a)},r=e=>a.querySelector(e);r("#ab-enabled")?.addEventListener("change",e=>d({enabled:e.target.checked})),r("#ab-hourly")?.addEventListener("change",e=>d({hourly:e.target.checked})),r("#ab-json")?.addEventListener("change",e=>d({json:e.target.checked,txt:e.target.checked?o.cfg.txt:!0})),r("#ab-txt")?.addEventListener("change",e=>d({txt:e.target.checked,json:e.target.checked?o.cfg.json:!0})),r("#ab-retention")?.addEventListener("change",e=>d({retentionDays:Number(e.target.value)})),r("#ab-monthly")?.addEventListener("change",e=>d({keepMonthly:e.target.checked})),import("./backupextra-ui.js").then(e=>e.renderBackupExtras(r("#backup-extra-host"),()=>l(a))).catch(e=>console.warn("backup extras",e)),r("#ab-add-time")?.addEventListener("click",()=>{const e=r("#ab-new-time").value;/^\d{2}:\d{2}$/.test(e)&&d({times:[...o.cfg.times,e]})}),a.querySelectorAll("[data-ab-del]").forEach(e=>e.addEventListener("click",()=>d({times:o.cfg.times.filter(t=>t!==e.dataset.abDel)}))),r("#ab-provider")?.addEventListener("change",async e=>{await ne(e.target.value);const t=r("#ab-provider-hint");t&&(t.textContent=I[e.target.value]||"")}),r("#ab-choose")?.addEventListener("click",async()=>{try{await ee(),await l(a)}catch(e){e.name!=="AbortError"&&(r("#ab-msg").textContent=e.message)}}),r("#ab-reconnect")?.addEventListener("click",async()=>{await te(),await l(a)}),r("#ab-forget")?.addEventListener("click",async()=>{await ae(),await l(a)}),r("#ab-run-now")?.addEventListener("click",async()=>{const e=await se({reason:"MANUAL"});await l(a);const t=a.querySelector("#ab-msg");t&&(t.textContent=`Saved ${e.files.join(" and ")} ${e.destination==="FOLDER"?"in "+e.folderName:"to Downloads"}.`)}),r("#sync-on")?.addEventListener("click",async e=>{const t=r("#sync-msg");e.currentTarget.disabled=!0;try{t.textContent="Connecting to Techmin…";const{requireOnline:i,refreshRemoteStatus:c}=await import("../core/licence.js");await i(),t.textContent="Turning on…";const p=await m.enableSync();await c().catch(()=>{}),await l(a);const E=a.querySelector("#sync-msg");E&&(E.textContent=`Turned on. This computer is counter ${p.counter}. Wait about a minute for Google Drive to upload, then click "Join my centre" on the other computers.`)}catch(i){t.textContent=i.message,e.currentTarget.disabled=!1}}),r("#sync-off")?.addEventListener("click",async()=>{confirm("Turn off sharing on this computer? Its data stays here, but changes will no longer reach the other computers.")&&(await m.disableSync(),await l(a))}),a.querySelectorAll(".sync-remove").forEach(e=>e.addEventListener("click",async()=>{const t=r("#sync-msg");if(confirm(`Remove counter ${e.dataset.counter||""} (${e.dataset.dev}) from this centre?

Do this only if that computer or browser is no longer used. It stops sharing the next time it opens and Techmin stops counting it for your licence. You can join it again later.`))try{const i=await m.removeComputer(e.dataset.dev,V()?.displayName||"");await import("../core/licence.js").then(p=>p.refreshRemoteStatus()).catch(()=>{}),await l(a);const c=a.querySelector("#sync-msg");c&&(c.textContent=`Counter ${i.counter} (${i.dev}) removed. Techmin is told at the next check-in (needs the internet).`)}catch(i){t&&(t.textContent=i.message)}})),import("./archive-ui.js").then(e=>e.renderArchiveCard(a.querySelector("#archive-card"))).catch(()=>{}),import("./conflicts-ui.js").then(e=>e.renderConflictsCard(a.querySelector("#sync-conflicts-card"))).catch(()=>{}),r("#sync-now")?.addEventListener("click",async e=>{e.currentTarget.disabled=!0,e.currentTarget.textContent="Syncing…",await m.syncNow(),await l(a)}),Y("restore_backup")||a.querySelectorAll("#bkp-restore-merge-btn, #bkp-restore-replace-btn").forEach(e=>e.remove()),import("./restoretest-ui.js").then(e=>e.renderRestoreTestCard(a.querySelector("#restoretest-host"))).catch(()=>{}),import("./recycle-ui.js").then(e=>e.renderRecycleCard(a.querySelector("#recycle-host"))).catch(()=>{}),a.querySelector("#ab-persist")?.addEventListener("click",async()=>{const{openStorageConsent:e}=await import("./storage-consent.js");e({onDone:()=>l(a)})}),a.querySelector("#bkp-export-json-btn")?.addEventListener("click",async()=>{await A("json")}),a.querySelector("#bkp-export-txt-btn")?.addEventListener("click",async()=>{await A("txt")});const R=a.querySelector("#bkp-import-file"),S=a.querySelector("#bkp-import-textarea");R?.addEventListener("change",async()=>{const e=R.files?.[0];if(!e)return;const t=await e.text();S&&(S.value=t)}),a.querySelector("#bkp-validate-btn")?.addEventListener("click",async()=>{const e=S?.value||"",t=a.querySelector("#bkp-import-pass")?.value||await(await import("../core/backupsecret.js")).savedBackupPassword();try{y="",n=await J(e,t)}catch(i){n=null,y=i.message}await l(a)});const N=async e=>{if(!a.querySelector("#bkp-confirm-restore-chk")?.checked){y="Please check the confirmation box before restoring the backup.",await l(a);return}await X(n,e),n=null,y="",await l(a)};a.querySelector("#bkp-restore-merge-btn")?.addEventListener("click",()=>N("MERGE")),a.querySelector("#bkp-restore-replace-btn")?.addEventListener("click",()=>N("REPLACE"))}export{l as renderBackupModule};
