/* Techmin PF Compliance Manager: arrear, bulk exit, challan, reconciliation, reports, calendar. Pure functions. */
(function(root){
'use strict';
var R=(typeof require!=='undefined'&&typeof module!=='undefined')?require('./rules.js'):root.TPFRules;
var SEP='#~#';
function isInt(v){return typeof v==='number'&&isFinite(v)&&Math.floor(v)===v}
function toNum(v){if(v===null||v===undefined||String(v).trim()==='')return 0;var n=Number(String(v).replace(/,/g,''));return n}
function pad2(n){return String(n).padStart(2,'0')}
/* ---------- Arrear ECR ---------- */
var ARREAR_REASONS=['salary revision','missed wages','correction','backdated joining','wage-definition correction','other approved reason'];
/* input row: {uan,name,period:'YYYY-MM',reason,age58,original:{epf,eps,edli},revised:{epf,eps,edli}}
   Arrear wage for each base = capped(revised) - capped(original), capped at the ceiling of the ORIGINAL wage period. */
function arrearPeriod(r){
 var p=String(r.period||'').match(/^(\d{4})-(\d{2})$/);if(!p)throw new Error('Period must be YYYY-MM');
 var y=+p[1],m=+p[2],c=R.ceilingForMonth(y,m).endCeiling;
 function d(k){var o=toNum((r.original||{})[k]),n=toNum((r.revised||{})[k]);return Math.max(0,Math.min(n,c)-Math.min(o,c))}
 var epf=d('epf'),eps=r.age58?0:d('eps'),edli=d('edli');
 var ee=R.pct(epf,12,100),epsShare=R.pct(eps,833,10000);
 return {period:r.period,ceiling:c,epfWages:epf,epsWages:eps,edliWages:edli,eeShare:ee,epsShare:epsShare,erShare:ee-epsShare,
  rule:'EPF-CEIL-2026 by original wage period',state:(y*100+m>=202609&&m===9&&y===2026)?'pending_portal':'confirmed'};
}
function validateArrear(rows,opts){
 opts=opts||{};var issues=[],seen={};
 rows.forEach(function(r,i){var L=i+1,u=String(r.uan||'').trim();
  function e(t,f,msg){issues.push({row:L,type:t,field:f,message:msg})}
  if(!/^\d{12}$/.test(u))e('Error','UAN','[ARR-E101] UAN must be exactly 12 digits.');
  if(!/^[A-Za-z][A-Za-z .]*$/.test(String(r.name||'').trim()))e('Error','Name','[ARR-E102] Name is missing or has characters other than letters, spaces and full stops.');
  if(ARREAR_REASONS.indexOf(r.reason)<0)e('Error','Reason','[ARR-E103] Choose one of the listed arrear reasons.');
  if(!/^\d{4}-\d{2}$/.test(String(r.period||'')))e('Error','Period','[ARR-E104] Original wage month must be YYYY-MM.');
  else if(opts.paymentMonth&&r.period>=opts.paymentMonth)e('Error','Period','[ARR-E105] Original wage month must be earlier than the payment month.');
  ['epf','eps','edli'].forEach(function(k){[(r.original||{})[k],(r.revised||{})[k]].forEach(function(v){var n=toNum(v);if(!isFinite(n)||n<0)e('Error',k,'[ARR-E106] Wage figures must be non-negative numbers.');else if(!isInt(n))e('Error',k,'[ARR-E107] Wage figures must be whole rupees.')})});
  var key=u+'|'+r.period;if(u&&seen[key])e('Error','UAN','[ARR-E108] Duplicate UAN and wage month (also on row '+seen[key]+'). Prevents double contribution.');else seen[key]=L;
  if(['epf','eps','edli'].every(function(k){return toNum((r.revised||{})[k])<=toNum((r.original||{})[k])}))e('Warning','Wages','[ARR-W201] Revised wages are not above the original: no arrear is payable for this row.');
  if(opts.filed&&opts.filed[key])e('Warning','UAN','[ARR-W202] A previous arrear ECR already covers this UAN and month; confirm no double contribution.');
 });
 return issues;
}
function buildArrear(rows,opts){
 var issues=validateArrear(rows,opts),by={},order=[],detail=[];
 rows.forEach(function(r){var u=String(r.uan).trim();var t;try{t=arrearPeriod(r)}catch(e){return}t.uan=u;t.name=r.name;t.reason=r.reason;detail.push(t);
  if(!by[u]){by[u]={uan:u,name:String(r.name).trim(),epfWages:0,epsWages:0,edliWages:0,eeShare:0,epsShare:0,erShare:0};order.push(u)}
  var a=by[u];['epfWages','epsWages','edliWages','eeShare','epsShare','erShare'].forEach(function(k){a[k]+=t[k]})});
 var consolidated=order.map(function(u){return by[u]}).filter(function(a){return a.epfWages+a.epsWages+a.edliWages>0});
 var lines=consolidated.map(function(a){return [a.uan,a.name,a.epfWages,a.epsWages,a.edliWages,a.eeShare,a.erShare,a.epsShare].join(SEP)});
 var totals=consolidated.reduce(function(s,a){['epfWages','epsWages','edliWages','eeShare','erShare','epsShare'].forEach(function(k){s[k]=(s[k]||0)+a[k]});return s},{});
 return {issues:issues,detail:detail,consolidated:consolidated,lines:lines,text:lines.join('\n'),totals:totals,
  layout:'UAN#~#Member name#~#Arrear EPF wages#~#Arrear EPS wages#~#Arrear EDLI wages#~#Employee share EPF#~#Employer share EPF#~#Pension fund contribution (legacy 8-field layout; confirm against the EPFO portal before upload)'};
}
/* ---------- Bulk Exit ---------- */
var EXIT_CODES={R:'Retirement',D:'Death in Service',S:'Superannuation',P:'Permanent Disability',C:'Cessation (Short Service)',A:'Death Away from Service'};
function parseDMY(s){var m=String(s||'').trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);if(!m)return null;var d=+m[1],mo=+m[2],y=+m[3];var dt=new Date(y,mo-1,d);if(dt.getFullYear()!==y||dt.getMonth()!==mo-1||dt.getDate()!==d)return null;return dt}
function validateExits(rows,known){
 var issues=[],seen={};
 rows.forEach(function(r,i){var L=i+1,u=String(r.uan||'').trim();function e(t,f,msg){issues.push({row:L,type:t,field:f,message:msg})}
  if(!/^\d{12}$/.test(u))e('Error','UAN','[EXT-E101] UAN must be exactly 12 digits.');
  var d=parseDMY(r.exitDate);if(!d)e('Error','Exit date','[EXT-E102] Exit date must be a real date in DD/MM/YYYY format.');
  if(!EXIT_CODES[String(r.reason||'').trim().toUpperCase()])e('Error','Reason','[EXT-E103] Reason code must be one of R, D, S, P, C or A.');
  if(u&&seen[u])e('Error','UAN','[EXT-E104] Duplicate exit record (also on row '+seen[u]+').');else seen[u]=L;
  var jd=r.joinDate?parseDMY(r.joinDate):null;if(r.joinDate&&!jd)e('Error','Date of joining','[EXT-E105] Date of joining must be DD/MM/YYYY.');
  if(d&&jd&&d<jd)e('Error','Exit date','[EXT-E106] Exit date is earlier than the date of joining.');
  if(!r.joinDate)e('Warning','Date of joining','[EXT-W201] Date of joining not entered, so the exit date could not be checked against it.');
  if(known&&u&&!known[u])e('Warning','UAN','[EXT-W202] This UAN is not in the employees saved for this establishment.');
 });
 return issues;
}
function buildExit(rows,known){
 var issues=validateExits(rows,known),bad={};issues.filter(function(x){return x.type==='Error'}).forEach(function(x){bad[x.row]=1});
 var valid=[],rejected=[];rows.forEach(function(r,i){(bad[i+1]?rejected:valid).push(r)});
 var lines=valid.map(function(r){return [String(r.uan).trim(),String(r.exitDate).trim(),String(r.reason).trim().toUpperCase()].join(SEP)});
 return {issues:issues,valid:valid,rejected:rejected,lines:lines,text:lines.join('\n'),summary:{total:rows.length,valid:valid.length,rejected:rejected.length}};
}
/* ---------- Challan / payment register ---------- */
var CH_STATUS=['draft','generated','pending payment','paid','failed','reversed','partially paid','under verification','reconciled'];
var EVIDENCE_STATES=['paid','partially paid','reconciled'];
function challanTotal(c){return ['principal','interest','damages','admin','other'].reduce(function(s,k){return s+(Math.round(toNum(c[k]))||0)},0)}
function dueDate(y,m){var ny=m===12?y+1:y,nm=m===12?1:m+1;return ny+'-'+pad2(nm)+'-15'}
function validateChallan(c){
 var issues=[];function e(t,f,msg){issues.push({type:t,field:f,message:msg})}
 if(CH_STATUS.indexOf(c.status)<0)e('Error','Status','[CHL-E101] Unknown status.');
 if(!/^\d{4}-\d{2}$/.test(String(c.wageMonth||'')))e('Error','Wage month','[CHL-E102] Wage month must be YYYY-MM.');
 ['principal','interest','damages','admin','other'].forEach(function(k){var n=toNum(c[k]);if(!isFinite(n)||n<0||!isInt(n))e('Error',k,'[CHL-E103] Amounts must be whole non-negative rupees.')});
 if(EVIDENCE_STATES.indexOf(c.status)>=0){
  if(!String(c.trrn||'').trim())e('Error','TRRN','[CHL-E104] A TRRN or challan reference is required before a challan can be marked '+c.status+'.');
  if(!String(c.evidence||'').trim())e('Error','Evidence','[CHL-E105] Enter the payment evidence (bank reference, receipt name or where the proof is kept). A challan is never marked paid without it.');
  if(!c.paymentDate)e('Error','Payment date','[CHL-E106] Payment date is required.');
 }
 if(c.paymentDate&&!/^\d{4}-\d{2}-\d{2}$/.test(c.paymentDate))e('Error','Payment date','[CHL-E107] Payment date must be a valid date.');
 return issues;
}
function challanStatusView(c,today){
 var due=dueDate(+c.wageMonth.slice(0,4),+c.wageMonth.slice(5));var late=!!c.paymentDate&&c.paymentDate>due;
 var overdue=EVIDENCE_STATES.indexOf(c.status)<0&&today>due;
 return {due:due,paidLate:late,overdue:overdue,note:(late||overdue)?'Possible interest and damages: calculate only as per the law and any relief notified on the payment date. Not an EPFO demand.':''};
}
/* ---------- Reconciliation (never auto-adjusts) ---------- */
function reconcile(items){
 var out=[];function cmp(label,a,b,sev,hint){if(a===b)out.push({check:label,status:'Matched',left:a,right:b,diff:0});else out.push({check:label,status:'Difference',left:a,right:b,diff:a-b,severity:sev,hint:hint})}
 if(items.ecrTotals&&items.challanTotal!==undefined)cmp('ECR contribution total vs challan amount',items.ecrTotals,items.challanTotal,'High','Check challan components, the ECR file used, and any arrear or admin charge included in the challan.');
 if(items.payrollTotals&&items.ecrTotals!==undefined)cmp('Payroll calculation vs generated ECR',items.payrollTotals,items.ecrTotals,'High','Check age-58 ticks, rows edited after validation and wage-ceiling handling.');
 if(items.arrearWorking!==undefined&&items.arrearFile!==undefined)cmp('Arrear working paper vs arrear ECR file',items.arrearWorking,items.arrearFile,'High','Check rows with no payable arrear and duplicate periods.');
 if(items.challanTotal!==undefined&&items.paymentConfirmed!==undefined)cmp('Challan amount vs payment evidence',items.challanTotal,items.paymentConfirmed,'High','Check partial payments, reversals and the evidence reference.');
 if(items.current!==undefined&&items.prior!==undefined)cmp('Current month vs prior month (headcount)',items.current,items.prior,'Low','A change is normal; confirm joiners and leavers.');
 if(items.revised!==undefined&&items.original!==undefined)cmp('Revised file vs original file',items.revised,items.original,'Medium','Review every changed row before filing the revised file.');
 return out;
}

/* Month reconciliation: contributions per payroll/ECR against what was paid on the challan, entry by entry. Differences are reported, never corrected. */
var COUNTED=['generated','pending payment','paid','partially paid','under verification','reconciled'];
function reconcileMonth(x){
 var ym=x.wageMonth,sm=x.summary||{employees:0,total:0},all=(x.challans||[]).filter(function(c){return c.wageMonth===ym}),ch=all.filter(function(c){return COUNTED.indexOf(c.status)>=0}),
  sum=function(a,k){return a.reduce(function(t,c){return t+(Math.round(toNum(c[k]))||0)},0)},checks=[],n=0;
 function add(label,res,left,right,sev,hint,unit){n++;checks.push({no:n,check:label,result:res,left:left,right:right,diff:(typeof left==='number'&&typeof right==='number')?left-right:'',severity:res==='Difference'||res==='Review'?(sev||''):'',action:hint||'',unit:unit||'Rs'})}
 var princ=sum(ch,'principal'),tot=ch.reduce(function(t,c){return t+challanTotal(c)},0),paidCh=ch.filter(function(c){return c.status==='paid'||c.status==='reconciled'}),paidTot=paidCh.reduce(function(t,c){return t+challanTotal(c)},0);
 if(!x.hasRows)add('Contributions per payroll (Employee PF + Employer EPF + EPS) against challan contributions','Not available','-',princ,'', 'No saved employee rows for this wage month. Open the month on Create ECR first.');
 else if(!ch.length)add('Contributions per payroll against challan contributions','Not available',sm.total,'-','','No challan is registered for this wage month. Add it on the Challans page.');
 else{var d=sm.total-princ;add('Contributions per payroll (Employee PF + Employer EPF + EPS) against challan contributions (principal)',d===0?'Matched':'Difference',sm.total,princ,'High',d===0?'':(d<0?'The challan principal is higher by Rs '+(-d)+'. If that amount is an administration charge, interest or damages, correct the challan (Edit) so that it sits in its own field; otherwise check the ECR file used.':'The challan principal is lower by Rs '+d+'. Check for a short payment, or an arrear paid on a separate challan.'))}
 if(ch.length){var ex=sum(ch,'interest')+sum(ch,'damages')+sum(ch,'admin')+sum(ch,'other');add('Charges other than contributions on the challan (administration, interest, damages, other)','Info',ex,'-','','These are taken from the challan as entered. This tool does not calculate administration charges, interest or damages.')}
 if(ch.length){var unp=ch.filter(function(c){return c.status!=='paid'&&c.status!=='reconciled'});var d2=tot-paidTot;add('Challan total payable against payments completed (paid or reconciled)',d2===0?'Matched':'Review',tot,paidTot,'Medium',d2===0?'':'Rs '+d2+' is on challans that are not yet marked paid ('+unp.map(function(c){return (c.trrn||'no TRRN')+' - '+c.status}).join(', ')+'). Edit each one and mark it paid, with the payment date and evidence, once payment is made.')}
 if(paidCh.length){var ev=paidCh.filter(function(c){return (c.receipt&&c.receipt.name)||String(c.evidence||'').trim()});add('Paid challans with payment evidence (receipt file or reference)',ev.length===paidCh.length?'Matched':'Difference',paidCh.length,ev.length,'Medium',ev.length===paidCh.length?'':'Upload the receipt or note the bank reference for each paid challan.','entries')}
 if(paidCh.length){var due=x.due,late=paidCh.filter(function(c){return c.paymentDate&&c.paymentDate>due});add('Paid on or before the due date ('+due+')',late.length?'Review':'Matched',paidCh.length,paidCh.length-late.length,'Medium',late.length?'Paid after the due date: '+late.map(function(c){return c.trrn+' on '+c.paymentDate}).join('; ')+'. Interest and damages may apply; confirm under the current EPFO rules. This tool does not calculate them.':'','entries')}
 var seen={},dup=[];ch.forEach(function(c){var t=String(c.trrn||'').trim().toUpperCase();if(!t)return;if(seen[t])dup.push(t);seen[t]=1});
 if(ch.length)add('Challan entries included for this month',dup.length?'Difference':(ch.length>1?'Review':'Matched'),ch.length,ch.length-dup.length,dup.length?'High':'Low',dup.length?'The same TRRN is entered more than once: '+dup.join(', ')+'. Delete the duplicate entry.':(ch.length>1?'More than one challan is registered for this month and their amounts are added together. Confirm that each is genuine.':''),'entries');
 var fl=(x.filings||[]).filter(function(f){return f.wageMonth===ym&&f.kind==='Monthly ECR'}),last=fl[fl.length-1];
 if(!x.hasRows)add('Employees in payroll against rows in the ECR file generated here','Not available','-','-','','');
 else if(!last)add('Employees in payroll against rows in the ECR file generated here','Not available',sm.employees,'-','','No monthly ECR file has been generated here for this wage month.','rows');
 else add('Employees in payroll against rows in the ECR file generated here',+last.rows===sm.employees?'Matched':'Difference',sm.employees,+last.rows,'High',+last.rows===sm.employees?'':'The payroll now has a different number of rows from the file generated on '+String(last.at||'').slice(0,10)+'. Generate the file again if the payroll was edited.','rows');
 var diffs=checks.filter(function(c){return c.result==='Difference'}).length,rev=checks.filter(function(c){return c.result==='Review'}).length,na=checks.filter(function(c){return c.result==='Not available'}).length;
 var unpaid=ch.some(function(c){return c.status!=='paid'&&c.status!=='reconciled'});var outcome=diffs?'Not reconciled':(unpaid?'Payment pending':(na||!ch.length?'Incomplete':(rev?'Reconciled with points to review':'Reconciled')));
 return {wageMonth:ym,checks:checks,challans:ch,excluded:all.length-ch.length,summary:sm,differences:diffs,review:rev,outcome:outcome,paidAll:!!ch.length&&ch.every(function(c){return c.status==='paid'||c.status==='reconciled'})};
}
/* ---------- Reports ---------- */
function monthlySummary(rows){
 var t={employees:rows.length,pfWages:0,employeePF:0,eps:0,employerEPF:0,pensionWages:0,edliWages:0};
 rows.forEach(function(r){t.pfWages+=toNum(r.pf)||0;t.pensionWages+=r.ageAbove58?0:(toNum(r.pension)||0);t.edliWages+=toNum(r.edli)||0;t.employeePF+=toNum(r.employeePF)||0;t.eps+=toNum(r.eps)||0;t.employerEPF+=toNum(r.employerEPF)||0});
 t.total=t.employeePF+t.eps+t.employerEPF;return t;
}
function ceilingImpact(rows,y,m){var c=R.ceilingForMonth(y,m).endCeiling;return rows.map(function(r,i){var g=toNum(r.gross)||0,pf=toNum(r.pf)||0;return {row:r._row||i+2,uan:r.uan,name:r.name,actualWages:g,pfWages:pf,ceiling:c,contributionWages:Math.min(pf,c),aboveCeiling:pf>c,excess:Math.max(0,pf-c)}})}
function zeroContribution(rows){return rows.filter(function(r){return (toNum(r.employeePF)||0)===0||(toNum(r.ncp)||0)>0}).map(function(r,i){return {row:r._row||i+2,uan:r.uan,name:r.name,ncp:toNum(r.ncp)||0,employeePF:toNum(r.employeePF)||0,reason:(toNum(r.employeePF)||0)===0?'Zero contribution':'NCP/LOP days'}})}
function epsReport(rows){return rows.map(function(r,i){return {row:r._row||i+2,uan:r.uan,name:r.name,age58:!!r.ageAbove58,eps:toNum(r.eps)||0,note:r.ageAbove58?'EPS nil (above 58 ticked)':((toNum(r.pension)||0)===0?'No pension wages':'EPS applies')}})}
function outstanding(challans,today){return challans.map(function(c){var v=challanStatusView(c,today);return Object.assign({},c,{total:challanTotal(c),due:v.due,overdue:v.overdue,note:v.note})}).filter(function(c){return EVIDENCE_STATES.indexOf(c.status)<0&&c.status!=='reconciled'})}
function csv(rows,cols){function q(v){v=v==null?'':String(v);if(/^[=+\-@]/.test(v))v="'"+v;return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}return [cols.join(',')].concat(rows.map(function(r){return cols.map(function(c){return q(r[c])}).join(',')})).join('\r\n')}
/* ---------- Compliance calendar ---------- */
function calendar(startYM,months,challans,filings,today,marks){
 var out=[],y=+startYM.slice(0,4),m=+startYM.slice(5);
 for(var i=0;i<months;i++){var ym=y+'-'+pad2(m),due=dueDate(y,m);
  var mk=marks&&marks[ym];
  if(mk&&mk.state==='ignored'){out.push({wageMonth:ym,due:due,ecr:'Ignored',payment:'Ignored',overdue:false,ignored:true,source:'Manual',mark:mk,note:'Ignored by the user: '+(mk.reason||'')});m++;if(m>12){m=1;y++}continue}
  if(mk&&mk.state==='filed'){out.push({wageMonth:ym,due:due,ecr:'ECR generated',payment:'Paid (TRRN '+mk.trrn+')',overdue:false,marked:true,source:'Manual',mark:mk,note:'Marked as filed by the user with TRRN '+mk.trrn});m++;if(m>12){m=1;y++}continue}
  var filed=(filings||[]).some(function(f){return f.wageMonth===ym&&f.kind==='Monthly ECR'});
  var ch=(challans||[]).filter(function(c){return c.wageMonth===ym});
  var pd=ch.filter(function(c){return c.status==='paid'||c.status==='reconciled'});
  if(pd.length){var lead=pd[pd.length-1],tr=pd.map(function(c){return c.trrn}).filter(Boolean).join(', ');out.push({wageMonth:ym,due:due,ecr:'ECR generated',payment:'Paid (TRRN '+(tr||'not entered')+(lead.paymentDate?', '+lead.paymentDate:'')+')',overdue:false,auto:true,source:'Automatic, from the paid challan',note:'Completed automatically from the challan marked '+lead.status+'. Use Change to record it differently.'});m++;if(m>12){m=1;y++}continue}
  var paid=ch.some(function(c){return EVIDENCE_STATES.indexOf(c.status)>=0||c.status==='reconciled'});
  out.push({wageMonth:ym,due:due,ecr:filed?'ECR generated':'ECR pending',payment:paid?'Paid (evidence on record)':'Payment pending',overdue:(!filed||!paid)&&today>due,source:'',note:'Due date: 15th of the following month (verify against current EPFO notification)'});
  m++;if(m>12){m=1;y++}}
 return out;
}
var MARK_REASONS=['No employees or no contribution in this month','Filed before this tool was used','Not required for this establishment','Other (explain in the note)'];
/* validates a month mark entered by the user: filed (with TRRN) or ignored (with a reason) */
function validateMark(x,todayIso){var is=[];function er(f,c,m){is.push({type:'Error',field:f,code:c,message:'['+c+'] '+m})}
 if(!x||(x.state!=='filed'&&x.state!=='ignored')){er('Choice','MON-E501','Choose Filed with TRRN or Ignore this month.');return is}
 if(x.state==='filed'){var t=String(x.trrn||'').trim();if(!/^[A-Za-z0-9]{5,30}$/.test(t))er('TRRN','MON-E502','Enter the TRRN of the challan: 5 to 30 letters or digits, no spaces.');
  var pd=String(x.paidOn||'').trim();if(pd){var dm=parseDMY(pd),d=dm?dm.getFullYear()+'-'+pad2(dm.getMonth()+1)+'-'+pad2(dm.getDate()):(/^\d{4}-\d{2}-\d{2}$/.test(pd)?pd:'');if(!d)er('Date of payment','MON-E503','Date of payment must be a real date (DD/MM/YYYY).');else if(todayIso&&d>todayIso)er('Date of payment','MON-E504','Date of payment is in the future.')}}
 else{if(MARK_REASONS.indexOf(String(x.reason||''))<0)er('Reason','MON-E505','Choose the reason for ignoring this month.');if(/^Other/.test(String(x.reason||''))&&!String(x.note||'').trim())er('Note','MON-E506','Explain in the note why this month is ignored.')}
 return is}
var api={MARK_REASONS:MARK_REASONS,validateMark:validateMark,ARREAR_REASONS:ARREAR_REASONS,arrearPeriod:arrearPeriod,validateArrear:validateArrear,buildArrear:buildArrear,EXIT_CODES:EXIT_CODES,parseDMY:parseDMY,validateExits:validateExits,buildExit:buildExit,CH_STATUS:CH_STATUS,challanTotal:challanTotal,dueDate:dueDate,validateChallan:validateChallan,challanStatusView:challanStatusView,reconcile:reconcile,reconcileMonth:reconcileMonth,monthlySummary:monthlySummary,ceilingImpact:ceilingImpact,zeroContribution:zeroContribution,epsReport:epsReport,outstanding:outstanding,csv:csv,calendar:calendar};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.TPFMods=api;
})(typeof window!=='undefined'?window:globalThis);
