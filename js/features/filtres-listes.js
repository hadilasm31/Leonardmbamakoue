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
function numOf(t){var m=String(t).replace(/\s/g,'').replace(',','.').match(/-?\d+(\.\d+)?/);return m?parseFloat(m[0]):null}
function enhance(){
  var main=document.querySelector('main');if(!main)return;var v=S().ui.view,hasSearch=!!main.querySelector('input[type=search]');
  [].forEach.call(main.querySelectorAll('.card.list'),function(box,bi){
    var items=[].filter.call(box.children,function(e){return e.classList.contains('item')});if(items.length<6)return;
    listTool(box,items,v+'#l'+bi,hasSearch)});
  [].forEach.call(main.querySelectorAll('table'),function(tb,ti){
    if(tb.closest('.bul')||!tb.tBodies[0]||tb.tBodies[0].rows.length<6)return;tableTool(tb,v+'#t'+ti)});
}
function tool(html){var d=document.createElement('div');d.className='ftool noprint';d.innerHTML=html;return d}
function listTool(box,items,key,hasSearch){
  var st=FS[key]||(FS[key]={q:'',p:'',s:''});
  var data=items.map(function(it,i){it.setAttribute('data-o',i);return {el:it,txt:it.textContent.toLowerCase(),pills:[].map.call(it.querySelectorAll('.pill'),function(p){return p.textContent.trim()}),k:it.textContent.trim().toLowerCase()}});
  var up={};data.forEach(function(d){d.pills.forEach(function(p){up[p]=(up[p]||0)+1})});var pl=Object.keys(up);
  var chipsOn=pl.length>=2&&pl.length<=6;
  var numeric=data.filter(function(d){return d.pills.length&&numOf(d.pills[d.pills.length-1])!==null}).length>=data.length*0.7&&pl.length>6;
  var html=(hasSearch?'':'<input class="fq" type="search" placeholder="Rechercher dans la liste" aria-label="Rechercher dans la liste" value="'+esc(st.q)+'">')+
    (chipsOn?'<div class="chips" style="width:100%"><button class="chip" data-f="" aria-pressed="'+(!st.p)+'">Tous</button>'+pl.map(function(p){return '<button class="chip" data-f="'+esc(p)+'" aria-pressed="'+(st.p===p)+'">'+esc(p)+' ('+up[p]+')</button>'}).join('')+'</div>':'')+
    '<select class="fs" aria-label="Trier la liste"><option value="">Ordre d’origine</option><option value="az"'+(st.s==='az'?' selected':'')+'>A → Z</option><option value="za"'+(st.s==='za'?' selected':'')+'>Z → A</option>'+(numeric?'<option value="nd"'+(st.s==='nd'?' selected':'')+'>Valeur : haut → bas</option><option value="na"'+(st.s==='na'?' selected':'')+'>Valeur : bas → haut</option>':'')+'</select><span class="xs muted fc"></span>';
  var bar=tool(html);box.parentNode.insertBefore(bar,box);
  var marker=items[items.length-1].nextSibling;
  var apply=function(){
    var shown=0;data.forEach(function(d){var ok=(!st.q||d.txt.indexOf(st.q)>-1)&&(!st.p||d.pills.indexOf(st.p)>-1);d.el.style.display=ok?'':'none';if(ok)shown++});
    var arr=data.slice();
    if(st.s==='az')arr.sort(function(a,b){return a.k<b.k?-1:a.k>b.k?1:0});else if(st.s==='za')arr.sort(function(a,b){return a.k<b.k?1:a.k>b.k?-1:0});
    else if(st.s==='nd'||st.s==='na'){var f=function(d){var n=d.pills.length?numOf(d.pills[d.pills.length-1]):null;return n==null?-1e9:n};arr.sort(function(a,b){return st.s==='nd'?f(b)-f(a):f(a)-f(b)})}
    else arr.sort(function(a,b){return (+a.el.getAttribute('data-o'))-(+b.el.getAttribute('data-o'))});
    arr.forEach(function(d){box.insertBefore(d.el,marker)});
    bar.querySelector('.fc').textContent=(st.q||st.p)?shown+' / '+data.length+' résultat(s)':data.length+' élément(s)';
  };
  var qi=bar.querySelector('.fq');if(qi)qi.addEventListener('input',function(){st.q=qi.value.toLowerCase().trim();apply()});
  bar.querySelector('.fs').addEventListener('change',function(e){st.s=e.target.value;apply()});
  [].forEach.call(bar.querySelectorAll('[data-f]'),function(b){b.addEventListener('click',function(){st.p=b.getAttribute('data-f');[].forEach.call(bar.querySelectorAll('[data-f]'),function(x){x.setAttribute('aria-pressed',String(x===b))});apply()})});
  apply();
}
function tableTool(tb,key){
  var st=FS[key]||(FS[key]={q:'',c:-1,d:1}),body=tb.tBodies[0],rows=[].slice.call(body.rows);
  rows.forEach(function(r,i){r.setAttribute('data-o',i)});
  var bar=tool('<input class="fq" type="search" placeholder="Rechercher dans le tableau" aria-label="Rechercher dans le tableau" value="'+esc(st.q)+'"><span class="xs muted">Touchez un titre de colonne pour trier.</span><span class="xs muted fc"></span>');
  var anchor=tb.closest('.scroll-x')||tb;anchor.parentNode.insertBefore(bar,anchor);
  var ths=tb.tHead?[].slice.call(tb.tHead.rows[0].cells):[];
  var apply=function(){
    var shown=0;rows.forEach(function(r){var ok=!st.q||r.textContent.toLowerCase().indexOf(st.q)>-1;r.style.display=ok?'':'none';if(ok)shown++});
    var arr=rows.slice();
    if(st.c>=0)arr.sort(function(a,b){var x=a.cells[st.c]?a.cells[st.c].textContent.trim():'',y=b.cells[st.c]?b.cells[st.c].textContent.trim():'',nx=numOf(x),ny=numOf(y);
      var r=(nx!==null&&ny!==null&&/^[\d\s.,\-–−+%hH:/]+/.test(x))?nx-ny:(x.toLowerCase()<y.toLowerCase()?-1:x.toLowerCase()>y.toLowerCase()?1:0);return r*st.d});
    else arr.sort(function(a,b){return (+a.getAttribute('data-o'))-(+b.getAttribute('data-o'))});
    arr.forEach(function(r){body.appendChild(r)});
    ths.forEach(function(th,i){var a=th.querySelector('.ar');if(a)a.remove();if(i===st.c){var s=document.createElement('span');s.className='ar';s.textContent=st.d>0?' ▲':' ▼';th.appendChild(s)}});
    bar.querySelector('.fc').textContent=st.q?shown+' / '+rows.length+' ligne(s)':rows.length+' ligne(s)';
  };
  ths.forEach(function(th,i){th.style.cursor='pointer';th.setAttribute('tabindex','0');th.setAttribute('role','button');
    var go=function(){if(st.c===i)st.d=-st.d;else{st.c=i;st.d=1}apply()};th.addEventListener('click',go);th.addEventListener('keydown',function(e){if(e.key==='Enter')go()})});
  bar.querySelector('.fq').addEventListener('input',function(e){st.q=e.target.value.toLowerCase().trim();apply()});
  apply();
}

})();
