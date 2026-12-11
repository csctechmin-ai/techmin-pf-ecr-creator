/* Decision layer: separate rules, controlled states, working papers, overrides. Pure, browser + Node. */
(function(root){
'use strict';
var R=(typeof require!=='undefined'&&typeof module!=='undefined')?require('./rules.js'):root.TPFRules;
var STATE={CONFIRMED:'confirmed',OPERATIONAL:'operationally_confirmed',PENDING_LEGAL:'pending_legal',PENDING_PORTAL:'pending_portal',MANUAL:'manual_review',WORKING:'working_rate'};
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
  segs.push({edliBase:base,from:y+'-09-'+String(s.from).padStart(2,'0'),to:y+'-09-'+String(s.to).padStart(2,'0'),days:days,wages:wages,ceiling:s.ceil,base:base,employeePF:emp,eps:eps,employerEPF:emp-eps});
 });
 if(!segs.length)return null;
 var tot={employeePF:0,eps:0,employerEPF:0};segs.forEach(function(s){tot.employeePF+=s.employeePF;tot.eps+=s.eps;tot.employerEPF+=s.employerEPF});
 return {rule:'EPF-TRANS-SEP26',state:STATE.PENDING_PORTAL,segments:segs,total:tot,centralGovtEPS:null,centralGovtEpsNote:'September 2026 treatment (17-30 Sep) is not verified: not calculated, not prorated, not assumed',consolidatedEcr:true,autoExport:false,warning:'ECR-W207 retained: confirm EPFO ECR handling before using these figures'};
}
/* Existing member above ceiling: store actual wages and standard wages separately; never deactivate. */
function aboveCeiling(i){
 var c=R.ceilingForMonth(i.y,i.m).ceiling,actual=i.actualWages,std=Math.min(actual,c);
 return {rule:'EPF-OVER25K',actualWages:actual,standardWages:std,ceiling:c,aboveCeiling:actual>c,membershipRetained:true,
  voluntary:{allowed:'requires authorisation',amount:i.voluntary||0,separateItem:true},
  epsFollowsEpf:false,state:actual>c?STATE.MANUAL:STATE.CONFIRMED,
  note:actual>c?'Higher-wage treatment needs membership history and option/approval evidence':null};
}
/* EPS eligibility. G.S.R. 847(E) (effective 17 Sep 2026) para 7(1)(iii); existing EPS members continue (EPS-CONT-2026).
   Facts: existingEpsMember, existingEpfNotEps + wagesOnNotificationDate, newJoiner + wagesAtEntry, excludedEmployee, priorEpsMembership (true/false/undefined), age58. */
