/* game.js — the game itself: state, click handling, the animation loop, and
   the win. The goal is to light the great lamp: read the logbook, take the
   brass key, combine it with the oil lamp in the satchel, then click the
   lamp room. Bram remembers what you have done and answers accordingly. */

'use strict';

const canvas = document.getElementById('scene');
const stage = document.getElementById('stage');
const lineEl = document.getElementById('line');
const speakerEl = document.getElementById('speaker');
const objectiveEl = document.getElementById('objective');
const labelEl = document.getElementById('hotspot-label');
const endingEl = document.getElementById('ending');
const endingStatsEl = document.getElementById('ending-stats');
const againBtn = document.getElementById('again');

/* The whole game state in one object, so a screenshot can set it up whole. */
function freshState() {
  return {
    logbookRead: false,
    logbookOpen: false,
    keyTaken: false,
    lampPrimed: false,
    lampLit: false,
    inventory: newInventory(),
    selectedItem: null,
    clicks: 0,
    startedAt: Date.now(),
  };
}

let state = freshState();
let hoverSpot = null;

/* Say a line in the dialogue box, with who is speaking. */
function say(text, speaker) {
  lineEl.textContent = text;
  speakerEl.textContent = speaker || 'Bram, the Keeper';
}

function refreshObjective() {
  if (state.lampLit) {
    objectiveEl.textContent = 'The light is lit. The last shift is done.';
  } else if (state.lampPrimed) {
    objectiveEl.textContent = 'Goal: click the great lamp to light it.';
  } else if (state.keyTaken) {
    objectiveEl.textContent = 'Goal: combine the brass key with the oil lamp.';
  } else if (state.logbookRead) {
    objectiveEl.textContent = 'Goal: find the brass key \u2014 oil, key, light.';
  } else {
    objectiveEl.textContent = 'Goal: light the great lamp before the fog rolls in.';
  }
}

function refreshInventory() {
  renderInventory(state.inventory, state.selectedItem, onInventoryPick);
}

/* Clicking an inventory item selects it; clicking a second item tries to
   combine the two. Only the key and the lamp combine. */
function onInventoryPick(itemId) {
  playClick();
  if (!state.selectedItem) {
    state.selectedItem = itemId;
    refreshInventory();
    return;
  }
  if (state.selectedItem === itemId) {
    state.selectedItem = null;
    refreshInventory();
    return;
  }
  const combined = combineItems(state.inventory, state.selectedItem, itemId);
  if (combined) {
    state.inventory = combined;
    state.lampPrimed = true;
    state.selectedItem = null;
    playCombine();
    say(DIALOGUE.combineDone);
    refreshObjective();
  } else {
    say(DIALOGUE.combineFail);
    state.selectedItem = null;
    playClick();
  }
  refreshInventory();
}

/* What a click on a hotspot does, by hotspot. */
function onHotspot(spot) {
  state.clicks++;
  if (spot.id === 'logbook') {
    const firstRead = !state.logbookRead;
    state.logbookRead = true;
    state.logbookOpen = true;
    playPickup();
    say(firstRead ? DIALOGUE.logbookFirst : DIALOGUE.logbookAgain);
  } else if (spot.id === 'key') {
    if (!state.keyTaken) {
      state.keyTaken = true;
      playPickup();
      say(DIALOGUE.keyFound);
    } else {
      say(keeperLineFor('key', state));
    }
  } else if (spot.id === 'lamp') {
    if (state.lampLit) {
      say(keeperLineFor('lamp', state));
    } else if (state.lampPrimed) {
      lightTheLamp();
    } else {
      playClick();
      say(keeperLineFor('lamp', state));
    }
  } else if (spot.id === 'keeper') {
    playClick();
    say(keeperLineFor('keeper', state));
  }
  refreshObjective();
}

