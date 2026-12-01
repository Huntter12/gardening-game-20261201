// Sagehollow Garden — render.js
// One job: draw the world — sky, lawn, paths, fence, beds, plots, crops,
// pond, pump, compost heap, scarecrow, sunflower border, pests, particles
// and the gardener. The HUD lives in hud.js. Beds are the hero.
'use strict';

function bedGeom() {
  const g = SG_CONFIG.garden;
  const bw = (g.w - (SG_CONFIG.bedsCols - 1) * SG_CONFIG.bedGapX) / SG_CONFIG.bedsCols;
  const bh = (g.h - 22 - (SG_CONFIG.bedsRows - 1) * SG_CONFIG.bedGapY) / SG_CONFIG.bedsRows;
  return { bedW: bw, bedH: bh, top: g.y + 22 };
}

function bedRect(bed) {
  const g = SG_CONFIG.garden, geo = bedGeom();
  const col = bed % SG_CONFIG.bedsCols, row = Math.floor(bed / SG_CONFIG.bedsCols);
  return {
    x: g.x + col * (geo.bedW + SG_CONFIG.bedGapX),
    y: geo.top + row * (geo.bedH + SG_CONFIG.bedGapY),
    w: geo.bedW, h: geo.bedH,
  };
}

function plotRect(bed, bx, by) {
  const b = bedRect(bed);
  const pad = 8, gap = SG_CONFIG.plotGap;
  const pw = (b.w - pad * 2 - gap) / 2;
  const ph = (b.h - pad * 2 - gap * 2) / 3;
  return { x: b.x + pad + bx * (pw + gap), y: b.y + pad + by * (ph + gap), w: pw, h: ph };
}

function plotAt(x, y) {
  // which plot (if any) sits under canvas point (x, y)
  for (let bed = 0; bed < 12; bed++) {
    for (let bx = 0; bx < 2; bx++) {
      for (let by = 0; by < 3; by++) {
        const r = plotRect(bed, bx, by);
        if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return { bed, bx, by };
      }
    }
  }
  return null;
}

