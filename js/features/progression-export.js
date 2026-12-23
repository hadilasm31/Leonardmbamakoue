/* Fonctions ajoutées : tableau de bord (admin), ma progression (élève / parent), export CSV, PWA. */
(function(){
'use strict';
var M=window.MC; if(!M)return;
var D={t:1}; // trimestre affiché au tableau de bord
Object.assign(M.TITLES,{prog:'Ma progression',dash:'Tableau de bord'});

function role(){return M.S.ui.role}
function chips(cur,act){return '<div class="chips noprint">'+[1,2,3].map(function(i){return '<button class="chip" data-a="'+act+'" data-v="'+i+'" aria-pressed="'+(cur===i)+'">Trimestre '+i+'</button>'}).join('')+'</div>'}
function bar(v,max,col){var w=v==null?0:Math.max(2,Math.round(v/max*100));return '<div style="background:var(--soft);border-radius:8px;height:14px;overflow:hidden"><div style="width:'+w+'%;height:100%;background:'+(col||'var(--accent)')+'"></div></div>'}


/* ---------- Évolution : courbe par trimestre et tendance par matière ---------- */
function curve(sid,c){
  var X=[50,170,290],Y=function(v){return 130-v/20*110},pts=function(f){return [1,2,3].map(function(t){var v=f(t);return v==null?null:[X[t-1],Y(v)]})};
  var path=function(P,col,dash){var d='',first=true;P.forEach(function(p){if(!p)return;d+=(first?'M':'L')+p[0]+' '+p[1]+' ';first=false});
    return (d?'<path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"'+(dash?' stroke-dasharray="6 5"':'')+'/>':'')+P.map(function(p){return p?'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="4.5" fill="'+col+'"/>':''}).join('')};
  var A=pts(function(t){return M.genAvg(sid,t)}),K=pts(function(t){return M.avgCls(c,t)});
  var grid=[0,10,20].map(function(v){return '<line x1="30" x2="310" y1="'+Y(v)+'" y2="'+Y(v)+'" stroke="var(--line)"/><text x="4" y="'+(Y(v)+4)+'" font-size="10" fill="var(--muted)">'+v+'</text>'}).join('');
  var lab=[1,2,3].map(function(t){var v=M.genAvg(sid,t);return '<text x="'+X[t-1]+'" y="148" text-anchor="middle" font-size="11" fill="var(--muted)">T'+t+'</text>'+(v!=null?'<text x="'+X[t-1]+'" y="'+(Y(v)-9)+'" text-anchor="middle" font-size="11" font-weight="700" fill="var(--fg)">'+M.fm(v)+'</text>':'')}).join('');
  return '<svg viewBox="0 0 320 156" width="100%" role="img" aria-label="Évolution de la moyenne générale par trimestre">'+grid+path(K,'#8a8a8a',true)+path(A,'#0f6b43',false)+lab+'</svg>';
}
function trend(sid,s){
  var a=[1,2,3].map(function(t){return M.subjAvg(sid,s,t)}).filter(function(v){return v!=null}),d=null;
  if(a.length>=2)d=a[a.length-1]-a[a.length-2];
  else{var g=(M.S.grades[sid]||{})[s]||{},L=[];['t1','t2','t3'].forEach(function(k){(g[k]||[]).forEach(function(x){if(x.st!=='D'&&x.st!=='NC')L.push(x)})});
    L.sort(function(p,q){return p.d<q.d?-1:p.d>q.d?1:0});
    if(L.length>=2){var prev=L.slice(0,-1),m=0;prev.forEach(function(x){m+=x.n});d=L[L.length-1].n-m/prev.length}}
  return d==null?null:d>=.5?'up':d<=-.5?'down':'flat';
}
function evolution(sid,c){
  var h='<div class="card"><h3>Évolution de la moyenne</h3>'+curve(sid,c)+'<div class="xs muted">Ligne verte : l’élève · pointillés gris : la classe.</div></div>';
  var L=M.SJ(c).filter(function(s){return !s.cd}).map(function(s){return {n:s.n,t:trend(sid,s.id)}}),T={up:['En progrès','ok'],down:['En baisse','bad'],flat:['Stable','info']};
  return h+'<div class="card list"><h3>Tendance par matière</h3>'+L.map(function(x){return '<div class="item"><div class="grow" style="flex:1"><div class="b small">'+M.esc(x.n)+'</div></div>'+(x.t?'<span class="pill '+T[x.t][1]+'">'+T[x.t][0]+'</span>':'<span class="xs muted">Pas assez de notes</span>')+'</div>'}).join('')+'<p class="xs muted" style="margin:8px 0 0">Comparaison des deux derniers trimestres notés ; sinon, de la dernière évaluation avec les précédentes. Écart de 0,5 point ou plus = progrès ou baisse.</p></div>';
}

/* ---------- Ma progression (élève / parent) ---------- */
function progView(){
  var r=role(); if(r!=='eleve'&&r!=='parent')return '<div class="card">Réservé aux élèves et aux parents.</div>';
  var sid=M.MY(),t=M.S.ui.trim||1,c=M.CL[sid],h='';
  h+='<div class="card"><h3>Moyenne générale par trimestre</h3>';
  [1,2,3].forEach(function(i){var a=M.genAvg(sid,i),k=M.avgCls(c,i);
    h+='<div style="margin:10px 0"><div class="row between small"><b>Trimestre '+i+'</b><span>'+M.fm(a)+' / 20 <span class="muted">· classe '+M.fm(k)+'</span></span></div>'+bar(a,20)+'<div style="height:4px"></div>'+bar(k,20,'var(--muted)')+'</div>'});
  h+='<div class="xs muted">Barre verte : l’élève · barre grise : moyenne de la classe.</div></div>';
  h+=evolution(sid,c);
  var rows=M.SJ(c).map(function(s){var v=M.subjAvg(sid,s.id,t),k=0,n=0;M.SI(c).forEach(function(i){var x=M.subjAvg(i,s.id,t);if(x!=null){k+=x;n++}});return {n:s.n,v:v,k:n?k/n:null}}).filter(function(x){return x.v!=null});
  rows.forEach(function(x){x.d=x.k==null?0:x.v-x.k});
  var sorted=rows.slice().sort(function(a,b){return b.d-a.d});
  function li(a){return a.map(function(x){return '<div class="small" style="padding:3px 0">• <b>'+M.esc(x.n)+'</b> : '+M.fm(x.v)+' <span class="muted">('+(x.d>=0?'+':'')+M.fm(x.d)+' vs classe)</span></div>'}).join('')||'<div class="small muted">Pas encore de notes.</div>'}
  h+=chips(t,'ptrim')+'<div class="card"><h3>Points forts</h3>'+li(sorted.slice(0,2))+'</div><div class="card"><h3>À renforcer</h3>'+li(sorted.slice(-2).reverse())+'</div>';
  return h;
}

/* ---------- Tableau de bord (administration) ---------- */
function stats(c,t){var ids=M.SI(c.id),h=0;ids.forEach(function(i){h+=M.absH(i,t)});
  return {n:ids.length,avg:M.avgCls(c.id,t),h:h,hp:ids.length?h/ids.length:0}}
function dashView(){
  if(role()!=='admin')return '<div class="card">Réservé à l’administration.</div>';
  var t=D.t,tot=0,th=0,rows=M.CLASSES.map(function(c){var s=stats(c,t);tot+=s.n;th+=s.h;
    return '<tr><td><b>'+M.esc(c.n)+'</b></td><td class="n">'+s.n+'</td><td class="n">'+M.fm(s.avg)+'</td><td class="n">'+M.fH(s.h)+'</td><td class="n">'+M.fH(s.hp)+'</td></tr>'}).join('');
  return chips(t,'dtrim')+'<div class="card"><h3>Effectif total</h3><div style="font-size:30px;font-weight:800">'+tot+' <span class="small muted">élèves</span></div><div class="small muted">Absences du trimestre : '+M.fH(th)+'</div></div>'
   +'<div class="card"><h3>Par classe — trimestre '+t+'</h3><div class="scroll-x"><table><thead><tr><th>Classe</th><th class="n">Effectif</th><th class="n">Moyenne</th><th class="n">Absences</th><th class="n">Abs./élève</th></tr></thead><tbody>'+rows+'</tbody></table></div></div>'
   +'<button class="btn block" data-a="dexp">Exporter en Excel (CSV)</button>';
}
function csv(rows){return '\ufeff'+rows.map(function(r){return r.map(function(x){x=String(x==null?'':x);return /[;"\n]/.test(x)?'"'+x.replace(/"/g,'""')+'"':x}).join(';')}).join('\r\n')}
function exportCsv(){
  var t=D.t,rows=[['Classe','Élève','Moyenne T'+t,'Rang','Absences (h)']];
  M.CLASSES.forEach(function(c){M.SI(c.id).forEach(function(i){var g=M.genAvg(i,t);rows.push([c.n,M.STUD[i],g==null?'':M.fm(g),M.rankT(i,t),M.fH(M.absH(i,t))])})});
  var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv(rows)],{type:'text/csv;charset=utf-8'}));
  a.download='classes_trimestre_'+t+'.csv';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500);
  M.toast('Export téléchargé.');return 'keep';
}

M.views.prog=progView; M.views.dash=dashView;
M.A.ptrim=function(v){M.S.ui.trim=+v};
M.A.dtrim=function(v){D.t=+v};
M.A.dexp=exportCsv;
M.menu=function(x){var r=role();
  if(r==='admin')x.unshift(['dash','Tableau de bord','grid']);
  if(r==='eleve'||r==='parent')x.unshift(['prog','Ma progression','star'])};

/* ---------- PWA ---------- */
if('serviceWorker' in navigator&&location.protocol.indexOf('http')===0)window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})});
})();

