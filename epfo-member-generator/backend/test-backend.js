const fs=require('fs'),vm=require('vm'),crypto=require('crypto');
const mails=[];const KP=crypto.generateKeyPairSync('rsa',{modulusLength:2048});const props={ADMIN_KEY:'adm1n',RAZORPAY_KEY_ID:'rzp_test_x',RAZORPAY_KEY_SECRET:'sekret',SIGN_PRIVATE_KEY:KP.privateKey.export({type:'pkcs8',format:'pem'})};const cache={};
const store={};let sheetSeq=0;
function mkSheet(name){const rows=[];return{name,rows,appendRow(r){rows.push(r.slice())},getDataRange(){return{getValues:()=>rows.map(r=>r.slice())}},getLastColumn(){return Math.max(0,...rows.map(r=>r.length))},getLastRow(){return rows.length},getRange(r,c,nr,nc){nr=nr||1;nc=nc||1;return{setValue(v){while(rows.length<r)rows.push([]);rows[r-1][c-1]=v},setValues(a){for(let i=0;i<a.length;i++){while(rows.length<r+i)rows.push([]);for(let j=0;j<a[i].length;j++)rows[r-1+i][c-1+j]=a[i][j]}},getValue(){return(rows[r-1]||[])[c-1]},getValues(){const o=[];for(let i=0;i<nr;i++)o.push((rows[r-1+i]||[]).slice(c-1,c-1+nc));return o}}},deleteRow(n){rows.splice(n-1,1)},setFrozenRows(){}}}
const ss={sheets:{},getSheetByName(n){return this.sheets[n]||null},insertSheet(n){return this.sheets[n]=mkSheet(n)},getId:()=>'sid',getUrl:()=>'u'};
let fetchLog=[];let payStatus='captured',payAmount=17600,payOrder=null;
const ctx={console,Date,Math,JSON,String,Number,Object,Array,Error,RegExp,encodeURIComponent,parseInt,
 Logger:{log(){}},CacheService:{getScriptCache:()=>({get:k=>cache[k]===undefined?null:cache[k],put:(k,v)=>{cache[k]=v},remove:k=>{delete cache[k]}})},ScriptApp:{getProjectTriggers:()=>[],newTrigger:()=>({timeBased:()=>({everyDays:()=>({atHour:()=>({create(){}})})})})},
 SpreadsheetApp:{create:()=>ss,openById:()=>ss},
 PropertiesService:{getScriptProperties:()=>({getProperty:k=>props[k]===undefined?null:props[k],setProperty:(k,v)=>{props[k]=v},deleteProperty:k=>{delete props[k]}})},
 LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},
 MailApp:{sendEmail(o){mails.push(o)}},
 ContentService:{MimeType:{JSON:'json'},createTextOutput:s=>({s,setMimeType(){return this},getContent(){return s}})},
 Utilities:{DigestAlgorithm:{SHA_256:'sha256'},computeDigest:(a,s)=>[...crypto.createHash('sha256').update(s).digest()].map(b=>b>127?b-256:b),
  computeHmacSha256Signature:(v,k)=>[...crypto.createHmac('sha256',k).update(v).digest()].map(b=>b>127?b-256:b),
  computeRsaSha256Signature:(v,k)=>[...crypto.sign('sha256',Buffer.from(v),k)].map(b=>b>127?b-256:b),getUuid:()=>crypto.randomUUID(),base64Encode:s=>Buffer.from(s).toString('base64'),formatDate:(d)=>d.toISOString()},
 UrlFetchApp:{fetch(u,o){fetchLog.push(u);if(u.endsWith('/orders')){const b=JSON.parse(o.payload);ctx.lastOrder='order_'+Math.random().toString(36).slice(2,8);payOrder=ctx.lastOrder;return{getResponseCode:()=>200,getContentText:()=>JSON.stringify({id:ctx.lastOrder,amount:b.amount})}}
  return{getResponseCode:()=>200,getContentText:()=>JSON.stringify({id:'pay_1',order_id:payOrder,amount:payAmount,status:payStatus,method:'upi'})}}}
};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('/home/claude/techmin-pf-ecr-creator/epfo-member-generator/backend/Code.gs','utf8'),ctx);
const call=(b)=>JSON.parse(ctx.doPost({postData:{contents:JSON.stringify(Object.assign({product:'EPFO_MEMBER_GENERATOR'},b))}}).getContent());
let ok=0,bad=0;const t=(n,c)=>{c?ok++:(bad++,console.log('FAIL',n))};
const prof={name:'Sunrise Traders',address:'12/45 Market Road, Aluva, Kerala 683101',gstin:'32ABCDE1234F1Z5',mobile:'9876543210',email:'Owner@Example.com',est_code:'KRKCH0012345000'};
let r=call({action:'epfo.price'});t('price',r.ok&&r.data.base===149&&r.data.gst===26.82&&r.data.total===176&&r.data.round_off===0.18);
r=call({action:'epfo.register',...prof,gstin:'BAD'});t('bad gstin rejected',!r.ok&&r.error.code==='EP-ACC-002');
r=call({action:'epfo.register',...prof,gstin:''});t('no gstin ok',r.ok);
r=call({action:'epfo.register',...prof});t('register',r.ok&&r.data.email_masked==='ow***@example.com');
const toOwner=mails.filter(m=>m.to==='vinodnkunni@gmail.com');t('owner mailed on register',toOwner.length>=1&&/Sunrise Traders/.test(toOwner[toOwner.length-1].body)&&/32ABCDE1234F1Z5/.test(toOwner[toOwner.length-1].body)&&/KRKCH0012345000/.test(toOwner[toOwner.length-1].body));
const codeMail=mails.filter(m=>m.to==='owner@example.com').pop();const code=/is (\d{6})/.exec(codeMail.body)[1];
r=call({action:'epfo.verify',email:'owner@example.com',code:'000000',password:'abcd1234'});t('wrong code',!r.ok&&r.error.code==='EP-ACC-009');
r=call({action:'epfo.verify',email:'owner@example.com',code,password:'short'});t('weak password',!r.ok&&r.error.code==='EP-ACC-003');
r=call({action:'epfo.verify',email:'owner@example.com',code,password:'abcd1234'});t('verify -> session',r.ok&&r.data.token&&r.data.account.paid===false);
const tok=r.data.token;
r=call({action:'epfo.register',...prof});t('duplicate register blocked',!r.ok&&r.error.code==='EP-ACC-004');
r=call({action:'epfo.login',email:'owner@example.com',password:'wrong'});t('bad login',!r.ok&&r.error.code==='EP-ACC-007');
r=call({action:'epfo.login',email:'OWNER@example.com',password:'abcd1234'});t('login',r.ok&&r.data.token);const tok2=r.data.token;
r=call({action:'epfo.me',token:tok2});t('me',r.ok&&r.data.name==='Sunrise Traders'&&!r.data.paid);
r=call({action:'epfo.me',token:'x'.repeat(50)});t('bad token',!r.ok&&r.error.code==='EP-ACC-010');
r=call({action:'epfo.profile_save',token:tok2,...prof,address:'New address, Aluva 683101'});t('profile save',r.ok&&/New address/.test(r.data.address));
// payment
r=call({action:'epfo.order',token:tok2});t('order',r.ok&&r.data.amount===17600&&r.data.key_id==='rzp_test_x');const oid=r.data.order_id;
r=call({action:'epfo.pay_confirm',token:tok2,order_id:oid,payment_id:'pay_1',signature:'bad'});t('bad signature',!r.ok&&r.error.code==='EP-PAY-005');
payAmount=100;let sig=crypto.createHmac('sha256','sekret').update(oid+'|pay_1').digest('hex');
r=call({action:'epfo.pay_confirm',token:tok2,order_id:oid,payment_id:'pay_1',signature:sig});t('amount mismatch',!r.ok&&r.error.code==='EP-PAY-006');
payAmount=17600;
r=call({action:'epfo.pay_confirm',token:tok2,order_id:oid,payment_id:'pay_1',signature:sig});t('pay confirm',r.ok&&r.data.paid===true);
const rec=mails.filter(m=>/receipt EPFO/.test(m.subject));t('receipts mailed to both',rec.length>=1&&mails.some(m=>m.to==='vinodnkunni@gmail.com'&&/payment received/.test(m.subject)&&/KRKCH0012345000/.test(m.body))&&/Total received:    Rs 176.00/.test(rec[0].body)&&/Round off:         Rs 0.18/.test(rec[0].body)&&/EPFO\/2026-27\/0001/.test(rec[0].body));t('receipt lists registration details, not an invoice',/PAYMENT RECEIPT/.test(rec[0].body)&&!/TAX INVOICE/i.test(rec[0].body.replace('not a GST tax invoice',''))&&/Sunrise Traders/.test(rec[0].body)&&/Aluva/.test(rec[0].body)&&/32ABCDE1234F1Z5/.test(rec[0].body)&&/KRKCH0012345000/.test(rec[0].body)&&/9876543210/.test(rec[0].body)&&/owner@example.com/.test(rec[0].body)&&/Service period:/.test(rec[0].body));
r=call({action:'epfo.order',token:tok2});t('no early second order',!r.ok&&r.error.code==='EP-PAY-002');
r=call({action:'epfo.profile_save',token:tok2,...prof,gstin:''});t('gstin locked after payment',!r.ok&&r.error.code==='EP-ACC-014');
// forgot / reset
r=call({action:'epfo.forgot',email:'nobody@example.com'});t('forgot unknown -> same reply',r.ok);
r=call({action:'epfo.forgot',email:'owner@example.com'});t('forgot',r.ok);
const rc=/is (\d{6})/.exec(mails.filter(m=>m.to==='owner@example.com').pop().body)[1];
r=call({action:'epfo.reset',email:'owner@example.com',code:rc,password:'newpass99'});t('reset',r.ok);
r=call({action:'epfo.me',token:tok2});t('old sessions dropped',!r.ok);
r=call({action:'epfo.login',email:'owner@example.com',password:'newpass99'});t('login new pw',r.ok);const tokR=r.data&&r.data.token;
// admin
r=call({action:'admin.epfo_list',key:'nope'});t('admin key',!r.ok&&r.error.code==='EP-ACC-020');
{const acc=ss.sheets.Accounts,hd=acc.rows[0],iu=hd.indexOf('paid_until'),row=acc.rows.findIndex((x,i)=>i&&x[0]==='owner@example.com');
 const until=new Date(acc.rows[row][iu]);const days=(until-Date.now())/864e5;t('period is one month',days>27&&days<32);
 acc.rows[row][iu]=new Date(Date.now()+3*864e5).toISOString();   // 3 days left: renewal window open, reminder due
 const n0=mails.length;ctx.dailyReminders();t('reminder mailed',mails.length===n0+1&&/ends on/.test(mails[n0].subject));ctx.dailyReminders();t('reminder only once',mails.length===n0+1);
 r=call({action:'epfo.order',token:tokR});t('renewal order allowed',r.ok);
 const oid2=r.data.order_id;const sig2=crypto.createHmac('sha256','sekret').update(oid2+'|pay_2').digest('hex');payOrder=oid2;
 const before=new Date(acc.rows[row][iu]);r=call({action:'epfo.pay_confirm',token:tokR,order_id:oid2,payment_id:'pay_2',signature:sig2});
 const after=new Date(acc.rows[row][iu]);t('renewal extends from old expiry',r.ok&&after>before&&(after-before)/864e5>27&&(after-before)/864e5<32);
 r=call({action:'epfo.pay_confirm',token:tokR,order_id:oid2,payment_id:'pay_2',signature:sig2});t('same payment not counted twice',r.ok&&new Date(acc.rows[row][iu]).getTime()===after.getTime());
 acc.rows[row][iu]=new Date(Date.now()-864e5).toISOString();r=call({action:'epfo.me',token:tokR});t('expired -> not paid',r.ok&&r.data.paid===false&&r.data.ever_paid===true);
 acc.rows[row][iu]=after.toISOString();}
{ // entitlement, tickets, audit
 const verify=(o)=>crypto.verify('sha256',Buffer.from(o.payload),KP.publicKey,Buffer.from(o.sig,'base64'));
 r=call({action:'epfo.me',token:tokR});const ent=r.data.ent;t('entitlement is signed and verifies',ent&&verify(ent)&&JSON.parse(ent.payload).email==='owner@example.com');
 t('tampered entitlement fails',!verify({payload:ent.payload.replace('"until":"','"until":"9'),sig:ent.sig}));
 r=call({action:'epfo.download_begin',token:tokR,records:15,layout:'portal',kind:'txt'});t('ticket issued and signed',r.ok&&verify(r.data)&&JSON.parse(r.data.payload).k==='ticket');const tk=JSON.parse(r.data.payload);
 r=call({action:'epfo.download_done',token:tokR,nonce:tk.nonce,file:'EPFOMEMBER.txt',records:15,bytes:3200});t('download counted',r.ok&&r.data.downloads===1);
 r=call({action:'epfo.download_done',token:tokR,nonce:tk.nonce,file:'EPFOMEMBER.txt',records:15,bytes:3200});t('ticket is single use',!r.ok&&r.error.code==='EP-SEC-003');
 r=call({action:'epfo.download_done',token:tokR,nonce:'nope'});t('forged ticket refused',!r.ok&&r.error.code==='EP-SEC-003');
 r=call({action:'epfo.download_begin',token:tokR,records:3,kind:'preview'});const tp=JSON.parse(r.data.payload);r=call({action:'epfo.download_done',token:tokR,nonce:tp.nonce});t('preview ticket cannot count as download',!r.ok);
 r=call({action:'epfo.audit',token:tokR,ver:'1.1.0',agent:'UA',events:[{e:'page_view',d:'register',t:Date.now()},{e:'member_delete',d:'2 record(s) 123456789012',t:Date.now()},{e:'evil_event',d:'x',t:Date.now()},{e:'pdf_download',d:'EPFO_Employees.pdf',t:Date.now()}]});t('audit stores whitelisted events only',r.ok&&r.data.stored===3);
 const al=ss.sheets.Audit.rows;t('audit sanitises long digit runs',al.some(x=>x[2]==='member_delete'&&!/\d{9}/.test(x[3])&&/2 record/.test(x[3])));
 t('audit has server events',['login','txt_download','payment_success','txt_download_authorised'].every(e=>al.some(x=>x[2]===e)));
 r=call({action:'epfo.audit_list',token:tokR});t('own audit list',r.ok&&r.data.downloads===1&&r.data.rows.length>5&&r.data.rows[0].time>=r.data.rows[r.data.rows.length-1].time);
 r=call({action:'admin.epfo_audit',key:'adm1n',email:'owner@example.com',event:'txt_download'});t('admin audit filter',r.ok&&r.data.rows.length===1&&/download no. 1/.test(r.data.rows[0].detail));
 r=call({action:'admin.epfo_audit',key:'bad'});t('admin audit needs key',!r.ok);
 const accRow=ss.sheets.Accounts.rows[ss.sheets.Accounts.rows.findIndex((x,i)=>i&&x[0]==='owner@example.com')],hd2=ss.sheets.Accounts.rows[0],iu2=hd2.indexOf('paid_until'),keep=accRow[iu2];
 accRow[iu2]=new Date(Date.now()-864e5).toISOString();r=call({action:'epfo.download_begin',token:tokR,records:1,kind:'txt'});t('no ticket when subscription ended',!r.ok&&r.error.code==='EP-PAY-010');accRow[iu2]=keep;
 delete props.SIGN_PRIVATE_KEY;r=call({action:'epfo.download_begin',token:tokR,records:1,kind:'txt'});t('fails closed without a signing key',!r.ok&&r.error.code==='EP-SEC-001');r=call({action:'epfo.me',token:tokR});t('no entitlement without key',r.ok&&r.data.ent===null);props.SIGN_PRIVATE_KEY=KP.privateKey.export({type:'pkcs8',format:'pem'});
}
r=call({action:'admin.epfo_list',key:'adm1n'});t('admin list',r.ok&&r.data.summary.registered===1&&r.data.summary.paid===1&&r.data.summary.revenue===352&&r.data.payments.length===2&&!('pw_hash' in r.data.accounts[0]));
r=call({action:'epfo.register',...prof,email:'b@example.com',name:'Beta Stores'});const c2=/is (\d{6})/.exec(mails.filter(m=>m.to==='b@example.com').pop().body)[1];
call({action:'epfo.verify',email:'b@example.com',code:c2,password:'passw0rd1'});
r=call({action:'admin.epfo_mark_paid',key:'adm1n',email:'b@example.com',reference:''});t('manual needs ref',!r.ok);
r=call({action:'admin.epfo_mark_paid',key:'adm1n',email:'b@example.com',reference:'UTR123'});t('manual mark paid',r.ok&&r.data.account.paid);
r=call({action:'admin.epfo_status',key:'adm1n',email:'b@example.com',status:'DISABLED'});t('disable',r.ok);
r=call({action:'epfo.login',email:'b@example.com',password:'passw0rd1'});t('disabled cannot login',!r.ok);
r=call({action:'nope'});t('unknown action',!r.ok);

