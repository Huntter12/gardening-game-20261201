// Sagehollow Garden — soil.js
// One job: one garden plot's water and soil state, and how it carries
// between days. A plot holds moisture (0-100) and soil quality (0-2).
// Crops grow only when moist enough; compost raises quality (+1 yield).
'use strict';

function makePlot(bed, bx, by) {
  return {
    bed, bx, by,          // bed index + position inside the bed (2 x 3)
    crop: null,           // crop key or null
    progress: 0,          // 0..1 growth
    moisture: 40,         // starts lightly damp
    quality: 0,           // 0 plain, 1 composted, 2 rich
    harvestsLeft: 0,      // perennial crops only
    aphids: false,
    wilted: false,
  };
}

function soilLabel(moisture) {
  if (moisture >= 70) return 'wet';
  if (moisture >= 30) return 'moist';
  return 'dry';
}

function soilColor(plot) {
  const c = SG_CONFIG.colors;
  if (plot.quality >= 2) return c.soilRich;
  const base = soilLabel(plot.moisture);
  if (base === 'wet') return c.soilWet;
  if (base === 'moist') return c.soilMoist;
  return c.soilDry;
}

// Watering a plot: moisture jumps to full. Returns true if it changed.
function waterPlot(plot) {
  if (plot.moisture >= 100) return false;
  plot.moisture = 100;
  return true;
}

// Compost a plot: quality +1 (max 2), future harvests yield +1 each.
function compostPlot(plot) {
  if (plot.quality >= 2) return false;
  plot.quality += 1;
  return true;
}

// Overnight: moisture drops, and the crop grows if conditions allow.
// Returns a short note for the day report ('grew', 'thirsty', 'wilted', ...).
function overnightPlot(plot, seasonMult, pollinated) {
  const def = plot.crop ? SG_CONFIG.crops[plot.crop] : null;
  if (!def) { plot.moisture = Math.max(0, plot.moisture - 20); return null; }
  if (plot.wilted) { plot.moisture = Math.max(0, plot.moisture - 20); return null; }

  const thirsty = plot.moisture < def.waterNeed;
  if (!thirsty) {
    let rate = (1 / def.days) * seasonMult;
    if (pollinated) rate *= 1.25;            // bees from a neighbouring sunflower
    if (plot.aphids) rate *= SG_CONFIG.aphidSlow;
    plot.progress = Math.min(1, plot.progress + rate);
  }
  // Winter kills anything out of season except the hardy berry bush.
  if (seasonMult === 0 && plot.crop !== 'berry') {
    plot.wilted = true;
    return 'wilted';
  }
  plot.moisture = Math.max(0, plot.moisture - 30);
  return thirsty ? 'thirsty' : 'grew';
}
