/* Version 12 : clôture des notes, suivi de saisie, rapport mensuel d'absences,
   saisie rapide, zoom du bulletin sur téléphone, alertes sur l'appareil. */
(function(){
'use strict';
var M=window.MC; if(!M)return;
var esc=M.esc;
Object.assign(M.TITLES,{clo:'Clôture des notes',suivi:'Suivi de saisie',rapport:'Rapport d’absences'});
function S(){return M.S}
function today(){return M.iso(new Date())}
function dayDiff(a,b){return Math.round((new Date(b+'T12:00:00')-new Date(a+'T12:00:00'))/864e5)}
function tchips(t){return '<div class="chips">'+[1,2,3].map(function(i){return '<button class="chip" data-a="trim" data-v="'+i+'" aria-pressed="'+(t===i)+'">Trimestre '+i+'</button>'}).join('')+'</div>'}

/* ---------- menu « Plus » ---------- */
var om=M.menu;
M.menu=function(x){om(x);
  if(M.can('rapport'))x.push(['rapport','Rapport d’absences','clock']);
  if(M.can('suivi'))x.push(['suivi','Suivi de saisie','check']);
  if(M.can('clo'))x.push(['clo','Clôture des notes','shield']);
};

/* ---------- suivi de saisie ---------- */
function stat(c,s,t){
  var ids=M.SI(c),ev={},nt=0;
  ids.forEach(function(i){var g=(((S().grades[i]||{})[s])||{})['t'+t]||[];if(g.length)nt++;g.forEach(function(x){ev[x.l+'|'+x.d]=1})});
  return {n:ids.length,nt:nt,ev:Object.keys(ev).length};
}
function status(o){return o.ev===0?['Non commencé','bad']:o.nt<o.n?['Incomplet','warn']:['À jour','ok']}
function rows(t){
  var out=[];
  M.TEACH.forEach(function(te){if(te.off)return;M.affOf(te).forEach(function(a){var c=a[0],o=stat(c,a[1],t);o.t=Object.assign({},te,{s:a[1]});o.c=c;o.st=status(o);out.push(o)})});
  return out;
}
function cloState(t){var c=(S().clo||{})[t]||{};if(c.open)return ['Débloqué','warn'];if(c.now||(c.last&&today()>c.last))return ['Clôturé','bad'];return ['Ouvert','ok']}
function suiviView(){
  if(!M.can('suivi'))return M.DENY;
  var t=S().ui.trim||1,R=rows(t),st=cloState(t),c=(S().clo||{})[t]||{};
  var h=tchips(t)+'<div class="card"><div class="row between"><b>Saisie du trimestre '+t+'</b><span class="pill '+st[1]+'">'+st[0]+'</span></div><div class="small muted" style="margin-top:4px">'+(c.last?'Dernier jour de saisie : '+M.fdate(c.last,true)+'.':'Aucune date limite fixée.')+'</div></div>';
  var ok=R.filter(function(r){return r.st[0]==='À jour'}).length;
  h+='<div class="stats"><div class="stat"><b>'+ok+'/'+R.length+'</b><span>Classes à jour</span></div><div class="stat"><b>'+(R.length-ok)+'</b><span>À relancer</span></div></div>';
  h+='<div class="card"><h3>Par enseignant et par classe</h3><div class="scroll-x"><table><thead><tr><th>Enseignant</th><th>Classe</th><th class="n">Éval.</th><th class="n">Élèves notés</th><th>Statut</th></tr></thead><tbody>'+
    R.map(function(r){return '<tr><td><b>'+esc(r.t.n)+'</b><div class="xs muted">'+esc(M.sub(r.t.s).n)+'</div></td><td>'+esc(M.cls(r.c).n)+'</td><td class="n">'+r.ev+'</td><td class="n">'+r.nt+'/'+r.n+'</td><td><span class="pill '+r.st[1]+'">'+r.st[0]+'</span></td></tr>'}).join('')+'</tbody></table></div></div>';
  return h;
}

/* ---------- clôture des notes ---------- */
function cloView(){
  if(!M.can('clo'))return M.DENY;
  var s=S(),h='<div class="card small muted">Fixez le dernier jour de saisie de chaque trimestre, ou clôturez tout de suite. Ensuite les enseignants ne peuvent plus saisir ni corriger. Le déblocage demande un motif et est inscrit au journal. Une alerte part 3 jours avant la date limite.</div>';
  [1,2,3].forEach(function(t){
    var c=(s.clo||{})[t]||{},st=cloState(t),closed=st[0]==='Clôturé';
    h+='<div class="card"><div class="row between"><h3>Trimestre '+t+'</h3><span class="pill '+st[1]+'">'+st[0]+'</span></div>';
    if(closed){
      h+='<label for="cu'+t+'">Motif du déblocage</label><textarea id="cu'+t+'" rows="2" placeholder="Ex. correction d’une erreur de saisie en Tle C"></textarea><button class="btn block" style="margin-top:10px" data-a="cloun" data-v="'+t+'">Débloquer la saisie</button>';
    }else{
      h+='<label for="cd'+t+'">Dernier jour de saisie</label><input id="cd'+t+'" type="date" value="'+esc(c.last||'')+'"><button class="btn block" style="margin-top:10px" data-a="closet" data-v="'+t+'">Enregistrer la date limite</button><button class="btn ghost block" style="margin-top:8px" id="cn'+t+'" data-a="clonow" data-v="'+t+'">Clôturer maintenant</button>';
      if(c.open)h+='<p class="xs muted" style="margin:8px 0 0">Saisie débloquée : les enseignants peuvent de nouveau modifier. Enregistrez une date ou clôturez pour refermer.</p>';
    }
    if(c.unl&&c.unl.length)h+='<div class="xs muted b" style="margin-top:12px">Historique des déblocages</div>'+c.unl.slice().reverse().map(function(u){return '<div class="xs muted">'+M.fdate(M.iso(new Date(u.ts)))+' · '+esc(u.by)+' : '+esc(u.why)+'</div>'}).join('');
    h+='</div>';
  });
  return h+'<button class="btn ghost block" data-a="go" data-v="suivi">Voir le suivi de saisie</button>';
}
function teachersNotify(t,x){M.notify('autre','Notes du trimestre '+t,x,{roles:['prof']},'notes')}
function cloGet(t){var s=S();s.clo=s.clo||{};return s.clo[t]=s.clo[t]||{}}
M.A.closet=function(t){
  if(!M.can('clo'))return 'keep';var d=M.val('cd'+t);if(!d){M.toast('Choisissez une date.');return 'keep'}
  var c=cloGet(t);c.last=d;c.now=false;c.open=false;delete (S().alr||(S().alr={}))['clo'+t];
  M.logA('note','Clôture des notes T'+t+' : dernier jour de saisie le '+M.fd(d));
  teachersNotify(t,'Dernier jour de saisie : '+M.fdate(d,true));M.toast('Date limite enregistrée.');
};
M.A.clonow=function(t){
  if(!M.can('clo'))return 'keep';var b=document.getElementById('cn'+t);
  if(b&&b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Confirmer : clôturer le trimestre '+t;b.className='btn danger block';return 'keep'}
  var c=cloGet(t);c.now=true;c.open=false;
  M.logA('note','Notes du trimestre '+t+' clôturées immédiatement');teachersNotify(t,'Les notes sont clôturées : plus de modification possible.');M.toast('Trimestre '+t+' clôturé.');
};
M.A.cloun=function(t){
  if(!M.can('clo'))return 'keep';var why=M.val('cu'+t);if(why.length<5){M.toast('Indiquez un motif (5 caractères minimum).');return 'keep'}
  var c=cloGet(t);c.open=true;c.now=false;(c.unl=c.unl||[]).push({ts:Date.now(),by:S().ui.name,why:why});
  M.logA('note','Notes du trimestre '+t+' débloquées · motif : '+why);teachersNotify(t,'Saisie débloquée par la direction des études.');M.toast('Saisie débloquée.');
};

/* ---------- rapport mensuel d'absences ---------- */
function hm(sid,ym,nj){var h=0;S().absences.forEach(function(a){if(a.sid!==sid||a.date.slice(0,7)!==ym)return;if(nj&&a.status==='Justifiée')return;h+=a.kind==='Retard'?(a.min||0)/60:2});return h}
function rapRows(ym,c){
  var out=[];
  M.CLASSES.forEach(function(k){if(c!=='all'&&k.id!==c)return;M.SI(k.id).forEach(function(i){
    var na=0,nr=0,mn=0;S().absences.forEach(function(a){if(a.sid!==i||a.date.slice(0,7)!==ym)return;if(a.kind==='Retard'){nr++;mn+=a.min||0}else na++});
    out.push({i:i,k:k,na:na,nr:nr,mn:mn,h:hm(i,ym,false),hn:hm(i,ym,true)});
  })});
  return out;
}
function curYm(){return S().ui.rm||today().slice(0,7)}
function ymLabel(ym){return new Date(ym+'-01T12:00:00').toLocaleDateString('fr-FR',{month:'long',year:'numeric'})}
function rapportView(){
  if(!M.can('rapport'))return M.DENY;
  var s=S(),ym=curYm(),c=s.ui.rc||'all',th=+s.seuil||0,R=rapRows(ym,c).filter(function(r){return r.h>0}).sort(function(a,b){return b.hn-a.hn}),W=M.can('seuil');
  var h='<div class="row between"><button class="iconbtn" data-a="rmon" data-v="-1" aria-label="Mois précédent">'+M.ic('back')+'</button><b style="text-transform:capitalize">'+ymLabel(ym)+'</b><button class="iconbtn" data-a="rmon" data-v="1" aria-label="Mois suivant">'+M.ic('back').replace('<svg class="ic"','<svg class="ic" style="transform:rotate(180deg)"')+'</button></div>';
  h+='<div class="chips"><button class="chip" data-a="rcls" data-v="all" aria-pressed="'+(c==='all')+'">Toutes</button>'+M.CLASSES.map(function(k){return '<button class="chip" data-a="rcls" data-v="'+k.id+'" aria-pressed="'+(c===k.id)+'">'+esc(k.n)+'</button>'}).join('')+'</div>';
  h+='<div class="card"><h3>Seuil d’alerte</h3><p class="small muted" style="margin:0">Au-delà de ce nombre d’heures d’absence <b>non justifiées</b> dans le mois, la direction est notifiée.</p>'+
    (W?'<div class="row" style="margin-top:8px"><input id="seuil" type="number" inputmode="decimal" min="1" max="200" step="0.5" value="'+th+'" style="width:96px"><span class="small muted">heures par mois</span><button class="btn sm" data-a="seuilsave">Enregistrer</button></div>':'<div class="b" style="margin-top:6px">'+th+' h par mois</div>')+'<p class="xs muted" style="margin:6px 0 0">Modifiable par le Directeur des études, le Surveillant général et le Surveillant.</p></div>';
  var byC={};R.forEach(function(r){(byC[r.k.id]=byC[r.k.id]||[]).push(r)});
  if(!R.length)h+='<div class="card muted small">Aucune absence ni retard pour ce mois.</div>';
  M.CLASSES.forEach(function(k){var L=byC[k.id];if(!L)return;var tot=0,over=0;L.forEach(function(r){tot+=r.h;if(th>0&&r.hn>th)over++});
    h+='<div class="card"><div class="row between"><h3>'+esc(k.n)+'</h3><span class="xs muted">'+M.fH(tot)+' au total'+(over?' · <b style="color:var(--danger)">'+over+' au-dessus du seuil</b>':'')+'</span></div><div class="scroll-x"><table><thead><tr><th>Élève</th><th class="n">Abs.</th><th class="n">Retards</th><th class="n">Total</th><th class="n">Non just.</th></tr></thead><tbody>'+
      L.map(function(r){var o=th>0&&r.hn>th;return '<tr><td>'+esc(M.STUD[r.i])+'</td><td class="n">'+r.na+'</td><td class="n">'+r.nr+(r.mn?' <span class="xs muted">('+r.mn+' min)</span>':'')+'</td><td class="n">'+M.fH(r.h)+'</td><td class="n">'+(o?'<span class="pill bad">'+M.fH(r.hn)+'</span>':'<b>'+M.fH(r.hn)+'</b>')+'</td></tr>'}).join('')+'</tbody></table></div></div>';
  });
  return h+(R.length?'<button class="btn block" data-a="rapcsv">Exporter le rapport (CSV)</button>':'');
}
M.A.rmon=function(v){var ym=curYm(),d=new Date(ym+'-01T12:00:00');d.setMonth(d.getMonth()+(+v));S().ui.rm=d.getFullYear()+'-'+M.pad(d.getMonth()+1)};
M.A.rcls=function(v){S().ui.rc=v};
M.A.seuilsave=function(){
  if(!M.can('seuil'))return 'keep';var v=parseFloat(String(M.val('seuil')).replace(',','.'));if(!(v>0&&v<=200)){M.toast('Seuil invalide.');return 'keep'}
  S().seuil=v;S().alr={};M.logA('abs','Seuil d’absences mensuel fixé à '+v+' h');M.toast('Seuil enregistré : '+v+' h par mois.');
};
M.A.rapcsv=function(){
  if(!M.can('rapport'))return 'keep';var ym=curYm(),th=+S().seuil||0;
  var out=[['Mois','Classe','Élève','Absences','Retards','Minutes de retard','Heures totales','Heures non justifiées','Seuil dépassé']];
  rapRows(ym,S().ui.rc||'all').filter(function(r){return r.h>0}).forEach(function(r){out.push([ym,r.k.n,M.STUD[r.i],r.na,r.nr,r.mn,M.fH(r.h),M.fH(r.hn),th>0&&r.hn>th?'Oui':'Non'])});
  M.dl('rapport-absences-'+ym+'.csv','\ufeff'+out.map(function(r){return r.map(function(c){return '"'+String(c).replace(/"/g,'""')+'"'}).join(';')}).join('\r\n'),'text/csv');return 'keep';
};

M.views.clo=cloView;M.views.suivi=suiviView;M.views.rapport=rapportView;

/* ---------- vérifications automatiques (à chaque affichage) ---------- */
function pushN(k,t,x,sp,v){
  var s=S(),to=M.rcpt(sp);if(to!=='*'&&!to.length)return;
  s.notifs=s.notifs||[];s.notifs.unshift({i:M.nid(),ts:Date.now(),k:k,t:t,x:x||'',to:to,v:v||'notifs',ba:null,by:'Système',rd:[]});
  if(s.notifs.length>300)s.notifs.length=300;
}
function cloDays(t){var c=(S().clo||{})[t];if(!c||!c.last||c.now||c.open)return null;var d=dayDiff(today(),c.last);return (d>=0&&d<=3)?d:null}
M.tick=function(){
  var s=S();if(!s.ui||!s.ui.role)return;if(window.MB_CLOUD&&s.ui.role!=='admin')return;var ch=false;
  [1,2,3].forEach(function(t){
    var c=(s.clo||{})[t],d=cloDays(t);s.alr=s.alr||{};if(d==null||s.alr['clo'+t]===c.last)return;
    s.alr['clo'+t]=c.last;ch=true;
    var inc=rows(t).filter(function(r){return r.st[0]!=='À jour'});if(!inc.length)return;
    var lab=inc.slice(0,5).map(function(r){return M.cls(r.c).n+' ('+M.sub(r.t.s).n+')'}).join(', ')+(inc.length>5?'…':''),when=d===0?'aujourd’hui':'dans '+d+' jour(s)';
    pushN('autre','Clôture des notes du trimestre '+t+' '+when,'Classes incomplètes : '+lab,{can:'clo'},'suivi');
    var seen={};inc.forEach(function(r){if(seen[r.t.id])return;seen[r.t.id]=1;
      var mine=inc.filter(function(z){return z.t.id===r.t.id}).map(function(z){return M.cls(z.c).n}).join(', ');
      pushN('autre','Clôture des notes '+when,'Il vous reste à saisir : '+mine,{tid:r.t.id},'notes')});
  });
  var th=+s.seuil||0,ym=today().slice(0,7);s.alr=s.alr||{};
  if(th>0)M.CLASSES.forEach(function(k){M.SI(k.id).forEach(function(i){
    var h=hm(i,ym,true),key=ym+'|'+i;
    if(h>th&&!s.alr[key]){s.alr[key]=1;ch=true;pushN('abs','Seuil d’absences dépassé',M.STUD[i]+' · '+k.n+' : '+M.fH(h)+' non justifiées (seuil '+M.fH(th)+')',{can:'rapport'},'rapport')}
  })});
  if(ch)M.save();
};
var oa0=M.after;
M.after=function(){
  if(oa0)oa0();
  var s=S(),r=s.ui.role;fitBul();
  if(!r||s.ui.view!=='home')return;var st=document.querySelector('main .stack');if(!st)return;
  [1,2,3].forEach(function(t){
    var d=cloDays(t);if(d==null)return;var inc=rows(t).filter(function(z){return z.st[0]!=='À jour'}),go,txt;
    if(r==='prof'){inc=inc.filter(function(z){return z.t.id===M.T().id});if(!inc.length)return;go=s.ui.cls?'notes':'';txt='Il vous reste à saisir : '+inc.map(function(z){return M.cls(z.c).n}).join(', ')}
    else if(r==='admin'&&M.can('clo')){if(!inc.length)return;go='suivi';txt=inc.length+' classe(s) incomplète(s). Touchez pour voir le suivi.'}
    else return;
    var b=document.createElement('button');b.className='now';b.setAttribute('data-auto','1');if(go){b.setAttribute('data-a','go');b.setAttribute('data-v',go)}
    b.innerHTML='<span class="dot"></span><span><b>Clôture des notes du trimestre '+t+' '+(d===0?'aujourd’hui':'dans '+d+' jour(s)')+'</b><br><span class="small">'+esc(txt)+'</span></span>';
    st.insertBefore(b,st.firstChild);
  });
};

/* ---------- saisie rapide : collage Excel + touche Entrée ---------- */
function setCell(inp,txt){
  var sel=document.getElementById('s'+inp.id.slice(1)),low=txt.toLowerCase().trim();
  if(/^(a|abs|absent)$/.test(low)){if(sel)sel.value='A';inp.value='0';return}
  if(/^(d|disp|dispense|dispensé)$/.test(low)){if(sel)sel.value='D';inp.value='';return}
  if(/^nc$/.test(low)){if(sel)sel.value='NC';inp.value='';return}
  var v=parseFloat(low.replace(',','.'));
  if(low!==''&&isFinite(v)){inp.value=v;if(sel)sel.value=''}
}
document.addEventListener('paste',function(e){
  var t=e.target;if(!t||!t.hasAttribute||!t.hasAttribute('data-q'))return;
  var tx=(e.clipboardData||window.clipboardData).getData('text')||'';if(!/[\n\r]/.test(tx.trim()))return;
  e.preventDefault();var ins=[].slice.call(document.querySelectorAll('input[data-q]')),k=ins.indexOf(t),L=tx.replace(/\r/g,'').split('\n');
  if(L.length&&L[L.length-1]==='')L.pop();var n=0;
  L.forEach(function(ln,j){var inp=ins[k+j];if(!inp)return;setCell(inp,ln.split('\t')[0]);n++});
  M.toast(n+' note(s) collée(s) : vérifiez puis enregistrez.');
});
document.addEventListener('keydown',function(e){
  var t=e.target;if(e.key!=='Enter'||!t||!t.hasAttribute||!t.hasAttribute('data-q'))return;
  e.preventDefault();var ins=[].slice.call(document.querySelectorAll('input[data-q]')),k=ins.indexOf(t),nx=ins[k+1];
  if(nx){nx.focus();try{nx.select()}catch(x){}}else t.blur();
});
document.addEventListener('change',function(e){
  var t=e.target;if(!t||!t.hasAttribute||!t.hasAttribute('data-qs'))return;
  var inp=document.getElementById('g'+t.id.slice(1));if(!inp)return;
  if(t.value==='A'&&inp.value==='')inp.value='0';
  if(t.value==='D'||t.value==='NC')inp.value='';
});

/* ---------- bulletin : format A4 conservé sur téléphone, zoom ---------- */
var BW=794,lastSc=1;
function clampZ(v){return Math.max(.35,Math.min(2.5,v))}
function fitBul(){
  var boxes=document.querySelectorAll('.bulbox');if(!boxes.length)return;
  var wide=window.innerWidth>=820,z=S().ui.bz;
  [].forEach.call(boxes,function(b){
    var inn=b.firstElementChild;if(!inn)return;
    if(wide&&!z){inn.style.cssText='';b.style.cssText='';lastSc=1;return}
    var w=b.clientWidth||(b.parentNode&&b.parentNode.clientWidth)||BW,sc=z||Math.min(1,w/BW);lastSc=sc;
    inn.style.width=BW+'px';inn.style.maxWidth='none';inn.style.transformOrigin='0 0';inn.style.transform='scale('+sc+')';
    b.style.overflowX=sc*BW>w+1?'auto':'hidden';b.style.overflowY='hidden';b.style.height=(inn.offsetHeight*sc+(sc*BW>w+1?14:0))+'px';
  });
}
M.A.bz=function(v){var n=+v;if(n===0)S().ui.bz=null;else S().ui.bz=clampZ((S().ui.bz||lastSc)+(n>0?.12:-.12));fitBul();M.save();return 'keep'};
window.addEventListener('resize',fitBul);
/* bouton « centrer » : petit carré transparent sur le côté, dès qu'un document est affiché */
var cbtn=document.createElement('button');cbtn.type='button';cbtn.className='centrer noprint';cbtn.hidden=true;cbtn.setAttribute('aria-label','Centrer le document');cbtn.title='Centrer';
cbtn.innerHTML='<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V5a1 1 0 0 1 1-1h4M15 4h4a1 1 0 0 1 1 1v4M20 15v4a1 1 0 0 1-1 1h-4M9 20H5a1 1 0 0 1-1-1v-4"/><circle cx="12" cy="12" r="2.5"/></svg>';
document.body.appendChild(cbtn);
function docVisible(){var r=document.querySelector('.reader:not([hidden]),#reader:not([hidden])');return r||document.querySelector('#main .bulbox,#main .bul,#sheet .bul')}
var vt=null;function voir(){clearTimeout(vt);vt=setTimeout(function(){cbtn.hidden=!docVisible()},60)}
new MutationObserver(voir).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
cbtn.addEventListener('click',function(){
  if(M.recentrerLecteur&&M.recentrerLecteur())return;
  S().ui.bz=null;fitBul();
  var el=document.querySelector('#sheet .bul')||document.querySelector('#main .bulbox')||document.querySelector('#main .bul');if(!el)return;
  if(el.classList.contains('bulbox')){var B=document.querySelectorAll('#main .bulbox'),mid=window.innerHeight/2,best=B[0],d=1e9;[].forEach.call(B,function(b){var r=b.getBoundingClientRect(),x=r.top<=mid&&r.bottom>=mid?0:Math.min(Math.abs(r.top-mid),Math.abs(r.bottom-mid));if(x<d){d=x;best=b}});el=best}
  [].forEach.call(document.querySelectorAll('.bulbox,.scroll-x'),function(b){b.scrollLeft=Math.max(0,(b.scrollWidth-b.clientWidth)/2)});
  el.scrollIntoView({block:el.offsetHeight<window.innerHeight*0.8?'center':'start',inline:'center',behavior:'smooth'});
});
var pd=null,ps=1;
function dist(t){var a=t[0],b=t[1];return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
document.addEventListener('touchstart',function(e){var b=e.target.closest&&e.target.closest('.bulbox');if(b&&e.touches.length===2){pd=dist(e.touches);ps=lastSc}},{passive:true});
document.addEventListener('touchmove',function(e){if(pd==null||e.touches.length!==2)return;e.preventDefault();S().ui.bz=clampZ(ps*dist(e.touches)/pd);fitBul()},{passive:false});
document.addEventListener('touchend',function(e){if(pd!=null&&e.touches.length<2){pd=null;M.save()}});

/* ---------- alertes sur le téléphone (cet appareil uniquement) ---------- */
function pushSupported(){return typeof window.Notification!=='undefined'}
function pushOn(){try{return pushSupported()&&localStorage.getItem('mba-push')==='1'&&Notification.permission==='granted'}catch(e){return false}}
M.push=function(n){
  if(!n||!pushOn()||!document.hidden)return;
  var o={body:n.x||'',icon:'assets/icon-192.png',badge:'assets/icon-192.png',tag:'mba-'+n.i};
  try{
    if(navigator.serviceWorker&&navigator.serviceWorker.ready)navigator.serviceWorker.ready.then(function(r){return r.showNotification(n.t,o)}).catch(function(){try{new Notification(n.t,o)}catch(x){}});
    else new Notification(n.t,o);
  }catch(e){}
};
M.pushBtn=function(){
  if(!pushSupported()||Notification.permission==='denied')return '';
  return '<button class="btn ghost block" data-a="'+(pushOn()?'pushoff':'pushon')+'">'+(pushOn()?'Désactiver les alertes':'Activer les alertes')+'</button>';
};
M.pushCard=function(){
  var on=pushOn(),den=pushSupported()&&Notification.permission==='denied';
  return '<div class="card"><h3>Alertes sur ce téléphone</h3><p class="small muted" style="margin:0">'+(!pushSupported()?'Votre navigateur ne gère pas les alertes.':den?'Les alertes sont bloquées dans les réglages du navigateur : autorisez-les pour ce site.':'Recevez une alerte quand une nouveauté arrive et que l’application est ouverte en arrière-plan. Elles fonctionnent sur cet appareil seulement : de vraies notifications push, même application fermée, demandent un serveur.')+'</p>'+
    (pushSupported()&&!den?'<div class="row between" style="margin-top:10px"><span class="small">État : <b>'+(on?'activées':'désactivées')+'</b></span>'+(on?'<button class="btn ghost sm" data-a="pushoff">Désactiver</button>':'<button class="btn sm" data-a="pushon">Activer les alertes</button>')+'</div>':'')+'</div>';
};
M.A.pushon=function(){
  if(!pushSupported()){M.toast('Alertes non prises en charge ici.');return 'keep'}
  var fin=false,done=function(p){if(fin)return;fin=true;if(p==='granted'){try{localStorage.setItem('mba-push','1')}catch(e){}M.toast('Alertes activées sur cet appareil.');try{new Notification('Mbamakoue Connect',{body:'Les alertes sont activées.',icon:'assets/icon-192.png'})}catch(e){}}else M.toast('Autorisation refusée.');M.render()};
  try{var r=Notification.requestPermission(done);if(r&&r.then)r.then(done)}catch(e){M.toast('Activation impossible.')}
  return 'keep';
};
M.A.pushoff=function(){try{localStorage.setItem('mba-push','0')}catch(e){}M.toast('Alertes désactivées.')};
})();
