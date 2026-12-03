/* ============================================================
   rng.js — seeded randomness
   A deterministic PRNG keeps dungeon generation reproducible,
   which is what makes the property tests in tests/ possible.
   ============================================================ */
(function (global) {
  'use strict';

  /** mulberry32: small, fast, good enough for a crypt. */
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function next() {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /** Integer in [min, max], inclusive. */
  function randInt(rng, min, max) {
    return min + Math.floor(rng() * (max - min + 1));
  }

  /** One element of a non-empty array. */
  function pick(rng, arr) {
    return arr[Math.floor(rng() * arr.length)];
  }

  /** Fisher–Yates copy. */
  function shuffle(rng, arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  const api = { mulberry32, randInt, pick, shuffle };
  global.GT_RNG = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
