/* audio.js — tiny synthesized sounds, no audio files: a soft click for
   picking things up, a warm chime for combining, and a low swell when the
   lamp catches. Everything is an oscillator through the Web Audio API. */

'use strict';

let audioCtx = null;

function ensureAudio() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function tone(freq, startAt, duration, type, gain) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.value = freq;
  const t0 = ctx.currentTime + startAt;
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain || 0.08, t0 + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(amp);
  amp.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

function playClick() {
  tone(620, 0, 0.09, 'triangle', 0.06);
}

function playPickup() {
  tone(520, 0, 0.12, 'sine', 0.07);
  tone(780, 0.07, 0.14, 'sine', 0.06);
}

function playCombine() {
  tone(392, 0, 0.16, 'sine', 0.08);
  tone(523, 0.1, 0.16, 'sine', 0.08);
  tone(659, 0.2, 0.28, 'sine', 0.08);
}

function playLight() {
  tone(262, 0, 0.5, 'sine', 0.07);
  tone(392, 0.12, 0.5, 'sine', 0.07);
  tone(523, 0.24, 0.7, 'sine', 0.09);
  tone(784, 0.36, 0.9, 'sine', 0.06);
}
