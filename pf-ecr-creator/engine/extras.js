/* Extras (1.17): encrypted backup, quick fixes for common upload problems, month-to-month comparison, employee search. Presentation and helpers only: no statutory value or rule is changed here. */
(function(){
'use strict';
var $=function(id){return document.getElementById(id)};
function h(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]})}

/* ---------- encrypted backup (AES-GCM, key from a password with PBKDF2; the password is never stored or sent) ---------- */
var TE=new TextEncoder(),TD=new TextDecoder();
function b64(u){var s='';for(var i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)}
function unb64(s){var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
function keyFrom(pw,salt,iter){return crypto.subtle.importKey('raw',TE.encode(pw),'PBKDF2',false,['deriveKey']).then(function(k){return crypto.subtle.deriveKey({name:'PBKDF2',salt:salt,iterations:iter,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])})}
function encryptText(text,pw){var salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),iter=310000;return keyFrom(pw,salt,iter).then(function(k){return crypto.subtle.encrypt({name:'AES-GCM',iv:iv},k,TE.encode(text))}).then(function(ct){return JSON.stringify({app:'techmin-pf-ecr-creator',enc:1,kdf:'PBKDF2-SHA256',iter:iter,salt:b64(salt),iv:b64(iv),data:b64(new Uint8Array(ct))})})}
function decryptObj(o,pw){var iter=Number(o.iter);if(!(iter>=100000&&iter<=2000000))return Promise.reject(Error('bad'));return keyFrom(pw,unb64(o.salt),iter).then(function(k){return crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(o.iv)},k,unb64(o.data))}).then(function(pt){return TD.decode(pt)})}
function askPw(title,confirmToo,note){return new Promise(function(res){
 var w=document.createElement('div');w.className='pmodal noprint';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.setAttribute('aria-label',title);
 w.innerHTML='<div class="box"><h2>'+h(title)+'</h2><p>'+h(note||'')+'</p><div class="field"><label for="xpw1">Password</label><input id="xpw1" type="password" autocomplete="off" minlength="10"></div>'+(confirmToo?'<div class="field"><label for="xpw2">Type the password again</label><input id="xpw2" type="password" autocomplete="off"></div>':'')+'<p class="status error" id="xpe" hidden></p><div class="row" style="margin-top:12px"><button type="button" class="btn pri" id="xpok">Continue</button><button type="button" class="btn" id="xpno">Cancel</button></div></div>';
 document.body.appendChild(w);var a=w.querySelector('#xpw1');a.focus();
 function done(v){w.remove();document.removeEventListener('keydown',kd);res(v)}
 function kd(e){if(e.key==='Escape')done(null)}document.addEventListener('keydown',kd);
 function go(){var p=a.value,e=w.querySelector('#xpe');e.hidden=true;
  if(confirmToo){if(p.length<10){e.textContent='[ECR-E411] Use at least 10 characters.';e.hidden=false;return}if(p!==w.querySelector('#xpw2').value){e.textContent='[ECR-E411] The two passwords are not the same.';e.hidden=false;return}}
  if(!p){e.textContent='Enter the password.';e.hidden=false;return}done(p)}
 w.querySelector('#xpok').onclick=go;w.querySelector('#xpno').onclick=function(){done(null)};w.addEventListener('keydown',function(e){if(e.key==='Enter')go()})})}
var bd=$('bkDownload');
if(bd&&window.crypto&&crypto.subtle){var eb=document.createElement('button');eb.type='button';eb.className='btn';eb.id='bkEnc';eb.textContent='Download encrypted backup';bd.parentNode.insertBefore(eb,bd.nextSibling);
 eb.onclick=function(){askPw('Protect the backup with a password',true,'The file can only be opened with this password. Techmin cannot recover it: if you lose it, the backup cannot be read. Choose at least 10 characters.').then(function(pw){if(pw==null)return;return encryptText(JSON.stringify(snap()),pw).then(function(t){download('Techmin_ECR_Backup_ENCRYPTED_'+new Date().toISOString().slice(0,10)+'.json',t,'application/json');log('Backup','Encrypted backup downloaded','');toast('Encrypted backup downloaded. Keep the password safe.')})}).catch(function(){toast('[ECR-E412] The encrypted backup could not be created in this browser.')})}}
var _imp=importFile;
importFile=function(f){if(!f)return;if(f.size>10*1024*1024)return _imp(f);var r=new FileReader();r.onload=function(){var o=null;try{o=JSON.parse(String(r.result))}catch(e){}
 if(o&&o.enc===1&&o.data&&o.salt&&o.iv){askPw('Open the encrypted backup',false,'Enter the password you chose when you downloaded this backup.').then(function(pw){if(pw==null)return;return decryptObj(o,pw).then(function(plain){_imp(new File([plain],'backup.json',{type:'application/json'}))},function(){toast('[ECR-E412] The password is wrong or the file is damaged.')})})}
 else _imp(f)};r.onerror=function(){toast('Could not read that file')};r.readAsText(f)};

