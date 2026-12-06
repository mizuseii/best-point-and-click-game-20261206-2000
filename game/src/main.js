// main.js — the boot and the loop: one canvas, one state, one frame at a
// time. Input comes in here (mouse, keyboard, ?shot=), the walk runs here,
// and every module above is called from here. Nothing is drawn anywhere else.

import { createGameState, say, closeDialogue, ITEM_DEFS } from './state.js';
import { SCENE_W, SCENE_H, STRIP_Y, hotspotAt, standPoint } from './scene.js';
import { drawGame, dialogueChoiceRects } from './painting.js';
import { clickInventory } from './inventory.js';
import { actOnHotspot, useItemOn, talkToCrow, chooseDialogue } from './puzzles.js';
import { unlockAudio, playSound, setMuted } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

let state = createGameState();
let lastTime = performance.now();
let shotReady = false;

const MUTE_RECT = { x: SCENE_W - 116, y: 12, w: 100, h: 34 };

/** Canvas pixels from a mouse event (the CSS scales the canvas). */
function eventPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * SCENE_W,
    y: ((event.clientY - rect.top) / rect.height) * SCENE_H,
  };
}

function inRect(p, r) {
  return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}

/** Run the action Mira walked to: use an item, talk, or act. */
function arrive() {
  const pending = state.pendingAction;
  state.pendingAction = null;
  state.miraWalking = false;
  if (!pending) return;
  let result;
  if (pending.useItem) {
    result = useItemOn(state, pending.useItem, pending.hotspotId);
    if (result.line) say(state, 'Mira', result.line);
  } else if (pending.hotspotId === 'crow') {
    result = talkToCrow(state);
  } else {
    result = actOnHotspot(state, pending.hotspotId);
    if (result.line) say(state, 'Mira', result.line);
    if (result.talk) talkToCrow(state);
  }
  if (result && result.sound) playSound(state, result.sound);
  announce();
}

/** Mirror the latest line to the screen-reader status element. */
function announce() {
  if (!statusEl) return;
  statusEl.textContent = state.dialogue
    ? `${state.dialogue.speaker}: ${state.dialogue.text}`
    : state.statusLine;
}

function handleClick(event) {
  unlockAudio(state);
  const p = eventPoint(event);
  state.mouseX = p.x;
  state.mouseY = p.y;

  // The win screen: any click starts a new night.
  if (state.flags.won) {
    state = createGameState();
    announce();
    return;
  }
  // Mute toggle.
  if (inRect(p, MUTE_RECT)) {
    setMuted(state, !state.muted);
    playSound(state, 'click');
    return;
  }
  // Dialogue choices eat the click first.
  const choices = dialogueChoiceRects(state);
  for (const r of choices) {
    if (inRect(p, r)) {
      playSound(state, 'click');
      chooseDialogue(state, r.choice.act);
      announce();
      return;
    }
  }
  // An open line with no choices: click anywhere to put it away.
  if (state.dialogue) {
    closeDialogue(state);
    return;
  }
  // The inventory strip: pick an object up or put it away.
  if (p.y >= STRIP_Y && clickInventory(state, p.x, p.y)) {
    playSound(state, 'click');
    announce();
    return;
  }
  // The room: walk to the hotspot, then act on it.
  const hotspot = hotspotAt(state, p.x, p.y);
  if (hotspot) {
    const stand = standPoint(hotspot);
    state.miraTargetX = stand.x;
    state.miraFacing = stand.x >= state.miraX ? 1 : -1;
    state.pendingAction = { hotspotId: hotspot.id, useItem: state.selectedItem };
    state.miraWalking = true;
    state.statusLine = state.selectedItem
      ? `Mira crosses to the ${hotspot.label.toLowerCase()} with the ${ITEM_DEFS[state.selectedItem].name.toLowerCase()}…`
      : `Mira crosses to the ${hotspot.label.toLowerCase()}…`;
    // Already standing there: act at once, never leave the player waiting.
    if (Math.abs(state.miraX - stand.x) < 60) arrive();
    return;
  }
  // Clicked empty floor: Mira walks there, nothing more.
  state.miraTargetX = Math.max(40, Math.min(SCENE_W - 40, p.x));
  state.miraFacing = state.miraTargetX >= state.miraX ? 1 : -1;
  state.miraWalking = true;
  state.pendingAction = null;
}

function handleMove(event) {
  const p = eventPoint(event);
  state.mouseX = p.x;
  state.mouseY = p.y;
  state.hoverHotspot = hotspotAt(state, p.x, p.y);
  canvas.style.cursor = state.hoverHotspot || p.y >= STRIP_Y ? 'pointer' : 'default';
}

function handleKey(event) {
  if (event.key === 'Escape' && state.dialogue) {
    closeDialogue(state);
    return;
  }
  if (event.key === 'm' || event.key === 'M') {
    setMuted(state, !state.muted);
    return;
  }
  const n = Number.parseInt(event.key, 10);
  if (n >= 1 && n <= state.inventory.length) {
    const id = state.inventory[n - 1];
    state.selectedItem = state.selectedItem === id ? null : id;
    state.statusLine = state.selectedItem ? `${ITEM_DEFS[id].name} — ${ITEM_DEFS[id].blurb}` : 'Put away. What now?';
  }
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  state.time += dt;
  // Mira's walk: 260 px a second, with a little bob.
  if (state.miraWalking) {
    const dx = state.miraTargetX - state.miraX;
    const step = 260 * dt;
    state.walkBob += dt * 9;
    if (Math.abs(dx) <= step) {
      state.miraX = state.miraTargetX;
      if (state.pendingAction) arrive();
      else state.miraWalking = false;
    } else {
      state.miraX += Math.sign(dx) * step;
    }
  }
  drawGame(ctx, state);
  if (!shotReady) {
    shotReady = true;
    window.__shotReady = true;
  }
  requestAnimationFrame(frame);
}

canvas.addEventListener('click', handleClick);
canvas.addEventListener('mousemove', handleMove);
document.addEventListener('keydown', handleKey);

// Deterministic staged scenes for screenshots: ?shot=cover|crow|attic|win
const params = new URLSearchParams(window.location.search);
if (params.has('shot')) applyShot(state, params.get('shot'));

// For live probing (and the screenshot script): the state, in the open.
window.__clockcat = { get state() { return state; } };

announce();
requestAnimationFrame(frame);
