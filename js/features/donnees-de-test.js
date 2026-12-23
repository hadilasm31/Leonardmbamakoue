/* Données de test : scénarios complets (parents à plusieurs enfants, absences,
   notes, clôture, remplacements, conflits…). Bouton sur l'écran de connexion. */
(function(){
'use strict';
var M=window.MC;if(!M)return;
var d=M.addDays,TINY='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
function S(){return M.S}
function clamp(v){return Math.max(0,Math.min(20,Math.round(v*4)/4))}
function ent(r,l,date,m){m=m||20;return {n:Math.round(r/m*2000)/100,r:r,m:m,l:l,d:date}}
function subj(c){return M.SJ(c).filter(function(s){return !s.cd})}
function setG(i,sid,t,a){S().grades[i][sid]['t'+t]=a}
var T1D=function(){return [d(-30),d(-12)]},T2D=['2027-01-12','2027-02-09'];
function profile(i,t,base,vary){var c=M.CL[i],ds=t===1?T1D():T2D;subj(c).forEach(function(s,k){var v=clamp(base+vary[k%vary.length]);setG(i,s.id,t,[ent(v,'Devoir '+(t===1?1:3),ds[0]),ent(clamp(v+0.5),t===1?'Devoir 2':'Composition',ds[1])])})}
function slotsOn(te,date){var wd=(new Date(date+'T12:00:00').getDay()+6)%7;return M.TSL(te).filter(function(x){return x[0]===wd})}
function nextDay(te,from){for(var n=from;n<from+21;n++){var dt=d(n);if(new Date(dt+'T12:00:00').getDay()!==0&&slotsOn(te,dt).length)return dt}return d(from)}
function teacher(id){return M.TEACH.filter(function(t){return t.id===id})[0]}
function pushN(k,t,x,sp,v){var s=S(),to=M.rcpt(sp);if(to!=='*'&&!to.length)return;s.notifs.unshift({i:M.nid(),ts:Date.now()-s.nc*1000,k:k,t:t,x:x,to:to,v:v||'notifs',ba:null,by:'Système',rd:[]})}

function load(){
  M.reseed();var s=S(),C=M.CL,today=d(0);

  /* ---- 1. Kévin (1ère D) : bon élève, tous les cas de notes ---- */
  subj('1d').forEach(function(sj){var b=M.subjAvg(0,sj.id,1);if(b==null)b=11;var dl=sj.id==='math'?3:sj.id==='fr'?-2.5:1;setG(0,sj.id,2,[ent(clamp(b+dl),'Devoir 3',T2D[0]),ent(clamp(b+dl+0.5),'Composition',T2D[1])])});
  var g0=s.grades[0];
  g0.svt.t1.push(Object.assign(ent(0,'DS 2',d(-6)),{st:'A'}));
  g0.eps.t1.push({n:0,r:0,m:20,l:'Test d’endurance',d:d(-8),st:'D'});
  g0.math.t1.push(ent(7,'Interrogation',d(-4),10));
  g0.math.t1.push(Object.assign(ent(12,'Devoir 3',d(-10)),{h:[{ts:Date.now()-864e5*3,by:'M. Ndong',from:'Absent · 0/20',to:'12/20',rt:true}]}));
  s.apr['0_math_1']='Très bon trimestre, de la régularité.';s.apr['0_fr_1']='Bons résultats, poursuivez vos efforts.';s.apr['0_svt_1']='Absent au DS 2 : rattrapage à prévoir.';

  /* ---- 2. Hervé (2nde A) : en difficulté, beaucoup d'absences ---- */
  profile(26,1,7,[1,-2,0,-1.5,2,-1,0.5,-2.5]);profile(26,2,5.5,[1,-2,0,-1.5,2,-1,0.5,-2.5]);

  /* ---- 3. Tatiana (3ème) : T1 entièrement NC (non classée), dispensé en EPS au T2 ---- */
  M.SUBJ.forEach(function(sj){if(s.grades[41][sj.id])setG(41,sj.id,1,[{n:0,r:0,m:20,l:'Devoir 1',d:d(-20),st:'NC'}])});
  profile(41,2,12,[1,-1,0,2,-2,0.5,1,-0.5]);s.grades[41].eps.t2=[{n:0,r:0,m:20,l:'Test d’endurance',d:T2D[0],st:'D'},ent(13,'Composition',T2D[1])];

  /* ---- 4. Jumeaux (3ème) : notes identiques => ex æquo « 1 ex » ---- */
  [34,35].forEach(function(i){profile(i,1,18.5,[0.5,-0.5,0,0.5,-1,0,0.5,-0.5]);profile(i,2,17.5,[0.5,-0.5,0,0.5,-1,0,0.5,-0.5])});

  /* ---- 5. Saisie incomplète en 3ème Français (alerte de clôture) ---- */
  [39,40,42,43].forEach(function(i){setG(i,'fr',1,[])});

  /* ---- 6. Absences et retards ---- */
  var A=s.absences,tid=function(){return 0};
  A.push({id:'dm1',sid:0,date:d(-3),s:'math',kind:'Absence',status:'Justifiée',motif:'Consultation médicale (certificat joint).'},
   {id:'dm2',sid:0,date:d(-1),s:'fr',kind:'Absence',status:'En attente',motif:'Rendez-vous familial, justificatif joint.',att:{n:'justificatif.png',t:'image/png',d:TINY}},
   {id:'dm3',sid:0,date:d(-2),s:'pc',kind:'Retard',min:10,status:'Non justifiée',motif:''});
  ['math','fr','svt','pc','ang','hg'].forEach(function(m,k){A.push({id:'dm1'+k,sid:26,date:today,s:m,kind:'Absence',status:'Non justifiée',motif:''})});
  A.push({id:'dm16',sid:26,date:d(-1),s:'ang',kind:'Retard',min:20,status:'Non justifiée',motif:''},
   {id:'dm20',sid:26,date:d(-35),s:'math',kind:'Absence',status:'Justifiée',motif:'Paludisme.'},{id:'dm21',sid:26,date:d(-34),s:'fr',kind:'Absence',status:'Justifiée',motif:'Paludisme.'},
   {id:'dm22',sid:26,date:d(-29),s:'svt',kind:'Absence',status:'Non justifiée',motif:''},{id:'dm23',sid:26,date:d(-28),s:'pc',kind:'Absence',status:'Non justifiée',motif:''},
   {id:'dm30',sid:26,date:'2027-01-13',s:'math',kind:'Absence',status:'Non justifiée',motif:''},{id:'dm31',sid:26,date:'2027-01-14',s:'fr',kind:'Absence',status:'Non justifiée',motif:''},
   {id:'dm40',sid:41,date:d(-6),s:'ang',kind:'Retard',min:5,status:'Justifiée',motif:'Panne de taxi.'},{id:'dm41',sid:41,date:d(-4),s:'svt',kind:'Retard',min:12,status:'Non justifiée',motif:''},
   {id:'dm50',sid:25,date:d(-2),s:'math',kind:'Absence',status:'Non justifiée',motif:''},{id:'dm51',sid:25,date:d(-9),s:'fr',kind:'Retard',min:8,status:'Justifiée',motif:'Réunion à la mairie.'});

  /* ---- 7. Évaluations annoncées (deux le même jour pour la 1ère D) ---- */
  s.evals.push({id:'dm_e1',c:'1d',s:'math',l:'Devoir surveillé n°3',ch:'Dérivées',d:d(5),tid:'ndong',by:'M. Ndong'},
   {id:'dm_e2',c:'1d',s:'fr',l:'Commentaire composé',ch:'Le roman réaliste',d:d(5),tid:'ella',by:'Mme Ella'},
   {id:'dm_e3',c:'1d',s:'svt',l:'Interrogation écrite',ch:'La digestion',d:d(9),tid:'ndong',by:'M. Ndong'},
   {id:'dm_e4',c:'2a',s:'math',l:'Contrôle',ch:'Équations',d:d(6),tid:'ndong',by:'M. Ndong'});
  pushN('cours','Évaluation annoncée · Mathématiques','Devoir surveillé n°3 (chapitre : Dérivées)',{cls:'1d'},'agenda');
  pushN('cours','Évaluation annoncée · Français','Commentaire composé (chapitre : Le roman réaliste)',{cls:'1d'},'agenda');
  pushN('autre','Alerte : deux évaluations le même jour','1ère D · Mathématiques et Français',{can:'edtw'},'agenda');

  /* ---- 8. Clôture des notes ---- */
  s.clo={1:{last:d(2)},2:{now:true,unl:[{ts:Date.now()-864e5*5,by:'Mme Mavoungou',why:'Correction d’une erreur de saisie en 2nde A'}]}};

  /* ---- 9. Enseignants absents et remplaçants ---- */
  var te=teacher('ndong'),dt=nextDay(te,1),sl=slotsOn(te,dt),rep=M.TEACH.filter(function(x){return x.id!==te.id&&sl.every(function(a){return !slotsOn(x,dt).some(function(b){return M.ov(a[1],b[1])})})}).sort(function(a,b){return (b.s===te.s)-(a.s===te.s)})[0];
  s.rempl.push({id:'dm_r1',tid:te.id,date:dt,rid:rep?rep.id:'',slots:sl.map(function(x){return [x[0],x[1],x[2],x[3]]}),by:'Mme Mavoungou',ts:Date.now()});
  var cs=[];sl.forEach(function(x){if(cs.indexOf(x[2])<0)cs.push(x[2])});
  cs.forEach(function(c){pushN('cours','Professeur absent · '+M.sub(te.s).n+' · '+M.cls(c).n,te.n+' est absent(e) le '+M.fdate(dt,true)+'. '+(rep?'Cours assuré par '+rep.n+'.':'Cours non assuré.'),{cls:c},'edt')});
  var te2=teacher('ella'),dt2=nextDay(te2,2),sl2=slotsOn(te2,dt2);
  s.rempl.push({id:'dm_r2',tid:te2.id,date:dt2,rid:'',slots:sl2.map(function(x){return [x[0],x[1],x[2],x[3]]}),by:'Mme Mavoungou',ts:Date.now()});
  var cs2=[];sl2.forEach(function(x){if(cs2.indexOf(x[2])<0)cs2.push(x[2])});
  cs2.forEach(function(c){pushN('cours','Professeur absent · '+M.sub(te2.s).n+' · '+M.cls(c).n,te2.n+' est absent(e) le '+M.fdate(dt2,true)+'. Cours non assuré : pas de remplaçant.',{cls:c},'edt')});

  /* ---- 10. Conflit d'emploi du temps (2nde A reprend le créneau de la 1ère D) ---- */
  var m0=s.edt['1d'][0][0];s.edt['2a'][0].push([m0[0],m0[1],m0[2]]);

  /* ---- 11. Ressources récentes, messages ---- */
  s.res.push({id:'dm_x1',c:'1d',s:'fr',t:'Fiche de révision : le récit',k:'Fiche',by:'Mme Ella',dt:today},{id:'dm_x2',c:'1d',s:'math',t:'Corrigé du devoir 2',k:'Corrigé',by:'M. Ndong',dt:d(-5)});
  s.threads.parent_26=[{id:'dm_t1',w:'M. Ndong (Mathématiques)',m:[{f:1,t:'Bonjour, Hervé cumule des absences non justifiées. Pouvons-nous en parler ?',ts:d(-1)},{f:0,t:'Bonjour, il était malade. Je vous envoie le justificatif.',ts:today}]}];
  s.threads.prof_ndong.push({id:'dm_t2',c:'2a',w:'Parent de Ibinga Hervé',m:[{f:1,t:'Bonjour, il était malade. Je vous envoie le justificatif.',ts:today}]});
  s.threads.parent_34=[{id:'dm_t3',w:'Mme Ella (Français)',m:[{f:1,t:'Félicitations : vos deux enfants sont premiers ex æquo de la classe.',ts:d(-1)}]}];

  /* ---- 12. Demandes (le destinataire décide) ---- */
  var T0=Date.now();
  s.dem=[
   {id:'dm_d1',k:'doc',sid:0,by:'Parent de Kévin',to:{pos:['admin','proviseur']},toLabel:'Administration',txt:'Pour un dossier d’inscription dans un autre établissement.',extra:{doc:'pass'},st:'En attente',dec:null,ts:T0-36e5},
   {id:'dm_d2',k:'rdv',sid:26,by:'Parent de Hervé',to:{pos:['proviseur']},toLabel:'Proviseur',txt:'Je souhaite parler des absences de mon fils.',extra:{when:d(3)},st:'En attente',dec:null,ts:T0-72e5},
   {id:'dm_d3',k:'aut',sid:25,by:'Parent de Cynthia',to:{pos:['sg','surv']},toLabel:'Surveillant général',txt:'Rendez-vous médical à l’hôpital régional.',extra:{when:d(2)},st:'En attente',dec:null,ts:T0-18e5},
   {id:'dm_d4',k:'note',sid:0,by:'Parent de Kévin',to:{tid:'ndong'},toLabel:'M. Ndong',txt:'Je pense qu’une question du devoir 2 a été mal corrigée.',extra:{eval:'Devoir 2',subj:'math'},st:'En attente',dec:null,ts:T0-9e5},
   {id:'dm_d5',k:'doc',sid:0,by:'Parent de Kévin',to:{pos:['admin','proviseur']},toLabel:'Administration',txt:'Certificat de scolarité pour la mutuelle.',extra:{doc:'cert'},st:'Acceptée',dec:{by:'M. Essono (Proviseur)',ts:T0-5e7,why:'Document disponible : vous pouvez le télécharger.',prop:''},ts:T0-9e7},
   {id:'dm_d6',k:'aut',sid:41,by:'Parent de Tatiana',to:{pos:['sg','surv']},toLabel:'Surveillant général',txt:'Sortie anticipée vendredi.',extra:{when:d(-3)},st:'Refusée',dec:{by:'Mme Obame (Surveillant général)',ts:T0-6e7,why:'Des évaluations sont prévues ce jour-là.',prop:''},ts:T0-1e8}];
  s.alr={};s.cfk={};s.dif={m:10,h:6};s.seuil=8;
  M.save();M.render();
  M.toast('Données de test chargées. Voir les comptes de démonstration.');
}
M.A.demoload=function(){
  var b=document.getElementById('dml');
  if(b&&b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Confirmer : remplace les données de cet appareil';b.className='btn danger block';return 'keep'}
  load();return 'keep';
};
})();
