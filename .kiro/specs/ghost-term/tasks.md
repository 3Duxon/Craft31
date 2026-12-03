# Tasks — GHOST//TERM

Implemented tasks are checked. Open tasks are the honest backlog for anyone
continuing the resurrection.

## Foundation

- [x] 1. Seedable PRNG (`js/rng.js`) with `randInt`, `pick`, `shuffle`
- [x] 2. Room-and-corridor generator with guaranteed connectivity
- [x] 3. Bresenham line of sight and square-radius FOV
- [x] 4. BFS reachability helper for tests
- [x] 5. Monster and item tables with depth gating

## Turn loop

- [x] 6. Player movement, wall bump, turn accounting
- [x] 7. Bump-to-attack combat with damage rolls
- [x] 8. Greedy aware-monster pursuit and adjacency attacks
- [x] 9. Item pickup: soul value and capped healing
- [x] 10. Stairs descent with depth scaling and a small heal
- [x] 11. Death state, cause of death, final score, restart

## Presentation

- [x] 12. HUD: health bar, depth, souls, turn
- [x] 13. Grid renderer with visible / seen / unknown states
- [x] 14. Message log with per-message colour
- [x] 15. Death overlay with epitaph and score
- [x] 16. Title screen with tombstone, glitch wordmark and how-to
- [x] 17. CRT scanlines, vignette, flicker, reduced-motion support
- [x] 18. Touch d-pad for coarse pointers

## Audio

- [x] 19. WebAudio synthesis for step, hit, hurt, kill, pickup, descend, death
- [x] 20. Lazy context creation on first gesture, mute toggle

## Verification

- [x] 21. Property tests for generation across 200 seeds
- [x] 22. Reachability proof for stairs and every walkable cell
- [x] 23. Determinism test per seed
- [x] 24. FOV radius and observer tests
- [x] 25. Random-walk smoke test for state integrity
- [x] 26. Combat and descent regression tests
- [x] 27. Renderer smoke tests for title, play and death screens
- [x] 33. Seed-entry input wiring and boundary validation

## Backlog

- [ ] 28. Depth-5 "relic" objective so a run has an ending
- [ ] 29. Scroll of recall: reveal the whole floor once per run
- [ ] 30. Monster flavour lines that vary by depth
- [x] 31. A seed input on the title screen for sharing runs
- [ ] 32. High-contrast theme toggle
