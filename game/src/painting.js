// painting.js — every pixel of the game is drawn here, on one canvas, with
// no image files at all: the workshop, the attic, Mira, Pippin, Corvin, the
// clock, the inventory strip, the dialogue bar, and the win dawn. A painter's
// palette, a few helpers, and one draw function per thing.

import { SCENE_W, SCENE_H, FLOOR_Y, STRIP_Y, visibleHotspots, inventorySlots } from './scene.js';
import { ITEM_DEFS } from './state.js';

const INK = '#241a12';
const GOLD = '#e8b64c';
const GOLD_DIM = '#b98a2e';
const CREAM = '#f3e6c8';
const NIGHT = '#1b1530';
const LAMP = '#ffca6a';

/** Word-wrap text to fit maxWidth; returns the lines. */
export function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** The choice buttons of the open dialogue, in canvas pixels (hit-test + draw share these).
 * With choices the bar narrows to the left so Mira stays visible beside it. */
export function dialogueChoiceRects(state) {
  const rects = [];
  if (!state.dialogue || state.dialogue.choices.length === 0) return rects;
  const barH = 108 + state.dialogue.choices.length * 40;
  const barY = STRIP_Y - barH - 8;
  state.dialogue.choices.forEach((choice, i) => {
    rects.push({ x: 60, y: barY + 96 + i * 40, w: 800, h: 32, choice });
  });
  return rects;
}

// ---------------------------------------------------------------- the rooms

function paintWorkshop(ctx, state) {
  const f = state.flags;
  const t = state.time;
  // Walls: warm wood, darker at the edges, lamplight pooling in the middle.
  const wall = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  wall.addColorStop(0, '#3a2a1c');
  wall.addColorStop(0.6, '#4a3524');
  wall.addColorStop(1, '#33241a');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, SCENE_W, FLOOR_Y);
  // Wall planks.
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = 40; y < FLOOR_Y; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(SCENE_W, y);
    ctx.stroke();
  }
  // Floorboards.
  const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, SCENE_H);
  floor.addColorStop(0, '#5a4128');
  floor.addColorStop(1, '#3c2a18');
  ctx.fillStyle = floor;
  ctx.fillRect(0, FLOOR_Y, SCENE_W, SCENE_H - FLOOR_Y);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  for (let x = 0; x < SCENE_W; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_Y);
    ctx.lineTo(x - 30, SCENE_H);
    ctx.stroke();
  }
  // Rug under the bench.
  ctx.fillStyle = '#6e2f2a';
  ctx.beginPath();
  ctx.ellipse(560, 610, 300, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = GOLD_DIM;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(560, 610, 262, 32, 0, 0, Math.PI * 2);
  ctx.stroke();

  paintWindow(ctx, state);
  paintClock(ctx, state);
  paintShelf(ctx, state);
  paintWorkbench(ctx, state);
  paintStairsDoor(ctx, state);
  paintLampGlow(ctx, 640, 150, 420, 0.16 + 0.02 * Math.sin(t * 2));
}

function paintWindow(ctx, state) {
  // Tall arched window: night blue, a big moon, rooftops, and the crow's sill.
  const wx = 940;
  const wy = 70;
  const ww = 190;
  const wh = 230;
  ctx.fillStyle = '#2c2118';
  roundRect(ctx, wx - 12, wy - 12, ww + 24, wh + 24, 18);
  ctx.fill();
  const sky = ctx.createLinearGradient(0, wy, 0, wy + wh);
  sky.addColorStop(0, '#141031');
  sky.addColorStop(1, '#2e2352');
  ctx.fillStyle = sky;
  roundRect(ctx, wx, wy, ww, wh, 12);
  ctx.fill();
  ctx.save();
  roundRect(ctx, wx, wy, ww, wh, 12);
  ctx.clip();
  // Moon and stars.
  ctx.fillStyle = '#f6ead0';
  circle(ctx, wx + 138, wy + 52, 30);
  ctx.fillStyle = '#e5d3a8';
  circle(ctx, wx + 128, wy + 44, 7);
  circle(ctx, wx + 148, wy + 62, 5);
  ctx.fillStyle = '#ffffff';
  const stars = [[30, 30], [70, 60], [110, 24], [50, 110], [160, 120], [20, 160], [90, 150]];
  for (const [sx, sy] of stars) circle(ctx, wx + sx, wy + sy, 1.8);
  // Rooftops below, all dark, all stopped.
  ctx.fillStyle = '#0e0a1e';
  ctx.beginPath();
  ctx.moveTo(wx, wy + 190);
  ctx.lineTo(wx + 60, wy + 150);
  ctx.lineTo(wx + 120, wy + 190);
  ctx.lineTo(wx + 150, wy + 165);
  ctx.lineTo(wx + ww, wy + 190);
  ctx.lineTo(wx + ww, wy + wh);
  ctx.lineTo(wx, wy + wh);
  ctx.closePath();
  ctx.fill();
  // Window crossbars.
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(wx + ww / 2, wy);
  ctx.lineTo(wx + ww / 2, wy + wh);
  ctx.moveTo(wx, wy + wh / 2);
  ctx.lineTo(wx + ww, wy + wh / 2);
  ctx.stroke();
  ctx.restore();
  // Sill.
  ctx.fillStyle = '#5a4128';
  ctx.fillRect(wx - 20, wy + wh, ww + 40, 16);
  paintCrow(ctx, state, wx + 95, wy + wh - 6);
}

