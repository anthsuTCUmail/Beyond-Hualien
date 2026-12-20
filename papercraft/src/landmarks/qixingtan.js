/**
 * Landmark 5: 七星潭 (Qixingtan Crescent Bay)
 * Translated from real reference photos into handcrafted layered cardstock:
 * - Thick stepped cardstock relief marble boulder monument「七星潭海堤 (經濟部水利署 第九河川局)」
 *   with the blue/white/green Water Resources Agency circular emblem (exact match to photos!)
 * - Multiple handcrafted Qixingtan Stacked Stone Cairn Towers (疊石塔: 7-9 graduated oval paper pebble discs!)
 * - Multiple rows of undulating snow-white die-cut foaming wave strips along the crescent pebble shore
 * - Open-post handcrafted wooden-paper Seaside Viewing Pavilion (觀海涼亭)
 * - Offshore 10-sided white folded-prism Lighthouse (摺紙燈塔) on a layered rock reef with glowing dusk lantern!
 */
import * as THREE from 'three';
import * as P2 from '../vendor/paperkit-2d.js';
import { makeCard, crossCard, prismFold, extrudedLayerStack, paperMaterial, hinge } from '../vendor/paperkit-3d.js';
import { PALETTE } from '../palette.js';
import { coastX } from '../railway.js';

