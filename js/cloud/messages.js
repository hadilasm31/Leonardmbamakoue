/* Messagerie privée : chaque message a UN expéditeur et UN destinataire ; eux seuls peuvent le lire
   (règle appliquée par la base, voir supabase/migrations/007_securite.sql). */
(function () {
  'use strict';
  var M = window.MC;
  if (!window.MB_CLOUD || !M || !window.Cloud) return;
  var C = window.Cloud, esc = M.esc, clean = window.CloudMapping.clean;
  var box = fresh(null);
  function fresh(acc) { return { acc: acc, contacts: [], list: [], ready: false, loading: false, error: '', at: 0, open: null }; }
  function $(id) { return document.getElementById(id); }
  function myId() { var p = C.profile(); return p && p.id; }

  function load() {
    var cur = box;
    if (cur.loading || !myId()) return Promise.resolve();
    cur.loading = true;
    return Promise.all([
      C.sb.rpc('message_contacts'),
      C.sb.from('messages').select('*').order('id', { ascending: false }).limit(500)
    ]).then(function (r) {
      if (cur !== box) return;
      if (r[0].error || r[1].error) throw (r[0].error || r[1].error);
      cur.contacts = clean(r[0].data || []); cur.list = clean(r[1].data || []).slice().reverse(); cur.error = '';
    }).catch(function () { if (cur === box) cur.error = 'Messages indisponibles : vérifiez la connexion.'; })
      .then(function () {
        var premier = !cur.ready;
        cur.loading = false; cur.ready = true; cur.at = Date.now();
        var sig = JSON.stringify([cur.list.map(function (m) { return [m.id, !!m.delivered_at, !!m.read_at]; }), cur.contacts.length, cur.error]);
        if (sig === cur.sig && !premier) return;
        cur.sig = sig;
        if (cur !== box || !M.S.ui || M.S.ui.view !== 'msg') return;
        var z = $('wamsgs'), r = document.querySelector('.wa-rows');
        if (r && !cur.error) { r.innerHTML = lignesListe(); if (z && box.open) { z.innerHTML = bulles(); apres(); } }
        else M.render();
      });
  }
  function other(m) { return m.sender === myId() ? m.recipient : m.sender; }
  function contact(id) { return box.contacts.filter(function (c) { return c.id === id; })[0] || { id: id, name: 'Compte', label: '', can_send: false }; }
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function heure(ts) { var d = new Date(ts); return p2(d.getHours()) + ':' + p2(d.getMinutes()); }
  function jour(ts) {
    var d = new Date(ts), n = new Date(), k = new Date(n.getFullYear(), n.getMonth(), n.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate());
    k = Math.round(k / 864e5);
    return k === 0 ? 'Aujourd’hui' : k === 1 ? 'Hier' : p2(d.getDate()) + '/' + p2(d.getMonth() + 1) + '/' + d.getFullYear();
  }
  function quand(ts) { var j = jour(ts); return j === 'Aujourd’hui' ? heure(ts) : j; }
  function norm(t) { return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  /* Messages non lus : repère gardé sur cet appareil */
  function vus() { try { return JSON.parse(localStorage.getItem('mb-lu-' + myId()) || '{}') || {}; } catch (e) { return {}; } }
  function marque(id, n) { var v = vus(); if (v[id] === n) return; v[id] = n; try { localStorage.setItem('mb-lu-' + myId(), JSON.stringify(v)); } catch (e) {} }
  function nonLus() {
    var v = vus(), r = {};
    box.list.forEach(function (m) {
      var o = other(m);
      if (m.sender === myId()) r[o] = 0; else if (!(v[o] >= m.id)) r[o] = (r[o] || 0) + 1;
    });
    return r;
  }
  var drafts = {}, att = null, attUrl = null, erreur = '', q = '', enBas = true, scrollPos = 0, imgs = {};
  var CLIP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5 12.2 19.3a5 5 0 0 1-7.1-7.1l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.5a1.7 1.7 0 0 1-2.4-2.4l7.8-7.8"/></svg>';
  var PLANE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="plein" d="M3 20.5 21.5 12 3 3.5v6.6L15 12 3 13.900z"/></svg>';
  /* coches : ✓ envoyé, ✓✓ reçu (la personne s'est connectée), ✓✓ bleues = lu */
  var UNE = '<path d="M3 8.5l3.2 3.2L13 5"/>', DEUX = '<path d="M1 8.5l3.2 3.2L11 5M8 11l.7.7L15.5 5"/>';
  function coche(m) {
    var e = m.read_at ? 'lu' : m.delivered_at ? 'recu' : 'envoye';
    return '<i class="tick ' + e + '" role="img" aria-label="' + { lu: 'Lu', recu: 'Reçu', envoye: 'Envoyé' }[e] + '"><svg viewBox="0 0 17 16">' + (e === 'envoye' ? UNE : DEUX) + '</svg></i>';
  }
  var BACK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';

  function lignesListe() {
    var last = {}, nl = nonLus(); box.list.forEach(function (m) { last[other(m)] = m; });
    var ids = Object.keys(last).sort(function (a, b) { return last[b].id - last[a].id; });
    if (!ids.length) return '<p class="wa-vide">Aucune conversation.<br>Touchez « Nouvelle discussion » pour écrire.</p>';
    return ids.map(function (id) {
      var c = contact(id), m = last[id], n = id === box.open ? 0 : nl[id] || 0;
      var apercu = m.body || (m.fn ? '📎 ' + m.fn : '');
      return '<button class="wa-row' + (id === box.open ? ' on' : '') + (n ? ' nl' : '') + '" data-a="chatopen" data-v="' + esc(id) + '" data-n="' + esc(norm(c.name + ' ' + c.label)) + '"' + (q && norm(c.name + ' ' + c.label).indexOf(norm(q)) < 0 ? ' hidden' : '') + '>' +
        M.av('', c.name, 48) + '<span class="wa-mid"><span class="wa-l1"><b>' + esc(c.name) + '</b><time>' + quand(m.created_at) + '</time></span>' +
        '<span class="wa-l2"><span>' + (m.sender === myId() ? coche(m) + ' ' : '') + esc(apercu) + '</span>' + (n ? '<em aria-label="' + n + ' non lu(s)">' + n + '</em>' : '') + '</span></span></button>';
    }).join('');
  }
  function bulles() {
    var j = '', avant = '';
    return box.list.filter(function (m) { return other(m) === box.open; }).map(function (m) {
      var d = jour(m.created_at), moi = m.sender === myId(), sep = '';
      if (d !== j) { j = d; avant = ''; sep = '<div class="wa-jour"><span>' + d + '</span></div>'; }
      var suite = avant === m.sender; avant = m.sender;
      return sep + '<div class="wa-b' + (moi ? ' me' : '') + (suite ? ' suite' : '') + '">' + attHtml(m) + (m.body ? '<span class="wa-t">' + esc(m.body) + '</span>' : '') +
        '<span class="wa-h">' + heure(m.created_at) + (moi ? ' ' + coche(m) : '') + '</span></div>';
    }).join('') || '<div class="wa-jour"><span>Écrivez votre premier message.</span></div>';
  }
  function pied(c) {
    if (!c.can_send) return '<div class="wa-ferme">Vous ne pouvez plus écrire à ce compte.</div>';
    return (erreur ? '<div class="wa-err" role="alert"><span>' + esc(erreur) + '</span><button data-a="chatnoerr" aria-label="Fermer">✕</button></div>' : '') + apercuChoisi() +
      '<div class="wa-bar"><label class="wa-clip" title="Joindre un document ou une photo" aria-label="Joindre un document ou une photo">' + CLIP + '<input id="chatfile" type="file"></label>' +
      '<textarea id="chattxt" rows="1" maxlength="4000" placeholder="Message" aria-label="Message">' + esc(drafts[box.open] || '') + '</textarea>' +
      '<button class="wa-send" data-a="chatsend" aria-label="Envoyer">' + PLANE + '</button></div>';
  }

  function ext(n) { var x = String(n || '').split('.'); return (x.length > 1 ? x.pop() : 'fichier').slice(0, 4).toUpperCase(); }
  function badge(n) { var e = ext(n); return '<span class="wa-ext x-' + esc(/^(PDF)$/.test(e) ? 'pdf' : /^DOC/.test(e) ? 'doc' : /^(XLS|CSV)/.test(e) ? 'xls' : /^PPT/.test(e) ? 'ppt' : 'autre') + '">' + esc(e) + '</span>'; }
  function oublier() { att = null; if (attUrl) URL.revokeObjectURL(attUrl); attUrl = null; }
  /* aperçu avant l'envoi */
  function apercuChoisi() {
    if (!att) return '';
    var t = att.type || '', vue = /^image\//.test(t) ? '<img src="' + attUrl + '" alt="Aperçu">' : /^video\//.test(t) ? '<video src="' + attUrl + '" muted playsinline preload="metadata"></video>' :
      t === 'application/pdf' ? '<span class="wa-pdfv" data-local="1">' + badge(att.name) + '</span>' : badge(att.name);
    return '<div class="wa-att">' + vue + '<span><b>' + esc(att.name) + '</b><small>' + M.files.fz(att.size) + ' · prêt à envoyer</small></span><button data-a="chatnofile" aria-label="Retirer le fichier">✕</button></div>';
  }

  M.views.chat = function () {
    if (box.acc !== M.S.ui.acc) { box = fresh(M.S.ui.acc); drafts = {}; oublier(); erreur = ''; q = ''; }
    if (!box.ready || Date.now() - box.at > 8000) setTimeout(load, 0);
    if (!box.ready) return '<div class="card muted small">Chargement des messages…</div>';
    var err = box.error ? '<div class="card small">' + esc(box.error) + '</div>' : '';
    var liste = '<section class="wa-liste"><header class="wa-top"><b>Discussions</b><button class="wa-new" data-a="chatnew">✎ Nouveau</button></header>' +
      '<div class="wa-search"><input id="waq" type="search" placeholder="Rechercher une discussion" aria-label="Rechercher une discussion" value="' + esc(q) + '"></div><div class="wa-rows">' + lignesListe() + '</div></section>';
    var fil;
    if (box.open) {
      var c = contact(box.open);
      fil = '<section class="wa-fil"><header class="wa-top"><button class="wa-back" data-a="chatback" aria-label="Retour aux discussions">' + BACK + '</button>' + M.av('', c.name, 38) +
        '<span class="wa-qui"><b>' + esc(c.name) + '</b><small>' + esc(c.label) + '</small></span></header><div id="wamsgs" class="wa-msgs">' + bulles() + '</div><footer id="wapied">' + pied(c) + '</footer></section>';
    } else fil = '<section class="wa-fil wa-accueil"><div><b>Messagerie privée</b><p>Choisissez une discussion.<br>Seuls l’expéditeur et le destinataire peuvent lire les messages.</p></div></section>';
    setTimeout(apres, 0);
    return err + '<div class="wa' + (box.open ? ' ouvert' : '') + '">' + liste + fil + '</div>';
  };

  function grandir(t) { t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight + 2, 120) + 'px'; }
  function apres() {
    var z = $('wamsgs'), t = $('chattxt');
    if (t && t.value) grandir(t);
    if (!z) return;
    var mine = box.list.filter(function (m) { return other(m) === box.open; });
    if (mine.length) marque(box.open, mine[mine.length - 1].id);
    z.scrollTop = enBas ? z.scrollHeight : scrollPos;
    z.onscroll = function () { scrollPos = z.scrollTop; enBas = z.scrollHeight - z.scrollTop - z.clientHeight < 40; };
    vignettes(z); lire(mine);
    var v = document.querySelector('.wa-pdfv[data-local]');
    if (v && att && M.files.pdfThumb) { var f = att; M.files.pdfThumb(f).then(function (u) { if (att === f && v.isConnected) v.innerHTML = '<img src="' + u + '" alt="Première page">'; }).catch(function () {}); }
  }
  /* la conversation affichée est lue */
  function lire(mine) {
    if (document.visibilityState !== 'visible') return;
    var a = mine.filter(function (m) { return m.sender !== myId() && 'read_at' in m && !m.read_at; });
    if (!a.length) return;
    a.forEach(function (m) { m.read_at = m.delivered_at = new Date().toISOString(); });
    C.sb.rpc('mark_messages', { p_from: box.open, p_read: true }).then(function () {}, function () {});
  }
  /* reçu : dès que le destinataire a l'application ouverte */
  function recu() {
    if (!myId() || navigator.onLine === false) return;
    C.sb.rpc('mark_messages', { p_from: null, p_read: false }).then(function () {}, function () {});
  }
  setInterval(recu, 20000);
  setInterval(function () { if (M.S.ui && M.S.ui.view === 'msg' && box.ready && document.visibilityState === 'visible' && navigator.onLine !== false) load(); }, 7000);
  setTimeout(recu, 3000);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') { recu(); if (M.S.ui && M.S.ui.view === 'msg') load(); } });
  /* aperçu des photos, vidéos, sons et PDF dans la discussion */
  function fichier(f) {
    if (!imgs[f]) imgs[f] = C.sb.storage.from('resources').download(f).then(function (r) { if (r.error) throw r.error; return { blob: r.data, url: URL.createObjectURL(r.data) }; });
    return imgs[f];
  }
  function vignettes(z) {
    var bas = function () { if (enBas) z.scrollTop = z.scrollHeight; };
    Array.prototype.forEach.call(z.querySelectorAll('[data-fid]'), function (e) {
      var f = e.getAttribute('data-fid'), pdf = e.classList.contains('wa-pdfv');
      if (pdf && !M.files.pdfThumb) return;
      e.onload = e.onloadedmetadata = bas;
      fichier(f).then(function (o) {
        if (!pdf) { e.src = o.url; return; }
        return M.files.pdfThumb(o.blob).then(function (u) { e.innerHTML = '<img src="' + u + '" alt="Première page">'; e.querySelector('img').onload = bas; });
      }).catch(function () { if (!pdf) { delete imgs[f]; if (e.tagName === 'IMG') e.alt = 'Aperçu indisponible'; } });
    });
  }
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t.id === 'chattxt') { drafts[box.open] = t.value; grandir(t); }
    if (t.id === 'waq' || t.id === 'waqc') {
      if (t.id === 'waq') q = t.value;
      var n = norm(t.value);
      Array.prototype.forEach.call(document.querySelectorAll(t.id === 'waq' ? '.wa-rows .wa-row' : '.wa-contacts .wa-row'), function (b) { b.hidden = b.getAttribute('data-n').indexOf(n) < 0; });
    }
  });
  document.addEventListener('change', function (e) {
    if (e.target.id !== 'chatfile') return;
    var f = e.target.files && e.target.files[0]; e.target.value = '';
    if (!f) return;
    if (f.size > MAXF) { erreur = 'Fichier trop volumineux (15 Mo maximum).'; repied(); return; }
    oublier(); att = f; attUrl = URL.createObjectURL(f); erreur = ''; repied(); apres();
  });
  /* Sur ordinateur : Entrée envoie, Maj+Entrée va à la ligne. Sur téléphone : Entrée va à la ligne. */
  document.addEventListener('keydown', function (e) {
    if (e.target.id !== 'chattxt' || e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    e.preventDefault(); M.A.chatsend();
  });
  function repied() { var p = $('wapied'); if (p) { p.innerHTML = pied(contact(box.open)); var t = $('chattxt'); if (t) grandir(t); } }

  var MAXF = 15 * 1024 * 1024;
  function attHtml(m) {
    if (!m.fid) return '';
    var t = String(m.fm || ''), fid = ' data-fid="' + esc(m.fid) + '"', id = esc(String(m.id));
    var ouvrir = '<button class="wa-f" data-a="chatfopen" data-v="' + id + '">';
    if (t.indexOf('image/') === 0) return '<button class="wa-f photo" data-a="chatfopen" data-v="' + id + '"><img' + fid + ' alt="' + esc(m.fn) + '"></button>';
    if (t.indexOf('video/') === 0) return '<video class="wa-video"' + fid + ' controls playsinline preload="metadata"></video>';
    if (t.indexOf('audio/') === 0) return '<audio class="wa-audio"' + fid + ' controls></audio>';
    var page = t === 'application/pdf' || /\.pdf$/i.test(m.fn || '') ? '<button class="wa-page" data-a="chatfopen" data-v="' + id + '" aria-label="Ouvrir le document"><span class="wa-pdfv"' + fid + '></span></button>' : '';
    return page + ouvrir + badge(m.fn) + '<span><b>' + esc(m.fn) + '</b><small>' + M.files.fz(m.fz || 0) + ' · Toucher pour voir et télécharger</small></span></button>';
  }
  /* le fichier est rangé dans msg/expéditeur/destinataire/ : la base ne le donne qu'à ces deux personnes */
  var sending = false;
  /* le vrai motif du refus, pour pouvoir le corriger */
  function cause(quoi, e) {
    var m = String(e && e.message || e);
    if (/fetch|network/i.test(m)) return quoi + ' : vérifiez la connexion Internet.';
    if (/policy|security|permission|unauthori|bucket|column|schema/i.test(m)) return quoi + ' : la base le refuse. L’administrateur doit exécuter le script 014 dans Supabase. Détail : ' + m.slice(0, 140);
    return quoi + ' : ' + m.slice(0, 160);
  }
  function send(to, text, file) {
    if (file && file.size > MAXF) return Promise.reject(new Error('Fichier trop volumineux (15 Mo maximum).'));
    var row = { sender: myId(), recipient: to, body: text }, up = Promise.resolve();
    if (file) {
      var safe = String(file.name).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9._-]+/g, '_').slice(-60) || 'fichier';
      row.fid = 'msg/' + myId() + '/' + to + '/' + M.uid('m') + '-' + safe;
      row.fn = String(file.name).replace(/[<>"`]/g, '_'); row.fm = file.type || ''; row.fz = file.size;
      M.toast('Envoi du fichier…');
      up = C.sb.storage.from('resources').upload(row.fid, file, { contentType: file.type || 'application/octet-stream' }).then(function (r) {
        if (r.error) throw new Error(cause('Fichier non envoyé', r.error));
      });
    }
    return up.then(function () { return C.sb.from('messages').insert(row); }).then(function (r) {
      if (r.error) throw new Error(cause('Message non envoyé', r.error));
      box.open = to; return load();
    });
  }
  M.A.chatfopen = function (v) {
    var m = box.list.filter(function (x) { return String(x.id) === v; })[0]; if (!m || !m.fid) return 'keep';
    C.sb.storage.from('resources').download(m.fid).then(function (r) {
      if (r.error) throw r.error;
      M.files.open({ blob: r.data, name: m.fn, type: m.fm || r.data.type || '' });
    }).catch(function () { M.toast('Fichier indisponible : vérifiez la connexion.'); });
    return 'keep';
  };
  function fail(e) { M.toast(e.message); }

  M.A.chatopen = function (v) { if (box.open !== v) { oublier(); erreur = ''; } box.open = v; enBas = true; M.closeSheet(); };
  M.A.chatback = function () { box.open = null; oublier(); erreur = ''; };
  M.A.chatnofile = function () { oublier(); repied(); return 'keep'; };
  M.A.chatnoerr = function () { erreur = ''; repied(); return 'keep'; };
  M.A.chatnew = function () {
    var l = box.contacts.filter(function (c) { return c.can_send; }).sort(function (a, b) { return a.name.localeCompare(b.name, 'fr'); });
    if (!l.length) { M.toast('Aucun destinataire disponible.'); return 'keep'; }
    M.openSheet('<h3>Nouvelle discussion</h3><input id="waqc" type="search" placeholder="Rechercher un nom ou une fonction" aria-label="Rechercher un contact"><div class="wa-contacts">' +
      l.map(function (c) { return '<button class="wa-row" data-a="chatopen" data-v="' + esc(c.id) + '" data-n="' + esc(norm(c.name + ' ' + c.label)) + '">' + M.av('', c.name, 40) + '<span class="wa-mid"><b>' + esc(c.name) + '</b><span class="wa-l2"><span>' + esc(c.label) + '</span></span></span></button>'; }).join('') + '</div>');
    return 'keep';
  };
  M.A.chatsend = function () {
    var i = $('chattxt'), t = i ? i.value.trim() : '', f = att, to = box.open;
    if ((!t && !f) || sending) return 'keep'; sending = true;
    send(to, t, f).then(function () { sending = false; delete drafts[to]; if (att === f) oublier(); erreur = ''; var j = $('chattxt'); if (j && box.open === to) j.value = ''; enBas = true; M.render(); var k = $('chattxt'); if (k && window.matchMedia('(pointer: fine)').matches) k.focus(); }).catch(function (e) { sending = false; erreur = e.message; repied(); apres(); });
    return 'keep';
  };

  /* « Question sur une note » : envoyée en privé au professeur choisi */
  M.A.qsend = function (v) {
    var t = M.val('qt'), tid = String(v).split('|')[0];
    if (!t) { M.toast('Écrivez votre question.'); return 'keep'; }
    box.acc = M.S.ui.acc;
    C.sb.rpc('message_contacts').then(function (r) {
      var c = (r.data || []).filter(function (x) { return x.teacher_id === tid && x.can_send; })[0];
      if (!c) throw new Error('Ce professeur n’a pas encore de compte.');
      return send(c.id, t).then(function () { M.closeSheet(); M.toast('Question envoyée à ' + c.name + '.'); });
    }).catch(fail);
    return 'keep';
  };

  C.sb.channel('mb-msg').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, function () { box.at = 0; if (M.S.ui && M.S.ui.view === 'msg') load(); recu(); })
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'messages' }, function () { if (M.S.ui && M.S.ui.view === 'msg') load(); }).subscribe();
})();
