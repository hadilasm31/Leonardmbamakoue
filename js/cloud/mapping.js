/* Correspondance entre l'état de l'application (objet S) et les tables Supabase.
   Fonctionne dans le navigateur (window.CloudMapping) et dans Node (require). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CloudMapping = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* Clé primaire de chaque table (pour "upsert") et ordre d'écriture (clés étrangères) */
  // « settings » avant « grades » : au passage d'année, la base doit connaître la nouvelle année avant la remise à zéro des notes
  var TABLES = ['classes', 'teachers', 'students', 'settings', 'grades', 'absences', 'records', 'photos', 'audit_log'];
  var CONFLICT = {
    classes: 'id', teachers: 'id', students: 'idx', grades: 'student_idx,subject,trimester',
    absences: 'id', settings: 'key', records: 'collection,id', photos: 'key', audit_log: 'id'
  };
  var APPEND_ONLY = { audit_log: true };

  /* Collections stockées dans la table "records" */
  var ARRAYS = ['homework', 'ann', 'events', 'res', 'fees', 'news', 'lost', 'disc', 'evals', 'dem', 'rempl', 'notifs', 'cdt', 'insc', 'sub'];
  var MAPS = ['apr', 'appels', 'vreg', 'cond', 'nx'];

  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
  function h64(s) { return hash(s) + '.' + hash('~' + s); }
  function canon(v) {
    return JSON.stringify(v, function (k, x) {
      if (x && typeof x === 'object' && !Array.isArray(x)) { var o = {}; Object.keys(x).sort().forEach(function (q) { o[q] = x[q]; }); return o; }
      return x;
    });
  }
  function num(v) { var n = parseInt(v, 10); return isNaN(n) ? null : n; }
  function audOf(S, to) {
    var a = [];
    (S.accounts || []).forEach(function (acc) {
      if (to.pos && acc.r === 'staff' && to.pos.indexOf(acc.pos) > -1) a.push(acc.u);
      if (to.tid && acc.r === 'prof' && acc.tid === to.tid) a.push(acc.u);
    });
    return a;
  }

  /* ------------------------------------------------------------------
     S -> lignes : { table: { idDeLigne: ligne } }
     ------------------------------------------------------------------ */
  function encode(S) {
    var out = {}; TABLES.forEach(function (t) { out[t] = {}; });
    var anon = S._anon || {};

    (S.classes || []).forEach(function (c, pos) {
      out.classes[c.id] = { id: c.id, name: c.n, short: c.b || null, color: c.c || null, position: pos };
      if (c.lv) out.classes[c.id].level = c.lv;
    });
    (S.teach || []).forEach(function (t) {
      out.teachers[t.id] = { id: t.id, name: t.n, subject: t.s, classes: (t.cl || []).slice(), data: { sl: t.sl || [] } };
      ['aff', 'mat', 'off', 'why'].forEach(function (k) { if (t[k] !== undefined) out.teachers[t.id].data[k] = t[k]; });
    });
    (S.stud || []).forEach(function (n, i) {
      if (!n || anon[i]) return;
      out.students[i] = { idx: i, name: n, class_id: (S.cl && S.cl[i]) || null, info: (S.info && S.info[i]) || {}, arch: null };
    });
    Object.keys(S.grades || {}).forEach(function (i) {
      if (anon[i]) return;
      var g = S.grades[i];
      Object.keys(g).forEach(function (sj) {
        [1, 2, 3].forEach(function (t) {
          var e = g[sj]['t' + t];
          if (e && e.length) out.grades[i + '|' + sj + '|' + t] = { student_idx: +i, subject: sj, trimester: t, entries: e };
        });
      });
    });
    var KNOWN = { id: 1, sid: 1, date: 1, s: 1, kind: 1, min: 1, status: 1, motif: 1, att: 1, dec: 1, ak: 1 };
    (S.absences || []).forEach(function (a) {
      if (anon[a.sid]) return;
      var extra = {}; Object.keys(a).forEach(function (k) { if (!KNOWN[k]) extra[k] = a[k]; });
      out.absences[a.id] = {
        id: a.id, student_idx: a.sid, date: a.date, subject: a.s || null, kind: a.kind, minutes: a.min || 0,
        status: a.status || 'Non justifiée', motif: a.motif || '', att: a.att || null, dec: a.dec || null,
        appel_key: a.ak || null, extra: extra
      };
    });

    function setting(k, v, scope) { if (v === undefined || v === null) return; out.settings[k] = { key: k, value: v, read_scope: scope || 'all' }; }
    setting('year', S.year); setting('seuil', S.seuil); setting('dif', S.dif); setting('periods', S.periods);
    setting('rooms', S.rooms); setting('subjects', S.subj); setting('clo', S.clo); setting('sig', S.sig);
    setting('alr', S.alr, 'staff'); setting('cfk', S.cfk, 'staff');
    Object.keys(S.arch || {}).forEach(function (y) { if (S.arch[y] && S.arch[y].rows) setting('arch:' + y, S.arch[y], 'staff'); });
    function emptyCfg(f) { return !f || (!Object.keys(f.sj || {}).length && (f.cond == null || f.cond === 1) && (!f.cm || f.cm === 'auto') && !f.pp); }
    function emptyEdt(e) { return !e || e.every(function (d) { return !d || !d.length; }); }
    Object.keys(S.cfg || {}).forEach(function (c) { if (!emptyCfg(S.cfg[c])) setting('cfg:' + c, S.cfg[c]); });
    Object.keys(S.edt || {}).forEach(function (c) { if (!emptyEdt(S.edt[c])) setting('edt:' + c, S.edt[c]); });

    function rec(collection, id, scope, extra, data) {

      if (collection === 'homework') { data = Object.assign({}, data); delete data.done; } // « fait » : table homework_done
      var r = { collection: collection, id: String(id), scope: scope.scope, class_id: scope.class_id || null,
                student_idx: scope.student_idx == null ? null : scope.student_idx, audience: scope.audience || [], data: data };
      out.records[collection + '|' + r.id] = r; return r;
    }
    var SC = {
      homework: function (r) { return r.c ? { scope: 'class', class_id: r.c } : { scope: 'all' }; },
      ann: function () { return { scope: 'all' }; }, events: function () { return { scope: 'all' }; },
      news: function () { return { scope: 'all' }; }, lost: function () { return { scope: 'all' }; },
      rempl: function () { return { scope: 'all' }; },
      evals: function (r) { return { scope: 'class', class_id: r.c }; },
      res: function (r) { return { scope: 'class', class_id: r.c }; },
      fees: function (r) { return r.sid == null ? { scope: 'staff' } : { scope: 'student', student_idx: r.sid }; },
      disc: function (r) { return { scope: 'student', student_idx: r.sid }; },
      dem: function (r) { return { scope: 'audience', student_idx: r.sid, audience: audOf(S, r.to || {}) }; },
      notifs: function (r) { return { scope: 'audience', audience: r.to === '*' ? ['*'] : (r.to || []).slice() }; },
      cdt: function (r) { return { scope: 'class', class_id: r.c }; },
      insc: function () { return { scope: 'staff' }; },
      sub: function (r) { return { scope: 'student', student_idx: r.sid }; }
    };
    ARRAYS.forEach(function (k) {
      (S[k] || []).forEach(function (r) {
        var id = k === 'notifs' ? r.i : r.id;
        if (id === undefined || id === null) return;
        if (k === 'disc' && anon[r.sid]) return;
        rec(k, id, SC[k](r), null, r);
      });
    });
    var MS = {
      apr: function (k, v) { return [{ scope: 'student', student_idx: num(k) }, { v: v }]; },
      appels: function (k, v) { return [{ scope: 'class', class_id: String(k).split('|')[0] }, v]; },
      vreg: function (k, v) { return [{ scope: 'all' }, v]; },
      cond: function (k, v) { return num(k) === null ? [{ scope: 'staff' }, { v: v }] : [{ scope: 'student', student_idx: num(k) }, { v: v }]; },
      nx: function (k, v) { return num(k) === null ? [{ scope: 'staff' }, { v: v }] : [{ scope: 'student', student_idx: num(k) }, { v: v }]; }
    };
    MAPS.forEach(function (k) {
      Object.keys(S[k] || {}).forEach(function (key) { if ((k === 'apr' || k === 'cond' || k === 'nx') && anon[num(key)]) return; var p = MS[k](key, S[k][key]); rec(k, key, p[0], null, p[1]); });
    });
    Object.keys(S.threads || {}).forEach(function (key) {
      (S.threads[key] || []).forEach(function (t) {
        var m = key.match(/^(eleve|parent)_(\d+)$/), m2 = key.match(/^prof_(.+)$/), sc;
        if (m) sc = { scope: 'student', student_idx: +m[2] };
        else if (m2) sc = { scope: 'audience', audience: audOf(S, { tid: m2[1] }) };
        else sc = { scope: 'staff' };
        rec('threads', key + '/' + t.id, sc, null, { key: key, t: t });
      });
    });
    Object.keys(S.ph || {}).forEach(function (k) {
      var m = k.match(/^s:(\d+)$/);
      out.photos[k] = { key: k, data: S.ph[k], student_idx: m ? +m[1] : null };
    });
    (S.log || []).forEach(function (l) {
      var id = l.ts + '-' + hash((l.w || '') + '|' + (l.c || '') + '|' + (l.t || ''));
      out.audit_log[id] = { id: id, ts: new Date(l.ts).toISOString(), actor_name: l.w || null, actor_role: l.r || null, category: l.c || null, class_id: l.cl || null, detail: l.t || '' };
    });
    return out;
  }

  /* ------------------------------------------------------------------
     lignes -> S : R = { classes:[], teachers:[], students:[], roster:[], grades:[],
       anonGrades:[], absences:[], anonAbs:[], settings:[], records:[], photos:[],
       audit_log:[], profiles:[] }.  "base" est un état vide : il est complété.
     ------------------------------------------------------------------ */
  var SORT = {
    notifs: function (a, b) { return (b.ts || 0) - (a.ts || 0); },
    dem: function (a, b) { return (b.ts || 0) - (a.ts || 0); },
    rempl: function (a, b) { return String(a.date).localeCompare(String(b.date)); },
    evals: function (a, b) { return String(a.d).localeCompare(String(b.d)); },
    events: function (a, b) { return String(a.d).localeCompare(String(b.d)); },
    homework: function (a, b) { return String(a.d).localeCompare(String(b.d)); },
    fees: function (a, b) { return String(a.due).localeCompare(String(b.due)); },
    news: function (a, b) { return String(b.d || '').localeCompare(String(a.d || '')); },
    ann: function (a, b) { return String(b.d || '').localeCompare(String(a.d || '')); },
    lost: function (a, b) { return String(b.d || '').localeCompare(String(a.d || '')); },
    disc: function (a, b) { return String(b.d || '').localeCompare(String(a.d || '')); },
    res: function (a, b) { return String(b.dt || '').localeCompare(String(a.dt || '')); }
  };
  function lastTs(t) { return t.m && t.m.length ? String(t.m[t.m.length - 1].ts) : ''; }
  function absFrom(r) {
    var a = { id: r.id, sid: r.student_idx, date: String(r.date).slice(0, 10), s: r.subject || '', kind: r.kind, status: r.status, motif: r.motif || '' };
    if (r.kind === 'Retard' || r.minutes) a.min = r.minutes || 0;
    if (r.att) a.att = r.att; if (r.dec) a.dec = r.dec; if (r.appel_key) a.ak = r.appel_key;
    var ex = r.extra || {}; Object.keys(ex).forEach(function (k) { a[k] = ex[k]; });
    return a;
  }

  /* Neutralise tout ce qui pourrait être interprété comme du code dans une page (données venant du serveur). */
  function cleanStr(s) {
    if (/^\s*(javascript|vbscript):/i.test(s) || /^\s*data:(text\/html|image\/svg|application\/xhtml)/i.test(s)) return '';
    return s.replace(/</g, '\u2039').replace(/>/g, '\u203a').replace(/"/g, '\u201d').replace(/`/g, '\u2019');
  }
  function clean(v) {
    if (typeof v === 'string') return cleanStr(v);
    if (Array.isArray(v)) return v.map(clean);
    if (v && typeof v === 'object') { var o = {}; Object.keys(v).forEach(function (k) { if (k !== '__proto__') o[cleanStr(k)] = clean(v[k]); }); return o; }
    return v;
  }

  function decode(R, base) {
    R = clean(R);
    var S = base, i;
    S.classes = (R.classes || []).slice().sort(function (a, b) { return (a.position || 0) - (b.position || 0); })
      .map(function (c) { var o = { id: c.id, n: c.name, b: c.short || '', c: c.color || '#0f6b43' }; if (c.level) o.lv = c.level; return o; });
    S.teach = (R.teachers || []).map(function (t) { return { id: t.id, n: t.name, s: t.subject, cl: (t.classes || []).slice(), sl: (t.data && t.data.sl) || [] }; });
    S.teach.forEach(function (o, i) { var d = R.teachers[i].data || {}; ['aff', 'mat', 'off', 'why'].forEach(function (k) { if (d[k] !== undefined) o[k] = d[k]; }); });

    S.subj = [];
    (R.settings || []).forEach(function (r) { if (r.key === 'subjects' && Array.isArray(r.value)) S.subj = r.value; });
    var stud = [], cl = [], info = {}, arch = {}, anon = {}, max = -1, first = S.classes[0] ? S.classes[0].id : '';
    (R.students || []).forEach(function (r) {
      stud[r.idx] = r.name; cl[r.idx] = r.class_id; info[r.idx] = r.info || {}; if (r.idx > max) max = r.idx;
    });
    (R.roster || []).forEach(function (r) {
      if (stud[r.idx] !== undefined) return;
      stud[r.idx] = 'Élève'; cl[r.idx] = r.class_id; info[r.idx] = { sex: r.sex || 'M', out: !!r.is_out }; anon[r.idx] = 1; if (r.idx > max) max = r.idx;
    });
    for (i = 0; i <= max; i++) if (stud[i] === undefined) { stud[i] = '(indisponible)'; cl[i] = first; info[i] = { out: true, sex: 'M' }; anon[i] = 1; }
    S.stud = stud; S.cl = cl; S.info = info; S.arch = arch; S._anon = anon;

    var g = {};
    for (i = 0; i <= max; i++) { g[i] = {}; (S.subj || []).forEach(function (s) { g[i][s.id] = { t1: [], t2: [], t3: [] }; }); }
    (R.grades || []).concat(R.anonGrades || []).forEach(function (r) {
      if (!g[r.student_idx]) return;
      var o = g[r.student_idx][r.subject] || (g[r.student_idx][r.subject] = { t1: [], t2: [], t3: [] });
      o['t' + r.trimester] = r.entries || [];
    });
    S.grades = g;

    var seen = {}; S.absences = [];
    (R.absences || []).concat(R.anonAbs || []).forEach(function (r) { if (seen[r.id]) return; seen[r.id] = 1; S.absences.push(absFrom(r)); });
    S.absences.sort(function (a, b) { return String(a.date).localeCompare(String(b.date)) || String(a.id).localeCompare(String(b.id)); });

    S.cfg = {}; S.edt = {};
    S.classes.forEach(function (c) { S.cfg[c.id] = { sj: {}, cond: 1, cm: 'auto', pp: '' }; S.edt[c.id] = [[], [], [], [], [], []]; });
    (R.settings || []).forEach(function (r) {
      var k = r.key, v = r.value;
      if (k.indexOf('cfg:') === 0) S.cfg[k.slice(4)] = v;
      else if (k.indexOf('arch:') === 0) S.arch[k.slice(5)] = v;
      else if (k.indexOf('edt:') === 0) S.edt[k.slice(4)] = v;
      else if (['year', 'seuil', 'dif', 'periods', 'rooms', 'clo', 'sig', 'alr', 'cfk'].indexOf(k) > -1) S[k] = v;
    });
    if (!S.clo) S.clo = {}; if (!S.sig) S.sig = {}; if (!S.alr) S.alr = {}; if (!S.cfk) S.cfk = {};

    var by = {}; (R.records || []).forEach(function (r) { (by[r.collection] = by[r.collection] || []).push(r); });
    ARRAYS.forEach(function (k) {
      var L = (by[k] || []).map(function (r) { return r.data; });
      if (SORT[k]) L.sort(SORT[k]);
      S[k] = L;
    });
    MAPS.forEach(function (k) {
      var o = {}; (by[k] || []).forEach(function (r) { o[r.id] = (k === 'apr' || k === 'cond' || k === 'nx') ? r.data.v : r.data; }); S[k] = o;
    });
    (R.anonConduct || []).forEach(function (r) {
      if (r.kind === 'disc') { if (!S.disc.some(function (d) { return d.id === r.id; })) S.disc.push({ id: r.id, sid: r.student_idx, d: r.d, g: r.g || 1, t: '' }); }
      else if (r.kind === 'cond' && S.cond[r.id] === undefined) S.cond[r.id] = r.v;
    });
    var th = { admin: [] };
    (by.threads || []).forEach(function (r) { var d = r.data; (th[d.key] = th[d.key] || []).push(d.t); });
    Object.keys(th).forEach(function (k) { th[k].sort(function (a, b) { return lastTs(b).localeCompare(lastTs(a)); }); });
    S.threads = th;

    S.ph = {}; (R.photos || []).forEach(function (r) { S.ph[r.key] = r.data; });
    S.log = (R.audit_log || []).map(function (r) { return { ts: Date.parse(r.ts), w: r.actor_name || '', r: r.actor_role || '', c: r.category || '', t: r.detail || '', cl: r.class_id || '' }; })
      .sort(function (a, b) { return b.ts - a.ts; });

    S.accounts = (R.profiles || []).map(function (p) {
      var a = { u: p.username, n: p.full_name, r: p.role, off: !!p.disabled };
      if (p.pos) a.pos = p.pos; if (p.teacher_id) a.tid = p.teacher_id;
      if (p.student_idx !== null && p.student_idx !== undefined) a.sid = p.student_idx;
      if (p.kids && p.kids.length) a.kids = p.kids.slice();
      return a;
    });
    var done = {}; (R.done || []).forEach(function (d) { done[d.hw_id] = 1; });
    (S.homework || []).forEach(function (h) { h.done = !!done[h.id]; });
    return S;
  }

  /* Instantané d'un encodage : texte canonique de chaque ligne (jamais de référence vers S) */
  function keyOf(table, row) { return CONFLICT[table].split(',').map(function (k) { return row[k]; }); }
  function snap(enc) {
    var o = {};
    TABLES.forEach(function (t) { o[t] = {}; Object.keys(enc[t] || {}).forEach(function (id) { o[t][id] = { c: h64(canon(enc[t][id])), k: keyOf(t, enc[t][id]) }; }); });
    return o;
  }
  /* Lignes à écrire (up) et clés à supprimer (del) pour passer de l'instantané à l'encodage actuel */
  function diff(prevSnap, next) {
    var res = {};
    TABLES.forEach(function (t) {
      var up = [], del = [], p = prevSnap[t] || {}, n = next[t] || {};
      Object.keys(n).forEach(function (id) { if (!p[id] || p[id].c !== h64(canon(n[id]))) up.push(n[id]); });
      if (!APPEND_ONLY[t]) Object.keys(p).forEach(function (id) { if (!n[id]) del.push(p[id].k); });
      // le registre des documents est écrit uniquement par la base (fonction issue_document)
      if (t === 'records') { up = up.filter(function (r) { return r.collection !== 'vreg'; }); del = del.filter(function (k) { return k[0] !== 'vreg'; }); }
      if (up.length || del.length) res[t] = { up: up, del: del };
    });
    return res;
  }

  return { TABLES: TABLES, CONFLICT: CONFLICT, ARRAYS: ARRAYS, MAPS: MAPS, encode: encode, decode: decode, snap: snap, diff: diff, clean: clean, keyOf: keyOf, canon: canon };
});
