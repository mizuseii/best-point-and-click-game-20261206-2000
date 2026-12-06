// scene.js — where everything is: the two rooms, every hotspot's rectangle,
// its label, and the verb the cursor promises. Painting reads these rects;
// puzzles read these ids. Nothing here decides what happens on a click.

export const SCENE_W = 1280;
export const SCENE_H = 720;
export const FLOOR_Y = 560;
export const STRIP_Y = 608;

/**
 * One hotspot: id, rect in canvas pixels, label for the tooltip, and the
 * short verb shown beside the cursor ("Wind", "Talk", "Take"...).
 * `when` hides a hotspot once its story moment has passed.
 */
export const HOTSPOTS = {
  workshop: [
    { id: 'clock', x: 78, y: 84, w: 178, h: 476, label: 'Grandfather Clock', verb: 'Wind' },
    { id: 'brassKey', x: 396, y: 372, w: 64, h: 52, label: 'Brass Key', verb: 'Take', when: (f) => !f.hasKey },
    { id: 'oilCan', x: 762, y: 158, w: 76, h: 66, label: 'Oil Can', verb: 'Take', when: (f) => !f.hasOil },
    { id: 'drawer', x: 596, y: 424, w: 116, h: 108, label: 'Workbench Drawer', verb: 'Open' },
    { id: 'shinyCog', x: 622, y: 448, w: 62, h: 44, label: 'Shiny Cog', verb: 'Take', when: (f) => f.drawerOpen && !f.hasCog },
    { id: 'cat', x: 508, y: 344, w: 118, h: 84, label: 'Pippin the Cat', verb: 'Pet' },
    { id: 'crow', x: 968, y: 158, w: 150, h: 122, label: 'Corvin the Crow', verb: 'Talk' },
    { id: 'stairs', x: 1136, y: 272, w: 122, h: 288, label: 'Stairs to the Attic', verb: 'Climb' },
  ],
  attic: [
    { id: 'moonDial', x: 296, y: 118, w: 268, h: 252, label: 'Moon-Dial', verb: 'Read' },
    { id: 'chimeHammer', x: 706, y: 296, w: 96, h: 96, label: 'Chime Hammer', verb: 'Take', when: (f) => !f.hasHammer },
    { id: 'trunk', x: 852, y: 388, w: 224, h: 148, label: "Master's Trunk", verb: 'Open' },
    { id: 'stairsDown', x: 76, y: 396, w: 150, h: 164, label: 'Down to the Workshop', verb: 'Climb' },
  ],
};

/** The hotspots visible right now in this room, in draw order. */
export function visibleHotspots(state) {
  return HOTSPOTS[state.room].filter((h) => !h.when || h.when(state.flags));
}

/** The hotspot whose rect holds (x, y) in the current room, or null.
 * Later hotspots win: the shiny cog sits inside the drawer's rect, and the
 * cog is the thing on top. */
export function hotspotAt(state, x, y) {
  const spots = visibleHotspots(state);
  for (let i = spots.length - 1; i >= 0; i--) {
    const h = spots[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

/** Where Mira stands to use a hotspot: the middle of its base, on the floor. */
export function standPoint(hotspot) {
  return { x: hotspot.x + hotspot.w / 2, y: FLOOR_Y };
}

/** The inventory strip's slot rectangles, left to right. */
export function inventorySlots(state) {
  const slots = [];
  const n = Math.max(state.inventory.length, 2);
  for (let i = 0; i < n; i++) {
    slots.push({ x: 24 + i * 92, y: STRIP_Y + 18, w: 80, h: 76, index: i });
  }
  return slots;
}
