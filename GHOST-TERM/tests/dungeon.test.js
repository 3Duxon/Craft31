/* Property tests for the crypt generator.
   No dependencies: node --test tests/ runs these.
   Each property is checked across many seeds rather than one fixture. */
'use strict';

const test = require('node:test');
const assert = require('node:assert');

const RNG = require('../js/rng.js');
const D = require('../js/dungeon.js');

const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);

function flatten(tiles) {
  return tiles.map((row) => Array.from(row).join('')).join('/');
}

test('generated floors stay inside the terminal', () => {
  for (const seed of SEEDS) {
    const dungeon = D.generateDungeon(RNG.mulberry32(seed));
    assert.strictEqual(dungeon.width, D.WIDTH, 'width seed ' + seed);
    assert.strictEqual(dungeon.height, D.HEIGHT, 'height seed ' + seed);
    assert.strictEqual(dungeon.tiles.length, D.HEIGHT);

    for (let y = 0; y < dungeon.height; y++) {
      assert.strictEqual(dungeon.tiles[y].length, dungeon.width);
      for (let x = 0; x < dungeon.width; x++) {
        const tile = dungeon.tiles[y][x];
        assert.ok(tile === D.TILE.WALL || tile === D.TILE.FLOOR || tile === D.TILE.STAIRS);
      }
    }
  }
});

test('the outer wall is never breached', () => {
  for (const seed of SEEDS) {
    const { tiles, width, height } = D.generateDungeon(RNG.mulberry32(seed));
    for (let x = 0; x < width; x++) {
      assert.strictEqual(tiles[0][x], D.TILE.WALL, 'top seed ' + seed);
      assert.strictEqual(tiles[height - 1][x], D.TILE.WALL, 'bottom seed ' + seed);
    }
    for (let y = 0; y < height; y++) {
      assert.strictEqual(tiles[y][0], D.TILE.WALL, 'left seed ' + seed);
      assert.strictEqual(tiles[y][width - 1], D.TILE.WALL, 'right seed ' + seed);
    }
  }
});

test('entry and stairs are walkable and the stairs are reachable', () => {
  for (const seed of SEEDS) {
    const dungeon = D.generateDungeon(RNG.mulberry32(seed));
    const { entry, stairs, tiles } = dungeon;

    assert.notStrictEqual(tiles[entry.y][entry.x], D.TILE.WALL, 'entry seed ' + seed);
    assert.strictEqual(tiles[stairs.y][stairs.x], D.TILE.STAIRS, 'stairs tile seed ' + seed);

    const reachable = D.bfsReachable(dungeon, entry);
    assert.ok(reachable.has(stairs.x + ',' + stairs.y), 'stairs unreachable seed ' + seed);
  }
});

test('every walkable cell is reachable from the entry', () => {
  for (const seed of SEEDS) {
    const dungeon = D.generateDungeon(RNG.mulberry32(seed));
    const reachable = D.bfsReachable(dungeon, dungeon.entry);

    for (let y = 0; y < dungeon.height; y++) {
      for (let x = 0; x < dungeon.width; x++) {
        if (dungeon.tiles[y][x] === D.TILE.WALL) continue;
        assert.ok(reachable.has(x + ',' + y), `orphan cell ${x},${y} seed ${seed}`);
      }
    }
  }
});

test('the same seed always exhumes the same floor', () => {
  for (const seed of SEEDS.slice(0, 50)) {
    const a = D.generateDungeon(RNG.mulberry32(seed));
    const b = D.generateDungeon(RNG.mulberry32(seed));
    assert.strictEqual(flatten(a.tiles), flatten(b.tiles), 'seed ' + seed);
    assert.deepStrictEqual(a.entry, b.entry);
    assert.deepStrictEqual(a.stairs, b.stairs);
    assert.strictEqual(a.rooms.length, b.rooms.length);
  }
});

test('different seeds produce different crypts', () => {
  const maps = new Set();
  for (const seed of SEEDS) {
    maps.add(flatten(D.generateDungeon(RNG.mulberry32(seed)).tiles));
  }
  assert.ok(maps.size > SEEDS.length * 0.9, 'maps are suspiciously alike');
});

test('floorCells returns only plain floor', () => {
  for (const seed of SEEDS.slice(0, 40)) {
    const dungeon = D.generateDungeon(RNG.mulberry32(seed));
    const cells = D.floorCells(dungeon);
    assert.ok(cells.length > 20, 'seed ' + seed);
    for (const cell of cells) {
      assert.strictEqual(dungeon.tiles[cell.y][cell.x], D.TILE.FLOOR);
    }
  }
});

test('line of sight sees the observer and stops at walls', () => {
  for (const seed of SEEDS.slice(0, 60)) {
    const dungeon = D.generateDungeon(RNG.mulberry32(seed));
    const { entry, tiles } = dungeon;
    assert.ok(D.hasLineOfSight(tiles, entry.x, entry.y, entry.x, entry.y));
  }

  // The wall itself is visible; the floor immediately behind it is not.
  const tiles = D.createGrid(5, 3, D.TILE.WALL);
  tiles[1][1] = D.TILE.FLOOR;
  tiles[1][2] = D.TILE.FLOOR;
  tiles[1][4] = D.TILE.FLOOR;
  assert.ok(D.hasLineOfSight(tiles, 1, 1, 2, 1), 'blocking wall is visible');
  assert.strictEqual(D.hasLineOfSight(tiles, 1, 1, 4, 1), false);
});

test('field of view respects its radius', () => {
  for (const seed of SEEDS.slice(0, 60)) {
    const dungeon = D.generateDungeon(RNG.mulberry32(seed));
    const { entry } = dungeon;
    const radius = 7;
    const visible = D.computeFOV(dungeon, entry.x, entry.y, radius);

    assert.ok(visible.has(entry.x + ',' + entry.y), 'observer invisible seed ' + seed);

    for (const key of visible) {
      const [x, y] = key.split(',').map(Number);
      const distance = Math.max(Math.abs(x - entry.x), Math.abs(y - entry.y));
      assert.ok(distance <= radius, `fov leak at ${key} seed ${seed}`);
      assert.ok(dungeon.tiles[y][x] !== undefined);
    }
  }
});
