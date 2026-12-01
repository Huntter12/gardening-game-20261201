// Sagehollow Garden — hud.js
// One job: everything drawn on top of the world — the top bar (coins,
// season calendar, objective), the sidebar (seed pouch, harvest basket,
// garden notes), the bottom hotbar, the seed shop overlay and messages.
// All click targets are exposed as rects for main.js.
'use strict';

function hudLayout() {
  const sb = SG_CONFIG.sidebar;
  return {
    topBar: { x: 0, y: 0, w: SG_CONFIG.canvasW, h: SG_CONFIG.hudH },
    sidebar: sb,
    bottomBar: { x: 0, y: SG_CONFIG.canvasH - SG_CONFIG.bottomH, w: SG_CONFIG.canvasW, h: SG_CONFIG.bottomH },
    endDay: { x: 1088, y: SG_CONFIG.canvasH - 62, w: 168, h: 52 },
    shopBtn: { x: sb.x + 12, y: sb.y + sb.h - 52, w: sb.w - 24, h: 40 },
  };
}

function hotbarSlots() {
  const slots = [];
  const y = SG_CONFIG.canvasH - 62;
  for (let i = 0; i < 6; i++) {
    slots.push({ x: 24 + i * 72, y, w: 64, h: 52, key: SG_CONFIG.cropOrder[i], num: i + 1 });
  }
  // tool slots: watering can (Q) and shovel (X)
  slots.push({ x: 24 + 6 * 72 + 12, y, w: 64, h: 52, key: 'can', num: 'Q' });
  slots.push({ x: 24 + 7 * 72 + 12, y, w: 64, h: 52, key: 'shovel', num: 'X' });
  return slots;
}

function shopItemRects() {
  const items = [
    ...SG_CONFIG.cropOrder.map((k) => ({ kind: 'seed', key: k })),
    { kind: 'compost', key: 'compost' },
    { kind: 'scarecrow', key: 'scarecrow' },
  ];
  const panel = { x: 360, y: 96, w: 560, h: 480 };
  return items.map((it, i) => ({
    ...it,
    rect: { x: panel.x + 24, y: panel.y + 86 + i * 46, w: panel.w - 48, h: 40 },
  }));
}

