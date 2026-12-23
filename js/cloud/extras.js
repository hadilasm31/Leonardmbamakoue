/* « Devoir fait » : enregistré pour chaque élève (table homework_done). */
(function () {
  'use strict';
  var M = window.MC;
  if (!window.MB_CLOUD || !M || !window.Cloud) return;
  var C = window.Cloud;
  M.A.hw = function (id) {
    if (M.S.ui.role !== 'eleve') return 'keep';
    var x = M.S.homework.filter(function (h) { return h.id === id; })[0];
    if (!x) return 'keep';
    var done = !x.done, p = C.profile();
    var q = done ? C.sb.from('homework_done').upsert({ user_id: p.id, hw_id: id }, { onConflict: 'user_id,hw_id' })
                 : C.sb.from('homework_done').delete().eq('user_id', p.id).eq('hw_id', id);
    q.then(function (r) {
      if (r.error) throw r.error;
      var y = M.S.homework.filter(function (h) { return h.id === id; })[0];
      if (y) y.done = done;
      M.render(); M.save();
    }).catch(function () { M.toast('Non enregistré : vérifiez la connexion.'); });
    return 'keep';
  };
})();