function paintCrow(ctx, state, x, y) {
  const t = state.time;
  const bob = Math.sin(t * 1.4) * 2;
  ctx.save();
  ctx.translate(x, y + bob);
  // Tail, body, head — a black bird with a violet sheen.
  ctx.fillStyle = '#120e1a';
  ctx.beginPath();
  ctx.moveTo(-34, -6);
  ctx.lineTo(-58, 14);
  ctx.lineTo(-30, 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1c1626';
  ellipse(ctx, 0, -22, 26, 34);
  ctx.fillStyle = '#241b33';
  circle(ctx, 14, -52, 17);
  // Beak.
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.moveTo(28, -56);
  ctx.lineTo(46, -50);
  ctx.lineTo(28, -44);
  ctx.closePath();
  ctx.fill();
  // Bright remembering eye.
  ctx.fillStyle = '#ffd76a';
  circle(ctx, 18, -56, 4.5);
  ctx.fillStyle = '#000';
  circle(ctx, 19, -56, 2);
  // Legs on the sill.
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-8, 10);
  ctx.lineTo(-8, 18);
  ctx.moveTo(8, 10);
  ctx.lineTo(8, 18);
  ctx.stroke();
  ctx.restore();
}

function paintClock(ctx, state) {
  const f = state.flags;
  const t = state.time;
  const x = 78;
  const y = 84;
  // Case: dark oak, brass trim, a glass door showing the pendulum.
  ctx.fillStyle = '#241608';
  roundRect(ctx, x - 8, y - 8, 194, 492, 10);
  ctx.fill();
  ctx.fillStyle = '#3a2412';
  roundRect(ctx, x, y, 178, 476, 8);
  ctx.fill();
  ctx.strokeStyle = GOLD_DIM;
  ctx.lineWidth = 3;
  roundRect(ctx, x + 6, y + 6, 166, 464, 6);
  ctx.stroke();
  // Hood and face.
  ctx.fillStyle = '#4a2f18';
  ctx.fillRect(x + 14, y + 14, 150, 130);
  ctx.fillStyle = CREAM;
  circle(ctx, x + 89, y + 79, 62);
  ctx.strokeStyle = GOLD_DIM;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x + 89, y + 79, 62, 0, Math.PI * 2);
  ctx.stroke();
  // Hour marks.
  ctx.fillStyle = INK;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const r1 = 50;
    const r2 = 56;
    ctx.beginPath();
    ctx.moveTo(x + 89 + Math.cos(a) * r1, y + 79 + Math.sin(a) * r1);
    ctx.lineTo(x + 89 + Math.cos(a) * r2, y + 79 + Math.sin(a) * r2);
    ctx.lineWidth = i % 3 === 0 ? 4 : 2;
    ctx.stroke();
  }
  // Hands: frozen at midnight until wound, then the minute hand creeps.
  const minuteAngle = f.clockWound ? -Math.PI / 2 + Math.min(t * 0.01, 0.5) : -Math.PI / 2;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 89, y + 79);
  ctx.lineTo(x + 89 + Math.cos(-Math.PI / 2) * 34, y + 79 + Math.sin(-Math.PI / 2) * 34);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 89, y + 79);
  ctx.lineTo(x + 89 + Math.cos(minuteAngle) * 50, y + 79 + Math.sin(minuteAngle) * 50);
  ctx.stroke();
  circle(ctx, x + 89, y + 79, 5);
  // Pendulum window: brass disc swinging once oiled.
  ctx.fillStyle = '#120a04';
  roundRect(ctx, x + 34, y + 170, 110, 240, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(232,182,76,0.5)';
  ctx.lineWidth = 2;
  roundRect(ctx, x + 34, y + 170, 110, 240, 8);
  ctx.stroke();
  const swing = f.clockOiled ? Math.sin(t * 2.2) * 0.28 : 0;
  ctx.save();
  ctx.translate(x + 89, y + 180);
  ctx.rotate(swing);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 190);
  ctx.stroke();
  ctx.fillStyle = GOLD;
  circle(ctx, 0, 200, 22);
  ctx.fillStyle = '#8a6420';
  circle(ctx, 0, 200, 14);
  ctx.restore();
  // Chime hammer: present only once fitted.
  if (f.hammerFitted) {
    ctx.fillStyle = GOLD;
    ctx.fillRect(x + 128, y + 300, 8, 46);
    circle(ctx, x + 132, y + 352, 9);
  }
  // Base.
  ctx.fillStyle = '#2c1a0c';
  ctx.fillRect(x + 6, y + 430, 166, 40);
  // Frozen shimmer when the gears are stuck.
  if (f.clockWound && !f.clockOiled) {
    ctx.fillStyle = 'rgba(140,190,255,0.10)';
    roundRect(ctx, x + 34, y + 170, 110, 240, 8);
    ctx.fill();
  }
}

