/* Application shell: left menu, top bar and the Home page shown after sign-in. Presentation only; all data and rules stay in the tool. */
(function(){
'use strict';
var $=function(id){return document.getElementById(id)};
function e(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]})}
/* ---------- establishment selection: nothing establishment-level is shown until one is chosen ---------- */
var SELK='tpf.sel'+(function(){try{var q=window.TGOWNER?window.TGOWNER():'';return q?'.'+q:''}catch(x){return ''}})();
function curId(){try{return TWS.current()}catch(x){return 'cur'}}
window.TPFSel={get:function(){var v=null;try{v=sessionStorage.getItem(SELK)}catch(x){}return v&&v===curId()?v:null},
 set:function(id){try{sessionStorage.setItem(SELK,id||curId())}catch(x){}try{document.dispatchEvent(new Event('tpf-sel'))}catch(x){}},
 clear:function(){try{sessionStorage.removeItem(SELK)}catch(x){}try{document.dispatchEvent(new Event('tpf-sel'))}catch(x){}}};
function selId(){return window.TPFSel.get()}
function navHtml(){var h='';(selId()?MENU_SEL:MENU_PRE).forEach(function(g){if(g[0]){h+='<div class="sn-group">'+e(g[0]==='Establishment'&&establishment&&establishment.name?establishment.name:g[0])+'</div>'}g[1].forEach(function(i){h+='<button type="button" class="sn-item" data-go="'+i[0]+'">'+ic(i[0]==='estchg'?'est':i[0])+'<span>'+e(i[1])+'</span></button>'})});return h}
var P={
 home:'<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
 est:'<path d="M4 21V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v16M14 9h5a1 1 0 0 1 1 1v11M8 8h2M8 12h2M8 16h2M3 21h18"/>',
 create:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h6"/>',
 arr:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/>',
 emp:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM20 8v6M23 11h-6"/>',
 exit:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM17 11h6"/>',
 chl:'<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2zM9 8h6M9 12h6"/>',
 rep:'<path d="M4 20V10M10 20V4M16 20v-7M2 20h20"/>',
 cal:'<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>',
 sub:'<path d="M3 6h18v12H3zM3 10h18M7 15h3"/>',bill:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>',
 data:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
 audit:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 rel:'<path d="M4 5a1 1 0 0 1 1-1h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 5a1 1 0 0 0-1-1h-6"/><path d="M20 5v12h-7"/>',
 err:'<path d="M12 3l10 18H2zM12 10v5M12 18h.01"/>',
 disc:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
 chev:'<path d="M6 9l6 6 6-6"/>',check:'<path d="M5 12l5 5 9-10"/>',support:'<path d="M4 13v-1a8 8 0 0 1 16 0v1"/><rect x="3" y="13" width="4" height="6" rx="1.5"/><rect x="17" y="13" width="4" height="6" rx="1.5"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01"/>',
 theme:'<path d="M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z"/>'
};
function ic(n,c){return '<svg class="ic'+(c?' '+c:'')+'" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(P[n]||'')+'</svg>'}
var MENU_ACCOUNT=[['Account',[['sub','Subscription'],['bill','Billing'],['data','Data and backup'],['audit','Audit log']]],
 ['Help',[['rel','Release notes and guide'],['tour','Take the tour'],['support','Support'],['err','Error codes'],['disc','Disclaimer']]]];
var MENU_PRE=[[null,[['home','Home'],['est','Establishments']]]].concat(MENU_ACCOUNT);
var MENU_SEL=[[null,[['home','Establishment home']]],['Establishment',[['emp','Employee Master'],['create','Monthly ECR'],['arr','Arrear ECR'],['chl','Challans'],['rep','Reconcile and reports'],['cal','Calendar'],['estchg','Log out of this establishment']]]].concat(MENU_ACCOUNT);
var GATED=['emp','create','arr','exit','chl','rep','cal'];
var MENU=MENU_SEL;
var TITLE={exit:'Exit ECR',est:'Establishments',estchg:'Log out'};[MENU_PRE,MENU_SEL].forEach(function(M0){M0.forEach(function(g){g[1].forEach(function(i){if(!TITLE[i[0]]||i[0]==='home')TITLE[i[0]]=i[1]})})});TITLE.home='Home';
var MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
var MS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function dmy(s){var m=String(s||'').match(/^(\d{4})-(\d{2})-(\d{2})/);return m?(+m[3])+' '+MS[+m[2]-1]+' '+m[1]:''}
function ymLabel(ym){var m=String(ym||'').match(/^(\d{4})-(\d{2})/);return m?MON[+m[2]-1]+' '+m[1]:''}
function G(){return window.TGATE||null}
function acct(){try{var g=G();return (g&&g.account&&g.account())||null}catch(x){return null}}

/* ---------- build the frame ---------- */
document.body.classList.add('shell');
var logo=document.querySelector('img.logo'),logoSrc=logo?logo.getAttribute('src'):'';
var side=document.createElement('aside');side.id='sidenav';side.className='noprint';side.setAttribute('aria-label','Main menu');
var h='<div class="sn-brand"><span class="sn-logo"><img src="'+e(logoSrc)+'" alt="Techmin HR Solutions"></span><span class="sn-name"><b>PF ECR File Creator</b></span></div><nav class="sn-menu" id="snMenu">';
h+=navHtml();
h+='</nav><div class="sn-foot" id="snFoot"></div>';
side.innerHTML=h;
var scrim=document.createElement('div');scrim.id='snScrim';scrim.className='noprint';
var top=document.createElement('header');top.id='topbar';top.className='noprint';
top.innerHTML='<button type="button" class="tb-ico tb-burger" id="tbBurger" aria-label="Open menu" aria-controls="sidenav" aria-expanded="false">'+ic('menu')+'</button>'+
 '<div class="tb-title"><small>PF ECR File Creator</small><span id="tbEst" class="tb-est" hidden></span><div class="tb-h" role="heading" aria-level="2" id="tbTitle">Home</div></div><div class="tb-right" id="tbRight">'+
 '<div class="tb-menu" id="tbNewWrap"><button type="button" class="tb-new" id="tbNew" aria-haspopup="menu" aria-expanded="false">'+ic('plus')+'<span>New</span></button><div class="tb-pop" id="tbNewPop" role="menu" hidden></div></div>'+
 '<button type="button" class="tb-ico" id="tbHelp" title="Release notes and guide" aria-label="Release notes and guide">'+ic('help')+'</button>'+
 '<div class="tb-menu" id="tbUserWrap"><button type="button" class="tb-user" id="tbUser" aria-haspopup="menu" aria-expanded="false" aria-label="Account menu"><span class="tb-av" id="tbAv">?</span><span class="tb-un" id="tbUn"></span>'+ic('chev','sm')+'</button><div class="tb-pop right" id="tbUserPop" role="menu" hidden></div></div></div>';
document.body.insertBefore(side,document.body.firstChild);document.body.insertBefore(scrim,side.nextSibling);
var band=document.querySelector('.band');document.body.insertBefore(top,band?band:scrim.nextSibling);
var right=$('tbRight');
/* keep the existing controls and their behaviour: they just move into the top bar */
var sv=$('saveBar');if(sv)right.insertBefore(sv,$('tbNewWrap'));
/* Auto save switch inside the Save menu, kept in step with the one on Data and backup */
(function(){var sp=$('savePanel'),ab=$('autoBox');if(!sp||!ab||$('saveAutoBox'))return;
 var l=document.createElement('label');l.className='sv-auto';l.innerHTML='<input type="checkbox" id="saveAutoBox"> <span><b>Auto save</b><small>Save every change at once</small></span>';
 sp.insertBefore(l,sp.firstChild);var c=$('saveAutoBox');c.checked=ab.checked;
 c.addEventListener('change',function(){try{setAuto(c.checked)}catch(x){ab.checked=c.checked;ab.dispatchEvent(new Event('change'))}});
 ab.addEventListener('change',function(){c.checked=ab.checked});
 try{var _sa=setAuto;setAuto=function(on,q){_sa(on,q);c.checked=!!on;ab.checked=!!on}}catch(x){}
 setInterval(function(){if(c.checked!==ab.checked)c.checked=ab.checked},2000)})();
var fsc=$('fsChip');if(fsc){fsc.classList.add('tb-chip');right.insertBefore(fsc,sv||$('tbNewWrap'))}
var thm=$('themeBtn');
var main=$('view');
var sec=document.createElement('section');sec.className='view';sec.dataset.view='home';sec.id='cm-home';sec.hidden=true;main.insertBefore(sec,main.firstChild);
if(TABNAMES.indexOf('home')<0)TABNAMES.push('home');

/* ---------- menus ---------- */
function closePops(){['tbNewPop','tbUserPop'].forEach(function(i){var p=$(i);if(p&&!p.hidden){p.hidden=true;var b=p.previousElementSibling;if(b)b.setAttribute('aria-expanded','false')}})}
function pop(btnId,popId,build){var b=$(btnId),p=$(popId);b.addEventListener('click',function(ev){ev.stopPropagation();var open=p.hidden;closePops();if(open){build();p.hidden=false;b.setAttribute('aria-expanded','true');var f=p.querySelector('button,a');if(f)f.focus()}});}
document.addEventListener('click',function(ev){if(!ev.target.closest('.tb-menu'))closePops()});
document.addEventListener('keydown',function(ev){if(ev.key==='Escape'){closePops();closeDrawer()}});
pop('tbNew','tbNewPop',function(){
 var it=[['est','New establishment','est'],['create','Monthly ECR','create'],['arr','Arrear ECR','arr'],['emp','Employee Master','emp'],['chl','Challan entry','chl']];
 $('tbNewPop').innerHTML=it.map(function(x){return '<button type="button" role="menuitem" data-go="'+x[0]+'">'+ic(x[2])+'<span>'+x[1]+'</span></button>'}).join('')});
pop('tbUser','tbUserPop',function(){
 var a=acct()||{},st=subLine();
 var p=$('tbUserPop');p.innerHTML='<div class="tb-uh"><b>'+e(a.name||'Signed in')+'</b><small>'+e(a.firm||'')+'</small><small>'+e(a.email||'')+'</small></div><div class="tb-plan">'+st+'</div>'+
  '<button type="button" role="menuitem" data-go="sub">'+ic('sub')+'<span>Subscription</span></button><button type="button" role="menuitem" id="tmTheme">'+ic('theme')+'<span>Switch light or dark theme</span></button><button type="button" role="menuitem" id="tmClear">'+ic('data')+'<span>Remove my data from this browser when I sign out: '+((window.TGATE&&TGATE.clearOnSignOut&&TGATE.clearOnSignOut())?'On':'Off')+'</span></button>'+(window.TPFLegacy&&TPFLegacy.exists()?'<button type="button" role="menuitem" id="tmLegacy">'+ic('data')+'<span>Earlier data in this browser</span></button>':'')+'<button type="button" role="menuitem" id="tmPolicy">'+ic('disc')+'<span>Help and policies</span></button><div class="tb-sep"></div><button type="button" role="menuitem" id="tmOut"><span>Sign out</span></button>';
 var d=$('donateBtn');if(d){var a2=document.createElement('a');a2.className='tb-link';a2.href=d.href;a2.target='_blank';a2.rel='noopener noreferrer';a2.textContent='Support Techmin with a donation';p.insertBefore(a2,$('tmOut').previousElementSibling)}
 $('tmTheme').onclick=function(){closePops();if(thm)thm.click()};
 var tl=$('tmLegacy');if(tl)tl.onclick=function(){closePops();TPFLegacy.open()};$('tmClear').onclick=function(){closePops();var g=G();if(!g||!g.setClearOnSignOut)return;var on=g.clearOnSignOut();if(!on&&!confirm('When you sign out, the saved data for your account is removed from this browser. Download a backup first if you need one. Turn this on?'))return;g.setClearOnSignOut(!on);toast(!on?'On. Your data will be removed from this browser when you sign out.':'Off. Your data stays in this browser after you sign out.')};
 $('tmPolicy').onclick=function(){closePops();var g=G();if(g&&g.docs)g.docs('new')};
 $('tmOut').onclick=function(){closePops();var g=G();if(g&&g.signOut)g.signOut()}});
document.addEventListener('click',function(ev){var b=ev.target.closest('[data-go]');if(!b||!document.body.contains(b))return;ev.preventDefault();closePops();var t=b.dataset.go;showTab(t);if(b.closest('#tbNewPop')&&t==='est'){setTimeout(function(){var n=$('estName');if(n)n.focus()},60)}});
$('tbHelp').onclick=function(){showTab('rel')};
function openDrawer(){side.classList.add('open');scrim.classList.add('on');$('tbBurger').setAttribute('aria-expanded','true')}
function closeDrawer(){side.classList.remove('open');scrim.classList.remove('on');var b=$('tbBurger');if(b)b.setAttribute('aria-expanded','false')}
$('tbBurger').onclick=function(){side.classList.contains('open')?closeDrawer():openDrawer()};scrim.onclick=closeDrawer;

/* ---------- subscription text ---------- */
function SUBS(){try{return window.TPFCM&&window.TPFCM.sub()&&window.TPFCM.sub().state||null}catch(x){return null}}
function dayBefore(s){var m=String(s||'').match(/^(\d{4})-(\d{2})-(\d{2})/);if(!m)return '';var d=new Date(Date.UTC(+m[1],+m[2]-1,+m[3]-1));return d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')+'-'+String(d.getUTCDate()).padStart(2,'0')}
function subLine(){var s=SUBS();if(!s)return 'Checking your plan...';if(s.comp)return '<b>Complimentary plan</b>, all establishments unlocked';var n=(s.ests||[]).length;if(n&&s.paid_count!=null)return '<b>'+s.paid_count+' of '+n+' establishment'+(n===1?'':'s')+' paid</b>'+(s.unpaid_count?', '+s.unpaid_count+' locked':'');if(s.enforced)return '<b>Not active.</b> Subscribe to continue.';return '<b>Free until '+e(dmy(dayBefore(s.enforce_from)))+'</b>, then Rs '+e(String((s.price&&s.price.total)||294).replace('.00',''))+' a month for each establishment, incl. GST'}
function paintFoot(){var f=$('snFoot');if(f)f.innerHTML='<div class="sn-plan"><small>Your plan</small><div>'+subLine()+'</div></div><div class="sn-ver">Version 1.22.0</div>'}

/* ---------- Home ---------- */
function cm(){try{return window.TPFCM.get()}catch(x){return {}}}
function today(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function addM(ym,n){var y=+ym.slice(0,4),m=+ym.slice(5)-1+n;y+=Math.floor(m/12);m=((m%12)+12)%12;return y+'-'+String(m+1).padStart(2,'0')}
function greeting(){var h=new Date().getHours();return h<12?'Good morning':h<17?'Good afternoon':'Good evening'}
function estRows(){var out=[],ps=periodsNow();
 (function(){try{return (typeof twsOn!=='undefined'&&twsOn)?TWS.list():[{id:'cur',name:(establishment&&establishment.name)||'Establishment',current:true}]}catch(x){return []}})().forEach(function(x){var st=null;if(x.current){st={establishment:establishment,month:$('month').value,year:$('year').value,rows:rows,locks:locks,periods:ps}}else{try{st=TWS.stateOf(x.id)}catch(z){}}
  var s=st||{};var est=s.establishment||{};out.push({id:x.id,name:x.name,code:est.code||'',month:s.month,year:s.year,emp:(s.rows||[]).length,locked:Object.keys(s.locks||{}).length,current:!!x.current})});
 return out}
function stepList(ym){
 var c=cm()[(establishment&&establishment.code)||'(no establishment code)']||{filings:[],challans:[]};
 var hasEst=!!(establishment&&establishment.code&&establishment.name);
 var up=rows.length>0,val=up&&validated;
 var filed=(c.filings||[]).some(function(f){return f.kind==='Monthly ECR'&&f.wageMonth===ym});
 var paid=(c.challans||[]).some(function(x){return x.wageMonth===ym});
 return [
  {k:'Add the establishment',d:'Name, EPF code and address of the employer.',done:hasEst,go:'est',btn:'Add establishment'},
  {k:'Upload payroll for '+ymLabel(ym),d:'An Excel or CSV sheet with one row for each employee.',done:up,go:'create',btn:'Upload payroll'},
  {k:'Review and validate',d:'Fix errors and read the warnings before you create the file.',done:val,go:'create',btn:'Review records'},
  {k:'Create the ECR file',d:'Download the draft text file and the contribution summary.',done:filed,go:'create',btn:'Create ECR'},
  {k:'Record the challan payment',d:'Note the TRRN and payment date so the month can be reconciled.',done:paid,go:'chl',btn:'Record payment'}]}

/* ---------- dashboard, blog, rule news, tour ---------- */
var RULENEWS={version:'2026-12-12.1',items:[
 'EDLI and EPF administrative charge rates are shown as working rates until the Central Government notifies them.',
 'Government EPS contribution (Rs 15,000 wage base) is information only and is not part of the ECR file or challan totals.',
 'The wage ceiling follows the 17 September 2026 amendment. Transition months are flagged.']};
function lsKey(k){var a=acct()||{};return 'tpf.'+k+'.'+String(a.email||'anon').toLowerCase()}
function lsGet(k){try{return localStorage.getItem(lsKey(k))}catch(x){return null}}
function lsSet(k,v){try{localStorage.setItem(lsKey(k),v)}catch(x){}}
function newsHtml(){if(lsGet('news')===RULENEWS.version)return '';
 return '<div class="hm-alert info" role="status"><b>Rules updated ('+e(RULENEWS.version)+').</b><ul>'+RULENEWS.items.map(function(i){return '<li>'+e(i)+'</li>'}).join('')+'</ul><button type="button" class="linkbtn" id="hmNews">Got it</button></div>'}
function dashHtml(ests,ym){
 var list=ests.filter(function(x){return x.code});
 if(!list.length)return '';
 var base=ym||(today().slice(0,7)),months=[addM(base,-3),addM(base,-2),addM(base,-1)];
 var tr=list.map(function(x){var c=cm()[x.code]||{filings:[],challans:[]},cal=[];
  try{cal=TPFMods.calendar(months[0],3,c.challans||[],c.filings||[],today(),c.marks)}catch(z){}
  var cells=months.map(function(m){var r=cal.filter(function(q){return q.wageMonth===m})[0];
   if(!r)return '<td>-</td>';var ecr=r.ecr==='ECR generated',pay=/^Paid/.test(r.payment);
   var btn=' <button type="button" class="linkbtn" data-mk="'+e(x.code)+'|'+e(m)+'">'+(r.ignored||r.marked?'Change':'Update')+'</button>';
   if(r.ignored)return '<td><span class="pill" title="'+e(r.mark.reason||'')+'">Ignored</span>'+btn+'<small class="hm-dd">'+e(r.mark.reason||'')+'</small></td>';
   if(r.marked)return '<td><span class="pill good">Filed</span>'+btn+'<small class="hm-dd">TRRN '+e(r.mark.trrn)+(r.mark.paidOn?', paid '+e(r.mark.paidOn):'')+'</small></td>';
   var t=ecr&&pay?'<span class="pill good">Filed</span>':ecr?'<span class="pill warn">ECR done, payment pending</span>':'<span class="pill bad">Not filed</span>';
   return '<td>'+t+(r.overdue&&!(ecr&&pay)?' <span class="pill bad">Overdue</span>':'')+btn+'<small class="hm-dd">Due '+e(dmy(r.due))+'</small></td>'}).join('');
  return '<tr><td>'+e(x.name)+'<small class="hm-dd">'+e(x.code)+'</small></td>'+cells+'</tr>'}).join('');
 return '<section class="hm-card"><div class="hm-ch"><h3>Filing status by establishment</h3><button type="button" class="linkbtn" data-go="cal">Calendar</button></div><div class="tablewrap" tabindex="0" role="region" aria-label="Filing status"><table class="hm-t"><thead><tr><th>Establishment</th>'+months.map(function(m){return '<th>'+e(ymLabel(m))+'</th>'}).join('')+'</tr></thead><tbody>'+tr+'</tbody></table></div><p class="hm-note">Filed means the ECR is created and the challan payment is recorded here, or you marked the month as Filed with its TRRN. Use Update to mark a month Filed (TRRN) or Ignore it with a reason. Challan due date is the 15th of the following month.</p></section>'}
var BLOG={state:'idle',posts:[],at:0};
function loadBlog(){if(BLOG.state==='loading'||(BLOG.state==='done'&&Date.now()-BLOG.at<3600000))return;
 var g=G();if(!g||!g.api){return}BLOG.state='loading';
 g.api('blog.list',{}).then(function(r){BLOG.posts=(r&&r.posts)||[];BLOG.state='done';BLOG.at=Date.now()},function(){BLOG.state='fail';BLOG.at=Date.now()-3000000}).then(function(){var v=$('cm-home');if(v&&!v.hidden)paintBlog()})}
function blogHtml(){return '<section class="hm-card" id="hmBlog"><div class="hm-ch"><h3>From the Complypro blog</h3><a class="linkbtn" href="https://www.complypro.co.in/search?max-results=10" target="_blank" rel="noopener">All posts</a></div><div id="hmBlogBody"></div></section>'}
function paintBlog(){var b=$('hmBlogBody');if(!b)return;
 if(BLOG.state==='done'&&BLOG.posts.length){b.innerHTML='<ul class="hm-act">'+BLOG.posts.slice(0,5).map(function(p){return '<li><a href="'+e(p.url)+'" target="_blank" rel="noopener"><b>'+e(p.title)+'</b></a><small>'+e(p.date||'')+(p.summary?' <span class="hm-dot"></span> '+e(p.summary):'')+'</small></li>'}).join('')+'</ul>'}
 else if(BLOG.state==='fail'||(BLOG.state==='done'))b.innerHTML='<p class="hm-empty">Posts could not be loaded now. <a href="https://www.complypro.co.in/" target="_blank" rel="noopener">Open the blog</a>.</p>';
 else b.innerHTML='<p class="hm-empty">Loading posts...</p>'}
var TOUR=[['est','Establishments','Add each establishment with its EPF code. Each one has its own subscription and its own wage months.'],
 ['emp','Employee Master','Keep every employee once, mark exits here, and the tool builds the Exit ECR task for you.'],
 ['create','Create ECR','Upload payroll, review the checks, then download the draft ECR file.'],
 ['chl','Challans','Record the payment so the month shows as filed on Home.'],
 ['sub','Subscription','See which establishments are paid, pay for one or all unpaid ones.'],
 ['bill','Billing','Download every receipt and GST invoice as a PDF.']];
function startTour(i){i=i||0;var old=document.getElementById('tpfTour');if(old)old.remove();
 if(i>=TOUR.length){lsSet('tour','done');return}
 var t=TOUR[i],d=document.createElement('div');d.id='tpfTour';d.setAttribute('role','dialog');d.setAttribute('aria-label','Guided tour');
 d.className='hm-tour';d.innerHTML='<b>'+e(t[1])+'</b><p>'+e(t[2])+'</p><div class="row"><span>'+(i+1)+' of '+TOUR.length+'</span><button type="button" class="btn sm" id="tourSkip">Skip tour</button><button type="button" class="btn sm pri" id="tourNext">'+(i===TOUR.length-1?'Finish':'Next')+'</button></div>';
 document.body.appendChild(d);try{showTab(t[0])}catch(x){}
 var ni=side.querySelector('[data-go="'+t[0]+'"]');if(ni){try{ni.focus()}catch(x){}}
 $('tourNext').onclick=function(){startTour(i+1)};$('tourSkip').onclick=function(){lsSet('tour','done');d.remove()}}
window.TPFTour=startTour;

window.TPFGuard=function(id){var s=selId();if(s&&id!==s){try{toast('Log out of "'+(establishment&&establishment.name||'the current establishment')+'" first, then open the other establishment.')}catch(x){}return false}return true};
window.TPFLogout=function(){var nm=establishment&&establishment.name||'the establishment';try{persist(true)}catch(x){}try{window.TPFCM.hide()}catch(x){}window.TPFSel.clear();try{log('Session','Logged out of establishment',nm)}catch(x){}rebuildNav();showTab('est');try{toast('Logged out of "'+nm+'". Your data is saved. Open an establishment to continue.')}catch(x){}};
function pick(id,go){if(id&&!window.TPFGuard(id))return;try{if(id&&id!==curId())TWS.open(id)}catch(x){}window.TPFSel.set(curId());setTimeout(function(){showTab(go||'home')},80)}
window.TPFPick=pick;window.TPFRebuildNav=function(){try{rebuildNav()}catch(x){}};
function pill(t,c){return '<span class="pill '+(c||'')+'">'+e(t)+'</span>'}
function estSummary(){var d=null;try{d=window.TPFCM.dash()}catch(x){}if(!d)return '';var sm=d.sum,lk=!!locks[curKey()];
 var h='<section class="hm-card"><div class="hm-ch"><h3>'+e(establishment.name||'This establishment')+'</h3><button type="button" class="linkbtn" data-go="emp">Employee Master</button></div><div class="hm-kpis">'+
  kpi('emp','Employees',String(sm.total),sm.active+' active, '+sm.exited+' exited')+
  kpi('create','This month',lk?'Locked':'Open',d.ecr)+
  kpi('exit','Exit ECR tasks',String(d.tasks),d.tasks?'Pending, needs action':'None pending',d.tasks?'bad':'')+
  kpi('chl','Challan',d.challan,'Arrear files: '+d.arrears)+'</div>';
 h+='<p class="hm-note">Compared with the previous month: <b>'+d.cmp.added+'</b> new, <b>'+d.cmp.missing+'</b> missing, <b>'+d.cmp.changed+'</b> with a wage change of 20% or more. '+(d.cmp.prevCount?'':'The previous month has no saved employees. ')+'These are review alerts only.</p>';
 var act=[];if(d.tasks)act.push('<button type="button" class="linkbtn" data-go="emp">'+d.tasks+' Exit ECR task'+(d.tasks>1?'s':'')+' to complete</button>');if(!sm.total)act.push('<button type="button" class="linkbtn" data-go="emp">Create the Employee Master</button>');if(sm.total&&!rows.length)act.push('<button type="button" class="linkbtn" data-go="create">Load employees for this month</button>');if(rows.length&&!validated)act.push('<button type="button" class="linkbtn" data-go="create">Validate this month</button>');
 h+=(act.length?'<ul class="hm-act">'+act.map(function(x){return '<li>'+x+'</li>'}).join('')+'</ul>':'<p class="hm-empty">Nothing needs action now.</p>');
 if(d.files.length)h+='<p class="hm-note">Recent files: '+d.files.map(function(f){return e(f.file)+' ('+e(String(f.at).slice(0,10))+')'}).join(', ')+'</p>';
 return h+'</section>'}
window.TPFBk={mark:function(){lsSet('bk',JSON.stringify({t:Date.now(),s:(typeof auSeq!=='undefined'?auSeq:0)}))},
 info:function(){var o=null;try{o=JSON.parse(lsGet('bk')||'null')}catch(x){}return o}};
function bkHtml(){var o=window.TPFBk.info(),seq=(typeof auSeq!=='undefined'?auSeq:0),h='';
 if(!o){if(seq>20)h='<div class="hm-alert warn" role="status"><b>No backup has been downloaded from this browser yet.</b> Your data is kept only here. <button type="button" class="linkbtn" data-go="data">Download a backup</button></div>';return h}
 var days=Math.floor((Date.now()-o.t)/86400000),ch=seq-o.s;
 if(days>=7||ch>=50)h='<div class="hm-alert warn" role="status"><b>Last backup: '+(days<1?'today':days+' day'+(days>1?'s':'')+' ago')+', '+Math.max(0,ch)+' changes since.</b> <button type="button" class="linkbtn" data-go="data">Download a backup</button></div>';
 return h}
function bkLine(){var o=window.TPFBk.info();return o?'Last backup: '+new Date(o.t).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}):'No backup downloaded yet'}
var ACC={sort:'name',dir:1,q:'',need:false};
function accData(list){var base=today().slice(0,7),wm=addM(base,-1);return list.map(function(x){var c={total:0,active:0,exited:0,tasks:0};try{c=window.TPFCM.counts(x.code)}catch(z){}var d=cm()[x.code]||{filings:[],challans:[]},st='-',rank=0;
  try{var r=TPFMods.calendar(wm,1,d.challans||[],d.filings||[],today(),d.marks)[0];if(r&&r.ignored){st='Ignored';rank=0}else if(r){var ecr=r.ecr==='ECR generated',pay=/^Paid/.test(r.payment);st=ecr&&pay?'Filed':ecr?'Payment pending':'ECR not made';rank=ecr&&pay?0:r.overdue?3:2;if(r.overdue&&!(ecr&&pay))st+=' (overdue)'}}catch(z){}
  return {id:x.id,name:x.name,code:x.code||'-',total:c.total,exited:c.exited,tasks:c.tasks,status:st,rank:rank,locked:x.locked,need:(c.tasks>0||rank>0)}})}
function paintAcc(list){var t=$('accT');if(!t)return;var q=ACC.q.trim().toLowerCase(),d=accData(list).filter(function(r){return (!q||(r.name+' '+r.code).toLowerCase().indexOf(q)>=0)&&(!ACC.need||r.need)});
 var k=ACC.sort;d.sort(function(a,b){var x=a[k==='status'?'rank':k],y=b[k==='status'?'rank':k];if(typeof x==='string')return ACC.dir*x.localeCompare(y);return ACC.dir*((x||0)-(y||0))});
 var cols=[['name','Establishment'],['code','EPF code'],['total','Employees'],['exited','Exited'],['tasks','Exit ECR tasks'],['status','Last month'],['locked','Months locked']];
 t.innerHTML='<div class="tablewrap" tabindex="0" role="region" aria-label="Establishments"><table class="hm-t"><thead><tr>'+cols.map(function(c){var on=ACC.sort===c[0];return '<th data-sort="'+c[0]+'" tabindex="0" role="columnheader" aria-sort="'+(on?(ACC.dir>0?'ascending':'descending'):'none')+'">'+e(c[1])+(on?(ACC.dir>0?' &#9650;':' &#9660;'):'')+'</th>'}).join('')+'<th></th></tr></thead><tbody>'+(d.length?d.map(function(r){return '<tr><td>'+e(r.name)+'</td><td>'+e(r.code)+'</td><td class="r">'+r.total+'</td><td class="r">'+r.exited+'</td><td class="r">'+(r.tasks?pill(String(r.tasks),'bad'):'0')+'</td><td>'+(r.rank>=2?pill(r.status,r.rank===3?'bad':'warn'):e(r.status))+'</td><td>'+r.locked+'</td><td><button type="button" class="btn sm pri" data-open="'+e(r.id)+'">Work on this</button></td></tr>'}).join(''):'<tr><td colspan="8">Nothing matches.</td></tr>')+'</tbody></table></div>';
 Array.prototype.forEach.call(t.querySelectorAll('th[data-sort]'),function(h){function go(){var c=h.dataset.sort;if(ACC.sort===c)ACC.dir=-ACC.dir;else{ACC.sort=c;ACC.dir=1}paintAcc(list)}h.onclick=go;h.onkeydown=function(ev){if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();go()}}});
 Array.prototype.forEach.call(t.querySelectorAll('[data-open]'),function(b){b.onclick=function(){pick(b.dataset.open,'home')}})}
