/* ============================================================
   audio.js — tiny WebAudio soundscape
   No samples, no files: every sound is synthesised. The context is
   created lazily on the first user gesture so autoplay policies stay happy.
   ============================================================ */
(function (global) {
  'use strict';

  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    const c = ensure();
    if (!c || muted) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();

    osc.type = type || 'square';
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol || 0.04, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + dur + 0.03);
  }

  const bank = {
    step:    () => tone(170, 0.05, 'square', 0.018),
    bump:    () => tone(85, 0.07, 'square', 0.028),
    hit:     () => tone(220, 0.07, 'sawtooth', 0.035, 130),
    hurt:    () => tone(120, 0.14, 'sawtooth', 0.05, 55),
    kill:    () => tone(320, 0.13, 'square', 0.04, 80),
    pickup:  () => { tone(660, 0.08, 'sine', 0.045, 880); tone(990, 0.1, 'sine', 0.03, 1180); },
    descend: () => tone(150, 0.32, 'triangle', 0.05, 70),
    start:   () => { tone(110, 0.28, 'triangle', 0.045, 220); tone(220, 0.3, 'sine', 0.025, 165); },
    death:   () => { tone(70, 0.9, 'sawtooth', 0.06, 38); tone(52, 1.1, 'triangle', 0.04, 30); },
  };

  function fx(name) {
    if (muted) return;
    const play = bank[name];
    if (play) play();
  }

  function toggle() {
    muted = !muted;
    if (!muted) tone(440, 0.08, 'square', 0.035);
    return muted;
  }

  function isMuted() { return muted; }

  global.GT_AUDIO = { fx, toggle, isMuted, ensure };
})(typeof globalThis !== 'undefined' ? globalThis : this);
