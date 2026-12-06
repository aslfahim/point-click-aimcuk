// The Inkwell Alibi — audio.
// One clear job: every sound the game makes, synthesized live with WebAudio.
// No audio files, no network: clicks, paper, ticks, chimes and a low sting
// are all oscillators and filtered noise built in code.

INK.audio = null; // created lazily on the first user gesture

INK.ensureAudio = function () {
  if (INK.audio) return INK.audio;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    INK.audio = new Ctx();
  } catch (e) {
    INK.audio = null;
  }
  return INK.audio;
};

// A short tone: frequency, duration, wave shape, volume, optional slide.
INK.tone = function (freq, dur, type, vol, slideTo) {
  const ctx = INK.ensureAudio();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
    gain.gain.setValueAtTime(vol || 0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur + 0.02);
  } catch (e) { /* sound is decoration; never break the game */ }
};

// Filtered noise: paper rustle, rain patter, a drawer sliding.
INK.noise = function (dur, filterFreq, vol, type) {
  const ctx = INK.ensureAudio();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') ctx.resume();
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = type || 'bandpass';
    filter.frequency.value = filterFreq || 1200;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol || 0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  } catch (e) { /* sound is decoration; never break the game */ }
};

// Named effects, one per game moment.
INK.sfx = function (name) {
  if (name === 'click' || name === 'tap') { INK.tone(660, 0.07, 'triangle', 0.08); return; }
  if (name === 'talk') { INK.tone(220, 0.09, 'sine', 0.07, 180); return; }
  if (name === 'paper') { INK.noise(0.28, 2400, 0.12); INK.noise(0.14, 900, 0.06); return; }
  if (name === 'tick') { INK.tone(1180, 0.05, 'square', 0.05); return; }
  if (name === 'chime') {
    INK.tone(1046, 0.9, 'sine', 0.12);
    INK.tone(1318, 0.9, 'sine', 0.08);
    INK.tone(1568, 1.1, 'sine', 0.06);
    return;
  }
  if (name === 'locked') { INK.tone(140, 0.12, 'square', 0.09); INK.tone(110, 0.16, 'square', 0.09); return; }
  if (name === 'drawer') { INK.noise(0.45, 500, 0.14, 'lowpass'); INK.tone(180, 0.2, 'sine', 0.06, 90); return; }
  if (name === 'gasp') { INK.tone(520, 0.25, 'sine', 0.1, 760); return; }
  if (name === 'rain') { INK.noise(0.8, 3200, 0.05, 'highpass'); return; }
  if (name === 'sting') {
    // The confession sting: a low minor chord, detective-noir style.
    INK.tone(220, 1.4, 'triangle', 0.12);
    INK.tone(261.6, 1.4, 'triangle', 0.1);
    INK.tone(311.1, 1.6, 'triangle', 0.1);
    INK.tone(110, 1.8, 'sine', 0.12);
    return;
  }
  if (name === 'win') {
    INK.tone(523, 0.25, 'triangle', 0.1);
    INK.tone(659, 0.25, 'triangle', 0.1);
    INK.tone(784, 0.5, 'triangle', 0.12);
    return;
  }
};
