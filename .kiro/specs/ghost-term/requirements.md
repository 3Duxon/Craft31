# Requirements — GHOST//TERM

Numbered for traceability. Every requirement maps to at least one test or a
manual check in `tasks.md`.

## R1 — A run can begin

- **R1.1** WHEN the title screen receives any key or tap outside the seed form
  THE SYSTEM SHALL start a run on depth 1.
- **R1.2** WHEN a run starts THE SYSTEM SHALL place the player on the entry
  cell, at full health, with zero souls.
- **R1.3** WHEN a seed is supplied THE SYSTEM SHALL produce an identical run.
- **R1.4** WHEN a valid seed is submitted on the title screen THE SYSTEM SHALL
  start that run and display its seed in the HUD and on the death screen.
- **R1.5** WHILE the seed field has focus THE SYSTEM SHALL accept normal
  text-entry keys without starting a random run.

## R2 — Movement

- **R2.1** WHEN the player presses a movement key THE SYSTEM SHALL attempt to
  move exactly one orthogonal cell.
- **R2.2** WHEN the destination is a wall or outside the map THE SYSTEM SHALL
  keep the player in place, log a message, and not spend a turn.
- **R2.3** WHEN the destination holds an item THE SYSTEM SHALL move the player
  onto the cell and pick the item up.
- **R2.4** WHEN the destination holds a monster THE SYSTEM SHALL attack it
  instead of moving.

## R3 — Combat

- **R3.1** WHEN the player attacks THE SYSTEM SHALL deal an integer amount
  between 1 and the player's attack plus one.
- **R3.2** WHEN a monster's health reaches zero THE SYSTEM SHALL remove it,
  award souls, and increment the kill count.
- **R3.3** WHEN an aware monster is adjacent to the player THE SYSTEM SHALL
  attack for an integer amount between 1 and its attack.
- **R3.4** WHEN the player's health reaches zero THE SYSTEM SHALL end the run
  immediately, name the killer, and stop accepting moves.

## R4 — Dungeon generation

- **R4.1** WHEN a floor is generated THE SYSTEM SHALL produce rooms that do not
  overlap, with at least one tile between them.
- **R4.2** WHEN a floor is generated THE SYSTEM SHALL connect every room with
  walkable corridors.
- **R4.3** WHEN a floor is generated THE SYSTEM SHALL place exactly one stairs
  tile and guarantee it is reachable from the entry.
- **R4.4** THE SYSTEM SHALL never carve through the outer wall.

## R5 — Visibility

- **R5.1** WHEN the player acts THE SYSTEM SHALL reveal every cell within a
  Chebyshev radius of 7 that has line of sight.
- **R5.2** WHEN a cell has been seen THE SYSTEM SHALL remember it as explored
  for the rest of the floor, but hide its monsters and items.
- **R5.3** THE SYSTEM SHALL reveal walls that bound a visible cell.

## R6 — Loot

- **R6.1** WHEN the player picks up a soul shard THE SYSTEM SHALL add its value
  to the soul total.
- **R6.2** WHEN the player picks up grave salve THE SYSTEM SHALL heal up to
  five health, without exceeding the maximum.

## R7 — Descent

- **R7.1** WHEN the player steps onto the stairs THE SYSTEM SHALL generate the
  next floor and place the player at its entry.
- **R7.2** WHEN descending THE SYSTEM SHALL heal three health, capped at the
  maximum.
- **R7.3** WHEN generating a deeper floor THE SYSTEM SHALL increase monster
  count and strength, up to a cap.

## R8 — Death and score

- **R8.1** WHEN the run ends THE SYSTEM SHALL display the cause of death, the
  depth reached, souls, kills, turns and a final score.
- **R8.2** WHEN the death screen is shown THE SYSTEM SHALL restart on `R`,
  `Enter`, `Space`, or a tap.

## R9 — Presentation

- **R9.1** THE SYSTEM SHALL render the floor as monospace glyphs that stay
  aligned at every supported width.
- **R9.2** THE SYSTEM SHALL remain playable with touch controls on coarse
  pointers.
- **R9.3** THE SYSTEM SHALL disable decorative animation under
  `prefers-reduced-motion: reduce`.

## R10 — Sound

- **R10.1** THE SYSTEM SHALL synthesise all sound effects with WebAudio and
  load no audio files.
- **R10.2** THE SYSTEM SHALL create the audio context only after a user gesture.
- **R10.3** WHEN sound is muted THE SYSTEM SHALL produce no audio until unmuted.

## R11 — Portability

- **R11.1** THE SYSTEM SHALL run when `index.html` is opened from `file://`,
  with no server, no build and no network.
- **R11.2** THE SYSTEM SHALL ship with no runtime dependencies.
