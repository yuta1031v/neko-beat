/* stages/_template.js - STAGE TEMPLATE   owner: YOUR-NAME
   tools/next_stage.ps1 copies this to stages/sNNN.js for you (it fills in s999, id 999 and owner).
   Keep "owner: <your name>" on the first line: only that AI changes the stage later.
   The game never loads this file. Rules: AGENTS.md. Every field and helper: docs/STAGE_GUIDE.md. */
(function () {
  'use strict';

  // ---- 1) rival cat (optional: or use a built-in: 'kuro', 'mike', 'shiro') ----
  // base = which built-in body to start from ('kuro' has the headband, ribbon and collar).
  // Any color not given comes from the base. deco(c, o, part) draws extras: part 'head' is in head
  // coordinates (center of the face = 0,0; ears around y -60), part 'body' in body coordinates.
  StageKit.cat('s999_tora', {
    base: 'kuro',
    fur: '#ff9a3b', belly: '#ffd9a8', ln: OUT, ear: '#ffc0d6',
    band: '#3fb6ff', gem: '#ffe14a', hb: '#4fd36a', hbs: '#ffffff', eye: '#7dff9b',
    blush: 'rgba(255,110,150,.5)', grip: '#3fb6ff', oar: '#8fd8ff',
    deco(c, o, part) {
      if (part !== 'head') return;
      // a little crown (draw with the engine helpers: rr, ell, circ, star, OUT ...)
      c.save(); c.translate(0, -62); c.lineJoin = 'round';
      c.beginPath(); c.moveTo(-26, 6); c.lineTo(-30, -22); c.lineTo(-12, -8); c.lineTo(0, -30); c.lineTo(12, -8); c.lineTo(30, -22); c.lineTo(26, 6); c.closePath();
      c.fillStyle = '#ffe14a'; c.fill(); c.lineWidth = 5; c.strokeStyle = OUT; c.stroke();
      circ(c, 0, -4, 5, '#ff4f6d', 3);
      c.restore();
    },
  });

  // ---- 2) background theme (optional: or use the built-in 'river') ----
  // Any color not given stays as in 'river'. back(...) draws after the sky, front(...) after the trees.
  StageKit.theme('s999_sunset', {
    sky: ['#ff8a5c', '#ffd8a8'], sun: '#fff1a8', sunHi: '#ffffff',
    hills: ['#ffc1a1', '#f59d7a'], houses: true, roofs: ['#8f6bff', '#ff4f6d'],
    ground: '#9fd86a', water: ['#ffb08a', '#e2607a'], bank: '#ffe7b8', trees: ['#ff86c0', '#4fbf6a'],
    back(c, L, S, T, turn) {
      // birds that drift across the sky (L = layout: W, H, hy = horizon y, s = scale)
      c.strokeStyle = OUT; c.lineWidth = 3 * L.s; c.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        const x = ((T * 40 * L.s + i * L.W * .27) % (L.W + 80)) - 40, y = L.hy * (.25 + .12 * i), f = 6 * L.s * (1 + .3 * Math.sin(T * 8 + i));
        c.beginPath(); c.moveTo(x - 12 * L.s, y); c.quadraticCurveTo(x - 6 * L.s, y - f, x, y); c.quadraticCurveTo(x + 6 * L.s, y - f, x + 12 * L.s, y); c.stroke();
      }
    },
  });

  // ---- 3) song (optional: or use the built-in 'boat') ----
  // 4 bars that loop: root = bass note per bar (MIDI), chords = 3 notes per bar, mel = 8 eighth notes per bar (null = rest).
  // The drums follow the course by themselves (double kick on TURN RIGHT, fills on TURN LEFT).
  // For full control give step(ac, out, t, k, m, dk, mel) instead and use osc / noise / mtof (see audio.js).
  StageKit.song('s999_dusk', {
    root: [45, 41, 43, 40],
    chords: [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 56, 59]],
    mel: [[69, 72, 76, 72, 69, null, 67, 69], [72, null, 69, 67, 65, 64, 65, null], [67, 71, 74, 71, 67, null, 74, 72], [71, 68, 64, 68, 71, null, null, null]],
  });

  // ---- 4) the stage ----
  StageKit.define({
    id: 999,                                   // = the number in the file name (2-10)
    name: 'TORA',                              // rival name on the card: capital letters, max 12
    title: { en: 'SUNSET RACE!', ja: 'ゆうやけレース!' },
    bpm: 120,                                  // 70-180
    stars: 3,                                  // difficulty on the card, 1-5
    course: 'SRSLRRLSRLRLSRRL',                // 1 letter = 2 bars after the fixed intro. S straight, R right (you row double time), L left (the rival rows double time)
    rival: 's999_tora',
    theme: 's999_sunset',
    song: 's999_dusk',
  });
})();
