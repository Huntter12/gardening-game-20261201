// Sagehollow Garden — crops.js
// One job: what each crop is and how it grows and looks. Every crop has
// 4 visually distinct stages (seed -> sprout -> growing -> ripe) and a
// favourite season (2x growth) plus a weak season (0.5x, 0 in winter).
'use strict';

const CROP_STAGE_NAMES = ['seed', 'sprout', 'growing', 'ripe'];

function cropDef(key) {
  return SG_CONFIG.crops[key];
}

// 0..3 from progress: seed <0.25, sprout <0.55, growing <0.95, ripe >=0.95.
function cropStage(plot) {
  if (!plot.crop) return -1;
  const p = plot.progress;
  if (p < 0.25) return 0;
  if (p < 0.55) return 1;
  if (p < 0.95) return 2;
  return 3;
}

function isRipe(plot) {
  return plot.crop !== null && cropStage(plot) === 3 && !plot.wilted;
}

// Season multiplier for a crop: favourite 2x, weak 0.5x, winter 0 except
// the hardy berry bush (1x). 'None' means no weak season.
function seasonMultFor(cropKey, season) {
  const def = cropDef(cropKey);
  if (season === 'Winter') return cropKey === 'berry' ? 1 : 0;
  if (def.fav === season) return 2;
  if (def.weak === season) return 0.5;
  return 1;
}

// Yield of one harvest: 1 base, +1 per compost level, +1 for the season
// bonus crop, pumpkins always give 2.
function harvestYield(plot, season) {
  const def = cropDef(plot.crop);
  let y = 1 + plot.quality;
  if (def.name === 'Pumpkin') y += 1;
  if (SG_CONFIG.seasonBonus[season] === plot.crop) y += 1;
  return y;
}