export function buildQixingtan(scene, paper, { addHinge, registerGlow, registerLamp }) {
  const root = new THREE.Group();
  root.name = 'landmark-qixingtan';
  scene.add(root);

  const waveHinges = [];
  let beaconGlowMesh = null;

  // 1) Iconic「七星潭海堤」Stepped Marble Boulder Relief Monument (photo 0 & 1!)
  const boulderOutline = [
    [-2.75, 0], [2.75, 0], [2.52, 1.25], [2.02, 2.35], [1.12, 3.02],
    [0.08, 3.15], [-1.15, 2.86], [-2.05, 2.15], [-2.58, 1.15],
  ];
  const monumentPaint = (P) => {
    const { x0, y0, w, h } = P.box;
    // Craggy bright Hualien white marble texture
    P.gradient('#f0f0ea', '#d0d3ce', 0.55);
    P.felt(0.8);
    // Subtle chiselled rock facets
    P.layer((g) => {
      g.beginPath(); g.moveTo(-2.5, 0.2); g.lineTo(-1.1, 2.6); g.lineTo(-2.1, 1.8); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(1.2, 2.8); g.lineTo(2.5, 0.4); g.lineTo(2.1, 2.1); g.closePath(); g.fill();
    }, '#c2c6c2', { depth: 0.45, lip: 0.5, shadow: 0.5 });

    // Calligraphy & official blue-white-green Water Resources Agency emblem (exact match to photo!)
    P.draw((g) => {
      g.save();
      g.scale(1, -1);
      // Main dark-green/ink brush calligraphy「七星潭海堤」
      g.fillStyle = '#25392c';
      g.font = 'bold 0.72px "Songti TC", "Noto Serif TC", Georgia, serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('七 星 潭 海 堤', 0.08, -2.02);

      // Circular Water Resources Agency logo (left of red text)
      const lx = -1.42, ly = -1.04, lr = 0.42;
      g.fillStyle = '#2864a8';
      g.beginPath(); g.arc(lx, ly, lr, 0, Math.PI * 2); g.fill();
      // White water droplet center
      g.fillStyle = '#f4f2ea';
      g.beginPath();
      g.moveTo(lx, ly - 0.30);
      g.quadraticCurveTo(lx + 0.18, ly - 0.05, lx, ly + 0.06);
      g.quadraticCurveTo(lx - 0.18, ly - 0.05, lx, ly - 0.30);
      g.fill();
      // Green wave stripes on lower half of emblem
      g.fillStyle = '#245238';
      g.fillRect(lx - 0.34, ly + 0.12, 0.68, 0.08);
      g.fillRect(lx - 0.28, ly + 0.24, 0.56, 0.08);

      // Crimson-rust calligraphy「經濟部 水利署 第九河川局」
      g.fillStyle = '#8b2f24';
      g.textAlign = 'left';
      g.font = 'bold 0.28px "Songti TC", "Noto Serif TC", Georgia, serif';
      g.fillText('經濟部', -0.88, -1.24);
      g.fillText('水利署', -0.88, -0.86);
      g.font = 'bold 0.38px "Songti TC", "Noto Serif TC", Georgia, serif';
      g.fillText('第九河川局', 0.14, -1.04);
      g.restore();
    });
    P.innerShade(PALETTE.ink, { alpha: 0.2, blurPx: 8 });
  };
  const monumentGroup = new THREE.Group();
  const frontSlab = makeCard(boulderOutline, {
    paint: monumentPaint, paper, seed: 940, thickness: 0.36, edgeWidth: 0.07, pxPerUnit: 72, back: 'kraft',
  });
  const backSlab = makeCard(boulderOutline.map(([x, y]) => [x * 0.92, y * 0.94]), {
    paint: (P) => { P.fill('#cfd2cc'); P.felt(0.7); },
    paper, seed: 941, thickness: 0.48, edgeWidth: 0.06, pxPerUnit: 28, back: 'kraft',
  });
  backSlab.position.z = -0.38;
  monumentGroup.add(backSlab, frontSlab);

  const monH = hinge(monumentGroup, { at: new THREE.Vector3(11.5, 0.02, 11.2), yaw: 0.42, open: 0, size: 0.48, rest: 0.02 });
  monH.order = 2.05;
  monH.swayAmp = 0;
  root.add(monH.group);
  addHinge(monH);

  // 2) Multiple Handcrafted Qixingtan Stacked Paper-Disc Stone Cairns (七星潭疊石塔 — photo 1!)
  function buildPaperCairn(x, z, levels, seed) {
    const r = P2.rng(seed);
    const cairn = new THREE.Group();
    const stoneTones = ['#d2d3cc', '#b8bcb7', '#999e9b', '#c6c9c4', '#868b89', '#e2e2da'];
    let curY = 0;
    for (let i = 0; i < levels; i++) {
      const t = i / (levels - 1);
      const rx = THREE.MathUtils.lerp(1.15, 0.26, Math.pow(t, 0.85)) * (0.9 + r() * 0.2);
      const rz = rx * (0.72 + r() * 0.2);
      const h = THREE.MathUtils.lerp(0.42, 0.22, t);
      const pts = [];
      for (let k = 0; k < 14; k++) {
        const a = (k / 14) * Math.PI * 2;
        pts.push([Math.cos(a) * rx, Math.sin(a) * rz]);
      }
      const col = i === levels - 1 ? '#f2f1e8' : stoneTones[i % stoneTones.length]; // tiny white crown pebble like photo 1!
      const disc = extrudedLayerStack(pts, {
        paper, seed: seed + i * 7, bevel: 0.02,
        layers: [{ depth: h, color: col, z: 0 }],
      });
      disc.rotation.x = -Math.PI / 2;
      disc.rotation.z = (r() - 0.5) * 0.4;
      disc.position.set((r() - 0.5) * 0.12, curY + h / 2, (r() - 0.5) * 0.12);
      cairn.add(disc);
      curY += h + 0.025;
    }
    const ch = hinge(cairn, { at: new THREE.Vector3(x, 0.02, z), yaw: (r() - 0.5) * 0.6, open: 0, size: 0.34, rest: 0 });
    ch.order = 2.18 + (seed % 5) * 0.05;
    ch.swayAmp = 0;
    root.add(ch.group);
    addHinge(ch);
  }
  buildPaperCairn(15.6, 5.2, 8, 950);
  buildPaperCairn(16.8, 12.2, 7, 951);
  buildPaperCairn(14.5, -4.6, 7, 952);
  buildPaperCairn(16.4, -12.4, 6, 953);

  // 3) Multiple Rows of Undulating Snow-White Die-Cut Foam Wave Cards along Qixingtan Crescent!
  // Turned gently oblique (facing SE toward the camera, NEVER edge-on!) so scalloped crests read cleanly
  const foamWavePts = P2.shape.waves(P2.rng(960), { w: 9.8, h: 1.05, crests: 7 });
  const foamWaveMats = makeCard(foamWavePts, {
    paint: (P) => {
      P.gradient('#f6f5ed', '#d4e8e9', 0.45);
      P.felt(0.5);
      P.layer((g) => g.fillRect(-5.0, 0, 10.0, 0.42), '#68bac6', { depth: 0.35, lip: 0.5, shadow: 0.35 });
    },
    paper, seed: 961, thickness: 0.08, edgeWidth: 0.05, pxPerUnit: 36, back: 'mirror',
  }).material;

  const waveZs = [-16, -7, 2, 11, 19];
  waveZs.forEach((wz, idx) => {
    const cx = coastX(wz);
    for (let row = 0; row < 2; row++) {
      const card = makeCard(foamWavePts, { materials: foamWaveMats, thickness: 0.08 });
      card.scale.set(0.86 + row * 0.16, 0.85 + row * 0.22, 1);
      const wh = hinge(card, {
        at: new THREE.Vector3(cx + 6.4 + row * 5.4, 0.02, wz + row * 1.8),
        yaw: 0.36 + (idx % 2) * 0.12 - row * 0.06,
        open: 0, size: 0.25, rest: -0.10,
      });
      wh.order = 1.9 + idx * 0.07 + row * 0.04;
      wh.swayAmp = 0;
      root.add(wh.group);
      addHinge(wh);
      waveHinges.push({ h: wh, phase: idx * 1.1 + row * 1.9 });
    }
  });

  // 4) Open-Post Wooden-Paper Seaside Viewing Pavilion (觀海涼亭) overlooking the bay!
  const pavGroup = new THREE.Group();
  const deckMat = paperMaterial({ color: PALETTE.woodDeck, map: paper.map, normalMap: paper.normalMap, normalScale: 0.5 });
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(2.65, 2.75, 0.35, 6), deckMat);
  deck.position.y = 0.18;
  deck.castShadow = deck.receiveShadow = true;
  pavGroup.add(deck);

  // 6 Slim Wooden Cardstock Corner Posts + Perimeter Benches
  const postMat = paperMaterial({ color: '#784e30', map: paper.map, normalMap: paper.normalMap, normalScale: 0.4 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.55, 0.22), postMat);
    post.position.set(Math.cos(a) * 2.15, 1.55, Math.sin(a) * 2.15);
    post.castShadow = true;
    pavGroup.add(post);
  }
  // Hexagonal folded pyramid roof (terracotta shingle paper print!)
  const pavRoof = prismFold(P2.shape.ngon(6, 3.1), {
    h: 0.38, roof: 'pyramid', roofH: 1.65, center: true, paper, seed: 970,
    paints: {
      wall: (P) => { P.fill('#7c462e'); P.felt(0.6); },
      roof: (P) => {
        P.gradient('#c46844', '#9a4628', 0.6);
        P.felt(0.75);
        P.marks('scallop', { color: PALETTE.cream, alpha: 0.28, size: 0.14, density: 1.0 });
      },
    },
    print: { pxPerUnit: 34, effects: 1 },
  });
  pavRoof.position.y = 2.68;
  pavGroup.add(pavRoof);

  // Hanging warm pavilion lantern
  const lanMesh = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.26, 0),
    paperMaterial({ color: '#f6d68c', emissive: PALETTE.glowWarm, emissiveIntensity: 0.35 }),
  );
  lanMesh.position.y = 2.45;
  lanMesh.userData.setGlow = (v) => { lanMesh.material.emissiveIntensity = v; };
  pavGroup.add(lanMesh);
  registerGlow(pavGroup);

  const pavPos = new THREE.Vector3(6.2, 0.02, -2.5);
  const pavH = hinge(pavGroup, { at: pavPos, yaw: 0.3, open: 0, size: 0.55, rest: 0 });
  pavH.order = 2.0;
  pavH.swayAmp = 0;
  root.add(pavH.group);
  addHinge(pavH);
  registerLamp(new THREE.Vector3(6.2, 2.4, -2.5), 0.75);

  // 5) Offshore 10-Sided White Folded-Prism Lighthouse (離岸白色摺紙燈塔) on a layered rock reef!
  const lhGroup = new THREE.Group();
  const reefPts = P2.shape.ngon(10, 3.6);
  const reef = extrudedLayerStack(reefPts, {
    paper, seed: 975,
    layers: [
      { depth: 0.42, color: '#6b7576', z: 0 },
      { depth: 0.38, color: '#8c9492', z: 0.42, scale: 0.84 },
      { depth: 0.34, color: '#adb3af', z: 0.76, scale: 0.68 },
    ],
  });
  reef.rotation.x = -Math.PI / 2;
  reef.position.y = 0.16;
  lhGroup.add(reef);

  // 10-sided folded white lighthouse tower with coastal terracotta stripe & glowing portholes
  const lhTower = prismFold(P2.shape.ngon(10, 1.48), {
    h: 6.4, roof: 'flat', center: true, paper, seed: 980,
    paints: {
      wall: (P) => {
        const { x0, y0, w, h } = P.box;
        P.gradient('#f2f0e6', '#dedcd2', 0.5);
        P.felt(0.7);
        // Classic coastal red-terracotta horizontal band near upper tower
        P.layer((g) => g.fillRect(x0, y0 + h * 0.64, w, h * 0.15), '#b84f36', { depth: 0.35, lip: 0.35, shadow: 0.4 });
        // Porthole window
        P.layer((g) => { g.beginPath(); g.arc(x0 + w * 0.5, y0 + h * 0.42, 0.22, 0, Math.PI * 2); g.fill(); }, PALETTE.ink, { depth: 0.25, lip: 0.2, shadow: 0.3 });
        P.glow((g) => { g.beginPath(); g.arc(x0 + w * 0.5, y0 + h * 0.42, 0.16, 0, Math.PI * 2); g.fill(); });
      },
      roof: (P) => { P.fill('#4c5254'); },
    },
    print: { pxPerUnit: 34, effects: 1 },
  });
  lhTower.position.y = 0.85;
  lhGroup.add(lhTower);

  // Gallery deck + glowing tracing-paper lantern room + conical terracotta cap
  const gallery = new THREE.Mesh(
    new THREE.CylinderGeometry(1.92, 1.72, 0.24, 10),
    paperMaterial({ color: '#586064', map: paper.map, normalMap: paper.normalMap, normalScale: 0.35 }),
  );
  gallery.position.y = 7.35;
  gallery.castShadow = true;

  const lanternRoom = new THREE.Mesh(
    new THREE.CylinderGeometry(1.05, 1.05, 1.38, 10),
    paperMaterial({ color: '#f4d996', emissive: '#ffca64', emissiveIntensity: 0.55 }),
  );
  lanternRoom.position.y = 8.15;
  lanternRoom.userData.setGlow = (v) => { lanternRoom.material.emissiveIntensity = Math.max(0.45, v * 1.35); };
  beaconGlowMesh = lanternRoom;

  const capRoof = prismFold(P2.shape.ngon(10, 1.38), {
    h: 0.2, roof: 'pyramid', roofH: 1.35, center: true, paper, seed: 985,
    paints: { wall: (P) => P.fill('#a84630'), roof: (P) => { P.gradient('#be563c', '#8e3824', 0.5); P.felt(0.6); } },
    print: { pxPerUnit: 30, effects: 0 },
  });
  capRoof.position.y = 8.85;
  lhGroup.add(gallery, lanternRoom, capRoof);
  registerGlow(lhGroup);

  const lhPos = new THREE.Vector3(53.5, 0.02, -5.0);
  const lhHinge = hinge(lhGroup, { at: lhPos, yaw: -0.35, open: 0, size: 0.82, rest: 0 });
  lhHinge.order = 1.4;
  lhHinge.swayAmp = 0;
  root.add(lhHinge.group);
  addHinge(lhHinge);
  registerLamp(new THREE.Vector3(53.5, 8.3, -5.0), 1.45);

  function update(time, duskK) {
    for (const w of waveHinges) {
      w.h.sway = Math.sin(time * 1.7 + w.phase) * 0.085;
    }
    if (beaconGlowMesh && duskK > 0.05) {
      const pulse = 1.0 + 0.28 * Math.sin(time * 2.1);
      beaconGlowMesh.material.emissiveIntensity = (0.45 + duskK * 1.85) * pulse;
    }
  }

  return { root, update };
}
