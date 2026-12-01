// Sagehollow Garden — config.js
// One job: every tunable constant for the game (canvas, palette, crops,
// seasons, economy, layout). No logic lives here.
'use strict';

const SG_CONFIG = {
  canvasW: 1280,
  canvasH: 720,

  // ---- palette: warm cream soil + sage green + terracotta + golden hour ----
  colors: {
    skyTop: '#ffe9b8',
    skyMid: '#fff3d6',
    skyBot: '#f7e3b0',
    lawn: '#8fbf6a',
    lawnDark: '#7fb25c',
    lawnLight: '#a2cf7e',
    path: '#d9c49a',
    pathEdge: '#c4ab7c',
    bedWood: '#8a5a33',
    bedWoodDark: '#6f4525',
    soilDry: '#b98d5f',
    soilMoist: '#8a6136',
    soilWet: '#6b4a26',
    soilRich: '#5d3f22',
    cream: '#fff8e7',
    ink: '#3d2b1a',
    inkSoft: '#6b543a',
    terracotta: '#c96f3f',
    sage: '#7d9b6a',
    gold: '#e8a93c',
    hudBg: 'rgba(255,248,231,0.96)',
    hudBorder: '#8a5a33',
    panelBg: 'rgba(255,248,231,0.95)',
    waterBlue: '#5aa7d6',
  },

  // ---- garden layout (canvas is 1280x720, static camera) ----
  hudH: 72,                 // top HUD bar height
  bottomH: 72,              // bottom hotbar bar height
  garden: { x: 24, y: 84, w: 896, h: 500 }, // beds area
  bedsCols: 4,
  bedsRows: 3,
  bedGapX: 26,
  bedGapY: 18,
  plotGap: 5,
  sidebar: { x: 936, y: 84, w: 320, h: 500 },

  // ---- calendar ----
  daysPerSeason: 7,
  seasons: ['Spring', 'Summer', 'Autumn', 'Winter'],

  // ---- crops: different harvest schedules (criterion 2) ----
  // days = days to ripen when watered; fav = favourite season (2x growth);
  // weak = weak season (0.5x); waterNeed = minimum moisture to grow.
  crops: {
    radish:    { name: 'Radish',    price: 3,  sell: 6,  days: 1, fav: 'Spring', weak: 'Winter', waterNeed: 30, color: '#d94f4f', leaf: '#5da24a', desc: 'Fast & cheap — 1 day' },
    lettuce:   { name: 'Lettuce',   price: 5,  sell: 10, days: 2, fav: 'Spring', weak: 'Winter', waterNeed: 30, color: '#7fc95a', leaf: '#4e8f3e', desc: 'Crisp leaves — 2 days' },
    tomato:    { name: 'Tomato',    price: 8,  sell: 16, days: 3, fav: 'Summer', weak: 'Winter', waterNeed: 50, color: '#e8442e', leaf: '#3f7d33', desc: 'Thirsty — 3 days' },
    pumpkin:   { name: 'Pumpkin',   price: 15, sell: 34, days: 5, fav: 'Autumn', weak: 'Winter', waterNeed: 40, color: '#e8862e', leaf: '#4e8f3e', desc: 'Slow prize — 5 days' },
    sunflower: { name: 'Sunflower', price: 6,  sell: 12, days: 2, fav: 'Summer', weak: 'Winter', waterNeed: 30, color: '#f2c230', leaf: '#4e8f3e', desc: 'Bees boost neighbours' },
    berry:     { name: 'Berry Bush',price: 12, sell: 10, days: 2, fav: 'Autumn', weak: 'None',   waterNeed: 30, color: '#7a4fa3', leaf: '#3f7d33', desc: 'Perennial — keeps giving', perennial: true, harvests: 3 },
  },
  cropOrder: ['radish', 'lettuce', 'tomato', 'pumpkin', 'sunflower', 'berry'],

  // season bonus crop shown on the calendar strip
  seasonBonus: { Spring: 'radish', Summer: 'tomato', Autumn: 'pumpkin', Winter: 'berry' },

  // ---- economy ----
  startCoins: 40,
  startSeeds: { radish: 4, lettuce: 2, tomato: 1, pumpkin: 0, sunflower: 1, berry: 0 },
  compostPrice: 6,
  scarecrowPrice: 25,
  scarecrowRadiusBeds: 1, // beds away it protects (Chebyshev on bed grid)

  // ---- pests ----
  crowPeckEveryMs: 4000,
  crowPeckDamage: 0.18,
  aphidSlow: 0.5, // growth multiplier while aphids sit on a plot

  // ---- objectives: harvest target before the season ends ----
  objectives: [
    { season: 'Spring', target: 12, text: 'Harvest 12 crops before summer' },
    { season: 'Summer', target: 20, text: 'Harvest 20 crops before autumn' },
    { season: 'Autumn', target: 30, text: 'Harvest 30 crops before winter' },
    { season: 'Winter', target: 36, text: 'Harvest 36 crops by year\'s end' },
  ],
};
