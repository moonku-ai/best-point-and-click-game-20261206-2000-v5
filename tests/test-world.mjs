// Local tests for the Stasiun Senja rules (Node, no browser): the full 10-step chain to
// victory, the three side quests, the two combines, the wrong paths (locked door, wrong
// combine, safe without the code), and save/load. Run: node tests/test-world.mjs
import { mulberry32 } from '../game/src/random.js';
import { createWorld, SCREEN_VICTORY } from '../game/src/world.js';
import { findHotspot } from '../game/src/scenes.js';

let passed = 0;
let failed = 0;
function check(name, cond) {
  if (cond) { passed += 1; console.log(`  PASS ${name}`); }
  else { failed += 1; console.log(`  FAIL ${name}`); }
}

function fresh() {
  return createWorld(mulberry32(1), 1);
}

function finishDialogue(world) {
  let guard = 0;
  while (world.state.dialogue && guard < 20) { world.advanceDialogue(); guard += 1; }
  return world.state.dialogue === null;
}

function playToVictory(world) {
  world.startGame();
  world.doAction('talk-wiryo');
  finishDialogue(world);
  world.doAction('search-bench');
  world.state.scene = 'tunggu';
  world.doAction('talk-lestari');
  finishDialogue(world);
  world.state.scene = 'taman';
  world.useItemOn('driedFish', findHotspot('kucing').hotspot);
  world.state.scene = 'tiket';
  world.doAction('take-wick');
  world.doAction('take-matches');
  world.state.scene = 'gudang';
  world.doAction('open-shed-door');
  world.doAction('take-oil');
  world.doAction('take-lens');
  world.combineItems('oilCan', 'wick');
  world.combineItems('filledLamp', 'signalLens');
  world.state.scene = 'sinyal';
  world.doAction('use-signal-lamp');
  world.doAction('use-signal-lamp');
  world.state.scene = 'tunggu';
  world.doAction('take-newspaper');
  world.clickInventory('newspaper');
  world.state.lore = null;
  world.state.scene = 'tiket';
  world.doAction('open-safe');
  world.state.scene = 'peron';
  world.doAction('talk-wiryo');
  finishDialogue(world);
  world.blowWhistle();
}

// --- full chain ---------------------------------------------------------------
console.log('full chain to victory:');
{
  const world = fresh();
  playToVictory(world);
  const s = world.state;
  check('screen is victory', s.screen === SCREEN_VICTORY);
  check('all 10 objectives done', Object.keys(s.objectivesDone).length === 10);
  check('core score 1000', s.scoreCore === 1000);
  check('cat side quest +100', s.scoreSide === 100);
  check('lore +25 for the newspaper', s.scoreLore === 25);
  check('victory total = core + side + lore + time bonus', s.victory.total === s.victory.core + s.victory.side + s.victory.lore + s.victory.bonus);
  check('time bonus within 0..375', s.victory.bonus >= 0 && s.victory.bonus <= 375);
  check('golden ticket held', s.inventory.includes('goldenTicket'));
  check('whistle held', s.inventory.includes('whistle'));
}

// --- side quests ----------------------------------------------------------------
console.log('side quests:');
{
  const world = fresh();
  world.startGame();
  world.doAction('talk-kirana');
  finishDialogue(world);
  world.doAction('search-bench'); // coin first
  world.doAction('search-bench'); // wooden train second
  check('wooden train found under the bench', world.state.inventory.includes('woodenTrain'));
  world.useItemOn('woodenTrain', findHotspot('kirana').hotspot);
  check('train returned: paper crane given, +50', world.state.inventory.includes('paperCrane') && world.state.scoreSide === 50);
  world.state.scene = 'tunggu';
  world.doAction('take-watch');
  world.state.scene = 'peron';
  world.useItemOn('pocketWatch', findHotspot('wiryo').hotspot);
  check('watch returned: old timetable given, +75', world.state.inventory.includes('oldTimetable') && world.state.scoreSide === 125);
  world.state.scene = 'tunggu';
  world.doAction('talk-lestari');
  finishDialogue(world); // no coin: bark only, stage stays 0
  world.state.inventory.push('brassCoin');
  world.doAction('talk-lestari');
  finishDialogue(world);
  world.doAction('play-radio');
  check('radio played: +50', world.state.scoreSide === 175);
}

// --- wrong paths ------------------------------------------------------------------
console.log('wrong paths:');
{
  const world = fresh();
  world.startGame();
  world.state.scene = 'gudang';
  world.doAction('open-shed-door');
  check('shed stays locked without the key', world.state.flags.shedOpen === false);
  world.state.inventory.push('oilCan', 'signalLens');
  check('wrong combine rejected', world.combineItems('oilCan', 'signalLens') === false);
  check('wrong combine keeps both items', world.state.inventory.includes('oilCan') && world.state.inventory.includes('signalLens'));
  world.state.scene = 'tiket';
  world.doAction('open-safe');
  check('safe stays locked without reading the newspaper', world.state.flags.safeOpen === false);
  world.state.scene = 'sinyal';
  world.doAction('use-signal-lamp');
  check('signal lamp refuses without a complete lamp', world.state.flags.lampInstalled === false);
  world.state.inventory.push('completeLamp');
  world.doAction('use-signal-lamp');
  check('complete lamp installs', world.state.flags.lampInstalled === true);
  world.doAction('use-signal-lamp');
  check('lamp refuses to light without matches', world.state.flags.signalLit === false);
  world.blowWhistle();
  check('whistle without ticket and whistle does not win', world.state.screen !== SCREEN_VICTORY);
}

// --- walk-to-click + pending action -------------------------------------------------
console.log('walk-to-click:');
{
  const world = fresh();
  world.startGame();
  world.state.player.x = 100;
  world.clickAt(885, 500); // Pak Wiryo
  check('click sets a walk target and a pending action', world.state.player.walking === true && world.state.pendingAction !== null);
  let guard = 0;
  while (world.state.player.walking && guard < 600) { world.step(1 / 60); guard += 1; }
  check('player arrives and the dialogue opens', world.state.player.walking === false && world.state.dialogue !== null);
  check('walking took a plausible number of steps', guard > 100 && guard < 600);
}

// --- save / load --------------------------------------------------------------------
console.log('save/load:');
{
  const world = fresh();
  world.startGame();
  world.doAction('talk-wiryo');
  finishDialogue(world);
  world.doAction('search-bench');
  const saved = world.save();
  check('save returns false without a browser localStorage (Node)', saved === false);
  // Simulate a browser store round-trip through the same serialised shape.
  const snapshot = JSON.stringify({
    scene: world.state.scene, playerX: world.state.player.x, inventory: world.state.inventory,
    flags: world.state.flags, objectivesDone: world.state.objectivesDone,
    scoreCore: world.state.scoreCore, scoreSide: world.state.scoreSide,
    scoreLore: world.state.scoreLore, elapsed: world.state.elapsed,
  });
  const data = JSON.parse(snapshot);
  const world2 = fresh();
  world2.state.scene = data.scene;
  world2.state.inventory = data.inventory;
  world2.state.flags = Object.assign(world2.state.flags, data.flags);
  world2.state.objectivesDone = data.objectivesDone;
  world2.state.scoreCore = data.scoreCore;
  check('loaded state keeps objectives and inventory', world2.state.objectivesDone['talk-wiryo'] === true && world2.state.inventory.includes('brassCoin'));
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
