# GHOST-TERM

> **a dungeon crawler resurrected from 1980**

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

## Controls

| Key                | Action                          |
| ------------------ | ------------------------------- |
| `W` `A` `S` `D`    | move (or attack by bumping)     |
| arrow keys         | move                            |
| `R`                | restart the run                 |
| `M`                | mute / unmute                   |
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
../.kiro/               repository-level spec, steering and hooks
docs/                   screenshots
```

## Built with Kiro

The initial prototype was assembled in another editor. Kiro was then used to
audit the implementation against the spec, repair accessibility and test gaps,
and add seeded runs. The repository is organised as a Kiro project, not just a
folder of code.

- **Spec-driven development** — `.kiro/specs/ghost-term/` holds
  `requirements.md` (EARS-style, R1–R11), `design.md` (architecture and
  trade-offs) and `tasks.md` (implemented work plus an honest backlog). Work is
  driven from the requirements rather than from vibes.
- **Steering** — `.kiro/steering/product.md`, `tech.md` and `style.md` pin down
  the audience, the zero-dependency/file:// constraints, the palette, the
  glyphs and the copy voice, so generated code stays in the same world.
- **Agent hooks** — `.kiro/hooks/` contains four hooks:
  - `test-on-save` runs `node --test GHOST-TERM/tests/` whenever a game or test file changes.
  - `guard-kiro-dir` checks that `.gitignore` never excludes `.kiro`.
  - `spec-audit` (manual) maps every requirement to its implementation and proof.
  - `playtest-checklist` (manual) runs the pre-submission checks.

The repository-level `.kiro` directory is intentionally committed: the hackathon rules require
it, and it is the record of how the project was built.

## Tests

```bash
node --test tests/
```

Twenty-five tests, no dependencies. Generation properties run across 200
seeds; FOV checks run across 60. The turn-loop suite random-walks 30 seeded
runs and asserts the player never ends up in a wall, out of bounds, or above
maximum health. Renderer smoke tests cover the title, play and death screens.
Input tests keep the optional seed field from triggering the any-key start.

## Why this exists

Built for **Kiroween 2026**, category **Resurrection**: bring a dead technology
back to life with today's tools. The ASCII dungeon crawler is dead the way the
telegraph is dead — the ideas survived, the interface did not. This is that
interface, running again.

## License

MIT. See [LICENSE](LICENSE).
