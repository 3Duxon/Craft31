/* Smoke tests for the turn loop.
   Kept deliberately loose: the point is that a run can start, accept moves,
   survive losing and restart, without a DOM. */
'use strict';

const test = require('node:test');
const assert = require('node:assert');

require('../js/rng.js');
const D = require('../js/dungeon.js');
require('../js/entities.js');
const G = require('../js/game.js');

const noop = () => {};
G.init({ onUpdate: noop, sfx: noop });

test('a seeded run starts on depth 1 at the entry', () => {
  G.start(1234);
  const S = G.state();

  assert.strictEqual(S.screen, 'play');
  assert.strictEqual(S.depth, 1);
  assert.strictEqual(S.turn, 0);
  assert.deepStrictEqual({ x: S.player.x, y: S.player.y }, S.dungeon.entry);
  assert.ok(S.monsters.length > 0, 'no monsters spawned');
  assert.ok(S.items.length > 0, 'no loot spawned');
  assert.ok(S.visible.has(S.player.x + ',' + S.player.y));
});

test('an explicit seed is retained for sharing', () => {
  G.start(0);
  assert.strictEqual(G.state().seed, 0);
  G.start(4294967295);
  assert.strictEqual(G.state().seed, 4294967295);
});

test('the same seed starts the same run', () => {
  G.start(99);
  const a = G.state();
  const snapshot = JSON.stringify({
    depth: a.depth,
    entry: a.dungeon.entry,
    monsters: a.monsters,
    items: a.items,
  });

  G.start(99);
  const b = G.state();
  assert.strictEqual(snapshot, JSON.stringify({
    depth: b.depth,
    entry: b.dungeon.entry,
    monsters: b.monsters,
    items: b.items,
  }));
});

test('random walks never corrupt the run', () => {
  const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0]];
  for (let seed = 1; seed <= 30; seed++) {
    G.start(seed);
    for (let step = 0; step < 120; step++) {
      const S = G.state();
      if (S.screen !== 'play') break;
      const [dx, dy] = dirs[step % dirs.length];
      G.move(dx, dy);

      const p = S.player;
      assert.ok(p.hp >= 0 && p.hp <= p.maxHp, `hp out of range seed ${seed}`);
      assert.ok(D.inBounds(S.dungeon, p.x, p.y), `player left the map seed ${seed}`);
      assert.notStrictEqual(S.dungeon.tiles[p.y][p.x], D.TILE.WALL, `player in a wall seed ${seed}`);
      assert.ok(S.log.length <= 24, 'log unbounded');
    }
    assert.ok(['play', 'dead'].includes(G.state().screen));
  }
});

test('bumping a monster damages it and spends a turn', () => {
  const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0]];
  G.start(42);
  const S = G.state();
  const monster = S.monsters[0];

  let from = null;
  let step = null;
  for (const [dx, dy] of dirs) {
    const x = monster.x - dx;
    const y = monster.y - dy;
    if (D.inBounds(S.dungeon, x, y) && S.dungeon.tiles[y][x] !== D.TILE.WALL) {
      from = { x, y };
      step = [dx, dy];
      break;
    }
  }
  assert.ok(from, 'monster has no walkable neighbour');

  S.player.x = from.x;
  S.player.y = from.y;
  S.player.hp = S.player.maxHp;
  const beforeHp = monster.hp;
  const beforeTurn = S.turn;

  G.move(step[0], step[1]);

  const stillThere = S.monsters.includes(monster);
  assert.ok(!stillThere || monster.hp < beforeHp, 'monster took no damage');
  assert.ok(S.turn > beforeTurn, 'turn did not advance');
});

test('walking onto the stairs descends a floor', () => {
  const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0]];
  G.start(5);
  const S = G.state();
  const stairs = S.dungeon.stairs;

  let from = null;
  let step = null;
  for (const [dx, dy] of dirs) {
    const x = stairs.x - dx;
    const y = stairs.y - dy;
    if (D.inBounds(S.dungeon, x, y) && S.dungeon.tiles[y][x] === D.TILE.FLOOR) {
      from = { x, y };
      step = [dx, dy];
      break;
    }
  }
  assert.ok(from, 'stairs have no walkable neighbour');

  S.player.x = from.x;
  S.player.y = from.y;
  S.player.hp = S.player.maxHp;
  G.move(step[0], step[1]);

  assert.strictEqual(S.depth, 2);
  assert.strictEqual(S.screen, 'play');
  assert.deepStrictEqual({ x: S.player.x, y: S.player.y }, S.dungeon.entry);
});

test('death is terminal until a new run starts', () => {
  G.start(7);
  const S = G.state();
  // Force the inevitable.
  S.player.hp = 1;
  S.screen = 'dead';

  G.move(1, 0);
  assert.strictEqual(G.state().screen, 'dead', 'dead players should not move');

  G.start(8);
  assert.strictEqual(G.state().screen, 'play');
  assert.strictEqual(G.state().player.hp, 14);
});
