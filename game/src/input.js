// Sagehollow Garden — input.js
// One job: keyboard + mouse. Tracks held keys, the mouse position, and
// hands clicks (canvas coordinates) to the game. No game logic lives here.
'use strict';

function makeInput(canvas) {
  const input = {
    keys: {},            // code -> true while held
    mouse: { x: 0, y: 0, inside: false },
    onClick: null,       // (x, y, button) — set by main.js
    onKey: null,         // (code) — set by main.js, fires once per press
  };

  function canvasPos(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (canvas.width / r.width),
      y: (e.clientY - r.top) * (canvas.height / r.height),
    };
  }

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    input.keys[e.code] = true;
    if (input.onKey) input.onKey(e.code);
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => { input.keys[e.code] = false; });
  window.addEventListener('blur', () => { input.keys = {}; });

  canvas.addEventListener('mousemove', (e) => {
    const p = canvasPos(e);
    input.mouse.x = p.x; input.mouse.y = p.y; input.mouse.inside = true;
  });
  canvas.addEventListener('mouseleave', () => { input.mouse.inside = false; });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('mousedown', (e) => {
    const p = canvasPos(e);
    if (input.onClick) input.onClick(p.x, p.y, e.button);
  });

  return input;
}
