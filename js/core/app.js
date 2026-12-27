(function(){
'use strict';
var KEY='mbamakoue-connect-v6';
var $=function(s){return document.querySelector(s)};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};

var IC={home:'M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',cal:'M3 5h18v16H3zM3 10h18M8 3v4M16 3v4',
star:'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',chat:'M4 5h16v11H9l-5 4z',
grid:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',book:'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11',
clock:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2',bell:'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4',
user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',euro:'M17 6a7 7 0 1 0 0 12M5 10h9M5 14h9',
folder:'M3 6h6l2 2h10v11H3z',check:'M4 12l5 5L20 6',users:'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2 20a7 7 0 0 1 14 0M17 11a3 3 0 1 0 0-6M18 14a6 6 0 0 1 4 6',
plus:'M12 5v14M5 12h14',back:'M15 5l-7 7 7 7',send:'M4 12l16-8-6 16-2-7z',alert:'M12 3l10 18H2zM12 10v5M12 18v.5',pen:'M4 20l4-1 11-11-3-3L5 16z'};
IC.news='M4 5h13v14H4zM17 8h3v9a2 2 0 0 1-2 2M7 9h7M7 13h7M7 16h4';IC.doc='M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7';IC.search='M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4';IC.shield='M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4';
function ic(n){return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="'+IC[n]+'"/></svg>'}

/* ---------- Données de base ---------- */
var SUBJ=[{id:'math',n:'Mathématiques',c:5,p:'M. Ndong'},{id:'svt',n:'SVT',c:5,p:'Mme Ondo'},{id:'pc',n:'Physique-Chimie',c:4,p:'M. Mouketou'},
{id:'fr',n:'Français',c:3,p:'Mme Ella'},{id:'ang',n:'Anglais',c:2,p:'M. Nguema'},{id:'hg',n:'Histoire-Géographie',c:2,p:'M. Ayo'},
{id:'philo',n:'Philosophie',c:2,p:'Mme Mintsa'},{id:'eps',n:'EPS',c:1,p:'M. Boussougou'}];
var SG0={math:'Sciences',svt:'Sciences',pc:'Sciences',fr:'Langues',ang:'Langues',hg:'Sciences humaines',philo:'Disciplines',eps:'Développement personnel'};SUBJ.forEach(function(x){x.g=SG0[x.id]});
var STUD=['Mbadinga Kévin','Ndong Ornella','Obame Jordan','Nzamba Grâce','Moussavou Steeve','Ondo Christelle','Mintsa Yann','Boussougou Laure','Ella Brice','Nguema Prisca','Ngoua Dieudonné','Mouketou Sarah','Ekomi Wilfried','Ayo Merveille',
'Obiang Parfait','Mba Estelle','Nzé Cédric','Mavoungou Aïcha','Bekale Rodrigue','Onanga Prisca','Ntoutoume Axel','Mengue Ruth','Allogho Franck','Eyeghe Divine',
'Mounguengui Lionel','Koumba Cynthia','Ibinga Hervé','Oyane Judith','Mezui Patrick','Ntsame Claire','Biyoghe Samuel','Nang Océane','Ovono Aristide','Edou Mireille',
'Engonga Josué','Mpaga Nadège','Abessolo Ryan','Ondo Flora','Mabika Cyril','Nkoghe Salomé','Moukagni Dany','Oyono Tatiana','Assoumou Gaël','Minko Esther'];
var CLASSES=[{id:'1d',n:'1ère D',b:'1D',c:'#0f6b43'},{id:'tc',n:'Tle C',b:'TC',c:'#1f5fa8'},{id:'2a',n:'2nde A',b:'2A',c:'#b98200'},{id:'3e',n:'3ème',b:'3E',c:'#8a3fa8'}];
var CL=[];[[14,'1d'],[10,'tc'],[10,'2a'],[10,'3e']].forEach(function(p){for(var k=0;k<p[0];k++)CL.push(p[1])});
function SI(c){var o=[];CL.forEach(function(x,i){if(x===c&&!isOut(i))o.push(i)});return o}
function cls(c){for(var i=0;i<CLASSES.length;i++)if(CLASSES[i].id===c)return CLASSES[i];return CLASSES[0]||{id:'',n:'—',b:'',c:'#888888'}}
/* Chaque enseignant : sa matière, ses classes affectées et ses créneaux [jour, heure, classe, salle] */
var TEACH=[
 {id:'ndong',n:'M. Ndong',s:'math',cl:['1d','tc','2a'],sl:[[0,'07:30–09:30','1d','Salle 12'],[2,'09:45–11:45','1d','Salle 12'],[3,'12:00–14:00','1d','Salle 12'],[0,'09:45–11:45','tc','Salle 8'],[4,'09:45–11:45','tc','Salle 8'],[1,'07:30–09:30','2a','Salle 4'],[5,'07:30–09:30','2a','Salle 4']]},
 {id:'ella',n:'Mme Ella',s:'fr',cl:['1d','2a','3e'],sl:[[0,'09:45–11:45','1d','Salle 12'],[4,'07:30–09:30','1d','Salle 12'],[3,'09:45–11:45','2a','Salle 4'],[1,'12:00–14:00','3e','Salle 2']]},
 {id:'nguema',n:'M. Nguema',s:'ang',cl:['1d','tc','3e'],sl:[[1,'09:45–11:45','1d','Salle 12'],[5,'07:30–09:30','1d','Salle 12'],[2,'07:30–09:30','tc','Salle 8'],[4,'07:30–09:30','3e','Salle 2']]}];
var CLASSE='1ère D';var HL=false;
function nowIn(t){var d=new Date(),m=d.getHours()*60+d.getMinutes(),p=t.split('–').map(function(z){return +z.slice(0,2)*60+ +z.slice(3,5)});return m>=p[0]&&m<=p[1]}
var NCAT=['Actualité','Résultats','Événement','Sport','Culture','Vie scolaire','Autre actualité'];
/* un enseignant peut avoir plusieurs matières : « aff » = liste des [classe, matière] qu'il enseigne */
function affOf(t){return t.aff||(t.cl||[]).map(function(c){return [c,t.s]})}
function teaches(t,c,s){return !!t&&!t.off&&affOf(t).some(function(a){return a[0]===c&&a[1]===s})}
function subsOf(t){var o=[];affOf(t).forEach(function(a){if(o.indexOf(a[1])<0)o.push(a[1])});if(!o.length&&t.s)o.push(t.s);return o}
/* professeur connecté : la matière choisie en haut de l'écran détermine ses classes */
function T(){var t=TEACH.filter(function(x){return x.id===S.ui.tid})[0]||TEACH[0]||{id:'',n:'—',s:'',cl:[],sl:[]};
  if(S.ui.role!=='prof')return t;var L=subsOf(t),s=L.indexOf(S.ui.psub)>-1?S.ui.psub:L[0];
  return Object.assign({},t,{s:s,cl:affOf(t).filter(function(a){return a[1]===s}).map(function(a){return a[0]}),all:t})}
function psubChips(){if(S.ui.role!=='prof')return '';var t=T(),L=subsOf(t.all||t);if(L.length<2)return '';
  return '<div class="chips" role="tablist" aria-label="Matière">'+L.map(function(x){return '<button class="chip" data-a="psub" data-v="'+esc(x)+'" aria-pressed="'+(x===t.s)+'">'+esc(sub(x).n)+'</button>'}).join('')+'</div>'}
function who(){return S.ui.name||''}
function MY(){return S.ui.sid||0}
function MYC(){return CL[MY()]}
function EC(){return S.ui.role==='admin'?(S.ui.acls!=='all'?S.ui.acls:((CLASSES[0]||{}).id||'')):MYC()}
function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(16)}
function can(x){return S.ui.role==='admin'&&POS[S.ui.pos].can.split(' ').indexOf(x)>-1}
function EDTF(c){return (S.edt&&S.edt[c])||[[],[],[],[],[],[]]}
function clsChips(){var a=S.ui.acls||'all';if(a==='all')a=(CLASSES[0]||{}).id;return '<div class="chips">'+CLASSES.map(function(k){return '<button class="chip" data-a="acls" data-v="'+k.id+'" aria-pressed="'+(a===k.id)+'">'+k.n+'</button>'}).join('')+'</div>'}
/* Fonctions de direction : ce que chacune voit (can) et peut faire (…w = écriture) */
var POS={
 proviseur:{n:'Proviseur',home:['eleves','moy','abs','just','ens','lost'],avgs:1,can:'eleves ann annw abs fees edt res agenda agendaw lost add journal annee suivi rapport imp diff taux conf rempl struct susp',d:['Supervise l’ensemble de la vie de l’établissement','Publie les annonces officielles et fixe le calendrier','Consulte élèves, résultats, absences et scolarité','Suit les moyennes de chaque classe']},
 de:{n:'Directeur des études',home:['moy','eleves','ens','devoirs'],avgs:1,can:'eleves photo edt edtw cfg conduite res agenda agendaw ann annw abs journal clo suivi rapport seuil imp diff taux rempl conf struct susp comptes add absw fees feesw lost lostw annee editel',d:['Pilote le suivi pédagogique et les résultats','Consulte les emplois du temps de toutes les classes','Contrôle les cours et documents publiés','Planifie examens, conseils de classe et bulletins','Administre les comptes, les fiches des élèves et les accès des parents']},
 sg:{n:'Surveillant général',home:['abs','just','lost','eleves'],can:'eleves photo abs absw lost lostw agenda ann annw conduite condw adds rapport seuil diff struct',d:['Gère la discipline, les absences et les retards','Valide les justificatifs des absences','Remet les objets perdus à leurs propriétaires','Publie les consignes de vie scolaire']},
 dvs:{n:'Directeur de la vie scolaire',home:['abs','just','ann','lost'],can:'eleves photo abs absw lost lostw ann annw agenda agendaw adds rapport diff struct',d:['Anime la vie des élèves et le climat scolaire','Suit assiduité et ponctualité','Organise les activités et événements','Communique avec élèves et familles']},
 surv:{n:'Surveillant',home:['abs','just','lost','eleves'],can:'eleves photo abs absw lost lostw agenda conduite condw adds rapport seuil diff struct',d:['Suit les présences, les retards et la discipline','Inscrit les nouveaux élèves et fixe leur statut','Remet les objets perdus à leurs propriétaires','Rédige les attestations d’assiduité avec le Surveillant général']},
 admin:{n:'Administrateur',home:['comptes','ens','eleves','lost'],can:'eleves photo edtw comptes add ann annw abs absw fees feesw edt res agenda agendaw lost lostw journal annee imp conf struct susp editel',d:['Crée, suspend et réinitialise les comptes','Rattache chaque compte à son profil (classe, enfant, matières)','Accède à toutes les rubriques de l’application']}};
var ACC0=[['k.mbadinga','Eleve@123','Mbadinga Kévin','eleve',{sid:0}],['p.obiang','Eleve@123','Obiang Parfait','eleve',{sid:14}],
 ['parent.mbadinga','Parent@123','Parent de Mbadinga Kévin','parent',{sid:0}],['parent.obiang','Parent@123','Parent de Obiang Parfait','parent',{sid:14}],
 ['ndong','Prof@123','M. Ndong','prof',{tid:'ndong'}],['ella','Prof@123','Mme Ella','prof',{tid:'ella'}],['nguema','Prof@123','M. Nguema','prof',{tid:'nguema'}],
 ['proviseur','Proviseur@1','M. Essono','staff',{pos:'proviseur'}],['de','Etudes@123','Mme Mavoungou','staff',{pos:'de'}],['sg','Surveil@123','M. Ibinga','staff',{pos:'sg'}],['surv','Surveille@456','M. Obame','staff',{pos:'surv'}],
 ['dvs','VieScol@123','Mme Nzigou','staff',{pos:'dvs'}],
 ['famille.mbadinga','Parent@123','Parent de Kévin, Hervé et Tatiana (3 enfants)','parent',{sid:0,kids:[0,26,41]}],['parent.jumeaux','Parent@123','Parent de Josué et Nadège (jumeaux, même classe)','parent',{sid:34,kids:[34,35]}],['parent.duo','Parent@123','Parent de Parfait et Cynthia (2 classes)','parent',{sid:14,kids:[14,25]}],['h.ibinga','Eleve@123','Ibinga Hervé','eleve',{sid:26}],['j.engonga','Eleve@123','Engonga Josué','eleve',{sid:34}],['t.oyono','Eleve@123','Oyono Tatiana','eleve',{sid:41}],['admin','Admin@2026','Administrateur système','staff',{pos:'admin'}]];
function ok(){if(S.ui.role==='prof'&&S.ui.cls&&T().cl.indexOf(S.ui.cls)>-1)return true;toast('Accès refusé : classe non affectée.');return false}
function U(r){return {role:r,view:'home',trim:1,day:null,thread:null,filt:'all',appel:null,q:'',cls:null,tid:null,acls:'all',lf:'all',pick:null,name:null,sid:0,pos:null,sub:null,acc:null}}
function tkey(){return S.ui.role==='prof'?'prof_'+S.ui.tid:(S.ui.role==='eleve'||S.ui.role==='parent')?S.ui.role+'_'+S.ui.sid:S.ui.role}
var DAYS=['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];
var EDT=[
 [['07:30–09:30','math','Salle 12'],['09:45–11:45','fr','Salle 12'],['12:00–14:00','svt','Labo 1']],
 [['07:30–09:30','pc','Labo 2'],['09:45–11:45','ang','Salle 12'],['12:00–14:00','hg','Salle 12']],
 [['07:30–09:30','svt','Labo 1'],['09:45–11:45','math','Salle 12']],
 [['07:30–09:30','philo','Salle 12'],['09:45–11:45','pc','Labo 2'],['12:00–14:00','math','Salle 12']],
 [['07:30–09:30','fr','Salle 12'],['09:45–11:45','svt','Labo 1'],['12:00–14:00','eps','Terrain']],
 [['07:30–09:30','ang','Salle 12'],['09:45–11:45','hg','Salle 12']]];
function sub(id){for(var i=0;i<SUBJ.length;i++)if(SUBJ[i].id===id)return SUBJ[i];return SUBJ[0]||{id:'',n:'—',c:0,p:'',g:'Disciplines'}}
function pad(n){return n<10?'0'+n:''+n}
function iso(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function addDays(n){var d=new Date();d.setDate(d.getDate()+n);return iso(d)}
function fdate(s,long){var d=new Date(s+'T12:00:00');if(isNaN(d))return '';var n=d.toLocaleDateString('fr-FR',{day:'2-digit',month:'2-digit',year:'numeric'});return long?d.toLocaleDateString('fr-FR',{weekday:'long'})+' '+n:n}
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

function seed0(){
  var r=rng(2026),g={};
  STUD.forEach(function(_,i){var a=8+r()*8;g[i]={};SUBJ.forEach(function(s){
    var arr=[];['Devoir 1','Interrogation','Devoir 2'].forEach(function(l,k){var v=Math.max(2,Math.min(20,a+(r()-.5)*7));arr.push({n:Math.round(v*4)/4,l:l,d:addDays(-40+k*12)})});
    g[i][s.id]={t1:arr,t2:[],t3:[]}})});
  return {
    ui:{role:null,view:'home',trim:1,day:null,thread:null,filt:'all',appel:null,q:''},
    grades:g,
    homework:[
      {id:'h1',s:'math',t:'Exercices 4 à 9 : dérivées',d:addDays(1),note:'Rédiger les calculs complets.',done:false},
      {id:'h2',s:'fr',t:'Commentaire composé du texte étudié',d:addDays(3),note:'Une page minimum.',done:false},
      {id:'h3',s:'pc',t:'Compte rendu du TP sur les solutions',d:addDays(6),note:'',done:true},
      {id:'h4',s:'ang',t:'Learn the irregular verbs list',d:addDays(2),note:'',done:false}],
    absences:[
      {id:'a1',sid:0,date:addDays(-9),s:'math',kind:'Absence',status:'Non justifiée',motif:''},
      {id:'a2',sid:0,date:addDays(-20),s:'svt',kind:'Retard',status:'Justifiée',motif:'Problème de transport.'},
      {id:'a3',sid:3,date:addDays(-5),s:'fr',kind:'Absence',status:'Non justifiée',motif:''},
      {id:'a4',sid:6,date:addDays(-3),s:'pc',kind:'Retard',status:'Non justifiée',motif:''}],
    ann:[
      {id:'n1',t:'Composition du 1er trimestre',x:'Les compositions auront lieu selon le calendrier affiché dans l\'agenda. Merci de vous munir du matériel nécessaire.',aud:'Tous',d:addDays(-2),by:'Administration'},
      {id:'n2',t:'Réunion des parents d\'élèves',x:'Une réunion est organisée à l\'établissement. La présence d\'un parent ou tuteur par élève est souhaitée.',aud:'Parents',d:addDays(-6),by:'Administration'},
      {id:'n3',t:'Conseil de classe',x:'Les enseignants doivent déposer leurs notes avant la date limite.',aud:'Enseignants',d:addDays(-8),by:'Administration'}],
    threads:{
      eleve:[{id:'t1',w:'M. Ndong (Mathématiques)',m:[{f:0,t:'Bonjour, pouvez-vous me réexpliquer l\'exercice 6 ?',ts:addDays(-2)},{f:1,t:'Bonjour Kévin, nous le reprendrons au prochain cours.',ts:addDays(-2)}]},
             {id:'t2',w:'Administration',m:[{f:1,t:'Votre dossier scolaire est à jour.',ts:addDays(-10)}]}],
      parent:[{id:'t3',w:'Professeur principal',m:[{f:1,t:'Bonjour, votre enfant progresse bien ce trimestre.',ts:addDays(-4)}]},
              {id:'t4',w:'Administration',m:[{f:1,t:'La réunion des parents d’élèves aura lieu prochainement.',ts:addDays(-7)}]}],
      prof:[{id:'t5',w:'Administration',m:[{f:1,t:'Rappel : saisie des notes du 1er trimestre à terminer.',ts:addDays(-1)}]},
            {id:'t6',w:'Parent de Ndong Ornella',m:[{f:1,t:'Pouvez-vous me recevoir cette semaine ?',ts:addDays(-3)}]}],
      admin:[{id:'t7',w:'M. Ndong (Mathématiques)',m:[{f:1,t:'Les notes de la classe sont saisies.',ts:addDays(-1)}]},
             {id:'t8',w:'Parent de Mbadinga Kévin',m:[{f:1,t:'Je souhaite un justificatif de scolarité.',ts:addDays(-2)}]}]},
    events:[
      {id:'e1',d:'2026-12-07',t:'Début des compositions du 1er trimestre',k:'Examen'},
      {id:'e2',d:'2026-12-12',t:'Conseil de classe 1ère D',k:'Réunion'},
      {id:'e3',d:'2026-12-18',t:'Remise des bulletins',k:'Scolarité'},
      {id:'e4',d:'2026-12-19',t:'Début des vacances de fin d\'année',k:'Vacances'},
      {id:'e5',d:'2027-01-04',t:'Reprise des cours',k:'Cours'}],
    res:[
      {id:'r1',s:'math',t:'Cours : dérivation et applications',k:'Cours (PDF)',by:'M. Ndong'},
      {id:'r2',s:'math',t:'Série d\'exercices n°3',k:'Exercices',by:'M. Ndong'},
      {id:'r3',s:'svt',t:'Fiche de révision : la cellule',k:'Fiche',by:'Mme Ondo'},
      {id:'r4',s:'fr',t:'Méthode du commentaire composé',k:'Méthode',by:'Mme Ella'},
      {id:'r5',s:'pc',t:'Annales : solutions et dosages',k:'Annales',by:'M. Mouketou'}],
    fees:[
      {id:'f1',l:'Inscription',a:15000,due:addDays(-60),st:'paid'},
      {id:'f2',l:'Tranche 1',a:25000,due:addDays(-20),st:'paid'},
      {id:'f3',l:'Tranche 2',a:25000,due:addDays(10),st:'due'},
      {id:'f4',l:'Tranche 3',a:25000,due:addDays(60),st:'due'}]
  };
}
function seed(){restoreOrig();var o=seed0(),d=addDays;
 o.ui=U(null);
 o.absences.forEach(function(a){if(a.kind==='Retard')a.min=a.id==='a2'?15:a.id==='a4'?10:20});
 o.news=[{id:'w1',k:'Actualité',t:'Bienvenue aux élèves : début de l’année scolaire',x:'La direction souhaite une excellente année à tous les élèves, parents et enseignants. Rappelons nos valeurs : travail, discipline, réussite.',d:d(-3),by:'Direction',un:true},
 {id:'w2',k:'Résultats',t:'Félicitations aux majors des compositions',x:'Les meilleurs élèves de chaque classe seront reçus par le proviseur lors de la remise des bulletins.',d:d(-5),by:'Direction des études'},
 {id:'w3',k:'Sport',t:'Tournoi de football inter-classes',x:'Les inscriptions sont ouvertes auprès du professeur d’EPS. Les matchs auront lieu le samedi matin sur le terrain de l’établissement.',d:d(-6),by:'Vie scolaire'},
 {id:'w4',k:'Culture',t:'Journée culturelle : concours de poésie et de théâtre',x:'Les élèves volontaires peuvent proposer leur participation à leur professeur de français.',d:d(-9),by:'Vie scolaire'}];
 o.accounts=ACC0.map(function(a){return {u:a[0],h:hash(a[0]+':'+a[1]),n:a[2],r:a[3],sid:a[4].sid,kids:a[4].kids,tid:a[4].tid,pos:a[4].pos,off:false}});
 o.threads.eleve_0=o.threads.eleve;o.threads.parent_0=o.threads.parent;delete o.threads.eleve;delete o.threads.parent;
 o.homework.forEach(function(h){h.c='1d'});o.res.forEach(function(r){r.c='1d'});o.events[1].c='1d';
 o.homework.push({id:'h5',c:'tc',s:'math',t:'Exercices sur les intégrales',d:d(2),note:'',done:false},{id:'h6',c:'2a',s:'math',t:'Problèmes sur les équations',d:d(4),note:'',done:false},{id:'h7',c:'3e',s:'fr',t:'Rédaction : mon quartier',d:d(3),note:'',done:false});
 o.res.push({id:'r6',c:'tc',s:'math',t:'Cours : les intégrales',k:'Cours (PDF)',by:'M. Ndong'},{id:'r7',c:'2a',s:'math',t:'Programmation du trimestre',k:'Programmation',by:'M. Ndong'},{id:'r8',c:'3e',s:'fr',t:'Cours : le récit',k:'Cours (PDF)',by:'Mme Ella'});
 o.absences.push({id:'a5',sid:15,date:d(-4),s:'math',kind:'Absence',status:'Non justifiée',motif:''},{id:'a6',sid:26,date:d(-2),s:'fr',kind:'Retard',status:'Non justifiée',motif:''});
 delete o.threads.prof;
 TEACH.forEach(function(t){o.threads['prof_'+t.id]=[{id:'tp'+t.id,w:'Administration',m:[{f:1,t:'Rappel : saisie des notes du 1er trimestre à terminer.',ts:d(-1)}]}]});
 o.threads.prof_ndong.push({id:'t6',c:'1d',w:'Parent de Ndong Ornella',m:[{f:1,t:'Pouvez-vous me recevoir cette semaine ?',ts:d(-3)}]});
 o.lost=[{id:'l1',k:'found',t:'Veste bleue marine',cat:'Vêtement',pl:'Cour centrale',x:'Taille M, trouvée près du préau.',d:d(-1),st:'open',by:'Vie scolaire'},
 {id:'l2',k:'lost',t:'Calculatrice Casio fx-92',cat:'Électronique',pl:'Salle 8',x:'Nom gravé au dos : Obiang.',d:d(-2),st:'open',by:'Obiang Parfait'},
 {id:'l3',k:'found',t:'Trousse rouge',cat:'Sac / Trousse',pl:'Bibliothèque',x:'',d:d(-4),st:'claimed',cl:'Mba Estelle',by:'Vie scolaire'},
 {id:'l4',k:'lost',t:'Clé avec porte-clés vert',cat:'Clés / Badge',pl:'Terrain de sport',x:'',d:d(-8),st:'returned',by:'M. Boussougou'}];
 seedExtra(o);migrate(o);
 return o}
var ORIG={stud:STUD.slice(),cl:CL.slice(),classes:JSON.stringify(CLASSES),teach:JSON.stringify(TEACH),subj:JSON.stringify(SUBJ)};
var S=load();
function load(){try{var v=localStorage.getItem(KEY)||localStorage.getItem('mbamakoue-connect-v5');if(v){var o=JSON.parse(v);if(o&&o.ui&&o.grades&&o.accounts&&o.news&&o.stud&&o.cfg){syncRefs(o);migrate(o);return o}}}catch(e){}return seed()}
var _sw=0;function save(){try{if(window.MC&&MC.onSave)MC.onSave()}catch(x){}try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){var t=Date.now();if(t-_sw>8000){_sw=t;try{toast('Stockage de l’appareil plein : exportez une sauvegarde ou retirez des photos.')}catch(x){}}}}

/* ---------- Calculs ---------- */
/* Moyenne d'une matière : (somme des notes brutes ÷ somme des barèmes) × 20.
   3 notes /20 → somme ÷ 3 ; 2 notes /20 + 1 note /10 → somme ÷ 2,5 ; tout barème est accepté. */
function avg(a){if(!a.length)return null;var t=0,m=0;a.forEach(function(x){if(x.st==='D'||x.st==='NC')return;var b=+x.m||20,r=x.r!=null?+x.r:x.n*b/20;if(isNaN(r))return;t+=r;m+=b});return m?t/m*20:null}
function fm(v){return v==null?'—':(Math.round(v*100)/100).toFixed(2).replace('.',',')}
function subjAvg(sid,s,t){if(s==='cond')return condNote(sid,t);var g=S.grades[sid]&&S.grades[sid][s];return g?avg(g['t'+t]):null}
function genAvg(sid,t){var n=0,c=0;SJ(CL[sid]).forEach(function(s){var v=subjAvg(sid,s.id,t);if(v!=null){n+=v*s.c;c+=s.c}});return c?n/c:null}
function cnt_(x){return x.st!=='D'&&x.st!=='NC'}
/* rang avec ex æquo : moyennes égales à 2 décimales près => même rang, affiché « 1 ex » */
function rankX(sid,f){var m=f(sid);if(m==null)return null;var r=1,ex=0,b=Math.round(m*100);SI(CL[sid]).forEach(function(i){if(i===sid)return;var o=f(i);if(o==null)return;var a=Math.round(o*100);if(a>b)r++;else if(a===b)ex++});return {r:r,ex:ex}}
function rkTxt(o){return o?o.r+(o.ex?' ex':''):'—'}
function rankT(sid,t){return rkTxt(rankX(sid,function(i){return genAvg(i,t)}))}
function rankST(sid,s,t){return rkTxt(rankX(sid,function(i){return subjAvg(i,s,t)}))}
function rank(sid,t){var o=rankX(sid,function(i){return genAvg(i,t)});return o?o.r:null}
function hasNC(sid,t){return SUBJ.some(function(s){var g=S.grades[sid]&&S.grades[sid][s.id];return g&&g['t'+t].some(function(x){return x.st==='NC'})})}
/* clôture des notes */
function cloOf(t){return (S.clo&&S.clo[t])||{}}
function isClosed(t){var c=cloOf(t);if(c.open)return false;if(c.now)return true;return !!(c.last&&iso(new Date())>c.last)}
function lockedMsg(){if(S.ui.role==='prof'&&isClosed(S.ui.trim)){toast('Les notes du trimestre '+S.ui.trim+' sont clôturées. Contactez le Directeur des études.');return true}return false}
function evTxt(x){return x.st==='D'?'Dispensé':x.st==='NC'?'NC':x.st==='A'?'Absent (0)':(x.m&&x.m!==20?fm(x.r)+'/'+x.m:fm(x.n))}
var APT=[[16,['Excellent trimestre, félicitations.','Résultats remarquables, continuez ainsi.','Très bon travail, élève sérieux et brillant.']],[14,['Très bon trimestre, de la régularité.','Bons résultats, poursuivez vos efforts.','Travail sérieux, de belles réussites.']],[12,['Assez bon travail, peut viser plus haut.','Résultats satisfaisants, restez régulier.','Des progrès à confirmer.']],[10,['Résultats passables, plus d’efforts attendus.','Peut mieux faire avec plus de travail personnel.','Participation à améliorer.']],[8,['Résultats insuffisants, il faut travailler davantage.','Des lacunes à combler, revoir les bases.','Manque de travail, se reprendre rapidement.']],[0,['Résultats très faibles, un sursaut est indispensable.','Travail insuffisant, soutien et assiduité nécessaires.','Doit impérativement fournir plus d’efforts.']]];
function csize(sid){return SI(CL[sid]).length}
function appr(v){if(v==null)return '—';return v>=16?'Excellent':v>=14?'Bien':v>=12?'Assez bien':v>=10?'Passable':v>=8?'Insuffisant':'Faible'}
function tone(v){return v==null?'':v>=14?'ok':v>=10?'info':'bad'}
function money(n){return n.toLocaleString('fr-FR').replace(/ | /g,' ')+' FCFA'}
function uid(p){return p+Math.random().toString(36).slice(2,8)}
function myId(){return 0}

/* ---------- Profils et navigation ---------- */
var ROLES={
 eleve:{n:'Élève',d:'Notes, emploi du temps, devoirs',who:'Kévin Mbadinga',sub:CLASSE},
 parent:{n:'Parent / tuteur',d:'Suivi de la scolarité de votre enfant',who:'Parent de Kévin Mbadinga',sub:CLASSE},
 prof:{n:'Enseignant',d:'Saisie des notes, appel, devoirs',who:'Enseignant',sub:'Vos classes affectées'},
 admin:{n:'Administration',d:'Vue d\'ensemble, annonces, scolarité',who:'Direction',sub:'C.E.S Léonard Mbamakoue'}};
var TB={home:['Accueil','home'],eleves:['Élèves','users'],bull:['Bulletins','star'],ann:['Annonces','bell'],edt:['Cours','cal'],abs:['Absences','clock'],fees:['Scolarité','euro'],comptes:['Comptes','shield'],msg:['Messages','chat'],plus:['Plus','grid']};
var PT={proviseur:'home eleves bull msg plus',de:'home eleves edt msg plus',sg:'home abs eleves msg plus',dvs:'home abs bull msg plus',admin:'home comptes eleves msg plus',surv:'home abs eleves msg plus'};
function tabs(){
  var m=['msg','Messages','chat'];
  if(S.ui.role==='admin')return PT[S.ui.pos].split(' ').map(function(k){return [k,TB[k][0],TB[k][1]]});
  if(S.ui.role==='prof')return [['home','Accueil','home'],['edt','Cours','cal'],['notes','Notes','pen'],m,['plus','Plus','grid']];
  return [['home','Accueil','home'],['edt','Cours','cal'],['notes','Notes','star'],m,['plus','Plus','grid']];
}
function plusItems0(){
  var r=S.ui.role,L=['lost','Objets perdus','search'];
  if(r==='prof')return [['appel','Appel','check'],['devoirs','Devoirs','book'],['res','Cours et documents','folder'],['abs','Absences','clock'],['actu','Actualités','news'],['ann','Annonces','bell'],['agenda','Agenda','cal'],L,['profil','Profil','user']];
  if(r==='admin'){var tk=PT[S.ui.pos].split(' ');return [['abs','Absences','clock'],['edt','Emplois du temps','cal'],['res','Ressources','folder'],['agenda','Agenda','cal'],['ann','Annonces','bell'],['eleves','Élèves','users'],['cfg','Matières et coefficients','pen'],['conduite','Conduite','shield'],['add','Ajouter','plus'],['actu','Actualités','news'],L].filter(function(x){return tk.indexOf(x[0])<0&&(x[0]==='lost'||x[0]==='actu'||can(x[0]))}).concat([['profil','Profil','user']])}
  return [['devoirs','Devoirs','book'],['abs','Absences','clock'],['bulletin','Bulletin','doc'],['actu','Actualités','news'],['ann','Annonces','bell'],['agenda','Agenda','cal'],['res','Ressources','folder'],L,['profil','Profil','user']];
}
var TITLES={home:'Accueil',edt:'Emploi du temps',notes:'Notes et bulletin',msg:'Messages',plus:'Menu',devoirs:'Devoirs',abs:'Absences et retards',ann:'Annonces',agenda:'Agenda',res:'Ressources',fees:'Scolarité',profil:'Profil',eleves:'Élèves',appel:'Faire l’appel',lost:'Objets perdus',comptes:'Comptes et accès',actu:'Actualités',bulletin:'Bulletin scolaire',cfg:'Matières et coefficients',conduite:'Conduite et discipline',add:'Ajouter',notifs:'Notifications',journal:'Journal d’activité',annee:'Années scolaires',docs:'Documents officiels'};
function isTab(v){return tabs().some(function(t){return t[0]===v})}

/* ---------- Rendu ---------- */
function render(){
  document.documentElement.setAttribute('data-theme',S.theme||(hourDark()?'dark':'light'));
  var sh=$('#shell'),R=S.ui.role;sh.className='';document.body.className=(R==='eleve'||R==='parent')?'eleve':'';
  if(!R){sh.innerHTML=loginView();afterRender();return}
  var P=R==='prof';
  if(P&&(!S.ui.cls||T().cl.indexOf(S.ui.cls)<0)){
    sh.innerHTML='<header class="top"><div class="logo-s" role="img" aria-label="Logo de l’établissement"></div><div class="grow" style="flex:1;min-width:0"><div class="sub">'+esc(T().n)+' · '+esc(sub(T().s).n)+'</div><h1>Mes classes</h1></div>'+themeBtn()+bellBtn()+'<button class="iconbtn" data-a="logout" aria-label="Se déconnecter">'+ic('back')+'</button></header><main id="main"><div class="stack">'+psubChips()+classesView()+'</div></main>';sh.className='pick';afterRender();return}
  var v=S.ui.view;if(v==='notes'&&R==='admin')v=S.ui.view='eleves';
  var title=TITLES[v]||'';
  if(v==='notes'&&P)title='Saisie des notes';
  if(v==='res'&&P)title='Documents de la classe';
  if(v==='msg'&&S.ui.thread){var th=thread(S.ui.thread);title=th?th.w:title}
  var back=(!isTab(v)&&v!=='plus')||(v==='msg'&&S.ui.thread);
  var sb=P?cls(S.ui.cls).n+' · '+sub(T().s).n:(S.ui.sub||ROLES[R].sub);
  var h='<header class="top">'+(back?'<button class="iconbtn" data-a="back" aria-label="Retour">'+ic('back')+'</button>':'<div class="logo-s" role="img" aria-label="Logo de l’établissement"></div>')+
   '<div class="grow" style="flex:1;min-width:0"><div class="sub">'+esc(sb)+'</div><h1>'+esc(title)+'</h1></div>'+themeBtn()+bellBtn()+'<button class="iconbtn" style="border:0;background:none;padding:0;width:auto" data-a="go" data-v="profil" aria-label="Mon profil">'+av(pk(),S.ui.name||'',40)+'</button></header>';
  var lock=P?'<div class="lock">'+ic('shield')+'<span class="lt">Espace verrouillé : <b>'+esc(cls(S.ui.cls).n)+'</b> · '+SI(S.ui.cls).length+' élèves</span><button class="lockbtn" data-a="chcls">Changer de classe</button></div>':'';
  var body=(window.MC&&MC.views[v])||({home:homeView,edt:edtView,notes:notesView,msg:msgView,plus:plusView,devoirs:devoirsView,abs:absView,ann:annView,agenda:agendaView,res:resView,fees:feesView,profil:profilView,eleves:elevesView,appel:appelView,lost:lostView,comptes:comptesView,actu:actuView,bulletin:bulletinView,cfg:cfgView,conduite:conduiteView,add:addView,notifs:notifsView,journal:journalView,annee:anneeView,docs:docsView})[v]||homeView;
  var cur=isTab(v)?v:'plus';
  var nav='<nav class="nav" aria-label="Navigation">'+tabs().map(function(t){return '<button data-a="tab" data-v="'+t[0]+'"'+(cur===t[0]?' aria-current="true"':'')+'>'+ic(t[2])+t[1]+'</button>'}).join('')+'</nav>';
  sh.innerHTML=h+'<main id="main"><div class="stack">'+lock+psubChips()+kidbar()+body()+'</div></main>'+nav+side();sh.className='app';afterRender();
}
function startSession(a){
  S.ui=U(a.r==='staff'?'admin':a.r);S.ui.name=a.n;S.ui.acc=a.u;
  if(a.r==='prof'){S.ui.tid=a.tid;S.ui.sub=sub(T().s).n}
  else if(a.r==='staff'){S.ui.pos=a.pos;S.ui.sub=POS[a.pos].n}
  else{if(a.r==='parent'){S.ui.kids=((a.kids&&a.kids.length)?a.kids.slice():[a.sid]).filter(function(k){return !(S.info[k]||{}).excl});if(!S.ui.kids.length)S.ui.kids=[a.sid];S.ui.sid=S.ui.kids[0]}else S.ui.sid=a.sid;S.ui.sub=cls(CL[S.ui.sid]).n+(a.r==='parent'?' · parent de '+STUD[S.ui.sid].split(' ').slice(1).join(' '):'')}
  toast('Bienvenue, '+a.n)
}
function loginView(){
  var vb=window.MC&&MC.verifBox?MC.verifBox():'',low=vb.indexOf('<details')===0;
  return '<div class="login"><div class="login-in">'+(low?'':vb)+'<div class="biglogo" role="img" aria-label="Logo C.E.S Léonard Mbamakoue"></div><div style="text-align:center"><h1>C.E.S Léonard Mbamakoue</h1><p class="muted">Makokou · Travail · Discipline · Réussite</p></div>'+
  '<div class="card logobg"><h3>Connexion</h3><label for="lu">Identifiant</label><input id="lu" autocomplete="username" autocapitalize="none" spellcheck="false"><label for="lp">Mot de passe</label><input id="lp" type="password" autocomplete="current-password"><button class="btn block" style="margin-top:14px" data-a="auth">Se connecter</button><p class="xs muted" style="margin:10px 0 0;text-align:center">Mot de passe oublié ? Adressez-vous à l’administration.<br>Version du 26 décembre · n° 17</p></div>'+
  (low?vb:'')+
  (window.MB_CLOUD?'':'<details class="card"><summary class="b">Comptes de démonstration</summary><p class="xs muted">Touchez un compte pour remplir les champs.</p>'+ACC0.map(function(a){var l=a[3]==='staff'?POS[a[4].pos].n:a[3]==='prof'?'Enseignant':a[3]==='parent'?'Parent':'Élève';return '<button class="item" style="background:none;border:0;border-bottom:1px solid var(--line);text-align:left;width:100%" data-a="fill" data-v="'+a[0]+'|'+a[1]+'"><div class="grow" style="flex:1"><div class="b small">'+esc(a[2])+'</div><div class="xs muted">'+l+' · '+a[0]+' / '+a[1]+'</div></div></button>'}).join('')+'<button class="btn ghost block" id="dml" data-a="demoload" style="margin-top:10px">Charger les données de test</button><p class="xs muted" style="margin:6px 0 0">Remplit l’application avec des scénarios : parents à plusieurs enfants, absences, retards, justificatifs, ex æquo, élève non classé, clôture des notes, remplacements, conflit d’emploi du temps…</p></details>')+
  '</div></div>';
}
function nowSlot(){var d=new Date(),di=d.getDay()===0?-1:d.getDay()-1,m=d.getHours()*60+d.getMinutes(),r=null;TSL(T()).forEach(function(x){if(x[0]!==di)return;var p=x[1].split('–').map(function(z){return +z.slice(0,2)*60+ +z.slice(3,5)});if(m>=p[0]-10&&m<=p[1])r=x});return r}
function kidbar(){var k=S.ui.kids;if(S.ui.role!=='parent'||!k||k.length<2)return '';return '<div class="chips kidbar" role="group" aria-label="Choisir l’enfant">'+k.map(function(i){return '<button class="chip" data-a="kid" data-v="'+i+'" aria-pressed="'+(i===MY())+'">'+esc(STUD[i].split(' ').slice(1).join(' ')||STUD[i])+'</button>'}).join('')+'</div>'}
function classesView(){
  var t=T(),ns=nowSlot(),h='<div class="hero"><h2>Bonjour, '+esc(t.n)+'</h2><p>Voici votre programme. Touchez un cours, ou choisissez l’une de vos classes ci-dessous (même sans cours aujourd’hui).</p></div>';
  if(ns)h+='<button class="now" data-a="pick" data-v="'+ns[2]+'"><span class="dot"></span><span><b>Cours en ce moment : '+esc(cls(ns[2]).n)+'</b><br><span class="small">'+ns[1].replace('–',' → ')+' · '+esc(ns[3])+'. Touchez pour entrer.</span></span></button>';
  h+=profAgenda(new Date().getDay(),null,true)+'<h3 class="sech" style="margin:14px 2px 8px">Mes classes</h3>';
  h+=t.cl.map(function(c){var k=cls(c),nx=TSL(t).filter(function(x){return x[2]===c}).sort(function(a,b){return a[0]-b[0]}).map(function(x){return DAYS[x[0]].slice(0,3)+'. '+x[1].slice(0,5)}).join(' · ');
    return '<button class="cc" data-a="pick" data-v="'+c+'" style="--cc:'+k.c+'"><span class="cb">'+k.b+'</span><span class="grow" style="flex:1;min-width:0"><b style="font-size:17px">'+esc(k.n)+'</b><br><span class="small muted">'+SI(c).length+' élèves · '+esc(sub(t.s).n)+'</span><br><span class="xs muted">'+nx+'</span></span>'+ic('back').replace('<svg class="ic"','<svg class="ic" style="transform:rotate(180deg)"')+'</button>'}).join('');
  return h+'<div class="lock">'+ic('shield')+'<span>Les autres classes de l’établissement ne vous sont pas accessibles.</span></div>';
}
function staffHome(){
  var P=POS[S.ui.pos],all=0,n=0;STUD.forEach(function(_,i){var m=genAvg(i,1);if(m!=null){all+=m;n++}});
  var rest=0;S.fees.forEach(function(f){if(f.st!=='paid')rest+=f.a});
  var ST={just:[S.absences.filter(function(a){return a.status==='En attente'}).length,'Justificatifs à valider'],eleves:[CL.filter(function(_,i){return !isOut(i)}).length,'Élèves · '+CLASSES.length+' classes'],moy:[fm(n?all/n:null),'Moyenne de l’établissement'],abs:[S.absences.filter(function(a){return a.status!=='Justifiée'}).length,'Absences à traiter'],pay:[S.fees.filter(function(f){return f.st==='pending'}).length,'Paiements à valider'],ens:[TEACH.length,'Enseignants'],lost:[S.lost.filter(function(x){return x.st!=='returned'}).length,'Objets à restituer'],comptes:[S.accounts.filter(function(a){return !a.off}).length,'Comptes actifs'],devoirs:[S.homework.length,'Devoirs publiés'],ann:[S.ann.length,'Annonces'],reste:[money(rest),'Reste à recouvrer']};
  var h='<div class="hero"><h2>Bonjour, '+esc(S.ui.name)+'</h2><p>'+esc(P.n)+' · '+fdate(iso(new Date()),true)+'</p></div>';
  h+='<div class="stats">'+P.home.map(function(k){return '<div class="stat"><b>'+ST[k][0]+'</b><span>'+ST[k][1]+'</span></div>'}).join('')+'</div>';
  if(P.avgs)h+='<div class="card"><h3>Moyennes par classe · 1er trimestre</h3>'+CLASSES.map(function(k){var a=0,c=0;SI(k.id).forEach(function(i){var m=genAvg(i,1);if(m!=null){a+=m;c++}});var v=c?a/c:null;return '<div style="margin:10px 0"><div class="row between small"><b>'+k.n+'</b><span>'+fm(v)+' / 20</span></div><div class="bar"><i style="width:'+Math.round((v||0)*5)+'%;background:'+k.c+'"></i></div></div>'}).join('')+'</div>';
  h+='<div class="card"><h3>Vos missions</h3>'+P.d.map(function(x){return '<div class="small" style="padding:4px 0">• '+esc(x)+'</div>'}).join('')+'</div>';
  return h+annCard();
}
function comptesView(){
  if(!can('comptes'))return '<div class="card muted small">Accès réservé.</div>';
  var lab=function(a){return a.r==='staff'?POS[a.pos].n:a.r==='prof'?'Enseignant · '+sub(sub0(a.tid)).n+' · '+TEACH.filter(function(t){return t.id===a.tid})[0].cl.map(function(c){return cls(c).n}).join(', '):a.r==='eleve'?'Élève · '+cls(CL[a.sid]).n:'Parent de '+kidsOf(a).map(function(k){return STUD[k]+' ('+cls(CL[k]).n+')'}).join(', ')};
  return '<button class="btn block" data-a="accnew">Créer un compte</button><div class="card list">'+S.accounts.map(function(a){return '<div class="item"><div class="grow" style="flex:1;min-width:0"><div class="b">'+esc(a.n)+'</div><div class="small muted">@'+esc(a.u)+' · '+esc(lab(a))+'</div></div><div style="display:flex;flex-direction:column;gap:6px;align-items:flex-end"><span class="pill '+(a.off?'bad':'ok')+'">'+(a.off?'Suspendu':'Actif')+'</span><div class="row" style="gap:6px"><button class="btn ghost sm" data-a="accoff" data-v="'+a.u+'">'+(a.off?'Réactiver':'Suspendre')+'</button>'+(a.r==='parent'?'<button class="btn ghost sm" data-a="acckids" data-v="'+a.u+'">Enfants'+(a.kids&&a.kids.length>1?' ('+a.kids.length+')':'')+'</button>':'')+'<button class="btn ghost sm" data-a="accreset" data-v="'+a.u+'">Réinitialiser le mot de passe</button>'+(a.r==='parent'?'<label class="btn ghost sm" style="margin:0;color:var(--fg)">Photo<input class="accph" data-u="'+a.u+'" type="file" accept="image/*" hidden></label>':'')+(a.u!==S.ui.acc?'<button class="btn danger sm accdel" data-a="accdel" data-v="'+a.u+'">Supprimer</button>':'')+'</div></div></div>'}).join('')+'</div>';
}
function sub0(tid){return TEACH.filter(function(t){return t.id===tid})[0].s}
function concl(g){return g==null?'—':g>=16?'Félicitations du conseil de classe':g>=14?'Encouragements du conseil de classe':g>=12?'Tableau d’honneur':g>=10?'Résultats passables, peut mieux faire':'Mise en garde : travail insuffisant'}
function newsCard(){var n=S.news.filter(PB().live).sort(function(a,b){return (b.un?1:0)-(a.un?1:0)||(a.d<b.d?1:-1)})[0];if(!n)return '';return '<div class="card news">'+PB().media(n)+'<button class="tile news" data-a="go" data-v="actu" style="text-align:left;width:100%;margin-top:8px"><div class="row between"><span class="pill info">À la une · '+esc(n.k)+'</span><span class="xs muted">'+fdate(n.d)+'</span></div><b>'+esc(n.t)+'</b><span class="small muted">'+esc(n.x.length>110?n.x.slice(0,110)+'…':n.x)+'</span>'+(n.ev?PB().when(n):'')+'</button></div>'}
/* tant que features/publications.js n'est pas chargé (premier affichage), valeurs neutres */
var PUBNONE={live:function(x){return !x.exp||x.exp>=iso(new Date())},media:function(){return ''},when:function(){return ''},fields:function(){return ''},take:function(){return null},drop:function(){}};
function PB(){return (window.MC&&MC.pub)||PUBNONE}
/* publications retirées : visibles seulement de ceux qui publient, pour les supprimer */
function expired(list,cap,act){if(!can(cap))return '';var l=list.filter(function(x){return !PB().live(x)});if(!l.length)return '';
  return '<div class="card list"><h3>Retirées automatiquement ('+l.length+')</h3><p class="xs muted">Plus personne d’autre ne les voit.</p>'+l.map(function(x){return '<div class="item"><div class="grow" style="flex:1;min-width:0">'+esc(x.t)+'</div><button class="btn ghost sm" data-a="'+act+'" data-v="'+esc(x.id)+'">Supprimer</button></div>'}).join('')+'</div>'}
function actuView(){
  var f=S.ui.nf||'all',h='';
  if(can('annw'))h+='<div class="card"><h3>Publier une actualité</h3><label for="wt">Titre</label><input id="wt"><label for="wk">Catégorie</label><select id="wk">'+NCAT.map(function(x){return '<option>'+x+'</option>'}).join('')+'</select><div id="wkobox" hidden><label for="wko">Précisez laquelle</label><input id="wko" maxlength="40" placeholder="Ex. Santé, Concours, Cérémonie"></div><label for="wx">Texte</label><textarea id="wx"></textarea>'+PB().fields('w')+'<label style="display:flex;gap:8px;align-items:center;margin-top:10px"><input id="wu" type="checkbox" style="width:auto;min-height:0"> Mettre à la une</label><button class="btn block" style="margin-top:12px" data-a="actusave">Publier</button></div>';
  h+='<div class="chips"><button class="chip" data-a="nf" data-v="all" aria-pressed="'+(f==='all')+'">Toutes</button>'+NCAT.map(function(x){return '<button class="chip" data-a="nf" data-v="'+x+'" aria-pressed="'+(f===x)+'">'+x+'</button>'}).join('')+'</div>';
  var l=S.news.filter(function(n){return PB().live(n)&&(f==='all'||n.k===f||(f==='Autre actualité'&&NCAT.indexOf(n.k)<0))}).sort(function(a,b){return a.d<b.d?1:-1});
  return h+(l.map(function(n){return '<div class="card news"><div class="row between"><span class="pill '+(n.un?'warn':'info')+'">'+(n.un?'À la une · ':'')+esc(n.k)+'</span><span class="xs muted">'+fdate(n.d)+'</span></div><h3 style="margin-top:8px">'+esc(n.t)+'</h3><p class="small" style="margin:0;white-space:pre-wrap">'+esc(n.x)+'</p>'+PB().when(n)+PB().media(n)+'<div class="xs muted" style="margin-top:6px">'+esc(n.by)+'</div>'+(can('annw')?'<button class="btn ghost sm" style="margin-top:8px" data-a="actudel" data-v="'+n.id+'">Retirer</button>':'')+'</div>'}).join('')||'<div class="card muted small">Aucune actualité.</div>')+expired(S.news,'annw','actudel');
}
function lostTeaser(){var n=S.lost.filter(function(x){return x.st!=='returned'}).length;return '<button class="tile" data-a="go" data-v="lost"><div class="row between"><span class="row">'+ic('search')+'<b>Objets perdus et trouvés</b></span><span class="pill warn">'+n+' en cours</span></div><span class="small muted">Perdu ou trouvé quelque chose ? Consultez ou signalez un objet.</span></button>'}

/* Programme de l'enseignant : aujourd'hui + prochain jour de cours, toutes classes confondues */
function pastIn(t){var d=new Date(),m=d.getHours()*60+d.getMinutes(),p=t.split('–').map(function(z){return +z.slice(0,2)*60+ +z.slice(3,5)});return m>p[1]}
function pslot2(x,today,c){var s=sub(T().s),cur=today&&nowIn(x[1]),past=today&&!cur&&pastIn(x[1]);
  return '<button class="slot slotbtn'+(cur?' live':'')+(past?' past':'')+'" data-a="pick" data-v="'+x[2]+'" aria-label="Ouvrir la classe '+esc(cls(x[2]).n)+'"><div class="t">'+x[1].replace('–','<br>')+'</div><div class="grow" style="flex:1;min-width:0"><div class="b">'+esc(cls(x[2]).n)+' · '+esc(s.n)+'</div><div class="small muted">'+(/salle/i.test(x[3])?'':'Salle ')+esc(x[3])+(cur?' · en cours':'')+(x[2]===c?' · classe active':'')+'</div></div></button>'}
function profDay(label,d,today,c){var l=TSL(T()).filter(function(x){return x[0]===d}).sort(function(a,b){return a[1]<b[1]?-1:a[1]>b[1]?1:0});
  return '<div class="card"><h3>'+label+'</h3>'+(l.length?l.map(function(x){return pslot2(x,today,c)}).join(''):'<p class="muted small" style="margin:0">Aucun cours.</p>')+'</div>'}
function profAgenda(dn,c,noChips){
  var a,b;
  if(dn===0){a=['Lundi prochain',0,false];b=['Mardi',1,false]}
  else if(dn===6){a=['Aujourd’hui · Samedi',5,true];b=['Lundi prochain',0,false]}
  else{a=['Aujourd’hui · '+DAYS[dn-1],dn-1,true];b=['Demain · '+DAYS[dn],dn,false]}
  var mine=T().cl||[];
  var days=profDay(a[0],a[1],a[2],c)+profDay(b[0],b[1],b[2],c);
  if(noChips)return days;
  return days+
   '<div class="card"><h3>Mes classes</h3><p class="small muted" style="margin:0 0 8px">Touchez un cours ci-dessus, ou choisissez une de vos classes même sans cours aujourd’hui.</p><div class="chips" style="flex-wrap:wrap;overflow:visible">'+mine.map(function(k){return '<button class="chip" data-a="pick" data-v="'+k+'" aria-pressed="'+(k===c)+'">'+esc(cls(k).n)+'</button>'}).join('')+'</div></div>'}
function homeView(){
  var r=S.ui.role,h='',dn=new Date().getDay(),di=dn===0?0:dn-1,td=fdate(iso(new Date()),true);HL=dn!==0;
  if(r==='admin')return staffHome();
  if(false){
    var all=0,n=0;STUD.forEach(function(_,i){var m=genAvg(i,1);if(m!=null){all+=m;n++}});
    var nj=S.absences.filter(function(a){return a.status!=='Justifiée'}).length,pend=S.fees.filter(function(f){return f.st==='pending'}).length,lo=S.lost.filter(function(x){return x.st!=='returned'}).length;
    return '<div class="hero"><h2>Bonjour, Direction</h2><p>'+td+'</p></div><div class="stats"><div class="stat"><b>'+STUD.length+'</b><span>Élèves · '+CLASSES.length+' classes</span></div><div class="stat"><b>'+fm(n?all/n:null)+'</b><span>Moyenne de l’établissement</span></div>'+
    '<div class="stat"><b>'+nj+'</b><span>Absences à traiter</span></div><div class="stat"><b>'+pend+'</b><span>Paiements à valider</span></div><div class="stat"><b>'+TEACH.length+'</b><span>Enseignants actifs</span></div><div class="stat"><b>'+lo+'</b><span>Objets à restituer</span></div></div>'+annCard();
  }
  if(r==='prof'){
    var c=S.ui.cls,ss=T().s,sl=TSL(T()).filter(function(x){return x[0]===di&&x[2]===c});
    var nh=S.homework.filter(function(x){return x.c===c&&x.s===ss}).length,na=S.absences.filter(function(a){return CL[a.sid]===c&&a.status==='Non justifiée'}).length;
    h+='<div class="hero"><h2>Bonjour, '+esc(T().n)+'</h2><p>'+td+'<br>Vous êtes en '+esc(cls(c).n)+'.</p></div>';
    h+='<div class="menu"><button class="tile" data-a="go" data-v="appel">'+ic('check')+'<b>Faire l’appel</b></button><button class="tile" data-a="go" data-v="notes">'+ic('pen')+'<b>Saisir des notes</b></button><button class="tile" data-a="go" data-v="devoirs">'+ic('book')+'<b>Donner un devoir</b></button><button class="tile" data-a="go" data-v="res">'+ic('folder')+'<b>Publier un document (cours, exercices…)</b></button></div>';
    h+=profAgenda(dn,c);
    h+='<div class="stats"><div class="stat"><b>'+SI(c).length+'</b><span>Élèves de la classe</span></div><div class="stat"><b>'+fm(classAvg(ss,1,c))+'</b><span>Moyenne en '+esc(sub(ss).n)+'</span></div><div class="stat"><b>'+nh+'</b><span>Devoirs donnés</span></div><div class="stat"><b>'+na+'</b><span>Absences non justifiées</span></div></div>';
    return h+annCard();
  }
  h+='<div class="hero"><h2>Bonjour, '+(r==='eleve'?STUD[MY()].split(' ').slice(1).join(' '):'cher parent')+'</h2><p>'+td+(r==='parent'?'<br>Enfant : '+esc(STUD[MY()])+' · '+esc(cls(MYC()).n):'')+'</p></div>';
  h+='<div class="card"><h3>'+(dn===0?'Lundi prochain':'Cours du jour')+'</h3>'+(EDTF(MYC())[di].length?EDTF(MYC())[di].map(slotHtml).join(''):'<p class="muted small">Aucun cours aujourd’hui.</p>')+'</div>';
  var due=S.homework.filter(function(x){return x.c===MYC()&&!x.done}).length,aj=S.absences.filter(function(a){return a.sid===MY()&&a.status==='Non justifiée'}).length;
  h+='<div class="stats"><div class="stat"><b>'+fm(genAvg(MY(),1))+'</b><span>Moyenne générale, 1er trim.</span></div><div class="stat"><b>'+rankT(MY(),1)+'/'+csize(MY())+'</b><span>Rang dans la classe</span></div><div class="stat"><b>'+due+'</b><span>Devoirs à faire</span></div><div class="stat"><b>'+aj+'</b><span>Absences à justifier</span></div></div>';
  return h+annCard()+lostTeaser();
}
function classAvg(s,t,c){var a=0,n=0;SI(c||'1d').forEach(function(i){var v=subjAvg(i,s,t);if(v!=null){a+=v;n++}});return n?a/n:null}
function annCard(){return newsCard()+annCard0()}
/* annonce à une classe : « c:<identifiant> » — vue par ses élèves, leurs parents, ses professeurs et la direction */
function annClass(x){return String(x.aud).indexOf('c:')===0?x.aud.slice(2):null}
function annFor(x,aud){var c=annClass(x),r=S.ui.role;if(!c)return aud.indexOf(x.aud)>-1;return r==='admin'||(r==='prof'?(T().cl||[]).indexOf(c)>-1:MYC()===c)}
function audLabel(a){return String(a).indexOf('c:')===0?'Classe '+cls(a.slice(2)).n:a}
function annCard0(){
  var role=S.ui.role,aud={eleve:['Tous','Élèves'],parent:['Tous','Parents'],prof:['Tous','Enseignants'],admin:['Tous','Élèves','Parents','Enseignants']}[role];
  var a=S.ann.filter(function(x){return PB().live(x)&&annFor(x,aud)}).slice(0,2);
  return '<div class="card"><div class="row between"><h3>Dernières annonces</h3><button class="btn ghost sm" data-a="go" data-v="ann">Tout voir</button></div>'+
   (a.length?a.map(function(x){return '<div class="item"><div class="grow" style="flex:1"><div class="b">'+esc(x.t)+'</div><div class="small muted">'+esc(x.x)+'</div>'+PB().when(x)+PB().media(x)+'</div></div>'}).join(''):'<p class="muted small">Aucune annonce.</p>')+'</div>';
}
function slotHtml(x){var s=sub(x[1]);return '<div class="slot'+(HL&&nowIn(x[0])?' live':'')+'"><div class="t">'+x[0].replace('–','<br>')+'</div><div class="grow" style="flex:1;min-width:0"><div class="b">'+esc(s.n)+'</div><div class="small muted">'+esc(x[2])+' · '+esc(profOf(EC(),x[1]))+'</div></div></div>'}

function pslot(x){var s=sub(T().s);return '<div class="slot'+(HL&&nowIn(x[1])?' live':'')+'"><div class="t">'+x[1].replace('–','<br>')+'</div><div class="grow" style="flex:1;min-width:0"><div class="b">'+esc(s.n)+' · '+esc(cls(x[2]).n)+'</div><div class="small muted">'+esc(x[3])+'</div></div></div>'}
function notesView(){
  if(S.ui.role==='prof')return saisieView();
  var t=S.ui.trim,h='<div class="chips">'+[1,2,3].map(function(i){return '<button class="chip" data-a="trim" data-v="'+i+'" aria-pressed="'+(t===i)+'">Trimestre '+i+'</button>'}).join('')+'</div>';
  var g=genAvg(MY(),t);
  h+='<div class="hero"><p>Moyenne générale</p><h2 style="font-size:34px;font-variant-numeric:tabular-nums">'+(g==null&&gMark(MY(),t)==='NC'?'Non classé':fm(g)+' / 20')+'</h2><p>'+(g==null&&gMark(MY(),t)==='NC'?'Aucune moyenne pour ce trimestre':appr(g)+(g!=null?' · Rang '+rankT(MY(),t)+' sur '+csize(MY()):''))+'</p></div>';
  h+='<button class="btn block" data-a="openbul" data-v="me">'+'Aperçu de mon bulletin (non officiel)'+'</button><div class="card scroll-x"><h3>Moyennes · '+cls(MYC()).n+'</h3><table><thead><tr><th>Matière</th><th class="n">Coef.</th><th class="n">Moy.</th><th class="n">Classe</th></tr></thead><tbody>'+
   SJ(MYC()).map(function(s){var v=subjAvg(MY(),s.id,t);return '<tr><td>'+esc(s.n)+'</td><td class="n">'+s.c+'</td><td class="n b">'+fm(v)+'</td><td class="n muted">'+fm(classAvg(s.id,t,MYC()))+'</td></tr>'}).join('')+'</tbody></table></div>';
  h+='<div class="card"><h3>Détail des évaluations</h3>'+(SJ(MYC()).map(function(s){if(s.cd)return '';var a=S.grades[MY()][s.id]['t'+t];if(!a.length)return '';
    return '<div class="item" style="display:block"><div class="b">'+esc(s.n)+'</div>'+a.map(function(x,k){return '<div class="row between small" style="padding:4px 0"><span>'+esc(x.l)+' : <b>'+evTxt(x)+'</b></span><button class="qbtn" data-a="qnote" data-v="'+s.id+':'+t+':'+k+'" aria-label="Poser une question sur cette note">?</button></div>'}).join('')+'</div>'}).join('')||'<p class="muted small">Aucune note pour ce trimestre.</p>')+'</div>';
  return h;
}

function saisieView(){
  var t=S.ui.trim,c=S.ui.cls,s=T().s,ids=SI(c),clo=isClosed(t),dis=clo?' disabled':'';
  var h='<div class="chips">'+[1,2,3].map(function(i){return '<button class="chip" data-a="trim" data-v="'+i+'" aria-pressed="'+(t===i)+'">Trimestre '+i+'</button>'}).join('')+'</div>';
  if(clo)h+='<div class="lock">'+ic('shield')+'<span>Notes du trimestre '+t+' clôturées : saisie et corrections impossibles. Le Directeur des études peut les débloquer.</span></div>';
  else{var cc=cloOf(t);if(cc.last&&!cc.now&&!cc.open)h+='<div class="lock">'+ic('alert')+'<span>Dernier jour de saisie du trimestre '+t+' : <b>'+fdate(cc.last,true)+'</b>.</span></div>'}
  var evs=(S.evals||[]).filter(function(e){return e.c===c&&e.s===s}).sort(function(a,b){return a.d<b.d?-1:1});
  h+='<div class="card"><h3>Annoncer une évaluation</h3><p class="small muted" style="margin:0">Visible dans l’agenda des élèves et des parents, avec notification.</p><label for="ea_l">Intitulé</label><input id="ea_l" placeholder="Ex. Devoir surveillé n°2"><label for="ea_c">Chapitre</label><input id="ea_c" placeholder="Ex. Les dérivées"><label for="ea_d">Date</label><input id="ea_d" type="date" value="'+addDays(7)+'"><button class="btn block" style="margin-top:12px" data-a="evann">Annoncer l’évaluation</button>'+
   (evs.length?'<div class="xs muted b" style="margin-top:12px">Évaluations annoncées</div>'+evs.slice(-6).map(function(e){return '<div class="row between" style="margin-top:6px"><div class="small"><b>'+esc(e.l)+'</b> · '+fdate(e.d)+(e.ch?' · '+esc(e.ch):'')+(e.done?' <span class="pill ok">Notée</span>':'')+'</div><button class="btn ghost sm" data-a="evdel" data-v="'+e.id+'">Retirer</button></div>'}).join(''):'')+'</div>';
  var so='<option value="">Note</option><option value="A">Absent</option><option value="D">Dispensé</option><option value="NC">NC</option>';
  h+='<div class="card"><h3>Nouvelle évaluation · '+esc(sub(s).n)+'</h3><p class="small muted" style="margin:0">Classe de '+esc(cls(c).n)+' uniquement. Case vide = note non saisie. <b>Absent</b> compte 0 (modifiable) ; <b>Dispensé</b> et <b>NC</b> sont ignorés dans la moyenne.</p>'+
   '<label for="evl">Intitulé</label><input id="evl" list="evlist" placeholder="Ex. Devoir surveillé n°2"'+dis+'><datalist id="evlist">'+evs.filter(function(e){return !e.done}).map(function(e){return '<option value="'+esc(e.l)+'">'}).join('')+'</datalist><label for="evm">Note sur (barème de cette évaluation)</label><input id="evm" type="number" inputmode="decimal" min="1" max="100" value="20" style="width:92px"'+dis+'><div class="xs muted">La note est ramenée sur 20 pour les moyennes. Astuce : collez une colonne copiée depuis Excel dans la première case ; la touche Entrée passe à l’élève suivant.</div>'+
   ids.map(function(i){var n=STUD[i];return '<div class="row" style="margin-top:8px;gap:6px"><div class="grow" style="flex:1;min-width:0">'+esc(n)+'</div><input id="g'+i+'" data-q="1" type="number" inputmode="decimal" enterkeyhint="next" min="0" step="0.25" style="width:78px" aria-label="Note de '+esc(n)+'"'+dis+'><select id="s'+i+'" data-qs="1" style="width:104px" aria-label="Statut de '+esc(n)+'"'+dis+'>'+so+'</select></div>'}).join('')+
   '<button class="btn block" style="margin-top:14px" data-a="savegrades"'+dis+'>Enregistrer les notes</button></div>';
  h+='<div class="card"><h3>Moyennes de la classe</h3><div class="scroll-x"><table><thead><tr><th>Élève</th><th class="n">Moy. '+esc(sub(s).n)+'</th><th></th></tr></thead><tbody>'+
   ids.map(function(i){return '<tr><td>'+esc(STUD[i])+'</td><td class="n b">'+fm(subjAvg(i,s,t))+'</td><td class="n" style="white-space:nowrap"><button class="btn ghost sm" data-a="gedit" data-v="'+i+'">Corriger</button> <button class="btn ghost sm" data-a="apr" data-v="'+i+'">Appréc.</button></td></tr>'}).join('')+'</tbody></table></div><p class="xs muted" style="margin:8px 0 0">'+(ids.length?S.grades[ids[0]][s]['t'+t].length:0)+' évaluation(s) enregistrée(s) ce trimestre. « Corriger » sert aussi au rattrapage d’un élève absent.</p></div>';
  return h;
}
function thread(id){var l=S.threads[tkey()]||[];for(var i=0;i<l.length;i++)if(l[i].id===id)return l[i];return null}
function msgView(){
  if(window.MB_CLOUD&&window.MC&&MC.views.chat)return MC.views.chat();
  var l=(S.threads[tkey()]||[]).filter(function(t){return S.ui.role!=='prof'||!t.c||t.c===S.ui.cls});
  if(S.ui.thread){var th=thread(S.ui.thread);if(th){
    return '<div class="card stack" style="min-height:240px">'+th.m.map(function(x){return '<div class="bubble'+(x.f===0?' me':'')+'" style="white-space:pre-wrap">'+esc(x.t)+'<div class="xs" style="opacity:.7;margin-top:3px">'+fdate(x.ts)+'</div></div>'}).join('')+'</div>'+
     '<div class="row"><textarea id="msgtxt" rows="2" placeholder="Écrire un message" aria-label="Message" style="flex:1"></textarea><button class="iconbtn" style="background:var(--accent);color:var(--accent-fg);border:0" data-a="send" aria-label="Envoyer">'+ic('send')+'</button></div>'}}
  return '<div class="card list">'+l.map(function(t){var last=t.m[t.m.length-1];
    return '<button class="item" style="background:none;border:0;border-bottom:1px solid var(--line);text-align:left;width:100%" data-a="thread" data-v="'+t.id+'"><div class="grow" style="flex:1;min-width:0"><div class="b">'+esc(t.w)+'</div><div class="small muted" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(last.t)+'</div></div><span class="xs muted">'+fdate(last.ts)+'</span></button>'}).join('')+'</div>'+
   '<button class="btn ghost block" data-a="newmsg">Nouveau message</button>';
}
function plusView(){
  return '<div class="menu">'+plusItems().map(function(p){return '<button class="tile" data-a="go" data-v="'+p[0]+'">'+ic(p[2])+'<b>'+p[1]+'</b></button>'}).join('')+'</div>';
}

function devoirsView(){
  var r=S.ui.role,P=r==='prof',h='';
  if(P)h+='<div class="card"><h3>Donner un devoir à la '+esc(cls(S.ui.cls).n)+'</h3><label for="hwt">Travail à faire</label><input id="hwt" placeholder="Ex. Exercices 10 à 14"><label for="hwd">Pour le</label><input id="hwd" type="date" value="'+addDays(3)+'"><label for="hwn">Consigne (facultatif)</label><textarea id="hwn"></textarea><button class="btn block" style="margin-top:12px" data-a="hwadd">Publier pour cette classe</button></div>';
  var l=S.homework.filter(function(x){return P?(x.c===S.ui.cls&&x.s===T().s):x.c===MYC()}).slice().sort(function(a,b){return a.d<b.d?-1:1});
  h+='<div class="card list">'+(l.length?l.map(function(x){var late=!x.done&&x.d<iso(new Date());
    return '<div class="item"><div class="grow" style="flex:1;min-width:0"><div class="b">'+esc(x.t)+'</div><div class="small muted">'+esc(sub(x.s).n)+' · pour le '+fdate(x.d)+'</div>'+(x.note?'<div class="small">'+esc(x.note)+'</div>':'')+'</div>'+
     (P?'<button class="btn ghost sm" data-a="hwdel" data-v="'+x.id+'">Retirer</button>':(r==='eleve'?'<button class="chip" data-a="hw" data-v="'+x.id+'" aria-pressed="'+x.done+'">'+(x.done?'Fait':late?'En retard':'À faire')+'</button>':'<span class="pill '+(x.done?'ok':'warn')+'">'+(x.done?'Fait':'À faire')+'</span>'))+'</div>'}).join(''):'<p class="muted small">Aucun devoir.</p>')+'</div>';
  return h;
}
function absOf(){var r=S.ui.role;return S.absences.filter(function(a){return r==='admin'||(r==='prof'?CL[a.sid]===S.ui.cls:a.sid===MY())})}
function absCards(l){
  var A_=l.filter(function(a){return a.kind==='Absence'}),R_=l.filter(function(a){return a.kind==='Retard'}),mn=0;R_.forEach(function(a){mn+=a.min||0});
  var sp=function(L){var j=L.filter(function(a){return a.status==='Justifiée'}).length;return '<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px"><span class="pill ok">Justifiées : '+j+'</span><span class="pill bad">Non justifiées : '+(L.length-j)+'</span></div>'};
  return '<div class="stats"><div class="stat"><b>'+A_.length+'</b><span>Absences</span>'+sp(A_)+'</div><div class="stat"><b>'+R_.length+'</b><span>Retards · '+mn+' min</span>'+sp(R_)+'</div></div>';
}
function absCls(a){return a.status==='Justifiée'?'j':a.status==='En attente'?'w':a.kind==='Retard'?'r':'a'}
function attHtml(a){if(!a.att)return '';return a.att.t&&a.att.t.indexOf('image/')===0?'<img src="'+esc(a.att.d)+'" alt="Justificatif" style="max-width:100%;max-height:150px;border-radius:10px;margin-top:6px">':'<div class="small" style="margin-top:4px">Pièce jointe : '+esc(a.att.n)+'</div>'}
function absItem(a,r){var cls2=a.status==='Justifiée'?'ok':a.status==='En attente'?'info':'bad';
  return '<div class="item"><div class="grow" style="flex:1;min-width:0"><div class="b">'+a.kind+(a.kind==='Retard'&&a.min?' · '+a.min+' min':'')+(r==='admin'||r==='prof'?' · '+esc(STUD[a.sid]):'')+'</div><div class="small muted">'+fdate(a.date)+' · '+esc(sub(a.s).n)+'</div>'+(a.motif?'<div class="small">Motif : '+esc(a.motif)+'</div>':'')+attHtml(a)+(a.dec?'<div class="small muted">Décision de '+esc(a.dec.by)+(a.dec.why?' : '+esc(a.dec.why):'')+'</div>':'')+'</div>'+
   '<div style="display:flex;flex-direction:column;gap:6px;align-items:flex-end"><span class="pill '+cls2+'">'+a.status+'</span>'+
   (can('absw')&&a.status!=='Justifiée'?'<button class="btn ghost sm" data-a="absdec" data-v="'+a.id+':ok">Valider</button>':'')+(can('absw')&&a.status==='En attente'?'<button class="btn ghost sm" data-a="absdec" data-v="'+a.id+':rej">Rejeter</button>':'')+
   ((r==='eleve'||r==='parent')&&(a.status==='Non justifiée'||a.status==='Rejetée')?'<button class="btn sm" data-a="justify" data-v="'+a.id+'">Justifier</button>':'')+'</div></div>'}
function absView(){
  var r=S.ui.role,st=r==='eleve'||r==='parent',l=absOf().slice().sort(function(a,b){return a.date<b.date?1:-1}),h='';
  if(r==='admin'){var ff=absFilter(l);l=ff.l;h=ff.h}
  var na=l.filter(function(a){return a.kind==='Absence'}).length,rt=l.filter(function(a){return a.kind==='Retard'}),mn=0;rt.forEach(function(a){mn+=a.min||0});
  h+=absCards(l);
  if(st){
    var m=S.ui.cm||0,d0=new Date(new Date().getFullYear(),new Date().getMonth()+m,1),y=d0.getFullYear(),mo=d0.getMonth(),f0=(d0.getDay()+6)%7,nd=new Date(y,mo+1,0).getDate(),map={},td=iso(new Date());
    l.forEach(function(a){(map[a.date]=map[a.date]||[]).push(a)});
    var c='<div class="row between"><button class="iconbtn" data-a="calm" data-v="-1" aria-label="Mois précédent">'+ic('back')+'</button><b style="text-transform:capitalize">'+d0.toLocaleDateString('fr-FR',{month:'long',year:'numeric'})+'</b><button class="iconbtn" data-a="calm" data-v="1" aria-label="Mois suivant">'+ic('back').replace('<svg class="ic"','<svg class="ic" style="transform:rotate(180deg)"')+'</button></div><div class="cal" style="margin-top:10px">'+['L','M','M','J','V','S','D'].map(function(x){return '<div class="h">'+x+'</div>'}).join('');
    for(var k=0;k<f0;k++)c+='<div></div>';
    for(var j=1;j<=nd;j++){var ds=y+'-'+pad(mo+1)+'-'+pad(j),rs=map[ds];c+=rs?'<button class="cd '+absCls(rs[0])+(ds===td?' t':'')+'" data-a="calday" data-v="'+ds+'" aria-label="'+j+' : '+rs.length+' événement(s)">'+j+'</button>':'<div class="cd'+(ds===td?' t':'')+'">'+j+'</div>'}
    h+='<div class="card"><h3>Calendrier de présence</h3>'+c+'</div><div class="leg"><span><i style="background:var(--danger)"></i>Absence</span><span><i style="background:var(--gold)"></i>Retard</span><span><i style="background:var(--blue)"></i>En attente</span><span><i style="background:var(--ok)"></i>Justifiée</span></div>';
  }
  return h+'<div class="card list">'+(l.length?l.map(function(a){return absItem(a,r)}).join(''):'<p class="muted small">Aucune absence enregistrée.</p>')+'</div>';
}
function annView(){
  var role=S.ui.role,aud={eleve:['Tous','Élèves'],parent:['Tous','Parents'],prof:['Tous','Enseignants'],admin:['Tous','Élèves','Parents','Enseignants']}[role],h='';
  if(can('annw'))h+='<div class="card"><h3>Publier une annonce</h3><label for="at">Titre</label><input id="at"><label for="ax">Message</label><textarea id="ax"></textarea><label for="aa">Destinataires</label><select id="aa"><option>Tous</option><option>Élèves</option><option>Parents</option><option>Enseignants</option>'+CLASSES.map(function(k){return '<option value="c:'+esc(k.id)+'">Une classe : '+esc(k.n)+'</option>'}).join('')+'</select>'+PB().fields('a')+'<button class="btn block" style="margin-top:12px" data-a="annadd">Publier</button></div>';
  var l=S.ann.filter(function(x){return PB().live(x)&&annFor(x,aud)});
  h+=l.map(function(x){return '<div class="card"><div class="row between"><span class="pill info">'+esc(audLabel(x.aud))+'</span><span class="xs muted">'+fdate(x.d)+'</span></div><h3 style="margin-top:8px">'+esc(x.t)+'</h3><p class="small" style="margin:0;white-space:pre-wrap">'+esc(x.x)+'</p>'+PB().when(x)+PB().media(x)+'<div class="xs muted" style="margin-top:6px">'+esc(x.by)+'</div>'+(can('annw')?'<button class="btn ghost sm" style="margin-top:8px" data-a="anndel" data-v="'+esc(x.id)+'">Retirer</button>':'')+'</div>'}).join('')||'<div class="card muted small">Aucune annonce.</div>';
  h+=expired(S.ann,'annw','anndel');
  return h;
}

function evRows(){var r=S.ui.role,out=[];(S.evals||[]).forEach(function(e){var show=r==='admin'||(r==='prof'&&e.tid===S.ui.tid)||((r==='eleve'||r==='parent')&&e.c===MYC());if(!show)return;var same=S.evals.filter(function(x){return x.c===e.c&&x.d===e.d}).length;out.push({id:e.id,d:e.d,t:'Évaluation · '+sub(e.s).n+' : '+e.l+(e.ch?' (chap. '+e.ch+')':'')+((r==='admin'||r==='prof')?' · '+cls(e.c).n:''),k:'Évaluation',dup:same>1})});return out}
function agendaView(){
  var h='';
  if(can('agendaw'))h+='<div class="card"><h3>Ajouter un événement</h3><label for="et">Intitulé</label><input id="et"><label for="ed">Date de l’événement</label><input id="ed" type="date" value="'+addDays(7)+'"><label for="ek">Type</label><select id="ek"><option>Cours</option><option>Examen</option><option>Réunion</option><option>Scolarité</option><option>Vacances</option></select>'+PB().fields('e',true)+'<button class="btn block" style="margin-top:12px" data-a="evadd">Ajouter</button></div>';
  var today=iso(new Date());
  h+='<div class="card list">'+S.events.filter(PB().live).concat(evRows()).sort(function(a,b){return a.d<b.d?-1:1}).map(function(e){
    return '<div class="item"><div style="width:64px;flex:none" class="b small">'+fdate(e.d)+'</div><div class="grow" style="flex:1;min-width:0"><div class="b">'+esc(e.t)+'</div><span class="pill '+(e.k==='Examen'?'bad':e.k==='Vacances'?'ok':e.k==='Évaluation'?'warn':'info')+'">'+e.k+'</span>'+(e.dup?' <span class="pill bad">Plusieurs évaluations ce jour</span>':'')+PB().media(e)+(can('agendaw')&&e.k!=='Évaluation'?'<div><button class="btn ghost sm" style="margin-top:8px" data-a="evdel" data-v="'+esc(e.id)+'">Retirer</button></div>':'')+'</div>'+(e.d<today?'<span class="xs muted">Passé</span>':'')+'</div>'}).join('')+'</div>';
  return h+expired(S.events,'agendaw','evdel');
}

function resView(){
  var r=S.ui.role,P=r==='prof',f=S.ui.filt,h='';
  if(!P)h+='<div class="chips"><button class="chip" data-a="filt" data-v="all" aria-pressed="'+(f==='all')+'">Tout</button>'+SUBJ.map(function(s){return '<button class="chip" data-a="filt" data-v="'+s.id+'" aria-pressed="'+(f===s.id)+'">'+esc(s.n)+'</button>'}).join('')+'</div>';
  if(P)h+='<div class="card"><h3>Publier un document pour la '+esc(cls(S.ui.cls).n)+'</h3><p class="small muted" style="margin:0">Visible uniquement par les élèves de cette classe.</p><label for="rt">Titre</label><input id="rt" placeholder="Ex. Chapitre 3 : les limites"><label for="rk">Type de document</label><select id="rk"><option>Cours</option><option>Exercices</option><option>Corrigé</option><option>Devoir surveillé</option><option>Fiche de révision</option><option>Programmation</option><option>Annales</option><option>Autre document</option></select><label for="rf">Fichier (facultatif)</label><input id="rf" type="file"><button class="btn block" style="margin-top:12px" data-a="resadd">Publier le document</button></div>';
  var l=S.res.filter(function(x){return r==='admin'?(f==='all'||x.s===f):(x.c===(P?S.ui.cls:MYC())&&(P||f==='all'||x.s===f))});
  h+='<div class="card list">'+(l.length?l.map(function(x){return '<div class="item"><div class="grow" style="flex:1;min-width:0"><div class="b">'+esc(x.t)+'</div><div class="small muted">'+esc(sub(x.s).n)+' · '+esc(x.k)+' · '+esc(x.by)+(r==='admin'?' · '+esc(cls(x.c).n):'')+(x.f?' · '+esc(x.f):'')+'</div></div></div>'}).join(''):'<p class="muted small">Aucun document pour cette classe.</p>')+'</div>';
  return h;
}
function feesView(){
  var r=S.ui.role,adm=r==='admin',tot=0,paid=0,h='';
  var l=S.fees.filter(function(f){return adm||f.sid===MY()}).slice().sort(function(a,b){return a.due<b.due?-1:1});
  l.forEach(function(f){tot+=f.a;if(f.st==='paid')paid+=f.a});
  if(can('feesw'))h+='<div class="card"><h3>Ajouter des frais</h3><label for="fl">Libellé</label><input id="fl" placeholder="Ex. Scolarité 1er trimestre"><label for="fa">Montant (FCFA)</label><input id="fa" type="number" min="1" inputmode="numeric"><label for="fd">Échéance</label><input id="fd" type="date" value="'+addDays(30)+'"><label for="fw">Pour</label><select id="fw">'+CLASSES.map(function(k){return '<option value="c:'+esc(k.id)+'">Toute la classe '+esc(k.n)+'</option>'}).join('')+STUD.map(function(n,i){return isOut(i)?'':'<option value="s:'+i+'">'+esc(n)+'</option>'}).join('')+'</select><button class="btn block" style="margin-top:12px" data-a="feeadd">Ajouter</button></div>';
  h+='<div class="card"><div class="row between"><b>Réglé</b><b>'+money(paid)+' / '+money(tot)+'</b></div><div class="bar" style="margin-top:8px"><i style="width:'+(tot?Math.round(paid/tot*100):0)+'%"></i></div></div>';
  h+='<div class="card list">'+(l.map(function(f){var cl=f.st==='paid'?'ok':f.st==='pending'?'info':'warn',lb=f.st==='paid'?'Réglé':f.st==='pending'?'À valider':'À payer';
   return '<div class="item"><div class="grow" style="flex:1;min-width:0"><div class="b">'+esc(f.l)+'</div>'+(adm&&f.sid!=null?'<div class="small">'+esc(STUD[f.sid]||'')+'</div>':'')+'<div class="small muted">'+money(f.a)+' · échéance '+fdate(f.due)+'</div></div><div style="display:flex;flex-direction:column;gap:6px;align-items:flex-end"><span class="pill '+cl+'">'+lb+'</span>'+
   (f.st==='due'&&r!=='admin'&&r!=='prof'?'<button class="btn sm" data-a="payd" data-v="'+esc(f.id)+'">J\'ai payé</button>':'')+
   (f.st==='pending'&&can('feesw')?'<button class="btn sm" data-a="payv" data-v="'+esc(f.id)+'">Valider</button>':'')+
   (can('feesw')?'<button class="btn ghost sm" data-a="feedel" data-v="'+esc(f.id)+'">Retirer</button>':'')+'</div></div>'}).join('')||'<p class="muted small">Aucuns frais enregistrés.</p>')+'</div>';
  h+='<p class="xs muted">Les paiements se font au secrétariat de l\'établissement. « J\'ai payé » envoie une déclaration que l\'administration valide.</p>';
  return h;
}

function elevesView(){
  var q=(S.ui.q||'').toLowerCase(),a=S.ui.acls||'all';
  var h='<div class="chips"><button class="chip" data-a="acls" data-v="all" aria-pressed="'+(a==='all')+'">Toutes</button>'+CLASSES.map(function(k){return '<button class="chip" data-a="acls" data-v="'+k.id+'" aria-pressed="'+(a===k.id)+'">'+k.n+'</button>'}).join('')+'</div>';
  if((S.ui.acls||'all')!=='all')h+='<button class="btn block" data-a="openbul" data-v="c:'+S.ui.acls+'">Générer les bulletins de la '+esc(cls(S.ui.acls).n)+'</button>';if(can('add'))h+='<button class="btn ghost block" data-a="addmenu">Ajouter un élève, un enseignant, une classe…</button>';else if(can('adds'))h+='<button class="btn block" data-a="addst">Ajouter un nouvel élève</button>';h+='<input id="q" type="search" placeholder="Nom, prénom ou matricule" aria-label="Rechercher un élève" value="'+esc(S.ui.q)+'">';
  var fdoc=S.ui.fdoc||'',fsex=S.ui.fsex||'',mq=window.MC&&MC.manquantes,PCS=((window.MC&&MC.PCS)||[]).filter(function(p){return p[2]});
  var L=STUD.map(function(n,i){return [n,i]}).filter(function(x){var i=x[1],f=S.info[i]||{};if(isOut(i)||(a!=='all'&&CL[i]!==a)||nzq(x[0]+' '+(f.mat||'')).indexOf(nzq(q))<0)return false;
    if(fsex&&(f.sex||'M')!==fsex)return false;if(!fdoc||!mq)return true;var m=mq(i);return fdoc==='ko'?m.length>0:fdoc==='ok'?!m.length:m.indexOf(fdoc)>-1});
  function op(v,l,c){return '<option value="'+esc(v)+'"'+(v===c?' selected':'')+'>'+esc(l)+'</option>'}
  h+='<div class="filtres">'+(mq?'<select id="fdoc" aria-label="Filtrer par dossier">'+op('','Tous les dossiers',fdoc)+op('ko','Documents manquants',fdoc)+PCS.map(function(p){return op(p[1],'Il manque : '+p[1],fdoc)}).join('')+op('ok','Dossier complet',fdoc)+'</select>':'')
   +'<select id="fsex" aria-label="Filtrer par sexe">'+op('','Filles et garçons',fsex)+op('F','Filles',fsex)+op('M','Garçons',fsex)+'</select><span class="small b">'+L.length+' élève(s)</span></div>';
  h+='<div class="card list">'+(L.length?'':'<p class="small muted">Aucun élève ne correspond.</p>')+L.map(function(x){var i=x[1],m=genAvg(i,1);
    return '<button class="item" style="background:none;border:0;border-bottom:1px solid var(--line);text-align:left;width:100%" data-a="stu" data-v="'+i+'"><div class="grow" style="flex:1;min-width:0"><div class="b">'+esc(x[0])+'</div><div class="small muted">'+esc(cls(CL[i]).n)+' · '+S.absences.filter(function(a){return a.sid===i}).length+' absence(s)/retard(s) · '+stPill((S.info[i]||{}).st||'N')+'</div>'+(window.MC&&MC.manquantes&&MC.manquantes(i).length?'<div class="xs" style="color:var(--danger)">Dossier incomplet : '+esc(MC.manquantes(i).join(', '))+'</div>':'')+'</div><span class="pill '+tone(m)+'">'+fm(m)+'</span></button>'}).join('')+'</div>';
  return h;
}
function nzq(t){return String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
document.addEventListener('change',function(e){var id=e.target&&e.target.id;if(id==='fdoc'||id==='fsex'){S.ui[id]=e.target.value;render()}});
function appelKey(){return S.ui.cls+'|'+iso(new Date())+'|'+T().s}
function appelView(){
  var ids=SI(S.ui.cls),a,prev=(S.appels||{})[appelKey()];
  if(!S.ui.appel){S.ui.appel={};S.ui.appelMin={};ids.forEach(function(i){S.ui.appel[i]=(prev&&prev.st[i])||'P';if(prev&&prev.mn&&prev.mn[i])S.ui.appelMin[i]=prev.mn[i]})}a=S.ui.appel;S.ui.appelMin=S.ui.appelMin||{};
  return (prev?'<div class="lock">'+ic('check')+'<span>Appel déjà fait aujourd’hui à '+new Date(prev.ts).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})+' (par '+esc(prev.by)+'). Un seul appel par séance : vous pouvez le rectifier ci-dessous.</span></div>':'')+'<div class="card"><p class="small muted" style="margin:0 0 6px">'+esc(sub(T().s).n)+' · '+esc(cls(S.ui.cls).n)+' · '+fdate(iso(new Date()),true)+'</p>'+
  '<div class="roll">'+ids.map(function(i){return '<div><div class="b small">'+esc(STUD[i])+'</div><div class="seg">'+
   [['P','Présent','p'],['A','Absent','a'],['R','Retard','r']].map(function(o){return '<button class="'+o[2]+'" data-a="setapp" data-v="'+i+':'+o[0]+'" aria-pressed="'+(a[i]===o[0])+'">'+o[1]+'</button>'}).join('')+'</div>'+
   (a[i]==='R'?'<div class="row" style="margin-top:6px"><label for="mn'+i+'" style="margin:0">Retard de</label><input id="mn'+i+'" type="number" inputmode="numeric" min="1" max="240" value="'+(S.ui.appelMin[i]||10)+'" style="width:84px"><span class="small muted">minutes</span></div>':'')+'</div>'}).join('')+
  '</div><button class="btn ghost block" style="margin-top:14px" data-a="allp">Tous présents</button><button class="btn block" style="margin-top:8px" data-a="saveappel">'+(prev?'Rectifier l’appel':'Valider l’appel')+'</button><p class="xs muted" style="margin:8px 0 0">Les parents des absents et des retardataires sont prévenus automatiquement dans l’application.</p></div>';
}
var LCAT=['Vêtement','Cahier / Livre','Électronique','Clés / Badge','Sac / Trousse','Autre'];
function lostView(){
  var f=S.ui.lf||'all',me=who(),adm=can('lostw');
  var L=S.lost.filter(function(x){return f==='all'?x.st!=='returned':f==='returned'?x.st==='returned':x.k===f&&x.st!=='returned'});
  var h='<div class="hero"><h2>Objets perdus et trouvés</h2><p>Signalez un objet perdu ou trouvé. Les objets trouvés sont déposés à la vie scolaire.</p></div>';
  h+='<button class="btn block" data-a="lostnew">Signaler un objet</button>';
  h+='<div class="chips">'+[['all','En cours'],['lost','Perdus'],['found','Trouvés'],['returned','Restitués']].map(function(o){return '<button class="chip" data-a="lf" data-v="'+o[0]+'" aria-pressed="'+(f===o[0])+'">'+o[1]+'</button>'}).join('')+'</div>';
  h+=L.map(function(x){var ret=x.st==='returned',ac='';
    if(x.st==='open'&&x.by!==me)ac+='<button class="btn sm" data-a="lostclaim" data-v="'+x.id+'">'+(x.k==='found'?'C’est à moi':'Je l’ai trouvé')+'</button>';
    if(!ret&&(adm||x.by===me))ac+='<button class="btn ghost sm" data-a="lostret" data-v="'+x.id+'">Marquer restitué</button>';
    return '<div class="card"><div class="row between"><span class="pill '+(ret?'ok':x.k==='lost'?'warn':'info')+'">'+(ret?'Restitué':x.k==='lost'?'Perdu':'Trouvé')+'</span><span class="xs muted">'+fdate(x.d)+'</span></div><h3 style="margin-top:8px">'+esc(x.t)+'</h3>'+(x.img?'<img class="lph" src="'+esc(x.img)+'" alt="Photo de l’objet">':'')+'<div class="small muted">'+esc(x.cat)+' · '+esc(x.pl)+'</div>'+(x.x?'<p class="small" style="margin:6px 0 0">'+esc(x.x)+'</p>':'')+
    '<div class="xs muted" style="margin-top:6px">Signalé par '+esc(x.by)+'</div>'+(x.st==='claimed'?'<div class="small b" style="margin-top:6px;color:var(--blue)">Réclamé par '+esc(x.cl)+' · en attente de remise</div>':'')+(ac?'<div class="row" style="margin-top:10px;gap:8px;flex-wrap:wrap">'+ac+'</div>':'')+'</div>'}).join('')||'<div class="card muted small">Aucun objet dans cette catégorie.</div>';
  return h;
}
function profilView(){
  var ro=S.ui.role,who=S.ui.name,rows=[],n=ro==='admin'?POS[S.ui.pos].n:ROLES[ro].n;
  function row(l,v){if(v)rows.push('<div class="row between" style="padding:7px 0;border-bottom:1px solid var(--line);gap:12px"><span class="small muted">'+l+'</span><span class="small b" style="text-align:right;overflow-wrap:anywhere">'+esc(v)+'</span></div>')}
  if(ro==='eleve'){var i=MY(),f=S.info[i]||{},c=CL[i];
    row('Classe',cls(c).n);row('Matricule',f.mat);row(acc(f.sex==='F','Né le','Née le'),f.dob?fd(f.dob):'');row('Lieu de naissance',f.pob&&f.pob!=='—'?f.pob:'');row('Sexe',f.sex==='F'?'Féminin':f.sex==='M'?'Masculin':'');row('Nationalité',f.nat);row('Statut',(STS[f.st]||[''])[0]);row('Parent / tuteur',f.tut);row('Téléphone du tuteur',f.tel);row('Professeur principal',(S.cfg[c]||{}).pp)}
  else if(ro==='parent')(S.ui.kids||[S.ui.sid]).forEach(function(k){row('Enfant',STUD[k]+' · '+cls(CL[k]).n)});
  else if(ro==='prof'){row('Matière',sub(T().s).n);row('Classes',(T().cl||[]).map(function(c){return cls(c).n}).join(', '))}
  else row('Fonction',n);
  row('Identifiant',S.ui.acc);
  var ph=ro==='eleve'?'':ro==='parent'&&S.ph&&S.ph[pk()]?'<p class="xs muted" style="margin:8px 0 0">Pour changer à nouveau votre photo, adressez-vous à l’établissement.</p>':'<label class="btn ghost sm" style="margin:8px 0 0;display:inline-block;color:var(--fg)">Changer la photo<input id="ph" type="file" accept="image/*" hidden></label>';
  return '<div class="card"><div class="row">'+av(pk(),who,76)+'<div><div class="b" style="font-size:17px">'+esc(who)+'</div><div class="small muted">'+esc(n)+'</div>'+ph+'</div></div><div style="margin-top:10px">'+rows.join('')+'</div></div>'+
   profExtra()+'<button class="btn ghost block" data-a="pw">Changer mon mot de passe</button>'+(window.MC&&MC.pushBtn?MC.pushBtn():'')+'<button class="btn ghost block" data-a="logout">Se déconnecter</button>'+
   (window.MB_CLOUD?'':'<button class="btn ghost block" data-a="reset" id="rst">Réinitialiser les données d\'exemple</button>');
}

/* ---------- Feuille et toast ---------- */
/* Fenêtre unique : en ouvrir une remplace la précédente. Croix en haut, retrait des boutons Fermer/Annuler redondants,
   fermeture par clic à l'extérieur, glissement vers le bas ou bouton Retour du téléphone. */
var LAY=[],SKIP=0;
/* history.back() est différé par le navigateur : tant qu'il n'est pas terminé, on n'ajoute pas d'entrée
   (sinon le « retour » suivant peut quitter l'application et la recharger) */
function layerPush(l){l.pushed=true;try{history.pushState({mcl:l.id},'')}catch(e){}}
function layerOpen(id,fn){if(LAY.some(function(l){return l.id===id}))return;var l={id:id,fn:fn};LAY.push(l);if(!SKIP)layerPush(l)}
function layerClose(id){var i=-1;LAY.forEach(function(l,k){if(l.id===id)i=k});if(i<0)return;var l=LAY.splice(i,1)[0];if(!l.pushed)return;SKIP++;try{history.back()}catch(e){SKIP--}}
window.addEventListener('popstate',function(){if(SKIP>0){SKIP--;if(!SKIP)LAY.forEach(function(l){if(!l.pushed)layerPush(l)});return}var l=LAY.pop();if(l)l.fn()});
function hideSheet(){var w=$('#sheetwrap');w.hidden=true;var sh=$('#sheet');sh.style.transform='';sh.classList.remove('drag')}
function openSheet(html){
  html=String(html).replace(/<button[^>]*data-a="close"[^>]*>[^<]*<\/button>/g,'');
  var sh=$('#sheet');sh.innerHTML='<button class="sheetx" data-a="close" aria-label="Fermer">×</button>'+html;sh.scrollTop=0;sh.style.transform='';
  $('#sheetwrap').hidden=false;layerOpen('sheet',hideSheet)}
function closeSheet(){hideSheet();layerClose('sheet')}
var tt;function toast(m){var t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(function(){t.hidden=true},2200)}
function val(id){var e=document.getElementById(id);return e?e.value.trim():''}

/* ---------- Actions ---------- */
var A={
 fill:function(v){var p=v.split('|');document.getElementById('lu').value=p[0];document.getElementById('lp').value=p[1];return 'keep'},
 auth:function(){var u=val('lu').toLowerCase(),p=document.getElementById('lp').value,a=S.accounts.filter(function(x){return x.u===u})[0];
  if(!a||a.h!==hash(u+':'+p)){toast('Identifiant ou mot de passe incorrect.');return 'keep'}
  if(a.off){toast('Compte suspendu. Contactez l’administration.');return 'keep'}
  startSession(a)},
 pw:function(){openSheet('<h3>Changer le mot de passe</h3><label for="p0">Mot de passe actuel</label><input id="p0" type="password"><label for="p1">Nouveau (8 caractères minimum)</label><input id="p1" type="password"><button class="btn block" style="margin-top:12px" data-a="pwsave">Enregistrer</button><button class="btn ghost block" style="margin-top:8px" data-a="close">Annuler</button>');return 'keep'},
 pwsave:function(){var a=S.accounts.filter(function(x){return x.u===S.ui.acc})[0],o=document.getElementById('p0').value,n=document.getElementById('p1').value;
  if(!a||a.h!==hash(a.u+':'+o)){toast('Mot de passe actuel incorrect.');return 'keep'}if(n.length<8){toast('8 caractères minimum.');return 'keep'}a.h=hash(a.u+':'+n);closeSheet();toast('Mot de passe modifié.')},
 accoff:function(v){if(!can('comptes')||v===S.ui.acc)return 'keep';S.accounts.forEach(function(a){if(a.u===v)a.off=!a.off})},
 accreset:function(v){if(!can('comptes'))return 'keep';var t='Mb@'+Math.random().toString(36).slice(2,8);S.accounts.forEach(function(a){if(a.u===v)a.h=hash(v+':'+t)});save();openSheet('<h3>Mot de passe temporaire</h3><p class="small">Communiquez-le à l’utilisateur pour <b>'+esc(v)+'</b> :</p><p class="b" style="font-size:22px;letter-spacing:.05em">'+t+'</p><button class="btn block" data-a="close">Fermer</button>');return 'keep'},
 accnew:function(){if(!can('comptes'))return 'keep';openSheet('<h3>Créer un compte</h3><label for="nk">Profil</label><select id="nk"><option value="eleve">Élève</option><option value="parent">Parent</option><option value="prof">Enseignant</option><option value="proviseur">Proviseur</option><option value="de">Directeur des études</option><option value="sg">Surveillant général</option><option value="surv">Surveillant</option><option value="dvs">Directeur de la vie scolaire</option><option value="admin">Administrateur</option></select><label for="ns">Élève (ou enfant du parent)</label><select id="ns">'+STUD.map(function(n,i){return '<option value="'+i+'">'+esc(n)+' · '+cls(CL[i]).n+'</option>'}).join('')+'</select><label for="nt">Fiche enseignant</label><select id="nt">'+TEACH.map(function(t){return '<option value="'+t.id+'">'+esc(t.n)+'</option>'}).join('')+'</select><label for="nn">Nom (direction)</label><input id="nn"><label for="nu">Identifiant</label><input id="nu" autocapitalize="none"><label for="np">Mot de passe (8 caractères minimum)</label><input id="np" type="text"><button class="btn block" style="margin-top:12px" data-a="accsave">Créer</button><button class="btn ghost block" style="margin-top:8px" data-a="close">Annuler</button>');return 'keep'},
 accsave:function(){if(!can('comptes'))return 'keep';var u=val('nu').toLowerCase(),p=document.getElementById('np').value,k=val('nk'),a={u:u,off:false};
  if(!u||p.length<8){toast('Identifiant requis, mot de passe de 8 caractères minimum.');return 'keep'}
  if(S.accounts.some(function(x){return x.u===u})){toast('Cet identifiant existe déjà.');return 'keep'}
  a.h=hash(u+':'+p);
  if(k==='eleve'||k==='parent'){a.r=k;a.sid=+val('ns');a.n=k==='eleve'?STUD[a.sid]:'Parent de '+STUD[a.sid]}
  else if(k==='prof'){a.r='prof';a.tid=val('nt');a.n=TEACH.filter(function(t){return t.id===a.tid})[0].n}
  else{a.r='staff';a.pos=k;a.n=val('nn')||POS[k].n}
  S.accounts.push(a);closeSheet();toast('Compte créé.')}, pick:function(v){if(S.ui.role!=='prof'||T().cl.indexOf(v)<0){toast('Classe non affectée à votre compte.');return 'keep'}S.ui.cls=v;S.ui.view='home';S.ui.appel=null;S.ui.thread=null;S.ui.filt='all'},
 chcls:function(){S.ui.cls=null;S.ui.view='home';S.ui.appel=null;S.ui.thread=null},
 tlogin:function(v){if(window.MB_CLOUD)return 'keep';S.ui=U('prof');S.ui.tid=v},
 acls:function(v){S.ui.acls=v},
 lf:function(v){S.ui.lf=v},
 lostnew:function(){openSheet('<h3>Signaler un objet</h3><label for="lk">Situation</label><select id="lk"><option value="lost">J’ai perdu un objet</option><option value="found">J’ai trouvé un objet</option></select><label for="lt">Objet</label><input id="lt" placeholder="Ex. Gourde grise"><label for="lc">Catégorie</label><select id="lc">'+LCAT.map(function(x){return '<option>'+x+'</option>'}).join('')+'</select><label for="lp">Lieu</label><input id="lp" placeholder="Ex. Salle 12, cour, bibliothèque"><label for="lx">Détails (facultatif)</label><textarea id="lx"></textarea><label for="lph">Photo de l’objet (facultatif)</label><input id="lph" type="file" accept="image/*"><button class="btn block" style="margin-top:12px" data-a="lostsave">Publier</button><button class="btn ghost block" style="margin-top:8px" data-a="close">Annuler</button>');return 'keep'},
 lostsave:function(){var t=val('lt');if(!t)return toast('Décrivez l’objet.');S.lost.unshift({id:uid('l'),k:val('lk'),t:t,cat:val('lc'),pl:val('lp')||'Lieu non précisé',x:val('lx'),d:iso(new Date()),st:'open',by:who()});closeSheet();toast('Objet signalé.')},
 lostclaim:function(v){S.lost.forEach(function(x){if(x.id===v){x.st='claimed';x.cl=who()}});toast('Demande envoyée à la vie scolaire.')},
 lostret:function(v){S.lost.forEach(function(x){if(x.id===v&&(can('lostw')||x.by===who()))x.st='returned'});toast('Objet marqué comme restitué.')}, login:function(v){if(v==='prof'){S.ui.role=null;S.ui.pick='prof';return}S.ui=U(v)},
 logout:function(){S.ui=U(null)},
 tab:function(v){if(v==='edt')S.ui.day=null;S.ui.view=v;S.ui.thread=null},
 go:function(v){if(v==='edt')S.ui.day=null;S.ui.view=v;S.ui.thread=null},
 back:function(){if(S.ui.thread){S.ui.thread=null}else if(S.ui.view==='bulletin')S.ui.view=S.ui.role==='admin'?'eleves':(S.ui.role==='prof'?'plus':'notes');else S.ui.view=(S.ui.view==='ann'&&S.ui.role!=='admin')?'home':'plus'},
 day:function(v){S.ui.day=+v},
 trim:function(v){S.ui.trim=+v},
 filt:function(v){S.ui.filt=v},
 hw:function(v){S.homework.forEach(function(x){if(x.id===v)x.done=!x.done})},
 hwadd:function(){if(!ok())return 'keep';var t=val('hwt');if(!t)return toast('Indiquez le travail à faire.');S.homework.push({id:uid('h'),c:S.ui.cls,s:T().s,t:t,d:val('hwd')||addDays(3),note:val('hwn'),done:false});toast('Devoir publié pour '+cls(S.ui.cls).n+'.')},
 hwdel:function(v){S.homework=S.homework.filter(function(x){return x.id!==v});toast('Devoir retiré.')},
 justify:function(v){openSheet('<h3>Justifier l’absence</h3><label for="jm">Message</label><textarea id="jm" placeholder="Expliquez le motif (maladie, rendez-vous médical, décès…)"></textarea><label for="jf">Justificatif (photo compressée automatiquement, ou document de 600 Ko max)</label><input id="jf" type="file" accept="image/*,.pdf,.doc,.docx"><button class="btn block" style="margin-top:12px" data-a="justsend" data-v="'+v+'">Envoyer la justification</button><button class="btn ghost block" style="margin-top:8px" data-a="close">Annuler</button>');return 'keep'},
 justsend:function(v){var m=val('jm'),fi=document.getElementById('jf'),f=fi&&fi.files&&fi.files[0];if(!m){toast('Écrivez un message de justification.');return 'keep'}
 var fin=function(att){S.absences.forEach(function(a){if(a.id===v&&a.sid===MY()){a.status='En attente';a.motif=m;if(att)a.att=att}});notify('abs','Justificatif reçu',STUD[MY()]+' a envoyé une justification',{can:'absw'},'abs');logA('abs','Justification envoyée · '+STUD[MY()]);closeSheet();save();render();toast('Justification envoyée.')};
 if(!f){fin(null);return 'keep'}
 if(f.type&&f.type.indexOf('image/')===0){shrinkImg(f,1280,.7,function(d){fin({n:f.name.replace(/\.\w+$/,'')+'.jpg',t:'image/jpeg',d:d})});return 'keep'}
 if(f.size>600000){toast('Fichier trop lourd (600 Ko maximum).');return 'keep'}
 var rd=new FileReader();rd.onload=function(){fin({n:f.name,t:f.type,d:rd.result})};rd.onerror=function(){toast('Lecture du fichier impossible.')};rd.readAsDataURL(f);return 'keep'},
 nf:function(v){S.ui.nf=v},
 actudel:function(v){if(!can('annw'))return 'keep';PB().drop(S.news.filter(function(n){return n.id===v})[0]);S.news=S.news.filter(function(n){return n.id!==v});toast('Actualité retirée.')},
 actusave:function(){if(!can('annw'))return 'keep';var t=val('wt'),x=val('wx');if(!t||!x){toast('Titre et texte requis.');return 'keep'}
  var m=PB().take('w','actusave');if(!m)return 'keep';var un=document.getElementById('wu').checked;
  if(un)S.news.forEach(function(n){n.un=false});var k=val('wk');if(k==='Autre actualité')k=(val('wko')||'').trim()||k;var n={id:uid('w'),k:k,t:t,x:x,d:iso(new Date()),by:S.ui.sub,un:un,img:null,att:m.att};if(m.ev)n.ev=m.ev;if(m.exp)n.exp=m.exp;
  S.news.unshift(n);notify('actu',t,x.slice(0,140),'*','actu');logA('pub','Actualité publiée : '+t);save();render();toast('Actualité publiée.');return 'keep'},
 calm:function(v){S.ui.cm=(S.ui.cm||0)+(+v)},
 calday:function(v){var l=absOf().filter(function(a){return a.date===v});openSheet('<h3>'+fdate(v,true)+'</h3><div class="list">'+l.map(function(a){return absItem(a,S.ui.role)}).join('')+'</div><button class="btn ghost block" style="margin-top:10px" data-a="close">Fermer</button>');return 'keep'},
 absrej:function(v){if(!can('absw'))return 'keep';S.absences.forEach(function(a){if(a.id===v)a.status='Rejetée'});toast('Justification rejetée.')},
 theme:function(){S.theme=isDark()?'light':'dark'},
 print:function(){if(S.ui.role==='eleve'||S.ui.role==='parent'){toast('Impression non autorisée : aperçu non officiel.');return 'keep'}try{buildPrintZone();window.print()}catch(e){toast('Impression indisponible ici.')}return 'keep'},
 openbul:function(v){if(S.ui.role==='eleve'||S.ui.role==='parent')S.ui.bl=[MY()];else if(!can('eleves')){toast('Accès refusé.');return 'keep'}else S.ui.bl=v.indexOf('c:')===0?SI(v.slice(2)):[+v];S.ui.view='bulletin'},
 absok:function(v){if(!can('absw'))return 'keep';S.absences.forEach(function(a){if(a.id===v)a.status='Justifiée'});toast('Absence justifiée.')},
 close:function(){closeSheet();return 'keep'},
 thread:function(v){S.ui.thread=v},
 send:function(){var t=val('msgtxt');if(!t)return 'keep';var th=thread(S.ui.thread);th.m.push({f:0,t:t,ts:iso(new Date())});},
 newmsg:function(){var o={eleve:TEACH.filter(function(t){return t.cl.indexOf(MYC())>-1}).map(function(t){return t.n}).concat(['Administration']),parent:['Professeur principal','Administration'],prof:['Administration'].concat(S.ui.role==='prof'?SI(S.ui.cls).map(function(i){return 'Parent de '+STUD[i]}):[]),admin:['Enseignants','Parents']}[S.ui.role];
   openSheet('<h3>Nouveau message</h3><label for="nw">Destinataire</label><select id="nw">'+o.map(function(x){return '<option>'+esc(x)+'</option>'}).join('')+'</select><label for="nt">Message</label><textarea id="nt"></textarea><button class="btn block" style="margin-top:12px" data-a="newsend">Envoyer</button>');return 'keep'},
 newsend:function(){var t=val('nt');if(!t)return toast('Écrivez un message.');var w=val('nw'),k=tkey();if(!S.threads[k])S.threads[k]=[];S.threads[k].unshift({id:uid('t'),c:S.ui.role==='prof'?S.ui.cls:undefined,w:w,m:[{f:0,t:t,ts:iso(new Date())}]});closeSheet();toast('Message envoyé.')},
 annadd:function(){if(!can('annw'))return 'keep';var t=val('at'),x=val('ax');if(!t||!x)return toast('Titre et message requis.');var m=PB().take('a','annadd');if(!m)return 'keep';var n={id:uid('n'),t:t,x:x,aud:val('aa'),d:iso(new Date()),by:'Administration',att:m.att};if(m.ev)n.ev=m.ev;if(m.exp)n.exp=m.exp;S.ann.unshift(n);toast('Annonce publiée.')},
 anndel:function(v){if(!can('annw'))return 'keep';PB().drop(S.ann.filter(function(x){return x.id===v})[0]);S.ann=S.ann.filter(function(x){return x.id!==v});toast('Annonce retirée.')},
 evdel:function(v){if(!can('agendaw'))return 'keep';PB().drop(S.events.filter(function(x){return x.id===v})[0]);S.events=S.events.filter(function(x){return x.id!==v});toast('Événement retiré.')},
 evadd:function(){if(!can('agendaw'))return 'keep';var t=val('et');if(!t)return toast('Indiquez l\'intitulé.');var m=PB().take('e','evadd');if(!m)return 'keep';var n={id:uid('e'),d:val('ed'),t:t,k:val('ek'),att:m.att};if(m.exp)n.exp=m.exp;S.events.push(n);toast('Événement ajouté.')},
 resadd:function(){if(!ok())return 'keep';var t=val('rt');if(!t)return toast('Indiquez le titre.');var fi=document.getElementById('rf'),fl=fi&&fi.files&&fi.files[0]?fi.files[0].name:'';S.res.unshift({id:uid('r'),c:S.ui.cls,s:T().s,t:t,k:val('rk'),by:T().n,f:fl,dt:iso(new Date())});toast('Publié pour '+cls(S.ui.cls).n+'.')},
 feeadd:function(){if(!can('feesw'))return 'keep';var l=val('fl'),a=parseInt(val('fa'),10),w=val('fw'),d=val('fd');if(!l||!(a>0)||!d){toast('Libellé, montant et échéance requis.');return 'keep'}
  var ids=w.indexOf('c:')===0?SI(w.slice(2)):[+w.slice(2)];if(!ids.length){toast('Aucun élève dans cette classe.');return 'keep'}
  ids.forEach(function(i){S.fees.push({id:uid('p'),sid:i,l:l,a:a,due:d,st:'due'})});ids.forEach(function(i){notify('autre','Nouveaux frais à payer',STUD[i]+' · '+l+' · '+money(a),{sid:i},'fees')});logA('autre','Frais ajoutés : '+l+' ('+ids.length+' élève(s))');toast('Frais ajoutés pour '+ids.length+' élève(s).')},
 feedel:function(v){if(!can('feesw'))return 'keep';S.fees=S.fees.filter(function(f){return f.id!==v});toast('Frais retirés.')},
 payd:function(v){S.fees.forEach(function(f){if(f.id===v)f.st='pending'});toast('Déclaration envoyée à l\'administration.')},
 payv:function(v){if(!can('feesw'))return 'keep';S.fees.forEach(function(f){if(f.id===v)f.st='paid'});toast('Paiement validé.')},
 savegrades:function(){if(!ok()||lockedMsg())return 'keep';var l=val('evl')||'Évaluation',n=0,t='t'+S.ui.trim,d=iso(new Date()),s=T().s;
   var BM=parseFloat((val('evm')||'20').replace(',','.'));if(!(BM>0&&BM<=100))BM=20;
  SI(S.ui.cls).forEach(function(i){var raw=val('g'+i),st=val('s'+i),e;
    if(st==='D'||st==='NC'){S.grades[i][s][t].push({n:0,r:0,m:BM,l:l,d:d,st:st});n++;return}
    if(raw===''&&st!=='A')return;
    var v=raw===''?0:parseFloat(raw.replace(',','.'));if(isNaN(v)||v<0||v>BM)return;
    e={n:Math.round(v/BM*2000)/100,r:v,m:BM,l:l,d:d};if(st==='A')e.st='A';S.grades[i][s][t].push(e);n++});
   if(!n){toast('Aucune note valide (entre 0 et '+BM+').');return 'keep'}
   (S.evals||[]).forEach(function(e){if(e.c===S.ui.cls&&e.s===s&&e.l===l)e.done=true});
   toast(n+' note(s) enregistrée(s).')},
 allp:function(){var o={};SI(S.ui.cls).forEach(function(i){o[i]='P'});S.ui.appel=o;S.ui.appelMin={}},
 setapp:function(v){var p=v.split(':');S.ui.appel[p[0]]=p[1]},
 saveappel:function(){if(!ok())return 'keep';var n=0,d=iso(new Date()),key=appelKey(),s=T().s,prev=S.appels&&S.appels[key];S.ui.appelMin=S.ui.appelMin||{};S.appels=S.appels||{};
  var old=S.absences.filter(function(a){return a.ak===key});S.absences=S.absences.filter(function(a){return a.ak!==key});var st={},mn={};
  SI(S.ui.cls).forEach(function(i){var x=S.ui.appel[i];st[i]=x;if(x==='A'||x==='R'){var m=x==='R'?Math.max(1,Math.min(240,parseInt(S.ui.appelMin[i],10)||10)):0,kind=x==='A'?'Absence':'Retard';mn[i]=m;
    var o=old.filter(function(a){return a.sid===i&&a.kind===kind})[0];
    if(o){o.min=m;S.absences.push(o)}else{S.absences.push({id:uid('a'),sid:i,date:d,s:s,kind:kind,min:m,status:'Non justifiée',motif:'',ak:key});n++}}});
  S.appels[key]={ts:Date.now(),by:who(),st:st,mn:mn};S.ui.appel=null;S.ui.appelMin={};
  toast(prev?'Appel rectifié · absences mises à jour sans doublon.':(n?n+' absence(s)/retard(s) enregistré(s) · parents prévenus.':'Tous les élèves sont présents.'))},
 docpick:function(v){S.ui.ds=+v;S.ui.acls=CL[+v]},
 stu:function(v){var i=+v,t=1;openSheet('<div class="row" style="margin-bottom:8px">'+av('s:'+i,STUD[i],64)+(can('photo')?'<label class="btn ghost sm" style="margin:0;display:inline-block;color:var(--fg)">Changer la photo<input id="phs" data-sid="'+i+'" type="file" accept="image/*" hidden></label>':'')+'</div><h3>'+esc(STUD[i])+'</h3><p class="small muted">'+cls(CL[i]).n+' · Moyenne générale '+fm(genAvg(i,t))+' · Rang '+rankT(i,t)+'/'+csize(i)+'</p><div class="scroll-x"><table><tbody>'+
   SJ(CL[i]).map(function(s){var v=subjAvg(i,s.id,t);return '<tr><td>'+esc(s.n)+'</td><td class="n b">'+(v==null?sMark(i,s,t):fm(v))+'</td></tr>'}).join('')+'</tbody></table></div>'+stRow(i)+(can('editel')?'<button class="btn block" style="margin-top:12px" data-a="stedit" data-v="'+i+'">Modifier les informations</button>':'')+parentsBox(i)+(can('eleves')?'<button class="btn block" style="margin-top:12px" data-a="openbul" data-v="'+i+'">Voir le bulletin</button>':'')+'<button class="btn ghost block" style="margin-top:8px" data-a="close">Fermer</button>');return 'keep'},
 reset:function(){var b=$('#rst');if(b&&b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Confirmer la réinitialisation';b.className='btn danger block';return 'keep'}S=seed();toast('Données d\'exemple restaurées.')}
};
/* ===== Version 5 : emplois du temps, coefficients, conduite, absences, ajouts ===== */
var GRP=['Disciplines','Langues','Sciences','Sciences humaines','Développement personnel'];
/* groupe deviné d'après le nom ; le choix du directeur des études (gm) l'emporte */
function grpAuto(n){n=String(n||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  if(/\beps\b|education physique|\bsport|\barts?\b|dessin|musique|travaux manuels/.test(n))return 'Développement personnel';
  if(/francais|anglais|espagnol|allemand|arabe|chinois|mandarin|portugais|italien|russe|latin|\bgrec|langue|litterature|redaction|orthographe|grammaire|lecture|dictee/.test(n))return 'Langues';
  if(/histoire|geographie|economi|civique|sociologie|\bdroit\b|comptabilite/.test(n))return 'Sciences humaines';
  if(/math|physique|chimie|\bsvt\b|vie et de la terre|biologie|geologie|informatique|technologie|statistique/.test(n))return 'Sciences';
  return ''}
function grp(s){return (s.gm&&s.g)||grpAuto(s.n)||s.g||'Disciplines'}
function grpRank(g){var k=GRP.indexOf(g);return k<0?GRP.length:k}
function grpCmp(a,b){return grpRank(a)-grpRank(b)||String(a).localeCompare(String(b))}
function grpList(){var o=GRP.slice();SUBJ.forEach(function(s){var g=grp(s);if(o.indexOf(g)<0)o.push(g)});return o.sort(grpCmp)}
function grpField(p,x){var cur=x&&x.gm?x.g:'';return '<label for="'+p+'">Groupe sur le bulletin</label><select id="'+p+'"><option value="">Automatique (selon le nom)</option>'+grpList().map(function(g){return '<option value="'+esc(g)+'"'+(g===cur?' selected':'')+'>'+esc(g)+'</option>'}).join('')+'</select><label for="'+p+'n">Ou créer un nouveau groupe (facultatif)</label><input id="'+p+'n" maxlength="40" placeholder="Ex. Enseignement technique">'}
function grpRead(p,name){var nw=val(p+'n').replace(/\s+/g,' '),g=nw||val(p);
  if(nw)g=grpList().filter(function(x){return x.toLowerCase()===nw.toLowerCase()})[0]||nw;
  return g?{g:g,gm:true}:{g:grpAuto(name)||'Disciplines',gm:false}}
var PAL=['#0f6b43','#1f5fa8','#b98200','#8a3fa8','#c2410c','#0e7490','#9d174d'];
function restoreOrig(){STUD=ORIG.stud.slice();CL=ORIG.cl.slice();CLASSES=JSON.parse(ORIG.classes);TEACH=JSON.parse(ORIG.teach);SUBJ=JSON.parse(ORIG.subj)}
function syncRefs(o){STUD=o.stud;CL=o.cl;CLASSES=o.classes;TEACH=o.teach;SUBJ=o.subj}
function matr(i){return 'MB26'+('0000'+(i+1)).slice(-4)}
function seedEdt(c){if(c==='1d')return EDT.map(function(d){return d.map(function(x){return x.slice()})});
  return [0,1,2,3,4,5].map(function(d){var r=[];TEACH.forEach(function(t){t.sl.forEach(function(x){if(x[0]===d&&x[2]===c)r.push([x[1],t.s,x[3],t.id])})});return r.sort(function(a,b){return a[0]<b[0]?-1:1})})}
function seedExtra(o){
  o.stud=STUD;o.cl=CL;o.classes=CLASSES;o.teach=TEACH;o.subj=SUBJ;o.ph={};o.cond={};o.info={};
  var FEM=/^(Ornella|Grâce|Christelle|Laure|Prisca|Sarah|Merveille|Estelle|Aïcha|Ruth|Divine|Cynthia|Judith|Claire|Océane|Mireille|Nadège|Flora|Salomé|Tatiana|Esther)$/;
  STUD.forEach(function(n,i){var w=n.split(' ');o.info[i]={sex:FEM.test(w[w.length-1])?'F':'M',dob:(2008+i%3)+'-'+pad(1+i%12)+'-'+pad(1+(i*7)%28),pob:'Makokou',nat:'Gabonaise',st:'N',mat:matr(i)}});
  var K={'1d':{math:5,svt:5,pc:4,fr:3,ang:2,hg:2,philo:2,eps:1},tc:{math:6,pc:5,svt:4,fr:3,ang:2,hg:2,philo:3,eps:1},'2a':{math:3,svt:2,fr:5,ang:3,hg:3,eps:1},'3e':{math:4,svt:2,fr:4,ang:3,hg:2,eps:1}},PP={'1d':'Mme Ella',tc:'M. Ndong','2a':'M. Nguema','3e':'Mme Ella'};
  o.cfg={};o.edt={};CLASSES.forEach(function(k){o.cfg[k.id]={sj:K[k.id],cond:1,cm:'auto',pp:PP[k.id]};o.edt[k.id]=seedEdt(k.id)});
  o.disc=[{id:'d1',sid:0,d:addDays(-6),g:1,t:'Bavardage répété en classe'},{id:'d2',sid:3,d:addDays(-4),g:2,t:'Insolence envers un enseignant'}];
}
/* matières par classe, notes et conduite */
function SJ(c){var f=S.cfg[c]||{sj:{}},o=[];SUBJ.forEach(function(s){var k=f.sj&&f.sj[s.id];if(k>0)o.push({id:s.id,n:s.n,c:+k,p:s.p,g:grp(s)})});
  if(f.cond>0)o.push({id:'cond',n:'Conduite',c:+f.cond,p:'',g:'Développement personnel',cd:1});
  return o.map(function(x,i){x.i=i;return x}).sort(function(a,b){return grpCmp(a.g,b.g)||a.i-b.i})}
function trOf(d){var m=+d.slice(5,7);return m>=9?1:m<=3?2:3}
function absH(sid,t,s,nj){var h=0;S.absences.forEach(function(a){if(a.sid!==sid||trOf(a.date)!==t||(s&&a.s!==s)||(nj&&a.status==='Justifiée'))return;h+=a.kind==='Retard'?(a.min||0)/60:2});return h}
function fH(h){var m=Math.round(h*60);return Math.floor(m/60)+'h'+pad(m%60)}
function dPts(sid,t){var p=0;S.disc.forEach(function(d){if(d.sid===sid&&trOf(d.d)===t)p+=d.g});return p}
function hasG(sid,t){return SUBJ.some(function(s){var g=S.grades[sid]&&S.grades[sid][s.id];return g&&g['t'+t].some(cnt_)})}
function condAuto(sid,t){return Math.max(0,Math.round((20-0.5*absH(sid,t,null,true)-dPts(sid,t))*4)/4)}
function condNote(sid,t){var f=S.cfg[CL[sid]]||{};if(f.cm==='sg'){var v=S.cond[sid+'_'+t];return v==null?null:v}return hasG(sid,t)?condAuto(sid,t):null}
function rankS(sid,s,t){var o=rankX(sid,function(i){return subjAvg(i,s,t)});return o?o.r:null}
function assign(t,c,s){t.aff=affOf(t).concat([[c,s]]);if(t.cl.indexOf(c)<0)t.cl.push(c)}
function profOf(c,s){var t=TEACH.filter(function(x){return teaches(x,c,s)})[0];return t?t.n:'NC'}
function tOf(c,x){return x[3]||((TEACH.filter(function(t){return teaches(t,c,x[1])})[0]||{}).id)}
function TSL(t){t=t.all||t;var o=[];CLASSES.forEach(function(k){((S.edt&&S.edt[k.id])||[]).forEach(function(day,d){day.forEach(function(x){if(x[3]===t.id||(!x[3]&&teaches(t,k.id,x[1])))o.push([d,x[0],k.id,x[2],x[1]])})})});return o}
function toM(z){return +z.slice(0,2)*60+ +z.slice(3,5)}
function hm(m){m=Math.max(0,Math.min(1439,m));return pad(Math.floor(m/60))+':'+pad(m%60)}
var DURS=[[30,'30 min'],[45,'45 min'],[60,'1 h'],[90,'1 h 30'],[120,'2 h'],[150,'2 h 30'],[180,'3 h'],[240,'4 h']];
/* liste « Durée » : elle calcule l'heure de fin ; « Autre » laisse saisir la fin à la main */
function durOpts(cur,other){var L=DURS.slice();if(cur>0&&!L.some(function(d){return d[0]===cur}))L.push([cur,Math.floor(cur/60)+' h '+pad(cur%60)]);return '<option value="">'+(other||'Autre (saisir l’heure de fin)')+'</option>'+L.map(function(d){return '<option value="'+d[0]+'"'+(d[0]===cur?' selected':'')+'>'+d[1]+'</option>'}).join('')}
function durSel(a,b,va,vb){var cur=toM(vb)-toM(va);return '<label for="du_'+a+'">Durée du cours</label><select id="du_'+a+'" data-dur="'+a+':'+b+'">'+durOpts(cur)+'</select>'}
document.addEventListener('change',function(e){
  var t=e.target;if(!t||!t.id)return;var sel=t.getAttribute('data-dur')?t:document.getElementById('du_'+t.id);
  if(sel){var p=sel.getAttribute('data-dur').split(':'),a=document.getElementById(p[0]),b=document.getElementById(p[1]);if(a&&b&&a.value&&sel.value){b.value=hm(toM(a.value)+ +sel.value);b.dispatchEvent(new Event('change',{bubbles:true}))}return}
  var du=document.querySelector('[data-dur$=":'+t.id+'"]');if(du){var a2=document.getElementById(du.getAttribute('data-dur').split(':')[0]);if(a2&&a2.value&&t.value){var n=String(toM(t.value)-toM(a2.value));du.value=[].some.call(du.options,function(o){return o.value===n})?n:''}}
});
function ov(a,b){var x=a.split('–').map(toM),y=b.split('–').map(toM);return x[0]<y[1]&&y[0]<x[1]}
function fd(s){return s?s.split('-').reverse().join('/'):'—'}
/* photo de profil */
function pk(){return S.ui.role==='eleve'?'s:'+MY():'a:'+S.ui.acc}
function av(k,n,sz){var p=S.ph&&S.ph[k];sz=sz||36;return '<span class="av" style="width:'+sz+'px;height:'+sz+'px;font-size:'+Math.round(sz*.42)+'px">'+(p?'<img src="'+esc(p)+'" alt="">':esc((n||'?').charAt(0).toUpperCase()))+'</span>'}
function shrink(f,cb){var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){var s=200,cv=document.createElement('canvas');cv.width=cv.height=s;var m=Math.min(im.width,im.height);cv.getContext('2d').drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,s,s);cb(cv.toDataURL('image/jpeg',.82))};im.onerror=function(){toast('Image illisible.')};im.src=r.result};r.readAsDataURL(f)}
/* menu latéral (grand écran) */
function side(){var seen={},it=tabs().filter(function(t){return t[0]!=='plus'}).concat(plusItems()),h='<aside class="side"><div class="sb"><div class="logo-s" role="img" aria-label="Logo"></div><div><b>Léonard Mbamakoue</b><div class="xs muted">Espace numérique</div></div></div><nav aria-label="Menu principal">';
  it.forEach(function(x){if(seen[x[0]])return;seen[x[0]]=1;h+='<button data-a="go" data-v="'+x[0]+'"'+(S.ui.view===x[0]?' aria-current="true"':'')+'>'+ic(x[2])+'<span>'+x[1]+'</span></button>'});
  return h+'</nav><div class="sf">'+av(pk(),S.ui.name||'',38)+'<div style="min-width:0;flex:1"><div class="b small">'+esc(S.ui.name||'')+'</div><div class="xs muted">'+esc(S.ui.sub||'')+'</div></div></div><button class="btn ghost sm" data-a="logout">Déconnexion</button></aside>'}
var DENY='<div class="card muted small">Accès réservé.</div>';
/* absences : recherche, tri, filtres */
function absFilter(l){var q=(S.ui.aq||'').toLowerCase(),fc=S.ui.af||'all',fs=S.ui.as||'all',so=S.ui.ao||'date';
  var o=l.filter(function(a){return (fc==='all'||CL[a.sid]===fc)&&(STUD[a.sid]+' '+((S.info[a.sid]||{}).mat||'')).toLowerCase().indexOf(q)>-1&&(fs==='all'||(fs==='nj'&&(a.status==='Non justifiée'||a.status==='Rejetée'))||(fs==='w'&&a.status==='En attente')||(fs==='j'&&a.status==='Justifiée')||(fs==='rt'&&a.kind==='Retard'))});
  o.sort(function(a,b){if(so==='name')return STUD[a.sid].localeCompare(STUD[b.sid])||(a.date<b.date?1:-1);if(so==='class')return CL[a.sid].localeCompare(CL[b.sid])||STUD[a.sid].localeCompare(STUD[b.sid]);if(so==='old')return a.date<b.date?-1:1;return a.date<b.date?1:-1});
  var wn=o.filter(function(a){return a.status==='En attente'}).length;
  var ch=function(act,cur,arr){return '<div class="chips">'+arr.map(function(x){return '<button class="chip" data-a="'+act+'" data-v="'+x[0]+'" aria-pressed="'+(cur===x[0])+'">'+x[1]+'</button>'}).join('')+'</div>'};
  return {l:o,h:'<div class="card stack" style="gap:8px"><input id="aq" type="search" placeholder="Nom, prénom ou matricule" aria-label="Rechercher un élève" value="'+esc(S.ui.aq||'')+'">'+ch('afl',fc,[['all','Toutes les classes']].concat(CLASSES.map(function(k){return [k.id,k.n]})))+ch('ast',fs,[['all','Tous'],['nj','Non justifiées'],['w','En attente'],['j','Justifiées'],['rt','Retards']])+'<div class="xs muted b">Trier par</div>'+ch('aso',so,[['date','Récentes'],['old','Anciennes'],['name','Nom A–Z'],['class','Classe']])+'<div class="row between small"><span><b>'+o.length+'</b> résultat(s)</span>'+(can('absw')&&wn?'<button class="btn sm" data-a="absbulk">Valider les '+wn+' justificatif(s) en attente affichés</button>':'')+'</div></div>'}}
/* emploi du temps (programmation par le directeur des études) */
function edtView(){
  var dn=new Date().getDay(),d=S.ui.day;if(d==null)d=dn===0?0:dn-1;var P=S.ui.role==='prof',W=can('edtw');
  var h='<div class="chips" role="tablist">'+DAYS.map(function(n,i){return '<button class="chip" data-a="day" data-v="'+i+'" aria-pressed="'+(i===d)+'">'+n.slice(0,3)+'.'+(i===(dn===0?-1:dn-1)?' ●':'')+'</button>'}).join('')+'</div>';
  if(S.ui.role==='admin')h=clsChips()+h;
  if(dn===0&&S.ui.day==null)h+='<div class="card small muted">Dimanche : pas de cours. Voici le programme de lundi.</div>';
  HL=(d===(dn===0?-1:dn-1));var c=P?S.ui.cls:EC(),list,form='';
  if(W){var E=(S.edt[c]||[])[d]||[];list=E.map(function(x,ix){var s=sub(x[1]);return '<div class="slot"><div class="t">'+x[0].replace('–','<br>')+'</div><div style="flex:1;min-width:0"><div class="b">'+esc(s.n)+'</div><div class="small muted">'+esc(x[2])+' · '+esc((TEACH.filter(function(t){return t.id===tOf(c,x)})[0]||{n:profOf(c,x[1])}).n)+'</div></div><button class="btn ghost sm" data-a="slotdel" data-v="'+d+':'+ix+':'+c+'">Retirer</button></div>'});
    form='<div class="card"><h3>Programmer un cours · '+DAYS[d]+' · '+esc(cls(c).n)+'</h3><div class="row"><div style="flex:1"><label for="sh1">Début</label><input id="sh1" type="time" value="07:30"></div><div style="flex:1"><label for="sh2">Fin</label><input id="sh2" type="time" value="09:30"></div></div>'+durSel('sh1','sh2','07:30','09:30')+'<label for="ss">Matière</label><select id="ss">'+SJ(c).filter(function(s){return !s.cd}).map(function(s){return '<option value="'+s.id+'">'+esc(s.n)+'</option>'}).join('')+'</select><label for="st">Enseignant</label><select id="st"><option value="">NC (aucun enseignant enregistré)</option>'+TEACH.filter(function(t){return !t.off}).map(function(t){return '<option value="'+t.id+'">'+esc(t.n)+' · '+esc(subsOf(t).map(function(x){return sub(x).n}).join(', '))+'</option>'}).join('')+'</select><label for="sr">Salle</label><input id="sr" placeholder="Ex. Salle 12"><button class="btn block" style="margin-top:12px" data-a="slotadd" data-v="'+d+':'+c+'">Ajouter au planning</button><p class="xs muted" style="margin:8px 0 0">Le système refuse un créneau si la classe, l’enseignant ou la salle sont déjà occupés.</p></div>'}
  else list=P?TSL(T()).filter(function(x){return x[0]===d&&x[2]===S.ui.cls}).sort(function(a,b){return a[1]<b[1]?-1:1}).map(pslot):EDTF(EC())[d].map(slotHtml);
  return h+'<div class="card"><h3>'+DAYS[d]+' · '+esc(cls(c).n)+'</h3>'+(list.length?list.join(''):'<p class="muted small">Pas de cours ce jour.</p>')+'</div>'+form;
}
/* coefficients, professeur principal, mode de la note de conduite */
function cfgView(){
  if(!can('cfg'))return DENY;
  var c=(S.ui.acls||'all')==='all'?((CLASSES[0]||{}).id||''):S.ui.acls,f=S.cfg[c]||(S.cfg[c]={sj:{},cond:1,cm:'auto',pp:''}),ni=function(id,v,l){return '<input id="'+id+'" type="number" min="0" max="10" step="1" inputmode="numeric" style="width:84px" value="'+v+'" aria-label="'+esc(l)+'">'};
  return clsChips()+'<button class="btn ghost block" data-a="addsj">Créer une nouvelle matière</button>'+'<div class="card"><h3>Matières et coefficients · '+esc(cls(c).n)+'</h3><p class="small muted" style="margin:0">Mettez 0 pour retirer une matière de cette classe : elle n’apparaîtra plus sur le bulletin.</p>'+
   SUBJ.slice().sort(function(a,b){return grpCmp(grp(a),grp(b))}).map(function(s,k,l){return (k&&grp(l[k-1])===grp(s)?'':'<div class="small b" style="margin-top:14px;color:var(--brand,inherit);text-transform:uppercase">'+esc(grp(s))+'</div>')+'<div class="row between" style="margin-top:8px"><div style="flex:1"><b class="small">'+esc(s.n)+'</b><div class="xs muted">Enseignant : '+esc(profOf(c,s.id))+' · <button class="xs" style="background:none;border:0;padding:4px 0;text-decoration:underline;color:inherit;cursor:pointer" data-a="sjgrp" data-v="'+esc(s.id)+'">changer de groupe</button></div></div>'+ni('k_'+s.id,(f.sj&&f.sj[s.id])||0,'Coefficient '+s.n)+'</div>'}).join('')+
   '<div class="row between" style="margin-top:8px"><div style="flex:1"><b class="small">Conduite / assiduité</b></div>'+ni('kc',f.cond||0,'Coefficient conduite')+'</div>'+
   '<label for="km">Note de conduite</label><select id="km"><option value="auto"'+(f.cm!=='sg'?' selected':'')+'>Automatique (heures d’absence, plaintes, discipline)</option><option value="sg"'+(f.cm==='sg'?' selected':'')+'>Saisie par le surveillant général</option></select>'+
   '<label for="kp">Professeur principal</label><select id="kp"><option value="">—</option>'+TEACH.filter(function(t){return !t.off}).map(function(t){return '<option'+(f.pp===t.n?' selected':'')+'>'+esc(t.n)+'</option>'}).join('')+'</select><button class="btn block" style="margin-top:12px" data-a="cfgsave" data-v="'+c+'">Enregistrer</button></div>'+
   '<div class="card small muted">Formule automatique : 20 − 0,5 point par heure d’absence non justifiée − points des plaintes (légère 1, moyenne 2, grave 3). Les retards comptent à la minute.</div>';
}
/* conduite et discipline */
function conduiteView(){
  if(!can('conduite'))return DENY;
  var c=(S.ui.acls||'all')==='all'?((CLASSES[0]||{}).id||''):S.ui.acls,t=S.ui.trim,f=S.cfg[c]||{},auto=f.cm!=='sg',W=can('condw'),ids=SI(c);
  var h=clsChips()+'<div class="chips">'+[1,2,3].map(function(i){return '<button class="chip" data-a="trim" data-v="'+i+'" aria-pressed="'+(t===i)+'">Trimestre '+i+'</button>'}).join('')+'</div>';
  h+='<div class="card"><div class="row between"><h3>'+esc(cls(c).n)+'</h3><span class="pill '+(auto?'info':'warn')+'">'+(auto?'Calcul automatique':'Saisie du surveillant')+'</span></div><div class="scroll-x"><table><thead><tr><th>Élève</th><th class="n">Abs. non just.</th><th class="n">Points plaintes</th><th class="n">Note</th></tr></thead><tbody>'+
   ids.map(function(i){var v=condNote(i,t);return '<tr><td>'+esc(STUD[i])+'</td><td class="n">'+fH(absH(i,t,null,true))+'</td><td class="n">'+dPts(i,t)+'</td><td class="n">'+(!auto&&W?'<input id="cn'+i+'" type="number" min="0" max="20" step="0.25" inputmode="decimal" style="width:84px;min-height:36px" value="'+(v==null?'':v)+'" aria-label="Conduite '+esc(STUD[i])+'">':'<b>'+fm(v)+'</b>')+'</td></tr>'}).join('')+'</tbody></table></div>'+
   (!auto&&W?'<button class="btn block" style="margin-top:12px" data-a="condsave" data-v="'+c+'">Enregistrer les notes de conduite</button>':'<p class="xs muted" style="margin:8px 0 0">'+(auto?'La note se calcule seule à partir des absences et des plaintes. Le directeur des études peut passer cette classe en saisie manuelle (Coefficients).':'Cette classe est en saisie manuelle : la note est attribuée par le surveillant général.')+'</p>')+'</div>';
  if(W){h+='<div class="card"><h3>Enregistrer une plainte / sanction</h3><label for="ds">Élève</label><select id="ds">'+ids.map(function(i){return '<option value="'+i+'">'+esc(STUD[i])+'</option>'}).join('')+'</select><label for="dg">Gravité</label><select id="dg"><option value="1">Légère (1 pt)</option><option value="2">Moyenne (2 pts)</option><option value="3">Grave (3 pts)</option></select><label for="dt">Motif</label><input id="dt" placeholder="Ex. Téléphone en classe"><button class="btn block" style="margin-top:12px" data-a="discadd">Enregistrer</button></div>';
    var L=S.disc.filter(function(d){return CL[d.sid]===c&&trOf(d.d)===t});
    h+='<div class="card list"><h3>Plaintes · trimestre '+t+'</h3>'+(L.length?L.map(function(d){return '<div class="item"><div style="flex:1;min-width:0"><div class="b">'+esc(STUD[d.sid])+'</div><div class="small muted">'+fdate(d.d)+' · '+esc(d.t)+'</div></div><span class="pill warn">'+d.g+' pt</span><button class="btn ghost sm" data-a="discdel" data-v="'+d.id+'">Retirer</button></div>'}).join(''):'<p class="muted small">Aucune plainte ce trimestre.</p>')+'</div>'}
  return h;
}
function addView(){
  if(!can('add'))return DENY;
  return '<div class="menu">'+[['addst','Nouvel élève','users'],['addtc','Nouvel enseignant','user'],['addcl','Nouvelle classe','grid'],['addsj','Nouvelle matière','book']].map(function(x){return '<button class="tile" data-a="'+x[0]+'">'+ic(x[2])+'<b>'+x[1]+'</b></button>'}).join('')+'</div><div class="card small muted">Les comptes d’accès (parents, direction…) se créent dans « Comptes » par l’administrateur. Les coefficients d’une nouvelle matière se règlent dans « Coefficients » par le directeur des études.</div>';
}
/* nom du parent ou tuteur : celui de la fiche de l'élève, sinon celui d'un compte parent rattaché */
function nomTuteur(i){var n=String((S.info[i]||{}).tut||'').trim();if(n&&n!=='—')return n;
  var a=(S.accounts||[]).filter(function(x){return x.r==='parent'&&kidsOf(x).indexOf(i)>-1&&x.n&&!/^\s*parents?\b/i.test(x.n)})[0];return a?a.n:''}
/* bulletin selon le modèle officiel (matières adaptées à la classe) */
function avgCls(c,t){var a=0,n=0;SI(c).forEach(function(i){var m=genAvg(i,t);if(m!=null){a+=m;n++}});return n?a/n:null}
function bul(i,t,prev){
  var c=CL[i],f=S.cfg[c]||{},inf=S.info[i]||{},ids=SI(c),mm=0,ff=0,J=SJ(c),tc=0,tp=0,cur=null,rows='';
  ids.forEach(function(j){((S.info[j]||{}).sex==='F')?ff++:mm++});
  J.forEach(function(s){var v=subjAvg(i,s.id,t);if(v!=null){tc+=s.c;tp+=v*s.c}});
  J.forEach(function(s){if(s.g!==cur){cur=s.g;rows+='<tr class="gr"><td colspan="9">'+esc(s.g.toUpperCase())+'</td></tr>'}
    var v=subjAvg(i,s.id,t),m=v==null?sMark(i,s,t):'—';
    rows+='<tr><td>'+esc(s.n)+'</td><td class="n"><b>'+(v==null?m:fm(v))+'</b></td><td class="n">'+fm(classAvg(s.id,t,c))+'</td><td class="n">'+s.c+'</td><td class="n">'+(v==null?m:fm(v*s.c))+'</td><td class="n">'+mk(rankST(i,s.id,t),m)+'</td><td class="n">'+(s.cd?'':fH(absH(i,t,s.id,false)))+'</td><td>'+esc((!s.cd&&S.apr&&S.apr[i+'_'+s.id+'_'+t])||mk(appr(v),m))+'</td><td>'+esc(s.cd?'':profOf(c,s.id))+'</td></tr>'});
  var g=genAvg(i,t),gm=gMark(i,t),nc=g==null&&gm==='NC',all=ids.map(function(j){return genAvg(j,t)}).filter(function(x){return x!=null}),hi=all.length?Math.max.apply(null,all):null,lo=all.length?Math.min.apply(null,all):null;
  var yr=[1,2,3].map(function(x){return genAvg(i,x)}).filter(function(x){return x!=null}),ya=yr.length?yr.reduce(function(a,b){return a+b},0)/yr.length:null;
  var bil=[1,2,3].map(function(x){var gx=genAvg(i,x),av=avgCls(c,x),mx=x>t?'':gMark(i,x);return '<tr><td>'+(x===1?'1er':x+'ème')+' trimestre</td><td class="n">'+(gx==null?mx:fm(gx))+'</td><td class="n">'+(av==null?(x>t?'':'—'):fm(av))+'</td><td class="n">'+mk(gx==null?'':rankT(i,x),mx==='NC'?'Non classé':mx)+'</td></tr>'}).join('');
  var pv=S.accounts.filter(function(a){return a.pos==='proviseur'})[0],ph=S.ph&&S.ph['s:'+i],th=absH(i,t,null,false);
  return '<div class="bul'+(prev?' prev':'')+'"><div class="bh2"><div><div>Ministère de l’Éducation Nationale</div><b>LYCÉE LÉONARD MBAMAKOUE</b><div>BP 97 · Tél. 066594244</div></div><div class="lg"></div><div class="r">Année scolaire<br><b>'+esc(S.year||'2026-2027')+'</b></div></div>'+
  '<div class="bt">BULLETIN – '+(t===1?'1ER':t+'E')+' TRIMESTRE</div>'+
  '<div class="bi"><div class="ph">'+(ph?'<img src="'+esc(ph)+'" alt="">':'')+'</div><div class="bg"><div class="nm">'+esc(STUD[i])+' <span style="font-weight:500">['+esc(inf.mat||'')+']</span></div><div>'+acc(inf.sex==='F','Né','Née')+' le : '+fd(inf.dob)+'</div><div>Lieu de naissance : '+esc(inf.pob||'—')+'</div><div>Classe : '+esc(cls(c).n)+'</div><div>Sexe : '+(inf.sex==='F'?'Féminin':'Masculin')+' | Statut : ['+esc(inf.st||'N')+']</div><div>Effectif : '+ids.length+' · Masculin : '+mm+' | Féminin : '+ff+'</div><div>Nationalité : '+esc(inf.nat||'—')+'</div></div></div>'+
  '<div class="scroll-x"><table><thead><tr><th>Disciplines</th><th class="n">Moy. apprenant</th><th class="n">Moy. classe</th><th class="n">Coef</th><th class="n">Note × coef</th><th class="n">Rang</th><th class="n">Absences</th><th>Appréciation</th><th>Professeur</th></tr></thead><tbody>'+rows+
  '<tr class="tot"><td><b>TOTAUX</b></td><td></td><td></td><td class="n"><b>'+tc+'</b></td><td class="n"><b>'+(tc?fm(tp):gm)+'</b></td><td class="n"><b>'+(nc?'Non classé':mk(rankT(i,t),gm))+'</b></td><td class="n"><b>'+fH(th)+'</b></td><td colspan="2"><b>'+(nc?'Non classé':'Moyenne : '+fm(g)+(g==null?'':' / 20'))+'</b></td></tr></tbody></table></div>'+
  '<div class="two"><div><b>PROFIL DE LA CLASSE</b><table><tbody><tr><td>Forte moyenne trim.</td><td class="n">'+fm(hi)+'</td></tr><tr><td>Faible moyenne trim.</td><td class="n">'+fm(lo)+'</td></tr><tr><td>Moyenne de la classe</td><td class="n">'+fm(avgCls(c,t))+'</td></tr><tr><td>Professeur principal</td><td class="n">'+esc(f.pp||'—')+'</td></tr></tbody></table></div>'+
  '<div><b>BILAN</b><table><thead><tr><th></th><th class="n">Apprenant</th><th class="n">Classe</th><th class="n">Rang</th></tr></thead><tbody>'+bil+'<tr><td>Moyenne annuelle</td><td class="n">'+(ya==null?gm:fm(ya))+'</td><td></td><td></td></tr></tbody></table></div></div>'+
  '<p style="margin:10px 0 2px"><b>APPRÉCIATION DU CONSEIL DE CLASSE</b></p><div class="two" style="margin-top:2px"><div>Conduite : <b>'+mk(appr(condNote(i,t)),gm)+'</b></div><div>Travail : <b>'+mk(appr(g),gm)+'</b></div><div>Fréquentation : <b>'+fH(th)+' d’absence</b></div><div>Décision : <b>'+(g==null?gm:concl(g))+'</b></div></div>'+
  '<div class="sg"><div>Le parent / tuteur'+(nomTuteur(i)?'<br><b>'+esc(nomTuteur(i))+'</b>':'')+'</div><div style="text-align:right">'+acc(sigOf('proviseur').f,'Le Proviseur','La Proviseure')+(prev?'<br><span class="xs" style="color:#777">Aperçu non officiel · ni signature ni cachet</span>':'<br><b>'+esc(pv?pv.n:'')+'</b>'+sigHtml(sigOf('proviseur')))+'</div></div><div class="xs" style="margin-top:8px;color:#555">Édité le '+fdate(iso(new Date()),true)+'</div>'+(prev?'':(window.MC&&MC.seal?MC.seal('B',i,bulExtra(i,t)):''))+'</div>';
}
function bulletinView(){
  var st=S.ui.role==='eleve'||S.ui.role==='parent',el=st,l=st?[MY()]:(S.ui.bl||[]),t=S.ui.trim;
  return '<div class="chips noprint">'+[1,2,3].map(function(i){return '<button class="chip" data-a="trim" data-v="'+i+'" aria-pressed="'+(t===i)+'">Trimestre '+i+'</button>'}).join('')+'</div>'+
   (el?'<div class="lock noprint">'+ic('shield')+'<span>Aperçu non officiel, en lecture seule, avec filigrane : sans signature, ni cachet, ni nom du proviseur. Impression impossible. Le bulletin officiel est remis par l’administration.</span></div>':'<div class="row noprint btnrow" style="gap:8px"><button class="btn block" style="flex:1" data-a="bulpdf">Télécharger en PDF</button><button class="btn ghost block" style="flex:1" data-a="print">Imprimer</button></div>')+
   '<div class="bzoom noprint" role="group" aria-label="Zoom du bulletin"><button data-a="bz" data-v="-1" aria-label="Réduire">−</button><button data-a="bz" data-v="0">Ajuster</button><button data-a="bz" data-v="1" aria-label="Agrandir">+</button><span class="xs muted">Pincez pour zoomer</span></div>'+
   (l.length?l.map(function(i){return '<div class="bulbox"><div class="bulin">'+bul(i,t,el)+'</div></div>'}).join(''):'<div class="card muted small">Aucun élève sélectionné.</div>');
}
/* ---- actions ---- */
A.afl=function(v){S.ui.af=v};A.ast=function(v){S.ui.as=v};A.aso=function(v){S.ui.ao=v};
A.absbulk=function(){if(!can('absw'))return 'keep';var n=0;absFilter(absOf()).l.forEach(function(a){if(a.status==='En attente'){a.status='Justifiée';n++}});toast(n+' absence(s) justifiée(s).')};
A.addmenu=function(){S.ui.view='add'};
A.slotdel=function(v){if(!can('edtw'))return 'keep';var p=v.split(':');(S.edt[p[2]][+p[0]]).splice(+p[1],1);toast('Cours retiré.')};
A.slotadd=function(v){if(!can('edtw'))return 'keep';var p=v.split(':'),d=+p[0],c=p[1],h1=val('sh1'),h2=val('sh2'),s=val('ss'),tid=val('st'),ro=val('sr')||'—',t=TEACH.filter(function(x){return x.id===tid})[0];
  if(!h1||!h2||h1>=h2){toast('Heure de début et de fin incorrectes.');return 'keep'}
  if(!s||(!t&&(tid||TEACH.some(function(x){return !x.off&&subsOf(x).indexOf(s)>-1})))){toast('Choisissez une matière et un enseignant.');return 'keep'}
  if(t&&subsOf(t).indexOf(s)<0){toast(t.n+' n’enseigne pas '+sub(s).n+'.');return 'keep'}
  var autre=TEACH.filter(function(x){return x.id!==tid&&teaches(x,c,s)})[0];if(t&&autre){toast(sub(s).n+' est déjà enseigné par '+autre.n+' dans cette classe.');return 'keep'}
  var hh=h1+'–'+h2,bad='';S.edt[c]=S.edt[c]||[[],[],[],[],[],[]];
  S.edt[c][d].forEach(function(x){if(ov(x[0],hh))bad='Cette classe a déjà un cours sur ce créneau.'});
  CLASSES.forEach(function(k){if(k.id===c)return;((S.edt[k.id]||[])[d]||[]).forEach(function(x){if(!ov(x[0],hh))return;if(t&&tOf(k.id,x)===tid)bad=t.n+' est déjà en cours en '+k.n+' sur ce créneau.';else if(ro!=='—'&&x[2]===ro)bad='La salle '+ro+' est occupée par '+k.n+'.'})});
  if(bad){toast(bad);return 'keep'}
  if(t&&!teaches(t,c,s))assign(t,c,s);
  S.edt[c][d].push([hh,s,ro,tid]);S.edt[c][d].sort(function(a,b){return a[0]<b[0]?-1:1});toast('Cours programmé.')};
A.psub=function(v){if(S.ui.role!=='prof')return 'keep';S.ui.psub=v;S.ui.appel=null;S.ui.thread=null;if(S.ui.cls&&T().cl.indexOf(S.ui.cls)<0)S.ui.cls=null};
A.cfgsave=function(c){if(!can('cfg'))return 'keep';var f=S.cfg[c]=S.cfg[c]||{sj:{},cond:1,cm:'auto',pp:''},n=function(id){return Math.max(0,Math.min(10,parseInt(val(id),10)||0))};
  f.sj={};SUBJ.forEach(function(s){var k=n('k_'+s.id);if(k>0)f.sj[s.id]=k});f.cond=n('kc');f.cm=val('km')==='sg'?'sg':'auto';f.pp=val('kp');toast('Enregistré pour '+cls(c).n+'.')};
A.condsave=function(c){if(!can('condw'))return 'keep';var t=S.ui.trim,n=0;SI(c).forEach(function(i){var r=val('cn'+i),k=i+'_'+t;if(r===''){delete S.cond[k];return}var v=parseFloat(r.replace(',','.'));if(!isNaN(v)&&v>=0&&v<=20){S.cond[k]=v;n++}});toast(n+' note(s) de conduite enregistrée(s).')};
A.discadd=function(){if(!can('condw'))return 'keep';var t=val('dt');if(!t){toast('Indiquez le motif.');return 'keep'}S.disc.push({id:uid('d'),sid:+val('ds'),d:iso(new Date()),g:+val('dg')||1,t:t});toast('Plainte enregistrée.')};
A.discdel=function(v){if(!can('condw'))return 'keep';S.disc=S.disc.filter(function(d){return d.id!==v})};
A.addst=function(){if(!canAdd())return 'keep';openSheet('<h3>Nouvel élève</h3><label for="n_n">Nom complet</label><input id="n_n" placeholder="Nom Prénom"><label for="n_c">Classe</label><select id="n_c">'+CLASSES.map(function(k){return '<option value="'+k.id+'">'+esc(k.n)+'</option>'}).join('')+'</select><div class="row"><div style="flex:1"><label for="n_x">Sexe</label><select id="n_x"><option value="F">Féminin</option><option value="M">Masculin</option></select></div><div style="flex:1"><label for="n_r">Statut</label><select id="n_r"><option value="N">N · Nouveau</option><option value="R">R · Redoublant</option><option value="A">A · Ancien</option><option value="T">T · Transféré</option></select></div></div><label for="n_d">Date de naissance</label><input id="n_d" type="date"><label for="n_p">Lieu de naissance</label><input id="n_p"><label for="n_t">Nationalité</label><input id="n_t" value="Gabonaise">'+(can('photo')?'<label for="n_f">Photo (facultatif)</label><input id="n_f" type="file" accept="image/*">':'')+'<label for="n_u">Identifiant de connexion (facultatif)</label><input id="n_u" autocapitalize="none"><label for="n_w">Mot de passe (8 caractères minimum)</label><input id="n_w"><button class="btn block" style="margin-top:12px" data-a="stsave">Ajouter l’élève</button><button class="btn ghost block" style="margin-top:8px" data-a="close">Annuler</button>');return 'keep'};
A.stsave=function(){if(!canAdd())return 'keep';var n=val('n_n'),u=val('n_u').toLowerCase(),w=document.getElementById('n_w').value;if(!n){toast('Nom complet requis.');return 'keep'}
  if(u&&(w.length<8||S.accounts.some(function(x){return x.u===u}))){toast('Compte : identifiant libre et mot de passe de 8 caractères minimum.');return 'keep'}
  var f=((document.getElementById('n_f')||{}).files||[])[0],fin=function(ph){var i=STUD.length;STUD.push(n);CL.push(val('n_c'));S.grades[i]={};SUBJ.forEach(function(s){S.grades[i][s.id]={t1:[],t2:[],t3:[]}});
    S.info[i]={sex:val('n_x'),dob:val('n_d'),pob:val('n_p')||'—',nat:val('n_t')||'Gabonaise',st:val('n_r'),mat:matr(i)};if(ph)S.ph['s:'+i]=ph;
    if(u)S.accounts.push({u:u,h:hash(u+':'+w),n:n,r:'eleve',sid:i,off:false});logA('eleve','Nouvel élève : '+n+' · '+cls(val('n_c')).n+' · statut '+val('n_r'));closeSheet();save();render();toast('Élève ajouté : '+n)};
  if(f)shrink(f,fin);else fin(null);return 'keep'};
A.addtc=function(){if(!can('add'))return 'keep';openSheet('<h3>Nouvel enseignant</h3><label for="n_n">Nom</label><input id="n_n" placeholder="Ex. M. Obame"><label for="n_s">Matière enseignée</label><select id="n_s">'+SUBJ.map(function(s){return '<option value="'+s.id+'">'+esc(s.n)+'</option>'}).join('')+'</select><label>Classes affectées</label>'+CLASSES.map(function(k){return '<label class="row" style="margin:4px 0;color:var(--fg)"><input class="ck" type="checkbox" value="'+k.id+'" style="width:auto;min-height:0"> '+esc(k.n)+'</label>'}).join('')+'<label for="n_u">Identifiant de connexion (facultatif)</label><input id="n_u" autocapitalize="none"><label for="n_w">Mot de passe (8 caractères minimum)</label><input id="n_w"><button class="btn block" style="margin-top:12px" data-a="tcsave">Ajouter l’enseignant</button><button class="btn ghost block" style="margin-top:8px" data-a="close">Annuler</button>');return 'keep'};
A.tcsave=function(){if(!can('add'))return 'keep';var n=val('n_n'),s=val('n_s'),u=val('n_u').toLowerCase(),w=document.getElementById('n_w').value;if(!n){toast('Nom requis.');return 'keep'}
  if(u&&(w.length<8||S.accounts.some(function(x){return x.u===u}))){toast('Compte : identifiant libre et mot de passe de 8 caractères minimum.');return 'keep'}
  var id=(u||n.toLowerCase().replace(/[^a-z0-9]/g,''))+Math.random().toString(36).slice(2,4),cl=[].slice.call(document.querySelectorAll('.ck:checked')).map(function(x){return x.value});
  cl=cl.filter(function(c){return !TEACH.some(function(x){return teaches(x,c,s)})});
  TEACH.push({id:id,n:n,s:s,cl:cl,sl:[]});S.threads['prof_'+id]=[];if(u)S.accounts.push({u:u,h:hash(u+':'+w),n:n,r:'prof',tid:id,off:false});closeSheet();toast('Enseignant ajouté.')};
A.addcl=function(){if(!can('add'))return 'keep';openSheet('<h3>Nouvelle classe</h3><label for="n_n">Nom de la classe</label><input id="n_n" placeholder="Ex. Tle L">'+(window.MC&&MC.levelSelect?MC.levelSelect('n_lv',''):'')+'<label for="n_b">Abréviation</label><input id="n_b" maxlength="4" placeholder="TL"><button class="btn block" style="margin-top:12px" data-a="clsave">Créer la classe</button><button class="btn ghost block" style="margin-top:8px" data-a="close">Annuler</button>');return 'keep'};
A.clsave=function(){if(!can('add'))return 'keep';var n=val('n_n'),b=val('n_b')||n.slice(0,3).toUpperCase();if(!n){toast('Nom requis.');return 'keep'}
  var id=n.toLowerCase().replace(/[^a-z0-9]/g,'')||uid('c');if(CLASSES.some(function(k){return k.id===id})){toast('Cette classe existe déjà.');return 'keep'}
  CLASSES.push({id:id,n:n,b:b,c:PAL[CLASSES.length%PAL.length],lv:val('n_lv')});S.cfg[id]={sj:{},cond:1,cm:'auto',pp:''};S.edt[id]=[[],[],[],[],[],[]];closeSheet();toast('Classe créée : réglez ses matières dans Coefficients.')};
A.sjgrp=function(v){if(!can('cfg'))return 'keep';var x=SUBJ.filter(function(s){return s.id===v})[0];if(!x)return 'keep';openSheet('<h3>'+esc(x.n)+'</h3>'+grpField('g_g',x)+'<button class="btn block" style="margin-top:12px" data-a="sjgrpsave" data-v="'+esc(v)+'">Enregistrer</button><button class="btn ghost block" style="margin-top:8px" data-a="close">Annuler</button>');return 'keep'};
A.sjgrpsave=function(v){if(!can('cfg'))return 'keep';var x=SUBJ.filter(function(s){return s.id===v})[0];if(!x)return 'keep';var gr=grpRead('g_g',x.n);x.g=gr.g;x.gm=gr.gm;logA('coef','Groupe de '+x.n+' : '+grp(x));closeSheet();toast(x.n+' : groupe « '+grp(x)+' ».')};
A.addsj=function(){if(!can('add')&&!can('cfg'))return 'keep';openSheet('<h3>Nouvelle matière</h3><label for="n_n">Nom</label><input id="n_n" placeholder="Ex. Théâtre">'+grpField('n_g')+'<button class="btn block" style="margin-top:12px" data-a="sjsave">Ajouter la matière</button><button class="btn ghost block" style="margin-top:8px" data-a="close">Annuler</button>');return 'keep'};
A.sjsave=function(){if(!can('add')&&!can('cfg'))return 'keep';var n=val('n_n');if(!n){toast('Nom requis.');return 'keep'}var id=n.toLowerCase().replace(/[^a-z0-9]/g,'')||uid('s');if(SUBJ.some(function(s){return s.id===id})){toast('Cette matière existe déjà.');return 'keep'}
  var gr=grpRead('n_g',n);SUBJ.push({id:id,n:n,c:1,p:'',g:gr.g,gm:gr.gm});S.grades&&Object.keys(S.grades).forEach(function(i){S.grades[i][id]={t1:[],t2:[],t3:[]}});closeSheet();toast('Matière ajoutée : le directeur des études fixe son coefficient.')};
document.addEventListener('change',function(e){var t=e.target;if(t.classList&&t.classList.contains('accph')&&t.files[0]&&can('comptes')){var u=t.getAttribute('data-u');shrink(t.files[0],function(d){S.ph=S.ph||{};S.ph['a:'+u]=d;logA('compte','Photo du parent mise à jour · @'+u);save();render();toast('Photo mise à jour.')})}});
A.accdel=function(v){if(!can('comptes')||v===S.ui.acc)return 'keep';var a=S.accounts.filter(function(x){return x.u===v})[0];if(!a||protAcc(a))return 'keep';
  if(!confirm('Supprimer définitivement le compte @'+v+' ? La personne ne pourra plus se connecter. Sa fiche, ses notes et ses documents sont conservés.'))return 'keep';
  if(window.MB_CLOUD&&window.MC.delAccount){window.MC.delAccount(v);return 'keep'}
  S.accounts.splice(S.accounts.indexOf(a),1);logA('compte','Compte supprimé · @'+v);save();render();toast('Compte supprimé.');return 'keep'};
document.addEventListener('change',function(e){if(e.target.id==='phs'&&e.target.files[0]&&can('photo')){var i=+e.target.getAttribute('data-sid');shrink(e.target.files[0],function(d){S.ph=S.ph||{};S.ph['s:'+i]=d;logA('eleve','Photo mise à jour : '+STUD[i]);save();render();A.stu(String(i));toast('Photo mise à jour.')})}
  if(e.target.id==='ph'&&S.ui.role!=='eleve'&&!(S.ui.role==='parent'&&S.ph&&S.ph[pk()])&&e.target.files[0]){if(S.ui.role==='parent'&&!confirm('Vous ne pourrez plus changer cette photo ensuite. Continuer ?'))return;shrink(e.target.files[0],function(d){S.ph=S.ph||{};S.ph[pk()]=d;save();render();toast('Photo mise à jour.')})}});

/* ===================================================================
   VERSION 6 : logo en fond, notifications, journal d'activité, années
   scolaires, signatures et cachets, photos d'objets, mode hors-ligne
   =================================================================== */
var NXT_={'3e':'2a','2a':'1d','1d':'tc','tc':''};
var STS={N:['Nouveau','info'],R:['Redoublant','warn'],A:['Ancien','ok'],T:['Transféré','info'],S:['Sorti','bad']};
var NK={lost:['Objet perdu','warn'],cours:['Cours','info'],abs:['Absence','bad'],actu:['Actualité','ok'],autre:['Autre','']};
var CATL={note:'Notes',abs:'Absences',coef:'Coefficients',eleve:'Élèves',compte:'Comptes',objet:'Objets',pub:'Publications',edt:'Emplois du temps',annee:'Années',autre:'Autre'};
var LASTA,LASTU=null,LASTFAV=-1,LOGO_IMG=null,AC=null,BK=null;

function stPill(c){var t=STS[c]||STS.N;return '<span class="pill '+t[1]+'">'+esc(c||'N')+' · '+t[0]+'</span>'}
function isOut(i){return !!(S&&S.info&&S.info[i]&&S.info[i].out)}
function canAdd(){return can('add')||can('adds')}
function idset(a){var m={};a.forEach(function(x){m[x.id]=1});return m}
function fresh(a,m){return a.filter(function(x){return !m[x.id]})}
function dl(name,txt,type){try{var b=new Blob([txt],{type:type+';charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500)}catch(e){toast('Téléchargement impossible ici.')}}

/* ---------- migration d'un ancien état (v5 → v6) ---------- */
function migrate(o){
  if(!o.log)o.log=[];if(!o.notifs)o.notifs=[];if(!o.nc)o.nc=0;
  if(!o.year)o.year='2026-2027';if(!o.arch)o.arch={};if(!o.sig)o.sig={};if(!o.nx)o.nx={};
  if(!o.sync)o.sync={q:0,last:null};if(o.snd===undefined)o.snd=true;
  if(!o.clo)o.clo={};if(!o.apr)o.apr={};if(!o.evals)o.evals=[];if(!o.appels)o.appels={};if(o.seuil==null)o.seuil=8;if(!o.alr)o.alr={};if(!o.vreg)o.vreg={};if(!o.dem)o.dem=[];if(!o.rempl)o.rempl=[];if(!o.dif)o.dif={m:10,h:6};if(!o.cfk)o.cfk={};
  if(o.accounts&&!o.accounts.some(function(a){return a.pos==='surv'}))o.accounts.push({u:'surv',h:hash('surv:Surveille@456'),n:'M. Obame',r:'staff',pos:'surv',off:false});
}

/* ---------- journal d'activité ---------- */
function roleLbl(){var r=S.ui.role;return r==='admin'?POS[S.ui.pos].n:r==='prof'?'Enseignant':r==='parent'?'Parent':r==='eleve'?'Élève':'—'}
function clFromTxt(t){t=String(t);for(var i=0;i<CLASSES.length;i++)if(t.indexOf(CLASSES[i].n)>-1)return CLASSES[i].id;return ''}
function logA(c,t,cl){
  if(!S.ui||!S.ui.role)return;S.log=S.log||[];
  cl=cl||clFromTxt(t)||(S.ui.role==='prof'?S.ui.cls:(S.ui.acls&&S.ui.acls!=='all'?S.ui.acls:''))||'';
  S.log.unshift({ts:Date.now(),w:S.ui.name||'?',r:roleLbl(),c:c,t:t,cl:cl});
  if(S.log.length>1000)S.log.length=1000;
  if(S.sync&&!navigator.onLine)S.sync.q=(S.sync.q||0)+1;
}
function HK(n,pre,post){var o=A[n];if(!o)return;A[n]=function(v){var b=null;try{if(pre)b=pre(v)}catch(e){}var r=o(v);if(r==='keep')return r;try{post(b,v)}catch(e){}return r}}

/* ---------- notifications ---------- */
function me_(){return S.ui&&S.ui.acc||null}
function rcpt(sp){
  if(sp==='*')return '*';
  var out=[];
  S.accounts.forEach(function(a){
    var hit=false,ch=(a.r==='eleve'||a.r==='parent');
    if(sp.roles&&sp.roles.indexOf(a.r)>-1)hit=true;
    var kk=ch?((a.kids&&a.kids.length)?a.kids:[a.sid]):[];
    if(sp.cls&&ch&&kk.some(function(k){return CL[k]===sp.cls}))hit=true;
    if(sp.sid!=null&&ch&&kk.indexOf(sp.sid)>-1)hit=true;
    if(sp.tid&&a.r==='prof'&&a.tid===sp.tid)hit=true;
    if(sp.profs&&a.r==='prof'&&TEACH.some(function(t){return t.id===a.tid&&!t.off&&(t.cl||[]).indexOf(sp.profs)>-1}))hit=true;
    if(sp.can&&a.r==='staff'&&POS[a.pos]&&POS[a.pos].can.split(' ').indexOf(sp.can)>-1)hit=true;
    if(sp.pos&&a.r==='staff'&&sp.pos.indexOf(a.pos)>-1)hit=true;
    if(sp.names&&sp.names.indexOf(a.n)>-1)hit=true;
    if(hit&&!a.off)out.push(a.u);
  });
  return out;
}
function nextNid(){if(window.MB_CLOUD)return Date.now()*1000+Math.floor(Math.random()*1000);S.nc=(S.nc||0)+1;return S.nc}
function notify(k,t,x,sp,v){
  // seul le personnel peut écrire à tout l'établissement (la base refuse sinon) : un élève, parent ou enseignant prévient la direction
  if(sp==='*'&&S.ui.role!=='admin')sp={roles:['staff','admin']};
  var to=rcpt(sp),me=me_();
  if(to!=='*'){to=to.filter(function(u){return u!==me});if(!to.length)return}
  S.notifs=S.notifs||[];
  S.notifs.unshift({i:nextNid(),ts:Date.now(),k:k,t:t,x:x||'',to:to,v:v||'notifs',ba:me,by:S.ui.name||'',rd:[]});
  if(S.notifs.length>300)S.notifs.length=300;
}
function mineN(){var a=me_();if(!a)return [];return (S.notifs||[]).filter(function(n){return n.ba!==a&&(n.to==='*'||n.to.indexOf(a)>-1)})}
function unreadList(){var a=me_();return mineN().filter(function(n){return n.rd.indexOf(a)<0})}
function unreadFor(v){return unreadList().filter(function(n){return n.v===v}).length}
function markV(v){var a=me_();if(!a)return;unreadList().forEach(function(n){if(n.v===v)n.rd.push(a)})}
function markAll(){var a=me_();if(!a)return;unreadList().forEach(function(n){n.rd.push(a)})}
function ago(ts){var m=Math.round((Date.now()-ts)/60000);if(m<1)return 'à l’instant';if(m<60)return 'il y a '+m+' min';var h=Math.round(m/60);if(h<24)return 'il y a '+h+' h';return fdate(iso(new Date(ts)))}
function hourDark(){var h=new Date().getHours();return h>=19||h<6}
function isDark(){return S.theme?S.theme==='dark':hourDark()}
function themeBtn(){var d=isDark();return '<button class="iconbtn themebtn" data-a="theme" aria-label="'+(d?'Passer en mode clair':'Passer en mode sombre')+'" title="'+(d?'Mode clair':'Mode sombre')+'" style="font-size:20px;line-height:1">'+(d?'☀️':'🌙')+'</button>'}
function bellBtn(){var n=me_()?unreadList().length:0;return '<button class="iconbtn bell" data-a="go" data-v="notifs" aria-label="Notifications'+(n?' ('+n+' non lues)':'')+'">'+ic('bell')+(n?'<b class="bdg">'+(n>9?'9+':n)+'</b>':'')+'</button>'}

/* son : généré par le navigateur, aucun fichier */
function unlock(){try{if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();if(AC&&AC.state==='suspended')AC.resume()}catch(e){}}
function ding(force){
  if(!force&&S.snd===false)return;
  unlock();try{if(navigator.vibrate)navigator.vibrate([90,60,90])}catch(e){}
  if(!AC)return;var t=AC.currentTime;
  [[880,0],[1175,.16]].forEach(function(p){var o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=p[0];
    g.gain.setValueAtTime(0.0001,t+p[1]);g.gain.exponentialRampToValueAtTime(.3,t+p[1]+.02);g.gain.exponentialRampToValueAtTime(.0001,t+p[1]+.4);
    o.connect(g);g.connect(AC.destination);o.start(t+p[1]);o.stop(t+p[1]+.45)});
}
function logoUrl(){try{var v=getComputedStyle(document.documentElement).getPropertyValue('--logo'),m=v.match(/url\(["']?([^"')]+)["']?\)/);return m?m[1]:null}catch(e){return null}}
function setFav(n){
  var draw=function(){var cv=document.createElement('canvas');cv.width=cv.height=64;var c=cv.getContext&&cv.getContext('2d');if(!c)return;
    c.fillStyle='#0f6b43';c.beginPath();c.arc(32,32,32,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(32,32,28,0,7);c.fill();
    if(LOGO_IMG)c.drawImage(LOGO_IMG,8,16,48,34);else{c.fillStyle='#0f6b43';c.font='bold 30px sans-serif';c.textAlign='center';c.fillText('M',32,43)}
    if(n>0){c.fillStyle='#e11d2e';c.beginPath();c.arc(48,16,15,0,7);c.fill();c.fillStyle='#fff';c.font='bold 20px sans-serif';c.textAlign='center';c.fillText(n>9?'9+':String(n),48,23)}
    var l=document.querySelector('link[rel=icon]');if(!l){l=document.createElement('link');l.rel='icon';document.head.appendChild(l)}l.href=cv.toDataURL('image/png')};
  var u=logoUrl();
  if(!LOGO_IMG&&u&&typeof Image==='function'){var im=new Image();im.onload=function(){LOGO_IMG=im;draw()};im.src=u}
  draw();
}
function checkNew(){
  var a=me_(),u=a?unreadList():[],n=u.length;
  if(a!==LASTA){LASTA=a;LASTU=n;if(n>0)ding();return}
  if(n>LASTU){ding();if(u[0]){toast('Nouveau : '+u[0].t);try{MC.push&&MC.push(u[0])}catch(e){}}}
  LASTU=n;
}
function afterRender(){
  try{if(window.MC&&MC.tick)MC.tick()}catch(e){}
  var a=me_(),u=a?unreadList():[],n=u.length;
  [].forEach.call(document.querySelectorAll('[data-auto]'),function(e){e.remove()});
  if(a){
    var tk=tabs().map(function(t){return t[0]}),plusN=u.filter(function(x){return tk.indexOf(x.v)<0&&x.v!=='notifs'}).length;
    var badge=function(el,c){if(!c)return;var b=document.createElement('b');b.className='bdg';b.setAttribute('data-auto','1');b.textContent=c>9?'9+':c;el.appendChild(b)};
    [].forEach.call(document.querySelectorAll('.nav button[data-v]'),function(el){var v=el.getAttribute('data-v');badge(el,v==='plus'?plusN:unreadFor(v))});
    [].forEach.call(document.querySelectorAll('.side nav button[data-v], main .tile[data-a="go"][data-v]'),function(el){badge(el,unreadFor(el.getAttribute('data-v')))});
    if(S.ui.view==='home'&&n){var st=document.querySelector('main .stack');
      if(st){var b=document.createElement('button');b.className='now';b.setAttribute('data-auto','1');b.setAttribute('data-a','go');b.setAttribute('data-v','notifs');
        b.innerHTML='<span class="dot"></span><span><b>'+n+' nouveauté'+(n>1?'s':'')+' pour vous</b><br><span class="small">'+esc(u[0].t)+'</span></span>';st.insertBefore(b,st.firstChild)}}
  }
  try{document.title=(n>0?'('+n+') ':'')+'Mbamakoue Connect'}catch(e){}
  try{if(navigator.setAppBadge){var p=n>0?navigator.setAppBadge(n):navigator.clearAppBadge();if(p&&p.catch)p.catch(function(){})}}catch(e){}
  if(n!==LASTFAV){LASTFAV=n;try{setFav(n)}catch(e){}}
  try{window.MC&&MC.after&&MC.after()}catch(e){}
  checkNew();netUI();
}

/* ---------- hors-ligne et synchronisation ---------- */
function netUI(){
  var b=document.getElementById('netbar');
  if(!b){b=document.createElement('div');b.id='netbar';b.hidden=true;document.body.appendChild(b)}
  var q=(S.sync&&S.sync.q)||0;
  if(!navigator.onLine){b.className='off';b.textContent='Mode hors-ligne · tout est enregistré sur cet appareil'+(q?' · '+q+' modification(s) à synchroniser':'');b.hidden=false}
  else if(q>0){b.className='off';b.textContent=q+' modification(s) en attente de synchronisation';b.hidden=false}
  else b.hidden=true;
}
function syncNow(auto){
  if(!navigator.onLine){toast('Hors-ligne : la synchronisation reprendra au retour du réseau.');return}
  var q=(S.sync&&S.sync.q)||0;if(!S.sync)S.sync={q:0,last:null};
  try{if(typeof window.MBA_SYNC==='function')window.MBA_SYNC({journal:S.log,enAttente:q})}catch(e){}
  S.sync.q=0;S.sync.last=Date.now();save();netUI();
  if(auto){if(q>0){var b=document.getElementById('netbar');b.className='on';b.textContent='Synchronisé · '+q+' modification(s)';b.hidden=false;setTimeout(netUI,3500)}}
  else toast(q?'Synchronisé : '+q+' modification(s).':'Tout est déjà à jour.');
}
window.addEventListener('online',function(){syncNow(true);render()});
window.addEventListener('offline',function(){netUI();render()});

/* ---------- plusieurs onglets / appareils : réception en direct ---------- */
function pullState(raw){
  try{var o=JSON.parse(raw);if(!(o&&o.grades&&o.accounts&&o.stud&&o.cfg))return;
    var ui=S.ui;migrate(o);syncRefs(o);o.ui=ui;S=o;
    var ae=document.activeElement,typing=ae&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName||'');
    if(typing||!$('#sheetwrap').hidden)afterRender();else render();
  }catch(e){}
}
window.addEventListener('storage',function(e){if(e.key===KEY&&e.newValue)pullState(e.newValue)});
document.addEventListener('visibilitychange',function(){if(!document.hidden){try{var v=localStorage.getItem(KEY);if(v)pullState(v)}catch(e){}}});
document.addEventListener('click',unlock);

/* ---------- images ---------- */
function shrinkImg(f,max,q,cb){
  var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){
    var m=Math.min(1,max/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.round(im.width*m);cv.height=Math.round(im.height*m);
    var c=cv.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,cv.width,cv.height);c.drawImage(im,0,0,cv.width,cv.height);cb(cv.toDataURL('image/jpeg',q))};
    im.onerror=function(){toast('Image illisible.')};im.src=r.result};
  r.onerror=function(){toast('Lecture du fichier impossible.')};r.readAsDataURL(f);
}
/* signature / cachet : fond blanc retiré automatiquement, transparence conservée */
function shrinkSig(f,cb){
  var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){
    var m=Math.min(1,420/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(im.width*m));cv.height=Math.max(1,Math.round(im.height*m));
    var c=cv.getContext('2d');c.drawImage(im,0,0,cv.width,cv.height);
    try{var d=c.getImageData(0,0,cv.width,cv.height),p=d.data;for(var k=0;k<p.length;k+=4){var mn=Math.min(p[k],p[k+1],p[k+2]);if(mn>=235)p[k+3]=0;else if(mn>190)p[k+3]=Math.min(p[k+3],Math.round(255*(235-mn)/45))}c.putImageData(d,0,0)}catch(e){}
    cb(cv.toDataURL('image/png'))};
    im.onerror=function(){toast('Image illisible.')};im.src=r.result};
  r.onerror=function(){toast('Lecture du fichier impossible.')};r.readAsDataURL(f);
}

/* ---------- signatures et cachets ---------- */
function sigOf(pos){
  var L=S.accounts.filter(function(x){return x.pos===pos}),a=L.filter(function(x){var g=S.sig&&S.sig[x.u];return g&&(g.s||g.t)})[0]||L[0]||{},g=(S.sig&&S.sig[a.u])||{};
  return {n:a.n||'',sig:g.s||null,stamp:g.t||null,f:g.x==='F'};
}
/* accord selon le sexe : acc(est féminin, masculin, féminin) */
function acc(f,m,fem){return f?fem:m}
function titreP(o){return acc(o.f,'Proviseur','Proviseure')}
function sigHtml(o){return '<div class="sgn">'+(o&&o.stamp?'<img class="stp" src="'+esc(o.stamp)+'" alt="Cachet">':'')+(o&&o.sig?'<img class="sgi" src="'+esc(o.sig)+'" alt="Signature">':'')+'</div>'}

/* ---------- vues ---------- */
function notifsView(){
  var f=S.ui.nfk||'all',un=S.ui.nun||[],L=mineN().filter(function(n){return f==='all'||n.k===f});
  var h='<div class="chips">'+[['all','Toutes']].concat(Object.keys(NK).map(function(k){return [k,NK[k][0]]})).map(function(x){return '<button class="chip" data-a="nfk" data-v="'+x[0]+'" aria-pressed="'+(f===x[0])+'">'+x[1]+'</button>'}).join('')+'</div>';
  h+='<div class="row between"><span class="small muted">Le son et la pastille rouge s’activent à chaque nouveauté.</span><button class="chip" data-a="snd" aria-pressed="'+(S.snd!==false)+'">Son '+(S.snd!==false?'activé':'coupé')+'</button></div>';
  if(can('annw'))h+='<div class="card"><h3>Envoyer une notification</h3><label for="nt_t">Titre</label><input id="nt_t"><label for="nt_x">Message</label><textarea id="nt_x"></textarea><label for="nt_a">Destinataires</label><select id="nt_a"><option value="*">Tout le monde</option><option value="eleve">Élèves</option><option value="parent">Parents</option><option value="prof">Enseignants</option><option value="staff">Personnel</option></select><button class="btn block" style="margin-top:12px" data-a="ntsend">Envoyer</button></div>';
  return h+(L.length?'<div class="card list">'+L.slice(0,80).map(function(n){var k=NK[n.k]||NK.autre,u=un.indexOf(n.i)>-1;
    return '<button class="item" style="background:none;border:0;border-bottom:1px solid var(--line);text-align:left;width:100%" data-a="nopen" data-v="'+n.i+'"><span class="dot" style="'+(u?'':'visibility:hidden;animation:none')+';margin-top:6px"></span><div class="grow" style="flex:1;min-width:0"><div class="row between"><span class="pill '+k[1]+'">'+k[0]+'</span><span class="xs muted">'+ago(n.ts)+'</span></div><div class="b" style="margin-top:4px">'+esc(n.t)+'</div>'+(n.x?'<div class="small muted">'+esc(n.x)+'</div>':'')+'</div></button>'}).join('')+'</div>':'<div class="card muted small">Aucune notification pour le moment.</div>');
}
function jfilt(){var f=S.ui.jf||'all',u=S.ui.ju||'all',c=S.ui.jc||'all';return (S.log||[]).filter(function(l){return (f==='all'||l.c===f)&&(u==='all'||l.w===u)&&(c==='all'||l.cl===c)})}
function journalView(){
  if(!can('journal'))return DENY;
  var f=S.ui.jf||'all',u=S.ui.ju||'all',c=S.ui.jc||'all',L=jfilt(),us=[];(S.log||[]).forEach(function(l){if(us.indexOf(l.w)<0)us.push(l.w)});us.sort();
  var ch=function(act,cur,arr){return '<div class="chips">'+arr.map(function(x){return '<button class="chip" data-a="'+act+'" data-v="'+x[0]+'" aria-pressed="'+(cur===x[0])+'">'+esc(x[1])+'</button>'}).join('')+'</div>'};
  var h=ch('jf',f,[['all','Tout']].concat(Object.keys(CATL).map(function(k){return [k,CATL[k]]})));
  h+='<div class="card stack" style="gap:8px"><label for="jfu" style="margin:0">Utilisateur</label><select id="jfu"><option value="all">Tous les utilisateurs</option>'+us.map(function(x){return '<option value="'+esc(x)+'"'+(u===x?' selected':'')+'>'+esc(x)+'</option>'}).join('')+'</select><div class="xs muted b">Classe</div>'+ch('jfc',c,[['all','Toutes']].concat(CLASSES.map(function(k){return [k.id,k.n]})))+'<div class="small"><b>'+L.length+'</b> entrée(s) selon les filtres</div></div>';
  h+='<button class="btn ghost block" data-a="logcsv">Exporter le journal filtré (CSV)</button>';
  return h+'<div class="card list">'+(L.length?L.slice(0,200).map(function(l){var d=new Date(l.ts);
    return '<div class="item"><div class="grow" style="flex:1;min-width:0"><div class="row between"><span class="pill info">'+esc(CATL[l.c]||l.c)+'</span><span class="xs muted">'+d.toLocaleDateString('fr-FR',{day:'2-digit',month:'2-digit',year:'numeric'})+' · '+d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})+'</span></div><div class="b" style="margin-top:4px">'+esc(l.t)+'</div><div class="xs muted">Par '+esc(l.w)+' · '+esc(l.r)+(l.cl?' · '+esc(cls(l.cl).n):'')+'</div></div></div>'}).join('')+(L.length>200?'<p class="xs muted">200 entrées affichées sur '+L.length+' : exportez le CSV pour tout voir.</p>':''):'<p class="muted small">Aucune activité pour ces filtres.</p>')+'</div>';
}
function annAvg(i){var a=[1,2,3].map(function(t){return genAvg(i,t)}).filter(function(x){return x!=null});return a.length?a.reduce(function(p,q){return p+q},0)/a.length:null}
function nextOf(c){return (S.nx&&S.nx[c]!==undefined)?S.nx[c]:(NXT_[c]||'')}
function nextYear(){var y=parseInt((S.year||'2026-2027').slice(0,4),10);return (y+1)+'-'+(y+2)}
function decOf(i){S.ui.dec=S.ui.dec||{};var d=S.ui.dec[i],nx=nextOf(CL[i]);if(d)return (d==='P'&&!nx)?'S':d;var th=S.ui.th!=null?S.ui.th:10,m=annAvg(i);return (m!=null&&m<th)?'R':(nx?'P':'S')}
function decL(d){return d==='P'?'Passe':d==='R'?'Redouble':'Sortie'}
function anneeView(){
  if(!can('annee'))return DENY;
  var y=S.year,ny=nextYear(),th=S.ui.th!=null?S.ui.th:10,act=[];STUD.forEach(function(_,i){if(!isOut(i))act.push(i)});
  var cnt={P:0,R:0,S:0};act.forEach(function(i){cnt[decOf(i)]++});
  var h='<div class="hero"><h2>Année scolaire '+esc(y)+'</h2><p>'+act.length+' élèves · '+CLASSES.length+' classes. Clôturez l’année pour archiver les résultats et faire passer les élèves à la classe supérieure.</p></div>';
  h+='<div class="card"><h3>Parcours des classes</h3><p class="small muted" style="margin:0">Choisissez la classe d’accueil des élèves qui passent.</p>'+CLASSES.map(function(k){var n=nextOf(k.id);return '<label for="nx_'+k.id+'">'+esc(k.n)+' passe en…</label><select id="nx_'+k.id+'" data-nx="'+k.id+'"><option value="">Fin de cycle (sortie)</option>'+CLASSES.map(function(o){return '<option value="'+o.id+'"'+(n===o.id?' selected':'')+'>'+esc(o.n)+'</option>'}).join('')+'</select>'}).join('')+'<label for="yth">Moyenne annuelle minimale pour passer</label><input id="yth" type="number" inputmode="decimal" min="0" max="20" step="0.25" value="'+th+'"><p class="xs muted" style="margin:8px 0 0">La décision proposée peut être modifiée élève par élève ci-dessous.</p></div>';
  h+='<div class="stats"><div class="stat"><b>'+cnt.P+'</b><span>Passent</span></div><div class="stat"><b>'+cnt.R+'</b><span>Redoublent</span></div><div class="stat"><b>'+cnt.S+'</b><span>Sortent (fin de cycle)</span></div></div>';
  CLASSES.forEach(function(k){
    var ids=act.filter(function(i){return CL[i]===k.id});if(!ids.length)return;var nx=nextOf(k.id);
    var opts=nx?[['P','Passe'],['R','Redouble'],['S','Sortie']]:[['S','Sortie'],['R','Redouble']];
    h+='<div class="card"><div class="row between"><h3>'+esc(k.n)+'</h3><span class="xs muted">→ '+(nx?esc(cls(nx).n):'sortie')+'</span></div>'+ids.map(function(i){var d=decOf(i);
      return '<div class="row between" style="padding:8px 0;border-bottom:1px solid var(--line)"><div class="grow" style="flex:1;min-width:0"><div class="b small">'+esc(STUD[i])+'</div><div class="xs muted">'+stPill((S.info[i]||{}).st||'N')+' · Moy. annuelle '+fm(annAvg(i))+'</div></div><select data-dec="'+i+'" aria-label="Décision pour '+esc(STUD[i])+'" style="width:130px">'+opts.map(function(o){return '<option value="'+o[0]+'"'+(d===o[0]?' selected':'')+'>'+o[1]+'</option>'}).join('')+'</select></div>'}).join('')+'</div>';
  });
  h+='<button class="btn block" id="yc" data-a="yclose">Clôturer '+esc(y)+' et passer à '+esc(ny)+'</button><p class="xs muted">L’année est archivée, les notes, absences et devoirs repartent à zéro, les élèves passent ou redoublent, et les comptes des élèves sortants sont suspendus.</p>';
  var ks=Object.keys(S.arch||{}).sort().reverse();
  h+='<div class="card"><h3>Archives</h3>';
  if(!ks.length)h+='<p class="small muted" style="margin:0">Aucune année archivée pour le moment.</p>';
  else{var sel=S.arch[S.ui.ay]?S.ui.ay:ks[0],cur=S.arch[sel];
    h+='<div class="chips">'+ks.map(function(k){return '<button class="chip" data-a="ayear" data-v="'+esc(k)+'" aria-pressed="'+(sel===k)+'">'+esc(k)+'</button>'}).join('')+'</div><div class="scroll-x"><table><thead><tr><th>Élève</th><th>Classe</th><th class="n">Moy.</th><th>Décision</th></tr></thead><tbody>'+cur.rows.map(function(r){return '<tr><td>'+esc(r.n)+'</td><td>'+esc(r.c)+'</td><td class="n b">'+fm(r.y)+'</td><td>'+decL(r.d)+'</td></tr>'}).join('')+'</tbody></table></div><p class="xs muted" style="margin:8px 0 0">Clôturée le '+fdate(iso(new Date(cur.ts)),true)+' par '+esc(cur.by||'—')+'</p>'}
  return h+'</div>';
}
function docHtml(k,i){
  var inf=S.info[i]||{},c=CL[i],pv=sigOf('proviseur'),sgs=sigOf('sg'),title,body,sg,xt='',F=inf.sex==='F',ins=acc(F,'inscrit','inscrite');
  var head='<div class="bh2"><div><div>Ministère de l’Éducation Nationale</div><b>C.E.S LÉONARD MBAMAKOUE</b><div>Makokou · Gabon</div></div><div class="lg"></div><div class="r">Année scolaire<br><b>'+esc(S.year||'')+'</b></div></div>';
  if(k==='assid'){
    var nj=0,tot=0;[1,2,3].forEach(function(t){nj+=absH(i,t,null,true);tot+=absH(i,t,null,false)});
    title='ATTESTATION D’ASSIDUITÉ';sg=[acc(sgs.f,'Le Surveillant général','La Surveillante générale'),sgs];xt='assid;'+fH(tot)+';'+fH(nj);
    body='<p>Je '+acc(sgs.f,'soussigné','soussignée')+', <b>'+esc(sgs.n||sg[0].toLowerCase())+'</b>, '+acc(sgs.f,'Surveillant général','Surveillante générale')+' du C.E.S Léonard Mbamakoue, atteste que l’élève <b>'+esc(STUD[i])+'</b>, matricule <b>'+esc(inf.mat||'')+'</b>, '+ins+' en classe de <b>'+esc(cls(c).n)+'</b>, totalise pour l’année scolaire <b>'+esc(S.year||'')+'</b> :</p><p>• Absences et retards : <b>'+fH(tot)+'</b><br>• dont non justifiés : <b>'+fH(nj)+'</b></p><p>La présente attestation est délivrée pour servir et valoir ce que de droit.</p>';
  }else if(k==='pass'){
    var ym=annAvg(i),nx=nextOf(c),dd=decOf(i);title='ATTESTATION DE PASSAGE';sg=[acc(pv.f,'Le Proviseur','La Proviseure'),pv];xt='pass;'+fm(ym)+';'+dd;
    body=ym==null?'<p>La moyenne annuelle de l’élève n’est pas encore disponible : l’attestation ne peut pas être délivrée.</p>':'<p>Je '+acc(pv.f,'soussigné','soussignée')+', <b>'+esc(pv.n||sg[0].toLowerCase())+'</b>, '+titreP(pv)+' du C.E.S Léonard Mbamakoue, atteste que l’élève <b>'+esc(STUD[i])+'</b>, matricule <b>'+esc(inf.mat||'')+'</b>, '+ins+' en classe de <b>'+esc(cls(c).n)+'</b> pour l’année scolaire <b>'+esc(S.year||'')+'</b>, a obtenu une moyenne annuelle de <b>'+fm(ym)+' / 20</b>.</p><p>Décision du conseil de classe : <b>'+(dd==='P'?acc(F,'admis','admise')+' en classe supérieure'+(nx?' ('+esc((cls(nx)||{}).n||nx)+')':''):dd==='R'?'redoublement':'fin de parcours dans l’établissement')+'</b>.</p><p>La présente attestation est délivrée pour servir et valoir ce que de droit.</p>';
  }else{
    title='CERTIFICAT DE SCOLARITÉ';sg=[acc(pv.f,'Le Proviseur','La Proviseure'),pv];xt='insc';
    body='<p>Je '+acc(pv.f,'soussigné','soussignée')+', <b>'+esc(pv.n||sg[0].toLowerCase())+'</b>, '+titreP(pv)+' du C.E.S Léonard Mbamakoue, certifie que l’élève <b>'+esc(STUD[i])+'</b>, matricule <b>'+esc(inf.mat||'')+'</b>, '+acc(F,'né','née')+' le <b>'+fd(inf.dob)+'</b> à <b>'+esc(inf.pob||'—')+'</b>, de nationalité '+esc((inf.nat||'gabonaise').toLowerCase())+', est régulièrement '+ins+' dans notre établissement en classe de <b>'+esc(cls(c).n)+'</b> pour l’année scolaire <b>'+esc(S.year||'')+'</b> (statut : '+esc((STS[inf.st||'N']||STS.N)[0].toLowerCase())+').</p><p>Le présent certificat est délivré à '+acc(F,'l’intéressé','l’intéressée')+' pour servir et valoir ce que de droit.</p>';
  }
  return '<div class="bul" data-x="'+esc(xt)+'">'+head+'<div class="bt">'+title+'</div><div style="padding:8px 4px;line-height:1.65;font-size:13.5px">'+body+'</div><div class="sg"><div>Fait à Makokou, le '+new Date().toLocaleDateString('fr-FR',{day:'2-digit',month:'2-digit',year:'numeric'})+'</div><div style="text-align:right">'+sg[0]+'<br><b>'+esc(sg[1].n)+'</b>'+sigHtml(sg[1])+'</div></div>'+(window.MC&&MC.seal&&(k!=='pass'||annAvg(i)!=null)?MC.seal(k==='assid'?'A':k==='pass'?'P':'C',i,xt):'')+'</div>';
}
/* recherche d'un élève dans tout l'établissement : nom, prénom ou matricule */
function finder(action,label){
  return '<div class="finder" data-act="'+action+'"><label style="margin-top:0">'+label+'</label><input type="search" class="nofq" data-find autocomplete="off" placeholder="Nom, prénom ou matricule" aria-label="'+esc(label)+'"><div class="found"></div></div>';
}
document.addEventListener('input',function(e){
  var t=e.target;if(!t||!t.hasAttribute||!t.hasAttribute('data-find'))return;
  var box=t.parentNode,out=box.querySelector('.found'),q=nzq(t.value.trim()).split(/\s+/).filter(Boolean);if(!q.length){out.innerHTML='';return}
  var L=[];STUD.forEach(function(n,i){if(!n||isOut(i))return;var h=nzq(n+' '+((S.info[i]||{}).mat||''));if(q.every(function(w){return h.indexOf(w)>-1}))L.push(i)});
  out.innerHTML=L.length?L.slice(0,12).map(function(i){return '<button type="button" class="hit" data-a="'+box.getAttribute('data-act')+'" data-v="'+i+'"><b>'+esc(STUD[i])+'</b><span>'+esc(cls(CL[i]).n)+' · '+esc((S.info[i]||{}).mat||'sans matricule')+'</span></button>'}).join('')+(L.length>12?'<div class="xs muted">'+(L.length-12)+' autre(s) : précisez la recherche.</div>':''):'<div class="small muted" style="padding:8px 2px">Aucun élève trouvé.</div>';
});
function docsView(){
  if(!(S.ui.role==='admin'&&can('eleves')))return DENY;
  var DOCS={cert:'Certificat de scolarité',assid:'Attestation d’assiduité',pass:'Attestation de passage'};
  var c=(S.ui.acls||'all')==='all'?((CLASSES[0]||{}).id||''):S.ui.acls,i=S.ui.ds,k=S.ui.dk||'cert';
  if(i!=null&&(!STUD[i]||isOut(i)))i=null;
  var h='<div class="docgrid"><div class="docctl noprint"><div class="card"><h3>1. Choisir l’élève</h3>'+finder('docpick','Rechercher un élève')
   +(i!=null?'<div class="chosen">'+av('s:'+i,STUD[i],44)+'<div><b>'+esc(STUD[i])+'</b><span class="small muted">'+esc(cls(CL[i]).n)+' · '+esc((S.info[i]||{}).mat||'')+'</span></div></div>':'<p class="small muted" style="margin:10px 0 0">Aucun élève choisi.</p>')+'</div>'
   +'<div class="card"><h3>2. Choisir le document</h3><div class="docpick">'+Object.keys(DOCS).map(function(x){return '<button data-a="dk" data-v="'+x+'" aria-pressed="'+(k===x)+'">'+ic('doc')+'<span>'+DOCS[x]+'</span></button>'}).join('')+'</div>'
   +(i!=null?'<div class="btnrow2" style="margin-top:12px"><button class="btn" data-a="docpdf" data-v="'+k+':'+i+'">Télécharger en PDF</button><button class="btn ghost" data-a="print">Imprimer</button></div><button class="btn ghost block" style="margin-top:8px" data-a="openbul" data-v="'+i+'">Voir son bulletin</button>':'')+'</div>'
   +'<div class="card"><h3>Pour toute une classe ou l’établissement</h3><p class="small muted" style="margin:0 0 6px">Un seul fichier PDF. Document : <b>'+DOCS[k]+'</b> (choisi au point 2).</p>'+clsChips()
   +'<div class="btnrow2"><button class="btn ghost" data-a="doclot" data-v="'+k+':'+c+'">Toute la '+esc(cls(c).n)+'</button><button class="btn ghost" data-a="doclot" data-v="'+k+':*">Tout l’établissement</button></div>'
   +'<p class="small muted" style="margin:14px 0 8px">Bulletins</p><div class="chips">'+[1,2,3].map(function(t){return '<button class="chip" data-a="trim" data-v="'+t+'" aria-pressed="'+(S.ui.trim===t)+'">Trimestre '+t+'</button>'}).join('')+'</div>'
   +'<div class="btnrow2"><button class="btn ghost" data-a="doclot" data-v="bul:'+c+'">Bulletins de la '+esc(cls(c).n)+'</button><button class="btn ghost" data-a="doclot" data-v="bul:*">Tous les bulletins</button></div></div></div>';
  return h+'<div class="docview">'+(i!=null?docHtml(k,i)+'<p class="xs muted noprint">La signature et le cachet viennent du profil de la personne qui signe. Le code QR permet de contrôler le document.</p>':'<div class="card muted small noprint">L’aperçu du document apparaîtra ici après le choix de l’élève.</div>')+'</div></div>';
}
function stRow(i){
  var inf=S.info[i]||{},cur=inf.st||'N',h='<div style="margin-top:12px"><div class="small muted">Statut : '+stPill(cur)+(inf.out?' <span class="pill bad">Archivé</span>':'')+'</div>';
  if(canAdd()&&!inf.out)h+='<div class="chips" style="margin-top:8px">'+['N','R','A','T'].map(function(c){return '<button class="chip" data-a="stst" data-v="'+i+':'+c+'" aria-pressed="'+(cur===c)+'">'+c+' · '+STS[c][0]+'</button>'}).join('')+'</div>';
  return h+'</div>';
}
function plusItems(){
  var l=plusItems0(),x=[['notifs','Notifications','bell']];
  if(can('journal'))x.push(['journal','Journal d’activité','shield']);
  if(can('annee'))x.push(['annee','Années scolaires','folder']);
  if(S.ui.role==='admin'&&can('eleves'))x.push(['docs','Documents officiels','doc']);
  if(window.MC)MC.menu(x);return x.concat(l.filter(function(q){return q[0]!=='profil'}),l.filter(function(q){return q[0]==='profil'}));
}
function profExtra(){
  var h='';
  if(S.ui.role==='admin'){
    var g=(S.sig&&S.sig[S.ui.acc])||{},box=function(id,lab,src,key){return '<div style="flex:1;min-width:140px"><div class="small b">'+lab+'</div><div class="sgprev">'+(src?'<img src="'+esc(src)+'" alt="'+lab+'">':'<span class="xs muted">Aucun</span>')+'</div><div class="row" style="gap:6px;flex-wrap:wrap"><label class="btn ghost sm" style="margin:0;display:inline-block;color:var(--fg)">Importer<input id="'+id+'" type="file" accept="image/*" hidden></label>'+(src?'<button class="btn ghost sm" data-a="sigdel" data-v="'+key+'">Retirer</button>':'')+'</div></div>'};
    h+='<div class="card"><h3>Signature et cachet</h3><p class="small muted" style="margin:0 0 10px">Ils apparaissent automatiquement sur les documents que vous signez (bulletins, certificats, attestations). Le fond blanc de la photo est retiré tout seul.</p><label for="sgx" style="margin-top:0">Vous signez en tant que</label><select id="sgx"><option value="M"'+(g.x!=='F'?' selected':'')+'>Homme</option><option value="F"'+(g.x==='F'?' selected':'')+'>Femme</option></select><p class="xs muted" style="margin:4px 0 10px">Sert seulement à accorder le texte (« soussigné » ou « soussignée »). Ce n’est pas écrit sur le document.</p><div class="row" style="gap:14px;flex-wrap:wrap;align-items:flex-start">'+box('sgf','Signature',g.s,'s')+box('stf','Cachet',g.t,'t')+'</div></div>';
  }
  if(can('annee'))h+='<div class="card"><h3>Sauvegarde des données</h3><p class="small muted" style="margin:0">Exportez régulièrement une copie des données.</p><button class="btn ghost block" style="margin-top:10px" data-a="bkexp">Exporter une sauvegarde</button><label class="btn ghost block" style="margin-top:8px;text-align:center;color:var(--fg)">Importer une sauvegarde<input id="bki" type="file" accept="application/json,.json" hidden></label></div>';
  return h;
}

