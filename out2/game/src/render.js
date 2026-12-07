// Everything the player sees: the scene, the characters, the walking player, the
// particles, and every screen — title, how-to, HUD, dialogue, lore, pause, victory.
// All UI is drawn on the canvas and hit-tested here, so the game needs no DOM beyond
// the canvas itself. Layout constants are shared by draw() and uiActionAt().
import { FIELD, PALETTE, FONT, FONT_UI, OBJECTIVES, SCENES, TIMER } from './config.js';
import { ITEMS } from './items.js';
import { SPEAKERS } from './dialogue.js';
import { SCENES as SCENE_DEFS, visibleHotspots } from './scenes.js';
import { drawBackground, drawDimas, drawWiryo, drawLestari, drawKirana, drawCat, drawItemIcon } from './art.js';
import { SCREEN_TITLE, SCREEN_HOWTO, SCREEN_PLAY, SCREEN_PAUSE, SCREEN_VICTORY } from './world.js';

const TOP_BAR = { x: 0, y: 0, w: 1280, h: 44 };
const NAV_BAR = { x: 0, y: 44, w: 1280, h: 32 };
const INV_STRIP = { x: 0, y: 636, w: 1280, h: 84 };
const INV_SLOT = 62;
const INV_GAP = 8;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function button(ctx, x, y, w, h, label, hovered, font) {
  ctx.fillStyle = hovered ? 'rgba(242,181,68,0.9)' : 'rgba(44,33,64,0.85)';
  rr(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = hovered ? '#2c2140' : PALETTE.text;
  ctx.font = font || `600 14px ${FONT_UI}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
}

function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function formatTime(seconds) {
  const left = Math.max(0, TIMER.seconds - Math.floor(seconds));
  const m = Math.floor(left / 60);
  const s = left % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

/** Small particle field: fireflies outdoors, dust indoors, drifting leaves in the garden. */
function drawParticles(ctx, sceneId, t, seed) {
  const outdoor = sceneId === 'peron' || sceneId === 'taman';
  const count = outdoor ? 26 : 14;
  for (let i = 0; i < count; i += 1) {
    const px = ((i * 173 + seed * 31) % 1240) + 20;
    const py = 120 + ((i * 97 + seed * 17) % 420);
    const drift = Math.sin(t * 0.6 + i * 1.7) * 14;
    const rise = outdoor ? Math.sin(t * 0.4 + i) * 10 : 0;
    const alpha = outdoor ? 0.35 + 0.4 * Math.abs(Math.sin(t * 0.9 + i * 2.1)) : 0.25;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = outdoor ? '#ffe9a8' : 'rgba(245,230,200,0.7)';
    ctx.beginPath();
    ctx.arc(px + drift, py + rise, outdoor ? 2.4 : 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (sceneId === 'taman' || sceneId === 'peron') {
    ctx.fillStyle = 'rgba(201,106,59,0.7)';
    for (let i = 0; i < 8; i += 1) {
      const lx = ((i * 211 + t * 26) % 1400) - 60;
      const ly = 300 + ((i * 61) % 260) + Math.sin(t + i) * 12;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(Math.sin(t * 1.3 + i) * 0.8);
      ctx.fillRect(-5, -2, 10, 4);
      ctx.restore();
    }
  }
}

function drawHotspotMarks(ctx, world, hover) {
  const hotspots = visibleHotspots(world.state.scene, world.state);
  for (const h of hotspots) {
    const cx = h.x + h.w / 2;
    const cy = h.y + h.h / 2;
    const isHover = hover && hover.id === h.id;
    const pulse = 0.5 + 0.3 * Math.sin(world.state.time * 3 + h.x);
    ctx.globalAlpha = isHover ? 1 : pulse;
    ctx.fillStyle = PALETTE.amber;
    ctx.beginPath();
    ctx.arc(cx, cy, isHover ? 9 : 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(44,33,64,0.9)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.globalAlpha = 1;
    if (isHover) {
      ctx.font = `600 14px ${FONT_UI}`;
      const w = ctx.measureText(h.label).width + 22;
      const lx = Math.max(8, Math.min(FIELD.width - w - 8, cx - w / 2));
      const ly = Math.max(84, h.y - 30);
      ctx.fillStyle = 'rgba(44,33,64,0.92)';
      rr(ctx, lx, ly, w, 26, 7);
      ctx.fill();
      ctx.strokeStyle = PALETTE.panelEdge;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = PALETTE.text;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(h.label, lx + w / 2, ly + 14);
    }
  }
}

function drawCharacters(ctx, world, t) {
  const s = world.state;
  const f = s.flags;
  if (s.scene === 'peron') {
    drawWiryo(ctx, 885, FIELD.groundY, t);
    drawKirana(ctx, 1085, FIELD.groundY, t);
  }
  if (s.scene === 'tunggu') drawLestari(ctx, 885, FIELD.groundY, t);
  if (s.scene === 'taman') drawCat(ctx, 885, 590, t, f.catFed);
  // The walking player, on top of the scene.
  drawDimas(ctx, s.player.x, FIELD.groundY, s.player.phase, s.player.facing, s.player.walking);
}

function drawTopBar(ctx, world, ui) {
  const s = world.state;
  ctx.fillStyle = 'rgba(28,20,40,0.88)';
  ctx.fillRect(TOP_BAR.x, TOP_BAR.y, TOP_BAR.w, TOP_BAR.h);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 16px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(SCENE_DEFS[s.scene].name, 16, 23);
  ctx.textAlign = 'center';
  ctx.font = `600 15px ${FONT_UI}`;
  ctx.fillText(`Skor ${world.totalScore()}`, 640, 23);
  ctx.textAlign = 'right';
  ctx.fillStyle = s.elapsed > TIMER.seconds ? '#e88a7a' : PALETTE.text;
  ctx.fillText(`Badai senja ${formatTime(s.elapsed)}`, 900, 23);
  const buttons = [
    { id: 'hint', label: 'Petunjuk (H)', x: 920, w: 108 },
    { id: 'objectives', label: `Tujuan ${world.objectivesDoneCount()}/10`, x: 1032, w: 104 },
    { id: 'mute', label: ui.muted ? 'Suara: Mati' : 'Suara: Hidup', x: 1140, w: 132 },
  ];
  for (const b of buttons) button(ctx, b.x, 7, b.w, 30, b.label, ui.hoverButton === b.id);
  ctx.textBaseline = 'alphabetic';
}

function drawNavBar(ctx, world, ui) {
  ctx.fillStyle = 'rgba(28,20,40,0.6)';
  ctx.fillRect(NAV_BAR.x, NAV_BAR.y, NAV_BAR.w, NAV_BAR.h);
  const w = 118;
  const gap = 10;
  const total = SCENES.length * w + (SCENES.length - 1) * gap;
  let x = (FIELD.width - total) / 2;
  for (const scene of SCENES) {
    const active = world.state.scene === scene.id;
    ctx.fillStyle = active ? 'rgba(242,181,68,0.9)' : 'rgba(44,33,64,0.8)';
    rr(ctx, x, NAV_BAR.y + 4, w, 24, 7);
    ctx.fill();
    ctx.fillStyle = active ? '#2c2140' : PALETTE.text;
    ctx.font = `600 12px ${FONT_UI}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(scene.name, x + w / 2, NAV_BAR.y + 17);
    x += w + gap;
  }
  ctx.textBaseline = 'alphabetic';
}