/* The win: the beam sweeps, the ending card appears, the keeper rests. */
function lightTheLamp() {
  state.lampLit = true;
  state.inventory = state.inventory.filter((item) => item.id !== 'primedLamp');
  state.selectedItem = null;
  playLight();
  say(DIALOGUE.lampLit);
  refreshInventory();
  refreshObjective();
  const seconds = Math.max(1, Math.round((Date.now() - state.startedAt) / 1000));
  endingStatsEl.textContent =
    'Finished in ' + state.clicks + ' clicks and ' + seconds + ' seconds. ' +
    (state.logbookRead ? 'You read the logbook. ' : 'You never read the logbook. ') +
    (state.keyTaken ? 'The key is back on its hook tonight.' : '');
  setTimeout(() => endingEl.classList.remove('hidden'), 900);
}

function restart() {
  state = freshState();
  endingEl.classList.add('hidden');
  say(DIALOGUE.opening);
  refreshObjective();
  refreshInventory();
}

againBtn.addEventListener('click', () => {
  playClick();
  restart();
});

/* Mouse: hover shows the hotspot's label and a pointer cursor. */
canvas.addEventListener('mousemove', (event) => {
  const p = canvasPoint(canvas, event);
  hoverSpot = hotspotAt(p.x, p.y);
  canvas.classList.toggle('hot', hoverSpot !== null);
  showHotspotLabel(labelEl, hoverSpot, event.clientX, event.clientY, stage);
});

canvas.addEventListener('mouseleave', () => {
  hoverSpot = null;
  canvas.classList.remove('hot');
  labelEl.classList.add('hidden');
});

canvas.addEventListener('click', (event) => {
  const p = canvasPoint(canvas, event);
  const spot = hotspotAt(p.x, p.y);
  if (spot) onHotspot(spot);
});

/* Keyboard: Tab cycles the hotspots, Enter uses the focused one, so the
   whole game is playable without a mouse too. */
let focusIndex = -1;
document.addEventListener('keydown', (event) => {
  if (event.key === 'Tab') {
    event.preventDefault();
    focusIndex = (focusIndex + 1) % HOTSPOTS.length;
    hoverSpot = HOTSPOTS[focusIndex];
    canvas.classList.add('hot');
  } else if ((event.key === 'Enter' || event.key === ' ') && focusIndex >= 0) {
    event.preventDefault();
    onHotspot(HOTSPOTS[focusIndex]);
  }
});

/* The animation loop repaints the scene (waves drift, the beam sweeps). */
function frame() {
  drawScene(canvas, state, hoverSpot);
  requestAnimationFrame(frame);
}

/* Screenshot setups, for the maker's own screenshots (?shot=1..4):
   1 opening, 2 logbook read, 3 lamp primed, 4 lamp lit. */
function applyShotSetup() {
  const shot = new URLSearchParams(window.location.search).get('shot');
  if (shot === '2') {
    state.logbookRead = true;
    state.logbookOpen = true;
    say(DIALOGUE.logbookFirst);
    refreshObjective();
  } else if (shot === '3') {
    state.logbookRead = true;
    state.logbookOpen = true;
    state.keyTaken = true;
    state.lampPrimed = true;
    state.inventory = [{ ...PRIMED_LAMP }];
    say(DIALOGUE.combineDone);
    refreshObjective();
  } else if (shot === '4') {
    state.logbookRead = true;
    state.logbookOpen = true;
    state.keyTaken = true;
    state.lampPrimed = true;
    state.lampLit = true;
    state.inventory = [];
    say(DIALOGUE.lampLit);
    refreshObjective();
    endingStatsEl.textContent = 'Finished in 9 clicks and 48 seconds. You read the logbook. The key is back on its hook tonight.';
    endingEl.classList.remove('hidden');
  }
}

/* Fit the 1280x720 stage into smaller viewports (short browser windows)
   by scaling it down; clicks still land right because canvasPoint and the
   hotspot label both measure through getBoundingClientRect. */
function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720, 1);
  stage.style.transform = 'scale(' + scale + ')';
  stage.style.transformOrigin = 'top center';
}
window.addEventListener('resize', fitStage);
fitStage();

applyShotSetup();
refreshInventory();
refreshObjective();
frame();
