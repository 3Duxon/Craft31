/* ============================================================
   game.js — turn loop, combat, spawning, descent
   The whole game state lives in one small object so the UI can
   render it and the tests could inspect it without a DOM.
   ============================================================ */
(function (global) {
  'use strict';

  const R = global.GT_RNG;
  const D = global.GT_DUNGEON;
  const E = global.GT_ENTITIES;

  const START_HP = 14;
  const START_ATK = 2;
  const FOV_RADIUS = 7;
  const LOG_LIMIT = 24;

  let cb = { onUpdate: function () {}, sfx: function () {} };
  let rng = null;

  const S = {
    screen: 'title',   // title | play | dead
    seed: 0,
    depth: 0,
    turn: 0,
    player: null,
    monsters: [],
    items: [],
    dungeon: null,
    visible: new Set(),
    seen: new Set(),
    log: [],
    cause: '',
  };

  function init(callbacks) {
    cb = Object.assign({}, cb, callbacks);
    emit();
  }

  function state() { return S; }

  function emit() { cb.onUpdate(S); }

  function addLog(text, cls) {
    S.log.push({ text: text, cls: cls || '' });
    if (S.log.length > LOG_LIMIT) S.log.shift();
  }

  function chebyshev(a, b) {
    return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
  }

  function monsterAt(x, y) {
    for (const m of S.monsters) if (m.x === x && m.y === y) return m;
    return null;
  }

  function itemAt(x, y) {
    for (const it of S.items) if (it.x === x && it.y === y) return it;
    return null;
  }

  function recomputeFov() {
    S.visible = D.computeFOV(S.dungeon, S.player.x, S.player.y, FOV_RADIUS);
    for (const key of S.visible) S.seen.add(key);
  }

  /* ---------------- lifecycle ---------------- */

  function showTitle() {
    S.screen = 'title';
    emit();
  }

  function start(seed) {
    const s = (seed == null ? (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) : seed) >>> 0;
    rng = R.mulberry32(s);
    S.seed = s;
    S.depth = 0;
    S.turn = 0;
    S.log = [];
    S.cause = '';
    S.player = {
      x: 0, y: 0,
      hp: START_HP, maxHp: START_HP, atk: START_ATK,
      souls: 0, kills: 0,
    };
    S.screen = 'play';
    cb.sfx('start');
    descend(true);
  }

  function descend(first) {
    S.depth += 1;
    S.dungeon = D.generateDungeon(rng);
    S.monsters = [];
    S.items = [];
    S.visible = new Set();
    S.seen = new Set();

    const p = S.player;
    p.x = S.dungeon.entry.x;
    p.y = S.dungeon.entry.y;

    spawn();
    recomputeFov();

    if (first) {
      addLog('You descend into the crypt. The air tastes of rust.', 'dim');
      addLog('Find the stairs ( > ) and go deeper.', '');
    } else {
      const healed = Math.min(3, p.maxHp - p.hp);
      p.hp += healed;
      addLog('Depth ' + S.depth + '. You bind your wounds. (+' + healed + ' HP)', 'good');
    }
    cb.sfx('descend');
    emit();
  }

  function spawn() {
    const cells = R.shuffle(
      rng,
      D.floorCells(S.dungeon).filter((c) => chebyshev(c, S.dungeon.entry) >= 4)
    );
    let i = 0;
    const take = () => (i < cells.length ? cells[i++] : null);

    const pool = E.templatesForDepth(S.depth);
    const monsterCount = Math.min(3 + S.depth * 2, 12);
    for (let n = 0; n < monsterCount; n++) {
      const cell = take();
      if (!cell) break;
      S.monsters.push(E.cloneMonster(R.pick(rng, pool), cell.x, cell.y, S.depth));
    }

    const soulCount = 4 + S.depth;
    for (let n = 0; n < soulCount; n++) {
      const cell = take();
      if (!cell) break;
      S.items.push(E.makeItem(E.ITEMS[0], cell.x, cell.y, S.depth));
    }

    const medCount = S.depth > 2 ? 2 : 1;
    for (let n = 0; n < medCount; n++) {
      const cell = take();
      if (!cell) break;
      S.items.push(E.makeItem(E.ITEMS[1], cell.x, cell.y, S.depth));
    }
  }

  /* ---------------- player actions ---------------- */

  function move(dx, dy) {
    if (S.screen !== 'play') return;
    if (!dx && !dy) return;

    const p = S.player;
    const nx = p.x + dx;
    const ny = p.y + dy;

    if (!D.inBounds(S.dungeon, nx, ny) || S.dungeon.tiles[ny][nx] === D.TILE.WALL) {
      addLog('A wall. Cold, damp, unimpressed.', 'dim');
      cb.sfx('bump');
      emit();
      return;
    }

    const monster = monsterAt(nx, ny);
    if (monster) {
      attackMonster(monster);
      monstersAct();
      finishTurn();
      return;
    }

    p.x = nx;
    p.y = ny;

    const item = itemAt(nx, ny);
    if (item) pickUp(item);

    cb.sfx('step');

    if (S.dungeon.tiles[ny][nx] === D.TILE.STAIRS) {
      descend(false);
      return;
    }

    monstersAct();
    finishTurn();
  }

  function pickUp(item) {
    S.items = S.items.filter((it) => it !== item);
    const p = S.player;

    if (item.id === 'soul') {
      p.souls += item.value;
      addLog('You prise a soul shard from the dust. +' + item.value + ' souls.', 'item');
    } else {
      const healed = Math.min(item.heal, p.maxHp - p.hp);
      p.hp += healed;
      if (healed > 0) addLog('You smear grave salve on the wound. +' + healed + ' HP.', 'item');
      else addLog('The grave salve is wasted on the whole.', 'dim');
    }
    cb.sfx('pickup');
  }

  function attackMonster(monster) {
    const p = S.player;
    const dmg = R.randInt(rng, 1, p.atk + 1);
    monster.hp -= dmg;

    if (monster.hp <= 0) {
      S.monsters = S.monsters.filter((m) => m !== monster);
      const gain = 4 + S.depth * 2;
      p.souls += gain;
      p.kills += 1;
      addLog('The ' + monster.name + ' comes apart. +' + gain + ' souls.', 'good');
      cb.sfx('kill');
    } else {
      addLog('You strike the ' + monster.name + ' for ' + dmg + '.', 'hit');
      cb.sfx('hit');
    }
  }

  /* ---------------- monsters ---------------- */

  function monstersAct() {
    const p = S.player;
    for (const m of S.monsters.slice()) {
      if (p.hp <= 0) break;
      if (chebyshev(m, p) > FOV_RADIUS) continue;
      if (!D.hasLineOfSight(S.dungeon.tiles, m.x, m.y, p.x, p.y)) continue;

      if (chebyshev(m, p) === 1) {
        attackPlayer(m);
        continue;
      }

      const step = stepToward(m, p);
      if (step) { m.x = step[0]; m.y = step[1]; }
    }
  }

  function stepToward(m, p) {
    const dx = Math.sign(p.x - m.x);
    const dy = Math.sign(p.y - m.y);
    const candidates = [];

    if (Math.abs(p.x - m.x) >= Math.abs(p.y - m.y)) {
      if (dx) candidates.push([dx, 0]);
      if (dy) candidates.push([0, dy]);
    } else {
      if (dy) candidates.push([0, dy]);
      if (dx) candidates.push([dx, 0]);
    }

    for (const [ax, ay] of candidates) {
      const nx = m.x + ax;
      const ny = m.y + ay;
      if (!D.inBounds(S.dungeon, nx, ny)) continue;
      if (S.dungeon.tiles[ny][nx] === D.TILE.WALL) continue;
      if (nx === p.x && ny === p.y) continue;
      if (monsterAt(nx, ny)) continue;
      return [nx, ny];
    }
    return null;
  }

  function attackPlayer(monster) {
    const p = S.player;
    const dmg = R.randInt(rng, 1, monster.atk);
    p.hp -= dmg;
    addLog('The ' + monster.name + ' rakes you for ' + dmg + '.', 'bad');
    cb.sfx('hurt');

    if (p.hp <= 0) {
      p.hp = 0;
      die('Slain by a ' + monster.name);
    }
  }

  function die(cause) {
    S.screen = 'dead';
    S.cause = cause;
    addLog('You die. The dark keeps what it takes.', 'bad');
    cb.sfx('death');
  }

  function finishTurn() {
    if (S.screen === 'play') S.turn += 1;
    recomputeFov();
    emit();
  }

  function score() {
    if (!S.player) return 0;
    return S.player.souls + S.depth * 20 + S.player.kills * 10;
  }

  const api = { init, state, showTitle, start, move, score };
  global.GT_GAME = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
