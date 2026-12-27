/* Fichiers des professeurs dans Supabase Storage (bucket privé "resources").
   Chaque fichier est rangé dans le dossier de sa classe : 1d/1d.f8k2m1x */
(function () {
  'use strict';
  var M = window.MC;
  if (!window.MB_CLOUD || !M || !window.Cloud) return;
  var bucket = function () { return window.Cloud.sb.storage.from('resources'); };
  function path(id) { return id.split('.')[0] + '/' + id; }
  M.fidPrefix = function () { return String((M.S.ui && M.S.ui.cls) || 'x').replace(/[^a-z0-9_-]/gi, '') + '.'; };
  M.fileStore = {
    put: function (id, f) {
      return bucket().upload(path(id), f, { upsert: true, contentType: f.type || 'application/octet-stream' })
        .then(function (r) { if (r.error) throw r.error; });
    },
    get: function (id) {
      return bucket().download(path(id)).then(function (r) {
        if (r.error) throw r.error;
        var all = M.S.res.slice();
        [].concat(M.S.news, M.S.ann, M.S.events, M.S.homework || []).forEach(function (x) { all = all.concat(x.att || []); });
        var it = all.filter(function (x) { return x.fid === id; })[0] || {};
        return { id: id, blob: r.data, name: it.fn || id, type: it.fm || r.data.type || '' };
      });
    },
    del: function (id) { return bucket().remove([path(id)]).catch(function () {}); }
  };
})();
