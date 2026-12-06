// puzzles.js — the puzzle chain, one rule per hotspot. Every puzzle is solved
// from the story, with the one object the story points at: the key winds the
// clock, the oil frees its gears, the crow trades shine for the attic key,
// the hammer wakes the chime. Nothing combines with anything else.

import { giveItem, takeItem, hasItem, say, ask } from './state.js';
import { LOOK_LINES, wrongUseLine } from './dialogue.js';
import { crowGreeting, crowChoose, catLine } from './npc.js';

/**
 * Use a selected inventory item on a hotspot. Returns the line Mira says.
 * The caller plays sounds from the returned `sound` field.
 */
export function useItemOn(state, itemId, hotspotId) {
  const f = state.flags;
  const bad = (sound = 'dud') => ({ line: wrongUseLine(itemId, hotspotLabel(hotspotId)), sound });
  if (hotspotId === 'clock') {
    if (itemId === 'brassKey' && !f.clockWound) {
      f.clockWound = true;
      takeItem(state, 'brassKey');
      return { line: 'The key turns. The mainspring tightens — but the pendulum will not swing. The gears are frozen solid.', sound: 'wind' };
    }
    if (itemId === 'brassKey' && f.clockWound) return { line: 'Already wound. The clock is waiting on its gears, not its spring.', sound: 'dud' };
    if (itemId === 'oilCan' && f.clockWound && !f.clockOiled) {
      f.clockOiled = true;
      takeItem(state, 'oilCan');
      return { line: 'Oil finds every frozen tooth. The pendulum shivers — and swings! Tick. Tock. But no chime answers it.', sound: 'tick' };
    }
    if (itemId === 'oilCan' && !f.clockWound) return { line: 'Oil first, and the spring still slack? Wind it first — the key is on the workbench.', sound: 'dud' };
    if (itemId === 'chimeHammer' && f.clockOiled && !f.hammerFitted) {
      f.hammerFitted = true;
      takeItem(state, 'chimeHammer');
      return winGame(state);
    }
    if (itemId === 'chimeHammer' && !f.clockOiled) return { line: 'The hammer fits — but the gears are still frozen. Oil them first.', sound: 'dud' };
    return bad();
  }
  if (hotspotId === 'crow' && itemId === 'shinyCog' && !f.crowTraded) {
    f.crowTraded = true;
    f.hasAtticKey = true;
    takeItem(state, 'shinyCog');
    giveItem(state, 'atticKey');
    say(state, 'Corvin', '“Shiny! Oh, very shiny. A fair trade, little clockmaker.” He drops a small black key at your feet. “The attic. Mind the moon-dial — it bites the careless.”');
    return { line: '', sound: 'caw' };
  }
  if (hotspotId === 'stairs' && itemId === 'atticKey' && !f.atticUnlocked) {
    f.atticUnlocked = true;
    takeItem(state, 'atticKey');
    // One click does the whole thing: unlock, then climb straight up.
    state.room = 'attic';
    state.miraX = 200;
    state.miraTargetX = 200;
    return { line: 'The little black key turns. The attic door sighs open — and Mira climbs straight up, into cold moonlight and dust.', sound: 'unlock' };
  }
  return bad();
}

function hotspotLabel(id) {
  return { clock: 'the clock', crow: 'the crow', stairs: 'the attic door', drawer: 'the drawer', cat: 'the cat' }[id] ?? 'that';
}

/** The win: every clock in town chimes again. */
function winGame(state) {
  state.flags.won = true;
  state.chimeBurst = 1;
  say(state, 'Mira', '“There you are.” The hammer falls — DONG — and down the street, every frozen clock answers. Dawn breaks over the rooftops. Master would have smiled.');
  return { line: '', sound: 'win' };
}

/**
 * Click a hotspot with empty hands (or after walking there): look, take,
 * talk, or climb. Mutates state and returns { line, sound }.
 */
