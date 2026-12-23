/* Cahier de texte (professeurs → classe) et gestion des inscriptions (administration). */
(function(){
'use strict';
var M=window.MC; if(!M)return;
var esc=M.esc,E={cc:null,flt:'all'};
Object.assign(M.TITLES,{cdt:'Cahier de texte',insc:'Inscriptions'});
function S(){return M.S}
function role(){return S().ui.role}
function today(){return M.iso(new Date())}

/* ================= CAHIER DE TEXTE ================= */
function cdtList(c,s){return (S().cdt||[]).filter(function(e){return e.c===c&&(!s||e.s===s)}).sort(function(a,b){return a.d<b.d?1:a.d>b.d?-1:0})}
function entry(e,mine){
  return '<div class="card"><div class="row between"><b>'+esc(M.sub(e.s).n)+'</b><span class="small muted">'+M.fdate(e.d,true)+'</span></div>'
   +'<div style="margin-top:6px"><b>'+esc(e.t)+'</b></div>'
   +(e.x?'<div class="small" style="white-space:pre-wrap;margin-top:4px">'+esc(e.x)+'</div>':'')
   +M.files.chip(e)+(e.w?'<div class="small" style="margin-top:6px;padding:6px 8px;border-radius:8px;background:var(--gold-bg);color:var(--gold)"><b>À faire :</b> '+esc(e.w)+'</div>':'')
   +'<div class="xs muted" style="margin-top:6px">'+esc(e.by||'')+'</div>'
   +(mine?'<div class="row" style="margin-top:8px;gap:8px"><button class="btn ghost sm" data-a="cdted" data-v="'+e.id+'">Modifier</button><button class="btn ghost sm" data-a="cdtdel" data-v="'+e.id+'">Supprimer</button></div>':'')+'</div>';
}
function cdtView(){
  var r=role(),h='',c,s=null,list;
  if(r==='prof'){
    c=S().ui.cls; if(!c)return '<div class="card">Choisissez d’abord une classe dans « Mes classes ».</div>';
    s=M.T().s;
    h+='<div class="card"><h3>Nouveau cours · '+esc(M.sub(s).n)+' · '+esc(M.cls(c).n)+'</h3>'
     +'<label for="cd_d">Date du cours</label><input id="cd_d" type="date" value="'+today()+'">'
     +'<label for="cd_t">Titre / chapitre</label><input id="cd_t" placeholder="Ex. Chapitre 3 : les fonctions dérivées">'
     +'<label for="cd_x">Contenu du cours</label><textarea id="cd_x" rows="4" placeholder="Notions vues, exercices faits en classe…"></textarea>'
     +'<label for="cd_w">Travail à faire (facultatif)</label><input id="cd_w" placeholder="Ex. Exercices 4 et 5 page 62">'
     +'<label for="cd_f">Document du cours (facultatif : PDF, image, Word… 15 Mo maximum)</label><input id="cd_f" type="file">'
     +'<button class="btn block" style="margin-top:12px" data-a="cdtadd">Publier dans le cahier de texte</button></div>';
  }else if(r==='admin'){
    c=E.cc||M.CLASSES[0].id;
    h+='<div class="chips">'+M.CLASSES.map(function(k){return '<button class="chip" data-a="cdtc" data-v="'+k.id+'" aria-pressed="'+(k.id===c)+'">'+esc(k.n)+'</button>'}).join('')+'</div>';
  }else{c=M.CL[M.MY()]}
  list=cdtList(c,s);
  h+=list.length?list.map(function(e){return entry(e,r==='prof'&&e.by===S().ui.name)}).join(''):'<div class="card muted small">Aucun cours publié pour le moment.</div>';
  return h;
}
function cdtRead(){var d=M.val('cd_d')||today(),t=M.val('cd_t'),x=(document.getElementById('cd_x')||{}).value||'',w=M.val('cd_w');return {d:d,t:t,x:x.trim(),w:w}}
M.A.cdtc=function(v){E.cc=v};
M.A.cdtadd=function(){
  if(!M.ok())return 'keep';var o=cdtRead();if(!o.t){M.toast('Indiquez le titre du cours.');return 'keep'}
  var c=S().ui.cls,s=M.T().s,fi=document.getElementById('cd_f'),at=M.files.attach(fi&&fi.files&&fi.files[0]);
  if(at===false)return 'keep';
  S().cdt=S().cdt||[];
  var en={id:M.uid('c'),c:c,s:s,d:o.d,t:o.t,x:o.x,w:o.w,by:S().ui.name||''};
  if(at){en.fid=at.fid;en.fn=at.fn;en.fm=at.fm;en.fz=at.fz}
  S().cdt.push(en);
  M.logA('pub','Cahier de texte · '+M.sub(s).n+' · '+M.cls(c).n+' : '+o.t);
  M.notify('cours','Cahier de texte · '+M.sub(s).n,o.t+(o.w?' · À faire : '+o.w:''),{cls:c},'cdt');
  M.toast('Cours publié.');
};
M.A.cdtdel=function(v){if(!M.ok())return 'keep';var e=(S().cdt||[]).filter(function(x){return x.id===v})[0];if(!e||e.by!==S().ui.name)return 'keep';S().cdt=S().cdt.filter(function(x){return x.id!==v});if(e.fid)M.files.remove(e.fid);M.logA('pub','Cahier de texte supprimé : '+e.t)};
M.A.cdted=function(v){
  var e=(S().cdt||[]).filter(function(x){return x.id===v})[0];if(!e||!M.ok()||e.by!==S().ui.name)return 'keep';
  M.openSheet('<h3>Modifier le cours</h3><label for="cd_d">Date</label><input id="cd_d" type="date" value="'+e.d+'"><label for="cd_t">Titre</label><input id="cd_t" value="'+esc(e.t)+'"><label for="cd_x">Contenu</label><textarea id="cd_x" rows="4">'+esc(e.x||'')+'</textarea><label for="cd_w">Travail à faire</label><input id="cd_w" value="'+esc(e.w||'')+'"><button class="btn block" style="margin-top:12px" data-a="cdtsave" data-v="'+e.id+'">Enregistrer</button><button class="btn ghost block" style="margin-top:8px" data-a="close">Annuler</button>');
  return 'keep';
};
M.A.cdtsave=function(v){
  var e=(S().cdt||[]).filter(function(x){return x.id===v})[0],o=cdtRead();if(!e||e.by!==S().ui.name)return 'keep';
  if(!o.t){M.toast('Indiquez le titre.');return 'keep'}
  e.d=o.d;e.t=o.t;e.x=o.x;e.w=o.w;M.logA('pub','Cahier de texte modifié : '+o.t);M.closeSheet();M.toast('Modifié.');
};

/* ================= INSCRIPTIONS ================= */
var PCS=[['acte','Acte de naissance',1],['photo','Photo d’identité',1],['cert','Certificat de scolarité / dernier bulletin',1],['sante','Carnet de santé ou vaccination',0],['pay','Reçu des frais d’inscription',0]];
function list(){S().insc=S().insc||[];return S().insc}
function find(id){return list().filter(function(d){return d.id===id})[0]}
function missing(d){return PCS.filter(function(p){return p[2]&&!(d.pcs&&d.pcs[p[0]])}).map(function(p){return p[1]})}
function pill(d){var m=missing(d).length;
  if(d.st==='Validée')return '<span class="pill ok">Validée</span>';
  if(d.st==='Refusée')return '<span class="pill bad">Refusée</span>';
  return m?'<span class="pill warn">Incomplet · '+m+' pièce(s) manquante(s)</span>':'<span class="pill info">Complet · à valider</span>'}
function inscView(){
  if(!M.canAdd())return M.DENY;
  var L=list(),f=E.flt,n={all:L.length,en:0,ok:0,re:0};
  L.forEach(function(d){if(d.st==='Validée'){n.ok++;if(d.sid0!=null)n.re++}else if(d.st!=='Refusée')n.en++});
  var shown=L.filter(function(d){return f==='all'||(f==='en'&&d.st!=='Validée'&&d.st!=='Refusée')||(f==='ok'&&d.st==='Validée')}).slice().reverse();
  return '<div class="stats"><div class="card"><div class="small muted">En cours</div><b style="font-size:26px">'+n.en+'</b></div><div class="card"><div class="small muted">Validées</div><b style="font-size:26px">'+n.ok+'</b></div><div class="card"><div class="small muted">dont réinscriptions</div><b style="font-size:26px">'+n.re+'</b></div></div>'
   +'<div class="row" style="gap:8px"><button class="btn" style="flex:1" data-a="insnew" data-v="n">Nouvelle inscription</button><button class="btn ghost" style="flex:1" data-a="insnew" data-v="r">Réinscription</button></div>'
   +'<div class="chips">'+[['all','Tous'],['en','En cours'],['ok','Validées']].map(function(x){return '<button class="chip" data-a="insflt" data-v="'+x[0]+'" aria-pressed="'+(f===x[0])+'">'+x[1]+'</button>'}).join('')+'</div>'
   +(shown.length?'<div class="card list">'+shown.map(function(d){return '<button class="item" style="background:none;border:0;border-bottom:1px solid var(--line);text-align:left;width:100%" data-a="insopen" data-v="'+d.id+'"><div class="grow" style="flex:1;min-width:0"><div class="b small">'+esc(d.n)+'</div><div class="xs muted">'+esc(M.cls(d.c).n)+' · '+(d.rein?'Réinscription':'Nouvelle inscription')+' · '+M.fdate(d.dt,true)+'</div><div style="margin-top:4px">'+pill(d)+'</div></div></button>'}).join('')+'</div>':'<div class="card muted small">Aucun dossier.</div>');
}
function opts(a,sel){return a.map(function(o){return '<option value="'+o[0]+'"'+(o[0]===sel?' selected':'')+'>'+esc(o[1])+'</option>'}).join('')}
M.A.insflt=function(v){E.flt=v};
M.A.insnew=function(v){
  if(!M.canAdd())return 'keep';
  var rein=v==='r',ex='';
  if(rein){var ids=[];M.CLASSES.forEach(function(k){M.SI(k.id).forEach(function(i){ids.push([String(i),M.STUD[i]+' · '+k.n])})});
    ex='<label for="i_e">Élève déjà inscrit</label><select id="i_e">'+opts(ids,'')+'</select>'}
  M.openSheet('<h3>'+(rein?'Réinscription':'Nouvelle inscription')+'</h3>'+ex
   +(rein?'':'<label for="i_n">Nom complet de l’élève</label><input id="i_n" placeholder="Nom Prénom">')
   +'<label for="i_c">Classe demandée</label><select id="i_c">'+opts(M.CLASSES.map(function(k){return [k.id,k.n]}),'')+'</select>'
   +(rein?'':'<div class="row"><div style="flex:1"><label for="i_x">Sexe</label><select id="i_x"><option value="F">Féminin</option><option value="M">Masculin</option></select></div><div style="flex:1"><label for="i_r">Statut</label><select id="i_r"><option value="N">N · Nouveau</option><option value="R">R · Redoublant</option><option value="T">T · Transféré</option></select></div></div><label for="i_d">Date de naissance</label><input id="i_d" type="date"><label for="i_p">Lieu de naissance</label><input id="i_p"><label for="i_t">Nationalité</label><input id="i_t" value="Gabonaise">')
   +'<label for="i_g">Parent / tuteur</label><input id="i_g"><label for="i_h">Téléphone du parent</label><input id="i_h" type="tel" inputmode="tel"><label for="i_o">Observations (facultatif)</label><input id="i_o">'
   +'<button class="btn block" style="margin-top:12px" data-a="inssave" data-v="'+(rein?'r':'n')+'">Créer le dossier</button><button class="btn ghost block" style="margin-top:8px" data-a="close">Annuler</button>');
  return 'keep';
};
M.A.inssave=function(v){
  if(!M.canAdd())return 'keep';var d={id:M.uid('i'),dt:today(),st:'En cours',pcs:{},c:M.val('i_c'),g:M.val('i_g'),h:M.val('i_h'),o:M.val('i_o'),by:S().ui.name||''};
  if(v==='r'){var i=+M.val('i_e'),inf=S().info[i]||{};d.sid0=i;d.n=M.STUD[i];d.rein=true;d.x=inf.sex;d.r=inf.st==='R'?'R':'A';d.d=inf.dob;d.p=inf.pob;d.t=inf.nat;
    if(list().some(function(z){return z.sid0===i&&z.st!=='Refusée'&&z.yr===(S().year||'')})){M.toast('Cette réinscription existe déjà.');return 'keep'}}
  else{d.n=M.val('i_n');if(!d.n){M.toast('Nom complet requis.');return 'keep'}d.x=M.val('i_x');d.r=M.val('i_r');d.d=M.val('i_d');d.p=M.val('i_p');d.t=M.val('i_t')}
  d.yr=S().year||'';list().push(d);M.logA('eleve',(d.rein?'Réinscription : ':'Inscription : ')+d.n);M.closeSheet();
  setTimeout(function(){M.A.insopen(d.id);},0);M.toast('Dossier créé. Ajoutez maintenant les pièces.');
};
function compress(f,cb){var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){var k=Math.min(1,900/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.round(im.width*k);cv.height=Math.round(im.height*k);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);cb(cv.toDataURL('image/jpeg',.62))};im.onerror=function(){cb(null)};im.src=r.result};r.onerror=function(){cb(null)};r.readAsDataURL(f)}
M.A.insopen=function(id){
  var d=find(id);if(!d||!M.canAdd())return 'keep';var open=d.st!=='Validée'&&d.st!=='Refusée',m=missing(d);
  M.openSheet('<h3>'+esc(d.n)+'</h3><div class="small muted">'+esc(M.cls(d.c).n)+' · '+(d.rein?'Réinscription':'Nouvelle inscription')+' · '+M.fdate(d.dt,true)+'</div><div style="margin:6px 0">'+pill(d)+'</div>'
   +'<div class="small">Parent / tuteur : <b>'+esc(d.g||'—')+'</b> · '+esc(d.h||'—')+'</div>'+(d.o?'<div class="small">Observations : '+esc(d.o)+'</div>':'')
   +'<h3 style="margin-top:12px">Pièces du dossier</h3>'
   +PCS.map(function(p){var has=d.pcs&&d.pcs[p[0]];return '<div style="padding:8px 0;border-bottom:1px solid var(--line)"><div class="row between"><span class="small"><b>'+p[1]+'</b>'+(p[2]?'':' <span class="muted">(facultatif)</span>')+'</span><span class="small" style="color:'+(has?'var(--ok)':'var(--danger)')+'">'+(has?'Reçue':'Manquante')+'</span></div>'
     +(has?'<img src="'+has+'" alt="" style="max-width:100%;max-height:150px;border-radius:8px;margin-top:6px;border:1px solid var(--line)">':'')
     +(open?'<input type="file" accept="image/*" data-pc="'+p[0]+'" data-dos="'+d.id+'" style="margin-top:6px"'+'>':'')+'</div>'}).join('')
   +'<div class="xs muted" style="margin-top:6px">Photographiez le document avec le téléphone (images uniquement).</div>'
   +(open?'<button class="btn block" style="margin-top:12px" data-a="insval" data-v="'+d.id+'">'+(m.length?'Valider quand même':'Valider l’inscription')+'</button><button class="btn ghost block" style="margin-top:8px" data-a="insref" data-v="'+d.id+'">Refuser le dossier</button>':'')
   +'<button class="btn ghost block" style="margin-top:8px" data-a="close">Fermer</button>');
  return 'keep';
};
document.addEventListener('change',function(e){
  var t=e.target;if(!t||!t.getAttribute||!t.getAttribute('data-pc'))return;
  var d=find(t.getAttribute('data-dos')),k=t.getAttribute('data-pc'),f=t.files&&t.files[0];if(!d||!f)return;
  compress(f,function(u){if(!u){M.toast('Image illisible.');return}d.pcs=d.pcs||{};d.pcs[k]=u;M.save();M.A.insopen(d.id)})
});
M.A.insval=function(id){
  var d=find(id);if(!d||!M.canAdd())return 'keep';
  var m=missing(d);if(m.length&&!confirm('Pièces manquantes : '+m.join(', ')+'.\nValider quand même ?'))return 'keep';
  var i;
  if(d.rein){i=d.sid0;var inf=S().info[i]=S().info[i]||{};inf.st=d.r;inf.rein=d.yr||S().year||'oui';inf.out=false;M.CL[i]=d.c;if(d.g)inf.tut=d.g;if(d.h)inf.tel=d.h}
  else{i=M.STUD.length;M.STUD.push(d.n);M.CL.push(d.c);S().grades[i]={};M.SUBJ.forEach(function(s){S().grades[i][s.id]={t1:[],t2:[],t3:[]}});
    S().info[i]={sex:d.x,dob:d.d,pob:d.p||'—',nat:d.t||'Gabonaise',st:d.r,mat:M.matr(i),tut:d.g,tel:d.h,ins:d.dt}}
  if(d.pcs&&d.pcs.photo&&M.can('photo')){S().ph=S().ph||{};S().ph['s:'+i]=d.pcs.photo}
  d.sid=i;d.st='Validée';M.logA('eleve',(d.rein?'Réinscription validée : ':'Inscription validée : ')+d.n+' · '+M.cls(d.c).n);
  M.closeSheet();M.toast(d.rein?'Réinscription validée.':'Élève inscrit : '+d.n);
};
M.A.insref=function(id){var d=find(id);if(!d||!M.canAdd()||!confirm('Refuser ce dossier ?'))return 'keep';d.st='Refusée';M.logA('eleve','Dossier refusé : '+d.n);M.closeSheet()};

M.views.cdt=cdtView;M.views.insc=inscView;
var prev=M.menu;
M.menu=function(x){prev(x);var r=role();
  x.unshift(['cdt','Cahier de texte','book']);
  if(r==='admin'&&M.canAdd())x.unshift(['insc','Inscriptions','users'])};
})();
