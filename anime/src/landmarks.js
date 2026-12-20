import * as THREE from './vendor/three.module.js';
import { LIGHTHOUSE_POS } from './config.js';
import { getTerrainHeight } from './terrain.js';

// ============================================================================
// Procedural Offline Canvas Textures (Zero external assets, 100% crisp)
// ============================================================================

function finalizeTex(canvas, repeatX = 1, repeatY = 1) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.anisotropy = 4;
  return tex;
}

function makeSignTexture(title, subtitle, bg = '#1e4a84', fg = '#f8f9fa') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 192;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, c.width - 20, c.height - 20);
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 64px "PingFang TC", "Noto Sans TC", sans-serif';
  ctx.fillText(title, c.width / 2, 76);
  ctx.font = '500 32px "PingFang TC", "Noto Sans TC", sans-serif';
  ctx.fillStyle = '#cfe5ff';
  ctx.fillText(subtitle, c.width / 2, 136);
  return finalizeTex(c);
}

// Hualien Jing Si Hall: fine light-grey square granite stone cladding
function makeGraniteTileTexture(repX = 6, repY = 4) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#cfd3d5';
  ctx.fillRect(0, 0, 256, 256);
  const step = 32;
  for (let y = 0; y < 256; y += step) {
    for (let x = 0; x < 256; x += step) {
      const v = 200 + (((x * 17 + y * 31) % 15) - 7);
      ctx.fillStyle = `rgb(${v},${v + 2},${v + 3})`;
      ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
    }
  }
  ctx.strokeStyle = '#9ea4a8';
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= 256; i += step) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(256, i); ctx.stroke();
  }
  return finalizeTex(c, repX, repY);
}

// Hualien Jing Si Hall: warm champagne-bronze/grey ribbed copper roof tiles
function makeCopperRoofTexture(repX = 5, repY = 3) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#5a554c');
  grad.addColorStop(0.55, '#867d6c');
  grad.addColorStop(1, '#9e9581');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Vertical ribbed tile flutes
  for (let x = 0; x < 256; x += 12) {
    ctx.fillStyle = 'rgba(40,36,30,0.34)';
    ctx.fillRect(x, 0, 3, 256);
    ctx.fillStyle = 'rgba(235,224,196,0.22)';
    ctx.fillRect(x + 4, 0, 4, 256);
  }
  // Horizontal overlapping tile courses
  ctx.strokeStyle = 'rgba(42,38,32,0.32)';
  ctx.lineWidth = 1.5;
  for (let y = 0; y < 256; y += 16) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke();
  }
  return finalizeTex(c, repX, repY);
}

// Jing Si Abode: crisp snow-white glazed curved ceramic roof tiles
function makeWhiteRoofTileTexture(repX = 6, repY = 3) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f3f6f9';
  ctx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 14) {
    ctx.fillStyle = '#d3dce4';
    ctx.fillRect(x, 0, 3, 256);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + 4, 0, 5, 256);
  }
  ctx.strokeStyle = 'rgba(165,178,190,0.42)';
  ctx.lineWidth = 1.5;
  for (let y = 0; y < 256; y += 20) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke();
  }
  return finalizeTex(c, repX, repY);
}

// Traditional weathered grey ceramic roof tiles (Abode rear hall & cloisters)
function makeGreyRoofTileTexture(repX = 5, repY = 3) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#797d7e';
  ctx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 14) {
    ctx.fillStyle = '#53585b';
    ctx.fillRect(x, 0, 3, 256);
    ctx.fillStyle = '#919594';
    ctx.fillRect(x + 5, 0, 4, 256);
  }
  ctx.strokeStyle = 'rgba(42,46,50,0.36)';
  ctx.lineWidth = 1.5;
  for (let y = 0; y < 256; y += 18) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke();
  }
  return finalizeTex(c, repX, repY);
}

// Jing Si Abode: authentic pebble-dash washed-stone wall (洗石子)
function makeWashedStoneTexture(repX = 4, repY = 2) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#b9bab5';
  ctx.fillRect(0, 0, 256, 256);
  let s = 12345;
  const r = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
  for (let i = 0; i < 3200; i++) {
    const x = r() * 256;
    const y = r() * 256;
    const g = 148 + Math.floor(r() * 64);
    ctx.fillStyle = `rgb(${g},${g},${g - 3})`;
    ctx.fillRect(x, y, 2.2, 2.2);
  }
  return finalizeTex(c, repX, repY);
}

// Jing Si Abode: grey interlocking courtyard bricks
function makeCourtyardBrickTexture(repX = 10, repY = 10) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#9c9e9b';
  ctx.fillRect(0, 0, 256, 256);
  const bw = 32, bh = 16;
  for (let row = 0; row < 16; row++) {
    const off = (row % 2) * (bw / 2);
    for (let col = -1; col < 9; col++) {
      const shade = 152 + ((row * 7 + col * 13) % 18);
      ctx.fillStyle = `rgb(${shade},${shade + 1},${shade - 1})`;
      ctx.fillRect(col * bw + off + 1, row * bh + 1, bw - 2, bh - 2);
    }
  }
  return finalizeTex(c, repX, repY);
}

// Tzu Chi University: crisp white/off-white square mosaic facade tiles
function makeWhiteGridTileTexture(repX = 6, repY = 4) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f2f3ef';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#d7d9d4';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 256; i += 16) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(256, i); ctx.stroke();
  }
  return finalizeTex(c, repX, repY);
}

// Permeable grass-paver blocks (植草磚) for Tzu Chi University & Qixingtan Seawall
function makePaverGrassTexture(repX = 10, repY = 8) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#5f8b3c';
  ctx.fillRect(0, 0, 256, 256);
  const bw = 32, bh = 24;
  for (let r = 0; r < 11; r++) {
    const ox = (r % 2) * 16;
    for (let col = -1; col < 9; col++) {
      const v = 114 + ((r * 11 + col * 19) % 22);
      ctx.fillStyle = `rgb(${v},${v + 3},${v + 1})`;
      ctx.fillRect(col * bw + ox + 3, r * bh + 3, bw - 6, bh - 6);
    }
  }
  return finalizeTex(c, repX, repY);
}

// Jing Si Hall: gold-lettered stone plaque 「靜 思 堂」
function makeJingSiHallPlaqueTex() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 144;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#dfe2e3';
  ctx.fillRect(0, 0, 512, 144);
  ctx.strokeStyle = '#b4b9bc';
  ctx.lineWidth = 3;
  for (let x = 0; x <= 512; x += 32) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 144); ctx.stroke();
  }
  for (let y = 0; y <= 144; y += 36) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 82px "Songti TC", "Noto Serif TC", "PingFang TC", serif';
  ctx.fillStyle = 'rgba(70, 44, 10, 0.58)';
  ctx.fillText('靜   思   堂', 260, 80);
  ctx.fillStyle = '#c98d24';
  ctx.fillText('靜   思   堂', 256, 75);
  return finalizeTex(c);
}

// Jing Si Abode: gable pediment with 卍 and right-to-left 「舍 精 思 靜」
function makeAbodeGableTex() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 240;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#c2c3be';
  ctx.fillRect(0, 0, 512, 240);
  for (let i = 0; i < 900; i++) {
    const x = (i * 73) % 512;
    const y = (i * 41) % 240;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(90,90,85,0.16)' : 'rgba(245,245,240,0.16)';
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.fillStyle = '#202526';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 48px "PingFang TC", sans-serif';
  ctx.fillText('卍', 256, 56);
  ctx.font = 'bold 58px "Kaiti TC", "STKaiti", "Noto Serif TC", serif';
  ctx.fillText('舍  精  思  靜', 256, 134);
  return finalizeTex(c);
}

// Tzu Chi University: main pure-white lintel fascia 「佛教慈濟大學」
function makeUnivLintelTex() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 192;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f3f4f0';
  ctx.fillRect(0, 0, 1024, 192);
  ctx.strokeStyle = '#dcddd8';
  ctx.lineWidth = 1.5;
  for (let x = 0; x <= 1024; x += 24) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 192); ctx.stroke();
  }
  for (let y = 0; y <= 192; y += 24) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1024, y); ctx.stroke();
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 84px "Kaiti TC", "STKaiti", "Songti TC", "PingFang TC", serif';
  ctx.fillStyle = 'rgba(40,44,46,0.28)';
  ctx.fillText('佛  教  慈  濟  大  學', 516, 102);
  ctx.fillStyle = '#4c5256';
  ctx.fillText('佛  教  慈  濟  大  學', 512, 98);
  return finalizeTex(c);
}

// Tzu Chi University: right emblem wall (silver-grey Lotus emblem + BUDDHIST TZU CHI UNIVERSITY)
function makeUnivEmblemWallTex() {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f3f4f0';
  ctx.fillRect(0, 0, 768, 512);
  ctx.strokeStyle = '#dcddd8';
  ctx.lineWidth = 1.5;
  for (let x = 0; x <= 768; x += 20) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke();
  }
  for (let y = 0; y <= 512; y += 20) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(768, y); ctx.stroke();
  }

  // Sculpted silver-grey Tzu Chi Lotus-Boat Emblem
  const cx = 384, cy = 186;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.28)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetX = 4;
  ctx.shadowOffsetY = 5;

  // Sweeping outer lotus petals (left & right curving upward like a compassionate boat)
  const petalColors = ['#7c8286', '#959b9f', '#6b7175'];
  for (let side of [-1, 1]) {
    for (let p = 0; p < 4; p++) {
      ctx.beginPath();
      ctx.fillStyle = petalColors[p % petalColors.length];
      const ang = side * (0.28 + p * 0.25);
      const rOuter = 112 - p * 8;
      const tipX = cx + Math.sin(ang) * rOuter * 1.18;
      const tipY = cy + 36 - Math.cos(ang) * rOuter * 0.92;
      ctx.moveTo(cx + side * (12 + p * 8), cy + 52 - p * 6);
      ctx.quadraticCurveTo(cx + side * (58 + p * 18), cy + 30 - p * 14, tipX, tipY);
      ctx.quadraticCurveTo(cx + side * (36 + p * 14), cy + 62 - p * 8, cx, cy + 60);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Inner emblem ring & stylized Tzu Chi character core
  ctx.strokeStyle = '#6c7276';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy - 6, 48, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#757b80';
  ctx.beginPath();
  ctx.moveTo(cx, cy - 42);
  ctx.lineTo(cx - 24, cy + 20);
  ctx.lineTo(cx - 10, cy + 20);
  ctx.lineTo(cx, cy - 12);
  ctx.lineTo(cx + 10, cy + 20);
  ctx.lineTo(cx + 24, cy + 20);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy + 16, 12, Math.PI, 0, false);
  ctx.fill();
  ctx.restore();

  // Embossed English university title raised clearly above the forecourt shrubs
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 34px "Helvetica Neue", "Arial", sans-serif';
  ctx.fillStyle = 'rgba(0,0,0,0.24)';
  ctx.fillText('BUDDHIST   TZU CHI   UNIVERSITY', cx + 2, 294);
  ctx.fillStyle = '#474c50';
  ctx.fillText('BUDDHIST   TZU CHI   UNIVERSITY', cx, 292);
  return finalizeTex(c);
}

// Modern horizontal ribbon window texture with crisp white aluminum mullions (Tzu Chi University)
function makeModernWindowTex(repX = 4) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 64);
  grad.addColorStop(0, '#1e2c36');
  grad.addColorStop(0.55, '#334c5e');
  grad.addColorStop(1, '#476578');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 64);
  // Crisp white/silver frame mullions
  ctx.fillStyle = '#dfe4e6';
  ctx.fillRect(0, 0, 256, 4);
  ctx.fillRect(0, 60, 256, 4);
  ctx.fillRect(0, 26, 256, 3);
  for (let x = 0; x < 256; x += 64) {
    ctx.fillRect(x, 0, 5, 64);
    ctx.fillRect(x + 31, 0, 2, 64);
  }
  return finalizeTex(c, repX, 1);
}

// Tzu Chi University: vertical wing name 「和敬樓」
function makeHeJingSignTex() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 384;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f2f3ef';
  ctx.fillRect(0, 0, 128, 384);
  ctx.fillStyle = '#383d40';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 68px "Kaiti TC", "STKaiti", "Songti TC", serif';
  ctx.fillText('和', 64, 84);
  ctx.fillText('敬', 64, 192);
  ctx.fillText('樓', 64, 300);
  return finalizeTex(c);
}

// Three rooftop flags for Tzu Chi University
function makeFlagTexture(type) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 160;
  const ctx = c.getContext('2d');
  if (type === 'school') {
    ctx.fillStyle = '#f8faf8';
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = '#2d7a4f';
    ctx.beginPath();
    ctx.ellipse(128, 86, 48, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f8faf8';
    ctx.beginPath();
    ctx.arc(128, 76, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2d7a4f';
    ctx.beginPath();
    ctx.arc(128, 76, 9, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === 'roc') {
    ctx.fillStyle = '#d42c2a';
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = '#14387d';
    ctx.fillRect(0, 0, 124, 80);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(62, 40, 18, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // 5-color Buddhist flag (blue, yellow, red, white, orange + combined stripe)
    const cols = ['#1658a6', '#f2c82c', '#d13328', '#f7f8fa', '#eb7b22'];
    const sw = 256 / 6;
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = cols[i];
      ctx.fillRect(i * sw, 0, sw + 1, 160);
    }
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = cols[i];
      ctx.fillRect(5 * sw, i * 32, sw + 1, 33);
    }
  }
  return finalizeTex(c);
}

// Qingshui Cliffs white veined marble slab 「清水斷崖 · 太魯閣國家公園」
function makeQingshuiMarbleTex() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#e4e7ea';
  ctx.fillRect(0, 0, 512, 320);

  // Smoky organic grey Hualien marble veins
  ctx.strokeStyle = 'rgba(110, 120, 130, 0.34)';
  for (let v = 0; v < 14; v++) {
    ctx.lineWidth = 1.5 + (v % 4) * 1.8;
    ctx.beginPath();
    let vx = (v * 47) % 512;
    let vy = 0;
    ctx.moveTo(vx, vy);
    for (let s = 1; s <= 6; s++) {
      vx += Math.sin(v * 2.1 + s * 1.3) * 44;
      vy = (s / 6) * 320;
      ctx.lineTo(vx, vy);
    }
    ctx.stroke();
  }

  ctx.fillStyle = '#181c20';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 78px "Kaiti TC", "STKaiti", "Songti TC", serif';
  ctx.fillText('清  水  斷  崖', 252, 118);

  ctx.textAlign = 'right';
  ctx.font = 'bold 38px "Kaiti TC", "STKaiti", "Songti TC", serif';
  ctx.fillText('太魯閣國家公園', 462, 244);
  return finalizeTex(c);
}

