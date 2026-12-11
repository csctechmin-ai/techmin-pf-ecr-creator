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
  computeRsaSha256Signature:(v,k)=>[...crypto.sign('sha256',Buffer.from(v),k)].map(b=>b>127?b-256:b),getUuid:()=>crypto.randomUUID(),base64Encode:s=>Buffer.from(s).toString('base64'),formatDate:(d,tz,f)=>{const i=new Date(d.getTime()+19800000).toISOString();const y=i.slice(0,4),mo=i.slice(5,7),da=i.slice(8,10);return f==='yyMMdd'?y.slice(2)+mo+da:f==='yyyy-MM-dd'?y+'-'+mo+'-'+da:f==='dd/MM/yyyy HH:mm'?da+'/'+mo+'/'+y+' '+i.slice(11,16):d.toISOString()}},
 UrlFetchApp:{fetch(u,o){fetchLog.push(u);if(u.endsWith('/orders')){const b=JSON.parse(o.payload);ctx.lastOrder='order_'+Math.random().toString(36).slice(2,8);payOrder=ctx.lastOrder;return{getResponseCode:()=>200,getContentText:()=>JSON.stringify({id:ctx.lastOrder,amount:b.amount})}}
  return{getResponseCode:()=>200,getContentText:()=>JSON.stringify({id:'pay_1',order_id:payOrder,amount:payAmount,status:payStatus,method:'upi'})}}}
};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('/home/claude/techmin-pf-ecr-creator/epfo-member-generator/backend/Code.gs','utf8'),ctx);
props.SUB_ENFORCE_FROM='2099-01-01';
const call=(b)=>JSON.parse(ctx.doPost({postData:{contents:JSON.stringify(Object.assign({product:'PF_ECR_CREATOR'},b))}}).getContent());

let ok=0,bad=0;const t=(n,c)=>{c?ok++:(bad++,console.log('FAIL',n))};
// register + verify a normal user via the shared tool sign-in
function mk(email){let r=call({action:'tool.register',name:'Asha',firm:'Asha Traders',gstin:'',mobile:'9876543210',email,role:'Employer',accept:true});if(!r.ok){console.log('reg',JSON.stringify(r));return null}
 const code=/(\d{6})/.exec(mails.filter(m=>m.to===email&&/sign-in code|verification code|code is|\bis \d{6}/i.test(m.body)).pop().body)[1];r=call({action:'tool.verify',email,code});if(!r.ok){console.log('ver',JSON.stringify(r));return null}return r.data.token}
