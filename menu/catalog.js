/* ============================================================
   CRAFT31 — cartridge catalog
   Single source of truth for the multicart menu. No DOM access,
   so node:test can require this file directly.
   ============================================================ */
(function (global) {
  'use strict';

  const CATALOG = [
    {
      no: '01',
      id: 'ghost-term',
      title: 'GHOST-TERM',
      tagline: 'a dungeon crawler resurrected from 1980',
      status: 'play',
      href: 'GHOST-TERM/index.html',
      note: 'PLAY'
    },
    {
      no: '02',
      id: 'mystery',
      title: '??????????',
      tagline: 'a mysterious game',
      status: 'locked',
      href: null,
      note: '2027 Q1'
    },
    {
      no: '03',
      id: 'engine',
      title: 'ENGINE',
      tagline: 'the in-house engine, open source',
      status: 'locked',
      href: null,
      note: '2027 Q2'
    },
    {
      no: '04–31',
      id: 'empty',
      title: 'EMPTY',
      tagline: '28 slots for future experiments',
      status: 'soon',
      href: null,
      note: 'RESERVED'
    }
  ];

  function nextIndex(current, length, delta) {
    if (!length) return 0;
    return ((current + delta) % length + length) % length;
  }

  function isLaunchable(entry) {
    return !!entry && entry.status === 'play' && !!entry.href;
  }

  global.CRAFT31_CATALOG = CATALOG;
  global.CRAFT31_MENU = { nextIndex: nextIndex, isLaunchable: isLaunchable };
})(typeof globalThis !== 'undefined' ? globalThis : this);