function paintShelf(ctx, state) {
  const f = state.flags;
  const x = 700;
  const y = 130;
  ctx.fillStyle = '#4a3524';
  ctx.fillRect(x, y + 110, 240, 14);
  ctx.fillRect(x, y + 210, 240, 14);
  // Jars, books, a spare gear.
  const jars = ['#7a5a34', '#5a6e46', '#6e4a5a', '#46606e'];
  jars.forEach((c, i) => {
    ctx.fillStyle = c;
    roundRect(ctx, x + 14 + i * 52, y + 62, 34, 48, 6);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(x + 18 + i * 52, y + 68, 6, 34);
  });
  // Oil can, until taken.
  if (!f.hasOil) {
    ctx.fillStyle = '#c9a13a';
    roundRect(ctx, 762, 158, 62, 52, 8);
    ctx.fill();
    ctx.fillStyle = '#8a6420';
    ctx.beginPath();
    ctx.moveTo(824, 168);
    ctx.lineTo(844, 150);
    ctx.lineTo(844, 162);
    ctx.lineTo(824, 180);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#6e4f16';
    ctx.fillRect(772, 148, 22, 12);
    ctx.fillStyle = '#f3e6c8';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText('OIL', 778, 188);
  }
  // Books on the lower shelf.
  const books = ['#7a2e2a', '#2a4a6e', '#4a6e2a', '#6e5a1a'];
  books.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect(x + 20 + i * 30, y + 160, 24, 50);
  });
  // A spare gear, for the story's sake.
  ctx.strokeStyle = GOLD_DIM;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(x + 210, y + 180, 18, 0, Math.PI * 2);
  ctx.stroke();
  circle(ctx, x + 210, y + 180, 5);
}

function paintWorkbench(ctx, state) {
  const f = state.flags;
  const t = state.time;
  // Bench top and legs.
  ctx.fillStyle = '#5a3d22';
  ctx.fillRect(320, 420, 420, 26);
  ctx.fillStyle = '#3c2a18';
  ctx.fillRect(340, 446, 22, 114);
  ctx.fillRect(700, 446, 22, 114);
  // Drawer, front and centre.
  ctx.fillStyle = '#4a2f18';
  ctx.fillRect(596, 424, 116, 108);
  ctx.strokeStyle = GOLD_DIM;
  ctx.lineWidth = 2;
  ctx.strokeRect(596, 424, 116, 108);
  ctx.fillStyle = GOLD;
  circle(ctx, 654, 478, 7);
  if (f.drawerOpen) {
    ctx.fillStyle = '#241608';
    ctx.fillRect(606, 434, 96, 88);
    ctx.strokeStyle = GOLD_DIM;
    ctx.strokeRect(606, 434, 96, 88);
  }
  // Brass key on the bench, until taken.
  if (!f.hasKey) {
    ctx.save();
    ctx.translate(428, 398);
    ctx.rotate(-0.3);
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(10, 6);
    ctx.lineTo(34, 18);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(26, 14);
    ctx.lineTo(30, 24);
    ctx.moveTo(32, 17);
    ctx.lineTo(36, 27);
    ctx.stroke();
    ctx.restore();
  }
  // Shiny cog inside the open drawer, until taken.
  if (f.drawerOpen && !f.hasCog) {
    ctx.save();
    ctx.translate(654, 470);
    ctx.strokeStyle = '#ffe9a8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 16, Math.sin(a) * 16);
      ctx.lineTo(Math.cos(a) * 22, Math.sin(a) * 22);
      ctx.stroke();
    }
    circle(ctx, 0, 0, 5);
    ctx.restore();
  }
  // Scattered tools: screwdriver, tweezers, a gear.
  ctx.strokeStyle = '#c9c9c9';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(470, 412);
  ctx.lineTo(510, 420);
  ctx.stroke();
  ctx.strokeStyle = GOLD_DIM;
  ctx.beginPath();
  ctx.arc(560, 408, 12, 0, Math.PI * 2);
  ctx.stroke();
  paintCat(ctx, state, 540, 396, t);
}

