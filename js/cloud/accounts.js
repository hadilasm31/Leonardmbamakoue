/* Gestion des comptes en mode cloud : création, suspension, réinitialisation et
   changement de mot de passe passent par Supabase Auth (fonction serveur admin-users).

   COMPTES PAR DÉFAUT
   Quand un élève ou un enseignant est ajouté (formulaire ou import en masse), son compte de connexion est
   créé automatiquement :  identifiant = nom complet (« Mbadinga Kévin » -> mbadinga.kevin), mot de passe
   temporaire ALÉATOIRE à changer à la première connexion.  L'élève est rattaché à sa classe via sa fiche, l'enseignant à ses classes.
   Le bouton « Créer les comptes manquants » (Plus > Comptes) rattrape les fiches déjà existantes. */
(function () {
  'use strict';
  var M = window.MC;
  if (!window.MB_CLOUD || !M || !window.Cloud) return;
  var C = window.Cloud, esc = M.esc;
  var LD = window.MBLoader || { show: function () {}, hide: function () {}, wrap: function (p) { return p; } };
  var MINPW = 8;
  function tempPw() {
    var A = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789', r = crypto.getRandomValues(new Uint32Array(10));
    return Array.prototype.map.call(r, function (x) { return A[x % A.length]; }).join('');
  }
  function S() { return M.S; }
  function fail(e) { M.toast((e && e.message) || 'Opération impossible.'); }
  function done(msg) { return C.refresh(true).then(function () { if (msg) M.toast(msg); }); }
  function $(id) { return document.getElementById(id); }

  /* Même règle que la fonction serveur (supabase/functions/admin-users/index.ts) : sert à PROPOSER un identifiant */
  var TITLES = /^(m|mr|mme|mlle|dr|pr|prof|monsieur|madame|mademoiselle)\.?\s+/i;
  function ident(name, role) {
    var n = String(name || '').trim();
    if (role === 'prof') n = n.replace(TITLES, '');
    var b = n.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/['’`]/g, '').replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '').slice(0, 36);
    if (!b) b = 'compte';
    while (b.length < 6) b += '0';
    return b;
  }

  /* ---------- création automatique ---------- */
  var lastResults = [];

  // Envoie d'abord les nouvelles fiches au serveur (le compte enseignant en a besoin), puis crée les comptes.
  function pushLocal() {
    var tries = 0;
    function go() {
      return C.flush().then(function (ok) {
        if (ok) return true;
        if (++tries > 6) return false;
        return new Promise(function (r) { setTimeout(r, 500); }).then(go);
      });
    }
    return go();
  }

  function createAccounts(items, label) {
    if (!items.length) { M.toast('Aucun compte à créer.'); return Promise.resolve([]); }
    LD.show(label || 'Création des comptes…');
    var all = [];
    return pushLocal().then(function (ok) {
      if (!ok) throw new Error('Les fiches n’ont pas pu être enregistrées : réessayez dans un instant.');
      var chunks = [], i;
      for (i = 0; i < items.length; i += 40) chunks.push(items.slice(i, i + 40));
      return chunks.reduce(function (p, ch, n) {
        return p.then(function () {
          if (chunks.length > 1) LD.show('Création des comptes… ' + Math.min((n + 1) * 40, items.length) + ' / ' + items.length);
          return C.admin('bulk', { items: ch }).then(function (r) { all = all.concat((r && r.results) || []); });
        });
      }, Promise.resolve());
    }).then(function () {
      return C.refresh(true);
    }).then(function () {
      lastResults = all; showResults(all);
      var made = all.filter(function (x) { return x.status === 'created'; });
      if (made.length) M.logA('compte', made.length + ' compte(s) créé(s) automatiquement');
      return all;
    }).catch(function (e) { fail(e); return all; })
      .then(function (r) { LD.hide(); return r; });
  }

  function showResults(rs) {
    var made = rs.filter(function (x) { return x.status === 'created'; }),
      had = rs.filter(function (x) { return x.status === 'exists'; }),
      bad = rs.filter(function (x) { return x.status === 'error'; });
    var h = '<h3>' + (made.length ? 'Comptes créés' : 'Comptes') + '</h3>' +
      '<p class="small muted">Mots de passe temporaires : téléchargez la liste MAINTENANT, ils ne seront plus affichés. Chacun devra le changer à sa première connexion.</p>';
    if (made.length) {
      h += '<div class="card list">' + made.slice(0, 60).map(function (x) {
        return '<div class="item"><div class="grow" style="flex:1;min-width:0"><div class="b">' + esc(x.full_name) + '</div><div class="small muted">' +
          (x.role === 'prof' ? 'Enseignant' : 'Élève') + ' · identifiant : <b>' + esc(x.username) + '</b> · mot de passe : <b>' + esc(x.password) + '</b></div></div></div>';
      }).join('') + (made.length > 60 ? '<p class="small muted">… et ' + (made.length - 60) + ' autres (voir le fichier CSV).</p>' : '') + '</div>';
    }
    if (had.length) h += '<p class="small muted">' + had.length + ' avai' + (had.length > 1 ? 'ent' : 't') + ' déjà un compte (inchangé' + (had.length > 1 ? 's' : '') + ').</p>';
    if (bad.length) h += '<div class="card"><div class="b" style="color:var(--danger)">' + bad.length + ' erreur(s)</div>' + bad.map(function (x) { return '<div class="small">' + esc(x.full_name) + ' : ' + esc(x.error) + '</div>'; }).join('') + '</div>';
    if (made.length) h += '<button class="btn ghost block" style="margin-top:10px" data-a="accdl">Télécharger la liste (CSV)</button>';
    setTimeout(function () { M.openSheet(h); }, 250); // la fermeture d'une fenêtre précédente utilise l'historique du navigateur : on attend qu'elle soit terminée
  }

  M.A.accdl = function () {
    var rows = [['Nom', 'Profil', 'Identifiant', 'Mot de passe']];
    lastResults.filter(function (x) { return x.status === 'created'; }).forEach(function (x) { rows.push([x.full_name, x.role === 'prof' ? 'Enseignant' : 'Élève', x.username, x.password]); });
    M.dl('comptes-crees.csv', '﻿' + rows.map(function (r) { return r.map(function (c) { return '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"'; }).join(';'); }).join('\r\n'), 'text/csv');
    return 'keep';
  };

  /* élèves et enseignants qui n'ont pas encore de compte */
  function missing() {
    var A = S().accounts, items = [];
    M.STUD.forEach(function (n, i) {
      if (!n || M.isOut(i)) return;
      if (A.some(function (a) { return a.r === 'eleve' && a.sid === i; })) return;
      items.push({ role: 'eleve', student_idx: i, full_name: n });
    });
    M.TEACH.forEach(function (t) {
      if (!A.some(function (a) { return a.r === 'prof' && a.tid === t.id; })) items.push({ role: 'prof', teacher_id: t.id, full_name: t.n });
    });
    return items;
  }

  M.A.accbulk = function () {
    if (!M.can('comptes')) return 'keep';
    var it = missing(), e = it.filter(function (x) { return x.role === 'eleve'; }).length, p = it.length - e;
    if (!it.length) { M.toast('Tous les élèves et enseignants ont déjà un compte.'); return 'keep'; }
    M.openSheet('<h3>Créer les comptes manquants</h3><p>' + e + ' élève' + (e > 1 ? 's' : '') + ' et ' + p + ' enseignant' + (p > 1 ? 's' : '') +
      ' vont recevoir un compte.</p><p class="small muted">Identifiant = mot de passe = nom complet, en minuscules, sans accents ni espaces (ex. <b>mbadinga.kevin</b>). ' +
      'Si deux personnes ont le même nom, un chiffre est ajouté (mbadinga.kevin2).</p><button class="btn block" data-a="accbulkgo">Créer ' + it.length + ' compte' + (it.length > 1 ? 's' : '') + '</button>');
    return 'keep';
  };
  M.A.accbulkgo = function () {
    if (!M.can('comptes')) return 'keep';
    M.closeSheet();
    setTimeout(function () { createAccounts(missing(), 'Création des comptes…'); }, 250); // laisse la fenêtre se fermer avant d'en rouvrir une
    return 'keep';
  };

  /* bouton + compteur dans l'écran « Comptes » */
  var oa = M.after;
  M.after = function () {
    if (oa) oa();
    try {
      var s = S();
      if (!s.ui || s.ui.role !== 'admin' || s.ui.view !== 'comptes' || !M.can('comptes') || $('bulkacc')) return;
      var b = document.querySelector('#main [data-a="accnew"]'); if (!b) return;
      var it = missing(), box = document.createElement('div');
      box.id = 'bulkacc'; box.className = 'card';
      box.innerHTML = it.length
        ? '<div class="b">' + it.length + ' fiche' + (it.length > 1 ? 's' : '') + ' sans compte</div><p class="small muted" style="margin:4px 0 10px">Élèves et enseignants n’ayant pas encore d’identifiant. Chaque compte reçoit un mot de passe temporaire aléatoire.</p><button class="btn block" data-a="accbulk">Créer les comptes manquants</button>'
        : '<div class="b">Tous les élèves et enseignants ont un compte</div><p class="small muted" style="margin:4px 0 0">Les nouveaux élèves et enseignants reçoivent leur compte automatiquement à l’ajout.</p>';
      box.innerHTML += '<button class="btn ghost block" style="margin-top:8px" data-a="accrotate">Remplacer tous les mots de passe</button>';
      b.parentNode.insertBefore(box, b.nextSibling);
    } catch (e) { /* l'affichage ne doit jamais bloquer */ }
  };

  /* ---------- ajout d'un élève : compte créé automatiquement ---------- */
  var NOTE = 'Un compte de connexion est créé automatiquement, avec un mot de passe temporaire aléatoire.';
  function tweakSheet(actionName) {
    ['n_u', 'n_w'].forEach(function (id) {
      var i = $(id); if (!i) return;
      i.value = ''; i.style.display = 'none';
      var l = document.querySelector('#sheet label[for="' + id + '"]'); if (l) l.style.display = 'none';
    });
    var btn = document.querySelector('#sheet [data-a="' + actionName + '"]');
    if (btn && !$('autonote')) {
      var p = document.createElement('p'); p.id = 'autonote'; p.className = 'small muted'; p.style.margin = '12px 0 0'; p.textContent = NOTE;
      btn.parentNode.insertBefore(p, btn);
    }
  }
  var oAddst = M.A.addst;
  if (oAddst) M.A.addst = function () { var r = oAddst(); tweakSheet('stsave'); return r; };
  var oAddtc = M.A.addtc;
  if (oAddtc) M.A.addtc = function () { var r = oAddtc(); tweakSheet('tcsave'); return r; };

  M.A.stsave = function () {
    if (!M.canAdd()) return 'keep';
    var n = M.val('n_n').replace(/\s+/g, ' ');
    if (!n) { M.toast('Nom complet requis.'); return 'keep'; }
    var f = $('n_f') && $('n_f').files[0];
    var fin = function (ph) {
      var s = S(), i = M.STUD.length, cid = M.val('n_c');
      M.STUD.push(n); M.CL.push(cid);
      s.grades[i] = {}; M.SUBJ.forEach(function (j) { s.grades[i][j.id] = { t1: [], t2: [], t3: [] }; });
      s.info[i] = { sex: M.val('n_x'), dob: M.val('n_d'), pob: M.val('n_p') || '—', nat: M.val('n_t') || 'Gabonaise', st: M.val('n_r'), mat: M.matr(i) };
      if (ph) s.ph['s:' + i] = ph;
      M.logA('eleve', 'Nouvel élève : ' + n + ' · ' + M.cls(cid).n + ' · statut ' + M.val('n_r'));
      M.closeSheet(); M.save(); M.render();
      setTimeout(function () { createAccounts([{ role: 'eleve', student_idx: i, full_name: n }], 'Création du compte de ' + n + '…'); }, 30);
    };
    if (f) M.shrink(f, fin); else fin(null);
    return 'keep';
  };

  /* ---------- ajout d'un enseignant (écran « Élèves/Enseignants » de l'administrateur) ---------- */
  function teacherId(n) {
    var id = ident(n, 'prof').replace(/[^a-z0-9]/g, '').slice(0, 20) || 'ens' + Date.now().toString(36);
    if (M.TEACH.some(function (t) { return t.id === id; })) id += Math.floor(Math.random() * 90 + 10);
    return id;
  }
  function addTeacher(n, s, cl) {
    var id = teacherId(n);
    M.TEACH.push({ id: id, n: n, s: s, cl: cl, sl: [] });
    S().threads['prof_' + id] = [];
    M.logA('compte', 'Enseignant ajouté · ' + n);
    M.save();
    setTimeout(function () { createAccounts([{ role: 'prof', teacher_id: id, full_name: n }], 'Création du compte de ' + n + '…'); }, 30);
  }
  M.A.tcsave = function () {
    if (!M.can('add')) return 'keep';
    var n = M.val('n_n').replace(/\s+/g, ' '), s = M.val('n_s'), cl = [].slice.call(document.querySelectorAll('.ck:checked')).map(function (x) { return x.value; });
    if (!n) { M.toast('Nom requis.'); return 'keep'; }
    M.closeSheet(); addTeacher(n, s, cl); M.render();
    return 'keep';
  };

  /* ---------- création d'un compte : le formulaire s'adapte au profil choisi ----------
     Élève        : fiche élève (nom, classe, sexe, naissance…) + compte
     Parent       : nom + enfants rattachés
     Enseignant   : fiche enseignant (matière et classes définies dans la base) + compte
     Direction    : nom + fonction (proviseur, directeur des études, surveillants, DVS, administrateur)
     Classes, matières et salles viennent uniquement de la base (Plus > Structure). */
  var KINDS = [['eleve', 'Élève'], ['parent', 'Parent'], ['prof', 'Enseignant'], ['proviseur', 'Proviseur'], ['de', 'Directeur des études'],
    ['sg', 'Surveillant général'], ['surv', 'Surveillant'], ['dvs', 'Directeur de la vie scolaire'], ['admin', 'Administrateur']];
  function kindLabel(k) { return (KINDS.filter(function (x) { return x[0] === k; })[0] || [0, k])[1]; }
  function empty(msg) {
    return '<div class="card" style="margin:10px 0"><p class="small" style="margin:0 0 8px">' + msg + '</p>' +
      (M.can('struct') ? '<button class="btn ghost block" data-a="accstruct">Ouvrir « Structure » (classes, matières, salles)</button>' : '') + '</div>';
  }
  function fieldsFor(k) {
    var h = '', i;
    if (k === 'eleve') {
      if (!M.CLASSES.length) return empty('Aucune classe n’est encore définie. Créez d’abord les classes de l’établissement.');
      h += '<label for="f_name">Nom complet (Nom Prénom)</label><input id="f_name" autocomplete="off" placeholder="Ex. MAKADJI Hadi">' +
        '<label for="f_cls">Classe</label><select id="f_cls">' + M.CLASSES.map(function (c) { return '<option value="' + c.id + '">' + esc(c.n) + '</option>'; }).join('') + '</select>' +
        '<div class="row"><div style="flex:1"><label for="f_sex">Sexe</label><select id="f_sex"><option value="F">Féminin</option><option value="M">Masculin</option></select></div>' +
        '<div style="flex:1"><label for="f_st">Statut</label><select id="f_st"><option value="N">Nouveau</option><option value="R">Redoublant</option><option value="A">Ancien</option><option value="T">Transféré</option></select></div></div>' +
        '<label for="f_dob">Date de naissance</label><input id="f_dob" type="date"><label for="f_pob">Lieu de naissance</label><input id="f_pob">' +
        '<label for="f_nat">Nationalité</label><input id="f_nat" value="Gabonaise">' + (M.can('photo') ? '<label for="f_ph">Photo (facultatif)</label><input id="f_ph" type="file" accept="image/*">' : '');
    } else if (k === 'parent') {
      if (!M.STUD.length) return empty('Aucun élève n’est encore inscrit. Créez d’abord les élèves, puis rattachez-leur leur parent.');
      h += '<label for="f_name">Nom du parent ou tuteur</label><input id="f_name" autocomplete="off" placeholder="Ex. Parent de Hadi">' +
        '<label for="f_q">Enfant(s) à rattacher</label><input id="f_q" type="search" placeholder="Rechercher un élève…" autocomplete="off">' +
        '<div id="f_kids" style="max-height:200px;overflow:auto;border:1px solid var(--line);border-radius:10px;padding:6px 10px">' +
        M.STUD.map(function (n, i) { return M.isOut(i) ? '' : '<label class="row" data-n="' + esc(String(n).toLowerCase()) + '" style="margin:4px 0;color:var(--fg)"><input class="fk" type="checkbox" value="' + i + '" style="width:auto;min-height:0"> ' + esc(n) + ' · ' + esc(M.cls(M.CL[i]).n) + '</label>'; }).join('') + '</div>';
    } else if (k === 'prof') {
      var sj = M.SUBJ.filter(function (x) { return !x.cd; });
      if (!sj.length) return empty('Aucune matière n’est encore définie. Créez d’abord les matières enseignées.');
      h += '<label for="f_name">Nom complet de l’enseignant</label><input id="f_name" autocomplete="off" placeholder="Ex. M. Obame Pierre">' +
        '<label for="f_subj">Matière enseignée</label><select id="f_subj">' + sj.map(function (x) { return '<option value="' + x.id + '">' + esc(x.n) + '</option>'; }).join('') + '</select>' +
        '<div class="b small" style="margin-top:10px">Classes affectées</div>' +
        (M.CLASSES.length ? M.CLASSES.map(function (c) { return '<label class="row" style="margin:4px 0;color:var(--fg)"><input class="fc" type="checkbox" value="' + c.id + '" style="width:auto;min-height:0"> ' + esc(c.n) + '</label>'; }).join('') : '<p class="small muted">Aucune classe définie pour l’instant : vous pourrez affecter les classes plus tard.</p>');
    } else {
      h += '<label for="f_name">Nom complet (' + esc(kindLabel(k)) + ')</label><input id="f_name" autocomplete="off" placeholder="Ex. Mme Mavoungou Clarisse">';
    }
    return h;
  }
  function accountFields() {
    return '<label for="nu">Identifiant</label><input id="nu" autocapitalize="none" autocomplete="off" spellcheck="false">' +
      '<label for="np">Mot de passe (' + MINPW + ' caractères minimum)</label><input id="np" type="text" autocomplete="off" autocapitalize="none">' +
      '<p class="small muted" style="margin:10px 0 0">L’identifiant et le mot de passe sont proposés à partir du nom (identiques par défaut) et vous pouvez les modifier. ' +
      'Pour l’identifiant, majuscules, accents, espaces et points sont ignorés. Le mot de passe doit être saisi exactement.</p>';
  }

  M.A.accnew = function () {
    if (!M.can('comptes')) return 'keep';
    M.openSheet('<h3>Créer un compte</h3><label for="nk">Profil</label><select id="nk">' + KINDS.filter(function (x) { return S().ui.pos === 'admin' || (x[0] !== 'admin' && x[0] !== 'proviseur'); }).map(function (x) { return '<option value="' + x[0] + '">' + x[1] + '</option>'; }).join('') + '</select>' +
      '<div id="accbody"></div><div id="accacc"></div><button class="btn block" id="accgo" style="margin-top:12px" data-a="accsave">Créer</button><button class="btn ghost block" style="margin-top:8px" data-a="close">Annuler</button>');
    var nk = $('nk'), touched = false;
    function nameKind() { return nk.value; }
    function suggest() {
      if (touched || !$('nu')) return;
      var n = $('f_name') ? $('f_name').value : '', k = nameKind(), u = n.trim() ? ident(n, k === 'prof' ? 'prof' : 'x') : '';
      if (u && k === 'parent' && !/^parent\./.test(u)) u = 'parent.' + u;
      $('nu').value = u; if (!$('np').value) $('np').value = tempPw();
    }
    function build() {
      touched = false;
      var k = nameKind(), f = fieldsFor(k), blocked = f.indexOf('class="card"') > -1;
      $('accbody').innerHTML = f;
      $('accacc').innerHTML = blocked ? '' : accountFields();
      $('accgo').style.display = blocked ? 'none' : '';
      if ($('f_name')) $('f_name').addEventListener('input', suggest);
      [$('nu'), $('np')].forEach(function (i) { if (i) i.addEventListener('input', function () { touched = true; }); });
      var q = $('f_q');
      if (q) q.addEventListener('input', function () {
        var t = q.value.trim().toLowerCase();
        [].slice.call(document.querySelectorAll('#f_kids label')).forEach(function (l) { l.style.display = !t || l.getAttribute('data-n').indexOf(t) > -1 ? '' : 'none'; });
      });
    }
    nk.addEventListener('change', build);
    build();
    return 'keep';
  };

  M.A.accstruct = function () { M.closeSheet(); setTimeout(function () { M.A.go('structure'); M.render(); }, 250); return 'keep'; };

  function recap(name, role, u, p) {
    setTimeout(function () {
      M.openSheet('<h3>Compte créé</h3><p class="b">' + esc(name) + '</p><p class="small muted">' + esc(role) + '</p><p class="small">Identifiant : <b>' + esc(u) + '</b><br>Mot de passe : <b>' + esc(p) + '</b></p>' +
        '<p class="small muted">Chacun peut changer son mot de passe depuis son profil.</p><button class="btn block" data-a="close">Fermer</button>');
    }, 250);
  }
  function createWith(payload, label) {
    LD.show('Création du compte…');
    return pushLocal().then(function (ok) {
      if (!ok) throw new Error('Les données n’ont pas pu être enregistrées : réessayez dans un instant.');
      return C.admin('create', payload);
    }).then(function () {
      M.logA('compte', 'Compte créé · ' + payload.full_name + ' (@' + payload.username + ')');
      return C.refresh(true);
    }).then(function () { recap(payload.full_name, label, payload.username, payload.password); })
      .catch(fail).then(function () { LD.hide(); });
  }

  M.A.accsave = function () {
    if (!M.can('comptes')) return 'keep';
    var k = M.val('nk'), n = M.val('f_name').replace(/\s+/g, ' '), u = M.val('nu').trim().toLowerCase(), p = $('np').value;
    if (!n) { M.toast('Le nom est obligatoire.'); return 'keep'; }
    if (!/^[a-z0-9._-]{3,40}$/.test(u) || p.length < MINPW) { M.toast('Identifiant (3 à 40 lettres, chiffres, . _ -) et mot de passe de ' + MINPW + ' caractères minimum.'); return 'keep'; }
    if (S().accounts.some(function (x) { return x.u === u; })) { M.toast('Cet identifiant existe déjà.'); return 'keep'; }
    var base = { username: u, password: p, full_name: n };

    if (k === 'eleve') {
      var cid = M.val('f_cls'), f = $('f_ph') && $('f_ph').files[0];
      if (!cid) { M.toast('Choisissez une classe.'); return 'keep'; }
      var fin = function (ph) {
        var s = S(), i = M.STUD.length;
        M.STUD.push(n); M.CL.push(cid);
        s.grades[i] = {}; M.SUBJ.forEach(function (j) { s.grades[i][j.id] = { t1: [], t2: [], t3: [] }; });
        s.info[i] = { sex: M.val('f_sex'), dob: M.val('f_dob'), pob: M.val('f_pob') || '—', nat: M.val('f_nat') || 'Gabonaise', st: M.val('f_st'), mat: M.matr(i) };
        if (ph) s.ph['s:' + i] = ph;
        M.logA('eleve', 'Nouvel élève : ' + n + ' · ' + M.cls(cid).n + ' · statut ' + M.val('f_st'));
        M.closeSheet(); M.save(); M.render();
        setTimeout(function () { createWith(Object.assign({ role: 'eleve', student_idx: i }, base), 'Élève · ' + M.cls(cid).n); }, 30);
      };
      if (f) M.shrink(f, fin); else fin(null);
      return 'keep';
    }
    if (k === 'prof') {
      var sj = M.val('f_subj'), cl = [].slice.call(document.querySelectorAll('.fc:checked')).map(function (x) { return x.value; });
      if (!sj) { M.toast('Choisissez la matière enseignée.'); return 'keep'; }
      var id = teacherId(n);
      M.TEACH.push({ id: id, n: n, s: sj, cl: cl, sl: [] }); S().threads['prof_' + id] = [];
      M.logA('compte', 'Enseignant ajouté · ' + n);
      M.closeSheet(); M.save(); M.render();
      setTimeout(function () { createWith(Object.assign({ role: 'prof', teacher_id: id }, base), 'Enseignant · ' + M.sub(sj).n); }, 30);
      return 'keep';
    }
    if (k === 'parent') {
      var kids = [].slice.call(document.querySelectorAll('.fk:checked')).map(function (x) { return +x.value; });
      if (!kids.length) { M.toast('Cochez au moins un enfant.'); return 'keep'; }
      M.closeSheet();
      setTimeout(function () { createWith(Object.assign({ role: 'parent', student_idx: kids[0], kids: kids }, base), 'Parent de ' + kids.map(function (i) { return M.STUD[i]; }).join(', ')); }, 30);
      return 'keep';
    }
    M.closeSheet();
    setTimeout(function () { createWith(Object.assign({ role: 'staff', pos: k }, base), kindLabel(k)); }, 30);
    return 'keep';
  };

  M.A.accoff = function (v) {
    if (!(M.can('comptes') || M.can('susp')) || v === S().ui.acc) return 'keep';
    var a = S().accounts.filter(function (x) { return x.u === v; })[0]; if (!a) return 'keep';
    C.admin('disable', { username: v, disabled: !a.off }).then(function () { M.logA('compte', (a.off ? 'Compte réactivé' : 'Compte suspendu') + ' · @' + v); return done(a.off ? 'Compte réactivé.' : 'Compte suspendu.'); }).catch(fail);
    return 'keep';
  };

  M.A.accreset = function (v) {
    if (!M.can('comptes')) return 'keep';
    var t = tempPw();
    C.admin('reset', { username: v, password: t }).then(function () {
      M.logA('compte', 'Mot de passe réinitialisé · @' + v);
      M.openSheet('<h3>Mot de passe temporaire</h3><p class="small">Communiquez-le à l’utilisateur pour <b>' + esc(v) + '</b> :</p><p class="b" style="font-size:22px;letter-spacing:.05em">' + t + '</p><button class="btn block" data-a="close">Fermer</button>');
    }).catch(fail);
    return 'keep';
  };

  M.setKids = function (v, k) {
    if (!M.can('comptes')) return;
    LD.show('Mise à jour de l’accès du parent…');
    pushLocal().then(function () { return C.admin('kids', { username: v, kids: k }); }).then(function () {
      M.closeSheet(); M.logA('compte', 'Enfants rattachés · @' + v + ' : ' + k.map(function (i) { return M.STUD[i]; }).join(', ')); return done('Enfants rattachés : ' + k.length + '.');
    }).catch(fail).then(function () { LD.hide(); });
  };

  M.A.pwsave = function () {
    var o = $('p0').value, n = $('p1').value, u = S().ui.acc;
    if (n.length < MINPW) { M.toast('Nouveau mot de passe : ' + MINPW + ' caractères minimum.'); return 'keep'; }
    var email = u.indexOf('@') > -1 ? u : u + '@' + ((window.MB_CONFIG && window.MB_CONFIG.emailDomain) || 'mbamakoue.app');
    C.admin('mypassword', { current: o, password: n }).then(function () {
      return C.sb.auth.signInWithPassword({ email: email, password: n });
    }).then(function (r) { if (r.error) throw r.error; M.closeSheet(); M.toast('Mot de passe modifié.'); }).catch(fail);
    return 'keep';
  };

  /* ---------- remplacer tous les mots de passe (comptes créés avec l'ancienne version) ---------- */
  M.A.accrotate = function () {
    if (!M.can('comptes')) return 'keep';
    M.openSheet('<h3>Remplacer tous les mots de passe ?</h3><p class="small">Tous les comptes, sauf les administrateurs, recevront un nouveau mot de passe temporaire. Les anciens ne fonctionneront plus. Vous devrez télécharger la liste et la distribuer.</p><button class="btn block" data-a="accrotatego">Remplacer</button><button class="btn ghost block" style="margin-top:8px" data-a="close">Annuler</button>');
    return 'keep';
  };
  M.A.accrotatego = function () {
    if (!M.can('comptes')) return 'keep';
    M.closeSheet();
    var names = S().accounts.filter(function (a) { return a.pos !== 'admin' && !M.protAcc(a) && a.u !== S().ui.acc; }).map(function (a) { return a.u; }), all = [], chunks = [];
    for (var i = 0; i < names.length; i += 40) chunks.push(names.slice(i, i + 40));
    LD.show('Remplacement des mots de passe…');
    chunks.reduce(function (p, ch) {
      return p.then(function () { return C.admin('rotate', { usernames: ch }).then(function (r) { all = all.concat(r.results || []); }); });
    }, Promise.resolve()).catch(fail).then(function () { LD.hide(); lastResults = all; if (all.length) showResults(all); });
    return 'keep';
  };

  /* ---------- fiches enseignants (écran Plus > Enseignants) ---------- */
  M.TITLES.enseignants = 'Enseignants';
  var om = M.menu;
  M.menu = function (x) { om(x); if (S().ui.role === 'admin' && M.can('comptes')) x.push(['enseignants', 'Enseignants', 'users']); };
  M.views.enseignants = function () {
    if (!M.can('comptes')) return M.DENY;
    var T = M.TEACH;
    return '<button class="btn block" data-a="teachnew">Ajouter un enseignant</button><div class="card list"><h3>Fiches enseignants</h3>' +
      (T.length ? T.map(function (t) {
        var a = S().accounts.filter(function (x) { return x.tid === t.id; })[0];
        return '<div class="item"><div class="grow" style="flex:1;min-width:0"><div class="b">' + esc(t.n) + '</div><div class="small muted">' + esc(M.sub(t.s).n) + ' · ' + (t.cl.map(function (c) { return esc(M.cls(c).n); }).join(', ') || 'aucune classe') + '</div></div><span class="pill ' + (a ? 'ok' : 'info') + '">' + (a ? '@' + esc(a.u) : 'sans compte') + '</span></div>';
      }).join('') : '<p class="muted small">Aucun enseignant. Ajoutez-en un : son compte est créé automatiquement.</p>') + '</div>';
  };
  M.A.teachnew = function () {
    M.openSheet('<h3>Nouvel enseignant</h3><label for="tn">Nom complet</label><input id="tn" placeholder="Ex. M. Ndong Pierre"><label for="ts">Matière</label><select id="ts">' +
      M.SUBJ.filter(function (s) { return !s.cd; }).map(function (s) { return '<option value="' + s.id + '">' + esc(s.n) + '</option>'; }).join('') + '</select><div class="b small" style="margin-top:10px">Classes</div>' +
      M.CLASSES.map(function (c) { return '<label class="row" style="margin:4px 0;color:var(--fg)"><input class="tc" type="checkbox" value="' + c.id + '" style="width:auto;min-height:0"> ' + esc(c.n) + '</label>'; }).join('') +
      '<p class="small muted" style="margin:12px 0 0">' + esc(NOTE) + '</p><button class="btn block" style="margin-top:12px" data-a="teachsave">Enregistrer</button>');
    return 'keep';
  };
  M.A.teachsave = function () {
    var n = M.val('tn').replace(/\s+/g, ' '), s = M.val('ts'), cl = [].slice.call(document.querySelectorAll('.tc:checked')).map(function (x) { return x.value; });
    if (!n) { M.toast('Nom requis.'); return 'keep'; }
    M.closeSheet(); addTeacher(n, s, cl); M.render();
    return 'keep';
  };

  /* ---------- import en masse d'élèves : comptes créés pour les nouveaux élèves ---------- */
  var oImpok = M.A.impok;
  if (oImpok) M.A.impok = function () {
    var n0 = M.STUD.length, r = oImpok();
    if (M.STUD.length > n0) {
      var items = [];
      for (var i = n0; i < M.STUD.length; i++) items.push({ role: 'eleve', student_idx: i, full_name: M.STUD[i] });
      setTimeout(function () { M.save(); createAccounts(items, 'Création des comptes des élèves importés…'); }, 60);
    }
    return r;
  };
})();
