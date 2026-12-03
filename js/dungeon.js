/* ============================================================
   dungeon.js — procedural crypt, line of sight, reachability
   Pure logic: no DOM. Shared by the browser game and node tests.
   ============================================================ */
(function (global) {
  'use strict';

  const { randInt } = global.GT_RNG;

  const WIDTH = 48;
  const HEIGHT = 24;
  const TILE = { WALL: 0, FLOOR: 1, STAIRS: 2 };

  function createGrid(w, h, fill) {
    const grid = new Array(h);
    for (let y = 0; y < h; y++) {
      grid[y] = new Uint8Array(w);
      if (fill) grid[y].fill(fill);
    }
    return grid;
  }

  function inBounds(dungeon, x, y) {
    return x >= 0 && y >= 0 && x < dungeon.width && y < dungeon.height;
  }

  /** Carve an L-shaped corridor between two room centres. */
  function carveCorridor(tiles, a, b, rng) {
    let x = a.x;
    let y = a.y;
    const horizontalFirst = rng() < 0.5;

    const carve = (cx, cy) => {
      if (cy > 0 && cy < tiles.length - 1 && cx > 0 && cx < tiles[0].length - 1) {
        if (tiles[cy][cx] === TILE.WALL) tiles[cy][cx] = TILE.FLOOR;
      }
    };

    if (horizontalFirst) {
      while (x !== b.x) { carve(x, y); x += x < b.x ? 1 : -1; }
      while (y !== b.y) { carve(x, y); y += y < b.y ? 1 : -1; }
    } else {
      while (y !== b.y) { carve(x, y); y += y < b.y ? 1 : -1; }
      while (x !== b.x) { carve(x, y); x += x < b.x ? 1 : -1; }
    }
    carve(x, y);
  }

  /**
   * Generate one floor of the crypt.
   * Rooms never overlap (one-tile padding), and corridors connect them in
   * room order, which guarantees every room — and therefore the stairs — is
   * reachable from the entry.
   */
  function generateDungeon(rng, options) {
    const opts = options || {};
    const width = opts.width || WIDTH;
    const height = opts.height || HEIGHT;
    const attempts = opts.roomAttempts || 80;
    const maxRooms = opts.maxRooms || 11;

    const tiles = createGrid(width, height, TILE.WALL);
    const rooms = [];

    for (let i = 0; i < attempts && rooms.length < maxRooms; i++) {
      const w = randInt(rng, 4, 9);
      const h = randInt(rng, 3, 5);
      const x = randInt(rng, 1, width - w - 2);
      const y = randInt(rng, 1, height - h - 2);

      const overlaps = rooms.some((o) =>
        x < o.x + o.w + 1 && x + w + 1 > o.x &&
        y < o.y + o.h + 1 && y + h + 1 > o.y
      );
      if (overlaps) continue;

      const room = { x, y, w, h, cx: x + (w >> 1), cy: y + (h >> 1) };
      rooms.push(room);

      for (let ry = y; ry < y + h; ry++) {
        for (let rx = x; rx < x + w; rx++) tiles[ry][rx] = TILE.FLOOR;
      }
    }

    // Extremely unlikely, but never return a crypt with no rooms.
    if (rooms.length === 0) {
      const room = { x: 2, y: 2, w: 8, h: 5, cx: 6, cy: 4 };
      rooms.push(room);
      for (let ry = 2; ry < 7; ry++) for (let rx = 2; rx < 10; rx++) tiles[ry][rx] = TILE.FLOOR;
    }

    for (let i = 1; i < rooms.length; i++) {
      carveCorridor(tiles, rooms[i - 1], rooms[i], rng);
    }

    const entry = { x: rooms[0].cx, y: rooms[0].cy };
    const last = rooms[rooms.length - 1];
    const stairs = { x: last.cx, y: last.cy };
    tiles[stairs.y][stairs.x] = TILE.STAIRS;

    return { width, height, tiles, rooms, entry, stairs };
  }

  /** Every walkable (non-stairs) cell, for spawning monsters and loot. */
  function floorCells(dungeon) {
    const cells = [];
    for (let y = 0; y < dungeon.height; y++) {
      for (let x = 0; x < dungeon.width; x++) {
        if (dungeon.tiles[y][x] === TILE.FLOOR) cells.push({ x, y });
      }
    }
    return cells;
  }

  /**
   * Bresenham line of sight. Walls block sight, but the wall cell itself is
   * visible so the player can see the edge of a room.
   */
  function hasLineOfSight(tiles, x0, y0, x1, y1) {
    let dx = Math.abs(x1 - x0);
    let dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    let x = x0;
    let y = y0;

    // Guard against malformed callers; the game never asks out of bounds.
    if (!tiles[y0] || tiles[y0][x0] === undefined) return false;

    while (true) {
      const isStart = x === x0 && y === y0;
      const isEnd = x === x1 && y === y1;
      if (!isStart && !isEnd && (!tiles[y] || tiles[y][x] === TILE.WALL)) return false;
      if (isEnd) return true;

      const e2 = 2 * err;
      if (e2 > -dy) { err -= dy; x += sx; }
      if (e2 < dx) { err += dx; y += sy; }
    }
  }

  /** Set of "x,y" strings visible from (px, py) within a square radius. */
  function computeFOV(dungeon, px, py, radius) {
    const r = radius == null ? 7 : radius;
    const visible = new Set();
    const minY = Math.max(0, py - r);
    const maxY = Math.min(dungeon.height - 1, py + r);
    const minX = Math.max(0, px - r);
    const maxX = Math.min(dungeon.width - 1, px + r);

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        if (Math.max(Math.abs(x - px), Math.abs(y - py)) > r) continue;
        if (hasLineOfSight(dungeon.tiles, px, py, x, y)) visible.add(x + ',' + y);
      }
    }
    return visible;
  }

  /** BFS over walkable tiles; used by tests to prove the stairs are reachable. */
  function bfsReachable(dungeon, start) {
    const seen = new Set();
    const queue = [[start.x, start.y]];
    seen.add(start.x + ',' + start.y);

    while (queue.length) {
      const [x, y] = queue.shift();
      const neighbours = [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]];
      for (const [nx, ny] of neighbours) {
        if (!inBounds(dungeon, nx, ny)) continue;
        if (dungeon.tiles[ny][nx] === TILE.WALL) continue;
        const key = nx + ',' + ny;
        if (seen.has(key)) continue;
        seen.add(key);
        queue.push([nx, ny]);
      }
    }
    return seen;
  }

  const api = {
    WIDTH, HEIGHT, TILE,
    createGrid, generateDungeon, floorCells,
    hasLineOfSight, computeFOV, bfsReachable, inBounds,
  };
  global.GT_DUNGEON = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
