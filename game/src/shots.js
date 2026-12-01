// Sagehollow Garden — shots.js
// One job: staged states for the four screenshots (?shot=spring|summer|
// autumn|shop). Each one sets the garden, HUD and gardener so the shot
// shows beds at several growth stages, the watering can, the inventory
// and the season calendar at a glance. Never used during real play.
'use strict';

function applyShot(state, name) {
  const rng = makeRng(name === 'spring' ? 11 : name === 'summer' ? 22 : name === 'autumn' ? 33 : 44);
  const stages = [0.1, 0.35, 0.7, 0.98];

  function fill(plantChance, cropPool, stageWeights) {
    for (const plot of state.plots) {
      if (!rngChance(rng, plantChance)) { plot.crop = null; plot.progress = 0; continue; }
      plot.crop = rngPick(rng, cropPool);
      let roll = rng(), acc = 0, stage = 0.98;
      for (let i = 0; i < stages.length; i++) {
        acc += stageWeights[i];
        if (roll <= acc) { stage = stages[i]; break; }
      }
      plot.progress = stage;
      plot.moisture = rngPick(rng, [100, 100, 60, 30]);
      plot.quality = rngChance(rng, 0.25) ? 1 : 0;
      plot.harvestsLeft = cropDef(plot.crop).harvests || 0;
      plot.wilted = false;
    }
  }

  if (name === 'spring') {
    // COVER: spring morning, mixed growth, gardener + can, full HUD
    state.season = 'Spring'; state.dayInSeason = 3; state.day = 3;
    state.coins = 52;
    state.harvestedTotal = 5;
    state.seeds = { radish: 3, lettuce: 2, tomato: 2, pumpkin: 1, sunflower: 1, berry: 1 };
    state.basket = { radish: 2, lettuce: 1, tomato: 0, pumpkin: 0, sunflower: 0, berry: 0 };
    state.tool = 'can';
    fill(0.7, ['radish', 'radish', 'lettuce', 'lettuce', 'tomato', 'sunflower', 'berry'], [0.25, 0.3, 0.25, 0.2]);
    // a crow to shoo on a far bed, for life
    const crowPlot = state.plots[10 * 6 + 2 * 2 + 1];
    crowPlot.crop = 'lettuce'; crowPlot.progress = 0.7;
    state.pests = [{ kind: 'crow', bed: 10, bx: 1, by: 2, seed: 3, lastPeck: performance.now() }];
    state.player.x = 470; state.player.y = 330; state.player.dir = 1;
  } else if (name === 'summer') {
    // harvest time: ripe tomatoes and sunflowers, basket full
    state.season = 'Summer'; state.dayInSeason = 5; state.day = 12;
    state.coins = 118;
    state.harvestedTotal = 14;
    state.seeds = { radish: 2, lettuce: 1, tomato: 3, pumpkin: 1, sunflower: 2, berry: 1 };
    state.basket = { radish: 5, lettuce: 2, tomato: 4, pumpkin: 0, sunflower: 3, berry: 0 };
    state.tool = 'can';
    fill(0.8, ['tomato', 'tomato', 'sunflower', 'sunflower', 'lettuce', 'radish'], [0.1, 0.15, 0.25, 0.5]);
    state.player.x = 300; state.player.y = 300; state.player.dir = 1;
  } else if (name === 'autumn') {
    // ripe pumpkins everywhere, autumn calendar lit
    state.season = 'Autumn'; state.dayInSeason = 4; state.day = 18;
    state.coins = 86;
    state.harvestedTotal = 24;
    state.seeds = { radish: 1, lettuce: 1, tomato: 1, pumpkin: 2, sunflower: 0, berry: 2 };
    state.basket = { radish: 0, lettuce: 0, tomato: 0, pumpkin: 2, sunflower: 0, berry: 3 };
    state.tool = 'can';
    fill(0.75, ['pumpkin', 'pumpkin', 'berry', 'berry', 'lettuce', 'tomato'], [0.1, 0.2, 0.3, 0.4]);
    // guarantee ripe pumpkins in view
    for (const bed of [0, 2, 5, 8]) {
      for (let i = 0; i < 6; i++) {
        const plot = state.plots[bed * 6 + i];
        plot.crop = 'pumpkin'; plot.progress = 0.98; plot.moisture = 60;
      }
    }
    state.player.x = 620; state.player.y = 300; state.player.dir = -1;
  } else if (name === 'shop') {
    // seed shop open over a young spring garden
    state.season = 'Spring'; state.dayInSeason = 2; state.day = 2;
    state.coins = 64;
    state.harvestedTotal = 2;
    state.seeds = { radish: 2, lettuce: 1, tomato: 0, pumpkin: 0, sunflower: 1, berry: 0 };
    state.basket = { radish: 1, lettuce: 0, tomato: 0, pumpkin: 0, sunflower: 0, berry: 0 };
    state.tool = 'radish';
    state.shopOpen = true;
    fill(0.55, ['radish', 'lettuce', 'sunflower'], [0.4, 0.35, 0.15, 0.1]);
    state.player.x = 470; state.player.y = 420; state.player.dir = 1;
  }
  // staged shots never animate the gardener away
  state.player.tx = state.player.x;
  state.player.ty = state.player.y;
}
