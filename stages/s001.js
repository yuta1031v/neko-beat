/* stages/s001.js - STAGE 1: KURO / FISH BOAT!   owner: Claude (engine owner)
   Uses only the engine's built-ins, so the promo run, the cover loop and tests/golden.json stay valid.
   Do not change this file: the golden test compares stage 1 exactly. */
(function () {
  'use strict';
  StageKit.define({
    id: 1,
    name: 'KURO',                                        // rival name on the card (capital letters)
    title: { en: 'FISH BOAT!', ja: 'おさかなボート!' },   // card subtitle
    bpm: 112,
    stars: 2,                                            // difficulty shown on the card, 1-5
    course: 'SRSLRSLRRLSRLLRSRL',                        // one letter = 2 bars after the fixed intro
    rival: 'kuro',                                       // built-in cat
    theme: 'river',                                      // built-in background
    song: 'boat',                                        // built-in song
  });
})();
