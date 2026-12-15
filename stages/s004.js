/* stages/s004.js - STAGE 4: KITSUNE / FESTIVAL NIGHT!   owner: claude
   A summer festival on the river at night: a silver cat with a fox mask, fireworks, a lantern garland
   and floating paper lanterns, and a festival song with taiko and a little bell. */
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

  // ---- 2) background: the river at festival night ----
  const FW = ['#ff5f8f', '#ffe14a', '#7dfcff', '#b48cff', '#8dff7a'];
  const hash = n => frac(Math.sin(n * 12.9898) * 43758.5453);
  // a paper lantern (chochin): h = height; red body, black caps, a warm glow
  function chochin(c, x, y, h, col, lw) {
    const w = h * .78;
    circ(c, x, y, h * .95, 'rgba(255,200,90,.22)');
    c.fillStyle = OUT; c.fillRect(x - w * .32, y - h * .62, w * .64, h * .16); c.fillRect(x - w * .32, y + h * .46, w * .64, h * .16);
    ell(c, x, y, w / 2, h / 2); c.fillStyle = col; c.fill(); c.lineWidth = lw; c.strokeStyle = OUT; c.stroke();
    c.lineWidth = lw * .5; c.beginPath(); c.moveTo(x - w * .46, y - h * .18); c.lineTo(x + w * .46, y - h * .18); c.moveTo(x - w * .46, y + h * .18); c.lineTo(x + w * .46, y + h * .18); c.stroke();
    ell(c, x - w * .16, y - h * .12, w * .1, h * .2); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill();
  }
  StageKit.theme('s004_matsuri', {
    sky: ['#14164a', '#5b3f8f'], sun: '#fff4c2', sunHi: '#ffffff', rays: 'rgba(255,255,255,.05)',
    hills: ['#3d3a80', '#2b2a66'], houses: true, wall: '#ffe3a3', roofs: ['#c2334f', '#3a4fa8'], window: '#ffd23b',
    ground: '#2f6b5a', flowers: ['#ffd23b', '#ff7a59', '#ff8fc2'],
    water: ['#3b44a8', '#141850'], bank: '#8a7cc4', foam: 'rgba(255,214,150,.45)',
    trees: ['#3f8a6a', '#6a5ab0'], trunk: '#5a3a2a',
    back(c, L, S, T, turn) {
      const { W, hy, s } = L, dx = -turn * W * .04;
      // twinkling stars
      c.fillStyle = '#fff8d0';
      for (let i = 0; i < 34; i++) {
        const x = W * frac(i * .618 + .05) + dx * .5, y = hy * (.04 + .74 * frac(i * .371 + .11)), a = .5 + .5 * Math.sin(T * 3 + i * 1.7);
        if (i % 4 === 0) spark(c, x, y, (3 + 4 * a) * s, '#fff8d0', 0);
        else { c.globalAlpha = .35 + .65 * a; c.fillRect(x - 1.5 * s, y - 1.5 * s, 3 * s, 3 * s); c.globalAlpha = 1; }
      }
      // fireworks: a rocket rises, then bursts and fades (3 at a time, never over the moon)
      const P = 2.6;
      for (let j = 0; j < 3; j++) {
        const ph = T / P + j / 3, u = frac(ph), n = Math.floor(ph) * 3 + j;
        const x = W * (.1 + .58 * hash(n)) + dx, y = hy * (.2 + .28 * hash(n + .5)), col = FW[Math.floor(hash(n + .25) * 5)];
        if (u < .22) {
          const v = u / .22, ry = hy + (y - hy) * (1 - (1 - v) ** 2);
          c.strokeStyle = col; c.lineWidth = 3 * s; c.lineCap = 'round'; c.globalAlpha = .9;
          c.beginPath(); c.moveTo(x, ry); c.lineTo(x, ry + 26 * s); c.stroke(); c.globalAlpha = 1;
          circ(c, x, ry, 3.5 * s, '#fff');
          continue;
        }
        const v = (u - .22) / .78, r = (1 - (1 - v) ** 3) * (60 + 30 * hash(n + .75)) * s, a = 1 - v * v, fall = v * v * 26 * s;
        c.globalAlpha = a; c.lineCap = 'round';
        if (v < .15) circ(c, x, y, (1 - v / .15) * 26 * s, '#fff');
        for (let k = 0; k < 14; k++) {
          const ang = k / 14 * TAU + n, ca = Math.cos(ang), sa = Math.sin(ang);
          c.beginPath(); c.moveTo(x + ca * r * .55, y + sa * r * .55 + fall * .5); c.lineTo(x + ca * r, y + sa * r + fall);
          c.lineWidth = 4 * s; c.strokeStyle = k % 2 ? col : '#fff'; c.stroke();
          circ(c, x + ca * r * 1.08, y + sa * r * 1.08 + fall, 4 * s, col);
        }
        c.globalAlpha = 1;
      }
      // lantern garland across the sky, swaying on the beat of the wind
      const y0 = hy * (L.port ? .2 : .14), sag = hy * .12, sw = Math.sin(T * 1.6) * .08;
      const at = f => [f * W, y0 + sag * 4 * f * (1 - f)];
      c.beginPath(); for (let i = 0; i <= 20; i++) { const [x, y] = at(i / 20); c[i ? 'lineTo' : 'moveTo'](x, y); }
      c.lineWidth = 3 * s; c.strokeStyle = OUT; c.stroke();
      const nL = L.port ? 5 : 7;
      for (let i = 0; i < nL; i++) {
        const [x, y] = at((i + .5) / nL), h = 30 * s * (L.port ? 1.2 : 1);
        c.save(); c.translate(x, y); c.rotate(sw * (i % 2 ? 1 : -1));
        c.beginPath(); c.moveTo(0, 0); c.lineTo(0, h * .3); c.lineWidth = 2.5 * s; c.strokeStyle = OUT; c.stroke();
        chochin(c, 0, h * .3 + h * .55, h, i % 3 === 1 ? '#fff1c2' : '#ff4f5e', 3.5 * s);
        c.restore();
      }
    },
    front(c, L, S, T, turn) {
      // floating paper lanterns (toro nagashi) drifting toward us on the water
      if (typeof riv !== 'function') return;
      const s = L.s, list = [];
      for (let i = 0; i < 7; i++) { const f = frac(i / 7 + S.dist * .4), z = f * f; if (z > .03 && z < .9) list.push([z, i]); }
      list.sort((a, b) => a[0] - b[0]);
      c.lineJoin = 'round';
      for (const [z, i] of list) {
        const r = riv(L, turn, z), x = r.x + ((i * 37) % 9 / 8 - .5) * 1.3 * r.half, sz = (6 + 34 * z) * s, y = r.y + Math.sin(T * 2 + i) * 2 * s * z;
        ell(c, x, y + sz * .1, sz * 1.5, sz * .4); c.fillStyle = 'rgba(255,200,90,.35)'; c.fill();
        rr(c, x - sz * .7, y - sz * .12, sz * 1.4, sz * .28, sz * .1); c.fillStyle = '#9a5a2e'; c.fill(); c.lineWidth = Math.max(1.5, sz * .1); c.strokeStyle = OUT; c.stroke();
        rr(c, x - sz * .5, y - sz * .95, sz, sz * .85, sz * .08); c.fillStyle = i % 2 ? '#fff1c2' : '#ffd2a0'; c.fill(); c.stroke();
        c.fillStyle = '#ff4f5e'; c.fillRect(x - sz * .5, y - sz * .95, sz, sz * .16);
        circ(c, x, y - sz * .45, sz * .18, 'rgba(255,255,255,.7)');
      }
    },
  });

  // ---- 3) song: a festival dance in D (yo-scale melody), taiko on the beat, a little bell (kane) between ----
  const ROOT = [50, 47, 43, 45];
  const CH = [[62, 66, 69], [59, 62, 66], [55, 59, 62], [57, 61, 64]];
  const MEL = [[74, 76, 78, 76, 74, null, 71, 74], [78, null, 76, 74, 71, 69, 71, null],
    [67, 71, 74, 76, 78, null, 76, 74], [76, 74, 71, 69, 71, null, null, null]];
  StageKit.song('s004_ondo', {
    step(ac, out, t, k, m, dk, mel) {
      const s = ((k % 16) + 16) % 16, bi = ((Math.floor(k / 16) % 4) + 4) % 4;
      // taiko "don" (double time on TURN RIGHT)
      if (s % 8 === 0 || (m === 'R' && s % 4 === 0)) { osc(ac, out, 'sine', 125, t, .3, .85, 46); noise(ac, out, t, .04, .2, 'lowpass', 500); }
      // taiko rim "ka" on the backbeat
      if (s === 4 || s === 12) { noise(ac, out, t, .07, .38, 'bandpass', 2600, 1.2); osc(ac, out, 'square', 820, t, .03, .07); }
      // fill on TURN LEFT
      if (m === 'L' && s >= 13) osc(ac, out, 'sine', 200 - (s - 13) * 30, t, .14, .5, 90);
      // kane bell between the beats; hi-hat ticks on TURN RIGHT
      if (s % 4 === 2) { osc(ac, out, 'square', 2093, t, .05, .03); osc(ac, out, 'square', 2960, t, .04, .02); }
      if (m === 'R' && s % 2 === 1) noise(ac, out, t, .03, .05, 'highpass', 7500, .7);
      // bass
      if (s % 2 === 0) { const n = ROOT[bi] + (s % 4 === 2 ? 12 : 0); osc(ac, out, 'triangle', mtof(n), t, dk * 1.5, .4); osc(ac, out, 'square', mtof(n), t, dk * 1.1, .04); }
      // shamisen-like plucked chords
      if (s === 6 || s === 14) for (const n of CH[bi]) { osc(ac, out, 'triangle', mtof(n + 12), t, dk * 1.2, .06); osc(ac, out, 'square', mtof(n + 12), t, dk * .5, .018); }
      // flute-like melody
      if (mel && s % 2 === 0) { const n = MEL[bi][s / 2]; if (n != null) { osc(ac, out, 'triangle', mtof(n), t, dk * 1.8, .12); osc(ac, out, 'sine', mtof(n + 12), t, dk * 1.4, .045); osc(ac, out, 'square', mtof(n), t, dk * 1.2, .025); } }
    },
  });

  // ---- 4) the stage ----
  StageKit.define({
    id: 4,
    name: 'KITSUNE',
    title: { en: 'FESTIVAL NIGHT!', ja: 'おまつりナイト!' },
    bpm: 126,
    stars: 3,
    course: 'SRSLRRSLLRSRLSRRLLSL',   // 20 letters = 40 bars
    rival: 's004_kitsune',
    theme: 's004_matsuri',
    song: 's004_ondo',
  });
})();
