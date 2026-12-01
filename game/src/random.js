// Sagehollow Garden — random.js
// One job: a small seeded RNG (mulberry32) plus helpers, so staged
// screenshots and day-to-day events are reproducible.
'use strict';

function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function rngInt(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

function rngPick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

function rngChance(rng, p) {
  return rng() < p;
}
