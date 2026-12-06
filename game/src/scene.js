/* scene.js — paints the whole dusk scene on one canvas, layer by layer.
   Everything is drawn in code (no image files): sky, sea, cliff, lighthouse,
   the keeper, and the three hotspots. The drawing is deterministic: one small
   seeded random stream feeds the stars, waves and gull positions.
   The scene is composed into the top ~500px of the canvas so the dialogue
   box and the inventory strip never cover the keeper or the hotspots. */

'use strict';

/* A tiny seeded generator so the sky and sea paint the same every load. */
function makeSeededRandom(seed) {
  let s = seed >>> 0;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const SCENE = { width: 1280, height: 720 };

/* Pre-computed scatter so repaints never reshuffle the sky. */
const rng = makeSeededRandom(20261206);
const stars = [];
for (let i = 0; i < 90; i++) {
  stars.push({ x: rng() * 1280, y: rng() * 250, r: 0.6 + rng() * 1.5, a: 0.25 + rng() * 0.6 });
}
const waveLines = [];
for (let i = 0; i < 26; i++) {
  waveLines.push({ x: rng() * 1280, y: 335 + rng() * 70, len: 40 + rng() * 120, a: 0.05 + rng() * 0.12 });
}
const gulls = [
  { x: 300, y: 110, s: 1.0 },
  { x: 350, y: 85, s: 0.8 },
  { x: 905, y: 140, s: 0.9 },
];

/* Where the three hotspots live on the canvas (shared with hotspots.js). */
const LAMP_ROOM = { x: 640, y: 112, r: 55 };
const LOGBOOK = { x: 430, y: 448, r: 42 };
const KEY_HOOK = { x: 812, y: 378, r: 32 };

function paintSky(ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, 340);
  sky.addColorStop(0.0, '#141a38');
  sky.addColorStop(0.45, '#3a3560');
  sky.addColorStop(0.75, '#8a5570');
  sky.addColorStop(1.0, '#e08a4e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 340);

  for (const star of stars) {
    ctx.globalAlpha = star.a;
    ctx.fillStyle = '#fff6dd';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  /* Low sun sinking into the sea haze. */
  const sun = ctx.createRadialGradient(640, 322, 6, 640, 322, 130);
  sun.addColorStop(0, 'rgba(255, 214, 140, 0.95)');
  sun.addColorStop(0.35, 'rgba(255, 170, 90, 0.55)');
  sun.addColorStop(1, 'rgba(255, 150, 70, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(510, 192, 260, 260);
  ctx.fillStyle = '#ffe9b0';
  ctx.beginPath();
  ctx.arc(640, 322, 24, 0, Math.PI * 2);
  ctx.fill();

  /* Slow dusk clouds. */
  ctx.fillStyle = 'rgba(58, 48, 92, 0.55)';
  cloud(ctx, 180, 100, 1.2);
  cloud(ctx, 980, 70, 1.0);
  cloud(ctx, 700, 190, 0.8);

  /* Gulls heading home. */
  ctx.strokeStyle = 'rgba(20, 22, 44, 0.85)';
  ctx.lineWidth = 2;
  for (const g of gulls) {
    ctx.beginPath();
    ctx.moveTo(g.x - 10 * g.s, g.y);
    ctx.quadraticCurveTo(g.x - 3 * g.s, g.y - 6 * g.s, g.x, g.y);
    ctx.quadraticCurveTo(g.x + 3 * g.s, g.y - 6 * g.s, g.x + 10 * g.s, g.y);
    ctx.stroke();
  }
}

function cloud(ctx, x, y, s) {
  ctx.beginPath();
  ctx.ellipse(x, y, 90 * s, 16 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 55 * s, y + 6 * s, 70 * s, 13 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 60 * s, y + 7 * s, 60 * s, 12 * s, 0, 0, Math.PI * 2);
  ctx.fill();
}

function paintSea(ctx, t) {
  const sea = ctx.createLinearGradient(0, 330, 0, 520);
  sea.addColorStop(0, '#c97e4e');
  sea.addColorStop(0.25, '#4a4a72');
  sea.addColorStop(1, '#1c2340');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 330, 1280, 190);

  /* Sun path shimmering on the water. */
  ctx.fillStyle = 'rgba(255, 205, 130, 0.20)';
  for (let i = 0; i < 9; i++) {
    const w = 60 + i * 26;
    ctx.fillRect(640 - w / 2, 336 + i * 9, w, 5);
  }

  /* Wave strokes, gently drifting with time. */
  ctx.strokeStyle = '#aeb8d6';
  ctx.lineWidth = 2;
  for (const w of waveLines) {
    ctx.globalAlpha = w.a;
    ctx.beginPath();
    const drift = Math.sin(t / 1600 + w.y) * 8;
    ctx.moveTo(w.x + drift, w.y);
    ctx.quadraticCurveTo(w.x + drift + w.len / 2, w.y - 4, w.x + drift + w.len, w.y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function paintCliff(ctx) {
  /* The rocky headland the lighthouse stands on. */
  ctx.fillStyle = '#2c2438';
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.lineTo(0, 432);
  ctx.quadraticCurveTo(180, 408, 380, 442);
  ctx.quadraticCurveTo(560, 458, 700, 440);
  ctx.quadraticCurveTo(880, 428, 1040, 452);
  ctx.quadraticCurveTo(1180, 440, 1280, 424);
  ctx.lineTo(1280, 520);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#3a3049';
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.lineTo(0, 462);
  ctx.quadraticCurveTo(240, 438, 480, 462);
  ctx.quadraticCurveTo(760, 482, 1000, 458);
  ctx.quadraticCurveTo(1160, 448, 1280, 466);
  ctx.lineTo(1280, 520);
  ctx.closePath();
  ctx.fill();

  /* Grass tufts and pale rock flecks. */
  ctx.strokeStyle = '#57603f';
  ctx.lineWidth = 2;
  const tufts = [[120, 448], [250, 440], [520, 462], [900, 452], [1120, 446], [60, 478], [760, 470]];
  for (const [x, y] of tufts) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 5, y - 12);
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - 14);
    ctx.moveTo(x, y);
    ctx.lineTo(x + 5, y - 11);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(230, 220, 200, 0.35)';
  for (const [x, y, r] of [[200, 478, 4], [640, 492, 5], [980, 480, 4], [330, 500, 6], [1180, 492, 5]]) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintLighthouse(ctx, state) {
  const cx = 640;
  /* Tower: tapered, cream with two brick-red bands. Base at y=492. */
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.moveTo(cx - 58, 492);
  ctx.lineTo(cx - 34, 150);
  ctx.lineTo(cx + 34, 150);
  ctx.lineTo(cx + 58, 492);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#a34a3c';
  ctx.beginPath();
  ctx.moveTo(cx - 51, 390);
  ctx.lineTo(cx - 46, 320);
  ctx.lineTo(cx + 46, 320);
  ctx.lineTo(cx + 51, 390);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - 42, 260);
  ctx.lineTo(cx - 39, 215);
  ctx.lineTo(cx + 39, 215);
  ctx.lineTo(cx + 42, 260);
  ctx.closePath();
  ctx.fill();

  /* Shading on the tower's night side. */
  ctx.fillStyle = 'rgba(40, 30, 60, 0.18)';
  ctx.beginPath();
  ctx.moveTo(cx + 10, 150);
  ctx.lineTo(cx + 34, 150);
  ctx.lineTo(cx + 58, 492);
  ctx.lineTo(cx + 20, 492);
  ctx.closePath();
  ctx.fill();

  /* Gallery rail and lamp room. */
  ctx.fillStyle = '#2e2a33';
  ctx.fillRect(cx - 52, 136, 104, 16);
  ctx.fillStyle = '#3d3a44';
  ctx.fillRect(cx - 46, 92, 92, 46);
  ctx.fillStyle = state.lampLit ? '#ffe9a8' : '#20242e';
  ctx.fillRect(cx - 38, 98, 76, 34);
  ctx.strokeStyle = '#17141c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 13, 98);
  ctx.lineTo(cx - 13, 132);
  ctx.moveTo(cx + 13, 98);
  ctx.lineTo(cx + 13, 132);
  ctx.stroke();

  /* Domed cap and finial. */
  ctx.fillStyle = '#7a2f28';
  ctx.beginPath();
  ctx.moveTo(cx - 48, 92);
  ctx.quadraticCurveTo(cx, 48, cx + 48, 92);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath();
  ctx.arc(cx, 48, 5, 0, Math.PI * 2);
  ctx.fill();

  /* Door at the tower's foot. */
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.moveTo(cx - 20, 492);
  ctx.lineTo(cx - 20, 448);
  ctx.quadraticCurveTo(cx, 432, cx + 20, 448);
  ctx.lineTo(cx + 20, 492);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath();
  ctx.arc(cx + 12, 472, 3, 0, Math.PI * 2);
  ctx.fill();

  if (state.lampLit) paintBeam(ctx, cx, 112);
}

function paintBeam(ctx, x, y) {
  /* The lit lamp throws a slow beam across the dusk. */
  const glow = ctx.createRadialGradient(x, y, 8, x, y, 190);
  glow.addColorStop(0, 'rgba(255, 233, 168, 0.85)');
  glow.addColorStop(1, 'rgba(255, 233, 168, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 190, y - 190, 380, 380);

  const sweep = Math.sin(Date.now() / 2600) * 0.3;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(sweep);
  const beam = ctx.createLinearGradient(0, 0, 900, 0);
  beam.addColorStop(0, 'rgba(255, 240, 190, 0.55)');
  beam.addColorStop(1, 'rgba(255, 240, 190, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.lineTo(900, -90);
  ctx.lineTo(900, 90);
  ctx.lineTo(0, 16);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function paintLogbook(ctx, state) {
  /* A wooden lectern with the keeper's logbook, left of the door. */
  ctx.fillStyle = '#5a3d24';
  ctx.fillRect(LOGBOOK.x - 34, LOGBOOK.y + 8, 68, 10);
  ctx.fillRect(LOGBOOK.x - 6, LOGBOOK.y + 18, 12, 26);
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(LOGBOOK.x - 44, LOGBOOK.y + 40, 88, 6);

  ctx.save();
  ctx.translate(LOGBOOK.x, LOGBOOK.y);
  ctx.rotate(state.logbookOpen ? -0.06 : -0.12);
  ctx.fillStyle = '#f2e7c9';
  ctx.fillRect(-30, -22, 60, 36);
  ctx.fillStyle = '#8a2f24';
  ctx.fillRect(-30, -22, 4, 36);
  ctx.strokeStyle = 'rgba(60, 40, 30, 0.7)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-22, -14 + i * 8);
    ctx.lineTo(22, -14 + i * 8);
    ctx.stroke();
  }
  if (state.logbookOpen) {
    ctx.fillStyle = 'rgba(180, 60, 40, 0.9)';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('LIGHT IT', -22, 6);
  }
  ctx.restore();
}

function paintKeyHook(ctx, state) {
  /* An iron hook by the door; the brass key hangs there until taken. */
  ctx.strokeStyle = '#1c1820';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(KEY_HOOK.x, KEY_HOOK.y - 8, 8, Math.PI * 0.9, Math.PI * 2.1);
  ctx.stroke();
  if (state.keyTaken) return;
  ctx.save();
  ctx.translate(KEY_HOOK.x, KEY_HOOK.y + 6);
  ctx.rotate(0.15);
  ctx.strokeStyle = '#e8c96a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, -8, 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -1);
  ctx.lineTo(0, 18);
  ctx.moveTo(0, 12);
  ctx.lineTo(8, 12);
  ctx.moveTo(0, 18);
  ctx.lineTo(8, 18);
  ctx.stroke();
  ctx.restore();
  const glint = ctx.createRadialGradient(KEY_HOOK.x - 4, KEY_HOOK.y - 4, 1, KEY_HOOK.x - 4, KEY_HOOK.y - 4, 16);
  glint.addColorStop(0, 'rgba(255, 240, 180, 0.9)');
  glint.addColorStop(1, 'rgba(255, 240, 180, 0)');
  ctx.fillStyle = glint;
  ctx.beginPath();
  ctx.arc(KEY_HOOK.x - 4, KEY_HOOK.y - 4, 16, 0, Math.PI * 2);
  ctx.fill();
}

function paintKeeper(ctx, state) {
  /* Bram, the keeper: oilskin coat, flat cap, white beard, lantern at his side. */
  const x = 520;
  const ground = 478;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.beginPath();
  ctx.ellipse(x, ground + 4, 42, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  /* Coat. */
  ctx.fillStyle = '#3f4a3a';
  ctx.beginPath();
  ctx.moveTo(x - 26, ground);
  ctx.lineTo(x - 20, ground - 96);
  ctx.quadraticCurveTo(x, ground - 108, x + 20, ground - 96);
  ctx.lineTo(x + 26, ground);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2f382c';
  ctx.fillRect(x - 26, ground - 14, 52, 6);

  /* Head, beard, cap. */
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath();
  ctx.arc(x, ground - 118, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath();
  ctx.moveTo(x - 14, ground - 112);
  ctx.quadraticCurveTo(x, ground - 88, x + 14, ground - 112);
  ctx.quadraticCurveTo(x + 10, ground - 100, x, ground - 100);
  ctx.quadraticCurveTo(x - 10, ground - 100, x - 14, ground - 112);
  ctx.fill();
  ctx.fillStyle = '#2e2a26';
  ctx.beginPath();
  ctx.arc(x, ground - 128, 16, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 18, ground - 132, 36, 5);

  /* Arm holding the oil lamp (or the primed lamp, glowing, once combined). */
  ctx.strokeStyle = '#3f4a3a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 16, ground - 92);
  ctx.lineTo(x + 38, ground - 66);
  ctx.stroke();
  const lx = x + 42;
  const ly = ground - 56;
  ctx.strokeStyle = '#1c1820';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(lx, ly - 14);
  ctx.lineTo(lx, ly + 12);
  ctx.stroke();
  ctx.fillStyle = state.lampPrimed ? '#ffd97a' : '#8a6a3a';
  ctx.beginPath();
  ctx.ellipse(lx, ly - 2, 9, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  if (state.lampPrimed) {
    const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 40);
    glow.addColorStop(0, 'rgba(255, 217, 122, 0.8)');
    glow.addColorStop(1, 'rgba(255, 217, 122, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lx, ly, 40, 0, Math.PI * 2);
    ctx.fill();
  }

  /* The keeper faces the tower, watching the dark lamp room. */
  ctx.fillStyle = '#1c1820';
  ctx.beginPath();
  ctx.arc(x + 6, ground - 120, 2, 0, Math.PI * 2);
  ctx.fill();
}

/* A soft pulsing ring marks the hotspot under the cursor. */
function paintHoverRing(ctx, hotspot) {
  if (!hotspot) return;
  const pulse = 1 + Math.sin(Date.now() / 280) * 0.08;
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 217, 122, 0.95)';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 7]);
  ctx.beginPath();
  ctx.arc(hotspot.x, hotspot.y, hotspot.r * pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/* Paint one frame. `state` carries the game's flags; `hover` is the hotspot
   under the cursor, if any. */
function drawScene(canvas, state, hover) {
  const ctx = canvas.getContext('2d');
  const t = Date.now();
  paintSky(ctx);
  paintSea(ctx, t);
  paintCliff(ctx);
  paintLighthouse(ctx, state);
  paintLogbook(ctx, state);
  paintKeyHook(ctx, state);
  paintKeeper(ctx, state);
  paintHoverRing(ctx, hover);
}