function paintCat(ctx, state, x, y, t) {
  // Pippin: a ginger tabby, curled on the bench, tail flicking now and then.
  const flick = Math.sin(t * 0.8) > 0.92 ? 6 : 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#c97e3a';
  ellipse(ctx, 0, 0, 52, 26);
  circle(ctx, 42, -20, 20);
  // Ears.
  ctx.beginPath();
  ctx.moveTo(28, -34);
  ctx.lineTo(32, -50);
  ctx.lineTo(42, -36);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(48, -36);
  ctx.lineTo(56, -50);
  ctx.lineTo(60, -34);
  ctx.closePath();
  ctx.fill();
  // Tail, curled around.
  ctx.strokeStyle = '#c97e3a';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-48, 8);
  ctx.quadraticCurveTo(-70, 20, -58, 34 + flick);
  ctx.stroke();
  // Stripes and a closed, content eye.
  ctx.strokeStyle = '#8a4f1e';
  ctx.lineWidth = 3;
  for (const sx of [-24, -10, 4]) {
    ctx.beginPath();
    ctx.moveTo(sx, -22);
    ctx.lineTo(sx, -6);
    ctx.stroke();
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(46, -20, 5, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
  // Pink nose.
  ctx.fillStyle = '#d98a8a';
  ctx.beginPath();
  ctx.moveTo(58, -14);
  ctx.lineTo(64, -12);
  ctx.lineTo(58, -10);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function paintStairsDoor(ctx, state) {
  const f = state.flags;
  const x = 1136;
  const y = 272;
  ctx.fillStyle = '#2c1a0c';
  roundRect(ctx, x - 6, y - 6, 134, 294, 8);
  ctx.fill();
  ctx.fillStyle = f.atticUnlocked ? '#3a2a1c' : '#241608';
  roundRect(ctx, x, y, 122, 288, 6);
  ctx.fill();
  ctx.strokeStyle = GOLD_DIM;
  ctx.lineWidth = 2;
  roundRect(ctx, x + 8, y + 8, 106, 272, 4);
  ctx.stroke();
  // Door panels and knob.
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.strokeRect(x + 18, y + 20, 86, 100);
  ctx.strokeRect(x + 18, y + 150, 86, 110);
  ctx.fillStyle = f.atticUnlocked ? GOLD : '#6e5a3a';
  circle(ctx, x + 104, y + 150, 8);
  if (!f.atticUnlocked) {
    ctx.fillStyle = GOLD_DIM;
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText('LOCKED', x + 30, y + 140);
  }
}

function paintLampGlow(ctx, x, y, r, alpha) {
  const g = ctx.createRadialGradient(x, y, 10, x, y, r);
  g.addColorStop(0, `rgba(255,202,106,${alpha})`);
  g.addColorStop(1, 'rgba(255,202,106,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

// ---------------------------------------------------------------- the attic

function paintAttic(ctx, state) {
  const f = state.flags;
  const t = state.time;
  // Slanted roof, moonlit.
  const wall = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  wall.addColorStop(0, '#241d3a');
  wall.addColorStop(1, '#33241a');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, SCENE_W, FLOOR_Y);
  ctx.fillStyle = '#1a1430';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(SCENE_W, 0);
  ctx.lineTo(SCENE_W, 120);
  ctx.lineTo(0, 220);
  ctx.closePath();
  ctx.fill();
  // Roof beams.
  ctx.strokeStyle = '#120c22';
  ctx.lineWidth = 14;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(120 + i * 260, 0);
    ctx.lineTo(40 + i * 260, 240);
    ctx.stroke();
  }
  // Floorboards.
  ctx.fillStyle = '#3c2a18';
  ctx.fillRect(0, FLOOR_Y, SCENE_W, SCENE_H - FLOOR_Y);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  for (let x = 0; x < SCENE_W; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_Y);
    ctx.lineTo(x - 30, SCENE_H);
    ctx.stroke();
  }
  // Round attic window with the moon.
  ctx.fillStyle = '#f6ead0';
  circle(ctx, 640, 150, 54);
  ctx.fillStyle = '#e5d3a8';
  circle(ctx, 628, 138, 10);
  circle(ctx, 654, 162, 7);
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(640, 150, 54, 0, Math.PI * 2);
  ctx.stroke();
  // Moonbeam across the floor.
  const beam = ctx.createLinearGradient(640, 200, 640, FLOOR_Y);
  beam.addColorStop(0, 'rgba(246,234,208,0.20)');
  beam.addColorStop(1, 'rgba(246,234,208,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(600, 200);
  ctx.lineTo(680, 200);
  ctx.lineTo(760, FLOOR_Y);
  ctx.lineTo(520, FLOOR_Y);
  ctx.closePath();
  ctx.fill();
  paintMoonDial(ctx, state);
  paintHammerHook(ctx, state);
  paintTrunk(ctx, state);
  paintAtticStairs(ctx, state);
  // Dust motes drifting in the beam.
  ctx.fillStyle = 'rgba(246,234,208,0.5)';
  for (let i = 0; i < 14; i++) {
    const mx = 560 + ((i * 37 + t * 6) % 200);
    const my = 240 + ((i * 53) % 280) + Math.sin(t + i) * 4;
    circle(ctx, mx, my, 1.6);
  }
}

function paintMoonDial(ctx, state) {
  const x = 296;
  const y = 118;
  ctx.fillStyle = '#2c2118';
  roundRect(ctx, x - 10, y - 10, 288, 272, 14);
  ctx.fill();
  ctx.fillStyle = '#1b1530';
  circle(ctx, x + 134, y + 126, 104);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x + 134, y + 126, 104, 0, Math.PI * 2);
  ctx.stroke();
  // Moon phases around the dial.
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const px = x + 134 + Math.cos(a) * 82;
    const py = y + 126 + Math.sin(a) * 82;
    ctx.fillStyle = i === 5 ? '#f6ead0' : '#8a7a5a';
    circle(ctx, px, py, i === 5 ? 12 : 8);
  }
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('MOON-DIAL', x + 134, y + 262);
  ctx.textAlign = 'left';
  // Needle pointing at the third quarter.
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 134, y + 126);
  ctx.lineTo(x + 134 + Math.cos(Math.PI * 0.75) * 70, y + 126 + Math.sin(Math.PI * 0.75) * 70);
  ctx.stroke();
}

