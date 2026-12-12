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
 GmailApp:{fail:false,getAliases:()=>['info@techmincsc.in'],sendEmail(to,subj,body,o){if(this.fail)throw new Error('alias not configured');mails.push({to,subject:subj,body,from:o.from,htmlBody:o.htmlBody,replyTo:o.replyTo,via:'gmail'})}},
 ContentService:{MimeType:{JSON:'json'},createTextOutput:s=>({s,setMimeType(){return this},getContent(){return s}})},
 Utilities:{newBlob:(h,t,n)=>({html:h,getAs(){return{setName(nm){return{getName:()=>nm,getBytes:()=>[37,80,68,70],html:h}}}}}),base64Encode:x=>Buffer.from(x).toString('base64'),DigestAlgorithm:{SHA_256:'sha256'},computeDigest:(a,s)=>[...crypto.createHash('sha256').update(s).digest()].map(b=>b>127?b-256:b),
  computeHmacSha256Signature:(v,k)=>[...crypto.createHmac('sha256',k).update(v).digest()].map(b=>b>127?b-256:b),
  computeRsaSha256Signature:(v,k)=>[...crypto.sign('sha256',Buffer.from(v),k)].map(b=>b>127?b-256:b),getUuid:()=>crypto.randomUUID(),base64Encode:s=>Buffer.from(s).toString('base64'),formatDate:(d,tz,f)=>{const i=new Date(d.getTime()+19800000).toISOString();const y=i.slice(0,4),mo=i.slice(5,7),da=i.slice(8,10);return f==='yyMMdd'?y.slice(2)+mo+da:f==='yyyy-MM-dd'?y+'-'+mo+'-'+da:f==='dd/MM/yyyy HH:mm'?da+'/'+mo+'/'+y+' '+i.slice(11,16):f==='MMMM yyyy'?['January','February','March','April','May','June','July','August','September','October','November','December'][+mo-1]+' '+y:d.toISOString()}},
 UrlFetchApp:{fetch(u,o){fetchLog.push(u);if(/techmin-logo\.png/.test(u))return{getResponseCode:()=>200,getContent:()=>[1,2,3]};if(u.endsWith('/orders')){const b=JSON.parse(o.payload);ctx.lastOrder='order_'+Math.random().toString(36).slice(2,8);payOrder=ctx.lastOrder;return{getResponseCode:()=>200,getContentText:()=>JSON.stringify({id:ctx.lastOrder,amount:b.amount})}}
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
let r=call({action:'sub.status',token:tk,ests:[{id:'est-aaaa1',name:'A1'}]});t('status inactive',r.ok&&r.data.status.active===false&&r.data.status.enforced===false&&r.data.status.price.total===294&&r.data.status.price.gst===44.82&&r.data.status.price.round_off===0.18);
r=call({action:'sub.order',token:tk,est_ids:['est-aaaa1']});t('order ok',r.ok);if(r.ok)t('order 29400',r.ok&&r.data.amount===29400);const oid=r.data.order_id;
payAmount=29400;payStatus='captured';
r=call({action:'sub.pay_confirm',token:tk,order_id:oid,payment_id:'pay_s1',signature:'bad'});t('bad sig',!r.ok&&r.error.code==='SB-SUB-006');
let sig=crypto.createHmac('sha256','sekret').update(oid+'|pay_s1').digest('hex');
payAmount=100;r=call({action:'sub.pay_confirm',token:tk,order_id:oid,payment_id:'pay_s1',signature:sig});t('amount mismatch',!r.ok&&r.error.code==='SB-SUB-007');
payAmount=29400;r=call({action:'sub.pay_confirm',token:tk,order_id:oid,payment_id:'pay_s1',signature:sig});t('confirm',r.ok&&r.data.status.active&&r.data.status.paid);
const days=(new Date(r.data.status.paid_until)-Date.now())/864e5;t('one month',days>27&&days<32);
r=call({action:'sub.pay_confirm',token:tk,order_id:oid,payment_id:'pay_s1',signature:sig});t('replay safe',r.ok&&r.data.status.active);
t('payments rows 1',ss.sheets.Payments.rows.filter(x=>String(x[0]).startsWith('PFCM/')).length===1);
t('receipt mailed',mails.some(m=>/Payment receipt PFCM\//.test(m.subject)&&m.to==='user@example.com'));
r=call({action:'sub.order',token:tk,est_ids:['est-aaaa1']});t('no early renewal',!r.ok&&r.error.code==='SB-SUB-003');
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
r=call({action:'admin.sub_add_month',key:'adm1n',email:'user@example.com',reference:'UTR123',est_ids:['est-aaaa1']});t('manual month',r.ok&&r.data.status.paid);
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
const inv=vm.runInContext("subInvoiceText_('PFCM/2026-27/0001',{name:'A',firm:'Acme',gstin:'32ABCDE1234F1Z5'},subPrice_(),'pay_1',new Date(),[{name:'A1',from:new Date(),until:new Date()}])",ctx);
t('invoice intra-state CGST+SGST',/CGST @9%: Rs 22.41/.test(inv)&&/SGST @9%: Rs 22.41/.test(inv)&&/SAC: 997331/.test(inv)&&/Invoice total: Rs 294.00/.test(inv));
const inv2=vm.runInContext("subInvoiceText_('X',{name:'A',gstin:'29ABCDE1234F1Z5'},subPrice_(),'p',new Date(),[{name:'A1',from:new Date(),until:new Date()}])",ctx);
t('invoice inter-state IGST',/IGST @18%: Rs 44.82/.test(inv2)&&!/CGST/.test(inv2));
const dsh=vm.runInContext("subDashboard_()",ctx);t('dashboard fields',typeof dsh.revenue_total==='number'&&typeof dsh.tickets_open==='number'&&dsh.complimentary>=0);
const before=mails.length;vm.runInContext("subUpsert_('soon@x.com',{paid_until:new Date(Date.now()+3*86400000).toISOString()});subReminders_();subReminders_();",ctx);
t('reminder sent once',mails.length-before<=1);
const TOK={'vinodnkunni@gmail.com':tko,'vinoddecpl@gmail.com':tk2};
/* ---- per establishment: each one is paid or unpaid on its own ---- */
{
const P=n=>vm.runInContext("subPrice_("+n+")",ctx);
const sig=(o,p)=>crypto.createHmac('sha256',props.RAZORPAY_KEY_SECRET).update(o+'|'+p).digest('hex');
t('1 establishment Rs 294',P(1).base===249&&P(1).total===294);
t('2 establishments Rs 588',P(2).base===498&&P(2).gst===89.64&&P(2).total===588);
t('5 establishments Rs 1469',P(5).base===1245&&P(5).total===1469);
const tk2=mk('two@example.com');
let r2=call({action:'sub.status',token:tk2,ests:[{id:'est-a0001',name:'A1 Traders'},{id:'est-a0002',name:'A2 Stores'},{id:'bad id!',name:'x'}]});
t('two establishments listed, bad id ignored',r2.ok&&r2.data.status.ests.length===2&&r2.data.status.unpaid_count===2&&!r2.data.status.active);
let o=call({action:'sub.order',token:tk2,est_ids:['est-a0001']});t('order for A1 only Rs 294',o.ok&&o.data.amount===29400);
payAmount=29400;payStatus='captured';
let c=call({action:'sub.pay_confirm',token:tk2,order_id:o.data.order_id,payment_id:'pay_a1',signature:sig(o.data.order_id,'pay_a1')});
const e=x=>c.data.status.ests.find(y=>y.id===x);
t('A1 paid, A2 unpaid',c.ok&&e('est-a0001').paid&&!e('est-a0002').paid&&c.data.status.unpaid_count===1&&c.data.status.paid_count===1);
const ent=JSON.parse(call({action:'sub.status',token:tk2}).data.entitlement.payload);t('entitlement lists only A1',ent.ests.length===1&&ent.ests[0].id==='est-a0001');
const inv1=mails.filter(m=>m.to==='two@example.com'&&/Tax invoice/.test(m.subject)).pop();t('invoice names A1 only',/A1 Traders/.test(inv1.body)&&!/A2 Stores/.test(inv1.body)&&/Rs 249.00/.test(inv1.body));
const rc=mails.filter(m=>m.to==='two@example.com'&&/Payment receipt/.test(m.subject)).pop();t('receipt says A2 is unpaid',/still unpaid[^\n]*A2 Stores/.test(rc.body));
let q=call({action:'sub.quote',token:tk2,est_ids:['est-a0001']});t('A1 cannot be paid early again',!q.ok&&q.error.code==='SB-SUB-003');
q=call({action:'sub.quote',token:tk2,est_ids:[]});t('nothing chosen is refused',!q.ok&&q.error.code==='SB-SUB-009');
o=call({action:'sub.order',token:tk2,est_ids:['est-a0002']});t('order for A2 Rs 294',o.ok&&o.data.amount===29400);
payAmount=29400;c=call({action:'sub.pay_confirm',token:tk2,order_id:o.data.order_id,payment_id:'pay_a2',signature:sig(o.data.order_id,'pay_a2')});
t('A2 now paid, none unpaid',c.ok&&c.data.status.unpaid_count===0&&c.data.status.paid_count===2);
var tk3=mk('three@example.com');call({action:'sub.status',token:tk3,ests:[{id:'est-b0001',name:'B1'},{id:'est-b0002',name:'B2'}]});
o=call({action:'sub.order',token:tk3,est_ids:['est-b0001','est-b0002']});t('two at once Rs 588',o.ok&&o.data.amount===58800);
payAmount=100;const bad=call({action:'sub.pay_confirm',token:tk3,order_id:o.data.order_id,payment_id:'pay_x',signature:sig(o.data.order_id,'pay_x')});t('wrong amount refused',!bad.ok&&bad.error.code==='SB-SUB-007');
payAmount=58800;const good=call({action:'sub.pay_confirm',token:tk3,order_id:o.data.order_id,payment_id:'pay_y',signature:sig(o.data.order_id,'pay_y')});t('both paid with one payment',good.ok&&good.data.status.paid_count===2);
const other=call({action:'sub.order',token:tk3,est_ids:['est-a0001']});t('cannot pay another account\'s establishment',!other.ok&&other.error.code==='SB-SUB-009');
// removed establishment keeps its history, unpaid removed one does not lock anything
call({action:'sub.status',token:tk2,ests:[{id:'est-a0001',name:'A1 Traders'}]});
const l=call({action:'admin.sub_list',key:'adm1n'});const acc=l.data.subscriptions.find(x=>x.email==='two@example.com');
t('console shows A1 paid and A2 removed with history',acc.establishments.find(x=>x.id==='est-a0001').status==='PAID'&&acc.establishments.find(x=>x.id==='est-a0002').removed===true);
t('console lists establishment payments',l.data.establishment_payments.length>=4&&l.data.establishment_payments.some(x=>x.est_name==='A2 Stores'));
t('dashboard counts unpaid',typeof l.data.dashboard.unpaid==='number'&&l.data.dashboard.establishments>=1);
// unpaid in console
var tk4=mk('four@example.com');call({action:'sub.status',token:tk4,ests:[{id:'est-c0001',name:'C1'},{id:'est-c0002',name:'C2'}]});
o=call({action:'sub.order',token:tk4,est_ids:['est-c0001']});payAmount=29400;call({action:'sub.pay_confirm',token:tk4,order_id:o.data.order_id,payment_id:'pay_c1',signature:sig(o.data.order_id,'pay_c1')});
const l2=call({action:'admin.sub_list',key:'adm1n'}).data.subscriptions.find(x=>x.email==='four@example.com');
t('console: C1 PAID and C2 UNPAID',l2.establishments.find(x=>x.id==='est-c0001').status==='PAID'&&l2.establishments.find(x=>x.id==='est-c0002').status==='UNPAID');
// permanently unlocked owner accounts
for(const em of ['vinodnkunni@gmail.com','vinoddecpl@gmail.com']){const k=TOK[em];const rr=call({action:'sub.status',token:k,ests:[{id:'est-o0001',name:'Own 1'},{id:'est-o0002',name:'Own 2'},{id:'est-o0003',name:'Own 3'}]});
 t(em+' all establishments unlocked',rr.ok&&rr.data.status.comp&&rr.data.status.ests.length===3&&rr.data.status.ests.every(x=>x.paid)&&rr.data.status.unpaid_count===0&&JSON.parse(rr.data.entitlement.payload).ests.length===3)}
}
// invoice PDF and billing page
{const tkb=tk3;
const bl=call({action:'sub.billing',token:tkb});t('billing lists the receipt with both establishments',bl.ok&&bl.data.receipts.length===1&&bl.data.receipts[0].establishments.length===2&&bl.data.receipts[0].total===588);
const pdf=call({action:'sub.invoice_pdf',token:tkb,receipt_no:bl.data.receipts[0].receipt_no});t('invoice PDF returned',pdf.ok&&/\.pdf$/.test(pdf.data.filename)&&pdf.data.mime==='application/pdf'&&pdf.data.base64.length>4);
const att=mails.filter(m=>m.to==='three@example.com'&&/Tax invoice/.test(m.subject)).pop();t('invoice e-mail carries the PDF',att&&att.attachments&&att.attachments.length===1);
const other=call({action:'sub.invoice_pdf',token:tk4,receipt_no:bl.data.receipts[0].receipt_no});t('another account cannot fetch it',!other.ok&&other.error.code==='SB-SUB-013');
}

// ---- filing reminders: two days before the 15th, from info@techmincsc.in
{
const ym='2026-12';const gm=()=>mails.filter(m=>m.via==='gmail');
const before=mails.length;let dry=ctx.remSend_(ym,true);t('dry run counts and sends nothing',dry.sent>=3&&mails.length===before);
const real=ctx.remSend_(ym,false);const sentMails=mails.slice(before);
t('reminders sent to every active user once',real.sent===dry.sent&&sentMails.length===real.sent);
t('sent from info@techmincsc.in',sentMails.every(m=>m.from==='info@techmincsc.in'&&m.replyTo==='info@techmincsc.in'));
t('subject names the due date',sentMails.every(m=>/due on 15 December 2026/.test(m.subject)));
t('mentions the wage month and has unsubscribe link',sentMails.every(m=>/November 2026/.test(m.body)&&/unsubscribe\/\?e=/.test(m.body)&&/two days from now/.test(m.body)));
t('no payroll or filing status in the mail',sentMails.every(m=>!/UAN|wages of|you have not filed/i.test(m.body)));
const again=ctx.remSend_(ym,false);t('not sent twice in a month',again.sent===0);
const nm='2027-01';const other=ctx.remSend_(nm,false);t('sent again next month',other.sent===real.sent);
// opt out in the tool
let r=call({action:'rem.get',token:tk});t('rem.get default on',r.ok&&r.data.remind===true&&r.data.from==='info@techmincsc.in'&&r.data.day===13);
r=call({action:'rem.set',token:tk,remind:false});t('rem.set off',r.ok&&r.data.remind===false);
const m2=mails.length;ctx.remSend_('2027-02',false);t('opted-out user gets nothing',!mails.slice(m2).some(m=>m.to==='user@example.com'));
r=call({action:'rem.set',token:tk,remind:true});t('rem.set on',r.ok&&r.data.remind===true);
// unsubscribe link
const tok=ctx.remToken_('user@example.com');t('token is stable and private',tok.length===32&&tok===ctx.remToken_('USER@example.com')&&!/adm1n/.test(tok));
r=call({action:'rem.unsub',email:'user@example.com',t:'bad'});t('bad link refused',!r.ok&&r.error.code==='REM-E001');
r=call({action:'rem.unsub',email:'user@example.com',t:tok});t('link unsubscribes',r.ok&&r.data.remind===false);
r=call({action:'rem.get',token:tk});t('reflected in the tool',r.data.remind===false);
// window: only the 13th and 14th
const RealDate=Date;function at(iso){const fixed=new RealDate(iso).getTime();ctx.Date=class extends RealDate{constructor(...a){if(a.length)super(...a);else super(fixed)}static now(){return fixed}}}
const run=(iso)=>{const b=mails.length;at(iso);ctx.filingReminders_();ctx.Date=RealDate;return mails.length-b};
t('nothing on the 12th',run('2027-03-12T04:00:00Z')===0);t('sent on the 13th',run('2027-03-13T04:00:00Z')>0);t('nothing on the 15th',run('2027-03-15T04:00:00Z')===0);t('nothing again on the 14th (already sent)',run('2027-03-14T04:00:00Z')===0);
// from-address not configured: falls back to the normal sender, still replies to info@
ctx.GmailApp.fail=true;const b3=mails.length;ctx.remSend_('2027-05',false);const fb=mails.slice(b3);t('falls back when the alias is missing',fb.length>0&&fb.every(m=>!m.via&&m.replyTo==='info@techmincsc.in'));ctx.GmailApp.fail=false;
}
console.log(ok+' passed, '+bad+' failed');process.exit(bad?1:0);
