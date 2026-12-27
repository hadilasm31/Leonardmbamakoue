/* Import en masse : élèves ou notes depuis Excel (.xlsx lu sans bibliothèque), CSV ou copier-coller. */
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
Object.assign(M.TITLES,{import:'Import en masse'});
var om=M.menu;M.menu=function(x){om(x);var r=S().ui.role;if(r==='prof'||(r==='admin'&&M.can('imp')))x.push(['import','Import en masse','users'])};
/* =====================================================================
   8. Import en masse (Excel .xlsx lu sans bibliothèque, CSV, copier-coller)
   ===================================================================== */
async function inflateRaw(u8){var ds=new DecompressionStream('deflate-raw'),st=new Blob([u8]).stream().pipeThrough(ds);return new Uint8Array(await new Response(st).arrayBuffer())}
function colIdx(ref){var m=ref.match(/^[A-Z]+/)[0],n=0;for(var i=0;i<m.length;i++)n=n*26+m.charCodeAt(i)-64;return n-1}
async function readXlsx(buf){
  if(typeof DecompressionStream==='undefined')throw new Error('Ce navigateur ne sait pas lire les fichiers .xlsx : utilisez le copier-coller ou un fichier CSV.');
  var u8=new Uint8Array(buf),dv=new DataView(buf),e=u8.length-22;while(e>=0&&dv.getUint32(e,true)!==0x06054b50)e--;
  if(e<0)throw new Error('Fichier .xlsx illisible.');
  var cnt=dv.getUint16(e+10,true),p=dv.getUint32(e+16,true),ent={},dec=new TextDecoder();
  for(var k=0;k<cnt;k++){var nl=dv.getUint16(p+28,true),el=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true);ent[dec.decode(u8.subarray(p+46,p+46+nl))]={m:dv.getUint16(p+10,true),cs:dv.getUint32(p+20,true),lo:dv.getUint32(p+42,true)};p+=46+nl+el+cl}
  var get=async function(name){var z=ent[name];if(!z)return null;var lp=z.lo,st=lp+30+dv.getUint16(lp+26,true)+dv.getUint16(lp+28,true),d=u8.subarray(st,st+z.cs);return dec.decode(z.m===0?d:await inflateRaw(d))};
  var xml=function(t){return new DOMParser().parseFromString(t,'application/xml')};
  var ss=[],sst=await get('xl/sharedStrings.xml');
  if(sst)[].forEach.call(xml(sst).getElementsByTagName('si'),function(si){ss.push([].map.call(si.getElementsByTagName('t'),function(t){return t.textContent}).join(''))});
  var names=Object.keys(ent).filter(function(n){return /^xl\/worksheets\/sheet\d+\.xml$/.test(n)}).sort(),sh=names.length?await get(names[0]):null;
  if(!sh)throw new Error('Aucune feuille trouvée dans ce fichier.');
  var rows=[];
  [].forEach.call(xml(sh).getElementsByTagName('row'),function(r){var row=[];
    [].forEach.call(r.getElementsByTagName('c'),function(c){var ref=c.getAttribute('r'),t=c.getAttribute('t'),v=c.getElementsByTagName('v')[0],val='';
      if(t==='s'&&v)val=ss[+v.textContent]||'';else if(t==='inlineStr')val=[].map.call(c.getElementsByTagName('t'),function(x){return x.textContent}).join('');else if(v)val=v.textContent;
      row[ref?colIdx(ref):row.length]=val});
    for(var q=0;q<row.length;q++)if(row[q]===undefined)row[q]='';rows.push(row)});
  return rows;
}
function splitLine(l,d){var out=[],cur='',q=false;for(var i=0;i<l.length;i++){var ch=l[i];if(q){if(ch==='"'){if(l[i+1]==='"'){cur+='"';i++}else q=false}else cur+=ch}else if(ch==='"')q=true;else if(ch===d){out.push(cur.trim());cur=''}else cur+=ch}out.push(cur.trim());return out}
function parseTable(txt){
  var lines=String(txt||'').replace(/\r/g,'').split('\n').filter(function(l){return l.trim()});if(!lines.length)return [];
  var cnt=function(c){return lines.reduce(function(a,l){return a+l.split(c).length-1},0)},d=cnt('\t')>0?'\t':(cnt(';')>=cnt(',')?';':',');
  return lines.map(function(l){return splitLine(l,d)});
}
function xDate(v){
  v=String(v||'').trim();if(!v)return '';var m;
  if(/^\d{4,5}(\.\d+)?$/.test(v)&&+v>10000&&+v<80000)return new Date(Math.round((+v-25569)*864e5)).toISOString().slice(0,10);
  if((m=v.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/)))return m[3]+'-'+('0'+m[2]).slice(-2)+'-'+('0'+m[1]).slice(-2);
  if((m=v.match(/^(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})$/)))return m[1]+'-'+('0'+m[2]).slice(-2)+'-'+('0'+m[3]).slice(-2);
  return null;
}
var imp={kind:'eleves',txt:'',l:'',m:'20',res:null};
function classMap(){var o={};M.CLASSES.forEach(function(k){o[nz(k.n)]=k.id;o[nz(k.id)]=k.id});return o}
function findCol(h,re){for(var i=0;i<h.length;i++)if(re.test(h[i]))return i;return -1}
function analyseStudents(rows){
  var h=rows[0].map(nz),hasH=h.some(function(x){return /^(nom|noms|eleve|nomcomplet|prenom|prenoms|classe|sexe|genre)$/.test(x)}),body=hasH?rows.slice(1):rows;
  var ci={n:0,f:-1,c:1,x:2,d:3,p:4,s:5,t:-1};
  if(hasH){ci={n:findCol(h,/^(nom|noms|eleve|nomeleve|nomcomplet|nometprenoms?)$/),f:findCol(h,/^prenoms?$/),c:findCol(h,/^classe$/),x:findCol(h,/^(sexe|genre)$/),d:findCol(h,/(datedenaissance|datenaiss|^naissance$|^dob$|^nele$)/),p:findCol(h,/lieu/),s:findCol(h,/^(statut|status)$/),t:findCol(h,/nationalite/)};
    if(ci.n<0){return {err:[{r:1,t:'Colonne « Nom » introuvable.'}],ok:[],dup:0}}}
  var cm=classMap(),exist={};M.STUD.forEach(function(n,i){if(!M.isOut(i))exist[nz(n)+'|'+M.CL[i]]=1});
  var ok=[],err=[],dup=0,seen={};
  body.forEach(function(r,k){var ln=k+(hasH?2:1),g=function(i){return i>=0&&r[i]!=null?String(r[i]).trim():''};
    var nom=g(ci.n),pre=g(ci.f),name=(nom+' '+pre).trim().replace(/\s+/g,' ');if(!name)return;
    var c=cm[nz(g(ci.c))];if(!c){err.push({r:ln,t:name+' : classe « '+g(ci.c)+' » inconnue.'});return}
    var sx=nz(g(ci.x)),sex=/^(f|fem|feminin|fille)/.test(sx)?'F':/^(m|g|masc|garcon|homme)/.test(sx)?'M':'';if(!sex){err.push({r:ln,t:name+' : sexe manquant ou invalide (M ou F).'});return}
    var dob=xDate(g(ci.d));if(dob===null){err.push({r:ln,t:name+' : date de naissance illisible (« '+g(ci.d)+' »).'});return}
    var st=g(ci.s).toUpperCase().charAt(0);if('NRAT'.indexOf(st)<0||!st)st='N';
    var key=nz(name)+'|'+c;if(exist[key]||seen[key]){dup++;return}seen[key]=1;
    ok.push({name:name,c:c,sex:sex,dob:dob,pob:g(ci.p)||'—',st:st,nat:g(ci.t)||'Gabonaise'});
  });
  return {ok:ok,err:err,dup:dup};
}
function nameKey(s){return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).sort().join(' ')}
function analyseNotes(rows){
  var s=S(),c=s.ui.cls;if(!c)return {err:[{r:0,t:'Choisissez d’abord une classe (écran « Mes classes »).'}],ok:[],dup:0};
  var h=rows[0].map(nz),hasH=h.some(function(x){return /^(nom|noms|eleve|nomcomplet|note|notes)$/.test(x)}),body=hasH?rows.slice(1):rows;
  var cn=hasH?findCol(h,/^(nom|noms|eleve|nomeleve|nomcomplet|nometprenoms?)$/):0,cv=hasH?findCol(h,/^(note|notes|moyenne|resultat)$/):1;if(cn<0)cn=0;if(cv<0)cv=1;
  var BM=parseFloat(String(imp.m).replace(',','.'));if(!(BM>0&&BM<=100))BM=20;
  var idx={};M.SI(c).forEach(function(i){idx[nameKey(M.STUD[i])]=i});
  var ok=[],err=[],seen={};
  body.forEach(function(r,k){var ln=k+(hasH?2:1),nm=String(r[cn]||'').trim(),raw=String(r[cv]==null?'':r[cv]).trim();if(!nm)return;
    var i=idx[nameKey(nm)];if(i==null){err.push({r:ln,t:'« '+nm+' » : élève introuvable dans '+M.cls(c).n+'.'});return}
    if(seen[i]){err.push({r:ln,t:nm+' : présent deux fois.'});return}seen[i]=1;
    var low=nz(raw);if(!raw)return;
    if(/^(a|abs|absent)$/.test(low))return ok.push({i:i,st:'A',v:0});
    if(/^(d|disp|dispense)$/.test(low))return ok.push({i:i,st:'D',v:0});
    if(low==='nc')return ok.push({i:i,st:'NC',v:0});
    var v=parseFloat(raw.replace(',','.'));if(isNaN(v)||v<0||v>BM){err.push({r:ln,t:nm+' : note « '+raw+' » invalide (0 à '+BM+').'});return}
    ok.push({i:i,st:'',v:v});
  });
  return {ok:ok,err:err,dup:0,bm:BM,miss:M.SI(c).length-Object.keys(seen).length};
}
function impKinds(){var r=S().ui.role,k=[];if(r==='admin'&&M.can('imp'))k.push(['eleves','Liste d’élèves']);if(r==='prof')k.push(['notes','Notes d’une évaluation']);return k}
function impView(){
  var K=impKinds();if(!K.length)return M.DENY;if(!K.some(function(x){return x[0]===imp.kind}))imp.kind=K[0][0];
  var s=S(),h=K.length>1?chips('impk',imp.kind,K):'';
  var stu=imp.kind==='eleves';
  h+='<div class="card"><h3>'+(stu?'Importer la liste des élèves':'Importer des notes')+'</h3><p class="small muted" style="margin:0">'+(stu?'Colonnes : <b>Nom</b> (et <b>Prénom</b>), <b>Classe</b>, <b>Sexe</b> (M/F), <b>Date de naissance</b>, <b>Lieu</b>, <b>Statut</b> (N, R, A, T), <b>Nationalité</b>. Première ligne = titres. Les élèves déjà présents sont ignorés.':'Deux colonnes : <b>Nom de l’élève</b> et <b>Note</b> (ou ABS, DISP, NC). Pour la classe de <b>'+esc(s.ui.cls?M.cls(s.ui.cls).n:'—')+'</b>, matière <b>'+esc(M.sub(M.T().s).n)+'</b>, trimestre '+s.ui.trim+'.')+'</p>'+
   (stu?'':'<label for="impl">Intitulé de l’évaluation</label><input id="impl" value="'+esc(imp.l)+'" placeholder="Ex. Devoir surveillé n°1"><label for="impm">Barème</label><input id="impm" type="number" inputmode="decimal" min="1" max="100" value="'+esc(imp.m)+'" style="width:92px">')+
   '<label for="impf">Fichier Excel (.xlsx) ou CSV</label><input id="impf" type="file" accept=".xlsx,.csv,.tsv,.txt"><label for="impt">… ou collez les cellules copiées depuis Excel</label><textarea id="impt" rows="6" placeholder="Collez ici (une ligne par élève)">'+esc(imp.txt)+'</textarea><div class="row" style="gap:8px;margin-top:10px"><button class="btn" style="flex:1" data-a="impgo">Analyser</button>'+(stu?'<button class="btn ghost" data-a="impmodel">Modèle CSV</button>':'')+'</div></div>';
  var R=imp.res;
  if(R){
    h+='<div class="card"><h3>Résultat de l’analyse</h3><div class="row" style="gap:6px;flex-wrap:wrap"><span class="pill ok">'+R.ok.length+' ligne(s) valide(s)</span>'+(R.err.length?'<span class="pill bad">'+R.err.length+' erreur(s)</span>':'')+(R.dup?'<span class="pill info">'+R.dup+' déjà présent(s)</span>':'')+(R.miss?'<span class="pill warn">'+R.miss+' élève(s) sans note</span>':'')+'</div>'+
     (R.err.length?'<div class="xs" style="margin-top:8px;color:var(--danger)">'+R.err.slice(0,10).map(function(e){return (e.r?'Ligne '+e.r+' : ':'')+esc(e.t)}).join('<br>')+(R.err.length>10?'<br>… et '+(R.err.length-10)+' autre(s)':'')+'</div>':'')+
     (R.ok.length?'<div class="scroll-x" style="margin-top:8px"><table><thead><tr>'+(stu?'<th>Élève</th><th>Classe</th><th>Sexe</th><th>Naissance</th>':'<th>Élève</th><th class="n">Note</th>')+'</tr></thead><tbody>'+R.ok.slice(0,8).map(function(o){return stu?'<tr><td>'+esc(o.name)+'</td><td>'+esc(M.cls(o.c).n)+'</td><td>'+o.sex+'</td><td>'+M.fd(o.dob)+'</td></tr>':'<tr><td>'+esc(M.STUD[o.i])+'</td><td class="n">'+(o.st==='A'?'Absent':o.st||M.fm(o.v)+'/'+R.bm)+'</td></tr>'}).join('')+'</tbody></table></div>'+(R.ok.length>8?'<p class="xs muted" style="margin:6px 0 0">… et '+(R.ok.length-8)+' autre(s).</p>':'')+'<button class="btn block" style="margin-top:12px" data-a="impok">Importer '+R.ok.length+' '+(stu?'élève(s)':'note(s)')+'</button>':'<p class="small muted" style="margin:8px 0 0">Rien à importer.</p>')+'</div>';
  }
  return h;
}
M.A.impk=function(v){imp.kind=v;imp.res=null};
M.A.impmodel=function(){csvOut('modele-import-eleves.csv',[['Nom','Prénom','Classe','Sexe','Date de naissance','Lieu','Statut','Nationalité'],['Mbadinga','Kévin',M.CLASSES[0].n,'M','12/03/2009','Makokou','N','Gabonaise']]);return 'keep'};
M.A.impgo=function(){
  imp.txt=M.val('impt');var l=document.getElementById('impl'),m=document.getElementById('impm');if(l)imp.l=l.value;if(m)imp.m=m.value||'20';
  var rows=parseTable(imp.txt);if(!rows.length){M.toast('Collez des cellules ou choisissez un fichier.');return 'keep'}
  imp.res=imp.kind==='eleves'?analyseStudents(rows):analyseNotes(rows);
};
M.A.impok=function(){
  var R=imp.res,s=S();if(!R||!R.ok.length)return 'keep';
  if(imp.kind==='eleves'){
    if(!M.can('imp'))return 'keep';
    R.ok.forEach(function(o){var i=M.STUD.length;M.STUD.push(o.name);M.CL.push(o.c);s.grades[i]={};M.SUBJ.forEach(function(j){s.grades[i][j.id]={t1:[],t2:[],t3:[]}});s.info[i]={sex:o.sex,dob:o.dob,pob:o.pob,nat:o.nat,st:o.st,mat:M.matr(i)}});
    M.logA('eleve','Import en masse : '+R.ok.length+' élève(s) ajouté(s)');M.toast(R.ok.length+' élève(s) importé(s).');
  }else{
    if(s.ui.role!=='prof')return 'keep';if(M.isClosed(s.ui.trim)){M.toast('Les notes du trimestre '+s.ui.trim+' sont clôturées.');return 'keep'}
    var sj=M.T().s,t='t'+s.ui.trim,d=today(),l=imp.l||'Import Excel';
    R.ok.forEach(function(o){var e={n:Math.round(o.v/R.bm*2000)/100,r:o.v,m:R.bm,l:l,d:d};if(o.st==='D'||o.st==='NC'){e.n=0;e.r=0;e.st=o.st}else if(o.st==='A')e.st='A';s.grades[o.i][sj][t].push(e)});
    (s.evals||[]).forEach(function(e){if(e.c===s.ui.cls&&e.s===sj&&e.l===l)e.done=true});
    M.logA('note','Import de notes · '+M.sub(sj).n+' · '+M.cls(s.ui.cls).n+' · '+l+' : '+R.ok.length+' note(s)');M.toast(R.ok.length+' note(s) importée(s).');
  }
  imp.res=null;imp.txt='';imp.l='';
};
document.addEventListener('change',function(e){
  var t=e.target;if(!t||t.id!=='impf'||!t.files||!t.files[0])return;var f=t.files[0],ta=document.getElementById('impt');
  var done=function(rows){var tx=rows.map(function(r){return r.join('\t')}).join('\n');imp.txt=tx;if(ta)ta.value=tx;M.toast('Fichier lu : '+rows.length+' ligne(s). Touchez « Analyser ».')};
  if(/\.xls$/i.test(f.name)){M.toast('Ancien format .xls non géré : enregistrez en .xlsx ou en CSV.');return}
  var rd=new FileReader();
  if(/\.xlsx$/i.test(f.name)){rd.onload=function(){readXlsx(rd.result).then(done).catch(function(er){M.toast(er.message||'Lecture impossible.')})};rd.readAsArrayBuffer(f)}
  else{rd.onload=function(){done(parseTable(String(rd.result).replace(/^\ufeff/,'')))};rd.readAsText(f)}
});
M.views.import=impView;

})();
