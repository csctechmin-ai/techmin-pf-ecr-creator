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
const call=(b)=>JSON.parse(ctx.doPost({postData:{contents:JSON.stringify(Object.assign({product:'PF_ECR_CREATOR'},b))}}).getContent());

let ok=0,bad=0;const t=(n,c)=>{c?ok++:(bad++,console.log('FAIL',n))};
// register + verify a normal user via the shared tool sign-in
function mk(email){let r=call({action:'tool.register',name:'Asha',firm:'Asha Traders',gstin:'',mobile:'9876543210',email,role:'Employer',accept:true});if(!r.ok){console.log('reg',JSON.stringify(r));return null}
 const code=/(\d{6})/.exec(mails.filter(m=>m.to===email&&/sign-in code|verification code|code is|\bis \d{6}/i.test(m.body)).pop().body)[1];r=call({action:'tool.verify',email,code});if(!r.ok){console.log('ver',JSON.stringify(r));return null}return r.data.token}
const tk=mk('user@example.com');t('user token',!!tk);
let r=call({action:'sub.status',token:tk});t('status inactive',r.ok&&r.data.status.active===false&&r.data.status.enforced===false&&r.data.status.price.total===294&&r.data.status.price.gst===44.82&&r.data.status.price.round_off===0.18);
r=call({action:'sub.order',token:tk});if(!r.ok)console.log(JSON.stringify(r));t('order 29400',r.ok&&r.data.amount===29400);const oid=r.data.order_id;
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
r=call({action:'sub.status',token:'x'.repeat(50)});t('bad token',!r.ok);
console.log(ok+' passed, '+bad+' failed');process.exit(bad?1:0);
