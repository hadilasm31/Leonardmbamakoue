/* Formulaires en colonnes sur grand écran : chaque libellé est regroupé avec son
   champ, pour que les cartes et les fenêtres se disposent proprement. */
(function(){
'use strict';
var CHAMP={INPUT:1,SELECT:1,TEXTAREA:1};
function grouper(box){
  var kids=[].slice.call(box.children),paires=kids.filter(function(e){
    var n=e.nextElementSibling;if(e.tagName==='LABEL'&&n&&n.classList.contains('dfr'))n=n.previousElementSibling;return e.tagName==='LABEL'&&n&&CHAMP[n.tagName]&&n.type!=='checkbox'&&n.type!=='radio'&&!e.querySelector('input,select,textarea')});
  if(paires.length<3)return;
  paires.forEach(function(l){
    var champ=l.nextElementSibling,d=document.createElement('div');d.className='fld'+(champ.tagName==='TEXTAREA'?' full':'');
    var plus=champ.nextElementSibling;box.insertBefore(d,l);d.appendChild(l);d.appendChild(champ);
    if(plus&&plus.classList.contains('dfr'))d.appendChild(plus);
  });
  if(box.id==='sheet'){ // la croix de fermeture reste hors de la grille
    var w=document.createElement('div');w.className='form2';
    [].slice.call(box.childNodes).forEach(function(n){if(!(n.classList&&n.classList.contains('sheetx')))w.appendChild(n)});
    box.appendChild(w);
  }else box.classList.add('form2');
}
function passer(){
  [].forEach.call(document.querySelectorAll('#shell main .card:not(.form2):not(.list), #sheet'),function(b){
    if(!b.querySelector(':scope > .form2'))grouper(b)});
}
var obs=new MutationObserver(function(){obs.disconnect();try{passer()}finally{voir()}});
function voir(){['shell','sheet'].forEach(function(id){var e=document.getElementById(id);if(e)obs.observe(e,{childList:true,subtree:true})})}
passer();voir();
})();