function drawHud(ctx, state) {
  const c = SG_CONFIG.colors;
  const L = hudLayout();
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';

  // ---- top bar ----
  ctx.fillStyle = c.hudBg;
  ctx.fillRect(0, 0, SG_CONFIG.canvasW, SG_CONFIG.hudH);
  ctx.fillStyle = c.hudBorder;
  ctx.fillRect(0, SG_CONFIG.hudH - 3, SG_CONFIG.canvasW, 3);
  drawMiniSunflower(ctx, 34, 36, 16);
  ctx.fillStyle = c.ink;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('SAGEHOLLOW GARDEN', 58, 32);
  ctx.font = '12px sans-serif';
  ctx.fillStyle = c.inkSoft;
  ctx.fillText('a four-season garden', 58, 52);

  // coins
  ctx.fillStyle = c.gold;
  ctx.beginPath(); ctx.arc(398, 30, 14, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b57e1e'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#7a5510';
  ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('¢', 398, 35);
  ctx.textAlign = 'left';
  ctx.fillStyle = c.ink;
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(String(state.coins), 418, 37);
  ctx.font = '11px sans-serif'; ctx.fillStyle = c.inkSoft;
  ctx.fillText('coins', 418, 54);

  // ---- season calendar strip (centre) ----
  const calX = 486, calY = 6, cellW = 88, cellH = 44;
  const seasonIdx = SG_CONFIG.seasons.indexOf(state.season);
  SG_CONFIG.seasons.forEach((s, i) => {
    const x = calX + i * (cellW + 6);
    const active = i === seasonIdx;
    ctx.fillStyle = active ? seasonColor(s) : 'rgba(0,0,0,0.07)';
    ctx.beginPath(); ctx.roundRect(x, calY, cellW, cellH, 8); ctx.fill();
    ctx.strokeStyle = active ? c.ink : 'rgba(0,0,0,0.15)'; ctx.lineWidth = active ? 2.5 : 1;
    ctx.beginPath(); ctx.roundRect(x, calY, cellW, cellH, 8); ctx.stroke();
    ctx.fillStyle = active ? '#fff' : c.inkSoft;
    ctx.font = (active ? 'bold ' : '') + '13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(s, x + cellW / 2, calY + 17);
    // day dots: 7 days per season
    for (let d = 0; d < 7; d++) {
      const done = i < seasonIdx || (i === seasonIdx && d < state.dayInSeason - 1);
      const cur = i === seasonIdx && d === state.dayInSeason - 1;
      ctx.fillStyle = cur ? '#fff' : done ? 'rgba(255,255,255,0.85)' : 'rgba(0,0,0,0.18)';
      ctx.beginPath(); ctx.arc(x + 11 + d * 11, calY + 33, cur ? 4.5 : 3.5, 0, Math.PI * 2); ctx.fill();
      if (cur) { ctx.strokeStyle = c.ink; ctx.lineWidth = 1.5; ctx.stroke(); }
    }
    ctx.textAlign = 'left';
  });
  // day + bonus line, inside the top bar under the strip
  ctx.fillStyle = c.ink;
  ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
  const bonusKey = SG_CONFIG.seasonBonus[state.season];
  ctx.fillText(`Day ${state.dayInSeason} of 7  •  ${state.season} bonus: ${cropDef(bonusKey).name} grows 2x`, calX + (cellW * 4 + 18) / 2, calY + cellH + 16);
  ctx.textAlign = 'left';

  // ---- objective (right) ----
  const obj = currentObjective(state);
  ctx.fillStyle = c.ink; ctx.font = 'bold 13px sans-serif';
  ctx.fillText('OBJECTIVE', 900, 26);
  ctx.font = '13px sans-serif'; ctx.fillStyle = obj.done ? '#3f7d33' : c.inkSoft;
  const harvested = state.harvestedTotal;
  ctx.fillText(`${obj.text}  (${harvested}/${obj.target})`, 900, 46);
  ctx.fillStyle = obj.done ? '#3f7d33' : c.terracotta;
  ctx.fillRect(900, 54, 150 * Math.min(1, harvested / obj.target), 5);
  ctx.strokeStyle = 'rgba(0,0,0,0.2)';
  ctx.strokeRect(900, 54, 150, 5);

  drawSidebar(ctx, state);
  drawBottomBar(ctx, state);
  if (state.shopOpen) drawShop(ctx, state);
  if (state.toast && state.toastUntil > performance.now()) {
    drawToast(ctx, state.toast);
  }
}

function seasonColor(s) {
  return { Spring: '#7d9b6a', Summer: '#e8a93c', Autumn: '#c96f3f', Winter: '#7fa3b8' }[s];
}

function currentObjective(state) {
  const o = SG_CONFIG.objectives.find((x) => x.season === state.season) || SG_CONFIG.objectives[0];
  return { ...o, done: state.harvestedTotal >= o.target };
}

function drawSidebar(ctx, state) {
  const c = SG_CONFIG.colors;
  const sb = SG_CONFIG.sidebar;
  ctx.fillStyle = c.panelBg;
  ctx.beginPath(); ctx.roundRect(sb.x, sb.y, sb.w, sb.h, 12); ctx.fill();
  ctx.strokeStyle = c.hudBorder; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(sb.x, sb.y, sb.w, sb.h, 12); ctx.stroke();

  let y = sb.y + 26;
  ctx.fillStyle = c.ink; ctx.font = 'bold 14px sans-serif';
  ctx.fillText('SEED POUCH', sb.x + 16, y);
  ctx.font = '11px sans-serif'; ctx.fillStyle = c.inkSoft;
  ctx.fillText('press 1–6 to pick a seed', sb.x + 150, y);
  y += 12;
  // seed rows
  SG_CONFIG.cropOrder.forEach((key, i) => {
    const def = cropDef(key);
    const rowY = y + i * 34;
    const selected = state.tool === key;
    if (selected) {
      ctx.fillStyle = 'rgba(125,155,106,0.25)';
      ctx.beginPath(); ctx.roundRect(sb.x + 8, rowY - 4, sb.w - 16, 30, 6); ctx.fill();
    }
    drawCrop(ctx, key, 3, sb.x + 34, rowY + 12, 22, false);
    ctx.fillStyle = c.ink; ctx.font = '13px sans-serif';
    ctx.fillText(def.name, sb.x + 52, rowY + 13);
    ctx.fillStyle = c.inkSoft; ctx.font = '10px sans-serif';
    ctx.fillText(def.desc, sb.x + 52, rowY + 27);
    ctx.fillStyle = c.ink; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'right';
    ctx.fillText(`x${state.seeds[key]}`, sb.x + sb.w - 66, rowY + 16);
    ctx.fillStyle = c.inkSoft; ctx.font = '11px sans-serif';
    ctx.fillText(`¢${def.price}`, sb.x + sb.w - 20, rowY + 16);
    ctx.textAlign = 'left';
    // key hint
    ctx.fillStyle = c.inkSoft; ctx.font = 'bold 11px sans-serif';
    ctx.fillText(String(i + 1), sb.x + 14, rowY + 16);
  });
  y += 6 * 34 + 10;

  // harvest basket
  ctx.fillStyle = c.ink; ctx.font = 'bold 14px sans-serif';
  ctx.fillText('HARVEST BASKET', sb.x + 16, y);
  ctx.font = '11px sans-serif'; ctx.fillStyle = c.inkSoft;
  ctx.fillText('sold automatically at dusk', sb.x + 150, y);
  y += 22;
  const basketKeys = SG_CONFIG.cropOrder.filter((k) => state.basket[k] > 0);
  if (basketKeys.length === 0) {
    ctx.fillStyle = c.inkSoft; ctx.font = '12px sans-serif';
    ctx.fillText('Empty — harvest a ripe crop!', sb.x + 16, y);
    y += 20;
  } else {
    basketKeys.forEach((key) => {
      drawCrop(ctx, key, 3, sb.x + 34, y + 2, 20, false);
      ctx.fillStyle = c.ink; ctx.font = '13px sans-serif';
      ctx.fillText(`${cropDef(key).name}  x${state.basket[key]}`, sb.x + 52, y + 6);
      ctx.fillStyle = c.inkSoft; ctx.font = '11px sans-serif';
      ctx.fillText(`worth ¢${state.basket[key] * cropDef(key).sell}`, sb.x + 210, y + 6);
      y += 24;
    });
  }
  y += 8;
  // garden notes
  ctx.fillStyle = c.ink; ctx.font = 'bold 14px sans-serif';
  ctx.fillText('GARDEN NOTES', sb.x + 16, y);
  y += 20;
  ctx.fillStyle = c.inkSoft; ctx.font = '12px sans-serif';
  const notes = [
    `Scarecrow: ${state.scarecrow ? 'standing guard' : 'not built (buy in shop)'}`,
    `Compost in soil: ${countComposted(state)} plots enriched`,
    `Pests about: ${state.pests.length} — click a crow to shoo it`,
  ];
  for (const n of notes) {
    ctx.fillText('• ' + n, sb.x + 16, y);
    y += 17;
  }

  // shop button
  const b = hudLayout().shopBtn;
  ctx.fillStyle = c.terracotta;
  ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 8); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('SEED SHOP  (E)', b.x + b.w / 2, b.y + 26);
  ctx.textAlign = 'left';
}

