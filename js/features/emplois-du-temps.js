/* Version 16 : atelier de conception des emplois du temps
   (grille hebdomadaire, disponibilités en direct, conflits, copie, génération
   automatique) et partage de chaque emploi du temps en image PNG. */
(function(){
'use strict';
var M=window.MC; if(!M)return;
var esc=M.esc;
function S(){return M.S}
Object.assign(M.TITLES,{edtlab:'Atelier emplois du temps'});
var DAYS=['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];
var DEFAULT_PERIODS=['07:30–09:30','09:45–11:45','12:00–14:00'];
var PAL=['#2fb67c','#4f8cff','#f2a33a','#e05a5a','#9b6bd6','#3cc0c9','#d6a24f','#8d9aa8','#c06bb5','#6bb26b'];
var DRAFT=null;
function rn(z){var v=String(z||'').toLowerCase().replace(/\s+/g,'');return v==='—'||v==='-'?'':v}
function start(h){return h.split('–')[0]}
function dur(h){var p=h.split('–').map(M.toM);return (p[1]-p[0])/60}
function colorOf(sid){var i=M.SUBJ.map(function(s){return s.id}).indexOf(sid);return PAL[(i<0?0:i)%PAL.length]}
function teacher(id){return M.TEACH.filter(function(t){return t.id===id})[0]}
function short(n){return String(n||'').replace(/^(M\.|Mme|Mlle)\s+/,'')}

/* ---------- données ---------- */
function ensure(c){var s=S();s.edt=s.edt||{};s.edt[c]=s.edt[c]||[[],[],[],[],[],[]];return s.edt[c]}
/* proposition automatique : DRAFT.weeks[classe] est une copie de la semaine, modifiable dans la grille.
   Rien n'est enregistré tant qu'on n'a pas touché « Enregistrer ». */
function drafting(c){return !!(DRAFT&&DRAFT.acc===S().ui.acc&&S().ui.view==='edtlab'&&DRAFT.weeks[c])}
function week(c){return drafting(c)?DRAFT.weeks[c]:ensure(c)}
function taught(c){return M.SJ(c).filter(function(x){return !x.cd})}
function allSlots(){
  var out=[];M.CLASSES.forEach(function(k){((drafting(k.id)?DRAFT.weeks[k.id]:S().edt&&S().edt[k.id])||[]).forEach(function(day,d){day.forEach(function(x,ix){out.push({c:k.id,d:d,ix:ix,h:x[0],s:x[1],r:x[2],t:M.tOf(k.id,x)})})})});return out;
}
function periods(extra){
  var P=(S().periods&&S().periods.length?S().periods:DEFAULT_PERIODS).slice(),seen={};P.forEach(function(p){seen[p]=1});
  allSlots().forEach(function(x){if(!seen[x.h]){seen[x.h]=1;P.push(x.h)}});(extra||[]).forEach(function(h){if(!seen[h]){seen[h]=1;P.push(h)}});
  return P.sort(function(a,b){return start(a)<start(b)?-1:start(a)>start(b)?1:0});
}
function rooms(){
  var r=(window.MB_CLOUD?[]:['Salle 12','Labo 1','Labo 2','Terrain','Salle 8','Salle 4','Salle 2']).concat(S().rooms||[]),seen={};allSlots().forEach(function(x){if(rn(x.r))r.push(x.r)});
  return r.filter(function(x){var k=rn(x);if(!k||seen[k])return false;seen[k]=1;return true});
}
function same(a,ign){return ign&&a.c===ign.c&&a.d===ign.d&&a.h===ign.h}
function busyT(tid,d,h,ign){var f=allSlots().filter(function(x){return x.t===tid&&x.d===d&&M.ov(x.h,h)&&!same(x,ign)})[0];return f?f.c:null}
function busyR(r,d,h,ign){if(!rn(r))return null;var f=allSlots().filter(function(x){return rn(x.r)===rn(r)&&x.d===d&&M.ov(x.h,h)&&!same(x,ign)})[0];return f?f.c:null}
function busyC(c,d,h,ign){return allSlots().some(function(x){return x.c===c&&x.d===d&&M.ov(x.h,h)&&!same(x,ign)})}
function confKeys(){var o={};(M.conflicts?M.conflicts():[]).forEach(function(c){o[c.p.c+'|'+c.p.d+'|'+c.p.h]=1;o[c.q.c+'|'+c.q.d+'|'+c.q.h]=1});return o}
function lab(){var s=S();if(!s.ui.lab)s.ui.lab={m:'c',id:null};var L=s.ui.lab;
  if(L.m==='c'&&!M.CLASSES.some(function(k){return k.id===L.id}))L.id=(M.CLASSES[0]||{}).id;
  if(L.m==='t'&&!teacher(L.id))L.id=(M.TEACH[0]||{}).id;if(L.m==='r'&&rooms().map(rn).indexOf(rn(L.id))<0)L.id=rooms()[0];return L}
function nameOf(m,id){return m==='c'?M.cls(id).n:m==='t'?(teacher(id)?teacher(id).n+' · '+M.sub(teacher(id).s).n:id):id}

/* ---------- grille ---------- */
function isNew(x){if(!drafting(x.c))return false;var o=((S().edt&&S().edt[x.c])||[])[x.d]||[];return !o.some(function(y){return y[0]===x.h&&y[1]===x.s})}
function gridFor(m,id){
  var items=allSlots().filter(function(x){return m==='c'?x.c===id:m==='t'?x.t===id:rn(x.r)===rn(id)}).map(function(x){return Object.assign({draft:isNew(x)},x)});
  var P=periods(items.map(function(x){return x.h})),cells=DAYS.map(function(){return P.map(function(){return []})});
  items.forEach(function(x){var pi=P.indexOf(x.h);if(pi>=0&&cells[x.d])cells[x.d][pi].push(x)});
  return {P:P,cells:cells,items:items};
}
function cellHtml(m,x){
  var t=teacher(x.t),l1=M.sub(x.s).n,l2=m==='c'?(t?short(t.n):'NC'):m==='t'?M.cls(x.c).n:M.cls(x.c).n+' · '+short(t?t.n:''),l3=m==='r'?l1:x.r;
  if(m==='r'){l1=M.cls(x.c).n;l3=M.sub(x.s).n}
  return '<span class="tn">'+esc(l1)+'</span><span class="ts">'+esc(l2)+'</span>'+(l3&&rn(l3)?'<span class="tr">'+esc(l3)+'</span>':'');
}
function gridHtml(m,id,edit){
  var G=gridFor(m,id),ck=confKeys();
  var h='<div class="scroll-x"><div class="tt"><div class="tc"></div>'+DAYS.map(function(d){return '<div class="td">'+d.slice(0,3)+'.</div>'}).join('');
  G.P.forEach(function(p,pi){
    h+='<div class="tp">'+p.split('–')[0]+'<br><small>'+p.split('–')[1]+'</small></div>';
    DAYS.forEach(function(_,d){var L=G.cells[d][pi];
      if(L.length){h+='<div class="tcg">'+L.map(function(x){var bad=!drafting(x.c)&&ck[x.c+'|'+x.d+'|'+x.h];
        var cls='tcell'+(x.draft?' draft':'')+(bad?' bad':''),st='style="--c:'+colorOf(x.s)+'"';
        return (edit&&m==='c')?'<button class="'+cls+'" '+st+' data-a="cell" data-v="'+d+'|'+esc(x.h)+'">'+cellHtml(m,x)+(bad?'<em>!</em>':'')+'</button>':'<div class="'+cls+'" '+st+'>'+cellHtml(m,x)+(bad?'<em>!</em>':'')+'</div>'}).join('')+'</div>'}
      else h+=(edit&&m==='c'&&!G.items.some(function(x){return x.d===d&&M.ov(x.h,p)}))?'<button class="tcell empty" data-a="cell" data-v="'+d+'|'+esc(p)+'" aria-label="Ajouter un cours le '+DAYS[d]+' '+p+'">+</button>':'<div class="tcell empty"></div>'});
  });
  return h+'</div></div>';
}
function labView(){
  var s=S(),u=s.ui;if(u.role!=='admin'||!(M.can('edt')||M.can('edtw')))return M.DENY;
  var L=lab(),W=M.can('edtw'),m=L.m,id=L.id;
  if(!M.CLASSES.length)return '<div class="card muted small">Créez d’abord une classe (menu Plus → Structure).</div>';
  if(id==null)return '<div class="chips"><button class="chip" data-a="labm" data-v="c">Par classe</button></div><div class="card muted small">Rien à afficher pour le moment.</div>';
  var h='<div class="chips">'+[['c','Par classe'],['t','Par enseignant'],['r','Par salle']].map(function(a){return '<button class="chip" data-a="labm" data-v="'+a[0]+'" aria-pressed="'+(m===a[0])+'">'+a[1]+'</button>'}).join('')+'</div>';
  var opts=m==='c'?M.CLASSES.map(function(k){return [k.id,k.n]}):m==='t'?M.TEACH.map(function(t){return [t.id,short(t.n)+' · '+M.subsOf(t).map(function(x){return M.sub(x).n}).join(', ')]}):rooms().map(function(r){return [r,r]});
  h+='<div class="chips">'+opts.map(function(o){return '<button class="chip" data-a="labid" data-v="'+esc(o[0])+'" aria-pressed="'+(id===o[0])+'">'+esc(o[1])+'</button>'}).join('')+'</div>';
  var G=gridFor(m,id),hours=0;G.items.forEach(function(x){hours+=dur(x.h)});
  var cf=M.conflicts?M.conflicts().filter(function(c){return m==='c'?(c.p.c===id||c.q.c===id):true}).length:0;
  if(!(DRAFT&&DRAFT.acc===u.acc))h+='<div class="kpis"><div class="kpi"><span class="kl">'+(m==='c'?'Heures par semaine':m==='t'?'Charge hebdomadaire':'Occupation')+'</span><b class="kv">'+M.fH(hours).replace('h00','h')+'</b></div><div class="kpi"><span class="kl">Cours programmés</span><b class="kv">'+G.items.length+'</b></div><button class="kpi" data-a="go" data-v="conflits"><span class="kl">Conflits (école)</span><b class="kv">'+(M.conflicts?M.conflicts().length:0)+'</b><span class="ks '+(cf?'dn2':'')+'">'+(cf?cf+' sur cette vue':'aucun ici')+'</span></button></div>';
  var D=m==='c'&&drafting(id);
  if(DRAFT&&DRAFT.acc===u.acc){var nb=0,cl=Object.keys(DRAFT.weeks);cl.forEach(function(c){DRAFT.weeks[c].forEach(function(day,d){day.forEach(function(x){if(isNew({c:c,d:d,h:x[0],s:x[1]}))nb++})})});
    h+='<div class="card wide edtdraft"><b>Proposition automatique · '+esc(cl.length===1?M.cls(cl[0]).n:cl.length+' classes')+'</b><p class="small" style="margin:4px 0 0">'+nb+' cours proposé(s), en pointillés. <b>Touchez un cours</b> pour changer le jour, les heures, la matière, le professeur ou la salle ; faites-le glisser pour le déplacer ; touchez « + » pour en ajouter. Rien n’est enregistré pour le moment.'+(DRAFT.miss.length?'<br><span style="color:var(--danger)">Non placés : '+esc(DRAFT.miss.join(' ; '))+'</span>':'')+'</p><div class="edtbtns"><button class="btn" data-a="genapply">Enregistrer'+(cl.length>1?' tout':' cet emploi du temps')+'</button><button class="btn ghost" data-a="genredo">Tout refaire</button>'+(cl.length===1?'<button class="btn ghost" data-a="labgen">Réglages</button>':'')+'<button class="btn ghost" data-a="gencancel">Annuler</button></div></div>'}
  if(W&&m==='c'&&!D)h+='<button class="btn ghost block" data-a="genauto">✨ Proposer automatiquement pour cette classe</button>';
  if(W&&m==='c')h+='<button class="btn block" data-a="cellnew">+ Ajouter un cours (jour, heure et durée au choix)</button>';
  h+='<div class="card wide"><h3>'+esc(nameOf(m,id))+'</h3>'+gridHtml(m,id,W)+(W&&m==='c'?'<p class="xs muted" style="margin:8px 0 0">Touchez une case vide pour ajouter un cours, une case remplie pour la modifier. Pour déplacer un cours, faites-le glisser vers une case vide (au doigt : appui long). Un « ! » rouge indique un conflit.</p>':'')+'</div>';
  if(!DRAFT)h+='<div class="btnrow2"><button class="btn" data-a="ttshare" data-v="'+m+':'+esc(id)+'">Partager en PNG</button><button class="btn ghost" data-a="ttdl" data-v="'+m+':'+esc(id)+'">Télécharger le PNG</button><button class="btn ghost" data-a="ttzip">Tout exporter (ZIP)</button></div>';
  if(W&&m==='c'&&!taught(id).length)h+='<div class="card small muted">Cette classe n’a pas encore de matières : le directeur des études les définit dans « Matières et coefficients ».</div>';
  if(W&&m==='c'&&!DRAFT)h+='<div class="btnrow2"><button class="btn" data-a="genall">Générer toutes les classes</button></div><div class="btnrow2"><button class="btn ghost" data-a="labgen">Réglages de la proposition</button><button class="btn ghost" data-a="labtools">Outils : copier, vider, horaires</button></div>';
  return h;
}
M.A.labm=function(v){var L=lab();L.m=v;L.id=null};
M.A.labid=function(v){lab().id=v};
M.views.edtlab=labView;

/* ---------- édition d'une case ---------- */
function tOptions(d,h,subj,cur,ign){var L=M.TEACH.filter(function(t){return !t.off&&M.subsOf(t).indexOf(subj)>-1});if(!L.length)return '<option value="">Professeur non enregistré dans l’application</option>';return L.map(function(t){var b=busyT(t.id,d,h,ign);return '<option value="'+t.id+'"'+(t.id===cur?' selected':'')+(b&&t.id!==cur?' disabled':'')+'>'+esc(t.n)+(b?' (occupé : '+esc(M.cls(b).n)+')':' · libre')+'</option>'}).join('')}
function rOptions(d,h,cur,ign){return '<option value="">— Aucune —</option>'+rooms().map(function(r){var b=busyR(r,d,h,ign);return '<option value="'+esc(r)+'"'+(rn(r)===rn(cur)?' selected':'')+(b&&rn(r)!==rn(cur)?' disabled':'')+'>'+esc(r)+(b?' (occupée : '+esc(M.cls(b).n)+')':'')+'</option>'}).join('')}
M.A.cell=function(v){
  var s=S(),L=lab();if(!M.can('edtw')||L.m!=='c')return 'keep';var p=v.split('|'),d=+p[0],h=p[1],c=L.id;if(!taught(c).length){M.toast('Définissez d’abord les matières de cette classe.');return 'keep'}
  var ex=(week(c)[d]||[]).filter(function(x){return x[0]===h})[0],ign=ex?{c:c,d:d,h:h}:null;
  var sj=ex?ex[1]:M.SJ(c).filter(function(x){return !x.cd})[0].id,tid=ex?M.tOf(c,ex):'',hh=h.split('–');
  M.openSheet('<h3>'+DAYS[d]+' · '+esc(M.cls(c).n)+'</h3><div id="cctx" data-c="'+c+'" data-d="'+d+'" data-old="'+(ex?esc(h):'')+'"></div><label for="cday">Jour</label><select id="cday">'+DAYS.map(function(n,i){return '<option value="'+i+'"'+(i===d?' selected':'')+'>'+n+'</option>'}).join('')+'</select><div class="row"><div style="flex:1"><label for="csh1">Début</label><input id="csh1" type="time" value="'+hh[0]+'"></div><div style="flex:1"><label for="csh2">Fin</label><input id="csh2" type="time" value="'+hh[1]+'"></div></div>'+M.durSel('csh1','csh2',hh[0],hh[1])+
    '<label for="csubj">Matière</label><select id="csubj">'+M.SJ(c).filter(function(x){return !x.cd}).map(function(x){return '<option value="'+x.id+'"'+(x.id===sj?' selected':'')+'>'+esc(x.n)+'</option>'}).join('')+'</select>'+
    '<label for="cteach">Enseignant</label><select id="cteach">'+tOptions(d,h,sj,tid,ign)+'</select><label for="croom">Salle</label><select id="croom">'+rOptions(d,h,ex?ex[2]:'',ign)+'</select><input id="croomx" placeholder="Autre salle (facultatif)" style="margin-top:6px">'+
    '<button class="btn block" style="margin-top:12px" data-a="cellsave" data-v="'+d+'|'+c+'|'+(ex?esc(h):'')+'">Enregistrer</button>'+(ex?'<button class="btn danger block" style="margin-top:8px" data-a="celldel" data-v="'+d+'|'+c+'|'+esc(h)+'">Retirer ce cours</button>':''));
  return 'keep';
};
document.addEventListener('change',function(e){
  var t=e.target;if(!t||['csubj','csh1','csh2','cday'].indexOf(t.id)<0)return;var cx=document.getElementById('cctx');if(!cx)return;
  var d=+document.getElementById('cday').value,old=cx.dataset.old,c=cx.dataset.c,h1=document.getElementById('csh1').value,h2=document.getElementById('csh2').value;if(!h1||!h2||h1>=h2)return;
  var h=h1+'–'+h2,ign=old?{c:c,d:+cx.dataset.d,h:old}:null,sj=document.getElementById('csubj').value,ct=document.getElementById('cteach'),cr=document.getElementById('croom'),pt=ct.value,pr=cr.value;
  ct.innerHTML=tOptions(d,h,sj,pt,ign);cr.innerHTML=rOptions(d,h,pr,ign);
});
M.A.cellnew=function(){var L=lab();if(!M.can('edtw')||L.m!=='c')return 'keep';var last=(week(L.id)[0]||[]).slice(-1)[0];var a=last?M.hm(M.toM(last[0].split('–')[1])+15):'07:30';return M.A.cell('0|'+a+'–'+M.hm(M.toM(a)+60))};
function notifyChange(c,d,hh,sj,tid,ro,what){
  var t=teacher(tid),tx=DAYS[d]+' '+hh+' : '+M.sub(sj).n+(t?' · '+t.n:'')+(rn(ro)?' · '+ro:'');
  M.notify('cours','Emploi du temps '+what+' · '+M.cls(c).n,tx,{cls:c},'edt');if(t)M.notify('autre','Emploi du temps '+what+' · '+M.cls(c).n,tx,{tid:tid},'edt');
}
M.A.cellsave=function(v){
  var p=v.split('|'),d0=+p[0],c=p[1],old=p[2];if(!M.can('edtw'))return 'keep';var d=document.getElementById('cday')?+M.val('cday'):d0;
  var h1=M.val('csh1'),h2=M.val('csh2'),sj=M.val('csubj'),tid=M.val('cteach'),ro=M.val('croomx')||M.val('croom')||'—',t=teacher(tid);
  if(!h1||!h2||h1>=h2){M.toast('Heures de début et de fin incorrectes.');return 'keep'}
  if(!sj||(tid&&(!t||t.off||M.subsOf(t).indexOf(sj)<0))||(!tid&&M.TEACH.some(function(x){return !x.off&&M.subsOf(x).indexOf(sj)>-1}))){M.toast('Choisissez un enseignant de cette matière.');return 'keep'}
  place({c:c,d0:d0,old:old,sj:sj,tid:tid,ro:ro,verbe:old?'modifié':'complété'},d,h1+'–'+h2);return 'keep';
};

/* ---------- placer un cours : conflits détaillés et prochain créneau libre ---------- */
var PENDING=null;
function ignOf(m){return m.old?{c:m.c,d:m.d0,h:m.old}:null}
function clashes(m,d,hh){
  var ign=ignOf(m),out=[];
  allSlots().forEach(function(x){
    if(x.d!==d||!M.ov(x.h,hh)||same(x,ign))return;
    var why=[];if(x.c===m.c)why.push('la classe a déjà un cours');if(m.tid&&x.t===m.tid)why.push('le professeur est occupé');if(rn(m.ro)&&rn(x.r)===rn(m.ro))why.push('la salle est occupée');
    if(why.length)out.push({x:x,why:why});
  });
  return out;
}
/* premier créneau, après celui demandé, où la classe, le professeur (et la salle) sont libres */
function nextFree(m,d,hh){
  var du=M.toM(hh.split('–')[1])-M.toM(hh.split('–')[0]),from=M.toM(hh.split('–')[0]);
  var starts=periods().map(function(q){return M.toM(q.split('–')[0])}).filter(function(v,i,a){return a.indexOf(v)===i}).sort(function(a,b){return a-b});
  for(var k=0;k<=6;k++){var day=(d+k)%6;if(k===6&&day!==d)day=d;
    for(var i=0;i<starts.length;i++){var st=starts[i];if(k===0&&st<=from)continue;if(st+du>20*60)continue;
      var h=M.hm(st)+'–'+M.hm(st+du);if(!clashes(m,day,h).length)return {d:day,h:h}}}
  return null;
}
function place(m,d,hh){
  var cf=clashes(m,d,hh);
  if(cf.length){
    PENDING=m;var n=nextFree(m,d,hh);
    M.openSheet('<h3>Créneau occupé</h3><p class="small muted">'+DAYS[d]+' '+hh+' : impossible de placer '+esc(M.sub(m.sj).n)+' ('+esc(M.cls(m.c).n)+').</p>'
      +cf.map(function(k){var x=k.x,t=teacher(x.t);return '<div class="card" style="border-color:var(--danger);margin-bottom:8px"><b style="color:var(--danger)">'+k.why.join(' et ').replace(/^l/,'L')+'</b><div class="small">Classe : <b>'+esc(M.cls(x.c).n)+'</b><br>Matière : '+esc(M.sub(x.s).n)+'<br>Professeur : '+esc(t?t.n:'non défini')+(rn(x.r)?'<br>Salle : '+esc(x.r):'')+'<br>Horaire : '+x.h+'</div></div>'}).join('')
      +(n?'<p class="small">Prochain créneau libre pour la classe et le professeur : <b>'+DAYS[n.d]+' '+n.h+'</b></p><button class="btn block" data-a="slotnext" data-v="'+n.d+'|'+n.h+'">Placer le '+DAYS[n.d].toLowerCase()+' à '+n.h.split('–')[0]+'</button>':'<p class="small muted">Aucun autre créneau libre cette semaine.</p>'));
    return false;
  }
  var t=teacher(m.tid),avant='';
  if(m.old){var o=week(m.c)[m.d0],ix=o.map(function(x){return x[0]}).indexOf(m.old);if(ix>-1)o.splice(ix,1)}
  var day=week(m.c)[d];day.push(m.tid?[hh,m.sj,m.ro,m.tid]:[hh,m.sj,m.ro]);day.sort(function(a,b){return a[0]<b[0]?-1:1});if(t&&!drafting(m.c)&&t.cl.indexOf(m.c)<0)t.cl.push(m.c);
  if(m.old&&(m.d0!==d||m.old!==hh))avant=' (avant : '+DAYS[m.d0]+' '+m.old.split('–')[0]+')';
  if(drafting(m.c)){PENDING=null;M.closeSheet();M.render();M.toast('Proposition modifiée.');return true}
  M.logA('edt','Emploi du temps '+m.verbe+' · '+M.cls(m.c).n+' · '+DAYS[d]+' '+hh+' · '+M.sub(m.sj).n+(t?' · '+t.n:'')+avant,m.c);
  notifyChange(m.c,d,hh,m.sj,m.tid,m.ro,m.verbe+avant);PENDING=null;M.save();M.closeSheet();M.render();M.toast(m.verbe==='déplacé'?'Cours déplacé.':m.old?'Cours modifié.':'Cours ajouté.');
  return true;
}
M.A.slotnext=function(v){var p=v.split('|');if(!M.can('edtw')||!PENDING)return 'keep';place(PENDING,+p[0],p[1]);return 'keep'};

/* ---------- glisser un cours vers une case vide (souris ou doigt) ---------- */
function moveOf(d,h){
  var c=lab().id,x=(week(c)[d]||[]).filter(function(y){return y[0]===h})[0];if(!x)return null;
  return {c:c,d0:d,old:h,sj:x[1],ro:x[2]||'—',tid:M.tOf(c,x)||'',verbe:'déplacé'};
}
function target(m,d,period){var du=M.toM(m.old.split('–')[1])-M.toM(m.old.split('–')[0]),st=M.toM(period.split('–')[0]);return M.hm(st)+'–'+M.hm(st+du)}
var DG=null,noClick=0;
function marks(m){ // pendant le déplacement : cases libres en vert, professeur occupé en rouge
  [].forEach.call(document.querySelectorAll('.tt .tcell.empty[data-v]'),function(e){
    var p=e.getAttribute('data-v').split('|'),cf=clashes(m,+p[0],target(m,+p[0],p[1]));
    var t=cf.filter(function(k){return m.tid&&k.x.t===m.tid})[0];
    e.classList.add(cf.length?'no':'yes');
    if(cf.length)e.setAttribute('data-why',t?'Prof occupé : '+M.cls(t.x.c).n:cf[0].why[0].indexOf('salle')>-1?'Salle occupée':'Classe occupée');
  });
}
function unmark(){[].forEach.call(document.querySelectorAll('.tt .tcell.empty'),function(e){e.classList.remove('yes','no','over');e.removeAttribute('data-why')})}
function start_(){
  if(!DG||DG.on)return;DG.on=true;var r=DG.el.getBoundingClientRect(),g=DG.el.cloneNode(true);g.removeAttribute('data-a');g.className+=' ghost';g.style.width=r.width+'px';g.style.height=r.height+'px';
  document.body.appendChild(g);DG.ghost=g;DG.el.classList.add('moving');marks(DG.m);follow(DG.x,DG.y);if(navigator.vibrate)try{navigator.vibrate(30)}catch(e){}
}
function follow(x,y){
  if(!DG||!DG.ghost)return;DG.ghost.style.left=(x-DG.ghost.offsetWidth/2)+'px';DG.ghost.style.top=(y-DG.ghost.offsetHeight/2)+'px';
  [].forEach.call(document.querySelectorAll('.tt .over'),function(e){e.classList.remove('over')});
  var u=document.elementFromPoint(x,y),c=u&&u.closest&&u.closest('.tt .tcell.empty[data-v]');DG.over=c||null;if(c)c.classList.add('over');
}
function end_(drop){
  if(!DG)return;var g=DG;DG=null;clearTimeout(g.timer);if(!g.on)return;noClick=Date.now();
  g.ghost.remove();g.el.classList.remove('moving');var cell=g.over;unmark();
  if(drop&&cell){var p=cell.getAttribute('data-v').split('|');place(g.m,+p[0],target(g.m,+p[0],p[1]))}
}
document.addEventListener('pointerdown',function(e){
  var el=e.target.closest&&e.target.closest('.tt button.tcell[data-a=cell]');
  if(!el||el.classList.contains('empty')||e.button>0||S().ui.view!=='edtlab'||!M.can('edtw'))return;
  var p=el.getAttribute('data-v').split('|'),m=moveOf(+p[0],p[1]);if(!m)return;
  DG={el:el,m:m,x:e.clientX,y:e.clientY,touch:e.pointerType!=='mouse',on:false};
  if(DG.touch)DG.timer=setTimeout(start_,350); // au doigt : appui long, pour laisser défiler
});
document.addEventListener('pointermove',function(e){
  if(!DG)return;var far=Math.abs(e.clientX-DG.x)+Math.abs(e.clientY-DG.y)>8;
  if(!DG.on){if(!far)return;if(DG.touch){clearTimeout(DG.timer);DG=null;return}DG.x=e.clientX;DG.y=e.clientY;start_()}
  follow(e.clientX,e.clientY);
});
document.addEventListener('pointerup',function(){end_(true)});
document.addEventListener('pointercancel',function(){end_(false)});
document.addEventListener('touchmove',function(e){if(DG&&DG.on){e.preventDefault();var t=e.touches[0];follow(t.clientX,t.clientY)}},{passive:false});
document.addEventListener('touchend',function(){end_(true)});
document.addEventListener('contextmenu',function(e){if(DG)e.preventDefault()});
document.addEventListener('click',function(e){if(Date.now()-noClick<350){e.stopPropagation();e.preventDefault()}},true);
M.A.celldel=function(v){
  var s=S(),p=v.split('|'),d=+p[0],c=p[1],h=p[2];if(!M.can('edtw'))return 'keep';var day=week(c)[d],ix=day.map(function(x){return x[0]}).indexOf(h);if(ix<0)return 'keep';
  var x=day.splice(ix,1)[0];if(drafting(c)){M.closeSheet();M.render();M.toast('Cours retiré de la proposition.');return 'keep'}M.logA('edt','Cours retiré · '+M.cls(c).n+' · '+DAYS[d]+' '+h+' · '+M.sub(x[1]).n,c);notifyChange(c,d,h,x[1],M.tOf(c,x),x[2],'retiré');M.closeSheet();M.toast('Cours retiré.');
};

/* ---------- outils : copier, vider, horaires ---------- */
function sure(id,label){var b=document.getElementById(id);if(b&&b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent=label;b.className='btn danger block';return true}return false}
M.A.labtools=function(){
  var L=lab();if(!M.can('edtw')||L.m!=='c')return 'keep';var P=S().periods&&S().periods.length?S().periods:DEFAULT_PERIODS;
  var dopt=function(sel){return DAYS.map(function(d,i){return '<option value="'+i+'"'+(i===sel?' selected':'')+'>'+d+'</option>'}).join('')};
  M.openSheet('<h3>Outils · '+esc(M.cls(L.id).n)+'</h3><div class="b small">Copier un jour</div><div class="row"><select id="cf">'+dopt(0)+'</select><span>→</span><select id="ct">'+dopt(1)+'</select></div><button class="btn ghost block" style="margin-top:8px" data-a="labcopy">Copier (les conflits sont ignorés)</button>'+
    '<div class="b small" style="margin-top:14px">Vider</div><div class="row"><select id="cv">'+dopt(0)+'</select><button class="btn ghost" id="cvb" data-a="labclear" data-v="d">Vider ce jour</button></div><button class="btn ghost block" style="margin-top:8px" id="cwb" data-a="labclear" data-v="w">Vider toute la semaine</button>'+
    '<div class="b small" style="margin-top:14px">Créneaux horaires proposés dans la grille</div>'+P.map(function(p,i){return '<div class="row between" style="margin-top:4px"><span>'+esc(p)+'</span><button class="btn ghost sm" data-a="perdel" data-v="'+i+'">Retirer</button></div>'}).join('')+
    '<div class="row" style="margin-top:8px"><input id="ph1" type="time" value="14:15"><input id="ph2" type="time" value="16:15"><button class="btn sm" data-a="peradd">Ajouter</button></div>'+M.durSel('ph1','ph2','14:15','16:15')+
    '<div class="b small" style="margin-top:14px">Remplir la journée jusqu’à</div><div class="row"><div style="flex:1"><label for="pfin">Fin de journée</label><input id="pfin" type="time" value="18:00"></div><div style="flex:1"><label for="pdur">Séances de</label><select id="pdur">'+M.durOpts(120,'—')+'</select></div></div><button class="btn ghost block" style="margin-top:8px" data-a="perfill">Ajouter ces créneaux</button>');
  return 'keep';
};
M.A.labcopy=function(){
  var s=S(),c=lab().id,f=+M.val('cf'),t=+M.val('ct');if(f===t){M.toast('Choisissez deux jours différents.');return 'keep'}
  var n=0,k=0;(ensure(c)[f]||[]).slice().forEach(function(x){var tid=M.tOf(c,x),bad=busyC(c,t,x[0])||busyT(tid,t,x[0])||busyR(x[2],t,x[0]);if(bad){k++;return}s.edt[c][t].push([x[0],x[1],x[2],tid]);n++});
  s.edt[c][t].sort(function(a,b){return a[0]<b[0]?-1:1});M.logA('edt','Jour copié · '+M.cls(c).n+' · '+DAYS[f]+' → '+DAYS[t]+' ('+n+' cours)',c);M.closeSheet();M.toast(n+' cours copié(s)'+(k?', '+k+' ignoré(s) pour conflit.':'.'));
};
M.A.labclear=function(v){
  var s=S(),c=lab().id;if(v==='d'){if(sure('cvb','Confirmer : vider ce jour'))return 'keep';var d=+M.val('cv');s.edt[c][d]=[];M.logA('edt','Jour vidé · '+M.cls(c).n+' · '+DAYS[d],c);M.toast(DAYS[d]+' vidé.')}
  else{if(sure('cwb','Confirmer : vider toute la semaine'))return 'keep';s.edt[c]=[[],[],[],[],[],[]];M.logA('edt','Emploi du temps vidé · '+M.cls(c).n,c);M.toast('Semaine vidée.')}
  M.closeSheet();
};
M.A.perdel=function(i){var s=S();s.periods=(s.periods&&s.periods.length?s.periods:DEFAULT_PERIODS).slice();s.periods.splice(+i,1);M.closeSheet();M.toast('Créneau retiré.')};
M.A.perfill=function(){var fin=M.val('pfin'),du=+M.val('pdur');if(!M.can('edtw'))return 'keep';if(!fin||!du){M.toast('Indiquez l’heure de fin et la durée.');return 'keep'}var s=S();s.periods=(s.periods&&s.periods.length?s.periods:DEFAULT_PERIODS).slice();
  var a=Math.max.apply(null,s.periods.map(function(p){return M.toM(p.split('–')[1])}))+15,end=M.toM(fin),n=0;while(a+30<=end){var b=Math.min(a+du,end),h=M.hm(a)+'–'+M.hm(b);if(s.periods.indexOf(h)<0){s.periods.push(h);n++}a=b+15}
  if(!n){M.toast('La journée va déjà jusqu’à cette heure.');return 'keep'}M.closeSheet();M.toast(n+' créneau(x) ajouté(s).')};
M.A.peradd=function(){var a=M.val('ph1'),b=M.val('ph2');if(!a||!b||a>=b){M.toast('Horaires incorrects.');return 'keep'}var s=S();s.periods=(s.periods&&s.periods.length?s.periods:DEFAULT_PERIODS).slice();var h=a+'–'+b;if(s.periods.indexOf(h)<0)s.periods.push(h);M.closeSheet();M.toast('Créneau ajouté.')};

/* ---------- génération automatique ---------- */
/* salle adaptée à la matière, parmi les salles réellement enregistrées */
function roomKind(name){var n=String(name||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  if(/\beps\b|sport|physique et sportive/.test(n))return /terrain|gymnase|stade/i;
  if(/svt|vie et de la terre|biologie|chimie|informatique/.test(n))return /labo|informatique/i;
  return /salle/i}
function hdOf(c,sj){var f=S().cfg[c]||{};return (f.hd&&f.hd[sj.id])||0}
function dayOf(c){var f=S().cfg[c]||{};return f.day||['07:30','18:00',0]}
function hwOf(c,sj){var f=S().cfg[c]||{};return f.hw&&f.hw[sj.id]!=null?f.hw[sj.id]:(sj.c>=3?2:1)}
M.A.labgen=function(){
  var L=lab();if(!M.can('edtw')||L.m!=='c')return 'keep';
  if(!taught(L.id).length){M.toast('Définissez d’abord les matières de cette classe.');return 'keep'}
  M.openSheet('<h3>Proposition automatique · '+esc(M.cls(L.id).n)+'</h3><p class="small muted">Indiquez le nombre de séances par semaine pour chaque matière. L’outil place les cours sans conflit (classe, enseignant, salle) et répartit les matières sur la semaine. Vous pouvez ensuite ajuster à la main.</p>'+
    M.SJ(L.id).filter(function(x){return !x.cd}).map(function(x){return '<div class="row between" style="margin-top:6px;gap:6px"><label for="hw_'+x.id+'" style="margin:0;flex:1">'+esc(x.n)+'</label><input id="hw_'+x.id+'" type="number" min="0" max="10" aria-label="Séances par semaine" value="'+hwOf(L.id,x)+'" style="width:64px"><select id="hd_'+x.id+'" aria-label="Durée d’une séance" style="width:130px">'+M.durOpts(hdOf(L.id,x),'habituelle')+'</select></div>'}).join('')+
    '<div class="b small" style="margin-top:12px">Journée (pour les durées choisies)</div><div class="row"><div style="flex:1"><label for="gd1">De</label><input id="gd1" type="time" value="'+dayOf(L.id)[0]+'"></div><div style="flex:1"><label for="gd2">À</label><input id="gd2" type="time" value="'+dayOf(L.id)[1]+'"></div></div><label class="row" style="margin-top:8px;color:var(--fg)"><input id="gnoon" type="checkbox" style="width:auto;min-height:0"'+(dayOf(L.id)[2]?' checked':'')+'> Aucun cours de 12:00 à 13:00</label>'+
    '<label class="row" style="margin-top:12px;color:var(--fg)"><input id="genrep" type="checkbox" style="width:auto;min-height:0"> Remplacer l’emploi du temps actuel de la classe</label><button class="btn block" style="margin-top:10px" data-a="gengo">Générer la proposition</button>');
  return 'keep';
};
function generate(c,hw,replace){
  var P=periods(),base=allSlots().filter(function(x){return !(replace&&x.c===c)}),placed=[],miss=[],cur=allSlots().filter(function(x){return x.c===c});
  var all=function(){return base.concat(placed)};
  var main=(function(){var cnt={};cur.forEach(function(x){if(/^salle/i.test(x.r||''))cnt[x.r]=(cnt[x.r]||0)+1});var k=Object.keys(cnt).sort(function(a,b){return cnt[b]-cnt[a]})[0];
    // sinon : la première salle que les autres classes n'utilisent pas comme salle principale
    if(!k){var taken=base.map(function(x){return rn(x.r)}),all_=rooms().filter(function(r){return /salle/i.test(r)});k=all_.filter(function(r){return taken.indexOf(rn(r))<0})[0]||all_[0]}return k||''})();
  var subs=M.SJ(c).filter(function(x){return !x.cd}).map(function(x){return {x:x,n:hw[x.id]||0}}).sort(function(a,b){return b.n-a.n||b.x.c-a.x.c});
  subs.forEach(function(it){
    var need=it.n-(replace?0:cur.filter(function(x){return x.s===it.x.id}).length),core=['math','fr','pc','svt','ang','philo'].indexOf(it.x.id)>-1;
    var ts=M.TEACH.filter(function(t){return !t.off&&M.subsOf(t).indexOf(it.x.id)>-1}),mine=ts.filter(function(t){return M.teaches(t,c,it.x.id)});if(mine.length)ts=mine; // on garde l'enseignant de la classe
    if(!ts.length)ts=[{id:'',cl:[c]}];
    for(var k=0;k<need;k++){
      var best=null;
      var du=hdOf(c,it.x),DY=dayOf(c),C=P;
      if(du){C=[];for(var m0=M.toM(DY[0]);m0+du<=M.toM(DY[1]);m0+=15)C.push(M.hm(m0)+'–'+M.hm(m0+du))}
      for(var d=0;d<6;d++)C.forEach(function(h,pi){
        if(d===5&&(du?M.toM(h.split('–')[1])>720:pi>1))return;
        if(du&&DY[2]&&M.ov(h,'12:00–13:00'))return;
        var zone=du?M.hm(M.toM(h.split('–')[0])-14)+'–'+M.hm(M.toM(h.split('–')[1])+14):h; // 15 min entre deux cours
        if(all().some(function(x){return x.c===c&&x.d===d&&M.ov(x.h,zone)}))return;
        var t=ts.filter(function(t){return !t.id||!all().some(function(x){return x.t===t.id&&x.d===d&&M.ov(x.h,h)})})[0];if(!t)return;
        var kd=roomKind(it.x.n),cand=(kd.source==='salle'&&main?[main]:[]).concat(rooms().filter(function(r){return kd.test(r)})),ro='—';
        for(var q=0;q<cand.length;q++){if(!all().some(function(x){return rn(x.r)&&rn(x.r)===rn(cand[q])&&x.d===d&&M.ov(x.h,h)})){ro=cand[q];break}}
        var sd=all().filter(function(x){return x.c===c&&x.s===it.x.id&&x.d===d}).length,load=all().filter(function(x){return x.c===c&&x.d===d}).length;
        var sc=sd*100+load*10+(du?pi/100:core?pi:(P.length-1-pi))+(d===5?40:0)+(ro==='—'?30:0);
        if(!best||sc<best.sc)best={sc:sc,d:d,h:h,s:it.x.id,r:ro,t:t.id,c:c};
      });
      if(!best){miss.push(it.x.n);continue}placed.push(best);
    }
  });
  return {c:c,slots:placed,miss:miss,replace:replace};
}
/* place les cours sur une copie, puis affiche la grille remplie */
function proposer(ids,rep){
  var weeks={},miss=[],skip=[];
  DRAFT=null;
  ids.forEach(function(c){
    if(!taught(c).length){skip.push(M.cls(c).n);return}
    DRAFT=DRAFT||{acc:S().ui.acc,weeks:weeks,miss:miss,rep:rep,ids:ids};
    var w=weeks[c]=rep?[[],[],[],[],[],[]]:JSON.parse(JSON.stringify(ensure(c)));
    var hw={};taught(c).forEach(function(x){hw[x.id]=hwOf(c,x)});
    var p=generate(c,hw,false);
    p.slots.forEach(function(x){w[x.d].push(x.t?[x.h,x.s,x.r,x.t]:[x.h,x.s,x.r])});
    w.forEach(function(d){d.sort(function(a,b){return a[0]<b[0]?-1:1})});
    if(p.miss.length)miss.push(M.cls(c).n+' : '+p.miss.join(', '));
  });
  if(!DRAFT){M.toast('Définissez d’abord les matières de la classe.');return false}
  if(skip.length)miss.push('sans matières : '+skip.join(', '));
  var L=lab();L.m='c';if(!weeks[L.id])L.id=Object.keys(weeks)[0];
  S().ui.view='edtlab';M.closeSheet();M.render();window.scrollTo(0,0);var mn=document.getElementById('main');if(mn)mn.scrollTop=0;
  return true;
}
M.A.genauto=function(){var L=lab();if(!M.can('edtw')||L.m!=='c')return 'keep';proposer([L.id],false);return 'keep'};
M.A.genredo=function(){if(!M.can('edtw')||!DRAFT)return 'keep';proposer(DRAFT.ids,true);return 'keep'};
M.A.gengo=function(){
  var c=lab().id,hw={},s=S();s.cfg[c]=s.cfg[c]||{sj:{},cond:1,cm:'auto',pp:''};s.cfg[c].hw=s.cfg[c].hw||{};
  M.SJ(c).filter(function(x){return !x.cd}).forEach(function(x){var n=Math.max(0,Math.min(10,parseInt(M.val('hw_'+x.id),10)||0));hw[x.id]=n;s.cfg[c].hw[x.id]=n;s.cfg[c].hd=s.cfg[c].hd||{};s.cfg[c].hd[x.id]=+M.val('hd_'+x.id)||0});
  var g1=M.val('gd1')||'07:30',g2=M.val('gd2')||'18:00';if(g1>=g2){M.toast('Journée : heures incorrectes.');return 'keep'}s.cfg[c].day=[g1,g2,document.getElementById('gnoon').checked?1:0];
  M.save();
  proposer([c],!!(document.getElementById('genrep')&&document.getElementById('genrep').checked));
  return 'keep';
};
M.A.genall=function(){
  if(!M.can('edtw'))return 'keep';
  M.openSheet('<h3>Générer les emplois du temps de toutes les classes</h3><p class="small muted">Chaque matière reçoit 2 séances par semaine si son coefficient est de 3 ou plus, sinon 1 (ou le nombre choisi pour la classe). La proposition s’affiche dans la grille : vous la vérifiez classe par classe avant d’enregistrer.</p><button class="btn block" data-a="genallgo" data-v="fill">Compléter les emplois du temps existants</button><button class="btn danger block" id="garep" style="margin-top:8px" data-a="genallgo" data-v="rep">Tout remplacer</button><button class="btn ghost block" style="margin-top:8px" data-a="close">Annuler</button>');
  return 'keep';
};
M.A.genallgo=function(v){if(!M.can('edtw'))return 'keep';proposer(M.CLASSES.map(function(k){return k.id}),v==='rep');return 'keep'};
M.A.gencancel=function(){DRAFT=null;M.closeSheet();M.render();M.toast('Proposition annulée.')};
/* enregistrement : la copie remplace la semaine de la classe */
function apply(c,w){
  var avant=JSON.stringify(ensure(c)),tl={},n=0;
  if(JSON.stringify(w)===avant)return 0;
  S().edt[c]=w;
  w.forEach(function(day){day.forEach(function(x){n++;var tid=M.tOf(c,x),t=teacher(tid);if(t&&!M.TEACH.some(function(z){return M.teaches(z,c,x[1])}))M.assign(t,c,x[1]);if(tid)tl[tid]=1})});
  M.logA('edt','Emploi du temps généré · '+M.cls(c).n+' · '+n+' cours',c);
  M.notify('cours','Nouvel emploi du temps · '+M.cls(c).n,'L’emploi du temps de la classe a été mis à jour.',{cls:c},'edt');
  Object.keys(tl).forEach(function(t){M.notify('autre','Emploi du temps mis à jour · '+M.cls(c).n,'Consultez vos nouveaux créneaux.',{tid:t},'edt')});
  return 1;
}
M.A.genapply=M.A.genlot=function(){
  if(!DRAFT||DRAFT.acc!==S().ui.acc||!M.can('edtw'))return 'keep';
  var D=DRAFT,n=0;DRAFT=null;Object.keys(D.weeks).forEach(function(c){n+=apply(c,D.weeks[c])});
  M.save();M.closeSheet();M.render();M.toast(n?'Emploi du temps enregistré'+(n>1?' pour '+n+' classes.':'.'):'Aucun changement à enregistrer.');
  return 'keep';
};

/* =====================================================================
   Export PNG, partage, ZIP
   ===================================================================== */
function loadImg(src){return new Promise(function(r){if(!src)return r(null);var i=new Image();i.onload=function(){r(i)};i.onerror=function(){r(null)};i.src=src})}
function wrap(ctx,text,w){var out=[],cur='';String(text).split(/\s+/).forEach(function(wd){var t=cur?cur+' '+wd:wd;if(ctx.measureText(t).width>w&&cur){out.push(cur);cur=wd}else cur=t});if(cur)out.push(cur);return out}
function hexA(hex,a){var n=parseInt(hex.slice(1),16);return 'rgba('+(n>>16)+','+((n>>8)&255)+','+(n&255)+','+a+')'}
async function ttCanvas(m,id,avecDraft){
  var G=gridFor(m,id,!avecDraft),W=1600,pad=40,left=150,top=200,colW=(W-left-pad)/6,rowH=132,H=top+60+G.P.length*rowH+70,cv=document.createElement('canvas');cv.width=W;cv.height=H;
  var x=cv.getContext('2d'),F='Inter, "Helvetica Neue", Arial, sans-serif',logo=await loadImg(M.logoUrl());
  x.fillStyle='#ffffff';x.fillRect(0,0,W,H);
  if(logo)x.drawImage(logo,pad,36,96,96);
  x.fillStyle='#0f2a1f';x.font='700 44px '+F;x.textBaseline='alphabetic';
  var title=m==='c'?'Emploi du temps · '+M.cls(id).n:m==='t'?'Emploi du temps · '+nameOf('t',id):'Occupation de la salle · '+id;
  x.fillText(title,pad+120,82);x.font='400 25px '+F;x.fillStyle='#4a5b52';
  x.fillText('Lycée Léonard Mbamakoue · Année scolaire '+(S().year||'2026-2027'),pad+120,122);
  if(m==='c'){var f=S().cfg[id]||{};if(f.pp){x.fillText('Professeur principal : '+f.pp,pad+120,156)}}
  var y0=top-20;x.fillStyle='#1f7a55';x.fillRect(pad,y0,W-2*pad,56);x.fillStyle='#fff';x.font='700 26px '+F;x.textAlign='center';
  DAYS.forEach(function(d,i){x.fillText(d,left+colW*i+colW/2,y0+37)});
  var gy=y0+56;
  G.P.forEach(function(p,pi){
    var ry=gy+pi*rowH;x.fillStyle=pi%2?'#f4f8f6':'#ffffff';x.fillRect(pad,ry,W-2*pad,rowH);
    x.fillStyle='#0f2a1f';x.font='700 26px '+F;x.textAlign='center';x.fillText(p.split('–')[0],pad+(left-pad)/2,ry+rowH/2-4);x.font='400 22px '+F;x.fillStyle='#4a5b52';x.fillText(p.split('–')[1],pad+(left-pad)/2,ry+rowH/2+26);
    DAYS.forEach(function(_,d){var L=G.cells[d][pi];if(!L.length)return;var h=(rowH-12)/L.length;
      L.forEach(function(it,k){var cx=left+colW*d+6,cy=ry+6+k*h,cw=colW-12,col=colorOf(it.s);
        x.fillStyle=hexA(col,0.2);rr(x,cx,cy,cw,h-4,14);x.fill();x.fillStyle=col;rr(x,cx,cy,8,h-4,4);x.fill();
        x.textAlign='left';x.fillStyle='#10261c';var tx=cx+22,mw=cw-34,ty=cy+32,fs=25;
        var t=teacher(it.t),l1=m==='r'?M.cls(it.c).n:M.sub(it.s).n,l2=m==='c'?(t?t.n:''):m==='t'?M.cls(it.c).n:M.sub(it.s).n+' · '+(t?short(t.n):''),l3=m==='r'?'':(rn(it.r)?it.r:'');
        x.font='700 '+fs+'px '+F;while(fs>16&&Math.max.apply(null,l1.split(/\s+/).map(function(w){return x.measureText(w).width}))>mw){fs--;x.font='700 '+fs+'px '+F}
        wrap(x,l1,mw).slice(0,2).forEach(function(l){x.fillText(l,tx,ty);ty+=fs+4});
        x.font='400 21px '+F;x.fillStyle='#34463c';wrap(x,l2,mw).slice(0,1).forEach(function(l){x.fillText(l,tx,ty);ty+=25});
        if(l3&&ty<cy+h-8){x.fillStyle='#5a6c62';x.fillText(l3,tx,ty)}
      })});
  });
  x.strokeStyle='#d5e0da';x.lineWidth=2;x.strokeRect(pad,y0,W-2*pad,56+G.P.length*rowH);
  x.fillStyle='#6a7b72';x.font='400 21px '+F;x.textAlign='left';x.fillText('Édité le '+new Date().toLocaleDateString('fr-FR',{day:'2-digit',month:'2-digit',year:'numeric'})+' · Mbamakoue Connect',pad,H-26);
  return cv;
}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath()}
function nz(s){return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}
function fname(m,id){return 'emploi-du-temps-'+nz(m==='c'?M.cls(id).n:m==='t'?(teacher(id)?teacher(id).n:id):'salle-'+id)+'.png'}
async function ttBlob(m,id){var cv=await ttCanvas(m,id);return new Promise(function(r){cv.toBlob(r,'image/png')})}
function saveBlob(name,blob){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},2000)}
async function share(m,id,dl){
  var blob=await ttBlob(m,id),name=fname(m,id),file=new File([blob],name,{type:'image/png'});
  if(!dl&&navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:'Emploi du temps'});return}catch(e){if(e&&e.name==='AbortError')return}}
  saveBlob(name,blob);
}
function split(v){var i=v.indexOf(':');return [v.slice(0,i),v.slice(i+1)]}
M.A.ttshare=function(v){var p=split(v);M.toast('Création de l’image…');share(p[0],p[1],false).catch(function(){M.toast('Création de l’image impossible.')});return 'keep'};
M.A.ttdl=function(v){var p=split(v);M.toast('Création de l’image…');share(p[0],p[1],true).then(function(){M.toast('Image enregistrée.')}).catch(function(){M.toast('Création de l’image impossible.')});return 'keep'};
/* ZIP sans compression */
var CRC=null;function crc32(u){if(!CRC){CRC=[];for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;CRC[n]=c>>>0}}var c2=0xFFFFFFFF;for(var i=0;i<u.length;i++)c2=CRC[(c2^u[i])&255]^(c2>>>8);return (c2^0xFFFFFFFF)>>>0}
function zip(files){
  var parts=[],cd=[],off=0,u32=function(v){return [v&255,v>>>8&255,v>>>16&255,v>>>24&255]},u16=function(v){return [v&255,v>>>8&255]},enc=new TextEncoder();
  var dt=new Date(),time=(dt.getHours()<<11)|(dt.getMinutes()<<5)|(dt.getSeconds()>>1),date=((dt.getFullYear()-1980)<<9)|((dt.getMonth()+1)<<5)|dt.getDate();
  files.forEach(function(f){var nm=enc.encode(f.name),crc=crc32(f.data),sz=f.data.length;
    var lh=new Uint8Array([0x50,0x4b,3,4].concat(u16(20),u16(0x0800),u16(0),u16(time),u16(date),u32(crc),u32(sz),u32(sz),u16(nm.length),u16(0)));
    parts.push(lh,nm,f.data);
    cd.push(new Uint8Array([0x50,0x4b,1,2].concat(u16(20),u16(20),u16(0x0800),u16(0),u16(time),u16(date),u32(crc),u32(sz),u32(sz),u16(nm.length),u16(0),u16(0),u16(0),u16(0),u32(0),u32(off))),nm);
    off+=lh.length+nm.length+sz});
  var cl=0;cd.forEach(function(b){cl+=b.length});
  var end=new Uint8Array([0x50,0x4b,5,6].concat(u16(0),u16(0),u16(files.length),u16(files.length),u32(cl),u32(off),u16(0)));
  return new Blob(parts.concat(cd,[end]),{type:'application/zip'});
}
M.A.ttzip=function(){
  M.toast('Création du ZIP…');
  (async function(){
    var files=[],jobs=[];M.CLASSES.forEach(function(k){jobs.push(['c',k.id,'classes/'])});
    M.TEACH.forEach(function(t){if(allSlots().some(function(x){return x.t===t.id}))jobs.push(['t',t.id,'enseignants/'])});
    for(var i=0;i<jobs.length;i++){var b=await ttBlob(jobs[i][0],jobs[i][1]);files.push({name:jobs[i][2]+fname(jobs[i][0],jobs[i][1]),data:new Uint8Array(await b.arrayBuffer())})}
    saveBlob('emplois-du-temps.zip',zip(files));M.toast(files.length+' emplois du temps exportés.');
  })().catch(function(){M.toast('Création du ZIP impossible.')});
  return 'keep';
};

