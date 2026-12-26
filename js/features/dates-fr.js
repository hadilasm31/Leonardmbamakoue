/* Dates au format français (jj/mm/aaaa) et heures sur 24 h, quelle que soit la
   langue du téléphone ou de l'ordinateur. Le champ d'origine reste en place
   (invisible) : le reste de l'application continue de lire sa valeur. */
(function(){
'use strict';
var SEL='input[type=date]:not([data-dfr]),input[type=time]:not([data-dfr]),input[type=datetime-local]:not([data-dfr])';
var proto=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value');
function pad(n){return (n<10?'0':'')+n}
function frDate(v){var m=/^(\d{4})-(\d\d)-(\d\d)/.exec(v||'');return m?m[3]+'/'+m[2]+'/'+m[1]:''}
function isoDate(t){var m=/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(t.trim());if(!m)return '';
  var d=+m[1],mo=+m[2],y=+m[3],x=new Date(y,mo-1,d);return x.getDate()===d&&x.getMonth()===mo-1&&y>1900?y+'-'+pad(mo)+'-'+pad(d):''}
function isoTime(t){var m=/^(\d{1,2})\s*[:hH]\s*(\d{2})$/.exec(t.trim())||/^(\d{1,2})[hH]?$/.exec(t.trim());if(!m)return '';
  var h=+m[1],mi=+(m[2]||0);return h<24&&mi<60?pad(h)+':'+pad(mi):''}
function masque(el,sep,cuts){el.addEventListener('input',function(e){
  if(e.inputType&&e.inputType.indexOf('delete')===0)return;
  var c=el.value.replace(/\D/g,'');if(el.value.indexOf(sep)>-1&&c.length<cuts[0])return;
  var out='',i=0;cuts.forEach(function(n){if(c.length>i){out+=(i?sep:'')+c.slice(i,i+n);i+=n}});if(out)el.value=out})}
function champ(kind,label){var e=document.createElement('input');e.type='text';e.inputMode='numeric';e.autocomplete='off';e.className='dfr-'+kind+' nofq';
  e.placeholder=kind==='d'?'jj/mm/aaaa':'hh:mm';e.maxLength=kind==='d'?10:5;e.setAttribute('aria-label',label);return e}
function poser(src){
  src.setAttribute('data-dfr','1');
  var type=src.type,id=src.id,box=document.createElement('span'),d=null,t=null,lab=id?document.querySelector('label[for="'+id+'"]'):null,nom=lab?lab.textContent:'';
  box.className='dfr';
  if(type!=='time'){d=champ('d',nom||'Date');masque(d,'/',[2,2,4]);box.appendChild(d);
    var b=document.createElement('button');b.type='button';b.className='dfr-cal';b.textContent='📅';b.setAttribute('aria-label','Ouvrir le calendrier');
    b.addEventListener('click',function(){try{src.showPicker()}catch(e){d.focus()}});box.appendChild(b)}
  if(type!=='date'){t=champ('t',(nom?nom+' · ':'')+'heure');masque(t,':',[2,2]);box.appendChild(t)}
  function lire(){var v=proto.get.call(src);
    if(d)d.value=frDate(v);if(t)t.value=type==='time'?v.slice(0,5):v.slice(11,16)}
  function ecrire(fin){
    var vd=d?isoDate(d.value):'',vt=t?isoTime(t.value):'';
    var v=type==='date'?vd:type==='time'?vt:(vd&&vt?vd+'T'+vt:'');
    [d,t].forEach(function(e){if(e)e.classList.toggle('bad',!!e.value&&!(e===d?vd:vt)&&fin)});
    if(!v&&!fin)return; // saisie en cours
    proto.set.call(src,v);src.dispatchEvent(new Event('input',{bubbles:true}));src.dispatchEvent(new Event('change',{bubbles:true}));
  }
  [d,t].forEach(function(e){if(!e)return;
    e.addEventListener('input',function(ev){ev.stopPropagation();if(e.value.length===e.maxLength)ecrire(false)});
    e.addEventListener('change',function(ev){ev.stopPropagation();ecrire(true);if(!e.classList.contains('bad'))lire()});
    if(id){e.id=id+(e===d?'-fr':'-frh')}});
  Object.defineProperty(src,'value',{configurable:true,get:function(){return proto.get.call(src)},set:function(v){proto.set.call(src,v);lire()}});
  src.addEventListener('change',lire);
  src.classList.add('dfr-src');src.tabIndex=-1;src.setAttribute('aria-hidden','true');
  src.parentNode.insertBefore(box,src.nextSibling);
  if(lab)lab.htmlFor=(d||t).id;
  lire();
}
function passer(){[].forEach.call(document.querySelectorAll(SEL),poser)}
new MutationObserver(passer).observe(document.body,{childList:true,subtree:true});
passer();
})();
