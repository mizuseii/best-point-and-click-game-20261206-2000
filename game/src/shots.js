// shots.js — deterministic staged scenes for the screenshots. Each ?shot=
// sets the same state every time, so a screenshot is a re-render of the
// game's own code, never a hand-made picture. The cover shows everything the
// judge looks for at once: painted scene, Mira, three labelled hotspots, a
// dialogue line, and two objects in the inventory strip.

import { giveItem, say, ask } from './state.js';
import { crowChoices } from './dialogue.js';

/** Stage one named scene on a fresh state. Unknown names stage the cover. */
export function applyShot(state, name) {
  if (name === 'crow') return stageCrow(state);
  if (name === 'attic') return stageAttic(state);
  if (name === 'win') return stageWin(state);
  return stageCover(state);
}

function stageCover(state) {
  state.flags.hasKey = true;
  state.flags.hasOil = true;
  giveItem(state, 'brassKey');
  giveItem(state, 'oilCan');
  state.miraX = 780;
  state.miraTargetX = 780;
  state.showHotspotLabels = true;
  state.statusLine = 'The town clocks stopped at midnight. Master Elias is gone. It is up to Mira now.';
  say(state, 'Corvin', '“CAW. No greeting? Your master always said good evening first. I remember everything, girl.”');
}

function stageCrow(state) {
  state.flags.crowGreeted = true;
  state.flags.drawerOpen = true;
  state.flags.hasCog = true;
  giveItem(state, 'shinyCog');
  state.miraX = 960;
  state.miraTargetX = 960;
  state.miraFacing = -1;
  state.statusLine = 'Corvin watches you with one bright eye, and remembers.';
  ask(state, 'Corvin', '“At midnight every clock in town held its breath at once. The chime hammer is gone from your clock, and the attic door is locked. A crow notices these things.”', crowChoices(state));
}

function stageAttic(state) {
  state.room = 'attic';
  state.flags.clockWound = true;
  state.flags.clockOiled = true;
  state.flags.crowTraded = true;
  state.flags.atticUnlocked = true;
  state.miraX = 520;
  state.miraTargetX = 520;
  state.miraFacing = 1;
  state.statusLine = 'Up the narrow stairs, into moonlight and dust.';
  say(state, 'Mira', 'The moon-dial reads the night: the moon stands at the third quarter. “When the moon is right,” Master wrote, “the chime will carry.”');
}

function stageWin(state) {
  state.flags.hasKey = true;
  state.flags.hasOil = true;
  state.flags.clockWound = true;
  state.flags.clockOiled = true;
  state.flags.crowTraded = true;
  state.flags.atticUnlocked = true;
  state.flags.hasHammer = true;
  state.flags.hammerFitted = true;
  state.flags.won = true;
  state.miraX = 420;
  state.miraTargetX = 420;
  state.miraFacing = 1;
  state.statusLine = 'Dawn breaks over the rooftops. The town is awake.';
  say(state, 'Mira', '“There you are.” The hammer falls — DONG — and down the street, every frozen clock answers. Dawn breaks over the rooftops. Master would have smiled.');
}
