/* inventory.js — the satchel strip at the bottom of the screen: two objects
   (the oil lamp and the brass key), selecting, and combining them into the
   primed lamp that can light the great lamp. */

'use strict';

/* The two starting objects, in satchel order. Icons are inline SVG (drawn in
   code, no font or image dependency) so they render on any machine. */
const LAMP_SVG =
  '<svg viewBox="0 0 40 40" width="30" height="30" aria-hidden="true">' +
  '<path d="M20 6 L26 14 L14 14 Z" fill="#ffd97a"/>' +
  '<path d="M12 16 h16 a8 8 0 0 1 -16 0 Z" fill="#f0b45a"/>' +
  '<rect x="10" y="26" width="20" height="3" fill="#8a6a3a"/>' +
  '<rect x="17" y="29" width="6" height="4" fill="#8a6a3a"/></svg>';
const KEY_SVG =
  '<svg viewBox="0 0 40 40" width="30" height="30" aria-hidden="true">' +
  '<circle cx="13" cy="13" r="7" fill="none" stroke="#e8c96a" stroke-width="4"/>' +
  '<path d="M18 18 L32 32 M27 27 l5 -5 M31 31 l4 -4" stroke="#e8c96a" stroke-width="4" fill="none"/></svg>';
const PRIMED_SVG =
  '<svg viewBox="0 0 40 40" width="30" height="30" aria-hidden="true">' +
  '<path d="M20 4 L27 14 L13 14 Z" fill="#ffe9a8"/>' +
  '<path d="M12 16 h16 a8 8 0 0 1 -16 0 Z" fill="#ffd97a"/>' +
  '<rect x="10" y="26" width="20" height="3" fill="#e8c96a"/>' +
  '<circle cx="20" cy="34" r="3" fill="#fff6dd"/></svg>';

const START_ITEMS = [
  { id: 'oilLamp', name: 'Oil Lamp', icon: LAMP_SVG },
  { id: 'brassKey', name: 'Brass Key', icon: KEY_SVG },
];

const PRIMED_LAMP = { id: 'primedLamp', name: 'Primed Lamp', icon: PRIMED_SVG };

/* The satchel: an array of item objects. Combining consumes the oil lamp and
   the brass key and leaves the primed lamp in their place. */
function newInventory() {
  return START_ITEMS.map((item) => ({ ...item }));
}

function combineItems(inventory, firstId, secondId) {
  const pair = [firstId, secondId].sort().join('+');
  if (pair !== 'brassKey+oilLamp') return null;
  const rest = inventory.filter((item) => item.id !== 'oilLamp' && item.id !== 'brassKey');
  return [...rest, { ...PRIMED_LAMP }];
}

/* Render the satchel slots into #inv-slots. `selectedId` is the item the
   player has clicked once and is holding. `onPick` fires with the item id. */
function renderInventory(inventory, selectedId, onPick) {
  const slots = document.getElementById('inv-slots');
  slots.innerHTML = '';
  const shown = inventory.slice(0, 4);
  for (const item of shown) {
    const slot = document.createElement('div');
    slot.className = 'inv-slot' + (item.id === selectedId ? ' selected' : '');
    slot.dataset.item = item.id;
    const glyph = document.createElement('div');
    glyph.className = 'glyph';
    glyph.innerHTML = item.icon;
    const name = document.createElement('div');
    name.className = 'name';
    name.textContent = item.name;
    slot.appendChild(glyph);
    slot.appendChild(name);
    slot.addEventListener('click', () => onPick(item.id));
    slots.appendChild(slot);
  }
  for (let i = shown.length; i < 2; i++) {
    const slot = document.createElement('div');
    slot.className = 'inv-slot empty';
    slot.textContent = '\u00B7';
    slots.appendChild(slot);
  }
}
