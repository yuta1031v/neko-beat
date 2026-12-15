// Golden test: proves an engine change did not alter stage 1, the promo run, the cover loop or the sound.
// Loaded by the game page when the URL has ?golden=1 (see the test hook at the end of js/app.js).
// tools/golden.ps1 serves the folder, opens this headless and compares the result with tests/golden.json.
'use strict';
(async () => {
  const N = window.NB, out = { frames: {}, sim: {}, audio: {} };
  const post = (path, body) => fetch(path, { method: 'POST', body }).catch(() => {});
  const log = m => post('/log', m);
  const hex = b => [...new Uint8Array(b)].slice(0, 10).map(x => x.toString(16).padStart(2, '0')).join('');
  const hashStr = async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
  const frame = async name => {
    const c = N.cv, d = N.CTX.getImageData(0, 0, c.width, c.height).data;
    out.frames[name] = hex(await crypto.subtle.digest('SHA-256', d));
  };
  try {
    await N.fontsReady();
    N.SET.lang = 'en'; N.SET.reduced = false; N.SET.offset = 0;

    // 1) promo run (1280x720), every 0.5 s, one continuous simulation like the video export
    N.setFixed(1280, 720);
    let S = N.newDemoSim();
    for (let i = 0; i <= 30; i++) { N.drawDemoAt(N.CTX, 1280, 720, i / 2, S); await frame('demo_' + i / 2); }
    for (let n = 1; n <= 4; n++) { S = N.newDemoSim(); N.drawDemoAt(N.CTX, 1280, 720, N.SHOT_T[n], S); await frame('shot_' + n); }
    // portrait promo run
    N.setFixed(720, 1280); S = N.newDemoSim();
    for (const t of [1, 3, 5, 7, 9, 11, 13.5]) { N.drawDemoAt(N.CTX, 720, 1280, t, S); await frame('demoPort_' + t); }

    // 2) cover loop (630x500)
    N.setFixed(630, 500); S = N.newCoverSim();
    for (let i = 0; i < 80; i++) { N.drawCoverAt(N.CTX, 630, 500, i / 20, S); if (i % 8 === 0) await frame('cover_' + i); }

    // 3) menu (title / select), both orientations and languages
    for (const lang of ['en', 'ja']) {
      N.SET.lang = lang;
      for (const [w, h] of [[1280, 720], [720, 1560]]) {
        N.setFixed(w, h);
        for (const [T, p, title] of [[0.7, 0, true], [1.3, 0.5, false], [2.1, 1, false]]) {
          N.menuFrame(w, h, T, p, title); await frame(`menu_${lang}_${w}_${T}`);
        }
      }
    }
    N.SET.lang = 'en';

    // 4) stage 1 live play with scripted taps (on time, early, late, missed, stray)
    const live = N.buildLive('stage', 1), C = live.C;
    S = live.S;
    const taps = [];
    C.tg.forEach((g, i) => {
      const k = i % 9;
      if (k === 3) return;                                  // miss
      taps.push(g.t + [0, 0.03, -0.07, 0, 0.12, 0, -0.02, 0.09, -0.04][k]);
      if (k === 8 && i % 2) taps.push(g.t + g.gap * 0.5);   // stray tap between notes
    });
    taps.sort((a, b) => a - b);
    const shotsAt = [1, 3, 6, 10, 15, 22, 30].map(b => C.t0 + b * C.bar + C.beat * 0.4);
    let ti = 0;
    for (const T of shotsAt) {
      while (ti < taps.length && taps[ti] <= T) { N.advance(S, taps[ti]); N.simTap(S, taps[ti]); ti++; }
      N.advance(S, T);
      for (const [w, h] of [[1280, 720], [720, 1560]]) {
        N.setFixed(w, h); N.drawGame(N.CTX, N.lay(w, h, false), S, T, { hud: true, live: true });
        await frame(`live_${w}_${T.toFixed(3)}`);
      }
    }
    while (ti < taps.length) { N.advance(S, taps[ti]); N.simTap(S, taps[ti]); ti++; }
    N.advance(S, C.end + 1);
    out.sim.stage1 = {
      notes: C.tg.length, rival: C.rv.length, calls: C.calls.map(c => c.k + '@' + c.t.toFixed(4)).join(','),
      end: C.end.toFixed(4), gauge: S.gauge.toFixed(4), score: S.score, cnt: S.cnt, maxCombo: S.maxCombo,
      fish: S.fish, dist: S.dist.toFixed(4), judged: C.tg.map(g => g.j).join(''),
    };

    // 5) sound: every Web Audio call (node, connection, start/stop, parameter value and time) is logged and hashed.
    // Output samples are not compared: Chrome's mixing order makes them differ by a few LSB between runs.
    const audio = async (name, fn) => {
      const L = [], ids = new WeakMap(), own = new WeakMap(); let n = 0;
      const id = o => { if (!ids.has(o)) ids.set(o, 'n' + n++); return ids.get(o); };
      const r = v => typeof v === 'number' ? +v.toFixed(6) : v && typeof v === 'object' ? (own.get(v) || id(v)) : v;
      const PN = ['frequency', 'detune', 'gain', 'Q', 'threshold', 'knee', 'ratio', 'attack', 'release', 'playbackRate', 'pan', 'delayTime'];
      const restore = [];
      const wrap = (proto, name2, f) => { const o = proto[name2]; proto[name2] = function (...a) { f(this, a); return o.apply(this, a); }; restore.push(() => { proto[name2] = o; }); };
      const wrapSet = (proto, prop) => {
        const d = Object.getOwnPropertyDescriptor(proto, prop); if (!d || !d.set) return;
        Object.defineProperty(proto, prop, { ...d, set(v) { L.push(`${own.get(this) || id(this)}.${prop}=${r(v)}`); d.set.call(this, v); } });
        restore.push(() => Object.defineProperty(proto, prop, d));
      };
      for (const m of ['createOscillator', 'createGain', 'createBiquadFilter', 'createBufferSource', 'createDynamicsCompressor', 'createBuffer', 'createStereoPanner', 'createDelay']) {
        const o = BaseAudioContext.prototype[m]; if (!o) continue;
        BaseAudioContext.prototype[m] = function (...a) {
          const node = o.apply(this, a); L.push(`${id(node)}=${m}(${a.map(r).join(',')})`);
          for (const p of PN) if (node[p] instanceof AudioParam) own.set(node[p], id(node) + '.' + p);
          return node;
        };
        restore.push(() => { BaseAudioContext.prototype[m] = o; });
      }
      for (const m of ['setValueAtTime', 'linearRampToValueAtTime', 'exponentialRampToValueAtTime', 'setTargetAtTime', 'cancelScheduledValues'])
        wrap(AudioParam.prototype, m, (p, a) => L.push(`${own.get(p) || id(p)}.${m}(${a.map(r).join(',')})`));
      wrapSet(AudioParam.prototype, 'value');
      wrap(AudioScheduledSourceNode.prototype, 'start', (s, a) => L.push(`${id(s)}.start(${a.map(r).join(',')})`));
      wrap(AudioScheduledSourceNode.prototype, 'stop', (s, a) => L.push(`${id(s)}.stop(${a.map(r).join(',')})`));
      wrap(AudioNode.prototype, 'connect', (s, a) => L.push(`${id(s)}>${r(a[0])}`));
      wrapSet(OscillatorNode.prototype, 'type'); wrapSet(BiquadFilterNode.prototype, 'type');
      wrapSet(AudioBufferSourceNode.prototype, 'buffer'); wrapSet(AudioBufferSourceNode.prototype, 'loop');
      try {
        const ac = new OfflineAudioContext(2, 44100, 44100), bus = N.mkBus(ac);
        fn(ac, bus);
      } finally { restore.reverse().forEach(f => f()); }
      out.audio[name] = { calls: L.length, hash: await hashStr(L.join('\n')) };
    };
    await audio('demo', (ac, bus) => N.demoAudio(ac, bus, 0));
    for (const m of ['-', 'S', 'R', 'L']) for (const mel of [true, false])
      await audio(`music_${m}_${mel}`, (ac, bus) => { const dk = 60 / N.P.bpm / 4; for (let k = -16; k < 64; k++) N.music(ac, bus, 0.1 + (k + 16) * dk, k, m, dk, mel, 1); });
    await audio('sfx', (ac, bus) => N.SFX.forEach((k, i) => N.sfx(ac, bus, k, 0.1 + i * 0.5)));
    await audio('calls', (ac, bus) => N.CALLS.forEach((k, i) => N.callSfx(ac, bus, 0.1 + i * 0.6, k)));
    await audio('ambience', (ac, bus) => N.ambience(ac, bus, 0.1, 4));
    log('golden: ' + Object.keys(out.frames).length + ' frames, ' + Object.keys(out.audio).length + ' audio logs');
    await post('/save?f=golden_out.json', JSON.stringify(out, null, 1));
  } catch (e) { await log('ERROR ' + (e && e.stack || e)); }
  await post('/done', '');
})();
