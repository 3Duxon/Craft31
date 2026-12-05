/* Input-wiring tests with a minimal DOM stub.
   The seed field must not trigger the title screen's any-key start. */
'use strict';

const test = require('node:test');
const assert = require('node:assert');

const listeners = {};
const starts = [];
let state = { screen: 'title' };

function on(bucket, type, fn) {
  const key = bucket + ':' + type;
  if (!listeners[key]) listeners[key] = [];
  listeners[key].push(fn);
}

function emit(bucket, type, event) {
  for (const fn of listeners[bucket + ':' + type] || []) fn(event);
}

const screenEl = {
  addEventListener: (type, fn) => on('screen', type, fn),
  focus() {},
};
const muteBtn = {
  addEventListener: (type, fn) => on('mute', type, fn),
  setAttribute() {},
  textContent: '',
};

let menuClicks = 0;
let blurs = 0;
const menuBtn = {
  click() { menuClicks += 1; },
};

globalThis.document = {
  getElementById(id) {
    if (id === 'screen') return screenEl;
    if (id === 'muteBtn') return muteBtn;
    if (id === 'menuBtn') return menuBtn;
    return null;
  },
  querySelectorAll() { return []; },
};
globalThis.window = {
  addEventListener: (type, fn) => on('window', type, fn),
};
globalThis.GT_UI = { render: () => {} };
globalThis.GT_AUDIO = {
  ensure() {},
  fx() {},
  toggle() { return false; },
};
globalThis.GT_GAME = {
  init() {},
  state() { return state; },
  showTitle() { state = { screen: 'title' }; },
  start(seed) {
    starts.push(seed == null ? 'random' : seed);
    state = { screen: 'play', seed: seed == null ? 123 : seed };
  },
  move() {},
};

require('../js/main.js');

function reset() {
  starts.length = 0;
  menuClicks = 0;
  blurs = 0;
  state = { screen: 'title' };
}

function input(value) {
  return {
    value,
    validityMessage: '',
    reported: false,
    setCustomValidity(message) { this.validityMessage = message; },
    reportValidity() { this.reported = true; },
  };
}

function submit(value) {
  const field = input(value);
  const form = {
    id: 'seedForm',
    querySelector(selector) {
      return selector === '[name="seed"]' ? field : null;
    },
  };
  const event = { target: form, preventDefault() {} };
  emit('screen', 'submit', event);
  return field;
}

function keyTarget(inSeedForm) {
  return {
    closest(selector) {
      return inSeedForm && selector === '#seedForm' ? {} : null;
    },
    blur() { blurs += 1; },
  };
}

test('an explicit numeric seed starts that run', () => {
  reset();
  submit('1234');
  assert.deepStrictEqual(starts, [1234]);
});

test('a blank seed keeps the random start', () => {
  reset();
  submit('');
  assert.deepStrictEqual(starts, ['random']);
});

test('an out-of-range seed is rejected without starting', () => {
  reset();
  const field = submit('4294967296');
  assert.deepStrictEqual(starts, []);
  assert.match(field.validityMessage, /0 to 4294967295/);
  assert.strictEqual(field.reported, true);
});

test('typing in the seed field does not start a random run', () => {
  reset();
  emit('window', 'keydown', {
    key: '7',
    target: keyTarget(true),
    preventDefault() {},
  });
  assert.deepStrictEqual(starts, []);
});

test('clicking the seed form does not start a random run', () => {
  reset();
  emit('screen', 'click', {
    target: {
      closest(selector) {
        return selector === '#seedForm' ? {} : null;
      },
    },
  });
  assert.deepStrictEqual(starts, []);
});

test('any other title key still starts a random run', () => {
  reset();
  emit('window', 'keydown', {
    key: 'Enter',
    target: keyTarget(false),
    preventDefault() {},
  });
  assert.deepStrictEqual(starts, ['random']);
});

test('Escape on the title screen returns to the menu', () => {
  reset();
  emit('window', 'keydown', {
    key: 'Escape',
    target: keyTarget(false),
    preventDefault() {},
  });
  assert.strictEqual(menuClicks, 1);
  assert.deepStrictEqual(starts, []);
});

test('Escape during play returns to the menu', () => {
  reset();
  state = { screen: 'play', seed: 1 };
  emit('window', 'keydown', {
    key: 'Escape',
    target: keyTarget(false),
    preventDefault() {},
  });
  assert.strictEqual(menuClicks, 1);
});

test('Escape while dead returns to the menu', () => {
  reset();
  state = { screen: 'dead' };
  emit('window', 'keydown', {
    key: 'Escape',
    target: keyTarget(false),
    preventDefault() {},
  });
  assert.strictEqual(menuClicks, 1);
});

test('Escape in the seed field only blurs it', () => {
  reset();
  emit('window', 'keydown', {
    key: 'Escape',
    target: keyTarget(true),
    preventDefault() {},
  });
  assert.strictEqual(blurs, 1);
  assert.strictEqual(menuClicks, 0);
  assert.deepStrictEqual(starts, []);
});
