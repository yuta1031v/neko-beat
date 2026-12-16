/* stages/s005.js - STAGE 5: MACARON / COOKING BATTLE!   owner: claude
   Pancake cooking battle: each cat flips pancakes in a frying pan and stacks them on a plate.
   Three surprises, each announced one bar ahead (call bubble + the "tsugi" card under the counter):
     M  COPY CAT!       the rival plays a short phrase, then you copy it in the next bar
     Z  TIMER... DING!  4 flips, the music stops and the kitchen timer ticks, then one flip on the DING
     H  FLAMBE!!        fire: 3 flips per 2 beats (the song switches to a triplet beat, it feels like a new tempo),
                        and from the first flambe on the whole song is a whole step higher (key change)
   Uses the scene hook and own rhythms (StageKit.scene, define beats). */
(function () {
  'use strict';
  const COURSE = 'SRSMRSZSMRHSHMZRHS';
  const IN = ['-', 'S', 'S', 'R', 'R', 'L', 'L'];          // the engine's intro bars
  const PHRASE = [0, 1, 1.5, 2, 3];                         // the copy-cat phrase (beats in one bar)
  const TRIP = []; for (let j = 0; j < 12; j++) TRIP.push(j * 2 / 3);   // 3 flips per 2 beats
  const BEATS = {
    M: { base: 'L', you: PHRASE.map(x => x + 4), rival: PHRASE, call: 'COPY CAT!' },
    Z: { base: 'S', you: [0, 1, 2, 3, 7], rival: [0, 1, 2, 3, 7], call: 'TIMER... DING!' },
    H: { base: 'R', you: TRIP, rival: TRIP, call: 'FLAMBE!!' },
  };
  // the letter of chart bar i (bar 0 = the silent bar, 1-6 = intro, then 2 bars per letter), and which half
  const letterOf = i => i < 0 ? '-' : i < 7 ? IN[i] : ((i - 7) >> 1) < COURSE.length ? COURSE[(i - 7) >> 1] : '-';
  const halfOf = i => i >= 7 ? (i - 7) & 1 : (i - 1) & 1;
  const FIRST_H = 7 + 2 * COURSE.indexOf('H');
  const JF = '"M PLUS Rounded 1c","Hiragino Maru Gothic ProN",Meiryo,sans-serif';

  // ---- 1) rival: a strawberry-pink cat in a tall chef's hat with a red bow ----
  StageKit.cat('s005_macaron', {
    base: 'kuro',
    fur: '#ffc4dc', belly: '#fff0f6', ln: OUT, ear: '#ff7fb4',
    band: '#ff3d5e', gem: '#ffe14a', hb: '#ff3d5e', hbs: '#ffffff', eye: '#8a5cff',
    blush: 'rgba(255,90,150,.55)', grip: '#4a62d8', oar: '#8fb0ff',
    deco(c, o, part) {
      if (part !== 'head') return;
      c.save(); c.lineJoin = 'round';
      // chef's toque: a puffy top on a band (covers the headband)
      c.beginPath(); c.moveTo(-44, -36);
      c.bezierCurveTo(-92, -58, -70, -132, -26, -112); c.bezierCurveTo(-18, -150, 26, -150, 30, -112);
      c.bezierCurveTo(74, -128, 90, -60, 44, -36); c.closePath();
      c.fillStyle = '#ffffff'; c.fill(); c.lineWidth = 6; c.strokeStyle = OUT; c.stroke();
      c.strokeStyle = 'rgba(120,100,160,.35)'; c.lineWidth = 4;
      c.beginPath(); c.moveTo(-18, -44); c.quadraticCurveTo(-24, -80, -12, -104); c.moveTo(18, -44); c.quadraticCurveTo(24, -80, 14, -104); c.stroke();
      rr(c, -56, -50, 112, 26, 10); c.fillStyle = '#ffffff'; c.fill(); c.lineWidth = 5; c.strokeStyle = OUT; c.stroke();
      circ(c, -30, -37, 6, '#ff3d5e', 3);
      c.restore();
    },
  });

  // ---- the judge (only in this scene): a grey cat in a purple beret, a monocle and a bow tie ----
  StageKit.cat('s005_judge', {
    base: 'kuro',
    fur: '#a9b2c8', belly: '#e6ebf5', ln: OUT, ear: '#ffb0cc',
    band: '#ffe14a', gem: '#ff3d5e', hb: '#7a3fd0', hbs: '#a978ff', eye: '#58e08a',
    blush: 'rgba(255,120,150,.45)',
    deco(c, o, part) {
      c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
      if (part === 'head') {
        // beret (covers the headband) with a little stalk
        ell(c, -6, -44, 74, 26); c.fillStyle = '#7a3fd0'; c.fill(); c.lineWidth = 6; c.strokeStyle = OUT; c.stroke();
        ell(c, -20, -52, 30, 9); c.fillStyle = 'rgba(255,255,255,.25)'; c.fill();
        c.beginPath(); c.moveTo(-6, -70); c.lineTo(-2, -84); c.lineWidth = 6; c.strokeStyle = OUT; c.stroke();
        // monocle on the right eye
        c.beginPath(); c.arc(26, -4, 20, 0, Math.PI * 2); c.lineWidth = 5; c.strokeStyle = '#ffd23b'; c.stroke();
        c.beginPath(); c.moveTo(44, 6); c.quadraticCurveTo(56, 30, 46, 52); c.lineWidth = 2.5; c.strokeStyle = '#ffd23b'; c.stroke();
      } else {
        // bow tie
        for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(0, -88); c.lineTo(sd * 30, -102); c.lineTo(sd * 30, -72); c.closePath();
          c.fillStyle = '#ff3d5e'; c.fill(); c.lineWidth = 5; c.strokeStyle = OUT; c.stroke(); }
        circ(c, 0, -88, 8, '#ffe14a', 4);
      }
      c.restore();
    },
  });

  // ---- 2) the scene: a kitchen counter, a stove and a plate for each cat, the judge on a podium ----
  const geo = L => L.port ? { CX: 88, BX: 162, PR: 38, HX: 254, HW: 50, SC: .82 } : { CX: 112, BX: 222, PR: 46, HX: 360, HW: 66, SC: .9 };
  const GY = 24, TOP = -46;            // ground line, counter top
  const NP = 12;                       // plate pieces: plate, 8 pancakes, cream, syrup, fruit
  const LOOK = {
    '-1': { pan: '#ff4f6d', cake: ['#f7c46c', '#ffd98a'], edge: '#c9792f', cream: '#fff6c8', syrup: '#b8641e', fruit: '#ff3d5e', leaf: '#3fbf5a' },
    '1': { pan: '#4a62d8', cake: ['#ffb6cb', '#ffd0dd'], edge: '#d96a8f', cream: '#ffffff', syrup: '#c0306a', fruit: '#5a4fe0', leaf: '#3fbf5a' },
  };
  const hit = { '-1': { x: -222, y: -80 }, '1': { x: 222, y: -80 } };
  let KK = null;

  // the chart: which letter is at bar i (own letters are found by their pattern object)
  function letterAt(C, D, i) {
    const b = C.bars[i]; if (!b || b.m === '-') return null;
    if (b.p && D.beats) for (const k in D.beats) if (D.beats[k] === b.p) return k;
    return b.m;
  }
  function noteAt(C, t) {
    const a = C.tg; let lo = 0, hi = a.length - 1;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (a[m].t < t - 1e-3) lo = m + 1; else if (a[m].t > t + 1e-3) hi = m - 1; else return a[m]; }
    return null;
  }

  function pancake(c, K, x, y, w, col, edge, rot) {
    c.save(); c.translate(x, y); c.scale(1, Math.cos(rot || 0) * .85 + .15);
    K.ell(c, 0, 0, w, w * .26); c.fillStyle = edge; c.fill(); c.lineWidth = 5; c.strokeStyle = OUT; c.stroke();
    K.ell(c, 0, -3, w * .9, w * .2); c.fillStyle = col; c.fill();
    c.restore();
  }

  // the plate and what is on it: n pieces are done, piece pi is popping in (pu 0..1)
  function plate(c, K, sd, g, n, pi, pu, T) {
    const C2 = LOOK[sd], x0 = sd * g.HX, w = g.HW, ph = 13;
    c.save(); c.translate(x0, 0); c.lineJoin = 'round'; c.lineCap = 'round';
    const pop = (i, py, fn) => {
      if (i >= n) return;
      if (i !== pi || pu >= 1) { fn(); return; }
      const k = K.eBack(K.clamp(pu)); c.save(); c.translate(0, py - 40 * (1 - K.clamp(pu * 3))); c.scale(k, k); c.translate(0, -py); fn(); c.restore();
    };
    pop(0, TOP, () => { K.ell(c, 0, TOP - 4, w + 22, 14); c.fillStyle = '#ffffff'; c.fill(); c.lineWidth = 5; c.strokeStyle = OUT; c.stroke();
      K.ell(c, 0, TOP - 6, w, 7); c.fillStyle = '#e8f4ff'; c.fill(); });
    for (let i = 1; i <= 8; i++) { const y = TOP - 10 - i * ph; pop(i, y, () => pancake(c, K, Math.sin(i * 2.1) * 3, y, w * (1 - i * .015), C2.cake[i & 1], C2.edge, 0)); }
    const top = TOP - 10 - 8 * ph - 8;
    pop(9, top, () => { c.beginPath(); c.moveTo(-26, top + 4); c.quadraticCurveTo(-30, top - 18, -8, top - 16); c.quadraticCurveTo(-6, top - 36, 10, top - 28);
      c.quadraticCurveTo(30, top - 22, 26, top + 4); c.closePath(); c.fillStyle = C2.cream; c.fill(); c.lineWidth = 5; c.strokeStyle = OUT; c.stroke(); });
    pop(10, top, () => { for (const [dx, len] of [[-w * .7, 30], [-w * .2, 44], [w * .45, 24], [w * .85, 36]]) {
      c.beginPath(); c.moveTo(dx, top + 6); c.lineTo(dx, top + 6 + len); c.lineWidth = 11; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 6; c.strokeStyle = C2.syrup; c.stroke(); } });
    pop(11, top - 30, () => { for (const [dx, dy] of [[-18, -4], [16, -6], [0, -34]]) {
      K.circ(c, dx, top + dy - 8, 11, C2.fruit, 4); K.circ(c, dx - 4, top + dy - 12, 3, 'rgba(255,255,255,.7)'); }
      c.beginPath(); c.moveTo(0, top - 52); c.lineTo(6, top - 64); c.lineWidth = 4; c.strokeStyle = C2.leaf; c.stroke(); });
    if (n >= NP) for (let k = 0; k < 5; k++) { const a = K.frac(T * .8 + k / 5); K.spark(c, Math.cos(k * 2.4) * (w + 26), top + 40 - k * 26, 16 * Math.sin(Math.PI * a), '#fff15c', 3); }
    c.restore();
  }

  // a cook cat behind the counter (drawn before the counter)
  function cook(c, K, sd, g, kind, ps, face, look, T) {
    const ds = ps.ds >= 0 ? ps.ds : 9, jump = ds < .12 ? 6 * Math.sin(Math.PI * ds / .12) : 0;
    K.drawCat(c, { x: sd * g.CX, y: GY - 4 - jump, kind, sc: g.SC, sy: ps.sy, lean: sd * ps.lean * .6, face, look, ear: .2 * Math.exp(-ds * 7) * Math.sin(ds * 26), tail: .2 * Math.sin(T * 3), flut: Math.sin(T * 18) * .25 });
  }
  // the stove flames and the frying pan (drawn after the counter): the pan jerks up on every stroke and
  // flips a pancake; on FLAMBE the flames roar up around the pan
  function pan(c, K, sd, g, kind, ps, T, fire, gap) {
    const cx = sd * g.CX, cy = GY - 4, sc = g.SC, ds = ps.ds >= 0 ? ps.ds : 9, fur = K.catDef(kind).fur, C2 = LOOK[sd];
    const jump = ds < .12 ? 6 * Math.sin(Math.PI * ds / .12) : 0;
    const kick = ds < .25 ? Math.sin(Math.PI * Math.min(1, ds / .25)) : 0;
    const ang = -.45 * kick + .18 * ps.ant, px = sd * g.BX, py = TOP - 16 - 26 * kick + 6 * ps.ant, R = g.PR;
    hit[sd] = { x: px, y: py - 20 };
    const fl = fire ? 1.6 + 1.2 * Math.exp(-ds * 5) : .55, hot = fire > .2;
    for (let k = -2; k <= 2; k++) {
      const h = (24 + 12 * Math.sin(T * 17 + k * 2.3)) * fl * (1 - Math.abs(k) * .16), x = px + k * R * .34, w = hot ? 13 : 9;
      c.beginPath(); c.moveTo(x - w, TOP - 4); c.quadraticCurveTo(x - w * .7, TOP - 4 - h * .6, x + Math.sin(T * 9 + k) * 4, TOP - 4 - h); c.quadraticCurveTo(x + w * .7, TOP - 4 - h * .6, x + w, TOP - 4); c.closePath();
      c.fillStyle = hot ? '#ff7a1f' : '#5aa8ff'; c.fill(); c.lineWidth = 3; c.lineJoin = 'round'; c.strokeStyle = OUT; c.stroke();
      if (hot) { c.beginPath(); c.moveTo(x - w * .45, TOP - 4); c.quadraticCurveTo(x, TOP - 4 - h * .55, x + w * .45, TOP - 4); c.fillStyle = '#ffe14a'; c.fill(); }
    }
    c.save(); c.translate(px, py); c.rotate(sd * ang);
    c.lineCap = 'round'; c.beginPath(); c.moveTo(-sd * R * .9, 0); c.lineTo(-sd * (R + 44), -8);
    c.lineWidth = 16; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 9; c.strokeStyle = '#6b4a3a'; c.stroke();
    K.ell(c, 0, 4, R, R * .32); c.fillStyle = '#3a3550'; c.fill(); c.lineWidth = 6; c.strokeStyle = OUT; c.stroke();
    c.beginPath(); c.ellipse(0, 4, R, R * .32, 0, 0, Math.PI); c.lineTo(-R, 4); c.closePath(); c.fillStyle = C2.pan; c.fill(); c.lineWidth = 6; c.stroke();
    c.restore();
    if (hot) for (let k = -1; k <= 1; k++) {   // FLAMBE: fire licking up over the rim of the pan
      const h = (46 + 18 * Math.sin(T * 13 + k * 1.7)) * (.8 + .7 * Math.exp(-ds * 5)) * (k ? .75 : 1), x = px + k * R * .55, y0 = py - 2;
      c.globalAlpha = .9; c.beginPath(); c.moveTo(x - 14, y0); c.quadraticCurveTo(x - 12, y0 - h * .6, x + Math.sin(T * 11 + k) * 6, y0 - h); c.quadraticCurveTo(x + 12, y0 - h * .6, x + 14, y0); c.closePath();
      c.fillStyle = '#ff7a1f'; c.fill(); c.lineWidth = 3; c.strokeStyle = OUT; c.stroke();
      c.beginPath(); c.moveTo(x - 7, y0); c.quadraticCurveTo(x, y0 - h * .55, x + 7, y0); c.fillStyle = '#ffe14a'; c.fill(); c.globalAlpha = 1;
    }
    // the pancake flips up and back
    const F = Math.min(.34, gap * .8), u = ds / F;
    const cy2 = u < 1 ? py - 2 - 120 * 4 * u * (1 - u) * (F / .34) : py - 2;
    pancake(c, K, px, cy2, R * .7, C2.cake[0], C2.edge, u < 1 ? Math.PI * u : 0);
    // the paw on the handle, the other paw on the counter
    const th = sd * ang, lx = -sd * (R + 30), hand = { x: px + lx * Math.cos(th) + 6 * Math.sin(th), y: py + lx * Math.sin(th) - 6 * Math.cos(th) };
    const sh = { x: cx + sd * 34 * sc, y: cy - jump - 80 * sc * ps.sy };
    K.arm(c, sh, hand, fur); K.paw(c, hand, fur);
    const s2 = { x: cx - sd * 34 * sc, y: cy - jump - 80 * sc * ps.sy }, p2 = { x: s2.x - sd * 4, y: TOP - 4 };
    K.arm(c, s2, p2, fur); K.paw(c, p2, fur);
  }

  // the counter in front of the cats: tiles on top, cupboard doors below, a burner under each pan
  function counter(c, K, g, L) {
    const x0 = L.W / L.s / 2 + 20;
    K.rr(c, -x0, TOP, x0 * 2, 22, 6); c.fillStyle = '#ffffff'; c.fill(); c.lineWidth = 6; c.strokeStyle = OUT; c.stroke();
    K.rr(c, -x0, TOP + 22, x0 * 2, GY + 40 - TOP - 22, 4); c.fillStyle = '#ffb36b'; c.fill(); c.lineWidth = 6; c.stroke();
    c.lineWidth = 4;
    for (let x = -Math.floor(x0 / 110) * 110; x <= x0; x += 110) { K.rr(c, x - 48, TOP + 34, 96, GY + 30 - TOP - 34, 8); c.fillStyle = '#ffc98f'; c.fill(); c.stroke(); K.circ(c, x + 34, (TOP + GY) / 2 + 20, 5, '#ffe14a', 3); }
    for (const sd of [-1, 1]) { K.rr(c, sd * g.BX - g.PR - 6, TOP - 6, (g.PR + 6) * 2, 10, 4); c.fillStyle = '#4a4560'; c.fill(); c.lineWidth = 4; c.stroke(); }
  }

  // the judge on a podium between the cooks; the spoon points at whoever should look sharp,
  // and on TIMER the judge holds up the kitchen timer (it rings on beat 8)
  const FY = -150;
  function judge(c, K, S, T, tv, cur, half, st) {
    const C = S.C, bp = K.frac((T - C.t0) / C.beat), ca = tv - S.cap.t;
    const shout = ca >= 0 && ca < .45, oops = tv - S.lastBad >= 0 && tv - S.lastBad < .9;
    const jump = shout ? 12 * Math.sin(Math.PI * K.clamp(ca / .3)) : 0, by = FY + 40 - jump;
    const fur = '#a9b2c8', TY = FY - 118;
    if (cur === 'Z') for (const sd of [-1, 1]) K.arm(c, { x: sd * 26, y: by - 50 }, { x: sd * 32, y: TY + 16 }, fur);   // arms up behind the head
    K.drawCat(c, { x: 0, y: by, sc: .6, kind: 's005_judge', sy: 1 + .035 * Math.cos(K.TAU * bp), face: oops ? 'oops' : shout ? 'shout' : 'n', tail: .2 * Math.sin(K.TAU * bp / 2), flut: .1 });
    // podium
    K.rr(c, -50, FY + 18, 100, TOP - FY - 18, 8); c.fillStyle = '#7a3fd0'; c.fill(); c.lineWidth = 5; c.strokeStyle = OUT; c.stroke();
    K.rr(c, -58, FY + 8, 116, 16, 6); c.fillStyle = '#ffd23b'; c.fill(); c.stroke();
    K.spark(c, 0, FY + 62, 18, '#ffe14a', 3);
    if (cur === 'Z') {                 // the kitchen timer
      const t0 = C.t0 + st * C.bar, u = (T - t0) / C.beat, ding = T - (t0 + 7 * C.beat);
      const sh = ding >= 0 && ding < .5 ? Math.sin(ding * 70) * 5 * (1 - ding / .5) : 0, tx = sh, ty = TY;
      K.circ(c, tx, ty, 34, '#ff6fa8', 5); K.circ(c, tx, ty, 25, '#ffffff', 3);
      K.rr(c, tx - 8, ty - 46, 16, 12, 4); c.fillStyle = '#ffd23b'; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke();
      const a = -Math.PI / 2 + K.TAU * K.clamp((u - 4) / 3);
      c.beginPath(); c.moveTo(tx, ty); c.lineTo(tx + Math.cos(a) * 19, ty + Math.sin(a) * 19); c.lineWidth = 5; c.strokeStyle = '#ff3d5e'; c.lineCap = 'round'; c.stroke();
      K.circ(c, tx, ty, 4, OUT);
      for (const sd of [-1, 1]) K.paw(c, { x: tx + sd * 32, y: ty + 16 }, fur);
      if (ding >= 0 && ding < .7) { const k = ding < .12 ? K.eBack(ding / .12) : 1; c.save(); c.globalAlpha = ding > .5 ? 1 - (ding - .5) / .2 : 1;
        c.translate(0, ty - 62); c.scale(k, k); K.spark(c, 0, 0, 62, '#fff15c', 5); K.otext1(c, 'DING!', 0, 2, 30, '#ff3d5e'); c.restore(); }
      else if (u >= 4 && u < 7) { const tk = K.frac(u); c.globalAlpha = 1 - tk; K.otext1(c, Math.floor(u) % 2 ? 'TOK' : 'TIK', tx + 58, ty - 34 - tk * 10, 20, '#ffffff'); c.globalAlpha = 1; }
      return;
    }
    // spoon pointer: left = you (fast parts, your turn to copy), right = the rival (watch it on COPY CAT bar 1)
    const dir = cur === 'R' || cur === 'H' || (cur === 'M' && half === 1) ? -1 : cur === 'M' ? 1 : 0;
    const ang = dir * .85 + .12 * Math.sin(K.TAU * bp), sh = { x: 20, y: by - 48 }, pw = { x: sh.x + 18, y: sh.y - 20 };
    const tip = { x: pw.x + Math.sin(ang) * 80, y: pw.y - Math.cos(ang) * 80 };
    c.lineCap = 'round'; c.beginPath(); c.moveTo(pw.x, pw.y); c.lineTo(tip.x, tip.y); c.lineWidth = 11; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 5; c.strokeStyle = '#d8dce8'; c.stroke();
    c.save(); c.translate(tip.x, tip.y); c.rotate(ang); K.ell(c, 0, -6, 13, 18); c.fillStyle = '#eef1f8'; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke(); c.restore();
    K.arm(c, sh, pw, fur); K.paw(c, pw, fur);
  }

  // the rhythm card under the counter: what to do (Japanese) and the 8 beats, a dot on every flip.
  // The big card is always the letter being played ("ima" = now); in its last bar a small "tsugi" (next) strip
  // shows what comes next. On COPY CAT the rival's half is shown as hollow blue dots.
  const HINT = {
    S: '1拍に1回 パタン!', L: '1拍に1回 パタン!', R: '倍のはやさで パタパタ!',
    M: ['みてて! ライバルの音', 'まねして! 同じリズム'], H: 'ほのお! 2拍に3回', Z: '4回 → しーん → チン!で1回',
  };
  const NEXT = { S: 'ふつう', L: 'ふつう', R: 'はやい', M: 'まねっこ!', H: 'ほのお!', Z: 'タイマー!' };
  const BUILT = { S: [0, 1, 2, 3, 4, 5, 6, 7], L: [0, 1, 2, 3, 4, 5, 6, 7], R: [0, .5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5] };
  const bx = x => -172 + 21 + x * 42 + (x >= 4 ? 10 : 0);
  const SPECIAL = { M: '#5fd0ff', H: '#ff8a1f', Z: '#ff6fa8' };
  function guide(c, K, L, S, T, D, i, cur, half) {
    const C = S.C, nxt = letterAt(C, D, i + 1);
    let lt = cur, st = i - half, tsugi = null;
    if (!lt) { if (!nxt) return; lt = nxt; st = i + 1; }
    else if (half === 1 && nxt && nxt !== cur) tsugi = nxt;
    const pat = (D.beats && D.beats[lt] && D.beats[lt].you) || BUILT[lt] || BUILT.S, t0 = C.t0 + st * C.bar, now = lt === cur;
    const P = L.port ? 1.5 : 1, PY = GY + (L.port ? 150 : 82);
    c.save(); c.translate(0, PY); c.scale(P, P);
    K.rr(c, -196, -70, 96, 32, 12); c.fillStyle = now ? '#8dff7a' : '#ffe14a'; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke();
    c.font = `20px ${JF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#22113a';
    c.fillText(now ? 'いま' : 'つぎ', -148, -53);
    if (tsugi) {                       // the next pattern, one bar ahead
      const blink = .75 + .25 * Math.sin(T * 12), col = SPECIAL[tsugi] || '#ffe14a';
      c.globalAlpha = SPECIAL[tsugi] ? blink : 1;
      K.rr(c, -92, -72, 288, 36, 12); c.fillStyle = col; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke();
      c.globalAlpha = 1; c.font = `21px ${JF}`; c.fillStyle = '#22113a';
      c.fillText('つぎ → ' + NEXT[tsugi], 52, -53);
    }
    K.rr(c, -196, -44, 392, 92, 18); c.fillStyle = 'rgba(34,17,58,.76)'; c.fill(); c.lineWidth = 5; c.strokeStyle = SPECIAL[lt] || OUT; c.stroke();
    const hint = Array.isArray(HINT[lt]) ? HINT[lt][(T - t0) / C.beat >= 4 ? 1 : 0] : HINT[lt] || '';
    K.otext1(c, hint, 0, -18, 24, '#fff', JF);
    for (let b = 0; b < 8; b++) { K.rr(c, bx(b) - 19, 2, 38, 34, 8); c.fillStyle = b % 4 === 0 ? 'rgba(255,255,255,.26)' : 'rgba(255,255,255,.12)'; c.fill(); }
    if (lt === 'M') for (const x of PHRASE) { K.circ(c, bx(x), 19, Number.isInteger(x) ? 11 : 8, 'rgba(95,208,255,.25)'); c.lineWidth = 4; c.strokeStyle = '#5fd0ff'; c.stroke(); }
    for (const x of pat) {
      const g = noteAt(C, t0 + x * C.beat), j = g && g.j, big = Number.isInteger(x);
      const col = j === 'e' || j === 'g' ? '#8dff7a' : j ? '#8a7ea8' : lt === 'H' ? '#ff8a1f' : g && g.gap < C.beat * .75 ? '#ff9a3b' : '#ff4f6d';
      K.circ(c, bx(x), 19, big ? 12 : 9, col, 4);
    }
    const u = (T - t0) / C.beat;
    if (now && u >= 0 && u < 8) {
      const ux = bx(u);
      c.beginPath(); c.moveTo(ux, -2); c.lineTo(ux, 40); c.lineCap = 'round'; c.lineWidth = 9; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 4; c.strokeStyle = '#fff'; c.stroke();
    }
    c.restore();
  }

  // COPY CAT: a spotlight on whoever plays now and a word over their head
  function spot(c, K, g, sd, txt, T) {
    const x = sd * g.CX;
    c.save(); c.globalAlpha = .22 + .06 * Math.sin(T * 8);
    c.beginPath(); c.moveTo(x - 30, -420); c.lineTo(x + 30, -420); c.lineTo(x + 130, TOP); c.lineTo(x - 130, TOP); c.closePath(); c.fillStyle = '#fff7b8'; c.fill();
    c.restore();
    c.save(); c.font = `24px ${JF}`; const w = c.measureText(txt).width + 26; c.restore();
    K.rr(c, x - w / 2, -300, w, 34, 14); c.fillStyle = sd > 0 ? '#5fd0ff' : '#ff8fb1'; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke();
    c.font = `24px ${JF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#22113a'; c.fillText(txt, x, -282);
  }

  function drawKitchen(c, L, S, T, tv, K) {
    KK = K;
    const C = S.C, D = stageOf(C), g = geo(L), RV = D.rival, i = Math.floor((T - C.t0) / C.bar);
    const cur = letterAt(C, D, i), half = halfOf(i), st = i - half;
    const pp = K.playerPose(S, tv), rp = K.rivalPose(S, tv);
    const ny = tv - S.nyan >= 0 && tv - S.nyan < .45, fp = tv - S.faceP.t, fr = tv - S.faceR.t;
    const pf = S.faceP.k === 'oops' && fp >= 0 && fp < .75 ? 'oops' : ny ? 'shout' : S.faceP.k === 'joy' && fp >= 0 && fp < .22 ? 'joy' : pp.ant > .3 ? 'det' : 'n';
    const jito = S.faceR.k === 'jito' && fr >= 0 && fr < 1.5, rf = jito ? 'jito' : ny ? 'shout' : rp.ant > .5 ? 'det' : 'smug';
    const fire = cur === 'H' ? 1 : 0;
    const ph = S.cnt.e + S.cnt.g, pt = Math.max(1, C.tg.length), rh = S.rvi, rt = Math.max(1, C.rv.length);
    const pn = Math.floor(ph * NP / pt), rn = Math.floor(rh * NP / rt);
    const pnew = pn > Math.floor((ph - 1) * NP / pt), rnew = rn > Math.floor((rh - 1) * NP / rt);
    const pds = pp.ds >= 0 ? pp.ds : 9, rds = rp.ds >= 0 ? rp.ds : 9;
    if (cur === 'M') spot(c, K, g, half ? -1 : 1, half ? 'まねして!' : 'みてて!', T);
    judge(c, K, S, T, tv, cur, half, st);
    cook(c, K, 1, g, RV, rp, rf, jito ? -1 : 0, T);
    cook(c, K, -1, g, 'mike', pp, pf, 0, T);
    counter(c, K, g, L);
    pan(c, K, 1, g, RV, rp, T, fire, C.beat);
    pan(c, K, -1, g, 'mike', pp, T, fire, C.beat);
    plate(c, K, -1, g, pn, pnew ? pn - 1 : -1, pds / .3, T);
    plate(c, K, 1, g, rn, rnew ? rn - 1 : -1, rds / .3, T);
    guide(c, K, L, S, T, D, i, cur, half);
  }

  // tap particles: batter drops, steam and a "PATAN!" star over the pan instead of water
  const DROP = ['#ffd98a', '#f7c46c', '#ffffff', '#ffe6b0'];
  function part(c, p, a, u) {
    if (p.k === 'txt') return true;   // no fish in this scene
    const sd = Math.sign(p.x) || -1, near = Math.abs(Math.abs(p.x) - 400) < 60;
    if (!near && (p.k === 'd' || p.k === 'ring')) return true;
    const H = hit[sd], ox = H.x - sd * 400, oy = H.y - 104;
    if (p.k === 'd') {
      if (a > .38 || (Math.round(p.r * 13) % 3) === 0) return true;
      const x = p.x + ox + p.vx * a * .5, y = p.y + oy + p.vy * a * .5 + 650 * a * a, r = p.r * (1 - u * .5) * .7, i = Math.round(p.r * 7) & 3;
      KK.circ(c, x, y, r, DROP[i], 3); return true;
    }
    if (p.k === 'ring') { c.globalAlpha = .55 * (1 - u); KK.circ(c, H.x + Math.sin(a * 9) * 8, H.y - 20 - a * 120, (p.big ? 22 : 14) + a * 50, '#ffffff'); c.globalAlpha = 1; return true; }
    if (p.k === 'crown') {
      const k = u < .25 ? KK.eBack(u / .25) : 1, al = u > .6 ? 1 - (u - .6) / .4 : 1;
      c.save(); c.globalAlpha = al; c.translate(H.x, H.y - 70); c.scale(k * p.big, k * p.big);
      KK.spark(c, 0, 0, 54, '#fff15c', 5); KK.otext1(c, 'PATAN!', 0, 2, 22, '#ff4f6d'); c.restore(); return true;
    }
    if (p.k === 'star') { const x = H.x + p.vx * a * .5, y = H.y - 30 + p.vy * a * .5 + 500 * a * a; KK.spark(c, x, y, 14 * (1 - u), '#ffe14a', 3); return true; }
    if (p.k === 'flash') { c.globalAlpha = 1 - u; KK.circ(c, H.x, H.y - 20, 30 + u * 40, '#ffffff'); c.globalAlpha = 1; return true; }
    return false;
  }

  // background: a mint tiled kitchen wall, a window, a shelf of jars, hanging ladles; warm on FLAMBE, dim while the timer ticks
  function kitchenBG(c, L, S, T) {
    const { W, H, gy, s } = L, C = S.C, D = stageOf(C), i = Math.floor((T - C.t0) / C.bar), cur = letterAt(C, D, i);
    let gr = c.createLinearGradient(0, 0, 0, gy); gr.addColorStop(0, '#bff3e6'); gr.addColorStop(1, '#f0fff9');
    c.fillStyle = gr; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3 * s; c.beginPath();
    const tl = 56 * s; for (let x = (W / 2) % tl; x < W; x += tl) { c.moveTo(x, 0); c.lineTo(x, gy); } for (let y = gy % tl; y < gy; y += tl) { c.moveTo(0, y); c.lineTo(W, y); } c.stroke();
    // window with sky and a drifting cloud
    const wx = W * .5, wy = gy - 380 * s, ww = 200 * s, wh = 120 * s;
    if (wy > -wh) {
      c.lineJoin = 'round'; rr(c, wx - ww / 2, wy - wh / 2, ww, wh, 14 * s); c.fillStyle = '#8fdcff'; c.fill(); c.lineWidth = 7 * s; c.strokeStyle = OUT; c.stroke();
      c.save(); rr(c, wx - ww / 2, wy - wh / 2, ww, wh, 14 * s); c.clip();
      const cx2 = wx - ww / 2 + frac(T * .03) * (ww + 120 * s) - 60 * s;
      c.fillStyle = '#ffffff'; for (const [a, b, r] of [[0, 0, 22], [-22, 6, 15], [22, 6, 16]]) { c.beginPath(); c.arc(cx2 + a * s, wy + b * s, r * s, 0, TAU); c.fill(); }
      c.restore();
      c.beginPath(); c.moveTo(wx, wy - wh / 2); c.lineTo(wx, wy + wh / 2); c.moveTo(wx - ww / 2, wy); c.lineTo(wx + ww / 2, wy); c.lineWidth = 6 * s; c.strokeStyle = OUT; c.stroke();
    }
    // shelves with jars at both sides
    const JC = ['#ff8fb1', '#ffe14a', '#8dff7a', '#7ab8ff', '#ffb36b'];
    for (const sd of [-1, 1]) {
      const sx = W / 2 + sd * 330 * s, sy = gy - 300 * s;
      for (let k = 0; k < 3; k++) { const jx = sx + (k - 1) * 46 * s, jh = (34 + 10 * (k % 2)) * s;
        rr(c, jx - 16 * s, sy - jh, 32 * s, jh, 8 * s); c.fillStyle = JC[(k + (sd > 0 ? 2 : 0)) % 5]; c.fill(); c.lineWidth = 4 * s; c.strokeStyle = OUT; c.stroke();
        rr(c, jx - 18 * s, sy - jh - 8 * s, 36 * s, 10 * s, 4 * s); c.fillStyle = '#ffffff'; c.fill(); c.stroke(); }
      rr(c, sx - 86 * s, sy, 172 * s, 12 * s, 5 * s); c.fillStyle = '#d8873f'; c.fill(); c.lineWidth = 4 * s; c.strokeStyle = OUT; c.stroke();
    }
    // hanging ladles and a whisk swinging on the beat
    const bp = frac((T - C.t0) / C.beat), sw = .12 * Math.sin(TAU * bp / 2);
    for (let k = 0; k < 4; k++) {
      const hx = W / 2 + (k - 1.5) * 90 * s, hy = gy - 470 * s; if (hy < 10 * s) break;
      c.save(); c.translate(hx, hy); c.rotate(sw * (k % 2 ? 1 : -1)); c.lineCap = 'round';
      c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 60 * s); c.lineWidth = 9 * s; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 4 * s; c.strokeStyle = '#d8dce8'; c.stroke();
      if (k % 2) { ell(c, 0, 72 * s, 12 * s, 18 * s); c.fillStyle = 'rgba(255,255,255,.5)'; c.fill(); c.lineWidth = 4 * s; c.strokeStyle = OUT; c.stroke(); }
      else { circ(c, 0, 70 * s, 14 * s, '#d8dce8', 4 * s); }
      c.restore();
    }
    // floor
    c.fillStyle = '#ffe3ef'; c.fillRect(0, gy + 40 * s, W, H);
    // FLAMBE: a warm glow that pulses on the beat; TIMER: dim while it ticks
    if (cur === 'H') { c.fillStyle = `rgba(255,120,30,${.16 + .1 * Math.exp(-bp * 4)})`; c.fillRect(0, 0, W, H); }
    if (cur === 'Z' && halfOf(i) === 1) { const u = (T - C.t0) / C.beat - i * 4; if (u < 3) { c.fillStyle = 'rgba(34,17,58,.28)'; c.fillRect(0, 0, W, H); } }
  }

  StageKit.scene('s005_kitchen', {
    calls: { S: 'FLIP!', R: 'FAST FLIP!', L: 'FLIP!' },
    speed: false,
    part,
    bg(c, L, S, T) { kitchenBG(c, L, S, T); },
    draw(c, L, S, T, tv, K) { drawKitchen(c, L, S, T, tv, K); },
  });

  // ---- 3) song: a bouncy cooking-show tune in G; surprises follow the course ----
  // k = 16th note counted from chart bar 0, so the song knows which letter is playing.
  const ROOT = [43, 48, 50, 43, 40, 45, 38, 50];
  const CH = [[59, 62, 67], [60, 64, 67], [57, 62, 66], [59, 62, 67], [59, 64, 67], [57, 60, 64], [57, 62, 66], [54, 60, 62]];
  const MEL = [
    [74, null, 71, 74, 79, 78, 76, null], [76, 72, null, 76, 79, null, 84, null],
    [81, 78, 74, null, 78, 81, 79, 78], [79, null, 74, null, 71, 72, 74, null],
    [71, 74, 76, 79, 83, null, 79, 76], [76, null, 72, 76, 81, null, 76, null],
    [74, 78, 81, 78, 74, 72, 69, 72], [74, null, 78, null, 81, null, null, null],
  ];
  const HROOT = [40, 36, 38, 35], HCH = [[64, 67, 71], [60, 64, 67], [62, 66, 69], [63, 66, 71]];
  const PHR = [84, 84, 88, 91, 84];   // the copy-cat phrase in pan clangs
  // every event of a grid (step in beats, from the start of the bar) that falls inside 16th s: fn(n, seconds after t)
  function grid(step, s, dk, fn) { const a = s / 4, b = (s + 1) / 4; for (let n = Math.ceil(a / step - 1e-6); n * step < b - 1e-6; n++) fn(n, (n * step - a) * 4 * dk); }
  function clang(ac, out, t, n, v) { osc(ac, out, 'triangle', mtof(n), t, .16, .32 * v); osc(ac, out, 'square', mtof(n + 7), t, .05, .05 * v); noise(ac, out, t, .05, .14 * v, 'bandpass', 3200, 2); }
  function drums(ac, out, t, s, m) {
    if (s % 8 === 0 || s === 10 || (m === 'R' && s % 4 === 0)) { osc(ac, out, 'sine', 120, t, .22, .85, 44); noise(ac, out, t, .015, .2, 'highpass', 2500); }
    if (s === 4 || s === 12) { noise(ac, out, t, .12, .36, 'bandpass', 1900, .9); osc(ac, out, 'triangle', 220, t, .07, .2, 150); noise(ac, out, t, .2, .05, 'highpass', 6000); }
    if (s % 2 === 0 || m === 'R') noise(ac, out, t, s % 4 === 2 ? .07 : .03, s % 4 === 2 ? .09 : .05, 'highpass', 8000, .7);
    if (m === 'L' && s >= 13) osc(ac, out, 'triangle', 700 + (s - 13) * 120, t, .05, .14);
  }
  StageKit.song('s005_cook', {
    step(ac, out, t, k, m, dk, mel) {
      const s = ((k % 16) + 16) % 16, i = Math.floor(k / 16), bi = ((i % 8) + 8) % 8, l = letterOf(i), h = halfOf(i), up = i >= FIRST_H ? 2 : 0;
      if (l === 'H') {                 // FLAMBE: everything on a triplet grid, kick and snare on 3-per-2-beats
        if (h === 0 && s === 0) noise(ac, out, t, .6, .22, 'bandpass', 300, 1.2, 4000);
        const hr = HROOT[bi % 4] + up, hc = HCH[bi % 4];
        grid(2 / 3, s, dk, (n, dt) => {
          if (n % 2 === 0) { osc(ac, out, 'sine', 120, t + dt, .22, .9, 44); noise(ac, out, t + dt, .015, .2, 'highpass', 2500); }
          else { noise(ac, out, t + dt, .12, .38, 'bandpass', 2000, .9); osc(ac, out, 'triangle', 230, t + dt, .07, .2, 150); }
          osc(ac, out, 'triangle', mtof(hr + (n % 3 === 2 ? 12 : n % 3 === 1 ? 7 : 0)), t + dt, dk * 2.2, .42); osc(ac, out, 'square', mtof(hr), t + dt, dk, .04);
          const arp = hc[n % 3] + 12 * ((n >> 1) % 2) + up;
          osc(ac, out, 'square', mtof(arp + 12), t + dt, dk * 2, .07); osc(ac, out, 'sine', mtof(arp + 24), t + dt, dk * 1.5, .04);
        });
        grid(1 / 3, s, dk, (n, dt) => noise(ac, out, t + dt, n % 2 ? .025 : .05, n % 2 ? .04 : .07, 'highpass', 8500, .7));
        return;
      }
      if (l === 'Z' && h === 1) {      // TIMER: silence, only the clock ticks; DING on beat 8
        if (s < 12 && s % 4 === 0) osc(ac, out, 'sine', s % 8 ? 1900 : 2600, t, .03, .16);
        else if (s < 12 && s % 2 === 0) osc(ac, out, 'sine', 3200, t, .015, .04);
        if (s === 12) {
          osc(ac, out, 'sine', mtof(96 + up), t, 1.1, .3); osc(ac, out, 'sine', mtof(103 + up), t, .7, .12); osc(ac, out, 'triangle', mtof(84 + up), t, .5, .1);
          osc(ac, out, 'sine', 120, t, .3, .9, 40); noise(ac, out, t, .8, .22, 'highpass', 5000);
        }
        if (s === 14 || s === 15) for (const n of CH[0]) osc(ac, out, 'triangle', mtof(n + 12 + up), t, dk * .6, .05);
        return;
      }
      const stop = l === 'Z' && s >= 12; // TIMER bar 1: the music winds down on beat 4
      if (stop) { if (s === 12) { osc(ac, out, 'sawtooth', 520, t, dk * 4, .09, 60); osc(ac, out, 'sine', 120, t, .22, .85, 44); } return; }
      const copy = l === 'M';
      drums(ac, out, t, s, m);
      // bass: root, a hop up a fifth, the octave
      if (s === 0 || s === 6 || s === 8 || s === 12 || (m === 'R' && s % 4 === 2)) {
        const n = ROOT[bi] + up + (s === 6 ? 7 : s === 8 ? 12 : s === 12 ? 7 : 0);
        osc(ac, out, 'triangle', mtof(n), t, dk * 1.6, .42); osc(ac, out, 'square', mtof(n), t, dk * .8, .045);
      }
      if (copy) {                      // COPY CAT: the rival's phrase in loud pan clangs, then a faint echo for you
        const j = [0, 4, 6, 8, 12].indexOf(s);
        if (j >= 0) clang(ac, out, t, PHR[j] + up, h === 0 ? 1 : .3);
        if (h === 1 && s % 4 === 2) for (const n of CH[bi]) osc(ac, out, 'triangle', mtof(n + 12 + up), t, dk * .6, .045);
        return;
      }
      if (s % 4 === 2) for (const n of CH[bi]) osc(ac, out, 'triangle', mtof(n + 12 + up), t, dk * .6, .05);
      if (s === 14 && bi % 2 === 1) clang(ac, out, t, 96 + up, .3);
      if (mel && s % 2 === 0) { const n = MEL[bi][s / 2]; if (n != null) { osc(ac, out, 'square', mtof(n + up), t, dk * 1.7, .075); osc(ac, out, 'sine', mtof(n + 12 + up), t, dk * 1.3, .045); } }
    },
  });

  // ---- 4) the stage ----
  StageKit.define({
    id: 5,
    name: 'MACARON',
    title: { en: 'COOKING BATTLE!', ja: 'パンケーキ おりょうりバトル!' },
    bpm: 124,
    stars: 4,
    beats: BEATS,
    course: COURSE,
    rival: 's005_macaron',
    theme: 'river',
    song: 's005_cook',
    scene: 's005_kitchen',
  });
})();