function drawInventory(ctx, world, ui) {
  const s = world.state;
  ctx.fillStyle = 'rgba(28,20,40,0.92)';
  ctx.fillRect(INV_STRIP.x, INV_STRIP.y, INV_STRIP.w, INV_STRIP.h);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, INV_STRIP.y, FIELD.width, 2);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `600 13px ${FONT_UI}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Inventaris — klik benda untuk memakai / gabungkan dua benda', 16, INV_STRIP.y + 18);
  const slots = Math.max(s.inventory.length, 1);
  const total = slots * INV_SLOT + (slots - 1) * INV_GAP;
  let x = (FIELD.width - total) / 2;
  const y = INV_STRIP.y + 26;
  ctx.textBaseline = 'alphabetic';
  if (s.inventory.length === 0) {
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `14px ${FONT_UI}`;
    ctx.textAlign = 'center';
    ctx.fillText('Inventaris masih kosong — klik benda di adegan untuk mengambilnya.', 640, y + 30);
    return;
  }
  for (const id of s.inventory) {
    const selected = s.selectedItem === id;
    ctx.fillStyle = selected ? 'rgba(242,181,68,0.95)' : 'rgba(90,64,48,0.9)';
    rr(ctx, x, y, INV_SLOT, 52, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#2c2140' : PALETTE.panelEdge;
    ctx.lineWidth = selected ? 2.5 : 1;
    ctx.stroke();
    drawItemIcon(ctx, id, x + INV_SLOT / 2, y + 24, 40);
    ctx.fillStyle = selected ? '#2c2140' : PALETTE.text;
    ctx.font = `600 11px ${FONT_UI}`;
    ctx.textAlign = 'center';
    ctx.fillText(ITEMS[id].short, x + INV_SLOT / 2, y + 46);
    x += INV_SLOT + INV_GAP;
  }
}

function drawObjectivesPanel(ctx, world) {
  ctx.fillStyle = 'rgba(20,12,32,0.94)';
  rr(ctx, 16, 92, 360, 330, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 17px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('Tujuan — Kereta Terakhir', 34, 122);
  ctx.font = `14px ${FONT_UI}`;
  let y = 152;
  for (const o of OBJECTIVES) {
    const done = world.state.objectivesDone[o.id];
    ctx.fillStyle = done ? '#8fce7a' : PALETTE.amber;
    ctx.font = `bold 15px ${FONT_UI}`;
    ctx.fillText(done ? '✓' : '○', 34, y);
    ctx.fillStyle = done ? PALETTE.muted : PALETTE.text;
    ctx.font = `14px ${FONT_UI}`;
    ctx.fillText(o.text, 58, y);
    y += 26;
  }
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `12px ${FONT_UI}`;
  ctx.fillText('Tugas sampingan memberi skor tambahan.', 34, y + 8);
}

function drawDialogue(ctx, world) {
  const d = world.state.dialogue;
  if (!d) return;
  const line = d.lines[d.index];
  const speaker = SPEAKERS[line.who] || SPEAKERS.narrator;
  const box = { x: 80, y: 452, w: 620, h: 168 };
  ctx.fillStyle = 'rgba(20,12,32,0.95)';
  rr(ctx, box.x, box.y, box.w, box.h, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Portrait: a simple painted face per speaker.
  ctx.save();
  ctx.beginPath();
  ctx.arc(box.x + 62, box.y + 62, 42, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = speaker.color;
  ctx.fillRect(box.x + 20, box.y + 20, 84, 84);
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(box.x + 62, box.y + 58, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d1428';
  ctx.beginPath();
  ctx.arc(box.x + 62, box.y + 52, 22, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(box.x + 62, box.y + 62, 42, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = PALETTE.amber;
  ctx.font = `bold 16px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText(speaker.name || 'Narasi', box.x + 122, box.y + 36);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `17px ${FONT}`;
  wrapText(ctx, line.text, box.x + 122, box.y + 66, box.w - 150, 26);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `12px ${FONT_UI}`;
  ctx.textAlign = 'right';
  ctx.fillText(d.index + 1 < d.lines.length ? 'Klik untuk lanjut ▸' : 'Klik untuk menutup ▸', box.x + box.w - 18, box.y + box.h - 14);
  ctx.textAlign = 'left';
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, cy);
}

