/* Version 14 : circuit de demandes (le destinataire reçoit, puis décide),
   décision motivée sur les justificatifs d'absence, filtres / recherche / tri. */
(function(){
'use strict';
var M=window.MC; if(!M)return;
var esc=M.esc;
function S(){return M.S}
function uidn(p){return p+Date.now().toString(36)+Math.random().toString(36).slice(2,5)}
function today(){return M.iso(new Date())}
Object.assign(M.TITLES,{dem:'Mes demandes',recues:'Demandes reçues'});

var POSN={proviseur:'Proviseur',de:'Directeur des études',sg:'Surveillant général',surv:'Surveillant',dvs:'Directeur de la vie scolaire',admin:'Administration'};
var TYPES={
  abs:{n:'Justification d’absence',pl:'Justifications'},
  rdv:{n:'Rendez-vous',pl:'Rendez-vous',d:'Demander à rencontrer la direction ou un enseignant.'},
  aut:{n:'Autorisation d’absence',pl:'Autorisations',d:'Prévenir à l’avance d’une absence ou d’une sortie.'},
  doc:{n:'Document officiel',pl:'Documents',d:'Certificat, attestation ou bulletin officiel (avec code QR).'},
  note:{n:'Rectification de note',pl:'Notes',d:'Demander à un enseignant de revoir une note.'}
};
var DOCS=[['cert','Certificat de scolarité'],['assid','Attestation d’assiduité'],['pass','Attestation de passage'],['bul1','Bulletin officiel · trimestre 1'],['bul2','Bulletin officiel · trimestre 2'],['bul3','Bulletin officiel · trimestre 3']];
function docLabel(x){return (DOCS.filter(function(d){return d[0]===x})[0]||[0,x])[1]}

/* ---------- qui est concerné ---------- */
function myKids(){var u=S().ui;return u.role==='parent'&&u.kids&&u.kids.length?u.kids:[M.MY()]}
function isRequester(){var r=S().ui.role;return r==='eleve'||r==='parent'}
function mine(d){var u=S().ui,to=d.to||{}; // une fiche mal formée ne doit pas bloquer l'écran
  if(u.role==='prof')return !!(to.tid&&to.tid===u.tid);
  if(u.role==='admin')return !!(to.pos&&[].concat(to.pos).indexOf(u.pos)>-1);
  return false}
function canRecv(){var u=S().ui;return u.role==='prof'||(u.role==='admin'&&!!POSN[u.pos])}
function inbox(){
  var s=S(),L=s.dem.filter(mine).map(function(d){return {ref:'dem:'+d.id,k:d.k,sid:d.sid,txt:d.txt,extra:d.extra,st:d.st,dec:d.dec,ts:d.ts,by:d.by,d:d}});
  if(M.can('absw'))s.absences.forEach(function(a){if(!a.motif||a.status==='Non justifiée')return;
    L.push({ref:'abs:'+a.id,k:'abs',sid:a.sid,txt:a.motif,extra:{when:a.date,subj:a.s,kind:a.kind,att:a.att},st:a.status==='En attente'?'En attente':a.status==='Justifiée'?'Acceptée':'Refusée',dec:a.dec,ts:new Date(a.date+'T12:00:00').getTime(),by:'',a:a})});
  return L.sort(function(a,b){return b.ts-a.ts});
}
function pendingCount(){return canRecv()?inbox().filter(function(x){return x.st==='En attente'}).length:0}
function stPill(st){return '<span class="pill '+(st==='Acceptée'?'ok':st==='Refusée'?'bad':'info')+'">'+st+'</span>'}

/* ---------- menu et bandeau ---------- */
var om=M.menu;
M.menu=function(x){om(x);
  if(isRequester())x.push(['dem','Mes demandes','chat']);
  if(canRecv()){var n=pendingCount();x.push(['recues','Demandes reçues'+(n?' ('+n+')':''),'bell'])}
};
var oa=M.after;
M.after=function(){
  if(oa)oa();var s=S();
  if(s.ui.view!=='home'||!canRecv())return;var n=pendingCount(),st=document.querySelector('main .stack');
  if(!n||!st)return;
  var b=document.createElement('button');b.className='now';b.setAttribute('data-auto','1');b.setAttribute('data-a',s.ui.role==='prof'?'recuesgo':'go');b.setAttribute('data-v','recues');
  b.innerHTML='<span class="dot"></span><span><b>'+n+' demande(s) en attente de votre décision</b><br><span class="small">Justificatifs, rendez-vous, documents… Touchez pour les traiter.</span></span>';
  st.insertBefore(b,st.firstChild);
};

/* ---------- côté demandeur : Mes demandes ---------- */
function demView(){
  if(!isRequester())return M.DENY;
  var s=S(),id=M.MY(),L=s.dem.filter(function(d){return d.sid===id}).sort(function(a,b){return b.ts-a.ts});
  var h='<div class="card"><h3>Faire une demande</h3><p class="small muted" style="margin:0">La demande est transmise à la personne concernée. Vous recevez sa réponse ici et par notification.</p><div class="stack" style="gap:8px;margin-top:10px">'+
    ['rdv','aut','doc','note'].map(function(k){return '<button class="item" style="background:none;border:1px solid var(--line);border-radius:12px;text-align:left;width:100%" data-a="demnew" data-v="'+k+'"><div class="grow" style="flex:1"><div class="b">'+TYPES[k].n+'</div><div class="xs muted">'+TYPES[k].d+'</div></div></button>'}).join('')+
    '</div><p class="xs muted" style="margin:10px 0 0">Pour justifier une absence, utilisez l’écran « Absences » : la décision y apparaît aussi.</p></div>';
  h+='<div class="card list"><h3>Mes demandes · '+esc(M.STUD[id])+'</h3>'+(L.length?L.map(function(d){
    var ex=d.extra||{},det=[];if(d.k==='doc')det.push(docLabel(ex.doc));if(ex.when)det.push('Pour le '+M.fdate(ex.when,true));if(ex.subj)det.push(esc(M.sub(ex.subj).n));
    return '<div class="item" style="display:block"><div class="row between"><b>'+TYPES[d.k].n+'</b>'+stPill(d.st)+'</div><div class="small muted">À : '+esc(d.toLabel)+' · '+M.fdate(M.iso(new Date(d.ts)))+(det.length?' · '+det.join(' · '):'')+'</div><div class="small" style="margin-top:4px">'+esc(d.txt)+'</div>'+
     (d.dec?'<div class="small" style="margin-top:6px;padding:8px;border-radius:10px;background:var(--soft)"><b>Réponse de '+esc(d.dec.by)+' :</b> '+esc(d.dec.why||(d.st==='Acceptée'?'Accord.':'—'))+(d.dec.prop?'<br>Proposition : '+esc(d.dec.prop):'')+'</div>':'<div class="xs muted" style="margin-top:6px">En attente de réponse.</div>')+
     (d.k==='doc'&&d.st==='Acceptée'?'<button class="btn sm" style="margin-top:8px" data-a="dlreq" data-v="'+d.id+'">Télécharger en PDF</button>':'')+'</div>'}).join(''):'<p class="muted small">Aucune demande pour le moment.</p>')+'</div>';
  return h;
}
M.A.demnew=function(k){
  var s=S(),c=M.CL[M.MY()],opts='',extra='';
  var teachers=M.TEACH.filter(function(t){return t.cl.indexOf(c)>-1});
  if(k==='rdv'){opts=[['pos:proviseur','Proviseur'],['pos:de','Directeur des études'],['pos:sg','Surveillant général']].concat(teachers.map(function(t){return ['tid:'+t.id,t.n+' · '+M.sub(t.s).n]}));
    extra='<label for="dx">Jour souhaité (facultatif)</label><input id="dx" type="date" min="'+today()+'">'}
  else if(k==='note'){opts=teachers.map(function(t){return ['tid:'+t.id,M.sub(t.s).n+' · '+t.n]});
    extra='<label for="dn">Évaluation concernée</label><input id="dn" placeholder="Ex. Devoir surveillé n°2">'}
  else if(k==='aut')extra='<label for="dx">Jour de l’absence</label><input id="dx" type="date" min="'+today()+'" value="'+M.addDays(1)+'">';
  else if(k==='doc')extra='<label for="dd">Document souhaité</label><select id="dd">'+DOCS.map(function(d){return '<option value="'+d[0]+'">'+d[1]+'</option>'}).join('')+'</select>';
  var fixed={aut:'Surveillant général',doc:'Administration'}[k];
  M.openSheet('<h3>'+TYPES[k].n+'</h3><p class="small muted">Pour : <b>'+esc(M.STUD[M.MY()])+'</b></p>'+
    (opts?'<label for="dr">Destinataire</label><select id="dr">'+opts.map(function(o){return '<option value="'+o[0]+'">'+esc(o[1])+'</option>'}).join('')+'</select>':'<p class="small">Destinataire : <b>'+fixed+'</b></p>')+extra+
    '<label for="dt">Message</label><textarea id="dt" rows="4" placeholder="Expliquez votre demande"></textarea><button class="btn block" style="margin-top:12px" data-a="demsend" data-v="'+k+'">Envoyer la demande</button>');
  return 'keep';
};
M.A.demsend=function(k){
  var s=S(),txt=M.val('dt');if(!txt){M.toast('Écrivez un message.');return 'keep'}
  var to,label,ex={};
  if(k==='aut'){to={pos:['sg','surv']};label='Surveillant général'}
  else if(k==='doc'){to={pos:['admin','proviseur','de']};label='Administration'}
  else{var v=M.val('dr')||'',p=v.split(':');if(p[0]==='tid'){to={tid:p[1]};var t=M.TEACH.filter(function(x){return x.id===p[1]})[0];label=t?t.n:'Enseignant'}else if(p[0]==='pos'){to={pos:[p[1]]};label=POSN[p[1]]}else{M.toast('Choisissez un destinataire.');return 'keep'}}
  if(k==='aut'||k==='rdv'){var dx=M.val('dx');if(k==='aut'&&!dx){M.toast('Indiquez le jour.');return 'keep'}if(dx)ex.when=dx}
  if(k==='doc')ex.doc=M.val('dd');
  if(k==='note'){ex.eval=M.val('dn');var tt=M.TEACH.filter(function(x){return x.id===to.tid})[0];if(tt)ex.subj=tt.s}
  var d={id:uidn('d'),k:k,sid:M.MY(),by:s.ui.name,to:to,toLabel:label,txt:txt,extra:ex,st:'En attente',dec:null,ts:Date.now()};
  s.dem.push(d);
  M.notify('autre','Nouvelle demande · '+TYPES[k].n,M.STUD[d.sid]+' ('+M.cls(M.CL[d.sid]).n+') : '+txt.slice(0,110),to,'recues');
  M.logA('autre','Demande envoyée · '+TYPES[k].n+' · '+M.STUD[d.sid]+' → '+label,M.CL[d.sid]);
  M.closeSheet();M.toast('Demande envoyée à '+label+'.');
};
M.A.dlreq=function(id){
  var d=S().dem.filter(function(x){return x.id===id})[0];
  if(!d||d.k!=='doc'||d.st!=='Acceptée'||myKids().indexOf(d.sid)<0)return 'keep';
  var x=d.extra.doc;if(x.indexOf('bul')===0)M.doBulPdf([d.sid],+x.slice(3));else M.doDocPdf(x,d.sid);return 'keep';
};
M.views.dem=demView;

/* ---------- côté destinataire : Demandes reçues + décision ---------- */
function recuesView(){
  if(!canRecv())return M.DENY;
  var s=S(),all=inbox(),ft=s.ui.rcf||'all',fs=s.ui.rcs||'wait',fc=s.ui.rcc||'all';
  var L=all.filter(function(x){return (ft==='all'||x.k===ft)&&(fs==='all'||(fs==='wait'?x.st==='En attente':x.st!=='En attente'))&&(fc==='all'||M.CL[x.sid]===fc)});
  var cnt=function(f){return all.filter(f).length};
  var chips=function(act,cur,arr){return '<div class="chips">'+arr.map(function(a){return '<button class="chip" data-a="'+act+'" data-v="'+a[0]+'" aria-pressed="'+(cur===a[0])+'">'+esc(a[1])+'</button>'}).join('')+'</div>'};
  var kinds=Object.keys(TYPES).filter(function(k){return all.some(function(x){return x.k===k})});
  var classes=M.CLASSES.filter(function(k){return all.some(function(x){return M.CL[x.sid]===k.id})});
  var h=chips('rcs',fs,[['wait','En attente ('+cnt(function(x){return x.st==='En attente'})+')'],['done','Traitées'],['all','Toutes']]);
  if(kinds.length>1)h+=chips('rcf',ft,[['all','Tous types']].concat(kinds.map(function(k){return [k,TYPES[k].pl]})));
  if(classes.length>1)h+=chips('rcc',fc,[['all','Toutes classes']].concat(classes.map(function(k){return [k.id,k.n]})));
  if(!L.length)return h+'<div class="card muted small">Aucune demande'+(fs==='wait'?' en attente de décision':'')+' pour ces filtres.</div>';
  return h+'<div class="card list">'+L.map(function(x){
    var ex=x.extra||{},det=[];if(x.k==='doc')det.push(docLabel(ex.doc));if(ex.when)det.push((x.k==='abs'?'Du ':'Pour le ')+M.fdate(ex.when,true));if(ex.subj)det.push(esc(M.sub(ex.subj).n));if(ex.eval)det.push(esc(ex.eval));
    return '<div class="item" style="display:block"><div class="row between"><b>'+TYPES[x.k].n+'</b>'+stPill(x.st)+'</div><div class="small"><b>'+esc(M.STUD[x.sid])+'</b> · '+esc(M.cls(M.CL[x.sid]).n)+(x.d?' · envoyée '+M.fdate(M.iso(new Date(x.ts))):'')+'</div>'+
     (det.length?'<div class="small muted">'+det.join(' · ')+'</div>':'')+'<div class="small" style="margin-top:4px">'+esc(x.txt)+'</div>'+(ex.att?'<div class="xs muted">Justificatif joint</div>':'')+
     (x.dec?'<div class="small" style="margin-top:6px;padding:8px;border-radius:10px;background:var(--soft)"><b>Décision de '+esc(x.dec.by)+' :</b> '+esc(x.dec.why||'—')+(x.dec.prop?'<br>Proposition : '+esc(x.dec.prop):'')+'</div>':'')+
     (x.st==='En attente'?'<button class="btn sm" style="margin-top:8px" data-a="demdec" data-v="'+x.ref+'">Décider</button>':'')+'</div>'}).join('')+'</div>';
}
M.A.rcs=function(v){S().ui.rcs=v};M.A.rcf=function(v){S().ui.rcf=v};M.A.rcc=function(v){S().ui.rcc=v};
function findRef(ref){var p=ref.split(':'),s=S();
  if(p[0]==='dem'){var d=s.dem.filter(function(x){return x.id===p[1]})[0];return d&&mine(d)?{kind:'dem',d:d}:null}
  if(p[0]==='abs'&&M.can('absw')){var a=s.absences.filter(function(x){return x.id===p[1]})[0];return a?{kind:'abs',a:a}:null}
  return null}
M.A.demdec=function(ref){
  var r=findRef(ref);if(!r)return 'keep';
  var sid=r.kind==='abs'?r.a.sid:r.d.sid,k=r.kind==='abs'?'abs':r.d.k,txt=r.kind==='abs'?r.a.motif:r.d.txt,ex=r.kind==='abs'?{when:r.a.date,subj:r.a.s}:r.d.extra||{};
  var prop=(k==='rdv')?'<label for="dp">Date et heure proposées (facultatif)</label><input id="dp" placeholder="Ex. mardi 9 h au bureau du proviseur">':'';
  M.openSheet('<h3>'+TYPES[k].n+'</h3><p class="small"><b>'+esc(M.STUD[sid])+'</b> · '+esc(M.cls(M.CL[sid]).n)+(ex.when?' · '+M.fdate(ex.when,true):'')+'</p><p class="small" style="padding:8px;border-radius:10px;background:var(--soft)">'+esc(txt)+'</p>'+
    (k==='doc'?'<p class="small">Document : <b>'+esc(docLabel(ex.doc))+'</b>. Si vous acceptez, le demandeur pourra le télécharger en PDF avec son code QR.</p>':'')+prop+
    '<label for="dc">Commentaire (obligatoire en cas de refus)</label><textarea id="dc" rows="3" placeholder="Votre réponse au demandeur"></textarea><div class="row" style="gap:8px;margin-top:12px"><button class="btn" style="flex:1" data-a="demgo" data-v="'+ref+'|ok">Accepter</button><button class="btn danger" style="flex:1" data-a="demgo" data-v="'+ref+'|no">Refuser</button></div>');
  return 'keep';
};
M.A.absdec=function(v){var p=v.split(':');return M.A.demdec('abs:'+p[0])};
M.A.demgo=function(v){
  var q=v.split('|'),r=findRef(q[0]),ok=q[1]==='ok';if(!r)return 'keep';
  var why=M.val('dc'),pe=document.getElementById('dp'),prop=pe?pe.value.trim():'';
  if(!ok&&why.length<3){M.toast('Expliquez brièvement le refus.');return 'keep'}
  var dec={by:S().ui.name+' ('+(S().ui.role==='prof'?'Enseignant':POSN[S().ui.pos]||'')+')',ts:Date.now(),why:why,prop:prop},sid,k,lab;
  if(r.kind==='abs'){r.a.status=ok?'Justifiée':'Rejetée';r.a.dec=dec;sid=r.a.sid;k='abs'}
  else{if(r.d.st!=='En attente'){M.toast('Cette demande est déjà traitée.');return 'keep'}r.d.st=ok?'Acceptée':'Refusée';r.d.dec=dec;sid=r.d.sid;k=r.d.k}
  lab=TYPES[k].n;
  if(k==='doc'&&ok&&r.d&&r.d.extra&&r.d.extra.doc&&M.registerDoc)M.registerDoc(r.d.extra.doc,r.d.sid);
  M.notify(k==='abs'?'abs':'autre',lab+(ok?' acceptée':' refusée'),(k==='doc'&&ok?'Votre document est prêt : ouvrez « Mes demandes » pour le télécharger. ':'')+(why||'')+(prop?' · '+prop:''),{sid:sid},k==='abs'?'abs':'dem');
  M.logA(k==='abs'?'abs':'autre',lab+(ok?' acceptée':' refusée')+' · '+M.STUD[sid]+(why?' : '+why:''),M.CL[sid]);
  M.closeSheet();M.toast(ok?'Demande acceptée : le demandeur est prévenu.':'Demande refusée : le demandeur est prévenu.');
};
M.A.recuesgo=function(){var s=S(),t=M.T();if(s.ui.role==='prof'&&!s.ui.cls&&t&&t.cl&&t.cl.length)s.ui.cls=t.cl[0];s.ui.view='recues'};
M.views.recues=recuesView;
M.pendingCount=pendingCount;
})();
