/**
 * Coastal Flower Slope Halt Station (山海小站花坡), Slipstream-Reactive Daylilies & Grass,
 * Varied Slotted-Cross Hualien Trees, Far Western Central Mountain Paper Sails,
 * and Living Papercraft World (seabirds, drifting petals, dusk fireflies).
 */
import * as THREE from 'three';
import * as P2 from './vendor/paperkit-2d.js';
import { makeCard, crossCard, layeredCard, paperMaterial, hinge } from './vendor/paperkit-3d.js';
import { createLife } from './vendor/paper-life.js';
import { PALETTE } from './palette.js';
import { coastX } from './railway.js';

export function buildSceneryAndLife(scene, camera, paper, railway, { addHinge, registerGlow, registerLamp }) {
  const root = new THREE.Group();
  root.name = 'scenery';
  scene.add(root);

  const slipstreamCards = [];

  // ---------------------------------------------------------------------------
  // 1) 山海小站 (Coastal Flower-Slope Wooden Paper Halt Station) at (8, 33.2)
  // ---------------------------------------------------------------------------
  const stGroup = new THREE.Group();
  const deckMat = paperMaterial({ color: PALETTE.woodDeck, map: paper.map, normalMap: paper.normalMap, normalScale: 0.5 });
  const postMat = paperMaterial({ color: '#6b4528', map: paper.map, normalMap: paper.normalMap, normalScale: 0.4 });

  // Open timber platform deck + front steps
  const stDeck = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.48, 3.2), deckMat);
  stDeck.position.y = 0.24;
  stDeck.castShadow = stDeck.receiveShadow = true;
  stGroup.add(stDeck);

  // 4 Open timber shelter posts
  for (const px of [-3.3, 3.3]) {
    for (const pz of [-1.1, 1.1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.55, 0.22), postMat);
      post.position.set(px, 1.55, pz);
      post.castShadow = true;
      stGroup.add(post);
    }
  }

  // Printed wooden rear waiting wall with warm station ticket window & vintage clock
  const stWall = makeCard(P2.shape.rect(6.8, 2.45), {
    paint: (P) => {
      const { x0, y0, w, h } = P.box;
      P.gradient('#c69d6d', '#a67b4d', 0.55);
      P.felt(0.75);
      // Horizontal weatherboard planks
      P.draw((g) => {
        g.strokeStyle = P2.rgba(PALETTE.ink, 0.26);
        g.lineWidth = 0.03;
        for (let gy = y0 + 0.3; gy < y0 + h; gy += 0.34) {
          g.beginPath(); g.moveTo(x0, gy); g.lineTo(x0 + w, gy); g.stroke();
        }
      });
      // Glowing warm station window
      P.layer((g) => g.fillRect(-1.05, 0.72, 2.1, 1.15), '#5b3b24', { depth: 0.4, lip: 0.3, shadow: 0.5 });
      P.layer((g) => g.fillRect(-0.92, 0.84, 1.84, 0.92), '#f0cf88', { depth: 0.25, lip: 0.25, shadow: 0.35 });
      P.glow((g) => g.fillRect(-0.88, 0.88, 1.76, 0.84));
      // Cream railway sign board「山海小站 · 花蓮」
      P.layer((g) => g.fillRect(-1.85, 1.92, 3.7, 0.46), PALETTE.trainCream, { depth: 0.45, lip: 0.4, shadow: 0.5 });
      P.draw((g) => {
        g.save();
        g.scale(1, -1);
        g.fillStyle = PALETTE.trainBlueDark;
        g.font = 'bold 0.28px "Songti TC", "Noto Serif TC", Georgia, serif';
        g.textAlign = 'center';
        g.fillText('山 海 小 站  ·  花 蓮', 0, -2.06);
        g.restore();
      });
    },
    paper, seed: 1001, thickness: 0.12, edgeWidth: 0.05, pxPerUnit: 52, back: 'mirror', glowColor: PALETTE.glowWarm, glow: 0.32,
  });
  stWall.position.set(0, 0.48, -1.12);
  stGroup.add(stWall);

  // Sloped terracotta scalloped shingle cardstock roof
  const roofPanelPts = P2.shape.rect(8.8, 2.4);
  const stRoofPaint = (P) => {
    P.gradient('#c46842', '#9b4828', 0.6);
    P.felt(0.75);
    P.marks('scallop', { color: PALETTE.cream, alpha: 0.28, size: 0.14, density: 1.0 });
  };
  const roofFront = makeCard(roofPanelPts, { paint: stRoofPaint, paper, seed: 1004, thickness: 0.10, edgeWidth: 0.05, pxPerUnit: 34, back: 'kraft' });
  roofFront.rotation.x = -1.12;
  roofFront.position.set(0, 3.45, 0.1);
  const roofBack = roofFront.clone();
  roofBack.rotation.x = 1.12;
  roofBack.rotation.y = Math.PI;
  roofBack.position.set(0, 3.45, -0.1);
  stGroup.add(roofFront, roofBack);

  // Wooden waiting bench & warm station pole lamp
  const bench = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.42, 0.65), postMat);
  bench.position.set(0, 0.69, 0.25);
  bench.castShadow = true;
  stGroup.add(bench);

  const lampPost = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.0, 0.14), postMat);
  lampPost.position.set(4.55, 1.5, 0.85);
  lampPost.castShadow = true;
  const lampBulb = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.28, 0),
    paperMaterial({ color: '#f7d88e', emissive: PALETTE.glowWarm, emissiveIntensity: 0.45 }),
  );
  lampBulb.position.set(4.55, 3.08, 0.85);
  lampBulb.userData.setGlow = (v) => { lampBulb.material.emissiveIntensity = Math.max(0.35, v * 1.15); };
  stGroup.add(lampPost, lampBulb);
  registerGlow(stGroup);

  const stPos = new THREE.Vector3(8.0, 0.02, 33.4);
  const stH = hinge(stGroup, { at: stPos, yaw: 0.06, open: 0, size: 0.6, rest: 0 });
  stH.order = 2.75;
  stH.swayAmp = 0;
  root.add(stH.group);
  addHinge(stH);
  registerLamp(new THREE.Vector3(12.5, 3.1, 34.2), 1.05);

  // ---------------------------------------------------------------------------
  // 2) Slipstream-Reactive Golden Daylilies (金針花) & Trackside Grass Cards
  // ---------------------------------------------------------------------------
  const daylilyPts = P2.shape.mound(P2.rng(1020), { w: 2.35, h: 1.55, lobes: 6, depth: 0.16 });
  const daylilyMats = makeCard(daylilyPts, {
    paint: (P) => {
      const r = P.r;
      P.gradient('#6c9254', '#466a3c', 0.6);
      P.felt(0.75);
      // Fan of chunky green leaf blades
      P.layer((g) => {
        for (let i = -3; i <= 3; i++) {
          P2.fillLimb(g, i * 0.22, 0.02, i * 0.34, 0.62, i * 0.42, 1.28, 0.20, 0.07);
        }
      }, '#588248', { depth: 0.45, lip: 0.4, shadow: 0.5 });
      // Bold orange-gold Hualien daylily trumpet blossoms (金針花!)
      P.layer((g) => {
        for (let i = 0; i < 9; i++) {
          const fx = -0.88 + i * 0.22 + (r() - 0.5) * 0.12;
          const fy = 0.68 + r() * 0.66;
          g.fillStyle = i % 2 === 0 ? PALETTE.daylilyGold : PALETTE.daylilyAmber;
          P2.fillLeaf(g, fx, fy, 0.42, Math.PI * 0.5 + (r() - 0.5) * 0.9, 0.46);
          g.fillStyle = '#f8e6a2';
          g.beginPath(); g.arc(fx, fy, 0.08, 0, Math.PI * 2); g.fill();
        }
      }, PALETTE.daylilyGold, { depth: 0.55, lip: 0.65, shadow: 0.6 });
    },
    paper, seed: 1021, thickness: 0.06, edgeWidth: 0.045, pxPerUnit: 40, back: 'mirror',
  }).material;

  const grassTuftPts = P2.shape.mound(P2.rng(1025), { w: 1.85, h: 1.18, lobes: 5, depth: 0.18 });
  const grassTuftMats = makeCard(grassTuftPts, {
    paint: (P) => {
      P.gradient('#789c5b', '#4d7242', 0.6);
      P.felt(0.75);
      P.layer((g) => {
        for (let i = -2; i <= 2; i++) {
          P2.fillLimb(g, i * 0.24, 0.02, i * 0.34, 0.52, i * 0.46, 0.98, 0.22, 0.08);
        }
      }, '#94b36a', { depth: 0.4, lip: 0.5, shadow: 0.45 });
      // Tiny cream wildflowers
      P.layer((g) => {
        for (const [fx, fy] of [[-0.45, 0.72], [0.12, 0.88], [0.52, 0.66]]) {
          g.beginPath(); g.arc(fx, fy, 0.11, 0, Math.PI * 2); g.fill();
        }
      }, PALETTE.cream, { depth: 0.35, lip: 0.4, shadow: 0.4 });
    },
    paper, seed: 1026, thickness: 0.06, edgeWidth: 0.04, pxPerUnit: 38, back: 'mirror',
  }).material;

  // Line both sides of land railway segments with slipstream-reactive daylilies & grass tufts!
  const rnd = P2.rng(1040);
  const trackSamples = railway.samples;
  for (let i = 0; i < trackSamples.length; i += 4) {
    const s = trackSamples[i];
    if (s.elev > 0.42) continue; // skip sea bridge
    // Skip right inside the Qingshui tunnel mouth
    if (Math.hypot(s.pos.x - 18, s.pos.z + 36) < 6.0) continue;

    const right = new THREE.Vector3(-s.tan.z, 0, s.tan.x).normalize();
    const isFlowerZone = s.pos.z > 24 && s.pos.x > -24 && s.pos.x < 30;

    for (const side of [-1, 1]) {
      if (!isFlowerZone && rnd() < 0.46) continue;
      const offset = (isFlowerZone ? 2.55 : 2.85) + rnd() * (isFlowerZone ? 1.8 : 1.1);
      const px = s.pos.x + right.x * offset * side;
      const pz = s.pos.z + right.z * offset * side;
      if (px > coastX(pz) - 3.5) continue;

      const isDaylily = isFlowerZone || rnd() < 0.38;
      const card = makeCard(isDaylily ? daylilyPts : grassTuftPts, {
        materials: isDaylily ? daylilyMats : grassTuftMats,
        thickness: 0.06,
      });
      const sc = (isDaylily ? 0.82 : 0.78) + rnd() * 0.36;
      card.scale.setScalar(sc);
      // Align crease parallel to the railway track so tilting away from the passing train happens cleanly about the bottom hinge!
      const yaw = Math.atan2(right.x * side, right.z * side);
      const h = hinge(card, { at: new THREE.Vector3(px, 0.02, pz), yaw, open: 0, size: 0.24, rest: (rnd() - 0.5) * 0.06 });
      h.order = 1.6 + (i / trackSamples.length) * 1.4;
      h.swayAmp = 0.85;
      root.add(h.group);
      addHinge(h);

      slipstreamCards.push({
        h,
        x: px,
        z: pz,
        bend: 0,
        vel: 0,
      });
    }
  }

  // Extra lush golden daylily hill clusters on the south flower slope around 山海小站!
  for (let i = 0; i < 24; i++) {
    const px = -10 + rnd() * 34;
    const pz = 30.5 + rnd() * 14.5;
    if (railway.distToTrackXZ(px, pz).dist < 3.6) continue;
    if (Math.hypot(px - 8, pz - 33.4) < 5.8) continue; // keep station platform clear
    if (px > coastX(pz) - 5) continue;
    const card = makeCard(daylilyPts, { materials: daylilyMats, thickness: 0.06 });
    card.scale.setScalar(0.85 + rnd() * 0.45);
    const h = hinge(card, { at: new THREE.Vector3(px, 0.02, pz), yaw: (rnd() - 0.5) * 0.6, open: 0, size: 0.25, rest: (rnd() - 0.5) * 0.05 });
    h.order = 2.6 + rnd() * 0.4;
    h.swayAmp = 0.9;
    root.add(h.group);
    addHinge(h);
    slipstreamCards.push({ h, x: px, z: pz, bend: 0, vel: 0 });
  }

  // ---------------------------------------------------------------------------
  // 3) Varied Slotted-Cross Hualien Broadleaf Trees, Coastal Pines & Far Western Hills
  // ---------------------------------------------------------------------------
  // 3 seeded broadleaf tree variants (4-6% palette & silhouette variety, stamped fast via shared materials!)
  const treeVariants = [
    { crown: '#527e4d', leaf1: '#86ab62', leaf2: '#35593c', accent: '#e2a346', rx: 2.25, ry: 2.45, seed: 1101 },
    { crown: '#456f49', leaf1: '#739a5b', leaf2: '#2d4e37', accent: '#d87d52', rx: 2.05, ry: 2.65, seed: 1102 },
    { crown: '#658b52', leaf1: '#9bb86c', leaf2: '#3d6340', accent: '#f2dd96', rx: 2.40, ry: 2.25, seed: 1103 },
  ].map((tv) => {
    const pts = P2.shape.radial(P2.rng(tv.seed), {
      cx: 0, cy: tv.ry + 1.15, rx: tv.rx, ry: tv.ry, lobes: 6, depth: 0.16, stalk: { w: 0.64, base: 0 },
    });
    const paint = (P) => {
      const { y0, h } = P.box;
      const r = P.r;
      P.gradient(P2.shade(tv.crown, 0.14), P2.shade(tv.crown, -0.18), 0.7);
      P.felt(0.8);
      // Tapered branching trunk reaching into the crown
      P.layer((g) => {
        P2.fillLimb(g, 0, y0, 0.06, y0 + 1.4, 0, y0 + h * 0.62, 0.56, 0.16);
        P2.fillLimb(g, 0, y0 + h * 0.36, -0.55, y0 + h * 0.52, -1.1, y0 + h * 0.68, 0.22, 0.08);
        P2.fillLimb(g, 0, y0 + h * 0.40, 0.55, y0 + h * 0.56, 1.15, y0 + h * 0.72, 0.22, 0.08);
      }, '#66432a', { depth: 0.55, lip: 0.4, shadow: 0.55 });
      // Countable bold contrasting leaf motifs (~20 leaves)
      P.layer((g) => {
        for (let i = 0; i < 20; i++) {
          const a = r() * Math.PI * 2;
          const rad = 0.2 + r() * (tv.rx * 0.78);
          const lx = Math.cos(a) * rad;
          const ly = y0 + h * 0.62 + Math.sin(a) * rad * 0.85;
          g.fillStyle = i % 5 === 0 ? tv.accent : i % 2 === 0 ? tv.leaf1 : tv.leaf2;
          P2.fillLeaf(g, lx, ly, 0.65 + r() * 0.24, a + 0.4, 0.34);
        }
      }, tv.leaf1, { depth: 0.6, lip: 0.65, shadow: 0.65 });
      P.innerShade(PALETTE.ink, { alpha: 0.24, blurPx: 10 });
    };
    const mats = makeCard(pts, { paint, paper, seed: tv.seed, thickness: 0.08, edgeWidth: 0.07, pxPerUnit: 34, back: 'mirror' }).material;
    return { pts, mats };
  });

  // Tiered Hualien Conifer / Coastal Pine variant
  const coniferPts = [
    [-0.32, 0], [0.32, 0], [0.28, 0.95], [1.75, 1.05], [0.85, 2.15], [1.45, 2.25],
    [0.62, 3.45], [1.05, 3.55], [0.38, 4.65], [0, 5.45],
    [-0.38, 4.65], [-1.05, 3.55], [-0.62, 3.45], [-1.45, 2.25], [-0.85, 2.15], [-1.75, 1.05], [-0.28, 0.95],
  ];
  const coniferMats = makeCard(coniferPts, {
    paint: (P) => {
      P.fill('#35563d');
      P.felt(0.8);
      // 4 overlapping pine tiers with pale lit cut lips
      const tiers = [
        [[-1.7, 1.05], [1.7, 1.05], [0.8, 2.25], [-0.8, 2.25], '#3a5e41'],
        [[-1.4, 2.2], [1.4, 2.2], [0.6, 3.5], [-0.6, 3.5], '#456d49'],
        [[-1.05, 3.5], [1.05, 3.5], [0.35, 4.7], [-0.35, 4.7], '#537e52'],
        [[-0.55, 4.55], [0.55, 4.55], [0, 5.45], '#66925c'],
      ];
      tiers.forEach((t) => {
        const col = t[t.length - 1];
        P.layer(t.slice(0, -1), col, { depth: 0.6, lip: 0.7, shadow: 0.7, rim: 0.6 });
      });
      P.layer((g) => g.fillRect(-0.28, 0, 0.56, 1.08), '#5e3c24', { depth: 0.4, lip: 0.35, shadow: 0.4 });
    },
    paper, seed: 1120, thickness: 0.08, edgeWidth: 0.065, pxPerUnit: 34, back: 'mirror',
  }).material;

  // Landmark exclusion zones so ZERO trees overlap buildings, plazas, or beaches
  const exclusions = [
    { x: -17, z: 10, r: 15.5 },   // 花蓮靜思堂
    { x: -22, z: -17, r: 15.0 },  // 花蓮慈濟靜思精舍
    { x: -60, z: 20, r: 16.0 },   // 慈濟大學
    { x: 11.5, z: 11.2, r: 6.0 }, // 七星潭海堤巨碑
    { x: 6.2, z: -2.5, r: 5.5 },  // 觀海涼亭
    { x: 10.5, z: -28.5, r: 6.0 },// 清水斷崖碑
    { x: 8.0, z: 33.4, r: 7.5 },  // 山海小站
  ];
  const isClearForTree = (x, z) => {
    if (x > coastX(z) - 10.5) return false; // stay off pebble beach & ocean
    if (railway.distToTrackXZ(x, pzClamp(z)).dist < 4.8) return false;
    for (const ex of exclusions) {
      if (Math.hypot(x - ex.x, z - ex.z) < ex.r) return false;
    }
    return true;
  };
  const pzClamp = (z) => z;

  // Seeded dense Hualien groves + foreground miniature framing trees around the diorama!
  const treePositions = [];
  for (let tries = 0; tries < 280 && treePositions.length < 72; tries++) {
    const x = -88 + rnd() * 116;
    const z = -54 + rnd() * 114;
    if (!isClearForTree(x, z)) continue;
    // Keep minimum spacing so trees group organically without overlapping trunks
    if (treePositions.some((p) => Math.hypot(p.x - x, p.z - z) < 4.4)) continue;
    treePositions.push({ x, z, isPine: rnd() < 0.34, vIdx: Math.floor(rnd() * treeVariants.length), sc: 0.78 + rnd() * 0.48 });
  }

  treePositions.forEach((tp, idx) => {
    const v = treeVariants[tp.vIdx];
    const node = tp.isPine
      ? crossCard(coniferPts, { materials: coniferMats, thickness: 0.08, paper, seed: 1150 + idx })
      : crossCard(v.pts, { materials: v.mats, thickness: 0.08, paper, seed: 1150 + idx });
    node.scale.setScalar(tp.sc);
    const h = hinge(node, {
      at: new THREE.Vector3(tp.x, 0.02, tp.z),
      yaw: 0.4 + (rnd() - 0.5) * 1.4,
      open: 0,
      size: 0.45,
      rest: (rnd() - 0.5) * 0.05,
    });
    h.order = 1.2 + (idx % 18) * 0.11;
    h.swayAmp = 0.75;
    root.add(h.group);
    addHinge(h);
  });

  // 4) Far Western Central Mountain Range Nested Paper Hill Sails (中央山脈背景疊山紙片)
  // Gives lush depth behind Jing Si Abode, Jing Si Hall & Tzu Chi University without blocking any sightlines!
  const westHills = [
    { x: -94, z: -26, w: 44, h: 18, col: '#5a7860', yaw: 1.38, seed: 1201 },
    { x: -98, z:  16, w: 48, h: 20, col: '#4d6b58', yaw: 1.46, seed: 1202 },
    { x: -86, z:  54, w: 42, h: 15, col: '#648262', yaw: 1.05, seed: 1203 },
    { x: -50, z: -64, w: 46, h: 17, col: '#4f6d5c', yaw: 0.14, seed: 1204 },
  ];
  westHills.forEach((wh, idx) => {
    const pts = P2.shape.hill(P2.rng(wh.seed), { w: wh.w, h: wh.h, bumps: 3 });
    const card = makeCard(pts, {
      paint: (P) => {
        const { x0, y0, w, h } = P.box;
        P.gradient(P2.shade(wh.col, 0.12), P2.shade(wh.col, -0.18), 0.65);
        P.felt(0.8);
        // Lighter sunlit paper crest ribbon
        P.layer((g) => {
          g.beginPath();
          g.moveTo(x0, y0 + h * 0.55);
          g.quadraticCurveTo(0, y0 + h * 1.05, x0 + w, y0 + h * 0.55);
          g.lineTo(x0 + w, y0 + h * 0.38);
          g.quadraticCurveTo(0, y0 + h * 0.85, x0, y0 + h * 0.38);
          g.closePath();
          g.fill();
        }, P2.shade(wh.col, 0.20), { depth: 0.7, lip: 0.6, shadow: 0.5 });
      },
      paper, seed: wh.seed, thickness: 0.18, edgeWidth: 0.09, pxPerUnit: 18, back: 'kraft',
    });
    const hh = hinge(card, { at: new THREE.Vector3(wh.x, 0.02, wh.z), yaw: wh.yaw, open: 0, size: 0.95, rest: 0 });
    hh.order = 0.7 + idx * 0.12;
    hh.swayAmp = 0;
    root.add(hh.group);
    addHinge(hh);
  });

  // ---------------------------------------------------------------------------
  // 5) Living Papercraft World (Seabirds, Drifting Petals, Dusk Fireflies)
  // ---------------------------------------------------------------------------
  const life = createLife({
    scene,
    camera,
    heroHeight: 3.6,
    seed: 42,
    wind: [0.85, 0.42],
    box: { w: 46, d: 40, h: 9.5 },
  });

  // White paper coastal seabirds gliding gently above the Pacific & Qixingtan
  life.flock({
    count: 7,
    colors: ['#f6f2e8', '#e8e4d8'],
    size: [0.24, 0.34],
    speed: [1.4, 2.0],
    alt: [3.2, 5.4],
    radius: [4.5, 9.0],
    flap: 3.4,
    day: 1,
    night: 0.3,
  });

  // Drifting golden daylily petals & light cream paper motes in the warm sea breeze
  life.fallers({
    count: 26,
    cut: 'petal',
    colors: [PALETTE.daylilyGold, '#f2d98e', '#f7f0e0', PALETTE.lotusPink],
    size: [0.16, 0.25],
    fall: [0.42, 0.72],
    sway: 0.5,
    wind: 0.75,
    day: 1,
    night: 0.2,
  });

  // Warm glowing fireflies appearing over the lotus ponds & flower slope at dusk!
  life.flyers({
    count: 22,
    cut: 'disc',
    colors: ['#ffd87a', '#ffbc58'],
    size: [0.09, 0.15],
    alt: [0.35, 1.85],
    glow: 1.8,
    day: 0,
    night: 1,
  });

  const lifeCenter = new THREE.Vector3(0, 0, 0);

  function update(dt, time, trainState, duskK, focusPoint) {
    // Update slipstream bending of trackside daylilies & grass when the Blue Train passes!
    const hx = trainState.headPos.x, hz = trainState.headPos.z;
    const mx = trainState.midPos.x, mz = trainState.midPos.z;
    for (const sc of slipstreamCards) {
      const dHead = Math.hypot(sc.x - hx, sc.z - hz);
      const dMid = Math.hypot(sc.x - mx, sc.z - mz);
      const dMin = Math.min(dHead, dMid);
      // Target outward crease lean (radians) when train rushes by within 7.5 units
      const targetBend = dMin < 7.5 ? 0.56 * Math.pow(1 - dMin / 7.5, 1.35) : 0;
      // Springy return about the bottom crease
      const force = (targetBend - sc.bend) * 34.0 - sc.vel * 5.8;
      sc.vel += force * Math.min(dt, 0.05);
      sc.bend += sc.vel * Math.min(dt, 0.05);
      sc.h.sway = sc.bend + Math.sin(time * 2.2 + sc.x * 0.4) * 0.045;
    }

    life.setNight(duskK);
    lifeCenter.copy(focusPoint || trainState.headPos);
    life.update(dt, lifeCenter);
  }

  function reset() {
    life.reset(lifeCenter);
  }

  return { root, update, reset };
}
