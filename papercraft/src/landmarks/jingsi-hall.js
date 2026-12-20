/**
 * Landmark 1: 花蓮靜思堂 (Hualien Jing Si Hall)
 * Translated from real reference photos into handcrafted layered cardstock:
 * - Monumental 3-tier concave upturned copper-tile folded roofs (三層反宇重簷)
 * - Die-cut verdigris 3-orb finial (銅綠三圓寶頂) on each gable peak
 * - Light-grey granite grid folded-box main hall + tall dark gable window (glows at dusk)
 * - Stepped red-copper relief「卍」+ raised gold-ink stone plaque「靜 思 堂」
 * - 4 cylindrical rolled-paper porch columns (8-sided prismFold)
 * - Symmetric S-curved granite paper ramps with die-cut sculpted lotus-bud post heads (含苞蓮花柱頭)
 * - Flanking spherical trimmed paper trees (crossCard) & cut-paper lotus flowers over twin ponds
 */
import * as THREE from 'three';
import * as P2 from '../vendor/paperkit-2d.js';
import { makeCard, crossCard, prismFold, extrudedLayerStack, paperMaterial, hinge } from '../vendor/paperkit-3d.js';
import { PALETTE } from '../palette.js';

/**
 * Builds a single concave-curved folded-cardstock Asian temple roof tier (反宇飛簷)
 * composed of multi-segment curved tile slopes, upturned corner ridge ribs, and a verdigris 3-orb finial.
 */
