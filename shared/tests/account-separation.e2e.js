const {chromium}=require('playwright');const fs=require('fs');
const T='esic-mc-creator',PROD='ESIC_MC_CREATOR';
const gate=fs.readFileSync(__dirname+'/../gate.js','utf8').replace('function verifyPass(o, email) {','function verifyPass(o, email) { return Promise.resolve({}); /*test*/ ');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext();const errs=[];
 await ctx.route('**/shared/gate.js*',r=>r.fulfill({contentType:'application/javascript',body:gate}));
 async function open(email,plant){const pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(([e,P])=>{try{localStorage.setItem('tg-account-'+P,JSON.stringify({token:'t',account:{email:e,name:'T'},pass:{}}))}catch(x){}},[email,PROD]);
  await pg.goto('http://localhost:8123/'+T+'/index.html');await pg.waitForTimeout(1000);return pg}
 // plant legacy data natively (no shim: use a blank page of the same origin)
 const p0=await ctx.newPage();await p0.goto('http://localhost:8123/robots.txt');
 await p0.evaluate(()=>{localStorage.setItem('techmin-esic-mc-creator-v1',JSON.stringify({legacy:true}));return new Promise(res=>{const r=indexedDB.open('techmin-esic-fs',1);r.onupgradeneeded=()=>r.result.createObjectStore('h');r.onsuccess=()=>{const t=r.result.transaction('h','readwrite');t.objectStore('h').put('legacy-file','file');t.oncomplete=()=>{r.result.close();res()}}})});await p0.close();
 // account B first: should see no data, and be asked
 let B=await open('b@x.in');await B.waitForTimeout(4200);
 const qB=await B.evaluate(()=>({dialog:!!document.querySelector('.tg-modal'),title:(document.querySelector('.tg-mh h2')||{}).textContent,own:TGOWNER(),scopedMain:localStorage.getItem('techmin-esic-mc-creator-v1')}));
 console.log('B',JSON.stringify(qB));
 // B says No
 await B.evaluate(()=>{[...document.querySelectorAll('.tg-modal button')].find(x=>/No, it is not/.test(x.textContent)).click()});
 await B.reload();await B.waitForTimeout(4200);console.log('B after No: dialog again?',await B.evaluate(()=>!!document.querySelector('.tg-modal')));
 // account A says Yes
 let A=await open('a@x.in');await A.waitForTimeout(4200);
 console.log('A dialog',await A.evaluate(()=>!!document.querySelector('.tg-modal')));
 await A.evaluate(()=>{[...document.querySelectorAll('.tg-modal button')].find(x=>/Yes, it is/.test(x.textContent)).click()});
 await A.waitForTimeout(2500);
 const raw=await A.evaluate(async()=>({keys:Object.keys(localStorage).filter(k=>k.indexOf('techmin-esic')===0),dbs:(await indexedDB.databases()).map(d=>d.name).filter(n=>/esic/.test(n))}));
 console.log('A after yes',JSON.stringify(raw));
 const val=await A.evaluate(()=>new Promise(res=>{const r=indexedDB.open('techmin-esic-fs');r.onsuccess=()=>{const q=r.result.transaction('h').objectStore('h').get('file');q.onsuccess=()=>res(q.result)}}));
 console.log('A sees file value via shim:',val,'| A main:',await A.evaluate(()=>localStorage.getItem('techmin-esic-mc-creator-v1')));
 B=await open('b@x.in');await B.waitForTimeout(1200);console.log('B main now:',await B.evaluate(()=>localStorage.getItem('techmin-esic-mc-creator-v1')));
 console.log('errors',JSON.stringify(errs.slice(0,3)));await b.close()})();
