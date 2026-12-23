/* Écran de chargement du logo (voir css/loader.css).
   window.MBLoader.show('Message')  : affiche tout de suite
   window.MBLoader.hide()           : le masque (en fondu, après un temps minimum pour que l'animation reste agréable)
   window.MBLoader.wrap(promesse, 'Message', {delay:200}) : l'affiche seulement si l'opération dure plus de `delay` ms */
(function () {
  'use strict';
  var el = null, shownAt = 0, hideT = null, depth = 0, MIN = 700;

  function ensure() {
    el = document.getElementById('mbload');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'mbload'; el.className = 'mbload'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); el.hidden = true;
    el.innerHTML = '<div class="mbload-logo" aria-hidden="true"></div><p class="mbload-msg"></p><div class="mbload-bar" aria-hidden="true"></div>';
    (document.body || document.documentElement).appendChild(el);
    return el;
  }
  function msg(t) { var m = ensure().querySelector('.mbload-msg'); if (m) m.textContent = t || 'Chargement…'; }

  function show(text) {
    ensure(); clearTimeout(hideT); depth++;
    msg(text); el.classList.remove('out'); el.hidden = false;
    if (depth === 1 && !shownAt) shownAt = Date.now();
  }
  function hide(force) {
    if (!el) ensure();
    if (!force && depth > 0) depth--;
    if (depth > 0 && !force) return;
    depth = 0;
    var wait = Math.max(0, MIN - (Date.now() - shownAt));
    clearTimeout(hideT);
    hideT = setTimeout(function () {
      el.classList.add('out');
      setTimeout(function () { if (!depth) { el.hidden = true; shownAt = 0; } }, 380);
    }, wait);
  }
  function wrap(p, text, o) {
    var delay = (o && o.delay != null) ? o.delay : 200, on = false, t = setTimeout(function () { on = true; show(text); }, delay);
    function end() { clearTimeout(t); if (on) hide(); }
    return Promise.resolve(p).then(function (v) { end(); return v; }, function (e) { end(); throw e; });
  }

  window.MBLoader = { show: show, hide: hide, wrap: wrap };

  /* Au démarrage : le fichier index.html contient déjà #mbload visible (pas d'écran blanc avant le JS). */
  var boot = document.getElementById('mbload');
  if (boot) { el = boot; shownAt = Date.now(); depth = 1; }
  /* Mode démonstration (sans Supabase) : on masque dès que la page est chargée.
     Mode cloud : js/cloud/client.js masque quand la session et les données sont prêtes. */
  if (!window.MB_CLOUD) window.addEventListener('load', function () { hide(); });
  /* Garde-fou : jamais plus de 20 s */
  setTimeout(function () { if (depth) hide(true); }, 20000);
})();