function paintHammerHook(ctx, state) {
  const f = state.flags;
  // A wall hook and, until taken, the chime hammer.
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(700, 280, 110, 130);
  ctx.strokeStyle = GOLD_DIM;
  ctx.lineWidth = 2;
  ctx.strokeRect(700, 280, 110, 130);
  ctx.strokeStyle = GOLD_DIM;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(755, 300);
  ctx.lineTo(755, 316);
  ctx.stroke();
  if (!f.hasHammer) {
    ctx.save();
    ctx.translate(755, 344);
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(0, 34);
    ctx.stroke();
    ctx.fillStyle = GOLD;
    ctx.fillRect(-16, -26, 32, 14);
    ctx.restore();
  }
  ctx.fillStyle = CREAM;
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText('the chime hammer', 706, 436);
}

function paintTrunk(ctx, state) {
  const f = state.flags;
  const x = 852;
  const y = 388;
  ctx.fillStyle = '#4a2f18';
  roundRect(ctx, x, y, 224, 148, 10);
  ctx.fill();
  ctx.fillStyle = '#33200f';
  ctx.fillRect(x, y + 60, 224, 14);
  ctx.strokeStyle = GOLD_DIM;
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 6, y + 6, 212, 136);
  ctx.fillStyle = GOLD;
  ctx.fillRect(x + 102, y + 60, 20, 26);
  if (f.trunkOpened) {
    ctx.fillStyle = '#f3e6c8';
    ctx.fillRect(x + 20, y + 20, 60, 34);
    ctx.fillStyle = INK;
    ctx.font = '12px Georgia, serif';
    ctx.fillText('“Trust', x + 26, y + 36);
    ctx.fillText('the crow.”', x + 26, y + 50);
  }
}

