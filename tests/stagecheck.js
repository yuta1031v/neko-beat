// Stage check: loads stages/sNNN.js in the real game and plays it headless. Run it with tools/stagecheck.ps1 -Stage N.
// ERROR = the PR must not be merged. warn = allowed, but say in the PR why it is intended.
'use strict';
(async () => {
  const N = window.NB, K = N.StageKit, id = +new URLSearchParams(location.search).get('stagecheck');
  const pad = n => String(n).padStart(3, '0'), err = [], warn = [], info = [];
  const post = (p, b) => fetch(p, { method: 'POST', body: b }).catch(() => {});
  const pageErr = [];
  addEventListener('error', e => pageErr.push(e.message + (e.filename ? ` (${e.filename.split('/').pop()}:${e.lineno})` : '')));
  addEventListener('unhandledrejection', e => pageErr.push(String(e.reason)));
  const tryRun = (what, fn) => { try { return fn(); } catch (e) { err.push(`${what}: ${e && e.message || e}`); return undefined; } };
  try {
    await N.fontsReady();
    const D = id === 1 ? K.get(1) : await K.load(id);
    if (!D) {
      err.push(`stages/s${pad(id)}.js did not define stage ${id}` + (K.errors[id] ? ': ' + K.errors[id].join('; ') : ' (file missing, or an error before StageKit.define)'));
    } else {
      info.push(`"${D.name}" / ${D.title.en} / ${D.title.ja}  bpm ${D.bpm}  stars ${D.stars}  course ${D.course} (${D.course.length * 2} bars)`);
      info.push(`rival ${D.rival}  theme ${D.theme}  song ${D.song}`);
      // 1) look: the rival cat, every face, on the card and in the boat
      const cat = K.catOf(D.rival);
      if (cat && cat.base && !['mike', 'kuro', 'shiro'].includes(cat.base)) err.push(`cat ${D.rival}: base must be mike, kuro or shiro`);
      const colorOk = v => { const c = N.CTX; c.fillStyle = '#010203'; c.fillStyle = v; return c.fillStyle !== '#010203' || v === '#010203'; };
      const checkColors = (what, obj) => { for (const [k, v] of Object.entries(obj || {})) { if (k === 'base') continue;
        if (typeof v === 'string' && !colorOk(v)) err.push(`${what}.${k}: "${v}" is not a color`);
        if (Array.isArray(v)) v.forEach((x, i) => { if (typeof x === 'string' && !colorOk(x)) err.push(`${what}.${k}[${i}]: "${x}" is not a color`); });
      } };
      if (D.rival.startsWith('s')) checkColors('cat ' + D.rival, cat);
      if (D.theme.startsWith('s')) checkColors('theme ' + D.theme, K.themeOf(D.theme));
      N.setFixed(1280, 720);
      for (const face of ['n', 'smug', 'det', 'shout', 'jito', 'joy', 'oops'])
        tryRun(`drawing the rival (face ${face})`, () => N.drawCat(N.CTX, { x: 640, y: 500, kind: D.rival, face, sc: 1, tail: .2, flut: .2, look: -1 }));
      // 2) the whole stage, autoplayed: on time, then sloppy, then not at all
      const run = (jit, every) => {
        const L = N.buildLive('stage', id), C = L.C, S = L.S;
        let r = 1;
        const rnd = () => { r = (r * 16807) % 2147483647; return r / 2147483647 - .5; };
        C.tg.forEach((g, i) => { if (i % every) return; const t = g.t + rnd() * 2 * jit; N.advance(S, t); N.simTap(S, t); });
        N.advance(S, C.end + 1);
        return { C, S, clear: S.gauge >= N.P.clearLine };
      };
      const perfect = run(0, 1), sloppy = run(0.07, 1), none = run(0, 1e9);
      const C = perfect.C, secs = C.end;
      info.push(`${C.tg.length} notes, ${Math.round(secs)} s. perfect: gauge ${perfect.S.gauge.toFixed(0)}%  sloppy (+-70 ms): ${sloppy.S.gauge.toFixed(0)}% ${sloppy.clear ? 'clear' : 'not clear'}`);
      const allJudged = C.tg.every(g => g.j);
      if (!allJudged) err.push('some notes were never judged');
      if (perfect.S.cnt.e !== C.tg.length) err.push(`perfect taps gave ${perfect.S.cnt.e}/${C.tg.length} EXCELLENT`);
      if (!perfect.clear) err.push('a perfect run does not clear the stage');
      if (none.clear) err.push('the stage clears without tapping');
      if (secs < 40) warn.push(`short stage (${Math.round(secs)} s)`);
      if (secs > 180) warn.push(`long stage (${Math.round(secs)} s): players on phones may drop out`);
      const base = [...D.course].map(ch => (D.beats && D.beats[ch] ? D.beats[ch].base : ch)).join('');
      if (!/R/.test(base) || !/L/.test(base)) warn.push('the course never turns right or never turns left');
      // 3) drawing every bar of the stage, both orientations (theme back/front hooks, rival, notes, HUD)
      const t0 = performance.now(); let frames = 0;
      for (const [w, h] of [[1280, 720], [720, 1560]]) {
        N.setFixed(w, h); const L = N.buildLive('stage', id), S = L.S;
        for (let T = 0; T < L.C.end; T += L.C.bar / 2) {
          const g = L.C.tg.find(x => !x.j && x.t <= T); if (g) { N.advance(S, g.t); N.simTap(S, g.t); }
          N.advance(S, T);
          if (tryRun(`drawing at ${T.toFixed(1)} s (${w}x${h})`, () => { N.drawGame(N.CTX, N.lay(w, h, false), S, T, { hud: true, live: true }); return 1; }) !== 1) break;
          frames++;
        }
      }
      const ms = (performance.now() - t0) / Math.max(1, frames);
      info.push(`drew ${frames} frames, ${ms.toFixed(1)} ms each`);
      if (ms > 8) warn.push(`slow drawing (${ms.toFixed(1)} ms per frame; phones may stutter)`);
      // 4) the song: every mode, rendered offline; must make sound and must not clip
      const dk = 60 / D.bpm / 4, sr = 22050, len = Math.ceil(dk * 64 * 4 * sr) + sr;
      const ac = new OfflineAudioContext(1, len, sr), g = ac.createGain(); g.connect(ac.destination);
      ['S', 'R', 'L', '-'].forEach((m, j) => { for (let k = 0; k < 64; k++) tryRun(`song ${D.song} (mode ${m})`, () => N.music(ac, g, .05 + (j * 64 + k) * dk, k, m, dk, true, D.song)); });
      const buf = await ac.startRendering(), d = buf.getChannelData(0);
      let peak = 0, sum = 0; for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (a > peak) peak = a; sum += a * a; }
      const rms = Math.sqrt(sum / d.length);
      info.push(`song peak ${peak.toFixed(2)}, rms ${rms.toFixed(3)} (stage 1: peak 1.44, rms 0.094)`);
      if (rms < 0.01) err.push('the song is silent');
      if (rms > 0.25) warn.push('the song is much louder than stage 1');
      // 5) anything thrown by the stage file at any time
      for (const e of pageErr) err.push('page error: ' + e);
    }
  } catch (e) { err.push('stage check crashed: ' + (e && e.stack || e)); }
  const res = { stage: id, ok: err.length === 0, errors: err, warnings: warn, info };
  await post(`/save?f=stagecheck_${pad(id)}.json`, JSON.stringify(res, null, 1));
  await post('/done', '');
})();
