/* Fichiers des professeurs : stockés sur l'appareil (IndexedDB), lisibles dans l'application et téléchargeables. */
(function(){
'use strict';
var M=window.MC; if(!M)return;
var esc=M.esc,MAX=15*1024*1024,DB=null,lastUrl=null;

/* ---------- stockage ---------- */
function db(){
  if(DB)return DB;
  DB=new Promise(function(ok,ko){
    if(!window.indexedDB){ko(new Error('indexedDB'));return}
    var r=indexedDB.open('mbamakoue-files',1);
    r.onupgradeneeded=function(){r.result.createObjectStore('f',{keyPath:'id'})};
    r.onsuccess=function(){ok(r.result)};r.onerror=function(){ko(r.error)};
  });
  return DB;
}
function tx(mode,fn){return db().then(function(d){return new Promise(function(ok,ko){
  var t=d.transaction('f',mode),q=fn(t.objectStore('f'));
  t.oncomplete=function(){ok(q&&q.result)};t.onerror=t.onabort=function(){ko(t.error)};
})})}
function put(id,f){if(window.MB_CLOUD&&M.fileStore)return M.fileStore.put(id,f);return tx('readwrite',function(s){return s.put({id:id,blob:f,name:f.name,type:f.type||''})})}
function get(id){if(window.MB_CLOUD&&M.fileStore)return M.fileStore.get(id);return tx('readonly',function(s){return s.get(id)})}
function del(id){if(window.MB_CLOUD&&M.fileStore)return M.fileStore.del(id);return tx('readwrite',function(s){return s.delete(id)}).catch(function(){})}

/* ---------- utilitaires ---------- */
function kind(n,t){n=(n||'').toLowerCase();t=t||'';
  if(/pdf/.test(t)||/\.pdf$/.test(n))return 'pdf';
  if(/^image\//.test(t)||/\.(png|jpe?g|gif|webp|svg)$/.test(n))return 'img';
  if(/^video\//.test(t)||/\.(mp4|webm)$/.test(n))return 'vid';
  if(/^audio\//.test(t)||/\.(mp3|wav|ogg|m4a)$/.test(n))return 'aud';
  if(/^text\//.test(t)||/\.(txt|csv|md|json)$/.test(n))return 'txt';
  return 'doc'}
function fz(b){return b>=1048576?(b/1048576).toFixed(1).replace('.',',')+' Mo':Math.max(1,Math.round(b/1024))+' Ko'}

/* attache un fichier : renvoie ses références (à ranger dans l'élément), null si aucun, false si refusé */
function attach(f){
  if(!f)return null;
  if(f.size>MAX){M.toast('Fichier trop volumineux (15 Mo maximum).');return false}
  var m={fid:(M.fidPrefix?M.fidPrefix():'')+M.uid('f'),fn:f.name,fm:f.type||'',fz:f.size};
  put(m.fid,f).catch(function(){M.toast('Impossible d’enregistrer le fichier sur cet appareil.')});
  return m;
}
function buttons(fid){return '<button class="btn ghost sm" data-a="fview" data-v="'+fid+'">Lire</button><button class="btn ghost sm" data-a="fdl" data-v="'+fid+'">Télécharger</button>'}
function chip(x){return x.fid?'<div class="row" style="gap:8px;margin-top:8px;flex-wrap:wrap"><span class="small muted" style="flex:1;min-width:0;overflow-wrap:anywhere">Fichier : '+esc(x.fn||'')+(x.fz?' · '+fz(x.fz):'')+'</span>'+buttons(x.fid)+'</div>':''}
M.files={attach:attach,remove:del,chip:chip,fz:fz,put:put,get:get,open:function(r){openReader(r)}};

/* ---------- aperçu immédiat des fichiers sélectionnés ----------
   Fonctionne aussi pour les formulaires créés dynamiquement dans les fenêtres.
   Les URL temporaires sont libérées à chaque nouveau choix et à la fermeture de page. */
var previewUrls=[];
function clearPreview(input){
  if(input.__mbPreviewUrl){try{URL.revokeObjectURL(input.__mbPreviewUrl)}catch(e){}input.__mbPreviewUrl=null;}
  previewUrls=previewUrls.filter(function(x){return x.input!==input});
  if(input.__mbPreviewNode&&input.__mbPreviewNode.parentNode)input.__mbPreviewNode.remove();
  input.__mbPreviewNode=null;
}
function showPreview(input){
  if(!input||input.type!=='file'||input.getAttribute('data-pick'))return;
  var f=input.files&&input.files[0];clearPreview(input);if(!f)return;
  var box=document.createElement('div');box.className='mb-file-preview';box.setAttribute('data-for',input.id||'');
  var size=fz(f.size),u=null;
  if(/^image\//i.test(f.type)){
    u=URL.createObjectURL(f);input.__mbPreviewUrl=u;previewUrls.push({url:u,input:input});
    var im=document.createElement('img');im.src=u;im.alt='Aperçu de '+f.name;im.className='mb-file-thumb';box.appendChild(im);
  }else{
    var mark=document.createElement('span');mark.className='mb-file-kind';
    mark.textContent=(f.name.split('.').pop()||'FICHIER').slice(0,5).toUpperCase();box.appendChild(mark);
  }
  var info=document.createElement('div');info.className='mb-file-info';
  var name=document.createElement('div');name.className='mb-file-name';name.textContent=f.name;
  var meta=document.createElement('div');meta.className='mb-file-meta';meta.textContent=size+(f.type?' · '+f.type:'');
  info.appendChild(name);info.appendChild(meta);box.appendChild(info);
  var parent=input.parentNode;
  if(parent){
    var anchor=input.closest('label')||input;
    if(anchor===input&&input.parentNode)input.parentNode.insertBefore(box,input.nextSibling);
    else anchor.insertAdjacentElement('afterend',box);
    input.__mbPreviewNode=box;
  }
}
document.addEventListener('change',function(e){if(e.target&&e.target.matches&&e.target.matches('input[type="file"]'))showPreview(e.target)});
document.addEventListener('click',function(e){
  var close=e.target&&e.target.closest&&e.target.closest('[data-a="close"],[data-a="rclose"]');
  if(close){document.querySelectorAll('input[type="file"]').forEach(clearPreview);previewUrls.forEach(function(x){try{URL.revokeObjectURL(x.url)}catch(e){}});previewUrls=[];}
});
window.addEventListener('beforeunload',function(){previewUrls.forEach(function(x){try{URL.revokeObjectURL(x.url)}catch(e){}})});

/* ---------- lecture et téléchargement ---------- */
/* image de la première page d'un PDF (aperçu dans la messagerie) */
var thumbs=new WeakMap();
M.files.pdfThumb=function(blob){
  var t=thumbs.get(blob);if(t)return t;
  t=Promise.all([lib(PDFJS),blob.arrayBuffer()]).then(function(r){
    window.pdfjsLib.GlobalWorkerOptions.workerSrc=PDFW;return window.pdfjsLib.getDocument({data:r[1]}).promise;
  }).then(function(doc){return doc.getPage(1)}).then(function(pg){
    var vp=pg.getViewport({scale:480/pg.getViewport({scale:1}).width}),c=document.createElement('canvas');c.width=vp.width;c.height=Math.min(vp.height,320);
    return pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise.then(function(){return c.toDataURL('image/jpeg',.8)});
  });
  thumbs.set(blob,t);t.catch(function(){thumbs.delete(blob)});return t;
};
var CDN='https://cdnjs.cloudflare.com/ajax/libs/',PDFJS=CDN+'pdf.js/3.11.174/pdf.min.js',PDFW=CDN+'pdf.js/3.11.174/pdf.worker.min.js',MAMMOTH=CDN+'mammoth/1.6.0/mammoth.browser.min.js';
var loaded={},rd=null,zoom=1,cur=null,io=null,pdfDoc=null;
function lib(src){return loaded[src]||(loaded[src]=new Promise(function(ok,ko){var s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=function(){delete loaded[src];ko(new Error('net'))};document.head.appendChild(s)}))}
function url(b){if(lastUrl)URL.revokeObjectURL(lastUrl);return lastUrl=URL.createObjectURL(b)}
var DL='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>';
function reader(){
  if(rd)return rd;
  rd=document.createElement('div');rd.className='reader';rd.hidden=true;rd.setAttribute('role','dialog');rd.setAttribute('aria-modal','true');
  rd.innerHTML='<div class="rbar"><button class="iconbtn" data-a="rclose" aria-label="Retour">'+M.ic('back')+'</button><div class="rt"></div><button class="iconbtn" data-a="rz" data-v="-1" aria-label="Réduire" hidden>−</button><button class="iconbtn" data-a="rz" data-v="1" aria-label="Agrandir" hidden>+</button><a class="iconbtn" id="rdl" aria-label="Télécharger">'+DL+'</a></div><div class="rbody"></div>';
  document.body.appendChild(rd);return rd;
}
function hideReader(){if(!rd)return;rd.hidden=true;if(io){io.disconnect();io=null}pdfDoc=null;cur=null;rd.querySelector('.rbody').innerHTML=''}
function closeReader(){if(!rd||rd.hidden)return;hideReader();M.layerClose('reader')}
function zbtns(on){reader().querySelectorAll('[data-a="rz"]').forEach(function(b){b.hidden=!on})}
function body(){return reader().querySelector('.rbody')}
function msg(h){body().innerHTML='<div class="rmsg">'+h+'</div>'}

function renderPdf(blob,u,n){
  msg('<p class="muted">Chargement du document…</p>');
  return Promise.all([lib(PDFJS),blob.arrayBuffer()]).then(function(r){
    var pj=window.pdfjsLib;pj.GlobalWorkerOptions.workerSrc=PDFW;
    return pj.getDocument({data:r[1]}).promise;
  }).then(function(doc){
    pdfDoc=doc;zbtns(true);drawPdf();
  }).catch(function(){
    zbtns(false);
    body().innerHTML='<iframe src="'+esc(u)+'" title="'+n+'" style="width:100%;height:100%;border:0;background:#fff"></iframe>';
    var f=body().querySelector('iframe');f.style.minHeight='70vh';
    var h=document.createElement('div');h.className='rmsg';h.innerHTML='<p class="small muted">Si le document ne s’affiche pas, ouvrez-le ou téléchargez-le.</p><a class="btn" href="'+esc(u)+'" target="_blank" rel="noopener">Ouvrir dans un nouvel onglet</a>';body().appendChild(h);
  });
}
function drawPdf(){
  var doc=pdfDoc;if(!doc)return;var bd=body();
  if(io){io.disconnect()}
  bd.innerHTML='';
  var w=Math.max(260,(bd.clientWidth-20))*zoom,dpr=Math.min(window.devicePixelRatio||1,2.5);
  doc.getPage(1).then(function(p0){
    var v0=p0.getViewport({scale:1}),sc=w/v0.width,H=Math.round(v0.height*sc);
    io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){io&&io.unobserve(e.target);paint(e.target)}})},{root:bd,rootMargin:'600px 0px'});
    function paint(div){
      var k=+div.getAttribute('data-p');
      doc.getPage(k).then(function(pg){
        if(pdfDoc!==doc)return;
        var vp=pg.getViewport({scale:w/pg.getViewport({scale:1}).width}),c=document.createElement('canvas');
        c.width=Math.floor(vp.width*dpr);c.height=Math.floor(vp.height*dpr);c.style.width=Math.floor(vp.width)+'px';c.style.height=Math.floor(vp.height)+'px';
        div.style.width=Math.floor(vp.width)+'px';div.style.height=Math.floor(vp.height)+'px';div.innerHTML='';div.appendChild(c);
        pg.render({canvasContext:c.getContext('2d'),viewport:vp,transform:dpr!==1?[dpr,0,0,dpr,0,0]:null});
      });
    }
    for(var i=1;i<=doc.numPages;i++){var d=document.createElement('div');d.className='rpage';d.setAttribute('data-p',i);d.style.width=Math.round(w)+'px';d.style.height=H+'px';bd.appendChild(d);io.observe(d)}
  });
}
function renderImg(u,n){
  zbtns(true);zoom=1;body().innerHTML='<img class="rimg" src="'+esc(u)+'" alt="'+n+'">';
  var im=body().querySelector('img');im.style.width='100%';im.style.maxWidth='none';
  im.onerror=function(){msg('<p>Image illisible.</p>')};
}
function renderDocx(blob,u,n){
  msg('<p class="muted">Conversion du document…</p>');
  return Promise.all([lib(MAMMOTH),blob.arrayBuffer()]).then(function(r){return window.mammoth.convertToHtml({arrayBuffer:r[1]})}).then(function(o){
    body().innerHTML='<div class="rdoc">'+(o.value||'<p class="muted">Document vide.</p>')+'</div>';
    [].forEach.call(body().querySelectorAll('a[href]'),function(a){if(!/^(https?:|mailto:|#)/i.test(a.getAttribute('href')))a.removeAttribute('href');a.rel='noopener noreferrer';a.target='_blank'});
  }).catch(function(){fallbackCard(u,n)});
}
function fallbackCard(u,n){
  zbtns(false);
  msg('<div class="card"><p class="b" style="margin:0 0 6px;overflow-wrap:anywhere">'+n+'</p><p class="small muted" style="margin:0">Ce format (PowerPoint, Excel, ancien Word…) ne peut pas s’afficher directement ici. Ouvrez-le avec l’application de votre téléphone, ou téléchargez-le.</p></div><a class="btn" href="'+esc(u)+'" target="_blank" rel="noopener">Ouvrir</a><a class="btn ghost" style="color:var(--fg)" href="'+esc(u)+'" download="'+n+'">Télécharger</a>');
}
function openReader(r){
  var k=kind(r.name,r.type),n=esc(r.name),u=url(r.blob),R=reader();
  var ext=(r.name||'').toLowerCase().replace(/^.*\./,'');
  R.querySelector('.rt').textContent=r.name;
  var dl=R.querySelector('#rdl');dl.href=u;dl.setAttribute('download',r.name);
  zoom=1;pdfDoc=null;cur=r;zbtns(false);
  R.hidden=false;M.layerOpen('reader',hideReader);
  if(k==='pdf')renderPdf(r.blob,u,n);
  else if(k==='img')renderImg(u,n);
  else if(k==='vid')body().innerHTML='<video src="'+esc(u)+'" controls playsinline style="width:100%;max-height:100%;border-radius:8px;background:#000"></video>';
  else if(k==='aud')msg('<p class="b" style="overflow-wrap:anywhere">'+n+'</p><audio src="'+esc(u)+'" controls style="width:100%"></audio>');
  else if(k==='txt')r.blob.text().then(function(t){body().innerHTML='<pre class="rdoc" style="white-space:pre-wrap;font:14px/1.5 ui-monospace,monospace">'+esc(t)+'</pre>'});
  else if(ext==='docx')renderDocx(r.blob,u,n);
  else fallbackCard(u,n);
}
M.A.fview=function(id){
  get(id).then(function(r){
    if(!r){M.toast('Fichier introuvable sur cet appareil : il a été publié depuis un autre téléphone.');return}
    var wasSheet=!document.getElementById('sheetwrap').hidden;
    if(wasSheet){M.closeSheet()}
    if(rd&&!rd.hidden)hideReader();
    wasSheet?setTimeout(function(){openReader(r)},120):openReader(r);
  }).catch(function(){M.toast('Lecture impossible sur cet appareil.')});
  return 'keep';
};
M.A.rclose=function(){closeReader();return 'keep'};
M.recentrerLecteur=function(){
  if(!rd||rd.hidden||!cur)return false;var k=kind(cur.name,cur.type),b=body();zoom=1;
  if(k==='pdf')drawPdf();else if(k==='img'){var im=b.querySelector('img');if(im)im.style.width='100%'}
  b.scrollTop=0;b.scrollLeft=Math.max(0,(b.scrollWidth-b.clientWidth)/2);return true};
M.A.rz=function(v){
  if(!cur)return 'keep';var k=kind(cur.name,cur.type);zoom=Math.max(.6,Math.min(4,zoom+(+v>0?.25:-.25)));
  if(k==='pdf')drawPdf();else if(k==='img'){var im=body().querySelector('img');if(im)im.style.width=Math.round(zoom*100)+'%'}
  return 'keep';
};
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeReader()});
M.A.fdl=function(id){
  get(id).then(function(r){
    if(!r){M.toast('Fichier introuvable sur cet appareil.');return}
    var a=document.createElement('a');a.href=url(r.blob);a.download=r.name;document.body.appendChild(a);a.click();a.remove();
  }).catch(function(){M.toast('Téléchargement impossible.')});
  return 'keep';
};

/* ---------- Cours et documents ---------- */
var o=M.A.resadd;
M.A.resadd=function(v){
  var fi=document.getElementById('rf'),f=fi&&fi.files&&fi.files[0]||null,top=(M.S.res[0]||{}).id;
  if(f&&f.size>MAX){M.toast('Fichier trop volumineux (15 Mo maximum).');return 'keep'}
  var r=o(v),n=M.S.res[0];
  if(f&&n&&n.id!==top){var m=attach(f);if(m){n.fid=m.fid;n.f=m.fn;n.fn=m.fn;n.fm=m.fm;n.fz=m.fz}}
  return r;
};
M.A.resdel=function(id){
  var S=M.S,x=S.res.filter(function(z){return z.id===id})[0];
  if(!x||!(S.ui.role==='admin'||(S.ui.role==='prof'&&x.by===M.T().n))||!confirm('Supprimer « '+x.t+' » ?'))return 'keep';
  S.res=S.res.filter(function(z){return z.id!==id});if(x.fid)del(x.fid);M.logA('pub','Document supprimé : '+x.t);
};
M.views.res=function(){
  var S=M.S,r=S.ui.role,P=r==='prof',f=S.ui.filt||'all',h='';
  if(!P)h+='<div class="chips"><button class="chip" data-a="filt" data-v="all" aria-pressed="'+(f==='all')+'">Tout</button>'+M.SUBJ.map(function(s){return '<button class="chip" data-a="filt" data-v="'+s.id+'" aria-pressed="'+(f===s.id)+'">'+esc(s.n)+'</button>'}).join('')+'</div>';
  if(P)h+='<div class="card"><h3>Publier un document pour la '+esc(M.cls(S.ui.cls).n)+'</h3><p class="small muted" style="margin:0">Visible uniquement par les élèves de cette classe, qui pourront le lire et le télécharger.</p><label for="rt">Titre</label><input id="rt" placeholder="Ex. Chapitre 3 : les limites"><label for="rk">Type de document</label><select id="rk"><option>Cours</option><option>Exercices</option><option>Corrigé</option><option>Devoir surveillé</option><option>Fiche de révision</option><option>Programmation</option><option>Annales</option><option>Autre document</option></select><label for="rf">Fichier (PDF, image, texte, Word… 15 Mo maximum)</label><input id="rf" type="file"><button class="btn block" style="margin-top:12px" data-a="resadd">Publier le document</button></div>';
  var c=P?S.ui.cls:M.CL[M.MY()];
  var l=S.res.filter(function(x){return r==='admin'?(f==='all'||x.s===f):(x.c===c&&(P||f==='all'||x.s===f))});
  h+='<div class="card list">'+(l.length?l.map(function(x){
    var own=r==='admin'||(P&&x.by===M.T().n);
    var isNew=x.dt&&(new Date(M.iso(new Date())+'T12:00:00')-new Date(x.dt+'T12:00:00'))/864e5<2;
    return '<div class="item" style="display:block"><div class="b">'+esc(x.t)+(isNew?' <span class="pill ok">Nouveau</span>':'')+'</div><div class="small muted">'+esc(M.sub(x.s).n)+' · '+esc(x.k)+' · <b style="color:var(--fg);overflow-wrap:anywhere">'+esc(x.fn||x.f||x.t)+'</b>'+(x.dt?' · publié le '+M.fdate(x.dt):'')+' · '+esc(x.by)+(r==='admin'?' · '+esc(M.cls(x.c).n):'')+'</div>'
      +(x.fid?chip(x):(x.f?'<div class="xs muted" style="margin-top:4px">Fichier : '+esc(x.f)+' (non disponible en ligne)</div>':''))
      +(own?'<div style="margin-top:6px"><button class="btn ghost sm" data-a="resdel" data-v="'+x.id+'">Supprimer</button></div>':'')+'</div>'}).join(''):'<p class="muted small">Aucun document pour cette classe.</p>')+'</div>';
  return h;
};
})();
