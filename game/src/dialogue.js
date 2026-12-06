/* dialogue.js — every line Bram the keeper can say, chosen by what the
   player has already done. The keeper remembers: he never repeats his
   opening once you have read the logbook, and his last line changes once
   the lamp is primed. */

'use strict';

const DIALOGUE = {
  opening:
    "Last shift of the season. The lamp is dark, the logbook waits, and my brass key \u2014 where did I hang it?",
  lampDark:
    "The great lamp, up there. Forty years she has kept the ships off the rocks, and tonight she sits dark.",
  lampPrimed:
    "That lamp of yours is primed and ready. Take it up to the lamp room and light her \u2014 the fog is coming.",
  lampLit:
    "There she burns! Look at her go. The last shift ends the way every shift should: with light.",
  logbookFirst:
    "The logbook says it plain: \u2018Oil the wick, wind the key, light the lamp before the fog.\u2019 My own handwriting, and I still forgot.",
  logbookAgain:
    "Same page, same three words: oil, key, light. The logbook never lies, even to its own keeper.",
  keyFound:
    "There it is, on the hook by the door, where it always hangs. The brass key winds the lamp's clockwork. Take it.",
  keyTaken:
    "Key in hand. Now the oil lamp needs winding \u2014 the key and the lamp belong together, like the sea and the shore.",
  combineFail:
    "That won't fit together, and forcing it would only break something. Think: what winds a lamp?",
  combineDone:
    "Listen to her hum \u2014 the wick drinks the oil, the key winds the clockwork. She is ready. Light the lamp room!",
  keeperIdle:
    "Fog's coming in off the water. Whatever you're doing, do it before the dark swallows the rocks.",
  keeperAfterLogbook:
    "You read the logbook, good. Oil, key, light \u2014 in that order, mind.",
  keeperAfterKey:
    "You've got the key. The lamp in my satchel still needs it \u2014 combine them and she'll be ready.",
};

/* Pick the keeper's line for a click on a hotspot or on himself. */
function keeperLineFor(target, state) {
  if (target === 'lamp') {
    if (state.lampLit) return DIALOGUE.lampLit;
    if (state.lampPrimed) return DIALOGUE.lampPrimed;
    return DIALOGUE.lampDark;
  }
  if (target === 'logbook') {
    if (state.logbookRead) return DIALOGUE.logbookAgain;
    return DIALOGUE.logbookFirst;
  }
  if (target === 'key') {
    if (state.keyTaken) return DIALOGUE.keyTaken;
    return DIALOGUE.keyFound;
  }
  if (target === 'keeper') {
    if (state.lampLit) return DIALOGUE.lampLit;
    if (state.lampPrimed) return DIALOGUE.lampPrimed;
    if (state.keyTaken) return DIALOGUE.keeperAfterKey;
    if (state.logbookRead) return DIALOGUE.keeperAfterLogbook;
    return DIALOGUE.keeperIdle;
  }
  return DIALOGUE.keeperIdle;
}
