// All sound, synthesised in code with the Web Audio API, plus a few real recorded effects
// (earshot .ogg files under game/sounds/) played when they loaded. The AudioContext is
// created lazily on the first user gesture; every sound is a short envelope, never a raw
// oscillator click. Music is a small scheduled sequencer in a dusk minor pentatonic.
import { SETTINGS_KEY } from './config.js';

const SFX_FILES = {
  click: 'sounds/click.ogg',
  pickup: 'sounds/pickup.ogg',
  success: 'sounds/success.ogg',
  whistle: 'sounds/whistle.ogg',
  train: 'sounds/train.ogg',
};

function loadSettings() {
  try {
    if (typeof localStorage === 'undefined') return { muted: false, music: true };
    return Object.assign({ muted: false, music: true }, JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}'));
  } catch { return { muted: false, music: true }; }
}

export function createAudio() {
  const settings = loadSettings();
  let ctx = null;
  let master = null;
  let sfxBus = null;
  let musicBus = null;
  let musicTimer = null;
  let step = 0;
  const files = {};

  function ensure() {
    if (ctx) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = settings.muted ? 0 : 0.5;
      master.connect(ctx.destination);
      sfxBus = ctx.createGain();
      sfxBus.gain.value = 0.9;
      sfxBus.connect(master);
      musicBus = ctx.createGain();
      musicBus.gain.value = 0.32;
      musicBus.connect(master);
    } catch { return false; }
    return true;
  }

  function resume() {
    if (ensure() && ctx.state === 'suspended') ctx.resume().catch(() => {});
  }

  function tone(freq, dur, type, vol, when, slideTo) {
    if (!ensure()) return;
    const t0 = ctx.currentTime + (when || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.2, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(sfxBus);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, vol, filterFreq, when) {
    if (!ensure()) return;
    const t0 = ctx.currentTime + (when || 0);
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq || 1200;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol || 0.15, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(sfxBus);
    src.start(t0);
  }

  /** Play a real recorded effect when it loaded; otherwise the synth fallback. */
  function file(name, fallback) {
    const audio = files[name];
    if (audio && audio.readyState >= 2) {
      try { audio.currentTime = 0; audio.volume = settings.muted ? 0 : 0.8; audio.play().catch(() => fallback()); return; } catch { /* fall through to the synth */ }
    }
    fallback();
  }

  /** Preload the recorded effects (called after the first gesture, so it never blocks boot). */
  function preloadFiles() {
    if (typeof Audio === 'undefined') return;
    for (const [name, path] of Object.entries(SFX_FILES)) {
      if (files[name]) continue;
      const audio = new Audio(path);
      audio.preload = 'auto';
      files[name] = audio;
    }
  }

  const synth = {
    click() { tone(660, 0.07, 'square', 0.12); },
    pickup() { tone(523, 0.09, 'sine', 0.2); tone(784, 0.14, 'sine', 0.2, 0.07); },
    talk() { tone(392, 0.06, 'triangle', 0.12); tone(440, 0.06, 'triangle', 0.1, 0.06); },
    success() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'sine', 0.2, i * 0.09)); },
    fail() { tone(220, 0.16, 'sawtooth', 0.1, 0, 160); },
    door() { noise(0.25, 0.18, 500); tone(120, 0.2, 'sine', 0.15, 0, 70); },
    step() { noise(0.05, 0.06, 800); },
    combine() { tone(880, 0.1, 'sine', 0.18); tone(1175, 0.18, 'sine', 0.18, 0.08); noise(0.3, 0.08, 4000, 0.05); },
    whistle() { tone(2093, 0.5, 'sine', 0.16, 0, 1568); tone(2093, 0.5, 'sine', 0.16, 0.6, 1568); },
    train() { noise(1.6, 0.2, 900); tone(98, 1.4, 'sine', 0.2, 0, 65); },
  };

  function play(name) {
    resume();
    if (settings.muted) return;
    switch (name) {
      case 'click': file('click', synth.click); break;
      case 'pickup': file('pickup', synth.pickup); break;
      case 'success': file('success', synth.success); break;
      case 'whistle': file('whistle', synth.whistle); break;
      case 'train': file('train', synth.train); break;
      case 'talk': synth.talk(); break;
      case 'fail': synth.fail(); break;
      case 'door': synth.door(); break;
      case 'step': synth.step(); break;
      case 'combine': synth.combine(); break;
      default: synth.click();
    }
  }

  // A slow dusk melody in A minor pentatonic, one note every 0.42 s, plus a soft bass.
  const MELODY = [440, 0, 523, 0, 587, 0, 523, 440, 392, 0, 440, 523, 659, 587, 523, 0];
  const BASS = [110, 0, 0, 0, 98, 0, 0, 0, 87, 0, 0, 0, 98, 0, 110, 0];

  function musicNote(freq, dur, vol, bus) {
    if (!ensure() || !freq) return;
    const t0 = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function startMusic() {
    if (!settings.music || musicTimer) return;
    resume();
    if (!ctx) return;
    step = 0;
    musicTimer = setInterval(() => {
      if (settings.muted || !settings.music) return;
      const i = step % MELODY.length;
      musicNote(MELODY[i], 0.5, 0.12, musicBus);
      musicNote(BASS[i], 0.9, 0.09, musicBus);
      step += 1;
    }, 420);
  }

  function stopMusic() {
    if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
  }

  function setMuted(muted) {
    settings.muted = muted;
    try { if (typeof localStorage !== 'undefined') localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch { /* settings may fail; the game does not depend on them */ }
    if (master) master.gain.value = muted ? 0 : 0.5;
  }

  function setMusic(on) {
    settings.music = on;
    try { if (typeof localStorage !== 'undefined') localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch { /* see above */ }
    if (on) startMusic();
    else stopMusic();
  }

  return {
    settings, play, resume, preloadFiles, startMusic, stopMusic, setMuted, setMusic,
  };
}
