// Sagehollow Garden — main.js
// One job: the game itself — state, the loop, clicks and keys, the day
// cycle, the shop, pests and the season calendar. Rendering lives in
// render.js, the HUD in hud.js.
'use strict';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function newState() {
  const plots = [];
  for (let bed = 0; bed < 12; bed++) {
    for (let by = 0; by < 3; by++) {
      for (let bx = 0; bx < 2; bx++) plots.push(makePlot(bed, bx, by));
    }
  }
  return {
    season: 'Spring',
    dayInSeason: 1,
    day: 1,                       // 1..28 across the year
    coins: SG_CONFIG.startCoins,
    seeds: { ...SG_CONFIG.startSeeds },
    basket: { radish: 0, lettuce: 0, tomato: 0, pumpkin: 0, sunflower: 0, berry: 0 },
    compost: 1,
    scarecrow: false,
    harvestedTotal: 0,
    plots,
    pests: [],                    // {kind:'crow', bed, bx, by, seed, lastPeck}
    player: makePlayer(470, 560),
    tool: 'can',                  // 'can' | 'shovel' | crop key
    shopOpen: false,
    toast: '',
    toastUntil: 0,
    muted: false,
    hoverPlot: null,
  };
}

const state = newState();
const audio = makeAudio();
const input = makeInput(canvas);
const rng = makeRng(20261202);

function showToast(text, ms) {
  state.toast = text;
  state.toastUntil = performance.now() + (ms || 3500);
}

// ---- global plot coordinates (8 cols x 9 rows) for pollination ----
function globalXY(plot) {
  const bedCol = plot.bed % 4, bedRow = Math.floor(plot.bed / 4);
  return { gx: bedCol * 2 + plot.bx, gy: bedRow * 3 + plot.by };
}

function plotAtGlobal(gx, gy) {
  if (gx < 0 || gx > 7 || gy < 0 || gy > 8) return null;
  const bed = Math.floor(gy / 3) * 4 + Math.floor(gx / 2);
  return state.plots[bed * 6 + (gy % 3) * 2 + (gx % 2)];
}

function hasSunflowerNeighbour(plot) {
  const { gx, gy } = globalXY(plot);
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (const [dx, dy] of dirs) {
    const n = plotAtGlobal(gx + dx, gy + dy);
    if (n && n.crop === 'sunflower' && cropStage(n) >= 2) return true;
  }
  return false;
}

// ---- actions ----
function plantSeed(plot, key) {
  if (plot.crop) { audio.error(); return false; }
  if (state.seeds[key] <= 0) {
    showToast(`No ${cropDef(key).name} seeds — buy more in the shop (E)`);
    audio.error(); return false;
  }
  state.seeds[key] -= 1;
  plot.crop = key;
  plot.progress = 0;
  plot.wilted = false;
  plot.harvestsLeft = cropDef(key).harvests || 0;
  audio.plant();
  return true;
}

function harvestPlot(plot) {
  const y = harvestYield(plot, state.season);
  state.basket[plot.crop] += y;
  state.harvestedTotal += y;
  const name = cropDef(plot.crop).name;
  audio.harvest();
  if (cropDef(plot.crop).perennial && plot.harvestsLeft > 1) {
    plot.harvestsLeft -= 1;
    plot.progress = 0.35; // regrows for the next picking
    showToast(`Picked ${y} ${name} — the bush will fruit again`);
  } else {
    plot.crop = null;
    plot.progress = 0;
    plot.harvestsLeft = 0;
    showToast(`Harvested ${y} ${name} into the basket`);
  }
  return true;
}

function clearPlot(plot) {
  if (!plot.crop && plot.quality === 0) return false;
  plot.crop = null; plot.progress = 0; plot.wilted = false; plot.aphids = false;
  return true;
}

function shooCrow(pest) {
  state.pests.splice(state.pests.indexOf(pest), 1);
  audio.shoo();
  showToast('Shooed the crow away!');
}

function pestOnPlot(plot) {
  return state.pests.find((p) => p.bed === plot.bed && p.bx === plot.bx && p.by === plot.by);
}

function scarecrowProtects(bed) {
  if (!state.scarecrow) return false;
  const col = bed % 4, row = Math.floor(bed / 4);
  // the scarecrow stands between the two centre beds (cols 1-2, row 1)
  return Math.abs(col - 1.5) <= 1.5 && Math.abs(row - 1) <= 1;
}

