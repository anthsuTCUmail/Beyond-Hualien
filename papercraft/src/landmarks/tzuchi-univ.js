/**
 * Landmark 3: 慈濟大學 (Buddhist Tzu Chi University)
 * Translated from real reference photos into handcrafted layered cardstock:
 * - Crisp cream-white vertically-tiled modern folded-prism complex (純白／米白格紋磁磚現代摺紙大樓群)
 * - Left Wing「和敬樓」with rows of recessed strip windows (glowing warmly at dusk) & vertical signage
 * - Spanning white-paper beam lintel reading「佛教慈濟大學」over a recessed deep colonnade entrance
 * - Thick right facade wall featuring a stepped multi-layer silver-grey Tzu Chi Lotus Emblem relief
 *   (`extrudedLayerStack`) + crisp「BUDDHIST TZU CHI UNIVERSITY」lettering
 * - 3 gently swaying rooftop cardstock flags (School flag / ROC flag / 5-color Buddhist flag)
 * - Slotted-cross cypress shrubs & grey-white Hualien boulders at the base of the emblem wall
 */
import * as THREE from 'three';
import * as P2 from '../vendor/paperkit-2d.js';
import { makeCard, crossCard, prismFold, extrudedLayerStack, paperMaterial, hinge } from '../vendor/paperkit-3d.js';
import { PALETTE } from '../palette.js';

function drawWhiteTileGrid(P, stepX = 0.45, stepY = 0.45) {
  const { x0, y0, w, h } = P.box;
  P.gradient('#f2f0e6', '#dedcd2', 0.55);
  P.felt(0.65);
  P.draw((g) => {
    g.strokeStyle = P2.rgba('#8c887a', 0.22);
    g.lineWidth = 0.024;
    for (let gx = x0; gx <= x0 + w; gx += stepX) { g.beginPath(); g.moveTo(gx, y0); g.lineTo(gx, y0 + h); g.stroke(); }
    for (let gy = y0; gy <= y0 + h; gy += stepY) { g.beginPath(); g.moveTo(x0, gy); g.lineTo(x0 + w, gy); g.stroke(); }
  });
}

