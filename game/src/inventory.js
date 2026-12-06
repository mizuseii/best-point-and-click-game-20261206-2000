// inventory.js — the strip along the bottom: which slot holds what, what a
// click selects, and the little painted icons for each object. The strip is
// drawn by painting.js; this file owns the data and the hit-testing.

import { ITEM_DEFS } from './state.js';
import { inventorySlots } from './scene.js';

/** The item id in the slot under (x, y), or null. */
export function itemAt(state, x, y) {
  const slots = inventorySlots(state);
  for (const slot of slots) {
    if (x >= slot.x && x <= slot.x + slot.w && y >= slot.y && y <= slot.y + slot.h) {
      return state.inventory[slot.index] ?? null;
    }
  }
  return null;
}

/** Click an inventory slot: select the item, or deselect it if already chosen. */
export function clickInventory(state, x, y) {
  const id = itemAt(state, x, y);
  if (!id) return false;
  state.selectedItem = state.selectedItem === id ? null : id;
  state.statusLine = state.selectedItem
    ? `${ITEM_DEFS[id].name} — ${ITEM_DEFS[id].blurb}`
    : 'Put away. What now?';
  return true;
}

/** The verb the cursor shows when an item is selected: "Use Brass Key on…". */
export function selectedVerb(state) {
  if (!state.selectedItem) return null;
  return `Use ${ITEM_DEFS[state.selectedItem].name}`;
}