function renderAccountHome(s){
 var a=acct()||{},first=String(a.name||'').trim().split(/\s+/)[0]||'there',ests=estRows();
 var h='<div class="hm-hello"><div><h2>'+greeting()+', '+e(first)+'</h2><p>Choose an establishment to start working. Employee data, ECR files and challans are shown only after you choose one.</p></div><div class="hm-cta"><button type="button" class="btn pri" data-go="est">'+(ests.some(function(x){return x.code})?'Open Establishments':'Add establishment')+'</button></div></div>';
 h+=newsHtml()+bkHtml();
 var list=ests.filter(function(x){return x.name||x.code});
 if(!list.length||!list.some(function(x){return x.code}))h+='<section class="hm-card hm-welcome"><h3>No establishment yet</h3><p>Add your establishment with its name, EPF code and address. Then choose it to see its employees and ECR work.</p><div class="row"><button type="button" class="btn pri" data-go="est">Add establishment</button><button type="button" class="btn" id="hmSample">Try with sample data</button></div></section>';
 else h+='<section class="hm-card"><div class="hm-ch"><h3>Your establishments</h3><button type="button" class="linkbtn" data-go="est">Manage</button></div><div class="row noprint"><div class="field" style="min-width:200px"><label for="accQ">Find an establishment</label><input id="accQ" type="search" placeholder="Name or EPF code" value="'+e(ACC.q)+'"></div><label class="small" style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="accNeed"'+(ACC.need?' checked':'')+'> Only those needing action</label></div><div id="accT"></div><p class="hm-note">Only counts and status are shown here. No employee names or UAN appear on this page.</p></section>';
 h+=blogHtml();
 h+='<section class="hm-card"><div class="hm-ch"><h3>Subscription</h3></div><p class="hm-plan">'+subLine()+'</p><button type="button" class="btn sm" data-go="sub">View plan</button></section>';
 s.innerHTML=h;paintBlog();loadBlog();var hn=$('hmNews');if(hn)hn.onclick=function(){lsSet('news',RULENEWS.version);renderHome()};
 var hs=$('hmSample');if(hs)hs.onclick=function(){window.TPFSel.set(curId());showTab('create');setTimeout(function(){var b=$('sampleBtn');if(b)b.click()},150)};
 var q=$('accQ');if(q){var lst=list;paintAcc(lst);q.oninput=function(){ACC.q=q.value;paintAcc(lst)};$('accNeed').onchange=function(){ACC.need=this.checked;paintAcc(lst)}}}