/* ---------- quick fixes and month comparison (shown in the validation results) ---------- */
var box=document.createElement('div');box.id='xtra';var iss=$('issues');if(iss)iss.parentNode.insertBefore(box,iss);
function tidyUan(u){return String(u==null?'':u).replace(/[^0-9]/g,'')}
function tidyName(n){return String(n==null?'':n).replace(/[^A-Za-z .]/g,' ').replace(/\s+/g,' ').trim()}
var NAMEOK=/^[A-Za-z][A-Za-z .]*$/;
function uanFixes(){return rows.filter(function(r){var u=String(r.uan==null?'':r.uan).trim();return u&&!/^\d{12}$/.test(u)&&/^\d{12}$/.test(tidyUan(u))})}
function nameFixes(){return rows.filter(function(r){var n=String(r.name==null?'':r.name).trim();return n&&!NAMEOK.test(n)&&NAMEOK.test(tidyName(n))})}
function prevRows(){var y=+$('year').value,m=+$('month').value;if(!y||!m)return null;m--;if(m<1){m=12;y--}var p=periodsNow(),k=Object.keys(p).filter(function(x){var a=x.split('-');return +a[0]===y&&+a[1]===m})[0];return k?{label:k,rows:(p[k].rows||[])}:null}
var MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
function cmp(){var pv=prevRows();if(!pv||!rows.length||!pv.rows.length)return '';
 var cur={},old={};rows.forEach(function(r){var u=String(r.uan||'').trim();if(u)cur[u]=r});pv.rows.forEach(function(r){var u=String(r.uan||'').trim();if(u)old[u]=r});
 var join=Object.keys(cur).filter(function(u){return !old[u]}),left=Object.keys(old).filter(function(u){return !cur[u]}),chg=[];
 Object.keys(cur).forEach(function(u){if(!old[u])return;var a=Number(old[u].pf)||0,b=Number(cur[u].pf)||0;if(a>0&&Math.abs(b-a)/a>=0.2)chg.push({u:u,n:cur[u].name,a:a,b:b})});
 function row(u,r){return '<tr><td>'+h(u)+'</td><td>'+h(r.name)+'</td></tr>'}
 var s=function(a){return a.reduce(function(t,r){return t+(Number(r.pf)||0)},0)},fmt=function(n){return n.toLocaleString('en-IN')};
 var pm=pv.label.split('-');
 return '<div class="panel" style="margin-top:12px"><h2>Compared with '+h(MON[+pm[1]-1]+' '+pm[0])+'</h2><p class="hint">Check the changes below before you create the file. They are not errors.</p><div class="stats"><div class="stat"><span class="small">Employees</span><strong>'+rows.length+'</strong><span class="small">was '+pv.rows.length+'</span></div><div class="stat"><span class="small">New in this month</span><strong>'+join.length+'</strong></div><div class="stat"><span class="small">Not in this month</span><strong>'+left.length+'</strong></div><div class="stat"><span class="small">Total PF wages</span><strong>'+fmt(s(rows))+'</strong><span class="small">was '+fmt(s(pv.rows))+'</span></div></div>'+
  (join.length?'<details><summary>New in this month ('+join.length+')</summary><div class="tablewrap"><table><tbody>'+join.slice(0,50).map(function(u){return row(u,cur[u])}).join('')+'</tbody></table></div></details>':'')+
  (left.length?'<details><summary>Not in this month ('+left.length+'): has each of them been recorded as an exit?</summary><div class="tablewrap"><table><tbody>'+left.slice(0,50).map(function(u){return row(u,old[u])}).join('')+'</tbody></table></div></details>':'')+
  (chg.length?'<details><summary>PF wages changed by 20% or more ('+chg.length+')</summary><div class="tablewrap"><table><thead><tr><th>UAN</th><th>Name</th><th>Before</th><th>Now</th></tr></thead><tbody>'+chg.slice(0,50).map(function(c){return '<tr><td>'+h(c.u)+'</td><td>'+h(c.n)+'</td><td>'+fmt(c.a)+'</td><td>'+fmt(c.b)+'</td></tr>'}).join('')+'</tbody></table></div></details>':'')+'</div>'}
function xtra(){if(!box)return;var u=uanFixes(),n=nameFixes(),s='';
 if(u.length||n.length){s+='<div class="panel" style="margin-top:12px"><h2>Quick fixes</h2><p class="hint">These problems are common in payroll sheets and can be corrected in one step. Each fix is recorded in the audit log. Check the result against the EPFO record.</p><div class="row">'+
  (u.length?'<button type="button" class="btn" id="qfUan">Tidy '+u.length+' UAN'+(u.length>1?'s':'')+' (remove spaces and symbols)</button>':'')+(n.length?'<button type="button" class="btn" id="qfName">Tidy '+n.length+' name'+(n.length>1?'s':'')+' (remove digits and symbols)</button>':'')+'</div></div>'}
 s+=cmp();box.innerHTML=s;
 var bu=$('qfUan');if(bu)bu.onclick=function(){var l=uanFixes();l.forEach(function(r){r.uan=tidyUan(r.uan)});log('Validation','Quick fix: UAN tidied',l.length+' rows');validate()};
 var bn=$('qfName');if(bn)bn.onclick=function(){var l=nameFixes();if(!confirm('Names must match the EPFO/UIDAI record. Remove digits and symbols from '+l.length+' name(s)?'))return;l.forEach(function(r){r.name=tidyName(r.name)});log('Validation','Quick fix: names tidied',l.length+' rows');validate()}}

/* ---------- search in the employee list ---------- */
var pv=$('preview');
if(pv&&!$('empSearch')){var f=document.createElement('div');f.className='field noprint';f.style.maxWidth='340px';f.innerHTML='<label for="empSearch">Search the rows shown below</label><input id="empSearch" type="search" placeholder="Name or UAN" autocomplete="off">';pv.parentNode.insertBefore(f,pv)}
function filt(){var q=(($('empSearch')||{}).value||'').trim().toLowerCase(),trs=pv?pv.querySelectorAll('tbody tr'):[];Array.prototype.forEach.call(trs,function(tr,i){var r=rows[i];if(!q||!r){tr.hidden=false;return}tr.hidden=(String(r.uan||'')+' '+String(r.name||'')).toLowerCase().indexOf(q)<0})}
if($('empSearch'))$('empSearch').addEventListener('input',filt);
var _render=render;render=function(){_render.apply(this,arguments);try{xtra();filt()}catch(e){}};
})();
