/**
 * Landmark 2: 花蓮慈濟靜思精舍 (Hualien Jing Si Abode)
 * Translated from real reference photos into handcrafted layered cardstock:
 * - Signature pure cream-white glazed tile concave upturned roof on the front hall (潔白反宇飛簷前殿)
 * - Triangular front gable printed with「卍」above「舍 精 思 靜」(traditional R-to-L order as in photos!)
 * - 4 white cylindrical rolled-paper porch columns with dark-brown double-ring bands & dark bases
 * - Red-brown (mahogany) cut-paper horizontal veranda railings on both sides
 * - Warm wooden Buddha-hall doorway & side lattice windows (glowing like tracing paper at dusk)
 * - Rear 2-story heavy-eave grey-tile Main Hall (二層重簷灰瓦大殿) + left & right grey-tile side wings
 * - Central stepped die-cut circular green lotus hedge (圓形蓮花綠籬) ringed by standing marble pebble cards
 * - Slotted-cross sculpted Japanese/Taiwanese pines (造型松) & cut-paper stone lanterns (石燈籠)
 */
import * as THREE from 'three';
import * as P2 from '../vendor/paperkit-2d.js';
import { makeCard, crossCard, prismFold, extrudedLayerStack, paperMaterial, hinge } from '../vendor/paperkit-3d.js';
import { PALETTE } from '../palette.js';

/**
 * Concave upturned-eave cardstock roof helper (white glazed tiles for Front Hall, grey tiles for Rear Main Hall & Wings).
 */
function buildCurvedTileRoof(paper, { w, d, rise, baseCol, tileLineCol, ridgeCol, seed }) {
  const g = new THREE.Group();
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  const r = P2.rng(seed);
  ctx.fillStyle = baseCol;
  ctx.fillRect(0, 0, 512, 256);

  // Scalloped horizontal & ribbed tile courses
  const cols = 30, rows = 10;
  const cw = 512 / cols, rh = 256 / rows;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      ctx.fillStyle = r() < 0.5 ? P2.shade(baseCol, 0.03) : P2.shade(baseCol, -0.05);
      ctx.fillRect(col * cw + 1, row * rh + 1, cw - 2, rh - 2);
      ctx.fillStyle = P2.rgba(tileLineCol, 0.32);
      ctx.fillRect(col * cw, row * rh + rh - 2, cw, 2);
      ctx.fillRect(col * cw, row * rh, 1.5, rh);
    }
  }
  ctx.globalCompositeOperation = 'multiply';
  ctx.drawImage(paper.sheet, 0, 0, 512, 256);
  ctx.globalCompositeOperation = 'source-over';

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = paper.map.anisotropy;
  const mat = paperMaterial({ map: tex, normalMap: paper.normalMap, normalScale: 0.6, side: THREE.DoubleSide });

  const halfW = w / 2;
  const halfD = d / 2;
  for (const side of [-1, 1]) {
    const geo = new THREE.PlaneGeometry(w + 1.1, halfD + 0.7, 14, 8);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const lx = pos.getX(i); // along ridge (-halfW..halfW)
      const s = THREE.MathUtils.clamp((pos.getY(i) + (halfD + 0.7) * 0.5) / (halfD + 0.7), 0, 1); // 0 eave -> 1 ridge
      const yCurve = rise * Math.pow(s, 1.55);
      const wingTipLift = Math.pow(Math.min(1, Math.abs(lx) / Math.max(0.01, halfW + 0.55)), 2.4) * (1 - s * 0.6) * 0.62;
      const eaveCurl = Math.pow(1 - s, 2.8) * 0.24;
      const z = side * (1 - s) * (halfD + 0.75);
      pos.setXYZ(i, lx, yCurve + wingTipLift + eaveCurl, z);
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = m.receiveShadow = true;
    g.add(m);
  }

  // Sweeping ridge spine with upturned horn ends (燕尾微翹)
  const ridgeGeo = new THREE.BoxGeometry(w + 0.55, 0.26, 0.28);
  const ridgeMat = paperMaterial({ color: ridgeCol, map: paper.map, normalMap: paper.normalMap, normalScale: 0.35 });
  const ridge = new THREE.Mesh(ridgeGeo, ridgeMat);
  ridge.position.y = rise + 0.14;
  ridge.castShadow = true;
  g.add(ridge);

  for (const sx of [-1, 1]) {
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.36, 0.28), ridgeMat);
    tip.position.set(sx * (halfW + 0.28), rise + 0.28, 0);
    tip.rotation.z = sx * 0.42;
    tip.castShadow = true;
    g.add(tip);
  }

  return g;
}

