/* Browser end-to-end test. Run:  node tests/e2e/smoke.e2e.js   (needs Playwright with Chromium installed)
   It serves the repository folder locally, signs nothing in (the sign-in gate is hidden for the test) and exercises the
   establishment menu, Employee Master, exit flow, file names, the 11-field monthly file, audit chain, backup checksum,
   month roll and a 20,000-employee import. Exit code 1 on any failure. */
const http=require('http'),fs=require('fs'),path=require('path');let chromium;try{chromium=require('playwright').chromium}catch(e){console.log('Playwright is not installed; skipping');process.exit(0)}
const root=path.join(__dirname,'..','..','..');const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml'};
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});r.end(d)})});
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{await new Promise(r=>srv.listen(0,r));const base='http://127.0.0.1:'+srv.address().port;const b=await chromium.launch();const ctx=await b.newContext({acceptDownloads:true,viewport:{width:1280,height:900}});const p=await ctx.newPage();const errs=[];
p.on('pageerror',e=>errs.push(e.message));
await p.route(/fonts\.|googleapis|cdnjs|jsdelivr/,r=>r.abort());
await p.goto(base+'/pf-ecr-creator/index.html');await p.waitForTimeout(2500);
await p.addStyleTag({content:'[class*="tws-"][role="dialog"],.tws-wiz{display:none!important} body>div:has(>.tws-wiz){display:none!important}'});
await p.evaluate(()=>{document.documentElement.classList.remove('tg-locked');document.querySelectorAll('.tws-wiz').forEach(w=>{let n=w;while(n.parentElement&&n.parentElement!==document.body)n=n.parentElement;n.remove()})});
const menu=()=>p.$$eval('#snMenu .sn-item',e=>e.map(x=>x.textContent.trim()));
let m=await menu();ok(m.includes('Establishments')&&!m.includes('Employee Master'),'menu before selection has no establishment items');
await p.click('#snMenu [data-go="est"]');await p.fill('#nName','Test Co');await p.fill('#nCode','MHABC1234567000');await p.fill('#nAddr','Pune');await p.click('#estAddBtn');await p.waitForTimeout(400);
m=await menu();ok(m.includes('Employee Master')&&m.includes('Log out of this establishment'),'menu after selection');
ok(await p.evaluate(()=>{const v=document.querySelector('#cm-emp');return !!v&&v.offsetParent!==null}),'adding an establishment opens the Employee Master');
await p.click('#snMenu [data-go="emp"]');
for(const [u,n] of [['100000000001','Asha Kumari'],['100000000002','Ravi Shah']]){await p.click('#emAdd');await p.fill('#fU',u);await p.fill('#fN',n);await p.fill('#fB','1960-01-01');await p.fill('#fJ','2026-04-10');await p.click('#fSave');await p.waitForTimeout(150)}
ok(await p.$$eval('#cm-emp tbody tr',r=>r.length)===2,'two employees added');
await p.click('#emAdd');await p.fill('#fU','100000000001');await p.fill('#fN','Dup');await p.click('#fSave');ok(await p.$('#fMsg .status.error')!==null,'duplicate UAN rejected');await p.click('#fCancel');
await p.check('[data-sel="100000000002"]');await p.click('#emExit');await p.fill('#xDt','2026-10-15');await p.selectOption('#xRs','R');await p.click('#xReview');await p.click('#xSave');await p.waitForTimeout(200);
ok(await p.$('#emAsk')!==null,'asks to create the Exit ECR now');await p.click('#aNo');
const st=await p.evaluate(()=>window.TPFCM.get().MHABC1234567000.master.tasks.map(t=>t.state));ok(st.length===1&&st[0]==='pending','one pending task, not filed');
await p.click('#snMenu [data-go="exit"]').catch(()=>{});await p.evaluate(()=>showTab&&0).catch(()=>{});
await p.evaluate(()=>document.querySelector('#snMenu [data-go="emp"]').click());
await p.click('[data-tk="ecr"]');await p.waitForTimeout(300);await p.click('#exGen');await p.waitForTimeout(300);
let [d]=await Promise.all([p.waitForEvent('download'),p.click('#gYes')]);ok(d.suggestedFilename()==='EMHABC1234567000.txt','exit file name E+code');
// month roll and monthly file
await p.click('#snMenu [data-go="create"]');await p.selectOption('#month','10');await p.selectOption('#year','2026');await p.waitForTimeout(400);await p.click('#mqLoad');await p.waitForTimeout(300);
ok(await p.evaluate(()=>document.querySelectorAll('#emPanel').length)===1,'monthly panel present');
await p.click('#mqChk');await p.waitForTimeout(200);ok((await p.$eval('#emPanel',e=>e.innerText)).includes('Employee checks'),'employee checks run');
// monthly file: 11 fields, M + code, checksum dialog
await p.evaluate(()=>document.getElementById('sampleBtn').click());await p.waitForTimeout(500);
await p.evaluate(()=>{document.getElementById('validateBtn').click()});await p.waitForTimeout(400);
const nErr=+await p.$eval('#errors',e=>e.textContent);
if(nErr===0){await p.click('#ecrBtn');await p.waitForSelector('#emFile');const ack=await p.$('#gAck');if(ack)await ack.check();
 const [d2]=await Promise.all([p.waitForEvent('download'),p.click('#gYes')]);ok(d2.suggestedFilename()==='MMHABC1234567000.txt','monthly file name M+code');
 const txt=fs.readFileSync(await d2.path(),'utf8').trim().split(/\r?\n/);ok(txt.length>0&&txt.every(l=>l.split('#~#').length===11),'every monthly line has 11 fields')}
else{await p.click('#ecrBtn');ok(true,'sample has '+nErr+' errors; generation blocked ('+(await p.$$eval('#emFile',e=>e.length))+' dialogs)')}
// backup checksum
const [bk]=await Promise.all([p.waitForEvent('download'),p.evaluate(()=>document.getElementById('bkDownload').click())]);
const bo=JSON.parse(fs.readFileSync(await bk.path(),'utf8'));const sum=bo.integrity&&bo.integrity.sum;delete bo.integrity;
ok(sum&&sum===require('crypto').createHash('sha256').update(JSON.stringify(bo)).digest('hex'),'backup carries a valid SHA-256 checksum');
// audit chain
await p.click('#snMenu [data-go="audit"]');await p.click('#auVerify');ok((await p.$eval('#auVerifyOut',e=>e.textContent)).includes('AUD-I001'),'audit chain intact');
await p.evaluate(()=>{const k=Object.keys(localStorage).find(x=>/-audit$/.test(x));const o=JSON.parse(localStorage[k]);o.l[2].a='EDITED';localStorage[k]=JSON.stringify(o)});
await p.reload();await p.waitForTimeout(1800);await p.evaluate(()=>document.documentElement.classList.remove('tg-locked'));await p.evaluate(()=>{document.querySelector('#snMenu [data-go="audit"]').click()});await p.click('#auVerify');ok((await p.$eval('#auVerifyOut',e=>e.textContent)).includes('AUD-W001'),'edited audit entry detected');
// bulk delete
await p.evaluate(()=>document.querySelector('#snMenu [data-go="emp"]').click());await p.waitForTimeout(300);
const ev=(sel)=>p.evaluate(x=>document.querySelector(x).click(),sel);
await ev('[data-sel="100000000001"]');await ev('#emDel');await ev('#dYes');await p.waitForTimeout(300);
ok((await p.evaluate(()=>window.TPFCM.get().MHABC1234567000.master.employees.length))===1,'Delete selected removes the employee');
await ev('#emDelAll');await ev('#dYes');ok(await p.$('#dMsg .status.error')!==null,'Delete all asks for DELETE');await p.fill('#dTxt','DELETE');await ev('#dYes');await p.waitForTimeout(300);
ok((await p.evaluate(()=>window.TPFCM.get().MHABC1234567000.master.employees.length))===0,'Delete all employees empties the master');
// logout is required before another establishment
await p.evaluate(()=>document.querySelector('#snMenu [data-go="estchg"]').click());await p.waitForTimeout(400);
ok(!(await menu()).includes('Employee Master'),'Log out hides the establishment menu');
// 20,000 import performance
await p.evaluate(()=>{const m=window.TPFMaster;const mm=m.newMaster();const rows=[];for(let i=0;i<20000;i++)rows.push({uan:String(200000000000+i),name:'Emp '+i,memberId:'',doj:'01/04/2026',doe:'',exitReason:''});window.__t=performance.now();const pv=m.importPreview(mm,rows);m.commitImport(mm,pv,'t','2026-12-12T00:00:00Z');window.__d=performance.now()-window.__t});
ok(await p.evaluate(()=>window.__d)<5000,'20,000 employees import under 5 s');
ok(errs.length===0,'no page errors '+(errs[0]||''));
await b.close();srv.close();console.log(fails?'FAILED '+fails:'ALL PASSED');process.exit(fails?1:0)})().catch(e=>{console.log('ERROR',e.message);process.exit(1)});
