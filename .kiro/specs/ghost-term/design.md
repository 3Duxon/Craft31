# Design — GHOST//TERM

## Shape of the thing

A single page, seven small scripts, no build. The page is a terminal shell; the
game replaces its contents per turn. The separation that matters is
**logic vs. presentation**:

```
index.html
  css/style.css        atmosphere, layout, glyph colours
  js/rng.js            seeded PRNG              (pure)
  js/dungeon.js        generation, FOV, BFS     (pure)
  js/entities.js       monster/item tables      (pure)
  js/audio.js          WebAudio synthesis       (side-effect only)
  js/ui.js             DOM renderer             (reads state)
  js/game.js           state + turn loop        (no DOM)
  js/main.js           keyboard/touch wiring    (calls game)
```

`game.js` owns one mutable state object and calls an injected `onUpdate(state)`
after every mutation. `ui.js` renders that state. `main.js` is the only file
that knows about the DOM *and* the game at the same time.

## Why classic scripts

Opening `index.html` from disk is a requirement (R11). Chrome blocks
`<script type="module">` over `file://` because modules are fetched with CORS
semantics. IIFEs that attach to `globalThis` sidestep this completely, and the
same files can be `require`d by Node tests because each one also sets
`module.exports` when it exists.

## Generation

1. Rejection-sample up to 11 rooms (`4–9 × 3–5`) inside the border.
2. Reject a room if it overlaps an existing room plus a one-tile margin.
3. Connect room *i-1* to room *i* with an L-shaped corridor, alternating
   horizontal-first at random.
4. Entry is the first room's centre; stairs are the last room's centre.

Because corridors are carved in room order and every room is connected to the
previous one, connectivity is structural: the union of rooms plus corridors is
a connected component. The test suite still proves it with BFS across 200
seeds, because structural arguments are easy to break with a later edit.

## Visibility

For every cell within Chebyshev distance 7, cast a Bresenham line from the
player. Walls block the ray but the wall cell at the end of a clear ray is
visible, which gives the player a readable room outline. `seen` is additive and
never cleared during a floor; the renderer shows `seen` cells dim and hides
their occupants (R5.2). This is the classic "remembered map" behaviour.

## Turn loop

```
input → move/attack/pickup
      → monsters act (if aware)
      → turn += 1
      → recompute FOV
      → render
```

Monsters are aware within 7 cells with line of sight. Movement is greedy along
the larger axis, with the other axis as fallback, and refuses walls, the player,
and other monsters. No pathfinding: the crypt is open enough that greedy
movement reads as intent, and a starving ghoul is scarier than a smart one.

## State

One object, `S`, with `screen ∈ {title, play, dead}`. The renderer branches on
`screen`; `move()` refuses to act unless `screen === 'play'`. Death is a state,
not an exception. Restarting replaces `S.player` and regenerates the floor; there
is no reset logic that can forget a field. `S.seed` is an unsigned 32-bit
value. `start(seed)` uses it directly; omitting it draws a fresh seed. The HUD
and death panel expose it so a run can be replayed from the title-screen field.

## Failure modes considered

- **No rooms generated** (theoretically possible): fall back to one fixed room.
- **Corridor hitting the border**: carve clamps to `1..width-2`, and room
  centres are already inside that range.
- **FOV at map edges**: all loops clamp to bounds.
- **Audio autoplay policy**: context is created/resumed on the first key or tap.
- **Very narrow screens**: grid font-size clamps down; touch d-pad appears.

## Testing strategy

`node:test`, no dependencies. Generation properties run across 200 seeds and
FOV checks across 60. Smoke tests cover 30 seeded runs of 120 random moves,
combat, descent, the seed-entry wiring, and the title/play/death renderer.
The tests import the same files the browser loads, so there is no second
implementation to drift.

## Deliberate omissions

- No save system, no network, no analytics (product non-goals).
- No sprite pipeline: glyphs are the art direction, not a placeholder.
- No pathfinding: greedy pursuit is cheaper and reads better in a dark room.
