/* Actualités, annonces et agenda : date de l'événement, retrait automatique, images et documents. */
(function () {
  'use strict';
  var M = window.MC; if (!M || !M.files) return;
  var esc = M.esc, MAXF = 5, MAXO = 15 * 1024 * 1024, urls = {}, ready = {};
  var ACCEPT = 'image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.odt,.txt';
  function $(id) { return document.getElementById(id); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function fr(d) { return new Date(d + 'T12:00:00').toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }); }
  function isImg(a) { return /^image\/(?!svg)/.test(a.fm || '') || /\.(png|jpe?g|gif|webp)$/i.test(a.fn || ''); }

  var P = M.pub = {
    live: function (x) { return !x.exp || x.exp >= today(); },

    /* champs communs des formulaires ; "p" est le préfixe des identifiants */
    fields: function (p, noEventDate) {
      return (noEventDate ? '' : '<label for="' + p + '_ev">Date de l’événement (facultatif, affichée)</label><input id="' + p + '_ev" type="date">') +
        '<label for="' + p + '_exp">Retirer automatiquement après le (facultatif, non affichée)</label><input id="' + p + '_exp" type="date" min="' + today() + '">' +
        '<label for="' + p + '_f">Images et documents (facultatif, ' + MAXF + ' fichiers de 15 Mo maximum)</label><input id="' + p + '_f" type="file" multiple accept="' + ACCEPT + '">';
    },

    /* Lit les champs. Avec des fichiers : les envoie d'abord, puis réappuie sur le bouton ; renvoie alors null. */
    take: function (p, act) {
      var ev = ($(p + '_ev') || {}).value || '', exp = ($(p + '_exp') || {}).value || '';
      var input = $(p + '_f'), files = input && input.files ? [].slice.call(input.files) : [];
      if (exp && exp < today()) { M.toast('La date de retrait est déjà passée.'); return null; }
      var out = { att: [] }; if (ev) out.ev = ev; if (exp) out.exp = exp;
      if (ready[act]) { out.att = ready[act]; delete ready[act]; return out; }
      if (!files.length) return out;
      if (files.length > MAXF) { M.toast(MAXF + ' fichiers maximum.'); return null; }
      if (files.some(function (f) { return f.size > MAXO; })) { M.toast('Fichier trop volumineux (15 Mo maximum).'); return null; }
      var btn = document.querySelector('[data-a="' + act + '"]');
      if (!btn || btn.disabled) return null;
      btn.disabled = true; M.toast('Envoi des fichiers…');
      var att = files.map(function (f) { return { fid: 'pub.' + M.uid('p'), fn: f.name.replace(/[<>"`]/g, '_'), fm: f.type || '', fz: f.size }; });
      Promise.all(att.map(function (a, i) { return M.files.put(a.fid, files[i]); })).then(function () {
        btn.disabled = false;
        if (!btn.isConnected) { M.toast('L’écran a changé : recommencez la publication.'); return; }
        ready[act] = att; btn.click();
      }).catch(function () { btn.disabled = false; M.toast('Envoi impossible : vérifiez la connexion, puis réessayez.'); });
      return null;
    },

    when: function (x) { return x.ev ? '<div class="small b" style="margin-top:6px">Date de l’événement : ' + esc(fr(x.ev)) + '</div>' : ''; },

    /* images (cliquables) puis documents (cliquables) */
    media: function (x) {
      var h = '';
      if (x.img) h += '<button class="pubimg" data-a="pubold" data-v="' + esc(x.id) + '" aria-label="Voir l’image en entier"><img src="' + esc(x.img) + '" alt=""></button>';
      (x.att || []).forEach(function (a) {
        h += isImg(a)
          ? '<button class="pubimg" data-a="fview" data-v="' + esc(a.fid) + '" aria-label="Voir l’image ' + esc(a.fn) + ' en entier"><img data-fid="' + esc(a.fid) + '" alt="' + esc(a.fn) + '"></button>'
          : '<button class="btn ghost sm" style="margin-top:8px;max-width:100%;overflow-wrap:anywhere;color:var(--fg)" data-a="fview" data-v="' + esc(a.fid) + '">Ouvrir : ' + esc(a.fn) + ' · ' + M.files.fz(a.fz || 0) + '</button> ';
      });
      return h;
    },

    drop: function (x) { (x && x.att || []).forEach(function (a) { M.files.remove(a.fid); }); }
  };

  document.addEventListener('change', function (e) {
    if (e.target.id === 'wk' && $('wkobox')) $('wkobox').hidden = e.target.value !== 'Autre actualité';
  });

  M.A.pubold = function (id) {
    var n = M.S.news.filter(function (x) { return x.id === id; })[0];
    if (n && n.img) fetch(n.img).then(function (r) { return r.blob(); }).then(function (b) { M.files.open({ blob: b, name: 'image', type: b.type }); });
    return 'keep';
  };

  /* charge les vignettes des images après chaque affichage */
  function fill() {
    [].forEach.call(document.querySelectorAll('img[data-fid]:not([src])'), function (img) {
      var id = img.getAttribute('data-fid');
      urls[id] = urls[id] || M.files.get(id).then(function (r) { if (!r) throw 0; return URL.createObjectURL(r.blob); });
      urls[id].then(function (u) { img.src = u; }, function () { delete urls[id]; });
    });
  }
  new MutationObserver(fill).observe(document.body, { childList: true, subtree: true });
  var st = document.createElement('style');
  st.textContent = '.pubimg{display:block;width:100%;padding:0;margin-top:8px;border:0;background:none;cursor:zoom-in}.pubimg img{display:block;width:100%;max-height:320px;object-fit:cover;border-radius:10px;min-height:80px;background:var(--line)}';
  document.head.appendChild(st);
  // l'écran a pu s'afficher avant le chargement de ce module
  setTimeout(function () { if (M.S && M.S.ui && M.S.ui.role) M.render(); }, 0);
})();
