/* Garde-fous du mode cloud : les actions qui remplaceraient toute la base par un état local sont désactivées. */
(function () {
  'use strict';
  var M = window.MC;
  if (!window.MB_CLOUD || !M) return;
  ['reset', 'bkok', 'demoload'].forEach(function (n) {
    M.A[n] = function () { M.toast('Action désactivée avec Supabase : utilisez les sauvegardes de la base (scripts/backup.mjs).'); return 'keep'; };
  });
})();
