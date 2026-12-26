/* Fiche complète de l'élève, réinscription, pièces manquantes, exclusion. */
(function(){
'use strict';
var M=window.MC;if(!M)return;
var esc=M.esc;
function S(){return M.S}
var LV=[['6e','6ème'],['5e','5ème'],['4e','4ème'],['3e','3ème'],['2nde','2nde'],['1ere','1ère'],['tle','Terminale']];
var SERIES={'2nde':1,'1ere':1,tle:1};
/* niveau d'une classe : celui renseigné, sinon deviné d'après son nom */
function level(c){
  if(!c)return '';if(c.lv)return c.lv;var n=String(c.n||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  if(/^\s*(2|seconde)/.test(n))return '2nde';if(/^\s*(1|prem)/.test(n))return '1ere';if(/^\s*(tle|term)/.test(n))return 'tle';
  var m=n.match(/^\s*([3-6])/);return m?m[1]+'e':'';
}
function lvName(l){var x=LV.filter(function(a){return a[0]===l})[0];return x?x[1]:''}
M.level=level;M.levelSelect=function(id,cur){return '<label for="'+id+'">Niveau</label><select id="'+id+'"><option value="">— Choisir —</option>'+LV.map(function(a){return '<option value="'+a[0]+'"'+(a[0]===cur?' selected':'')+'>'+a[1]+'</option>'}).join('')+'</select>'};
M.LV=LV;

/* ---------- pièces du dossier (conservées dans les dossiers d'inscription) ---------- */
var PCS=M.PCS;
function dossiers(i){return (S().insc||[]).filter(function(d){return d.sid===i||d.sid0===i})}
function pieces(i){var o={};dossiers(i).forEach(function(d){Object.keys(d.pcs||{}).forEach(function(k){if(d.pcs[k])o[k]=d.pcs[k]})});if(S().ph&&S().ph['s:'+i])o.photo=S().ph['s:'+i];return o}
function manquantes(i){var p=pieces(i);return M.PCS.filter(function(x){return x[2]&&!p[x[0]]}).map(function(x){return x[1]})}
M.manquantes=manquantes;
function staff(){return S().ui.role==='admin'}
function pos(){return staff()?S().ui.pos:''}
function peutReinscrire(){return ['de','sg','surv','dvs','admin'].indexOf(pos())>-1}
function peutExclure(){return pos()==='de'}
function peutPieces(){return staff()&&(M.canAdd()||peutReinscrire())}
function compresser(f,cb){var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){var k=Math.min(1,900/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.round(im.width*k);cv.height=Math.round(im.height*k);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);cb(cv.toDataURL('image/jpeg',.62))};im.onerror=function(){cb(null)};im.src=r.result};r.onerror=function(){cb(null)};r.readAsDataURL(f)}
/* dossier où ranger les pièces ajoutées depuis la fiche */
function dossierDe(i){
  var L=dossiers(i),d=L[L.length-1];
  if(!d){S().insc=S().insc||[];d={id:M.uid('i'),dt:M.iso(new Date()),st:'Validée',pcs:{},c:M.CL[i],n:M.STUD[i],sid:i,yr:S().year||'',by:S().ui.name||''};S().insc.push(d)}
  d.pcs=d.pcs||{};return d;
}

/* ---------- proposition de réinscription ---------- */
function proposition(i){
  var inf=S().info[i]||{},cur=M.cls(M.CL[i]),lv=level(cur),m=M.annAvg(i),src='moyenne annuelle de cette année';
  var notes=[1,2,3].some(function(t){return M.genAvg(i,t)!=null});
  if(!notes){ // année déjà clôturée : on reprend l'archive
    var ys=Object.keys(S().arch||{}).filter(function(y){return S().arch[y]&&S().arch[y].rows}).sort().reverse();
    for(var k=0;k<ys.length;k++){var r=S().arch[ys[k]].rows.filter(function(x){return x.m&&x.m===inf.mat})[0];
      if(r){m=r.y;var c=M.CLASSES.filter(function(z){return z.n===r.c})[0];if(c)lv=level(c);src='résultats '+ys[k];break}}
  }
  if(m==null||!lv)return {lv:'',st:inf.st==='R'?'R':'A',m:m,txt:m==null?'Aucune moyenne disponible : choisissez la classe.':'Niveau de la classe actuelle inconnu : choisissez la classe.'};
  var x=LV.map(function(a){return a[0]}),n=x.indexOf(lv);
  if(m<10)return {lv:lv,st:'R',m:m,txt:'Moyenne '+M.fm(m)+' ('+src+') : redouble en '+lvName(lv)+'.'};
  if(n===x.length-1)return {lv:'',st:'A',m:m,txt:'Moyenne '+M.fm(m)+' : fin de cycle après la Terminale.'};
  return {lv:x[n+1],st:'A',m:m,txt:'Moyenne '+M.fm(m)+' ('+src+') : passe en '+lvName(x[n+1])+'.'};
}
/* la classe la moins remplie du niveau ; au-delà de la 3ème on laisse choisir la série */
function classesDe(lv){return M.CLASSES.filter(function(c){return level(c)===lv}).sort(function(a,b){return M.SI(a.id).length-M.SI(b.id).length})}
M.proposition=proposition;

/* ---------- la fiche ---------- */
var tab='info',trim=null;
function btn(a,v,l,cls){return '<button class="btn '+(cls||'ghost')+' block" style="margin-top:8px" data-a="'+a+'" data-v="'+esc(String(v))+'">'+l+'</button>'}
function ligne(l,v){return '<tr><td class="muted">'+l+'</td><td>'+esc(v||'—')+'</td></tr>'}
function tabInfo(i){
  var f=S().info[i]||{},h='<div class="fbody"><div><div class="scroll-x"><table><tbody>'+ligne('Sexe',f.sex==='F'?'Féminin':'Masculin')+ligne(M.acc(f.sex==='F','Né le','Née le'),f.dob?M.fd(f.dob):'')+ligne('Lieu de naissance',f.pob)+ligne('Nationalité',f.nat)+ligne('Parent / tuteur',f.tut)+ligne('Téléphone',f.tel)+'</tbody></table></div>';
  if(M.can('editel'))h+=btn('stedit',i,'Modifier les informations','');
  h+=M.stRow(i);
  var p=pieces(i);
  h+='</div><div><h3>Pièces du dossier</h3>'+M.PCS.map(function(x){var has=p[x[0]];return '<div style="padding:8px 0;border-bottom:1px solid var(--line)"><div class="row between"><span class="small"><b>'+x[1]+'</b>'+(x[2]?'':' <span class="muted">(facultatif)</span>')+'</span><span class="small" style="color:'+(has?'var(--ok)':x[2]?'var(--danger)':'var(--muted)')+'">'+(has?'Reçue':'Manquante')+'</span></div>'
    +(has&&x[0]!=='photo'?'<img src="'+esc(has)+'" alt="'+x[1]+'" style="max-width:100%;max-height:150px;border-radius:8px;margin-top:6px">':'')
    +(peutPieces()&&x[0]!=='photo'?'<input type="file" accept="image/*" data-fpc="'+x[0]+'" data-sid="'+i+'" aria-label="Ajouter : '+x[1]+'" style="margin-top:6px">':'')+'</div>'}).join('');
  return h+'</div><div class="full">'+M.parentsBox(i)+'</div></div>';
}
function tabNotes(i){
  var t=trim||S().ui.trim||1,J=M.SJ(M.CL[i]),faibles=[],g=M.genAvg(i,t);
  var rows=J.map(function(s){var v=M.subjAvg(i,s.id,t),avant=t>1?M.subjAvg(i,s.id,t-1):null;if(v!=null&&v<10)faibles.push(s.n+' ('+M.fm(v)+')');
    return '<tr><td>'+esc(s.n)+'</td><td class="n b"'+(v!=null&&v<10?' style="color:var(--danger)"':'')+'>'+(v==null?M.sMark(i,s,t):M.fm(v))+(v!=null&&avant!=null?(v>avant+.005?' ▲':v<avant-.005?' ▼':''):'')+'</td><td class="n">'+M.fm(M.classAvg(s.id,t,M.CL[i]))+'</td><td class="n">'+(v==null?'—':M.rankST(i,s.id,t))+'</td></tr>'}).join('');
  var gs=[1,2,3].map(function(x){return M.genAvg(i,x)}),diff=faibles.length?['Matières sous 10 : '+faibles.join(', ')]:[];
  if(t>1&&g!=null&&gs[t-2]!=null&&g<gs[t-2]-.5)diff.push('Moyenne en baisse : '+M.fm(gs[t-2])+' → '+M.fm(g));
  var nj=M.absH(i,t,null,true);if(nj>=4)diff.push('Absences non justifiées : '+M.fH(nj));
  return '<div class="chips">'+[1,2,3].map(function(x){return '<button class="chip" data-a="fetrim" data-v="'+i+':'+x+'" aria-pressed="'+(x===t)+'">Trimestre '+x+'</button>'}).join('')+'</div>'
   +'<div class="fbody"><div><div class="stats"><div class="stat"><b>'+M.fm(g)+'</b><span>Moyenne générale</span></div><div class="stat"><b>'+(g==null?'—':M.rankT(i,t))+'</b><span>Rang sur '+M.csize(i)+'</span></div><div class="stat"><b>'+M.fm(M.annAvg(i))+'</b><span>Annuelle</span></div></div>'
   +'<p class="small muted">Évolution : '+gs.map(function(v,k){return 'T'+(k+1)+' '+M.fm(v)}).join(' · ')+'</p>'
   +'<div class="card"><h3>Difficultés</h3>'+(diff.length?diff.map(function(d){return '<p class="small" style="color:var(--danger);margin:4px 0">'+esc(d)+'</p>'}).join(''):'<p class="small muted">Aucune difficulté repérée.</p>')+'</div></div>'
   +'<div class="scroll-x"><table><thead><tr><th>Matière</th><th class="n">Élève</th><th class="n">Classe</th><th class="n">Rang</th></tr></thead><tbody>'+rows+'</tbody></table></div></div>';
}
function tabAbs(i){
  var A=S().absences.filter(function(a){return a.sid===i}).sort(function(a,b){return String(b.date).localeCompare(String(a.date))});
  var D=(S().disc||[]).filter(function(d){return d.sid===i});
  var h='<div class="fbody">';
  if(M.can('absw'))h+='<div class="card"><h3>Ajouter une absence ou un retard</h3><label for="fa_k">Type</label><select id="fa_k"><option>Absence</option><option>Retard</option></select><label for="fa_d">Date</label><input id="fa_d" type="date" value="'+M.iso(new Date())+'"><label for="fa_m">Durée en minutes</label><input id="fa_m" type="number" min="1" max="600" value="120">'+btn('feabs',i,'Enregistrer','')+'</div>';
  h+='<div class="card"><h3>Absences et retards ('+A.length+')</h3>'+(A.length?A.slice(0,60).map(function(a){return '<div class="small" style="padding:4px 0;border-bottom:1px solid var(--line)">'+M.fdate(a.date,true)+' · <b>'+esc(a.kind)+'</b>'+(a.min?' '+a.min+' min':'')+(a.s?' · '+esc(M.sub(a.s).n):'')+' · '+esc(a.status)+'</div>'}).join(''):'<p class="small muted">Aucune.</p>')+'</div>';
  h+='<div class="card"><h3>Conduite</h3><p class="small">Note de conduite : <b>'+M.fm(M.condNote(i,S().ui.trim||1))+'</b></p>'+(D.length?D.map(function(d){return '<div class="small" style="padding:4px 0">'+M.fdate(d.d,true)+' · '+esc(d.t)+' ('+d.g+' pt)</div>'}).join(''):'<p class="small muted">Aucune plainte.</p>')
   +(M.can('condw')?'<label for="fc_g">Gravité</label><select id="fc_g"><option value="1">Légère</option><option value="2">Moyenne</option><option value="3">Grave</option></select><label for="fc_t">Motif</label><input id="fc_t">'+btn('fedisc',i,'Ajouter une plainte',''):'')+'</div></div>';
  return h;
}
function tabFees(i){
  if(!(M.can('fees')||M.can('feesw')))return '<p class="small muted">Réservé à la scolarité.</p>';
  var F=(S().fees||[]).filter(function(f){return f.sid===i}),du=0;F.forEach(function(f){if(f.st!=='paid')du+=+f.a||0});
  return '<p class="b">Reste à payer : '+M.money(du)+'</p>'+(F.length?F.map(function(f){return '<div class="small" style="padding:4px 0;border-bottom:1px solid var(--line)">'+esc(f.l)+' · '+M.money(+f.a||0)+' · '+(f.st==='paid'?'payé':f.st==='pending'?'à valider':'à payer')+'</div>'}).join(''):'<p class="small muted">Aucun frais.</p>')
   +(M.can('feesw')?'<div class="card"><label for="ff_l">Libellé</label><input id="ff_l"><label for="ff_a">Montant (FCFA)</label><input id="ff_a" type="number" min="1">'+btn('fefee',i,'Ajouter ces frais','')+'</div>':'');
}
function tabDocs(i){
  var t=trim||S().ui.trim||1;
  return '<div class="chips">'+[1,2,3].map(function(x){return '<button class="chip" data-a="fetrim" data-v="'+i+':'+x+'" aria-pressed="'+(x===t)+'">Trimestre '+x+'</button>'}).join('')+'</div>'
   +'<div class="fbody docs">'+btn('febul',i+':'+t,'Voir le bulletin','')+btn('febulpdf',i+':'+t,'Bulletin en PDF')+btn('docpdf','cert:'+i,'Certificat de scolarité (PDF)')+btn('docpdf','assid:'+i,'Attestation d’assiduité (PDF)')+btn('docpdf','pass:'+i,'Attestation de passage (PDF)')
   +btn('fedocs',i,'Voir les attestations à l’écran')+'<p class="small muted">Pour annuler un document : « Vérifier un document », puis saisissez le code imprimé sous le QR.</p>'+(M.can('eleves')?btn('go','verif','Vérifier un document'):'')+'</div>';
}
function fiche(i){
  var inf=S().info[i]||{},miss=manquantes(i),c=M.cls(M.CL[i]);
  var tabs=[['info','Fiche'],['notes','Notes'],['abs','Assiduité'],['fees','Frais'],['docs','Documents']];
  if(!M.can('fees')&&!M.can('feesw'))tabs=tabs.filter(function(x){return x[0]!=='fees'});
  if(!tabs.some(function(x){return x[0]===tab}))tab='info';
  var body={info:tabInfo,notes:tabNotes,abs:tabAbs,fees:tabFees,docs:tabDocs}[tab](i);
  M.openSheet('<div class="row" style="margin-bottom:8px">'+M.av('s:'+i,M.STUD[i],64)+(M.can('photo')?'<label class="btn ghost sm" style="margin:0;display:inline-block;color:var(--fg)">Changer la photo<input id="phs" data-sid="'+i+'" type="file" accept="image/*" hidden></label>':'')+'</div>'
   +'<h3>'+esc(M.STUD[i])+'</h3><p class="small muted">'+esc(c.n)+' · matricule <b>'+esc(inf.mat||'')+'</b></p>'
   +(inf.excl?'<div class="card"><span class="pill bad">Exclu</span><p class="small">Le '+M.fdate(inf.excl.d,true)+' : '+esc(inf.excl.r)+'</p>'+(peutExclure()?btn('feback',i,'Réintégrer cet élève',''):'')+'</div>':'')
   +(miss.length&&!inf.excl?'<p class="small" style="color:var(--danger)"><b>Dossier incomplet</b> : '+esc(miss.join(', '))+'</p>':'')
   +'<div class="chips" role="tablist">'+tabs.map(function(x){return '<button class="chip" data-a="fetab" data-v="'+i+':'+x[0]+'" aria-pressed="'+(tab===x[0])+'">'+x[1]+'</button>'}).join('')+'</div>'+body
   +(!inf.excl&&peutReinscrire()?btn('fereins',i,'Réinscrire cet élève',''):'')+(!inf.excl&&peutExclure()?btn('feexcl',i,'Exclure de l’établissement','danger'):'')+btn('close','','Fermer'));
}
M.A.stu=function(v){if(!staff()&&S().ui.role!=='prof')return 'keep';var i=+v;tab='info';trim=null;
  if(S().ui.role==='prof'){ // le professeur ne voit que les notes de ses élèves
    M.openSheet('<h3>'+esc(M.STUD[i])+'</h3><p class="small muted">'+esc(M.cls(M.CL[i]).n)+'</p>'+tabNotes(i)+btn('close','','Fermer'));return 'keep'}
  fiche(i);return 'keep'};
M.A.fetab=function(v){var p=v.split(':');tab=p[1];fiche(+p[0]);return 'keep'};
M.A.fetrim=function(v){var p=v.split(':');trim=+p[1];if(S().ui.role==='prof')M.openSheet('<h3>'+esc(M.STUD[+p[0]])+'</h3>'+tabNotes(+p[0])+btn('close','','Fermer'));else fiche(+p[0]);return 'keep'};
M.A.febul=function(v){var p=v.split(':');S().ui.trim=+p[1];M.closeSheet();M.A.openbul(p[0]);M.render();return 'keep'};
M.A.febulpdf=function(v){if(!staff()||!M.can('eleves'))return 'keep';var p=v.split(':');M.doBulPdf([+p[0]],+p[1]);return 'keep'};
M.A.fedocs=function(v){S().ui.ds=+v;S().ui.acls=M.CL[+v];M.closeSheet();S().ui.view='docs';M.render();return 'keep'};
function fait(msg,i){M.save();M.render();fiche(i);M.toast(msg)}
M.A.feabs=function(v){var i=+v;if(!M.can('absw'))return 'keep';var m=parseInt(M.val('fa_m'),10),d=M.val('fa_d'),k=M.val('fa_k');if(!d||!(m>0)){M.toast('Date et durée requises.');return 'keep'}
  S().absences.push({id:M.uid('a'),sid:i,date:d,s:'',kind:k,min:m,status:'Non justifiée',motif:''});M.notify('abs',k+' enregistré'+(k==='Absence'?'e':''),M.STUD[i]+' · '+M.fdate(d,true),{sid:i},'abs');M.logA('abs',k+' · '+M.STUD[i],M.CL[i]);fait('Enregistré.',i);return 'keep'};
M.A.fedisc=function(v){var i=+v,t=M.val('fc_t');if(!M.can('condw'))return 'keep';if(!t){M.toast('Indiquez le motif.');return 'keep'}S().disc.push({id:M.uid('d'),sid:i,d:M.iso(new Date()),g:+M.val('fc_g')||1,t:t});M.notify('abs','Conduite : une remarque a été enregistrée',M.STUD[i]+' · '+t,{sid:i},'abs');M.logA('abs','Plainte · '+M.STUD[i],M.CL[i]);fait('Plainte enregistrée.',i);return 'keep'};
M.A.fefee=function(v){var i=+v,l=M.val('ff_l'),a=parseInt(M.val('ff_a'),10);if(!M.can('feesw'))return 'keep';if(!l||!(a>0)){M.toast('Libellé et montant requis.');return 'keep'}
  S().fees.push({id:M.uid('p'),sid:i,l:l,a:a,due:M.addDays(15),st:'due'});M.notify('autre','Nouveaux frais à payer',M.STUD[i]+' · '+l+' · '+M.money(a),{sid:i},'fees');M.logA('autre','Frais ajoutés : '+l+' · '+M.STUD[i]);fait('Frais ajoutés.',i);return 'keep'};
document.addEventListener('change',function(e){
  var t=e.target;if(!t||!t.getAttribute||!t.getAttribute('data-fpc')||!peutPieces())return;
  var i=+t.getAttribute('data-sid'),k=t.getAttribute('data-fpc'),f=t.files&&t.files[0];if(!f)return;
  compresser(f,function(u){if(!u){M.toast('Image illisible.');return}dossierDe(i).pcs[k]=u;M.logA('eleve','Pièce ajoutée · '+M.STUD[i]);fait('Pièce enregistrée.',i)});
});

/* ---------- réinscription ---------- */
M.A.fereins=function(v){
  if(!peutReinscrire())return 'keep';var i=+v,pr=proposition(i),inf=S().info[i]||{},best=pr.lv?classesDe(pr.lv):[],miss=manquantes(i);
  var auto=best.length&&!SERIES[pr.lv]?best[0].id:'';
  var opts=M.CLASSES.slice().sort(function(a,b){return (level(b)===pr.lv)-(level(a)===pr.lv)}).map(function(c){return '<option value="'+esc(c.id)+'"'+(c.id===auto?' selected':'')+'>'+esc(c.n)+' ('+M.SI(c.id).length+' élèves)'+(level(c)===pr.lv?' · niveau proposé':'')+'</option>'}).join('');
  var f=function(id,l,val,type){return '<label for="'+id+'">'+l+'</label><input id="'+id+'" type="'+(type||'text')+'" value="'+esc(val&&val!=='—'?val:'')+'">'};
  M.openSheet('<h3>Réinscription · '+esc(M.STUD[i])+'</h3><p class="small">'+esc(pr.txt)+'</p>'
   +(pr.lv&&!best.length?'<p class="small" style="color:var(--danger)"><b>Aucune classe de '+lvName(pr.lv)+' n’existe encore.</b> Créez-la dans « Structure » ou choisissez une autre classe.</p>':'')
   +(pr.lv&&SERIES[pr.lv]&&best.length?'<p class="small muted">Niveau '+lvName(pr.lv)+' : choisissez la série.</p>':'')
   +'<label for="r_c">Classe</label><select id="r_c"><option value="">— Choisir —</option>'+opts+'</select>'
   +'<label for="r_s">Statut</label><select id="r_s"><option value="A"'+(pr.st==='A'?' selected':'')+'>Ancien</option><option value="R"'+(pr.st==='R'?' selected':'')+'>Redoublant</option></select>'
   +f('r_d','Date de naissance',inf.dob,'date')+f('r_p','Lieu de naissance',inf.pob)+f('r_t','Nationalité',inf.nat)+f('r_g','Parent / tuteur',inf.tut)+f('r_h','Téléphone du parent',inf.tel,'tel')
   +(miss.length?'<h3 style="margin-top:12px;color:var(--danger)">Pièces manquantes</h3>'+M.PCS.filter(function(x){return miss.indexOf(x[1])>-1}).map(function(x){return '<label for="r_f_'+x[0]+'">'+x[1]+'</label><input id="r_f_'+x[0]+'" type="file" accept="image/*">'}).join(''):'<p class="small" style="color:var(--ok)">Dossier complet.</p>')
   +btn('fereinsgo',i,'Valider la réinscription','')+btn('stu',i,'Annuler'));
  return 'keep';
};
M.A.fereinsgo=function(v){
  if(!peutReinscrire())return 'keep';var i=+v,c=M.val('r_c');if(!c){M.toast('Choisissez la classe.');return 'keep'}
  var inputs=M.PCS.map(function(x){var e=document.getElementById('r_f_'+x[0]);return e&&e.files&&e.files[0]?[x[0],e.files[0]]:null}).filter(Boolean);
  var vals={st:M.val('r_s'),dob:M.val('r_d'),pob:M.val('r_p')||'—',nat:M.val('r_t')||'Gabonaise',tut:M.val('r_g'),tel:M.val('r_h')},pcs={},n=inputs.length;
  var finir=function(){
    var inf=S().info[i]=S().info[i]||{};Object.keys(vals).forEach(function(k){inf[k]=vals[k]});inf.rein=S().year||'oui';inf.out=false;M.CL[i]=c;
    S().grades[i]=S().grades[i]||{};M.SUBJ.forEach(function(s){if(!S().grades[i][s.id])S().grades[i][s.id]={t1:[],t2:[],t3:[]}});
    S().insc=S().insc||[];var d={id:M.uid('i'),dt:M.iso(new Date()),st:'Validée',pcs:pcs,c:c,n:M.STUD[i],sid:i,sid0:i,rein:true,r:vals.st,g:vals.tut,h:vals.tel,yr:S().year||'',by:S().ui.name||''};S().insc.push(d);
    if(pcs.photo&&M.can('photo')){S().ph=S().ph||{};S().ph['s:'+i]=pcs.photo}
    M.logA('eleve','Réinscription : '+M.STUD[i]+' · '+M.cls(c).n,c);tab='info';fait('Réinscription enregistrée en '+M.cls(c).n+'.',i);
  };
  if(!n)finir();else inputs.forEach(function(x){compresser(x[1],function(u){if(u)pcs[x[0]]=u;if(!--n)finir()})});
  return 'keep';
};

/* ---------- exclusion ---------- */
M.A.feexcl=function(v){if(!peutExclure())return 'keep';
  M.openSheet('<h3>Exclure '+esc(M.STUD[+v])+' ?</h3><p class="small">L’élève n’apparaîtra plus dans les classes, l’appel, les notes, les bulletins ni les documents. Son compte sera bloqué et ses parents ne le verront plus. Son historique est conservé.</p><label for="x_r">Motif</label><input id="x_r">'+btn('feexclgo',v,'Confirmer l’exclusion','danger')+btn('stu',v,'Annuler'));return 'keep'};
M.A.feexclgo=function(v){var i=+v,r=M.val('x_r').trim();if(!peutExclure())return 'keep';if(r.length<3){M.toast('Indiquez le motif.');return 'keep'}
  var inf=S().info[i]=S().info[i]||{};inf.excl={d:M.iso(new Date()),r:r,by:S().ui.name};inf.out=true;
  if(!window.MB_CLOUD)S().accounts.forEach(function(a){if(a.r==='eleve'&&a.sid===i)a.off=true});
  M.logA('eleve','Exclusion : '+M.STUD[i]+' · '+r,M.CL[i]);M.save();M.closeSheet();M.render();M.toast('Élève exclu.');return 'keep'};
M.A.feback=function(v){var i=+v;if(!peutExclure())return 'keep';var inf=S().info[i]||{};delete inf.excl;inf.out=false;
  if(!window.MB_CLOUD)S().accounts.forEach(function(a){if(a.r==='eleve'&&a.sid===i)a.off=false});
  M.logA('eleve','Réintégration : '+M.STUD[i],M.CL[i]);fait('Élève réintégré.',i);return 'keep'};
function exclus(){var o=[];M.STUD.forEach(function(n,i){if((S().info[i]||{}).excl)o.push(i)});return o}
M.views.exclus=function(){
  if(!staff()||!M.can('eleves'))return M.DENY;var L=exclus();
  return '<div class="card list"><h3>Élèves exclus</h3>'+(L.length?L.map(function(i){var x=S().info[i].excl;return '<button class="item" style="background:none;border:0;border-bottom:1px solid var(--line);text-align:left;width:100%" data-a="stu" data-v="'+i+'"><div class="grow" style="flex:1;min-width:0"><div class="b">'+esc(M.STUD[i])+'</div><div class="small muted">'+esc((S().info[i]||{}).mat||'')+' · '+M.fdate(x.d,true)+' · '+esc(x.r)+'</div></div></button>'}).join(''):'<p class="small muted">Aucun élève exclu.</p>')+'</div>';
};
M.TITLES.exclus='Élèves exclus';
var om=M.menu;M.menu=function(x){om(x);if(staff()&&M.can('eleves'))x.push(['exclus','Élèves exclus','users'])};
})();