// Qixingtan Seawall iconic white marble boulder 「七星潭海堤」 (transparent boulder-shaped mask!)
function makeQixingtanSteleTex() {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 420;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 640, 420);

  // Organic boulder-shaped clip path so inscription blends seamlessly with ZERO rectangular card edge!
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(46, 372);
  ctx.quadraticCurveTo(32, 230, 128, 86);
  ctx.quadraticCurveTo(280, 18, 468, 62);
  ctx.quadraticCurveTo(596, 130, 606, 366);
  ctx.quadraticCurveTo(326, 408, 46, 372);
  ctx.closePath();
  ctx.clip();

  // Bright raw white Hualien marble surface with subtle mineral grain
  const bg = ctx.createLinearGradient(0, 0, 640, 420);
  bg.addColorStop(0, '#eef1f2');
  bg.addColorStop(0.5, '#e3e7e9');
  bg.addColorStop(1, '#d2d7da');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 640, 420);

  let s = 7742;
  const r = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.28)' : 'rgba(120,128,136,0.16)';
    ctx.fillRect(r() * 640, r() * 420, 4 + r() * 14, 2 + r() * 6);
  }
  ctx.strokeStyle = 'rgba(130,138,146,0.25)';
  for (let v = 0; v < 8; v++) {
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(r() * 640, 0);
    ctx.quadraticCurveTo(r() * 640, 210, r() * 640, 420);
    ctx.stroke();
  }

  // Iconic dark forest-green calligraphic 「七星潭海堤」
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 84px "Kaiti TC", "STKaiti", "Songti TC", serif';
  ctx.fillStyle = 'rgba(0,0,0,0.20)';
  ctx.fillText('七星潭海堤', 330, 178);
  ctx.fillStyle = '#124926';
  ctx.fillText('七星潭海堤', 326, 174);

  // Water Resources Agency circular wave-drop emblem (bottom-left)
  const ex = 166, ey = 294, er = 40;
  ctx.save();
  ctx.beginPath();
  ctx.arc(ex, ey, er, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.clip();
  ctx.fillStyle = '#0d5ca8';
  ctx.fillRect(ex - er, ey - er, er * 2, er * 1.15);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(ex, ey - 28);
  ctx.bezierCurveTo(ex + 16, ey - 8, ex + 14, ey + 6, ex, ey + 6);
  ctx.bezierCurveTo(ex - 14, ey + 6, ex - 16, ey - 8, ex, ey - 28);
  ctx.fill();
  ctx.strokeStyle = '#104e2a';
  ctx.lineWidth = 6;
  for (let w = 0; w < 3; w++) {
    const wy = ey + 13 + w * 10;
    ctx.beginPath();
    ctx.moveTo(ex - er, wy);
    ctx.quadraticCurveTo(ex - 14, wy - 7, ex, wy);
    ctx.quadraticCurveTo(ex + 14, wy + 7, ex + er, wy);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = '#0d5ca8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(ex, ey, er, 0, Math.PI * 2);
  ctx.stroke();

  // Crimson-red agency credit text
  ctx.fillStyle = '#8b1f1b';
  ctx.textAlign = 'left';
  ctx.font = 'bold 32px "Kaiti TC", "STKaiti", "Songti TC", serif';
  ctx.fillText('經濟部', 224, 276);
  ctx.fillText('水利署', 224, 314);
  ctx.font = 'bold 40px "Kaiti TC", "STKaiti", "Songti TC", serif';
  ctx.fillText('第九河川局', 340, 296);

  ctx.restore();
  return finalizeTex(c);
}

// ============================================================================
// Reusable Architectural & Natural 3D Geometry Builders
// ============================================================================

// True concave parabolic swept roof (反宇起翹) with smooth upturned corner eaves!
// Span runs along local X (-halfSpan..+halfSpan), ridge runs along local Z (-depth/2..+depth/2).
function createConcaveRoof(spanX, depthZ, ridgeY, roofMat, trimMat, opts = {}) {
  const {
    eaveKick = 0.55,
    cornerFlare = 0.65,
    power = 2.05,
    thickness = 0.34,
    addFinials = false,
    finialMat = trimMat
  } = opts;

  const g = new THREE.Group();
  const halfX = spanX * 0.5;
  const halfZ = depthZ * 0.5;
  const segX = 18;
  const segZ = 10;

  function roofY(nx, nz) {
    // nx in [-1, 1], nz in [-1, 1]
    const ax = Math.abs(nx);
    const az = Math.abs(nz);
    const baseSlope = ridgeY * Math.pow(1 - ax, power);
    const kick = eaveKick * Math.pow(ax, 3.2);
    const corner = cornerFlare * Math.pow(ax, 2.2) * Math.pow(az, 2.6);
    const ridgeFlare = cornerFlare * 0.38 * (1 - ax) * Math.pow(az, 3.0);
    return baseSlope + kick + corner + ridgeFlare;
  }

  // Build top & bottom curved roof shell with clean UVs along the roof tiles
  const positions = [];
  const uvs = [];
  const indices = [];

  const rowVerts = segX + 1;
  // Top surface
  for (let iz = 0; iz <= segZ; iz++) {
    const vz = iz / segZ;
    const nz = vz * 2 - 1;
    const z = nz * halfZ;
    for (let ix = 0; ix <= segX; ix++) {
      const ux = ix / segX;
      const nx = ux * 2 - 1;
      const x = nx * halfX;
      positions.push(x, roofY(nx, nz), z);
      uvs.push(vz * 2.0, Math.abs(nx) * 1.4);
    }
  }
  const topCount = (segZ + 1) * rowVerts;
  // Underside soffit surface
  for (let iz = 0; iz <= segZ; iz++) {
    const vz = iz / segZ;
    const nz = vz * 2 - 1;
    const z = nz * halfZ;
    for (let ix = 0; ix <= segX; ix++) {
      const ux = ix / segX;
      const nx = ux * 2 - 1;
      const x = nx * halfX;
      positions.push(x, roofY(nx, nz) - thickness, z);
      uvs.push(vz * 2.0, Math.abs(nx) * 1.4);
    }
  }

  for (let iz = 0; iz < segZ; iz++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iz * rowVerts + ix;
      const b = a + 1;
      const c = a + rowVerts;
      const d = c + 1;
      // Top (+Y normal)
      indices.push(a, c, b, b, c, d);
      // Bottom (-Y normal)
      const a2 = topCount + a, b2 = topCount + b, c2 = topCount + c, d2 = topCount + d;
      indices.push(a2, b2, c2, b2, d2, c2);
    }
  }

  // Stitch front & back gable edges + left & right eave fascia walls
  for (let ix = 0; ix < segX; ix++) {
    // Back edge (iz = 0)
    const t0 = ix, t1 = ix + 1;
    const b0 = topCount + t0, b1 = topCount + t1;
    indices.push(t0, t1, b0, t1, b1, b0);
    // Front edge (iz = segZ)
    const ft0 = segZ * rowVerts + ix, ft1 = ft0 + 1;
    const fb0 = topCount + ft0, fb1 = topCount + ft1;
    indices.push(ft0, fb0, ft1, ft1, fb0, fb1);
  }
  for (let iz = 0; iz < segZ; iz++) {
    // Left eave (ix = 0)
    const l0 = iz * rowVerts, l1 = (iz + 1) * rowVerts;
    indices.push(l0, topCount + l0, l1, l1, topCount + l0, topCount + l1);
    // Right eave (ix = segX)
    const r0 = iz * rowVerts + segX, r1 = (iz + 1) * rowVerts + segX;
    indices.push(r0, r1, topCount + r0, r1, topCount + r1, topCount + r0);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const roofMesh = new THREE.Mesh(geo, roofMat);
  roofMesh.castShadow = true;
  roofMesh.receiveShadow = true;
  g.add(roofMesh);

  // Curved ridge beam along Z
  const ridgePts = [];
  for (let iz = 0; iz <= segZ; iz++) {
    const nz = (iz / segZ) * 2 - 1;
    ridgePts.push(new THREE.Vector3(0, roofY(0, nz) + 0.14, nz * halfZ));
  }
  const ridgeCurve = new THREE.CatmullRomCurve3(ridgePts);
  const ridgeMesh = new THREE.Mesh(new THREE.TubeGeometry(ridgeCurve, 16, 0.24, 6, false), trimMat);
  ridgeMesh.castShadow = true;
  g.add(ridgeMesh);

  // Carved sweeping vergeboard trim on front & back gable edges
  for (const endSign of [-1, 1]) {
    const edgePts = [];
    for (let ix = 0; ix <= segX; ix++) {
      const nx = (ix / segX) * 2 - 1;
      edgePts.push(new THREE.Vector3(nx * halfX, roofY(nx, endSign) + 0.06, endSign * (halfZ + 0.06)));
    }
    const edgeCurve = new THREE.CatmullRomCurve3(edgePts);
    const edgeTrim = new THREE.Mesh(new THREE.TubeGeometry(edgeCurve, 22, 0.24, 6, false), trimMat);
    edgeTrim.castShadow = true;
    g.add(edgeTrim);

    // Optional iconic Jing Si Hall patina Three-Orb Finial (三圓寶頂) at gable apex!
    if (addFinials) {
      const finial = createThreeOrbFinial(finialMat);
      finial.position.set(0, roofY(0, endSign) + 0.35, endSign * (halfZ + 0.08));
      g.add(finial);
    }
  }

  // Sweeping eave fascia rails along left & right edges
  for (const sideSign of [-1, 1]) {
    const eavePts = [];
    for (let iz = 0; iz <= segZ; iz++) {
      const nz = (iz / segZ) * 2 - 1;
      eavePts.push(new THREE.Vector3(sideSign * (halfX + 0.04), roofY(sideSign, nz) - 0.05, nz * halfZ));
    }
    const eaveCurve = new THREE.CatmullRomCurve3(eavePts);
    const eaveTrim = new THREE.Mesh(new THREE.TubeGeometry(eaveCurve, 14, 0.18, 6, false), trimMat);
    g.add(eaveTrim);
  }

  return g;
}

// Iconic Jing Si Hall verdigris bronze Three-Orb Finial (銅綠色三圓寶頂)
function createThreeOrbFinial(mat) {
  const f = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.9, 0.72), mat);
  base.position.y = 0.25;
  const centerOrb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), mat);
  centerOrb.position.set(0, 1.15, 0);
  centerOrb.scale.set(0.95, 1.15, 0.95);
  const leftOrb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), mat);
  leftOrb.position.set(-0.46, 0.85, 0);
  const rightOrb = leftOrb.clone();
  rightOrb.position.x = 0.46;
  f.add(base, centerOrb, leftOrb, rightOrb);
  return f;
}

// Sculpted plump snow-white closed lotus-bud stone sculpture (含苞蓮花石雕柱頭)
function createLotusBudSculpture(mat, scale = 1.0) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.56, 0.24, 10), mat);
  base.position.y = 0.12;
  g.add(base);

  // Core plump bud silhouette
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.52, 12, 10), mat);
  core.scale.set(0.96, 1.38, 0.96);
  core.position.y = 0.78;
  core.castShadow = true;
  g.add(core);

  // Pointed closed lotus crown tip + 6 sculpted overlapping outer petals
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.52, 8), mat);
  tip.position.y = 1.46;
  g.add(tip);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), mat);
    petal.scale.set(0.75, 1.55, 0.42);
    petal.position.set(Math.cos(a) * 0.28, 0.72, Math.sin(a) * 0.28);
    petal.rotation.y = -a + Math.PI / 2;
    petal.rotation.x = 0.18;
    g.add(petal);
  }
  g.scale.setScalar(scale);
  return g;
}

// Cloud-pruned sculptural Japanese/Taiwanese Pine Tree (造型松樹 — for Abode & TCU gardens)
function createSculptedPine(height, trunkMat, foliageMat, seed = 1) {
  const g = new THREE.Group();
  // Gently curved multi-segment trunk
  const pts = [
    new THREE.Vector3(0, -0.3, 0),
    new THREE.Vector3(Math.sin(seed) * 0.22, height * 0.35, Math.cos(seed) * 0.18),
    new THREE.Vector3(-Math.sin(seed * 1.4) * 0.26, height * 0.72, Math.sin(seed * 0.8) * 0.22),
    new THREE.Vector3(0.08, height, 0)
  ];
  const curve = new THREE.CatmullRomCurve3(pts);
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.18, 6, false), trunkMat);
  trunk.castShadow = true;
  g.add(trunk);

  // Tiered horizontal cloud foliage pads
  const pads = [
    [0.85, height * 0.48, 0.45, 1.05],
    [-0.9, height * 0.58, -0.35, 1.1],
    [0.65, height * 0.76, -0.5, 0.95],
    [-0.65, height * 0.86, 0.45, 0.9],
    [0.08, height * 1.04, 0.0, 1.15]
  ];
  for (let i = 0; i < pads.length; i++) {
    const [px, py, pz, r] = pads[i];
    const dir = new THREE.Vector3(px, 0, pz);
    if (dir.length() > 0.2) {
      const branch = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.08, dir.length(), 5),
        trunkMat
      );
      branch.position.set(px * 0.5, py - 0.12, pz * 0.5);
      branch.rotation.z = Math.PI / 2;
      branch.rotation.y = -Math.atan2(pz, px);
      g.add(branch);
    }
    const pad = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), foliageMat);
    pad.scale.set(1.25, 0.46, 1.15);
    pad.position.set(px, py, pz);
    pad.castShadow = true;
    pad.receiveShadow = true;
    g.add(pad);
  }
  return g;
}