function renderHome(){
 var s=$('cm-home');if(!s)return;
 if(!selId()){renderAccountHome(s);return}
 var a=acct()||{},first=String(a.name||'').trim().split(/\s+/)[0]||'there';
 var mo=+$('month').value||0,yr=+$('year').value||0,ym=(yr&&mo)?yr+'-'+String(mo).padStart(2,'0'):'';
 var ps=periodsNow(),c=cm()[(establishment&&establishment.code)||'(no establishment code)']||{filings:[],challans:[]};
 var cal=[];try{if(ym)cal=TPFMods.calendar(addM(ym,-1),4,c.challans||[],c.filings||[],today(),c.marks)}catch(x){}
 var cur=cal.filter(function(r){return r.wageMonth===ym})[0];
 var steps=stepList(ym),doneN=steps.filter(function(x){return x.done}).length,nextI=steps.findIndex(function(x){return !x.done});
 var ests=estRows().filter(function(x){return x.current}),locked=Object.keys(locks).length,saved=Object.keys(ps).length;
 var overdue=cal.filter(function(r){return r.overdue});
 var h='<div class="hm-hello"><div><h2>'+greeting()+', '+e(first)+'</h2><p>'+(establishment&&establishment.name?e(establishment.name)+(establishment.code?' <span class="hm-dot"></span> EPF code '+e(establishment.code):''):'No establishment is open yet')+'</p></div>'+
  '<div class="hm-cta">'+(nextI>=0?'<button type="button" class="btn pri" data-go="'+steps[nextI].go+'">'+e(steps[nextI].btn)+'</button>':'<button type="button" class="btn pri" data-go="create">Create ECR</button>')+'</div></div>';
 var firstRun=!(establishment&&establishment.code)&&rows.length===0&&Object.keys(ps).length===0;
 if(firstRun)h+='<section class="hm-card hm-welcome"><h3>Welcome. Your first ECR in three steps</h3><ol><li><b>Add your establishment.</b> Name, EPF code and address.</li><li><b>Upload payroll.</b> One Excel or CSV row for each employee. The template shows the columns.</li><li><b>Review, then download.</b> Fix what the checks find and create the draft ECR file.</li></ol><div class="row"><button type="button" class="btn pri" data-go="est">Add establishment</button><button type="button" class="btn" id="hmSample">Try with sample data</button><button type="button" class="btn" id="hmTpl">Get the Excel template</button></div><p class="hm-note">Sample data is fictional. Clear it from Data and backup before you load real payroll.</p></section>';
 if(cur&&!cur.overdue&&cur.ecr!=='ECR generated'){var dd=Math.ceil((new Date(cur.due+'T00:00:00')-new Date(today()+'T00:00:00'))/86400000);if(dd>=0&&dd<=5)h+='<div class="hm-alert warn" role="status"><b>The ECR for '+e(ymLabel(ym))+' is due in '+dd+' day'+(dd===1?'':'s')+'</b> ('+e(dmy(cur.due))+'). <button type="button" class="linkbtn" data-go="create">Open Create ECR</button></div>'}
 h+=newsHtml()+bkHtml();
 h+=estSummary();
 if(overdue.length)h+='<div class="hm-alert" role="status"><b>'+overdue.length+' filing'+(overdue.length>1?'s are':' is')+' past the due date.</b> '+overdue.map(function(r){return e(ymLabel(r.wageMonth))}).join(', ')+'. <button type="button" class="linkbtn" data-go="cal">Open the calendar</button></div>';
 h+='<div class="hm-kpis">'+
  kpi('est','Establishments',String(ests.length),ests.length===1?'1 EPF code':ests.length+' EPF codes')+
  kpi('create','Employees in '+(ym?MS[mo-1]+' '+yr:'the open month'),String(rows.length),rows.length?(validated?'Records validated':'Not validated yet'):'No payroll uploaded')+
  kpi('cal','ECR for '+(ym?MS[mo-1]+' '+yr:'this month'),cur?(cur.ecr==='ECR generated'?'Created':'Pending'):'-',cur?('Due '+dmy(cur.due)):'Choose a month',cur&&cur.overdue?'bad':'')+
  kpi('data','Wage months locked',String(locked),'of '+saved+' saved')+'</div>';
 h+='<div class="hm-cols"><div class="hm-main">';
 h+='<section class="hm-card"><div class="hm-ch"><h3>Next steps for '+e(ym?ymLabel(ym):'this month')+'</h3><span class="hm-prog" aria-label="'+doneN+' of '+steps.length+' steps done">'+doneN+' of '+steps.length+' done</span></div><div class="hm-bar" aria-hidden="true"><i style="width:'+Math.round(doneN*100/steps.length)+'%"></i></div><ol class="hm-steps">'+
  steps.map(function(x,i){return '<li class="'+(x.done?'done':(i===nextI?'now':''))+'"><span class="hm-tick">'+(x.done?ic('check'):String(i+1))+'</span><div><b>'+e(x.k)+'</b><small>'+e(x.d)+'</small></div>'+(x.done?'<span class="hm-ok">Done</span>':(i===nextI?'<button type="button" class="btn sm pri" data-go="'+x.go+'">'+e(x.btn)+'</button>':''))+'</li>'}).join('')+'</ol></section>';
 h+=dashHtml(ests,ym);
 h+='<section class="hm-card"><div class="hm-ch"><h3>Due dates</h3><button type="button" class="linkbtn" data-go="cal">Full calendar</button></div>'+(cal.length?'<div class="tablewrap" tabindex="0" role="region" aria-label="Table"><table class="hm-t"><thead><tr><th>Wage month</th><th>Due</th><th>ECR</th><th>Payment</th></tr></thead><tbody>'+cal.map(function(r){return '<tr><td>'+e(ymLabel(r.wageMonth))+'</td><td>'+e(dmy(r.due))+'</td><td>'+badge(r.ecr==='ECR generated','Created','Pending')+'</td><td>'+badge(/^Paid/.test(r.payment),'Recorded','Pending')+(r.overdue?' <span class="pill bad">Overdue</span>':'')+'</td></tr>'}).join('')+'</tbody></table></div><p class="hm-note">Due date is the 15th of the following month. Check it against the current EPFO notification.</p>':'<p class="hm-empty">Choose the wage month in Create ECR to see its due dates.</p>')+'</section>';
 h+='<section class="hm-card"><div class="hm-ch"><h3>Your establishments</h3><button type="button" class="linkbtn" data-go="est">Manage</button></div>'+(ests.length?'<div class="tablewrap" tabindex="0" role="region" aria-label="Table"><table class="hm-t"><thead><tr><th>Establishment</th><th>EPF code</th><th>Open month</th><th class="r">Employees</th><th class="r">Locked</th><th></th></tr></thead><tbody>'+ests.map(function(x){return '<tr><td>'+e(x.name)+(x.current?' <span class="pill">Open</span>':'')+'</td><td class="num">'+e(x.code)+'</td><td>'+(x.month&&x.year?e(MS[+x.month-1]+' '+x.year):'-')+'</td><td class="r num">'+x.emp+'</td><td class="r num">'+x.locked+'</td><td class="r">'+(x.current?'<button type="button" class="btn sm" data-go="create">Continue</button>':'<button type="button" class="btn sm" data-open="'+e(x.id)+'">Work on this</button>')+'</td></tr>'}).join('')+'</tbody></table></div>':'<p class="hm-empty">You have not added an establishment yet. <button type="button" class="linkbtn" data-go="est">Add your first one</button>.</p>')+'</section>';
 h+='</div><div class="hm-side">';
 h+='<section class="hm-card"><div class="hm-ch"><h3>Quick actions</h3></div><div class="hm-qa">'+[['create','Monthly ECR','Upload, validate, download'],['arr','Arrear ECR','Revised wages for earlier months'],['emp','Employee Master','Employees, exits and Exit ECR tasks'],['chl','Challans','Payment register'],['rep','Reconcile and reports','Match ECR with payment']].map(function(q){return '<button type="button" data-go="'+q[0]+'">'+ic(q[0])+'<span><b>'+q[1]+'</b><small>'+q[2]+'</small></span></button>'}).join('')+'</div></section>';
 try{if(window.TPFRules&&yr&&mo){var sn=TPFRules.snapshot(yr,mo);h+='<section class="hm-card"><div class="hm-ch"><h3>Rules for '+e(ymLabel(ym))+'</h3></div><ul class="hm-act"><li><b>Wage ceiling Rs '+e(Number(sn.ceiling).toLocaleString('en-IN'))+'</b><small>'+(sn.transition?'Transition month: the ceiling changes within the month':'Applies to the whole month')+'</small></li><li><b>Government EPS support: information only</b><small>Not part of the ECR file or challan totals</small></li><li><small>Rule set '+e(sn.ruleSet)+'. Open Release notes and guide for the sources.</small></li></ul></section>'}}catch(x){}
 h+=blogHtml();
 h+='<section class="hm-card"><div class="hm-ch"><h3>Subscription</h3></div><p class="hm-plan">'+subLine()+'</p><button type="button" class="btn sm" data-go="sub">View plan</button></section>';
 h+='<section class="hm-card"><div class="hm-ch"><h3>Recent activity</h3><button type="button" class="linkbtn" data-go="audit">Audit log</button></div>'+recent()+'</section>';
 h+='<section class="hm-card hm-priv"><h3>Your data stays with you</h3><p>Payroll data is saved in this browser under your sign-in, and never sent to Techmin. Download a backup after each working session. <b>'+e(bkLine())+'</b></p><button type="button" class="btn sm" data-go="data">Data and backup</button></section>';
 h+='</div></div>';
 s.innerHTML=h;paintBlog();loadBlog();var hn=$('hmNews');if(hn)hn.onclick=function(){lsSet('news',RULENEWS.version);renderHome()};
 var hs=$('hmSample');if(hs)hs.onclick=function(){showTab('create');setTimeout(function(){var b=$('sampleBtn');if(b)b.click()},150)};var ht=$('hmTpl');if(ht)ht.onclick=function(){showTab('create');setTimeout(function(){var b=$('templateBtn');if(b)b.click()},150)};
 Array.prototype.forEach.call(s.querySelectorAll('[data-open]'),function(b){b.onclick=function(){pick(b.dataset.open,'emp')}});
}
function kpi(i,l,v,sub,tone){return '<div class="hm-kpi'+(tone?' '+tone:'')+'"><span class="hm-ki">'+ic(i)+'</span><div><small>'+e(l)+'</small><b>'+e(v)+'</b><em>'+e(sub)+'</em></div></div>'}
function badge(ok,y,n){return '<span class="pill '+(ok?'good':'warn')+'">'+(ok?y:n)+'</span>'}
function recent(){var l=(typeof audit!=='undefined'&&Array.isArray(audit))?audit.slice(-5).reverse():[];if(!l.length)return '<p class="hm-empty">Nothing yet. Your actions will be listed here.</p>';
 return '<ul class="hm-act">'+l.map(function(x){var d=new Date(x.t);return '<li><b>'+e(x.a)+'</b><small>'+e(x.c)+' <span class="hm-dot"></span> '+(isNaN(d)?'':d.toLocaleString('en-IN',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}))+'</small></li>'}).join('')+'</ul>'}

