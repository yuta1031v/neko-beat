/* stages/s004.js - STAGE 4: KITSUNE / BUILD BATTLE!   owner: claude
   House-building battle: each cat hammers nails (ton ton!) and its house goes up piece by piece.
   Uses the scene hook and own rhythms (StageKit.scene, define beats) from PR #3. */
(function () {
  'use strict';

  // ---- 1) rival cat: a silver cat with an indigo headband, a red collar with a gold bell, and a fox mask on the side ----
  StageKit.cat('s004_kitsune', {
    base: 'kuro',
    fur: '#c3cbe6', belly: '#e9edff', ln: OUT, ear: '#ffb0d0',
    band: '#ff3d5e', gem: '#ffe14a', hb: '#2f4fd6', hbs: '#ffffff', eye: '#ffb84a',
    blush: 'rgba(255,120,170,.55)', grip: '#ff3d5e', oar: '#ffb84a',
    deco(c, o, part) {
      if (part !== 'head') return;
      // fox mask (kitsune omen) pushed to the side of the head
      c.save(); c.translate(-64, -30); c.rotate(-.5); c.lineJoin = 'round'; c.lineCap = 'round';
      c.beginPath();
      c.moveTo(-22, -6); c.lineTo(-27, -36); c.lineTo(-8, -18); c.lineTo(8, -18); c.lineTo(27, -36); c.lineTo(22, -6);
      c.quadraticCurveTo(20, 20, 0, 30); c.quadraticCurveTo(-20, 20, -22, -6); c.closePath();
      c.fillStyle = '#fffaf0'; c.fill(); c.lineWidth = 5; c.strokeStyle = OUT; c.stroke();
      for (const sd of [-1, 1]) {
        c.beginPath(); c.moveTo(sd * 22, -24); c.lineTo(sd * 13, -18); c.lineTo(sd * 21, -12); c.closePath();
        c.fillStyle = '#ff3d5e'; c.fill();
        c.beginPath(); c.moveTo(sd * 16, -2); c.quadraticCurveTo(sd * 9, -5, sd * 4, 2); c.lineWidth = 4; c.strokeStyle = '#ff3d5e'; c.stroke();
        c.beginPath(); c.moveTo(sd * 15, 12); c.lineTo(sd * 7, 10); c.lineWidth = 3; c.stroke();
      }
      circ(c, 0, -9, 3.5, '#ff3d5e');
      circ(c, 0, 21, 3.5, OUT);
      c.restore();
    },
  });

  // ---- the foreman (only in this stage's scene): a brown cat in a yellow hard hat and a hi-vis vest ----
  StageKit.cat('s004_oyakata', {
    base: 'kuro',
    fur: '#b8875a', belly: '#f3dcbc', ln: OUT, ear: '#ffb3c6',
    band: '#ff8a1f', gem: '#d0ff3a', hb: '#ff8a1f', hbs: '#d0ff3a', eye: '#7ad0ff',
    blush: 'rgba(255,120,120,.45)',
    deco(c, o, part) {
      c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
      if (part === 'head') {
        // hard hat: dome, centre ridge, brim, and a green cross sticker
        c.beginPath(); c.moveTo(-64, -40); c.bezierCurveTo(-66, -104, 66, -104, 64, -40); c.closePath();
        c.fillStyle = '#ffd23b'; c.fill(); c.lineWidth = 6; c.strokeStyle = OUT; c.stroke();
        rr(c, -12, -94, 24, 56, 10); c.fillStyle = '#ffe98a'; c.fill(); c.lineWidth = 4; c.stroke();
        rr(c, -78, -46, 156, 16, 8); c.fillStyle = '#f0b81e'; c.fill(); c.lineWidth = 5; c.stroke();
        c.fillStyle = '#2fbf5a'; c.fillRect(-42, -74, 16, 6); c.fillRect(-37, -79, 6, 16);
      } else {
        // hi-vis vest: two orange front panels with reflective stripes (clipped to the body)
        ell(c, 0, -50, 50, 54); c.clip();
        for (const sd of [-1, 1]) {
          c.beginPath(); c.moveTo(sd * 8, -104); c.lineTo(sd * 60, -104); c.lineTo(sd * 60, 10); c.lineTo(sd * 8, 10); c.closePath();
          c.fillStyle = '#ff8a1f'; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke();
          c.fillStyle = '#d0ff3a'; c.fillRect(sd > 0 ? 8 : -60, -58, 52, 9); c.fillRect(sd > 0 ? 8 : -60, -30, 52, 9);
        }
      }
      c.restore();
    },
  });

  // ---- 2) the scene: two building sites, a foreman on a crate in the middle ----
  // geometry in scene units (origin = bottom centre on the ground); portrait screens are narrower
  const geo = L => L.port ? { HX: 250, HW: 78, CX: 92, SC: .82 } : { HX: 300, HW: 90, CX: 112, SC: .9 };
  const GY = 24;                       // ground line
  const NP = 14;                       // house pieces
  const LOOK = {                       // the player's house (warm) and the rival's (silver and indigo)
    '-1': { wall: ['#ffcf7a', '#f5b35c'], roof: '#ff5a6e', trim: '#c2334f', door: '#6fc3ff', flag: '#ff9a3b' },
    '1': { wall: ['#e4e8fb', '#c9d0ef'], roof: '#4a62d8', trim: '#2b3f9e', door: '#ff8fbf', flag: '#ffe14a' },
  };
  const hit = { '-1': { x: -200, y: -40 }, '1': { x: 200, y: -40 } };   // where each hammer lands (set every frame)
  let KK = null;

  // the house: n pieces are up; piece pi is popping in (pu = 0..1)
  function house(c, K, sd, hx, hw, n, pi, pu, T) {
    const C2 = LOOK[sd], top = GY - 10 - 150, peak = top - 92;
    c.save(); c.translate(hx, 0); c.lineJoin = 'round'; c.lineCap = 'round';
    // pale frame that shows where the house will go
    c.globalAlpha = .5; c.strokeStyle = '#a0612f'; c.lineWidth = 8;
    c.beginPath(); c.moveTo(-hw, GY - 10); c.lineTo(-hw, top); c.lineTo(hw, top); c.lineTo(hw, GY - 10);
    c.moveTo(-hw - 18, top); c.lineTo(0, peak); c.lineTo(hw + 18, top); c.stroke();
    c.globalAlpha = 1;
    const box = { 0: [0, GY], 11: [sd * hw * .5, peak + 40], 8: [-hw / 2, top - 30], 9: [hw / 2, top - 30], 10: [0, top - 46], 13: [0, peak - 30], 6: [sd * hw * .45, GY - 45], 7: [-sd * hw * .4, top + 52], 12: [-sd * hw * .4, top + 82] };
    const piece = (i, fn) => {
      if (i >= n) return;
      if (i !== pi || pu >= 1) { fn(); return; }
      const [px, py] = box[i] || [0, GY - 10 - 30 * (i - .5)], k = K.eBack(K.clamp(pu));
      c.save(); c.translate(px, py - 30 * (1 - K.clamp(pu * 3))); c.scale(k, k); c.translate(-px, -py); fn(); c.restore();
    };
    piece(11, () => { K.rr(c, sd * hw * .5 - 13, peak + 20, 26, 60, 4); c.fillStyle = '#c45a4a'; c.fill(); c.lineWidth = 5; c.strokeStyle = OUT; c.stroke();
      for (let k = 0; k < 3; k++) { const u = K.frac(T * .6 + k / 3); c.globalAlpha = .7 * (1 - u); K.circ(c, sd * hw * .5 + Math.sin(u * 6 + k) * 8, peak + 12 - u * 70, 8 + u * 12, '#ffffff'); }
      c.globalAlpha = 1; });
    piece(0, () => { K.rr(c, -hw - 12, GY - 10, hw * 2 + 24, 20, 6); c.fillStyle = '#b8b0d4'; c.fill(); c.lineWidth = 5; c.strokeStyle = OUT; c.stroke(); });
    for (let i = 1; i <= 5; i++) piece(i, () => {
      const y = GY - 10 - 30 * i;
      K.rr(c, -hw, y, hw * 2, 30, 4); c.fillStyle = C2.wall[i % 2]; c.fill(); c.lineWidth = 5; c.strokeStyle = OUT; c.stroke();
      for (const x of [-hw + 10, hw - 10]) K.circ(c, x, y + 15, 3.5, '#6b5a7a');
    });
    piece(6, () => { const x = sd * hw * .45; K.rr(c, x - 22, GY - 82, 44, 72, 8); c.fillStyle = C2.door; c.fill(); c.lineWidth = 5; c.strokeStyle = OUT; c.stroke(); K.circ(c, x - sd * 12, GY - 44, 4, '#ffd23b', 2); });
    piece(7, () => { const x = -sd * hw * .4, y = top + 32; K.rr(c, x - 24, y, 48, 42, 6); c.fillStyle = '#bfeeff'; c.fill(); c.lineWidth = 5; c.strokeStyle = OUT; c.stroke();
      c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 42); c.moveTo(x - 24, y + 21); c.lineTo(x + 24, y + 21); c.lineWidth = 4; c.stroke();
      K.ell(c, x - 10, y + 10, 5, 7); c.fillStyle = 'rgba(255,255,255,.8)'; c.fill(); });
    piece(12, () => { const x = -sd * hw * .4, y = top + 76; K.rr(c, x - 28, y, 56, 13, 4); c.fillStyle = '#a0612f'; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke();
      for (let k = -1; k <= 1; k++) K.circ(c, x + k * 16, y - 3, 6, ['#ff6fa8', '#ffe14a', '#ff9a3b'][k + 1], 3); });
    for (const [i, s] of [[8, -1], [9, 1]]) piece(i, () => {
      c.beginPath(); c.moveTo(s * (hw + 22), top + 6); c.lineTo(0, peak); c.lineTo(0, top + 6); c.closePath();
      c.fillStyle = C2.roof; c.fill(); c.lineWidth = 6; c.strokeStyle = OUT; c.stroke();
      c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 4;
      for (let k = 1; k < 4; k++) { const f = k / 4; c.beginPath(); c.moveTo(s * (hw + 22) * (1 - f), top + 6 - (top + 6 - peak) * f); c.lineTo(0, top + 6 - (top + 6 - peak) * f); c.stroke(); }
    });
    piece(10, () => { c.beginPath(); c.moveTo(-hw - 26, top + 10); c.lineTo(0, peak - 6); c.lineTo(hw + 26, top + 10);
      c.lineWidth = 20; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 11; c.strokeStyle = C2.trim; c.stroke(); });
    piece(13, () => { const w = Math.sin(T * 6) * 6;
      c.beginPath(); c.moveTo(0, peak - 4); c.lineTo(0, peak - 62); c.lineWidth = 6; c.strokeStyle = OUT; c.stroke();
      c.beginPath(); c.moveTo(0, peak - 62); c.quadraticCurveTo(-sd * 24, peak - 58 + w, -sd * 46, peak - 50 + w); c.quadraticCurveTo(-sd * 24, peak - 42 - w * .5, 0, peak - 38); c.closePath();
      c.fillStyle = C2.flag; c.fill(); c.lineWidth = 4; c.stroke(); K.circ(c, 0, peak - 64, 5, '#ffd23b', 3); });
    if (n >= NP) for (let k = 0; k < 5; k++) { const a = K.frac(T * .8 + k / 5); K.spark(c, Math.cos(k * 2.4) * (hw + 30), peak + 60 - k * 30, 16 * Math.sin(Math.PI * a), '#fff15c', 3); }
    c.restore();
  }

  // a builder cat: faces us, hammer in the paw on the house side; ps = the engine's pose (ds since the stroke, ant = wind-up)
  function builder(c, K, sd, g, kind, ps, face, look, T, heat) {
    const cx = sd * g.CX, cy = GY - 4, sc = g.SC, ds = ps.ds >= 0 ? ps.ds : 9, fur = K.catDef(kind).fur;
    const jump = ds < .12 ? 6 * Math.sin(Math.PI * ds / .12) : 0;
    let a = ds < .07 ? .3 : K.lerp(.3, -.75, K.eOut(K.clamp((ds - .07) / .25)));
    a = K.lerp(a, -2.1, ps.ant);
    K.drawCat(c, { x: cx, y: cy - jump, kind, sc, sy: ps.sy, lean: sd * ps.lean, face, look, ear: .2 * Math.exp(-ds * 7) * Math.sin(ds * 26), tail: .2 * Math.sin(T * 3), flut: Math.sin(T * 18) * .25 });
    // the other paw holds the board steady
    const s2 = { x: cx - sd * 34 * sc, y: cy - jump - 80 * sc * ps.sy };
    K.arm(c, s2, { x: s2.x + sd * 6, y: s2.y + 46 * sc }, fur); K.paw(c, { x: s2.x + sd * 6, y: s2.y + 46 * sc }, fur);
    // hammer arm, drawn in a frame that points out toward the house (+x = outward)
    const sx = cx + sd * 34 * sc, sy = cy - jump - 80 * sc * ps.sy;
    const edge = (g.HX - g.HW - 10 - Math.abs(sx)) / sc, hx = 40 * Math.cos(.15), HL = K.clamp((edge - 12 - hx) / Math.cos(.3), 46, 100);
    hit[sd] = { x: sx + sd * sc * (hx + HL * Math.cos(.3) + 12), y: sy + sc * (40 * Math.sin(.15) + HL * Math.sin(.3)) };
    c.save(); c.translate(sx, sy); c.scale(sd * sc, sc);
    const h = { x: 40 * Math.cos(a * .5), y: 40 * Math.sin(a * .5) }, e = { x: h.x + HL * Math.cos(a), y: h.y + HL * Math.sin(a) };
    c.lineCap = 'round'; c.beginPath(); c.moveTo(h.x - 8 * Math.cos(a), h.y - 8 * Math.sin(a)); c.lineTo(e.x, e.y);
    c.lineWidth = 15; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 8; c.strokeStyle = '#f6d29a'; c.stroke();
    c.save(); c.translate(e.x, e.y); c.rotate(a);
    K.rr(c, -12, -26, 24, 52, 6); c.fillStyle = '#9aa4c4'; c.fill(); c.lineWidth = 6; c.strokeStyle = OUT; c.stroke();
    K.rr(c, -12, 14, 24, 12, 4); c.fillStyle = '#6b7396'; c.fill(); c.lineWidth = 4; c.stroke();
    c.restore();
    K.arm(c, { x: 0, y: 0 }, h, fur); K.paw(c, h, fur);
    // fast hammering: motion streaks above the hammer
    if (heat > .15) for (let i = 0; i < 3; i++) { const u = K.frac(T * 4 + i / 3); c.globalAlpha = heat * (1 - u); c.beginPath(); c.arc(h.x, h.y, HL * (.7 + .25 * i), -2.2, .2); c.lineWidth = 5; c.strokeStyle = '#fff'; c.stroke(); }
    c.globalAlpha = 1; c.restore();
  }

  // the foreman (s004_oyakata) on a scaffold above the builders' heads; bobs on the beat,
  // the flag points to whoever must hurry (left = you on the fast parts, right = the rival)
  const FY = -150;                     // top of the scaffold
  function foreman(c, K, S, T, tv) {
    const C = S.C, D = stageOf(C), bp = K.frac((T - C.t0) / C.beat), ca = tv - S.cap.t, k = S.cap.k;
    const base = D.beats && D.beats[k] ? D.beats[k].base : k;
    const shout = ca >= 0 && ca < .45, oops = tv - S.lastBad >= 0 && tv - S.lastBad < .9;
    // scaffold: two poles, cross braces, a plank on top
    c.lineCap = 'round';
    c.beginPath();
    for (let y = FY + 16; y < GY - 30; y += 50) { c.moveTo(-24, y); c.lineTo(24, y + 50); c.moveTo(24, y); c.lineTo(-24, y + 50); }
    c.lineWidth = 8; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 3; c.strokeStyle = '#9aa4c4'; c.stroke();
    for (const sx of [-24, 24]) { K.rr(c, sx - 6, FY + 8, 12, GY - FY - 8, 5); c.fillStyle = '#c9cfe0'; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke(); }
    K.rr(c, -46, FY, 92, 14, 5); c.fillStyle = '#d8873f'; c.fill(); c.lineWidth = 5; c.strokeStyle = OUT; c.stroke();
    const jump = shout ? 14 * Math.sin(Math.PI * K.clamp(ca / .3)) : 0, by = FY - jump;
    K.drawCat(c, { x: 0, y: by, sc: .62, kind: 's004_oyakata', sy: 1 + .035 * Math.cos(K.TAU * bp), face: oops ? 'oops' : shout ? 'shout' : 'n', tail: .2 * Math.sin(K.TAU * bp / 2) });
    const dir = base === 'R' ? -1 : base === 'L' ? 1 : 0, ang = dir * .8 + .12 * Math.sin(K.TAU * bp);
    const sh = { x: 22, y: by - 48 }, pw = { x: sh.x + 18, y: sh.y - 24 }, top = { x: pw.x + Math.sin(ang) * 88, y: pw.y - Math.cos(ang) * 88 };
    c.beginPath(); c.moveTo(pw.x, pw.y); c.lineTo(top.x, top.y); c.lineWidth = 11; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 5; c.strokeStyle = '#f6d29a'; c.stroke();
    const w = Math.sin(T * 14) * 5, nx = Math.cos(ang), ny = Math.sin(ang);
    c.beginPath(); c.moveTo(top.x, top.y); c.lineTo(top.x + nx * 50 - ny * 9 + w * .3, top.y + ny * 50 + nx * 9 + w); c.lineTo(top.x - ny * 34, top.y + nx * 34); c.closePath();
    c.fillStyle = '#2fbf5a'; c.fill(); c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = OUT; c.stroke();
    K.arm(c, sh, pw, '#b8875a'); K.paw(c, pw, '#b8875a');
  }

  // the rhythm card under the ground: what to do in words (Japanese) and the 8 beats of the pattern with a nail
  // on every tap. One bar before a new pattern it shows that pattern ("tsugi" = next); then the current one with
  // a moving marker ("ima" = now). Taps you hit turn green.
  const JF = '"M PLUS Rounded 1c","Hiragino Maru Gothic ProN",Meiryo,sans-serif';
  const HINT = {
    S: '1\u62cd\u306b1\u56de \u3068\u3093!',                                  // 1 tap on every beat
    L: '1\u62cd\u306b1\u56de \u3068\u3093!',
    R: '\u500d\u306e\u306f\u3084\u3055\u3067 \u3068\u3093\u3068\u3093!',    // twice as fast
    A: '3\u56de\u3046\u3063\u3066 1\u56de\u3084\u3059\u3080',                // 3 taps, then 1 beat rest
    B: '\u3086\u3063\u304f\u308a\u5927\u304d\u304f 2\u62cd\u306b1\u56de',  // slow and big: every other beat
  };
  const BUILT = { S: [0, 1, 2, 3, 4, 5, 6, 7], L: [0, 1, 2, 3, 4, 5, 6, 7], R: [0, .5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5] };
  const bx = x => -172 + x * 42 + (x >= 4 ? 10 : 0) + 21;
  function noteAt(C, t) {                // the chart note at time t (binary search; notes are in time order)
    const a = C.tg; let lo = 0, hi = a.length - 1;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (a[m].t < t - 1e-3) lo = m + 1; else if (a[m].t > t + 1e-3) hi = m - 1; else return a[m]; }
    return null;
  }
  function guide(c, K, L, S, T) {
    const C = S.C, D = stageOf(C), i = Math.floor((T - C.t0) / C.bar);
    if (i < 0 || i >= C.bars.length) return;
    const at = j => {                  // the letter of bar j: an own rhythm (A, B) or a built-in one (S, R, L)
      const b = C.bars[j]; if (!b || b.m === '-') return null;
      if (b.p && D.beats) for (const k in D.beats) if (D.beats[k] === b.p) return k;
      return b.m;
    };
    const cur = at(i), half = i >= 1 ? (i - 1) & 1 : 1;
    let lt = cur, st = i - half, next = false;
    if (half === 1 && at(i + 1) && at(i + 1) !== cur) { lt = at(i + 1); st = i + 1; next = true; }
    if (!lt) return;
    const pat = (D.beats && D.beats[lt] && D.beats[lt].you) || BUILT[lt] || BUILT.S;
    const t0 = C.t0 + st * C.bar, P = L.port ? 1.5 : 1, PY = GY + (L.port ? 150 : 76);
    c.save(); c.translate(0, PY); c.scale(P, P);
    K.rr(c, -196, -70, 96, 32, 12); c.fillStyle = next ? '#ffe14a' : '#8dff7a'; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke();
    c.font = `20px ${JF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#22113a';
    c.fillText(next ? '\u3064\u304e' : '\u3044\u307e', -148, -53);   // "tsugi" / "ima"
    K.rr(c, -196, -44, 392, 92, 18); c.fillStyle = 'rgba(34,17,58,.74)'; c.fill(); c.lineWidth = 5; c.strokeStyle = OUT; c.stroke();
    K.otext1(c, HINT[lt] || '', 0, -18, 25, '#fff', JF);
    for (let b = 0; b < 8; b++) { K.rr(c, bx(b) - 19, 2, 38, 34, 8); c.fillStyle = b % 4 === 0 ? 'rgba(255,255,255,.26)' : 'rgba(255,255,255,.12)'; c.fill(); }
    for (const x of pat) {
      const g = noteAt(C, t0 + x * C.beat), j = g && g.j, big = x === Math.floor(x);
      const col = j === 'e' || j === 'g' ? '#8dff7a' : j ? '#8a7ea8' : g && g.gap < C.beat * .75 ? '#ff9a3b' : '#ff4f6d';
      K.circ(c, bx(x) - (big ? 0 : 21), 19, big ? 12 : 9, col, 4);
    }
    const u = (T - t0) / C.beat;
    if (!next && u >= 0 && u < 8) {
      const ux = bx(Math.floor(u)) - 21 + (u - Math.floor(u)) * 42;
      c.beginPath(); c.moveTo(ux, -2); c.lineTo(ux, 40); c.lineCap = 'round'; c.lineWidth = 9; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 4; c.strokeStyle = '#fff'; c.stroke();
    }
    c.restore();
  }

  // stacks of lumber beside each site (landscape only: on a portrait screen the left one would sit under the notes lane)
  function yard(c, K, g, L) {
    if (L.port) return;
    for (const sd of [-1, 1]) {
      const x = sd * (g.HX + g.HW + 30);
      for (let k = 0; k < 3; k++) { K.rr(c, x - 34 + k * 4, GY + 18 - k * 13, 68, 13, 4); c.fillStyle = k % 2 ? '#e8a65c' : '#f5c27a'; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke(); }
    }
  }

  function drawSite(c, L, S, T, tv, K) {
    KK = K;
    const C = S.C, g = geo(L), RV = stageOf(C).rival;
    const turn = blendAt(C, T, m => m === 'R' ? 1 : m === 'L' ? -1 : 0);
    const pp = K.playerPose(S, tv), rp = K.rivalPose(S, tv);
    const ny = tv - S.nyan >= 0 && tv - S.nyan < .45, fp = tv - S.faceP.t, fr = tv - S.faceR.t;
    const pf = S.faceP.k === 'oops' && fp >= 0 && fp < .75 ? 'oops' : ny ? 'shout' : S.faceP.k === 'joy' && fp >= 0 && fp < .22 ? 'joy' : pp.ant > .3 ? 'det' : 'n';
    const jito = S.faceR.k === 'jito' && fr >= 0 && fr < 1.5, rf = jito ? 'jito' : ny ? 'shout' : rp.ant > .5 ? 'det' : 'smug';
    // houses: pieces follow the good hits (player) and the strokes so far (rival)
    const ph = S.cnt.e + S.cnt.g, pt = Math.max(1, C.tg.length), rh = S.rvi, rt = Math.max(1, C.rv.length);
    const pn = Math.floor(ph * NP / pt), rn = Math.floor(rh * NP / rt);
    const pnew = pn > Math.floor((ph - 1) * NP / pt), rnew = rn > Math.floor((rh - 1) * NP / rt);
    const pds = pp.ds >= 0 ? pp.ds : 9, rds = rp.ds >= 0 ? rp.ds : 9;
    yard(c, K, g, L);
    house(c, K, -1, -g.HX, g.HW, pn, pnew ? pn - 1 : -1, pds / .3, T);
    house(c, K, 1, g.HX, g.HW, rn, rnew ? rn - 1 : -1, rds / .3, T);
    foreman(c, K, S, T, tv);
    builder(c, K, -1, g, 'mike', pp, pf, 0, T, K.clamp(turn));
    builder(c, K, 1, g, RV, rp, rf, jito ? -1 : 0, T, K.clamp(-turn));
    guide(c, K, L, S, T);
  }

  // tap particles: wood chips, dust and a TON! star at the nail instead of water
  const CHIP = ['#f5c27a', '#e8a65c', '#ffe6b0', '#c98a55'];
  function part(c, p, a, u) {
    if (p.k === 'txt') return true;   // fish are not part of this scene
    const sd = Math.sign(p.x) || -1, near = Math.abs(Math.abs(p.x) - 400) < 60;
    if (!near && (p.k === 'd' || p.k === 'ring')) return true;
    const H = hit[sd], ox = H.x - sd * 400, oy = H.y - 104;
    c.lineJoin = 'round';
    if (p.k === 'd') {
      const x = p.x + ox + p.vx * a * .6, y = p.y + oy + p.vy * a * .6 + 600 * a * a, r = p.r * (1 - u * .5), i = Math.round(p.r * 7) & 3;
      c.save(); c.translate(x, y); c.rotate(a * 12 * (i & 1 ? 1 : -1) + p.r);
      KK.rr(c, -r * .8, -r * .35, r * 1.6, r * .7, r * .2); c.fillStyle = CHIP[i]; c.fill(); c.lineWidth = 3; c.strokeStyle = OUT; c.stroke();
      c.restore(); return true;
    }
    if (p.k === 'ring') { c.globalAlpha = .6 * (1 - u); KK.circ(c, H.x, H.y + 6, (p.big ? 30 : 16) + a * (p.big ? 160 : 100), '#fff4dc'); c.globalAlpha = 1; return true; }
    if (p.k === 'crown') {
      const k = u < .25 ? KK.eBack(u / .25) : 1, al = u > .6 ? 1 - (u - .6) / .4 : 1;
      c.save(); c.globalAlpha = al; c.translate(H.x + sd * 20, H.y - 40); c.scale(k * p.big, k * p.big);
      KK.spark(c, 0, 0, 52, '#fff15c', 5); KK.otext1(c, 'TON!', 0, 2, 26, '#ff4f6d'); c.restore(); return true;
    }
    if (p.k === 'star') { const x = H.x + p.vx * a * .5, y = H.y + p.vy * a * .5 + 500 * a * a; KK.spark(c, x, y, 14 * (1 - u), '#ffe14a', 3); return true; }
    if (p.k === 'flash') { c.globalAlpha = 1 - u; KK.circ(c, H.x, H.y, 30 + u * 40, '#ffffff'); c.globalAlpha = 1; return true; }
    return false;
  }

  // background: a sunny morning, a town on the hills, a dirt yard
  function siteBG(c, L, S, T) {
    const { W, H, hy, gy, s } = L;
    let gr = c.createLinearGradient(0, 0, 0, hy); gr.addColorStop(0, '#6fd0ff'); gr.addColorStop(1, '#fff3c8');
    c.fillStyle = gr; c.fillRect(0, 0, W, hy + 4);
    const sx = W * .82, sy = hy * .38, sr = 44 * s;
    c.save(); c.translate(sx, sy); c.rotate(T * .2); c.fillStyle = 'rgba(255,255,255,.3)';
    for (let i = 0; i < 12; i += 2) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, W, i / 12 * Math.PI * 2, (i + 1) / 12 * Math.PI * 2); c.closePath(); c.fill(); }
    c.restore();
    circ(c, sx, sy, sr, '#ffe14a', 5 * s); circ(c, sx - sr * .3, sy - sr * .3, sr * .3, '#fff7b8');
    for (let i = 0; i < 3; i++) {
      const x = W * frac(.12 + i * .31 + T * .006), y = hy * (.25 + .17 * i), k = s * (1 - i * .15);
      c.fillStyle = OUT; for (const [a, b, r] of [[0, 0, 30], [-32, 8, 21], [32, 8, 22]]) { c.beginPath(); c.arc(x + a * k, y + b * k, (r + 5) * k, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = '#ffffff'; for (const [a, b, r] of [[0, 0, 30], [-32, 8, 21], [32, 8, 22]]) { c.beginPath(); c.arc(x + a * k, y + b * k, r * k, 0, Math.PI * 2); c.fill(); }
    }
    // hills with finished little houses
    const hill = (col, amp, f, ph) => { c.beginPath(); c.moveTo(0, hy); const ys = [];
      for (let x = 0; x <= W + 20; x += 20) { const y = hy - amp * s - amp * s * .8 * Math.sin(x * f / s + ph) - 8 * s; ys.push(y); c.lineTo(x, y); }
      c.lineTo(W, hy); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 4 * s; c.strokeStyle = OUT; c.stroke(); return ys; };
    hill('#c2efc0', 46, .005, 2.2);
    const ys = hill('#97e094', 22, .012, .7);
    const RC = ['#ff5a6e', '#4a62d8', '#ff9a3b', '#7a5cff'];
    for (let i = 0; i < 7; i++) {
      const x = (i + .5) / 7 * W, y = ys[Math.round(x / 20)] + 6 * s, w = 26 * s, h = 18 * s;
      c.lineJoin = 'round'; c.fillStyle = '#fff3d6'; c.fillRect(x - w / 2, y - h, w, h); c.lineWidth = 3 * s; c.strokeStyle = OUT; c.strokeRect(x - w / 2, y - h, w, h);
      c.beginPath(); c.moveTo(x - w * .65, y - h); c.lineTo(x, y - h - 14 * s); c.lineTo(x + w * .65, y - h); c.closePath(); c.fillStyle = RC[i % 4]; c.fill(); c.stroke();
    }
    c.fillStyle = '#8fdc6a'; c.fillRect(0, hy, W, H - hy);
    // the dirt yard under the building sites
    const yt = gy - 70 * s;
    c.beginPath(); c.moveTo(-10, H + 10); c.lineTo(-10, yt + 30 * s); c.quadraticCurveTo(W / 2, yt - 20 * s, W + 10, yt + 30 * s); c.lineTo(W + 10, H + 10); c.closePath();
    c.fillStyle = '#efcb8e'; c.fill(); c.lineWidth = 5 * s; c.strokeStyle = OUT; c.stroke();
    c.fillStyle = 'rgba(160,97,47,.25)';
    for (let i = 0; i < 14; i++) { const x = W * frac(i * .618 + .1), y = yt + 40 * s + (H - yt) * frac(i * .37 + .2); c.beginPath(); c.ellipse(x, y, 14 * s, 5 * s, 0, 0, Math.PI * 2); c.fill(); }
  }

  StageKit.scene('s004_site', {
    calls: { S: 'TON TON!', R: 'FAST TON TON!', L: 'TON TON!' },
    speed: false,
    part,
    bg(c, L, S, T) { siteBG(c, L, S, T); },
    draw(c, L, S, T, tv, K) { drawSite(c, L, S, T, tv, K); },
  });

  // ---- 3) song: a bouncy carpenters' tune in F; mallet drums, woodblock, anvil "kin", marimba lead (8 bars) ----
  const ROOT = [41, 48, 50, 46, 41, 48, 46, 48];
  const CH = [[53, 57, 60], [52, 55, 60], [53, 57, 62], [53, 58, 62], [53, 57, 60], [55, 60, 64], [53, 58, 62], [52, 55, 58]];
  const MEL = [
    [72, 72, 69, 72, 77, null, 76, 74], [72, null, 67, null, 72, 74, 76, null],
    [77, 77, 74, 77, 81, null, 79, 77], [74, null, 70, 72, 74, 72, 70, null],
    [69, 72, 77, 72, 69, 72, 77, 81], [79, null, 76, 72, 76, null, 79, null],
    [77, 74, 70, 74, 77, 79, 81, null], [79, 77, 76, 74, 72, null, null, null],
  ];
  StageKit.song('s004_daiku', {
    step(ac, out, t, k, m, dk, mel) {
      const s = ((k % 16) + 16) % 16, bi = ((Math.floor(k / 16) % 8) + 8) % 8;
      // low thud (double on TURN RIGHT)
      if (s % 8 === 0 || (m === 'R' && s % 4 === 0)) { osc(ac, out, 'sine', 110, t, .24, .85, 45); noise(ac, out, t, .02, .2, 'lowpass', 600); }
      // "TON": a wooden mallet on the backbeat
      if (s === 4 || s === 12) { osc(ac, out, 'triangle', 520, t, .09, .38, 330); noise(ac, out, t, .06, .32, 'bandpass', 1300, 1.4); }
      // woodblock on the off-beats, a roll on TURN LEFT
      if (s % 4 === 2) osc(ac, out, 'sine', 1760, t, .035, .14);
      if (m === 'L' && s >= 12) osc(ac, out, 'triangle', 940 + (s - 12) * 60, t, .04, .16);
      // anvil "kin" every other bar
      if (s === 14 && bi % 2 === 1) { osc(ac, out, 'square', 2637, t, .07, .035); osc(ac, out, 'square', 3951, t, .05, .022); }
      if (m === 'R' && s % 2 === 1) noise(ac, out, t, .03, .05, 'highpass', 7500, .7);
      // bouncy staccato bass
      if (s === 0 || s === 6 || s === 8 || s === 14) { const n = ROOT[bi] + (s === 6 ? 12 : s === 14 ? 7 : 0); osc(ac, out, 'triangle', mtof(n), t, dk * 1.3, .42); osc(ac, out, 'square', mtof(n), t, dk * .7, .045); }
      // off-beat chord stabs
      if (s % 4 === 2) for (const n of CH[bi]) osc(ac, out, 'triangle', mtof(n + 12), t, dk * .6, .05);
      // marimba lead: a short sine with a quick bright partial
      if (mel && s % 2 === 0) { const n = MEL[bi][s / 2]; if (n != null) { osc(ac, out, 'sine', mtof(n), t, dk * 2.2, .16); osc(ac, out, 'sine', mtof(n + 24), t, .05, .05); osc(ac, out, 'triangle', mtof(n), t, dk * 1.2, .04); } }
    },
  });

  // ---- 4) the stage ----
  StageKit.define({
    id: 4,
    name: 'KITSUNE',
    title: { en: 'BUILD BATTLE!', ja: 'とんとん おうちバトル!' },
    bpm: 132,
    stars: 3,
    // own rhythms (8 beats per letter)
    beats: {
      A: { base: 'S', you: [0, 1, 2, 4, 5, 6], call: 'TON TON TON...' },     // 3 taps, 1 beat rest
      B: { base: 'L', you: [0, 2, 4, 6], call: 'SLOW BIG NAIL!' },        // every other beat (the rival rushes)
    },
    course: 'SARSBRASBRSABRSARS',
    rival: 's004_kitsune',
    theme: 'river',
    song: 's004_daiku',
    scene: 's004_site',
  });
})();
