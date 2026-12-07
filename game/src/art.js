// Every picture in the game, drawn in code: the dusk sky, the six scenes, the four people
// and the cat, and the inventory icons. No image files, no network — the renderer calls
// these functions with the canvas context. Characters are drawn to read by silhouette:
// Wiryo's peaked cap and moustache, Lestari's bun and kebaya sash, Kirana's small frame
// and red ribbon, Dimas's teal jacket and satchel.
import { FIELD, PALETTE } from './config.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function glow(ctx, x, y, radius, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.globalAlpha = 1;
}

/** The dusk sky: violet above, orange at the horizon, a low sun and slow clouds. */
export function drawSky(ctx, t, sunX, sunY) {
  const g = ctx.createLinearGradient(0, 0, 0, 560);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(0.85, PALETTE.skyLow);
  g.addColorStop(1, PALETTE.sunGlow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, 560);
  // Early stars in the violet band.
  ctx.fillStyle = 'rgba(245,238,221,0.8)';
  for (let i = 0; i < 26; i += 1) {
    const sx = (i * 197 + 40) % 1280;
    const sy = (i * 89 + 20) % 180;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.7 + i));
    ctx.globalAlpha = 0.25 + 0.45 * tw;
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;
  // The low sun and its glow.
  glow(ctx, sunX, sunY, 190, PALETTE.sunGlow, 0.55);
  glow(ctx, sunX, sunY, 90, PALETTE.sunCore, 0.8);
  ctx.fillStyle = PALETTE.sunCore;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 46, 0, Math.PI * 2);
  ctx.fill();
  // Slow clouds.
  ctx.fillStyle = PALETTE.cloud;
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 340 + t * (6 + i * 2)) % 1500) - 110;
    const cy = 90 + i * 46;
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 120, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 70, cy + 8, 80, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Distant hills.
  ctx.fillStyle = PALETTE.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.quadraticCurveTo(300, 430, 640, 505);
  ctx.quadraticCurveTo(980, 570, 1280, 470);
  ctx.lineTo(1280, 560);
  ctx.lineTo(0, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, 540);
  ctx.quadraticCurveTo(420, 490, 860, 535);
  ctx.quadraticCurveTo(1100, 555, 1280, 520);
  ctx.lineTo(1280, 560);
  ctx.lineTo(0, 560);
  ctx.closePath();
  ctx.fill();
}

/** The platform floor and its edge line. */
function drawPlatform(ctx) {
  ctx.fillStyle = PALETTE.platform;
  ctx.fillRect(0, 560, FIELD.width, 160);
  ctx.fillStyle = PALETTE.platformEdge;
  ctx.fillRect(0, 560, FIELD.width, 10);
  ctx.fillStyle = 'rgba(20,12,32,0.25)';
  for (let x = 40; x < FIELD.width; x += 120) ctx.fillRect(x, 600, 70, 4);
  // Rails converging toward the sunset, bottom right.
  ctx.strokeStyle = '#2c2140';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(700, 720);
  ctx.lineTo(880, 560);
  ctx.moveTo(830, 720);
  ctx.lineTo(940, 560);
  ctx.stroke();
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 5;
  for (let i = 0; i < 6; i += 1) {
    const y = 585 + i * 22;
    ctx.beginPath();
    ctx.moveTo(860 - i * 14, y);
    ctx.lineTo(960 - i * 10, y);
    ctx.stroke();
  }
}

function drawLampPost(ctx, x, y, lit) {
  ctx.fillStyle = '#1d1428';
  ctx.fillRect(x - 4, y - 150, 8, 150);
  ctx.beginPath();
  ctx.arc(x, y - 150, 8, 0, Math.PI * 2);
  ctx.fill();
  if (lit) glow(ctx, x, y - 152, 90, PALETTE.lampGlow, 0.5);
  ctx.fillStyle = lit ? PALETTE.lampGlow : '#3a2a55';
  ctx.beginPath();
  ctx.arc(x, y - 152, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d1428';
  ctx.beginPath();
  ctx.moveTo(x - 18, y - 168);
  ctx.lineTo(x + 18, y - 168);
  ctx.lineTo(x + 10, y - 182);
  ctx.lineTo(x - 10, y - 182);
  ctx.closePath();
  ctx.fill();
}

function drawBench(ctx, x, y) {
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x, y, 190, 12);
  ctx.fillRect(x, y - 46, 190, 12);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(x + 6, y - 40, 178, 8);
  ctx.fillRect(x + 6, y + 4, 178, 8);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x + 10, y + 12, 10, 46);
  ctx.fillRect(x + 170, y + 12, 10, 46);
}