export function buildJingSiAbode(scene, paper, { addHinge, registerGlow, registerLamp }) {
  const origin = new THREE.Vector3(-22, 0, -17);
  const yaw = 0.24; // Faces SSE toward courtyard & railway
  const root = new THREE.Group();
  root.position.copy(origin);
  root.rotation.y = yaw;
  root.name = 'landmark-jingsi-abode';
  scene.add(root);

  const mainGroup = new THREE.Group();

  // 1) Front Hall Base Plinth + Front Steps
  const plinthMat = paperMaterial({ color: '#c8c6be', map: paper.map, normalMap: paper.normalMap, normalScale: 0.45 });
  const frontPlinth = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.52, 6.2), plinthMat);
  frontPlinth.position.set(0, 0.26, 1.4);
  frontPlinth.castShadow = frontPlinth.receiveShadow = true;
  mainGroup.add(frontPlinth);

  for (let s = 0; s < 3; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.16, 0.42), plinthMat);
    step.position.set(0, 0.08 + s * 0.16, 5.2 - s * 0.38);
    step.receiveShadow = true;
    mainGroup.add(step);
  }

  // 2) Front Hall Walls (textured warm washed-pebble grey stucco + dark wood doors + hanging temple bell + lattice windows)
  const paintFrontWall = (P) => {
    const { x0, y0, w, h } = P.box;
    P.gradient('#c2c0b6', '#a8a69d', 0.55);
    P.felt(0.85);
    P.marks('dot', { color: PALETTE.ink, alpha: 0.16, size: 0.035, density: 1.2 });

    // Central Buddha-hall dark-wood double doors (glowing softly amber inside!)
    P.layer((g) => g.fillRect(-1.18, y0 + 0.04, 2.36, 2.28), '#4d3324', { depth: 0.5, lip: 0.35, shadow: 0.7 });
    P.layer((g) => g.fillRect(-0.96, y0 + 0.20, 1.92, 1.94), '#7a4d2c', { depth: 0.3, lip: 0.25, shadow: 0.5 });
    P.glow((g) => g.fillRect(-0.88, y0 + 0.28, 1.76, 1.78));

    // Hanging bronze temple bell silhouettes beside the entrance (photo 0!)
    for (const bx of [-1.85, 1.85]) {
      P.layer((g) => {
        g.beginPath();
        g.moveTo(bx - 0.14, y0 + 1.85);
        g.lineTo(bx + 0.14, y0 + 1.85);
        g.lineTo(bx + 0.28, y0 + 1.12);
        g.lineTo(bx - 0.28, y0 + 1.12);
        g.closePath();
        g.fill();
      }, '#4e3c30', { depth: 0.35, lip: 0.3, shadow: 0.5 });
    }

    // Left & right traditional wooden-shutter & iron-grille windows (photo 0 & 2!)
    for (const wx of [-3.65, 3.65]) {
      P.layer((g) => g.fillRect(wx - 0.72, y0 + 0.68, 1.44, 1.56), '#52443a', { depth: 0.45, lip: 0.35, shadow: 0.6 });
      P.layer((g) => g.fillRect(wx - 0.60, y0 + 0.78, 1.20, 1.36), '#b88354', { depth: 0.3, lip: 0.3, shadow: 0.4 });
      P.glow((g) => g.fillRect(wx - 0.54, y0 + 0.84, 1.08, 1.24));
      P.draw((g) => {
        g.strokeStyle = P2.rgba(PALETTE.ink, 0.55);
        g.lineWidth = 0.04;
        for (let k = -0.4; k <= 0.4; k += 0.26) {
          g.beginPath(); g.moveTo(wx + k, y0 + 0.78); g.lineTo(wx + k, y0 + 2.14); g.stroke();
        }
      });
    }
    P.innerShade(PALETTE.ink, { alpha: 0.24, blurPx: 8 });
  };

  const frontWall = makeCard(P2.shape.rect(10.6, 2.85), {
    paint: paintFrontWall, paper, seed: 701,
    thickness: 0.14, edgeWidth: 0.055, pxPerUnit: 44, folds: ['bottom'], glowColor: PALETTE.glowWarm, glow: 0.28,
  });
  frontWall.position.set(0, 0.52, 3.1);
  mainGroup.add(frontWall);

  // Side walls enclosing front pavilion
  const sidePaint = (P) => { P.gradient('#bcbab0', '#a3a198', 0.5); P.felt(0.8); P.innerShade(PALETTE.ink, { alpha: 0.22, blurPx: 8 }); };
  const sideGeoPts = P2.shape.rect(4.6, 2.85);
  const fSideL = makeCard(sideGeoPts, { paint: sidePaint, paper, seed: 703, thickness: 0.12, edgeWidth: 0.05, pxPerUnit: 30, folds: ['bottom'] });
  fSideL.position.set(-5.25, 0.52, 0.85); fSideL.rotation.y = -Math.PI / 2;
  const fSideR = makeCard(sideGeoPts, { paint: sidePaint, paper, seed: 704, thickness: 0.12, edgeWidth: 0.05, pxPerUnit: 30, folds: ['bottom'] });
  fSideR.position.set(5.25, 0.52, 0.85); fSideR.rotation.y = Math.PI / 2;
  mainGroup.add(fSideL, fSideR);

  // 3) Signature PURE WHITE Glazed-Tile Upturned Front Roof + Front Portico Gable（「卍 / 舍精思靜」）
  const whiteRoof = buildCurvedTileRoof(paper, {
    w: 11.4, d: 5.1, rise: 1.95,
    baseCol: PALETTE.abodeWhiteRoof, tileLineCol: '#b7b9b4', ridgeCol: '#f2f0e8', seed: 710,
  });
  whiteRoof.position.set(0, 3.22, 1.25);
  mainGroup.add(whiteRoof);

  // Triangular projecting white-eave entrance gable printed with「卍」and「舍 精 思 靜」!
  const porchGablePts = [[-2.75, 0], [2.75, 0], [0, 1.72]];
  const porchGable = makeCard(porchGablePts, {
    paint: (P) => {
      P.gradient('#dcdad0', '#c4c2b8', 0.5);
      P.felt(0.75);
      // White eave fascia chevron along upper edges
      P.draw((g) => {
        g.strokeStyle = PALETTE.abodeWhiteRoof;
        g.lineWidth = 0.22;
        g.beginPath(); g.moveTo(-2.75, 0.04); g.lineTo(0, 1.66); g.lineTo(2.75, 0.04); g.stroke();
        g.strokeStyle = PALETTE.abodeRedRail;
        g.lineWidth = 0.05;
        g.beginPath(); g.moveTo(-2.62, 0.04); g.lineTo(0, 1.50); g.lineTo(2.62, 0.04); g.stroke();
        // Calligraphy: 卍 above 舍 精 思 靜 (R-to-L matching real Jing Si Abode!)
        g.save();
        g.scale(1, -1);
        g.fillStyle = '#3c342b';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.font = 'bold 0.42px Georgia, serif';
        g.fillText('卍', 0, -1.04);
        g.font = 'bold 0.36px "Songti TC", "Noto Serif TC", Georgia, serif';
        g.fillText('舍  精  思  靜', 0, -0.48);
        g.restore();
      });
    },
    paper, seed: 715, thickness: 0.14, edgeWidth: 0.045, pxPerUnit: 68, folds: ['bottom'],
  });
  porchGable.position.set(0, 3.16, 4.65);
  mainGroup.add(porchGable);

  // White sloped canopy connecting gable to main white roof (stopped cleanly behind porchGable!)
  const porchCanopy = buildCurvedTileRoof(paper, {
    w: 2.1, d: 4.5, rise: 1.55,
    baseCol: PALETTE.abodeWhiteRoof, tileLineCol: '#b7b9b4', ridgeCol: '#f2f0e8', seed: 718,
  });
  porchCanopy.rotation.y = Math.PI / 2;
  porchCanopy.position.set(0, 3.22, 3.15);
  mainGroup.add(porchCanopy);

  // 4 White Rolled-Paper Porch Columns with Dark-Brown Double-Ring Bands & Plinths (photo 0!)
  const colFP = P2.shape.ngon(8, 0.22);
  const colPaint = (P) => {
    const { x0, y0, w, h } = P.box;
    P.fill('#f2efe6');
    P.felt(0.5);
    // Dark brown base plinth & upper double-ring collar bands (exact signature detail!)
    P.layer((g) => {
      g.fillRect(x0, y0, w, 0.24);
      g.fillRect(x0, y0 + h - 0.54, w, 0.11);
      g.fillRect(x0, y0 + h - 0.30, w, 0.11);
    }, '#4c3224', { depth: 0.3, lip: 0.2, shadow: 0.3 });
  };
  const colXs = [-2.25, -1.35, 1.35, 2.25];
  colXs.forEach((cx, idx) => {
    const col = prismFold(colFP, {
      h: 2.68, roof: 'none', center: true, paper, seed: 720 + idx,
      paints: { wall: colPaint }, print: { pxPerUnit: 32, effects: 0 },
    });
    col.position.set(cx, 0.52, 4.25);
    mainGroup.add(col);
  });

  // Red-brown cut-paper veranda railings on left & right of front steps (photo 0 & 3!)
  const railPts = P2.shape.rect(3.2, 0.62);
  const railHoles = [
    [[-1.35, 0.12], [-0.15, 0.12], [-0.15, 0.44], [-1.35, 0.44]],
    [[0.15, 0.12], [1.35, 0.12], [1.35, 0.44], [0.15, 0.44]],
  ];
  const railPaint = (P) => { P.gradient('#a44c30', PALETTE.abodeRedRail, 0.5); P.felt(0.6); };
  for (const side of [-1, 1]) {
    const rail = makeCard(railPts, {
      paint: railPaint, paper, seed: 728 + side, thickness: 0.08, edgeWidth: 0.035, pxPerUnit: 38, holes: railHoles, back: 'mirror',
    });
    rail.position.set(side * 3.85, 0.52, 4.35);
    mainGroup.add(rail);
  }

  // 4) Rear 2-Tier Heavy-Eave Grey-Tile Main Hall (二層重簷灰瓦大殿 — photo 2 & 3!)
  const rearWallPaint = (P) => {
    const { x0, y0, w, h } = P.box;
    P.gradient('#c6c4ba', '#aba9a0', 0.5);
    P.felt(0.75);
    // Row of warm wooden clerestory windows along upper story
    for (let i = -3; i <= 3; i++) {
      const wx = i * 1.15;
      P.layer((g) => g.fillRect(wx - 0.36, y0 + h * 0.52, 0.72, 0.92), '#683f28', { depth: 0.4, lip: 0.3, shadow: 0.5 });
      P.layer((g) => g.fillRect(wx - 0.26, y0 + h * 0.58, 0.52, 0.76), '#e4be78', { depth: 0.25, lip: 0.25, shadow: 0.3 });
      P.glow((g) => g.fillRect(wx - 0.22, y0 + h * 0.62, 0.44, 0.68));
    }
    P.innerShade(PALETTE.ink, { alpha: 0.22, blurPx: 8 });
  };
  const rearHall = prismFold(P2.shape.rect(10.8, 5.4), {
    h: 4.55, roof: 'flat', center: true, paper, seed: 732,
    paints: { wall: rearWallPaint, roof: (P) => { P.fill(PALETTE.abodeGrayTile); P.felt(0.6); } },
    print: { pxPerUnit: 32, effects: 1 },
  });
  rearHall.position.set(0, 0.52, -4.4);
  mainGroup.add(rearHall);

  // Two stacked upturned grey-tile roofs crowning the rear Main Hall
  const rearRoofLow = buildCurvedTileRoof(paper, {
    w: 13.0, d: 6.2, rise: 1.55,
    baseCol: '#9a9e98', tileLineCol: '#696d68', ridgeCol: '#6e584a', seed: 735,
  });
  rearRoofLow.position.set(0, 3.85, -4.4);
  const rearRoofHigh = buildCurvedTileRoof(paper, {
    w: 10.6, d: 4.8, rise: 1.75,
    baseCol: '#8b908a', tileLineCol: '#5e625d', ridgeCol: '#684e3e', seed: 738,
  });
  rearRoofHigh.position.set(0, 5.25, -4.4);
  mainGroup.add(rearRoofLow, rearRoofHigh);

  // Left & Right Grey-Tile Side Wings (左右廂房)
  for (const side of [-1, 1]) {
    const wing = prismFold(P2.shape.rect(4.2, 5.8), {
      h: 2.45, roof: 'flat', center: true, paper, seed: 742 + side,
      paints: { wall: rearWallPaint, roof: (P) => { P.fill(PALETTE.abodeGrayTile); } },
      print: { pxPerUnit: 28, effects: 1 },
    });
    wing.position.set(side * 7.85, 0.35, -1.2);
    const wingRoof = buildCurvedTileRoof(paper, {
      w: 5.2, d: 6.4, rise: 1.25,
      baseCol: '#9fa39c', tileLineCol: '#6e726c', ridgeCol: '#777b75', seed: 745 + side,
    });
    wingRoof.position.set(side * 7.85, 2.75, -1.2);
    mainGroup.add(wing, wingRoof);
  }

  // Mount main Jing Si Abode complex on bottom-crease pop-up hinge!
  const abodeHinge = hinge(mainGroup, { at: new THREE.Vector3(0, 0.02, 0), yaw: 0, open: 0, size: 0.78, rest: 0 });
  abodeHinge.order = 1.9;
  abodeHinge.swayAmp = 0;
  root.add(abodeHinge.group);
  addHinge(abodeHinge);
  registerGlow(mainGroup);

  // 5) Central Courtyard Circular Stepped Die-Cut Green Lotus Hedge + Ring of Standing Pebble Cards (photo 0 & 2!)
  const lotusGarden = new THREE.Group();
  // Outer ring hedge (thick stepped cardstock layer)
  const outerRingPts = P2.shape.ngon(20, 3.25);
  const innerHolePts = P2.shape.ngon(18, 2.45).reverse();
  const outerHedge = extrudedLayerStack(outerRingPts, {
    holes: [innerHolePts], paper, seed: 750,
    layers: [
      { depth: 0.32, color: '#395d38', z: 0 },
      { depth: 0.30, color: PALETTE.lotusHedge, z: 0.32 },
      { depth: 0.24, color: '#618f54', z: 0.58 },
    ],
  });
  outerHedge.rotation.x = -Math.PI / 2;
  outerHedge.position.y = 0.16;

  // Inner sculpted 8-petal lotus hedge relief (matching photo 0!)
  const petalPts = [];
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2;
    const rad = 1.58 + 0.42 * Math.abs(Math.sin(a * 4));
    petalPts.push([Math.cos(a) * rad, Math.sin(a) * rad]);
  }
  const innerLotus = extrudedLayerStack(petalPts, {
    paper, seed: 754,
    layers: [
      { depth: 0.34, color: '#426a3f', z: 0 },
      { depth: 0.28, color: '#58864d', z: 0.34 },
      { depth: 0.24, color: '#73a060', z: 0.62, scale: 0.62 },
    ],
  });
  innerLotus.rotation.x = -Math.PI / 2;
  innerLotus.position.y = 0.22;
  lotusGarden.add(outerHedge, innerLotus);

  // Ring of standing grey-white Hualien marble pebble cards encircling the lotus hedge!
  const pebbleCardPts = P2.shape.mound(P2.rng(758), { w: 0.68, h: 0.56, lobes: 3, depth: 0.08 });
  const pebbleMats = makeCard(pebbleCardPts, {
    paint: (P) => {
      P.gradient('#d4d5cf', '#9fa39f', 0.6);
      P.felt(0.7);
      P.marks('dot', { color: PALETTE.ink, alpha: 0.22, size: 0.08, density: 0.9 });
    },
    paper, seed: 759, thickness: 0.08, edgeWidth: 0.03, pxPerUnit: 40, back: 'mirror',
  }).material;
  const stoneCount = 18;
  for (let i = 0; i < stoneCount; i++) {
    const a = (i / stoneCount) * Math.PI * 2;
    const st = makeCard(pebbleCardPts, { materials: pebbleMats, thickness: 0.11 });
    st.scale.setScalar(1.12 + (i % 3) * 0.20);
    st.position.set(Math.cos(a) * 3.55, 0.02, Math.sin(a) * 3.55);
    st.rotation.y = -a + Math.PI / 2;
    lotusGarden.add(st);
  }

  const gardenHinge = hinge(lotusGarden, { at: new THREE.Vector3(0, 0.02, 8.6), yaw: 0, open: 0, size: 0.45, rest: 0 });
  gardenHinge.order = 2.15;
  gardenHinge.swayAmp = 0;
  root.add(gardenHinge.group);
  addHinge(gardenHinge);

  // 6) Sculpted Cross-Card Pines (造型松) & Cut-Paper Stone Lanterns (石燈籠) flanking the entrance
  const pinePts = [
    [-0.28, 0], [0.28, 0], [0.22, 0.95], [1.45, 1.15], [1.35, 1.85], [0.42, 1.98],
    [1.22, 2.38], [1.05, 3.05], [0.35, 3.15], [0.78, 3.55], [0.55, 4.15],
    [0, 4.55], [-0.55, 4.15], [-0.78, 3.55], [-0.35, 3.15], [-1.05, 3.05],
    [-1.22, 2.38], [-0.42, 1.98], [-1.35, 1.85], [-1.45, 1.15], [-0.22, 0.95],
  ];
  const pineMats = makeCard(pinePts, {
    paint: (P) => {
      P.gradient(PALETTE.foliageMid, PALETTE.foliageDeep, 0.65);
      P.felt(0.8);
      // Twisted dark-brown pine trunk & tiered foliage pads
      P.layer((g) => {
        P2.fillLimb(g, 0, 0, 0.12, 1.6, -0.05, 3.5, 0.36, 0.12);
        P2.fillLimb(g, 0, 1.35, 0.55, 1.45, 1.05, 1.5, 0.16, 0.08);
        P2.fillLimb(g, 0, 1.55, -0.55, 1.65, -1.05, 1.6, 0.16, 0.08);
        P2.fillLimb(g, 0, 2.55, 0.45, 2.65, 0.85, 2.75, 0.14, 0.07);
        P2.fillLimb(g, 0, 2.7, -0.45, 2.75, -0.85, 2.8, 0.14, 0.07);
      }, '#5c3c26', { depth: 0.5, lip: 0.4, shadow: 0.5 });
      P.layer((g) => {
        for (const [px, py, rx, ry] of [
          [0.95, 1.55, 0.58, 0.34], [-0.95, 1.55, 0.58, 0.34],
          [0.78, 2.72, 0.52, 0.30], [-0.78, 2.72, 0.52, 0.30],
          [0, 3.92, 0.66, 0.40],
        ]) {
          g.beginPath(); g.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2); g.fill();
        }
      }, '#658f56', { depth: 0.55, lip: 0.65, shadow: 0.6 });
    },
    paper, seed: 765, thickness: 0.08, edgeWidth: 0.055, pxPerUnit: 40, back: 'mirror',
  }).material;

  for (const [px, pz, sc] of [[-4.8, 5.2, 0.95], [4.8, 5.2, 0.95], [-6.8, 4.4, 0.85], [6.8, 4.4, 0.85]]) {
    const pine = crossCard(pinePts, { materials: pineMats, thickness: 0.08, paper, seed: 770 });
    pine.scale.setScalar(sc);
    const ph = hinge(pine, { at: new THREE.Vector3(px, 0.02, pz), yaw: 0.42 * Math.sign(px), open: 0, size: 0.42, rest: 0.02 });
    ph.order = 2.25;
    ph.swayAmp = 0.65;
    root.add(ph.group);
    addHinge(ph);
  }

  // Miniature cut-paper stone lanterns (石燈籠) with glowing dusk fireboxes!
  const lanternPts = [
    [-0.32, 0], [0.32, 0], [0.22, 0.25], [0.14, 0.72], [0.34, 0.82],
    [0.34, 1.24], [0.56, 1.34], [0.22, 1.62], [0, 1.82], [-0.22, 1.62],
    [-0.56, 1.34], [-0.34, 1.24], [-0.34, 0.82], [-0.14, 0.72], [-0.22, 0.25],
  ];
  const lanternPaint = (P) => {
    P.gradient('#c8c9c2', '#9fa29b', 0.55);
    P.felt(0.7);
    P.layer((g) => g.fillRect(-0.18, 0.86, 0.36, 0.34), '#e8c47a', { depth: 0.3, lip: 0.3, shadow: 0.4 });
    P.glow((g) => g.fillRect(-0.14, 0.90, 0.28, 0.26));
  };
  for (const lx of [-3.6, 3.6]) {
    const lantern = crossCard(lanternPts, {
      paint: lanternPaint, paper, seed: 778 + lx, thickness: 0.06, edgeWidth: 0.035, pxPerUnit: 50, glowColor: PALETTE.glowWarm, glow: 0.35,
    });
    const lh = hinge(lantern, { at: new THREE.Vector3(lx, 0.02, 5.4), yaw: 0.4, open: 0, size: 0.22, rest: 0 });
    lh.order = 2.3;
    lh.swayAmp = 0;
    root.add(lh.group);
    addHinge(lh);
    registerGlow(lantern);
  }

  // Register warm dusk lamp pool at front hall entrance
  const lampWorld = new THREE.Vector3(0, 2.4, 4.4).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw).add(origin);
  registerLamp(lampWorld, 1.05);

  return { root, origin };
}