/* ---------- navigation state ---------- */
function mark(t){Array.prototype.forEach.call(side.querySelectorAll('.sn-item'),function(b){var on=b.dataset.go===t;b.classList.toggle('on',on);if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});var tt=$('tbTitle');if(tt)tt.textContent=TITLE[t]||'PF ECR File Creator';document.title=(TITLE[t]?TITLE[t]+' | ':'')+'PF ECR File Creator'}
function rebuildNav(){try{document.documentElement.classList.toggle('est-none',!selId())}catch(x){}var m=$('snMenu');if(m)m.innerHTML=navHtml();var cur=document.querySelector('[data-view]:not([hidden])');if(cur)mark(cur.dataset.view);paintEstChip()}
function paintEstChip(){var c=$('tbEst');if(!c)return;var sId=selId();c.hidden=!sId;if(sId)c.innerHTML='<span>'+e(establishment.name||'Establishment')+(establishment.code?' <small>'+e(establishment.code)+'</small>':'')+'</span> <button type="button" class="linkbtn" data-go="estchg">Log out</button>'}
var _show=showTab;showTab=function(t){if(t==='estchg'){window.TPFLogout();return}if(t==='est'&&selId()){try{toast('You are working on "'+(establishment&&establishment.name||'this establishment')+'". Log out first to see or open another establishment.')}catch(x){}t='home'}rebuildNav();
 var gateMsg=false;if(GATED.indexOf(t)>=0&&!selId()){t='est';gateMsg=true}
 if(t==='tour'){closeDrawer();startTour(0);return}if(t==='support'){closeDrawer();try{window.TPFCM.support()}catch(x){}return}if(!TABNAMES.includes(t))t='home';_show(t);if(t==='home'){renderHome();paintFoot()}mark(t);closeDrawer();if(gateMsg){try{estMsg('Choose the establishment you want to work on first, then use Work on this.',false)}catch(x){}}};
