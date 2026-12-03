/* Renderer smoke tests with a minimal element stub.
   These cover the title, play and death screens without a browser. */
'use strict';

const test = require('node:test');
const assert = require('node:assert');

require('../js/rng.js');
require('../js/dungeon.js');
require('../js/entities.js');
const G = require('../js/game.js');
require('../js/ui.js');

const UI = globalThis.GT_UI;
const noop = () => {};
G.init({ onUpdate: noop, sfx: noop });

function render(S) {
  const el = { innerHTML: '' };
  UI.render(el, S);
  return el.innerHTML;
}

test('the title exposes a labelled optional seed form', () => {
  const html = render(null);
  assert.match(html, /<form class="seed-form" id="seedForm">/);
  assert.match(html, /<label for="seedInput">or enter a seed<\/label>/);
  assert.match(html, /id="seedInput"[^>]*inputmode="numeric"/);
  assert.match(html, /aria-describedby="seedHelp"/);
  assert.match(html, /<button type="submit">descend<\/button>/);
});

test('the play HUD exposes the active seed', () => {
  G.start(1234);
  const html = render(G.state());
  assert.match(html, /Seed <b>1234<\/b>/);
});

test('the death screen keeps the seed and restart action', () => {
  G.start(7);
  const S = G.state();
  S.screen = 'dead';
  S.cause = 'Slain by a test';
  const html = render(S);

  assert.match(html, /†/);
  assert.match(html, /Slain by a test on depth 1\./);
  assert.match(html, /<p class="seed">SEED 7<\/p>/);
  assert.match(html, /data-action="restart"/);
});
