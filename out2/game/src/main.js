// Boot and the game loop: a fixed 60 Hz simulation with a requestAnimationFrame renderer,
// the canvas scaled to the window, and every click and key routed through the UI layer
// first (buttons, navigator, inventory) and the world second (walk and hotspots).
// ?shot=start|play|lampu|gudang|end stages one deterministic screenshot frame instead of
// starting the game; ?seed=N picks its seed. No network request is ever made.
import { FIELD, STEP, SAVE_KEY } from './config.js';
import { mulberry32 } from './random.js';
import { createWorld, SCREEN_TITLE, SCREEN_HOWTO, SCREEN_PLAY, SCREEN_PAUSE, SCREEN_VICTORY } from './world.js';
import { createInput, clearTransient } from './input.js';
import { createAudio } from './audio.js';
import { drawGame, uiActionAt, hoverAt } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '1') || 1;
const shotName = params.get('shot');
const random = mulberry32(seed);
const world = createWorld(random, seed);
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const audio = createAudio();

const ui = {
  hover: null,
  hoverButton: null,
  showObjectives: false,
  muted: audio.settings.muted,
  hasSave: false,
  best: 0,
};

function readBest() {
  try {
    if (typeof localStorage === 'undefined') return 0;
    ui.hasSave = localStorage.getItem(SAVE_KEY) !== null;
    return Number(localStorage.getItem('stasiun-senja.best') || '0') || 0;
  } catch { return 0; }
}

function writeBest(score) {
  try {
    if (typeof localStorage === 'undefined') return;
    const best = Number(localStorage.getItem('stasiun-senja.best') || '0') || 0;
    if (score > best) localStorage.setItem('stasiun-senja.best', String(score));
  } catch { /* best score may fail; the game does not depend on it */ }
}

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(FIELD.width * dpr);
  canvas.height = Math.floor(FIELD.height * dpr);
  canvas.style.width = '100vw';
  canvas.style.height = '100vh';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function playSoundFor(action) {
  switch (action) {
    case 'talk-wiryo': case 'talk-lestari': case 'talk-kirana': case 'talk-cat':
      audio.play('talk');
      break;
    case 'search-bench': case 'take-wick': case 'take-matches': case 'take-newspaper':
    case 'take-watch': case 'take-oil': case 'take-lens':
      audio.play('pickup');
      break;
    case 'open-shed-door': case 'open-safe':
      audio.play('door');
      break;
    case 'use-signal-lamp':
      audio.play(world.state.flags.signalLit ? 'success' : 'click');
      break;
    default:
      audio.play('click');
  }
}

function handleUiAction(action) {
  const s = world.state;
  switch (action) {
    case 'start':
      audio.resume();
      audio.preloadFiles();
      audio.startMusic();
      world.reset();
      ui.best = readBest();
      break;
    case 'continue':
      audio.resume();
      audio.preloadFiles();
      audio.startMusic();
      if (!world.load()) world.reset();
      ui.best = readBest();
      break;
    case 'howto':
      s.screen = SCREEN_HOWTO;
      break;
    case 'back':
      s.screen = SCREEN_TITLE;
      break;
    case 'resume':
      s.screen = SCREEN_PLAY;
      break;
    case 'restart':
      audio.play('click');
      world.reset();
      break;
    case 'title':
      world.save();
      s.screen = SCREEN_TITLE;
      ui.hasSave = readBest() >= 0 && (() => { try { return localStorage.getItem(SAVE_KEY) !== null; } catch { return false; } })();
      break;
    case 'hint':
      world.say(world.hintFor());
      audio.play('click');
      break;
    case 'objectives':
      ui.showObjectives = !ui.showObjectives;
      audio.play('click');
      break;
    case 'mute':
      audio.setMuted(!audio.settings.muted);
      ui.muted = audio.settings.muted;
      break;
    case 'advance-dialogue':
      world.advanceDialogue();
      audio.play('talk');
      break;
    case 'close-lore':
      s.lore = null;
      audio.play('click');
      break;
    default:
      if (action.startsWith('nav:')) {
        const target = action.slice(4);
        s.scene = target;
        s.player.x = target === 'peron' ? 640 : 200;
        s.player.targetX = null;
        s.player.walking = false;
        s.selectedItem = null;
        world.save();
        audio.play('step');
        return;
      }
      if (action.startsWith('inv:')) {
        const before = s.inventory.length;
        const beforeScore = world.totalScore();
        world.clickInventory(action.slice(4));
        if (s.inventory.length < before || world.totalScore() > beforeScore) audio.play('combine');
        else if (s.lore) audio.play('click');
        else audio.play('click');
        return;
      }
  }
}

