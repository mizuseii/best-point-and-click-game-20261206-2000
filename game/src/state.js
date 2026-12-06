// state.js — the whole game state in one small factory, plus the tiny helpers
// every other module uses to read it. No drawing here, no rules here: just data.

export function createGameState() {
  return {
    room: 'workshop',          // 'workshop' | 'attic'
    miraX: 640,                // Mira's feet, canvas x
    miraTargetX: 640,          // where she is walking to (null when idle)
    miraFacing: 1,             // 1 right, -1 left
    miraWalking: false,
    walkBob: 0,
    pendingAction: null,       // { kind, hotspotId } run when Mira arrives
    selectedItem: null,        // inventory id, or null
    inventory: [],             // item ids in strip order
    dialogue: null,            // { speaker, text, choices } or null
    statusLine: 'The town clocks stopped at midnight. Master Elias is gone. It is up to Mira now.',
    hoverHotspot: null,        // hotspot id under the mouse, or null
    mouseX: 0,
    mouseY: 0,
    showHotspotLabels: false,  // true in the cover screenshot
    muted: false,
    chimeBurst: 0,             // counts down while the win chimes ring
    time: 0,                   // seconds since boot, drives idle animation
    // Story flags — the crow reads these and remembers what you did.
    flags: {
      hasKey: false,
      hasOil: false,
      clockWound: false,
      clockOiled: false,
      drawerOpen: false,
      hasCog: false,
      crowGreeted: false,
      crowAsked: false,
      crowTraded: false,
      hasAtticKey: false,
      atticUnlocked: false,
      hasHammer: false,
      hammerFitted: false,
      catPetted: false,
      trunkOpened: false,
      dialRead: false,
      won: false,
    },
  };
}

/** The items the inventory strip can hold, in the order they are drawn. */
export const ITEM_DEFS = {
  brassKey: { name: 'Brass Key', blurb: 'Heavy, warm, cut for the grandfather clock.' },
  oilCan: { name: 'Oil Can', blurb: 'Master Elias’s oil can. Still half full.' },
  shinyCog: { name: 'Shiny Cog', blurb: 'A cog polished bright as a coin. Crows love shiny things.' },
  atticKey: { name: 'Attic Key', blurb: 'Small, black, cold. Corvin dropped it from his beak.' },
  chimeHammer: { name: 'Chime Hammer', blurb: 'The clock’s missing hammer. It fits the strike train.' },
};

/** Add an item once; returns true when it was new. */
export function giveItem(state, id) {
  if (state.inventory.includes(id)) return false;
  state.inventory.push(id);
  return true;
}

/** Remove an item; returns true when it was held. */
export function takeItem(state, id) {
  const at = state.inventory.indexOf(id);
  if (at < 0) return false;
  state.inventory.splice(at, 1);
  if (state.selectedItem === id) state.selectedItem = null;
  return true;
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

/** Say one line in the dialogue bar (no choices). */
export function say(state, speaker, text) {
  state.dialogue = { speaker, text, choices: [] };
}

/** Open a dialogue bar with clickable choices. */
export function ask(state, speaker, text, choices) {
  state.dialogue = { speaker, text, choices };
}

export function closeDialogue(state) {
  state.dialogue = null;
}