function drawWorld(ctx, state, timeMs) {
  const c = SG_CONFIG.colors;
  const W = SG_CONFIG.canvasW, H = SG_CONFIG.canvasH;
  const t = timeMs / 1000;

  // --- sky: warm gradient, tinted by season ---
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  if (state.season === 'Winter') { sky.addColorStop(0, '#dfe9f2'); sky.addColorStop(0.5, '#f2ead8'); sky.addColorStop(1, '#e8dcc0'); }
  else if (state.season === 'Autumn') { sky.addColorStop(0, '#ffd98f'); sky.addColorStop(0.5, '#ffeec2'); sky.addColorStop(1, '#f7dfae'); }
  else { sky.addColorStop(0, c.skyTop); sky.addColorStop(0.5, c.skyMid); sky.addColorStop(1, c.skyBot); }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // sun with soft glow
  const sunX = 1180, sunY = 40;
  const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 60);
  glow.addColorStop(0, 'rgba(255,220,120,0.9)');
  glow.addColorStop(1, 'rgba(255,220,120,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 60, sunY - 60, 120, 120);
  ctx.fillStyle = '#ffdf80';
  ctx.beginPath(); ctx.arc(sunX, sunY, 18, 0, Math.PI * 2); ctx.fill();

  // --- lawn ---
  ctx.fillStyle = c.lawn;
  ctx.fillRect(0, SG_CONFIG.hudH, W, H - SG_CONFIG.hudH - SG_CONFIG.bottomH);
  // mown stripes
  ctx.fillStyle = c.lawnLight;
  for (let i = 0; i < 6; i++) {
    if (i % 2 === 0) ctx.fillRect(0, SG_CONFIG.hudH + i * 96, W, 48);
  }
  // grass tufts (seeded, stable)
  ctx.strokeStyle = c.lawnDark; ctx.lineWidth = 1.5;
  for (let i = 0; i < 40; i++) {
    const gx = (i * 173) % 1280, gy = 90 + ((i * 97) % 500);
    ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx - 3, gy - 6); ctx.moveTo(gx + 3, gy); ctx.lineTo(gx + 5, gy - 6); ctx.stroke();
  }

  // --- gravel paths between beds ---
  const g = SG_CONFIG.garden;
  ctx.fillStyle = c.path;
  for (let col = 1; col < SG_CONFIG.bedsCols; col++) {
    const x = g.x + col * bedGeom().bedW + (col - 1) * SG_CONFIG.bedGapX;
    ctx.fillRect(x - 2, bedGeom().top - 4, SG_CONFIG.bedGapX + 4, g.h - 18);
  }
  for (let row = 1; row < SG_CONFIG.bedsRows; row++) {
    const y = bedGeom().top + row * bedGeom().bedH + (row - 1) * SG_CONFIG.bedGapY;
    ctx.fillRect(g.x - 2, y - 2, g.w + 4, SG_CONFIG.bedGapY + 4);
  }
  // path speckles
  ctx.fillStyle = c.pathEdge;
  for (let i = 0; i < 60; i++) {
    const px = g.x + ((i * 137) % g.w), py = bedGeom().top + ((i * 89) % (g.h - 22));
    ctx.fillRect(px, py, 3, 2);
  }

  // --- wooden fence around the garden ---
  ctx.strokeStyle = c.bedWood; ctx.lineWidth = 4;
  ctx.strokeRect(g.x - 8, bedGeom().top - 26, g.w + 16, g.h + 4);
  ctx.fillStyle = c.bedWoodDark;
  for (let x = g.x - 8; x <= g.x + g.w + 8; x += 46) {
    ctx.fillRect(x, bedGeom().top - 30, 5, 10);
    ctx.fillRect(x, g.y + g.h - 16, 5, 10);
  }

  // --- sunflower border along the top fence ---
  for (let i = 0; i < 22; i++) {
    const sx = g.x + 14 + i * 41, sy = bedGeom().top - 14;
    drawMiniSunflower(ctx, sx, sy, 9 + (i % 3));
  }

  // --- beds + plots ---
  for (let bed = 0; bed < 12; bed++) {
    const b = bedRect(bed);
    ctx.fillStyle = c.bedWood;
    ctx.beginPath(); ctx.roundRect(b.x - 4, b.y - 4, b.w + 8, b.h + 8, 8); ctx.fill();
    ctx.fillStyle = c.bedWoodDark;
    ctx.beginPath(); ctx.roundRect(b.x - 4, b.y - 4, b.w + 8, 5, 4); ctx.fill();
    for (let bx = 0; bx < 2; bx++) {
      for (let by = 0; by < 3; by++) {
        const plot = state.plots[bed * 6 + by * 2 + bx];
        const r = plotRect(bed, bx, by);
        // soil
        ctx.fillStyle = soilColor(plot);
        ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 5); ctx.fill();
        // furrows
        ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 1;
        for (let f = 1; f <= 2; f++) {
          ctx.beginPath(); ctx.moveTo(r.x + 4, r.y + (r.h / 3) * f); ctx.lineTo(r.x + r.w - 4, r.y + (r.h / 3) * f); ctx.stroke();
        }
        // moisture sheen
        if (plot.moisture >= 70) {
          ctx.fillStyle = 'rgba(90,167,214,0.18)';
          ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 5); ctx.fill();
        }
        // compost flecks
        if (plot.quality > 0) {
          ctx.fillStyle = '#3f2f1a';
          for (let k = 0; k < plot.quality * 3; k++) {
            ctx.fillRect(r.x + 8 + ((k * 29 + bed * 7) % (r.w - 16)), r.y + 6 + ((k * 17) % (r.h - 12)), 3, 2);
          }
        }
        // crop
        if (plot.crop) {
          drawCrop(ctx, plot.crop, cropStage(plot), r.x + r.w / 2, r.y + r.h / 2 + 2, Math.min(r.w, r.h) * 0.95, plot.wilted);
          // growth progress dots
          ctx.fillStyle = 'rgba(255,248,231,0.85)';
          for (let d = 0; d < 4; d++) {
            ctx.beginPath();
            ctx.arc(r.x + 8 + d * 7, r.y + r.h - 7, 2.5, 0, Math.PI * 2);
            ctx.fillStyle = d <= cropStage(plot) ? '#7d9b6a' : 'rgba(255,248,231,0.6)';
            ctx.fill();
          }
        }
        // aphids
        if (plot.aphids) {
          ctx.fillStyle = '#2a2a1a';
          for (let a = 0; a < 6; a++) {
            ctx.beginPath();
            ctx.arc(r.x + r.w / 2 + Math.sin(a * 2.4 + t) * r.w * 0.3, r.y + r.h / 2 + Math.cos(a * 1.7) * r.h * 0.25, 1.8, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        // hover highlight
        if (state.hoverPlot && state.hoverPlot.bed === bed && state.hoverPlot.bx === bx && state.hoverPlot.by === by) {
          ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 5); ctx.stroke();
        }
      }
    }
  }

  // --- scarecrow (centre path) ---
  drawScarecrow(ctx, g.x + g.w / 2, bedGeom().top + g.h / 2 - 30, t);

  // --- pond + water pump (bottom-left decor strip) ---
  const pondY = SG_CONFIG.hudH + g.h + 22;
  ctx.fillStyle = '#7cc0e8';
  ctx.beginPath(); ctx.ellipse(120, pondY + 14, 78, 20, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5aa7d6';
  ctx.beginPath(); ctx.ellipse(120, pondY + 16, 66, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(105, pondY + 12, 30, 5, -0.2, 0.3, 2.4); ctx.stroke();
  // pump
  ctx.fillStyle = '#b0402e';
  ctx.fillRect(196, pondY - 6, 10, 26);
  ctx.fillStyle = '#8a2f20';
  ctx.fillRect(192, pondY - 12, 18, 8);
  ctx.strokeStyle = '#8a2f20'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(201, pondY - 12); ctx.lineTo(201, pondY - 22); ctx.lineTo(214, pondY - 22); ctx.stroke();
  ctx.fillStyle = '#3d2b1a';
  ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('POND', 120, pondY + 36);

  // --- compost heap (bottom-right decor strip) ---
  ctx.fillStyle = '#6b4a26';
  ctx.beginPath(); ctx.ellipse(830, pondY + 18, 52, 16, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#8a6136';
  ctx.beginPath(); ctx.ellipse(830, pondY + 18, 40, 11, 0, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = '#5d3f22'; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(800 + i * 18, pondY + 16); ctx.lineTo(806 + i * 16, pondY + 2); ctx.stroke();
  }
  ctx.fillStyle = '#3d2b1a';
  ctx.fillText('COMPOST', 830, pondY + 36);

  // --- pests (crows on beds) ---
  for (const pest of state.pests) {
    if (pest.kind === 'crow') {
      const r = plotRect(pest.bed, pest.bx, pest.by);
      const cx = r.x + r.w / 2, cy = r.y + r.h / 2 - 6 + Math.sin(t * 3 + pest.seed) * 1.5;
      ctx.fillStyle = '#22201e';
      ctx.beginPath(); ctx.ellipse(cx, cy, 12, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 10, cy - 6, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e8a93c';
      ctx.beginPath(); ctx.moveTo(cx + 14, cy - 7); ctx.lineTo(cx + 20, cy - 4); ctx.lineTo(cx + 14, cy - 3); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(cx + 11, cy - 7, 1.5, 0, Math.PI * 2); ctx.fill();
      // flapping wing
      ctx.fillStyle = '#33312e';
      ctx.beginPath(); ctx.ellipse(cx - 2, cy - 10 + Math.sin(t * 8 + pest.seed) * 4, 10, 4, -0.4, 0, Math.PI * 2); ctx.fill();
      // "!" marker so the player notices
      ctx.fillStyle = '#c9402e';
      ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('!', cx + 18, cy - 14);
    }
  }

  // --- pollen + butterflies ---
  for (let i = 0; i < 26; i++) {
    const px = (i * 211 + t * (6 + (i % 5))) % W;
    const py = 90 + ((i * 67) % 500) + Math.sin(t * 0.8 + i) * 6;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.75)' : 'rgba(255,220,120,0.7)';
    ctx.beginPath(); ctx.arc(px, py, i % 3 === 0 ? 2 : 1.5, 0, Math.PI * 2); ctx.fill();
  }
  for (let i = 0; i < 2; i++) {
    const bx = 300 + i * 420 + Math.sin(t * 0.7 + i * 2) * 60;
    const by = 130 + i * 60 + Math.cos(t * 1.1 + i) * 24;
    const flap = Math.sin(t * 14 + i * 3) * 0.6;
    ctx.fillStyle = i === 0 ? '#e8a93c' : '#c98ad6';
    ctx.save(); ctx.translate(bx, by); ctx.rotate(flap * 0.3);
    ctx.beginPath(); ctx.ellipse(-4, 0, 5, 3, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(4, 0, 5, 3, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // --- the gardener ---
  drawPlayer(ctx, state.player);
}

function drawMiniSunflower(ctx, x, y, s) {
  ctx.strokeStyle = '#3f7d33'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y + s); ctx.lineTo(x, y); ctx.stroke();
  ctx.fillStyle = '#f2c230';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(x + Math.cos(a) * s * 0.55, y + Math.sin(a) * s * 0.55, s * 0.32, s * 0.16, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#6b4a26';
  ctx.beginPath(); ctx.arc(x, y, s * 0.42, 0, Math.PI * 2); ctx.fill();
}

function drawScarecrow(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  // pole + crossbar
  ctx.strokeStyle = '#6f4525'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -46); ctx.moveTo(-18, -34); ctx.lineTo(18, -34); ctx.stroke();
  // shirt (terracotta) + straw poking out
  ctx.fillStyle = '#c96f3f';
  ctx.beginPath(); ctx.moveTo(-16, -34); ctx.lineTo(16, -34); ctx.lineTo(10, -8); ctx.lineTo(-10, -8); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#e8c96a'; ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath(); ctx.moveTo(i * 6, -10); ctx.lineTo(i * 8, -2); ctx.stroke();
  }
  // head: pumpkin face
  ctx.fillStyle = '#e8862e';
  ctx.beginPath(); ctx.arc(0, -44, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3d2b1a';
  ctx.beginPath(); ctx.arc(-3.5, -46, 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(3.5, -46, 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -40, 3, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  // hat
  ctx.fillStyle = '#8a5a33';
  ctx.beginPath(); ctx.ellipse(0, -52, 14, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-7, -60, 14, 9);
  ctx.restore();
}
