// The game's rules and state, with no drawing and no browser in it: the player, the six
// scenes, the ten-step puzzle chain, the two combine recipes, the three side quests, the
// readable lore, the score, the soft timer, and the save. step() advances one fixed step
// and the caller reacts to what changed. Nothing here allocates after createWorld returns
// except small dialogue/toast records.
import { FIELD, PLAYER, TIMER, SCORE, OBJECTIVES } from './config.js';
import { hasItem, addItem, removeItem, findRecipe } from './items.js';
import { DIALOGUE, BARKS, LORE } from './dialogue.js';
import { SCENES, visibleHotspots } from './scenes.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_HOWTO = 'howto';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSE = 'pause';
export const SCREEN_VICTORY = 'victory';

export const LOOK_TEXTS = {
  'look-board': 'Papan jadwal: “Kereta terakhir — 23.40, tujuan Yogyakarta. Berhenti hanya bila sinyal menyala.”',
  'look-cart': 'Gerobak teh Bu Lestari. Wangi melati masih menempel di udara, tapi Bu Lestari ada di ruang tunggu.',
  'look-clock': 'Jam dinding menunjukkan 20.15. Kereta terakhir tiba tengah malam — waktumu cukup, tapi jangan berleha-leha.',
  'look-map': 'Peta jalur kereta: Stasiun Senja adalah pemberhentian terakhir sebelum perbukitan. Garisnya memudar di ujung peta.',
  'look-stove': 'Kompor teh masih hangat. Bu Lestari baru saja menyeduh untuk penumpang yang tak kunjung datang.',
  'look-suitcase': 'Koper kulit tua dengan label “Yogyakarta, 1962”. Pemiliknya pasti sudah lama pergi — atau masih menunggu.',
  'look-tools': 'Kotak perkakas: obeng, tang, dan paku. Tidak ada yang kau butuhkan untuk lampu sinyal.',
  'look-ladder': 'Tangga kayu menuju loteng gudang. Lotengnya kosong — hanya sarang laba-laba dan debu.',
  'look-lever': 'Tuas sinyal berkarat. Ia hanya bergerak bila lampu sinyal sudah menyala.',
  'look-telescope': 'Teropong mengarah ke rel yang membentang ke barat. Di kejauhan, ada titik cahaya kecil yang bergerak.',
  'look-window': 'Dari jendela menara, rel membentang lurus ke matahari senja. Kereta terakhir akan datang dari arah sana.',
  'look-garden-bench': 'Bangku taman di bawah pohon trembesi. Seseorang mengukir “Senja, 1962” di sandarannya.',
  'look-tracks': 'Rel berkilau di bawah cahaya senja. Bila kereta terakhir datang, ia akan berhenti tepat di sini.',
  'look-tree': 'Pohon trembesi tua, saksi stasiun ini sejak pertama dibuka. Daunnya berguguran pelan, satu per satu.',
};

export const HINTS = {
  'talk-wiryo': 'Bicaralah dengan Pak Wiryo di peron — ia menunggu di dekat papan jadwal.',
  'find-coin': 'Periksa bangku tua di peron. Penumpang sering meninggalkan barang di sana.',
  'buy-tea': 'Bu Lestari menjual teh hangat di ruang tunggu. Ia menerima koin kuningan.',
  'feed-cat': 'Kucing taman lapar. Bu Lestari punya ikan asin setelah kau membeli teh.',
  'wick-matches': 'Cari sumbu di laci ruang tiket, dan korek api di meja loket.',
  'open-shed': 'Gudang terkunci — kuncinya dijatuhkan kucing taman. Di dalam ada lensa dan minyak.',
  'filled-lamp': 'Gabungkan kaleng minyak dengan sumbu di inventaris (klik minyak, lalu klik sumbu).',
  'complete-lamp': 'Gabungkan lampu terisi dengan lensa sinyal di inventaris.',
  'light-signal': 'Pasang lampu lengkap di menara sinyal, lalu nyalakan dengan korek api.',
  'golden-ticket': 'Baca koran lama di ruang tunggu untuk kode brankas, ambil tiket emas, lalu tiup peluit di peron.',
};

function freshFlags() {
  return {
    wiryoStage: 0, lestariStage: 0, kiranaStage: 0, talkedKirana: false,
    catFed: false, tookCoin: false, tookTrain: false, tookWick: false,
    tookMatches: false, tookNewspaper: false, readNewspaper: false,
    tookWatch: false, tookOil: false, tookLens: false, shedOpen: false,
    lampInstalled: false, signalLit: false, safeOpen: false,
    tookTicket: false, hasWhistle: false, radioPlayed: false, letterRead: false,
  };
}