function paintAtticStairs(ctx, state) {
  const x = 76;
  const y = 396;
  ctx.fillStyle = '#2c1a0c';
  roundRect(ctx, x - 6, y - 6, 162, 176, 8);
  ctx.fill();
  ctx.fillStyle = '#120a04';
  roundRect(ctx, x, y, 150, 164, 6);
  ctx.fill();
  ctx.strokeStyle = GOLD_DIM;
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 12, y + 30 + i * 36);
    ctx.lineTo(x + 138, y + 30 + i * 36);
    ctx.stroke();
  }
  ctx.fillStyle = CREAM;
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText('down to the workshop', x + 6, y + 152);
}

// ---------------------------------------------------------------- Mira

function paintMira(ctx, state) {
  const bob = state.miraWalking ? Math.abs(Math.sin(state.walkBob)) * 5 : Math.sin(state.time * 1.6) * 1.5;
  const x = state.miraX;
  const y = FLOOR_Y - bob;
  const dir = state.miraFacing;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * 1.25, 1.25);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ellipse(ctx, 0, 4, 34, 8);
  // Dress: deep blue, apron cream.
  ctx.fillStyle = '#2a3a6e';
  ctx.beginPath();
  ctx.moveTo(-22, -78);
  ctx.lineTo(22, -78);
  ctx.lineTo(30, 0);
  ctx.lineTo(-30, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.moveTo(-14, -74);
  ctx.lineTo(14, -74);
  ctx.lineTo(20, -8);
  ctx.lineTo(-20, -8);
  ctx.closePath();
  ctx.fill();
  // Arms.
  ctx.strokeStyle = '#2a3a6e';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-16, -70);
  ctx.lineTo(-26, -38);
  ctx.moveTo(16, -70);
  ctx.lineTo(26, -38);
  ctx.stroke();
  // Head, hair bun, red scarf.
  ctx.fillStyle = '#f0c8a0';
  circle(ctx, 0, -96, 17);
  ctx.fillStyle = '#4a2e1a';
  ctx.beginPath();
  ctx.arc(0, -100, 17, Math.PI, Math.PI * 2);
  ctx.fill();
  circle(ctx, -6, -114, 8);
  ctx.fillStyle = '#a82e2e';
  ctx.beginPath();
  ctx.moveTo(-16, -82);
  ctx.lineTo(16, -82);
  ctx.lineTo(12, -72);
  ctx.lineTo(-12, -72);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a82e2e';
  ctx.beginPath();
  ctx.moveTo(10, -78);
  ctx.lineTo(26, -62);
  ctx.lineTo(18, -58);
  ctx.lineTo(6, -72);
  ctx.closePath();
  ctx.fill();
  // Eye.
  ctx.fillStyle = INK;
  circle(ctx, 8, -97, 2);
  ctx.restore();
}

// ---------------------------------------------------------------- items

/** Draw one inventory icon inside a slot, centred at (cx, cy), size ~56px. */
export function drawItemIcon(ctx, id, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (id === 'brassKey') {
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(-8, -8, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-1, -2);
    ctx.lineTo(18, 14);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(10, 6);
    ctx.lineTo(14, 14);
    ctx.moveTo(15, 10);
    ctx.lineTo(19, 18);
    ctx.stroke();
  } else if (id === 'oilCan') {
    ctx.fillStyle = '#c9a13a';
    roundRect(ctx, -18, -8, 34, 26, 5);
    ctx.fill();
    ctx.fillStyle = '#8a6420';
    ctx.beginPath();
    ctx.moveTo(16, -2);
    ctx.lineTo(26, -12);
    ctx.lineTo(26, -4);
    ctx.lineTo(16, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#6e4f16';
    ctx.fillRect(-12, -16, 12, 8);
  } else if (id === 'shinyCog') {
    ctx.strokeStyle = '#ffe9a8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 14, Math.sin(a) * 14);
      ctx.lineTo(Math.cos(a) * 20, Math.sin(a) * 20);
      ctx.stroke();
    }
    circle(ctx, 0, 0, 4);
  } else if (id === 'atticKey') {
    ctx.strokeStyle = '#8a8a9a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-8, -8, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-1, -2);
    ctx.lineTo(16, 12);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(9, 5);
    ctx.lineTo(13, 12);
    ctx.stroke();
  } else if (id === 'chimeHammer') {
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(0, 18);
    ctx.stroke();
    ctx.fillStyle = GOLD;
    ctx.fillRect(-14, -24, 28, 12);
  }
  ctx.restore();
}

