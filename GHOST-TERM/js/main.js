/* ============================================================
   main.js — input wiring
   Keeps input handling out of the game logic so the turn loop
   stays testable and renderer-agnostic.
   ============================================================ */
(function (global) {
  'use strict';

  const G = global.GT_GAME;
  const UI = global.GT_UI;
  const A = global.GT_AUDIO;

  const screenEl = document.getElementById('screen');
  const muteBtn = document.getElementById('muteBtn');
  const menuBtn = document.getElementById('menuBtn');

  const KEYS = {
    ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
    w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0],
    W: [0, -1], S: [0, 1], A: [-1, 0], D: [1, 0],
  };

  function update(S) {
    UI.render(screenEl, S);
  }

  function begin(seed) {
    A.ensure();
    if (seed == null) G.start();
    else G.start(seed);
  }

  function toggleMute() {
    const muted = A.toggle();
    muteBtn.textContent = 'sound: ' + (muted ? 'off' : 'on');
    muteBtn.setAttribute('aria-pressed', String(muted));
  }

  function closest(target, selector) {
    return target && typeof target.closest === 'function'
      ? target.closest(selector)
      : null;
  }

  G.init({ onUpdate: update, sfx: A.fx });

  function startFromSeed(form) {
    const input = form.querySelector('[name="seed"]');
    const raw = input.value.trim();
    if (!raw) {
      input.setCustomValidity('');
      begin();
      return;
    }
    if (!/^[0-9]{1,10}$/.test(raw) || Number(raw) > 4294967295) {
      input.setCustomValidity('Use a whole number from 0 to 4294967295.');
      input.reportValidity();
      return;
    }
    input.setCustomValidity('');
    begin(Number(raw));
  }

  // Clicking the terminal starts a run or raises the dead.
  screenEl.addEventListener('click', (event) => {
    const action = closest(event.target, '[data-action]');
    if (action && action.dataset.action === 'restart') {
      begin();
      return;
    }
    // The seed form owns its own clicks; submitting it starts the run.
    if (closest(event.target, '#seedForm')) return;
    const S = G.state();
    if (S.screen === 'title' || S.screen === 'dead') begin();
  });

  screenEl.addEventListener('submit', (event) => {
    if (event.target.id !== 'seedForm') return;
    event.preventDefault();
    startFromSeed(event.target);
  });

  screenEl.addEventListener('input', (event) => {
    if (event.target.id === 'seedInput') event.target.setCustomValidity('');
  });

  window.addEventListener('keydown', (event) => {
    const S = G.state();
    const key = event.key;

    // Let the optional seed field receive normal text-entry keys.
    if (S.screen === 'title' && closest(event.target, '#seedForm')) {
      if (key === 'Escape') {
        event.target.blur();
        screenEl.focus();
      }
      return;
    }

    // Leaving the run is the same as pulling the cartridge: no confirmation,
    // because death is permanent anyway.
    if (key === 'Escape') {
      if (S.screen === 'title' || S.screen === 'play' || S.screen === 'dead') {
        event.preventDefault();
        if (menuBtn) menuBtn.click();
        return;
      }
    }

    if (key === 'm' || key === 'M') {
      A.ensure();
      toggleMute();
      return;
    }

    if (S.screen === 'title') {
      // Let focus and modifier keys do their job; any other key starts.
      if (['Tab', 'Shift', 'Control', 'Alt', 'Meta', 'Escape'].includes(key)) return;
      A.ensure();
      G.start();
      return;
    }

    if (S.screen === 'dead') {
      if (key === 'r' || key === 'R' || key === 'Enter' || key === ' ') {
        event.preventDefault();
        begin();
      }
      return;
    }

    // playing
    if (key === 'r' || key === 'R') {
      begin();
      return;
    }

    const move = KEYS[key];
    if (move) {
      event.preventDefault();
      A.ensure();
      G.move(move[0], move[1]);
    }
  });

  muteBtn.addEventListener('click', toggleMute);

  document.querySelectorAll('.dpad-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      A.ensure();
      const S = G.state();
      if (S.screen === 'title' || S.screen === 'dead') {
        begin();
        return;
      }
      G.move(Number(btn.dataset.dx), Number(btn.dataset.dy));
    });
  });

  screenEl.focus();
  G.showTitle();
})(typeof globalThis !== 'undefined' ? globalThis : this);