/* ---------- GSTR-2B Reconciliation: free registration and sign-in by e-mailed code ---------- */
{
const g=(b)=>JSON.parse(ctx.doPost({postData:{contents:JSON.stringify(Object.assign({product:'GSTR2B_RECONCILIATION'},b))}}).getContent());
const gp={name:'Anil Kumar',firm:'Kumar and Associates',gstin:'32ABCDE1234F1Z5',mobile:'9847012345',email:'Anil@Example.com',role:'Chartered Accountant',accept:true};
let x=g({action:'gstr2b.register',...gp,accept:false});t('g2b: terms must be accepted',!x.ok&&x.error.code==='GR-ACC-012');
x=g({action:'gstr2b.register',...gp,mobile:'123'});t('g2b: bad mobile rejected',!x.ok&&x.error.code==='GR-ACC-002');
x=g({action:'gstr2b.register',...gp,gstin:'BAD'});t('g2b: bad gstin rejected',!x.ok&&x.error.code==='GR-ACC-002');
x=g({action:'gstr2b.login_start',email:'anil@example.com'});t('g2b: unregistered cannot sign in',!x.ok&&x.error.code==='GR-ACC-003');
const m0=mails.length;x=g({action:'gstr2b.register',...gp});t('g2b: register',x.ok&&x.data.email_masked==='an***@example.com');
const own=mails.slice(m0).filter(m=>m.to==='vinodnkunni@gmail.com').pop();t('g2b: details e-mailed to owner on registration',own&&/Anil Kumar/.test(own.body)&&/Kumar and Associates/.test(own.body)&&/32ABCDE1234F1Z5/.test(own.body)&&/9847012345/.test(own.body)&&/anil@example.com/.test(own.body));
x=g({action:'gstr2b.login_start',email:'anil@example.com'});t('g2b: pending cannot sign in',!x.ok&&x.error.code==='GR-ACC-003');
const c1=/is (\d{6})/.exec(mails.filter(m=>m.to==='anil@example.com').pop().body)[1];
x=g({action:'gstr2b.verify',email:'anil@example.com',code:'000000'});t('g2b: wrong code',!x.ok&&x.error.code==='GR-ACC-009');
x=g({action:'gstr2b.verify',email:'anil@example.com',code:c1});t('g2b: verify gives token, account and signed pass',x.ok&&x.data.token.length>=64&&x.data.account.firm==='Kumar and Associates'&&x.data.pass.sig.length>100);
const tok=x.data.token,pass=x.data.pass;
t('g2b: pass signature verifies with the public key',require('crypto').verify('sha256',Buffer.from(pass.payload),KP.publicKey,Buffer.from(pass.sig,'base64'))&&JSON.parse(pass.payload).k==='g2b');
t('g2b: owner told when registration completes',mails.some(m=>m.to==='vinodnkunni@gmail.com'&&/registration completed/.test(m.subject)));
t('g2b: welcome mail has no payment wording',(()=>{const w=mails.filter(m=>m.to==='anil@example.com'&&/Welcome/.test(m.subject)).pop();return w&&/free/i.test(w.body)&&!/Razorpay|Rs 1/.test(w.body)})());
x=g({action:'gstr2b.register',...gp});t('g2b: already registered',!x.ok&&x.error.code==='GR-ACC-004');
x=g({action:'gstr2b.me',token:tok});t('g2b: me',x.ok&&x.data.account.email==='anil@example.com');
x=g({action:'epfo.me',token:tok});t('g2b token does not work on the EPFO account',!x.ok);
x=g({action:'gstr2b.logout',token:tok});x=g({action:'gstr2b.me',token:tok});t('g2b: signed out token is dead',!x.ok&&x.error.code==='GR-ACC-010');
x=g({action:'gstr2b.login_start',email:'anil@example.com'});t('g2b: sign in sends a code',x.ok);
const c2=/is (\d{6})/.exec(mails.filter(m=>m.to==='anil@example.com').pop().body)[1];
x=g({action:'gstr2b.login_start',email:'anil@example.com'});t('g2b: code requests are spaced out',!x.ok&&x.error.code==='GR-ACC-005');
x=g({action:'gstr2b.login',email:'anil@example.com',code:'111111'});t('g2b: wrong sign-in code',!x.ok&&x.error.code==='GR-ACC-009');
x=g({action:'gstr2b.login',email:'anil@example.com',code:c2});t('g2b: sign in',x.ok&&x.data.account.name==='Anil Kumar');
x=g({action:'gstr2b.login',email:'anil@example.com',code:c2});t('g2b: a code works only once',!x.ok);
x=g({action:'admin.gstr2b_list',key:'wrong'});t('g2b: console needs the key',!x.ok&&x.error.code==='EP-ACC-020');
x=g({action:'admin.gstr2b_list',key:'adm1n'});t('g2b: console list',x.ok&&x.data.summary.active===1&&x.data.users[0].firm==='Kumar and Associates'&&x.data.users[0].logins===2&&!('code_hash' in x.data.users[0]));
x=g({action:'admin.gstr2b_status',key:'adm1n',email:'anil@example.com',status:'DISABLED'});t('g2b: disable',x.ok);
x=g({action:'gstr2b.login_start',email:'anil@example.com'});t('g2b: disabled cannot sign in',!x.ok&&x.error.code==='GR-ACC-011');
t('g2b: EPFO accounts untouched',call({action:'admin.epfo_list',key:'adm1n'}).data.summary.registered===2);

// ---- other free tools share the same registration service
const pt=(a,o)=>JSON.parse(ctx.doPost({postData:{contents:JSON.stringify(Object.assign({action:a,product:'PF_ECR_CREATOR'},o))}}).getContent());
x=pt('tool.login_start',{email:'anil@example.com'});t('tool: PF ECR user not registered although registered for GSTR-2B',!x.ok&&x.error.code==='GR-ACC-003');
x=pt('tool.register',{...gp,accept:true});t('tool: register PF ECR',x.ok);
const cp=/is (\d{6})/.exec(mails.filter(m=>m.to==='anil@example.com').pop().body)[1];
t('tool: mail names the tool',/PF ECR File Creator/.test(mails.filter(m=>m.to==='anil@example.com').pop().subject+mails.filter(m=>m.to==='anil@example.com').pop().body));
x=pt('tool.verify',{email:'anil@example.com',code:cp});const ptok=x.data&&x.data.token;t('tool: verify PF ECR',x.ok&&JSON.parse(x.data.pass.payload).k==='PF_ECR_CREATOR');
x=JSON.parse(ctx.doPost({postData:{contents:JSON.stringify({action:'tool.me',product:'GSTR7_PREPARER',token:ptok})}}).getContent());t('tool: PF ECR token rejected by another tool',!x.ok);
x=pt('tool.me',{token:ptok});t('tool: me',x.ok&&x.data.account.email==='anil@example.com');
// activity counts from the tools' audit logs (counts only)
x=pt('tool.activity',{token:ptok,counts:{'2026-12-03|Backup':2,'2026-12-03|Records':3,'bad key':5,'2026-12-03|<script>':1,'2026-12-03|Backup ':0}});t('activity: valid counts saved, bad keys dropped',x.ok&&x.data.saved===2);
x=pt('tool.activity',{token:ptok,counts:{'2026-12-03|Backup':1}});t('activity: counts add up',x.ok);
x=pt('admin.tool_activity',{key:'adm1n'});t('activity: console total for the tool is 6',x.ok&&Object.keys(x.data.by_tool).length===1&&Object.values(x.data.by_tool)[0]===6&&x.data.users[0].actions===6);
x=pt('admin.tool_activity',{key:'wrong'});t('activity: console key required',!x.ok&&x.error.code==='EP-ACC-020');
x=pt('tool.activity',{token:'x'.repeat(10),counts:{'2026-12-03|Backup':1}});t('activity: sign-in required',!x.ok);

x=pt('tool.register',{...gp,accept:true,product:'NOPE'});t('tool: unknown product refused',!x.ok);
x=g({action:'admin.tool_list',key:'adm1n'});t('tool: console lists all tools',x.ok&&x.data.users.some(u=>u.product==='PF_ECR_CREATOR'&&u.tool==='PF ECR File Creator')&&x.data.users.some(u=>u.product==='GSTR2B_RECONCILIATION')&&x.data.tools.length===11);
delete props.SIGN_PRIVATE_KEY;g({action:'admin.gstr2b_status',key:'adm1n',email:'anil@example.com',status:'ACTIVE'});
x=g({action:'gstr2b.login_start',email:'anil@example.com'});const c3=/is (\d{6})/.exec(mails.filter(m=>m.to==='anil@example.com').pop().body)[1];
x=g({action:'gstr2b.login',email:'anil@example.com',code:c3});t('g2b: fails closed without a signing key',!x.ok&&x.error.code==='EP-SEC-001');
}

