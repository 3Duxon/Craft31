---
inclusion: always
---

# Tech — GHOST-TERM

## Hard constraints

- **Zero runtime dependencies.** No frameworks, no bundler, no package install.
- **Classic scripts, not ES modules.** The game must run when `index.html` is
  opened directly from disk (`file://`). Browsers block module loading over
  `file://`, so every file is an IIFE that attaches its API to a global.
- **No build step.** What is in the repo is what runs.
- **Deterministic generation.** All randomness comes from `js/rng.js`
  (`mulberry32`), never `Math.random`, inside dungeon generation and gameplay.
  `Math.random` is only allowed to pick a fresh seed when the player starts a run.
- **No network calls, no storage.** The game is a closed system.

## Module order (load order matters)

| File              | Global            | Responsibility                          |
| ----------------- | ----------------- | --------------------------------------- |
| `js/rng.js`       | `GT_RNG`          | seeded PRNG, randInt, pick, shuffle     |
| `js/dungeon.js`   | `GT_DUNGEON`      | rooms, corridors, FOV, LOS, reachability |
| `js/entities.js`  | `GT_ENTITIES`     | monster and item tables, cloning        |
| `js/audio.js`     | `GT_AUDIO`        | WebAudio synthesis, mute                |
| `js/ui.js`        | `GT_UI`           | DOM renderer (HUD, grid, log, overlays) |
| `js/game.js`      | `GT_GAME`         | state, turn loop, combat, descent       |
| `js/main.js`      | —                 | input wiring, boot                      |

Pure logic (`rng.js`, `dungeon.js`, `entities.js`) must never touch the DOM so
that Node can require it. `game.js` may be required in Node too; it only calls
the injected `onUpdate` callback.

## Data model

- `dungeon`: `{ width, height, tiles: Uint8Array[], rooms, entry, stairs }`
- tile values: `0` wall, `1` floor, `2` stairs
- `player`: `{ x, y, hp, maxHp, atk, souls, kills }`
- `monster`: `{ kind: 'monster', id, glyph, name, color, x, y, hp, maxHp, atk }`
- `item`: `{ kind: 'item', id, glyph, name, color, x, y, value, heal }`
- visibility: two `Set`s of `"x,y"` keys — `visible` (this turn) and `seen`
  (remembered). Never mutate `seen` when moving; only add.

## Algorithms

- **Rooms:** rejection sampling, non-overlapping with a one-tile gap.
- **Corridors:** L-shaped, connecting room centres in generation order. This is
  what makes reachability a structural guarantee rather than a hope.
- **FOV:** Bresenham rays from the player to every cell within a square radius
  of 7. Walls block sight but are themselves visible.
- **Monster AI:** if the player is within 7 cells with line of sight, attack
  when adjacent, otherwise take one orthogonal step that reduces distance.
- **Turns:** one player action, then every aware monster acts, then FOV is
  recomputed. No real-time loop.

## Testing

`node --test GHOST-TERM/tests/` with the built-in `node:test` runner. No dependencies.

Tests are property-style: the same invariant is checked across hundreds of
seeds rather than against one hand-written fixture. Current invariants:

- the outer wall is never breached
- every walkable cell is reachable from the entry
- the stairs are always reachable
- the same seed produces the same floor
- FOV never leaks past its radius
- random input never corrupts player or map state
- bumping a monster deals damage and spends a turn
- walking onto the stairs descends exactly one floor

## Style rules for contributions

- Prefer small pure functions; keep `game.js` free of DOM access.
- Never use `var`; no dependencies; no optional chaining if it complicates
  old-browser support (the game targets evergreen browsers).
- Keep the whole runtime under ~60 KB uncompressed.
- Comments explain *why*, not *what*.
