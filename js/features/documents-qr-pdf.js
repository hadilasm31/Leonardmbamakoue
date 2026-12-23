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
var KEY='mbamakoue-verif-2026-etablissement';
var TYPES={B:'Bulletin de notes',C:'Certificat de scolarité',A:'Attestation d’assiduité',P:'Attestation de passage'};
function sig(p){return sha256(KEY+'|'+p).slice(0,12).toUpperCase()}
function fmtCode(h){return 'MB-'+h.slice(0,4)+'-'+h.slice(4,8)+'-'+h.slice(8,12)}
function baseUrl(){return String(location.href).split('#')[0].split('?')[0]}
function sealData(type,i,extra){
  var inf=S().info[i]||{},f=[type,inf.mat||M.matr(i),M.STUD[i],M.cls(M.CL[i]).n,S().year||'',extra||''].map(function(x){return String(x).replace(/~/g,'-')}),p=f.join('~'),g=sig(p),pl=p+'~'+g;
  var url=baseUrl()+'#v='+encodeURIComponent(pl);if(!qrMatrix(url))url=pl;
  return {payload:pl,code:fmtCode(g),url:url,f:f};
}
M.sealData=sealData;
function maySeal(s){return s.ui.role==='admin'&&(!window.MB_CLOUD||['proviseur','de','sg','dvs','admin'].indexOf(s.ui.pos)>-1)}
M.registerDoc=function(k,i){
  var s=S();if(!maySeal(s))return;
  if(k.indexOf('bul')===0){var t=+k.slice(3),g=M.genAvg(i,t),ex='T'+t+';'+M.fm(g)+';'+M.rankT(i,t)+'/'+M.SI(M.CL[i]).length,d=sealData('B',i,ex);s.vreg=s.vreg||{};if(!s.vreg[d.code])s.vreg[d.code]={t:'B',m:d.f[1],n:d.f[2],c:d.f[3],y:d.f[4],x:ex,ts:Date.now()}}
  else M.docHtml(k,i);
};
M.seal=function(type,i,extra){
  var d=sealData(type,i,extra),s=S();s.vreg=s.vreg||{};
  if(!s.vreg[d.code]&&maySeal(s))s.vreg[d.code]={t:type,m:d.f[1],n:d.f[2],c:d.f[3],y:d.f[4],x:extra||'',ts:Date.now()};
  if(window.MB_CLOUD&&!maySeal(s))return '<p class="xs" style="color:#555;margin:8px 0 0">Copie de consultation. Le document officiel, avec son code de contrôle, est délivré par l’établissement.</p>';
  return '<div class="seal" data-url="'+esc(d.url)+'" data-code="'+d.code+'"><div class="qr">'+qrSvg(d.url)+'</div></div>';
};
function extraTxt(t,x){
  var p=String(x||'').split(';');
  if(t==='B')return 'Trimestre '+String(p[0]||'').replace('T','')+' · Moyenne '+(p[1]&&p[1]!=='—'?p[1]+' / 20':'NC')+' · Rang '+String(p[2]||'NC').replace('—','NC').replace('/',' sur ');
  if(t==='A')return 'Absences et retards : '+(p[1]||'—')+' (dont non justifiés : '+(p[2]||'—')+')';
  if(t==='P')return 'Moyenne annuelle '+(p[1]||'—')+' / 20 · Décision : '+M.decL(p[2]||'');
  return 'Inscrit(e) régulièrement';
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
  if(parts.length===7){code=fmtCode(parts[6]).toUpperCase();claim={t:parts[0],m:parts[1],n:parts[2],c:parts[3],y:parts[4],x:parts[5]};
    if(sig(parts.slice(0,6).join('~'))!==parts[6])return panel(false,'✖ Document non valide','<p style="margin:8px 0 0"><b>Les informations de ce lien ont été modifiées.</b> N’acceptez pas ce document.</p>')}
  else{var cm=str.toUpperCase().replace(/\s/g,'').match(CODE);
    if(!cm)return panel(false,'Format non reconnu','<p style="margin:8px 0 0">Collez le lien du QR ou le code de contrôle (MB-XXXX-XXXX-XXXX).</p>');
    code='MB-'+cm[1]+'-'+cm[2]+'-'+cm[3]}
  if(!window.MB_CLOUD)return judge(code,(S().vreg||{})[code],claim);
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
function Page(doc){this.doc=doc;this.o=[]}
Page.prototype.col=function(c){return c?(c[0]/255).toFixed(3)+' '+(c[1]/255).toFixed(3)+' '+(c[2]/255).toFixed(3):'0 0 0'};
Page.prototype.t=function(x,y,s,size,o){o=o||{};s=String(s==null?'':s);var w=measure(s,size,o.b);
  if(o.max&&w>o.max){while(s.length>1&&measure(s+'…',size,o.b)>o.max)s=s.slice(0,-1);s+='…';w=measure(s,size,o.b)}
  var px=o.al==='r'?x-w:o.al==='c'?x-w/2:x;this.o.push('BT /'+(o.b?'F2':'F1')+' '+size+' Tf '+this.col(o.c)+' rg 1 0 0 1 '+px.toFixed(2)+' '+(PH-y).toFixed(2)+' Tm ('+enc(s)+') Tj ET')};
Page.prototype.r=function(x,y,w,h,fill,stroke){var q='';if(fill)q+=this.col(fill)+' rg ';if(stroke)q+=this.col(stroke)+' RG 0.5 w ';this.o.push(q+x.toFixed(2)+' '+(PH-y-h).toFixed(2)+' '+w.toFixed(2)+' '+h.toFixed(2)+' re '+(fill&&stroke?'B':fill?'f':'S'))};
Page.prototype.ln=function(x1,y1,x2,y2,c){this.o.push((c?this.col(c)+' RG ':'0 0 0 RG ')+'0.5 w '+x1.toFixed(2)+' '+(PH-y1).toFixed(2)+' m '+x2.toFixed(2)+' '+(PH-y2).toFixed(2)+' l S')};
Page.prototype.img=function(im,x,y,w,h){if(!im)return;var k=this.doc.imgs.indexOf(im);if(k<0){this.doc.imgs.push(im);k=this.doc.imgs.length-1}this.o.push('q '+w.toFixed(2)+' 0 0 '+h.toFixed(2)+' '+x.toFixed(2)+' '+(PH-y-h).toFixed(2)+' cm /Im'+k+' Do Q')};
Page.prototype.wm=function(im,w){if(!im)return;var k=this.doc.imgs.indexOf(im);if(k<0){this.doc.imgs.push(im);k=this.doc.imgs.length-1}var h=w*im.h/im.w;this.o.push('q /GS1 gs '+w.toFixed(2)+' 0 0 '+h.toFixed(2)+' '+((PW-w)/2).toFixed(2)+' '+((PH-h)/2-10).toFixed(2)+' cm /Im'+k+' Do Q')};
Page.prototype.qr=function(text,x,y,size){var m=qrMatrix(text);if(!m)return;var n=m.length+6,u=size/n,q=['0 0 0 rg'];this.o.push('1 1 1 rg '+x.toFixed(2)+' '+(PH-y-size).toFixed(2)+' '+size.toFixed(2)+' '+size.toFixed(2)+' re f');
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
      var b=atob(c.toDataURL('image/jpeg',0.85).split(',')[1]),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);res({bytes:u,w:c.width,h:c.height})}catch(e){res(null)}};
    im.onerror=function(){res(null)};im.src=src});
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
  var g=M.genAvg(i,t);
  var all=ids.map(function(j){return M.genAvg(j,t)}).filter(function(x){return x!=null}),hi=all.length?Math.max.apply(null,all):null,lo=all.length?Math.min.apply(null,all):null;
  var yr=[1,2,3].map(function(x){return M.genAvg(i,x)}).filter(function(x){return x!=null}),ya=yr.length?yr.reduce(function(a,b){return a+b},0)/yr.length:null;
  pdfHeader(p,A.logo,s.year||'2026-2027','BULLETIN – '+(t===1?'1ER':t+'E')+' TRIMESTRE');
  p.r(28,102,539.28,66,null,LN);p.img(A.photo,32,105,48,60);if(!A.photo)p.r(32,105,48,60,GR2,LN);
  p.t(90,116,M.STUD[i]+'  ['+(inf.mat||'')+']',11,{b:1,max:470});
  p.t(90,130,'Né(e) le : '+M.fd(inf.dob)+'   ·   Lieu : '+(inf.pob||'—'),8.5,{max:470});
  p.t(90,143,'Classe : '+M.cls(c).n+'   ·   Sexe : '+(inf.sex==='F'?'Féminin':'Masculin')+'   ·   Statut : ['+(inf.st||'N')+']',8.5);
  p.t(90,156,'Effectif : '+ids.length+' (M : '+mm+' | F : '+ff+')   ·   Nationalité : '+(inf.nat||'—'),8.5);
  var W=[118,34,34,24,36,32,32,126,103.28],X=[28];W.forEach(function(w,k){X.push(X[k]+w)});
  var y=174,hd=['Disciplines','Moy. élève','Moy. classe','Coef','Note × coef','Rang','Abs.','Appréciation','Professeur'];
  p.r(28,y,539.28,24,GR,LN);hd.forEach(function(h,k){var ls=p.wrap(h,W[k]-4,7,1);ls.slice(0,2).forEach(function(l,q){p.t(X[k]+(k===0||k>=7?3:W[k]/2),y+(ls.length>1?9+q*9:15),l,7,{b:1,al:k===0||k>=7?'l':'c'})})});y+=24;
  var nrows=J.length+J.map(function(x){return x.g}).filter(function(v,k,a){return a.indexOf(v)===k}).length+1,rh=Math.max(10,Math.min(13.5,300/nrows)),cur=null,tc=0,tp=0;
  J.forEach(function(sj){var v=M.subjAvg(i,sj.id,t);if(v!=null){tc+=sj.c;tp+=v*sj.c}});
  J.forEach(function(sj){
    if(sj.g!==cur){cur=sj.g;p.r(28,y,539.28,rh,GR2,LN);p.t(31,y+rh-3.5,String(sj.g).toUpperCase(),7.5,{b:1});y+=rh}
    var v=M.subjAvg(i,sj.id,t),ap=(!sj.cd&&s.apr&&s.apr[i+'_'+sj.id+'_'+t])||M.ncd(M.appr(v));
    p.r(28,y,539.28,rh,null,LN);for(var k=1;k<9;k++)p.ln(X[k],y,X[k],y+rh,LN);
    var cells=[sj.n,M.nf(v),M.nf(M.classAvg(sj.id,t,c)),sj.c,M.nf(v==null?null:v*sj.c),M.ncd(M.rankST(i,sj.id,t)),sj.cd?'':M.fH(M.absH(i,t,sj.id,false)),ap,sj.cd?'':M.profOf(c,sj.id)];
    cells.forEach(function(tx,k){p.t(k===0||k>=7?X[k]+3:X[k]+W[k]/2,y+rh-3.5,tx,7.5,{b:k===1,al:k===0||k>=7?'l':'c',max:W[k]-5})});y+=rh});
  p.r(28,y,539.28,rh+1,GR,LN);for(var k=1;k<9;k++)p.ln(X[k],y,X[k],y+rh+1,LN);
  p.t(31,y+rh-3,'TOTAUX',7.5,{b:1});p.t(X[3]+W[3]/2,y+rh-3,tc,7.5,{b:1,al:'c'});p.t(X[4]+W[4]/2,y+rh-3,M.nf(tc?tp:null),7.5,{b:1,al:'c'});
  p.t(X[5]+W[5]/2,y+rh-3,g==null&&M.hasNC(i,t)?'Non classé':M.ncd(M.rankT(i,t)),7.5,{b:1,al:'c'});p.t(X[6]+W[6]/2,y+rh-3,M.fH(th),7.5,{b:1,al:'c'});p.t(X[7]+3,y+rh-3,g==null&&M.hasNC(i,t)?'Non classé':'Moyenne : '+M.nf(g)+(g==null?'':' / 20'),8,{b:1});y+=rh+14;
  var box=function(x,w,title,head,rows){p.t(x,y,title,8,{b:1});var yy=y+4;if(head){p.r(x,yy,w,12,GR,LN);head.forEach(function(h,k){p.t(k?x+w-(head.length-1-k)*48-3:x+3,yy+9,h,7,{b:1,al:k?'r':'l'})});yy+=12}
    rows.forEach(function(r){p.r(x,yy,w,12,null,LN);r.forEach(function(c,k){p.t(k?x+w-(r.length-1-k)*48-3:x+3,yy+9,c,7.5,{al:k?'r':'l',max:k?46:w-60})});yy+=12});return yy};
  var e1=box(28,255,'PROFIL DE LA CLASSE',null,[['Forte moyenne trimestre',M.nf(hi)],['Faible moyenne trimestre',M.nf(lo)],['Moyenne de la classe',M.nf(M.avgCls(c,t))],['Professeur principal',f.pp||'—']]);
  var e2=box(300,267.28,'BILAN',['','Élève','Classe','Rang'],[1,2,3].map(function(x){return [(x===1?'1er':x+'e')+' trimestre',x>t&&M.genAvg(i,x)==null?'':M.nf(M.genAvg(i,x)),x>t&&M.avgCls(c,x)==null?'':M.nf(M.avgCls(c,x)),x>t&&M.genAvg(i,x)==null?'':M.ncd(M.rankT(i,x))]}).concat([['Moyenne annuelle',M.nf(ya),'','']]));
  y=Math.max(e1,e2)+16;
  p.t(28,y,'APPRÉCIATION DU CONSEIL DE CLASSE',8.5,{b:1});y+=13;
  p.t(28,y,'Conduite : '+M.ncd(M.appr(M.condNote(i,t))),8.5);p.t(300,y,'Travail : '+M.ncd(M.appr(g)),8.5);y+=12;
  p.t(28,y,'Fréquentation : '+M.fH(th)+' d’absence',8.5);p.t(300,y,'Décision : '+(g==null?'NC':M.concl(g)),8.5,{max:267});y+=22;
  var sy=Math.max(y,640);p.t(28,sy,'Le parent / tuteur',9);p.t(567,sy,'Le Proviseur',9,{al:'r'});
  var pv=s.accounts.filter(function(a){return a.pos==='proviseur'})[0];p.t(567,sy+12,pv?pv.n:'',9,{b:1,al:'r'});
  p.img(A.stamp,420,sy+16,64,64);p.img(A.sig,490,sy+22,70,40);
  if(A.seal)p.qr(A.seal.url,28,PH-142,110);
  p.t(28,PH-22,'Édité le '+M.fdate(today(),true),7.5,{c:[90,90,90]});
  p.wm(A.logo,400);
}
async function doBulPdf(l,t){
  var s=S(),logo=await toJpeg(M.logoUrl()),pv=M.sigOf('proviseur'),stamp=await toJpeg(pv&&pv.stamp),sg=await toJpeg(pv&&pv.sig),doc=new Pdf();
  for(var k=0;k<l.length;k++){var i=l[k],ph=await toJpeg(s.ph&&s.ph['s:'+i]),g=M.genAvg(i,t),ex='T'+t+';'+M.fm(g)+';'+M.rankT(i,t)+'/'+M.SI(M.CL[i]).length,sd=M.sealData('B',i,ex);
    s.vreg=s.vreg||{};if(!s.vreg[sd.code]&&maySeal(s))s.vreg[sd.code]={t:'B',m:sd.f[1],n:sd.f[2],c:sd.f[3],y:sd.f[4],x:ex,ts:Date.now()};
    drawBulletin(doc.page(),i,t,{logo:logo,stamp:stamp,sig:sg,photo:ph,seal:sd})}
  M.save();saveBlob(l.length===1?'bulletin-'+nz(M.STUD[l[0]])+'-T'+t+'.pdf':'bulletins-T'+t+'.pdf',doc.build());
}
M.doBulPdf=function(l,t){M.toast('Création du PDF…');return doBulPdf(l,t).then(function(){M.toast('PDF prêt : '+l.length+' bulletin(s).')}).catch(function(){M.toast('Création du PDF impossible.')})};
M.A.bulpdf=function(){
  var s=S();if(s.ui.role==='eleve'||s.ui.role==='parent'||!M.can('eleves')){M.toast('Accès refusé.');return 'keep'}
  var l=s.ui.bl||[];if(!l.length){M.toast('Aucun élève sélectionné.');return 'keep'}M.doBulPdf(l,s.ui.trim);return 'keep';
};
async function doDocPdf(k,i){
  var s=S(),box=document.createElement('div');box.innerHTML=M.docHtml(k,i);var bul=box.firstElementChild,seal=bul.querySelector('.seal');
  var logo=await toJpeg(M.logoUrl()),sgn=bul.querySelector('.sg'),role=sgn.lastElementChild.innerHTML.split('<br>')[0].replace(/<[^>]+>/g,''),pos=/surveillant/i.test(role)?'sg':'proviseur',so=M.sigOf(pos),
    stamp=await toJpeg(so&&so.stamp),sg=await toJpeg(so&&so.sig),doc=new Pdf(),p=doc.page(),title=bul.querySelector('.bt').textContent;
  pdfHeader(p,logo,s.year||'',title);
  var y=140,body=bul.querySelector('div[style*="line-height"]');
  [].forEach.call(body.children,function(el){
    var tx=el.innerHTML.replace(/<br\s*\/?>/g,'\n').replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&#39;/g,'’').replace(/&quot;/g,'"');
    p.wrap(tx,500,11).forEach(function(l){p.t(40,y,l,11);y+=17});y+=8});
  var sy=Math.max(y+30,420);
  p.t(40,sy,String(sgn.firstElementChild.textContent).trim(),10);p.t(567,sy,role,10,{al:'r'});p.t(567,sy+13,(sgn.lastElementChild.querySelector('b')||{textContent:''}).textContent,10,{b:1,al:'r'});
  p.img(stamp,420,sy+18,70,70);p.img(sg,492,sy+26,70,40);
  if(seal)p.qr(seal.getAttribute('data-url'),40,PH-150,110);
  p.wm(logo,420);
  saveBlob(nz(title)+'-'+nz(M.STUD[i])+'.pdf',doc.build());
}
M.doDocPdf=function(k,i){M.toast('Création du PDF…');return doDocPdf(k,i).then(function(){M.toast('PDF prêt.')}).catch(function(){M.toast('Création du PDF impossible.')})};
M.A.docpdf=function(v){var s=S();if(!(s.ui.role==='admin'&&M.can('eleves')))return 'keep';var q=v.split(':');M.doDocPdf(q[0],+q[1]);return 'keep'};
})();
