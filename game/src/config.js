// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical
// area; the renderer scales it to the window, so no rule below depends on the screen size.
// "Stasiun Senja": a dusk palette — violet sky, a low orange sun, amber lamps, warm cream
// and dark wood — a warm evening station, nothing like a night sea or a dawn market.
export const FIELD = { width: 1280, height: 720, groundY: 620 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const PLAYER = {
  width: 34,
  height: 92,
  walkSpeed: 260,
  arriveDistance: 14,
};

export const TIMER = {
  /** Soft timer: never fails the game, only shrinks the time bonus. */
  seconds: 25 * 60,
  /** Time bonus at the start of a run; it decays linearly to zero at the timer's end. */
  maxBonus: 375,
};

export const SCORE = {
  objective: 100,
  sideQuest: 50,
  catQuest: 100,
  watchQuest: 75,
  loreRead: 25,
};

/** How many seconds a toast message stays on screen. */
export const TOAST_SECONDS = 3.2;

export const PALETTE = {
  skyTop: '#241a3d',
  skyMid: '#5b3a6e',
  skyLow: '#c96a3b',
  sunCore: '#f6b352',
  sunGlow: '#e8863c',
  cloud: '#7a4a72',
  hillFar: '#3a2a55',
  hillNear: '#2c2140',
  platform: '#6b5a73',
  platformEdge: '#8a7391',
  woodDark: '#4a3220',
  wood: '#7a5230',
  woodLight: '#a67c52',
  cream: '#f5e6c8',
  paper: '#efe0bd',
  amber: '#f2b544',
  lampGlow: '#ffd98a',
  teal: '#3f7d7a',
  tealDark: '#2a5553',
  red: '#c94f3d',
  redDark: '#8e3527',
  navy: '#2e3a5c',
  gold: '#d9a441',
  text: '#f5eedd',
  muted: '#c9b8a3',
  panel: '#2c2140',
  panelEdge: '#f2b544',
  shadow: 'rgba(20, 12, 32, 0.45)',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the save is kept between visits (this browser only). */
export const SAVE_KEY = 'stasiun-senja.save.v1';
export const SETTINGS_KEY = 'stasiun-senja.settings.v1';

/** The six scenes, in navigator order. */
export const SCENES = [
  { id: 'peron', name: 'Peron Stasiun' },
  { id: 'tiket', name: 'Ruang Tiket' },
  { id: 'tunggu', name: 'Ruang Tunggu' },
  { id: 'gudang', name: 'Gudang Peron' },
  { id: 'sinyal', name: 'Menara Sinyal' },
  { id: 'taman', name: 'Taman & Rel' },
];

/** The ten main objectives, in story order. */
export const OBJECTIVES = [
  { id: 'talk-wiryo', text: 'Bicara dengan Pak Wiryo' },
  { id: 'find-coin', text: 'Temukan koin kuningan' },
  { id: 'buy-tea', text: 'Beli teh hangat dari Bu Lestari' },
  { id: 'feed-cat', text: 'Beri makan kucing taman' },
  { id: 'wick-matches', text: 'Ambil sumbu dan korek api' },
  { id: 'open-shed', text: 'Buka gudang, ambil lensa dan minyak' },
  { id: 'filled-lamp', text: 'Racik lampu terisi (minyak + sumbu)' },
  { id: 'complete-lamp', text: 'Lengkapi lampu (lampu terisi + lensa)' },
  { id: 'light-signal', text: 'Nyalakan lampu sinyal' },
  { id: 'golden-ticket', text: 'Dapatkan tiket emas dan tiup peluit' },
];