// ---------------------------------------------------------------- UI chrome

function paintInventoryStrip(ctx, state) {
  ctx.fillStyle = '#171226';
  ctx.fillRect(0, STRIP_Y, SCENE_W, SCENE_H - STRIP_Y);
  ctx.fillStyle = GOLD_DIM;
  ctx.fillRect(0, STRIP_Y, SCENE_W, 2);
  ctx.fillStyle = '#8a7a5a';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('MIRA’S POCKETS', 24, STRIP_Y + 14);
  const slots = inventorySlots(state);
  slots.forEach((slot, i) => {
    const id = state.inventory[i];
    const selected = id && state.selectedItem === id;
    ctx.fillStyle = selected ? '#3a2a1c' : '#241a2e';
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? GOLD : '#5a4a3a';
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 8);
    ctx.stroke();
    if (id) {
      drawItemIcon(ctx, id, slot.x + slot.w / 2, slot.y + slot.h / 2 - 6);
      ctx.fillStyle = CREAM;
      ctx.font = '11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEM_DEFS[id].name, slot.x + slot.w / 2, slot.y + slot.h - 8);
      ctx.textAlign = 'left';
    }
  });
  // Hint on the right of the strip.
  ctx.fillStyle = '#8a7a5a';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.textAlign = 'right';
  const hint = state.selectedItem
    ? `Click something in the room to use the ${ITEM_DEFS[state.selectedItem].name}. Click it again to put it away.`
    : 'Click an object to pick it up. Click a pocket to choose it, then click the room.';
  ctx.fillText(hint, SCENE_W - 24, STRIP_Y + 52);
  ctx.textAlign = 'left';
  // Status line, small, under the strip.
  ctx.fillStyle = '#b8a888';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.statusLine, SCENE_W / 2, SCENE_H - 8);
  ctx.textAlign = 'left';
}

