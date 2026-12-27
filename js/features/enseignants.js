/* Rubrique Enseignants : recherche, matières et classes, affectation ailleurs, suppression. */
(function(){
'use strict';
var M=window.MC;if(!M)return;
var esc=M.esc,flt={q:'',c:'all'};
function S(){return M.S}
function allowed(){return S().ui.role==='admin'&&(M.can('comptes')||M.can('add'))}
function nz(s){return String(s==null?'':s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
function get(id){return M.TEACH.filter(function(t){return t.id===id})[0]}
function subjects(){return M.SUBJ.filter(function(s){return !s.cd})}
function subsTxt(t){return M.subsOf(t).map(function(x){return M.sub(x).n}).join(', ')}
function numeroter(){var n=0;M.TEACH.forEach(function(t){var m=/^ENS(\d+)$/.exec(t.mat||'');if(m)n=Math.max(n,+m[1])});var fait=false;
  M.TEACH.forEach(function(t){if(!t.mat){n++;t.mat='ENS'+('000'+n).slice(-4);fait=true}});if(fait)M.save()}
function row(t){
  var a=S().accounts.filter(function(x){return x.tid===t.id})[0],cl=[];M.affOf(t).forEach(function(x){var n=M.cls(x[0]).n;if(cl.indexOf(n)<0)cl.push(n)});
  return '<button class="item ens" style="background:none;border:0;border-bottom:1px solid var(--line);text-align:left;width:100%" data-a="ensopen" data-v="'+esc(t.id)+'" data-q="'+esc(nz(t.n+' '+(t.mat||'')+' '+subsTxt(t)))+'"><div class="grow" style="flex:1;min-width:0"><div class="b">'+esc(t.n)+'</div><div class="small muted">'+esc(t.mat||'')+' · '+esc(subsTxt(t))+'</div><div class="xs muted">'+esc(cl.join(', ')||'aucune classe')+'</div></div>'+(t.off?'<span class="pill bad">Affecté ailleurs</span>':'<span class="pill '+(a?'ok':'info')+'">'+(a?'@'+esc(a.u):'sans compte')+'</span>')+'</button>';
}
M.views.enseignants=function(){
  if(!allowed())return M.DENY;
  numeroter();
  var L=M.TEACH.filter(function(t){return flt.c==='all'||(flt.c==='off'?t.off:M.affOf(t).some(function(a){return a[0]===flt.c}))});
  if(flt.c==='all')L=L.filter(function(t){return !t.off});
  L.sort(function(a,b){return a.n.localeCompare(b.n)});
  var chips=[['all','En poste']].concat(M.CLASSES.map(function(c){return [c.id,c.n]})).concat([['off','Affectés ailleurs']]);
  setTimeout(filtrer,0);
  return '<button class="btn block" data-a="'+(window.MB_CLOUD?'teachnew':'addtc')+'">Ajouter un enseignant</button>'
    +'<input id="ensq" type="search" class="nofq" placeholder="Nom, matricule ou matière" aria-label="Rechercher un enseignant" value="'+esc(flt.q)+'">'
    +'<div class="chips">'+chips.map(function(x){return '<button class="chip" data-a="ensflt" data-v="'+esc(x[0])+'" aria-pressed="'+(flt.c===x[0])+'">'+esc(x[1])+'</button>'}).join('')+'</div>'
    +'<div class="card list">'+(L.length?L.map(row).join(''):'<p class="muted small">Aucun enseignant.</p>')+'</div>';
};
function filtrer(){var q=nz(flt.q).trim().split(/\s+/);[].forEach.call(document.querySelectorAll('.item.ens'),function(e){var h=e.getAttribute('data-q');e.style.display=q.every(function(w){return h.indexOf(w)>-1})?'':'none'})}
document.addEventListener('input',function(e){if(e.target&&e.target.id==='ensq'){flt.q=e.target.value;filtrer()}});
M.A.ensflt=function(v){flt.c=v};
function fiche(id){
  var t=get(id);if(!t)return;
  var aff=M.affOf(t),days=['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'],cours=[];
  M.CLASSES.forEach(function(k){(S().edt[k.id]||[]).forEach(function(day,d){day.forEach(function(x){if(x[3]===t.id||(!x[3]&&M.teaches(t,k.id,x[1])))cours.push([d,x[0],k.n,M.sub(x[1]).n,x[2]])})})});
  cours.sort(function(a,b){return a[0]-b[0]||(a[1]<b[1]?-1:1)});
  var acc=S().accounts.filter(function(x){return x.tid===t.id})[0];
  M.openSheet('<h3>'+esc(t.n)+'</h3><p class="small muted">Matricule <b>'+esc(t.mat||'')+'</b> · '+(acc?'compte @'+esc(acc.u)+(acc.off?' (suspendu)':''):'sans compte')+'</p><div class="fbody"><div>'
   +(t.off?'<div class="card"><span class="pill bad">Affecté ailleurs</span><p class="small">'+esc(t.why||'')+'</p><button class="btn block" data-a="ensback" data-v="'+esc(t.id)+'">Réintégrer cet enseignant</button></div>':
   '<label for="en_n">Nom complet</label><input id="en_n" value="'+esc(t.n)+'"><button class="btn ghost sm" style="margin-top:8px" data-a="ensname" data-v="'+esc(t.id)+'">Enregistrer le nom</button>'
   +'<h3 style="margin-top:14px">Matières et classes</h3>'+(aff.length?aff.map(function(a){return '<div class="row between" style="padding:6px 0;border-bottom:1px solid var(--line)"><span class="small"><b>'+esc(M.sub(a[1]).n)+'</b> · '+esc(M.cls(a[0]).n)+'</span><button class="btn ghost sm" data-a="ensunaff" data-v="'+esc(t.id+'|'+a[0]+'|'+a[1])+'">Retirer</button></div>'}).join(''):'<p class="small muted">Aucune classe.</p>')
   +'<label for="en_s">Ajouter la matière</label><select id="en_s">'+subjects().map(function(s){return '<option value="'+esc(s.id)+'"'+(s.id===t.s?' selected':'')+'>'+esc(s.n)+'</option>'}).join('')+'</select><div class="b small" style="margin-top:8px">dans les classes</div>'
   +M.CLASSES.map(function(c){return '<label class="row" style="margin:4px 0;color:var(--fg)"><input class="enc" type="checkbox" value="'+esc(c.id)+'" style="width:auto;min-height:0"> '+esc(c.n)+'</label>'}).join('')
   +'<button class="btn block" style="margin-top:8px" data-a="ensaff" data-v="'+esc(t.id)+'">Affecter</button>')
   +'</div><div><h3>Emploi du temps</h3>'+(cours.length?cours.map(function(c){return '<div class="small" style="padding:3px 0">'+days[c[0]]+' '+esc(c[1])+' · '+esc(c[2])+' · '+esc(c[3])+(c[4]&&c[4]!=='—'?' · '+esc(c[4]):'')+'</div>'}).join(''):'<p class="small muted">Aucun cours programmé.</p>')
   +(t.off?'':'<h3 style="margin-top:14px">Départ</h3><label for="en_w">Affecté ailleurs (précisez)</label><input id="en_w" placeholder="Ex. muté à Libreville"><button class="btn ghost block" style="margin-top:8px" data-a="ensoff" data-v="'+esc(t.id)+'">Marquer comme affecté ailleurs</button>')
   +'<button class="btn danger block" style="margin-top:8px" data-a="ensdel" data-v="'+esc(t.id)+'">Supprimer définitivement</button></div></div><button class="btn ghost block" style="margin-top:8px" data-a="close">Fermer</button>');
}
function done(msg,id){M.save();M.render();if(id)fiche(id);else M.closeSheet();M.toast(msg)}
M.A.ensopen=function(id){if(allowed())fiche(id);return 'keep'};
M.A.ensname=function(id){var t=get(id),n=M.val('en_n').replace(/\s+/g,' ').trim();if(!t||!allowed())return 'keep';if(!n){M.toast('Nom requis.');return 'keep'}
  var old=t.n;t.n=n;Object.keys(S().cfg||{}).forEach(function(c){if(S().cfg[c].pp===old)S().cfg[c].pp=n});
  M.logA('compte','Enseignant modifié : '+old+' → '+n);done('Enregistré.',id);return 'keep'};
M.A.ensaff=function(id){var t=get(id);if(!t||!allowed())return 'keep';var s=M.val('en_s'),cl=[].slice.call(document.querySelectorAll('.enc:checked')).map(function(x){return x.value}),pris=[],n=0;
  if(!cl.length){M.toast('Cochez au moins une classe.');return 'keep'}
  cl.forEach(function(c){if(M.teaches(t,c,s))return;var o=M.TEACH.filter(function(x){return M.teaches(x,c,s)})[0];if(o){pris.push(M.cls(c).n+' ('+o.n+')');return}M.assign(t,c,s);n++});
  if(n)M.logA('compte','Affectation : '+t.n+' · '+M.sub(s).n);
  done((n?n+' classe(s) affectée(s). ':'')+(pris.length?'Déjà enseigné en '+pris.join(', ')+' : retirez-le d’abord.':''),id);return 'keep'};
M.A.ensunaff=function(v){var p=v.split('|'),t=get(p[0]);if(!t||!allowed())return 'keep';
  t.aff=M.affOf(t).filter(function(a){return !(a[0]===p[1]&&a[1]===p[2])});t.cl=[];t.aff.forEach(function(a){if(t.cl.indexOf(a[0])<0)t.cl.push(a[0])});
  libererCours(t,p[1],p[2]);M.logA('compte','Retrait : '+t.n+' · '+M.sub(p[2]).n+' · '+M.cls(p[1]).n);done('Retiré.',p[0]);return 'keep'};
/* les cours restent dans l'emploi du temps, sans nom de professeur */
function libererCours(t,c,s){M.CLASSES.forEach(function(k){if(c&&k.id!==c)return;(S().edt[k.id]||[]).forEach(function(day){day.forEach(function(x){if(x[3]===t.id&&(!s||x[1]===s))x.length=3})})})}
function compte(t,off){S().accounts.forEach(function(a){if(a.tid===t.id&&!window.MB_CLOUD)a.off=off})}
M.A.ensoff=function(id){var t=get(id);if(!t||!allowed())return 'keep';var w=M.val('en_w').trim();if(!w){M.toast('Précisez l’affectation.');return 'keep'}
  if(!confirm(t.n+' ne figurera plus dans les listes et ne pourra plus se connecter. Continuer ?'))return 'keep';
  libererCours(t);t.aff=[];t.cl=[];t.off=true;t.why=w;compte(t,true);M.logA('compte','Enseignant affecté ailleurs : '+t.n+' · '+w);done('Enregistré.');return 'keep'};
M.A.ensback=function(id){var t=get(id);if(!t||!allowed())return 'keep';t.off=false;compte(t,false);M.logA('compte','Enseignant réintégré : '+t.n);done(window.MB_CLOUD?'Réintégré. Réactivez son compte dans « Comptes ».':'Réintégré.',id);return 'keep'};
M.A.ensdel=function(id){var t=get(id);if(!t||!allowed())return 'keep';
  if(!confirm('Supprimer définitivement '+t.n+' ? Les notes déjà saisies sont conservées.'))return 'keep';
  libererCours(t);compte(t,true);var i=M.TEACH.indexOf(t);M.TEACH.splice(i,1);M.logA('compte','Enseignant supprimé : '+t.n);done('Enseignant supprimé.');return 'keep'};
var om=M.menu;M.menu=function(x){om(x);if(!window.MB_CLOUD&&allowed())x.push(['enseignants','Enseignants','users'])};
M.TITLES.enseignants='Enseignants';
})();