export function buildTzuChiUniversity(scene, paper, { addHinge, registerGlow, registerLamp }) {
  const origin = new THREE.Vector3(-60, 0, 20);
  const yaw = 0.46; // Faces SE toward permeable grass-brick plaza & railway boulevard!
  const root = new THREE.Group();
  root.position.copy(origin);
  root.rotation.y = yaw;
  root.name = 'landmark-tzuchi-univ';
  scene.add(root);

  const mainGroup = new THREE.Group();

  // 1) Left 4-story Wing「和敬樓」(folded white-tile prism with horizontal strip windows)
  const paintHeJingSide = (P) => {
    drawWhiteTileGrid(P, 0.5, 0.45);
    const { x0, y0, w, h } = P.box;
    // 4 stories of deep strip windows
    for (let fl = 0; fl < 4; fl++) {
      const wy = y0 + 0.72 + fl * 1.38;
      for (let c = 0; c < 6; c++) {
        const wx = x0 + 0.52 + c * 1.18;
        if (wx + 0.9 > x0 + w - 0.3) continue;
        P.layer((g) => g.fillRect(wx, wy, 0.92, 0.74), PALETTE.univDarkWindow, { depth: 0.4, lip: 0.3, shadow: 0.55 });
        P.layer((g) => g.fillRect(wx + 0.07, wy + 0.07, 0.78, 0.60), '#d9bf8e', { depth: 0.22, lip: 0.2, shadow: 0.3 });
        P.glow((g) => g.fillRect(wx + 0.09, wy + 0.09, 0.74, 0.56));
      }
    }
    P.innerShade(PALETTE.ink, { alpha: 0.18, blurPx: 8 });
  };

  const paintHeJingFront = (P) => {
    drawWhiteTileGrid(P, 0.45, 0.45);
    const { x0, y0, w, h } = P.box;
    // Vertical calligraphy「和敬樓」near top-left corner (matching photo 0 & 2!)
    P.draw((g) => {
      g.save();
      g.scale(1, -1);
      g.fillStyle = '#3c3832';
      g.font = 'bold 0.46px "Songti TC", "Noto Serif TC", Georgia, serif';
      g.textAlign = 'center';
      ['和', '敬', '樓'].forEach((ch, idx) => g.fillText(ch, x0 + w * 0.26, -(y0 + h - 0.85 - idx * 0.58)));
      g.restore();
    });
    // Recessed vertical stairwell slits on right side of block
    for (let fl = 0; fl < 3; fl++) {
      const wy = y0 + 1.45 + fl * 1.42;
      P.layer((g) => g.fillRect(x0 + w * 0.55, wy, 1.35, 0.68), PALETTE.univDarkWindow, { depth: 0.4, lip: 0.3, shadow: 0.5 });
      P.glow((g) => g.fillRect(x0 + w * 0.59, wy + 0.08, 1.25, 0.52));
    }
    P.innerShade(PALETTE.ink, { alpha: 0.18, blurPx: 8 });
  };

  const flatRoofPaint = (P) => {
    P.gradient('#dcdad0', '#c8c6bc', 0.4);
    P.felt(0.6);
    P.marks('panel', { color: PALETTE.ink, alpha: 0.14, size: 0.3, density: 0.6 });
  };

  const leftWing = prismFold(P2.shape.rect(4.4, 8.2), {
    h: 6.4, roof: 'flat', center: true, paper, seed: 801,
    paints: { wall: [paintHeJingFront, paintHeJingSide, paintHeJingFront, paintHeJingSide], roof: flatRoofPaint },
    print: { pxPerUnit: 36, effects: 1 },
  });
  leftWing.position.set(-7.4, 0, -0.4);
  mainGroup.add(leftWing);

  // 2) Center Recessed Colonnade & Rear 4-Story Academic Block
  const centerRear = prismFold(P2.shape.rect(11.6, 5.2), {
    h: 5.85, roof: 'flat', center: true, paper, seed: 808,
    paints: { wall: paintHeJingSide, roof: flatRoofPaint },
    print: { pxPerUnit: 32, effects: 1 },
  });
  centerRear.position.set(0.4, 0, -2.5);
  mainGroup.add(centerRear);

  // Deep shadowed ground-floor glass lobby wall beneath the spanning lintel
  const lobbyWall = makeCard(P2.shape.rect(8.6, 2.75), {
    paint: (P) => {
      const { x0, y0, w, h } = P.box;
      P.fill('#474f54');
      P.felt(0.5);
      // Tall entrance glass doors & upper transom strip
      for (let i = 0; i < 6; i++) {
        const wx = x0 + 0.42 + i * 1.32;
        P.layer((g) => g.fillRect(wx, y0 + 0.12, 1.05, 1.55), '#e4c27f', { depth: 0.3, lip: 0.25, shadow: 0.4 });
        P.glow((g) => g.fillRect(wx + 0.06, y0 + 0.18, 0.93, 1.43));
      }
      P.layer((g) => g.fillRect(x0 + 0.35, y0 + 1.98, w - 0.7, 0.56), '#ecd092', { depth: 0.3, lip: 0.2, shadow: 0.4 });
      P.glow((g) => g.fillRect(x0 + 0.42, y0 + 2.04, w - 0.84, 0.44));
    },
    paper, seed: 814, thickness: 0.14, edgeWidth: 0.04, pxPerUnit: 40, folds: ['bottom'], glowColor: PALETTE.glowWarm, glow: 0.3,
  });
  lobbyWall.position.set(-1.1, 0, 1.05);
  mainGroup.add(lobbyWall);

  // Iconic Spanning White-Paper Gate Lintel reading「佛教慈濟大學」(photo 0 & 2!)
  const lintelBox = prismFold(P2.shape.rect(8.9, 2.45), {
    h: 1.52, roof: 'flat', center: true, paper, seed: 818,
    paints: {
      wall: [
        (P) => {
          drawWhiteTileGrid(P, 0.42, 0.42);
          const { x0, y0, w, h } = P.box;
          const cx = x0 + w * 0.5;
          P.draw((g) => {
            g.save();
            g.scale(1, -1);
            g.font = 'bold 0.64px "Songti TC", "Noto Serif TC", Georgia, serif';
            g.textAlign = 'center';
            g.textBaseline = 'middle';
            g.fillStyle = P2.rgba(PALETTE.ink, 0.28);
            g.fillText('佛  教  慈  濟  大  學', cx + 0.03, -(y0 + h * 0.52) + 0.03);
            g.fillStyle = '#3c3934';
            g.fillText('佛  教  慈  濟  大  學', cx, -(y0 + h * 0.52));
            g.restore();
          });
        },
        (P) => drawWhiteTileGrid(P, 0.42, 0.42),
      ],
      roof: flatRoofPaint,
    },
    print: { pxPerUnit: 56, effects: 1 },
  });
  lintelBox.position.set(-1.05, 2.75, 2.35);
  mainGroup.add(lintelBox);

  // 3) Thick Right White-Tile Emblem Wall + Stepped Silver-Grey Tzu Chi Lotus Emblem Relief!
  const emblemBlock = prismFold(P2.shape.rect(5.8, 5.4), {
    h: 4.55, roof: 'flat', center: true, paper, seed: 824,
    paints: {
      wall: [
        (P) => {
          drawWhiteTileGrid(P, 0.38, 0.38);
          const { x0, y0, w } = P.box;
          const cx = x0 + w * 0.5;
          // Crisp English lettering centered cleanly under the 3D Lotus Emblem
          P.draw((g) => {
            g.save();
            g.scale(1, -1);
            g.fillStyle = '#3f4244';
            g.font = 'bold 0.31px Georgia, "Times New Roman", serif';
            g.textAlign = 'center';
            g.fillText('BUDDHIST  TZU CHI  UNIVERSITY', cx, -(y0 + 1.98));
            g.restore();
          });
        },
        paintHeJingSide,
      ],
      roof: flatRoofPaint,
    },
    print: { pxPerUnit: 56, effects: 1 },
  });
  emblemBlock.position.set(5.95, 0, 1.25);
  mainGroup.add(emblemBlock);

  // Right rear taller stairwell tower (visible on far right in photo 2!)
  const rightTower = prismFold(P2.shape.rect(3.4, 4.4), {
    h: 6.75, roof: 'flat', center: true, paper, seed: 829,
    paints: { wall: (P) => drawWhiteTileGrid(P, 0.48, 0.48), roof: flatRoofPaint },
    print: { pxPerUnit: 28, effects: 1 },
  });
  rightTower.position.set(8.35, 0, -2.4);
  mainGroup.add(rightTower);

  // Stepped Extruded Relief of the Silver-Grey Tzu Chi Lotus Emblem (慈濟蓮花校徽)!
  const lotusEmblemPts = [
    [-1.45, 0.45], [-1.05, 0.08], [0, -0.08], [1.05, 0.08], [1.45, 0.45],
    [1.18, 0.72], [0.95, 1.18], [0.56, 0.92], [0.42, 1.42], [0, 1.12],
    [-0.42, 1.42], [-0.56, 0.92], [-0.95, 1.18], [-1.18, 0.72],
  ];
  const emblemCanvas = document.createElement('canvas');
  emblemCanvas.width = 256;
  emblemCanvas.height = 192;
  const eg = emblemCanvas.getContext('2d');
  eg.fillStyle = '#9aa0a2';
  eg.fillRect(0, 0, 256, 192);
  // Stylized lotus petal grooves & central boat-in-ring crest (matching photo 2!)
  eg.strokeStyle = '#5c6264';
  eg.lineWidth = 6;
  eg.beginPath(); eg.arc(128, 96, 44, 0, Math.PI * 2); eg.stroke();
  eg.fillStyle = '#d4d8d8';
  eg.beginPath(); eg.arc(128, 96, 34, 0, Math.PI * 2); eg.fill();
  eg.fillStyle = '#606668';
  eg.beginPath(); eg.moveTo(128, 66); eg.lineTo(150, 114); eg.lineTo(106, 114); eg.closePath(); eg.fill();
  eg.globalCompositeOperation = 'multiply';
  eg.drawImage(paper.sheet, 0, 0, 256, 192);

  const lotusRelief = extrudedLayerStack(lotusEmblemPts, {
    paper, seed: 834,
    layers: [
      { depth: 0.12, color: '#6e7375', z: 0 },
      { depth: 0.12, color: PALETTE.univSilverEmblem, z: 0.12, scale: 0.94, faceCanvas: emblemCanvas },
    ],
  });
  lotusRelief.position.set(5.95, 2.55, 4.02);
  mainGroup.add(lotusRelief);

  // 4) Three Gently Swaying Rooftop Cardstock Flags (School Flag / ROC Flag / 5-Color Buddhist Flag — photo 0 & 2!)
  const flags = [];
  const poleMat = paperMaterial({ color: '#c4c2b8', map: paper.map, normalMap: paper.normalMap, normalScale: 0.3 });
  const flagConfigs = [
    {
      x: 4.55, h: 3.1, seed: 840,
      paint: (P) => {
        // Tzu Chi school flag: crisp cream-white with green lotus mark
        P.fill('#f2f0e6');
        P.layer((g) => { g.beginPath(); g.arc(0.52, 0.34, 0.20, 0, Math.PI * 2); g.fill(); }, '#4a8556', { depth: 0.3, lip: 0.4, shadow: 0.3 });
      },
    },
    {
      x: 5.95, h: 3.6, seed: 841,
      paint: (P) => {
        // ROC national flag: crimson red field + navy canton + cream sun
        P.fill('#b84436');
        P.layer((g) => g.fillRect(0, 0.34, 0.54, 0.34), '#2c4c7e', { depth: 0.25, lip: 0.2, shadow: 0.2 });
        P.layer((g) => { g.beginPath(); g.arc(0.27, 0.51, 0.11, 0, Math.PI * 2); g.fill(); }, '#f4efe2', { depth: 0.2, lip: 0.2, shadow: 0.2 });
      },
    },
    {
      x: 7.35, h: 3.1, seed: 842,
      paint: (P) => {
        // Buddhist 5-color flag: blue, yellow, red, white, orange vertical bands!
        const cols = ['#2f5d94', '#e2b93b', '#b84638', '#f2eee2', '#d87a30'];
        cols.forEach((col, i) => {
          P.layer((g) => g.fillRect(i * 0.21, 0, 0.215, 0.68), col, { depth: 0.2, lip: 0.15, shadow: 0.15 });
        });
      },
    },
  ];
  const flagPts = [[0, 0], [1.05, 0.04], [1.02, 0.66], [0, 0.68]];
  flagConfigs.forEach((fc, idx) => {
    const pole = new THREE.Mesh(new THREE.BoxGeometry(0.09, fc.h, 0.09), poleMat);
    pole.position.set(fc.x, 4.55 + fc.h / 2, 2.25);
    pole.castShadow = true;
    mainGroup.add(pole);

    const pivot = new THREE.Group();
    pivot.position.set(fc.x + 0.04, 4.55 + fc.h - 0.72, 2.25);
    const card = makeCard(flagPts, {
      paint: fc.paint, paper, seed: fc.seed, thickness: 0.05, edgeWidth: 0.025, pxPerUnit: 64, folds: ['left'], back: 'mirror',
    });
    pivot.add(card);
    mainGroup.add(pivot);
    flags.push({ pivot, phase: idx * 1.4 });
  });

  // Mount main Tzu Chi University complex on a real bottom-crease pop-up hinge!
  const univHinge = hinge(mainGroup, { at: new THREE.Vector3(0, 0.02, 0), yaw: 0, open: 0, size: 0.85, rest: 0 });
  univHinge.order = 2.65;
  univHinge.swayAmp = 0;
  root.add(univHinge.group);
  addHinge(univHinge);
  registerGlow(mainGroup);

  // 5) Forecourt Slotted-Cross Cypress Shrubs & Grey-White Hualien Boulders (matching photo 0 & 2!)
  const cypressPts = P2.shape.mound(P2.rng(850), { w: 1.9, h: 2.35, lobes: 5, depth: 0.11 });
  const cypressMats = makeCard(cypressPts, {
    paint: (P) => {
      P.gradient(PALETTE.foliageMid, PALETTE.foliageDeep, 0.65);
      P.felt(0.8);
      const r = P.r;
      P.layer((g) => {
        for (let i = 0; i < 16; i++) {
          const lx = -0.7 + r() * 1.4;
          const ly = 0.25 + r() * 1.75;
          g.fillStyle = i % 2 ? '#6e965b' : '#35583a';
          P2.fillLeaf(g, lx, ly, 0.45, Math.PI / 2 + (r() - 0.5) * 0.7);
        }
      }, PALETTE.foliageBright, { depth: 0.5, lip: 0.5, shadow: 0.5 });
    },
    paper, seed: 851, thickness: 0.08, edgeWidth: 0.055, pxPerUnit: 38, back: 'mirror',
  }).material;

  const boulderPts = P2.shape.mound(P2.rng(855), { w: 1.75, h: 1.15, lobes: 3, depth: 0.12 });
  const boulderMats = makeCard(boulderPts, {
    paint: (P) => {
      P.gradient('#d5d6cf', '#9fa39c', 0.6);
      P.felt(0.75);
      P.layer((g) => {
        g.beginPath(); g.moveTo(0.05, 0.05); g.lineTo(0.82, 0.05); g.lineTo(0.42, 0.95); g.closePath(); g.fill();
      }, '#838782', { depth: 0.4, lip: 0.3, shadow: 0.5 });
    },
    paper, seed: 856, thickness: 0.09, edgeWidth: 0.05, pxPerUnit: 38, back: 'mirror',
  }).material;

  for (const [cx, cz, sc] of [[4.2, 5.4, 0.95], [6.4, 5.5, 1.08], [9.6, 4.4, 1.15], [-10.4, 4.8, 1.12]]) {
    const cy = crossCard(cypressPts, { materials: cypressMats, thickness: 0.08, paper, seed: 860 });
    cy.scale.setScalar(sc);
    const ch = hinge(cy, { at: new THREE.Vector3(cx, 0.02, cz), yaw: 0.35 * Math.sign(cx), open: 0, size: 0.38, rest: 0.02 });
    ch.order = 2.85;
    ch.swayAmp = 0.5;
    root.add(ch.group);
    addHinge(ch);
  }
  for (const [bx, bz, sc] of [[2.8, 5.2, 0.72], [7.9, 5.9, 0.95]]) {
    const bd = crossCard(boulderPts, { materials: boulderMats, thickness: 0.09, paper, halves: 'back', second: { scale: 0.8 }, seed: 864 });
    bd.scale.setScalar(sc);
    const bh = hinge(bd, { at: new THREE.Vector3(bx, 0.02, bz), yaw: 0.25, open: 0, size: 0.25, rest: 0 });
    bh.order = 2.9;
    bh.swayAmp = 0;
    root.add(bh.group);
    addHinge(bh);
  }

  // Register warm dusk lamp pool under the spanning colonnade
  const lampWorld = new THREE.Vector3(-1.0, 2.4, 2.8).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw).add(origin);
  registerLamp(lampWorld, 1.15);

  function update(time) {
    for (const f of flags) {
      f.pivot.rotation.y = 0.28 + Math.sin(time * 2.4 + f.phase) * 0.24 + Math.sin(time * 4.7 + f.phase) * 0.08;
    }
  }

  return { root, origin, update };
}