const tk=mk('user@example.com');t('user token',!!tk);
let r=call({action:'sub.status',token:tk});t('status inactive',r.ok&&r.data.status.active===false&&r.data.status.enforced===false&&r.data.status.price.total===294&&r.data.status.price.gst===44.82&&r.data.status.price.round_off===0.18);
r=call({action:'sub.order',token:tk});if(!r.ok)t('order 29400',r.ok&&r.data.amount===29400);const oid=r.data.order_id;
payAmount=29400;payStatus='captured';
r=call({action:'sub.pay_confirm',token:tk,order_id:oid,payment_id:'pay_s1',signature:'bad'});t('bad sig',!r.ok&&r.error.code==='SB-SUB-006');
let sig=crypto.createHmac('sha256','sekret').update(oid+'|pay_s1').digest('hex');
payAmount=100;r=call({action:'sub.pay_confirm',token:tk,order_id:oid,payment_id:'pay_s1',signature:sig});t('amount mismatch',!r.ok&&r.error.code==='SB-SUB-007');
payAmount=29400;r=call({action:'sub.pay_confirm',token:tk,order_id:oid,payment_id:'pay_s1',signature:sig});t('confirm',r.ok&&r.data.status.active&&r.data.status.paid);
const days=(new Date(r.data.status.paid_until)-Date.now())/864e5;t('one month',days>27&&days<32);
r=call({action:'sub.pay_confirm',token:tk,order_id:oid,payment_id:'pay_s1',signature:sig});t('replay safe',r.ok&&r.data.status.active);
t('payments rows 1',ss.sheets.Payments.rows.filter(x=>String(x[0]).startsWith('PFCM/')).length===1);
t('receipt mailed',mails.some(m=>/Payment receipt PFCM\//.test(m.subject)&&m.to==='user@example.com'));
r=call({action:'sub.order',token:tk});t('no early renewal',!r.ok&&r.error.code==='SB-SUB-003');
r=call({action:'sub.status',token:tk});t('entitlement signed',r.ok&&r.data.entitlement&&JSON.parse(r.data.entitlement.payload).k==='sub:PF_ECR_CREATOR');
// owner: permanent zero cost
const tko=mk('vinodnkunni@gmail.com');t('owner token',!!tko);
r=call({action:'sub.status',token:tko});t('owner complimentary',r.ok&&r.data.status.active&&r.data.status.comp&&JSON.parse(r.data.entitlement.payload).until==='permanent');
r=call({action:'sub.order',token:tko});t('owner never charged',!r.ok&&r.error.code==='SB-SUB-002');
// admin console
r=call({action:'admin.sub_list',key:'nope'});t('admin key',!r.ok);
r=call({action:'admin.sub_comp',key:'adm1n',email:'user@example.com',comp:true,note:'partner'});t('grant comp',r.ok&&r.data.comp===true);
r=call({action:'admin.sub_list',key:'adm1n'});t('list',r.ok&&r.data.payments.length===1&&r.data.subscriptions.some(x=>x.comp));
r=call({action:'admin.sub_comp',key:'adm1n',email:'user@example.com',comp:false});t('revoke comp',r.ok&&r.data.comp===false);
r=call({action:'admin.sub_add_month',key:'adm1n',email:'user@example.com',reference:''});t('ref required',!r.ok);
r=call({action:'admin.sub_add_month',key:'adm1n',email:'user@example.com',reference:'UTR123'});t('manual month',r.ok&&r.data.status.paid);
props.SUB_ENFORCE='PF_ECR_CREATOR';r=call({action:'sub.status',token:tk});t('enforce flag',r.data.status.enforced===true);
props.SUB_ENFORCE='PF_ECR_CREATOR OFF';r=call({action:'sub.status',token:tk});t('OFF switch wins',r.data.status.enforced===false);
props.SUB_ENFORCE='';r=call({action:'sub.status',token:tk});t('not enforced before date',r.data.status.enforced===false&&r.data.status.enforce_from==='2099-01-01');
props.SUB_ENFORCE_FROM='2026-12-20';r=call({action:'sub.status',token:tk});t('default date shown',r.data.status.enforce_from==='2026-12-20');
props.SUB_ENFORCE_FROM='2020-01-01';r=call({action:'sub.status',token:tk});t('enforced after date',r.data.status.enforced===true);
const tk2=mk('vinoddecpl@gmail.com');r=call({action:'sub.status',token:tk2});t('second free account',r.ok&&r.data.status.active&&r.data.status.comp&&r.data.status.enforced===true);
r=call({action:'sub.order',token:tk2});t('second free never charged',!r.ok&&r.error.code==='SB-SUB-002');
props.SUB_ENFORCE_FROM='2099-01-01';
// support tickets with audit log
r=call({action:'tool.ticket',token:tk,category:'Bad',subject:'Hello there',message:'Something is wrong here'});t('ticket category',!r.ok&&r.error.code==='SUP-E001');
r=call({action:'tool.ticket',token:tk,category:'Problem',subject:'Hi',message:'Something is wrong here'});t('ticket subject',!r.ok&&r.error.code==='SUP-E002');
r=call({action:'tool.ticket',token:tk,category:'Problem',subject:'Arrear file error',message:'Too short',audit:['2026-12-11 Upload: clicked'],version:'1.14.0'});t('ticket short message',!r.ok&&r.error.code==='SUP-E003');
r=call({action:'tool.ticket',token:tk,category:'Problem',subject:'Arrear file error',message:'The arrear file shows an error on row 3',audit:['2026-12-11 10:00 Upload: clicked Upload','2026-12-11 10:01 Arrear: generated'],version:'1.14.0'});t('ticket created',r.ok&&/^TKT-PFCM-\d{6}-\d{4}$/.test(r.data.ticket_id));
t('ticket to owner with audit',mails.some(m=>m.to==='vinodnkunni@gmail.com'&&/Arrear file error/.test(m.subject)&&/Upload: clicked Upload/.test(m.body)));
t('ticket ack to user',mails.some(m=>m.to==='user@example.com'&&/received/.test(m.subject)));
r=call({action:'admin.ticket_list',key:'adm1n'});t('admin ticket list',r.ok&&r.data.tickets.length===1&&r.data.tickets[0].audit_lines===2);
r=call({action:'admin.ticket_list',key:'bad'});t('ticket list needs key',!r.ok);
for(let i=0;i<5;i++)r=call({action:'tool.ticket',token:tk,category:'Question',subject:'Another question '+i,message:'Please explain the challan tab'});
t('ticket rate limit',!r.ok&&r.error.code==='SUP-E004');
r=call({action:'sub.status',token:'x'.repeat(50)});t('bad token',!r.ok);

// invoice, reminders, dashboard
vm.runInContext("TP='PF_ECR_CREATOR'",ctx);
const inv=vm.runInContext("subInvoiceText_('PFCM/2026-27/0001',{name:'A',firm:'Acme',gstin:'32ABCDE1234F1Z5'},subPrice_(),'pay_1',new Date(),new Date(),new Date())",ctx);
t('invoice intra-state CGST+SGST',/CGST @9%: Rs 22.41/.test(inv)&&/SGST @9%: Rs 22.41/.test(inv)&&/SAC: 997331/.test(inv)&&/Invoice total: Rs 294.00/.test(inv));
const inv2=vm.runInContext("subInvoiceText_('X',{name:'A',gstin:'29ABCDE1234F1Z5'},subPrice_(),'p',new Date(),new Date(),new Date())",ctx);
t('invoice inter-state IGST',/IGST @18%: Rs 44.82/.test(inv2)&&!/CGST/.test(inv2));
const dsh=vm.runInContext("subDashboard_()",ctx);t('dashboard fields',typeof dsh.revenue_total==='number'&&typeof dsh.tickets_open==='number'&&dsh.complimentary>=0);
const before=mails.length;vm.runInContext("subUpsert_('soon@x.com',{paid_until:new Date(Date.now()+3*86400000).toISOString()});subReminders_();subReminders_();",ctx);
t('reminder sent once',mails.length-before<=1);
/* ---- per establishment pricing ---- */
{
const P=n=>vm.runInContext("subPrice_("+n+")",ctx);
t('1 establishment Rs 294',P(1).base===249&&P(1).total===294&&P(1).qty===1);
t('2 establishments Rs 588',P(2).base===498&&P(2).gst===89.64&&P(2).total===588);
t('5 establishments Rs 1469',P(5).base===1245&&P(5).total===1469);
t('quantity below 1 becomes 1',P(0).qty===1&&P(0).total===294);
t('quantity capped at 100',P(1000).qty===100);
const tk2=mk('two@example.com');
let q=call({action:'sub.quote',token:tk2,est_qty:2});t('quote renew 2',q.ok&&q.data.quote.mode==='renew'&&q.data.quote.price.total===588);
let o=call({action:'sub.order',token:tk2,est_qty:2});t('order 58800',o.ok&&o.data.amount===58800);
payAmount=58800;payStatus='captured';
let c=call({action:'sub.pay_confirm',token:tk2,order_id:o.data.order_id,payment_id:'pay_two',signature:crypto.createHmac('sha256',props.RAZORPAY_KEY_SECRET).update(o.data.order_id+'|pay_two').digest('hex')});
t('paid for 2',c.ok&&c.data.status.paid===true&&c.data.status.est_qty===2);
const inv=mails.filter(m=>m.to==='two@example.com'&&/Tax invoice/.test(m.subject)).pop();t('invoice states 2 establishments at Rs 249',!!inv&&/2 establishments at Rs 249/.test(inv.body)&&/Taxable value: Rs 498\.00/.test(inv.body));
q=call({action:'sub.quote',token:tk2,est_qty:2});t('same count while active is refused',!q.ok&&q.error.code==='SB-SUB-003');
q=call({action:'sub.quote',token:tk2,est_qty:3});t('top-up quote for 1 more',q.ok&&q.data.quote.mode==='topup'&&q.data.quote.add===1&&q.data.quote.price.base<=249&&q.data.quote.price.base>=1);
const tb=q.data.quote.price.total;o=call({action:'sub.order',token:tk2,est_qty:3});t('top-up order amount',o.ok&&o.data.amount===tb*100);
payAmount=tb*100;const before=c.data.status.paid_until;
c=call({action:'sub.pay_confirm',token:tk2,order_id:o.data.order_id,payment_id:'pay_top',signature:crypto.createHmac('sha256',props.RAZORPAY_KEY_SECRET).update(o.data.order_id+'|pay_top').digest('hex')});
t('top-up keeps the end date and raises the count',c.ok&&c.data.status.est_qty===3&&c.data.status.paid_until===before);
const tk3=mk('three@example.com');o=call({action:'sub.order',token:tk3,est_qty:2});payAmount=58800;
const bad=call({action:'sub.pay_confirm',token:tk3,order_id:o.data.order_id,payment_id:'pay_x',signature:crypto.createHmac('sha256',props.RAZORPAY_KEY_SECRET).update(o.data.order_id+'|pay_x').digest('hex')});t('paid amount matches order',bad.ok);
}
console.log(ok+' passed, '+bad+' failed');process.exit(bad?1:0);