export function actOnHotspot(state, hotspotId) {
  const f = state.flags;
  switch (hotspotId) {
    case 'brassKey':
      if (!f.hasKey) {
        f.hasKey = true;
        giveItem(state, 'brassKey');
        return { line: 'Taken: the brass key. It is warm from the lamp, heavy as a promise.', sound: 'take' };
      }
      return { line: LOOK_LINES.brassKey, sound: 'click' };
    case 'oilCan':
      if (!f.hasOil) {
        f.hasOil = true;
        giveItem(state, 'oilCan');
        return { line: 'Taken: the oil can. Master Elias’s oil — still half full, still smelling of wintergreen.', sound: 'take' };
      }
      return { line: LOOK_LINES.oilCan, sound: 'click' };
    case 'shinyCog':
      if (f.drawerOpen && !f.hasCog) {
        f.hasCog = true;
        giveItem(state, 'shinyCog');
        return { line: 'Taken: a cog polished bright as a new coin. Somewhere above, a crow shifts on the sill.', sound: 'take' };
      }
      return { line: LOOK_LINES.shinyCog, sound: 'click' };
    case 'drawer':
      if (!f.drawerOpen) {
        f.drawerOpen = true;
        return { line: 'The drawer sticks — then gives. Inside, one cog gleams brighter than the rest.', sound: 'drawer' };
      }
      return { line: 'The drawer is open. The shiny cog is right there, catching the light.', sound: 'click' };
    case 'cat':
      return { line: catLine(state), sound: 'purr' };
    case 'crow':
      return { line: '', sound: 'caw', talk: true };
    case 'clock': {
      if (f.won) return { line: 'The clock chimes the hour, steady as a heartbeat. The town is awake.', sound: 'chime' };
      if (!f.clockWound) return { line: 'The grandfather clock stands silent, hands frozen at midnight. It needs winding — the brass key is on the workbench.', sound: 'dud' };
      if (!f.clockOiled) return { line: 'Wound, but the pendulum hangs still. The gears are frozen — they need oil from the shelf.', sound: 'dud' };
      if (!f.hammerFitted) return { line: 'Tick. Tock. The clock keeps time again — but it cannot chime. Its hammer is missing. The attic may hold it.', sound: 'tick' };
      return { line: 'The clock chimes, warm and sure.', sound: 'chime' };
    }
    case 'stairs':
      if (!f.atticUnlocked) return { line: 'The attic door is locked. Master kept its key somewhere — and Corvin the crow collects small black keys.', sound: 'dud' };
      state.room = 'attic';
      state.miraX = 200;
      state.miraTargetX = 200;
      return { line: 'Up the narrow stairs, into moonlight and dust.', sound: 'step' };
    case 'moonDial': {
      f.dialRead = true;
      return { line: 'The moon-dial reads the night: the moon stands at the third quarter. “When the moon is right,” Master wrote, “the chime will carry.”', sound: 'click' };
    }
    case 'chimeHammer':
      if (!f.hasHammer) {
        f.hasHammer = true;
        giveItem(state, 'chimeHammer');
        return { line: 'Taken: the chime hammer, hung here since the night the clocks stopped. It belongs below, in the clock.', sound: 'take' };
      }
      return { line: LOOK_LINES.chimeHammer, sound: 'click' };
    case 'trunk':
      if (!f.trunkOpened) {
        f.trunkOpened = true;
        return { line: 'The trunk is unlocked, after all. Inside: Master’s letters, a spare pendulum, and a note — “Mira, the town will need you one midnight. Trust the crow.”', sound: 'drawer' };
      }
      return { line: 'Master’s letters, tied with string. “Trust the crow.”', sound: 'click' };
    case 'stairsDown':
      state.room = 'workshop';
      state.miraX = 1100;
      state.miraTargetX = 1100;
      return { line: 'Down to the warm workshop, hammer in hand.', sound: 'step' };
    default:
      return { line: LOOK_LINES[hotspotId] ?? 'Nothing here answers.', sound: 'click' };
  }
}

/** Open the crow's conversation (used when Mira arrives at the window). */
export function talkToCrow(state) {
  ask(state, 'Corvin', crowGreeting(state), crowMenu(state));
  return { line: '', sound: 'caw' };
}

function crowMenu(state) {
  const f = state.flags;
  const choices = [];
  if (!f.crowGreeted) choices.push({ label: '“Good evening, Corvin.”', act: 'greet' });
  choices.push({ label: '“Why did the clocks stop?”', act: 'ask' });
  if (f.hasCog && !f.crowTraded) choices.push({ label: 'Offer the shiny cog', act: 'trade' });
  if (f.crowTraded) choices.push({ label: '“Thank you for the key.”', act: 'thanks' });
  choices.push({ label: 'Step away', act: 'leave' });
  return choices;
}

/** A dialogue choice was clicked; route it (only the crow offers choices). */
export function chooseDialogue(state, act) {
  if (state.dialogue && state.dialogue.speaker === 'Corvin') crowChoose(state, act);
  else state.dialogue = null;
}