function buildConcaveCopperRoof(paper, { w, d, rise, seed, pxPerUnit = 38 }) {
  const g = new THREE.Group();

  // Print copper-bronze scalloped tile texture onto a canvas for the curved roof panels
  const tileCanvas = document.createElement('canvas');
  tileCanvas.width = 512;
  tileCanvas.height = 384;
  const ctx = tileCanvas.getContext('2d');
  const r = P2.rng(seed);
  const gr = ctx.createLinearGradient(0, 0, 0, 384);
  gr.addColorStop(0, '#5a5344');
  gr.addColorStop(0.45, '#7c735e');
  gr.addColorStop(1, '#9b9178'); // sunlit lower copper-tan tiles like photo 0!
  ctx.fillStyle = gr;
  ctx.fillRect(0, 0, 512, 384);

  // Draw crisp vertical copper tile ribs & horizontal shingle courses
  const cols = 28;
  const rows = 14;
  const cw = 512 / cols;
  const rh = 384 / rows;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const shadeShift = (r() - 0.5) * 18;
      ctx.fillStyle = row < 3 ? `rgb(${94 + shadeShift},${82 + shadeShift},${68 + shadeShift})`
        : `rgb(${132 + shadeShift},${122 + shadeShift},${98 + shadeShift})`;
      ctx.fillRect(col * cw + 1, row * rh + 1, cw - 2, rh - 2);
      // Warm lip on lit edge
      ctx.fillStyle = 'rgba(246, 238, 218, 0.22)';
      ctx.fillRect(col * cw + 1, row * rh + 1, cw - 2, 2);
    }
  }
  // Dark ridge band at top & bottom eave trim
  ctx.fillStyle = '#484a45';
  ctx.fillRect(0, 0, 512, 24);
  ctx.fillStyle = '#464d47';
  ctx.fillRect(0, 360, 512, 24);

  // Multiply paper fibre sheet
  ctx.globalCompositeOperation = 'multiply';
  ctx.drawImage(paper.sheet, 0, 0, 512, 384);
  ctx.globalCompositeOperation = 'source-over';

  const tileTex = new THREE.CanvasTexture(tileCanvas);
  tileTex.colorSpace = THREE.SRGBColorSpace;
  tileTex.anisotropy = paper.map.anisotropy;
  const roofMat = paperMaterial({
    map: tileTex,
    normalMap: paper.normalMap,
    normalScale: 0.65,
    side: THREE.DoubleSide,
  });

  // Parametric concave double-slope roof (two curved cardstock sheets meeting at ridge)
  const segsU = 10;
  const segsV = 8;
  const halfW = w / 2;
  const halfD = d / 2;

  for (const side of [-1, 1]) {
    const geo = new THREE.PlaneGeometry(d, halfW, segsU, segsV);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const lz = pos.getX(i); // along depth (-halfD..halfD)
      const s = THREE.MathUtils.clamp((pos.getY(i) + halfW * 0.5) / halfW, 0, 1); // 0 at eave, 1 at ridge
      // Concave sweeping profile (反宇曲線: steep near ridge, sweeping outward + slight corner lift)
      const curveY = rise * Math.pow(s, 1.85);
      const cornerFlare = Math.pow(Math.min(1, Math.abs(lz) / Math.max(0.01, halfD)), 2.2) * (1 - s) * 0.42;
      const eaveLift = Math.pow(1 - s, 3.0) * 0.28;
      const x = side * (1 - s) * (halfW + 0.55);
      pos.setXYZ(i, x, curveY + cornerFlare + eaveLift, lz);
    }
    geo.computeVertexNormals();
    const slope = new THREE.Mesh(geo, roofMat);
    slope.castShadow = slope.receiveShadow = true;
    g.add(slope);
  }

  // Sweeping carved front & rear gable fascia bargeboards (cut-paper concave arch cards)
  const gablePts = [];
  const steps = 14;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps; // -1..1 across width
    const u = t * 2 - 1;
    const s = THREE.MathUtils.clamp(1 - Math.abs(u), 0, 1);
    const x = u * (halfW + 0.72);
    const y = rise * Math.pow(s, 1.85) + Math.pow(Math.abs(u), 3) * 0.36;
    gablePts.push([x, y + 0.48]);
  }
  for (let i = steps; i >= 0; i--) {
    const t = i / steps;
    const u = t * 2 - 1;
    const s = THREE.MathUtils.clamp(1 - Math.abs(u), 0, 1);
    const x = u * (halfW + 0.56);
    const y = rise * Math.pow(s, 1.85) + Math.pow(Math.abs(u), 3) * 0.25;
    gablePts.push([x, y - 0.14]);
  }
  const ridgeCardF = makeCard(gablePts, {
    paint: (P) => {
      P.gradient('#5b6962', '#444c47', 0.6);
      P.felt(0.7);
      P.marks('scallop', { color: PALETTE.verdigris, alpha: 0.42, size: 0.12, density: 0.9 });
    },
    paper, seed: seed + 17, thickness: 0.14, edgeWidth: 0.05, pxPerUnit, folds: [], back: 'mirror',
  });
  ridgeCardF.position.z = halfD + 0.06;
  const ridgeCardB = ridgeCardF.clone();
  ridgeCardB.position.z = -halfD - 0.06;
  g.add(ridgeCardF, ridgeCardB);

  // Horizontal ridge beam card along the top spine
  const spine = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.44, d + 0.65),
    paperMaterial({ color: '#4d5852', map: paper.map, normalMap: paper.normalMap, normalScale: 0.4 }),
  );
  spine.position.y = rise + 0.22;
  spine.castShadow = true;
  g.add(spine);

  // Iconic Verdigris Three-Orb Finial (銅綠三圓寶頂) at front & rear gable peaks
  const orbPts = [
    [-0.44, 0], [0.44, 0], [0.58, 0.55], [0.48, 0.92], [0.22, 0.86],
    [0.16, 1.24], [-0.16, 1.24], [-0.22, 0.86], [-0.48, 0.92], [-0.58, 0.55],
  ];
  const finialCard = makeCard(orbPts, {
    paint: (P) => {
      P.fill(PALETTE.verdigris);
      P.felt(0.6);
      // 3 sculpted copper-verdigris orbs (center highest, two flanking)
      P.layer((g2) => {
        g2.beginPath(); g2.arc(0, 0.98, 0.25, 0, Math.PI * 2); g2.fill();
        g2.beginPath(); g2.arc(-0.34, 0.68, 0.22, 0, Math.PI * 2); g2.fill();
        g2.beginPath(); g2.arc(0.34, 0.68, 0.22, 0, Math.PI * 2); g2.fill();
      }, '#6e978b', { depth: 0.55, lip: 0.7, shadow: 0.7 });
      P.layer((g2) => g2.fillRect(-0.36, 0.06, 0.72, 0.42), '#465852', { depth: 0.45, lip: 0.4, shadow: 0.5 });
    },
    paper, seed: seed + 29, thickness: 0.14, edgeWidth: 0.04, pxPerUnit: 48, folds: ['bottom'], back: 'mirror',
  });
  finialCard.position.set(0, rise + 0.18, halfD + 0.16);
  const finialBack = finialCard.clone();
  finialBack.position.set(0, rise + 0.18, -halfD - 0.16);
  g.add(finialCard, finialBack);

  return g;
}

