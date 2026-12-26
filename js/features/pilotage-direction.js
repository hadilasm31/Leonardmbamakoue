/* Pilotage de la direction : élèves en difficulté, taux de réussite, remplacement d'enseignants, conflits d'emploi du temps. */
(function(){
'use strict';
var M=window.MC; if(!M)return;
var esc=M.esc;
function S(){return M.S}
function today(){return M.iso(new Date())}
function uidn(p){return p+Date.now().toString(36)+Math.random().toString(36).slice(2,5)}
function nz(s){return String(s==null?'':s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'')}
function tchips(t){return '<div class="chips">'+[1,2,3].map(function(i){return '<button class="chip" data-a="trim" data-v="'+i+'" aria-pressed="'+(t===i)+'">Trimestre '+i+'</button>'}).join('')+'</div>'}
function chips(act,cur,arr){return '<div class="chips">'+arr.map(function(x){return '<button class="chip" data-a="'+act+'" data-v="'+x[0]+'" aria-pressed="'+(cur===x[0])+'">'+esc(x[1])+'</button>'}).join('')+'</div>'}
function csvOut(name,rows){M.dl(name,'\ufeff'+rows.map(function(r){return r.map(function(c){return '"'+String(c==null?'':c).replace(/"/g,'""')+'"'}).join(';')}).join('\r\n'),'text/csv')}
function saveBlob(name,blob){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},2000)}
Object.assign(M.TITLES,{diff:'Élèves en difficulté',taux:'Taux de réussite',rempl:'Remplacement d’enseignant',conflits:'Conflits d’emploi du temps'});
var om=M.menu;M.menu=function(x){om(x);
  if(M.can('diff'))x.push(['diff','Élèves en difficulté','alert']);
  if(M.can('taux'))x.push(['taux','Taux de réussite','check']);
  if(M.can('rempl'))x.push(['rempl','Remplacement d’enseignant','users']);
  if(M.can('conf'))x.push(['conflits','Conflits d’emploi du temps','alert']);
};
/* =====================================================================
   3. Élèves en difficulté
   ===================================================================== */
function diffRows(t){
  var s=S(),cf=s.dif||{m:10,h:6},c=s.ui.dfc||'all',all=!!s.ui.dfa,out=[];
  M.CLASSES.forEach(function(k){if(c!=='all'&&k.id!==c)return;M.SI(k.id).forEach(function(i){
    var g=M.genAvg(i,t);if(g==null)return;var nj=M.absH(i,t,null,true),lo=g<cf.m,hi=nj>=cf.h;
    if(!((lo&&hi)||(all&&(lo||hi))))return;
    var pv=null;for(var q=t-1;q>=1&&pv==null;q--)pv=M.genAvg(i,q);
    out.push({i:i,k:k,g:g,nj:nj,both:lo&&hi,lo:lo,hi:hi,d:pv==null?null:g-pv,rk:M.rankT(i,t)});
  })});
  out.sort(function(a,b){return (b.both-a.both)||(a.g-b.g)});return out;
}
function diffView(){
  if(!M.can('diff'))return M.DENY;
  var s=S(),t=s.ui.trim||1,cf=s.dif||(s.dif={m:10,h:6}),c=s.ui.dfc||'all',R=diffRows(t);
  var h=tchips(t)+chips('dfc',c,[['all','Toutes']].concat(M.CLASSES.map(function(k){return [k.id,k.n]})));
  h+='<div class="card"><h3>Critères de repérage</h3><p class="small muted" style="margin:0">Élèves dont la moyenne générale est <b>sous le seuil</b> et dont les heures d’absence <b>non justifiées</b> du trimestre atteignent le seuil.</p><div class="row" style="margin-top:8px;gap:10px;flex-wrap:wrap"><div><label for="dfm" style="margin:0">Moyenne sous</label><input id="dfm" type="number" inputmode="decimal" min="1" max="20" step="0.5" value="'+cf.m+'" style="width:92px"></div><div><label for="dfh" style="margin:0">Absences non justifiées dès (h)</label><input id="dfh" type="number" inputmode="decimal" min="0" max="200" step="0.5" value="'+cf.h+'" style="width:92px"></div></div><div class="row" style="margin-top:10px;gap:8px"><button class="btn sm" data-a="dfsave">Appliquer</button><button class="chip" data-a="dfa" aria-pressed="'+(!!s.ui.dfa)+'">Aussi un seul critère</button></div></div>';
  h+='<div class="stats"><div class="stat"><b>'+R.filter(function(r){return r.both}).length+'</b><span>Cumulent les deux</span></div><div class="stat"><b>'+R.length+'</b><span>À suivre au total</span></div></div>';
  if(!R.length)return h+'<div class="card muted small">Aucun élève ne remplit ces critères pour le trimestre '+t+'.</div>';
  h+='<div class="card"><h3>À suivre avant le conseil de classe</h3><div class="scroll-x"><table><thead><tr><th>Élève</th><th class="n">Moy.</th><th class="n">Évol.</th><th class="n">Abs. NJ</th><th></th></tr></thead><tbody>'+
    R.map(function(r){return '<tr><td><b>'+esc(M.STUD[r.i])+'</b><div class="xs muted">'+esc(r.k.n)+' · rang '+r.rk+(r.both?' · <span class="pill bad">2 critères</span>':'')+'</div></td><td class="n"><b'+(r.lo?' style="color:var(--danger)"':'')+'>'+M.fm(r.g)+'</b></td><td class="n">'+(r.d==null?'—':(r.d>=0?'+':'−')+M.fm(Math.abs(r.d)))+'</td><td class="n"><b'+(r.hi?' style="color:var(--danger)"':'')+'>'+M.fH(r.nj)+'</b></td><td class="n"><button class="btn ghost sm" data-a="openbul" data-v="'+r.i+'">Bulletin</button></td></tr>'}).join('')+'</tbody></table></div></div><button class="btn ghost block" data-a="dfcsv">Exporter la liste (CSV)</button>';
  return h;
}
M.A.dfc=function(v){S().ui.dfc=v};M.A.dfa=function(){S().ui.dfa=!S().ui.dfa};
M.A.dfsave=function(){var m=parseFloat(String(M.val('dfm')).replace(',','.')),h=parseFloat(String(M.val('dfh')).replace(',','.'));if(!(m>0&&m<=20)||!(h>=0&&h<=200)){M.toast('Valeurs invalides.');return 'keep'}S().dif={m:m,h:h};M.logA('autre','Critères élèves en difficulté : moyenne < '+m+', absences NJ ≥ '+h+' h');M.toast('Critères appliqués.')};
M.A.dfcsv=function(){var t=S().ui.trim||1;csvOut('eleves-en-difficulte-T'+t+'.csv',[['Élève','Classe','Moyenne','Rang','Heures d’absence non justifiées','Critères']].concat(diffRows(t).map(function(r){return [M.STUD[r.i],r.k.n,M.fm(r.g),r.rk,M.fH(r.nj),r.both?'Moyenne et absences':r.lo?'Moyenne':'Absences']})));return 'keep'};
M.views.diff=diffView;

/* =====================================================================
   4. Taux de réussite
   ===================================================================== */
function rate(ids,f,t){var n=0,ok=0;ids.forEach(function(i){var v=f(i,t);if(v==null)return;n++;if(v>=10)ok++});return n?{p:ok/n*100,ok:ok,n:n}:null}
function rates(ids,f){return [1,2,3].map(function(t){return rate(ids,f,t)})}
function trendCell(r){
  var a=r.filter(function(x){return x}).slice(-2);if(a.length<2)return '<span class="xs muted">—</span>';
  var d=a[1].p-a[0].p;return '<span class="pill '+(d>0.5?'ok':d<-0.5?'bad':'info')+'">'+(d>0.5?'▲ +':d<-0.5?'▼ −':'= ')+Math.round(Math.abs(d))+' pt</span>';
}
function rateRow(lab,sub,r){return '<tr><td><b>'+esc(lab)+'</b>'+(sub?'<div class="xs muted">'+esc(sub)+'</div>':'')+'</td>'+r.map(function(x){return '<td class="n">'+(x?'<b>'+Math.round(x.p)+' %</b><div class="xs muted">'+x.ok+'/'+x.n+'</div>':'—')+'</td>'}).join('')+'<td>'+trendCell(r)+'</td></tr>'}
function tauxData(){
  var act=[];M.STUD.forEach(function(n,i){if(!M.isOut(i))act.push(i)});
  var cl=M.CLASSES.map(function(k){return {l:k.n,s:'',r:rates(M.SI(k.id),M.genAvg)}});
  var sj=M.SUBJ.filter(function(s){return !s.cd}).map(function(s){return {l:s.n,s:'',r:rates(act,function(i,t){return M.subjAvg(i,s.id,t)})}}).filter(function(x){return x.r.some(function(y){return y})});
  var te=M.TEACH.map(function(x){var ids=[];x.cl.forEach(function(c){M.SI(c).forEach(function(i){ids.push(i)})});return {l:x.n,s:M.sub(x.s).n,r:rates(ids,function(i,t){return M.subjAvg(i,x.s,t)})}}).filter(function(x){return x.r.some(function(y){return y})});
  return {all:{l:'Établissement',s:'',r:rates(act,M.genAvg)},cl:cl,sj:sj,te:te};
}
function tauxView(){
  if(!M.can('taux'))return M.DENY;var D=tauxData();
  var tb=function(title,first,rows){return '<div class="card"><h3>'+title+'</h3><div class="scroll-x"><table><thead><tr><th>'+first+'</th><th class="n">T1</th><th class="n">T2</th><th class="n">T3</th><th>Évolution</th></tr></thead><tbody>'+rows.map(function(x){return rateRow(x.l,x.s,x.r)}).join('')+'</tbody></table></div></div>'};
  return '<div class="card small muted">Taux de réussite = part des élèves ayant <b>10/20 ou plus</b>. L’évolution compare les deux derniers trimestres notés.</div>'+tb('Établissement','',[D.all])+tb('Par classe','Classe',D.cl)+tb('Par matière','Matière',D.sj)+tb('Par enseignant','Enseignant',D.te)+'<button class="btn ghost block" data-a="tauxcsv">Exporter (CSV)</button>';
}
M.A.tauxcsv=function(){var D=tauxData(),rows=[['Niveau','Nom','Détail','T1 %','T2 %','T3 %']];
  [['Établissement',[D.all]],['Classe',D.cl],['Matière',D.sj],['Enseignant',D.te]].forEach(function(g){g[1].forEach(function(x){rows.push([g[0],x.l,x.s].concat(x.r.map(function(y){return y?Math.round(y.p):''})))})});
  csvOut('taux-de-reussite.csv',rows);return 'keep'};
M.views.taux=tauxView;

/* =====================================================================
   5. Remplacement d'un enseignant absent
   ===================================================================== */
function wd(date){return (new Date(date+'T12:00:00').getDay()+6)%7}
function daySlots(te,date){var d=wd(date);return M.TSL(te).filter(function(x){return x[0]===d}).sort(function(a,b){return a[1]<b[1]?-1:1})}
function absentOn(tid,date){return (S().rempl||[]).some(function(r){return r.tid===tid&&r.date===date})}
function busy(te,date,hours){
  if(daySlots(te,date).some(function(x){return M.ov(x[1],hours)}))return true;
  return (S().rempl||[]).some(function(r){return r.rid===te.id&&r.date===date&&r.slots.some(function(sl){return M.ov(sl[1],hours)})});
}
function candidates(te,date,slots){
  return M.TEACH.filter(function(x){return x.id!==te.id&&!absentOn(x.id,date)&&slots.every(function(sl){return !busy(x,date,sl[1])})})
    .sort(function(a,b){return ((b.s===te.s)-(a.s===te.s))||(a.n<b.n?-1:1)});
}
function teacher(id){return M.TEACH.filter(function(x){return x.id===id})[0]}
function remplView(){
  if(!M.can('rempl'))return M.DENY;
  var s=S(),tid=s.ui.rpt||M.TEACH[0].id,date=s.ui.rpd||today(),te=teacher(tid)||M.TEACH[0],slots=daySlots(te,date);
  var h='<div class="card"><h3>Marquer un enseignant absent</h3><label for="rp_t">Enseignant</label><select id="rp_t">'+M.TEACH.map(function(x){return '<option value="'+x.id+'"'+(x.id===te.id?' selected':'')+'>'+esc(x.n)+' · '+esc(M.sub(x.s).n)+'</option>'}).join('')+'</select><label for="rp_d">Jour d’absence</label><input id="rp_d" type="date" value="'+esc(date)+'"><button class="btn block" style="margin-top:10px" data-a="rpgo">Voir ses cours et les remplaçants</button></div>';
  if(s.ui.rpt){
    h+='<div class="card"><h3>'+esc(te.n)+' · '+M.fdate(date,true)+'</h3>';
    if(wd(date)===6)h+='<p class="muted small" style="margin:0">Dimanche : pas de cours.</p>';
    else if(absentOn(te.id,date))h+='<p class="muted small" style="margin:0">Cette absence est déjà enregistrée.</p>';
    else if(!slots.length)h+='<p class="muted small" style="margin:0">Aucun cours programmé ce jour-là.</p>';
    else{
      var cd=candidates(te,date,slots);
      h+=slots.map(function(x){return '<div class="item"><div class="grow" style="flex:1"><div class="b small">'+esc(x[1])+' · '+esc(M.cls(x[2]).n)+'</div><div class="xs muted">'+esc(x[3]||'Salle non précisée')+'</div></div></div>'}).join('')+
      '<label for="rp_r">Remplaçant (libre sur tous ces créneaux)</label><select id="rp_r"><option value="">— Aucun remplaçant —</option>'+cd.map(function(x,k){return '<option value="'+x.id+'"'+(k===0?' selected':'')+'>'+esc(x.n)+' · '+esc(M.sub(x.s).n)+(M.subsOf(x).indexOf(te.s)>-1?' (même matière)':'')+'</option>'}).join('')+'</select>'+(cd.length?'':'<p class="xs muted" style="margin:6px 0 0">Aucun enseignant libre sur tous les créneaux.</p>')+
      '<p class="xs muted" style="margin:8px 0 0">Les élèves et les parents des classes concernées, ainsi que les enseignants, sont prévenus automatiquement.</p><button class="btn block" style="margin-top:10px" data-a="rpsave">Enregistrer et prévenir</button>';
    }
    h+='</div>';
  }
  var L=(s.rempl||[]).slice().sort(function(a,b){return a.date<b.date?1:-1}).slice(0,12);
  h+='<div class="card list"><h3>Absences enregistrées</h3>'+(L.length?L.map(function(r){var a=teacher(r.tid),b=r.rid&&teacher(r.rid);
    return '<div class="item"><div class="grow" style="flex:1;min-width:0"><div class="b small">'+esc(a?a.n:'?')+' · '+M.fdate(r.date)+'</div><div class="xs muted">'+(b?'Remplacé(e) par '+esc(b.n):'Sans remplaçant')+' · '+r.slots.map(function(x){return esc(M.cls(x[2]).n)}).filter(function(v,i,ar){return ar.indexOf(v)===i}).join(', ')+'</div></div>'+(r.date>=today()?'<button class="btn ghost sm" data-a="rpdel" data-v="'+r.id+'">Annuler</button>':'')+'</div>'}).join(''):'<p class="muted small">Aucune absence enregistrée.</p>')+'</div>';
  return h;
}
M.A.rpgo=function(){S().ui.rpt=M.val('rp_t');S().ui.rpd=M.val('rp_d')||today()};
M.A.rpsave=function(){
  if(!M.can('rempl'))return 'keep';var s=S(),te=teacher(s.ui.rpt),date=s.ui.rpd||today();if(!te)return 'keep';
  var slots=daySlots(te,date);if(!slots.length||absentOn(te.id,date))return 'keep';
  var rid=M.val('rp_r'),rep=rid?teacher(rid):null;
  if(rep&&(absentOn(rep.id,date)||slots.some(function(sl){return busy(rep,date,sl[1])}))){M.toast('Ce remplaçant n’est plus libre.');return 'keep'}
  s.rempl=s.rempl||[];s.rempl.push({id:uidn('r'),tid:te.id,date:date,rid:rep?rep.id:'',slots:slots.map(function(x){return [x[0],x[1],x[2],x[3]]}),by:s.ui.name,ts:Date.now()});
  var cs=[];slots.forEach(function(x){if(cs.indexOf(x[2])<0)cs.push(x[2])});
  cs.forEach(function(c){var tm=slots.filter(function(x){return x[2]===c}).map(function(x){return x[1]}).join(', ');
    M.notify('cours','Professeur absent · '+M.sub(te.s).n+' · '+M.cls(c).n,te.n+' est absent(e) le '+M.fdate(date,true)+'. '+(rep?'Cours de '+tm+' assuré par '+rep.n+(rep.s!==te.s?' ('+M.sub(rep.s).n+')':'')+'.':'Cours de '+tm+' non assuré : pas de remplaçant.'),{cls:c},'edt')});
  M.notify('autre','Votre absence du '+M.fdate(date,true)+' est enregistrée',rep?'Remplaçant : '+rep.n:'Aucun remplaçant désigné.',{tid:te.id},'edt');
  if(rep)M.notify('autre','Remplacement le '+M.fdate(date,true),'Vous remplacez '+te.n+' : '+slots.map(function(x){return x[1]+' '+M.cls(x[2]).n+(x[3]?' ('+x[3]+')':'')}).join(' ; '),{tid:rep.id},'edt');
  M.logA('edt','Absence de '+te.n+' le '+M.fd(date)+' · '+(rep?'remplaçant : '+rep.n:'sans remplaçant')+' · '+cs.map(function(c){return M.cls(c).n}).join(', '),cs[0]);
  s.ui.rpt=null;M.toast('Absence enregistrée · classes et parents prévenus.');
};
M.A.rpdel=function(v){var s=S();s.rempl=(s.rempl||[]).filter(function(r){return r.id!==v});M.logA('edt','Absence d’enseignant annulée');M.toast('Absence annulée.')};
M.views.rempl=remplView;

/* =====================================================================
   6. Conflits d'emploi du temps
   ===================================================================== */
function rn(z){var v=String(z||'').toLowerCase().replace(/\s+/g,'');return v==='—'||v==='-'?'':v}
function conflicts(){
  var it=[],out=[],seen={};
  M.CLASSES.forEach(function(k){((S().edt&&S().edt[k.id])||[]).forEach(function(day,d){day.forEach(function(x){it.push({c:k.id,d:d,h:x[0],s:x[1],r:x[2],t:M.tOf(k.id,x)})})})});
  for(var a=0;a<it.length;a++)for(var b=a+1;b<it.length;b++){
    var p=it[a],q=it[b];if(p.d!==q.d||!M.ov(p.h,q.h))continue;
    var add=function(type,who){var key=type+'|'+p.d+'|'+[p.c+p.h,q.c+q.h].sort().join('|');if(seen[key])return;seen[key]=1;out.push({key:key,type:type,who:who,p:p,q:q})};
    if(p.c===q.c)add('classe',M.cls(p.c).n);
    if(p.t&&p.t===q.t){var te=teacher(p.t);add('prof',te?te.n:p.t)}
    if(p.c!==q.c&&rn(p.r)&&rn(p.r)===rn(q.r))add('salle',p.r);
  }
  return out;
}
function conflitsView(){
  if(!M.can('conf'))return M.DENY;var L=conflicts();
  if(!L.length)return '<div class="card"><span class="pill ok">Aucun conflit</span><p class="small muted" style="margin:8px 0 0">Aucune salle ni aucun enseignant n’est programmé deux fois au même créneau.</p></div>';
  var lab={prof:'Enseignant en double',salle:'Salle en double',classe:'Classe en double'};
  return '<div class="card"><b>'+L.length+' conflit(s) détecté(s)</b><p class="small muted" style="margin:4px 0 0">Corrigez-les dans l’emploi du temps de chaque classe.</p></div>'+
   L.map(function(c){var d=M.DAYS[c.p.d];return '<div class="card"><div class="row between"><span class="pill bad">'+lab[c.type]+'</span><span class="xs muted">'+esc(d)+'</span></div><div class="b" style="margin-top:6px">'+esc(c.who)+'</div><div class="small muted">'+esc(c.p.h)+' · '+esc(M.cls(c.p.c).n)+' ('+esc(M.sub(c.p.s).n)+') ↔ '+esc(c.q.h)+' · '+esc(M.cls(c.q.c).n)+' ('+esc(M.sub(c.q.s).n)+')</div><div class="row" style="gap:8px;margin-top:8px"><button class="btn ghost sm" data-a="cfix" data-v="'+c.p.c+'">Ouvrir '+esc(M.cls(c.p.c).n)+'</button>'+(c.q.c!==c.p.c?'<button class="btn ghost sm" data-a="cfix" data-v="'+c.q.c+'">Ouvrir '+esc(M.cls(c.q.c).n)+'</button>':'')+'</div></div>'}).join('');
}
M.A.cfix=function(c){S().ui.acls=c;S().ui.view='edt'};
M.views.conflits=conflitsView;

/* =====================================================================
   7. Vérifications automatiques et bandeaux (conflits, remplacements)
   ===================================================================== */
var ot=M.tick;
M.tick=function(){
  if(ot)ot();var s=S();if(!s.ui||!s.ui.role)return;if(window.MB_CLOUD&&s.ui.role!=='admin')return;
  var L=conflicts(),ch=false;s.cfk=s.cfk||{};
  L.forEach(function(c){if(s.cfk[c.key])return;s.cfk[c.key]=1;ch=true;
    var lab={prof:'Enseignant',salle:'Salle',classe:'Classe'}[c.type];
    var sp=s.notifs||(s.notifs=[]);var to=M.rcpt({can:'edtw'});
    if(to==='*'||to.length)sp.unshift({i:M.nid(),ts:Date.now(),k:'autre',t:'Conflit d’emploi du temps · '+lab,x:c.who+' : '+M.DAYS[c.p.d]+' '+c.p.h+' ('+M.cls(c.p.c).n+' et '+M.cls(c.q.c).n+')',to:to,v:'conflits',ba:null,by:'Système',rd:[]})});
  if(ch)M.save();
};
var oa=M.after;
M.after=function(){
  if(oa)oa();var s=S(),r=s.ui.role;if(!r||s.ui.view!=='home')return;var st=document.querySelector('main .stack');if(!st)return;
  var add=function(el){st.insertBefore(el,st.firstChild)};
  if(M.can('conf')){var n=conflicts().length;if(n){var b=document.createElement('button');b.className='now';b.setAttribute('data-auto','1');b.setAttribute('data-a','go');b.setAttribute('data-v','conflits');b.innerHTML='<span class="dot"></span><span><b>'+n+' conflit(s) d’emploi du temps</b><br><span class="small">Salle ou enseignant programmé deux fois au même créneau.</span></span>';add(b)}}
  var td=today(),lim=M.addDays(4),R=(s.rempl||[]).filter(function(x){return x.date>=td&&x.date<=lim}).sort(function(a,b){return a.date<b.date?1:-1});
  R.forEach(function(x){
    var te=teacher(x.tid),rp=x.rid&&teacher(x.rid),msg=null;
    if(r==='eleve'||r==='parent'){var c=M.CL[M.MY()],sl=x.slots.filter(function(z){return z[2]===c});if(sl.length)msg=(te?te.n:'Un professeur')+' est absent(e) le '+M.fdate(x.date,true)+' ('+sl.map(function(z){return z[1]}).join(', ')+') : '+(rp?'cours assuré par '+rp.n+'.':'cours non assuré.')}
    else if(r==='prof'){var me=M.T().id;if(x.rid===me)msg='Vous remplacez '+(te?te.n:'un collègue')+' le '+M.fdate(x.date,true)+' : '+x.slots.map(function(z){return z[1]+' '+M.cls(z[2]).n}).join(' ; ');else if(x.tid===me)msg='Votre absence du '+M.fdate(x.date,true)+' est enregistrée'+(rp?' (remplaçant : '+rp.n+').':'.')}
    if(!msg)return;var d=document.createElement('div');d.className='lock';d.setAttribute('data-auto','1');d.innerHTML=M.ic('alert')+'<span>'+esc(msg)+'</span>';add(d);
  });
};

M.conflicts=conflicts;M.diffRows=diffRows;M.tauxData=tauxData;
})();
