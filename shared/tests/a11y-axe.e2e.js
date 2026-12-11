const {chromium}=require('playwright');const fs=require('fs');const axe=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
(async()=>{const b=await chromium.launch();const pg=await (await b.newContext({viewport:{width:1440,height:900}})).newPage();
 await pg.addInitScript(()=>{Object.defineProperty(window,'TGOWNER',{get(){return ()=>'uAX'},set(){}})});
 await pg.goto('http://localhost:8123/pf-ecr-creator/index.html');await pg.waitForTimeout(1200);
 await pg.evaluate(()=>{document.documentElement.classList.remove('tg-locked');document.querySelectorAll('.tws-modal,.tws-back,.tws-ov,.tws-wiz').forEach(n=>n.remove());TGATE.account=()=>({name:'Vinod',email:'a@b.in'})});
 for(const t of ['home','create','est']){await pg.evaluate(t=>document.querySelector('#sidenav [data-go="'+t+'"]').click(),t);await pg.waitForTimeout(500);
  await pg.evaluate(()=>document.querySelectorAll('.tws-modal,.tws-back,.tws-wiz').forEach(n=>n.remove()));
  await pg.evaluate(axe);const r=await pg.evaluate(async()=>await axe.run(document,{runOnly:['wcag2a','wcag2aa'],resultTypes:['violations']}));
  console.log('==',t,r.violations.length);r.violations.forEach(v=>console.log(v.id,v.nodes.map(n=>n.target.join(' ')+' | '+n.html.slice(0,90)).join(' ;; ')))}
 await b.close()})();
