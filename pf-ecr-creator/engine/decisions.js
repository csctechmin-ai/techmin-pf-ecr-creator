/* Decision layer: separate rules, controlled states, working papers, overrides. Pure, browser + Node. */
(function(root){
'use strict';
var R=(typeof require!=='undefined'&&typeof module!=='undefined')?require('./rules.js'):root.TPFRules;
var STATE={CONFIRMED:'confirmed',OPERATIONAL:'operationally_confirmed',PENDING_LEGAL:'pending_legal',PENDING_PORTAL:'pending_portal',MANUAL:'manual_review'};
function canAutomate(s){return s===STATE.CONFIRMED||s===STATE.OPERATIONAL}
/* September 2026 two-segment working paper. Proration by calendar days is the product's working assumption (pending_portal). */
function septemberWorking(i){
 var y=i.y,m=i.m,dim=new Date(y,m,0).getDate();
 var segs=[],cut=17;
 var spec=[{from:1,to:16,ceil:15000},{from:17,to:dim,ceil:25000}];
 spec.forEach(function(s){
  if(!(y===2026&&m===9)){return}
  var days=s.to-s.from+1,wages=R.roundHalfUp(i.pfWages*days,dim),base=Math.min(wages,Math.round(s.ceil*days/dim));
  var emp=R.pct(base,12,100),eps=i.age58?0:R.pct(base,833,10000);
  segs.push({from:y+'-09-'+String(s.from).padStart(2,'0'),to:y+'-09-'+String(s.to).padStart(2,'0'),days:days,wages:wages,ceiling:s.ceil,base:base,employeePF:emp,eps:eps,employerEPF:emp-eps});
 });
 if(!segs.length)return null;
 var tot={employeePF:0,eps:0,employerEPF:0};segs.forEach(function(s){tot.employeePF+=s.employeePF;tot.eps+=s.eps;tot.employerEPF+=s.employerEPF});
 return {rule:'EPF-TRANS-SEP26',state:STATE.PENDING_PORTAL,segments:segs,total:tot,autoExport:false,warning:'ECR-W207 retained: confirm EPFO ECR handling before using these figures'};
}
/* Existing member above ceiling: store actual wages and standard wages separately; never deactivate. */
function aboveCeiling(i){
 var c=R.ceilingForMonth(i.y,i.m).ceiling,actual=i.actualWages,std=Math.min(actual,c);
 return {rule:'EPF-OVER25K',actualWages:actual,standardWages:std,ceiling:c,aboveCeiling:actual>c,membershipRetained:true,
  voluntary:{allowed:'requires authorisation',amount:i.voluntary||0,separateItem:true},
  epsFollowsEpf:false,state:actual>c?STATE.MANUAL:STATE.CONFIRMED,
  note:actual>c?'Higher-wage treatment needs membership history and option/approval evidence':null};
}
/* EPS eligibility decision per Note section 6. */
function epsEligibility(i){
 var c=R.ceilingForMonth(i.y,i.m).ceiling;
 if(i.existingEpsMember)return {rule:'EPS-CONT-2026',decision:'continue',state:STATE.OPERATIONAL,reason:'Existing EPS member; not terminated solely because wages exceed ceiling'};
 if(i.existingEpfNotEps)return {rule:'EPS-ENTRY-2026',decision:'review',state:STATE.MANUAL,reason:'Transition review required under EPFO instructions'};
 if(i.newJoiner){return i.wagesAtEntry<=c?{rule:'EPS-ENTRY-2026',decision:'assess',state:STATE.MANUAL,reason:'Wages at entry within ceiling; assess para 7(1)(i) and other conditions'}:{rule:'EPS-ENTRY-2026',decision:'do_not_enrol',state:STATE.MANUAL,reason:'Wages above ceiling at entry; do not auto-enrol; flag any other route for review'};}
 return {rule:'EPS-ENTRY-2026',decision:'review',state:STATE.MANUAL,reason:'Membership facts missing'};
}
/* Separate ledger items. EDLI/admin stay pending: never derived from EPF. */
function ledger(i){
 var c=R.contribution(i);
 return {
  employeePF:{value:c.employeePF,rule:'EPF-CEIL-2026',state:STATE.CONFIRMED},
  employerEPF:{value:c.employerEPF,rule:'EPF-CEIL-2026',state:STATE.CONFIRMED},
  employerEPS:{value:c.eps,rule:'EPF-CEIL-2026',state:STATE.CONFIRMED},
  centralGovtEPS:{value:null,illustrative:i.age58?0:R.pct(c.epsBase||Math.min(i.pfWages,c.ceiling),116,10000),rule:'EPS-GOV-116',state:STATE.PENDING_LEGAL,note:'Separate Government ledger; not an employee or employer charge'},
  edliContribution:{value:null,base:c.edliBase,rule:'EDLI-RATE-2026',state:STATE.PENDING_LEGAL},
  epfAdmin:{value:null,rule:'EPF-ADMIN-2026',state:STATE.PENDING_LEGAL},
  edliAdmin:{value:null,rule:'EDLI-ADMIN-2026',state:STATE.PENDING_LEGAL}
 };
}
/* Transparent working paper for one member-month. */
function workingPaper(i){
 var comp=i.components?R.pfWages(i.components):null,wages=comp?comp.wages:i.pfWages;
 var inp=Object.assign({},i,{pfWages:wages});
 var l=ledger(inp),unresolved=[];
 Object.keys(l).forEach(function(k){if(!canAutomate(l[k].state))unresolved.push({item:k,rule:l[k].rule,state:l[k].state})});
 var sep=septemberWorking(inp);if(sep)unresolved.push({item:'september_split',rule:sep.rule,state:sep.state});
 return {period:i.y+'-'+String(i.m).padStart(2,'0'),actualWages:i.actualWages==null?wages:i.actualWages,components:comp,statutoryWages:wages,ceiling:R.ceilingForMonth(i.y,i.m),ledger:l,september:sep,aboveCeiling:i.actualWages!=null?aboveCeiling({y:i.y,m:i.m,actualWages:i.actualWages,voluntary:i.voluntary}):null,eps:i.epsFacts?epsEligibility(Object.assign({y:i.y,m:i.m},i.epsFacts)):null,unresolved:unresolved};
}
/* Override record: reason mandatory, never changes the shared rule. */
function makeOverride(o){
 ['user','establishment','wageMonth','employee','field','oldValue','newValue','reason'].forEach(function(k){if(o[k]===undefined||o[k]===''||o[k]===null)throw new Error('Override requires '+k)});
 return {user:o.user,at:o.at||new Date().toISOString(),establishment:o.establishment,wageMonth:o.wageMonth,employee:o.employee,field:o.field,oldValue:o.oldValue,newValue:o.newValue,reason:o.reason,evidence:o.evidence||'',scope:'this record only'};
}
var api={STATE:STATE,canAutomate:canAutomate,septemberWorking:septemberWorking,aboveCeiling:aboveCeiling,epsEligibility:epsEligibility,ledger:ledger,workingPaper:workingPaper,makeOverride:makeOverride};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.TPFDecisions=api;
})(typeof window!=='undefined'?window:globalThis);
