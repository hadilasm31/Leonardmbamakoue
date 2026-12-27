/* Filtres, recherche et tri automatiques sur les longues listes et les tableaux. */
(function(){
'use strict';
var M=window.MC; if(!M)return;
var esc=M.esc;
function S(){return M.S}
var oa=M.after;
M.after=function(){if(oa)oa();try{enhance()}catch(e){}};
/* =====================================================================
   Filtres, recherche et tri sur toutes les longues listes et tableaux
   ===================================================================== */
var FS={};
function nz(t){return String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
/* élèves connus : on peut les retrouver par nom, prénom ou matricule, et les filtrer par classe */
function eleves(){var o=[];M.STUD.forEach(function(n,i){if(n&&!(S()._anon||{})[i])o.push({i:i,n:nz(n),mat:nz((S().info[i]||{}).mat||''),c:M.CL[i]})});return o}
function liens(txt,L){var t=nz(txt),mat='',cl=[];L.forEach(function(e){if(t.indexOf(e.n)>-1||(e.mat&&t.indexOf(e.mat)>-1)){mat+=' '+e.mat+' '+e.n;if(cl.indexOf(e.c)<0)cl.push(e.c)}});return {txt:t+mat,cl:cl}}
function tousLesMots(h,q){return nz(q).split(/\s+/).every(function(w){return h.indexOf(w)>-1})}
function dejaParClasse(main){var n=M.CLASSES.map(function(c){return c.n});return [].some.call(main.querySelectorAll('.chips .chip'),function(b){return n.indexOf(b.textContent.trim())>-1})}
function choixClasse(data,st,main){
  var cl=[];data.forEach(function(d){d.cl.forEach(function(c){if(cl.indexOf(c)<0)cl.push(c)})});
  if(cl.length<2||dejaParClasse(main)){st.k='';return ''}
  return '<select class="fk2" aria-label="Filtrer par classe"><option value="">Toutes les classes</option>'+M.CLASSES.filter(function(c){return cl.indexOf(c.id)>-1}).map(function(c){return '<option value="'+esc(c.id)+'"'+(st.k===c.id?' selected':'')+'>'+esc(c.n)+'</option>'}).join('')+'</select>';
}
/* liste déroulante d'élèves : champ de recherche au-dessus */
function chercherDansListes(root){
  if(!root||(S().ui.role!=='admin'&&S().ui.role!=='prof'))return;var L=null;
  [].forEach.call(root.querySelectorAll('select'),function(sel){
    if(sel.getAttribute('data-fsel')||sel.options.length<6)return;L=L||eleves();
    var infos=[].map.call(sel.options,function(o){return liens(o.textContent,L)}),n=infos.filter(function(x){return x.cl.length}).length;
    if(n<sel.options.length*0.6)return;sel.setAttribute('data-fsel','1');
    var q=document.createElement('input');q.type='search';q.className='fq nofq';q.placeholder='Chercher : nom, prénom ou matricule';q.setAttribute('aria-label','Chercher un élève');q.style.marginBottom='6px';
    sel.parentNode.insertBefore(q,sel);var all=[].slice.call(sel.options);
    q.addEventListener('input',function(){var v=q.value.trim(),keep=all.filter(function(o,k){return !v||tousLesMots(infos[k].txt,v)});
      while(sel.firstChild)sel.removeChild(sel.firstChild);keep.forEach(function(o){sel.appendChild(o)});
      if(v&&keep.length){sel.value=keep[0].value;sel.dispatchEvent(new Event('input',{bubbles:true}))}});
    q.addEventListener('change',function(){sel.dispatchEvent(new Event('change',{bubbles:true}))});
  });
}
var sheetWait=null;
new MutationObserver(function(){clearTimeout(sheetWait);sheetWait=setTimeout(function(){try{var sh=document.getElementById('sheet');chercherDansListes(sh);lignes(sh,'sheet')}catch(e){}},80)}).observe(document.body,{childList:true,subtree:true});
function numOf(t){var m=String(t).replace(/\s/g,'').replace(',','.').match(/-?\d+(\.\d+)?/);return m?parseFloat(m[0]):null}
function enhance(){
  var main=document.querySelector('main');if(!main)return;chercherDansListes(main);lignes(main,S().ui.view);var v=S().ui.view,hasSearch=!!main.querySelector('input[type=search]');
  [].forEach.call(main.querySelectorAll('.card.list'),function(box,bi){
    var items=[].filter.call(box.children,function(e){return e.classList.contains('item')});if(items.length<2)return;
    if(items.length<6&&(S().ui.role!=='admin'||!items.some(function(it){return liens(it.textContent,eleves()).cl.length})))return;
    listTool(box,items,v+'#l'+bi,hasSearch,main)});
  [].forEach.call(main.querySelectorAll('table'),function(tb,ti){
    if(tb.closest('.bul')||!tb.tBodies[0]||tb.tBodies[0].rows.length<4)return;tableTool(tb,v+'#t'+ti,main)});
}
/* lignes d'élèves hors listes et tableaux : saisie des notes, appel, copies */
function rowsTool(box,rows,key){
  if(!box||rows.length<4||box.getAttribute('data-rt'))return;box.setAttribute('data-rt','1');
  var st=FS[key]||(FS[key]={q:''}),L=eleves();
  var data=rows.map(function(r){var n=r.querySelector('b,.b,.grow');return liens((n||r).textContent,L).txt});
  var bar=tool('<input class="fq nofq" type="search" placeholder="Chercher un élève : nom, prénom, matricule" aria-label="Chercher un élève" value="'+esc(st.q)+'"><span class="xs muted fc"></span>');
  rows[0].parentNode===box?box.insertBefore(bar,rows[0]):box.parentNode.insertBefore(bar,box);
  var apply=function(){var n=0;rows.forEach(function(r,i){var ok=!st.q||tousLesMots(data[i],st.q);r.style.display=ok?'':'none';if(ok)n++});bar.querySelector('.fc').textContent=st.q?n+' / '+rows.length+' élève(s)':''};
  bar.querySelector('input').addEventListener('input',function(e){st.q=e.target.value.trim().toLowerCase();apply()});apply();
}
function lignes(root,key){
  if(!root)return;
  [].forEach.call(root.querySelectorAll('.roll,.sheetgrid'),function(b){rowsTool(b,[].slice.call(b.children),key+b.className)});
  var n=root.querySelector('input[data-q]');
  if(n){var box=n.closest('.card');rowsTool(box,[].map.call(box.querySelectorAll('input[data-q]'),function(x){return x.closest('.row')}),key+'#notes')}
}
function tool(html){var d=document.createElement('div');d.className='ftool noprint';d.innerHTML=html;return d}
function listTool(box,items,key,hasSearch,main){
  var st=FS[key]||(FS[key]={q:'',p:'',s:'',k:''}),L=eleves();
  var data=items.map(function(it,i){it.setAttribute('data-o',i);var l=liens(it.textContent,L);return {el:it,txt:l.txt,cl:l.cl,pills:[].map.call(it.querySelectorAll('.pill'),function(p){return p.textContent.trim()}),k:it.textContent.trim().toLowerCase()}});
  var up={};data.forEach(function(d){d.pills.forEach(function(p){up[p]=(up[p]||0)+1})});var pl=Object.keys(up);
  var chipsOn=pl.length>=2&&pl.length<=6;
  var numeric=data.filter(function(d){return d.pills.length&&numOf(d.pills[d.pills.length-1])!==null}).length>=data.length*0.7&&pl.length>6;
  var html=(hasSearch?'':'<input class="fq" type="search" placeholder="Rechercher : nom, prénom, matricule…" aria-label="Rechercher dans la liste" value="'+esc(st.q)+'">')+
    choixClasse(data,st,main)+
    (chipsOn?'<div class="chips" style="width:100%"><button class="chip" data-f="" aria-pressed="'+(!st.p)+'">Tous</button>'+pl.map(function(p){return '<button class="chip" data-f="'+esc(p)+'" aria-pressed="'+(st.p===p)+'">'+esc(p)+' ('+up[p]+')</button>'}).join('')+'</div>':'')+
    '<select class="fs" aria-label="Trier la liste"><option value="">Ordre d’origine</option><option value="az"'+(st.s==='az'?' selected':'')+'>A → Z</option><option value="za"'+(st.s==='za'?' selected':'')+'>Z → A</option>'+(numeric?'<option value="nd"'+(st.s==='nd'?' selected':'')+'>Valeur : haut → bas</option><option value="na"'+(st.s==='na'?' selected':'')+'>Valeur : bas → haut</option>':'')+'</select><span class="xs muted fc"></span>';
  var bar=tool(html);box.parentNode.insertBefore(bar,box);
  var marker=items[items.length-1].nextSibling;
  var apply=function(){
    var shown=0;data.forEach(function(d){var ok=(!st.q||tousLesMots(d.txt,st.q))&&(!st.p||d.pills.indexOf(st.p)>-1)&&(!st.k||d.cl.indexOf(st.k)>-1);d.el.style.display=ok?'':'none';if(ok)shown++});
    var arr=data.slice();
    if(st.s==='az')arr.sort(function(a,b){return a.k<b.k?-1:a.k>b.k?1:0});else if(st.s==='za')arr.sort(function(a,b){return a.k<b.k?1:a.k>b.k?-1:0});
    else if(st.s==='nd'||st.s==='na'){var f=function(d){var n=d.pills.length?numOf(d.pills[d.pills.length-1]):null;return n==null?-1e9:n};arr.sort(function(a,b){return st.s==='nd'?f(b)-f(a):f(a)-f(b)})}
    else arr.sort(function(a,b){return (+a.el.getAttribute('data-o'))-(+b.el.getAttribute('data-o'))});
    arr.forEach(function(d){box.insertBefore(d.el,marker)});
    bar.querySelector('.fc').textContent=(st.q||st.p||st.k)?shown+' / '+data.length+' résultat(s)':data.length+' élément(s)';
  };
  var qi=bar.querySelector('.fq');if(qi)qi.addEventListener('input',function(){st.q=qi.value.toLowerCase().trim();apply()});
  var ks=bar.querySelector('.fk2');if(ks)ks.addEventListener('change',function(){st.k=ks.value;apply()});
  bar.querySelector('.fs').addEventListener('change',function(e){st.s=e.target.value;apply()});
  [].forEach.call(bar.querySelectorAll('[data-f]'),function(b){b.addEventListener('click',function(){st.p=b.getAttribute('data-f');[].forEach.call(bar.querySelectorAll('[data-f]'),function(x){x.setAttribute('aria-pressed',String(x===b))});apply()})});
  apply();
}
function tableTool(tb,key,main){
  var st=FS[key]||(FS[key]={q:'',c:-1,d:1,k:''}),body=tb.tBodies[0],rows=[].slice.call(body.rows),L=eleves();
  var data=rows.map(function(r){return liens(r.textContent+' '+[].map.call(r.querySelectorAll('input[aria-label],select[aria-label]'),function(x){return x.getAttribute('aria-label')}).join(' '),L)});
  if(rows.length<6&&!data.some(function(d){return d.cl.length}))return;
  rows.forEach(function(r,i){r.setAttribute('data-o',i)});
  var bar=tool(choixClasse(data,st,main)+'<input class="fq" type="search" placeholder="Rechercher : nom, matricule…" aria-label="Rechercher dans le tableau" value="'+esc(st.q)+'"><span class="xs muted">Touchez un titre de colonne pour trier.</span><span class="xs muted fc"></span>');
  var anchor=tb.closest('.scroll-x')||tb;anchor.parentNode.insertBefore(bar,anchor);
  var ths=tb.tHead?[].slice.call(tb.tHead.rows[0].cells):[];
  var apply=function(){
    var shown=0;rows.forEach(function(r){var d=data[+r.getAttribute('data-o')],ok=(!st.q||tousLesMots(d.txt,st.q))&&(!st.k||d.cl.indexOf(st.k)>-1);r.style.display=ok?'':'none';if(ok)shown++});
    var arr=rows.slice();
    if(st.c>=0)arr.sort(function(a,b){var x=a.cells[st.c]?a.cells[st.c].textContent.trim():'',y=b.cells[st.c]?b.cells[st.c].textContent.trim():'',nx=numOf(x),ny=numOf(y);
      var r=(nx!==null&&ny!==null&&/^[\d\s.,\-–−+%hH:/]+/.test(x))?nx-ny:(x.toLowerCase()<y.toLowerCase()?-1:x.toLowerCase()>y.toLowerCase()?1:0);return r*st.d});
    else arr.sort(function(a,b){return (+a.getAttribute('data-o'))-(+b.getAttribute('data-o'))});
    arr.forEach(function(r){body.appendChild(r)});
    ths.forEach(function(th,i){var a=th.querySelector('.ar');if(a)a.remove();if(i===st.c){var s=document.createElement('span');s.className='ar';s.textContent=st.d>0?' ▲':' ▼';th.appendChild(s)}});
    bar.querySelector('.fc').textContent=(st.q||st.k)?shown+' / '+rows.length+' ligne(s)':rows.length+' ligne(s)';
  };
  ths.forEach(function(th,i){th.style.cursor='pointer';th.setAttribute('tabindex','0');th.setAttribute('role','button');
    var go=function(){if(st.c===i)st.d=-st.d;else{st.c=i;st.d=1}apply()};th.addEventListener('click',go);th.addEventListener('keydown',function(e){if(e.key==='Enter')go()})});
  var ks=bar.querySelector('.fk2');if(ks)ks.addEventListener('change',function(){st.k=ks.value;apply()});
  bar.querySelector('.fq').addEventListener('input',function(e){st.q=e.target.value.toLowerCase().trim();apply()});
  apply();
}

})();
