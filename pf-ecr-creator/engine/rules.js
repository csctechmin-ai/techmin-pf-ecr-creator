/* Techmin PF Compliance Manager - rule engine (pure functions, browser + Node). */
(function(root){
'use strict';
var PARAMS=[
 {key:'wage_ceiling',value:15000,from:'1900-01-01',to:'2026-09-16',status:'Confirmed'},
 {key:'wage_ceiling',value:25000,from:'2026-09-17',to:null,status:'Confirmed'},
 {key:'employee_pf_rate',value:0.12,from:'1900-01-01',to:null,status:'Confirmed'},
 {key:'eps_rate',value:0.0833,from:'1900-01-01',to:null,status:'Confirmed'},
 /* G.S.R. 890(E), 15 Oct 2026, retrospective from 17 Sep 2026: Government EPS share 1.16% of wages up to Rs 15,000 (never on 25,000) */
 {key:'govt_eps_ceiling',value:15000,from:'1900-01-01',to:null,status:'Operationally confirmed'},
 {key:'govt_eps_rate_bp',value:116,from:'1900-01-01',to:null,status:'Operationally confirmed'},
 /* Working rates from the Techmin rate note of 11 Dec 2026: to be confirmed against the notification; never part of the ECR file */
 {key:'edli_rate_bp',value:50,from:'1900-01-01',to:null,status:'Working rate'},
 {key:'epf_admin_rate_bp',value:50,from:'1900-01-01',to:null,status:'Working rate'}
];
var RULE_SET_VERSION='2026-12-12.1';
function iso(d){return typeof d==='string'?d:d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function param(key,date){var s=iso(date),hit=null;PARAMS.forEach(function(p){if(p.key===key&&p.from<=s&&(!p.to||s<=p.to))hit=p});if(!hit)throw new Error('No rule for '+key+' on '+s);return hit}
/* decimal-safe: integer arithmetic in paise-like scaled units, half-up */
function roundHalfUp(n,den){/* n/den rounded half up, integers */return Math.floor((2*n+den)/(2*den))}
function pct(amount,numerator,denominator){return roundHalfUp(amount*numerator,denominator)}
function daysInMonth(y,m){return new Date(y,m,0).getDate()}
/* Wage month ceiling. Returns {ceiling, transition, parts:[{from,to,days,ceiling}]} */
function ceilingForMonth(y,m){
 var first=y+'-'+String(m).padStart(2,'0')+'-01',last=y+'-'+String(m).padStart(2,'0')+'-'+String(daysInMonth(y,m)).padStart(2,'0');
 var a=param('wage_ceiling',first),b=param('wage_ceiling',last);
 var tr=a.value!==b.value;
 return {ceiling:b.value,transition:tr,startCeiling:a.value,endCeiling:b.value,
  warning:tr?'ECR-W207 transition month: ceiling changes inside this month. Automatic split is Pending Legal Verification.':null};
}
/* Wage component classification and 50% test */
var KINDS={basic:'wages',da:'wages',retaining:'wages',hra:'excluded',conveyance:'excluded',overtime:'excluded',bonus:'excluded',commission:'excluded',special:'allowance',other:'allowance'};
function classify(kind){return KINDS[kind]||'allowance'}
/* components: [{kind, amount}] whole rupees. Returns pfWages before ceiling and add-back.
   Rule: if excluded components total more than 50% of total remuneration, the excess over 50% is added back to wages. */
function pfWages(components){
 var total=0,wages=0,excl=0;
 components.forEach(function(c){var a=Math.round(c.amount);total+=a;var k=classify(c.kind);if(k==='wages'||k==='allowance')wages+=a;else excl+=a});
 var half=Math.floor(total/2),addBack=0;
 if(excl>half){addBack=excl-half}
 return {total:total,wages:wages+addBack,excluded:excl,addBack:addBack,fiftyPercentApplied:addBack>0};
}
/* One member's monthly contribution. in: {pfWages, epsWages, edliWages, age58, y, m, optAboveCeiling}
   Never silently caps: wages above ceiling are capped for EPS/EDLI and flagged for EPF. */
function contribution(i){
 var c=ceilingForMonth(i.y,i.m).ceiling,flags=[];
 var epfWages=i.pfWages;
 if(epfWages>c){flags.push('EPF wages exceed ceiling '+c+': contribution on ceiling unless the member has a higher-wage option (verify)');}
 var base=Math.min(epfWages,c);
 var emp=pct(base,12,100);
 var epsBase=Math.min(i.epsWages==null?epfWages:i.epsWages,c);
 var eps=i.age58?0:pct(epsBase,833,10000);
 var er=emp-eps;
 var edliBase=Math.min(i.edliWages==null?epfWages:i.edliWages,c);
 return {ceiling:c,epfBase:base,employeePF:emp,eps:eps,employerEPF:er,edliBase:edliBase,flags:flags};
}
/* Central Government EPS share (G.S.R. 890(E)). Own ledger: never part of employee or employer contribution. */
function govtEps(i){
 var key=i.y*100+i.m;
 if(key<202609)return {base:0,amount:null,ceiling:15000,applicable:false,reason:'before 17 September 2026'};
 if(key===202609)return {base:0,amount:null,ceiling:15000,applicable:false,pending:true,reason:'September 2026 transition treatment not verified'};
 if(i.notEps)return {base:0,amount:null,ceiling:15000,applicable:false,reason:'member is not an EPS member'};
 if(i.age58)return {base:0,amount:0,applicable:true,ceiling:param('govt_eps_ceiling',i.y+'-'+String(i.m).padStart(2,'0')+'-28').value};
 var ceil=param('govt_eps_ceiling',i.y+'-'+String(i.m).padStart(2,'0')+'-28').value,bp=param('govt_eps_rate_bp',i.y+'-'+String(i.m).padStart(2,'0')+'-28').value;
 var w=i.epsWages==null?i.pfWages:i.epsWages,base=Math.max(0,Math.min(w,ceil));
 return {base:base,amount:pct(base,bp,10000),ceiling:ceil,applicable:true};
}
/* Snapshot of the rules in force for a wage month; stored when a month is locked so it is never silently recalculated. */
function snapshot(y,m){var c=ceilingForMonth(y,m);return {ruleSet:RULE_SET_VERSION,wageMonth:y+'-'+String(m).padStart(2,'0'),ceiling:c.endCeiling,startCeiling:c.startCeiling,transition:c.transition,govtEpsCeiling:param('govt_eps_ceiling',y+'-'+String(m).padStart(2,'0')+'-28').value,govtEpsRateBp:116}}
var api={govtEps:govtEps,snapshot:snapshot,RULE_SET_VERSION:RULE_SET_VERSION,param:param,roundHalfUp:roundHalfUp,pct:pct,ceilingForMonth:ceilingForMonth,classify:classify,pfWages:pfWages,contribution:contribution,PARAMS:PARAMS};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.TPFRules=api;
})(typeof window!=='undefined'?window:globalThis);
