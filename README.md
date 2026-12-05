# Craft31

A forward-looking showcase of small, self-contained ideas for the browser.

Craft31 is not a product launch. It is a public sketchbook: each cartridge is
a complete little experiment, playable with no build step, no dependencies and
no network.

## Roadmap

- **2027 Q1** — a mysterious game is scheduled to launch.
- **2027 Q2** — the in-house engine behind that game is scheduled to be
  open-sourced.

The dates are the plan, not a promise of the final shape. This repository is
where the ideas are tested in public first.

## Cartridges

| Slot | Project | Status | Play |
| ---- | ------- | ------ | ---- |
| 00 | [MULTICART](index.html) | cartridge directory | [open](https://3Duxon.github.io/Craft31/) |
| 01 | [GHOST-TERM](GHOST-TERM/) | playable | [play online](https://3Duxon.github.io/Craft31/GHOST-TERM/) |
| 02 | `??????????` | 2027 Q1 | — |
| 03 | the in-house engine | 2027 Q2 · open source | — |
| 04–31 | empty | reserved | — |

## The multicart

The GitHub Pages homepage is a small cartridge selector, built like a 31-in-1
console menu. Pick a slot and the game takes over the same CRT. `Esc`, or the
`menu` link in the game footer, returns to the selector. Leaving a run ends it;
death is permanent.

## Run it locally

```bash
# open the menu directly
start index.html        # Windows
open index.html         # macOS

# or serve the repository
npx serve .
```

## Tests

```bash
node --test GHOST-TERM/tests/
node --test menu/tests/
```

## License

MIT. See [LICENSE](LICENSE).