export function buildJingSiHall(scene, paper, { addHinge, registerGlow, registerLamp }) {
  const origin = new THREE.Vector3(-17, 0, 10);
  const yaw = 0.34; // Faces SE toward the plaza, lotus ponds, and camera!
  const root = new THREE.Group();
  root.position.copy(origin);
  root.rotation.y = yaw;
  root.name = 'landmark-jingsi-hall';
  scene.add(root);

  const mainGroup = new THREE.Group();

  // 1) Raised granite terrace plinth (built masonry with stepped front stairs)
  const plinthMat = paperMaterial({ color: PALETTE.graniteLight, map: paper.map, normalMap: paper.normalMap, normalScale: 0.55 });
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(16.4, 0.95, 13.8), plinthMat);
  plinth.position.set(0, 0.475, -0.5);
  plinth.castShadow = plinth.receiveShadow = true;
  mainGroup.add(plinth);

  // Front stone stairs (4 thin crisp paper steps)
  for (let s = 0; s < 4; s++) {
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 0.22, 0.52),
      paperMaterial({ color: s % 2 ? PALETTE.graniteLight : '#d4d5ce', map: paper.map, normalMap: paper.normalMap, normalScale: 0.4 }),
    );
    step.position.set(0, 0.11 + s * 0.23, 8.2 - s * 0.52);
    step.castShadow = step.receiveShadow = true;
    mainGroup.add(step);
  }

  // 2) Granite-grid Main Hall Front Facade + Side Walls + Gable Wall
  const paintGraniteFacade = (P) => {
    const { x0, y0, w, h } = P.box;
    P.gradient('#cfd2cb', '#b4b8b1', 0.6);
    P.felt(0.75);
    // Signature Hualien Jing Si Hall granite square ashlar grid
    P.draw((g) => {
      g.strokeStyle = P2.rgba(PALETTE.ink, 0.19);
      g.lineWidth = 0.032;
      for (let gx = x0; gx <= x0 + w; gx += 0.58) {
        g.beginPath(); g.moveTo(gx, y0); g.lineTo(gx, y0 + h); g.stroke();
      }
      for (let gy = y0; gy <= y0 + h; gy += 0.58) {
        g.beginPath(); g.moveTo(x0, gy); g.lineTo(x0 + w, gy); g.stroke();
      }
    });

    // Recessed dark-wood grand entrance portal & flanking side doors
    P.layer((g) => g.fillRect(-1.55, y0 + 0.05, 3.1, 2.05), '#463326', { depth: 0.5, lip: 0.35, shadow: 0.7 });
    P.glow((g) => g.fillRect(-1.35, y0 + 0.18, 2.7, 1.8));
    for (const sx of [-4.4, -2.55, 2.55, 4.4]) {
      P.layer((g) => g.fillRect(sx - 0.42, y0 + 0.08, 0.84, 1.85), '#6e4228', { depth: 0.45, lip: 0.4, shadow: 0.6 });
      P.glow((g) => g.fillRect(sx - 0.30, y0 + 0.26, 0.60, 1.48));
    }

    // Horizontal clerestory band of warm amber windows under the plaque
    for (let i = -3; i <= 3; i++) {
      const wx = i * 0.46;
      P.layer((g) => g.fillRect(wx - 0.14, y0 + 2.32, 0.28, 0.42), '#e8c47e', { depth: 0.35, lip: 0.3, shadow: 0.4 });
      P.glow((g) => g.fillRect(wx - 0.12, y0 + 2.35, 0.24, 0.36));
    }

    // Tall vertical dark wooden gable window above the swastika (iconic in photos 0 & 1!)
    P.layer((g) => g.fillRect(-0.62, y0 + 5.15, 1.24, 1.75), '#3c2e24', { depth: 0.55, lip: 0.4, shadow: 0.7 });
    P.glow((g) => g.fillRect(-0.50, y0 + 5.26, 1.0, 1.52));

    P.innerShade(PALETTE.ink, { alpha: 0.22, blurPx: 10 });
  };

  // Gable silhouette matching the sweeping concave roofline
  const frontGablePts = [
    [-5.8, 0], [5.8, 0], [5.8, 3.85], [3.4, 4.35], [1.45, 5.65],
    [0, 7.35], [-1.45, 5.65], [-3.4, 4.35], [-5.8, 3.85],
  ];
  const frontWall = makeCard(frontGablePts, {
    paint: paintGraniteFacade, paper, seed: 601,
    thickness: 0.16, edgeWidth: 0.06, pxPerUnit: 42, folds: ['bottom'], glowColor: PALETTE.glowWarm, glow: 0.28,
  });
  frontWall.position.set(0, 0.95, 4.1);
  mainGroup.add(frontWall);

  // Main rear & side folded granite walls enclosing the volume cleanly
  const paintSideGranite = (P) => {
    const { x0, y0, w, h } = P.box;
    P.gradient('#c6c9c2', '#aaaea8', 0.6);
    P.felt(0.7);
    P.draw((g) => {
      g.strokeStyle = P2.rgba(PALETTE.ink, 0.18);
      g.lineWidth = 0.032;
      for (let gx = x0; gx <= x0 + w; gx += 0.6) { g.beginPath(); g.moveTo(gx, y0); g.lineTo(gx, y0 + h); g.stroke(); }
      for (let gy = y0; gy <= y0 + h; gy += 0.6) { g.beginPath(); g.moveTo(x0, gy); g.lineTo(x0 + w, gy); g.stroke(); }
    });
    // Tall narrow side wooden slit windows (matching photo 1!)
    for (const wx of [-3.2, 0, 3.2]) {
      P.layer((g) => g.fillRect(wx - 0.34, y0 + 0.45, 0.68, 2.85), '#6e4228', { depth: 0.45, lip: 0.4, shadow: 0.6 });
      P.glow((g) => g.fillRect(wx - 0.22, y0 + 0.60, 0.44, 2.55));
    }
    P.innerShade(PALETTE.ink, { alpha: 0.24, blurPx: 10 });
  };
  const sideRect = P2.shape.rect(9.6, 4.15);
  const sideL = makeCard(sideRect, { paint: paintSideGranite, paper, seed: 604, thickness: 0.16, edgeWidth: 0.06, pxPerUnit: 34, folds: ['bottom'], glowColor: PALETTE.glowWarm, glow: 0.28 });
  sideL.position.set(-5.75, 0.95, -0.7);
  sideL.rotation.y = -Math.PI / 2;
  const sideR = makeCard(sideRect, { paint: paintSideGranite, paper, seed: 605, thickness: 0.16, edgeWidth: 0.06, pxPerUnit: 34, folds: ['bottom'], glowColor: PALETTE.glowWarm, glow: 0.28 });
  sideR.position.set(5.75, 0.95, -0.7);
  sideR.rotation.y = Math.PI / 2;
  const backWall = makeCard(frontGablePts, { paint: paintSideGranite, paper, seed: 606, thickness: 0.16, edgeWidth: 0.06, pxPerUnit: 30, folds: ['bottom'], glowColor: PALETTE.glowWarm, glow: 0.28 });
  backWall.position.set(0, 0.95, -5.5);
  backWall.rotation.y = Math.PI;
  mainGroup.add(sideL, sideR, backWall);

  // Lower flanking side pavilions (left & right wings visible in photo 0!)
  for (const side of [-1, 1]) {
    const wing = prismFold(P2.shape.rect(3.2, 6.2), {
      h: 2.75, roof: 'flat', center: true, paper, seed: 610 + side,
      paints: { wall: paintSideGranite, roof: (P) => { P.fill(PALETTE.copperRoof); P.felt(0.6); } },
      print: { pxPerUnit: 30, effects: 1 },
    });
    wing.position.set(side * 7.25, 0.95, -0.6);
    mainGroup.add(wing);
  }

  // 3) Stepped Layered Red-Copper「卍」Relief + Projecting Gold-Ink「靜 思 堂」Stone Plaque
  const swastikaCanvas = document.createElement('canvas');
  swastikaCanvas.width = 160;
  swastikaCanvas.height = 160;
  const sc = swastikaCanvas.getContext('2d');
  sc.fillStyle = '#c8cbc4';
  sc.fillRect(0, 0, 160, 160);
  // Crisp red-copper Buddhist 卍 symbol
  sc.fillStyle = PALETTE.copperSwastika;
  const arm = 22;
  sc.fillRect(80 - arm / 2, 22, arm, 116);
  sc.fillRect(22, 80 - arm / 2, 116, arm);
  sc.fillRect(80 - arm / 2, 22, 58, arm); // top right
  sc.fillRect(22, 138 - arm, 58, arm);    // bottom left
  sc.fillRect(22, 22, arm, 58);           // top left
  sc.fillRect(138 - arm, 80, arm, 58);    // bottom right
  sc.globalCompositeOperation = 'multiply';
  sc.drawImage(paper.sheet, 0, 0, 160, 160);

  const swastikaRelief = extrudedLayerStack(P2.shape.rect(1.15, 1.15), {
    paper, seed: 618,
    layers: [
      { depth: 0.12, color: PALETTE.graniteDark, z: 0 },
      { depth: 0.12, color: PALETTE.copperSwastika, z: 0.12, faceCanvas: swastikaCanvas },
    ],
  });
  swastikaRelief.position.set(0, 4.92, 4.24);
  mainGroup.add(swastikaRelief);

  // Projecting granite portico fascia with raised gold-ink「靜 思 堂」plaque!
  const plaqueCard = makeCard(P2.shape.rect(4.2, 1.02), {
    paint: (P) => {
      const { x0, y0, w, h } = P.box;
      P.gradient('#d8dad4', '#c1c4bd', 0.5);
      P.felt(0.7);
      // Granite grid
      P.draw((g) => {
        g.strokeStyle = P2.rgba(PALETTE.ink, 0.16);
        g.lineWidth = 0.025;
        for (let gx = x0; gx <= x0 + w; gx += 0.6) { g.beginPath(); g.moveTo(gx, y0); g.lineTo(gx, y0 + h); g.stroke(); }
        // Raised gold calligraphy「靜 思 堂」with warm drop shadow
        g.save();
        g.scale(1, -1);
        g.font = 'bold 0.54px "Songti TC", "Noto Serif TC", Georgia, serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillStyle = P2.rgba(PALETTE.ink, 0.72);
        g.fillText('靜   思   堂', 0.03, -(y0 + h * 0.48) + 0.03);
        g.fillStyle = '#c48622';
        g.fillText('靜   思   堂', 0, -(y0 + h * 0.48));
        g.lineWidth = 0.018;
        g.strokeStyle = P2.rgba('#6e4612', 0.55);
        g.strokeText('靜   思   堂', 0, -(y0 + h * 0.48));
        g.restore();
      });
    },
    paper, seed: 622, thickness: 0.34, edgeWidth: 0.045, pxPerUnit: 68, folds: [],
  });
  plaqueCard.position.set(0, 3.68, 5.78);
  mainGroup.add(plaqueCard);

  // Portico beam slab behind plaque
  const porticoRoof = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.65, 1.85), plinthMat);
  porticoRoof.position.set(0, 4.18, 4.78);
  porticoRoof.castShadow = porticoRoof.receiveShadow = true;
  mainGroup.add(porticoRoof);

  // 4 Cylindrical Rolled-Paper Porch Columns (8-sided prismFold!)
  const colXs = [-3.35, -1.65, 1.65, 3.35];
  const colFP = P2.shape.ngon(8, 0.32);
  const colWallPaint = (P) => { P.gradient('#d5d7d0', '#b7bab3', 0.5); P.felt(0.6); };
  for (let i = 0; i < colXs.length; i++) {
    const col = prismFold(colFP, {
      h: 3.1, roof: 'none', center: true, paper, seed: 630 + i,
      paints: { wall: colWallPaint }, print: { pxPerUnit: 28, effects: 0 },
    });
    col.position.set(colXs[i], 0.95, 5.25);
    mainGroup.add(col);
  }

  // 4) THREE-TIER Concave Upturned Copper-Tile Folded Roofs (三層反宇重簷 — iconic silhouette from photo 4!)
  const tier1 = buildConcaveCopperRoof(paper, { w: 12.6, d: 3.9, rise: 3.55, seed: 640 });
  tier1.position.set(0, 4.45, 3.25);
  const tier2 = buildConcaveCopperRoof(paper, { w: 13.8, d: 4.4, rise: 4.35, seed: 645 });
  tier2.position.set(0, 5.15, -0.35);
  const tier3 = buildConcaveCopperRoof(paper, { w: 14.8, d: 4.8, rise: 5.05, seed: 650 });
  tier3.position.set(0, 5.85, -4.15);
  // Lower flanking side wing curved eave caps
  const wingRoofL = buildConcaveCopperRoof(paper, { w: 4.4, d: 5.4, rise: 1.55, seed: 655, pxPerUnit: 28 });
  wingRoofL.position.set(-7.5, 3.55, -0.5);
  const wingRoofR = buildConcaveCopperRoof(paper, { w: 4.4, d: 5.4, rise: 1.55, seed: 656, pxPerUnit: 28 });
  wingRoofR.position.set(7.5, 3.55, -0.5);
  mainGroup.add(tier1, tier2, tier3, wingRoofL, wingRoofR);

  // 5) Symmetric S-Curved Granite Paper Ramps & Die-Cut Sculpted Lotus-Bud Newel Posts (含苞蓮花柱頭)
  const rampPts = [
    [0, 0], [4.1, 0], [4.1, 0.45],
    [3.1, 0.58], [2.1, 1.15], [1.1, 1.52], [0.2, 1.25], [0, 0.95],
  ];
  const rampPaint = (P) => {
    P.gradient('#dfdfd8', '#c1c2bb', 0.5);
    P.felt(0.65);
    P.layer((g) => {
      g.beginPath();
      g.moveTo(0.1, 0.92); g.quadraticCurveTo(1.2, 1.46, 2.2, 1.08);
      g.quadraticCurveTo(3.1, 0.54, 4.0, 0.42);
      g.lineTo(4.0, 0.25); g.lineTo(0.1, 0.72); g.closePath(); g.fill();
    }, '#ecece5', { depth: 0.45, lip: 0.6, shadow: 0.5 });
  };
  const rampMats = makeCard(rampPts, { paint: rampPaint, paper, seed: 660, thickness: 0.22, edgeWidth: 0.05, pxPerUnit: 40, back: 'mirror' }).material;

  // Die-cut lotus-bud pillar cap (含苞蓮花柱頭)
  const lotusBudPts = [
    [-0.36, 0], [0.36, 0], [0.46, 0.34], [0.34, 0.74], [0, 1.02], [-0.34, 0.74], [-0.46, 0.34],
  ];
  const lotusBudMats = makeCard(lotusBudPts, {
    paint: (P) => {
      P.gradient('#ecebe4', '#cbccc5', 0.4);
      P.felt(0.5);
      // Carved overlapping lotus petals
      P.layer((g) => {
        g.beginPath(); g.moveTo(0, 0.96); g.quadraticCurveTo(0.32, 0.52, 0.18, 0.08);
        g.lineTo(-0.18, 0.08); g.quadraticCurveTo(-0.32, 0.52, 0, 0.96); g.fill();
      }, '#f6f4ec', { depth: 0.4, lip: 0.6, shadow: 0.5 });
      P.draw((g) => {
        g.strokeStyle = P2.rgba(PALETTE.ink, 0.35); g.lineWidth = 0.03;
        g.beginPath(); g.moveTo(0, 0.1); g.lineTo(0, 0.9); g.stroke();
      });
    },
    paper, seed: 665, thickness: 0.12, edgeWidth: 0.04, pxPerUnit: 52, back: 'mirror',
  }).material;

  for (const side of [-1, 1]) {
    for (const offset of [2.95, 5.35]) {
      const ramp = makeCard(rampPts, { materials: rampMats, thickness: 0.22 });
      ramp.rotation.y = -Math.PI / 2;
      ramp.position.set(side * offset, 0, 6.2);
      mainGroup.add(ramp);

      // Lotus-bud newel post at the front foot of each ramp
      const bud = crossCard(lotusBudPts, { materials: lotusBudMats, thickness: 0.10, paper, seed: 668 });
      bud.position.set(side * offset, 0.35, 10.35);
      mainGroup.add(bud);
    }
  }

  // Mount main Jing Si Hall assembly on a real bottom-crease pop-up hinge!
  const hallHinge = hinge(mainGroup, { at: new THREE.Vector3(0, 0.02, 0), yaw: 0, open: 0, size: 0.85, rest: 0 });
  hallHinge.order = 2.4;
  hallHinge.swayAmp = 0;
  root.add(hallHinge.group);
  addHinge(hallHinge);
  registerGlow(mainGroup);

  // 6) Flanking Spherical Trimmed Paper Trees (slotted crossCard — matching photo 0!)
  const sphereTreePts = P2.shape.radial(P2.rng(670), {
    cx: 0, cy: 2.35, rx: 2.25, ry: 2.05, lobes: 7, depth: 0.11, stalk: { w: 0.72, base: 0 },
  });
  const sphereTreePaint = (P) => {
    const { x0, y0, w, h } = P.box;
    P.gradient(PALETTE.foliageBright, PALETTE.foliageDeep, 0.7);
    P.felt(0.8);
    // Bold countable layered leaf motifs across the spherical canopy
    const r = P.r;
    P.layer((g) => {
      for (let i = 0; i < 24; i++) {
        const a = r() * Math.PI * 2;
        const rad = 0.25 + r() * 1.65;
        const lx = Math.cos(a) * rad;
        const ly = y0 + h * 0.56 + Math.sin(a) * rad * 0.82;
        g.fillStyle = i % 3 === 0 ? '#9ab66e' : i % 2 === 0 ? '#325339' : '#658c56';
        P2.fillLeaf(g, lx, ly, 0.62 + r() * 0.25, a + 0.5);
      }
    }, PALETTE.foliageMid, { depth: 0.6, lip: 0.6, shadow: 0.65 });
    P.innerShade(PALETTE.ink, { alpha: 0.28, blurPx: 10 });
  };
  const sphereMats = makeCard(sphereTreePts, {
    paint: sphereTreePaint, paper, seed: 672, thickness: 0.09, edgeWidth: 0.07, pxPerUnit: 38, back: 'mirror',
  }).material;

  const treeSpots = [
    [-9.2, 5.4, 1.05], [9.2, 5.4, 1.05],
    [-10.5, 0.8, 0.92], [10.5, 0.8, 0.92],
    [-8.6, -5.8, 1.12], [8.6, -5.8, 1.12],
  ];
  treeSpots.forEach(([tx, tz, sc], idx) => {
    const tree = crossCard(sphereTreePts, { materials: sphereMats, thickness: 0.09, paper, seed: 680 + idx });
    tree.scale.setScalar(sc);
    const th = hinge(tree, { at: new THREE.Vector3(tx, 0.02, tz), yaw: 0.4 + idx * 0.5, open: 0, size: 0.45, rest: (idx % 2 ? 1 : -1) * 0.03 });
    th.order = 2.6 + idx * 0.08;
    th.swayAmp = 0.55;
    root.add(th.group);
    addHinge(th);
  });

  // 7) Cut-paper pink lotus blossoms standing on the twin printed lotus ponds
  const lotusPts = [
    [-0.45, 0], [0.45, 0], [0.62, 0.34], [0.35, 0.58], [0, 0.72], [-0.35, 0.58], [-0.62, 0.34],
  ];
  const lotusMats = makeCard(lotusPts, {
    paint: (P) => {
      P.gradient('#f0b6b4', PALETTE.lotusPink, 0.5);
      P.layer((g) => {
        g.beginPath(); g.arc(0, 0.25, 0.16, 0, Math.PI * 2); g.fill();
      }, PALETTE.goldLeaf, { depth: 0.35, lip: 0.5, shadow: 0.4 });
    },
    paper, seed: 690, thickness: 0.05, edgeWidth: 0.03, pxPerUnit: 50, back: 'mirror',
  }).material;
  const lotusCoords = [[-7.2, 7.6], [-5.8, 8.6], [6.4, 6.2], [7.8, 7.2]];
  lotusCoords.forEach(([lx, lz], idx) => {
    const lc = makeCard(lotusPts, { materials: lotusMats, thickness: 0.05 });
    const lh = hinge(lc, { at: new THREE.Vector3(lx, 0.02, lz), yaw: (idx - 1.5) * 0.3, open: 0, size: 0.15, rest: 0.02 });
    lh.order = 2.9 + idx * 0.05;
    lh.swayAmp = 0.7;
    root.add(lh.group);
    addHinge(lh);
  });

  // Register warm dusk lamp pools at the portico & front ramps
  const worldLamp1 = new THREE.Vector3(0, 3.2, 5.8).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw).add(origin);
  const worldLamp2 = new THREE.Vector3(0, 5.8, 4.8).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw).add(origin);
  registerLamp(worldLamp1, 1.15);
  registerLamp(worldLamp2, 0.85);

  return { root, origin };
}