export function createWorld(random, seed) {
  const state = {
    seed: seed || 1,
    screen: SCREEN_TITLE,
    scene: 'peron',
    player: { x: 620, y: FIELD.groundY, targetX: null, facing: 1, walking: false, phase: 0 },
    inventory: [],
    selectedItem: null,
    flags: freshFlags(),
    objectivesDone: {},
    scoreCore: 0,
    scoreSide: 0,
    scoreLore: 0,
    elapsed: 0,
    dialogue: null,
    lore: null,
    toast: null,
    toastUntil: 0,
    pendingAction: null,
    victory: null,
    time: 0,
  };

  function say(text) {
    state.toast = text;
    state.toastUntil = state.time + 3.2;
  }

  function completeObjective(id) {
    if (state.objectivesDone[id]) return false;
    state.objectivesDone[id] = true;
    state.scoreCore += SCORE.objective;
    return true;
  }

  function addSide(points) {
    state.scoreSide += points;
  }

  function objectivesDoneCount() {
    return OBJECTIVES.filter((o) => state.objectivesDone[o.id]).length;
  }

  function timeBonus() {
    const left = Math.max(0, 1 - state.elapsed / TIMER.seconds);
    return Math.round(TIMER.maxBonus * left);
  }

  function totalScore() {
    const bonus = state.screen === SCREEN_VICTORY ? timeBonus() : 0;
    return state.scoreCore + state.scoreSide + state.scoreLore + bonus;
  }

  function startDialogue(lines, onEnd) {
    state.dialogue = { lines, index: 0, onEnd: onEnd || null };
  }

  function advanceDialogue() {
    if (!state.dialogue) return;
    state.dialogue.index += 1;
    if (state.dialogue.index >= state.dialogue.lines.length) {
      const onEnd = state.dialogue.onEnd;
      state.dialogue = null;
      if (onEnd) onEnd();
    }
  }

  function openLore(key) {
    const lore = LORE[key];
    if (!lore) return;
    state.lore = { key, title: lore.title, body: lore.body };
  }

  function checkWickMatches() {
    if (hasItem(state.inventory, 'wick') && hasItem(state.inventory, 'matches')) completeObjective('wick-matches');
  }

  function checkShedLoot() {
    if (state.flags.tookOil && state.flags.tookLens) completeObjective('open-shed');
  }

  function checkVictory() {
    if (state.flags.tookTicket && state.flags.hasWhistle) return true;
    return false;
  }

  function checkGoldenTicket() {
    if (state.flags.tookTicket && state.flags.hasWhistle) completeObjective('golden-ticket');
  }

  function blowWhistle() {
    if (!state.flags.hasWhistle) { say(BARKS.needTicket); return; }
    if (!state.flags.tookTicket) { say(BARKS.whistleNoTicket); return; }
    completeObjective('golden-ticket');
    state.screen = SCREEN_VICTORY;
    state.victory = {
      core: state.scoreCore,
      side: state.scoreSide,
      lore: state.scoreLore,
      bonus: timeBonus(),
      total: totalScore(),
      elapsed: state.elapsed,
    };
    try { if (typeof localStorage !== 'undefined') localStorage.removeItem('stasiun-senja.save.v1'); } catch { /* save may fail; the game does not depend on it */ }
  }

  /** Run one action key after the player has walked to its hotspot. */
  function doAction(action, hotspot) {
    const f = state.flags;
    switch (action) {
      case 'talk-wiryo': {
        const stage = f.wiryoStage;
        startDialogue(DIALOGUE.wiryo[stage], () => {
          if (stage === 0) { f.wiryoStage = 1; completeObjective('talk-wiryo'); }
          if (stage === 2) { f.hasWhistle = true; addItem(state.inventory, 'whistle'); say('Pak Wiryo memberimu Peluit Peron!'); }
        });
        return;
      }
      case 'talk-lestari': {
        const stage = f.lestariStage;
        if (stage === 0 && hasItem(state.inventory, 'brassCoin')) {
          startDialogue(DIALOGUE.lestari[0], () => {
            removeItem(state.inventory, 'brassCoin');
            addItem(state.inventory, 'warmTea');
            f.lestariStage = 1;
            completeObjective('buy-tea');
            say('Kau membeli Teh Hangat. Bu Lestari memberimu Ikan Asin Kering!');
            addItem(state.inventory, 'driedFish');
          });
          return;
        }
        if (stage === 0) { say(BARKS.noCoin); startDialogue([{ who: 'lestari', text: 'Teh melati hangat, Nak? Dua koin kuningan saja.' }], null); return; }
        startDialogue(DIALOGUE.lestari[Math.min(stage, 2)], null);
        return;
      }
      case 'talk-kirana': {
        const stage = f.kiranaStage;
        f.talkedKirana = true;
        startDialogue(DIALOGUE.kirana[stage], null);
        return;
      }
      case 'talk-cat': {
        if (!f.catFed) { startDialogue(DIALOGUE.cat[0], null); return; }
        startDialogue(DIALOGUE.cat[1], null);
        return;
      }
      case 'search-bench': {
        if (!f.tookCoin) {
          f.tookCoin = true;
          addItem(state.inventory, 'brassCoin');
          completeObjective('find-coin');
          say('Di bawah bangku: Koin Kuningan!');
          return;
        }
        if (f.talkedKirana && !f.tookTrain) {
          f.tookTrain = true;
          addItem(state.inventory, 'woodenTrain');
          say('Di kolong bangku yang gelap: Kereta Kayu milik Kirana!');
          return;
        }
        say(BARKS.emptyBench);
        return;
      }
      case 'take-wick': {
        f.tookWick = true;
        addItem(state.inventory, 'wick');
        say('Kau mengambil Sumbu Lampu dari laci.');
        checkWickMatches();
        return;
      }
      case 'take-matches': {
        f.tookMatches = true;
        addItem(state.inventory, 'matches');
        say('Kau mengambil Korek Api dari meja loket.');
        checkWickMatches();
        return;
      }
      case 'take-newspaper': {
        f.tookNewspaper = true;
        addItem(state.inventory, 'newspaper');
        say('Kau mengambil Koran Lama. Klik koran di inventaris untuk membacanya.');
        return;
      }
      case 'take-watch': {
        f.tookWatch = true;
        addItem(state.inventory, 'pocketWatch');
        say('Di bawah bantal sofa: Arloji Saku Pak Wiryo!');
        return;
      }
      case 'take-oil': {
        f.tookOil = true;
        addItem(state.inventory, 'oilCan');
        say('Kau mengambil Kaleng Minyak.');
        checkShedLoot();
        return;
      }
      case 'take-lens': {
        f.tookLens = true;
        addItem(state.inventory, 'signalLens');
        say('Kau mengambil Lensa Sinyal. Kacanya bening sekali.');
        checkShedLoot();
        return;
      }
      case 'open-shed-door': {
        if (f.shedOpen) { say(BARKS.alreadyDone); return; }
        if (hasItem(state.inventory, 'rustyKey')) {
          f.shedOpen = true;
          say('Kunci berkarat itu ternyata pas! Pintu gudang terbuka.');
          return;
        }
        say(BARKS.lockedShed);
        return;
      }
      case 'open-safe': {
        if (f.safeOpen) { say(BARKS.alreadyDone); return; }
        if (!f.readNewspaper) { say(BARKS.safeLocked); return; }
        f.safeOpen = true;
        f.tookTicket = true;
        addItem(state.inventory, 'goldenTicket');
        say('Kode 1945 — brankas terbuka! Tiket Emas di dalamnya!');
        return;
      }
      case 'use-signal-lamp': {
        if (f.signalLit) { say('Lampu sinyal menyala terang. Kereta pasti melihatnya.'); return; }
        if (!f.lampInstalled) {
          if (hasItem(state.inventory, 'completeLamp')) {
            removeItem(state.inventory, 'completeLamp');
            f.lampInstalled = true;
            say('Lampu sinyal lengkap terpasang di dudukan.');
            return;
          }
          say(BARKS.lampNeedsParts);
          return;
        }
        if (hasItem(state.inventory, 'matches')) {
          removeItem(state.inventory, 'matches');
          f.signalLit = true;
          completeObjective('light-signal');
          if (f.wiryoStage === 1) f.wiryoStage = 2;
          say('Korek menyala — cahaya sinyal membelah senja!');
          return;
        }
        say(BARKS.lampNeedsMatch);
        return;
      }
      case 'play-radio': {
        if (f.radioPlayed) { say('Radio tua itu masih memainkan lagu keroncong pelan.'); return; }
        f.radioPlayed = true;
        if (f.lestariStage >= 1) f.lestariStage = 2;
        addSide(SCORE.sideQuest);
        say('Lagu keroncong mengalun. Bu Lestari tersenyum mengingat masa lalu. (+50)');
        return;
      }
      case 'read-letter': {
        if (!f.letterRead) { f.letterRead = true; addSide(0); }
        openLore('letter');
        return;
      }
      case 'go-peron': case 'go-tiket': case 'go-tunggu': case 'go-gudang': case 'go-sinyal': case 'go-taman': {
        const target = action.slice(3);
        state.scene = target;
        state.player.x = target === 'peron' ? 640 : 200;
        state.player.targetX = null;
        state.player.walking = false;
        state.selectedItem = null;
        return;
      }
      default: {
        if (action.startsWith('look-') && LOOK_TEXTS[action]) { say(LOOK_TEXTS[action]); return; }
        say('Tidak ada yang terjadi.');
      }
    }
  }

  /** Use the selected inventory item on a hotspot (give / unlock / install / light). */
  function useItemOn(itemId, hotspot) {
    const f = state.flags;
    if (hotspot.action === 'talk-cat' && itemId === 'driedFish') {
      removeItem(state.inventory, 'driedFish');
      f.catFed = true;
      addItem(state.inventory, 'rustyKey');
      addSide(SCORE.catQuest);
      completeObjective('feed-cat');
      say('Kucing melahap ikan asin itu, lalu menjatuhkan Kunci Berkarat! (+100)');
      return true;
    }
    if (hotspot.action === 'open-shed-door' && itemId === 'rustyKey') {
      f.shedOpen = true;
      say('Kunci berkarat itu ternyata pas! Pintu gudang terbuka.');
      return true;
    }
    if (hotspot.action === 'use-signal-lamp' && itemId === 'completeLamp') {
      removeItem(state.inventory, 'completeLamp');
      f.lampInstalled = true;
      say('Lampu sinyal lengkap terpasang di dudukan.');
      return true;
    }
    if (hotspot.action === 'use-signal-lamp' && itemId === 'matches' && f.lampInstalled) {
      removeItem(state.inventory, 'matches');
      f.signalLit = true;
      completeObjective('light-signal');
      if (f.wiryoStage === 1) f.wiryoStage = 2;
      say('Korek menyala — cahaya sinyal membelah senja!');
      return true;
    }
    if (hotspot.action === 'talk-wiryo' && itemId === 'pocketWatch') {
      removeItem(state.inventory, 'pocketWatch');
      f.wiryoStage = 3;
      addSide(SCORE.watchQuest);
      addItem(state.inventory, 'oldTimetable');
      say('Pak Wiryo menerima arlojinya kembali dan memberimu Jadwal Lama. (+75)');
      return true;
    }
    if (hotspot.action === 'talk-kirana' && itemId === 'woodenTrain') {
      removeItem(state.inventory, 'woodenTrain');
      f.kiranaStage = 1;
      addSide(SCORE.sideQuest);
      addItem(state.inventory, 'paperCrane');
      say('Kirana menerima kereta kayunya dan memberimu Bangau Kertas! (+50)');
      return true;
    }
    if (hotspot.action === 'talk-lestari' && itemId === 'brassCoin') {
      doAction('talk-lestari', hotspot);
      return true;
    }
    return false;
  }

  /** Combine the selected inventory item with another inventory item. */
  function combineItems(first, second) {
    const recipe = findRecipe(first, second);
    if (!recipe) { say(BARKS.wrongCombine); return false; }
    removeItem(state.inventory, first);
    removeItem(state.inventory, second);
    addItem(state.inventory, recipe.out);
    say(recipe.line);
    if (recipe.out === 'filledLamp') completeObjective('filled-lamp');
    if (recipe.out === 'completeLamp') completeObjective('complete-lamp');
    return true;
  }

  /** Click on the playfield: walk to the hotspot, then act (or use the selected item). */
  function clickAt(x, y) {
    if (state.screen !== SCREEN_PLAY || state.dialogue || state.lore) return;
    const hotspots = visibleHotspots(state.scene, state);
    let hit = null;
    for (const h of hotspots) {
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) { hit = h; break; }
    }
    if (state.selectedItem) {
      const itemId = state.selectedItem;
      state.selectedItem = null;
      if (hit) {
        const used = useItemOn(itemId, hit);
        if (!used) {
          if (hit.action === 'talk-lestari' && itemId === 'brassCoin') return;
          say('Benda itu tidak bisa dipakai di sini.');
        }
        return;
      }
      if (itemId === 'whistle' && state.scene === 'peron') { blowWhistle(); return; }
      say('Benda itu tidak bisa dipakai di sini.');
      return;
    }
    if (hit) {
      const targetX = Math.max(60, Math.min(FIELD.width - 60, hit.x + hit.w / 2));
      state.player.targetX = targetX;
      state.player.walking = true;
      state.pendingAction = { action: hit.action, hotspot: hit };
      return;
    }
    state.player.targetX = Math.max(30, Math.min(FIELD.width - 30, x));
    state.player.walking = true;
    state.pendingAction = null;
  }

  /** Click an inventory slot: select it, combine it, or read it. */
  function clickInventory(id) {
    if (state.screen !== SCREEN_PLAY || state.dialogue || state.lore) return;
    if (id === 'newspaper') { openLore('newspaper'); if (!state.flags.readNewspaper) { state.flags.readNewspaper = true; state.scoreLore += SCORE.loreRead; say('Kau membaca koran lama. Ada angka yang dilingkari: 1945! (+25)'); } return; }
    if (id === 'paperCrane') { openLore('paperCrane'); return; }
    if (id === 'oldTimetable') { openLore('oldTimetable'); return; }
    if (state.selectedItem === id) { state.selectedItem = null; return; }
    if (state.selectedItem) {
      const first = state.selectedItem;
      state.selectedItem = null;
      combineItems(first, id);
      return;
    }
    state.selectedItem = id;
  }

  function hintFor() {
    for (const o of OBJECTIVES) if (!state.objectivesDone[o.id]) return HINTS[o.id];
    return 'Semua tujuan selesai — tiup peluit di peron!';
  }

  /** One fixed step. Returns nothing; the renderer reads the state. */
  function step(dt) {
    state.time += dt;
    if (state.screen !== SCREEN_PLAY) return;
    if (state.dialogue || state.lore) return;
    state.elapsed += dt;
    const p = state.player;
    if (p.targetX !== null) {
      const dx = p.targetX - p.x;
      if (Math.abs(dx) <= PLAYER.arriveDistance) {
        p.x = p.targetX;
        p.targetX = null;
        p.walking = false;
        const pending = state.pendingAction;
        state.pendingAction = null;
        if (pending) doAction(pending.action, pending.hotspot);
      } else {
        p.facing = dx > 0 ? 1 : -1;
        p.x += Math.sign(dx) * PLAYER.walkSpeed * dt;
        p.phase += dt * 9;
      }
    }
    if (state.toast && state.time > state.toastUntil) state.toast = null;
  }

  function startGame() {
    state.screen = SCREEN_PLAY;
  }

  function toTitle() {
    state.screen = SCREEN_TITLE;
  }

  function save() {
    try {
      if (typeof localStorage === 'undefined') return false;
      const data = {
        scene: state.scene, playerX: state.player.x, inventory: state.inventory.slice(),
        flags: state.flags, objectivesDone: state.objectivesDone,
        scoreCore: state.scoreCore, scoreSide: state.scoreSide, scoreLore: state.scoreLore,
        elapsed: state.elapsed,
      };
      localStorage.setItem('stasiun-senja.save.v1', JSON.stringify(data));
      return true;
    } catch { return false; }
  }

  function load() {
    try {
      if (typeof localStorage === 'undefined') return false;
      const raw = localStorage.getItem('stasiun-senja.save.v1');
      if (!raw) return false;
      const data = JSON.parse(raw);
      state.scene = data.scene || 'peron';
      state.player.x = data.playerX || 640;
      state.inventory = Array.isArray(data.inventory) ? data.inventory : [];
      state.flags = Object.assign(freshFlags(), data.flags || {});
      state.objectivesDone = data.objectivesDone || {};
      state.scoreCore = data.scoreCore || 0;
      state.scoreSide = data.scoreSide || 0;
      state.scoreLore = data.scoreLore || 0;
      state.elapsed = data.elapsed || 0;
      state.screen = SCREEN_PLAY;
      return true;
    } catch { return false; }
  }

  function reset() {
    state.scene = 'peron';
    state.player.x = 620;
    state.player.targetX = null;
    state.player.walking = false;
    state.player.facing = 1;
    state.inventory = [];
    state.selectedItem = null;
    state.flags = freshFlags();
    state.objectivesDone = {};
    state.scoreCore = 0;
    state.scoreSide = 0;
    state.scoreLore = 0;
    state.elapsed = 0;
    state.dialogue = null;
    state.lore = null;
    state.toast = null;
    state.pendingAction = null;
    state.victory = null;
    state.screen = SCREEN_PLAY;
  }

  return {
    state, step, clickAt, clickInventory, doAction, useItemOn, combineItems,
    startDialogue, advanceDialogue, openLore, completeObjective, objectivesDoneCount,
    totalScore, timeBonus, hintFor, startGame, toTitle, save, load, reset, blowWhistle, say,
  };
}