function paintDialogueBar(ctx, state) {
  const d = state.dialogue;
  if (!d) return;
  const hasChoices = d.choices.length > 0;
  const barW = hasChoices ? 840 : SCENE_W - 80;
  const barH = 108 + d.choices.length * 40;
  const barY = STRIP_Y - barH - 8;
  ctx.fillStyle = 'rgba(12,8,20,0.92)';
  roundRect(ctx, 40, barY, barW, barH, 12);
  ctx.fill();
  ctx.strokeStyle = GOLD_DIM;
  ctx.lineWidth = 2;
  roundRect(ctx, 40, barY, barW, barH, 12);
  ctx.stroke();
  // Speaker portrait dot + name.
  ctx.fillStyle = d.speaker === 'Corvin' ? '#1c1626' : d.speaker === 'Mira' ? '#2a3a6e' : '#c97e3a';
  circle(ctx, 84, barY + 30, 18);
  if (d.speaker === 'Corvin') {
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.moveTo(96, 26 + barY);
    ctx.lineTo(106, 30 + barY);
    ctx.lineTo(96, 34 + barY);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(d.speaker.toUpperCase(), 114, barY + 36);
  // Wrapped line.
  ctx.fillStyle = CREAM;
  ctx.font = '17px Georgia, serif';
  const lines = wrapText(ctx, d.text, hasChoices ? 700 : 1060);
  lines.slice(0, 2).forEach((line, i) => ctx.fillText(line, 114, barY + 62 + i * 22));
  // Choice buttons.
  dialogueChoiceRects(state).forEach((r) => {
    ctx.fillStyle = '#2c2118';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = GOLD_DIM;
    ctx.lineWidth = 1.5;
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.stroke();
    ctx.fillStyle = CREAM;
    ctx.font = '15px Georgia, serif';
    ctx.fillText(r.choice.label, r.x + 14, r.y + 21);
  });
  if (d.choices.length === 0) {
    ctx.fillStyle = '#8a7a5a';
    ctx.font = 'italic 13px Georgia, serif';
    ctx.fillText('Click anywhere to continue…', 114, barY + barH - 12);
  }
}

function paintHover(ctx, state) {
  // Pulsing gold dots mark what can be touched; labels name them in the cover.
  const spots = visibleHotspots(state);
  for (const h of spots) {
    const pulse = 0.5 + 0.3 * Math.sin(state.time * 2.4 + h.x);
    ctx.fillStyle = `rgba(232,182,76,${pulse})`;
    circle(ctx, h.x + h.w / 2, h.y + 12, 5);
    if (state.showHotspotLabels) {
      ctx.font = 'bold 13px Georgia, serif';
      const w = ctx.measureText(h.label).width + 18;
      const lx = Math.max(8, Math.min(SCENE_W - w - 8, h.x + h.w / 2 - w / 2));
      const ly = h.y - 26;
      ctx.fillStyle = 'rgba(12,8,20,0.88)';
      roundRect(ctx, lx, ly, w, 22, 11);
      ctx.fill();
      ctx.strokeStyle = GOLD_DIM;
      ctx.lineWidth = 1;
      roundRect(ctx, lx, ly, w, 22, 11);
      ctx.stroke();
      ctx.fillStyle = GOLD;
      ctx.fillText(h.label, lx + 9, ly + 15);
    }
  }
  // Cursor tooltip: verb + label beside the mouse.
  const h = state.hoverHotspot;
  if (h) {
    const verb = state.selectedItem ? `Use ${ITEM_DEFS[state.selectedItem].name} on` : h.verb;
    const text = `${verb} — ${h.label}`;
    ctx.font = 'bold 14px Georgia, serif';
    const w = ctx.measureText(text).width + 20;
    const tx = Math.max(8, Math.min(SCENE_W - w - 8, state.mouseX + 16));
    const ty = Math.max(8, state.mouseY - 34);
    ctx.fillStyle = 'rgba(12,8,20,0.92)';
    roundRect(ctx, tx, ty, w, 26, 8);
    ctx.fill();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 1;
    roundRect(ctx, tx, ty, w, 26, 8);
    ctx.stroke();
    ctx.fillStyle = GOLD;
    ctx.fillText(text, tx + 10, ty + 18);
  }
}

function paintTitle(ctx, state) {
  ctx.fillStyle = 'rgba(12,8,20,0.72)';
  roundRect(ctx, 16, 12, 330, 52, 10);
  ctx.fill();
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('THE CLOCKMAKER’S CAT', 30, 34);
  ctx.fillStyle = '#b8a888';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillText(state.room === 'workshop' ? 'The workshop — midnight' : 'The attic — moonlight', 30, 54);
  // Mute button, top right.
  ctx.fillStyle = 'rgba(12,8,20,0.72)';
  roundRect(ctx, SCENE_W - 116, 12, 100, 34, 8);
  ctx.fill();
  ctx.strokeStyle = GOLD_DIM;
  ctx.lineWidth = 1.5;
  roundRect(ctx, SCENE_W - 116, 12, 100, 34, 8);
  ctx.stroke();
  ctx.fillStyle = CREAM;
  ctx.font = '13px Georgia, serif';
  ctx.fillText(state.muted ? '🔇 Sound off' : '🔊 Sound on', SCENE_W - 104, 34);
}

function paintWin(ctx, state) {
  // Dawn breaks: gold washes over the room, rings pulse from the clock.
  const glow = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  glow.addColorStop(0, 'rgba(255,202,106,0.34)');
  glow.addColorStop(1, 'rgba(255,140,60,0.18)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
  const pulse = 0.5 + 0.5 * Math.sin(state.time * 3);
  ctx.strokeStyle = `rgba(255,220,120,${0.25 + 0.35 * pulse})`;
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(167, 160, 90 + i * 34 + pulse * 22, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(12,8,20,0.82)';
  roundRect(ctx, 290, 180, 700, 190, 14);
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  roundRect(ctx, 290, 180, 700, 190, 14);
  ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('ALL THE CLOCKS CHIME AGAIN', 640, 248);
  ctx.fillStyle = CREAM;
  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillText('Dawn breaks over the rooftops. Mira did it —', 640, 288);
  ctx.fillText('with a key, a little oil, a shiny cog, and a crow who remembers.', 640, 316);
  ctx.fillStyle = '#8a7a5a';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('THE END — click anywhere to play again', 640, 350);
  ctx.textAlign = 'left';
}

// ---------------------------------------------------------------- the frame

/** Draw one whole frame: room, characters, hotspots, UI, dialogue, win. */
export function drawGame(ctx, state) {
  ctx.clearRect(0, 0, SCENE_W, SCENE_H);
  if (state.room === 'workshop') paintWorkshop(ctx, state);
  else paintAttic(ctx, state);
  paintMira(ctx, state);
  paintHover(ctx, state);
  paintTitle(ctx, state);
  paintDialogueBar(ctx, state);
  paintInventoryStrip(ctx, state);
  if (state.flags.won) paintWin(ctx, state);
}
