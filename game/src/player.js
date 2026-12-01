// Sagehollow Garden — player.js
// One job: the gardener — where they stand, how they walk, and how they
// look. The watering can is always in their hand, in every frame.
'use strict';

function makePlayer(x, y) {
  return {
    x, y,               // canvas position (feet)
    tx: x, ty: y,       // walk target
    speed: 260,         // px per second
    dir: 1,             // 1 facing right, -1 facing left
    walkPhase: 0,       // leg swing
    moving: false,
    watering: 0,        // >0 while the watering animation plays (seconds left)
    carrying: 'can',    // the gardener always carries the watering can
  };
}

function playerSetTarget(p, x, y) {
  p.tx = x; p.ty = y;
}

function playerUpdate(p, dt) {
  const dx = p.tx - p.x, dy = p.ty - p.y;
  const dist = Math.hypot(dx, dy);
  if (dist > 4) {
    const step = Math.min(dist, p.speed * dt);
    p.x += (dx / dist) * step;
    p.y += (dy / dist) * step;
    p.moving = true;
    p.walkPhase += dt * 12;
    if (Math.abs(dx) > 6) p.dir = dx > 0 ? 1 : -1;
  } else {
    p.moving = false;
  }
  if (p.watering > 0) p.watering -= dt;
}

// The gardener: straw hat, sage apron, boots, and the blue watering can
// held out in front — never out of frame, never put down.
function drawPlayer(ctx, p) {
  const bob = p.moving ? Math.sin(p.walkPhase) * 2 : Math.sin(performance.now() / 600) * 0.8;
  const tilt = p.watering > 0 ? -0.35 : 0; // can tips forward while watering
  ctx.save();
  ctx.translate(p.x, p.y + bob * 0.3);

  // soft shadow
  ctx.fillStyle = 'rgba(60,40,20,0.25)';
  ctx.beginPath(); ctx.ellipse(0, 2, 20, 6, 0, 0, Math.PI * 2); ctx.fill();

  const legSwing = p.moving ? Math.sin(p.walkPhase) * 5 : 0;
  // boots
  ctx.fillStyle = '#6f4525';
  ctx.fillRect(-9 + legSwing, -12, 7, 12);
  ctx.fillRect(2 - legSwing, -12, 7, 12);
  // body: sage apron over cream shirt
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath(); ctx.roundRect(-13, -34, 26, 24, 6); ctx.fill();
  ctx.fillStyle = '#7d9b6a';
  ctx.beginPath(); ctx.roundRect(-11, -30, 22, 20, 5); ctx.fill();
  ctx.fillStyle = '#c96f3f';
  ctx.fillRect(-11, -31, 22, 3);
  // head + straw hat
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath(); ctx.arc(0, -42, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath(); ctx.ellipse(0, -48, 16, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d9a83c';
  ctx.beginPath(); ctx.arc(0, -50, 8, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#c96f3f';
  ctx.fillRect(-8, -52, 16, 3);
  // arm + the watering can, always in hand, held out front
  const armX = p.dir * 12, canX = p.dir * 24, canY = -22;
  ctx.strokeStyle = '#f2c9a0'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(p.dir * 8, -30); ctx.lineTo(armX, canY + 4); ctx.stroke();
  ctx.save();
  ctx.translate(canX, canY);
  ctx.rotate(tilt * p.dir);
  // can body
  ctx.fillStyle = '#5aa7d6';
  ctx.beginPath(); ctx.roundRect(-9, -7, 18, 14, 4); ctx.fill();
  ctx.fillStyle = '#3f8ab5';
  ctx.beginPath(); ctx.roundRect(-9, -7, 18, 5, 4); ctx.fill();
  // spout + handle
  ctx.strokeStyle = '#3f8ab5'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(p.dir * 9, -2); ctx.lineTo(p.dir * 17, 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-p.dir * 9, -4); ctx.quadraticCurveTo(-p.dir * 16, -8, -p.dir * 13, 2); ctx.stroke();
  // rose (sprinkler head)
  ctx.fillStyle = '#7cc0e8';
  ctx.beginPath(); ctx.arc(p.dir * 18, 3, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // water droplets while watering
  if (p.watering > 0) {
    ctx.fillStyle = 'rgba(90,167,214,0.85)';
    const n = 5;
    for (let i = 0; i < n; i++) {
      const t = (performance.now() / 240 + i / n) % 1;
      ctx.beginPath();
      ctx.arc(p.dir * (20 + t * 16), -14 + t * 34, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