function countComposted(state) {
  return state.plots.filter((p) => p.quality > 0).length;
}

function drawBottomBar(ctx, state) {
  const c = SG_CONFIG.colors;
  const L = hudLayout();
  ctx.fillStyle = c.hudBg;
  ctx.fillRect(0, L.bottomBar.y, L.bottomBar.w, L.bottomBar.h);
  ctx.fillStyle = c.hudBorder;
  ctx.fillRect(0, L.bottomBar.y, L.bottomBar.w, 3);

  // hotbar slots
  for (const s of hotbarSlots()) {
    const selected = state.tool === s.key;
    ctx.fillStyle = selected ? '#fff' : 'rgba(0,0,0,0.06)';
    ctx.beginPath(); ctx.roundRect(s.x, s.y, s.w, s.h, 8); ctx.fill();
    ctx.strokeStyle = selected ? c.terracotta : 'rgba(0,0,0,0.25)';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    ctx.beginPath(); ctx.roundRect(s.x, s.y, s.w, s.h, 8); ctx.stroke();
    if (s.key === 'can') {
      drawCanIcon(ctx, s.x + s.w / 2, s.y + 26);
    } else if (s.key === 'shovel') {
      drawShovelIcon(ctx, s.x + s.w / 2, s.y + 26);
    } else {
      drawCrop(ctx, s.key, 3, s.x + s.w / 2, s.y + 24, 26, false);
      ctx.fillStyle = c.ink; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'right';
      ctx.fillText(`x${state.seeds[s.key]}`, s.x + s.w - 6, s.y + s.h - 6);
      ctx.textAlign = 'left';
    }
    ctx.fillStyle = c.inkSoft; ctx.font = 'bold 10px sans-serif';
    ctx.fillText(String(s.num), s.x + 5, s.y + 12);
  }
  // tool hint
  ctx.fillStyle = c.inkSoft; ctx.font = '12px sans-serif';
  const toolName = state.tool === 'can' ? 'Watering can — click a crop to water it' :
    state.tool === 'shovel' ? 'Shovel — click a plot to clear it' :
    `${cropDef(state.tool).name} seeds — click an empty plot to plant`;
  ctx.fillText(toolName, 640, SG_CONFIG.canvasH - 42);
  ctx.fillText('WASD / click to walk  •  Space: end day  •  M: mute', 640, SG_CONFIG.canvasH - 22);

  // End Day button
  const b = L.endDay;
  ctx.fillStyle = '#3f7d33';
  ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 10); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('END DAY  (Space)', b.x + b.w / 2, b.y + 32);
  ctx.textAlign = 'left';
}