// Graceful palm tree (for Tzu Chi University side boulevard)
function createPalmTree(height = 8.2, trunkMat, frondMat) {
  const g = new THREE.Group();
  const segs = 5;
  for (let i = 0; i < segs; i++) {
    const hSeg = height / segs;
    const rBot = 0.26 - i * 0.03;
    const rTop = 0.23 - i * 0.03;
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, hSeg + 0.08, 7), trunkMat);
    seg.position.set(Math.sin(i * 0.35) * 0.12, i * hSeg + hSeg * 0.5, 0);
    seg.castShadow = true;
    g.add(seg);
  }
  const crown = new THREE.Group();
  crown.position.set(Math.sin(segs * 0.35) * 0.12, height, 0);
  const frondGeo = new THREE.ConeGeometry(0.4, 2.9, 4);
  frondGeo.scale(1, 1, 0.18);
  frondGeo.rotateX(Math.PI / 2);
  frondGeo.translate(0, 0, 1.38);
  for (let i = 0; i < 9; i++) {
    const f = new THREE.Mesh(frondGeo, frondMat);
    f.rotation.y = (i / 9) * Math.PI * 2;
    f.rotation.x = 0.26 + (i % 2) * 0.24;
    f.castShadow = true;
    crown.add(f);
  }
  g.add(crown);
  return g;
}

// Iconic Qixingtan stacked pebble cairn (七星潭疊石塔) crowned with a tiny white stone!
function createPebbleCairn(layers = 7, baseRadius = 0.52, seed = 1) {
  const g = new THREE.Group();
  let s = seed * 9973 + 17;
  const r = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };

  let curY = -0.06;
  for (let i = 0; i < layers; i++) {
    const t = i / (layers - 1);
    const isBase = i === 0;
    const isCap = i === layers - 1;
    const rad = isCap ? baseRadius * 0.15 : baseRadius * Math.pow(1 - t * 0.78, 1.05);
    const flatY = isCap ? 0.85 : (isBase ? 0.52 : 0.36 + r() * 0.14);
    const stoneH = rad * flatY * 2;

    const stoneGeo = new THREE.DodecahedronGeometry(rad, 2);
    stoneGeo.scale(1.0 + (r() - 0.5) * 0.24, flatY, 0.88 + (r() - 0.5) * 0.22);

    const col = new THREE.Color();
    if (isCap) {
      col.set('#f4f6f8'); // Signature bright little white cap stone!
    } else if (isBase) {
      col.set('#d5d7d4'); // Pale weathered marble base stone
    } else {
      col.setHSL(0.57 + (r() - 0.5) * 0.04, 0.08, 0.44 + r() * 0.22);
    }
    const stoneMat = new THREE.MeshStandardMaterial({ color: col, roughness: isCap ? 0.58 : 0.82 });
    const stone = new THREE.Mesh(stoneGeo, stoneMat);
    stone.position.set(
      (r() - 0.5) * rad * 0.12,
      curY + stoneH * 0.44,
      (r() - 0.5) * rad * 0.12
    );
    stone.rotation.set((r() - 0.5) * 0.08, r() * Math.PI * 2, (r() - 0.5) * 0.08);
    stone.castShadow = true;
    stone.receiveShadow = true;
    g.add(stone);
    curY += stoneH * 0.78;
  }
  return g;
}

// Sculpted Qingshui Cliff Coastal Headland Spur (emerald ridge top + sheer grey-white marble cliff face)
function createHeadlandSpur(widthX, depthZ, heightY, seed = 1) {
  const segX = 22;
  const segZ = 18;
  const geo = new THREE.PlaneGeometry(widthX, depthZ, segX, segZ);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  const cForestDeep = new THREE.Color('#245a36');
  const cForestSun = new THREE.Color('#417c42');
  const cMarbleLight = new THREE.Color('#dadbd4');
  const cMarbleMid = new THREE.Color('#959a98');
  const cMarbleDark = new THREE.Color('#646a6c');
  const tmp = new THREE.Color();

  // First pass: sculpt sharp coastal mountain ridge plunging steeply toward +X (Pacific) & +Z (sea coves)
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i); // -widthX/2 (inland) to +widthX/2 (sea tip)
    const z = pos.getZ(i);
    const nx = (x + widthX * 0.5) / widthX; // 0 inland -> 1 sea tip
    const nz = z / (depthZ * 0.5); // -1..1 across spur width

    // Sharp triangular mountain spine tapering cleanly into the ocean
    const ridgeAcross = Math.max(0, 1 - Math.abs(nz) * (0.95 + 0.18 * Math.sin(nx * 5 + seed)));
    const spineAlong = Math.pow(Math.max(0, 1 - Math.pow(nx, 1.55)), 0.78);
    const crag =
      Math.sin(x * 0.09 + seed * 3.1) * Math.cos(z * 0.11 - seed) * 0.14 +
      Math.sin(x * 0.21 - z * 0.17 + seed * 1.7) * 0.06;

    // Dramatic steep coastal cliff drop-off on the outer 35% facing the Pacific
    let h = heightY * Math.pow(ridgeAcross, 1.18) * spineAlong * (1 + crag);
    // Keep outer rim grounded well beneath sea level so zero floating bases
    const edgeFade = Math.min(1, (1 - Math.abs(nz)) * 5.5) * Math.min(1, (1 - nx) * 6.5);
    h = h * edgeFade - 4.5 * (1 - edgeFade);
    pos.setY(i, h);
  }

  geo.computeVertexNormals();
  const norm = geo.attributes.normal;

  // Second pass: realistic Qingshui Cliffs vertex coloring (deep emerald slopes + exposed lower grey-white marble!)
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const ny = norm.getY(i);
    const nx = (x + widthX * 0.5) / widthX;

    const gully = Math.sin(x * 0.16 + z * 0.19 + seed * 2.4) * 0.5 + 0.5;
    tmp.copy(cForestDeep).lerp(cForestSun, gully * 0.72);

    // Lower steep ocean-facing walls expose fractured light-grey/white Hualien marble strata!
    const steepness = THREE.MathUtils.smoothstep(ny, 0.76, 0.36);
    const lowerBand = 1 - THREE.MathUtils.smoothstep(y, 18, 44);
    const seaFacing = THREE.MathUtils.smoothstep(nx, 0.25, 0.85);
    const marbleMask = Math.min(1, steepness * 0.75 + lowerBand * seaFacing * 0.92 + (gully > 0.84 ? 0.35 : 0));

    const strata = Math.sin(y * 0.52 + x * 0.07 + z * 0.09) * 0.5 + 0.5;
    const mCol = cMarbleDark.clone().lerp(cMarbleMid, 0.55).lerp(cMarbleLight, strata * 0.85);
    tmp.lerp(mCol, marbleMask);

    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.9,
    metalness: 0.0,
    flatShading: true
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

// ============================================================================
// Main Landmarks Builder
// ============================================================================