function epsEligibility(i){
 var c=R.ceilingForMonth(i.y,i.m).ceiling;
 if(i.existingEpsMember)return {rule:'EPS-CONT-2026',decision:'continue',state:STATE.OPERATIONAL,reason:'Existing EPS member; not terminated solely because wages exceed ceiling'};
 if(i.existingEpfNotEps){
  var w=i.wagesOnNotificationDate;
  if(w==null)return {rule:'EPS-ENTRY-2026',decision:'review',state:STATE.MANUAL,reason:'Wages on the notification date (17 Sep 2026) are needed for the para 7(1)(iii) transition'};
  if(w<=25000)return {rule:'EPS-ENTRY-2026',decision:'eligible_transition',state:STATE.OPERATIONAL,reason:'Existing EPF member not in EPS; wages on 17 Sep 2026 at or below the revised ceiling (G.S.R. 847(E) para 7(1)(iii))'};
  return {rule:'EPS-ENTRY-2026',decision:'not_extended',state:STATE.MANUAL,reason:'Wages on 17 Sep 2026 exceeded 25,000: the transition provision is not extended automatically; evidence or authorised override needed'};
 }
 if(i.newJoiner){
  if(i.excludedEmployee)return {rule:'EPS-ENTRY-2026',decision:'do_not_enrol',state:STATE.MANUAL,reason:'Excluded-employee provision applies; do not enrol'};
  if(i.priorEpsMembership===undefined||i.priorEpsMembership===null)return {rule:'EPS-ENTRY-2026',decision:'review',state:STATE.MANUAL,reason:'Prior EPS/EPF membership check (UAN history) not done'};
  if(i.priorEpsMembership)return {rule:'EPS-ENTRY-2026',decision:'review',state:STATE.MANUAL,reason:'Prior EPS membership found: continuity or exit history must be checked before enrolment'};
  return i.wagesAtEntry<=c?{rule:'EPS-ENTRY-2026',decision:'assess',state:STATE.MANUAL,reason:'Wages at entry within ceiling; no exclusion, no prior membership; assess para 7(1) and other conditions'}:{rule:'EPS-ENTRY-2026',decision:'do_not_enrol',state:STATE.MANUAL,reason:'Wages above ceiling at entry; do not auto-enrol; flag any other route for review'};
 }
 return {rule:'EPS-ENTRY-2026',decision:'review',state:STATE.MANUAL,reason:'Membership facts missing'};
}
/* Separate ledger items. EDLI/admin stay pending: never derived from EPF. */
function ledger(i){
 var c=R.contribution(i),ym=i.y+'-'+String(i.m).padStart(2,'0'),edliOn=true,gv=R.govtEps({y:i.y,m:i.m,pfWages:i.pfWages,epsWages:i.epsWages,age58:i.age58,notEps:i.notEps});
 return {
  employeePF:{value:c.employeePF,rule:'EPF-CEIL-2026',state:STATE.CONFIRMED},
  employerEPF:{value:c.employerEPF,rule:'EPF-CEIL-2026',state:STATE.CONFIRMED},
  employerEPS:{value:c.eps,rule:'EPF-CEIL-2026',state:STATE.CONFIRMED},
  centralGovtEPS:{value:gv.amount,base:gv.base,ceiling:gv.ceiling,rule:gv.pending?'EPS-GOV-SEP26':'EPS-GOV-116',state:gv.pending?STATE.PENDING_LEGAL:(gv.applicable?STATE.OPERATIONAL:STATE.CONFIRMED),informationOnly:true,excludedFromEcrTotals:true,note:gv.applicable?'Central Government EPS support: not employer payable; not deducted from the employee; not part of ECR or challan totals; not a separately identifiable member passbook credit. Arithmetic is illustrative.':(gv.reason||'')},
  edliBase:{value:c.edliBase,rule:'EDLI-BASE-2026',state:STATE.OPERATIONAL,note:'Wage base per G.S.R. 526(E) para 5(1); Gazette paragraph text to be read by reviewer'},
  edliContribution:{value:edliOn?R.pct(c.edliBase,R.param('edli_rate_bp',ym+'-28').value,10000):null,base:c.edliBase,rate:'0.50% working rate',rule:'EDLI-RATE-2026',state:STATE.WORKING,note:'Employer item. Working rate pending confirmation against the notification; not part of the ECR file'},
  epfAdmin:{value:edliOn?R.pct(c.epfBase,R.param('epf_admin_rate_bp',ym+'-28').value,10000):null,base:c.epfBase,rate:'0.50% working rate',rule:'EPF-ADMIN-2026',state:STATE.WORKING,note:'Employer item. Minimum charge, establishment conditions and rounding to be verified; not part of the ECR file'},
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
/* Rule-change impact report: what changes for a set of members in one wage month versus the previous rule set (no Government share, EDLI base undefined). */
function impactReport(members,y,m){
 var out={ruleSet:R.RULE_SET_VERSION,wageMonth:y+'-'+String(m).padStart(2,'0'),members:members.length,govtEpsTotal:0,govtEpsMax:0,above15kButCappedForGovt:0,employeeEmployerContributionChange:0,edliBaseTotal:0,newlyEligibleEps:0,notExtended:0,pendingItems:['EDLI rate','EDLI administrative charge','EPF administrative charge','ECR-W207 portal validation'],lockedMonthsRecalculated:0};
 members.forEach(function(x){var l=ledger({pfWages:x.pfWages,epsWages:x.epsWages,age58:x.age58,y:y,m:m});var gvv=l.centralGovtEPS.value||0;out.govtEpsTotal+=gvv;if(gvv>out.govtEpsMax)out.govtEpsMax=gvv;if(x.pfWages>15000)out.above15kButCappedForGovt++;out.edliBaseTotal+=l.edliBase.value;
  if(x.epsFacts){var d=epsEligibility(Object.assign({y:y,m:m},x.epsFacts)).decision;if(d==='eligible_transition')out.newlyEligibleEps++;if(d==='not_extended')out.notExtended++}});
 return out;
}
var api={impactReport:impactReport,STATE:STATE,canAutomate:canAutomate,septemberWorking:septemberWorking,aboveCeiling:aboveCeiling,epsEligibility:epsEligibility,ledger:ledger,workingPaper:workingPaper,makeOverride:makeOverride};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.TPFDecisions=api;
})(typeof window!=='undefined'?window:globalThis);
