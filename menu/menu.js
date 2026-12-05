/* ============================================================
   CRAFT31 — multicart launcher
   Renders the catalog into the menu and wires keyboard, mouse and
   touch selection. No dependencies, no network, no audio.
   ============================================================ */
(function (global) {
  'use strict';

  const catalog = global.CRAFT31_CATALOG;
  const api = global.CRAFT31_MENU;
  if (!catalog || !api) return;
  if (typeof document === 'undefined') return;

  const list = document.getElementById('cartList');
  const status = document.getElementById('status');
  if (!list) return;

  const LOCKED_MESSAGES = {
    mystery: 'CARTRIDGE NOT INSERTED — 2027 Q1',
    engine: 'CARTRIDGE NOT INSERTED — 2027 Q2',
    empty: 'SLOT EMPTY — RESERVED FOR FUTURE EXPERIMENTS'
  };

  const items = [];

  function setStatus(message) {
    if (status) status.textContent = message;
  }

  function span(className, text, area) {
    const el = document.createElement('span');
    el.className = className;
    if (text != null) el.textContent = text;
    return el;
  }

  function buildCart(entry) {
    const playable = api.isLaunchable(entry);
    let el;

    if (playable) {
      el = document.createElement('a');
      el.href = entry.href;
    } else {
      el = document.createElement('button');
      el.type = 'button';
      el.setAttribute('aria-disabled', 'true');
    }

    el.className = 'cart ' + (playable ? 'is-playable' : 'is-locked');
    el.dataset.id = entry.id;

    const cursor = span('cursor', '▶');
    cursor.setAttribute('aria-hidden', 'true');
    el.appendChild(cursor);
    el.appendChild(span('no', entry.no));
    el.appendChild(span('title', entry.title));
    el.appendChild(span('note', entry.note));
    el.appendChild(span('tagline', entry.tagline));

    if (!playable) {
      el.addEventListener('click', () => {
        setStatus(LOCKED_MESSAGES[entry.id] || entry.note);
      });
    }

    return el;
  }

  catalog.forEach((entry) => {
    const li = document.createElement('li');
    li.className = 'slot';
    const cart = buildCart(entry);
    li.appendChild(cart);
    list.appendChild(li);
    items.push(cart);
  });

  function focusItem(el) {
    if (!el) return;
    try {
      el.focus({ preventScroll: true });
    } catch (_) {
      el.focus();
    }
  }

  function moveFocus(delta) {
    if (!items.length) return;
    const current = items.indexOf(document.activeElement);
    if (current < 0) {
      focusItem(items[0]);
      return;
    }
    focusItem(items[api.nextIndex(current, items.length, delta)]);
  }

  function focusEdge(last) {
    if (items.length) focusItem(items[last ? items.length - 1 : 0]);
  }

  global.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    const key = event.key;
    let handled = true;

    if (key === 'ArrowDown' || key === 's' || key === 'S') {
      moveFocus(1);
    } else if (key === 'ArrowUp' || key === 'w' || key === 'W') {
      moveFocus(-1);
    } else if (key === 'Home') {
      focusEdge(false);
    } else if (key === 'End') {
      focusEdge(true);
    } else if (key === 'Enter' || key === ' ') {
      const active = document.activeElement;
      if (active && active.classList && active.classList.contains('cart')) {
        active.click();
      } else {
        handled = false;
      }
    } else {
      handled = false;
    }

    if (handled) event.preventDefault();
  });

  // Boot the console with cartridge 01 selected.
  const firstPlayable = items.find((el) => el.classList.contains('is-playable'));
  focusItem(firstPlayable || items[0]);
})(typeof globalThis !== 'undefined' ? globalThis : this);
