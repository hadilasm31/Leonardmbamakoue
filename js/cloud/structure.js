/* Structure de l'établissement (Plus > Structure) et liste des comptes pour la direction.
   TOUT vient de la base Supabase : aucune classe, matière ou salle n'est écrite dans le code.

   Qui définit les classes, salles et matières : administrateur, proviseur, directeur des études,
   surveillant général, surveillant, directeur de la vie scolaire (droit « struct »).
   Qui suspend les comptes des autres : administrateur, proviseur, directeur des études (droit « susp »). */
(function () {
  'use strict';
  var M = window.MC;
  if (!window.MB_CLOUD || !M || !window.Cloud) return;
  var C = window.Cloud, esc = M.esc;
  function S() { return M.S; }
  function $(id) { return document.getElementById(id); }
  var PAL = ['#0f6b43', '#1f5fa8', '#b98200', '#8a3fa8', '#c2410c', '#0e7490', '#9d174d'];
    var POSN = { proviseur: 'Proviseur', de: 'Directeur des études', sg: 'Surveillant général', surv: 'Surveillant', dvs: 'Directeur de la vie scolaire', admin: 'Administrateur' };
  function slug(n, taken, pre) {
    var id = String(n).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '') || (pre + Date.now().toString(36));
    var b = id, k = 1; while (taken.indexOf(id) > -1) id = b + (++k);
    return id;
  }
  function allow() { if (M.can('struct')) return true; M.toast('Action réservée à la direction.'); return false; }
  function again() { M.save(); M.render(); }

  /* ---------- menu ---------- */
  M.TITLES.structure = 'Structure';
  if (!M.TITLES.comptes) M.TITLES.comptes = 'Comptes';
  var om = M.menu;
  M.menu = function (x) {
    om(x);
    if (S().ui.role !== 'admin') return;
    if (M.can('struct')) x.push(['structure', 'Structure', 'grid']);
    if (M.can('comptes') ? S().ui.pos !== 'admin' : M.can('susp')) x.push(['comptes', 'Comptes', 'shield']);
  };

  /* ---------- écran Structure ---------- */
  function head(t, btn, label) {
    return '<div class="row between" style="align-items:center;margin-bottom:6px"><h3 style="margin:0">' + t + '</h3><button class="btn sm" data-a="' + btn + '">' + label + '</button></div>';
  }
  function rowItem(left, sub, edit, del, v) {
    return '<div class="item"><div class="grow" style="flex:1;min-width:0"><div class="b">' + left + '</div>' + (sub ? '<div class="small muted">' + sub + '</div>' : '') + '</div>' +
      '<div class="row" style="gap:6px">' + (edit ? '<button class="btn ghost sm" data-a="' + edit + '" data-v="' + esc(v) + '">Modifier</button>' : '') +
      '<button class="btn ghost sm" data-a="' + del + '" data-v="' + esc(v) + '">Supprimer</button></div></div>';
  }
  M.views.structure = function () {
    if (!M.can('struct')) return M.DENY;
    var s = S(), n = {};
    M.CL.forEach(function (c, i) { if (!M.isOut(i)) n[c] = (n[c] || 0) + 1; });
    var h = '<div class="card list">' + head('Classes', 'clnew', 'Ajouter') +
      (M.CLASSES.length ? M.CLASSES.map(function (c) {
        return rowItem('<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:' + esc(c.c) + ';margin-right:8px"></span>' + esc(c.n) + ' <span class="muted small">(' + esc(c.b) + ')</span>',
          (n[c.id] || 0) + ' élève' + ((n[c.id] || 0) > 1 ? 's' : ''), 'cledit', 'cldel', c.id);
      }).join('') : '<p class="muted small">Aucune classe. Ajoutez la première (ex. 6ème, 3ème, Tle D…).</p>') + '</div>';
    h += '<div class="card list">' + head('Matières', 'sjnew', 'Ajouter') +
      (M.SUBJ.length ? M.SUBJ.map(function (x) { return rowItem(esc(x.n), esc(x.g || ''), 'sjedit', 'sjdel', x.id); }).join('')
        : '<p class="muted small">Aucune matière. Ajoutez les matières enseignées dans l’établissement.</p>') + '</div>';
    var R = s.rooms || [];
    h += '<div class="card list">' + head('Salles', 'rmnew', 'Ajouter') +
      (R.length ? R.map(function (r) { return rowItem(esc(r), '', '', 'rmdel', r); }).join('')
        : '<p class="muted small">Aucune salle. Ajoutez les salles et laboratoires utilisés dans les emplois du temps.</p>') + '</div>';
    h += '<p class="small muted">Les coefficients de chaque matière par classe se règlent dans « Coefficients » (directeur des études). Ces listes sont partagées en direct avec tous les comptes.</p>';
    return h;
  };

  /* ---------- classes ---------- */
  function clForm(title, c, act) {
    M.openSheet('<h3>' + title + '</h3><label for="c_n">Nom de la classe</label><input id="c_n" value="' + esc(c ? c.n : '') + '" placeholder="Ex. Tle D"><label for="c_b">Abréviation</label><input id="c_b" maxlength="4" value="' + esc(c ? c.b : '') + '" placeholder="TD">' + (M.levelSelect ? M.levelSelect('c_lv', c ? M.level(c) : '') : '') +
      '<button class="btn block" style="margin-top:12px" data-a="' + act + '"' + (c ? ' data-v="' + esc(c.id) + '"' : '') + '>Enregistrer</button><button class="btn ghost block" style="margin-top:8px" data-a="close">Annuler</button>');
    return 'keep';
  }
  M.A.clnew = function () { return allow() ? clForm('Nouvelle classe', null, 'clnewgo') : 'keep'; };
  M.A.clnewgo = function () {
    if (!allow()) return 'keep';
    var n = M.val('c_n').replace(/\s+/g, ' '), b = (M.val('c_b') || n.slice(0, 3)).toUpperCase().slice(0, 4);
    if (!n) { M.toast('Nom requis.'); return 'keep'; }
    if (M.CLASSES.some(function (k) { return k.n.toLowerCase() === n.toLowerCase(); })) { M.toast('Cette classe existe déjà.'); return 'keep'; }
    var id = slug(n, M.CLASSES.map(function (k) { return k.id; }), 'c'), s = S();
    M.CLASSES.push({ id: id, n: n, b: b, c: PAL[M.CLASSES.length % PAL.length], lv: M.val('c_lv') });
    s.cfg[id] = { sj: {}, cond: 1, cm: 'auto', pp: '' }; s.edt[id] = [[], [], [], [], [], []];
    M.logA('structure', 'Classe créée : ' + n); M.closeSheet(); again(); M.toast('Classe créée : ' + n);
    return 'keep';
  };
  M.A.cledit = function (v) { var c = M.CLASSES.filter(function (k) { return k.id === v; })[0]; return allow() && c ? clForm('Modifier la classe', c, 'cleditgo') : 'keep'; };
  M.A.cleditgo = function (v) {
    if (!allow()) return 'keep';
    var c = M.CLASSES.filter(function (k) { return k.id === v; })[0], n = M.val('c_n').replace(/\s+/g, ' ');
    if (!c || !n) { M.toast('Nom requis.'); return 'keep'; }
    c.n = n; c.b = (M.val('c_b') || n.slice(0, 3)).toUpperCase().slice(0, 4); c.lv = M.val('c_lv');
    M.logA('structure', 'Classe modifiée : ' + n); M.closeSheet(); again(); return 'keep';
  };
  M.A.cldel = function (v) {
    if (!allow()) return 'keep';
    var c = M.CLASSES.filter(function (k) { return k.id === v; })[0]; if (!c) return 'keep';
    var ne = M.CL.filter(function (x, i) { return x === v && !M.isOut(i); }).length, nt = M.TEACH.filter(function (t) { return t.cl.indexOf(v) > -1; }).length;
    if (M.CL.some(function (x) { return x === v; })) { M.toast('Impossible : des élèves (' + ne + ' actifs) sont inscrits en ' + c.n + '. Changez-les de classe d’abord.'); return 'keep'; }
    if (nt) { M.toast('Impossible : ' + nt + ' enseignant(s) sont affectés à ' + c.n + '.'); return 'keep'; }
    M.openSheet('<h3>Supprimer ' + esc(c.n) + ' ?</h3><p class="small">Cette classe est vide. Son emploi du temps et ses réglages seront supprimés.</p><button class="btn block" style="background:var(--danger)" data-a="cldelgo" data-v="' + esc(v) + '">Supprimer</button><button class="btn ghost block" style="margin-top:8px" data-a="close">Annuler</button>');
    return 'keep';
  };
  M.A.cldelgo = function (v) {
    if (!allow()) return 'keep';
    var i = -1; M.CLASSES.forEach(function (k, n) { if (k.id === v) i = n; }); if (i < 0) return 'keep';
    var nm = M.CLASSES[i].n; M.CLASSES.splice(i, 1); delete S().cfg[v]; delete S().edt[v];
    M.logA('structure', 'Classe supprimée : ' + nm); M.closeSheet(); again(); return 'keep';
  };

  /* ---------- matières ---------- */
  function sjForm(title, x, act) {
    M.openSheet('<h3>' + title + '</h3><label for="m_n">Nom de la matière</label><input id="m_n" value="' + esc(x ? x.n : '') + '" placeholder="Ex. Mathématiques">' + M.grpField('m_g', x) +
      '<button class="btn block" style="margin-top:12px" data-a="' + act + '"' + (x ? ' data-v="' + esc(x.id) + '"' : '') + '>Enregistrer</button><button class="btn ghost block" style="margin-top:8px" data-a="close">Annuler</button>');
    return 'keep';
  }
  M.A.sjnew = function () { return allow() ? sjForm('Nouvelle matière', null, 'sjnewgo') : 'keep'; };
  M.A.sjnewgo = function () {
    if (!allow()) return 'keep';
    var n = M.val('m_n').replace(/\s+/g, ' '); if (!n) { M.toast('Nom requis.'); return 'keep'; }
    if (M.SUBJ.some(function (x) { return x.n.toLowerCase() === n.toLowerCase(); })) { M.toast('Cette matière existe déjà.'); return 'keep'; }
    var id = slug(n, M.SUBJ.map(function (x) { return x.id; }), 's'), s = S();
    var gr = M.grpRead('m_g', n);
    M.SUBJ.push({ id: id, n: n, c: 1, p: '', g: gr.g, gm: gr.gm });
    Object.keys(s.grades || {}).forEach(function (i) { s.grades[i][id] = { t1: [], t2: [], t3: [] }; });
    M.logA('structure', 'Matière ajoutée : ' + n); M.closeSheet(); again(); M.toast('Matière ajoutée : le directeur des études fixe son coefficient par classe.');
    return 'keep';
  };
  M.A.sjedit = function (v) { var x = M.SUBJ.filter(function (q) { return q.id === v; })[0]; return allow() && x ? sjForm('Modifier la matière', x, 'sjeditgo') : 'keep'; };
  M.A.sjeditgo = function (v) {
    if (!allow()) return 'keep';
    var x = M.SUBJ.filter(function (q) { return q.id === v; })[0], n = M.val('m_n').replace(/\s+/g, ' ');
    if (!x || !n) { M.toast('Nom requis.'); return 'keep'; }
    var gr = M.grpRead('m_g', n); x.n = n; x.g = gr.g; x.gm = gr.gm; M.logA('structure', 'Matière modifiée : ' + n); M.closeSheet(); again(); return 'keep';
  };
  M.A.sjdel = function (v) {
    if (!allow()) return 'keep';
    var x = M.SUBJ.filter(function (q) { return q.id === v; })[0]; if (!x) return 'keep';
    var s = S(), nt = M.TEACH.filter(function (t) { return t.s === v; }).length;
    var used = Object.keys(s.cfg || {}).some(function (c) { return s.cfg[c] && s.cfg[c].sj && s.cfg[c].sj[v] > 0; });
    var graded = Object.keys(s.grades || {}).some(function (i) { var g = s.grades[i][v]; return g && ['t1', 't2', 't3'].some(function (t) { return g[t] && g[t].length; }); });
    if (nt) { M.toast('Impossible : ' + nt + ' enseignant(s) enseignent ' + x.n + '.'); return 'keep'; }
    if (used) { M.toast('Impossible : ' + x.n + ' a un coefficient dans au moins une classe (retirez-le dans « Coefficients »).'); return 'keep'; }
    if (graded) { M.toast('Impossible : des notes existent déjà en ' + x.n + '.'); return 'keep'; }
    M.openSheet('<h3>Supprimer ' + esc(x.n) + ' ?</h3><button class="btn block" style="background:var(--danger)" data-a="sjdelgo" data-v="' + esc(v) + '">Supprimer</button><button class="btn ghost block" style="margin-top:8px" data-a="close">Annuler</button>');
    return 'keep';
  };
  M.A.sjdelgo = function (v) {
    if (!allow()) return 'keep';
    var i = -1; M.SUBJ.forEach(function (q, n) { if (q.id === v) i = n; }); if (i < 0) return 'keep';
    var nm = M.SUBJ[i].n, s = S(); M.SUBJ.splice(i, 1);
    Object.keys(s.grades || {}).forEach(function (k) { delete s.grades[k][v]; });
    M.logA('structure', 'Matière supprimée : ' + nm); M.closeSheet(); again(); return 'keep';
  };

  /* ---------- salles ---------- */
  M.A.rmnew = function () {
    if (!allow()) return 'keep';
    M.openSheet('<h3>Nouvelle salle</h3><label for="r_n">Nom de la salle</label><input id="r_n" placeholder="Ex. Salle 12, Labo de SVT, Terrain"><button class="btn block" style="margin-top:12px" data-a="rmnewgo">Enregistrer</button><button class="btn ghost block" style="margin-top:8px" data-a="close">Annuler</button>');
    return 'keep';
  };
  M.A.rmnewgo = function () {
    if (!allow()) return 'keep';
    var n = M.val('r_n').replace(/\s+/g, ' '), s = S(); if (!n) { M.toast('Nom requis.'); return 'keep'; }
    s.rooms = s.rooms || [];
    if (s.rooms.some(function (r) { return r.toLowerCase() === n.toLowerCase(); })) { M.toast('Cette salle existe déjà.'); return 'keep'; }
    s.rooms.push(n); M.logA('structure', 'Salle ajoutée : ' + n); M.closeSheet(); again(); return 'keep';
  };
  M.A.rmdel = function (v) {
    if (!allow()) return 'keep';
    var s = S(), key = JSON.stringify(v);
    if (JSON.stringify(s.edt || {}).indexOf(key) > -1 || JSON.stringify(M.TEACH).indexOf(key) > -1) { M.toast('Impossible : « ' + v + ' » est utilisée dans un emploi du temps.'); return 'keep'; }
    s.rooms = (s.rooms || []).filter(function (r) { return r !== v; });
    M.logA('structure', 'Salle supprimée : ' + v); again(); return 'keep';
  };

  /* ---------- liste des comptes : administrateur (tout) ou proviseur / directeur des études (suspension) ---------- */
  M.A.accr = function (v) { S().ui.accr = v; };
  M.views.comptes = function () {
    var full = M.can('comptes'), susp = M.can('susp');
    if (!full && !susp) return M.DENY;
    var s = S(), me = s.ui.acc;
    function lab(a) {
      if (a.r === 'staff') return POSN[a.pos] || 'Direction';
      if (a.r === 'prof') { var t = M.TEACH.filter(function (x) { return x.id === a.tid; })[0]; return 'Enseignant' + (t ? ' · ' + M.subsOf(t).map(function (x) { return M.sub(x).n; }).join(', ') + (t.cl.length ? ' · ' + t.cl.map(function (c) { return M.cls(c).n; }).join(', ') : '') : ''); }
      if (a.r === 'parent') return 'Parent de ' + M.kidsOf(a).map(function (k) { return M.STUD[k] + ' (' + M.cls(M.CL[k]).n + ')'; }).join(', ');
      return 'Élève' + (a.sid != null && M.CL[a.sid] ? ' · ' + M.cls(M.CL[a.sid]).n : '');
    }
    function canSusp(a) {
      if (full) return a.u !== me && !M.protAcc(a);
      if (a.u === me || (a.r === 'staff' && a.pos === 'admin')) return false;
      return !(s.ui.pos === 'de' && a.r === 'staff' && a.pos === 'proviseur');
    }
    var h = full ? '<button class="btn block" data-a="accnew">Créer un compte</button>' : '<div class="card small muted">Vous pouvez suspendre ou réactiver les comptes des autres utilisateurs. La création de comptes et le changement de mot de passe sont réservés à l’administrateur et au directeur des études.</div>';
    if (!s.accounts.length) return h + '<div class="card muted small">Aucun compte pour l’instant.</div>';
    var fr = s.ui.accr || '', liste = s.accounts.filter(function (a) { return !fr || a.r === fr; });
    h += '<div class="chips">' + [['', 'Tous'], ['staff', 'Direction'], ['prof', 'Enseignants'], ['eleve', 'Élèves'], ['parent', 'Parents']].map(function (o) { return '<button class="chip" data-a="accr" data-v="' + o[0] + '" aria-pressed="' + (fr === o[0]) + '">' + o[1] + ' (' + s.accounts.filter(function (a) { return !o[0] || a.r === o[0]; }).length + ')</button>'; }).join('') + '</div>';
    return h + '<div class="card list acclist">' + liste.map(function (a) {
      var btn = '';
      if (canSusp(a)) btn += '<button class="btn ghost sm" data-a="accoff" data-v="' + esc(a.u) + '">' + (a.off ? 'Réactiver' : 'Suspendre') + '</button>';
      if (full && !M.protAcc(a)) btn += (a.r === 'parent' ? '<button class="btn ghost sm" data-a="acckids" data-v="' + esc(a.u) + '">Enfants' + (a.kids && a.kids.length > 1 ? ' (' + a.kids.length + ')' : '') + '</button>' : '') + '<button class="btn ghost sm" data-a="accreset" data-v="' + esc(a.u) + '" title="Réinitialiser le mot de passe" aria-label="Réinitialiser le mot de passe">Réinitialiser</button>' +
        (a.r === 'parent' ? '<label class="btn ghost sm" style="margin:0;color:var(--fg)">Photo<input class="accph" data-u="' + esc(a.u) + '" type="file" accept="image/*" hidden></label>' : '') +
        (a.u !== me ? '<button class="btn danger sm accdel" data-a="accdel" data-v="' + esc(a.u) + '">Supprimer</button>' : '');
      return '<div class="item acc" style="display:block"><div class="row between" style="align-items:flex-start;gap:8px">' + M.av(a.r === 'eleve' && a.sid != null ? 's:' + a.sid : 'a:' + a.u, a.n, 40) + '<div style="flex:1;min-width:0"><div class="b">' + esc(a.n) + '</div><div class="small muted">@' + esc(a.u) + ' · ' + esc(lab(a)) + '</div></div>' +
        '<span class="pill ' + (a.off ? 'bad' : 'ok') + '">' + (a.off ? 'Suspendu' : 'Actif') + '</span></div>' + (btn ? '<div class="accbtns">' + btn + '</div>' : '') + '</div>';
    }).join('') + '</div>';
  };
})();