/* ---------- Œil « afficher / masquer » sur tous les champs de mot de passe ---------- */
(function(){
var EYE='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    OFF='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.5 6.6C3.7 8.5 2 12 2 12s3.6 7 10 7c1.9 0 3.5-.5 4.9-1.2M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
function enhance(){
  var l=document.querySelectorAll('input[type="password"]:not([data-eye]),input[data-eye="1"]:not([data-wrapped])');
  for(var i=0;i<l.length;i++){
    var inp=l[i];inp.setAttribute('data-eye','1');inp.setAttribute('data-wrapped','1');
    var w=document.createElement('span');w.className='pw';inp.parentNode.insertBefore(w,inp);w.appendChild(inp);
    var b=document.createElement('button');b.type='button';b.className='pweye';b.setAttribute('aria-label','Afficher le mot de passe');b.setAttribute('aria-pressed','false');b.innerHTML=EYE;
    b.addEventListener('click',function(ev){ev.stopPropagation();var bt=ev.currentTarget,f=bt.parentNode.querySelector('input'),show=f.type==='password';
      f.type=show?'text':'password';bt.innerHTML=show?OFF:EYE;bt.setAttribute('aria-pressed',show?'true':'false');bt.setAttribute('aria-label',show?'Masquer le mot de passe':'Afficher le mot de passe');f.focus()});
    w.appendChild(b);
  }
}
var q=false;
new MutationObserver(function(){if(q)return;q=true;requestAnimationFrame(function(){q=false;enhance()})}).observe(document.body,{childList:true,subtree:true});
enhance();
})();