function drawCanIcon(ctx, x, y) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#5aa7d6';
  ctx.beginPath(); ctx.roundRect(-10, -8, 20, 15, 4); ctx.fill();
  ctx.strokeStyle = '#3f8ab5'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(10, -2); ctx.lineTo(18, 3); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-10, -5); ctx.quadraticCurveTo(-17, -9, -14, 2); ctx.stroke();
  ctx.fillStyle = '#7cc0e8';
  ctx.beginPath(); ctx.arc(19, 4, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawShovelIcon(ctx, x, y) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.6);
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(0, 6); ctx.stroke();
  ctx.fillStyle = '#9aa0a6';
  ctx.beginPath(); ctx.moveTo(-6, 6); ctx.lineTo(6, 6); ctx.lineTo(0, 16); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawShop(ctx, state) {
  const c = SG_CONFIG.colors;
  ctx.fillStyle = 'rgba(40,25,10,0.45)';
  ctx.fillRect(0, 0, SG_CONFIG.canvasW, SG_CONFIG.canvasH);
  const panel = { x: 360, y: 96, w: 560, h: 480 };
  ctx.fillStyle = c.panelBg;
  ctx.beginPath(); ctx.roundRect(panel.x, panel.y, panel.w, panel.h, 14); ctx.fill();
  ctx.strokeStyle = c.hudBorder; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(panel.x, panel.y, panel.w, panel.h, 14); ctx.stroke();
  ctx.fillStyle = c.ink; ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('SEED SHOP', panel.x + 24, panel.y + 36);
  ctx.font = '13px sans-serif'; ctx.fillStyle = c.inkSoft;
  ctx.fillText(`Your coins: ¢${state.coins}   •   E or click outside to close`, panel.x + 24, panel.y + 58);
  ctx.fillStyle = c.hudBorder;
  ctx.fillRect(panel.x + 24, panel.y + 68, panel.w - 48, 2);

  for (const item of shopItemRects()) {
    const r = item.rect;
    const affordable = item.kind === 'seed' ? state.coins >= cropDef(item.key).price :
      item.kind === 'compost' ? state.coins >= SG_CONFIG.compostPrice :
      state.coins >= SG_CONFIG.scarecrowPrice;
    ctx.fillStyle = affordable ? 'rgba(125,155,106,0.14)' : 'rgba(0,0,0,0.05)';
    ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 8); ctx.fill();
    if (item.kind === 'seed') {
      drawCrop(ctx, item.key, 3, r.x + 24, r.y + 20, 26, false);
      const def = cropDef(item.key);
      ctx.fillStyle = c.ink; ctx.font = 'bold 14px sans-serif';
      ctx.fillText(def.name, r.x + 46, r.y + 18);
      ctx.fillStyle = c.inkSoft; ctx.font = '12px sans-serif';
      ctx.fillText(`${def.desc}  •  sells for ¢${def.sell}  •  you own ${state.seeds[item.key]}`, r.x + 46, r.y + 33);
      ctx.fillStyle = c.ink; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'right';
      ctx.fillText(`¢${def.price}`, r.x + r.w - 16, r.y + 25);
      ctx.textAlign = 'left';
    } else if (item.kind === 'compost') {
      ctx.fillStyle = '#6b4a26';
      ctx.beginPath(); ctx.ellipse(r.x + 24, r.y + 24, 14, 8, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = c.ink; ctx.font = 'bold 14px sans-serif';
      ctx.fillText('Compost', r.x + 46, r.y + 18);
      ctx.fillStyle = c.inkSoft; ctx.font = '12px sans-serif';
      ctx.fillText('Click a plot with compost to enrich soil (+1 yield)  •  you own ' + state.compost, r.x + 46, r.y + 33);
      ctx.fillStyle = c.ink; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'right';
      ctx.fillText(`¢${SG_CONFIG.compostPrice}`, r.x + r.w - 16, r.y + 25);
      ctx.textAlign = 'left';
    } else {
      ctx.save();
      ctx.translate(r.x + 24, r.y + 36);
      ctx.scale(0.6, 0.6);
      drawScarecrow(ctx, 0, 0, 0);
      ctx.restore();
      ctx.fillStyle = c.ink; ctx.font = 'bold 14px sans-serif';
      ctx.fillText('Scarecrow', r.x + 46, r.y + 18);
      ctx.fillStyle = c.inkSoft; ctx.font = '12px sans-serif';
      ctx.fillText(state.scarecrow ? 'Already standing guard in the garden' : 'Keeps crows off nearby beds', r.x + 46, r.y + 33);
      ctx.fillStyle = c.ink; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'right';
      ctx.fillText(state.scarecrow ? 'OWNED' : `¢${SG_CONFIG.scarecrowPrice}`, r.x + r.w - 16, r.y + 25);
      ctx.textAlign = 'left';
    }
  }
  ctx.fillStyle = c.inkSoft; ctx.font = '12px sans-serif';
  ctx.fillText('Tip: plant the season bonus crop — it grows twice as fast.', panel.x + 24, panel.y + panel.h - 16);
}

function drawToast(ctx, text) {
  ctx.save();
  ctx.font = 'bold 15px sans-serif';
  const w = ctx.measureText(text).width + 36;
  const x = (SG_CONFIG.canvasW - w) / 2, y = SG_CONFIG.hudH + 12;
  ctx.fillStyle = 'rgba(61,43,26,0.92)';
  ctx.beginPath(); ctx.roundRect(x, y, w, 34, 17); ctx.fill();
  ctx.fillStyle = '#fff8e7'; ctx.textAlign = 'center';
  ctx.fillText(text, SG_CONFIG.canvasW / 2, y + 22);
  ctx.restore();
}
