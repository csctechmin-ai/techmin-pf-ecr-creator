/* Checks: earlier data is imported automatically when only one account has used the browser, is asked about (with a preview) when two have, and "remove my data when I sign out" removes only this tool's data for this account. Run: node shared/tests/account-choices.e2e.js (server on :8123) */
const {chromium}=require('playwright');const fs=require('fs');
const T='esic-mc-creator',PROD='ESIC_MC_CREATOR';
const gate=fs.readFileSync(__dirname+'/../gate.js','utf8').replace('function verifyPass(o, email) {','function verifyPass(o, email) { return Promise.resolve({}); /*test*/ ');
let bad=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)bad++};
(async()=>{const b=await chromium.launch();
 async function run(emails,me,fn){const ctx=await b.newContext();await ctx.route('**/shared/gate.js*',r=>r.fulfill({contentType:'application/javascript',body:gate}));
  const p0=await ctx.newPage();await p0.goto('http://localhost:8123/robots.txt');
  await p0.evaluate(e=>{localStorage.setItem('techmin-esic-mc-creator-v1',JSON.stringify({savedAt:'2026-12-03T10:00:00Z',establishment:{name:'ABC SCHOOL'},rows:[1,2,3]}));e.forEach(m=>localStorage.setItem('tp:prefs:ESIC_MC_CREATOR:'+m,'{}'));localStorage.setItem('techmin-other-tool-v1','keep')},emails);await p0.close();
  const pg=await ctx.newPage();await pg.addInitScript(([e,P])=>{if(sessionStorage.getItem('seeded'))return;sessionStorage.setItem('seeded','1');localStorage.setItem('tg-account-'+P,JSON.stringify({token:'t',account:{email:e,name:'T'},pass:{}}))},[me,PROD]);
  await pg.goto('http://localhost:8123/'+T+'/index.html');await pg.waitForTimeout(4600);await fn(pg);await ctx.close()}
 await run(['a@x.in'],'a@x.in',async pg=>{ok(!(await pg.evaluate(()=>!!document.querySelector('.tg-modal'))),'one account only: no question');ok(await pg.evaluate(()=>!Object.keys(localStorage).includes('techmin-esic-mc-creator-v1')),'legacy key moved out of shared place');ok(await pg.evaluate(()=>Object.keys(localStorage).some(k=>/^techmin-esic-mc-creator-v1~u/.test(k))),'legacy data now under the account')});
 await run(['a@x.in','b@x.in'],'a@x.in',async pg=>{const t=await pg.evaluate(()=>document.querySelector('.tg-modal')&&document.querySelector('.tg-modal').textContent);ok(!!t,'two accounts seen: asked');ok(/ABC SCHOOL/.test(t||'')&&/3 employee rows/.test(t||'')&&/3 December 2026/.test(t||''),'preview names the data: '+(t||'').slice(0,200))});
 await run(['a@x.in'],'a@x.in',async pg=>{
  await pg.evaluate(()=>{localStorage.setItem('techmin-esic-mc-creator-v1-extra','x')});
  await pg.evaluate(()=>TGATE.setClearOnSignOut(true));
  await pg.evaluate(()=>TGATE.signOut());await pg.waitForTimeout(3500);
  const keys=await pg.evaluate(()=>Object.keys(localStorage));
  console.log('KEYS',JSON.stringify(keys.filter(k=>/esic/.test(k))));ok(!keys.some(k=>/^techmin-esic/.test(k)&&/~u/.test(k)),'tool data for the account removed at sign out');ok(keys.includes('techmin-other-tool-v1'),'other tool data untouched')});
 await b.close();process.exit(bad?1:0)})();