function drawBoard(ctx, x, y) {
  ctx.fillStyle = PALETTE.woodDark;
  rr(ctx, x, y, 200, 110, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  rr(ctx, x + 8, y + 8, 184, 94, 6);
  ctx.fill();
  ctx.fillStyle = '#2c2140';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('JADWAL KERETA', x + 100, y + 30);
  ctx.font = '13px Georgia, serif';
  ctx.fillText('Terakhir 23.40 — Yogyakarta', x + 100, y + 54);
  ctx.fillText('Berhenti bila sinyal menyala', x + 100, y + 76);
}

function drawCart(ctx, x, y) {
  ctx.fillStyle = PALETTE.wood;
  rr(ctx, x, y, 130, 60, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.red;
  ctx.fillRect(x, y - 14, 130, 14);
  ctx.fillStyle = '#1d1428';
  ctx.beginPath();
  ctx.arc(x + 26, y + 72, 14, 0, Math.PI * 2);
  ctx.arc(x + 104, y + 72, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.amber;
  ctx.beginPath();
  ctx.arc(x + 40, y - 26, 10, 0, Math.PI * 2);
  ctx.arc(x + 90, y - 26, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('TEH MELATI', x + 65, y + 34);
}

/** A warm interior room: wall, floor, a dusk window and a hanging lamp. */
function drawRoom(ctx, t, windowX, lampX) {
  ctx.fillStyle = '#3a2a4a';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = '#5a4030';
  ctx.fillRect(0, 0, FIELD.width, 470);
  ctx.fillStyle = '#6b4a38';
  for (let x = 0; x < FIELD.width; x += 160) ctx.fillRect(x, 0, 4, 470);
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(0, 560, FIELD.width, 160);
  ctx.fillStyle = '#3a2818';
  ctx.fillRect(0, 560, FIELD.width, 8);
  // Window with the dusk outside.
  ctx.fillStyle = PALETTE.woodDark;
  rr(ctx, windowX - 110, 90, 220, 180, 10);
  ctx.fill();
  const g = ctx.createLinearGradient(0, 100, 0, 260);
  g.addColorStop(0, PALETTE.skyMid);
  g.addColorStop(1, PALETTE.sunGlow);
  ctx.fillStyle = g;
  ctx.fillRect(windowX - 98, 102, 196, 156);
  ctx.fillStyle = PALETTE.sunCore;
  ctx.beginPath();
  ctx.arc(windowX + 40, 220, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(windowX - 6, 100, 12, 160);
  ctx.fillRect(windowX - 98, 176, 196, 10);
  // Hanging lamp — the room's warm focal point.
  glow(ctx, lampX, 150, 150, PALETTE.lampGlow, 0.45);
  ctx.strokeStyle = '#1d1428';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(lampX, 0);
  ctx.lineTo(lampX, 120);
  ctx.stroke();
  ctx.fillStyle = PALETTE.amber;
  ctx.beginPath();
  ctx.moveTo(lampX - 26, 150);
  ctx.lineTo(lampX + 26, 150);
  ctx.lineTo(lampX + 14, 118);
  ctx.lineTo(lampX - 14, 118);
  ctx.closePath();
  ctx.fill();
}

// ---- characters ------------------------------------------------------------
// Each draws a figure standing on the ground at (x, groundY). `phase` animates a walk.

export function drawDimas(ctx, x, y, phase, facing, walking) {
  const swing = walking ? Math.sin(phase) * 9 : 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  // Legs.
  ctx.strokeStyle = '#2c2140';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -52);
  ctx.lineTo(-4 + swing, 0);
  ctx.moveTo(6, -52);
  ctx.lineTo(6 - swing, 0);
  ctx.stroke();
  // Teal jacket body.
  ctx.fillStyle = PALETTE.teal;
  rr(ctx, -17, -96, 36, 48, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.tealDark;
  ctx.fillRect(-17, -58, 36, 8);
  // Satchel strap and bag.
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-14, -92);
  ctx.lineTo(14, -56);
  ctx.stroke();
  ctx.fillStyle = '#7a5230';
  rr(ctx, 8, -58, 20, 16, 4);
  ctx.fill();
  // Arms.
  ctx.strokeStyle = PALETTE.teal;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-14, -88);
  ctx.lineTo(-22, -58 + swing * 0.4);
  ctx.moveTo(16, -88);
  ctx.lineTo(24, -58 - swing * 0.4);
  ctx.stroke();
  // Head.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -110, 13, 0, Math.PI * 2);
  ctx.fill();
  // Hair.
  ctx.fillStyle = '#1d1428';
  ctx.beginPath();
  ctx.arc(0, -113, 13, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-13, -114, 26, 5);
  ctx.restore();
}

export function drawWiryo(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  const bob = Math.sin(t * 1.4) * 1.5;
  ctx.translate(0, bob);
  ctx.strokeStyle = '#232c48';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-5, -70);
  ctx.lineTo(-5, 0);
  ctx.moveTo(7, -70);
  ctx.lineTo(7, 0);
  ctx.stroke();
  // Navy uniform coat.
  ctx.fillStyle = PALETTE.navy;
  rr(ctx, -22, -128, 46, 62, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(-22, -96, 46, 5);
  ctx.beginPath();
  ctx.arc(0, -86, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -74, 4, 0, Math.PI * 2);
  ctx.fill();
  // Arms.
  ctx.strokeStyle = PALETTE.navy;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-20, -118);
  ctx.lineTo(-28, -80);
  ctx.moveTo(22, -118);
  ctx.lineTo(30, -80);
  ctx.stroke();
  // Head, moustache, peaked cap.
  ctx.fillStyle = '#d9a06a';
  ctx.beginPath();
  ctx.arc(0, -142, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath();
  ctx.ellipse(0, -134, 10, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.navy;
  ctx.beginPath();
  ctx.arc(0, -148, 14, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-16, -150, 32, 6);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(-16, -146, 32, 3);
  ctx.restore();
}

export function drawLestari(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  const bob = Math.sin(t * 1.2 + 1) * 1.5;
  ctx.translate(0, bob);
  // Maroon kebaya dress.
  ctx.fillStyle = '#7a2e35';
  ctx.beginPath();
  ctx.moveTo(-16, -120);
  ctx.quadraticCurveTo(-26, -60, -30, 0);
  ctx.lineTo(30, 0);
  ctx.quadraticCurveTo(26, -60, 16, -120);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(-16, -84, 32, 5);
  ctx.beginPath();
  ctx.moveTo(0, -84);
  ctx.lineTo(-8, -58);
  ctx.lineTo(8, -58);
  ctx.closePath();
  ctx.fill();
  // Arms.
  ctx.strokeStyle = '#7a2e35';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, -112);
  ctx.lineTo(-24, -78);
  ctx.moveTo(16, -112);
  ctx.lineTo(26, -78);
  ctx.stroke();
  // Head and bun.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -134, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d1428';
  ctx.beginPath();
  ctx.arc(0, -137, 13, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -150, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawKirana(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  const bob = Math.sin(t * 2.2) * 2;
  ctx.translate(0, bob);
  // Small yellow dress.
  ctx.fillStyle = '#e8b84a';
  ctx.beginPath();
  ctx.moveTo(-10, -72);
  ctx.quadraticCurveTo(-16, -36, -18, 0);
  ctx.lineTo(18, 0);
  ctx.quadraticCurveTo(16, -36, 10, -72);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.red;
  ctx.fillRect(-10, -52, 20, 4);
  // Legs.
  ctx.strokeStyle = '#f5e6c8';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-5, -34);
  ctx.lineTo(-5, 0);
  ctx.moveTo(6, -34);
  ctx.lineTo(6, 0);
  ctx.stroke();
  // Head and red ribbon.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -86, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c2140';
  ctx.beginPath();
  ctx.arc(0, -89, 12, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.red;
  ctx.beginPath();
  ctx.moveTo(0, -98);
  ctx.lineTo(-12, -108);
  ctx.lineTo(-8, -96);
  ctx.lineTo(0, -100);
  ctx.lineTo(8, -96);
  ctx.lineTo(12, -108);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawCat(ctx, x, y, t, sleeping) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#c96a3b';
  if (sleeping) {
    ctx.beginPath();
    ctx.ellipse(0, -12, 34, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-26, -18, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-34, -28);
    ctx.lineTo(-30, -38);
    ctx.lineTo(-25, -29);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(245,238,221,0.7)';
    ctx.font = '14px Georgia, serif';
    ctx.fillText('z', 18, -34 - Math.sin(t) * 3);
  } else {
    const tail = Math.sin(t * 2) * 6;
    ctx.beginPath();
    ctx.ellipse(0, -22, 30, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(26, -36, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(18, -46);
    ctx.lineTo(21, -56);
    ctx.lineTo(26, -46);
    ctx.moveTo(28, -46);
    ctx.lineTo(31, -56);
    ctx.lineTo(36, -46);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#c96a3b';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-28, -24);
    ctx.quadraticCurveTo(-44, -34, -40, -48 + tail);
    ctx.stroke();
    ctx.strokeStyle = '#2c2140';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-14, -10);
    ctx.lineTo(-14, 0);
    ctx.moveTo(-4, -10);
    ctx.lineTo(-4, 0);
    ctx.moveTo(10, -10);
    ctx.lineTo(10, 0);
    ctx.moveTo(20, -10);
    ctx.lineTo(20, 0);
    ctx.stroke();
  }
  ctx.restore();
}

// ---- scene backgrounds ------------------------------------------------------

export function drawBackground(ctx, sceneId, state, t) {
  const f = state.flags;
  switch (sceneId) {
    case 'peron': {
      drawSky(ctx, t, 880, 470);
      drawPlatform(ctx);
      // Station building, left.
      ctx.fillStyle = '#3a2a55';
      ctx.fillRect(0, 300, 220, 260);
      ctx.fillStyle = PALETTE.redDark;
      ctx.beginPath();
      ctx.moveTo(-10, 300);
      ctx.lineTo(110, 240);
      ctx.lineTo(230, 300);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.lampGlow;
      ctx.fillRect(60, 360, 60, 80);
      ctx.fillStyle = '#1d1428';
      ctx.fillRect(140, 420, 50, 140);
      ctx.fillStyle = PALETTE.cream;
      ctx.font = 'bold 20px Georgia, serif';
      ctx.textAlign = 'center';
      drawLampPost(ctx, 480, 560, true);
      drawLampPost(ctx, 1120, 560, true);
      drawBench(ctx, 250, 500);
      drawBoard(ctx, 560, 150);
      drawCart(ctx, 120, 470);
      // Stairs up to the tower and the path to the garden, drawn as stone steps.
      ctx.fillStyle = '#5b4a68';
      for (let i = 0; i < 3; i += 1) ctx.fillRect(60 + i * 8, 600 - i * 14, 120 - i * 16, 12);
      ctx.fillStyle = '#6b5a73';
      ctx.beginPath();
      ctx.moveTo(1120, 620);
      ctx.lineTo(1280, 620);
      ctx.lineTo(1280, 560);
      ctx.lineTo(1180, 560);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'tiket': {
      drawRoom(ctx, t, 240, 640);
      // Counter.
      ctx.fillStyle = PALETTE.wood;
      rr(ctx, 500, 460, 280, 110, 8);
      ctx.fill();
      ctx.fillStyle = PALETTE.woodLight;
      ctx.fillRect(500, 460, 280, 12);
      ctx.fillStyle = PALETTE.cream;
      ctx.font = 'bold 16px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('LOKET', 640, 500);
      if (!f.tookMatches) {
        ctx.fillStyle = PALETTE.red;
        rr(ctx, 700, 430, 46, 22, 4);
        ctx.fill();
      }
      // Desk with drawer.
      ctx.fillStyle = PALETTE.woodDark;
      rr(ctx, 160, 470, 170, 100, 8);
      ctx.fill();
      ctx.fillStyle = PALETTE.wood;
      ctx.fillRect(172, 486, 146, 34);
      ctx.fillStyle = PALETTE.gold;
      ctx.beginPath();
      ctx.arc(245, 503, 5, 0, Math.PI * 2);
      ctx.fill();
      // Safe.
      ctx.fillStyle = '#2a5553';
      rr(ctx, 950, 380, 150, 190, 10);
      ctx.fill();
      ctx.fillStyle = '#1d3a38';
      rr(ctx, 962, 392, 126, 166, 6);
      ctx.fill();
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(1025, 470, 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = PALETTE.gold;
      ctx.beginPath();
      ctx.arc(1025, 470, 6, 0, Math.PI * 2);
      ctx.fill();
      // Clock and map.
      ctx.fillStyle = PALETTE.cream;
      ctx.beginPath();
      ctx.arc(665, 165, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#2c2140';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(665, 165);
      ctx.lineTo(665, 135);
      ctx.moveTo(665, 165);
      ctx.lineTo(690, 175);
      ctx.stroke();
      ctx.fillStyle = PALETTE.paper;
      rr(ctx, 820, 150, 160, 110, 6);
      ctx.fill();
      ctx.strokeStyle = PALETTE.teal;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(830, 240);
      ctx.quadraticCurveTo(900, 180, 970, 200);
      ctx.stroke();
      ctx.fillStyle = PALETTE.red;
      ctx.beginPath();
      ctx.arc(970, 200, 6, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'tunggu': {
      drawRoom(ctx, t, 1040, 640);
      // Sofa with cushion.
      ctx.fillStyle = '#7a2e35';
      rr(ctx, 240, 480, 220, 90, 14);
      ctx.fill();
      ctx.fillStyle = '#5e2229';
      rr(ctx, 240, 450, 220, 50, 12);
      ctx.fill();
      ctx.fillStyle = PALETTE.cream;
      rr(ctx, 300, 500, 70, 40, 8);
      ctx.fill();
      // Table with newspaper.
      ctx.fillStyle = PALETTE.wood;
      rr(ctx, 420, 500, 170, 16, 6);
      ctx.fill();
      ctx.fillStyle = PALETTE.woodDark;
      ctx.fillRect(440, 516, 10, 60);
      ctx.fillRect(560, 516, 10, 60);
      if (!f.tookNewspaper) {
        ctx.fillStyle = '#e8dcc0';
        ctx.save();
        ctx.translate(505, 492);
        ctx.rotate(-0.08);
        ctx.fillRect(-45, -16, 90, 32);
        ctx.fillStyle = '#2c2140';
        ctx.fillRect(-38, -10, 76, 3);
        ctx.fillRect(-38, -2, 60, 2);
        ctx.fillRect(-38, 5, 70, 2);
        ctx.restore();
      }
      // Stove with kettle and steam.
      ctx.fillStyle = '#1d1428';
      rr(ctx, 170, 470, 90, 90, 8);
      ctx.fill();
      ctx.fillStyle = '#c9c9c9';
      ctx.beginPath();
      ctx.arc(215, 448, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(245,238,221,0.5)';
      for (let i = 0; i < 3; i += 1) {
        const sy = 430 - ((t * 22 + i * 18) % 54);
        ctx.beginPath();
        ctx.ellipse(215 + Math.sin(t + i) * 6, sy, 6, 10, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      // Radio.
      ctx.fillStyle = PALETTE.wood;
      rr(ctx, 1010, 450, 140, 80, 8);
      ctx.fill();
      ctx.fillStyle = PALETTE.amber;
      ctx.beginPath();
      ctx.arc(1045, 490, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2c2140';
      for (let i = 0; i < 4; i += 1) ctx.fillRect(1085 + i * 12, 480, 6, 20);
      // Suitcase.
      ctx.fillStyle = '#4a3220';
      rr(ctx, 620, 520, 120, 60, 8);
      ctx.fill();
      ctx.fillStyle = PALETTE.gold;
      ctx.fillRect(670, 520, 10, 60);
      ctx.fillRect(700, 520, 10, 60);
      break;
    }
    case 'gudang': {
      ctx.fillStyle = '#241a2e';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.fillStyle = '#4a3220';
      ctx.fillRect(0, 0, FIELD.width, 470);
      ctx.fillStyle = '#3a2818';
      for (let x = 0; x < FIELD.width; x += 140) ctx.fillRect(x, 0, 4, 470);
      ctx.fillStyle = '#2c1e12';
      ctx.fillRect(0, 560, FIELD.width, 160);
      // Hanging lantern — the focal glow.
      glow(ctx, 640, 150, 170, PALETTE.lampGlow, 0.5);
      ctx.strokeStyle = '#1d1428';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(640, 0);
      ctx.lineTo(640, 110);
      ctx.stroke();
      ctx.fillStyle = PALETTE.amber;
      rr(ctx, 622, 110, 36, 52, 8);
      ctx.fill();
      ctx.fillStyle = '#1d1428';
      ctx.fillRect(618, 104, 44, 8);
      // Door.
      ctx.fillStyle = f.shedOpen ? '#1d1428' : PALETTE.wood;
      rr(ctx, 560, 330, 160, 230, 8);
      ctx.fill();
      if (!f.shedOpen) {
        ctx.fillStyle = PALETTE.woodDark;
        ctx.fillRect(560, 330, 160, 12);
        ctx.fillStyle = PALETTE.gold;
        ctx.beginPath();
        ctx.arc(700, 450, 10, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = PALETTE.lampGlow;
        ctx.fillRect(580, 350, 120, 190);
      }
      // Shelves with the loot.
      ctx.fillStyle = PALETTE.woodDark;
      ctx.fillRect(200, 460, 200, 12);
      ctx.fillRect(880, 440, 200, 12);
      if (f.shedOpen && !f.tookOil) {
        ctx.fillStyle = PALETTE.teal;
        rr(ctx, 250, 410, 50, 50, 6);
        ctx.fill();
        ctx.fillStyle = PALETTE.tealDark;
        ctx.fillRect(292, 420, 26, 10);
      }
      if (f.shedOpen && !f.tookLens) {
        ctx.fillStyle = '#7fd4c9';
        ctx.beginPath();
        ctx.arc(950, 415, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = PALETTE.gold;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(950, 415, 30, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Toolbox and ladder.
      ctx.fillStyle = PALETTE.redDark;
      rr(ctx, 1050, 470, 120, 60, 6);
      ctx.fill();
      ctx.fillStyle = PALETTE.gold;
      ctx.fillRect(1090, 470, 40, 8);
      ctx.strokeStyle = PALETTE.woodLight;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(390, 560);
      ctx.lineTo(420, 380);
      ctx.moveTo(440, 560);
      ctx.lineTo(470, 380);
      ctx.stroke();
      ctx.lineWidth = 5;
      for (let i = 0; i < 4; i += 1) {
        ctx.beginPath();
        ctx.moveTo(398 + i * 6, 520 - i * 42);
        ctx.lineTo(448 + i * 6, 520 - i * 42);
        ctx.stroke();
      }
      break;
    }
    case 'sinyal': {
      ctx.fillStyle = '#2c2140';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.fillStyle = '#3a2a55';
      ctx.fillRect(0, 0, FIELD.width, 470);
      ctx.fillStyle = '#2c1e12';
      ctx.fillRect(0, 560, FIELD.width, 160);
      // Big window with the dusk and the rails.
      ctx.fillStyle = PALETTE.woodDark;
      rr(ctx, 1020, 160, 190, 160, 10);
      ctx.fill();
      const g = ctx.createLinearGradient(0, 170, 0, 310);
      g.addColorStop(0, PALETTE.skyMid);
      g.addColorStop(1, PALETTE.sunGlow);
      ctx.fillStyle = g;
      ctx.fillRect(1032, 172, 166, 136);
      ctx.fillStyle = PALETTE.sunCore;
      ctx.beginPath();
      ctx.arc(1150, 280, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#2c2140';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(1060, 308);
      ctx.lineTo(1130, 308);
      ctx.moveTo(1140, 308);
      ctx.lineTo(1180, 308);
      ctx.stroke();
      // The signal lamp housing — the focal point.
      if (f.signalLit) glow(ctx, 640, 280, 260, PALETTE.lampGlow, 0.85);
      ctx.fillStyle = '#1d1428';
      rr(ctx, 580, 220, 120, 180, 10);
      ctx.fill();
      ctx.fillStyle = f.signalLit ? PALETTE.lampGlow : '#3a2a55';
      ctx.beginPath();
      ctx.arc(640, 300, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(640, 300, 52, 0, Math.PI * 2);
      ctx.stroke();
      if (f.lampInstalled && !f.signalLit) {
        ctx.fillStyle = PALETTE.amber;
        ctx.beginPath();
        ctx.arc(640, 300, 30, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#1d1428';
      ctx.fillRect(620, 400, 40, 160);
      ctx.fillStyle = PALETTE.cream;
      ctx.font = 'bold 15px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(f.signalLit ? 'SINYAL MENYALA' : 'LAMPU SINYAL', 640, 200);
      // Lever and telescope.
      ctx.fillStyle = PALETTE.woodDark;
      rr(ctx, 890, 470, 140, 90, 8);
      ctx.fill();
      ctx.strokeStyle = '#c9c9c9';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(960, 470);
      ctx.lineTo(940, 400);
      ctx.stroke();
      ctx.fillStyle = PALETTE.red;
      ctx.beginPath();
      ctx.arc(938, 396, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(260, 480);
      ctx.lineTo(360, 440);
      ctx.stroke();
      ctx.fillStyle = PALETTE.woodDark;
      ctx.beginPath();
      ctx.moveTo(250, 470);
      ctx.lineTo(280, 470);
      ctx.lineTo(280, 560);
      ctx.lineTo(250, 560);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'taman': {
      drawSky(ctx, t, 640, 470);
      // Garden ground.
      ctx.fillStyle = '#3a4a2e';
      ctx.fillRect(0, 560, FIELD.width, 160);
      ctx.fillStyle = '#2c3a22';
      ctx.fillRect(0, 560, FIELD.width, 8);
      // Big trembesi tree.
      ctx.fillStyle = '#3a2818';
      ctx.beginPath();
      ctx.moveTo(180, 560);
      ctx.quadraticCurveTo(170, 420, 200, 300);
      ctx.quadraticCurveTo(220, 420, 230, 560);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#2e4a26';
      ctx.beginPath();
      ctx.arc(200, 280, 110, 0, Math.PI * 2);
      ctx.arc(120, 330, 70, 0, Math.PI * 2);
      ctx.arc(290, 330, 70, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3a5a2e';
      ctx.beginPath();
      ctx.arc(180, 250, 60, 0, Math.PI * 2);
      ctx.arc(250, 290, 50, 0, Math.PI * 2);
      ctx.fill();
      // Path and bench.
      ctx.fillStyle = '#6b5a73';
      ctx.beginPath();
      ctx.moveTo(0, 620);
      ctx.lineTo(1280, 620);
      ctx.lineTo(1280, 660);
      ctx.lineTo(0, 660);
      ctx.closePath();
      ctx.fill();
      drawBench(ctx, 250, 500);
      // Tracks bottom right.
      ctx.strokeStyle = '#2c2140';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(560, 720);
      ctx.lineTo(760, 560);
      ctx.moveTo(700, 720);
      ctx.lineTo(830, 560);
      ctx.stroke();
      // Mailbox.
      ctx.fillStyle = PALETTE.redDark;
      rr(ctx, 1080, 450, 90, 70, 10);
      ctx.fill();
      ctx.fillStyle = '#1d1428';
      ctx.fillRect(1115, 520, 12, 40);
      ctx.fillStyle = PALETTE.gold;
      ctx.beginPath();
      ctx.arc(1125, 485, 8, 0, Math.PI * 2);
      ctx.fill();
      drawLampPost(ctx, 480, 560, true);
      break;
    }
    default:
      drawSky(ctx, t, 640, 470);
      drawPlatform(ctx);
  }
}

// ---- inventory icons --------------------------------------------------------
// Each draws a small pictogram for an item id inside a square of the given size.

export function drawItemIcon(ctx, id, x, y, size) {
  const s = size;
  ctx.save();
  ctx.translate(x, y);
  switch (id) {
    case 'brassCoin':
      ctx.fillStyle = '#d9a441';
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.36, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#8a6a20';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#8a6a20';
      ctx.font = `bold ${Math.round(s * 0.4)}px Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('K', 0, 1);
      break;
    case 'warmTea':
      ctx.fillStyle = '#f5e6c8';
      rr(ctx, -s * 0.3, -s * 0.2, s * 0.6, s * 0.42, 4);
      ctx.fill();
      ctx.strokeStyle = '#c96a3b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(s * 0.32, 0, s * 0.14, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(245,238,221,0.8)';
      ctx.beginPath();
      ctx.moveTo(-s * 0.12, -s * 0.34);
      ctx.quadraticCurveTo(-s * 0.2, -s * 0.5, -s * 0.1, -s * 0.6);
      ctx.stroke();
      break;
    case 'driedFish':
      ctx.fillStyle = '#a67c52';
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.36, s * 0.14, 0, 0, Math.PI * 2);
      ctx.moveTo(s * 0.34, 0);
      ctx.lineTo(s * 0.52, -s * 0.16);
      ctx.lineTo(s * 0.52, s * 0.16);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#2c2140';
      ctx.beginPath();
      ctx.arc(-s * 0.22, -s * 0.03, s * 0.04, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'rustyKey':
      ctx.strokeStyle = '#8a7391';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(-s * 0.18, 0, s * 0.16, 0, Math.PI * 2);
      ctx.moveTo(-s * 0.02, 0);
      ctx.lineTo(s * 0.4, 0);
      ctx.moveTo(s * 0.26, 0);
      ctx.lineTo(s * 0.26, s * 0.14);
      ctx.moveTo(s * 0.38, 0);
      ctx.lineTo(s * 0.38, s * 0.14);
      ctx.stroke();
      break;
    case 'wick':
      ctx.strokeStyle = '#efe0bd';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-s * 0.3, s * 0.3);
      ctx.quadraticCurveTo(0, -s * 0.3, s * 0.3, -s * 0.3);
      ctx.stroke();
      break;
    case 'matches':
      ctx.fillStyle = '#c94f3d';
      rr(ctx, -s * 0.32, -s * 0.2, s * 0.64, s * 0.4, 3);
      ctx.fill();
      ctx.fillStyle = '#f5e6c8';
      ctx.fillRect(-s * 0.32, -s * 0.08, s * 0.64, s * 0.1);
      break;
    case 'oilCan':
      ctx.fillStyle = '#3f7d7a';
      rr(ctx, -s * 0.28, -s * 0.22, s * 0.56, s * 0.44, 4);
      ctx.fill();
      ctx.strokeStyle = '#2a5553';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(s * 0.28, -s * 0.1);
      ctx.lineTo(s * 0.45, -s * 0.3);
      ctx.stroke();
      break;
    case 'signalLens':
      ctx.fillStyle = 'rgba(127,212,201,0.85)';
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d9a441';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-s * 0.16, s * 0.12);
      ctx.lineTo(s * 0.08, -s * 0.14);
      ctx.stroke();
      break;
    case 'filledLamp':
    case 'completeLamp': {
      const lit = id === 'completeLamp';
      if (lit) glow(ctx, 0, 0, s * 0.5, PALETTE.lampGlow, 0.7);
      ctx.fillStyle = '#f2b544';
      rr(ctx, -s * 0.22, -s * 0.1, s * 0.44, s * 0.34, 5);
      ctx.fill();
      ctx.fillStyle = '#2c2140';
      ctx.fillRect(-s * 0.06, -s * 0.34, s * 0.12, s * 0.26);
      if (lit) {
        ctx.fillStyle = '#ffd98a';
        ctx.beginPath();
        ctx.arc(0, -s * 0.36, s * 0.1, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'goldenTicket':
      ctx.fillStyle = '#f6b352';
      ctx.save();
      ctx.rotate(-0.2);
      rr(ctx, -s * 0.4, -s * 0.18, s * 0.8, s * 0.36, 4);
      ctx.fill();
      ctx.fillStyle = '#8a6a20';
      ctx.fillRect(-s * 0.2, -s * 0.05, s * 0.4, s * 0.04);
      ctx.fillRect(-s * 0.2, s * 0.06, s * 0.28, s * 0.04);
      ctx.restore();
      break;
    case 'whistle':
      ctx.fillStyle = '#c9c9c9';
      ctx.beginPath();
      ctx.arc(-s * 0.12, 0, s * 0.2, 0, Math.PI * 2);
      ctx.fill();
      rr(ctx, s * 0.02, -s * 0.12, s * 0.34, s * 0.24, 3);
      ctx.fill();
      ctx.fillStyle = '#2c2140';
      ctx.beginPath();
      ctx.arc(-s * 0.12, 0, s * 0.07, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'paperCrane':
      ctx.fillStyle = '#f5e6c8';
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.3);
      ctx.lineTo(s * 0.34, s * 0.2);
      ctx.lineTo(-s * 0.34, s * 0.2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#c9b8a3';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.3);
      ctx.lineTo(0, s * 0.2);
      ctx.stroke();
      break;
    case 'pocketWatch':
      ctx.fillStyle = '#d9a441';
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.32, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f5e6c8';
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.24, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#2c2140';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -s * 0.16);
      ctx.moveTo(0, 0);
      ctx.lineTo(s * 0.12, 0);
      ctx.stroke();
      break;
    case 'oldTimetable':
      ctx.fillStyle = '#efe0bd';
      rr(ctx, -s * 0.28, -s * 0.34, s * 0.56, s * 0.68, 3);
      ctx.fill();
      ctx.fillStyle = '#2c2140';
      for (let i = 0; i < 4; i += 1) ctx.fillRect(-s * 0.2, -s * 0.22 + i * s * 0.14, s * 0.4 - i * s * 0.05, s * 0.04);
      break;
    case 'woodenTrain':
      ctx.fillStyle = '#7a5230';
      rr(ctx, -s * 0.4, -s * 0.08, s * 0.5, s * 0.3, 3);
      ctx.fill();
      ctx.fillStyle = '#a67c52';
      rr(ctx, s * 0.14, -s * 0.22, s * 0.26, s * 0.44, 3);
      ctx.fill();
      ctx.fillStyle = '#2c2140';
      ctx.beginPath();
      ctx.arc(-s * 0.22, s * 0.26, s * 0.08, 0, Math.PI * 2);
      ctx.arc(s * 0.02, s * 0.26, s * 0.08, 0, Math.PI * 2);
      ctx.arc(s * 0.28, s * 0.26, s * 0.08, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'newspaper':
      ctx.fillStyle = '#e8dcc0';
      ctx.save();
      ctx.rotate(-0.1);
      ctx.fillRect(-s * 0.3, -s * 0.34, s * 0.6, s * 0.68);
      ctx.fillStyle = '#2c2140';
      ctx.fillRect(-s * 0.22, -s * 0.26, s * 0.44, s * 0.06);
      ctx.fillRect(-s * 0.22, -s * 0.12, s * 0.44, s * 0.03);
      ctx.fillRect(-s * 0.22, -s * 0.04, s * 0.3, s * 0.03);
      ctx.fillRect(-s * 0.22, s * 0.05, s * 0.44, s * 0.03);
      ctx.restore();
      break;
    default:
      ctx.fillStyle = '#c9b8a3';
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.3, 0, Math.PI * 2);
      ctx.fill();
  }
  ctx.restore();
}