/* ---------- actions v6 ---------- */
A.nfk=function(v){S.ui.nfk=v};A.jfc=function(v){S.ui.jc=v};A.jf=function(v){S.ui.jf=v};A.ayear=function(v){S.ui.ay=v};A.dk=function(v){S.ui.dk=v};
A.snd=function(){S.snd=!(S.snd!==false)};
A.testsnd=function(){ding(true);return 'keep'};
A.syncnow=function(){syncNow(false)};
A.nopen=function(v){var n=(S.notifs||[]).filter(function(x){return String(x.i)===v})[0];if(!n)return 'keep';var a=me_();if(a&&n.rd.indexOf(a)<0)n.rd.push(a);if(n.v&&n.v!=='notifs')A.go(n.v)};
A.ntsend=function(){
  if(!can('annw'))return 'keep';var t=val('nt_t'),x=val('nt_x'),a=val('nt_a');
  if(!t){toast('Indiquez un titre.');return 'keep'}
  notify('autre',t,x,a==='*'?'*':{roles:[a]},'notifs');logA('pub','Notification envoyée : '+t);toast('Notification envoyée.');
};
A.logcsv=function(){
  if(!can('journal'))return 'keep';
  var rows=[['Date','Heure','Utilisateur','Fonction','Classe','Catégorie','Détail']].concat(jfilt().map(function(l){var d=new Date(l.ts);return [d.toLocaleDateString('fr-FR'),d.toLocaleTimeString('fr-FR'),l.w,l.r,l.cl?cls(l.cl).n:'',CATL[l.c]||l.c,l.t]}));
  dl('journal-activite.csv','\ufeff'+rows.map(function(r){return r.map(function(c){return '"'+String(c).replace(/"/g,'""')+'"'}).join(';')}).join('\r\n'),'text/csv');return 'keep';
};
A.bkexp=function(){if(!can('annee'))return 'keep';dl('mbamakoue-sauvegarde-'+iso(new Date())+'.json',JSON.stringify(S),'application/json');return 'keep'};
A.bkok=function(){if(!BK||!can('annee'))return 'keep';var ui=S.ui;S=BK;BK=null;migrate(S);syncRefs(S);S.ui=ui;logA('annee','Sauvegarde importée');closeSheet();toast('Sauvegarde restaurée.')};
A.sigdel=function(v){if(S.ui.role!=='admin'||!S.sig||!S.sig[S.ui.acc])return 'keep';delete S.sig[S.ui.acc][v];logA('compte',(v==='s'?'Signature':'Cachet')+' retiré(e)');toast('Retiré.')};
A.stst=function(v){
  if(!canAdd())return 'keep';var p=v.split(':'),i=+p[0],c=p[1],inf=S.info[i];
  if(!inf||!STS[c]||inf.st===c)return 'keep';
  var o=inf.st;inf.st=c;logA('eleve','Statut modifié · '+STUD[i]+' : '+o+' → '+c);save();render();A.stu(String(i));toast('Statut : '+STUD[i]+' → '+c);return 'keep';
};
A.gedit=function(v){
  if(!ok())return 'keep';var i=+v,s=T().s,l=S.grades[i][s]['t'+S.ui.trim];
  openSheet('<h3>'+esc(STUD[i])+' · '+esc(sub(s).n)+'</h3><p class="small muted">Corrigez une note : la modification est inscrite dans le journal d’activité.</p>'+(l.length?l.map(function(g,k){return '<label for="ge'+k+'">'+esc(g.l)+' · '+fdate(g.d)+' · sur '+(g.m||20)+'</label><input id="ge'+k+'" type="number" inputmode="decimal" min="0" max="'+(g.m||20)+'" step="0.25" value="'+(g.r!=null?g.r:g.n)+'">'}).join('')+'<button class="btn block" style="margin-top:12px" data-a="gesave" data-v="'+i+'">Enregistrer</button>':'<p class="muted small">Aucune note ce trimestre.</p>')+'<button class="btn ghost block" style="margin-top:8px" data-a="close">Fermer</button>');
  return 'keep';
};
A.gesave=function(v){
  if(!ok())return 'keep';var i=+v,s=T().s,l=S.grades[i][s]['t'+S.ui.trim],ch=[];
  l.forEach(function(g,k){var r=val('ge'+k);if(r==='')return;var x=parseFloat(r.replace(',','.'));var M=g.m||20,old=g.r!=null?g.r:g.n;if(isNaN(x)||x<0||x>M||x===old)return;ch.push(g.l+' '+fm(old)+'/'+M+' → '+fm(x)+'/'+M);g.r=x;g.m=M;g.n=Math.round(x/M*2000)/100});
  if(!ch.length){toast('Aucune modification.');return 'keep'}
  logA('note','Note corrigée · '+STUD[i]+' · '+sub(s).n+' · T'+S.ui.trim+' : '+ch.join(', '));
  notify('autre','Note modifiée · '+sub(s).n,'Une note a été corrigée.',{sid:i},'notes');
  closeSheet();save();render();toast('Note corrigée.');return 'keep';
};
A.lostsave=function(){
  var t=val('lt');if(!t)return toast('Décrivez l’objet.');
  var fi=document.getElementById('lph'),f=fi&&fi.files&&fi.files[0];
  var fin=function(img){
    var o={id:uid('l'),k:val('lk'),t:t,cat:val('lc'),pl:val('lp')||'Lieu non précisé',x:val('lx'),d:iso(new Date()),st:'open',by:who()};if(img)o.img=img;
    S.lost.unshift(o);var lb=(o.k==='found'?'Objet trouvé : ':'Objet perdu : ')+o.t;
    logA('objet',lb+' · '+o.pl+(img?' · avec photo':''));notify('lost',lb,o.pl+(o.x?' · '+o.x:''),'*','lost');
    closeSheet();save();render();toast('Objet signalé.');
  };
  if(f)shrinkImg(f,900,.78,fin);else fin(null);return 'keep';
};
A.yclose=function(){
  if(!can('annee'))return 'keep';
  var b=$('#yc');if(b&&b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Confirmer : archiver '+S.year+' et passer à '+nextYear();b.className='btn danger block';return 'keep'}
  var y=S.year,ny=nextYear(),rec={y:y,ts:Date.now(),by:S.ui.name,rows:[]},cnt={P:0,R:0,S:0},dm={};
  STUD.forEach(function(n,i){if(isOut(i))return;var inf=S.info[i]||(S.info[i]={}),d=decOf(i);dm[i]=d;cnt[d]++;
    rec.rows.push({n:n,m:inf.mat||'',c:cls(CL[i]).n,a:[1,2,3].map(function(t){return genAvg(i,t)}),y:annAvg(i),d:d,st:inf.st||'N'})});
  STUD.forEach(function(n,i){if(dm[i]==null)return;var inf=S.info[i],d=dm[i];
    if(d==='P'){CL[i]=nextOf(CL[i]);inf.st='A'}else if(d==='R'){inf.st='R'}else{inf.out=true;inf.st='S'}});
  STUD.forEach(function(_,i){S.grades[i]={};SUBJ.forEach(function(s){S.grades[i][s.id]={t1:[],t2:[],t3:[]}})});
  S.absences=[];S.disc=[];S.cond={};S.homework=[];
  S.fees=S.fees.filter(function(f){return f.st!=='paid'}); // les impayés restent dus
  S.accounts.forEach(function(a){if((a.r==='eleve'||a.r==='parent')&&isOut(a.sid))a.off=true});
  S.arch[y]=rec;S.year=ny;S.ui.dec={};S.ui.ay=y;
  logA('annee','Année '+y+' clôturée : '+cnt.P+' passent, '+cnt.R+' redoublent, '+cnt.S+' sortent. Nouvelle année '+ny);
  notify('autre','Nouvelle année scolaire '+ny,'Les classes ont été mises à jour.','*','notifs');
  toast('Année '+y+' archivée. Bienvenue en '+ny+'.');
};

/* ---------- journal et notifications branchés sur les actions existantes ---------- */
HK('go',null,function(b,v){if(v==='notifs'){S.ui.nun=unreadList().map(function(n){return n.i});markAll()}else markV(v)});
HK('tab',null,function(b,v){markV(v)});
function gcount(c,s,t){var n=0;SI(c).forEach(function(i){n+=S.grades[i][s]['t'+t].length});return n}
HK('savegrades',function(){return gcount(S.ui.cls,T().s,S.ui.trim)},function(b){
  var s=T().s,c=S.ui.cls,t=S.ui.trim,a=gcount(c,s,t);
  if(a>b){logA('note',(a-b)+' note(s) saisie(s) · '+sub(s).n+' · '+cls(c).n+' · T'+t+' · « '+(val('evl')||'Évaluation')+' »');notify('autre','Nouvelles notes · '+sub(s).n,cls(c).n+' · trimestre '+t,{cls:c},'notes')}
});
HK('saveappel',function(){return idset(S.absences)},function(m){
  var n=fresh(S.absences,m);if(!n.length)return;
  logA('abs',n.length+' absence(s)/retard(s) enregistré(s) à l’appel · '+cls(S.ui.cls).n+' · '+sub(T().s).n);
  n.forEach(function(a){notify('abs',a.kind+' enregistré(e)',STUD[a.sid]+' · '+sub(a.s).n+' · '+fdate(a.date),{sid:a.sid},'abs')});
});
['absok','absrej'].forEach(function(nm){HK(nm,function(v){var a=S.absences.filter(function(x){return x.id===v})[0];return a?a.status:null},function(b,v){
  var a=S.absences.filter(function(x){return x.id===v})[0];
  if(a&&b!==a.status){logA('abs','Absence de '+STUD[a.sid]+' ('+fdate(a.date)+') : '+b+' → '+a.status);notify('abs','Justification '+(a.status==='Justifiée'?'acceptée':'rejetée'),STUD[a.sid]+' · '+fdate(a.date),{sid:a.sid},'abs')}
})});
HK('absbulk',function(){return JSON.stringify(S.absences.map(function(a){return a.status}))},function(b){
  var o=JSON.parse(b),n=0;S.absences.forEach(function(a,k){if(o[k]!==a.status)n++});if(n)logA('abs',n+' absence(s) justifiée(s) en lot');
});
HK('cfgsave',function(c){var f=S.cfg[c]||{};return JSON.stringify({sj:f.sj||{},cond:f.cond,cm:f.cm,pp:f.pp})},function(b,c){
  var o=JSON.parse(b),f=S.cfg[c],ch=[];
  SUBJ.forEach(function(s){var x=(o.sj||{})[s.id]||0,y=(f.sj||{})[s.id]||0;if(x!==y)ch.push(s.n+' '+x+' → '+y)});
  if((o.cond||0)!==(f.cond||0))ch.push('Conduite '+(o.cond||0)+' → '+(f.cond||0));
  if(o.cm!==f.cm)ch.push('Mode conduite : '+(f.cm==='sg'?'saisie surveillant':'automatique'));
  if(o.pp!==f.pp)ch.push('Prof. principal : '+(f.pp||'—'));
  if(ch.length)logA('coef','Coefficients · '+cls(c).n+' : '+ch.join(', '));
});
HK('condsave',function(){return JSON.stringify(S.cond)},function(b,c){if(JSON.stringify(S.cond)!==b)logA('note','Notes de conduite modifiées · '+cls(c).n+' · T'+S.ui.trim)});
HK('discadd',function(){return S.disc.length},function(b){if(S.disc.length>b){var d=S.disc[S.disc.length-1];logA('abs','Plainte enregistrée · '+STUD[d.sid]+' · '+d.t);notify('abs','Conduite : une remarque a été enregistrée',STUD[d.sid]+' · '+d.t,{sid:d.sid},'abs')}});
HK('discdel',function(v){return S.disc.filter(function(d){return d.id===v})[0]},function(b){if(b)logA('abs','Plainte supprimée · '+STUD[b.sid]+' · '+b.t)});
HK('slotadd',function(){return JSON.stringify(S.edt)},function(b,v){
  if(JSON.stringify(S.edt)===b)return;var p=v.split(':'),c=p[1],t=val('st');
  logA('edt','Cours programmé · '+cls(c).n+' · '+DAYS[+p[0]]);
  notify('cours','Emploi du temps modifié',cls(c).n+' · '+DAYS[+p[0]],{cls:c},'edt');
  if(t)notify('cours','Nouveau cours programmé',cls(c).n+' · '+DAYS[+p[0]],{tid:t},'edt');
});
HK('slotdel',function(){return JSON.stringify(S.edt)},function(b,v){
  if(JSON.stringify(S.edt)===b)return;var p=v.split(':');
  logA('edt','Cours retiré · '+cls(p[2]).n+' · '+DAYS[+p[0]]);notify('cours','Emploi du temps modifié',cls(p[2]).n+' · '+DAYS[+p[0]],{cls:p[2]},'edt');
});
HK('accsave',function(){return S.accounts.length},function(b){if(S.accounts.length>b){var a=S.accounts[S.accounts.length-1];logA('compte','Compte créé · '+a.n+' (@'+a.u+')')}});
HK('accoff',function(v){var a=S.accounts.filter(function(x){return x.u===v})[0];return a?a.off:null},function(b,v){
  var a=S.accounts.filter(function(x){return x.u===v})[0];if(a&&b!==null&&a.off!==b)logA('compte','Compte '+(a.off?'suspendu':'réactivé')+' · '+a.n);
});
(function(){var o=A.accreset;A.accreset=function(v){var r=o(v);if(can('comptes')){var a=S.accounts.filter(function(x){return x.u===v})[0];if(a)logA('compte','Mot de passe réinitialisé · '+a.n)}return r}})();
HK('pwsave',null,function(){if($('#sheetwrap').hidden)logA('compte','Mot de passe modifié')});
HK('lostclaim',null,function(b,v){
  var x=S.lost.filter(function(l){return l.id===v})[0];
  if(x&&x.st==='claimed'){logA('objet','Objet réclamé : '+x.t+' · par '+x.cl);notify('lost','Votre objet a une réponse',x.t+' · '+(x.k==='found'?'réclamé par ':'trouvé par ')+x.cl,{names:[x.by]},'lost')}
});
HK('lostret',function(v){var x=S.lost.filter(function(l){return l.id===v})[0];return x?x.st:null},function(b,v){
  var x=S.lost.filter(function(l){return l.id===v})[0];if(x&&b!==x.st)logA('objet','Objet restitué : '+x.t);
});
HK('annadd',function(){return idset(S.ann)},function(m){
  var n=fresh(S.ann,m)[0];if(!n)return;logA('pub','Annonce publiée : '+n.t+' · '+audLabel(n.aud));
  var cl=annClass(n),sp=cl?{cls:cl,profs:cl}:n.aud==='Tous'?'*':n.aud==='Élèves'?{roles:['eleve']}:n.aud==='Parents'?{roles:['parent']}:{roles:['prof']};
  notify('autre','Annonce : '+n.t,n.x.slice(0,140),sp,'ann');
});
HK('evadd',function(){return idset(S.events)},function(m){
  var n=fresh(S.events,m)[0];if(!n)return;logA('pub','Événement ajouté : '+n.t);notify('autre','Agenda : '+n.t,fdate(n.d,true),'*','agenda');
});
HK('hwadd',function(){return idset(S.homework)},function(m){
  var n=fresh(S.homework,m)[0];if(!n)return;logA('pub','Devoir donné · '+sub(n.s).n+' · '+cls(n.c).n+' : '+n.t);notify('cours','Nouveau devoir · '+sub(n.s).n,n.t,{cls:n.c},'devoirs');
});
HK('resadd',function(){return idset(S.res)},function(m){
  var n=fresh(S.res,m)[0];if(!n)return;logA('pub','Document publié · '+sub(n.s).n+' · '+cls(n.c).n+' : '+n.t);notify('cours','Nouveau document · '+sub(n.s).n,n.t,{cls:n.c},'res');
});
HK('actudel',function(){return S.news.length},function(b){if(S.news.length<b)logA('pub','Actualité retirée')});
HK('payv',function(v){var f=S.fees.filter(function(x){return x.id===v})[0];return f?f.st:null},function(b,v){var f=S.fees.filter(function(x){return x.id===v})[0];if(f&&b!==f.st)logA('autre','Paiement validé : '+f.l)});
['tcsave','clsave','sjsave'].forEach(function(nm){var len={tcsave:function(){return TEACH.length},clsave:function(){return CLASSES.length},sjsave:function(){return SUBJ.length}}[nm],lab={tcsave:'Enseignant ajouté',clsave:'Classe créée',sjsave:'Matière ajoutée'}[nm],last=function(){return {tcsave:TEACH,clsave:CLASSES,sjsave:SUBJ}[nm]};
  HK(nm,len,function(b){var L=last();if(L.length>b)logA('eleve',lab+' : '+(L[L.length-1].n))})});

/* ---------- écouteurs v6 ---------- */
document.addEventListener('change',function(e){
  var t=e.target,id=t.id||'';
  if(id==='jfu'){S.ui.ju=t.value;save();render();return}
  if((id==='sgf'||id==='stf')&&t.files&&t.files[0]&&S.ui.role==='admin'){
    shrinkSig(t.files[0],function(d){var g=S.sig[S.ui.acc]=S.sig[S.ui.acc]||{};g[id==='sgf'?'s':'t']=d;logA('compte',(id==='sgf'?'Signature':'Cachet')+' importé(e)');save();render();toast((id==='sgf'?'Signature':'Cachet')+' enregistré(e).')});return}
  if(id==='sgx'&&S.ui.role==='admin'){S.sig=S.sig||{};(S.sig[S.ui.acc]=S.sig[S.ui.acc]||{}).x=t.value==='F'?'F':'M';save();toast('Enregistré.');return}
  if(id==='yth'){var v=parseFloat(String(t.value).replace(',','.'));S.ui.th=isNaN(v)?10:v;S.ui.dec={};save();render();return}
  if(t.getAttribute&&t.getAttribute('data-nx')){S.nx=S.nx||{};S.nx[t.getAttribute('data-nx')]=t.value;S.ui.dec={};logA('annee','Parcours modifié : '+cls(t.getAttribute('data-nx')).n+' → '+(t.value?cls(t.value).n:'sortie'));save();render();return}
  if(t.getAttribute&&t.getAttribute('data-dec')){S.ui.dec=S.ui.dec||{};S.ui.dec[t.getAttribute('data-dec')]=t.value;save();return}
  if(id==='bki'&&t.files&&t.files[0]&&can('annee')){
    var rd=new FileReader();rd.onload=function(){try{var o=JSON.parse(rd.result);if(!(o&&o.grades&&o.accounts&&o.stud&&o.cfg&&o.news))throw 0;BK=o;
      openSheet('<h3>Importer la sauvegarde</h3><p class="small">Cette sauvegarde remplacera toutes les données actuelles de cet appareil ('+o.stud.length+' élèves, année '+esc(o.year||'—')+').</p><button class="btn danger block" data-a="bkok">Remplacer les données</button><button class="btn ghost block" style="margin-top:8px" data-a="close">Annuler</button>')}catch(x){toast('Fichier de sauvegarde invalide.')}};
    rd.readAsText(t.files[0]);
  }
});
netUI();
if(navigator.onLine&&S.sync&&S.sync.q>0)syncNow(true);


var HOME_FROM=null;
var NAVA=['tab','go','back','chcls','pick','logout','login','thread','filt'];
document.addEventListener('click',function(e){
  if(e.target.id==='sheetwrap'){closeSheet();return}
  var el=e.target.closest('[data-a]');if(!el)return;
  var a=el.getAttribute('data-a'),v=el.getAttribute('data-v');
  var f=A[a];if(!f)return;
  var inSheet=!!el.closest('#sheet'),v0=S.ui.view,t0=S.ui.thread;
  if(NAVA.indexOf(a)>=0&&!$('#sheetwrap').hidden)closeSheet();
  var res;try{res=f(v)}catch(err){toast('Une erreur est survenue.');return}
  if(inSheet&&a!=='close'&&(S.ui.view!==v0||S.ui.thread!==t0||a==='openbul'))closeSheet();
  if(res==='keep'){return}
  save();render();
  var m=$('#main');if(m&&(a==='tab'||a==='go'||a==='login'))m.scrollTop=0;
});
document.addEventListener('input',function(e){if(e.target.id&&e.target.id.length>2&&e.target.id.slice(0,2)==='mn'){S.ui.appelMin=S.ui.appelMin||{};S.ui.appelMin[e.target.id.slice(2)]=e.target.value;return}if(e.target.id==='q'||e.target.id==='aq'){var qid=e.target.id;S.ui[qid]=e.target.value;var pos=e.target.selectionStart;render();var q=$('#'+qid);if(q){q.focus();try{q.setSelectionRange(pos,pos)}catch(x){}}}});
(function(){var y0=null,dy=0;var sh=$('#sheet');
 sh.addEventListener('touchstart',function(e){y0=sh.scrollTop<=0?e.touches[0].clientY:null;dy=0},{passive:true});
 sh.addEventListener('touchmove',function(e){if(y0==null)return;dy=e.touches[0].clientY-y0;if(dy>0){sh.classList.add('drag');sh.style.transform='translateY('+dy+'px)'}else{sh.style.transform=''}},{passive:true});
 sh.addEventListener('touchend',function(){if(y0==null)return;var d=dy;y0=null;dy=0;if(d>90)closeSheet();else{sh.classList.remove('drag');sh.style.transform=''}});})();
document.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.id==='lp'){e.preventDefault();if(A.auth()!=='keep'){save();render()}}if(e.key==='Escape')closeSheet()});
/* ---------- v12 : appréciations, évaluations annoncées, rattrapage, questions, enfants ---------- */
A.gedit=function(v){
  if(!ok()||lockedMsg())return 'keep';var i=+v,s=T().s,l=S.grades[i][s]['t'+S.ui.trim];
  var so=function(c){return '<option value=""'+(!c?' selected':'')+'>Note</option><option value="A"'+(c==='A'?' selected':'')+'>Absent</option><option value="D"'+(c==='D'?' selected':'')+'>Dispensé</option><option value="NC"'+(c==='NC'?' selected':'')+'>NC</option>'};
  openSheet('<h3>'+esc(STUD[i])+' · '+esc(sub(s).n)+'</h3><p class="small muted">Corrigez une note, ou faites un <b>rattrapage</b> : remplacez « Absent » par la vraie note. Chaque modification est conservée dans l’historique et inscrite au journal.</p>'+(l.length?l.map(function(g,k){
    var hs=(g.h||[]).map(function(x){return '<div class="xs muted">'+(x.rt?'Rattrapage':'Correction')+' · '+fdate(iso(new Date(x.ts)))+' · '+esc(x.by)+' : '+esc(x.from)+' → '+esc(x.to)+'</div>'}).join('');
    return '<div style="margin-top:10px"><label for="ge'+k+'">'+esc(g.l)+' · '+fdate(g.d)+' · sur '+(g.m||20)+(g.st==='A'?' <span class="pill warn">Absent · rattrapage possible</span>':'')+'</label><div class="row" style="gap:6px"><input id="ge'+k+'" type="number" inputmode="decimal" min="0" max="'+(g.m||20)+'" step="0.25" value="'+((g.st==='D'||g.st==='NC')?'':(g.r!=null?g.r:g.n))+'"><select id="gs'+k+'" style="width:112px">'+so(g.st)+'</select></div>'+hs+'</div>'}).join('')+'<button class="btn block" style="margin-top:12px" data-a="gesave" data-v="'+i+'">Enregistrer</button>':'<p class="muted small">Aucune note ce trimestre.</p>'));
  return 'keep';
};
A.gesave=function(v){
  if(!ok()||lockedMsg())return 'keep';var i=+v,s=T().s,l=S.grades[i][s]['t'+S.ui.trim],ch=[],rtn=0;
  var dsc=function(g){return g.st==='D'?'Dispensé':g.st==='NC'?'NC':(g.st==='A'?'Absent · ':'')+fm(g.r!=null?g.r:g.n)+'/'+(g.m||20)};
  l.forEach(function(g,k){var M_=g.m||20,ns=val('gs'+k)||'',raw=val('ge'+k),x;
    if(ns==='D'||ns==='NC')x=0;else if(raw===''){if(ns==='A')x=0;else return}else{x=parseFloat(raw.replace(',','.'));if(isNaN(x)||x<0||x>M_)return}
    var os=g.st||'',ov=g.r!=null?g.r:g.n;if(ns===os&&(ns==='D'||ns==='NC'||x===ov))return;
    var before=dsc(g),rt=(os==='A'&&!ns);if(ns)g.st=ns;else delete g.st;g.r=x;g.m=M_;g.n=Math.round(x/M_*2000)/100;if(rt)rtn++;
    (g.h=g.h||[]).push({ts:Date.now(),by:who(),from:before,to:dsc(g),rt:rt});ch.push(g.l+' '+before+' → '+dsc(g)+(rt?' (rattrapage)':''))});
  if(!ch.length){toast('Aucune modification.');return 'keep'}
  logA('note',(rtn?'Rattrapage':'Note corrigée')+' · '+STUD[i]+' · '+sub(s).n+' · T'+S.ui.trim+' : '+ch.join(', '),CL[i]);
  notify('autre',(rtn?'Rattrapage enregistré · ':'Note modifiée · ')+sub(s).n,rtn?'La note de rattrapage a remplacé l’absence.':'Une note a été corrigée.',{sid:i},'notes');
  closeSheet();save();render();toast(rtn?'Rattrapage enregistré.':'Note corrigée.');return 'keep';
};
A.apr=function(v){
  if(!ok()||lockedMsg())return 'keep';var i=+v,s=T().s,t=S.ui.trim,m=subjAvg(i,s,t),cur=(S.apr&&S.apr[i+'_'+s+'_'+t])||'',band=APT.filter(function(b){return m!=null&&m>=b[0]})[0];
  openSheet('<h3>Appréciation · '+esc(STUD[i])+'</h3><p class="small muted">'+esc(sub(s).n)+' · trimestre '+t+' · moyenne '+fm(m)+'</p><label for="apt">Appréciation (apparaît sur le bulletin)</label><textarea id="apt" maxlength="140" rows="3">'+esc(cur)+'</textarea><div class="xs muted b" style="margin-top:8px">Modèles selon la moyenne : touchez pour utiliser</div><div class="stack" style="gap:6px;margin-top:6px">'+
   (band?band[1].map(function(p,k){return '<button class="chip" style="text-align:left;white-space:normal;height:auto;padding:8px 12px" data-a="aprtpl" data-v="'+APT.indexOf(band)+':'+k+'">'+esc(p)+'</button>'}).join(''):'<p class="small muted">Aucune note : pas de modèle.</p>')+'</div><button class="btn block" style="margin-top:12px" data-a="aprsave" data-v="'+i+'">Enregistrer</button>');
  return 'keep';
};
A.aprtpl=function(v){var p=v.split(':'),e=document.getElementById('apt');if(e)e.value=APT[+p[0]][1][+p[1]];return 'keep'};
A.aprsave=function(v){
  if(!ok()||lockedMsg())return 'keep';var i=+v,s=T().s,t=S.ui.trim,k=i+'_'+s+'_'+t,x=val('apt');S.apr=S.apr||{};
  if(x)S.apr[k]=x;else delete S.apr[k];logA('note','Appréciation · '+STUD[i]+' · '+sub(s).n+' · T'+t,CL[i]);closeSheet();toast('Appréciation enregistrée.');
};
A.evann=function(){
  if(!ok())return 'keep';var l=val('ea_l'),d=val('ea_d');if(!l||!d){toast('Intitulé et date requis.');return 'keep'}
  var s=T().s,c=S.ui.cls;S.evals=S.evals||[];var e={id:uid('v'),c:c,s:s,l:l,ch:val('ea_c'),d:d,tid:S.ui.tid,by:who()};S.evals.push(e);
  logA('pub','Évaluation annoncée · '+sub(s).n+' · '+cls(c).n+' : '+l+' le '+fd(d),c);
  notify('cours','Évaluation annoncée · '+sub(s).n,l+(e.ch?' (chapitre : '+e.ch+')':'')+' · '+fdate(d,true),{cls:c},'agenda');
  var same=S.evals.filter(function(x){return x.c===c&&x.d===d&&x.id!==e.id});
  if(same.length){var lab=same.map(function(x){return sub(x.s).n}).join(', '),tx=cls(c).n+' · '+fdate(d,true)+' : '+sub(s).n+' et '+lab;
    same.forEach(function(x){if(x.tid)notify('autre','Alerte : deux évaluations le même jour',tx,{tid:x.tid},'agenda')});
    notify('autre','Alerte : deux évaluations le même jour',tx,{can:'edtw'},'agenda');
    toast('Attention : '+cls(c).n+' a déjà une évaluation ce jour-là ('+lab+').')}
  else toast('Évaluation annoncée aux élèves et parents.');
};
A.evdel=function(v){S.evals=(S.evals||[]).filter(function(e){return !(e.id===v&&e.tid===S.ui.tid)})};
A.qnote=function(v){
  var p=v.split(':'),sj=p[0],t=+p[1],k=+p[2],x=((S.grades[MY()]||{})[sj]||{})['t'+t];x=x&&x[k];if(!x)return 'keep';
  var tc=TEACH.filter(function(z){return teaches(z,MYC(),sj)})[0],nm=tc?tc.n:profOf(MYC(),sj);
  var tx='Bonjour '+nm+', '+(S.ui.role==='parent'?'je suis le parent de '+STUD[MY()]+' et ':'')+'je souhaite comprendre la note de « '+x.l+' » du '+fdate(x.d)+' en '+sub(sj).n+' ('+evTxt(x)+'). Pourriez-vous m’expliquer ce que je dois améliorer ? Merci.';
  openSheet('<h3>Question sur une note</h3><p class="small muted">Message pour '+esc(nm)+'. Vous pouvez le modifier avant l’envoi.</p><textarea id="qt" rows="5">'+esc(tx)+'</textarea><button class="btn block" style="margin-top:12px" data-a="qsend" data-v="'+(tc?tc.id:'')+'|'+esc(nm)+'|'+sj+'">Envoyer au professeur</button>');
  return 'keep';
};
A.qsend=function(v){
  var t=val('qt');if(!t){toast('Écrivez votre question.');return 'keep'}var p=v.split('|'),tid=p[0],nm=p[1],sj=p[2],d=iso(new Date()),k=tkey();
  (S.threads[k]=S.threads[k]||[]).unshift({id:uid('t'),w:nm+' ('+sub(sj).n+')',m:[{f:0,t:t,ts:d}]});
  if(tid){(S.threads['prof_'+tid]=S.threads['prof_'+tid]||[]).unshift({id:uid('t'),c:MYC(),w:(S.ui.role==='parent'?'Parent de ':'')+STUD[MY()],m:[{f:1,t:t,ts:d}]});
    notify('autre','Question sur une note',STUD[MY()]+' · '+sub(sj).n,{tid:tid},'msg')}
  logA('note','Question sur une note · '+STUD[MY()]+' → '+nm,CL[MY()]);closeSheet();toast('Question envoyée à '+nm+'.');
};
A.kid=function(v){var k=+v;if(S.ui.role!=='parent'||!S.ui.kids||S.ui.kids.indexOf(k)<0)return 'keep';S.ui.sid=k;S.ui.sub=cls(CL[k]).n+' · parent de '+STUD[k].split(' ').slice(1).join(' ');S.ui.thread=null;S.ui.cm=0};
A.acckids=function(v){
  if(!can('comptes'))return 'keep';var a=S.accounts.filter(function(x){return x.u===v})[0];if(!a||a.r!=='parent')return 'keep';var ks=(a.kids&&a.kids.length)?a.kids:[a.sid];
  openSheet('<h3>Enfants rattachés</h3><p class="small muted">Compte <b>'+esc(a.u)+'</b> : cochez tous les enfants de ce parent. Il passera de l’un à l’autre sans se déconnecter.</p><input type="search" data-filter="kl" aria-label="Rechercher un élève" placeholder="Rechercher un élève…" autocomplete="off"><div id="kl" style="max-height:40vh;overflow:auto">'+STUD.map(function(n,i){return isOut(i)?'':'<label class="row" data-q="'+esc(n.toLowerCase())+'" style="margin:4px 0;color:var(--fg)"><input class="kk" type="checkbox" value="'+i+'"'+(ks.indexOf(i)>-1?' checked':'')+' style="width:auto;min-height:0"> '+esc(n)+' · '+esc(cls(CL[i]).n)+'</label>'}).join('')+'</div><button class="btn block" style="margin-top:12px" data-a="acckidssave" data-v="'+esc(v)+'">Enregistrer</button>');
  return 'keep';
};
A.acckidssave=function(v){
  if(!can('comptes'))return 'keep';var k=[].slice.call(document.querySelectorAll('.kk:checked')).map(function(x){return +x.value});
  if(!k.length){toast('Cochez au moins un enfant.');return 'keep'}closeSheet();setKids(v,k);
};

/* ---------- fiche élève : modification et accès des parents (directeur des études, administrateur) ---------- */
function nf(v){return v==null?'NC':fm(v)}
/* résumé du bulletin inscrit au registre : le même à l'écran et dans le PDF (un seul code) */
function bulExtra(i,t){var g=genAvg(i,t),m=gMark(i,t);return 'T'+t+';'+(g==null?m:fm(g))+';'+mk(rankT(i,t),m)+'/'+SI(CL[i]).length}
/* NC (non classé) : notes arrêtées sans note, élève marqué NC par le professeur, ou matière sans professeur ;
   sinon, tant que le trimestre est en cours, un simple tiret */
function gMark(i,t){return isClosed(t)||hasNC(i,t)?'NC':'—'}
function sMark(i,sj,t){var g=S.grades[i]&&S.grades[i][sj.id],a=(g&&g['t'+t])||[];
  if(a.some(function(x){return x.st==='NC'}))return 'NC';
  if(a.length&&a.every(function(x){return x.st==='D'}))return 'Disp.';
  if(!sj.cd&&profOf(CL[i],sj.id)==='NC')return 'NC';
  return isClosed(t)?'NC':'—'}
function mk(x,m){return x==null||x===''||x==='—'?m:x}
function ncd(x){return x==null||x===''||x==='—'?'NC':x}
function kidsOf(a){return (a.kids&&a.kids.length)?a.kids.slice():(a.sid!=null?[a.sid]:[])}
/* un compte « direction » autre que l'administrateur ne touche pas aux comptes administrateur et proviseur */
function protAcc(a){return !!(S.ui.pos!=='admin'&&a&&a.r==='staff'&&(a.pos==='admin'||(a.pos==='proviseur'&&S.ui.pos!=='de'))&&a.u!==S.ui.acc)}
function parentsBox(i){
  if(!can('comptes'))return '';
  var L=S.accounts.filter(function(a){return a.r==='parent'&&kidsOf(a).indexOf(i)>-1});
  return '<div style="margin-top:14px"><div class="b">Accès des parents</div>'+(L.length?L.map(function(a){var n=kidsOf(a).length;return '<div class="item"><div class="grow" style="flex:1;min-width:0"><div class="b small">'+esc(a.n)+'</div><div class="xs muted">@'+esc(a.u)+' · '+n+' enfant'+(n>1?'s':'')+'</div></div>'+(n>1?'<button class="btn ghost sm" data-a="stpdel" data-v="'+i+':'+esc(a.u)+'">Retirer</button>':'')+'<button class="btn ghost sm" data-a="acckids" data-v="'+esc(a.u)+'">Ses enfants</button></div>'}).join(''):'<p class="small muted" style="margin:4px 0">Aucun parent n’a encore accès à cet élève.</p>')+
  '<button class="btn ghost block" style="margin-top:6px" data-a="stpadd" data-v="'+i+'">Donner accès à un parent</button></div>';
}
function setKids(u,k){
  var a=S.accounts.filter(function(x){return x.u===u})[0];if(!a)return;a.kids=k;a.sid=k[0];a.n='Parent de '+k.map(function(i){return STUD[i]}).join(' et ');
  logA('compte','Enfants rattachés · @'+a.u+' : '+k.map(function(i){return STUD[i]}).join(', '));save();render();toast('Enfants rattachés : '+k.length+'.');
}
function doSetKids(u,k){if(window.MC&&MC.setKids)MC.setKids(u,k);else{closeSheet();setKids(u,k)}}
A.stpadd=function(v){
  if(!can('comptes'))return 'keep';var i=+v,L=S.accounts.filter(function(a){return a.r==='parent'&&kidsOf(a).indexOf(i)<0});
  openSheet('<h3>Accès pour '+esc(STUD[i])+'</h3>'+(L.length?'<p class="small muted">Le parent a déjà un compte (il a un autre enfant ici) : choisissez-le, l’élève sera ajouté à ce compte.</p><label for="pq">Rechercher</label><input id="pq" type="search" data-filter="pl" placeholder="Nom du parent ou d’un enfant" autocomplete="off"><div id="pl" style="max-height:34vh;overflow:auto">'+L.map(function(a){var t=a.n+' '+a.u+' '+kidsOf(a).map(function(k){return STUD[k]}).join(' ');return '<button class="item" data-q="'+esc(t.toLowerCase())+'" style="background:none;border:0;border-bottom:1px solid var(--line);text-align:left;width:100%" data-a="stplink" data-v="'+i+':'+esc(a.u)+'"><span class="grow" style="flex:1"><span class="b small">'+esc(a.n)+'</span><br><span class="xs muted">@'+esc(a.u)+' · '+kidsOf(a).map(function(k){return esc(STUD[k])}).join(', ')+'</span></span></button>'}).join('')+'</div>':'')+
  '<button class="btn block" style="margin-top:12px" data-a="stpnew" data-v="'+i+'">Créer un nouveau compte parent</button><button class="btn ghost block" style="margin-top:8px" data-a="close">Annuler</button>');return 'keep'};
A.stplink=function(v){if(!can('comptes'))return 'keep';var p=v.indexOf(':'),i=+v.slice(0,p),u=v.slice(p+1),a=S.accounts.filter(function(x){return x.u===u})[0];if(a){var k=kidsOf(a);if(k.indexOf(i)<0)k.push(i);doSetKids(u,k)}return 'keep'};
A.stpdel=function(v){if(!can('comptes'))return 'keep';var p=v.indexOf(':'),i=+v.slice(0,p),u=v.slice(p+1),a=S.accounts.filter(function(x){return x.u===u})[0];if(a){var k=kidsOf(a).filter(function(x){return x!==i});if(k.length)doSetKids(u,k)}return 'keep'};
A.stpnew=function(v){
  if(!can('comptes'))return 'keep';var i=+v;closeSheet();
  setTimeout(function(){A.accnew();var nk=document.getElementById('nk');if(!nk)return;nk.value='parent';nk.dispatchEvent(new Event('change'));
    [].forEach.call(document.querySelectorAll('.fk,.kk'),function(c){if(+c.value===i)c.checked=true});
    var n=document.getElementById('f_name')||document.getElementById('nn');if(n){n.value='Parent de '+STUD[i];n.dispatchEvent(new Event('input'))}},300);
  return 'keep'};
A.stedit=function(v){
  if(!can('editel'))return 'keep';var i=+v,f=S.info[i]||{};
  var opt=function(cur,L){return L.map(function(o){return '<option value="'+o[0]+'"'+(cur===o[0]?' selected':'')+'>'+esc(o[1])+'</option>'}).join('')};
  openSheet('<h3>Modifier la fiche</h3><label for="e_n">Nom complet</label><input id="e_n" value="'+esc(STUD[i])+'"><label for="e_c">Classe</label><select id="e_c">'+opt(CL[i],CLASSES.map(function(k){return [k.id,k.n]}))+'</select><div class="row"><div style="flex:1"><label for="e_x">Sexe</label><select id="e_x">'+opt(f.sex||'M',[['F','Féminin'],['M','Masculin']])+'</select></div><div style="flex:1"><label for="e_r">Statut</label><select id="e_r">'+opt(f.st||'N',[['N','N · Nouveau'],['R','R · Redoublant'],['A','A · Ancien'],['T','T · Transféré']])+'</select></div></div><label for="e_d">Date de naissance</label><input id="e_d" type="date" value="'+esc(f.dob||'')+'"><label for="e_p">Lieu de naissance</label><input id="e_p" value="'+esc(f.pob&&f.pob!=='—'?f.pob:'')+'"><label for="e_t">Nationalité</label><input id="e_t" value="'+esc(f.nat||'')+'"><label for="e_g">Parent / tuteur</label><input id="e_g" value="'+esc(f.tut||'')+'"><label for="e_h">Téléphone</label><input id="e_h" type="tel" value="'+esc(f.tel||'')+'"><p class="xs muted">Matricule : '+esc(f.mat||'—')+' (ne change pas). L’identifiant de connexion ne change pas non plus.</p><button class="btn block" style="margin-top:6px" data-a="steditsave" data-v="'+i+'">Enregistrer</button><button class="btn ghost block" style="margin-top:8px" data-a="close">Annuler</button>');return 'keep'};
A.steditsave=function(v){
  if(!can('editel'))return 'keep';var i=+v,n=val('e_n').replace(/\s+/g,' '),c=val('e_c');if(!n){toast('Le nom est obligatoire.');return 'keep'}
  var old=STUD[i],oc=CL[i],f=S.info[i]=S.info[i]||{};
  STUD[i]=n;CL[i]=c||oc;f.sex=val('e_x');f.st=val('e_r');f.dob=val('e_d');f.pob=val('e_p')||'—';f.nat=val('e_t')||'Gabonaise';f.tut=val('e_g');f.tel=val('e_h');
  if(n!==old)S.accounts.forEach(function(a){if(a.r==='eleve'&&a.sid===i)a.n=n});
  S.grades[i]=S.grades[i]||{};SUBJ.forEach(function(j){if(!S.grades[i][j.id])S.grades[i][j.id]={t1:[],t2:[],t3:[]}});
  logA('eleve','Fiche modifiée : '+n+(n!==old?' (avant : '+old+')':'')+(c!==oc?' · classe '+cls(oc).n+' → '+cls(c).n:''));
  closeSheet();save();render();toast('Fiche enregistrée.');return 'keep'};
document.addEventListener('input',function(e){var id=e.target.getAttribute&&e.target.getAttribute('data-filter');if(!id)return;var q=e.target.value.trim().toLowerCase();[].forEach.call(document.querySelectorAll('#'+id+' [data-q]'),function(el){el.style.display=!q||el.getAttribute('data-q').indexOf(q)>-1?'':'none'})});

/* ---------- API pour js/extras.js ---------- */
window.MC={finder:finder,views:{},menu:function(){},get S(){return S},KEY:KEY,U:U,startSession:startSession,nid:nextNid,openSheet:openSheet,closeSheet:closeSheet,reseed:function(){S=seed();save()},TITLES:TITLES,A:A,get CL(){return CL},get CLASSES(){return CLASSES},SI:SI,cls:cls,SJ:SJ,MY:MY,
  nf:nf,ncd:ncd,sMark:sMark,stRow:stRow,parentsBox:parentsBox,nomTuteur:nomTuteur,av:av,money:money,affOf:affOf,teaches:teaches,subsOf:subsOf,assign:assign,acc:acc,gMark:gMark,mk:mk,fm:fm,bulExtra:bulExtra,hm:hm,durOpts:durOpts,durSel:durSel,protAcc:protAcc,kidsOf:kidsOf,grp:grp,grpField:grpField,grpRead:grpRead,subjAvg:subjAvg,genAvg:genAvg,avgCls:avgCls,rank:rank,absH:absH,fH:fH,fm:fm,esc:esc,ic:ic,toast:toast,save:save,render:render,get STUD(){return STUD},T:T,ok:ok,val:val,uid:uid,logA:logA,notify:notify,openSheet:openSheet,closeSheet:closeSheet,layerOpen:layerOpen,layerClose:layerClose,sub:sub,fdate:fdate,iso:iso,can:can,canAdd:canAdd,HK:HK,idset:idset,fresh:fresh,matr:matr,get SUBJ(){return SUBJ},hash:hash,DENY:DENY,shrink:shrink,blank:function(){var o=seed();o.stud=[];o.cl=[];o.info={};o.arch={};o.grades={};o.absences=[];o.homework=[];o.ann=[];o.events=[];o.res=[];o.fees=[];o.news=[];o.lost=[];o.disc=[];o.evals=[];o.dem=[];o.rempl=[];o.notifs=[];o.threads={admin:[]};o.apr={};o.appels={};o.vreg={};o.cond={};o.nx={};o.ph={};o.log=[];o.accounts=[];o.teach=[];o.subj=[];o.clo={};o.sig={};o.alr={};o.cfk={};return o},
 applyState:function(o){var ui=S.ui,snd=S.snd,sy=S.sync;migrate(o);syncRefs(o);o.ui=ui;if(snd!==undefined)o.snd=snd;if(sy)o.sync=sy;S=o},docHtml:docHtml,hasNC:hasNC,canAdd:canAdd,SJ:SJ,subjAvg:subjAvg,genAvg:genAvg,classAvg:classAvg,avgCls:avgCls,absH:absH,appr:appr,concl:concl,condNote:condNote,profOf:profOf,sigOf:sigOf,logoUrl:logoUrl,STS:STS,matr:matr,annAvg:annAvg,nextOf:nextOf,decOf:decOf,decL:decL,TSL:TSL,tOf:tOf,ov:ov,toM:toM,DAYS:DAYS,csize:csize,isOut:isOut,rankT:rankT,rankST:rankST,rcpt:rcpt,isClosed:isClosed,cloOf:cloOf,dl:dl,shrinkImg:shrinkImg,ding:ding,fd:fd,addDays:addDays,pad:pad};Object.defineProperty(MC,'TEACH',{get:function(){return TEACH}});
/* ---------- Impression : uniquement le contenu de la page ---------- */
function buildPrintZone(){
  var z=document.getElementById('printzone'),main=document.getElementById('main'),b=document.body;
  if(!z||!main||b.classList.contains('eleve'))return false;
  if(z.getAttribute('data-fixe'))return true; // pages du PDF déjà préparées
  z.innerHTML='';
  var docs=main.querySelectorAll('.bul');
  if(docs.length){for(var i=0;i<docs.length;i++)z.appendChild(docs[i].cloneNode(true))}
  else{
    var src=main.querySelector('.stack')||main,c=src.cloneNode(true),rm=c.querySelectorAll('.noprint,.lock,button');
    for(var j=0;j<rm.length;j++)rm[j].parentNode&&rm[j].parentNode.removeChild(rm[j]);
    z.appendChild(c);
  }
  b.classList.add('printing');
  return true;
}
function clearPrintZone(){
  var z=document.getElementById('printzone');
  if(z){z.innerHTML='';z.removeAttribute('data-fixe')}
  document.body.classList.remove('printing');
}
/* couvre aussi Ctrl+P / le menu Imprimer du navigateur */
window.addEventListener('beforeprint',buildPrintZone);
window.addEventListener('afterprint',clearPrintZone);

render();
})();
