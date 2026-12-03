---
inclusion: always
---

# Style — GHOST//TERM

## Palette

Phosphor green on near-black, with three accent colours used sparingly:

| Token        | Hex       | Use                                  |
| ------------ | --------- | ------------------------------------ |
| background   | `#040706` | the void                             |
| ink          | `#b9ffd2` | UI text, player                      |
| dim ink      | `#79b593` | secondary text, hud labels           |
| wall         | `#3f9c63` | `#` glyphs                           |
| floor        | `#6fd79b` | `.` glyphs                           |
| soul         | `#ffd166` | soul shards, score                   |
| blood        | `#ff7b8d` | damage, death, the `//` in the name  |
| stairs       | `#b98bff` | `>` glyphs                           |

Monsters: rat `#c98f6b`, ghoul `#ff5d73`, wraith `#9ad7ff`,
bone knight `#e8e2c9`, revenant `#ff8a3d`.

## Glyphs

Classic and ASCII-first. Every glyph must render at the same width in a
monospace font:

- `@` player
- `#` wall
- `.` floor
- `>` stairs
- `*` soul shard
- `+` grave salve
- `r g w B R` monsters
- `†` the player's corpse on the death screen

## Presentation

- CRT effects are atmosphere, not information. Scanlines, vignette and the
  occasional flicker must never obscure a glyph.
- Glow is a `text-shadow`, never a bitmap.
- No images, no icon fonts, no web fonts. The favicon is an inline SVG data URI.
- All motion is decorative and must be disabled under
  `prefers-reduced-motion: reduce`.

## Copy

- Short declarative sentences. No exclamation marks. No emoji in-game.
- Second person, present tense: "You prise a soul shard from the dust."
- Damage and death are stated plainly, without gore.
- The title is always written `GHOST//TERM` with two slashes.

## Accessibility

- The game is fully playable with one hand on the keyboard.
- Touch controls appear automatically on coarse pointers.
- The screen region is focusable and labelled; the log is an `aria-live` region.
- Colour is never the only signal: monsters and items also differ by glyph.
- Contrast of body text against the background must stay above 7:1.
