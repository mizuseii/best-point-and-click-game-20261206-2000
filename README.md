# The Clockmaker's Cat

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/mizuseii/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/mizuseii/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

**The Clockmaker's Cat** — a complete original point-and-click adventure for
[make.fun's best point-and-click game bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

Apprentice Mira wakes to a town where every clock stopped at midnight, on the
night her master died. To wake them she must wind the grandfather clock with
its brass key, oil its frozen gears, and find its missing chime hammer — which
means trading a shiny cog to Corvin, the crow on the windowsill, who remembers
everything you do, and climbing to the moonlit attic. Pippin, the
clockmaker's cat, knows where the shiny things are.

## How to play

Open `game/index.html` in a desktop browser — no build step, no network, no
server needed (or serve it with `node serve.ts` and open
http://localhost:8080).

- **Click** a hotspot and Mira walks over and acts at once; hover shows the
  verb the cursor promises ("Wind", "Talk", "Take").
- **Click an object** in the pockets strip to choose it, then click the room
  to use it. `1`–`5` choose pockets from the keyboard, `Esc` closes a line,
  `M` mutes.
- **Talk to Corvin** — greet him, ask him, trade him. He remembers whether
  you were polite. The cat gives hints if you pet her.
- **Win** when the chime hammer is fitted and every clock in town chimes
  again at dawn.

## The game

- Two painted rooms (the workshop and the moonlit attic), drawn entirely on
  canvas — no image files, no libraries.
- A chained, story-driven puzzle line: key → oil → crow's trade → attic key
  → chime hammer. Wrong uses get a story reason, never a shrug.
- An NPC with a memory: Corvin's lines and choices change with what you did.
- Procedural WebAudio: ticks, chimes, caws and purrs, synthesized live.
- Deterministic staged screenshots under `screenshots/` (`?shot=cover|crow|
  attic|win`).

## Layout

- `game/index.html` — the page, one canvas.
- `game/src/main.js` — boot, loop, input, Mira's walk.
- `game/src/state.js` — the game state and inventory model.
- `game/src/scene.js` — the rooms and every hotspot's place.
- `game/src/painting.js` — all canvas art: rooms, Mira, Pippin, Corvin, UI.
- `game/src/dialogue.js` — narration lines and the crow's choice menus.
- `game/src/npc.js` — Corvin's memory and Pippin's hints.
- `game/src/puzzles.js` — the puzzle chain and the win.
- `game/src/inventory.js` — the pockets strip.
- `game/src/audio.js` — procedural WebAudio sounds.
- `game/src/shots.js` — deterministic `?shot=` scenes.
- `main.ts` — the make.fun hand-in program (copies `game/` + `screenshots/`,
  writes `dossier.json`).
- `vendor/makefun-game.ts` — the kit's library, unchanged.

## License

MIT — see `LICENSE`.