export function buildLandmarks(scene, railway) {
  const group = new THREE.Group();
  scene.add(group);

  // Shared materials crafted for fresh Japanese anime daylight + warm dusk illumination
  const whiteWallMat = new THREE.MeshStandardMaterial({ color: '#f1f0ea', roughness: 0.82 });
  const whiteTileMat = new THREE.MeshStandardMaterial({ map: makeWhiteGridTileTexture(5, 4), roughness: 0.74 });
  const graniteWallMat = new THREE.MeshStandardMaterial({ map: makeGraniteTileTexture(6, 4), roughness: 0.78 });
  const graniteColMat = new THREE.MeshStandardMaterial({ color: '#cfd3d6', roughness: 0.76 });
  const washedStoneMat = new THREE.MeshStandardMaterial({ map: makeWashedStoneTexture(4, 2), roughness: 0.88 });
  const stonePlinthMat = new THREE.MeshStandardMaterial({ color: '#bcbcb5', roughness: 0.88 });
  const pureMarbleMat = new THREE.MeshStandardMaterial({ color: '#eef0f0', roughness: 0.62 });
  const darkMarbleMat = new THREE.MeshStandardMaterial({ color: '#273836', roughness: 0.45 });
  const copperRoofMat = new THREE.MeshStandardMaterial({
    map: makeCopperRoofTexture(6, 3),
    roughness: 0.54,
    metalness: 0.24
  });
  const patinaTrimMat = new THREE.MeshStandardMaterial({ color: '#47524d', roughness: 0.58, metalness: 0.3 });
  const whiteRoofMat = new THREE.MeshStandardMaterial({ map: makeWhiteRoofTileTexture(6, 3), roughness: 0.48, metalness: 0.05 });
  const greyRoofMat = new THREE.MeshStandardMaterial({ map: makeGreyRoofTileTexture(5, 3), roughness: 0.68, metalness: 0.1 });
  const darkTileMat = new THREE.MeshStandardMaterial({ color: '#3c434d', roughness: 0.68, metalness: 0.14 });
  const copperRedMat = new THREE.MeshStandardMaterial({ color: '#8f4732', roughness: 0.42, metalness: 0.52 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: '#4f3321', roughness: 0.82 });
  const timberMat = new THREE.MeshStandardMaterial({ color: '#7a5236', roughness: 0.84 });
  const redWoodRailMat = new THREE.MeshStandardMaterial({ color: '#9c4527', roughness: 0.76 });
  const warmTimberMat = new THREE.MeshStandardMaterial({ color: '#9e6d45', roughness: 0.82 });
  const redRailMat = new THREE.MeshStandardMaterial({ color: '#d43a2e', roughness: 0.55 });
  const marbleLightMat = new THREE.MeshStandardMaterial({ color: '#d8d7d0', roughness: 0.88, flatShading: true });
  const marbleDarkMat = new THREE.MeshStandardMaterial({ color: '#8f9493', roughness: 0.9, flatShading: true });
  const palmTrunkMat = new THREE.MeshStandardMaterial({ color: '#8a7662', roughness: 0.92 });
  const palmFrondMat = new THREE.MeshStandardMaterial({ color: '#478b45', roughness: 0.78, side: THREE.DoubleSide });
  const hedgeDeepMat = new THREE.MeshStandardMaterial({ color: '#2b6b33', roughness: 0.88, flatShading: true });
  const hedgeBrightMat = new THREE.MeshStandardMaterial({ color: '#42873d', roughness: 0.86, flatShading: true });
  const pineFoliageMat = new THREE.MeshStandardMaterial({ color: '#2e6939', roughness: 0.86, flatShading: true });
  const lawnMat = new THREE.MeshStandardMaterial({ color: '#58a346', roughness: 0.92 });
  const paverGrassMat = new THREE.MeshStandardMaterial({ map: makePaverGrassTexture(12, 10), roughness: 0.9 });
  const abodeBrickMat = new THREE.MeshStandardMaterial({ map: makeCourtyardBrickTexture(12, 12), roughness: 0.9 });
  const glassDarkMat = new THREE.MeshStandardMaterial({
    map: makeModernWindowTex(4),
    emissive: '#ffbc60',
    emissiveIntensity: 0.0,
    roughness: 0.24,
    metalness: 0.28
  });

  // Emissive warm architectural window/lantern materials animated smoothly at dusk
  const warmWinMat = new THREE.MeshStandardMaterial({
    color: '#465664',
    emissive: '#ffbb5c',
    emissiveIntensity: 0.0,
    roughness: 0.32
  });
  const warmLanternMat = new THREE.MeshStandardMaterial({
    color: '#fff2cf',
    emissive: '#ffbe58',
    emissiveIntensity: 0.15,
    roughness: 0.4
  });

  const duskLights = [];
  function addDuskPointLight(parent, x, y, z, color = '#ffbe62', maxIntensity = 36, distance = 55) {
    const light = new THREE.PointLight(color, 0, distance, 1.6);
    light.position.set(x, y, z);
    parent.add(light);
    duskLights.push({ light, maxIntensity });
    return light;
  }

  const wavingFlags = []; // Animated rooftop flags at Tzu Chi University

  // =========================================================================
  // 1. 清水斷崖（Qingshui Cliffs）— 連綿入海青翠岬角山脊、灰白大理石峭壁、隧道與觀景碑
  // =========================================================================
  {
    const cliffGroup = new THREE.Group();
    group.add(cliffGroup);

    // Sweeping chain of layered coastal headland spurs plunging one after another into the Pacific!
    // Positioned cleanly north of the railway tunnel corridor (z <= -194) so railway bore is 100% clear.
    const headlandSpecs = [
      // [x, yBase, z, widthX, depthZ, heightY, rotY, seed]
      [28, 0, -218, 148, 56, 98, -0.14, 1.2],   // Main foreground soaring headland directly above Qingshui Tunnel
      [62, 0, -252, 152, 58, 108, -0.06, 2.7],  // Second receding emerald-capped headland cape
      [88, 0, -290, 156, 62, 114, 0.04, 4.1],   // Third distant cape jutting further into the sapphire sea
      [112, 0, -332, 160, 64, 96, 0.08, 5.8],   // Fourth misty far headland
      [-48, 0, -214, 130, 56, 116, -0.22, 6.9]  // Western towering Central Mountain Range shoulder
    ];

    for (const [hx, hy, hz, wx, dz, hh, rotY, seed] of headlandSpecs) {
      const spur = createHeadlandSpur(wx, dz, hh, seed);
      spur.position.set(hx, hy, hz);
      spur.rotation.y = rotY;
      cliffGroup.add(spur);
    }

    // Overhanging stratified marble cliff ledge arching HIGH ABOVE the railway tunnel roof (y bottom ~14m)
    const tunnelCap = createHeadlandSpur(74, 24, 34, 9.3);
    tunnelCap.position.set(22, 14.5, -184);
    cliffGroup.add(tunnelCap);

    // Iconic mid-cliff Suhua Highway half-tunnel gallery (半山腰明隧道) embedded solidly into the marble cliff wall!
    const galleryGroup = new THREE.Group();
    galleryGroup.position.set(66, 20.5, -203);
    galleryGroup.rotation.y = 0.28;
    const galRoad = new THREE.Mesh(new THREE.BoxGeometry(22, 0.9, 5.2), stonePlinthMat);
    const galRoof = new THREE.Mesh(new THREE.BoxGeometry(22, 0.95, 5.4), stonePlinthMat);
    galRoof.position.y = 3.7;
    const galBack = new THREE.Mesh(new THREE.BoxGeometry(22, 4.4, 3.2), marbleDarkMat);
    galBack.position.set(0, 1.9, -2.2);
    galleryGroup.add(galRoad, galRoof, galBack);
    for (let px = -9; px <= 9; px += 3.6) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.62, 3.5, 0.62), stonePlinthMat);
      pillar.position.set(px, 1.85, 2.25);
      galleryGroup.add(pillar);
    }
    cliffGroup.add(galleryGroup);

    // Sea-level fractured marble boulders & rocky reefs along the Qingshui turquoise surf coves
    const reefSpecs = [
      [104, 2.2, -198, 6.2, 7.5],
      [113, 1.2, -186, 4.4, 5.2],
      [126, 2.5, -238, 7.2, 9.4],
      [135, 1.4, -246, 4.2, 4.8],
      [148, 2.0, -280, 6.8, 8.2]
    ];
    for (let i = 0; i < reefSpecs.length; i++) {
      const [rx, ry, rz, rad, h] = reefSpecs[i];
      const reefGeo = new THREE.DodecahedronGeometry(rad, 1);
      reefGeo.scale(1.15, h / (rad * 1.4), 0.95);
      const reef = new THREE.Mesh(reefGeo, i % 2 === 0 ? marbleLightMat : marbleDarkMat);
      reef.position.set(rx, ry, rz);
      reef.rotation.y = i * 1.1;
      reef.castShadow = true;
      cliffGroup.add(reef);
    }

    // Clean horseshoe-arch concrete tunnel lining along railway curve (100% collision-free bore!)
    const archPts = [];
    for (let i = 0; i <= 14; i++) {
      const t = 0.885 + (i / 14) * 0.068;
      archPts.push(railway.curve.getPointAt(t));
    }

    const archOuter = new THREE.Shape();
    archOuter.moveTo(-3.4, -0.5);
    archOuter.lineTo(-3.4, 3.6);
    archOuter.absarc(0, 3.6, 3.4, Math.PI, 0, true);
    archOuter.lineTo(3.4, -0.5);
    archOuter.lineTo(2.7, -0.5);
    archOuter.lineTo(2.7, 3.5);
    archOuter.absarc(0, 3.5, 2.7, 0, Math.PI, false);
    archOuter.lineTo(-2.7, -0.5);
    archOuter.closePath();

    const tunnelMat = new THREE.MeshStandardMaterial({ color: '#6b6d6c', roughness: 0.92 });
    const portalMat = new THREE.MeshStandardMaterial({ color: '#cbc8bf', roughness: 0.86 });

    for (let i = 0; i < archPts.length - 1; i++) {
      const a = archPts[i];
      const b = archPts[i + 1];
      const segLen = a.distanceTo(b) + 0.55;
      const segGeo = new THREE.ExtrudeGeometry(archOuter, { depth: segLen, bevelEnabled: false });
      segGeo.translate(0, 0, -segLen * 0.5);
      const isPortal = i === 0 || i === archPts.length - 2;
      const seg = new THREE.Mesh(segGeo, isPortal ? portalMat : tunnelMat);
      seg.position.copy(a).lerp(b, 0.5);
      seg.lookAt(b);
      seg.castShadow = true;
      seg.receiveShadow = true;
      cliffGroup.add(seg);

      if (isPortal) {
        const plaque = new THREE.Mesh(
          new THREE.BoxGeometry(3.4, 0.85, 0.35),
          new THREE.MeshStandardMaterial({ map: makeSignTexture('清水隧道', 'QINGSHUI TUNNEL', '#3c434a', '#f2efe6'), roughness: 0.7 })
        );
        const dir = b.clone().sub(a).normalize();
        const signOffset = i === 0 ? -segLen * 0.52 : segLen * 0.52;
        plaque.position.copy(seg.position).addScaledVector(dir, signOffset);
        plaque.position.y += 6.1;
        plaque.lookAt(plaque.position.clone().add(dir));
        cliffGroup.add(plaque);
      }
    }

    // Iconic Qingshui Cliffs Viewing Terrace & White Veined Marble Monument (清水斷崖 · 太魯閣國家公園)
    // Nestled naturally on the coastal headland overlook shoulder at (62, 12.2, -154), facing NE toward the layered capes & dual-tone sea!
    const overlook = new THREE.Group();
    overlook.position.set(62, 12.2, -154);
    overlook.rotation.y = -0.62; // Angled gracefully toward the sweeping layered headlands & radiant Pacific Ocean!
    cliffGroup.add(overlook);

    // Organic verdant-and-marble rocky outcrop foundation strictly below the overlook deck (zero poke-through!)
    const rockBase = new THREE.Mesh(new THREE.DodecahedronGeometry(8.4, 1), marbleDarkMat);
    rockBase.scale.set(1.22, 0.85, 0.9);
    rockBase.position.y = -7.65;
    rockBase.receiveShadow = true;
    const greenSlopeCover = new THREE.Mesh(new THREE.DodecahedronGeometry(7.6, 1), hedgeDeepMat);
    greenSlopeCover.scale.set(1.28, 0.58, 0.98);
    greenSlopeCover.position.set(-2.0, -5.2, 2.2);
    overlook.add(rockBase, greenSlopeCover);

    // Paver deck terrace
    const deck = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.55, 7.2), paverGrassMat);
    deck.position.y = -0.25;
    deck.receiveShadow = true;
    overlook.add(deck);

    // Low stone curb wall along the ocean/cliff edge (-Z in local coords)
    const curbWall = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.85, 0.55), stonePlinthMat);
    curbWall.position.set(0, 0.42, -3.45);
    overlook.add(curbWall);

    // Dark-brown timber overlook railing on the right side (just like reference photo!)
    const railTop = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, 0.16), darkWoodMat);
    railTop.position.set(3.2, 1.32, -3.4);
    const railBot = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.12, 0.14), darkWoodMat);
    railBot.position.set(3.2, 0.52, -3.4);
    overlook.add(railTop, railBot);
    for (let rx = 0.6; rx <= 5.8; rx += 0.85) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.32, 0.12), darkWoodMat);
      post.position.set(rx, 0.68, -3.4);
      overlook.add(post);
    }

    // Asymmetrical rounded-corner white veined marble slab 「清水斷崖 · 太魯閣國家公園」
    const slabShape = new THREE.Shape();
    slabShape.moveTo(-2.1, 0);
    slabShape.lineTo(2.1, 0);
    slabShape.lineTo(2.1, 1.55);
    slabShape.quadraticCurveTo(2.1, 2.35, 1.25, 2.35);
    slabShape.lineTo(-2.1, 2.35);
    slabShape.closePath();

    const slabGeo = new THREE.ExtrudeGeometry(slabShape, { depth: 0.28, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2 });
    slabGeo.translate(0, 0, -0.14);
    const slabBody = new THREE.Mesh(slabGeo, pureMarbleMat);
    slabBody.position.set(-2.3, 0.25, -3.2);
    slabBody.castShadow = true;
    overlook.add(slabBody);

    // High-res marble calligraphy front face
    const slabFace = new THREE.Mesh(
      new THREE.PlaneGeometry(4.05, 2.2),
      new THREE.MeshStandardMaterial({ map: makeQingshuiMarbleTex(), roughness: 0.45 })
    );
    slabFace.position.set(-2.3, 1.4, -3.01);
    overlook.add(slabFace);

    // Dark serpentine-green marble side pillar & front anchor block (authentic to photo!)
    const leftPillar = new THREE.Mesh(new THREE.BoxGeometry(0.68, 2.1, 0.68), darkMarbleMat);
    leftPillar.position.set(-4.6, 1.05, -3.12);
    leftPillar.castShadow = true;
    const midAnchor = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.68, 0.56), darkMarbleMat);
    midAnchor.position.set(-2.0, 0.34, -2.85);
    overlook.add(leftPillar, midAnchor);

    // Lush coastal shrubs framing the terrace edges
    for (const [sx, sz, sr] of [[-5.6, -2.5, 1.3], [-4.4, -3.9, 1.1], [0.6, -4.1, 1.15], [5.4, -2.8, 1.25]]) {
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(sr, 1), hedgeDeepMat);
      bush.scale.set(1.2, 0.78, 1.1);
      bush.position.set(sx, 0.45, sz);
      overlook.add(bush);
    }
  }

  // =========================================================================
  // 2. 七星潭（Qixingtan Bay）— 「七星潭海堤」大理石巨碑、疊石塔群、寬闊礫灘與涼亭
  // =========================================================================
  {
    const qxGroup = new THREE.Group();
    group.add(qxGroup);

    // 2A. Iconic 「七星潭海堤」Huge Chiseled White Hualien Marble Boulder Monument
    const steleGroup = new THREE.Group();
    const steleX = 63.4, steleZ = 128.5;
    const steleY = getTerrainHeight(steleX, steleZ);
    steleGroup.position.set(steleX, steleY, steleZ);
    steleGroup.rotation.y = 0.24; // Angled cleanly toward the Qixingtan scenic viewpoint!
    qxGroup.add(steleGroup);

    // Grass-paver & coastal lawn seawall pad beneath the monument
    const seawallPad = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 6.4, 0.42, 16), paverGrassMat);
    seawallPad.position.y = -0.14;
    seawallPad.receiveShadow = true;
    steleGroup.add(seawallPad);

    // Sculpted raw chiseled white Hualien marble boulder (trapezoidal dome silhouette)
    const boulderGeo = new THREE.DodecahedronGeometry(2.55, 2);
    const bPos = boulderGeo.attributes.position;
    for (let i = 0; i < bPos.count; i++) {
      let x = bPos.getX(i);
      let y = bPos.getY(i);
      let z = bPos.getZ(i);
      const topPinch = y > 0 ? 1 - (y / 2.6) * 0.22 : 1.08;
      x *= 1.18 * topPinch;
      y = y < -1.1 ? -1.1 : y * 0.88;
      if (z > 0.7) z = 0.7 + (z - 0.7) * 0.35;
      else z *= 0.72;
      const chip = Math.sin(x * 3.1 + y * 4.2) * 0.08 + Math.cos(z * 5.0 - x * 2.5) * 0.06;
      bPos.setXYZ(i, x + chip, y + chip * 0.5, z);
    }
    boulderGeo.computeVertexNormals();
    const boulderMesh = new THREE.Mesh(boulderGeo, pureMarbleMat);
    boulderMesh.position.y = 1.02;
    boulderMesh.castShadow = true;
    boulderMesh.receiveShadow = true;
    steleGroup.add(boulderMesh);

    // Boulder-masked transparent front inscription hugging the marble rock with ZERO rectangular edges!
    const steleFaceMat = new THREE.MeshStandardMaterial({
      map: makeQixingtanSteleTex(),
      roughness: 0.72,
      transparent: true,
      alphaTest: 0.25,
      polygonOffset: true,
      polygonOffsetFactor: -1
    });
    const faceGeo = new THREE.PlaneGeometry(4.45, 2.85, 10, 8);
    const fPos = faceGeo.attributes.position;
    for (let i = 0; i < fPos.count; i++) {
      const fx = fPos.getX(i);
      const fy = fPos.getY(i);
      const curveZ = -0.22 * (fx * fx / 4.8) - 0.16 * (fy * fy / 2.2);
      fPos.setZ(i, curveZ);
    }
    faceGeo.computeVertexNormals();
    const steleFace = new THREE.Mesh(faceGeo, steleFaceMat);
    steleFace.position.set(0, 1.24, 1.38);
    steleGroup.add(steleFace);

    // Companion smooth grey-green Hualien coastal rock sitting to the right (exact photo detail!)
    const sideRock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 1), marbleDarkMat);
    sideRock.scale.set(1.3, 0.72, 1.0);
    sideRock.position.set(3.8, 0.25, 0.4);
    sideRock.castShadow = true;
    steleGroup.add(sideRock);

    // 2B. Iconic 「七星潭疊石塔」Stacked Pebble Cairns across foreground & crescent pebble beach!
    const cairnSpecs = [
      // [x, z, layers, baseRadius, seed]
      [67.2, 132.0, 9, 0.62, 11], // Hero foreground stacked stone cairn
      [70.0, 128.4, 7, 0.48, 23], // Companion foreground cairn closer to surf
      [66.4, 122.8, 8, 0.54, 37],
      [70.8, 119.5, 6, 0.42, 41],
      [69.4, 113.0, 8, 0.52, 53],
      [69.8, 105.5, 7, 0.46, 67],
      [71.6, 98.5, 6, 0.44, 79],
      [73.2, 91.5, 7, 0.48, 83],
      [65.5, 135.2, 6, 0.42, 97]
    ];
    for (const [cx, cz, layers, br, seed] of cairnSpecs) {
      const cy = getTerrainHeight(cx, cz);
      if (cy > 0.2) {
        const cairn = createPebbleCairn(layers, br, seed);
        cairn.position.set(cx, cy - 0.06, cz);
        qxGroup.add(cairn);
      }
    }

    // 2C. Timber coastal boardwalk tucked neatly along the inner crescent curve (z from 84 to 118)
    const postGeo = new THREE.CylinderGeometry(0.08, 0.09, 1.25, 6);
    for (let i = 0; i < 17; i++) {
      const z = 84 + i * 2.05;
      const x = 64.5 - Math.sin(((z - 84) / 36) * Math.PI) * 3.0;
      const y = Math.max(1.5, getTerrainHeight(x, z)) + 0.28;

      const deck = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.16, 2.0), warmTimberMat);
      deck.position.set(x, y, z);
      deck.castShadow = true;
      deck.receiveShadow = true;
      qxGroup.add(deck);

      if (i % 2 === 0) {
        const pE = new THREE.Mesh(postGeo, timberMat);
        pE.position.set(x + 1.28, y + 0.42, z);
        const pW = new THREE.Mesh(postGeo, timberMat);
        pW.position.set(x - 1.28, y + 0.42, z);
        qxGroup.add(pE, pW);
      }
    }

    // Hexagonal Ocean-View Pavilion (觀海涼亭) nestled along northern curve of the boardwalk
    const pav = new THREE.Group();
    const pavY = getTerrainHeight(62.5, 102);
    pav.position.set(62.5, pavY, 102);
    qxGroup.add(pav);

    const pavBase = new THREE.Mesh(new THREE.CylinderGeometry(4.0, 4.4, 0.75, 6), stonePlinthMat);
    pavBase.position.y = 0.25;
    pavBase.receiveShadow = true;
    pav.add(pavBase);

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 3.5, 8), timberMat);
      col.position.set(Math.cos(a) * 3.15, 2.3, Math.sin(a) * 3.15);
      col.castShadow = true;
      pav.add(col);
    }

    const bench = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.52, 3.2), warmTimberMat);
    bench.position.set(-1.2, 0.9, 0);
    pav.add(bench);

    const roofLower = new THREE.Mesh(new THREE.ConeGeometry(4.9, 1.8, 6), darkTileMat);
    roofLower.position.y = 4.85;
    roofLower.castShadow = true;
    const roofTop = new THREE.Mesh(new THREE.ConeGeometry(2.0, 1.1, 6), darkTileMat);
    roofTop.position.y = 6.05;
    roofTop.castShadow = true;
    pav.add(roofLower, roofTop);

    const pavLantern = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), warmLanternMat);
    pavLantern.position.y = 3.75;
    pav.add(pavLantern);
    addDuskPointLight(pav, 0, 3.4, 0, '#ffbe66', 24, 34);

    // 2D. Lush Instanced Hualien Smooth Rounded Grey-White & Wet-Dark Pebbles (720 pebbles!)
    const pebGeo = new THREE.DodecahedronGeometry(0.4, 1);
    pebGeo.scale(1.28, 0.46, 0.92);
    const pebMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.74 });
    const pebCount = 720;
    const pebbles = new THREE.InstancedMesh(pebGeo, pebMat, pebCount);
    pebbles.receiveShadow = true;
    const dummy = new THREE.Object3D();
    const pCol = new THREE.Color();
    let pSeed = 918273;
    const pRand = () => {
      pSeed = (pSeed * 1664525 + 1013904223) % 4294967296;
      return pSeed / 4294967296;
    };
    for (let i = 0; i < pebCount; i++) {
      const t = pRand();
      const z = 74 + t * 82;
      const crescentX = 75.5 - Math.sin(t * Math.PI) * 7.2;
      const x = crescentX + (pRand() - 0.5) * 18;
      const y = getTerrainHeight(x, z);
      if (y < 0.04 || y > 2.45) {
        dummy.scale.set(0, 0, 0);
      } else {
        const s = 0.28 + pRand() * 0.92;
        dummy.position.set(x, y + 0.02, z);
        dummy.rotation.set(pRand() * 0.28, pRand() * Math.PI * 2, pRand() * 0.28);
        dummy.scale.set(s, s * 0.8, s);
      }
      dummy.updateMatrix();
      pebbles.setMatrixAt(i, dummy.matrix);
      // Darker glossy slate near waterline, paler mottled grey-white higher up the dry pebble slope
      const dryBoost = THREE.MathUtils.smoothstep(y, 0.35, 1.8) * 0.24;
      pCol.setHSL(0.56 + (pRand() - 0.5) * 0.06, 0.06, 0.32 + pRand() * 0.26 + dryBoost);
      pebbles.setColorAt(i, pCol);
    }
    pebbles.instanceMatrix.needsUpdate = true;
    if (pebbles.instanceColor) pebbles.instanceColor.needsUpdate = true;
    qxGroup.add(pebbles);
  }

  // =========================================================================
  // 3. 花蓮慈濟靜思精舍（Jing Si Abode）— 潔白瓦片反宇前殿、後方二層重簷灰瓦主殿與圓形蓮花花圃
  // =========================================================================
  {
    const abode = new THREE.Group();
    const baseY = getTerrainHeight(-142, -68);
    abode.position.set(-142, baseY, -68);
    group.add(abode);

    // Broad grey interlocking brick courtyard plaza
    const court = new THREE.Mesh(new THREE.BoxGeometry(46, 0.7, 46), abodeBrickMat);
    court.position.set(2, 0.35, 0);
    court.receiveShadow = true;
    abode.add(court);

    // ---- 3A. ICONIC WHITE-ROOFED FRONT HALL (潔白瓦片反宇前殿) ----
    const frontX = -2.2;
    const frontPlinth = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.85, 19.6), stonePlinthMat);
    frontPlinth.position.set(frontX, 0.95, 0);
    frontPlinth.receiveShadow = true;
    abode.add(frontPlinth);

    // Wide granite entrance steps
    for (let s = 0; s < 3; s++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.24, 7.6), pureMarbleMat);
      step.position.set(frontX + 5.75 + s * 0.72, 1.15 - s * 0.24, 0);
      step.receiveShadow = true;
      abode.add(step);
    }

    // Washed-stone (洗石子) front hall body
    const frontBody = new THREE.Mesh(new THREE.BoxGeometry(8.8, 4.9, 17.6), washedStoneMat);
    frontBody.position.set(frontX - 0.5, 3.82, 0);
    frontBody.castShadow = true;
    frontBody.receiveShadow = true;
    abode.add(frontBody);

    // Central dark-wood double entrance doors with warm dusk glow behind transom
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4.0, 3.2), darkWoodMat);
    doorFrame.position.set(frontX + 3.92, 3.38, 0);
    const doorGlow = new THREE.Mesh(new THREE.BoxGeometry(0.34, 3.4, 2.5), warmWinMat);
    doorGlow.position.set(frontX + 3.94, 3.15, 0);
    const doorSplit = new THREE.Mesh(new THREE.BoxGeometry(0.38, 3.5, 0.14), darkWoodMat);
    doorSplit.position.set(frontX + 3.96, 3.15, 0);
    abode.add(doorFrame, doorGlow, doorSplit);

    // Flanking wooden-shutter lattice windows & upper louver vents
    for (const wz of [-5.8, 5.8]) {
      const winBg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.55, 2.0), warmWinMat);
      winBg.position.set(frontX + 3.92, 3.25, wz);
      const shutter = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.45, 0.95), warmTimberMat);
      shutter.position.set(frontX + 3.95, 3.25, wz + (wz > 0 ? -0.42 : 0.42));
      const louver = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.55, 2.0), darkWoodMat);
      louver.position.set(frontX + 3.92, 5.05, wz);
      abode.add(winBg, shutter, louver);
    }

    // Two pairs (4 total) of iconic WHITE CYLINDRICAL COLUMNS with 2 dark-brown rings & bulbous plinth bases!
    for (const cz of [-3.35, -2.15, 2.15, 3.35]) {
      const colGroup = new THREE.Group();
      colGroup.position.set(frontX + 4.95, 1.38, cz);
      const colPlinth = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.38, 12), darkWoodMat);
      colPlinth.position.y = 0.19;
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 4.35, 14), whiteWallMat);
      shaft.position.y = 2.55;
      shaft.castShadow = true;
      const ring1 = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.245, 0.11, 14), darkWoodMat);
      ring1.position.y = 3.85;
      const ring2 = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.245, 0.11, 14), darkWoodMat);
      ring2.position.y = 4.28;
      colGroup.add(colPlinth, shaft, ring1, ring2);
      abode.add(colGroup);
    }

    // Low reddish-brown wooden veranda railings (紅褐色木圍欄) on left & right of porch
    for (const side of [-1, 1]) {
      const railTop = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 5.4), redWoodRailMat);
      railTop.position.set(frontX + 5.15, 2.38, side * 6.85);
      const railMid = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.1, 5.4), redWoodRailMat);
      railMid.position.set(frontX + 5.15, 1.92, side * 6.85);
      abode.add(railTop, railMid);
      for (let rz = 4.4; rz <= 9.2; rz += 1.6) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.1, 0.14), redWoodRailMat);
        post.position.set(frontX + 5.15, 1.88, side * rz);
        abode.add(post);
      }
    }

    // Snow-White Glazed Ceramic Sweeping Concave Main Roof (潔白瓦片反宇飛簷) over Front Hall!
    const frontWhiteRoof = createConcaveRoof(12.2, 23.4, 3.8, whiteRoofMat, whiteWallMat, {
      eaveKick: 0.65,
      cornerFlare: 0.95,
      power: 1.9,
      thickness: 0.34
    });
    frontWhiteRoof.position.set(frontX - 0.1, 6.05, 0);
    abode.add(frontWhiteRoof);

    // Projecting Central Triangular Portico Gable in Snow-White Tiles with 「卍 / 舍精思靜」!
    const porchGableShape = new THREE.Shape();
    porchGableShape.moveTo(-4.1, 0);
    porchGableShape.lineTo(0, 2.85);
    porchGableShape.lineTo(4.1, 0);
    porchGableShape.closePath();
    const porchPedGeo = new THREE.ExtrudeGeometry(porchGableShape, { depth: 4.4, bevelEnabled: false });
    porchPedGeo.rotateY(Math.PI / 2);
    const porchPed = new THREE.Mesh(porchPedGeo, washedStoneMat);
    porchPed.position.set(frontX + 1.1, 5.95, 0);
    porchPed.castShadow = true;
    abode.add(porchPed);

    // Gable calligraphy panel facing East (+X), raised cleanly inside the white-tile triangle!
    const gableSign = new THREE.Mesh(
      new THREE.PlaneGeometry(3.85, 1.72),
      new THREE.MeshStandardMaterial({ map: makeAbodeGableTex(), roughness: 0.82 })
    );
    gableSign.rotation.y = Math.PI / 2;
    gableSign.position.set(frontX + 5.55, 7.22, 0);
    abode.add(gableSign);

    // Projecting white-tile gable roof hood crowning the portico triangle
    const porchWhiteRoof = createConcaveRoof(9.4, 5.2, 3.05, whiteRoofMat, darkWoodMat, {
      eaveKick: 0.35,
      cornerFlare: 0.45,
      power: 1.45,
      thickness: 0.28
    });
    porchWhiteRoof.rotation.y = Math.PI / 2;
    porchWhiteRoof.position.set(frontX + 3.4, 6.1, 0);
    abode.add(porchWhiteRoof);

    // ---- 3B. TALLER REAR 2-STORY DOUBLE-EAVE GREY-TILE GREAT HALL (後方二層重簷灰瓦主殿) ----
    const rearX = -14.2;
    const rearLower = new THREE.Mesh(new THREE.BoxGeometry(11.5, 6.2, 22.8), washedStoneMat);
    rearLower.position.set(rearX, 3.8, 0);
    rearLower.castShadow = true;
    rearLower.receiveShadow = true;
    abode.add(rearLower);

    // Lower overhanging grey-tile eaves skirt
    const rearLowerRoof = createConcaveRoof(14.5, 26.8, 2.3, greyRoofMat, darkWoodMat, {
      eaveKick: 0.55,
      cornerFlare: 0.85,
      power: 1.85,
      thickness: 0.32
    });
    rearLowerRoof.position.set(rearX, 6.7, 0);
    abode.add(rearLowerRoof);

    // Upper 2nd story clerestory with warm timber lattice windows visible cleanly above the white front roof!
    const rearUpper = new THREE.Mesh(new THREE.BoxGeometry(8.8, 4.2, 18.2), whiteWallMat);
    rearUpper.position.set(rearX, 10.6, 0);
    rearUpper.castShadow = true;
    abode.add(rearUpper);

    const rearUpperWin = new THREE.Mesh(new THREE.BoxGeometry(9.05, 2.0, 15.2), warmWinMat);
    rearUpperWin.position.set(rearX, 11.1, 0);
    abode.add(rearUpperWin);

    // Timber lattice window mullions on 2nd story
    for (let wz = -6.4; wz <= 6.4; wz += 1.6) {
      const mul = new THREE.Mesh(new THREE.BoxGeometry(9.15, 2.05, 0.16), darkWoodMat);
      mul.position.set(rearX, 11.1, wz);
      abode.add(mul);
    }

    // Crowning 2nd-story sweeping grey-tile concave roof with prominent upturned swallowtail corners!
    const rearTopRoof = createConcaveRoof(12.2, 23.2, 3.6, greyRoofMat, darkWoodMat, {
      eaveKick: 0.72,
      cornerFlare: 1.2,
      power: 1.95,
      thickness: 0.34
    });
    rearTopRoof.position.set(rearX, 12.6, 0);
    abode.add(rearTopRoof);

    // ---- 3C. FLANKING SINGLE-STORY GREY-TILE CLOISTER WINGS (左右單層灰瓦迴廊廂房) ----
    for (const side of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(15.5, 4.1, 6.2), washedStoneMat);
      wing.position.set(-6.5, 2.75, side * 15.8);
      wing.castShadow = true;
      wing.receiveShadow = true;
      abode.add(wing);

      const wingWin = new THREE.Mesh(new THREE.BoxGeometry(11.5, 2.0, 0.25), warmWinMat);
      wingWin.position.set(-6.5, 2.8, side * 12.68);
      abode.add(wingWin);

      // Veranda pillars along cloisters
      for (let px = -12.5; px <= 0.5; px += 3.25) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.16, 3.5, 8), whiteWallMat);
        p.position.set(px, 2.45, side * 12.0);
        abode.add(p);
      }

      const wingRoof = createConcaveRoof(8.8, 17.6, 2.2, greyRoofMat, darkWoodMat, {
        eaveKick: 0.35,
        cornerFlare: 0.52,
        power: 1.8,
        thickness: 0.26
      });
      wingRoof.rotation.y = Math.PI / 2;
      wingRoof.position.set(-6.5, 4.65, side * 15.2);
      abode.add(wingRoof);
    }

    // ---- 3D. ICONIC FORECOURT CIRCULAR LOTUS-HEDGE GARDEN (前庭標誌性圓形花圃) ----
    const garden = new THREE.Group();
    garden.position.set(11.2, 0.72, 0);
    abode.add(garden);

    // Circular lawn pad & thin grey curb ring
    const gardenTurf = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.75, 0.18, 28), lawnMat);
    gardenTurf.position.y = 0.08;
    gardenTurf.receiveShadow = true;
    garden.add(gardenTurf);

    // Outer ring of 26 upright natural grey-white river stones (外圈直立一圈天然灰白原石)
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2;
      const rStone = 5.25;
      const stGeo = new THREE.DodecahedronGeometry(0.46 + (i % 3) * 0.08, 1);
      stGeo.scale(0.85, 1.38 + (i % 2) * 0.22, 0.65);
      const st = new THREE.Mesh(stGeo, i % 3 === 0 ? marbleLightMat : marbleDarkMat);
      st.position.set(Math.cos(a) * rStone, 0.36, Math.sin(a) * rStone);
      st.rotation.y = -a;
      st.castShadow = true;
      garden.add(st);
    }

    // Outer circular neatly trimmed boxwood hedge ring
    const outerHedge = new THREE.Mesh(new THREE.TorusGeometry(4.45, 0.62, 10, 32), hedgeDeepMat);
    outerHedge.rotation.x = Math.PI / 2;
    outerHedge.scale.set(1, 1, 0.82);
    outerHedge.position.y = 0.48;
    outerHedge.castShadow = true;
    outerHedge.receiveShadow = true;
    garden.add(outerHedge);

    // Inner sculpted 8-petal undulating lotus/cloud hedge tier + central oval cushion mound!
    for (let p = 0; p < 8; p++) {
      const a = (p / 8) * Math.PI * 2;
      const lobe = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.28, 0.82, 10), hedgeBrightMat);
      lobe.position.set(Math.cos(a) * 2.15, 0.56, Math.sin(a) * 2.15);
      lobe.castShadow = true;
      garden.add(lobe);
    }
    const centerMound = new THREE.Mesh(new THREE.SphereGeometry(1.75, 14, 10), hedgeDeepMat);
    centerMound.scale.set(0.95, 0.48, 1.15);
    centerMound.position.y = 0.82;
    centerMound.castShadow = true;
    garden.add(centerMound);

    // Sculpted bonsai pine trees (造型松樹) & traditional stone lanterns (石燈籠) flanking front porch
    for (const side of [-1, 1]) {
      const pine = createSculptedPine(4.6, darkWoodMat, pineFoliageMat, side * 2.3);
      pine.position.set(frontX + 6.4, 0.72, side * 7.6);
      abode.add(pine);

      const pine2 = createSculptedPine(3.8, darkWoodMat, pineFoliageMat, side * 5.1);
      pine2.position.set(frontX + 4.4, 0.72, side * 11.2);
      abode.add(pine2);

      // Carved stone lantern
      const lz = side * 5.5;
      const lPost = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 1.25, 6), stonePlinthMat);
      lPost.position.set(frontX + 6.8, 1.32, lz);
      const lBox = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.48, 0.46), warmLanternMat);
      lBox.position.set(frontX + 6.8, 2.12, lz);
      const lCap = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.42, 6), stonePlinthMat);
      lCap.position.set(frontX + 6.8, 2.55, lz);
      abode.add(lPost, lBox, lCap);
    }

    addDuskPointLight(abode, 4, 6.5, 0, '#ffbe62', 44, 58);

    // Tidy organic vegetable garden rows (整齊菜園) south-east of the monastery
    const soilMat = new THREE.MeshStandardMaterial({ color: '#6b533e', roughness: 0.96 });
    const vegMat = new THREE.MeshStandardMaterial({ color: '#58a346', roughness: 0.85, flatShading: true });
    for (let row = 0; row < 6; row++) {
      const bed = new THREE.Mesh(new THREE.BoxGeometry(12.5, 0.35, 1.35), soilMat);
      bed.position.set(9.5, 0.14, 25 + row * 2.2);
      bed.receiveShadow = true;
      abode.add(bed);

      for (let col = 0; col < 8; col++) {
        const crop = new THREE.Mesh(new THREE.DodecahedronGeometry(0.44, 0), vegMat);
        crop.position.set(4.2 + col * 1.5, 0.45, 25 + row * 2.2);
        crop.scale.set(1.1, 0.72, 1.1);
        abode.add(crop);
      }
    }
  }

  // =========================================================================
  // 4. 花蓮靜思堂（Hualien Jing Si Hall）— 三層下凹曲線反宇銅瓦重簷、花崗石立面、卍與靜思堂、蓮花柱頭斜坡
  // =========================================================================
  {
    const hall = new THREE.Group();
    const baseY = getTerrainHeight(-108, 66);
    hall.position.set(-108, baseY, 66);
    group.add(hall);

    // Broad dignified granite-tiled forecourt plaza
    const plaza = new THREE.Mesh(new THREE.BoxGeometry(62, 0.8, 58), graniteWallMat);
    plaza.position.set(6, 0.4, 0);
    plaza.receiveShadow = true;
    hall.add(plaza);

    // Elevated main stone podium
    const podium = new THREE.Mesh(new THREE.BoxGeometry(30, 2.2, 46), graniteWallMat);
    podium.position.set(-8, 1.5, 0);
    podium.receiveShadow = true;
    hall.add(podium);

    // Central wide ceremonial granite staircase facing East (+X)
    for (let s = 0; s < 6; s++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.38, 12.6), stonePlinthMat);
      step.position.set(7.4 + s * 1.15, 2.4 - s * 0.34, 0);
      step.receiveShadow = true;
      hall.add(step);
    }

    // Symmetrical Curved Arched Ramps (左右對稱弧形斜坡道) + Plump Snow-White Lotus-Bud Stone Sculptures!
    for (const side of [-1, 1]) {
      // Sloping ramp deck flanking stairs
      const rampDeck = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.42, 4.4), stonePlinthMat);
      rampDeck.position.set(10.8, 1.48, side * 9.0);
      rampDeck.rotation.z = -0.22;
      rampDeck.receiveShadow = true;
      hall.add(rampDeck);

      // Twin gracefully arched stone parapet railings bordering each ramp (inner & outer walls)
      for (const wallZ of [side * 6.55, side * 11.4]) {
        const archPts = [];
        for (let k = 0; k <= 12; k++) {
          const u = k / 12; // 0 top (x=6.8) -> 1 bottom (x=15.4)
          const ax = 6.8 + u * 8.6;
          // Iconic double-S gracefully arched curve matching reference photo!
          const ay = 3.15 - u * 1.65 + Math.sin(u * Math.PI) * 0.92;
          archPts.push(new THREE.Vector3(ax, ay, wallZ));
        }
        const archCurve = new THREE.CatmullRomCurve3(archPts);
        const archWall = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 20, 0.28, 8, false), pureMarbleMat);
        archWall.castShadow = true;
        hall.add(archWall);

        // Support infill under the curved rail
        const infill = new THREE.Mesh(new THREE.BoxGeometry(8.2, 1.15, 0.34), stonePlinthMat);
        infill.position.set(10.9, 1.78, wallZ);
        infill.rotation.z = -0.2;
        hall.add(infill);

        // Plump snow-white sculpted closed lotus-bud finial at the FRONT base of every curved ramp rail!
        const frontBud = createLotusBudSculpture(pureMarbleMat, 0.88);
        frontBud.position.set(15.55, 0.82, wallZ);
        hall.add(frontBud);
      }

      // Smaller lotus buds crowning the top of the central stair balustrade
      const topBud = createLotusBudSculpture(pureMarbleMat, 0.62);
      topBud.position.set(6.7, 2.7, side * 6.55);
      hall.add(topBud);

      // Low carved white stone plaza railing running outward left & right
      const lowRailTop = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 11.5), pureMarbleMat);
      lowRailTop.position.set(7.2, 3.35, side * 17.5);
      const lowRailBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.65, 11.5), stonePlinthMat);
      lowRailBase.position.set(7.2, 2.88, side * 17.5);
      hall.add(lowRailTop, lowRailBase);
      for (let bz = 12.6; bz <= 22.4; bz += 2.4) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.05, 0.46), pureMarbleMat);
        post.position.set(7.2, 3.05, side * bz);
        hall.add(post);
      }

      // Iconic large neatly pruned SPHERICAL evergreen trees flanking the front plaza corners!
      const bigSphTree = new THREE.Group();
      bigSphTree.position.set(15.8, 0.8, side * 20.5);
      const tTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.56, 2.4, 8), darkWoodMat);
      tTrunk.position.y = 1.1;
      const tBall = new THREE.Mesh(new THREE.DodecahedronGeometry(4.4, 2), hedgeDeepMat);
      tBall.scale.set(1.05, 0.88, 1.05);
      tBall.position.y = 4.2;
      tBall.castShadow = true;
      tBall.receiveShadow = true;
      bigSphTree.add(tTrunk, tBall);
      hall.add(bigSphTree);
    }

    // ---- 4A. MAIN GRANITE SANCTUARY & THREE-TIER STEPPED WINGS ----
    // Central towering main hall volume
    const mainBody = new THREE.Mesh(new THREE.BoxGeometry(20, 12.6, 22), graniteWallMat);
    mainBody.position.set(-9.5, 8.8, 0);
    mainBody.castShadow = true;
    mainBody.receiveShadow = true;
    hall.add(mainBody);

    // Projecting front grand portico & soaring central gable tower
    const frontBay = new THREE.Mesh(new THREE.BoxGeometry(6.2, 12.2, 13.8), graniteWallMat);
    frontBay.position.set(1.2, 8.6, 0);
    frontBay.castShadow = true;
    frontBay.receiveShadow = true;
    hall.add(frontBay);

    // Recessed dark entrance portico cavity & ceremonial dark timber doors
    const porchRecess = new THREE.Mesh(new THREE.BoxGeometry(1.2, 6.4, 11.4), darkWoodMat);
    porchRecess.position.set(3.85, 5.8, 0);
    const mainDoorGlow = new THREE.Mesh(new THREE.BoxGeometry(0.25, 4.4, 5.2), warmWinMat);
    mainDoorGlow.position.set(4.46, 4.9, 0);
    hall.add(porchRecess, mainDoorGlow);

    // Four stately light-grey cylindrical granite columns supporting the front portico!
    for (const cz of [-5.5, -2.55, 2.55, 5.5]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.48, 6.8, 16), graniteColMat);
      col.position.set(5.2, 6.0, cz);
      col.castShadow = true;
      col.receiveShadow = true;
      const lotusBase = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.66, 0.42, 12), pureMarbleMat);
      lotusBase.position.set(5.2, 2.8, cz);
      hall.add(col, lotusBase);
    }

    // Front portico entablature slab & glowing recessed clerestory transom strip
    const entablature = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.8, 13.6), graniteWallMat);
    entablature.position.set(4.55, 10.6, 0);
    entablature.castShadow = true;
    hall.add(entablature);

    const transomStrip = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.05, 5.6), warmWinMat);
    transomStrip.position.set(5.2, 8.6, 0);
    hall.add(transomStrip);

    // Projecting white stone signboard fascia with embossed golden 「靜 思 堂」!
    const plaqueBox = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.15, 6.6), pureMarbleMat);
    plaqueBox.position.set(5.95, 10.35, 0);
    plaqueBox.castShadow = true;
    const plaqueFace = new THREE.Mesh(
      new THREE.PlaneGeometry(6.4, 1.98),
      new THREE.MeshStandardMaterial({ map: makeJingSiHallPlaqueTex(), roughness: 0.5 })
    );
    plaqueFace.rotation.y = Math.PI / 2;
    plaqueFace.position.set(6.32, 10.35, 0);
    hall.add(plaqueBox, plaqueFace);

    // Soaring concave-sided central granite gable wall tucked 100% cleanly under the 「人」-arch roof!
    const centerGableShape = new THREE.Shape();
    centerGableShape.moveTo(-9.2, 0);
    centerGableShape.quadraticCurveTo(-3.4, 2.1, 0, 11.8);
    centerGableShape.quadraticCurveTo(3.4, 2.1, 9.2, 0);
    centerGableShape.closePath();
    const cgGeo = new THREE.ExtrudeGeometry(centerGableShape, { depth: 11.0, bevelEnabled: false });
    cgGeo.rotateY(Math.PI / 2);
    cgGeo.translate(-6.0, 12.0, 0);
    const cgMesh = new THREE.Mesh(cgGeo, graniteWallMat);
    cgMesh.castShadow = true;
    cgMesh.receiveShadow = true;
    hall.add(cgMesh);

    // Front gable central axis details (top -> bottom):
    // 1. Tall narrow dark grille window under apex
    const apexWin = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.6, 2.1), darkWoodMat);
    apexWin.position.set(5.05, 19.6, 0);
    const apexWinGlow = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.2, 1.7), warmWinMat);
    apexWinGlow.position.set(5.06, 19.6, 0);
    hall.add(apexWin, apexWinGlow);

    // 2. Bold 3D Red-Copper 「卍」 (Swastika) emblem mounted proud on granite facade!
    const swastika = new THREE.Group();
    swastika.position.set(5.26, 15.65, 0);
    const barW = 0.34, armL = 1.95;
    const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.28, barW, armL), copperRedMat);
    const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.28, armL, barW), copperRedMat);
    const tArm = new THREE.Mesh(new THREE.BoxGeometry(0.28, barW, 0.92), copperRedMat);
    tArm.position.set(0, 0.8, 0.46);
    const bArm = new THREE.Mesh(new THREE.BoxGeometry(0.28, barW, 0.92), copperRedMat);
    bArm.position.set(0, -0.8, -0.46);
    const lArm = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.92, barW), copperRedMat);
    lArm.position.set(0, 0.46, -0.8);
    const rArm = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.92, barW), copperRedMat);
    rArm.position.set(0, -0.46, 0.8);
    swastika.add(hBar, vBar, tArm, bArm, lArm, rArm);
    hall.add(swastika);

    // ---- 4B. THREE-TIER CONCAVE SWEPT COPPER-TILE ROOFS (三層下凹曲線反宇銅瓦重簷) ----
    // TIER 1A: Iconic Front Soaring 「人字形」 Concave Swept Gable Roof + Patina Three-Orb Finial!
    const renGableRoof = createConcaveRoof(23.6, 14.2, 14.2, copperRoofMat, patinaTrimMat, {
      eaveKick: 0.95,
      cornerFlare: 0.85,
      power: 2.35,
      thickness: 0.42,
      addFinials: true,
      finialMat: patinaTrimMat
    });
    renGableRoof.rotation.y = Math.PI / 2;
    renGableRoof.position.set(-0.2, 11.4, 0);
    hall.add(renGableRoof);

    // TIER 1B: Tall Main Cross-Ridge Concave Copper Roof spanning Left & Right with upturned wing tips!
    const tier1CrossRoof = createConcaveRoof(23.5, 34.0, 11.4, copperRoofMat, patinaTrimMat, {
      eaveKick: 0.88,
      cornerFlare: 1.45,
      power: 2.25,
      thickness: 0.42,
      addFinials: true,
      finialMat: patinaTrimMat
    });
    tier1CrossRoof.position.set(-9.5, 13.6, 0);
    hall.add(tier1CrossRoof);

    // TIER 2: Mid-Level Stepped Cascading Concave Copper Roofs (left & right wings stepping down & out!)
    for (const side of [-1, 1]) {
      const wing2Body = new THREE.Mesh(new THREE.BoxGeometry(17.5, 8.2, 10.5), graniteWallMat);
      wing2Body.position.set(-9.2, 6.6, side * 16.0);
      wing2Body.castShadow = true;
      wing2Body.receiveShadow = true;
      hall.add(wing2Body);

      // Warm timber-framed side entrance doors
      const sideDoor = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.6, 2.2), warmTimberMat);
      sideDoor.position.set(-0.38, 4.4, side * 14.2);
      hall.add(sideDoor);

      const tier2Roof = createConcaveRoof(19.5, 12.2, 6.6, copperRoofMat, patinaTrimMat, {
        eaveKick: 0.72,
        cornerFlare: 1.15,
        power: 2.2,
        thickness: 0.36,
        addFinials: true,
        finialMat: patinaTrimMat
      });
      tier2Roof.position.set(-9.2, 10.4, side * 17.8);
      hall.add(tier2Roof);

      // TIER 3: Outer Lowest Cascading Concave Copper Eaves Roof (completing the signature 3-tier waterfall silhouette!)
      const wing3Body = new THREE.Mesh(new THREE.BoxGeometry(15.0, 5.4, 7.6), graniteWallMat);
      wing3Body.position.set(-9.5, 5.2, side * 23.2);
      wing3Body.castShadow = true;
      hall.add(wing3Body);

      const tier3Roof = createConcaveRoof(17.0, 9.6, 4.4, copperRoofMat, patinaTrimMat, {
        eaveKick: 0.62,
        cornerFlare: 0.95,
        power: 2.15,
        thickness: 0.32,
        addFinials: true,
        finialMat: patinaTrimMat
      });
      tier3Roof.position.set(-9.5, 7.6, side * 24.4);
      hall.add(tier3Roof);
    }

    // ---- 4C. TWIN REFLECTING LOTUS PONDS (保留前庭雙蓮花池與黃昏暖光) ----
    const pondWaterMat = new THREE.MeshStandardMaterial({
      color: '#2c9398',
      roughness: 0.16,
      metalness: 0.25
    });
    const padMat = new THREE.MeshStandardMaterial({ color: '#458e4c', roughness: 0.8 });
    const lotusMat = new THREE.MeshStandardMaterial({ color: '#f7a5bc', roughness: 0.55 });

    for (const side of [-1, 1]) {
      const rim = new THREE.Mesh(new THREE.BoxGeometry(13.0, 0.6, 10.5), stonePlinthMat);
      rim.position.set(25.5, 0.95, side * 12.2);
      hall.add(rim);

      const water = new THREE.Mesh(new THREE.BoxGeometry(11.8, 0.14, 9.3), pondWaterMat);
      water.position.set(25.5, 1.24, side * 12.2);
      hall.add(water);

      for (let i = 0; i < 8; i++) {
        const lx = 21.0 + (i % 4) * 2.7 + (i % 2) * 0.4;
        const lz = side * 12.2 + (Math.floor(i / 4) - 0.5) * 4.6 + Math.sin(i * 2.1) * 0.9;
        const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.06, 8), padMat);
        pad.position.set(lx, 1.34, lz);
        hall.add(pad);
        if (i % 2 === 0) {
          const bloom = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.34, 6), lotusMat);
          bloom.position.set(lx, 1.54, lz);
          bloom.rotation.x = Math.PI;
          hall.add(bloom);
        }
      }

      // Warm dusk promenade lantern bollards
      for (let tx = 18; tx <= 32; tx += 7) {
        const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 1.25, 6), warmLanternMat);
        bollard.position.set(tx, 1.4, side * 5.2);
        hall.add(bollard);
      }
    }

    addDuskPointLight(hall, 10, 12.5, 0, '#ffbd5a', 72, 76);
    addDuskPointLight(hall, 24, 5.0, 0, '#ffcb74', 34, 44);
  }

  // =========================================================================
  // 5. 慈濟大學（Tzu Chi University）— 純白方格磁磚現代平頂大樓群、門楣大樑、校徽立面牆與三支旗桿
  // =========================================================================
  {
    const univ = new THREE.Group();
    const baseY = getTerrainHeight(-14, 126);
    univ.position.set(-14, baseY, 126);
    univ.rotation.y = 0.38; // Faces South-Southeast cleanly toward both railway & teleport camera!
    group.add(univ);

    // Broad landscaped campus ground lawn + sweeping curved permeable grass-paver forecourt plaza (植草磚廣場)
    const campusLawn = new THREE.Mesh(new THREE.BoxGeometry(74, 0.4, 60), lawnMat);
    campusLawn.position.set(2, 0.16, 4);
    campusLawn.receiveShadow = true;
    univ.add(campusLawn);

    // Sweeping wide forecourt grass-paver plaza in front of the grand entrance (+Z)
    const forecourt = new THREE.Mesh(new THREE.CylinderGeometry(24, 24.5, 0.18, 28), paverGrassMat);
    forecourt.scale.set(1.22, 1, 0.78);
    forecourt.position.set(-2, 0.34, 14.5);
    forecourt.receiveShadow = true;
    univ.add(forecourt);

    // ---- 5A. LEFT TALL 5-STORY "和敬樓" MODERN PURE-WHITE FLAT-ROOF WING ----
    // Forward elevator/staircase tower core
    const leftCore = new THREE.Mesh(new THREE.BoxGeometry(7.8, 17.8, 10.6), whiteTileMat);
    leftCore.position.set(-17.8, 9.2, -3.0);
    leftCore.castShadow = true;
    leftCore.receiveShadow = true;
    univ.add(leftCore);

    // Recessed vertical stairwell window slits on front of left core
    for (let fl = 0; fl < 4; fl++) {
      const slot = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.35, 0.35), glassDarkMat);
      slot.position.set(-17.6, 5.2 + fl * 3.1, 2.25);
      univ.add(slot);
    }

    // Extending left 5-story academic classroom wing (和敬樓)
    const heJingWing = new THREE.Mesh(new THREE.BoxGeometry(11.5, 15.2, 16.5), whiteTileMat);
    heJingWing.position.set(-25.8, 7.9, -4.5);
    heJingWing.castShadow = true;
    heJingWing.receiveShadow = true;
    univ.add(heJingWing);

    // Crisp horizontal window bands across 4 floors of 和敬樓 (leaving clean white corner strip for 「和敬樓」!)
    for (let fl = 0; fl < 4; fl++) {
      const wy = 3.2 + fl * 3.15;
      const bandFront = new THREE.Mesh(new THREE.BoxGeometry(7.8, 1.45, 0.22), glassDarkMat);
      bandFront.position.set(-26.8, wy, 3.78);
      const bandSide = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.45, 13.8), glassDarkMat);
      bandSide.position.set(-31.6, wy, -4.5);
      univ.add(bandFront, bandSide);
    }

    // Vertical calligraphy sign 「和敬樓」 cleanly centered on the white corner pier!
    const hjSign = new THREE.Mesh(
      new THREE.PlaneGeometry(1.45, 4.4),
      new THREE.MeshStandardMaterial({ map: makeHeJingSignTex(), roughness: 0.72 })
    );
    hjSign.position.set(-21.3, 12.0, 3.82);
    univ.add(hjSign);

    // ---- 5B. CENTRAL WIDE PURE-WHITE SPANNING ENTRANCE LINTEL BEAM 「佛教慈濟大學」 & DEEP PORTICO ----
    const lintelBeam = new THREE.Mesh(new THREE.BoxGeometry(22.4, 3.8, 4.2), whiteTileMat);
    lintelBeam.position.set(-3.2, 8.2, 1.2);
    lintelBeam.castShadow = true;
    lintelBeam.receiveShadow = true;
    univ.add(lintelBeam);

    // Crisp embossed calligraphy fascia 「佛教慈濟大學」 across the spanning lintel!
    const lintelFace = new THREE.Mesh(
      new THREE.PlaneGeometry(21.6, 3.55),
      new THREE.MeshStandardMaterial({ map: makeUnivLintelTex(), roughness: 0.68 })
    );
    lintelFace.position.set(-3.2, 8.2, 3.33);
    univ.add(lintelFace);

    // Deep recessed double-height portico lobby underneath the spanning beam
    const lobbyBack = new THREE.Mesh(new THREE.BoxGeometry(22.0, 6.4, 1.2), whiteWallMat);
    lobbyBack.position.set(-3.2, 3.4, -3.4);
    const lobbyGlassLower = new THREE.Mesh(new THREE.BoxGeometry(19.6, 3.2, 0.25), glassDarkMat);
    lobbyGlassLower.position.set(-3.2, 2.0, -2.75);
    const lobbyMezzSlab = new THREE.Mesh(new THREE.BoxGeometry(21.5, 0.55, 3.2), whiteWallMat);
    lobbyMezzSlab.position.set(-3.2, 4.15, -1.6);
    const lobbyGlassUpper = new THREE.Mesh(new THREE.BoxGeometry(19.6, 1.85, 0.25), glassDarkMat);
    lobbyGlassUpper.position.set(-3.2, 5.25, -2.75);
    univ.add(lobbyBack, lobbyGlassLower, lobbyMezzSlab, lobbyGlassUpper);

    // Slender white portico columns & entrance planter pots
    for (const cx of [-11.5, -6.2, -0.6, 4.8]) {
      const pCol = new THREE.Mesh(new THREE.BoxGeometry(0.55, 6.2, 0.55), whiteWallMat);
      pCol.position.set(cx, 3.3, -0.5);
      pCol.castShadow = true;
      univ.add(pCol);

      const pot = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.72, 0.75), stonePlinthMat);
      pot.position.set(cx, 0.68, 1.1);
      const plant = new THREE.Mesh(new THREE.DodecahedronGeometry(0.52, 1), hedgeBrightMat);
      plant.position.set(cx, 1.28, 1.1);
      univ.add(pot, plant);
    }

    // ---- 5C. RIGHT MASSIVE PURE-WHITE EMBLEM WALL BLOCK + 3D RELIEF LOTUS + 3 ANIMATED FLAGS ----
    const emblemBlock = new THREE.Mesh(new THREE.BoxGeometry(13.4, 10.1, 8.8), whiteTileMat);
    emblemBlock.position.set(14.5, 5.3, 0.2);
    emblemBlock.castShadow = true;
    emblemBlock.receiveShadow = true;
    univ.add(emblemBlock);

    // High-res emblem wall front face (Lotus emblem + BUDDHIST TZU CHI UNIVERSITY)
    const emblemFace = new THREE.Mesh(
      new THREE.PlaneGeometry(13.1, 9.6),
      new THREE.MeshStandardMaterial({ map: makeUnivEmblemWallTex(), roughness: 0.68 })
    );
    emblemFace.position.set(14.5, 5.35, 4.64);
    univ.add(emblemFace);

    // Subtle 3D silver-grey metallic relief ring & curved lotus arc proud of the wall for real shadows!
    const silverEmblemMat = new THREE.MeshStandardMaterial({ color: '#8c9398', roughness: 0.35, metalness: 0.55 });
    const reliefRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.14, 8, 24), silverEmblemMat);
    reliefRing.position.set(14.5, 6.82, 4.74);
    const reliefArc = new THREE.Mesh(new THREE.TorusGeometry(1.72, 0.18, 8, 24, Math.PI * 0.92), silverEmblemMat);
    reliefArc.position.set(14.5, 6.95, 4.74);
    reliefArc.rotation.z = Math.PI * 1.04;
    univ.add(reliefRing, reliefArc);

    // Side wing extending slightly right behind the emblem block
    const rightSideWing = new THREE.Mesh(new THREE.BoxGeometry(7.5, 9.4, 14.5), whiteTileMat);
    rightSideWing.position.set(22.2, 4.95, -5.8);
    rightSideWing.castShadow = true;
    univ.add(rightSideWing);

    // Three Rooftop Flagpoles (校旗、國旗、佛教五色旗) rising proudly behind the emblem wall!
    const poleMat = new THREE.MeshStandardMaterial({ color: '#c8cfd6', roughness: 0.3, metalness: 0.72 });
    const flagSpecs = [
      { x: 11.4, h: 7.4, type: 'school', phase: 0.0 },
      { x: 14.5, h: 8.6, type: 'roc', phase: 1.4 },
      { x: 17.6, h: 7.4, type: 'buddhist', phase: 2.8 }
    ];
    for (const fs of flagSpecs) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, fs.h, 8), poleMat);
      pole.position.set(fs.x, 10.3 + fs.h * 0.5, 1.4);
      univ.add(pole);

      const fGeo = new THREE.PlaneGeometry(2.3, 1.42, 8, 2);
      fGeo.translate(1.15, 0, 0);
      const fMat = new THREE.MeshStandardMaterial({
        map: makeFlagTexture(fs.type),
        roughness: 0.7,
        side: THREE.DoubleSide
      });
      const fMesh = new THREE.Mesh(fGeo, fMat);
      fMesh.position.set(fs.x, 10.3 + fs.h - 0.85, 1.4);
      fMesh.castShadow = true;
      univ.add(fMesh);
      wavingFlags.push({ mesh: fMesh, basePos: fGeo.attributes.position.array.slice(), phase: fs.phase });
    }

    // ---- 5D. MULTI-TIERED REAR PURE-WHITE ACADEMIC COMPLEX (後方多層次白色教學樓群) ----
    const rearCenter = new THREE.Mesh(new THREE.BoxGeometry(28.0, 14.4, 10.5), whiteTileMat);
    rearCenter.position.set(4.5, 7.5, -10.5);
    rearCenter.castShadow = true;
    rearCenter.receiveShadow = true;
    univ.add(rearCenter);

    for (let fl = 0; fl < 3; fl++) {
      const rWin = new THREE.Mesh(new THREE.BoxGeometry(24.0, 1.25, 0.22), glassDarkMat);
      rWin.position.set(4.5, 10.4 + fl * 1.55 - 1.5, -5.2);
      univ.add(rWin);
    }

    const rearRightTower = new THREE.Mesh(new THREE.BoxGeometry(9.2, 18.2, 9.6), whiteTileMat);
    rearRightTower.position.set(18.5, 9.4, -12.8);
    rearRightTower.castShadow = true;
    univ.add(rearRightTower);

    const rearLeftTower = new THREE.Mesh(new THREE.BoxGeometry(8.5, 16.4, 9.0), whiteTileMat);
    rearLeftTower.position.set(-8.8, 8.5, -13.5);
    rearLeftTower.castShadow = true;
    univ.add(rearLeftTower);

    // ---- 5E. FORECOURT GARDEN: LANDSCAPE BOULDERS, SCULPTED PINES, CYPRESS SHRUBS & STONE LANTERN ----
    // Conical cypress shrubs & garden boulders nestled right in front of the emblem wall (keeping BUDDHIST TZU CHI UNIVERSITY 100% readable!)
    for (const [bx, bz, s] of [[12.6, 6.2, 1.25], [15.8, 6.4, 1.38], [9.6, 5.9, 0.82]]) {
      const shrub = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 1), hedgeDeepMat);
      shrub.scale.set(0.95, 1.15, 0.95);
      shrub.position.set(bx, 0.35 + s * 0.85, bz);
      shrub.castShadow = true;
      univ.add(shrub);
    }
    for (const [rx, rz, rs] of [[18.6, 6.4, 1.35], [10.8, 6.8, 0.85], [-8.5, 16.5, 1.45], [-2.5, 17.8, 1.25], [4.5, 16.8, 1.35]]) {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(rs, 1), marbleDarkMat);
      rock.scale.set(1.28, 0.72, 1.0);
      rock.position.set(rx, 0.35 + rs * 0.36, rz);
      rock.rotation.y = rx * 0.5;
      rock.castShadow = true;
      univ.add(rock);
    }

    // Foreground Japanese garden sculpted pine trees & stone lantern (just like uploaded_media_1!)
    for (const [px, pz, ph, sd] of [[-11.2, 17.2, 3.6, 1.5], [-4.2, 18.2, 3.2, 3.1], [3.6, 17.5, 3.4, 4.7], [22.8, 6.5, 5.2, 6.2]]) {
      const sp = createSculptedPine(ph, darkWoodMat, pineFoliageMat, sd);
      sp.position.set(px, 0.32, pz);
      univ.add(sp);
    }
    const gLanternPost = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 1.65, 8), stonePlinthMat);
    gLanternPost.position.set(-10.2, 1.15, 15.8);
    const gLanternBox = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.42, 6), warmLanternMat);
    gLanternBox.position.set(-10.2, 2.18, 15.8);
    const gLanternCap = new THREE.Mesh(new THREE.ConeGeometry(0.68, 0.42, 6), stonePlinthMat);
    gLanternCap.position.set(-10.2, 2.58, 15.8);
    univ.add(gLanternPost, gLanternBox, gLanternCap);

    // Side Campus Accents: Palm grove & compact athletic track tucked cleanly to the East side (+X)
    for (let pz = -14; pz <= 8; pz += 5.5) {
      const palm = createPalmTree(7.8, palmTrunkMat, palmFrondMat);
      palm.position.set(28.5, 0.35, pz);
      univ.add(palm);
    }
    const trackOuter = new THREE.Shape();
    trackOuter.absarc(-5.5, 0, 5.6, Math.PI / 2, (Math.PI * 3) / 2, false);
    trackOuter.absarc(5.5, 0, 5.6, -Math.PI / 2, Math.PI / 2, false);
    trackOuter.closePath();
    const trackHole = new THREE.Path();
    trackHole.absarc(-5.5, 0, 3.8, Math.PI / 2, (Math.PI * 3) / 2, false);
    trackHole.absarc(5.5, 0, 3.8, -Math.PI / 2, Math.PI / 2, false);
    trackHole.closePath();
    trackOuter.holes.push(trackHole);
    const trackGeo = new THREE.ExtrudeGeometry(trackOuter, { depth: 0.1, bevelEnabled: false });
    trackGeo.rotateX(-Math.PI / 2);
    const trackMesh = new THREE.Mesh(trackGeo, new THREE.MeshStandardMaterial({ color: '#c55b46', roughness: 0.86 }));
    trackMesh.position.set(27.5, 0.38, 17.5);
    trackMesh.receiveShadow = true;
    univ.add(trackMesh);

    addDuskPointLight(univ, -3, 7.2, 4, '#ffbe66', 54, 62);
    addDuskPointLight(univ, 14.5, 7.5, 7, '#ffc674', 34, 42);
  }

  // =========================================================================
  // 6. 山海臨海小站（多良車站感 — 紅欄杆與海風風鈴）
  // =========================================================================
  const windChimes = [];
  {
    const stPos = new THREE.Vector3();
    const stTan = new THREE.Vector3();
    railway.sampleAt(0.19, stPos, stTan);
    const up = new THREE.Vector3(0, 1, 0);
    const right = new THREE.Vector3().crossVectors(stTan, up).normalize();
    const oceanDir = right.clone().multiplyScalar(-1);

    const station = new THREE.Group();
    station.position.copy(stPos).addScaledVector(oceanDir, 3.7);
    station.position.y = stPos.y - 0.15;
    station.lookAt(station.position.clone().add(stTan));
    group.add(station);

    const plat = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.4, 24), stonePlinthMat);
    plat.position.y = -0.3;
    plat.castShadow = true;
    plat.receiveShadow = true;
    station.add(plat);

    const yellowLine = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.04, 23.2),
      new THREE.MeshStandardMaterial({ color: '#f2c738', roughness: 0.7 })
    );
    yellowLine.position.set(-1.32, 0.41, 0);
    station.add(yellowLine);

    const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 23.6), redRailMat);
    topRail.position.set(1.56, 1.48, 0);
    const midRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 23.6), redRailMat);
    midRail.position.set(1.56, 0.96, 0);
    station.add(topRail, midRail);

    for (let z = -11.4; z <= 11.4; z += 1.9) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.15, 0.09), redRailMat);
      post.position.set(1.56, 0.95, z);
      post.castShadow = true;
      station.add(post);
    }

    const awningMat = new THREE.MeshStandardMaterial({ color: '#396f62', roughness: 0.75 });
    const awning = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.18, 8.6), awningMat);
    awning.position.set(0.15, 3.25, 0);
    awning.rotation.z = -0.14;
    awning.castShadow = true;
    station.add(awning);

    for (const pz of [-3.6, 3.6]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.9, 6), timberMat);
      p.position.set(0.9, 1.85, pz);
      station.add(p);
    }

    const bench = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.45, 3.8), warmTimberMat);
    bench.position.set(0.65, 0.65, 0);
    station.add(bench);

    const signTex = makeSignTexture('山海駅 · 花蓮', 'SHANHAI COASTAL STOP');
    const signMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.9, 2.4),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.55 })
    );
    signMesh.position.set(0.95, 2.35, -7.2);
    station.add(signMesh);

    const chimeMat = new THREE.MeshStandardMaterial({ color: '#e6c978', roughness: 0.3, metalness: 0.65 });
    const stripMat = new THREE.MeshStandardMaterial({ color: '#fff3e8', roughness: 0.8, side: THREE.DoubleSide });
    for (let i = 0; i < 3; i++) {
      const pivot = new THREE.Group();
      pivot.position.set(-0.85, 3.12, -2.4 + i * 2.4);
      const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 0.24, 8), chimeMat);
      bell.position.y = -0.22;
      const ribbon = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.52), stripMat);
      ribbon.position.y = -0.62;
      pivot.add(bell, ribbon);
      station.add(pivot);
      windChimes.push({ pivot, phase: i * 1.4 });
    }

    const stLamp = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), warmLanternMat);
    stLamp.position.set(0.2, 2.98, 0);
    station.add(stLamp);
    addDuskPointLight(station, 0.2, 2.7, 0, '#ffbf64', 22, 28);
  }

  // =========================================================================
  // 7. 白色海岸燈塔（Offshore Coastal Lighthouse）
  // =========================================================================
  let lighthouseBeamPivot = null;
  let lighthouseBeamMat = null;
  {
    const lh = new THREE.Group();
    const lhY = Math.max(4.4, getTerrainHeight(LIGHTHOUSE_POS[0], LIGHTHOUSE_POS[2]));
    lh.position.set(LIGHTHOUSE_POS[0], lhY - 0.3, LIGHTHOUSE_POS[2]);
    group.add(lh);

    const lhBase = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 5.4, 2.4, 12), stonePlinthMat);
    lhBase.position.y = 1.2;
    lh.add(lhBase);

    const cottage = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.1, 4.2), whiteWallMat);
    cottage.position.set(-4.2, 2.1, 1.5);
    cottage.castShadow = true;
    const cotRoof = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.5, 4.6), redRailMat);
    cotRoof.position.set(-4.2, 3.85, 1.5);
    lh.add(cottage, cotRoof);

    const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.8, 17.5, 16), whiteWallMat);
    tower.position.y = 11.0;
    tower.castShadow = true;
    tower.receiveShadow = true;
    lh.add(tower);

    const gallery = new THREE.Mesh(new THREE.CylinderGeometry(2.45, 2.2, 0.55, 16), darkTileMat);
    gallery.position.y = 19.9;
    const lanternGlass = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 2.4, 14), warmLanternMat);
    lanternGlass.position.y = 21.3;
    const cupola = new THREE.Mesh(new THREE.SphereGeometry(1.65, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), redRailMat);
    cupola.position.y = 22.5;
    lh.add(gallery, lanternGlass, cupola);

    lighthouseBeamPivot = new THREE.Group();
    lighthouseBeamPivot.position.y = 21.3;
    lighthouseBeamMat = new THREE.MeshBasicMaterial({
      color: '#ffd984',
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    });
    const coneGeo = new THREE.ConeGeometry(9.5, 76, 18, 1, true);
    coneGeo.rotateX(Math.PI / 2);
    coneGeo.translate(0, 0, 38);
    const beam1 = new THREE.Mesh(coneGeo, lighthouseBeamMat);
    const beam2 = new THREE.Mesh(coneGeo, lighthouseBeamMat);
    beam2.rotation.y = Math.PI;
    lighthouseBeamPivot.add(beam1, beam2);
    lh.add(lighthouseBeamPivot);

    addDuskPointLight(lh, 0, 21.3, 0, '#ffd478', 58, 95);
  }

  function update(dt, elapsed, dusk, windStrength) {
    const glow = THREE.MathUtils.smoothstep(dusk, 0.22, 0.85);
    warmWinMat.emissiveIntensity = glow * 1.45;
    glassDarkMat.emissiveIntensity = glow * 0.95;
    warmLanternMat.emissiveIntensity = 0.15 + glow * 2.1;

    for (let i = 0; i < duskLights.length; i++) {
      duskLights[i].light.intensity = duskLights[i].maxIntensity * glow;
    }

    if (lighthouseBeamPivot) {
      lighthouseBeamPivot.rotation.y += dt * 0.65;
      lighthouseBeamMat.opacity = glow * 0.26;
    }

    for (let i = 0; i < windChimes.length; i++) {
      const wc = windChimes[i];
      wc.pivot.rotation.z = Math.sin(elapsed * (2.6 + windStrength * 1.4) + wc.phase) * (0.14 + windStrength * 0.24);
      wc.pivot.rotation.x = Math.cos(elapsed * 2.1 + wc.phase) * (0.06 + windStrength * 0.1);
    }

    // Gentle wind ripple on Tzu Chi University's three rooftop flags
    const windAmp = 0.08 + windStrength * 0.14;
    const waveSpeed = 4.2 + windStrength * 2.6;
    for (let i = 0; i < wavingFlags.length; i++) {
      const f = wavingFlags[i];
      const posAttr = f.mesh.geometry.attributes.position;
      const base = f.basePos;
      for (let v = 0; v < posAttr.count; v++) {
        const bx = base[v * 3];
        const by = base[v * 3 + 1];
        const t = bx / 2.3; // 0 at pole -> 1 at fly end
        const zOff = Math.sin(bx * 2.6 - elapsed * waveSpeed + f.phase) * windAmp * t * t;
        posAttr.setXYZ(v, bx, by, zOff);
      }
      posAttr.needsUpdate = true;
    }
  }

  return { group, update };
}