function drawLore(ctx, world) {
  const lore = world.state.lore;
  if (!lore) return;
  ctx.fillStyle = 'rgba(20,12,32,0.8)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  const box = { x: 340, y: 180, w: 600, h: 340 };
  ctx.fillStyle = PALETTE.paper;
  rr(ctx, box.x, box.y, box.w, box.h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#2c2140';
  ctx.font = `bold 20px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(lore.title, 640, box.y + 44);
  ctx.font = `16px ${FONT}`;
  ctx.textAlign = 'left';
  wrapText(ctx, lore.body, box.x + 36, box.y + 92, box.w - 72, 26);
  ctx.fillStyle = '#6b5a73';
  ctx.font = `13px ${FONT_UI}`;
  ctx.textAlign = 'center';
  ctx.fillText('Klik di mana saja untuk menutup', 640, box.y + box.h - 22);
  ctx.textAlign = 'left';
}

function drawToast(ctx, world) {
  const s = world.state;
  if (!s.toast) return;
  ctx.font = `600 15px ${FONT_UI}`;
  const w = Math.min(900, ctx.measureText(s.toast).width + 36);
  const x = (FIELD.width - w) / 2;
  ctx.fillStyle = 'rgba(20,12,32,0.92)';
  rr(ctx, x, 88, w, 34, 9);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = PALETTE.text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(s.toast, 640, 106);
  ctx.textBaseline = 'alphabetic';
}

function drawTitle(ctx, world, ui, best) {
  drawBackground(ctx, 'peron', world.state, world.state.time);
  drawParticles(ctx, 'peron', world.state.time, world.state.seed);
  drawWiryo(ctx, 885, FIELD.groundY, world.state.time);
  drawKirana(ctx, 1085, FIELD.groundY, world.state.time);
  ctx.fillStyle = 'rgba(20,12,32,0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.amber;
  ctx.font = `bold 15px ${FONT_UI}`;
  ctx.textAlign = 'center';
  ctx.fillText('SEBUAH GAME POINT-AND-CLICK', 640, 150);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 72px ${FONT}`;
  ctx.fillText('Stasiun Senja', 640, 235);
  ctx.font = `19px ${FONT}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText('Kereta terakhir tiba tengah malam. Nyalakan sinyalnya, temukan tiket emasnya,', 640, 280);
  ctx.fillText('dan tiup peluitnya — sebelum stasiun kecil ini ditutup selamanya.', 640, 308);
  const cx = 640;
  button(ctx, cx - 130, 350, 260, 52, '▶  Mulai Bermain', ui.hoverButton === 'start', `bold 18px ${FONT_UI}`);
  button(ctx, cx - 130, 414, 260, 44, 'Cara Main', ui.hoverButton === 'howto', `16px ${FONT_UI}`);
  if (ui.hasSave) button(ctx, cx - 130, 470, 260, 44, 'Lanjutkan', ui.hoverButton === 'continue', `16px ${FONT_UI}`);
  if (best > 0) {
    ctx.fillStyle = PALETTE.amber;
    ctx.font = `15px ${FONT_UI}`;
    ctx.fillText(`Skor terbaikmu: ${best}`, 640, 550);
  }
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `13px ${FONT_UI}`;
  ctx.fillText('Klik benda dan orang untuk berjalan ke sana dan berinteraksi  ·  Esc jeda  ·  H petunjuk  ·  M suara', 640, 640);
  ctx.fillText('Sebuah cerita asli. Semua gambar dan suara dibuat di dalam game ini.', 640, 664);
}

function drawHowto(ctx, ui) {
  ctx.fillStyle = 'rgba(20,12,32,0.92)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 34px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('Cara Main', 640, 120);
  const lines = [
    'Klik sebuah benda atau orang — Dimas berjalan ke sana, lalu berinteraksi.',
    'Klik benda di inventaris untuk memilihnya, lalu klik benda lain untuk menggabungkan,',
    'atau klik orang dan benda di adegan untuk memakainya.',
    '',
    'Tujuanmu: nyalakan lampu sinyal, temukan tiket emas di brankas,',
    'lalu tiup peluit di peron saat kereta terakhir datang.',
    'Tugas sampingan dan bacaan lama memberi skor tambahan.',
    '',
    'Tombol: Esc jeda · H petunjuk · M suara · 1–6 pindah adegan · klik kanan batal memilih.',
  ];
  ctx.font = `17px ${FONT}`;
  ctx.fillStyle = PALETTE.muted;
  let y = 180;
  for (const line of lines) { ctx.fillText(line, 640, y); y += 30; }
  button(ctx, 540, 480, 200, 48, 'Kembali', ui.hoverButton === 'back', `bold 16px ${FONT_UI}`);
}

function drawPause(ctx, world, ui) {
  ctx.fillStyle = 'rgba(20,12,32,0.78)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 40px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('Jeda', 640, 240);
  ctx.font = `17px ${FONT}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText(`Skor ${world.totalScore()}  ·  Tujuan ${world.objectivesDoneCount()}/10  ·  ${SCENE_DEFS[world.state.scene].name}`, 640, 282);
  button(ctx, 510, 320, 260, 48, 'Lanjutkan', ui.hoverButton === 'resume', `bold 16px ${FONT_UI}`);
  button(ctx, 510, 380, 260, 48, 'Mulai dari Awal', ui.hoverButton === 'restart', `16px ${FONT_UI}`);
  button(ctx, 510, 440, 260, 48, 'Ke Layar Judul', ui.hoverButton === 'title', `16px ${FONT_UI}`);
}

function drawVictory(ctx, world, ui) {
  const v = world.state.victory;
  drawBackground(ctx, 'peron', world.state, world.state.time);
  drawParticles(ctx, 'peron', world.state.time, world.state.seed);
  // The arriving train: a warm shape sliding in from the right.
  const trainX = Math.min(1280, 900 + world.state.time * 30);
  ctx.fillStyle = '#2e3a5c';
  rr(ctx, trainX - 420, 470, 420, 110, 14);
  ctx.fill();
  ctx.fillStyle = PALETTE.lampGlow;
  for (let i = 0; i < 4; i += 1) ctx.fillRect(trainX - 380 + i * 90, 490, 56, 40);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 13px ${FONT_UI}`;
  ctx.textAlign = 'center';
  ctx.fillText('KERETA TERAKHIR', trainX - 210, 560);
  ctx.fillStyle = 'rgba(20,12,32,0.72)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.amber;
  ctx.font = `bold 15px ${FONT_UI}`;
  ctx.fillText('KERETA TERAKHIR TIBA TEPAT WAKTU', 640, 150);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 56px ${FONT}`;
  ctx.fillText('Stasiun Senja Terselamatkan', 640, 215);
  ctx.font = `18px ${FONT}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText('Sinyal menyala, tiket emas di tangan, peluit berbunyi —', 640, 258);
  ctx.fillText('dan Stasiun Senja tidak akan pernah sepi lagi.', 640, 286);
  const rows = [
    ['Tujuan utama (10 × 100)', v.core],
    ['Tugas sampingan', v.side],
    ['Bacaan lama', v.lore],
    ['Bonus waktu', v.bonus],
  ];
  ctx.font = `17px ${FONT_UI}`;
  let y = 340;
  for (const [label, value] of rows) {
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'left';
    ctx.fillText(label, 470, y);
    ctx.textAlign = 'right';
    ctx.fillText(String(value), 810, y);
    y += 32;
  }
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.beginPath();
  ctx.moveTo(470, y - 8);
  ctx.lineTo(810, y - 8);
  ctx.stroke();
  ctx.fillStyle = PALETTE.amber;
  ctx.font = `bold 24px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('Skor akhir', 470, y + 26);
  ctx.textAlign = 'right';
  ctx.fillText(String(v.total), 810, y + 26);
  button(ctx, 510, 520, 260, 48, 'Main Lagi', ui.hoverButton === 'restart', `bold 16px ${FONT_UI}`);
  button(ctx, 510, 580, 260, 44, 'Ke Layar Judul', ui.hoverButton === 'title', `16px ${FONT_UI}`);
}

/** Draw the whole frame. `ui` carries transient interface state from main.js. */
export function drawGame(ctx, world, ui) {
  const s = world.state;
  const t = s.time;
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  if (s.screen === SCREEN_TITLE) { drawTitle(ctx, world, ui, ui.best || 0); return; }
  if (s.screen === SCREEN_HOWTO) { drawHowto(ctx, ui); return; }
  drawBackground(ctx, s.scene, s, t);
  drawParticles(ctx, s.scene, t, s.seed);
  if (s.screen === SCREEN_VICTORY) { drawVictory(ctx, world, ui); return; }
  drawHotspotMarks(ctx, world, ui.hover);
  drawCharacters(ctx, world, t);
  if (s.screen === SCREEN_PLAY) {
    drawTopBar(ctx, world, ui);
    drawNavBar(ctx, world, ui);
    drawInventory(ctx, world, ui);
    if (ui.showObjectives) drawObjectivesPanel(ctx, world);
    drawToast(ctx, world);
    drawDialogue(ctx, world);
    drawLore(ctx, world);
  }
  if (s.screen === SCREEN_PAUSE) drawPause(ctx, world, ui);
}

/**
 * What a click at logical (x, y) does in the UI layer. Returns an action string, or
 * null when the click belongs to the playfield (walk / hotspot) or the inventory.
 */
export function uiActionAt(x, y, world, ui) {
  const s = world.state;
  if (s.screen === SCREEN_TITLE) {
    if (inRect(x, y, { x: 510, y: 350, w: 260, h: 52 })) return 'start';
    if (inRect(x, y, { x: 510, y: 414, w: 260, h: 44 })) return 'howto';
    if (ui.hasSave && inRect(x, y, { x: 510, y: 470, w: 260, h: 44 })) return 'continue';
    return null;
  }
  if (s.screen === SCREEN_HOWTO) {
    if (inRect(x, y, { x: 540, y: 480, w: 200, h: 48 })) return 'back';
    return null;
  }
  if (s.screen === SCREEN_VICTORY) {
    if (inRect(x, y, { x: 510, y: 520, w: 260, h: 48 })) return 'restart';
    if (inRect(x, y, { x: 510, y: 580, w: 260, h: 44 })) return 'title';
    return null;
  }
  if (s.screen === SCREEN_PAUSE) {
    if (inRect(x, y, { x: 510, y: 320, w: 260, h: 48 })) return 'resume';
    if (inRect(x, y, { x: 510, y: 380, w: 260, h: 48 })) return 'restart';
    if (inRect(x, y, { x: 510, y: 440, w: 260, h: 48 })) return 'title';
    return null;
  }
  if (s.screen !== SCREEN_PLAY) return null;
  if (s.lore) return 'close-lore';
  if (s.dialogue) return 'advance-dialogue';
  // Top bar buttons.
  if (inRect(x, y, { x: 920, y: 7, w: 108, h: 30 })) return 'hint';
  if (inRect(x, y, { x: 1032, y: 7, w: 104, h: 30 })) return 'objectives';
  if (inRect(x, y, { x: 1140, y: 7, w: 132, h: 30 })) return 'mute';
  // Scene navigator.
  if (y >= NAV_BAR.y && y <= NAV_BAR.y + NAV_BAR.h) {
    const w = 118;
    const gap = 10;
    const total = SCENES.length * w + (SCENES.length - 1) * gap;
    let bx = (FIELD.width - total) / 2;
    for (const scene of SCENES) {
      if (x >= bx && x <= bx + w) return `nav:${scene.id}`;
      bx += w + gap;
    }
    return null;
  }
  // Inventory slots.
  if (y >= INV_STRIP.y + 26 && y <= INV_STRIP.y + 78) {
    const slots = Math.max(s.inventory.length, 1);
    const total = slots * INV_SLOT + (slots - 1) * INV_GAP;
    let bx = (FIELD.width - total) / 2;
    for (const id of s.inventory) {
      if (x >= bx && x <= bx + INV_SLOT) return `inv:${id}`;
      bx += INV_SLOT + INV_GAP;
    }
  }
  return null;
}

/** The hotspot under the pointer, for the cursor and the hover label. */
export function hoverAt(x, y, world) {
  if (world.state.screen !== SCREEN_PLAY || world.state.dialogue || world.state.lore) return null;
  const hotspots = visibleHotspots(world.state.scene, world.state);
  for (const h of hotspots) {
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}
