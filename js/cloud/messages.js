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
        cur.loading = false; cur.ready = true; cur.at = Date.now();
        var a = document.activeElement;
        if (cur === box && M.S.ui && M.S.ui.view === 'msg' && !(a && a.id === 'chattxt' && a.value)) M.render();
      });
  }
  function other(m) { return m.sender === myId() ? m.recipient : m.sender; }
  function contact(id) { return box.contacts.filter(function (c) { return c.id === id; })[0] || { id: id, name: 'Compte', label: '', can_send: false }; }
  function when(ts) { var d = new Date(ts); return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) + ' ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); }

  M.views.chat = function () {
    if (box.acc !== M.S.ui.acc) box = fresh(M.S.ui.acc);
    if (!box.ready || Date.now() - box.at > 8000) setTimeout(load, 0);
    if (!box.ready) return '<div class="card muted small">Chargement des messages…</div>';
    var err = box.error ? '<div class="card small">' + esc(box.error) + '</div>' : '';
    if (box.open) {
      var c = contact(box.open), msgs = box.list.filter(function (m) { return other(m) === box.open; });
      return err + '<button class="btn ghost sm" data-a="chatback">‹ Toutes les conversations</button>' +
        '<div class="card stack" style="min-height:220px"><div class="b">' + esc(c.name) + ' <span class="small muted">' + esc(c.label) + '</span></div>' +
        msgs.map(function (m) { return '<div class="bubble' + (m.sender === myId() ? ' me' : '') + '" style="white-space:pre-wrap">' + esc(m.body) + '<div class="xs" style="opacity:.7;margin-top:3px">' + when(m.created_at) + '</div></div>'; }).join('') + '</div>' +
        (c.can_send ? '<div class="row"><input id="chattxt" maxlength="4000" placeholder="Écrire un message" aria-label="Message"><button class="btn" data-a="chatsend">Envoyer</button></div>' : '<p class="small muted">Vous ne pouvez plus écrire à ce compte.</p>');
    }
    var last = {}; box.list.forEach(function (m) { last[other(m)] = m; });
    var ids = Object.keys(last).sort(function (a, b) { return last[b].id - last[a].id; });
    return err + '<button class="btn block" data-a="chatnew">Nouveau message</button><div class="card list">' +
      (ids.length ? ids.map(function (id) {
        var c = contact(id), m = last[id];
        return '<button class="item" style="background:none;border:0;border-bottom:1px solid var(--line);text-align:left;width:100%" data-a="chatopen" data-v="' + esc(id) + '"><div class="grow" style="flex:1;min-width:0"><div class="b">' + esc(c.name) + '</div><div class="small muted" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(m.body) + '</div></div><span class="xs muted">' + when(m.created_at) + '</span></button>';
      }).join('') : '<p class="muted small">Aucune conversation.</p>') + '</div>';
  };

  function send(to, text) {
    return C.sb.from('messages').insert({ sender: myId(), recipient: to, body: text }).then(function (r) {
      if (r.error) throw new Error('Message non envoyé : vérifiez la connexion.');
      box.open = to; return load();
    });
  }
  function fail(e) { M.toast(e.message); }

  M.A.chatopen = function (v) { box.open = v; };
  M.A.chatback = function () { box.open = null; };
  M.A.chatnew = function () {
    var l = box.contacts.filter(function (c) { return c.can_send; });
    if (!l.length) { M.toast('Aucun destinataire disponible.'); return 'keep'; }
    M.openSheet('<h3>Nouveau message</h3><label for="chatto">Destinataire</label><select id="chatto">' +
      l.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.name) + ' · ' + esc(c.label) + '</option>'; }).join('') +
      '</select><label for="chatnt">Message</label><textarea id="chatnt" rows="4" maxlength="4000"></textarea><button class="btn block" style="margin-top:12px" data-a="chatnewsend">Envoyer</button>');
    return 'keep';
  };
  M.A.chatnewsend = function () {
    var to = M.val('chatto'), t = ($('chatnt').value || '').trim();
    if (!t) { M.toast('Écrivez un message.'); return 'keep'; }
    send(to, t).then(function () { M.closeSheet(); M.toast('Message envoyé.'); }).catch(fail);
    return 'keep';
  };
  M.A.chatsend = function () {
    var i = $('chattxt'), t = i && i.value.trim();
    if (!t) return 'keep';
    send(box.open, t).then(function () { var j = $('chattxt'); if (j) j.value = ''; M.render(); }).catch(fail);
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

  C.sb.channel('mb-msg').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, function () { box.at = 0; if (M.S.ui && M.S.ui.view === 'msg') load(); }).subscribe();
})();