/* ---------- menu, bouton de partage dans l'écran « Cours » ---------- */
var om=M.menu;
M.menu=function(x){om(x);var u=S().ui;if(u.role==='admin'&&(M.can('edt')||M.can('edtw')))x.push(['edtlab','Atelier emplois du temps','cal'])};
var oa=M.after;
M.after=function(){
  if(oa)oa();var u=S().ui;if(u.view!=='edt'||!u.role)return;var st=document.querySelector('main .stack');if(!st||st.querySelector('.ttshare'))return;
  var m,id;if(u.role==='prof'){m='t';id=M.T().id}else if(u.role==='admin'){m='c';id=(u.acls&&u.acls!=='all')?u.acls:((M.CLASSES[0]||{}).id||'')}else{m='c';id=M.CL[M.MY()]}
  var b=document.createElement('div');b.className='btnrow2 ttshare noprint';b.setAttribute('data-auto','1');
  b.innerHTML='<button class="btn" data-a="ttshare" data-v="'+m+':'+esc(id)+'">Partager en PNG</button><button class="btn ghost" data-a="ttdl" data-v="'+m+':'+esc(id)+'">Télécharger l’image</button>'+(u.role==='admin'&&(M.can('edt')||M.can('edtw'))?'<button class="btn ghost" data-a="go" data-v="edtlab">Atelier de conception</button>':'');
  st.appendChild(b);
  if(u.role==='admin'&&M.can('edtw')){var top=document.createElement('button');top.className='btn block noprint ttshare';top.setAttribute('data-a','go');top.setAttribute('data-v','edtlab');top.textContent='Construire les emplois du temps (manuel ou automatique)';st.insertBefore(top,st.firstChild)}
};
})();
