/* Version 15 : tableaux de bord (indicateurs + graphiques) pour la direction
   et la vie scolaire, et écran « Bulletins » pour le proviseur et la DVS. */
(function(){
'use strict';
var M=window.MC; if(!M)return;
var esc=M.esc;
function S(){return M.S}
function today(){return M.iso(new Date())}
Object.assign(M.TITLES,{dash:'Tableau de bord',bull:'Bulletins'});
var PAL=['#2fb67c','#4f8cff','#f2a33a','#e05a5a','#9b6bd6','#3cc0c9','#8d9aa8'];
var MOIS=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];

/* =====================================================================
   Bibliothèque de graphiques (SVG / HTML, sans dépendance)
   ===================================================================== */
function fr1(v){return String(Math.round(v*10)/10).replace('.',',')}
function legend(items){return '<div class="lg2">'+items.map(function(i){return '<span><i style="background:'+i.c+'"></i>'+esc(i.n)+'</span>'}).join('')+'</div>'}
function nice(max){if(max<=0)return 1;var p=Math.pow(10,Math.floor(Math.log10(max))),n=max/p;return (n<=1?1:n<=2?2:n<=5?5:10)*p}
/* barres verticales groupées ou empilées */
function bars(labels,series,o){
  o=o||{};var W=360,H=o.h||190,pl=34,pb=30,pt=16,pr=6,n=labels.length,k=series.length,stack=!!o.stack,fmt=o.fmt||fr1;
  var mx=o.max;if(!mx){mx=0;labels.forEach(function(_,i){var t=0;series.forEach(function(s){var v=s.v[i]||0;if(stack)t+=v;else mx=Math.max(mx,v)});if(stack)mx=Math.max(mx,t)});mx=nice(mx*1.08||1)}
  var gw=(W-pl-pr)/n,bw=stack?Math.min(34,gw*0.62):Math.min(26,gw*0.78/k),ih=H-pt-pb,y=function(v){return pt+ih-(v/mx)*ih};
  var g='';[0,0.5,1].forEach(function(f){var v=mx*f;g+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+y(v)+'" y2="'+y(v)+'" stroke="var(--line)"/><text x="'+(pl-4)+'" y="'+(y(v)+3)+'" text-anchor="end" font-size="9" fill="var(--muted)">'+fmt(v)+'</text>'});
  var b='';labels.forEach(function(l,i){var cx=pl+gw*i+gw/2,acc=0;
    series.forEach(function(s,j){var v=s.v[i];if(v==null)return;var x=stack?cx-bw/2:cx-(k*bw)/2+j*bw,y0=stack?y(acc+v):y(v),h=stack?y(acc)-y(acc+v):y(0)-y(v);
      if(stack)acc+=v;b+='<rect x="'+x.toFixed(1)+'" y="'+y0.toFixed(1)+'" width="'+(bw-1.5).toFixed(1)+'" height="'+Math.max(0,h).toFixed(1)+'" rx="3" fill="'+s.c+'"><title>'+esc(s.n+' · '+l+' : '+fmt(v))+'</title></rect>';
      if(!stack&&o.val!==false&&v>0)b+='<text x="'+(x+(bw-1.5)/2).toFixed(1)+'" y="'+(y0-3).toFixed(1)+'" text-anchor="middle" font-size="8.5" fill="var(--fg)">'+fmt(v)+'</text>'});
    b+='<text x="'+cx.toFixed(1)+'" y="'+(H-pb+14)+'" text-anchor="middle" font-size="9.5" fill="var(--muted)">'+esc(l)+'</text>'});
  return '<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="'+esc(o.label||'Graphique en barres')+'">'+g+b+'</svg>'+(k>1?legend(series.map(function(s){return {n:s.n,c:s.c}})):'');
}
/* courbes */
function lines(labels,series,o){
  o=o||{};var W=360,H=o.h||170,pl=34,pb=28,pt=14,pr=14,n=labels.length,mx=o.max||nice(Math.max.apply(null,[1].concat([].concat.apply([],series.map(function(s){return s.v.filter(function(x){return x!=null})}))))*1.1),fmt=o.fmt||fr1;
  var ih=H-pt-pb,x=function(i){return n===1?(pl+W-pr)/2:pl+(W-pl-pr)*i/(n-1)},y=function(v){return pt+ih-(v/mx)*ih};
  var g='';[0,0.5,1].forEach(function(f){var v=mx*f;g+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+y(v)+'" y2="'+y(v)+'" stroke="var(--line)"/><text x="'+(pl-4)+'" y="'+(y(v)+3)+'" text-anchor="end" font-size="9" fill="var(--muted)">'+fmt(v)+'</text>'});
  var p='';series.forEach(function(s){var d='',first=true;s.v.forEach(function(v,i){if(v==null)return;d+=(first?'M':'L')+x(i).toFixed(1)+' '+y(v).toFixed(1)+' ';first=false});
    p+=(d?'<path d="'+d+'" fill="none" stroke="'+s.c+'" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>':'')+s.v.map(function(v,i){return v==null?'':'<circle cx="'+x(i).toFixed(1)+'" cy="'+y(v).toFixed(1)+'" r="3.6" fill="'+s.c+'"><title>'+esc(s.n+' · '+labels[i]+' : '+fmt(v))+'</title></circle><text x="'+x(i).toFixed(1)+'" y="'+(y(v)-8).toFixed(1)+'" text-anchor="middle" font-size="8.5" fill="var(--fg)">'+fmt(v)+'</text>'}).join('')});
  var t=labels.map(function(l,i){return '<text x="'+x(i).toFixed(1)+'" y="'+(H-8)+'" text-anchor="middle" font-size="9.5" fill="var(--muted)">'+esc(l)+'</text>'}).join('');
  return '<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="'+esc(o.label||'Courbe')+'">'+g+p+t+'</svg>'+(series.length>1?legend(series.map(function(s){return {n:s.n,c:s.c}})):'');
}
/* anneau */
function donut(parts,center,sub){
  var tot=parts.reduce(function(a,p){return a+p.v},0),r=44,C=2*Math.PI*r,off=0,s='';
  if(!tot)return '<div class="muted small" style="padding:16px 0">Aucune donnée.</div>';
  parts.forEach(function(p){if(!p.v)return;var l=p.v/tot*C;s+='<circle cx="60" cy="60" r="'+r+'" fill="none" stroke="'+p.c+'" stroke-width="16" stroke-dasharray="'+l.toFixed(2)+' '+(C-l).toFixed(2)+'" stroke-dashoffset="'+(-off).toFixed(2)+'" transform="rotate(-90 60 60)"><title>'+esc(p.n+' : '+p.v)+'</title></circle>';off+=l});
  return '<div class="dn"><svg viewBox="0 0 120 120" width="150" height="150" role="img" aria-label="Répartition"><circle cx="60" cy="60" r="'+r+'" fill="none" stroke="var(--line)" stroke-width="16"/>'+s+'<text x="60" y="58" text-anchor="middle" font-size="18" font-weight="800" fill="var(--fg)">'+esc(center)+'</text><text x="60" y="73" text-anchor="middle" font-size="8.5" fill="var(--muted)">'+esc(sub||'')+'</text></svg>'+
    '<div class="dnl">'+parts.map(function(p){return '<div><i style="background:'+p.c+'"></i><span>'+esc(p.n)+'</span><b>'+p.v+'</b></div>'}).join('')+'</div></div>';
}
/* barres horizontales (HTML) */
function hbars(items,o){
  o=o||{};var mx=o.max||Math.max.apply(null,[0.0001].concat(items.map(function(i){return i.v||0}))),fmt=o.fmt||fr1;
  return '<div class="hbs">'+items.map(function(i){var w=i.v==null?0:Math.max(2,i.v/mx*100);return '<div class="hb"><span class="hl">'+esc(i.l)+'</span><div class="ht"><i style="width:'+w.toFixed(1)+'%;background:'+(i.c||o.c||'var(--accent)')+'"></i></div><b>'+(i.v==null?'—':fmt(i.v)+(o.unit||''))+'</b></div>'}).join('')+'</div>';
}
function kpi(l,v,sub,tone,go){
  var inner='<span class="kl">'+esc(l)+'</span><b class="kv">'+v+'</b>'+(sub?'<span class="ks '+(tone||'')+'">'+sub+'</span>':'');
  return go?'<button class="kpi" data-a="go" data-v="'+go+'">'+inner+'</button>':'<div class="kpi">'+inner+'</div>';
}
function card(title,body,note){return '<div class="card chart"><h3>'+esc(title)+'</h3>'+body+(note?'<p class="xs muted" style="margin:6px 0 0">'+note+'</p>':'')+'</div>'}
function delta(d,unit,inv){if(d==null)return '';var good=inv?d<0:d>0;return '<span class="'+(Math.abs(d)<0.05?'':good?'up':'dn2')+'">'+(d>0?'▲ +':d<0?'▼ −':'= ')+M.fm(Math.abs(d))+(unit||'')+' vs trim. préc.</span>'}

/* =====================================================================
   Calculs partagés
   ===================================================================== */
function ids(c){var o=[];M.CLASSES.forEach(function(k){if(c!=='all'&&k.id!==c)return;M.SI(k.id).forEach(function(i){o.push(i)})});return o}
function mean(a){a=a.filter(function(x){return x!=null});return a.length?a.reduce(function(x,y){return x+y},0)/a.length:null}
function ym(d){return d.slice(0,7)}
function hrs(a){return a.kind==='Retard'?(a.min||0)/60:2}
function monthsBack(n){var out=[],now=new Date();for(var k=n-1;k>=0;k--){var d=new Date(now.getFullYear(),now.getMonth()-k,1);out.push({ym:d.getFullYear()+'-'+M.pad(d.getMonth()+1),l:MOIS[d.getMonth()]})}return out}
function absStats(filterIds){
  var set={};filterIds.forEach(function(i){set[i]=1});var A=S().absences.filter(function(a){return set[a.sid]});
  var st={just:0,nj:0,wait:0,rej:0};A.forEach(function(a){if(a.status==='Justifiée')st.just++;else if(a.status==='En attente')st.wait++;else if(a.status==='Rejetée')st.rej++;else st.nj++});
  return {A:A,st:st};
}
function trAvg(c,t){return mean(ids(c).map(function(i){return M.genAvg(i,t)}))}
function rateOf(c,t){var v=ids(c).map(function(i){return M.genAvg(i,t)}).filter(function(x){return x!=null});return v.length?v.filter(function(x){return x>=10}).length/v.length*100:null}
function ctrl(t,c){
  return '<div class="chips">'+[1,2,3].map(function(i){return '<button class="chip" data-a="dbt" data-v="'+i+'" aria-pressed="'+(t===i)+'">Trimestre '+i+'</button>'}).join('')+'</div>'+
    '<div class="chips"><button class="chip" data-a="dbc" data-v="all" aria-pressed="'+(c==='all')+'">Toute l’école</button>'+M.CLASSES.map(function(k){return '<button class="chip" data-a="dbc" data-v="'+k.id+'" aria-pressed="'+(c===k.id)+'">'+esc(k.n)+'</button>'}).join('')+'</div>';
}
M.A.dbt=function(v){S().ui.dbt=+v};M.A.dbc=function(v){S().ui.dbc=v};
function alertItem(n,txt,view,tone){return n?'<button class="item" style="background:none;border:0;border-bottom:1px solid var(--line);text-align:left;width:100%" data-a="go" data-v="'+view+'"><div class="grow" style="flex:1"><div class="b small">'+txt+'</div></div><span class="pill '+(tone||'bad')+'">'+n+'</span></button>':''}
function quick(items){return '<div class="btnrow2">'+items.map(function(x){return '<button class="btn ghost" data-a="go" data-v="'+x[0]+'">'+esc(x[1])+'</button>'}).join('')+'</div>'}

/* =====================================================================
   Tableau de bord Direction (proviseur, directeur des études, administration)
   ===================================================================== */
function dirView(){
  var s=S(),t=s.ui.dbt||1,c=s.ui.dbc||'all',I=ids(c),n=I.length,u=s.ui.pos;
  var avgs=I.map(function(i){return M.genAvg(i,t)}),av=mean(avgs),pv=t>1?trAvg(c,t-1):null,ra=rateOf(c,t);
  var hAll=0,hNj=0;I.forEach(function(i){hAll+=M.absH(i,t);hNj+=M.absH(i,t,null,true)});
  var diff=M.diffRows?M.diffRows(t).filter(function(r){return c==='all'||M.CL[r.i]===c}).length:0;
  var pend=M.pendingCount?M.pendingCount():0,conf=M.conflicts?M.conflicts().length:0;
  var h=ctrl(t,c);
  h+='<div class="kpis">'+kpi('Élèves',n,M.CLASSES.length+' classes')+
    kpi('Moyenne générale',M.fm(av)+' <small>/20</small>',t>1?delta(pv==null||av==null?null:av-pv):'','','taux')+
    kpi('Taux de réussite',ra==null?'—':Math.round(ra)+' %','moyenne ≥ 10/20','','taux')+
    kpi('Absentéisme',n?M.fH(hAll/n):'—','par élève · '+M.fH(hNj/(n||1))+' non just.','','rapport')+
    kpi('Élèves en difficulté',diff,'moyenne basse + absences',diff?'dn2':'','diff')+
    kpi('Demandes à traiter',pend,pend?'en attente de décision':'à jour',pend?'dn2':'','recues')+'</div>';
  var alerts=alertItem(conf,'Conflits d’emploi du temps','conflits')+alertItem((s.rempl||[]).filter(function(r){return r.date>=today()}).length,'Enseignants absents à venir','rempl','info')+alertItem(s.absences.filter(function(a){return a.status==='En attente'}).length,'Justificatifs d’absence à valider','abs','info');
  [1,2,3].forEach(function(q){var cc=(s.clo||{})[q];if(cc&&cc.last&&!cc.now&&!cc.open){var dd=Math.round((new Date(cc.last+'T12:00:00')-new Date(today()+'T12:00:00'))/864e5);if(dd>=0&&dd<=7)alerts+=alertItem(dd+' j','Clôture des notes du trimestre '+q,'clo','info')}});
  h+='<div class="card list"><h3>Alertes</h3>'+(alerts||'<p class="muted small">Aucune alerte en cours.</p>')+'</div>';
  /* moyenne par classe, trois trimestres */
  var cl=M.CLASSES;
  h+=card('Moyenne par classe',bars(cl.map(function(k){return k.n}),[1,2,3].map(function(q,j){return {n:'T'+q,c:PAL[j],v:cl.map(function(k){var v=trAvg(k.id,q);return v==null?null:Math.round(v*100)/100})}}),{max:20,label:'Moyenne par classe et par trimestre'}),'Les trimestres sans note n’apparaissent pas.');
  h+=card('Évolution de l’établissement',lines(['T1','T2','T3'],[{n:'Moyenne /20',c:PAL[0],v:[1,2,3].map(function(q){var v=trAvg(c,q);return v==null?null:Math.round(v*100)/100})},{n:'Réussite (÷5)',c:PAL[2],v:[1,2,3].map(function(q){var v=rateOf(c,q);return v==null?null:Math.round(v/5*100)/100})}],{max:20,label:'Évolution moyenne et réussite'}),'La réussite est affichée sur 20 (100 % = 20).');
  var bins=[['< 8',0,8],['8–10',8,10],['10–12',10,12],['12–14',12,14],['14–16',14,16],['≥ 16',16,21]];
  h+=card('Répartition des moyennes · T'+t,bars(bins.map(function(b){return b[0]}),[{n:'Élèves',c:PAL[1],v:bins.map(function(b){return avgs.filter(function(v){return v!=null&&v>=b[1]&&v<b[2]}).length})}],{label:'Distribution des moyennes',fmt:function(v){return Math.round(v)}}));
  var sj=M.SUBJ.filter(function(x){return !x.cd}).map(function(x){return {l:x.n,v:mean(I.map(function(i){return M.subjAvg(i,x.id,t)}))}}).filter(function(x){return x.v!=null}).sort(function(a,b){return b.v-a.v});
  h+=card('Moyenne par matière · T'+t,hbars(sj.map(function(x){return {l:x.l,v:x.v,c:x.v<10?PAL[3]:PAL[0]}}),{max:20}),'En rouge : matières sous 10/20.');
  h+=card('Taux de réussite par classe · T'+t,hbars(cl.map(function(k){return {l:k.n,v:rateOf(k.id,t)}}),{max:100,unit:' %',fmt:function(v){return Math.round(v)},c:PAL[1]}));
  var A=absStats(I),mb=monthsBack(6);
  h+=card('Absences et retards par mois',bars(mb.map(function(m){return m.l}),[{n:'Justifiés',c:PAL[0],v:mb.map(function(m){return Math.round(A.A.filter(function(a){return ym(a.date)===m.ym&&a.status==='Justifiée'}).reduce(function(x,a){return x+hrs(a)},0)*10)/10})},{n:'Non justifiés',c:PAL[3],v:mb.map(function(m){return Math.round(A.A.filter(function(a){return ym(a.date)===m.ym&&a.status!=='Justifiée'}).reduce(function(x,a){return x+hrs(a)},0)*10)/10})}],{stack:true,label:'Heures d’absence par mois',fmt:fr1}),'En heures (absence = 2 h, retard = durée réelle).');
  var sx={M:0,F:0};I.forEach(function(i){var q=(s.info[i]||{}).sex==='F'?'F':'M';sx[q]++});
  h+=card('Effectif par classe',bars(cl.map(function(k){return k.n}),[{n:'Garçons',c:PAL[1],v:cl.map(function(k){return M.SI(k.id).filter(function(i){return (s.info[i]||{}).sex!=='F'}).length})},{n:'Filles',c:PAL[4],v:cl.map(function(k){return M.SI(k.id).filter(function(i){return (s.info[i]||{}).sex==='F'}).length})}],{stack:true,fmt:function(v){return Math.round(v)},label:'Effectif garçons filles'}),sx.F+' filles · '+sx.M+' garçons');
  var rk=I.map(function(i){return {i:i,g:M.genAvg(i,t)}}).filter(function(x){return x.g!=null}).sort(function(a,b){return b.g-a.g});
  var li=function(arr){return arr.map(function(x,k){return '<button class="item" style="background:none;border:0;border-bottom:1px solid var(--line);text-align:left;width:100%" data-a="openbul" data-v="'+x.i+'"><div class="grow" style="flex:1;min-width:0"><div class="b small">'+esc(M.STUD[x.i])+'</div><div class="xs muted">'+esc(M.cls(M.CL[x.i]).n)+'</div></div><span class="pill '+(x.g>=14?'ok':x.g<10?'bad':'info')+'">'+M.fm(x.g)+'</span></button>'}).join('')||'<p class="muted small">—</p>'};
  h+='<div class="card list"><h3>Meilleurs élèves · T'+t+'</h3>'+li(rk.slice(0,5))+'</div><div class="card list"><h3>Élèves les plus faibles · T'+t+'</h3>'+li(rk.slice(-5).reverse())+'</div>';
  h+=quick([['bull','Bulletins'],['diff','Élèves en difficulté'],['taux','Taux de réussite'],['rapport','Rapport d’absences'],['edtlab','Atelier emplois du temps']].filter(function(x){return true}));
  h+='<button class="btn ghost block" data-a="dexp">Exporter les classes (Excel / CSV)</button>';
  return h;
}

/* =====================================================================
   Tableau de bord Vie scolaire (DVS, surveillant général, surveillant)
   ===================================================================== */
function vieView(){
  var s=S(),t=s.ui.dbt||1,c=s.ui.dbc||'all',I=ids(c),td=today(),mo=td.slice(0,7),set={};I.forEach(function(i){set[i]=1});
  var A=s.absences.filter(function(a){return set[a.sid]}),tr=function(d){var m=+d.slice(5,7);return m>=9?1:m<=3?2:3};
  var today_=A.filter(function(a){return a.date===td}),ab_t=today_.filter(function(a){return a.kind==='Absence'}).length,re_t=today_.length-ab_t;
  var mA=A.filter(function(a){return ym(a.date)===mo}),mh=mA.reduce(function(x,a){return x+hrs(a)},0);
  var done=A.filter(function(a){return a.status!=='Non justifiée'||0}),tot=A.length,just=A.filter(function(a){return a.status==='Justifiée'}).length;
  var wait=A.filter(function(a){return a.status==='En attente'}).length,seuil=+s.seuil||0,over=0,nj={};
  mA.forEach(function(a){if(a.status!=='Justifiée')nj[a.sid]=(nj[a.sid]||0)+hrs(a)});Object.keys(nj).forEach(function(k){if(seuil>0&&nj[k]>seuil)over++});
  var h=ctrl(t,c);
  h+='<div class="kpis">'+kpi('Absents aujourd’hui',ab_t,re_t+' retard(s)',ab_t?'dn2':'','abs')+kpi('Heures ce mois',M.fH(mh),mA.length+' absence(s)/retard(s)','','rapport')+
    kpi('Taux de justification',tot?Math.round(just/tot*100)+' %':'—',just+' sur '+tot,'','abs')+kpi('Justificatifs en attente',wait,wait?'à valider':'à jour',wait?'dn2':'','recues')+
    kpi('Au-dessus du seuil',over,'seuil : '+M.fH(seuil)+' / mois',over?'dn2':'','rapport')+kpi('Plaintes ce mois',(s.disc||[]).filter(function(d){return set[d.sid]&&ym(d.d)===mo}).length,'discipline','','eleves')+'</div>';
  var mb=monthsBack(6),sum=function(f){return mb.map(function(m){return Math.round(A.filter(function(a){return ym(a.date)===m.ym&&f(a)}).reduce(function(x,a){return x+hrs(a)},0)*10)/10})};
  h+=card('Heures d’absence par mois',bars(mb.map(function(m){return m.l}),[{n:'Justifiées',c:PAL[0],v:sum(function(a){return a.status==='Justifiée'})},{n:'En attente',c:PAL[2],v:sum(function(a){return a.status==='En attente'})},{n:'Non justifiées',c:PAL[3],v:sum(function(a){return a.status!=='Justifiée'&&a.status!=='En attente'})}],{stack:true,label:'Heures d’absence par mois'}),'Absence = 2 h, retard = durée réelle.');
  var wd=['Lun','Mar','Mer','Jeu','Ven','Sam'],cnt=[0,0,0,0,0,0];A.forEach(function(a){var d=(new Date(a.date+'T12:00:00').getDay()+6)%7;if(d<6)cnt[d]++});
  h+=card('Absences par jour de la semaine',bars(wd,[{n:'Absences et retards',c:PAL[1],v:cnt}],{fmt:function(v){return Math.round(v)},label:'Absences par jour'}),'Repérez les jours à risque (avant ou après les week-ends).');
  h+=card('Répartition des absences',donut([{n:'Justifiées',v:A.filter(function(a){return a.status==='Justifiée'}).length,c:PAL[0]},{n:'En attente',v:wait,c:PAL[2]},{n:'Non justifiées',v:A.filter(function(a){return a.status==='Non justifiée'}).length,c:PAL[3]},{n:'Rejetées',v:A.filter(function(a){return a.status==='Rejetée'}).length,c:PAL[4]}],tot,'au total'));
  var wk=[];for(var k=7;k>=0;k--){var d1=new Date();d1.setDate(d1.getDate()-k*7-((d1.getDay()+6)%7));var a1=M.iso(d1),d2=new Date(d1);d2.setDate(d2.getDate()+6);var b1=M.iso(d2);wk.push({l:M.pad(d1.getDate())+'/'+M.pad(d1.getMonth()+1),a:a1,b:b1})}
  h+=card('Tendance sur 8 semaines',lines(wk.map(function(w){return w.l}),[{n:'Absences',c:PAL[3],v:wk.map(function(w){return A.filter(function(a){return a.kind==='Absence'&&a.date>=w.a&&a.date<=w.b}).length})},{n:'Retards',c:PAL[2],v:wk.map(function(w){return A.filter(function(a){return a.kind==='Retard'&&a.date>=w.a&&a.date<=w.b}).length})}],{label:'Absences et retards par semaine',fmt:function(v){return Math.round(v)}}));
  var byC=M.CLASSES.filter(function(k){return c==='all'||k.id===c}).map(function(k){var n=M.SI(k.id).length,h2=0;M.SI(k.id).forEach(function(i){h2+=M.absH(i,t,null,true)});return {l:k.n,v:n?h2/n:0}});
  h+=card('Heures non justifiées par élève · T'+t,hbars(byC.map(function(x){return {l:x.l,v:x.v,c:PAL[3]}}),{fmt:function(v){return M.fH(v)}}),'Moyenne par classe, trimestre '+t+'.');
  var top=I.map(function(i){return {i:i,h:M.absH(i,t,null,true)}}).filter(function(x){return x.h>0}).sort(function(a,b){return b.h-a.h}).slice(0,8);
  h+='<div class="card list"><h3>Élèves les plus absents · T'+t+'</h3>'+(top.length?top.map(function(x){return '<div class="item"><div class="grow" style="flex:1;min-width:0"><div class="b small">'+esc(M.STUD[x.i])+'</div><div class="xs muted">'+esc(M.cls(M.CL[x.i]).n)+' · non justifiées</div></div><span class="pill '+(seuil>0&&x.h>seuil?'bad':'info')+'">'+M.fH(x.h)+'</span></div>'}).join(''):'<p class="muted small">Aucune absence non justifiée.</p>')+'</div>';
  var alerts=alertItem(wait,'Justificatifs à valider','recues','info')+alertItem(over,'Élèves au-dessus du seuil mensuel','rapport')+alertItem((s.lost||[]).filter(function(x){return x.st==='open'}).length,'Objets perdus ou trouvés non réglés','lost','info');
  h+='<div class="card list"><h3>À traiter</h3>'+(alerts||'<p class="muted small">Rien à signaler.</p>')+'</div>';
  h+=quick([['bull','Bulletins'],['rapport','Rapport d’absences'],['recues','Justificatifs'],['diff','Élèves en difficulté'],['eleves','Élèves']]);
  return h;
}
function dashView(){
  var s=S();if(s.ui.role!=='admin')return M.DENY;
  var vie={dvs:1,sg:1,surv:1}[s.ui.pos];
  return vie?vieView():dirView();
}
M.views.dash=dashView;

/* =====================================================================
   Écran « Bulletins » (proviseur, DVS, directeur des études, etc.)
   ===================================================================== */
function bullView(){
  var s=S();if(s.ui.role!=='admin'||!M.can('eleves'))return M.DENY;
  var t=s.ui.trim||1,c=s.ui.bbc||M.CLASSES[0].id,I=M.SI(c);
  var h='<div class="chips">'+[1,2,3].map(function(i){return '<button class="chip" data-a="trim" data-v="'+i+'" aria-pressed="'+(t===i)+'">Trimestre '+i+'</button>'}).join('')+'</div>'+
    '<div class="chips">'+M.CLASSES.map(function(k){return '<button class="chip" data-a="bbc" data-v="'+k.id+'" aria-pressed="'+(c===k.id)+'">'+esc(k.n)+'</button>'}).join('')+'</div>';
  h='<div class="card">'+M.finder('openbul','Bulletin d’un élève : recherchez-le pour l’ouvrir')+'</div>'+h;
  var av=mean(I.map(function(i){return M.genAvg(i,t)})),ra=rateOf(c,t);
  h+='<div class="kpis">'+kpi('Effectif',I.length,esc(M.cls(c).n))+kpi('Moyenne de la classe',M.fm(av))+kpi('Taux de réussite',ra==null?'—':Math.round(ra)+' %')+'</div>';
  h+='<div class="btnrow2"><button class="btn" data-a="openbul" data-v="c:'+c+'">Bulletins de la classe</button><button class="btn ghost" data-a="bullpdf" data-v="'+c+'">Télécharger le PDF de la classe</button></div>';
  h+='<div class="card list"><h3>Bulletin d’un élève · '+esc(M.cls(c).n)+'</h3>'+I.map(function(i){var g=M.genAvg(i,t);
    return '<button class="item" style="background:none;border:0;border-bottom:1px solid var(--line);text-align:left;width:100%" data-a="openbul" data-v="'+i+'"><div class="grow" style="flex:1;min-width:0"><div class="b">'+esc(M.STUD[i])+'</div><div class="small muted">Rang '+M.rankT(i,t)+' · '+(g==null&&M.hasNC(i,t)?'non classé':'bulletin officiel')+'</div></div><span class="pill '+(g==null?'info':g>=14?'ok':g<10?'bad':'info')+'">'+M.fm(g)+'</span></button>'}).join('')+'</div>';
  return h;
}
M.A.bbc=function(v){S().ui.bbc=v};
M.A.bullpdf=function(c){var s=S();if(s.ui.role!=='admin'||!M.can('eleves'))return 'keep';var l=M.SI(c);if(!l.length){M.toast('Classe vide.');return 'keep'}M.doBulPdf(l,s.ui.trim||1);return 'keep'};
M.views.bull=bullView;

/* ---------- menu et boutons d'accueil ---------- */
var om=M.menu;
M.menu=function(x){om(x);var u=S().ui;if(u.role==='admin'&&M.can('eleves'))x.push(['bull','Bulletins','star'])};
var oa=M.after;
M.after=function(){
  if(oa)oa();var u=S().ui;if(u.role!=='admin'||u.view!=='home')return;var st=document.querySelector('main .stack');if(!st||st.querySelector('.homebtn'))return;
  var L=[['dash','Tableau de bord']];if(M.can('eleves'))L.push(['bull','Bulletins']);if(M.can('edt'))L.push(['edtlab','Emplois du temps']);
  var b=document.createElement('div');b.className='btnrow2 homebtn';b.setAttribute('data-auto','1');
  b.innerHTML=L.map(function(x,k){return '<button class="btn'+(k?' ghost':'')+'" data-a="go" data-v="'+x[0]+'">'+esc(x[1])+'</button>'}).join('');
  st.insertBefore(b,st.firstChild);
};
})();
