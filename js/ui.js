/* ============================================================
   ui.js — terminal renderer
   Everything is plain DOM and monospace text: no canvas, no fonts.
   ============================================================ */
(function (global) {
  'use strict';

  const D = global.GT_DUNGEON;

  const TOMB = [
    '        ________________',
    '       /                \\',
    '      |   R . I . P .    |',
    '      |   1978 - 1995    |',
    '      |   ASCII GAMES    |',
    '      |                  |',
    '      |        ?         |',
    '      |__________________|',
  ].join('\n');

  function esc(value) {
    return String(value).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  }

  function hpBar(p) {
    const filled = Math.max(0, Math.min(10, Math.round((p.hp / p.maxHp) * 10)));
    return '█'.repeat(filled) + '<span class="empty">' + '░'.repeat(10 - filled) + '</span>';
  }

  function hud(S) {
    const p = S.player;
    const low = p.hp <= p.maxHp * 0.34;
    return [
      '<span>HP <b class="hp' + (low ? ' low' : '') + '">' + p.hp + '/' + p.maxHp + '</b></span>',
      '<span class="bar">' + hpBar(p) + '</span>',
      '<span>Depth <b>' + S.depth + '</b></span>',
      '<span>Souls <b>' + p.souls + '</b></span>',
      '<span>Turn <b>' + S.turn + '</b></span>',
      '<span>Seed <b>' + S.seed + '</b></span>',
    ].join('');
  }

  function cellClass(tile, dim) {
    if (tile === D.TILE.WALL) return 'wall' + (dim ? ' dim' : '');
    if (tile === D.TILE.STAIRS) return 'stairs' + (dim ? ' dim' : '');
    return 'floor' + (dim ? ' dim' : '');
  }

  function cellGlyph(tile) {
    if (tile === D.TILE.WALL) return '#';
    if (tile === D.TILE.STAIRS) return '>';
    return '.';
  }

  function grid(S) {
    const p = S.player;
    const dungeon = S.dungeon;
    let html = '';

    for (let y = 0; y < dungeon.height; y++) {
      for (let x = 0; x < dungeon.width; x++) {
        const key = x + ',' + y;
        const visible = S.visible.has(key);
        const seen = S.seen.has(key);
        const tile = dungeon.tiles[y][x];

        let ch = ' ';
        let cls = 'void';

        if (p.x === x && p.y === y) {
          if (S.screen === 'dead') { ch = '†'; cls = 'player dead'; }
          else { ch = '@'; cls = 'player'; }
        } else if (visible) {
          const monster = S.monsters.find((m) => m.x === x && m.y === y);
          const item = S.items.find((it) => it.x === x && it.y === y);
          if (monster) { ch = monster.glyph; cls = monster.color; }
          else if (item) { ch = item.glyph; cls = item.color; }
          else { ch = cellGlyph(tile); cls = cellClass(tile, false); }
        } else if (seen) {
          ch = cellGlyph(tile);
          cls = cellClass(tile, true);
        }

        if (cls === 'void') html += ' ';
        else html += '<span class="c ' + cls + '">' + esc(ch) + '</span>';
      }
      html += '\n';
    }
    return html;
  }

  function logPanel(S) {
    const lines = S.log.slice(-6);
    let html = '';
    for (const line of lines) {
      html += '<div class="line ' + line.cls + '">' + esc(line.text) + '</div>';
    }
    if (!lines.length) html = '<div class="line dim">The terminal waits.</div>';
    return html;
  }

  function deathPanel(S) {
    const p = S.player;
    const score = p.souls + S.depth * 20 + p.kills * 10;
    return [
      '<div class="overlay">',
      '<div class="epitaph">YOU DIED</div>',
      '<p class="cause">' + esc(S.cause) + ' on depth ' + S.depth + '.</p>',
      '<p class="score">SOULS ' + p.souls + ' · KILLS ' + p.kills + ' · TURNS ' + S.turn + ' · SCORE ' + score + '</p>',
      '<p class="seed">SEED ' + S.seed + '</p>',
      '<button type="button" data-action="restart">Rise again [R]</button>',
      '</div>',
    ].join('');
  }

  function renderTitle(el) {
    el.innerHTML = [
      '<div class="title-screen">',
      '<pre class="tomb" aria-hidden="true">' + TOMB + '</pre>',
      '<h2 class="glitch" data-text="GHOST//TERM">GHOST<span class="slash">//</span>TERM</h2>',
      '<p class="pitch">the terminal dungeon crawler, exhumed</p>',
      '<p class="start">press any key — or tap — for a random crypt</p>',
      '<form class="seed-form" id="seedForm">',
      '<label for="seedInput">or enter a seed</label>',
      '<input id="seedInput" name="seed" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="10" placeholder="random" autocomplete="off" aria-describedby="seedHelp" />',
      '<button type="submit">descend</button>',
      '</form>',
      '<p class="seed-help" id="seedHelp">0–4294967295. Same seed, same crypt.</p>',
      '<ul class="howto">',
      '<li><b>@</b> you &nbsp;·&nbsp; <b>#</b> wall &nbsp;·&nbsp; <b>.</b> floor &nbsp;·&nbsp; <b>&gt;</b> stairs</li>',
      '<li><b>g w B R</b> things that want your soul &nbsp;·&nbsp; <b>*</b> soul shard &nbsp;·&nbsp; <b>+</b> grave salve</li>',
      '<li>Move with <kbd>WASD</kbd> or arrows. Walk into a monster to attack.</li>',
      '<li>Each floor is generated, then forgotten. Death is permanent.</li>',
      '</ul>',
      '</div>',
    ].join('');
  }

  function render(el, S) {
    if (!S || S.screen === 'title' || !S.dungeon) {
      renderTitle(el);
      return;
    }

    el.innerHTML = [
      '<div class="hud">' + hud(S) + '</div>',
      '<div class="grid-wrap"><div id="grid">' + grid(S) + '</div></div>',
      '<div class="log" aria-live="polite" aria-label="Message log">' + logPanel(S) + '</div>',
      S.screen === 'dead' ? deathPanel(S) : '',
    ].join('');
  }

  global.GT_UI = { render };
})(typeof globalThis !== 'undefined' ? globalThis : this);
