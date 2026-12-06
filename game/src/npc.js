// npc.js — the two animals. Corvin the crow remembers what you did: whether
// you greeted him, what you asked, and whether you traded fairly. Pippin the
// cat never speaks, but she always knows where the shiny thing is.

import { ask, say } from './state.js';

/** Corvin's opening line, chosen from his memory of you. */
export function crowGreeting(state) {
  const f = state.flags;
  if (f.crowTraded) {
    return '“The key served you well, little clockmaker? I keep my bargains. Crows always do.”';
  }
  if (f.crowAsked && f.crowGreeted) {
    return '“Back again. You greeted me proper, and you listened. Ask, or trade — I am patient. Crows are patient.”';
  }
  if (f.crowGreeted) {
    return '“Ah. Manners. Your master had manners too. Ask me something, then.”';
  }
  return '“CAW. No greeting? Your master always said good evening first. I remember everything, girl.”';
}

/** Run one crow choice. Returns nothing; it rewrites the dialogue bar. */
export function crowChoose(state, act) {
  const f = state.flags;
  if (act === 'greet') {
    f.crowGreeted = true;
    ask(state, 'Corvin', '“Good evening, Mira. There. Was that so hard? Your master taught you well — and I remember him teaching you.”',
      [{ label: '“Why did the clocks stop?”', act: 'ask' }, { label: 'Step away', act: 'leave' }]);
  } else if (act === 'ask') {
    f.crowAsked = true;
    ask(state, 'Corvin',
      f.crowGreeted
        ? '“At midnight every clock in town held its breath at once. The chime hammer is gone from your clock, and the attic door is locked. A crow notices these things.”'
        : '“Ask, ask — but you never said good evening. I remember that, too.”',
      f.hasCog && !f.crowTraded
        ? [{ label: 'Offer the shiny cog', act: 'trade' }, { label: 'Step away', act: 'leave' }]
        : [{ label: 'Step away', act: 'leave' }]);
  } else if (act === 'trade') {
    f.crowTraded = true;
    f.hasAtticKey = true;
    state.inventory = state.inventory.filter((id) => id !== 'shinyCog');
    state.inventory.push('atticKey');
    say(state, 'Corvin', '“Shiny! Oh, very shiny. A fair trade, little clockmaker.” He drops a small black key at your feet. “The attic. Mind the moon-dial — it bites the careless.”');
  } else if (act === 'thanks') {
    say(state, 'Corvin', '“Keep the town ticking, Mira. And if you find another shiny thing… you know where I sit.”');
  } else {
    state.dialogue = null;
    state.statusLine = 'Corvin watches you with one bright eye, and remembers.';
  }
}

/** What Pippin the cat tells you, without ever saying a word. */
export function catLine(state) {
  const f = state.flags;
  if (!f.drawerOpen) {
    f.catPetted = true;
    return 'Pippin purrs and bats a paw at the workbench drawer. Something inside it glints.';
  }
  if (!f.hasCog) {
    return 'Pippin nudges the open drawer with her nose. The shiny cog catches the lamplight.';
  }
  if (!f.hammerFitted) {
    return 'Pippin twines around your ankles, then stares up the attic stairs. She knows where the hammer sleeps.';
  }
  return 'Pippin curls on the warm bench, purring, as the clocks begin to wake.';
}
