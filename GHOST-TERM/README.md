# GHOST-TERM

> **a dungeon crawler resurrected from 1980**

> **Cartridge 01 of [Craft31](../)** — a forward-looking showcase.

GHOST-TERM is the ASCII dungeon crawler — the turn-based, glyph-driven,
permadeath game that lived in terminals from the late 1970s to the mid 1990s —
exhumed for the browser. Same soul, new crypt: procedurally generated floors,
fog of war, a synthesised soundscape and a haunted CRT interface. No build step,
no dependencies, no network. Open the file and play.

![GHOST-TERM title screen](docs/screenshot-title.png)

![GHOST-TERM gameplay](docs/screenshot-play.png)

## Play

**Play online:** [https://3Duxon.github.io/Craft31/GHOST-TERM/](https://3Duxon.github.io/Craft31/GHOST-TERM/)

```bash
# either open the file directly…
start index.html        # Windows
open index.html         # macOS

# …or serve it, if you prefer
npx serve .
```

The game is a static page. It runs from `file://`, offline, with no install.
If you copy only this folder, the `menu` link points to a parent that does not
exist; the game itself still runs.

## Controls

| Key                | Action                          |
| ------------------ | ------------------------------- |
| `W` `A` `S` `D`    | move (or attack by bumping)     |
| arrow keys         | move                            |
| `R`                | restart the run                 |
| `M`                | mute / unmute                   |
| `Esc`              | leave the run and return to the menu |
| seed field         | optional replay; submit to start |
| tap / click        | start; touch d-pad on mobile    |

Walk into a monster to attack it. Step on `>` to descend. Death is permanent.

## The resurrection

| Kept from the dead            | Replaced                       |
| ----------------------------- | ------------------------------ |
| ASCII glyphs on a character grid | the serial terminal         |
| One keypress per turn          | the 300-baud connection        |
| Permadeath and no save         | the floppy disk                |
| Procedural rooms and corridors | hand-drawn maps                |
| A message log with a voice     | the green phosphor monitor     |

Everything visible is a character. Everything audible is synthesised at
runtime. The only asset in the repository is an inline SVG favicon.

## Features

- **Procedural crypts** — non-overlapping rooms joined by L-shaped corridors.
  Every walkable cell is reachable; every floor's stairs are reachable.
- **Fog of war** — line-of-sight radius of 7; explored cells stay remembered but
  their occupants fade.
- **Turn-based combat** — bump to attack, aware monsters pursue and retaliate.
- **Five monsters** — crypt rat, ghoul, wraith, bone knight, revenant, gated by
  depth and scaled as you descend.
- **Loot** — soul shards for score, grave salve for healing.
- **Depth scaling** — deeper floors are denser and meaner; each descent heals 3.
- **Haunted CRT** — scanlines, vignette, flicker, glitch wordmark, all disabled
  automatically under `prefers-reduced-motion`.
- **Synthesised audio** — WebAudio only, created on first gesture, mutable.
- **Deterministic** — a seed reproduces a floor exactly; the tests rely on it.
- **Seeded runs** — enter a seed on the title screen to replay a crypt, or
  leave it blank for a fresh one. The HUD and death screen keep the seed visible.
- **Accessible** — keyboard-first, touch controls, `aria-live` log, contrast
  above 7:1, glyphs differ by shape as well as colour.

## Project layout

```
index.html              the terminal shell
css/style.css           CRT atmosphere and glyph colours
js/rng.js               seeded PRNG (mulberry32)
js/dungeon.js           rooms, corridors, FOV, BFS reachability
js/entities.js          monster and item tables
js/audio.js             WebAudio synthesis
js/ui.js                DOM renderer
js/game.js              state and turn loop (no DOM)
js/main.js              input wiring
tests/                  node:test property and smoke tests
../index.html           the Craft31 cartridge menu
../menu/                launcher catalog, styles and input
docs/                   screenshots
```

## Tests

```bash
node --test tests/
```

Twenty-nine tests, no dependencies. Generation properties run across 200
seeds; FOV checks run across 60. The turn-loop suite random-walks 30 seeded
runs and asserts the player never ends up in a wall, out of bounds, or above
maximum health. Renderer smoke tests cover the title, play and death screens.
Input tests keep the optional seed field from triggering the any-key start,
and check that `Esc` leaves a run but only blurs the seed field first.

## Why this exists

The ASCII dungeon crawler is dead the way the telegraph is dead — the ideas
survived, the interface did not. This is that interface, running again, as the
first cartridge in the Craft31 showcase. See the [Craft31 roadmap](../README.md#roadmap)
for what comes next.

## License

MIT. See [LICENSE](LICENSE).
