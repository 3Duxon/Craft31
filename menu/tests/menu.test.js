/* Catalog and pure-function tests for the CRAFT31 multicart.
   No DOM: menu/catalog.js attaches itself to globalThis. */
'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

require('../catalog.js');

const CATALOG = globalThis.CRAFT31_CATALOG;
const { nextIndex, isLaunchable } = globalThis.CRAFT31_MENU;
const ROOT = path.resolve(__dirname, '../..');

test('the catalog is a non-empty list of cartridges', () => {
  assert.ok(Array.isArray(CATALOG));
  assert.ok(CATALOG.length > 0);
});

test('at least one cartridge is playable', () => {
  assert.ok(CATALOG.some((entry) => entry.status === 'play'));
});

test('playable cartridges have a href', () => {
  for (const entry of CATALOG.filter((e) => e.status === 'play')) {
    assert.ok(entry.href, entry.id + ' is playable but has no href');
  }
});

test('locked and reserved cartridges have no href', () => {
  for (const entry of CATALOG.filter((e) => e.status !== 'play')) {
    assert.strictEqual(entry.href, null, entry.id + ' must not be launchable');
  }
});

test('slot numbers and ids are unique', () => {
  const nos = CATALOG.map((entry) => entry.no);
  const ids = CATALOG.map((entry) => entry.id);
  assert.strictEqual(new Set(nos).size, nos.length);
  assert.strictEqual(new Set(ids).size, ids.length);
});

test('isLaunchable is true only for playable entries', () => {
  for (const entry of CATALOG) {
    assert.strictEqual(isLaunchable(entry), entry.status === 'play');
  }
  assert.strictEqual(isLaunchable(null), false);
  assert.strictEqual(isLaunchable({ status: 'play', href: '' }), false);
});

test('nextIndex wraps around at both ends', () => {
  const length = 4;
  assert.strictEqual(nextIndex(0, length, -1), length - 1);
  assert.strictEqual(nextIndex(length - 1, length, 1), 0);
});

test('nextIndex handles deltas larger than one', () => {
  const length = 4;
  assert.strictEqual(nextIndex(0, length, 6), 2);
  assert.strictEqual(nextIndex(1, length, -6), 3);
  assert.strictEqual(nextIndex(2, length, 0), 2);
});

test('nextIndex is safe for an empty catalog', () => {
  assert.strictEqual(nextIndex(0, 0, 1), 0);
});

test('every playable href exists in the working tree', () => {
  for (const entry of CATALOG.filter(isLaunchable)) {
    const target = path.resolve(ROOT, entry.href);
    assert.ok(fs.existsSync(target), entry.id + ' href does not exist: ' + target);
  }
});

/* ---- Renderer and input smoke tests with a minimal DOM stub ---- */

const listeners = {};
globalThis.addEventListener = (type, fn) => {
  (listeners[type] || (listeners[type] = [])).push(fn);
};

function emit(type, event) {
  for (const fn of listeners[type] || []) fn(event);
}

function makeEl(tag) {
  const el = {
    tagName: tag.toUpperCase(),
    children: [],
    attributes: {},
    className: '',
    dataset: {},
    textContent: '',
    href: '',
    type: '',
    handlers: {},
    appendChild(child) { this.children.push(child); return child; },
    setAttribute(name, value) { this.attributes[name] = String(value); },
    addEventListener(type, fn) { (this.handlers[type] || (this.handlers[type] = [])).push(fn); },
    focus() { doc.activeElement = this; },
    click() { for (const fn of this.handlers.click || []) fn({ target: this }); },
  };
  el.classList = { contains: (name) => el.className.split(/\s+/).includes(name) };
  return el;
}

const list = makeEl('ul');
const status = makeEl('p');
const doc = {
  activeElement: null,
  createElement(tag) { return makeEl(tag); },
  getElementById(id) {
    if (id === 'cartList') return list;
    if (id === 'status') return status;
    return null;
  },
};
globalThis.document = doc;

require('../menu.js');

const carts = list.children.map((li) => li.children[0]);

function press(key) {
  const event = {
    key,
    altKey: false,
    ctrlKey: false,
    metaKey: false,
    defaultPrevented: false,
    preventDefault() { this.defaultPrevented = true; },
  };
  emit('keydown', event);
  return event;
}

test('the menu renders one row per cartridge and focuses 01', () => {
  assert.strictEqual(carts.length, CATALOG.length);
  assert.strictEqual(carts[0].tagName, 'A');
  assert.strictEqual(carts[0].href, 'GHOST-TERM/index.html');
  assert.ok(carts[0].classList.contains('is-playable'));
  assert.strictEqual(doc.activeElement, carts[0]);
});

test('locked cartridges are focusable, aria-disabled buttons', () => {
  for (const cart of carts.slice(1)) {
    assert.strictEqual(cart.tagName, 'BUTTON');
    assert.strictEqual(cart.attributes['aria-disabled'], 'true');
    assert.ok(cart.classList.contains('is-locked'));
  }
});

test('arrows, W/S, Home and End move focus and wrap around', () => {
  doc.activeElement = carts[0];
  press('ArrowDown');
  assert.strictEqual(doc.activeElement, carts[1]);
  press('s');
  assert.strictEqual(doc.activeElement, carts[2]);
  press('End');
  assert.strictEqual(doc.activeElement, carts[carts.length - 1]);
  press('ArrowDown');
  assert.strictEqual(doc.activeElement, carts[0]);
  press('ArrowUp');
  assert.strictEqual(doc.activeElement, carts[carts.length - 1]);
  press('Home');
  assert.strictEqual(doc.activeElement, carts[0]);
  press('w');
  assert.strictEqual(doc.activeElement, carts[carts.length - 1]);
});

test('activating a locked cartridge reports status without navigating', () => {
  press('Home');
  press('ArrowDown');
  press('Enter');
  assert.strictEqual(status.textContent, 'CARTRIDGE NOT INSERTED — 2027 Q1');
  carts[2].click();
  assert.strictEqual(status.textContent, 'CARTRIDGE NOT INSERTED — 2027 Q2');
  carts[3].click();
  assert.strictEqual(status.textContent, 'SLOT EMPTY — RESERVED FOR FUTURE EXPERIMENTS');
});

test('handled navigation keys prevent the browser default', () => {
  const event = press('ArrowDown');
  assert.strictEqual(event.defaultPrevented, true);
});
