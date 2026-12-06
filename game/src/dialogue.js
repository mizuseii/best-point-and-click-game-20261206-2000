// dialogue.js — every line anyone says. The crow's lines live in npc.js
// (he remembers); this file holds Mira's narration, the cat's hints, and the
// choice menus that open when you talk to the crow.

/** Mira's first-person narration when she looks at something with empty hands. */
export const LOOK_LINES = {
  clock: 'The grandfather clock. Its hands froze at midnight, and its pendulum hangs still as a held breath.',
  brassKey: 'Master Elias’s brass key. It winds the grandfather clock — if the gears will turn.',
  oilCan: 'Oil, for gears that have forgotten how to move.',
  drawer: 'The workbench drawer. It sticks, the way it always did when Master was alive.',
  shinyCog: 'A cog polished bright as a new coin. Something in the room is already eyeing it.',
  cat: 'Pippin, the clockmaker’s cat. She has slept on this bench through three masters and one war.',
  crow: 'Corvin, on the windowsill. He has watched this workshop longer than I have lived in it.',
  stairs: 'The attic stairs. The door at the top is locked, and Master kept the key… somewhere.',
  moonDial: 'The moon-dial: a brass face that reads the night the way other clocks read the day.',
  chimeHammer: 'The chime hammer! The clock’s strike train is missing exactly this.',
  trunk: 'Master’s trunk. Locked. It smells of cedar and old letters.',
  stairsDown: 'Back down to the warm workshop.',
};

export const INTRO_LINE =
  'The town clocks stopped at midnight. Master Elias is gone. It is up to Mira now.';

/** What Mira says when she tries an item where it does not belong. */
export function wrongUseLine(itemName, hotspotLabel) {
  const lines = {
    brassKey: `The brass key does not fit ${hotspotLabel}. It was cut for one lock only: the clock.`,
    oilCan: `Oil will not help ${hotspotLabel}. Oil is for gears, and gears alone.`,
    shinyCog: `The shiny cog belongs in a clock — or in a crow’s collection. Not here.`,
    atticKey: `The attic key turns nothing here. It opens one door: the attic.`,
    chimeHammer: `The chime hammer fits the clock’s strike train, and nowhere else.`,
  };
  return lines[itemName] ?? `That does not work on ${hotspotLabel}.`;
}

/** The choice menu the crow offers, built from what he remembers (see npc.js). */
export function crowChoices(state) {
  const f = state.flags;
  const choices = [];
  if (!f.crowGreeted) {
    choices.push({ label: '“Good evening, Corvin.”', act: 'greet' });
  }
  choices.push({ label: '“Why did the clocks stop?”', act: 'ask' });
  if (f.hasCog && !f.crowTraded) {
    choices.push({ label: 'Offer the shiny cog', act: 'trade' });
  }
  if (f.crowTraded) {
    choices.push({ label: '“Thank you for the key.”', act: 'thanks' });
  }
  choices.push({ label: 'Step away', act: 'leave' });
  return choices;
}
