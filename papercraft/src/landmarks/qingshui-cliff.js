/**
 * Landmark 4: 清水斷崖 (Qingshui Cliff — Taroko National Park)
 * Translated from real reference photos into handcrafted layered cardstock:
 * - 5 parallel nested curved paper mountain capes ("nested paper sails", stepped ~10-15% in value)
 *   Upper zone: lush subtropical green forest silhouettes; Lower zone: dappled grey-white Taroko marble cliff strata
 * - Arched cardstock railway tunnel portal nestled at the cliff foot right over the track!
 * - White marble-veined die-cut monument「清水斷崖 · 太魯閣國家公園」with dark green-marble base pillars
 * - Layered scalloped cut-paper wave cards transitioning from turquoise shallows to deep cobalt Pacific
 */
import * as THREE from 'three';
import * as P2 from '../vendor/paperkit-2d.js';
import { makeCard, crossCard, extrudedLayerStack, paperMaterial, hinge } from '../vendor/paperkit-3d.js';
import { PALETTE } from '../palette.js';

export function buildQingshuiCliff(scene, paper, railway, { addHinge }) {
  const root = new THREE.Group();
  root.name = 'landmark-qingshui-cliff';
  scene.add(root);

  const wavePivots = [];

  // 1) 5 Nested Curved Paper Mountain Sails (多層平行嵌套弧形紙山岬 — matching photo 1 & 4!)
  // Ordered back (tallest, deepest blue-green) to front (lower, warmer bright marble + emerald forest)
  const sailSpecs = [
    { x: -12, z: -61, w: 34, h: 17.5, yaw: 0.18, forest: '#3d5e4c', marble: '#8e9694', seed: 901, order: 0.9 },
    { x:   2, z: -57, w: 32, h: 15.8, yaw: 0.24, forest: '#476b4f', marble: '#9ea5a2', seed: 902, order: 1.05 },
    { x:  14, z: -52, w: 28, h: 13.8, yaw: 0.34, forest: '#527952', marble: '#b0b5b0', seed: 903, order: 1.2 },
    { x:  23, z: -46, w: 22, h: 11.2, yaw: 0.48, forest: '#5f8756', marble: '#c2c5bf', seed: 904, order: 1.35 },
    { x:  29, z: -39, w: 15, h:  8.4, yaw: 0.66, forest: '#6d945c', marble: '#d2d4ce', seed: 905, order: 1.5 },
  ];

  sailSpecs.forEach((sp) => {
    const r = P2.rng(sp.seed);
    // Asymmetric dramatic plunging cliff silhouette: broad green summit on left, sheer marble drop into ocean on right!
    const pts = [[-sp.w * 0.5, 0], [sp.w * 0.5, 0]];
    const n = 22;
    for (let i = 0; i <= n; i++) {
      const t = i / n; // 0 right coastal drop -> 1 left summit ridge
      const x = sp.w * (0.5 - t);
      const ridgeEnv = Math.pow(Math.max(0, Math.sin(Math.pow(Math.max(0, t), 0.72) * Math.PI)), 0.78);
      const bumps = 1 + 0.11 * Math.sin(t * 9.5 + sp.seed) + 0.06 * Math.cos(t * 17);
      const y = Math.max(0.25, sp.h * ridgeEnv * bumps);
      pts.push([x, y]);
    }
    const roughPts = P2.roughen(pts, r, { amp: 0.14, step: 0.75 }).map(([x, y]) => [x, y < 0.15 ? 0 : y]);

    const sailPaint = (P) => {
      const { x0, y0, w, h } = P.box;
      // Lower half: dappled grey-white Taroko marble strata (photo 1 & 4!)
      P.gradient(P2.shade(sp.marble, 0.08), P2.shade(sp.marble, -0.18), 0.6);
      P.felt(0.85);

      // Diagonal fractured marble facets & pale veins
      P.layer((g) => {
        for (let k = 0; k < 8; k++) {
          const sx = x0 + (k + 0.3) * (w / 8);
          g.beginPath();
          g.moveTo(sx, y0);
          g.lineTo(sx + w * 0.14, y0);
          g.lineTo(sx + w * 0.05, y0 + h * (0.38 + (k % 3) * 0.1));
          g.lineTo(sx - w * 0.06, y0 + h * 0.28);
          g.closePath();
          g.fill();
        }
      }, P2.shade(sp.marble, -0.22), { depth: 0.55, lip: 0.5, shadow: 0.65 });

      // Crisp pale marble veins across cliff base
      P.draw((g) => {
        g.strokeStyle = 'rgba(246, 244, 236, 0.52)';
        g.lineWidth = 0.11;
        for (let k = 0; k < 7; k++) {
          const sx = x0 + w * (0.14 + k * 0.12);
          g.beginPath();
          g.moveTo(sx, y0 + 0.2);
          g.lineTo(sx - 0.8, y0 + h * 0.24);
          g.lineTo(sx + 0.4, y0 + h * 0.46);
          g.stroke();
        }
      });

      // Upper zone: lush layered subtropical green forest canopy draping down the ridges!
      P.layer((g) => {
        g.beginPath();
        g.moveTo(x0 - 1, y0 + h + 1);
        g.lineTo(x0 + w + 1, y0 + h + 1);
        g.lineTo(x0 + w + 1, y0 + h * 0.28);
        for (let i = 14; i >= 0; i--) {
          const u = i / 14;
          const cx = x0 + u * w;
          const dip = h * (0.30 + 0.16 * Math.sin(u * 11 + sp.seed) + 0.18 * (1 - u));
          g.lineTo(cx, y0 + dip);
        }
        g.closePath();
        g.fill();
      }, sp.forest, { depth: 0.85, lip: 0.7, shadow: 0.8 });

      // Sunlit canopy highlight lobes along the mountain crest
      P.layer((g) => {
        const rr = P.r;
        for (let i = 0; i < 24; i++) {
          const u = 0.08 + rr() * 0.82;
          const lx = x0 + u * w;
          const ly = y0 + h * (0.48 + rr() * 0.42);
          g.fillStyle = i % 3 === 0 ? P2.shade(sp.forest, 0.22) : P2.shade(sp.forest, -0.14);
          P2.fillLeaf(g, lx, ly, 1.35 + rr() * 0.7, -0.4 + rr() * 1.4, 0.42);
        }
      }, P2.shade(sp.forest, 0.18), { depth: 0.55, lip: 0.55, shadow: 0.5 });

      P.innerShade(PALETTE.ink, { alpha: 0.22, blurPx: 12 });
    };

    const card = makeCard(roughPts, {
      paint: sailPaint, paper, seed: sp.seed,
      thickness: 0.18, edgeWidth: 0.09, pxPerUnit: 24, back: 'kraft',
    });
    const h = hinge(card, { at: new THREE.Vector3(sp.x, 0.02, sp.z), yaw: sp.yaw, open: 0, size: 0.9, rest: (sp.seed % 2 ? 1 : -1) * 0.02 });
    h.order = sp.order;
    h.swayAmp = 0;
    root.add(h.group);
    addHinge(h);
  });

  // 2) Arched Cardstock Railway Tunnel Portal nestled directly over the Qingshui Cliff track!
  const tunnelSample = railway.sampleAt(railway.uCliffTunnel);
  const tunnelYaw = Math.atan2(tunnelSample.tan.x, tunnelSample.tan.z);
  const tunnelOuter = [
    [-3.9, 0], [3.9, 0], [3.6, 3.8], [2.4, 5.4], [0, 6.1], [-2.4, 5.4], [-3.6, 3.8],
  ];
  // Generous clearance hole for the 2.42-wide, 3.5-tall Blue Train!
  const tunnelArch = [];
  tunnelArch.push([-1.85, 0.05], [1.85, 0.05], [1.85, 2.55]);
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * Math.PI;
    tunnelArch.push([Math.cos(a) * 1.85, 2.55 + Math.sin(a) * 1.85]);
  }
  const tunnelPaint = (P) => {
    const { x0, y0, w, h } = P.box;
    P.gradient('#c2c4be', '#979b96', 0.6);
    P.felt(0.8);
    P.marks('brick', { color: PALETTE.ink, alpha: 0.24, size: 0.14, density: 0.9 });
    // Lush overhanging paper greenery crest on top of tunnel portal
    P.layer((g) => {
      g.beginPath();
      g.moveTo(-3.8, 3.9); g.quadraticCurveTo(0, 6.4, 3.8, 3.9);
      g.quadraticCurveTo(2.0, 4.6, 0, 4.75); g.quadraticCurveTo(-2.0, 4.6, -3.8, 3.9);
      g.closePath(); g.fill();
    }, PALETTE.cliffForestMid, { depth: 0.65, lip: 0.6, shadow: 0.65 });
    // Painted arch keystone ring
    P.draw((g) => {
      g.strokeStyle = '#6f736e';
      g.lineWidth = 0.28;
      g.beginPath();
      g.arc(0, 2.55, 2.02, 0, Math.PI);
      g.stroke();
    });
  };
  const tunnelGroup = new THREE.Group();
  const frontPortal = makeCard(tunnelOuter, {
    paint: tunnelPaint, paper, seed: 915, thickness: 0.24, edgeWidth: 0.07, pxPerUnit: 38, holes: [tunnelArch], back: 'mirror',
  });
  const backPortal = frontPortal.clone();
  frontPortal.position.z = 1.65;
  backPortal.position.z = -1.65;
  // Curved marble cardstock barrel vault spanning between front & back portals
  const vaultGeo = new THREE.CylinderGeometry(2.15, 2.15, 3.3, 14, 1, true, 0, Math.PI);
  vaultGeo.rotateZ(Math.PI / 2);
  vaultGeo.rotateY(Math.PI / 2);
  const vaultMat = paperMaterial({ color: '#979c97', map: paper.map, normalMap: paper.normalMap, normalScale: 0.45, side: THREE.DoubleSide });
  const vault = new THREE.Mesh(vaultGeo, vaultMat);
  vault.position.y = 2.55;
  vault.castShadow = true;
  tunnelGroup.add(frontPortal, backPortal, vault);

  const th = hinge(tunnelGroup, {
    at: new THREE.Vector3(tunnelSample.pos.x, 0.02, tunnelSample.pos.z),
    yaw: tunnelYaw, open: 0, size: 0.62, rest: 0,
  });
  th.order = 1.55;
  th.swayAmp = 0;
  root.add(th.group);
  addHinge(th);

  // 3) Iconic White Marble-Veined Stele「清水斷崖 · 太魯閣國家公園」(photo 2!)
  // Rounded upper-right corner white marble slab flanked by dark green-black marble pillar blocks!
  const stelePts = [
    [-2.4, 0], [2.4, 0], [2.4, 1.55], [2.25, 2.15], [1.75, 2.65], [1.05, 2.85], [-2.4, 2.85],
  ];
  const stelePaint = (P) => {
    const { x0, y0, w, h } = P.box;
    P.gradient('#ecece6', '#d6d8d4', 0.5);
    P.felt(0.7);
    // Natural grey Hualien marble veins across the white stone!
    P.draw((g) => {
      g.strokeStyle = 'rgba(120, 128, 128, 0.34)';
      g.lineWidth = 0.08;
      g.beginPath(); g.moveTo(-2.1, 0.3); g.quadraticCurveTo(-0.4, 1.4, 1.9, 2.5); g.stroke();
      g.lineWidth = 0.05;
      g.beginPath(); g.moveTo(-1.2, 2.7); g.quadraticCurveTo(0.2, 1.5, 2.2, 0.7); g.stroke();
      g.beginPath(); g.moveTo(-2.2, 1.6); g.quadraticCurveTo(-0.8, 1.8, 0.6, 0.3); g.stroke();

      // Calligraphy「清水斷崖」&「太魯閣國家公園」(matching photo 2 layout!)
      g.save();
      g.scale(1, -1);
      g.fillStyle = '#2d2926';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = 'bold 0.72px "Songti TC", "Noto Serif TC", Georgia, serif';
      g.fillText('清  水  斷  崖', -0.15, -1.96);
      g.font = 'bold 0.34px "Songti TC", "Noto Serif TC", Georgia, serif';
      g.fillText('太 魯 閣 國 家 公 園', 0.48, -0.88);
      g.restore();
    });

    // Dark serpentine-green marble support pillars at left edge & lower center (exact detail from photo 2!)
    P.layer((g) => {
      g.fillRect(-2.45, 0, 0.62, 1.95);
      g.fillRect(-0.42, 0, 0.68, 0.62);
    }, '#34423f', { depth: 0.45, lip: 0.4, shadow: 0.6 });
  };
  const steleCard = makeCard(stelePts, {
    paint: stelePaint, paper, seed: 924, thickness: 0.26, edgeWidth: 0.06, pxPerUnit: 72, back: 'kraft',
  });
  steleCard.scale.setScalar(1.18);
  const steleH = hinge(steleCard, { at: new THREE.Vector3(10.0, 0.02, -30.6), yaw: 0.30, open: 0, size: 0.42, rest: 0.02 });
  steleH.order = 1.68;
  steleH.swayAmp = 0;
  root.add(steleH.group);
  addHinge(steleH);

  // 4) Layered Scalloped Cut-Paper Pacific Wave Strips along the Turquoise Qingshui Cove!
  const waveSpecs = [
    { x: 34, z: -31, w: 12, h: 1.15, col: '#5cb4c2', yaw: 0.55, seed: 930 },
    { x: 39, z: -35, w: 14, h: 1.35, col: '#4595b4', yaw: 0.62, seed: 931 },
    { x: 46, z: -38, w: 15, h: 1.55, col: '#2f6f9b', yaw: 0.68, seed: 932 },
  ];
  waveSpecs.forEach((ws, idx) => {
    const pts = P2.shape.waves(P2.rng(ws.seed), { w: ws.w, h: ws.h, crests: 7 });
    const card = makeCard(pts, {
      paint: (P) => {
        P.gradient(P2.shade(ws.col, 0.14), P2.shade(ws.col, -0.14), 0.5);
        P.felt(0.55);
        // Creamy scalloped wave crest foam strip
        P.layer((g) => g.fillRect(-ws.w / 2, ws.h * 0.62, ws.w, ws.h * 0.36), PALETTE.seaFoam, { depth: 0.35, lip: 0.5, shadow: 0.35 });
      },
      paper, seed: ws.seed, thickness: 0.08, edgeWidth: 0.05, pxPerUnit: 32, back: 'mirror',
    });
    const wh = hinge(card, { at: new THREE.Vector3(ws.x, 0.02, ws.z), yaw: ws.yaw, open: 0, size: 0.3, rest: -0.12 });
    wh.order = 1.75 + idx * 0.08;
    wh.swayAmp = 0;
    root.add(wh.group);
    addHinge(wh);
    wavePivots.push({ h: wh, phase: idx * 1.6 });
  });

  function update(time) {
    for (const w of wavePivots) {
      w.h.sway = Math.sin(time * 1.45 + w.phase) * 0.065;
    }
  }

  return { root, update };
}
