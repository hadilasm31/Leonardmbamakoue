/* Couche cloud : connexion Supabase, chargement des données selon le rôle,
   envoi des modifications (différences uniquement), mise à jour en temps réel.
   Inactive tant que js/config.js n'est pas rempli : l'application reste alors en mode démonstration locale. */
(function () {
  'use strict';
  var M = window.MC, CFG = window.MB_CONFIG || {}, Map = window.CloudMapping;
  if (!window.MB_CLOUD || !M || !Map) return;
  if (!window.supabase) {
    var warn = document.createElement('div');
    warn.className = 'cloudwarn';
    warn.textContent = 'Bibliothèque Supabase introuvable : vérifiez la connexion internet puis rechargez la page.';
    document.body.appendChild(warn);
    if (window.MBLoader) window.MBLoader.hide(true);
    return;
  }

  var sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }
  });
  var SNAPK = 'mbs-snap-v1', PROFK = 'mbs-profile-v1';
  var VERK = 'mbs-ver-v1', ver = loadVer();
  var snap = loadSnap(), loading = false, busy = false, again = false, timer = null, lastFlush = 0, profile = null, chan = null, liveT = null;

  /* ---------- petit indicateur d'état ---------- */
  var pill = document.createElement('div');
  pill.id = 'cloudstat'; pill.hidden = true; pill.setAttribute('role', 'status'); pill.setAttribute('aria-live', 'polite');
  document.body.appendChild(pill);
  function status(k, t) { pill.dataset.k = k; pill.textContent = t; pill.hidden = !M.S.ui.role; }
  var oa = M.after;
  M.after = function () { if (oa) oa(); pill.hidden = !(M.S.ui && M.S.ui.role); };

  /* dates de dernière modification vues par cet appareil, pour ne pas écraser le travail d'un autre */
  var CHECKED = { classes: 1, teachers: 1, students: 1, grades: 1, absences: 1, settings: 1, records: 1, photos: 1 };
  function loadVer() { try { return JSON.parse(localStorage.getItem(VERK)); } catch (e) { return null; } }
  function saveVer() { try { localStorage.setItem(VERK, JSON.stringify(ver)); } catch (e) { /* sans conséquence */ } }
  function vkey(t, row) { return Map.CONFLICT[t].split(',').map(function (c) { return String(row[c]); }).join('\u0001'); }
  function unchecked(t, row) {
    // lectures de notifications et réglages calculés : plusieurs appareils les écrivent normalement
    return (t === 'records' && (row.collection === 'notifs' || row.collection === 'nx')) || (t === 'settings' && (row.key === 'alr' || row.key === 'cfk'));
  }
  async function serverVers(t, rows) {
    var cols = Map.CONFLICT[t].split(','), last = cols[cols.length - 1], groups = {}, out = {};
    rows.forEach(function (r) {
      var pre = cols.slice(0, -1).map(function (c) { return r[c]; }), g = pre.join('\u0001');
      (groups[g] = groups[g] || { pre: pre, last: [] }).last.push(r[last]);
    });
    var ks = Object.keys(groups);
    for (var i = 0; i < ks.length; i++) {
      var g = groups[ks[i]];
      for (var j = 0; j < g.last.length; j += 100) {
        var q = sb.from(t).select(cols.join(',') + ',updated_at');
        g.pre.forEach(function (v, n) { q = q.eq(cols[n], v); });
        var r = await q.in(last, g.last.slice(j, j + 100));
        if (r.error) throw r.error;
        (r.data || []).forEach(function (x) { out[vkey(t, x)] = x.updated_at || ''; });
      }
    }
    return out;
  }
  /* retire de "rows" les lignes qu'un autre poste a modifiées depuis notre dernière lecture */
  async function withoutStale(t, rows, stale) {
    if (!ver || !CHECKED[t] || !rows.length) return rows;
    var now = await serverVers(t, rows);
    return rows.filter(function (row) {
      var k = vkey(t, row);
      if (unchecked(t, row) || !(k in now) || (ver[t] && ver[t][k] === now[k])) return true;
      stale.push(t); return false;
    });
  }
  async function remember(t, rows) {
    if (!ver || !CHECKED[t] || !rows.length) return;
    var now = await serverVers(t, rows); ver[t] = ver[t] || {};
    rows.forEach(function (row) { var k = vkey(t, row); if (k in now) ver[t][k] = now[k]; else delete ver[t][k]; });
  }

  function loadSnap() { try { return JSON.parse(localStorage.getItem(SNAPK)) || {}; } catch (e) { return {}; } }
  function saveSnap() { try { localStorage.setItem(SNAPK, JSON.stringify(snap)); } catch (e) { /* trop gros : on renverra tout */ } }

  /* ---------- lecture ---------- */
  async function pageAll(build) {
    var out = [], from = 0, size = 1000;
    for (;;) {
      var r = await build().range(from, from + size - 1);
      if (r.error) throw r.error;
      out = out.concat(r.data || []);
      if (!r.data || r.data.length < size) break;
      from += size;
    }
    return out;
  }
  function ordered(q, t) { Map.CONFLICT[t].split(',').forEach(function (c) { q = q.order(c); }); return q; }

  async function fetchAll(prof) {
    var R = {}, T = ['classes', 'teachers', 'students', 'grades', 'absences', 'settings', 'records', 'photos'];
    var res = await Promise.all(T.map(function (t) { return pageAll(function () { return ordered(sb.from(t).select('*'), t); }); }));
    T.forEach(function (t, i) { R[t] = res[i]; });
    R.profiles = await pageAll(function () { return sb.from('profiles').select('*').order('username'); });
    R.audit_log = [];
    R.done = [];
    if (prof.role === 'parent' || prof.role === 'eleve') {
      var hd = await sb.from('homework_done').select('hw_id');
      if (!hd.error) R.done = hd.data || [];
    }
    if (prof.role === 'staff') {
      var lg = await sb.from('audit_log').select('*').order('ts', { ascending: false }).limit(500);
      if (!lg.error) R.audit_log = lg.data || [];
    }
    if (prof.role === 'parent' || prof.role === 'eleve') {
      R.roster = []; R.anonGrades = []; R.anonAbs = []; R.anonConduct = [];
      var cls = []; R.students.forEach(function (s) { if (s.class_id && cls.indexOf(s.class_id) < 0) cls.push(s.class_id); });
      for (var i = 0; i < cls.length; i++) {
        var c = cls[i];
        R.roster = R.roster.concat(await pageAll(function () { return sb.rpc('class_roster_anon', { p_class: c }); }));
        R.anonGrades = R.anonGrades.concat(await pageAll(function () { return sb.rpc('class_grades_anon', { p_class: c }); }));
        R.anonAbs = R.anonAbs.concat(await pageAll(function () { return sb.rpc('class_absences_anon', { p_class: c }); }));
        R.anonConduct = R.anonConduct.concat(await pageAll(function () { return sb.rpc('class_conduct_anon', { p_class: c }); }));
      }
    }
    return R;
  }

  async function loadInto(prof) {
    loading = true;
    try {
      var R = await fetchAll(prof);
      M.applyState(Map.decode(R, M.blank()));
      ver = {};
      Object.keys(CHECKED).forEach(function (t) { ver[t] = {}; (R[t] || []).forEach(function (row) { ver[t][vkey(t, row)] = row.updated_at || ''; }); });
      saveVer();
      snap = Map.snap(Map.encode(M.S)); saveSnap();
      M.save(); // le cache hors ligne doit correspondre à ce qui vient d'être chargé
    } finally { loading = false; }
  }

  /* ---------- écriture ---------- */
  async function delRows(t, keys) {
    var cols = Map.CONFLICT[t].split(',');
    if (cols.length === 1) {
      for (var i = 0; i < keys.length; i += 100) {
        var r = await sb.from(t).delete().in(cols[0], keys.slice(i, i + 100).map(function (k) { return k[0]; }));
        if (r.error) throw r.error;
      }
      return;
    }
    var groups = {};
    keys.forEach(function (k) { var g = k.slice(0, -1).join('\u0001'); (groups[g] = groups[g] || { pre: k.slice(0, -1), last: [] }).last.push(k[k.length - 1]); });
    var ks = Object.keys(groups);
    for (var j = 0; j < ks.length; j++) {
      var g = groups[ks[j]], q = sb.from(t).delete();
      g.pre.forEach(function (v, n) { q = q.eq(cols[n], v); });
      var r2 = await q.in(cols[cols.length - 1], g.last);
      if (r2.error) throw r2.error;
    }
  }

  function isNet(e) { return !navigator.onLine || /Failed to fetch|NetworkError|Load failed|fetch failed/i.test((e && e.message) || String(e || '')); }
  function isRefused(e) { return !!e && (['42501', 'P0001', '23505', '23514', '23503'].indexOf(e.code) > -1 || /row-level security|permission denied|refusée|ne pouvez pas/i.test(e.message || '')); }

  /* Nouvel élève ou enseignant : "insert" et non "upsert", pour ne jamais écraser la fiche créée par un autre poste. */
  async function addRow(t, row) {
    var r = await sb.from(t).insert(row);
    if (!r.error || r.error.code !== '23505') return r;
    var k = Map.CONFLICT[t], e = await sb.from(t).select('*').eq(k, row[k]).maybeSingle();
    if (!e.error && e.data && e.data.name === row.name) return await sb.from(t).upsert(row, { onConflict: k }); // déjà envoyé
    r.error.message = 'un autre poste a ajouté une fiche au même moment. Refaites l’ajout de « ' + row.name + ' ».';
    return r;
  }

  async function flush() {
    if (!profile || loading) return true;
    if (busy) { again = true; return false; }
    busy = true; status('sync', 'Envoi en cours…');
    var refused = [], lostStudents = {}, stale = [];
    function note(e, t, row) {
      if (!isRefused(e)) throw e;
      refused.push(e);
      if (t === 'students' && e.code === '23505') lostStudents[row.idx] = 1;
    }
    try {
      var next = Map.encode(M.S), d = Map.diff(snap, next), T = Map.TABLES, i, t;
      for (i = 0; i < T.length; i++) {
        t = T[i];
        var up = d[t] && d[t].up; if (!up || !up.length) continue;
        up = up.filter(function (row) { return !(row.student_idx != null && lostStudents[row.student_idx]); });
        // les nouveaux élèves et enseignants sont traités plus bas (insertion stricte)
        var isNew = (t === 'students' || t === 'teachers') ? up.filter(function (row) { return !(snap[t] && snap[t][row[Map.CONFLICT[t]]]); }) : [];
        up = isNew.concat(await withoutStale(t, up.filter(function (row) { return isNew.indexOf(row) < 0; }), stale));
        var sent = up;
        if (t === 'students' || t === 'teachers') {
          var rest = [];
          for (var n = 0; n < up.length; n++) {
            if (snap[t] && snap[t][up[n][Map.CONFLICT[t]]]) { rest.push(up[n]); continue; }
            var a = await addRow(t, up[n]); if (a.error) note(a.error, t, up[n]);
          }
          up = rest;
        }
        for (var k = 0; k < up.length; k += 200) {
          var lot = up.slice(k, k + 200);
          var r = await sb.from(t).upsert(lot, { onConflict: Map.CONFLICT[t] });
          if (!r.error) continue;
          if (!isRefused(r.error)) throw r.error;
          for (var m = 0; m < lot.length; m++) { // une ligne refusée ne doit pas bloquer les autres
            var one = await sb.from(t).upsert([lot[m]], { onConflict: Map.CONFLICT[t] });
            if (one.error) note(one.error, t, lot[m]);
          }
        }
        await remember(t, sent);
      }
      for (i = T.length - 1; i >= 0; i--) {
        t = T[i]; var dl = d[t] && d[t].del;
        if (dl && dl.length) {
          try {
            var cols = Map.CONFLICT[t].split(',');
            var asRows = dl.map(function (k) { var o = {}; cols.forEach(function (c, n) { o[c] = k[n]; }); if (t === 'records') o.collection = k[0]; return o; });
            var keep = await withoutStale(t, asRows, stale);
            await delRows(t, keep.map(function (o) { return cols.map(function (c) { return o[c]; }); }));
          } catch (e2) { note(e2, t); }
        }
      }
      snap = Map.snap(next); saveSnap(); saveVer(); lastFlush = Date.now();
      if (stale.length && !refused.length) {
        status('err', 'Modifié ailleurs');
        M.toast('Une autre personne venait de modifier la même fiche : la version à jour est affichée. Refaites votre modification.');
        await loadInto(profile); M.render();
      } else if (refused.length) {
        status('err', 'Modification refusée');
        var first = refused[0].message || '';
        M.toast(refused.length + ' modification(s) refusée(s) : ' + (/row-level|permission/i.test(first) ? 'action non autorisée pour votre compte.' : first.slice(0, 120)));
        await loadInto(profile); M.render();
      } else status('ok', 'Synchronisé');
      return true;
    } catch (e) { handleErr(e); return false; }
    finally { busy = false; if (again) { again = false; setTimeout(flush, 50); } }
  }

  function handleErr(e) {
    if (window.console) console.warn('[synchronisation]', e);
    if (isNet(e)) { status('off', 'Hors ligne : modifications en attente'); return; }
    status('err', 'Envoi impossible');
    M.toast('Synchronisation impossible : ' + String((e && e.message) || e).slice(0, 90));
  }

  M.onSave = function () {
    if (!profile || loading) return;
    clearTimeout(timer); status('sync', 'Modifications en attente…');
    timer = setTimeout(flush, 700);
  };

  /* ---------- actualisation (sans casser une saisie en cours) ---------- */
  function idle() {
    var a = document.activeElement, sh = document.getElementById('sheet');
    var typing = a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.type !== 'button';
    return !typing && !dirty() && !(sh && sh.innerHTML.trim());
  }
  /* saisie commencée (fichier ou photo choisi, texte pas encore envoyé) : ne pas redessiner l'écran.
     Sur téléphone, revenir de la galerie ou de l'appareil photo déclenche une actualisation. */
  function dirty() {
    var l = document.querySelectorAll('#shell input, #shell textarea, #shell select');
    for (var i = 0; i < l.length; i++) {
      var e = l[i];
      if (e.type === 'file') { if (e.files && e.files.length) return true; continue; }
      if (e.getAttribute('data-saisi') === '1' && e.value) return true;
    }
    return false;
  }
  document.addEventListener('input', function (e) {
    var t = e.target; if (t && /^(INPUT|TEXTAREA)$/.test(t.tagName) && t.type !== 'search' && t.type !== 'checkbox' && t.type !== 'radio') t.setAttribute('data-saisi', '1');
  }, true);
  async function refresh(force) {
    if (!profile || (!force && !idle())) return false;
    var sent = await flush();
    for (var n = 0; !sent && force && n < 6; n++) { await new Promise(function (ok) { setTimeout(ok, 500); }); sent = await flush(); }
    if (!sent) return false; // ne jamais écraser des saisies pas encore envoyées
    await loadInto(profile); M.render(); status('ok', 'Synchronisé');
    return true;
  }
  function onLive() {
    if (Date.now() - lastFlush < 4000) return;
    clearTimeout(liveT); liveT = setTimeout(function loop() { if (!idle()) { liveT = setTimeout(loop, 5000); return; } refresh().catch(function () {}); }, 1500);
  }
  function startRealtime() {
    if (chan) return;
    chan = sb.channel('mb-live');
    ['records', 'absences', 'grades'].forEach(function (t) { chan.on('postgres_changes', { event: '*', schema: 'public', table: t }, onLive); });
    chan.subscribe();
  }
  window.addEventListener('online', function () { flush(); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && profile) refresh().catch(function () {}); });
  setInterval(function () { if (profile && !document.hidden && navigator.onLine) refresh().catch(function () {}); }, 90000);

  /* ---------- connexion ---------- */
  function emailOf(u) { return u.indexOf('@') > -1 ? u : u + '@' + (CFG.emailDomain || 'mbamakoue.app'); }
  async function myProfile(id) {
    var r = await sb.from('profiles').select('*').eq('id', id).maybeSingle();
    if (r.error) throw r.error; return r.data;
  }
  function account(p) {
    var a = { u: p.username, n: p.full_name, r: p.role };
    if (p.pos) a.pos = p.pos; if (p.teacher_id) a.tid = p.teacher_id;
    a.sid = p.student_idx !== null && p.student_idx !== undefined ? p.student_idx : (p.kids && p.kids.length ? p.kids[0] : undefined);
    if (p.kids && p.kids.length) a.kids = p.kids.slice();
    return a;
  }
  /* Connexion souple : "MAKADJI MAKADJI Hadi", "makadji makadji hadi" ou "makadji.makadji.hadi" sont équivalents
     (majuscules, accents, espaces et points ne comptent pas). Le mot de passe par défaut suit la même règle. */
  var TITLES = /^(m|mr|mme|mlle|dr|pr|prof|monsieur|madame|mademoiselle)\.?\s+/i;
  function canon(n, pad) {
    var b = String(n || '').trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’`]/g, '').replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '').slice(0, 36);
    if (pad) while (b.length < 6) b += '0';
    return b;
  }
  function uniq(l) { var o = []; l.forEach(function (x) { if (x && o.indexOf(x) < 0) o.push(x); }); return o; }
  function userVariants(t) {
    var raw = String(t || '').trim(), c = canon(raw), c2 = canon(raw.replace(TITLES, ''));
    return uniq([c, c2, canon(raw, 1), canon(raw.replace(TITLES, ''), 1), /^[a-z0-9._-]{3,40}$/.test(raw) ? raw : '']);
  }
  function saveProf(p) { try { localStorage.setItem(PROFK, JSON.stringify(p)); } catch (e) { /* rien */ } }
  function loadProf() { try { return JSON.parse(localStorage.getItem(PROFK)); } catch (e) { return null; } }

  /* Écran bloquant : changement obligatoire du mot de passe temporaire */
  function forceChange(current) {
    return new Promise(function (done, fail) {
      var box = document.createElement('div');
      box.id = 'pwforce';
      box.style.cssText = 'position:fixed;inset:0;z-index:9000;overflow:auto;background:var(--bg,#f3f6f1);padding:24px';
      box.innerHTML = '<div class="card" style="max-width:420px;margin:8vh auto"><h3>Choisissez votre mot de passe</h3>' +
        '<p class="small muted">Votre mot de passe actuel est temporaire. 8 caractères minimum.</p>' +
        (current ? '' : '<label for="fp0">Mot de passe temporaire</label><input id="fp0" type="password">') +
        '<label for="fp1">Nouveau mot de passe</label><input id="fp1" type="password" autocomplete="new-password">' +
        '<label for="fp2">Confirmez</label><input id="fp2" type="password" autocomplete="new-password">' +
        '<p id="fpe" class="small" style="color:var(--danger,#b00020)" role="alert"></p>' +
        '<button id="fpok" class="btn block">Enregistrer</button><button id="fpno" class="btn ghost block" style="margin-top:8px">Se déconnecter</button></div>';
      document.body.appendChild(box);
      if (window.MBLoader) window.MBLoader.hide(true);
      var q = function (id) { return box.querySelector('#' + id); };
      q('fpno').onclick = function () { box.remove(); sb.auth.signOut().then(wipe, wipe).then(function () { fail(new Error('Connexion annulée.')); }); };
      q('fpok').onclick = function () {
        var n = q('fp1').value, old = current || q('fp0').value;
        if (n.length < 8) { q('fpe').textContent = '8 caractères minimum.'; return; }
        if (n !== q('fp2').value) { q('fpe').textContent = 'Les deux mots de passe sont différents.'; return; }
        q('fpok').disabled = true;
        admin('mypassword', { current: old, password: n }).then(async function () {
          var u = (await sb.auth.getUser()).data.user;
          var email = (u && u.email) || emailOf(loadProf().username);
          var r = await sb.auth.signInWithPassword({ email: email, password: n });
          if (r.error) throw r.error;
          box.remove(); done();
        }).catch(function (e) { q('fpe').textContent = e.message; q('fpok').disabled = false; });
      };
    });
  }

  async function login(u, p) {
    var users = u.indexOf('@') > -1 ? [u.toLowerCase()] : userVariants(u), r = null;
    for (var i = 0; i < users.length && i < 4; i++) {
      r = await sb.auth.signInWithPassword({ email: emailOf(users[i]), password: p });
      if (!r.error || !/invalid|credentials/i.test(r.error.message || '')) break;
    }
    if (!r || r.error) throw new Error('Identifiant ou mot de passe incorrect.');
    var prof = await myProfile(r.data.user.id);
    if (!prof || prof.disabled) { await sb.auth.signOut(); throw new Error('Compte suspendu ou introuvable.'); }
    saveProf(prof);
    if (prof.must_change) { await forceChange(p); prof = await myProfile(r.data.user.id); saveProf(prof); }
    profile = prof;
    await loadInto(prof); startRealtime(); status('ok', 'Synchronisé');
    return account(prof);
  }
  function wipe() {
    profile = null; snap = {};
    try { localStorage.removeItem(M.KEY); localStorage.removeItem(SNAPK); localStorage.removeItem(PROFK); localStorage.removeItem(VERK); ver = null; } catch (e) { /* rien */ }
    M.applyState(M.blank()); M.S.ui = M.U(null);
    if (chan) { try { sb.removeChannel(chan); } catch (e) { /* rien */ } chan = null; }
    pill.hidden = true;
  }
  async function logout() {
    try { await Promise.race([flush(), new Promise(function (ok) { setTimeout(ok, 4000); })]); } catch (e) { /* rien */ }
    try { await sb.auth.signOut(); } catch (e) { /* rien */ }
    wipe();
  }

  var LD = window.MBLoader || { show: function () {}, hide: function () {}, wrap: function (p) { return p; } };

  async function init() {
    try { await init0(); } finally { LD.hide(); }
  }
  /* Sans réseau : on garde les données en cache et les saisies en attente */
  function offline() {
    var p = loadProf();
    if (!p || p.must_change || !M.S.ui || M.S.ui.acc !== p.username) return false;
    profile = p; startRealtime(); M.render(); status('off', 'Hors ligne : données en cache');
    return true;
  }
  async function init0() {
    var r = await sb.auth.getSession(), ses = r.data && r.data.session;
    if (!ses) {
      if ((!navigator.onLine || (r.error && isNet(r.error))) && offline()) return;
      wipe(); M.render(); return;
    }
    try {
      if (!navigator.onLine && offline()) return;
      var prof = await myProfile(ses.user.id);
      if (!prof || prof.disabled) { await sb.auth.signOut(); wipe(); M.render(); return; }
      saveProf(prof);
      if (prof.must_change) { await forceChange(null); prof = await myProfile(ses.user.id); saveProf(prof); }
      profile = prof;
      await flush(); await loadInto(prof);
      var ui = M.S.ui;
      if (!ui || !ui.role || ui.acc !== prof.username) M.startSession(account(prof));
      startRealtime(); M.render(); M.save(); status('ok', 'Synchronisé');
    } catch (e) {
      if (isNet(e) && offline()) return;
      if (profile) { status('off', 'Données en cache'); M.render(); } else { M.render(); M.toast('Chargement impossible : ' + String(e.message || e).slice(0, 80)); }
    }
  }
  sb.auth.onAuthStateChange(function (ev) { if (ev === 'SIGNED_OUT' && M.S.ui && M.S.ui.role && !loading) { wipe(); M.render(); } });

  /* ---------- appels à la fonction d'administration des comptes ---------- */
  async function admin(action, payload) {
    var r = await LD.wrap(sb.functions.invoke('admin-users', { body: Object.assign({ action: action }, payload || {}) }), 'Opération en cours…');
    if (r.error) {
      var msg = r.error.message || 'Erreur';
      try { var j = await r.error.context.json(); if (j && j.error) msg = j.error; } catch (e) { /* rien */ }
      // Diagnostic explicite : la clé service_role ne doit jamais être déplacée dans le navigateur.
      if (/functions|not found|404|failed to send|fetch/i.test(msg)) {
        msg = 'Le service sécurisé « admin-users » est indisponible. Vérifiez que la fonction Supabase est déployée et que vous êtes connecté. Pour des raisons de sécurité, la création des comptes Auth ne peut pas être exécutée directement depuis le navigateur.';
      }
      throw new Error(msg);
    }
    if (r.data && r.data.error) throw new Error(r.data.error);
    return r.data;
  }

  window.Cloud = { sb: sb, login: login, logout: logout, flush: flush, refresh: refresh, admin: admin, profile: function () { return profile; }, init: init };

  /* ---------- actions de l'application remplacées en mode cloud ---------- */
  M.A.auth = function () {
    var u = M.val('lu').trim(), p = (document.getElementById('lp') || {}).value || '';
    if (!u || !p) { M.toast('Saisissez l’identifiant et le mot de passe.'); return 'keep'; }
    LD.show('Connexion…'); // le logo s'anime dès le clic sur « Se connecter »
    login(u, p).then(function (a) { M.startSession(a); M.render(); M.save(); })
      .catch(function (e) { M.toast(e.message || 'Connexion impossible.'); })
      .then(function () { LD.hide(); });
    return 'keep';
  };
  M.A.logout = function () { LD.show('Déconnexion…'); logout().then(function () { M.render(); }).then(function () { LD.hide(); }); return 'keep'; };

  init();
})();