// ---- the day cycle ----
function endDay() {
  // 1. sell the basket at dusk
  let sold = 0, earned = 0;
  for (const key of SG_CONFIG.cropOrder) {
    const n = state.basket[key];
    if (n > 0) { sold += n; earned += n * cropDef(key).sell; state.basket[key] = 0; }
  }
  state.coins += earned;

  // 2. overnight growth, moisture and wilting
  let grew = 0, thirsty = 0, wilted = 0;
  for (const plot of state.plots) {
    if (!plot.crop) continue;
    const note = overnightPlot(plot, seasonMultFor(plot.crop, state.season), hasSunflowerNeighbour(plot));
    if (note === 'grew') grew++;
    else if (note === 'thirsty') thirsty++;
    else if (note === 'wilted') wilted++;
  }

  // 3. advance the calendar
  state.day += 1;
  state.dayInSeason += 1;
  if (state.dayInSeason > SG_CONFIG.daysPerSeason) {
    state.dayInSeason = 1;
    const idx = SG_CONFIG.seasons.indexOf(state.season);
    state.season = SG_CONFIG.seasons[(idx + 1) % 4];
    if (state.day > 28) { state.day = 28; } // the year ends; the garden keeps going
  }

  // 4. pests: crows arrive, aphids spread
  spawnPests();

  audio.jingle();
  const parts = [`Day ${state.day} — ${state.season} ${state.dayInSeason}`];
  if (sold > 0) parts.push(`sold ${sold} produce for ¢${earned}`);
  if (thirsty > 0) parts.push(`${thirsty} crops thirsty — water them`);
  if (wilted > 0) parts.push(`${wilted} crops wilted in the cold`);
  if (grew > 0) parts.push(`${grew} crops grew overnight`);
  showToast(parts.join('  •  '), 4500);
}

function spawnPests() {
  // crows: up to 2, only on planted plots the scarecrow does not guard
  const candidates = state.plots.filter((p) => p.crop && !p.wilted && !scarecrowProtects(p.bed) && !pestOnPlot(p));
  if (candidates.length > 0 && state.pests.filter((p) => p.kind === 'crow').length < 2 && rngChance(rng, 0.45)) {
    const pick = rngPick(rng, candidates);
    state.pests.push({ kind: 'crow', bed: pick.bed, bx: pick.bx, by: pick.by, seed: rng() * 10, lastPeck: performance.now() });
  }
  // aphids: one random planted plot
  const planted = state.plots.filter((p) => p.crop && !p.aphids && !p.wilted);
  if (planted.length > 0 && rngChance(rng, 0.2)) {
    rngPick(rng, planted).aphids = true;
  }
}

function updatePests(now) {
  for (const pest of [...state.pests]) {
    const plot = state.plots[pest.bed * 6 + pest.by * 2 + pest.bx];
    if (!plot.crop || plot.wilted) { state.pests.splice(state.pests.indexOf(pest), 1); continue; }
    if (now - pest.lastPeck > SG_CONFIG.crowPeckEveryMs) {
      pest.lastPeck = now;
      plot.progress = Math.max(0, plot.progress - SG_CONFIG.crowPeckDamage);
    }
  }
}

// ---- shop ----
function buyItem(item) {
  if (item.kind === 'seed') {
    const def = cropDef(item.key);
    if (state.coins < def.price) { showToast(`Not enough coins for ${def.name} seeds`); audio.error(); return; }
    state.coins -= def.price;
    state.seeds[item.key] += 1;
    audio.coin();
    showToast(`Bought 1 ${def.name} seed (¢${def.price})`);
  } else if (item.kind === 'compost') {
    if (state.coins < SG_CONFIG.compostPrice) { showToast('Not enough coins for compost'); audio.error(); return; }
    state.coins -= SG_CONFIG.compostPrice;
    state.compost += 1;
    audio.coin();
    showToast('Bought compost — click a plot to enrich it');
  } else if (item.kind === 'scarecrow') {
    if (state.scarecrow) { showToast('The scarecrow already stands guard'); return; }
    if (state.coins < SG_CONFIG.scarecrowPrice) { showToast('Not enough coins for a scarecrow'); audio.error(); return; }
    state.coins -= SG_CONFIG.scarecrowPrice;
    state.scarecrow = true;
    audio.coin();
    showToast('Scarecrow built! Crows will keep off the middle beds');
  }
}

// ---- input wiring ----
function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

