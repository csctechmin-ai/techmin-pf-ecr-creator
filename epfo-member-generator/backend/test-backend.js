const fs=require('fs'),vm=require('vm'),crypto=require('crypto');
const mails=[];const props={ADMIN_KEY:'adm1n',RAZORPAY_KEY_ID:'rzp_test_x',RAZORPAY_KEY_SECRET:'sekret'};
const store={};let sheetSeq=0;
function mkSheet(name){const rows=[];return{name,rows,appendRow(r){rows.push(r.slice())},getDataRange(){return{getValues:()=>rows.map(r=>r.slice())}},getRange(r,c){return{setValue(v){while(rows.length<r)rows.push([]);rows[r-1][c-1]=v}}},deleteRow(n){rows.splice(n-1,1)},setFrozenRows(){}}}
const ss={sheets:{},getSheetByName(n){return this.sheets[n]||null},insertSheet(n){return this.sheets[n]=mkSheet(n)},getId:()=>'sid',getUrl:()=>'u'};
let fetchLog=[];let payStatus='captured',payAmount=17600,payOrder=null;
const ctx={console,Date,Math,JSON,String,Number,Object,Array,Error,RegExp,encodeURIComponent,parseInt,
 Logger:{log(){}},
 SpreadsheetApp:{create:()=>ss,openById:()=>ss},
 PropertiesService:{getScriptProperties:()=>({getProperty:k=>props[k]===undefined?null:props[k],setProperty:(k,v)=>{props[k]=v}})},
 LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},
 MailApp:{sendEmail(o){mails.push(o)}},
 ContentService:{MimeType:{JSON:'json'},createTextOutput:s=>({s,setMimeType(){return this},getContent(){return s}})},
 Utilities:{DigestAlgorithm:{SHA_256:'sha256'},computeDigest:(a,s)=>[...crypto.createHash('sha256').update(s).digest()].map(b=>b>127?b-256:b),
  computeHmacSha256Signature:(v,k)=>[...crypto.createHmac('sha256',k).update(v).digest()].map(b=>b>127?b-256:b),
  getUuid:()=>crypto.randomUUID(),base64Encode:s=>Buffer.from(s).toString('base64'),formatDate:(d)=>d.toISOString()},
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
const rec=mails.filter(m=>/receipt EPFO/.test(m.subject));t('receipts mailed to both',rec.length>=1&&mails.some(m=>m.to==='vinodnkunni@gmail.com'&&/payment received/.test(m.subject)&&/KRKCH0012345000/.test(m.body))&&/Total paid:  Rs 176.00/.test(rec[0].body)&&/Round off:   Rs 0.18/.test(rec[0].body)&&/EPFO\/2026-27\/0001/.test(rec[0].body));
r=call({action:'epfo.order',token:tok2});t('no second order',!r.ok&&r.error.code==='EP-PAY-002');
r=call({action:'epfo.profile_save',token:tok2,...prof,gstin:''});t('gstin locked after payment',!r.ok&&r.error.code==='EP-ACC-014');
// forgot / reset
r=call({action:'epfo.forgot',email:'nobody@example.com'});t('forgot unknown -> same reply',r.ok);
r=call({action:'epfo.forgot',email:'owner@example.com'});t('forgot',r.ok);
const rc=/is (\d{6})/.exec(mails.filter(m=>m.to==='owner@example.com').pop().body)[1];
r=call({action:'epfo.reset',email:'owner@example.com',code:rc,password:'newpass99'});t('reset',r.ok);
r=call({action:'epfo.me',token:tok2});t('old sessions dropped',!r.ok);
r=call({action:'epfo.login',email:'owner@example.com',password:'newpass99'});t('login new pw',r.ok);
// admin
r=call({action:'admin.epfo_list',key:'nope'});t('admin key',!r.ok&&r.error.code==='EP-ACC-020');
r=call({action:'admin.epfo_list',key:'adm1n'});t('admin list',r.ok&&r.data.summary.registered===1&&r.data.summary.paid===1&&r.data.summary.revenue===176&&r.data.payments.length===1&&!('pw_hash' in r.data.accounts[0]));
r=call({action:'epfo.register',...prof,email:'b@example.com',name:'Beta Stores'});const c2=/is (\d{6})/.exec(mails.filter(m=>m.to==='b@example.com').pop().body)[1];
call({action:'epfo.verify',email:'b@example.com',code:c2,password:'passw0rd1'});
r=call({action:'admin.epfo_mark_paid',key:'adm1n',email:'b@example.com',reference:''});t('manual needs ref',!r.ok);
r=call({action:'admin.epfo_mark_paid',key:'adm1n',email:'b@example.com',reference:'UTR123'});t('manual mark paid',r.ok&&r.data.account.paid);
r=call({action:'admin.epfo_status',key:'adm1n',email:'b@example.com',status:'DISABLED'});t('disable',r.ok);
r=call({action:'epfo.login',email:'b@example.com',password:'passw0rd1'});t('disabled cannot login',!r.ok);
r=call({action:'nope'});t('unknown action',!r.ok);
console.log(mails.filter(m=>/receipt EPFO/.test(m.subject)).map(m=>m.to+' '+m.subject));console.log('passed',ok,'failed',bad);
