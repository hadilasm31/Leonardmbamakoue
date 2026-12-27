/* Documents officiels : code QR de contrôle, page de vérification, PDF direct (bulletins, attestations). */
(function(){
'use strict';
var M=window.MC; if(!M)return;
var esc=M.esc;
function S(){return M.S}
function today(){return M.iso(new Date())}
function uidn(p){return p+Date.now().toString(36)+Math.random().toString(36).slice(2,5)}
function nz(s){return String(s==null?'':s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'')}
function tchips(t){return '<div class="chips">'+[1,2,3].map(function(i){return '<button class="chip" data-a="trim" data-v="'+i+'" aria-pressed="'+(t===i)+'">Trimestre '+i+'</button>'}).join('')+'</div>'}
function chips(act,cur,arr){return '<div class="chips">'+arr.map(function(x){return '<button class="chip" data-a="'+act+'" data-v="'+x[0]+'" aria-pressed="'+(cur===x[0])+'">'+esc(x[1])+'</button>'}).join('')+'</div>'}
function csvOut(name,rows){M.dl(name,'\ufeff'+rows.map(function(r){return r.map(function(c){return '"'+String(c==null?'':c).replace(/"/g,'""')+'"'}).join(';')}).join('\r\n'),'text/csv')}
function saveBlob(name,blob){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},2000)}
Object.assign(M.TITLES,{verif:'Vérifier un document'});
var om=M.menu;M.menu=function(x){om(x);var r=S().ui.role;if(r==='admin'&&M.can('eleves'))x.push(['verif','Vérifier un document','shield'])};
var qrMatrix=M.qrMatrix,sha256=M.sha256,qrSvg=M.qrSvg;
/* =====================================================================
   2. Sceau de contrôle (QR + code) et vérification
   ===================================================================== */
var TYPES={B:'Bulletin de notes',C:'Certificat de scolarité',A:'Attestation d’assiduité',P:'Attestation de passage'};
function fmtCode(h){return 'MB-'+h.slice(0,4)+'-'+h.slice(4,8)+'-'+h.slice(8,12)}
function baseUrl(){return String(location.href).split('#')[0].split('?')[0]}
function docData(type,i,extra){
  var inf=S().info[i]||{},f=[type,inf.mat||M.matr(i),M.STUD[i],M.cls(M.CL[i]).n,S().year||'',extra||''].map(function(x){return String(x).replace(/~/g,'-')});
  return {t:f[0],m:f[1],n:f[2],c:f[3],y:f[4],x:f[5]};
}
function seal(code){var url=baseUrl()+'#v='+code;if(!qrMatrix(url))url=code;return {code:code,url:url}}
function maySeal(s){return s.ui.role==='admin'&&(!window.MB_CLOUD||['proviseur','de','sg','dvs','surv','admin'].indexOf(s.ui.pos)>-1)}
/* même document = même type, même élève, même année (et même trimestre pour un bulletin) */
function sameDoc(a,b){return a.t===b.t&&a.m===b.m&&(!a.y||!b.y||a.y===b.y)&&(a.t!=='B'||String(a.x).split(';')[0]===String(b.x).split(';')[0])}
function superseded(code,d){var R=S().vreg||{};return (d.t==='B'||d.t==='P')&&Object.keys(R).some(function(k){return k!==code&&sameDoc(R[k],d)&&(R[k].ts||0)>(d.ts||0)})}
/* Sans base (mode essai) : le registre est local et le code est tiré au hasard */
function localCode(d){
  var s=S();s.vreg=s.vreg||{};
  var k=Object.keys(s.vreg).filter(function(c){var e=s.vreg[c];return ['t','m','n','c','y','x'].every(function(q){return e[q]===d[q]})})[0];
  if(k){if(superseded(k,s.vreg[k]))s.vreg[k].ts=Date.now();return k}
  var h='';var b=new Uint8Array(6);(window.crypto||window.msCrypto).getRandomValues(b);b.forEach(function(x){h+=('0'+x.toString(16)).slice(-2)});
  k=fmtCode(h.toUpperCase());var e=Object.assign({ts:Date.now()},d);s.vreg[k]=e;return k;
}
/* Demande le code à la base (les notes en attente sont envoyées avant, pour que le code reste valable) */
var busy={};
function issue(type,i,extra){
  var d=docData(type,i,extra);
  if(!window.MB_CLOUD){
    if(!maySeal(S())){var R=S().vreg||{},k=Object.keys(R).filter(function(c){return sameDoc(R[c],d)&&!superseded(c,R[c])})[0];return Promise.resolve(k?seal(k):null)}
    return Promise.resolve(seal(localCode(d)));
  }
  if(!window.Cloud||!window.Cloud.sb)return Promise.resolve(null);
  var key=JSON.stringify(d);
  if(busy[key])return busy[key];
  var p=sent().then(function(){return window.Cloud.sb.rpc('issue_document',{p_data:d})}).then(function(r){
    delete busy[key];
    if(r.error||!r.data)return null;
    var s=S();s.vreg=s.vreg||{};s.vreg[r.data.code]=r.data.data;return seal(r.data.code);
  },function(){delete busy[key];return null});
  busy[key]=p;return p;
}
M.issue=issue;
async function sent(){ for(var n=0;n<20;n++){ if(!window.Cloud.flush||await window.Cloud.flush())return; await new Promise(function(ok){setTimeout(ok,300)}) } }
M.registerDoc=function(k,i){
  if(!maySeal(S()))return Promise.resolve(null);
  if(k.indexOf('bul')===0)return issue('B',i,M.bulExtra(i,+k.slice(3))).then(function(r){M.save();return r});
  var box=document.createElement('div');box.innerHTML=M.docHtml(k,i);var el=box.querySelector('.seal');
  return el?issue(el.getAttribute('data-type'),i,el.getAttribute('data-extra')).then(function(r){M.save();return r}):Promise.resolve(null);
};
var COPY='<p class="xs" style="color:#555;margin:8px 0 0">Copie de consultation. Le document officiel, avec son code de contrôle, est délivré par l’établissement.</p>';
/* emplacement du QR : rempli dès que le code est obtenu */
M.seal=function(type,i,extra){
  if(window.MB_CLOUD&&!maySeal(S()))return COPY;
  var sid=uidn('s');
  if(!window.MB_CLOUD&&!maySeal(S()))return COPY;
  var fill=function(r){var el=document.getElementById(sid);if(!el||!r)return;el.setAttribute('data-url',r.url);el.setAttribute('data-code',r.code);el.querySelector('.qr').innerHTML=qrSvg(r.url);el.querySelector('.sealno').textContent='N° de vérification : '+r.code};
  setTimeout(function(){if(document.getElementById(sid))issue(type,i,extra).then(function(r){fill(r);if(r)M.save()})},60);
  return '<div class="seal" id="'+sid+'" data-type="'+type+'" data-extra="'+esc(extra||'')+'"><div class="qr" style="min-height:40px"></div><div class="sealno" style="font-size:11px;overflow-wrap:anywhere"></div></div>';
};
function extraTxt(t,x){
  var p=String(x||'').split(';');
  if(t==='B')return 'Trimestre '+String(p[0]||'').replace('T','')+' · Moyenne '+(p[1]&&p[1]!=='—'&&p[1]!=='NC'?p[1]+' / 20':(p[1]||'—'))+' · Rang '+String(p[2]||'—').replace('/',' sur ');
  if(t==='A')return 'Absences et retards : '+(p[1]||'—')+' (dont non justifiés : '+(p[2]||'—')+')';
  if(t==='P')return 'Moyenne annuelle '+(p[1]||'—')+' / 20 · Décision : '+M.decL(p[2]||'');
  return 'Inscription régulière';
}
var CODE=/^(?:MB-)?([0-9A-F]{4})-?([0-9A-F]{4})-?([0-9A-F]{4})$/;
function canRevoke(){var u=S().ui;return !!window.MB_CLOUD&&u.role==='admin'&&['proviseur','de','admin'].indexOf(u.pos)>-1}
function panel(ok,title,body){return '<div class="card" style="border:2px solid var('+(ok?'--ok':'--danger')+')"><div class="row" style="gap:8px"><span class="pill '+(ok?'ok':'bad')+'">'+title+'</span></div>'+body+'</div>'}
function details(code,d){return '<div class="stack" style="gap:4px;margin-top:10px"><div class="b">'+esc(TYPES[d.t]||'Document')+'</div><div>Élève : <b>'+esc(d.n)+'</b> · matricule '+esc(d.m)+'</div><div>Classe : <b>'+esc(d.c)+'</b>'+(d.y?' · année '+esc(d.y):'')+'</div><div>'+esc(extraTxt(d.t,d.x))+'</div><div class="xs muted">'+code+(d.ts?' · émis le '+M.fdate(M.iso(new Date(d.ts)),true):'')+'</div></div>'}
/* d = fiche du registre (ou rien) ; claim = informations écrites dans le lien du QR */
function judge(code,d,claim){
  var clean=function(x){x=String(x==null?'':x);return (window.CloudMapping?window.CloudMapping.clean(x):x).replace(/~/g,'-')};
  if(!d)return panel(false,'✖ Document non reconnu','<p style="margin:8px 0 0"><b>Ce document n’est pas dans le registre de l’établissement. Ne l’acceptez pas</b> sans le confirmer auprès du secrétariat.</p><p class="xs muted" style="margin:6px 0 0">'+code+'</p>');
  if(d.revoked)return panel(false,'✖ Document annulé','<p style="margin:8px 0 0"><b>L’établissement a annulé ce document.</b>'+(d.reason?' Motif : '+esc(d.reason):'')+'</p>'+details(code,d)+(canRevoke()?'<button class="btn ghost sm" style="margin-top:10px" data-a="vrestore" data-v="'+code+'">Rétablir ce document</button>':''));
  if(claim&&!['t','m','n','c','y','x'].every(function(k){return d[k]===undefined||clean(d[k])===clean(claim[k])}))
    return panel(false,'✖ Informations modifiées','<p style="margin:8px 0 0"><b>Le lien du QR ne correspond pas au registre.</b> Voici ce que l’établissement a réellement émis :</p>'+details(code,d));
  return panel(true,'✔ Document authentique',details(code,d)+'<p class="xs muted" style="margin:10px 0 0">Vérifiez que le document présenté porte exactement ces informations : nom, classe, résultat.</p>'+(canRevoke()?'<button class="btn ghost sm" style="margin-top:10px" data-a="vrevoke" data-v="'+code+'">Annuler ce document</button>':''));
}
var vcache={};
function verify(str){
  str=String(str||'').trim();var mm=str.match(/#v=(.+)$/);if(mm)str=mm[1];try{str=decodeURIComponent(str)}catch(e){}
  var parts=str.split('~'),code,claim=null;
  if(parts.length===7&&/^[0-9A-Fa-f]{12}$/.test(parts[6])){code=fmtCode(parts[6]).toUpperCase();claim={t:parts[0],m:parts[1],n:parts[2],c:parts[3],y:parts[4],x:parts[5]}}
  else{var cm=str.toUpperCase().replace(/\s/g,'').match(CODE);
    if(!cm)return panel(false,'Format non reconnu','<p style="margin:8px 0 0">Collez le lien du QR ou le code de contrôle (MB-XXXX-XXXX-XXXX).</p>');
    code='MB-'+cm[1]+'-'+cm[2]+'-'+cm[3]}
  if(!window.MB_CLOUD){var loc=(S().vreg||{})[code];return judge(code,loc&&superseded(code,loc)?Object.assign({revoked:true,reason:'Remplacé par une version plus récente'},loc):loc,claim)}
  if(!window.Cloud||!window.Cloud.sb)return panel(false,'Vérification impossible','<p style="margin:8px 0 0">Une connexion à internet est nécessaire.</p>');
  var id='vr'+code.replace(/-/g,'');
  setTimeout(function(){
    var done=function(html){vcache[str]=html;var el=document.getElementById(id);if(el)el.innerHTML=html};
    window.Cloud.sb.rpc('verify_document',{p_code:code}).then(function(r){
      if(r.error)done(panel(false,'Vérification impossible','<p style="margin:8px 0 0">Vérifiez la connexion à internet puis réessayez.</p>'));
      else done(judge(code,r.data||null,claim));
    },function(){done(panel(false,'Vérification impossible','<p style="margin:8px 0 0">Vérifiez la connexion à internet puis réessayez.</p>'))});
  },0);
  return '<div id="'+id+'" aria-live="polite">'+(vcache[str]||'<div class="card"><span class="pill info">Vérification en cours…</span></div>')+'</div>';
}
function setStatus(code,off,why){
  return window.Cloud.sb.rpc('set_document_status',{p_code:code,p_revoked:off,p_reason:why||''}).then(function(r){
    if(r.error){M.toast('Action refusée ou impossible.');return}
    vcache={};M.logA('compte',(off?'Document annulé':'Document rétabli')+' · '+code+(why?' : '+why:''));M.save();M.closeSheet();setTimeout(M.render,250);M.toast(off?'Document annulé.':'Document rétabli.')});
}
M.A.vrevoke=function(code){if(!canRevoke())return 'keep';M.openSheet('<h3>Annuler ce document ?</h3><p class="small">'+esc(code)+' sera affiché comme <b>annulé</b> à toute personne qui le vérifie.</p><label for="vwhy">Motif (visible par la personne qui vérifie)</label><input id="vwhy" placeholder="Ex. erreur de notes"><button class="btn danger block" style="margin-top:12px" data-a="vrevokego" data-v="'+esc(code)+'">Annuler le document</button><button class="btn ghost block" style="margin-top:8px" data-a="close">Retour</button>');return 'keep'};
M.A.vrevokego=function(code){if(!canRevoke())return 'keep';var w=M.val('vwhy');if(w.length<3){M.toast('Indiquez le motif.');return 'keep'}setStatus(code,true,w);return 'keep'};
M.A.vrestore=function(code){if(canRevoke())setStatus(code,false,'');return 'keep'};
var vtxt='',vby='';
M.verifBox=function(full){
  if(vby&&!S().ui.role){vtxt='';vby=''}
  var h=location.hash||'',res=vtxt||(/^#v=/.test(h)?h:'');
  var form='<div class="card"><h3>Vérifier un document</h3><p class="small muted" style="margin:0">Bulletin ou attestation : scannez le QR avec l’appareil photo, ou saisissez ici le code de contrôle. La réponse vient du registre de l’établissement.</p><label for="vcode">Lien ou code</label><input id="vcode" autocapitalize="none" spellcheck="false" placeholder="MB-XXXX-XXXX-XXXX"><button class="btn block" style="margin-top:10px" data-a="verif">Vérifier</button></div>';
  if(full)return (res?verify(res):'')+form;
  if(res)return '<div class="stack" style="width:100%;max-width:520px">'+verify(res)+'<button class="btn ghost block" data-a="vclear">Fermer la vérification</button></div>';
  return '<details class="card" style="width:100%;max-width:520px"><summary class="b">Vérifier un document officiel</summary>'+form.replace('<div class="card">','<div>')+'</details>';
};
M.A.verif=function(){vtxt=M.val('vcode');vby=S().ui.role||'';if(!vtxt){M.toast('Collez un lien ou un code.');return 'keep'}if(!S().ui.role){M.render()}return}; 
M.A.vclear=function(){vtxt='';try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}if(!S().ui.role)M.render()};
M.views.verif=function(){if(S().ui.role!=='admin'||!M.can('eleves'))return M.DENY;return M.verifBox(true)};
function hashRoute(){if(/^#v=/.test(location.hash||'')){vtxt=location.hash;if(S().ui&&S().ui.role==='admin'&&M.can('eleves'))S().ui.view='verif';M.render()}}
window.addEventListener('hashchange',hashRoute);setTimeout(hashRoute,0);

/* =====================================================================
   9. PDF direct (sans passer par l'impression du navigateur)
   ===================================================================== */
var PW=595.28,PH=841.89;
function Pdf(){this.pages=[];this.imgs=[]}
var mc=null;function measure(s,size,bold){if(!mc){mc=document.createElement('canvas').getContext('2d')}mc.font=(bold?'bold ':'')+'100px Helvetica, Arial, sans-serif';return mc.measureText(s).width*size/100*1.02}
var SPEC={'’':0x92,'‘':0x91,'“':0x93,'”':0x94,'–':0x96,'—':0x97,'…':0x85,'œ':0x9C,'Œ':0x8C,'€':0x80,'•':0x95,'×':0xD7,'→':0x3E,'−':0x2D,'▲':0x5E,'▼':0x76};
function enc(s){var o='';for(var i=0;i<s.length;i++){var ch=s[i],c=ch.charCodeAt(0);if(SPEC[ch]!==undefined)c=SPEC[ch];else if(c>255)c=63;
  if(c===40||c===41||c===92)o+='\\'+ch;else if(c<32)o+=' ';else if(c>126)o+='\\'+('00'+c.toString(8)).slice(-3);else o+=String.fromCharCode(c)}return o}
function Page(doc){this.doc=doc;this.o=[];this.c=[]} // c : ordres rejoués sur une image pour l’impression
Page.prototype.col=function(c){return c?(c[0]/255).toFixed(3)+' '+(c[1]/255).toFixed(3)+' '+(c[2]/255).toFixed(3):'0 0 0'};
Page.prototype.t=function(x,y,s,size,o){this.c.push(['t',[].slice.call(arguments)]);o=o||{};s=String(s==null?'':s);var w=measure(s,size,o.b);
  if(o.max&&w>o.max){while(s.length>1&&measure(s+'…',size,o.b)>o.max)s=s.slice(0,-1);s+='…';w=measure(s,size,o.b)}
  var px=o.al==='r'?x-w:o.al==='c'?x-w/2:x;this.o.push('BT /'+(o.b?'F2':'F1')+' '+size+' Tf '+this.col(o.c)+' rg 1 0 0 1 '+px.toFixed(2)+' '+(PH-y).toFixed(2)+' Tm ('+enc(s)+') Tj ET')};
Page.prototype.r=function(x,y,w,h,fill,stroke){this.c.push(['r',[].slice.call(arguments)]);var q='';if(fill)q+=this.col(fill)+' rg ';if(stroke)q+=this.col(stroke)+' RG 0.5 w ';this.o.push(q+x.toFixed(2)+' '+(PH-y-h).toFixed(2)+' '+w.toFixed(2)+' '+h.toFixed(2)+' re '+(fill&&stroke?'B':fill?'f':'S'))};
Page.prototype.ln=function(x1,y1,x2,y2,c){this.c.push(['ln',[].slice.call(arguments)]);this.o.push((c?this.col(c)+' RG ':'0 0 0 RG ')+'0.5 w '+x1.toFixed(2)+' '+(PH-y1).toFixed(2)+' m '+x2.toFixed(2)+' '+(PH-y2).toFixed(2)+' l S')};
Page.prototype.img=function(im,x,y,w,h){this.c.push(['img',[].slice.call(arguments)]);if(!im)return;var k=this.doc.imgs.indexOf(im);if(k<0){this.doc.imgs.push(im);k=this.doc.imgs.length-1}this.o.push('q '+w.toFixed(2)+' 0 0 '+h.toFixed(2)+' '+x.toFixed(2)+' '+(PH-y-h).toFixed(2)+' cm /Im'+k+' Do Q')};
Page.prototype.wm=function(im,w){this.c.push(['wm',[].slice.call(arguments)]);if(!im)return;var k=this.doc.imgs.indexOf(im);if(k<0){this.doc.imgs.push(im);k=this.doc.imgs.length-1}var h=w*im.h/im.w;this.o.push('q /GS1 gs '+w.toFixed(2)+' 0 0 '+h.toFixed(2)+' '+((PW-w)/2).toFixed(2)+' '+((PH-h)/2-10).toFixed(2)+' cm /Im'+k+' Do Q')};
Page.prototype.qr=function(text,x,y,size){this.c.push(['qr',[].slice.call(arguments)]);var m=qrMatrix(text);if(!m)return;var n=m.length+6,u=size/n,q=['0 0 0 rg'];this.o.push('1 1 1 rg '+x.toFixed(2)+' '+(PH-y-size).toFixed(2)+' '+size.toFixed(2)+' '+size.toFixed(2)+' re f');
  m.forEach(function(row,j){row.forEach(function(v,i){if(v)q.push((x+(i+3)*u).toFixed(2)+' '+(PH-y-(j+4)*u).toFixed(2)+' '+u.toFixed(2)+' '+u.toFixed(2)+' re')})});this.o.push(q[0]+' '+q.slice(1).join(' ')+' f')};
Page.prototype.wrap=function(s,w,size,b){var out=[];String(s).split('\n').forEach(function(par){var cur='';par.split(/\s+/).forEach(function(wd){var t=cur?cur+' '+wd:wd;if(measure(t,size,b)>w&&cur){out.push(cur);cur=wd}else cur=t});out.push(cur)});return out};
Pdf.prototype.page=function(){var p=new Page(this);this.pages.push(p);return p};
function asc(s){var b=new Uint8Array(s.length);for(var i=0;i<s.length;i++)b[i]=s.charCodeAt(i)&255;return b}
Pdf.prototype.build=function(){
  var parts=[],len=0,offs=[],push=function(x){var b=typeof x==='string'?asc(x):x;parts.push(b);len+=b.length};
  var obj=function(n,body){offs[n]=len;push(n+' 0 obj\n'+body+'\nendobj\n')};
  var np=this.pages.length,ni=this.imgs.length,first=5+ni;
  push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
  obj(2,'<< /Type /Pages /Kids ['+this.pages.map(function(p,i){return (first+2*i+1)+' 0 R'}).join(' ')+'] /Count '+np+' >>');
  obj(3,'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  obj(4,'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  this.imgs.forEach(function(im,k){offs[5+k]=len;push((5+k)+' 0 obj\n<< /Type /XObject /Subtype /Image /Width '+im.w+' /Height '+im.h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+im.bytes.length+' >>\nstream\n');push(im.bytes);push('\nendstream\nendobj\n')});
  var xo=this.imgs.map(function(im,k){return '/Im'+k+' '+(5+k)+' 0 R'}).join(' ');
  this.pages.forEach(function(p,i){var c=p.o.join('\n'),n=first+2*i;
    obj(n,'<< /Length '+c.length+' >>\nstream\n'+c+'\nendstream');
    obj(n+1,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+PW+' '+PH+'] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> /XObject << '+xo+' >> /ExtGState << /GS1 << /Type /ExtGState /ca 0.14 /CA 0.14 /BM /Multiply >> >> >> /Contents '+n+' 0 R >>')});
  var total=first+2*np,xr=len;push('xref\n0 '+total+'\n0000000000 65535 f \n');
  for(var n=1;n<total;n++)push(('0000000000'+offs[n]).slice(-10)+' 00000 n \n');
  push('trailer\n<< /Size '+total+' /Root 1 0 R >>\nstartxref\n'+xr+'\n%%EOF');
  var out=new Uint8Array(len),o=0;parts.forEach(function(b){out.set(b,o);o+=b.length});return new Blob([out],{type:'application/pdf'});
};
function toJpeg(src){
  return new Promise(function(res){if(!src)return res(null);var im=new Image();
    im.onload=function(){try{var c=document.createElement('canvas');c.width=im.naturalWidth||im.width;c.height=im.naturalHeight||im.height;var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0);
      var b=atob(c.toDataURL('image/jpeg',0.85).split(',')[1]),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);res({bytes:u,w:c.width,h:c.height,url:c.toDataURL('image/jpeg',0.92)})}catch(e){res(null)}};
    im.onerror=function(){res(null)};im.src=src});
}
function loadUrl(u){return new Promise(function(r){var i=new Image();i.onload=function(){r(i)};i.onerror=function(){r(null)};i.src=u})}
async function pageImage(pg){
  var k=2.6,cv=document.createElement('canvas');cv.width=Math.round(PW*k);cv.height=Math.round(PH*k);
  var x=cv.getContext('2d'),imgs=new Map(),rgb=function(c){return c?'rgb('+c.join(',')+')':'#000'};
  x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);x.scale(k,k);x.lineWidth=.5;
  for(var n=0;n<pg.doc.imgs.length;n++){var im=pg.doc.imgs[n];imgs.set(im,await loadUrl(im.url))}
  pg.c.forEach(function(q){var op=q[0],a=q[1];
    if(op==='t'){var s=String(a[2]==null?'':a[2]),size=a[3],o=a[4]||{},w=measure(s,size,o.b);
      if(o.max&&w>o.max){while(s.length>1&&measure(s+'…',size,o.b)>o.max)s=s.slice(0,-1);s+='…';w=measure(s,size,o.b)}
      var px=o.al==='r'?a[0]-w:o.al==='c'?a[0]-w/2:a[0];x.font=(o.b?'bold ':'')+size+'px Helvetica, Arial, sans-serif';x.fillStyle=rgb(o.c);x.fillText(s,px,a[1],w)}
    else if(op==='r'){if(a[4]){x.fillStyle=rgb(a[4]);x.fillRect(a[0],a[1],a[2],a[3])}if(a[5]||!a[4]){x.strokeStyle=rgb(a[5]);x.strokeRect(a[0],a[1],a[2],a[3])}}
    else if(op==='ln'){x.strokeStyle=rgb(a[4]);x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(a[2],a[3]);x.stroke()}
    else if(op==='img'){var i=a[0]&&imgs.get(a[0]);if(i)x.drawImage(i,a[1],a[2],a[3],a[4])}
    else if(op==='wm'){var m=a[0]&&imgs.get(a[0]);if(m){var h=a[1]*a[0].h/a[0].w;x.save();x.globalAlpha=.14;x.globalCompositeOperation='multiply';x.drawImage(m,(PW-a[1])/2,(PH-h)/2+10,a[1],h);x.restore()}}
    else if(op==='qr'){var g=qrMatrix(a[0]);if(g){var u=a[3]/(g.length+6);x.fillStyle='#fff';x.fillRect(a[1],a[2],a[3],a[3]);x.fillStyle='#000';
      g.forEach(function(row,j){row.forEach(function(v,i2){if(v)x.fillRect(a[1]+(i2+3)*u,a[2]+(j+3)*u,u+.05,u+.05)})})}}
  });
  return cv.toDataURL('image/jpeg',0.92);
}
/* Imprime exactement les pages du PDF téléchargé */
async function printDoc(doc){
  var z=document.getElementById('printzone');if(!z)return;
  var urls=[];for(var n=0;n<doc.pages.length;n++)urls.push(await pageImage(doc.pages[n]));
  z.innerHTML='<style>@page{size:A4;margin:0}</style>'+urls.map(function(u){return '<img class="pdfpage" alt="" src="'+u+'">'}).join('');
  z.setAttribute('data-fixe','1');document.body.classList.add('printing');
  await Promise.all([].map.call(z.querySelectorAll('img'),function(i){return i.decode?i.decode().catch(function(){}):null}));
  M.lastPrint=urls.length;window.print();
}
var GR=[238,238,238],GR2=[247,247,247],LN=[120,120,120];
function pdfHeader(p,logo,year,title){
  p.img(logo,28,22,46,46);
  p.t(84,34,'Ministère de l’Éducation Nationale',8);p.t(84,48,'LYCÉE LÉONARD MBAMAKOUE',12,{b:1});p.t(84,60,'BP 97 · Tél. 066594244',8);
  p.t(567,34,'Année scolaire',8,{al:'r'});p.t(567,48,year||'',11,{b:1,al:'r'});
  p.r(28,76,539.28,19,GR,LN);p.t(PW/2,89,title,11,{b:1,al:'c'});
}
function drawBulletin(p,i,t,A){
  var s=S(),c=M.CL[i],f=s.cfg[c]||{},inf=s.info[i]||{},ids=M.SI(c),mm=0,ff=0,J=M.SJ(c),th=M.absH(i,t,null,false);
  ids.forEach(function(j){((s.info[j]||{}).sex==='F')?ff++:mm++});
  var g=M.genAvg(i,t),gm=M.gMark(i,t),nc=g==null&&gm==='NC';
  var all=ids.map(function(j){return M.genAvg(j,t)}).filter(function(x){return x!=null}),hi=all.length?Math.max.apply(null,all):null,lo=all.length?Math.min.apply(null,all):null;
  var yr=[1,2,3].map(function(x){return M.genAvg(i,x)}).filter(function(x){return x!=null}),ya=yr.length?yr.reduce(function(a,b){return a+b},0)/yr.length:null;
  pdfHeader(p,A.logo,s.year||'2026-2027','BULLETIN – '+(t===1?'1ER':t+'E')+' TRIMESTRE');
  p.r(28,102,539.28,66,null,LN);p.img(A.photo,32,105,48,60);if(!A.photo)p.r(32,105,48,60,GR2,LN);
  p.t(90,116,M.STUD[i]+'  ['+(inf.mat||'')+']',11,{b:1,max:470});
  p.t(90,130,M.acc(inf.sex==='F','Né','Née')+' le : '+M.fd(inf.dob)+'   ·   Lieu : '+(inf.pob||'—'),8.5,{max:470});
  p.t(90,143,'Classe : '+M.cls(c).n+'   ·   Sexe : '+(inf.sex==='F'?'Féminin':'Masculin')+'   ·   Statut : ['+(inf.st||'N')+']',8.5);
  p.t(90,156,'Effectif : '+ids.length+' (M : '+mm+' | F : '+ff+')   ·   Nationalité : '+(inf.nat||'—'),8.5);
  var W=[118,34,34,24,36,32,32,126,103.28],X=[28];W.forEach(function(w,k){X.push(X[k]+w)});
  var y=174,hd=['Disciplines','Moy. élève','Moy. classe','Coef','Note × coef','Rang','Abs.','Appréciation','Professeur'];
  p.r(28,y,539.28,24,GR,LN);hd.forEach(function(h,k){var ls=p.wrap(h,W[k]-4,7,1);ls.slice(0,2).forEach(function(l,q){p.t(X[k]+(k===0||k>=7?3:W[k]/2),y+(ls.length>1?9+q*9:15),l,7,{b:1,al:k===0||k>=7?'l':'c'})})});y+=24;
  var nrows=J.length+J.map(function(x){return x.g}).filter(function(v,k,a){return a.indexOf(v)===k}).length+1,rh=Math.max(10,Math.min(13.5,300/nrows)),cur=null,tc=0,tp=0;
  J.forEach(function(sj){var v=M.subjAvg(i,sj.id,t);if(v!=null){tc+=sj.c;tp+=v*sj.c}});
  J.forEach(function(sj){
    if(sj.g!==cur){cur=sj.g;p.r(28,y,539.28,rh,GR2,LN);p.t(31,y+rh-3.5,String(sj.g).toUpperCase(),7.5,{b:1});y+=rh}
    var v=M.subjAvg(i,sj.id,t),m=v==null?M.sMark(i,sj,t):'—',ap=(!sj.cd&&s.apr&&s.apr[i+'_'+sj.id+'_'+t])||M.mk(M.appr(v),m);
    p.r(28,y,539.28,rh,null,LN);for(var k=1;k<9;k++)p.ln(X[k],y,X[k],y+rh,LN);
    var cells=[sj.n,v==null?m:M.fm(v),M.fm(M.classAvg(sj.id,t,c)),sj.c,v==null?m:M.fm(v*sj.c),M.mk(M.rankST(i,sj.id,t),m),sj.cd?'':M.fH(M.absH(i,t,sj.id,false)),ap,sj.cd?'':M.profOf(c,sj.id)];
    cells.forEach(function(tx,k){p.t(k===0||k>=7?X[k]+3:X[k]+W[k]/2,y+rh-3.5,tx,7.5,{b:k===1,al:k===0||k>=7?'l':'c',max:W[k]-5})});y+=rh});
  p.r(28,y,539.28,rh+1,GR,LN);for(var k=1;k<9;k++)p.ln(X[k],y,X[k],y+rh+1,LN);
  p.t(31,y+rh-3,'TOTAUX',7.5,{b:1});p.t(X[3]+W[3]/2,y+rh-3,tc,7.5,{b:1,al:'c'});p.t(X[4]+W[4]/2,y+rh-3,tc?M.fm(tp):gm,7.5,{b:1,al:'c'});
  p.t(X[5]+W[5]/2,y+rh-3,M.mk(M.rankT(i,t),gm),7.5,{b:1,al:'c'});p.t(X[6]+W[6]/2,y+rh-3,M.fH(th),7.5,{b:1,al:'c'});p.t(X[7]+3,y+rh-3,nc?'Non classé':'Moyenne : '+M.fm(g)+(g==null?'':' / 20'),8,{b:1});y+=rh+14;
  var box=function(x,w,title,head,rows){p.t(x,y,title,8,{b:1});var yy=y+4;if(head){p.r(x,yy,w,12,GR,LN);head.forEach(function(h,k){p.t(k?x+w-(head.length-1-k)*48-3:x+3,yy+9,h,7,{b:1,al:k?'r':'l'})});yy+=12}
    rows.forEach(function(r){p.r(x,yy,w,12,null,LN);r.forEach(function(c,k){p.t(k?x+w-(r.length-1-k)*48-3:x+3,yy+9,c,7.5,{al:k?'r':'l',max:k?46:w-60})});yy+=12});return yy};
  var e1=box(28,255,'PROFIL DE LA CLASSE',null,[['Forte moyenne trimestre',M.fm(hi)],['Faible moyenne trimestre',M.fm(lo)],['Moyenne de la classe',M.fm(M.avgCls(c,t))],['Professeur principal',f.pp||'—']]);
  var e2=box(300,267.28,'BILAN',['','Élève','Classe','Rang'],[1,2,3].map(function(x){var gx=M.genAvg(i,x),av=M.avgCls(c,x),mx=x>t?'':M.gMark(i,x);return [(x===1?'1er':x+'e')+' trimestre',gx==null?mx:M.fm(gx),av==null?(x>t?'':'—'):M.fm(av),M.mk(gx==null?'':M.rankT(i,x),mx)]}).concat([['Moyenne annuelle',ya==null?gm:M.fm(ya),'','']]));
  y=Math.max(e1,e2)+16;
  p.t(28,y,'APPRÉCIATION DU CONSEIL DE CLASSE',8.5,{b:1});y+=13;
  p.t(28,y,'Conduite : '+M.mk(M.appr(M.condNote(i,t)),gm),8.5);p.t(300,y,'Travail : '+M.mk(M.appr(g),gm),8.5);y+=12;
  p.t(28,y,'Fréquentation : '+M.fH(th)+' d’absence',8.5);p.t(300,y,'Décision : '+(g==null?gm:M.concl(g)),8.5,{max:267});y+=22;
  var sy=Math.max(y,640);p.t(28,sy,'Le parent / tuteur',9);if(M.nomTuteur(i))p.t(28,sy+14,M.nomTuteur(i),10,{b:1,max:260});p.t(567,sy,M.acc(M.sigOf('proviseur').f,'Le Proviseur','La Proviseure'),9,{al:'r'});
  var pv=s.accounts.filter(function(a){return a.pos==='proviseur'})[0];p.t(567,sy+12,pv?pv.n:'',9,{b:1,al:'r'});
  p.img(A.stamp,420,sy+16,64,64);p.img(A.sig,490,sy+22,70,40);
  if(A.seal){p.qr(A.seal.url,28,PH-142,110);p.t(28,PH-28-2,A.seal.code,7.5,{c:[90,90,90]})}
  p.t(28,PH-22,'Édité le '+M.fdate(today(),true),7.5,{c:[90,90,90]});
  p.wm(A.logo,400);
}
async function buildBul(l,t){
  var s=S(),logo=await toJpeg(M.logoUrl()),pv=M.sigOf('proviseur'),stamp=await toJpeg(pv&&pv.stamp),sg=await toJpeg(pv&&pv.sig),doc=new Pdf();
  for(var k=0;k<l.length;k++){var i=l[k],ph=await toJpeg(s.ph&&s.ph['s:'+i]),sd=await issue('B',i,M.bulExtra(i,t));
    
    drawBulletin(doc.page(),i,t,{logo:logo,stamp:stamp,sig:sg,photo:ph,seal:sd})}
  M.save();return doc;
}
async function doBulPdf(l,t){var doc=await buildBul(l,t);saveBlob(l.length===1?'bulletin-'+nz(M.STUD[l[0]])+'-T'+t+'.pdf':'bulletins-T'+t+'.pdf',doc.build())}
M.doBulPdf=function(l,t){M.toast('Création du PDF…');return doBulPdf(l,t).then(function(){M.toast('PDF prêt : '+l.length+' bulletin(s).')}).catch(function(){M.toast('Création du PDF impossible.')})};
M.A.bulpdf=function(){
  var s=S();if(s.ui.role==='eleve'||s.ui.role==='parent'||!M.can('eleves')){M.toast('Accès refusé.');return 'keep'}
  var l=s.ui.bl||[];if(!l.length){M.toast('Aucun élève sélectionné.');return 'keep'}M.doBulPdf(l,s.ui.trim);return 'keep';
};
async function drawDoc(doc,k,i,pic){
  var s=S(),box=document.createElement('div');box.innerHTML=M.docHtml(k,i);var bul=box.firstElementChild,seal=bul.querySelector('.seal');
  if(k==='pass'&&!seal&&!bul.querySelector('p+p'))return null; // moyenne annuelle indisponible
  var logo=await pic(M.logoUrl()),sgn=bul.querySelector('.sg'),role=sgn.lastElementChild.innerHTML.split('<br>')[0].replace(/<[^>]+>/g,''),pos=/surveillant/i.test(role)?'sg':'proviseur',so=M.sigOf(pos),
    stamp=await pic(so&&so.stamp),sg=await pic(so&&so.sig),title=bul.querySelector('.bt').textContent,sd=seal?await issue(seal.getAttribute('data-type'),i,seal.getAttribute('data-extra')):null;
  if(!seal&&window.MB_CLOUD&&s.ui.role!=='admin')sd=await issue({cert:'C',assid:'A',pass:'P'}[k]||'C',i,bul.getAttribute('data-x')); // famille : code d'un document accepté
  var p=doc.page();
  pdfHeader(p,logo,s.year||'',title);
  var y=140,body=bul.querySelector('div[style*="line-height"]');
  [].forEach.call(body.children,function(el){
    var tx=el.innerHTML.replace(/<br\s*\/?>/g,'\n').replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&#39;/g,'’').replace(/&quot;/g,'"');
    p.wrap(tx,500,11).forEach(function(l){p.t(40,y,l,11);y+=17});y+=8});
  var sy=Math.max(y+30,420);
  p.t(40,sy,String(sgn.firstElementChild.textContent).trim(),10);p.t(567,sy,role,10,{al:'r'});p.t(567,sy+13,(sgn.lastElementChild.querySelector('b')||{textContent:''}).textContent,10,{b:1,al:'r'});
  p.img(stamp,420,sy+18,70,70);p.img(sg,492,sy+26,70,40);
  if(sd){p.qr(sd.url,40,PH-150,110);p.t(40,PH-34,sd.code,7.5,{c:[90,90,90]})}
  p.wm(logo,420);
  return title;
}
/* une seule fois chaque image (logo, cachet, signature) pour tout un lot */
function picker(){var c={};return function(src){if(!src)return Promise.resolve(null);return c[src]||(c[src]=toJpeg(src))}}
async function doDocPdf(k,l){
  var doc=new Pdf(),pic=picker(),title='',done=[];
  for(var n=0;n<l.length;n++){
    if(l.length>1&&n%10===0)M.toast('Création du PDF… '+n+' / '+l.length);
    var t=await drawDoc(doc,k,l[n],pic);if(t){title=t;done.push(l[n])}}
  M.save();
  if(done.length)saveBlob(nz(title)+'-'+(done.length===1?nz(M.STUD[done[0]]):done.length+'-eleves')+'.pdf',doc.build());
  return done.length;
}
/* bouton « Imprimer » : mêmes pages que le fichier téléchargé */
var imprimerEcran=M.A.print;
M.A.print=function(){
  var s=S(),v=s.ui.view,staff=s.ui.role!=='eleve'&&s.ui.role!=='parent',p=null;
  if(staff&&v==='bulletin'&&M.can('eleves')&&(s.ui.bl||[]).length)p=buildBul(s.ui.bl,s.ui.trim||1);
  else if(s.ui.role==='admin'&&v==='docs'&&s.ui.ds!=null&&M.can('eleves'))p=(async function(){var d=new Pdf();return await drawDoc(d,s.ui.dk||'cert',s.ui.ds,picker())?d:null})();
  if(!p)return imprimerEcran.apply(this,arguments);
  M.toast('Préparation de l’impression…');
  p.then(function(d){if(!d){M.toast('Aucun document à imprimer.');return}M.save();return printDoc(d)}).catch(function(e){console.error(e);M.toast('Impression impossible : utilisez « Télécharger en PDF ».')});
  return 'keep';
};
document.addEventListener('keydown',function(e){var v=S().ui.view;if((e.ctrlKey||e.metaKey)&&(e.key==='p'||e.key==='P')&&(v==='bulletin'||v==='docs')&&S().ui.role==='admin'){e.preventDefault();M.A.print()}});
M.doDocPdf=function(k,l){l=[].concat(l);M.toast('Création du PDF…');return doDocPdf(k,l).then(function(n){
  M.toast(!n?'Aucun document à produire : moyenne annuelle indisponible.':l.length>1?'PDF prêt : '+n+' document(s)'+(n<l.length?', '+(l.length-n)+' élève(s) sans moyenne annuelle':'')+'.':'PDF prêt.')}).catch(function(){M.toast('Création du PDF impossible.')})};
M.A.docpdf=function(v){var s=S();if(!(s.ui.role==='admin'&&M.can('eleves')))return 'keep';var q=v.split(':');M.doDocPdf(q[0],+q[1]);return 'keep'};
/* v = "type:classe" ; classe "*" = tout l'établissement ; type "bul" = bulletins du trimestre affiché */
M.A.doclot=function(v){
  var s=S();if(!(s.ui.role==='admin'&&M.can('eleves')))return 'keep';var q=v.split(':'),all=q[1]==='*';
  var l=M.STUD.map(function(x,i){return i}).filter(function(i){return !M.isOut(i)&&(all?!!M.CL[i]:M.CL[i]===q[1])});
  if(!l.length){M.toast('Aucun élève.');return 'keep'}
  if(all&&!confirm('Créer '+l.length+' documents, pour tout l’établissement ? Cela peut prendre quelques minutes : gardez l’application ouverte.'))return 'keep';
  if(q[0]==='bul')M.doBulPdf(l,s.ui.trim);else M.doDocPdf(q[0],l);return 'keep';
};
})();