input.onClick = (x, y, button) => {
  audio.ensure();
  const L = hudLayout();
  if (button === 2) { // right-click: walk here
    playerSetTarget(state.player, x, y);
    return;
  }
  // shop overlay open: buy, or click outside to close
  if (state.shopOpen) {
    for (const item of shopItemRects()) {
      if (inRect(x, y, item.rect)) { buyItem(item); return; }
    }
    state.shopOpen = false;
    return;
  }
  // bottom bar
  if (inRect(x, y, L.endDay)) { endDay(); return; }
  for (const s of hotbarSlots()) {
    if (inRect(x, y, s)) {
      state.tool = s.key;
      if (s.key === 'can') showToast('Watering can ready — click a crop to water it');
      else if (s.key === 'shovel') showToast('Shovel ready — click a plot to clear it');
      return;
    }
  }
  if (inRect(x, y, L.shopBtn)) { state.shopOpen = true; return; }
  // garden plots
  const hit = plotAt(x, y);
  if (hit) {
    const plot = state.plots[hit.bed * 6 + hit.by * 2 + hit.bx];
    const r = plotRect(hit.bed, hit.bx, hit.by);
    playerSetTarget(state.player, r.x + r.w / 2, r.y + r.h + 26);
    const pest = pestOnPlot(plot);
    if (pest) { shooCrow(pest); return; }
    if (isRipe(plot)) { harvestPlot(plot); return; }
    if (!plot.crop) {
      if (SG_CONFIG.cropOrder.includes(state.tool)) plantSeed(plot, state.tool);
      else if (state.tool === 'can') { showToast('Nothing to water here — plant a seed first'); audio.error(); }
      else if (state.tool === 'shovel') { if (clearPlot(plot)) showToast('Plot cleared'); }
      return;
    }
    // planted but not ripe
    if (state.tool === 'can') {
      if (waterPlot(plot)) {
        plot.aphids = false;
        state.player.watering = 0.6;
        audio.water();
      } else {
        showToast('This plot is already soaked');
      }
    } else if (state.tool === 'shovel') {
      if (clearPlot(plot)) { showToast('Plot cleared'); audio.plant(); }
    } else if (SG_CONFIG.cropOrder.includes(state.tool)) {
      showToast('Something already grows here');
      audio.error();
    }
    return;
  }
  // anywhere else in the garden: walk there
  playerSetTarget(state.player, x, y);
};

input.onKey = (code) => {
  audio.ensure();
  const seedKeys = { Digit1: 'radish', Digit2: 'lettuce', Digit3: 'tomato', Digit4: 'pumpkin', Digit5: 'sunflower', Digit6: 'berry' };
  if (seedKeys[code]) { state.tool = seedKeys[code]; return; }
  if (code === 'KeyQ') { state.tool = 'can'; return; }
  if (code === 'KeyX') { state.tool = 'shovel'; return; }
  if (code === 'KeyE') { state.shopOpen = !state.shopOpen; return; }
  if (code === 'KeyM') { audio.muted = !audio.muted; showToast(audio.muted ? 'Sound muted' : 'Sound on'); return; }
  if (code === 'Space') { endDay(); return; }
  // WASD / arrows: nudge the walk target
  const step = 56;
  const p = state.player;
  if (code === 'KeyW' || code === 'ArrowUp') playerSetTarget(p, p.tx, Math.max(100, p.ty - step));
  if (code === 'KeyS' || code === 'ArrowDown') playerSetTarget(p, p.tx, Math.min(630, p.ty + step));
  if (code === 'KeyA' || code === 'ArrowLeft') playerSetTarget(p, Math.max(40, p.tx - step), p.ty);
  if (code === 'KeyD' || code === 'ArrowRight') playerSetTarget(p, Math.min(900, p.tx + step), p.ty);
};

// hover highlight
canvas.addEventListener('mousemove', (e) => {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * (canvas.width / r.width);
  const y = (e.clientY - r.top) * (canvas.height / r.height);
  state.hoverPlot = plotAt(x, y);
});

// ---- the loop ----
let lastT = performance.now();
let frames = 0;
function loop(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;
  playerUpdate(state.player, dt);
  updatePests(now);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawWorld(ctx, state, now);
  drawHud(ctx, state);
  frames++;
  if (frames === 3) window.__shotReady = true;
  requestAnimationFrame(loop);
}

// staging mode for screenshots (?shot=spring|summer|autumn|shop)
const shotName = new URLSearchParams(location.search).get('shot');
if (shotName) {
  applyShot(state, shotName);
  // hold the frame steady: the gardener stands still for the shot
  state.player.tx = state.player.x;
  state.player.ty = state.player.y;
}
requestAnimationFrame(loop);

// test hooks (used by the local play-test, not by the game itself)
window.__game = { state, endDay, plantSeed, harvestPlot };