// ---- drawing: one crop at one stage, centred in (cx, cy), size s ----
function drawCrop(ctx, cropKey, stage, cx, cy, s, wilted) {
  const def = cropDef(cropKey);
  const c = SG_CONFIG.colors;
  ctx.save();
  ctx.translate(cx, cy);
  if (wilted) { ctx.globalAlpha = 0.55; }

  if (stage === 0) {
    // seed: three little dots in a row on the soil
    ctx.fillStyle = cropKey === 'berry' ? '#5a3a6e' : '#e8d9a8';
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.arc(i * s * 0.18, s * 0.12, s * 0.07, 0, Math.PI * 2); ctx.fill();
    }
  } else if (stage === 1) {
    // sprout: stem + two small leaves
    ctx.strokeStyle = def.leaf; ctx.lineWidth = Math.max(2, s * 0.05);
    ctx.beginPath(); ctx.moveTo(0, s * 0.18); ctx.lineTo(0, -s * 0.12); ctx.stroke();
    ctx.fillStyle = def.leaf;
    leaf(ctx, -s * 0.14, -s * 0.08, s * 0.16, -0.6);
    leaf(ctx, s * 0.14, -s * 0.08, s * 0.16, 0.6);
  } else if (stage === 2) {
    // growing: bushy leaves, no fruit yet
    ctx.fillStyle = def.leaf;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.4;
      leaf(ctx, Math.cos(a) * s * 0.14, Math.sin(a) * s * 0.1 - s * 0.05, s * 0.2, a);
    }
    ctx.fillStyle = def.color;
    ctx.globalAlpha *= 0.9;
    ctx.beginPath(); ctx.arc(0, -s * 0.05, s * 0.1, 0, Math.PI * 2); ctx.fill();
  } else {
    // ripe: full plant + unmistakable fruit
    if (cropKey === 'sunflower') {
      ctx.strokeStyle = '#3f7d33'; ctx.lineWidth = Math.max(2, s * 0.06);
      ctx.beginPath(); ctx.moveTo(0, s * 0.2); ctx.lineTo(0, -s * 0.28); ctx.stroke();
      ctx.fillStyle = def.leaf;
      leaf(ctx, -s * 0.16, s * 0.02, s * 0.18, -0.7);
      leaf(ctx, s * 0.16, s * 0.02, s * 0.18, 0.7);
      ctx.fillStyle = def.color;
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * s * 0.3, -s * 0.32 + Math.sin(a) * s * 0.3, s * 0.13, s * 0.06, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#6b4a26';
      ctx.beginPath(); ctx.arc(0, -s * 0.32, s * 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#a87c3a';
      for (let i = 0; i < 5; i++) {
        ctx.beginPath(); ctx.arc((i - 2) * s * 0.06, -s * 0.32 + (i % 2) * s * 0.07, s * 0.025, 0, Math.PI * 2); ctx.fill();
      }
    } else if (cropKey === 'pumpkin') {
      ctx.fillStyle = def.leaf;
      leaf(ctx, -s * 0.2, -s * 0.02, s * 0.22, -0.8);
      leaf(ctx, s * 0.2, -s * 0.02, s * 0.22, 0.8);
      ctx.fillStyle = def.color;
      ctx.beginPath(); ctx.ellipse(0, s * 0.08, s * 0.34, s * 0.26, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#c96f1e'; ctx.lineWidth = Math.max(1.5, s * 0.03);
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath(); ctx.ellipse(i * s * 0.12, s * 0.08, s * 0.1, s * 0.26, 0, -Math.PI / 2.4, Math.PI / 2.4); ctx.stroke();
      }
      ctx.strokeStyle = '#3f7d33'; ctx.lineWidth = Math.max(2, s * 0.05);
      ctx.beginPath(); ctx.moveTo(0, -s * 0.16); ctx.quadraticCurveTo(s * 0.08, -s * 0.3, s * 0.16, -s * 0.28); ctx.stroke();
    } else if (cropKey === 'berry') {
      ctx.fillStyle = '#2f6b2a';
      ctx.beginPath(); ctx.arc(-s * 0.14, s * 0.02, s * 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(s * 0.14, s * 0.02, s * 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -s * 0.14, s * 0.22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = def.color;
      const berries = [[-s * 0.16, -s * 0.06], [s * 0.12, -s * 0.2], [s * 0.02, s * 0.06], [-s * 0.02, -s * 0.26], [s * 0.2, s * 0.02]];
      for (const [bx, by] of berries) {
        ctx.beginPath(); ctx.arc(bx, by, s * 0.08, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#a985c9';
        ctx.beginPath(); ctx.arc(bx - s * 0.025, by - s * 0.025, s * 0.025, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = def.color;
      }
    } else if (cropKey === 'tomato') {
      ctx.strokeStyle = '#3f7d33'; ctx.lineWidth = Math.max(2, s * 0.05);
      ctx.beginPath(); ctx.moveTo(0, s * 0.2); ctx.lineTo(0, -s * 0.3); ctx.stroke();
      ctx.fillStyle = def.leaf;
      leaf(ctx, -s * 0.16, -s * 0.1, s * 0.18, -0.7);
      leaf(ctx, s * 0.16, -s * 0.18, s * 0.18, 0.7);
      ctx.fillStyle = def.color;
      for (const [tx, ty, r] of [[-s * 0.14, -s * 0.22, 0.13], [s * 0.15, -s * 0.28, 0.14], [0, -s * 0.1, 0.12]]) {
        ctx.beginPath(); ctx.arc(tx, ty, s * r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ff7a5c';
        ctx.beginPath(); ctx.arc(tx - s * 0.04, ty - s * 0.04, s * 0.04, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = def.color;
      }
    } else {
      // radish / lettuce: leafy top + visible root/veg
      ctx.fillStyle = def.leaf;
      for (let i = -1; i <= 1; i++) {
        leaf(ctx, i * s * 0.14, -s * 0.18, s * 0.2, i * 0.5);
      }
      if (cropKey === 'radish') {
        ctx.fillStyle = def.color;
        ctx.beginPath(); ctx.ellipse(0, s * 0.1, s * 0.2, s * 0.16, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.ellipse(0, s * 0.2, s * 0.12, s * 0.06, 0, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = def.color;
        ctx.beginPath(); ctx.arc(-s * 0.12, s * 0.05, s * 0.16, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(s * 0.12, s * 0.05, s * 0.16, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(0, -s * 0.04, s * 0.18, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#a8dd8a';
        ctx.beginPath(); ctx.arc(0, -s * 0.06, s * 0.09, 0, Math.PI * 2); ctx.fill();
      }
    }
    // ripe glow: a soft golden ring so ripe crops read at a glance
    ctx.strokeStyle = 'rgba(232,169,60,0.9)';
    ctx.lineWidth = Math.max(2, s * 0.05);
    ctx.setLineDash([s * 0.12, s * 0.08]);
    ctx.beginPath(); ctx.arc(0, 0, s * 0.44, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}

// One leaf: ellipse rotated by angle, centred at (x, y), length len.
function leaf(ctx, x, y, len, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.ellipse(0, 0, len, len * 0.45, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
