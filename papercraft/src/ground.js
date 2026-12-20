/**
 * Giant continuous printed cardstock ground plane (280 x 240 units + 1200x1200 outer skirt)
 * obeying Papercraft Laws 6, 7 & 9:
 * - No visible horizon, table edge, or book gutter in any view
 * - Watercolour washes with wet rims, torn-paper region borders with pale fibrous fringe
 * - Printed Pacific Ocean gradient (turquoise shallows -> deep cobalt) with drifting cream ripple dashes
 * - Printed Qixingtan pebble crescent, Jing Si Hall twin lotus ponds & granite plaza,
 *   Jing Si Abode grey brick courtyard & golden rice paddies, Tzu Chi Univ permeable grass-brick plaza,
 *   railway ballast bed, and coastal flower meadow.
 */
import * as THREE from 'three';
import * as P2 from './vendor/paperkit-2d.js';
import { paperMaterial } from './vendor/paperkit-3d.js';
import { PALETTE } from './palette.js';
import { coastX } from './railway.js';

export function buildPrintedGround(scene, renderer, paper, railway) {
  const bounds = { x0: -145, x1: 145, z0: -125, z1: 125 };
  const gw = bounds.x1 - bounds.x0;
  const gd = bounds.z1 - bounds.z0;
  const ppu = 11; // 3190 x 2750 — crisp & fast (~180 ms)
  const W = Math.round(gw * ppu);
  const H = Math.round(gd * ppu);

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext('2d');
  const rnd = P2.rng(2026);
  const X = (x) => (x - bounds.x0) * ppu;
  const Z = (z) => (z - bounds.z0) * ppu;

  // Helper: torn-edge cardstock polygon with pale fibrous paper rim
  const tornPoly = (pts, fill, fringe = 'rgba(248, 242, 228, 0.72)', fringeW = 0.22) => {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const [x0, z0] = pts[i];
      const [x1, z1] = pts[(i + 1) % pts.length];
      const L = Math.hypot(x1 - x0, z1 - z0);
      const n = Math.max(1, Math.ceil(L / 0.85));
      for (let k = 0; k < n; k++) {
        const t = k / n;
        const j = (rnd() - 0.5) * 0.28 + Math.sin((x0 + z0 + t * L) * 0.9) * 0.11;
        out.push([x0 + (x1 - x0) * t + j, z0 + (z1 - z0) * t + j]);
      }
    }
    g.beginPath();
    out.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z))));
    g.closePath();
    g.fillStyle = fill;
    g.fill();
    if (fringe) {
      g.strokeStyle = fringe;
      g.lineWidth = fringeW * ppu;
      g.stroke();
    }
  };

  // Helper: organic oval polygon
  const ovalPts = (cx, cz, rx, rz, n = 26, rot = 0) => {
    const pts = [];
    const c = Math.cos(rot), s = Math.sin(rot);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const wob = 1 + 0.07 * Math.sin(a * 3 + cx) + 0.04 * Math.cos(a * 5 - cz);
      const lx = Math.cos(a) * rx * wob;
      const lz = Math.sin(a) * rz * wob;
      pts.push([cx + lx * c - lz * s, cz + lx * s + lz * c]);
    }
    return pts;
  };

  // 1) Base coastal meadow cardstock wash
  g.fillStyle = PALETTE.meadowLight;
  g.fillRect(0, 0, W, H);

  // Soft 3-scale watercolour washes over the land
  const washCols = [PALETTE.meadowDark, PALETTE.meadowWarm, '#cfd8c2', '#e1dfcb'];
  for (const [n, r0, r1, a] of [[75, 160, 420, 0.28], [220, 50, 140, 0.18], [520, 14, 38, 0.11]]) {
    for (let i = 0; i < n; i++) {
      const x = rnd() * W * 0.72;
      const y = rnd() * H;
      const r = r0 + rnd() * (r1 - r0);
      const col = washCols[Math.floor(rnd() * washCols.length)];
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, P2.rgba(col, a * 0.55));
      gr.addColorStop(0.76, P2.rgba(col, a));
      gr.addColorStop(0.90, P2.rgba(P2.shade(col, -0.14), a * 1.15));
      gr.addColorStop(1, P2.rgba(col, 0));
      g.fillStyle = gr;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }

  // 2) Printed Pacific Ocean (East of coastline) with stepped torn depth sheets
  const buildSeaPoly = (offsetX) => {
    const pts = [];
    for (let z = bounds.z0 - 5; z <= bounds.z1 + 5; z += 3.5) {
      pts.push([coastX(z) + offsetX, z]);
    }
    pts.push([bounds.x1 + 5, bounds.z1 + 5], [bounds.x1 + 5, bounds.z0 - 5]);
    return pts;
  };

  // Qixingtan pebble crescent beach strip (just west of waterline)
  const pebbleBeach = [];
  for (let z = -34; z <= 32; z += 2.5) pebbleBeach.push([coastX(z) - 10.5 - 3.5 * Math.exp(-(((z - 2) / 18) ** 2)), z]);
  for (let z = 32; z >= -34; z -= 2.5) pebbleBeach.push([coastX(z) + 3.5, z]);
  tornPoly(pebbleBeach, PALETTE.pebbleLight, 'rgba(246, 240, 224, 0.85)', 0.25);

  // Subtle printed grey-white pebbles clustered along Qixingtan crescent
  for (let i = 0; i < 1350; i++) {
    const z = -30 + rnd() * 58;
    const cx = coastX(z);
    const x = cx - 10.5 + rnd() * 11.2;
    const rad = (0.14 + rnd() * 0.32) * ppu;
    g.fillStyle = rnd() < 0.45 ? PALETTE.pebbleMid : rnd() < 0.78 ? '#e3e4de' : PALETTE.pebbleDark;
    g.globalAlpha = 0.48 + rnd() * 0.35;
    g.beginPath();
    g.ellipse(X(x), Z(z), rad * 1.35, rad * 0.85, rnd() * Math.PI, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;

  // Stepped Pacific Ocean layers: foam rim -> turquoise shallow -> mid Pacific -> deep cobalt
  tornPoly(buildSeaPoly(-0.6), PALETTE.seaFoam, 'rgba(250, 248, 240, 0.85)', 0.18);
  tornPoly(buildSeaPoly(1.6), PALETTE.seaShallow, 'rgba(244, 246, 240, 0.78)', 0.22);
  tornPoly(buildSeaPoly(13.5), PALETTE.seaMid, 'rgba(195, 228, 232, 0.45)', 0.24);
  tornPoly(buildSeaPoly(28.0), PALETTE.seaDeep, 'rgba(130, 185, 210, 0.32)', 0.26);
  tornPoly(buildSeaPoly(56.0), PALETTE.seaAbyss, 'rgba(90, 145, 185, 0.22)', 0.26);

  // Printed cream paper ripple dashes across the Pacific
  g.lineCap = 'round';
  for (let i = 0; i < 680; i++) {
    const z = bounds.z0 + 8 + rnd() * (gd - 16);
    const minX = coastX(z) + 3.2;
    const x = minX + rnd() * (bounds.x1 - minX - 4);
    const len = (0.9 + rnd() * 2.4) * ppu;
    const nearShore = x - minX < 18;
    g.strokeStyle = nearShore ? 'rgba(248, 245, 234, 0.68)' : 'rgba(218, 236, 242, 0.38)';
    g.lineWidth = (nearShore ? 0.14 : 0.10) * ppu;
    g.beginPath();
    g.moveTo(X(x), Z(z) - len * 0.5);
    g.quadraticCurveTo(X(x) - 0.22 * ppu, Z(z), X(x), Z(z) + len * 0.5);
    g.stroke();
  }

  // Soft shoreline foam dashes hugging the crescent
  g.strokeStyle = 'rgba(250, 247, 238, 0.82)';
  g.lineWidth = 0.24 * ppu;
  g.setLineDash([1.6 * ppu, 1.1 * ppu]);
  g.beginPath();
  for (let z = bounds.z0 + 4; z <= bounds.z1 - 4; z += 2) {
    const px = X(coastX(z) + 2.2), pz = Z(z);
    if (z === bounds.z0 + 4) g.moveTo(px, pz);
    else g.lineTo(px, pz);
  }
  g.stroke();
  g.setLineDash([]);

  // 3) Landmark Grounds (printed directly into the cardstock page — Law 9)

  // 3a. 花蓮慈濟靜思精舍 — Golden rice paddies, vegetable plots, and grey herringbone courtyard
  // Surrounding golden rice paddy patches (NW valley around (-22, -17))
  const ricePatches = [
    [[-40, -28], [-27, -29], [-28, -22], [-39, -20]],
    [[-38, -18], [-30, -19], [-31, -8], [-40, -9]],
    [[-16, -32], [-2, -31], [-3, -23], [-15, -24]],
    [[-13, -22], [-3, -21], [-4, -12], [-14, -13]],
  ];
  ricePatches.forEach((poly, idx) => {
    tornPoly(poly, idx % 2 === 0 ? PALETTE.riceGold : PALETTE.riceGreen, 'rgba(245, 238, 218, 0.65)', 0.16);
    // Printed furrow lines inside each rice / vegetable bed
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const [px, pz] of poly) { x0 = Math.min(x0, px); x1 = Math.max(x1, px); z0 = Math.min(z0, pz); z1 = Math.max(z1, pz); }
    g.strokeStyle = P2.rgba(PALETTE.ink, 0.16);
    g.lineWidth = 0.08 * ppu;
    for (let rz = z0 + 0.9; rz < z1 - 0.8; rz += 0.95) {
      g.beginPath();
      g.moveTo(X(x0 + 0.9), Z(rz));
      g.lineTo(X(x1 - 0.9), Z(rz));
      g.stroke();
    }
  });

  // Abode grey brick courtyard
  const abodePlaza = ovalPts(-22, -13, 12.2, 9.6, 22, 0.22);
  tornPoly(abodePlaza, PALETTE.plazaBrick, 'rgba(246, 240, 228, 0.72)', 0.18);
  // Printed grey herringbone brick ticks inside Abode courtyard
  g.strokeStyle = P2.rgba(PALETTE.ink, 0.15);
  g.lineWidth = 0.06 * ppu;
  for (let gx = -32; gx <= -12; gx += 1.0) {
    for (let gz = -21; gz <= -5; gz += 0.75) {
      if (Math.hypot((gx + 22) / 11.2, (gz + 13) / 8.8) > 1) continue;
      g.strokeRect(X(gx), Z(gz), 0.75 * ppu, 0.45 * ppu);
    }
  }

  // 3b. 花蓮靜思堂 — Light granite forecourt & twin lotus ponds at (-17, 10)
  const hallPlaza = ovalPts(-16, 13, 14.5, 11.5, 24, 0.30);
  tornPoly(hallPlaza, PALETTE.plazaStone, 'rgba(248, 243, 232, 0.8)', 0.20);
  // Subtle granite tile grid
  g.strokeStyle = P2.rgba(PALETTE.ink, 0.13);
  g.lineWidth = 0.06 * ppu;
  for (let gx = -29; gx <= -3; gx += 1.6) {
    for (let gz = 3; gz <= 23; gz += 1.6) {
      if (Math.hypot((gx + 16) / 13.5, (gz - 13) / 10.5) > 1) continue;
      g.strokeRect(X(gx), Z(gz), 1.55 * ppu, 1.55 * ppu);
    }
  }
  // Twin printed lotus ponds flanking the front ramps of Jing Si Hall
  const pondL = ovalPts(-22.5, 17.8, 3.6, 2.2, 18, 0.35);
  const pondR = ovalPts(-10.5, 13.5, 3.6, 2.2, 18, 0.35);
  for (const pond of [pondL, pondR]) {
    tornPoly(pond, '#598d89', 'rgba(222, 224, 214, 0.85)', 0.16);
    // Printed lily pads & tiny pink lotus buds
    let cx = 0, cz = 0;
    for (const [px, pz] of pond) { cx += px / pond.length; cz += pz / pond.length; }
    for (let k = 0; k < 10; k++) {
      const a = rnd() * Math.PI * 2;
      const d = 0.5 + rnd() * 1.5;
      const lx = cx + Math.cos(a) * d * 1.2;
      const lz = cz + Math.sin(a) * d * 0.7;
      g.fillStyle = PALETTE.foliageMid;
      g.beginPath();
      g.arc(X(lx), Z(lz), (0.28 + rnd() * 0.14) * ppu, 0.2, Math.PI * 1.9);
      g.fill();
      if (k % 3 === 0) {
        g.fillStyle = PALETTE.lotusPink;
        g.beginPath();
        g.arc(X(lx + 0.08), Z(lz), 0.15 * ppu, 0, Math.PI * 2);
        g.fill();
      }
    }
  }

  // 3c. 慈濟大學 — Permeable grass-brick forecourt plaza at (-58, 22)
  const univPlaza = ovalPts(-56, 25, 14.5, 11.2, 24, 0.42);
  tornPoly(univPlaza, PALETTE.grassBrick, 'rgba(244, 240, 228, 0.78)', 0.20);
  // Signature permeable grass-brick grid (grey stone blocks with moss-green seams from photo 0!)
  for (let gx = -68; gx <= -44; gx += 1.05) {
    for (let gz = 15; gz <= 35; gz += 1.05) {
      if (Math.hypot((gx + 56) / 13.4, (gz - 25) / 10.2) > 1) continue;
      g.fillStyle = rnd() < 0.5 ? '#c6c5bd' : '#b7b8b0';
      g.fillRect(X(gx) + 1.4, Z(gz) + 1.4, 0.78 * ppu, 0.78 * ppu);
    }
  }

  // 3d. 山海小站花坡 — Golden daylily meadow wash along south curve
  const flowerMeadow = ovalPts(7, 38, 22, 10.5, 26, -0.1);
  tornPoly(flowerMeadow, '#d8dcba', 'rgba(246, 242, 226, 0.72)', 0.18);

  // Connecting warm cream footpaths between landmarks
  const drawFootpath = (pts, w = 2.2) => {
    const pl = P2.pathLine(pts, { step: 1.0 }).pts;
    g.strokeStyle = 'rgba(244, 238, 222, 0.78)';
    g.lineWidth = (w + 0.7) * ppu;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    pl.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z))));
    g.stroke();

    g.strokeStyle = '#d6cdb8';
    g.lineWidth = w * ppu;
    g.stroke();
  };
  drawFootpath([[-22, -6], [-18, 2], [-15, 10]], 2.2);
  drawFootpath([[-10, 16], [2, 14], [12, 10]], 2.0);
  drawFootpath([[-26, 18], [-44, 22], [-54, 25]], 2.1);

  // 4) Printed Railway Ballast Bed along the land sections of the closed loop
  const landTrackPts = railway.samples.map((s) => [s.pos.x, s.pos.z, s.elev]);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  // Soft pale torn outer fringe on land
  for (let pass = 0; pass < 2; pass++) {
    g.strokeStyle = pass === 0 ? 'rgba(246, 240, 226, 0.72)' : PALETTE.ballast;
    g.lineWidth = (pass === 0 ? 4.2 : 3.2) * ppu;
    g.beginPath();
    let drawing = false;
    for (let i = 0; i <= landTrackPts.length; i++) {
      const [x, z, elev] = landTrackPts[i % landTrackPts.length];
      if (elev < 0.65) {
        if (!drawing) { g.moveTo(X(x), Z(z)); drawing = true; }
        else g.lineTo(X(x), Z(z));
      } else {
        drawing = false;
      }
    }
    g.stroke();
  }

  // 5) Drifted grass ticks & tiny wildflower dots across the meadow (never a uniform grid!)
  const driftMask = P2.tileNoise(256, 9, rnd);
  const maskAt = (x, y) => driftMask[(Math.floor((y / H) * 256) & 255) * 256 + (Math.floor((x / W) * 256) & 255)];
  for (let i = 0; i < 3600; i++) {
    const px = rnd() * W;
    const py = rnd() * H;
    if (rnd() > (maskAt(px, py) > 0.62 ? 0.55 : 0.015)) continue;
    const wx = bounds.x0 + px / ppu;
    const wz = bounds.z0 + py / ppu;
    if (wx > coastX(wz) - 10) continue; // keep sea & pebble beach clean
    g.strokeStyle = rnd() < 0.7 ? 'rgba(84, 114, 72, 0.36)' : 'rgba(138, 120, 74, 0.30)';
    g.lineWidth = 0.09 * ppu;
    const len = (0.35 + rnd() * 0.45) * ppu;
    const lean = (rnd() - 0.5) * 0.35 * ppu;
    g.beginPath();
    g.moveTo(px, py);
    g.lineTo(px + lean, py - len);
    g.stroke();
  }

  // 6) Multiply cotton-rag cardstock fibre across the entire printed map!
  g.globalCompositeOperation = 'multiply';
  const pat = g.createPattern(paper.sheet, 'repeat');
  if (pat) {
    g.fillStyle = pat;
    g.fillRect(0, 0, W, H);
  }
  g.globalCompositeOperation = 'source-over';

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();

  const nrm = paper.normalMap.clone();
  nrm.repeat.set(gw / 6, gd / 6);
  nrm.needsUpdate = true;

  const groundMat = paperMaterial({ map: tex, normalMap: nrm, normalScale: 0.85 });
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(gw, gd), groundMat);
  sheet.rotation.x = -Math.PI / 2;
  sheet.position.set((bounds.x0 + bounds.x1) / 2, 0, (bounds.z0 + bounds.z1) / 2);
  sheet.receiveShadow = true;
  sheet.name = 'printed-ground';

  // Seamless outer ocean/land skirt below y = -0.04 so NO edge ever appears even from wide aerial views
  const skirtC = document.createElement('canvas');
  skirtC.width = 512;
  skirtC.height = 512;
  const sg = skirtC.getContext('2d');
  const sgr = sg.createLinearGradient(0, 0, 512, 0);
  sgr.addColorStop(0.0, PALETTE.meadowLight);
  sgr.addColorStop(0.51, PALETTE.meadowLight);
  sgr.addColorStop(0.55, PALETTE.seaDeep);
  sgr.addColorStop(1.0, PALETTE.seaAbyss);
  sg.fillStyle = sgr;
  sg.fillRect(0, 0, 512, 512);
  sg.globalCompositeOperation = 'multiply';
  sg.drawImage(paper.sheet, 0, 0, 512, 512);
  const skirtTex = new THREE.CanvasTexture(skirtC);
  skirtTex.colorSpace = THREE.SRGBColorSpace;
  const skirt = new THREE.Mesh(
    new THREE.PlaneGeometry(1400, 1400),
    paperMaterial({ map: skirtTex, normalMap: paper.normalMap, normalScale: 0.45 }),
  );
  skirt.rotation.x = -Math.PI / 2;
  skirt.position.set(16, -0.04, 0);
  skirt.receiveShadow = true;

  scene.add(sheet, skirt);
  return { sheet, skirt, bounds };
}