/* ---------- Paid reports: CMA Report Maker (Rs 399) and Project Report Generator (Rs 499) ---------- */
{
const R=(prod,b)=>JSON.parse(ctx.doPost({postData:{contents:JSON.stringify(Object.assign({product:prod},b))}}).getContent());
const CMA='CMA_REPORT_MAKER',PRJ='PROJECT_REPORT_GENERATOR';
const up={name:'Meera Nair',firm:'Nair and Co',gstin:'',mobile:'9847011111',email:'Meera@Example.com',role:'Chartered Accountant',accept:true};
props.SIGN_PRIVATE_KEY=KP.privateKey.export({type:'pkcs8',format:'pem'});
let x=R(CMA,{action:'report.price'});t('rpt: CMA price 399 + 71.82 GST, round off 0.18, total 471',x.ok&&x.data.price.base===399&&x.data.price.gst===71.82&&x.data.price.round_off===0.18&&x.data.price.total===471);
x=R(PRJ,{action:'report.price'});t('rpt: PRJ price 499 + 89.82 GST, total 589',x.ok&&x.data.price.base===499&&x.data.price.gst===89.82&&x.data.price.round_off===0.18&&x.data.price.total===589);
x=R(CMA,{action:'tool.register',...up});t('rpt: register',x.ok);
const own0=mails.filter(m=>m.to==='vinodnkunni@gmail.com'&&/CMA Report Maker registration/.test(m.subject));t('rpt: owner e-mailed with tool name',own0.length>=1&&/Tool: CMA Report Maker/.test(own0[0].body));
let c=/is (\d{6})/.exec(mails.filter(m=>m.to==='meera@example.com').pop().body)[1];
x=R(CMA,{action:'tool.verify',email:'meera@example.com',code:c});t('rpt: verify',x.ok&&x.data.token);const tk=x.data.token;
t('rpt: welcome mail states the per-report price',/Rs 399 plus 18% GST/.test(mails.filter(m=>m.to==='meera@example.com'&&/Welcome/.test(m.subject)).pop().body));
t('rpt: pass is for CMA only',JSON.parse(x.data.pass.payload).k==='CMA_REPORT_MAKER');
x=R(PRJ,{action:'report.list',token:tk});t('rpt: CMA token does not work for PRJ',!x.ok);
const data=JSON.stringify({cases:[{name:'Sunrise Bakery',rows:'x'.repeat(100000)}]});
x=R(CMA,{action:'report.save',token:tk,business:'Sunrise Bakery',proprietor:'Ravi Kumar',title:'FY 2026-27 CMA',data});t('rpt: save creates a draft',x.ok&&x.data.created&&x.data.report.status==='DRAFT'&&x.data.report.version===1);const id=x.data.report.id;
x=R(CMA,{action:'report.get',token:tk,id});t('rpt: data returns intact after chunking',x.ok&&x.data.data===data&&x.data.report.business==='Sunrise Bakery');
t('rpt: 100k chars stored in 3 chunks',ctx.sheet_('ReportData').getLastRow()-1===3);
x=R(CMA,{action:'report.save',token:tk,id,business:'Sunrise Bakery',proprietor:'Ravi Kumar',title:'FY 2026-27 CMA v2',data:data.replace('Sunrise','Sunrise ')});t('rpt: edit bumps version and edit count',x.ok&&!x.data.created&&x.data.report.version===2&&x.data.report.edits===1);
x=R(CMA,{action:'report.save',token:tk,id,business:'Other Bakery',proprietor:'Ravi Kumar',data});t('rpt: business name is locked',!x.ok&&x.error.code==='RP-LOCK-001');
x=R(CMA,{action:'report.save',token:tk,id,business:'Sunrise Bakery',proprietor:'Someone Else',data});t('rpt: proprietor name is locked',!x.ok&&x.error.code==='RP-LOCK-001');
x=R(CMA,{action:'report.save',token:tk,id,business:'sunrise bakery',proprietor:'ravi kumar',data,base_version:1});t('rpt: stale version refused',!x.ok&&x.error.code==='RP-REP-005');
x=R(CMA,{action:'report.download',token:tk,id,kind:'pdf'});t('rpt: download refused until paid',!x.ok&&x.error.code==='RP-PAY-010');
x=R(CMA,{action:'report.order',token:tk,id});t('rpt: order for Rs 471',x.ok&&x.data.amount===47100&&x.data.price.total===471);const oid=x.data.order_id;payAmount=47100;
x=R(CMA,{action:'report.pay_confirm',token:tk,id,order_id:oid,payment_id:'pay_r1',signature:'bad'});t('rpt: bad signature refused',!x.ok&&x.error.code==='RP-PAY-005');
const sg=crypto.createHmac('sha256','sekret').update(oid+'|pay_r1').digest('hex');
x=R(CMA,{action:'report.pay_confirm',token:tk,id,order_id:oid,payment_id:'pay_r1',signature:sg});t('rpt: payment confirmed, receipt CMA/..',x.ok&&x.data.report.status==='PAID'&&/^CMA\/\d{4}-\d{2}\/0001$/.test(x.data.receipt_no));
t('rpt: receipt e-mailed to user and owner',mails.some(m=>m.to==='meera@example.com'&&/Payment receipt CMA\//.test(m.subject)&&/Rs 471.00/.test(m.body))&&mails.some(m=>m.to==='vinodnkunni@gmail.com'&&/CMA Report Maker payment received/.test(m.subject)));
x=R(CMA,{action:'report.pay_confirm',token:tk,id,order_id:oid,payment_id:'pay_r1',signature:sg});t('rpt: confirm is idempotent',x.ok&&x.data.report.status==='PAID');
x=R(CMA,{action:'report.download',token:tk,id,kind:'pdf'});t('rpt: paid report downloads, count 1, signed pass',x.ok&&x.data.downloads===1&&crypto.verify('sha256',Buffer.from(x.data.pass.payload),KP.publicKey,Buffer.from(x.data.pass.sig,'base64')));
x=R(CMA,{action:'report.download',token:tk,id,kind:'xlsx'});t('rpt: second download counted',x.ok&&x.data.downloads===2);
x=R(CMA,{action:'report.download',token:tk,id,kind:'exe'});t('rpt: unknown download type refused',!x.ok&&x.error.code==='RP-DL-001');
x=R(CMA,{action:'report.save',token:tk,id,business:'Sunrise Bakery',proprietor:'Ravi Kumar',data:data+' '});t('rpt: paid report can still be edited and downloaded again free',x.ok&&R(CMA,{action:'report.download',token:tk,id,kind:'pdf'}).data.downloads===3);
x=R(CMA,{action:'report.delete',token:tk,id});t('rpt: paid report cannot be deleted',!x.ok&&x.error.code==='RP-REP-006');
x=R(CMA,{action:'report.save',token:tk,business:'Temp Co',proprietor:'Temp P',data:'{}'});const tid=x.data.report.id;
x=R(CMA,{action:'report.delete',token:tk,id:tid});t('rpt: unpaid report can be deleted',x.ok&&R(CMA,{action:'report.list',token:tk}).data.reports.length===1);
x=R(CMA,{action:'report.events',token:tk,events:[{e:'page_view',d:'dashboard',t:Date.now()},{e:'hack',d:'x'},{e:'validation_run',d:'ok',t:Date.now()}]});t('rpt: client events whitelisted',x.ok&&x.data.stored===2);
x=R(CMA,{action:'report.audit',token:tk});const evs=x.data.rows.map(r=>r.event);t('rpt: audit has login/create/edit/payment/download',['verified','report_create','report_edit','payment_success','report_download','lock_violation','download_denied','page_view'].every(e=>evs.includes(e)));
// second user cannot see or touch the first user's report
const up2={...up,name:'Other Person',email:'other@example.com'};R(CMA,{action:'tool.register',...up2});c=/is (\d{6})/.exec(mails.filter(m=>m.to==='other@example.com').pop().body)[1];x=R(CMA,{action:'tool.verify',email:'other@example.com',code:c});const tk2=x.data.token;
x=R(CMA,{action:'report.get',token:tk2,id});t('rpt: another user cannot open the report',!x.ok&&x.error.code==='RP-REP-003');
x=R(CMA,{action:'report.download',token:tk2,id,kind:'pdf'});t('rpt: another user cannot download it',!x.ok);
// Project report at Rs 589
x=R(PRJ,{action:'tool.register',...up});c=/is (\d{6})/.exec(mails.filter(m=>m.to==='meera@example.com').pop().body)[1];x=R(PRJ,{action:'tool.verify',email:'meera@example.com',code:c});const tp=x.data.token;
x=R(PRJ,{action:'report.save',token:tp,business:'Green Farms',proprietor:'Anu Joseph',data:'{"a":1}'});const pid=x.data.report.id;
x=R(PRJ,{action:'report.order',token:tp,id:pid});t('rpt: PRJ order for Rs 589',x.ok&&x.data.amount===58900);
payAmount=58900;const o2=x.data.order_id,s2=crypto.createHmac('sha256','sekret').update(o2+'|pay_r2').digest('hex');
x=R(PRJ,{action:'report.pay_confirm',token:tp,id:pid,order_id:o2,payment_id:'pay_r2',signature:s2});t('rpt: PRJ receipt numbered PRJ/..',x.ok&&/^PRJ\/\d{4}-\d{2}\/0001$/.test(x.data.receipt_no));
x=R(CMA,{action:'admin.rpt_list',key:'adm1n',product:''});t('rpt: console list has users, reports, payments and revenue 1060',x.ok&&x.data.users.length>=3&&x.data.reports.length===2&&x.data.payments.length===2&&x.data.summary.revenue===1060&&x.data.summary.paid_reports===2);
t('rpt: console list shows downloads',x.data.summary.downloads===3);
x=R(CMA,{action:'admin.rpt_audit',key:'adm1n',product:CMA});t('rpt: admin audit rows tagged with the product',x.ok&&x.data.rows.length>10&&x.data.rows.every(r=>r.product===CMA));
x=R(CMA,{action:'admin.rpt_list',key:'wrong'});t('rpt: admin key required',!x.ok&&x.error.code==='EP-ACC-020');
x=R(CMA,{action:'admin.rpt_import',key:'wrong',products:[CMA],users:[]});t('rpt: import needs the admin key',!x.ok&&x.error.code==='EP-ACC-020');
const olds=[{email:'Old.User@Example.com',name:'Old User',organisation:'Old Firm',mobile:'+919876543210',registered_at:'2026-01-05'},{email:'meera@example.com',name:'Meera'},{email:'bad',name:'x'}];
x=R(CMA,{action:'admin.rpt_import',key:'adm1n',products:[CMA,PRJ],users:olds});t('rpt: import adds new, skips existing and invalid',x.ok&&x.data.added===2&&x.data.skipped_existing===2&&x.data.skipped_invalid===2&&x.data.by_tool[CMA]===1);
const mb=mails.length;x=R(CMA,{action:'tool.login_start',email:'old.user@example.com'});t('rpt: imported user can sign in with a code',x.ok&&mails.length===mb+1);
x=R(CMA,{action:'admin.rpt_import',key:'adm1n',products:[CMA],users:olds});t('rpt: import is repeatable (nothing added twice)',x.ok&&x.data.added===0);
props.OUTBOX_ON='1';{const o0=mails.length;x=R(CMA,{action:'tool.register',name:'Outbox User',firm:'Out Co',mobile:'9876500011',email:'outbox@example.com',accept:true});const sent=mails.slice(o0);t('outbox: only the user code mail is sent before the reply',x.ok&&sent.length===1&&sent[0].to==='outbox@example.com');t('outbox: owner copy waits in the queue',!!props.OUTBOX&&JSON.parse(props.OUTBOX).length===1);ctx.flushOutbox_();t('outbox: flush sends the owner copy',mails.slice(o0).some(m=>m.to==='vinodnkunni@gmail.com')&&!props.OUTBOX);}delete props.OUTBOX_ON;
x=R(CMA,{action:'tool.me',token:tk});t('rpt: session still valid',x.ok);
}
console.log(mails.filter(m=>/receipt EPFO/.test(m.subject)).map(m=>m.to+' '+m.subject));console.log('passed',ok,'failed',bad);
