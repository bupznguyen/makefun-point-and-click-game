/* hotspots.js — the three usable hotspots in the painted scene, plus the
   keeper himself, who is clickable for dialogue. Positions come from scene.js
   (LAMP_ROOM, LOGBOOK, KEY_HOOK); each hotspot carries its label, shown
   under the cursor, and its action, handled by game.js. */

'use strict';

/* Hotspot shapes: circles on the canvas, in canvas pixels. */
const HOTSPOTS = [
  { id: 'lamp', label: 'The Great Lamp', x: LAMP_ROOM.x, y: LAMP_ROOM.y, r: LAMP_ROOM.r },
  { id: 'logbook', label: 'The Logbook', x: LOGBOOK.x, y: LOGBOOK.y, r: LOGBOOK.r },
  { id: 'key', label: 'Brass Key', x: KEY_HOOK.x, y: KEY_HOOK.y, r: KEY_HOOK.r },
  { id: 'keeper', label: 'Bram, the Keeper', x: 520, y: 420, r: 62 },
];

/* The hotspot whose circle holds the point, nearest first, or null. */
function hotspotAt(px, py) {
  let best = null;
  let bestD = Infinity;
  for (const spot of HOTSPOTS) {
    const dx = px - spot.x;
    const dy = py - spot.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d <= spot.r && d < bestD) {
      best = spot;
      bestD = d;
    }
  }
  return best;
}

/* Convert a mouse event on the canvas to canvas pixels (the canvas is shown
   at its natural 1280x720, but this stays correct if it is ever scaled). */
function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

/* Show or hide the floating hotspot label next to the cursor. */
function showHotspotLabel(labelEl, spot, clientX, clientY, stageEl) {
  if (!spot) {
    labelEl.classList.add('hidden');
    return;
  }
  const stageRect = stageEl.getBoundingClientRect();
  labelEl.textContent = spot.label;
  labelEl.style.left = (clientX - stageRect.left) + 'px';
  labelEl.style.top = (clientY - stageRect.top) + 'px';
  labelEl.classList.remove('hidden');
}
