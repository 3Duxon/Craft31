/* ============================================================
   entities.js — monster and item tables
   Data only; spawning and combat live in game.js.
   ============================================================ */
(function (global) {
  'use strict';

  const MONSTERS = [
    { id: 'rat',      glyph: 'r', name: 'crypt rat',   hp: 2,  atk: 1, color: 'mon-rat',      minDepth: 1 },
    { id: 'ghoul',    glyph: 'g', name: 'ghoul',       hp: 4,  atk: 2, color: 'mon-ghoul',    minDepth: 1 },
    { id: 'wraith',   glyph: 'w', name: 'wraith',      hp: 5,  atk: 3, color: 'mon-wraith',   minDepth: 2 },
    { id: 'knight',   glyph: 'B', name: 'bone knight', hp: 8,  atk: 4, color: 'mon-knight',   minDepth: 3 },
    { id: 'revenant', glyph: 'R', name: 'revenant',    hp: 11, atk: 5, color: 'mon-revenant', minDepth: 4 },
  ];

  const ITEMS = [
    { id: 'soul',   glyph: '*', name: 'soul shard', color: 'item-soul' },
    { id: 'medkit', glyph: '+', name: 'grave salve', color: 'item-med' },
  ];

  function templatesForDepth(depth) {
    const pool = MONSTERS.filter((m) => m.minDepth <= depth);
    return pool.length ? pool : [MONSTERS[0]];
  }

  function cloneMonster(template, x, y, depth) {
    const bonusHp = Math.floor((depth - 1) / 2);
    return {
      kind: 'monster',
      id: template.id,
      glyph: template.glyph,
      name: template.name,
      color: template.color,
      x, y,
      hp: template.hp + bonusHp,
      maxHp: template.hp + bonusHp,
      atk: template.atk,
    };
  }

  function makeItem(template, x, y, depth) {
    return {
      kind: 'item',
      id: template.id,
      glyph: template.glyph,
      name: template.name,
      color: template.color,
      x, y,
      value: template.id === 'soul' ? 10 + depth * 5 : 0,
      heal: template.id === 'medkit' ? 5 : 0,
    };
  }

  const api = { MONSTERS, ITEMS, templatesForDepth, cloneMonster, makeItem };
  global.GT_ENTITIES = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
