/* Devoirs en ligne : pièce jointe du professeur, date limite avec compte à rebours,
   barème, copie rendue par l'élève (fichier, galerie ou appareil photo), note
   saisie par le professeur et portée automatiquement dans les notes. */
(function(){
'use strict';
var M=window.MC;if(!M)return;
var esc=M.esc,MAXF=15*1024*1024;
function S(){return M.S}
function $(id){return document.getElementById(id)}
function role(){return S().ui.role}
function pad(n){return (n<10?'0':'')+n}
function localDT(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+'T'+pad(d.getHours())+':'+pad(d.getMinutes())}
function longDate(iso){var d=new Date(iso);return pad(d.getDate())+'/'+pad(d.getMonth()+1)+'/'+d.getFullYear()+' à '+pad(d.getHours())+':'+pad(d.getMinutes())}
function late(h){return !!h.dl&&new Date(h.dl)<new Date()}
function parts(iso){var s=Math.max(0,Math.floor((new Date(iso)-Date.now())/1000));return {s:s,v:[Math.floor(s/86400),Math.floor(s%86400/3600),Math.floor(s%3600/60),s%60]}}
function cdClass(p){return 'rebours'+(!p.s?' over':p.s<3600?' urgent':p.s<86400?' soon':'')}
/* compte à rebours : jours, heures, minutes et secondes qui défilent */
function countdown(h){var p=parts(h.dl);
  return '<div class="'+cdClass(p)+'" data-cd="'+esc(h.dl)+'"'+(h.at?' data-from="'+esc(h.at)+'"':'')+' role="timer"><div class="cdt-title">'+(p.s?'Temps restant':'Délai dépassé')+'</div><div class="cdboxes">'
   +['jours','heures','min','sec'].map(function(u,k){return '<div><b data-u="'+k+'">'+pad(p.v[k])+'</b><span>'+u+'</span></div>'}).join('')+'</div>'
   +'<div class="cdbar"><i style="width:'+pct(h.at,h.dl)+'%"></i></div></div>'}
function pct(from,to){if(!from)return Math.min(100,Math.round(parts(to).s/(7*86400)*100));var t=new Date(to)-new Date(from);return t>0?Math.max(0,Math.min(100,Math.round((new Date(to)-Date.now())/t*100))):0}
setInterval(function(){[].forEach.call(document.querySelectorAll('[data-cd]'),function(e){
  var to=e.getAttribute('data-cd'),p=parts(to);e.className=cdClass(p);e.querySelector('.cdt-title').textContent=p.s?'Temps restant':'Délai dépassé';
  [].forEach.call(e.querySelectorAll('[data-u]'),function(b){b.textContent=pad(p.v[+b.getAttribute('data-u')])});
  e.querySelector('.cdbar i').style.width=pct(e.getAttribute('data-from'),to)+'%';
  if(!p.s&&!e.hasAttribute('data-done')){e.setAttribute('data-done','1');if(role()==='eleve'&&!document.querySelector('#sheet *'))M.render()}
})},1000);

function subOf(h,i){return (S().sub||[]).filter(function(x){return x.hw===h.id&&x.sid===i})[0]}
function hwById(id){return S().homework.filter(function(h){return h.id===id})[0]}
function entryOf(h,i){var g=S().grades[i]&&S().grades[i][h.s],a=(g&&g['t'+h.tr])||[];return a.filter(function(e){return e.hw===h.id})[0]}
function num(v){return String(v).replace('.',',')}
function scoreHtml(h,i){var e=entryOf(h,i);return e?'<span class="pill ok">Note : '+num(e.r)+' / '+e.m+'</span>'+(e.com?'<div class="small" style="margin-top:4px">'+esc(e.com)+'</div>':''):''}
function mine(h){var t=M.T();return role()==='prof'&&!!M.teaches(t.all||t,h.c,h.s)}

/* ---------- fichiers ---------- */
function fileBtn(x,label){return x&&x.fid?'<button class="btn ghost sm" data-a="hwfile" data-v="'+esc(x.fid)+'" style="max-width:100%;overflow-wrap:anywhere">'+esc(label||('Ouvrir : '+x.fn))+'</button>':''}
function refOf(fid){return [].concat(S().homework.map(function(h){return h.att||{}}),S().sub||[]).filter(function(x){return x.fid===fid})[0]||{}}
M.A.hwfile=function(fid){
  var r=refOf(fid),open=function(blob){M.files.open({blob:blob,name:r.fn||'fichier',type:r.fm||blob.type||''})};
  var p=window.MB_CLOUD?window.Cloud.sb.storage.from('resources').download(fid.indexOf('sub/')===0?fid:fid.split('.')[0]+'/'+fid).then(function(x){if(x.error)throw x.error;return x.data})
    :M.files.get(fid).then(function(x){return x.blob});
  p.then(open).catch(function(){M.toast('Fichier indisponible : vérifiez la connexion.')});return 'keep';
};

/* ---------- professeur ---------- */
function form(){
  var d=new Date();d.setDate(d.getDate()+3);d.setHours(18,0,0,0);var t=[1,2,3].filter(function(x){return !M.isClosed(x)})[0]||3;
  return '<div class="card"><h3>Donner un devoir à la '+esc(M.cls(S().ui.cls).n)+'</h3>'
   +'<label for="hwt">Travail à faire</label><input id="hwt" placeholder="Ex. Exercices 10 à 14"><label for="hwn">Consigne (facultatif)</label><textarea id="hwn"></textarea>'
   +'<label for="hwf">Joindre une photo ou un document (facultatif)</label><input id="hwf" type="file">'
   +'<label class="check"><input id="hwon" type="checkbox"> Les élèves rendent leur copie en ligne</label>'
   +'<div id="hwpaper"><label for="hwd">Pour le</label><input id="hwd" type="date" value="'+M.iso(d)+'"></div>'
   +'<div id="hwonline" class="fields" hidden><div><label for="hwdl">Date et heure limites</label><input id="hwdl" type="datetime-local" value="'+localDT(d)+'"></div>'
   +'<div><label for="hwmax">Noté sur</label><input id="hwmax" type="number" min="1" max="100" list="hwmaxl" value="20"><datalist id="hwmaxl"><option value="5"><option value="10"><option value="20"><option value="40"></datalist></div>'
   +'<div><label for="hwtr">La note compte pour le</label><select id="hwtr">'+[1,2,3].map(function(x){return '<option value="'+x+'"'+(x===t?' selected':'')+'>Trimestre '+x+'</option>'}).join('')+'</select></div></div>'
   +'<button class="btn block" style="margin-top:12px" data-a="hwadd">Publier pour cette classe</button></div>';
}
document.addEventListener('change',function(e){if(e.target&&e.target.id==='hwon'){$('hwonline').hidden=!e.target.checked;$('hwpaper').hidden=e.target.checked}});
M.A.hwadd=function(){
  if(role()!=='prof'||!M.ok())return 'keep';
  var t=M.val('hwt'),on=$('hwon').checked,c=S().ui.cls,s=M.T().s;if(!t){M.toast('Indiquez le travail à faire.');return 'keep'}
  var h={id:M.uid('h'),at:new Date().toISOString(),c:c,s:s,t:t,d:M.val('hwd')||M.addDays(3),note:M.val('hwn'),done:false,tid:S().ui.tid};
  if(on){
    var dl=new Date(M.val('hwdl')),max=parseFloat(M.val('hwmax')),tr=+M.val('hwtr');
    if(isNaN(dl)||dl<new Date()){M.toast('Choisissez une date limite à venir.');return 'keep'}
    if(!(max>0&&max<=100)){M.toast('Indiquez sur combien le devoir est noté.');return 'keep'}
    if(M.isClosed(tr)){M.toast('Les notes du trimestre '+tr+' sont clôturées.');return 'keep'}
    h.online=true;h.dl=dl.toISOString();h.d=M.iso(dl);h.max=max;h.tr=tr;
  }
  var f=$('hwf').files[0];if(f){var a=M.files.attach(f);if(!a)return 'keep';h.att=a}
  S().homework.push(h);
  M.logA('pub','Devoir donné · '+M.sub(s).n+' · '+M.cls(c).n+' : '+t);
  M.notify('cours','Nouveau devoir · '+M.sub(s).n,t+(on?' · à rendre en ligne avant le '+longDate(h.dl):''),{cls:c},'devoirs');
  M.toast('Devoir publié pour '+M.cls(c).n+'.');
};
function copies(h){
  var L=M.SI(h.c).filter(function(i){return !M.isOut(i)});
  M.openSheet('<h3>Copies · '+esc(h.t)+'</h3><p class="small muted">'+esc(M.cls(h.c).n)+' · noté sur '+h.max+' · limite : '+longDate(h.dl)+'</p><div class="sheetgrid">'+L.map(function(i){
    var x=subOf(h,i),e=entryOf(h,i);
    return '<div class="card"><div class="row between"><b class="grow" style="flex:1">'+esc(M.STUD[i])+'</b><span class="pill '+(x?'ok':late(h)?'bad':'')+'">'+(x?'Rendu':late(h)?'Non rendu':'Attendu')+'</span></div>'
     +(x?'<p class="xs muted" style="margin:4px 0">Envoyé le '+longDate(x.at)+'</p>'+fileBtn(x,'Ouvrir la copie')+(x.note?'<p class="small">'+esc(x.note)+'</p>':''):'')
     +'<label for="hg'+i+'">Note sur '+h.max+'</label><input id="hg'+i+'" type="number" min="0" max="'+h.max+'" step="0.25" value="'+(e?e.r:'')+'">'
     +'<label for="hc'+i+'">Appréciation (facultatif)</label><input id="hc'+i+'" value="'+esc(e&&e.com||'')+'">'
     +'<button class="btn ghost block" style="margin-top:8px" data-a="hwgrade" data-v="'+esc(h.id)+'|'+i+'">'+(e?'Modifier la note':'Enregistrer la note')+'</button></div>'}).join('')+'</div>');
}
M.A.hwcopies=function(id){var h=hwById(id);if(h&&mine(h))copies(h);return 'keep'};
M.A.hwgrade=function(v){
  var p=v.split('|'),h=hwById(p[0]),i=+p[1];if(!h||!mine(h))return 'keep';
  if(M.isClosed(h.tr)){M.toast('Les notes du trimestre '+h.tr+' sont clôturées. Contactez le Directeur des études.');return 'keep'}
  var r=parseFloat(($('hg'+i).value||'').replace(',','.'));if(!(r>=0&&r<=h.max)){M.toast('Note entre 0 et '+h.max+'.');return 'keep'}
  var G=S().grades;G[i]=G[i]||{};G[i][h.s]=G[i][h.s]||{t1:[],t2:[],t3:[]};
  var k='t'+h.tr,e={n:Math.round(r/h.max*2000)/100,r:r,m:h.max,l:'Devoir en ligne : '+h.t.slice(0,60),d:M.iso(new Date()),hw:h.id},com=$('hc'+i).value.trim();if(com)e.com=com;
  G[i][h.s][k]=(G[i][h.s][k]||[]).filter(function(x){return x.hw!==h.id}).concat([e]);
  M.notify('autre','Devoir noté · '+M.sub(h.s).n,h.t+' : '+num(r)+' / '+h.max,{sid:i},'devoirs');
  M.logA('note','Devoir en ligne noté · '+M.sub(h.s).n+' · '+M.STUD[i],h.c);
  M.save();M.render();
  var b=document.querySelector('[data-a=hwgrade][data-v="'+v+'"]');if(b)b.textContent='Modifier la note';
  M.toast('Note enregistrée et portée dans les notes.');return 'keep';
};

/* ---------- élève ---------- */
function answer(h,i){
  var x=subOf(h,i),e=entryOf(h,i),o='';
  if(x)o+='<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px"><span class="pill ok">Copie envoyée le '+longDate(x.at)+'</span>'+fileBtn(x,'Voir ma copie')+'</div>';
  if(e)return o+'<div style="margin-top:8px">'+scoreHtml(h,i)+'</div>';
  if(late(h))return o+(x?'':'<p class="small" style="color:var(--danger);margin:8px 0 0">Vous n’avez pas rendu ce devoir dans les délais.</p>');
  if(role()!=='eleve')return o;
  return o+'<button class="btn block sendbtn" style="margin-top:12px" data-a="hwopen" data-v="'+esc(h.id)+'">'+(x?'Remplacer ma copie':'📤 Envoyer ma copie')+'</button>';
}
/* La copie est choisie dans une fenêtre : elle reste en mémoire même si le téléphone
   passe par la galerie ou l'appareil photo, et l'écran ne se réactualise pas. */
var pick=null,sending=false;
function sizeTxt(n){return n>1048576?(n/1048576).toFixed(1).replace('.',',')+' Mo':Math.max(1,Math.round(n/1024))+' Ko'}
M.A.hwopen=function(id){
  var h=hwById(id);if(role()!=='eleve'||!h)return 'keep';
  if(late(h)){M.toast('La date limite est dépassée.');return 'keep'}
  pick=null;
  M.openSheet('<h3>Envoyer ma copie</h3><p class="small muted" style="margin-top:0">'+esc(h.t)+' · à rendre avant le '+longDate(h.dl)+'</p>'+countdown(h)
    +'<div class="pickrow"><label class="pfile"><span>🖼️</span>Galerie<input type="file" accept="image/*" data-pick="1"></label>'
    +'<label class="pfile"><span>📷</span>Appareil photo<input type="file" accept="image/*" capture="environment" data-pick="1"></label>'
    +'<label class="pfile"><span>📄</span>Document<input type="file" data-pick="1"></label></div>'
    +'<div id="pickinfo" class="small muted" style="text-align:center;margin:10px 0">Aucun fichier choisi.</div>'
    +'<label for="snote">Message au professeur (facultatif)</label><input id="snote">'
    +'<button class="btn block" id="sendgo" style="margin-top:12px" data-a="hwsend" data-v="'+esc(h.id)+'" disabled>Envoyer ma copie</button>');
  return 'keep';
};
document.addEventListener('change',function(e){
  var t=e.target;if(!t||!t.getAttribute||!t.getAttribute('data-pick'))return;
  var f=t.files&&t.files[0],box=$('pickinfo');if(!f||!box)return;
  if(f.size>MAXF){M.toast('Fichier trop volumineux (15 Mo maximum).');t.value='';return}
  pick=f;box.innerHTML='<b style="color:var(--fg)">✔ '+esc(f.name)+'</b> · '+sizeTxt(f.size);
  if(/^image\//.test(f.type)){var img=document.createElement('img');img.className='pickprev';img.alt='Aperçu';img.src=URL.createObjectURL(f);img.onload=function(){URL.revokeObjectURL(img.src)};box.appendChild(img)}
  $('sendgo').disabled=false;
});
M.A.hwsend=function(id){
  var h=hwById(id),i=M.MY();if(role()!=='eleve'||!h||sending)return 'keep';
  if(late(h)){M.toast('La date limite est dépassée.');return 'keep'}
  var f=pick;if(!f){M.toast('Choisissez un fichier ou prenez une photo.');return 'keep'}
  var note=$('snote').value.trim(),safe=String(f.name).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Za-z0-9._-]+/g,'_').slice(-60)||'copie';
  var ref={fid:'sub/'+i+'/'+M.uid('s')+'-'+safe,fn:String(f.name).replace(/[<>"`]/g,'_'),fm:f.type||'',fz:f.size},up,btn=$('sendgo');
  sending=true;btn.disabled=true;btn.textContent='Envoi en cours…';
  if(window.MB_CLOUD)up=window.Cloud.sb.storage.from('resources').upload(ref.fid,f,{contentType:f.type||'application/octet-stream'}).then(function(r){if(r.error)throw r.error});
  else{var a=M.files.attach(f);ref.fid=a.fid;up=Promise.resolve()}
  up.then(function(){
    var rec=Object.assign({id:h.id+'_'+i,hw:h.id,sid:i,at:new Date().toISOString(),note:note},ref);
    S().sub=(S().sub||[]).filter(function(x){return x.id!==rec.id}).concat([rec]);
    if(h.tid)M.notify('autre','Copie rendue · '+M.sub(h.s).n,M.STUD[i]+' : '+h.t,{tid:h.tid},'devoirs');
    sending=false;pick=null;M.save();M.closeSheet();M.render();M.toast('Copie envoyée.');
  }).catch(function(err){
    sending=false;btn.disabled=false;btn.textContent='Réessayer';
    var m=String(err&&err.message||err);
    $('pickinfo').innerHTML='<b style="color:var(--danger)">Copie non envoyée.</b><br>'+esc(/policy|security|permission|unauthori/i.test(m)?'La base refuse le fichier : l’administrateur doit relancer le script 013.':/fetch|network/i.test(m)?'Vérifiez la connexion Internet.':m.slice(0,140));
  });
  return 'keep';
};

/* ---------- liste ---------- */
M.views.devoirs=function(){
  var r=role(),P=r==='prof',i=P?null:M.MY(),c=P?S().ui.cls:M.CL[i],h=P?form():'';
  var l=S().homework.filter(function(x){return P?(x.c===c&&x.s===M.T().s):x.c===c}).slice().sort(function(a,b){return a.d<b.d?-1:1});
  if(!l.length)return h+'<div class="card"><p class="muted small">Aucun devoir.</p></div>';
  return h+l.map(function(x){
    var o='<div class="card"><div class="row between" style="align-items:flex-start;flex-wrap:wrap"><div style="flex:1;min-width:180px"><div class="b">'+esc(x.t)+'</div><div class="small muted">'+esc(M.sub(x.s).n)+' · '+(x.online?'à rendre '+longDate(x.dl)+' · noté sur '+x.max:'pour le '+M.fdate(x.d))+'</div></div>';
    if(x.online){}
    else if(!P){var lt=!x.done&&x.d<M.iso(new Date());o+=r==='eleve'?'<button class="chip" data-a="hw" data-v="'+x.id+'" aria-pressed="'+x.done+'">'+(x.done?'Fait':lt?'En retard':'À faire')+'</button>':'<span class="pill '+(x.done?'ok':'warn')+'">'+(x.done?'Fait':'À faire')+'</span>'}
    o+='</div>'+(x.online&&(P||!entryOf(x,i))?countdown(x):'')+(x.note?'<p class="small" style="white-space:pre-wrap">'+esc(x.note)+'</p>':'')+(x.att&&x.att.fid?'<div style="margin-top:8px">'+fileBtn(x.att)+'</div>':'');
    if(P){o+='<div class="btnrow2" style="margin-top:10px">';
      if(x.online){var n=(S().sub||[]).filter(function(y){return y.hw===x.id}).length;o+='<button class="btn" data-a="hwcopies" data-v="'+x.id+'">Copies rendues : '+n+' / '+M.SI(x.c).filter(function(k){return !M.isOut(k)}).length+' · Noter</button>'}
      o+='<button class="btn ghost" data-a="hwdel" data-v="'+x.id+'">Retirer</button></div>'}
    else if(x.online)o+=answer(x,i);
    return o+'</div>';
  }).join('');
};
})();