document.addEventListener('tpf-sel',function(){rebuildNav();var v=$('cm-home');if(v&&!v.hidden)renderHome()});
document.addEventListener('tg-auth',function(){paintUser()});
var _ap=apply;apply=function(o){_ap(o);var v=$('cm-home');if(v&&!v.hidden)renderHome()};
function paintUser(){var a=acct();var n=(a&&a.name)||'';$('tbAv').textContent=(n.trim().charAt(0)||'?').toUpperCase();$('tbUn').textContent=n.trim().split(/\s+/)[0]||''}
paintUser();paintFoot();paintEstChip();
/* keep Home fresh while it is open and when the plan details arrive */
setInterval(function(){var v=document.querySelector('[data-view="home"]');if(v&&!v.hidden&&!document.hidden&&!document.querySelector('#cm-home :focus'))renderHome();paintFoot();paintUser()},4000);
try{if(window.TPFCM&&TPFCM.loadSub&&!SUBS())TPFCM.loadSub().then(function(){paintFoot();var v=$('cm-home');if(v&&!v.hidden)renderHome()},function(){})}catch(x){}
/* landing: Home after sign-in, unless the address names a section */
showTab('home');
setTimeout(function(){if(lsGet('tour')!=='done'&&acct()&&!document.getElementById('tpfTour'))startTour(0)},1500);
})();
