// NEKO BEAT! - StageKit: stage registry and loader.
// Engine file: only the engine owner edits it (see AGENTS.md).
// A stage is one file, stages/sNNN.js, that calls StageKit.define(). It may also register its own
// rival cat, background theme and song, named with its own prefix "sNNN_". Nothing else is shared.
'use strict';
const StageKit = (() => {
  const defs = {}, cats = {}, themes = {}, songs = {}, scenes = {}, errors = {};
  const MAX = 10;   // the game has 10 stages (tools/owners.ps1 has the same number)
  const pad = n => String(n).padStart(3, '0');
  // own rhythms: { X: { base: 'S'|'R'|'L', you: [beats 0-8 over the 2 bars], rival?: [...], call?: 'TEXT!' } }
  const beatList = (a, id, w) => { if (!Array.isArray(a) || a.length > 32 || a.some((x, i) => typeof x !== 'number' || x < 0 || x >= 8 || (i && x - a[i - 1] < .25))) fail(id, `beats ${w} must be up to 32 increasing numbers 0-7.75, at least 0.25 apart`); };
  const beatsOK = (b, id) => {
    if (typeof b !== 'object') fail(id, 'beats must be an object');
    for (const [k, v] of Object.entries(b)) {
      if (!/^[A-Z]$/.test(k) || 'SRLFYN'.includes(k)) fail(id, `beats letter "${k}" must be one capital letter other than S R L F Y N`);
      if (!v || !['S', 'R', 'L'].includes(v.base)) fail(id, `beats ${k}.base must be 'S', 'R' or 'L'`);
      beatList(v.you, id, `${k}.you`); if (v.rival != null) beatList(v.rival, id, `${k}.rival`);
      if (v.call != null && !/^[A-Z0-9 !?.\-]{1,14}$/.test(v.call)) fail(id, `beats ${k}.call must be 1-14 capital letters`);
    }
  };
  // which stage file is running right now (null while the engine registers its built-ins)
  const fileId = () => { const s = document.currentScript && document.currentScript.src || ''; const m = s.match(/stages\/s(\d{3})\.js/); return m ? +m[1] : null; };
  const fail = (id, msg) => { const e = new Error(`stage ${pad(id)}: ${msg}`); errors[id] = (errors[id] || []).concat(msg); throw e; };
  const reg = (kind, map, name, def) => {
    const id = fileId();
    if (typeof name !== 'string' || !name) fail(id, `${kind} needs a name`);
    if (id != null && !name.startsWith(`s${pad(id)}_`)) fail(id, `${kind} "${name}" must start with "s${pad(id)}_"`);
    if (map[name]) fail(id, `${kind} "${name}" is already registered`);
    map[name] = def;
  };
  const text = (v, k, id) => { if (!v || typeof v.en !== 'string' || typeof v.ja !== 'string') fail(id, `${k} needs {en, ja}`); };
  const api = {
    // ---- used by stage files ----
    define(d) {
      const id = fileId() ?? d.id;
      if (!Number.isInteger(d.id) || d.id < 1 || d.id > MAX) fail(id, `id must be 1-${MAX}`);
      if (fileId() != null && d.id !== fileId()) fail(id, `id ${d.id} does not match the file name s${pad(fileId())}.js`);
      if (defs[d.id]) fail(id, 'defined twice');
      if (typeof d.name !== 'string' || !/^[A-Z0-9 !?.\-]{1,12}$/.test(d.name)) fail(id, 'name must be 1-12 capital letters / digits (shown in the logo font)');
      text(d.title, 'title', id);
      if (!(d.bpm >= 70 && d.bpm <= 180)) fail(id, 'bpm must be 70-180');
      if (d.beats != null) beatsOK(d.beats, id);
      const ok = 'SRL' + Object.keys(d.beats || {}).join('');
      if (typeof d.course !== 'string' || d.course.length < 4 || d.course.length > 60 || [...d.course].some(ch => !ok.includes(ch))) fail(id, `course must be 4-60 letters of ${[...ok].join(' / ')}`);
      if (!(d.stars >= 1 && d.stars <= 5)) fail(id, 'stars must be 1-5');
      for (const [k, map] of [['rival', cats], ['theme', themes], ['song', songs]])
        if (!map[d[k]]) fail(id, `${k} "${d[k]}" is not registered (register it before define)`);
      if (d.scene != null && !scenes[d.scene]) fail(id, `scene "${d.scene}" is not registered (register it before define)`);
      defs[d.id] = Object.freeze({ ...d });
    },
    cat(name, def) { reg('cat', cats, name, def); },
    theme(name, def) { reg('theme', themes, name, def); },
    song(name, def) { reg('song', songs, name, def); },
    // scene = what is drawn instead of the river and the boat: { draw(c, L, S, T, tv, kit), bg?(c, L, S, T, turn), calls?: {S, R, L, F}, part?(c, p, a, u), speed? }
    scene(name, def) { if (!def || typeof def.draw !== 'function') fail(fileId(), `scene "${name}" needs draw()`); reg('scene', scenes, name, def); },
    // ---- used by the engine ----
    get: id => defs[id] || null,
    ids: () => Object.keys(defs).map(Number).sort((a, b) => a - b),
    catOf: name => cats[name] || null,
    themeOf: name => themes[name] || null,
    songOf: name => songs[name] || null,
    sceneOf: name => scenes[name] || null,
    errors, MAX,
    // load stages/sNNN.js with a script tag (works from file://, itch.io and Pages alike)
    load(id) {
      if (defs[id]) return Promise.resolve(defs[id]);
      return new Promise(res => {
        const s = document.createElement('script'), h = window.NB_STAGES && window.NB_STAGES[id];
        s.src = `stages/s${pad(id)}.js` + (h ? '?v=' + h : '');
        s.onload = () => res(defs[id] || null);
        s.onerror = () => res(null);
        document.head.appendChild(s);
      });
    },
    // every stage in stages/list.js (generated by the server / build); without it, try 2, 3, ... until one is missing
    async loadAll() {
      const list = await new Promise(res => {
        if (window.NB_STAGES) return res(window.NB_STAGES);
        const s = document.createElement('script'); s.src = 'stages/list.js';
        s.onload = () => res(window.NB_STAGES || null); s.onerror = () => res(null); document.head.appendChild(s);
      });
      if (list) { for (const id of Object.keys(list).map(Number).sort((a, b) => a - b)) await api.load(id); }
      else { for (let id = 2; id <= MAX; id++) await api.load(id); }
      return api.ids();
    },
  };
  // built-ins of the engine (stage 1 uses these; any stage may use them by name)
  for (const k of ['mike', 'kuro', 'shiro']) cats[k] = CAT[k];
  themes.river = RIVER; songs.boat = BOAT;
  return api;
})();