function handleKey(key) {
  const s = world.state;
  if (key === 'Escape') {
    if (s.screen === SCREEN_PLAY) { s.screen = SCREEN_PAUSE; world.save(); }
    else if (s.screen === SCREEN_PAUSE) s.screen = SCREEN_PLAY;
    else if (s.dialogue) world.advanceDialogue();
    return;
  }
  if (s.screen === SCREEN_TITLE && (key === 'Enter' || key === ' ')) { handleUiAction('start'); return; }
  if (s.screen !== SCREEN_PLAY) return;
  if (s.dialogue && (key === 'Enter' || key === ' ')) { world.advanceDialogue(); return; }
  if (s.lore && (key === 'Enter' || key === ' ' || key === 'Escape')) { s.lore = null; return; }
  if (key === 'h' || key === 'H') { world.say(world.hintFor()); return; }
  if (key === 'm' || key === 'M') { audio.setMuted(!audio.settings.muted); ui.muted = audio.settings.muted; return; }
  if (key === 'o' || key === 'O') { ui.showObjectives = !ui.showObjectives; return; }
  const scenes = ['peron', 'tiket', 'tunggu', 'gudang', 'sinyal', 'taman'];
  const n = Number(key);
  if (n >= 1 && n <= 6) {
    const target = scenes[n - 1];
    s.scene = target;
    s.player.x = target === 'peron' ? 640 : 200;
    s.player.targetX = null;
    s.player.walking = false;
    s.selectedItem = null;
    world.save();
  }
}

function frame(now) {
  const dt = Math.min(0.1, (now - frame.last) / 1000 || 0);
  frame.last = now;
  frame.acc += dt;
  while (frame.acc >= STEP) {
    world.step(STEP);
    frame.acc -= STEP;
  }
  // Hover + cursor.
  ui.hover = hoverAt(input.pointer.x, input.pointer.y, world);
  canvas.style.cursor = ui.hover ? 'pointer' : 'default';
  // Buttons under the pointer (for the hover tint).
  ui.hoverButton = null;
  // Clicks.
  if (input.clicked) {
    const { x, y } = input.clicked;
    const action = uiActionAt(x, y, world, ui);
    if (action) {
      handleUiAction(action);
    } else if (world.state.screen === SCREEN_PLAY && !world.state.dialogue && !world.state.lore) {
      const before = world.totalScore();
      const beforeInv = world.state.inventory.length;
      world.clickAt(x, y);
      if (world.totalScore() > before || world.state.inventory.length !== beforeInv) audio.play('pickup');
    }
  }
  if (input.pressedKey) handleKey(input.pressedKey);
  clearTransient(input);
  drawGame(ctx, world, ui);
  if (world.state.screen === SCREEN_VICTORY && world.state.victory) writeBest(world.state.victory.total);
  requestAnimationFrame(frame);
}
frame.last = 0;
frame.acc = 0;

function boot() {
  resize();
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && world.state.screen === SCREEN_PLAY) {
      world.state.screen = SCREEN_PAUSE;
      world.save();
    }
  });
  ui.best = readBest();
  // QA hook: lets the local playtest script read the game state. Harmless in the
  // shipped game — it only exposes the same state the screen already shows.
  window.__stasiun = world;
  if (shotName) {
    const staged = stageShot(shotName, world);
    world.state.screen = staged.screen;
    world.state.toast = null; // screenshots show the scene, not a stale toast
    // One deterministic frame, then signal readiness for the screenshot tool.
    drawGame(ctx, world, ui);
    document.documentElement.setAttribute('data-shot-ready', '1');
    document.title = `shot:${shotName}`;
    return;
  }
  requestAnimationFrame(frame);
}

boot();
