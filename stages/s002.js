/* stages/s002.js - STAGE 2: KIJI / TREE TOP RACE!   owner: claude
   Tree-climbing race: the scene is drawn by StageKit.scene('s002_tree'). */
(function () {
  'use strict';
  // ==== SCENE START ====
  const wrap = (v, m) => ((v % m) + m) % m;
  const TOP = -460, LEN = 660; // trunks run from y -460 (above the view) down to y 200

  // morning sky, sun, clouds, three layers of treetops that scroll down as we climb, falling leaves
  function skyBG(c, L, S, T) {
    const { W, H, hy, s } = L;
    const g = c.createLinearGradient(0, 0, 0, hy);
    g.addColorStop(0, '#5fc8ff'); g.addColorStop(.7, '#c8f1ff'); g.addColorStop(1, '#fff6d2');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    const sx = W * .8, sy = hy * .42, sr = 44 * s;
    circ(c, sx, sy, sr * 1.9, 'rgba(255,246,170,.45)');
    circ(c, sx, sy, sr, '#ffe14a', 5 * s);
    circ(c, sx - sr * .3, sy - sr * .3, sr * .3, '#fff7b8');
    cloud(c, W * (.2 + .02 * Math.sin(T * .3)), hy * .32, .9 * s);
    cloud(c, W * (.52 + .015 * Math.sin(T * .2 + 1)), hy * .14, .6 * s);
    const SPD = [5, 14, 30], SZ = [24, 38, 56], COL = ['#c9f0b8', '#97e094', '#58c774'];
    for (let k = 0; k < 3; k++) {
      const r0 = SZ[k] * s, cols = 6 + 2 * k, span = H - hy + 3 * r0, off = S.dist * SPD[k] * s;
      // one path per layer (far layers) or per bush (near layer: outline first, then fill hides the inner lines)
      c.fillStyle = COL[k]; c.lineWidth = 8 * s; c.strokeStyle = OUT; c.lineJoin = 'round';
      if (k < 2) c.beginPath();
      for (let r = 0; r < 3; r++) {
        const y = hy - r0 + wrap(off + r * span / 3, span);
        for (let i = 0; i < cols; i++) {
          const x = (i + (r % 2) * .5 + .25) * W / cols;
          if (k === 2) c.beginPath();
          for (const [dx, dy, q] of [[0, 0, 1], [-.6, .3, .75], [.6, .3, .8]]) { c.moveTo(x + dx * r0 + q * r0, y + dy * r0); c.arc(x + dx * r0, y + dy * r0, q * r0, 0, TAU); }
          if (k === 2) { c.stroke(); c.fill(); }
        }
      }
      if (k < 2) c.fill();
    }
    for (let i = 0; i < 10; i++) {
      const x = W * frac(i * .619) + Math.sin(T * 1.3 + i) * 14 * s, y = H * frac(i * .173 + T * .04);
      c.save(); c.translate(x, y); c.rotate(T * 1.5 + i);
      c.beginPath(); c.ellipse(0, 0, 9 * s, 5 * s, 0, 0, TAU);
      c.fillStyle = i % 2 ? '#ffb35c' : '#ff8a5c'; c.fill(); c.lineWidth = 3 * s; c.strokeStyle = OUT; c.stroke();
      c.restore();
    }
  }

  // a round leafy clump (three outlined circles)
  function leaves(c, K, x, y, col) {
    K.circ(c, x - 14, y + 8, 20, col, 5); K.circ(c, x + 14, y + 8, 20, col, 5); K.circ(c, x, y - 8, 24, col, 5);
  }

  // one trunk: outer side branches, bark stripes that scroll down with S.dist, knots, streaks when heat > 0
  function trunk(c, K, cx, sd, S, T, heat) {
    const off = S.dist * 160, fl = [];
    for (let i = 0; i < 4; i++) fl.push(TOP + wrap(off + i * 165, LEN));
    c.lineCap = 'round';
    for (const yb of fl) {
      c.beginPath(); c.moveTo(cx + sd * 50, yb); c.lineTo(cx + sd * 112, yb - 42);
      c.lineWidth = 20; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 11; c.strokeStyle = '#8a4f24'; c.stroke();
    }
    K.rr(c, cx - 60, TOP, 120, LEN, 14); c.fillStyle = '#a86b3c'; c.fill();
    c.save(); K.rr(c, cx - 60, TOP, 120, LEN, 14); c.clip();
    c.fillStyle = '#c98a55'; c.fillRect(cx - 50, TOP, 12, LEN);
    c.strokeStyle = '#8a5230'; c.lineWidth = 7; c.setLineDash([90, 150]); c.lineDashOffset = -off;
    for (let j = 0; j < 3; j++) { const x = cx - 32 + j * 32; c.beginPath(); c.moveTo(x, TOP); c.lineTo(x + (j - 1) * 4, TOP + LEN); c.stroke(); }
    c.setLineDash([]);
    for (let i = 0; i < 3; i++) {
      K.ell(c, cx + (i % 2 ? -22 : 24), TOP + wrap(off + 80 + i * 220, LEN), 13, 10);
      c.fillStyle = '#6b3a1a'; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke();
    }
    if (heat > .15) for (let k = 0; k < 3; k++) {
      const u = frac(T * (2.2 + 2 * heat) + k / 3), x = cx + (k - 1) * 28, y = TOP + u * LEN;
      c.globalAlpha = heat * (1 - u); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 70 * heat);
      c.lineWidth = 5; c.strokeStyle = '#fff'; c.stroke();
    }
    c.globalAlpha = 1; c.restore();
    K.rr(c, cx - 60, TOP, 120, LEN, 14); c.lineWidth = 7; c.strokeStyle = OUT; c.stroke();
    for (const yb of fl) leaves(c, K, cx + sd * 118, yb - 58, (Math.round(yb) & 1) ? '#6fdc6a' : '#4fc76a');
  }

  // the referee owl on the rope; bobs on the beat
  function owl(c, K, C, T) {
    const bp = frac((T - C.t0) / C.beat), y = -235 - 12 * Math.pow(1 - bp, 3);
    for (const sd of [-1, 1]) {
      K.ell(c, sd * 40, y + 12, 13, 24); c.fillStyle = '#8a5a30'; c.fill(); c.lineWidth = 5; c.strokeStyle = OUT; c.stroke();
      c.beginPath(); c.moveTo(sd * 32, y - 30); c.lineTo(sd * 38, y - 68); c.lineTo(sd * 6, y - 44); c.closePath();
      c.fillStyle = '#c08450'; c.fill(); c.lineWidth = 6; c.strokeStyle = OUT; c.stroke();
    }
    K.ell(c, 0, y, 44, 48); c.fillStyle = '#c08450'; c.fill(); c.lineWidth = 7; c.strokeStyle = OUT; c.stroke();
    K.ell(c, 0, y + 14, 26, 28); c.fillStyle = '#ffe6b0'; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke();
    for (const sd of [-1, 1]) {
      K.circ(c, sd * 17, y - 16, 17, '#fff', 5);
      K.circ(c, sd * 17 + 2, y - 14, 8, OUT);
      K.circ(c, sd * 17 + 5, y - 18, 3, '#fff');
    }
    c.beginPath(); c.moveTo(-7, y - 4); c.lineTo(7, y - 4); c.lineTo(0, y + 8); c.closePath();
    c.fillStyle = '#ffb020'; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke();
    for (const sd of [-1, 1]) {
      K.rr(c, sd * 18 - 9, y + 42, 18, 10, 4); c.fillStyle = '#ffb020'; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke();
    }
  }

  // the fish basket hanging under the owl's rope; holds S.fish fish
  function basket(c, K, S, pp, tv) {
    c.lineWidth = 4; c.strokeStyle = OUT; c.beginPath();
    c.moveTo(-30, -208); c.lineTo(-40, -164); c.moveTo(30, -208); c.lineTo(40, -164); c.stroke();
    c.beginPath(); c.moveTo(-46, -164); c.lineTo(46, -164); c.lineTo(36, -124); c.lineTo(-36, -124); c.closePath();
    c.fillStyle = '#e7b26a'; c.fill(); c.lineWidth = 6; c.lineJoin = 'round'; c.stroke();
    const ds = pp.ds >= 0 ? pp.ds : 9;
    for (let i = 0; i < S.fish; i++) {
      const dd = ds - i * .015, hop = dd >= 0 && dd < .3 ? -9 * Math.sin(Math.PI * dd / .3) : 0;
      K.fish(c, -30 + (i % 4) * 20, -140 - Math.floor(i / 4) * 14 + hop, 0, K.FISHC[i % 5], .42);
    }
  }

  // a cat clinging to its trunk: each stroke it jumps up and reaches a paw higher on the bark
  function climber(c, K, cx, kind, ps, face, look, T, par, heat) {
    const fur = K.catDef(kind).fur, sc = .8, ds = ps.ds >= 0 ? ps.ds : 9;
    const up = ds < .4 ? Math.sin(Math.PI * Math.min(ds / .4, 1)) : 0;
    const pull = ds < .25 ? Math.sin(Math.PI * ds / .25) : 0;
    const cy = -110 - 18 * up, ear = .3 * Math.exp(-ds * 7) * Math.sin(ds * 26);
    K.drawCat(c, { x: cx, y: cy, kind, sc, lean: ps.lean * .5, sy: ps.sy, face, ear,
      tail: .16 * Math.sin(T * Math.PI) + ear * 1.2, look, flut: Math.sin(T * 18) * .25 });
    const shY = cy - 64 * ps.sy;
    for (const sa of [-1, 1]) {
      const hi = (sa < 0) === (par === 0);
      const pw = { x: cx + sa * 50, y: hi ? shY - 34 - 62 * pull + ps.ant * 8 : shY - 26 + 4 * pull };
      K.arm(c, { x: cx + sa * 27, y: shY }, pw, fur); K.paw(c, pw, fur);
    }
    if (heat > .15) for (let i = 0; i < 3; i++) {
      const ph = frac(T * 1.3 + i / 3);
      c.globalAlpha = heat * (1 - ph); K.circ(c, cx + 62 + (i % 2) * 14, cy - 120 + ph * 80, 7, '#8fe0ff', 3);
    }
    c.globalAlpha = 1;
  }

  function drawTree(c, L, S, T, tv, K) {
    const C = S.C;
    const turn = blendAt(C, T, m => m === 'R' ? 1 : m === 'L' ? -1 : 0);
    const pp = K.playerPose(S, tv), rp = K.rivalPose(S, tv);
    const ny = tv - S.nyan >= 0 && tv - S.nyan < .45;
    const fp = tv - S.faceP.t, fr = tv - S.faceR.t;
    const pf = S.faceP.k === 'oops' && fp >= 0 && fp < .75 ? 'oops' : ny ? 'shout' : S.faceP.k === 'joy' && fp >= 0 && fp < .22 ? 'joy' : pp.ant > .3 ? 'det' : 'n';
    const jito = S.faceR.k === 'jito' && fr >= 0 && fr < 1.5;
    const rf = jito ? 'jito' : ny ? 'shout' : rp.ant > .5 ? 'det' : 'smug';
    const RV = stageOf(C).rival;
    const par = Math.floor((tv - C.t0) / (C.beat / 2)) & 1;
    // rope between the trunks, behind them
    c.lineCap = 'round'; c.beginPath(); c.moveTo(-150, -215); c.lineTo(150, -215);
    c.lineWidth = 26; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 16; c.strokeStyle = '#a0612f'; c.stroke();
    trunk(c, K, -150, -1, S, T, clamp(turn));   // player: sweats and streaks on R
    trunk(c, K, 150, 1, S, T, clamp(-turn));    // rival: sweats and streaks on L
    owl(c, K, C, T);
    basket(c, K, S, pp, tv);
    climber(c, K, -150, 'mike', pp, pf, 0, T, par, clamp(turn));
    climber(c, K, 150, RV, rp, rf, jito ? -1 : 0, T, par, clamp(-turn));
  }

  StageKit.scene('s002_tree', {
    calls: { S: 'CLIMB!', R: 'SCRAMBLE!', L: 'HOLD ON!' },
    speed: false,
    bg(c, L, S, T) { skyBG(c, L, S, T); },
    draw(c, L, S, T, tv, K) { drawTree(c, L, S, T, tv, K); },
  });
  // ==== SCENE END ====
  // ==== REST START ====
  // s002 rival KIJI (brown tabby forest cat), song s002_forest, define for stage 2.
  // Pasted inside the stage IIFE: no 'use strict' here.
  
  // ---- 1) rival cat ----
  StageKit.cat('s002_kiji', {
    base: 'kuro',
    fur: '#b5713f', belly: '#fff1d6', ln: OUT, ear: '#ffb3c6',
    band: '#4fbf5a', gem: '#8a5a2b', hb: '#4fbf5a', hbs: '#e8ffd0', eye: '#7dff9b',
    blush: 'rgba(255,140,120,.5)', grip: '#4fbf5a', oar: '#a8e07a',
    deco(c, o, part) {
      if (part === 'head') {
        // tabby stripes on the forehead (above the headband)
        c.save();
        c.lineCap = 'round'; c.strokeStyle = '#5a3418'; c.lineWidth = 5;
        c.beginPath();
        c.moveTo(-17, -56); c.lineTo(-14, -46);
        c.moveTo(0, -58); c.lineTo(0, -47);
        c.moveTo(17, -56); c.lineTo(14, -46);
        c.stroke();
        // small leaf sprig sticking out of the headband
        c.translate(52, -38); c.rotate(-.5);
        c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(4, -10, 2, -22); c.lineWidth = 3; c.strokeStyle = OUT; c.stroke();
        c.save(); c.translate(3, -26); c.rotate(.3);
        ell(c, 0, 0, 9, 15); c.fillStyle = '#6fd36a'; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke();
        c.restore();
        c.restore();
        return;
      }
      if (part === 'body') {
        // 3 back stripes on the left side of the body
        c.save();
        c.lineCap = 'round'; c.strokeStyle = '#5a3418'; c.lineWidth = 5;
        c.beginPath();
        c.moveTo(-34, -74); c.lineTo(-24, -66);
        c.moveTo(-40, -58); c.lineTo(-30, -50);
        c.moveTo(-34, -42); c.lineTo(-24, -36);
        c.stroke();
        c.restore();
      }
    },
  });
  
  // ---- 2) song: F - G - A - C climbing, 4 bars ----
  // Ranges as BOAT: bass 41-48, chords 53-64, melody 60-76.
  StageKit.song('s002_forest', {
    root: [41, 43, 45, 48],
    chords: [[53, 57, 60], [55, 59, 62], [57, 60, 64], [55, 60, 64]],
    mel: [
      [65, 69, 72, 69, 65, null, 69, 72],
      [67, 71, 74, 71, 67, null, 71, 74],
      [69, 72, 76, 74, 72, null, 69, 74],
      [72, 76, 72, 67, 64, null, 67, 72],
    ],
  });
  
  // ---- 3) the stage ----
  StageKit.define({
    id: 2,
    name: 'KIJI',
    title: { en: 'TREE TOP RACE!', ja: 'きのぼりレース!' },
    bpm: 126,
    stars: 3,
    course: 'SSRRLLRLRLSRRLLSRR',
    rival: 's002_kiji',
    theme: 'river',
    song: 's002_forest',
    scene: 's002_tree',
  });
  // ==== REST END ====
})();
