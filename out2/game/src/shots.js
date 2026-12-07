// The screenshot scenes behind ?shot=start|play|lampu|gudang|end. Each one drives the real
// game rules forward through the world's own actions (talk, take, combine, install, light),
// so the frame is what a real game really looks like — the same seed always gives the same
// frame. The cover ('play') shows the platform mid-story: three people, labelled hotspots,
// an open dialogue, four inventory objects and eight of ten objectives done.
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_VICTORY } from './world.js';
import { findHotspot } from './scenes.js';

function finishDialogue(world) {
  let guard = 0;
  while (world.state.dialogue && guard < 20) {
    world.advanceDialogue();
    guard += 1;
  }
}

function goTo(world, sceneId) {
  world.state.scene = sceneId;
  world.state.player.x = 640;
  world.state.player.targetX = null;
  world.state.player.walking = false;
  world.state.selectedItem = null;
}

/** Play the opening chain (objectives 1–6) through the real rules. */
function playOpening(world) {
  world.doAction('talk-wiryo');
  finishDialogue(world);
  world.doAction('search-bench');
  goTo(world, 'tunggu');
  world.doAction('talk-lestari');
  finishDialogue(world);
  goTo(world, 'taman');
  const cat = findHotspot('kucing').hotspot;
  world.useItemOn('driedFish', cat);
  goTo(world, 'tiket');
  world.doAction('take-wick');
  world.doAction('take-matches');
  goTo(world, 'gudang');
  world.doAction('open-shed-door');
  world.doAction('take-oil');
  world.doAction('take-lens');
}

/** The full chain to the signal lamp, lit (objectives 1–9). */
function playToSignal(world) {
  playOpening(world);
  world.combineItems('oilCan', 'wick');
  world.combineItems('filledLamp', 'signalLens');
  goTo(world, 'sinyal');
  world.doAction('use-signal-lamp');
  world.doAction('use-signal-lamp');
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * Names: start (title), play (cover), lampu (lit signal tower), gudang (open shed),
 * end (victory).
 */
export function stageShot(name, world) {
  world.state.screen = SCREEN_PLAY;
  world.state.toast = null;
  world.state.toastUntil = 0;
  if (name === 'lampu') {
    playToSignal(world);
    world.state.player.x = 760;
    return { screen: SCREEN_PLAY };
  }
  if (name === 'gudang') {
    playOpening(world);
    // Leave the oil and lens on the shelves for the shot: take them back out of the bag.
    world.state.inventory = world.state.inventory.filter((id) => id !== 'oilCan' && id !== 'signalLens');
    world.state.flags.tookOil = false;
    world.state.flags.tookLens = false;
    delete world.state.objectivesDone['open-shed'];
    world.state.scoreCore -= 100;
    goTo(world, 'gudang');
    world.state.player.x = 480;
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    playToSignal(world);
    goTo(world, 'tunggu');
    world.doAction('take-newspaper');
    world.clickInventory('newspaper');
    world.state.lore = null;
    goTo(world, 'tiket');
    world.doAction('open-safe');
    goTo(world, 'peron');
    world.doAction('talk-wiryo');
    finishDialogue(world);
    world.state.player.x = 700;
    world.blowWhistle();
    world.state.toast = null;
    world.state.time = 30; // slide the arriving train fully into frame
    return { screen: SCREEN_VICTORY };
  }
  if (name === 'play') {
    playOpening(world);
    world.combineItems('oilCan', 'wick');
    world.combineItems('filledLamp', 'signalLens');
    goTo(world, 'tunggu');
    world.doAction('take-newspaper');
    world.doAction('take-watch');
    goTo(world, 'peron');
    world.state.player.x = 780;
    world.state.player.facing = 1;
    // Open Pak Wiryo's mid-story dialogue for the cover frame.
    world.doAction('talk-wiryo');
    world.state.toast = null;
    return { screen: SCREEN_PLAY };
  }
  world.state.screen = SCREEN_TITLE;
  return { screen: SCREEN_TITLE };
}
