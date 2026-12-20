/**
 * Closed-loop Hualien coastal railway spline, printed ground rail bed,
 * and open-construction handcrafted cardstock sea trestle bridge (海上長橋).
 */
import * as THREE from 'three';
import * as P2 from './vendor/paperkit-2d.js';
import { makeCard, paperMaterial, hinge } from './vendor/paperkit-3d.js';
import { PALETTE } from './palette.js';

/**
 * Coastline x(z): West (x < coastX) is Hualien land, East (x > coastX) is the Pacific Ocean.
 * Curves organically from Qingshui Cliff (north) into the Qixingtan crescent bay (middle)
 * and out toward the southern flower headland.
 */
export function coastX(z) {
  // Smooth multi-sine crescent bay centered around z = 2
  const crescent = -10.5 * Math.exp(-(((z - 1.5) / 26) ** 2));
  const northCape = 9.0 * Math.exp(-(((z + 44) / 18) ** 2));
  const southHead = 7.5 * Math.exp(-(((z - 46) / 20) ** 2));
  return 24.5 + crescent + northCape + southHead + 1.8 * Math.sin(z * 0.065);
}

/**
 * Control points of the closed scenic railway loop (x, z).
 * Carefully routed to pass all 5 Hualien landmarks with generous clearances,
 * traverse the Qingshui Cliff tunnel portal, cross the Pacific sea bridge,
 * and sweep past the southern daylily flower slope.
 */
const CONTROL_PTS = [
  [36,  24],  // South bridge ramp
  [44,   8],  // Sea bridge south-mid
  [44,  -8],  // Sea bridge north-mid
  [36, -24],  // North bridge ramp
  [18, -36],  // Qingshui Cliff tunnel & ledge
  [-8, -38],  // North foothills
  [-34, -32], // NW valley past Jing Si Abode
  [-44,  -8], // West foothill straight
  [-43,  18], // SW avenue between Jing Si Hall & Tzu Chi Univ
  [-22,  38], // South campus bend
  [ 8,   40], // Coastal Flower Slope & Station
  [26,   34], // Approaching south sea abutment
];

/**
 * Elevation of the railway deck above y = 0.
 * Ground-level (0.14) on land, rising smoothly up onto the open sea trestle bridge (y = 2.75)
 * across the Pacific bay on the east side.
 */
export function trackElevationAt(x, z) {
  const cx = coastX(z);
  const overSea = x - cx;
  // Smooth ramp starting 6 units inland, reaching full deck height 2.76 over the Pacific bay
  const t = THREE.MathUtils.smoothstep(overSea, -6.0, 8.5);
  // Keep north cape tunnel section & south headland level on land (note: min < max for smoothstep!)
  const northMask = THREE.MathUtils.smoothstep(z, -33, -22);
  const southMask = 1.0 - THREE.MathUtils.smoothstep(z, 22, 33);
  return 0.14 + 2.62 * t * northMask * southMask;
}

export function createRailway(paper) {
  const pts3 = CONTROL_PTS.map(([x, z]) => new THREE.Vector3(x, trackElevationAt(x, z), z));
  const curve = new THREE.CatmullRomCurve3(pts3, true, 'catmullrom', 0.5);
  const totalLength = curve.getLength();

  // Pre-sample dense polyline for fast ground painting, proximity queries, and bridge placement
  const N = 360;
  const samples = [];
  for (let i = 0; i < N; i++) {
    const u = i / N;
    const p = curve.getPointAt(u);
    p.y = trackElevationAt(p.x, p.z);
    const tan = curve.getTangentAt(u).normalize();
    samples.push({ u, pos: p, tan, elev: p.y });
  }

  // Smooth sample lookup (exact y from trackElevationAt)
  function sampleAt(u) {
    const wrapped = ((u % 1) + 1) % 1;
    const pos = curve.getPointAt(wrapped);
    pos.y = trackElevationAt(pos.x, pos.z);
    const tan = curve.getTangentAt(wrapped);
    const pAhead = curve.getPointAt((wrapped + 0.002) % 1);
    pAhead.y = trackElevationAt(pAhead.x, pAhead.z);
    const pBehind = curve.getPointAt((wrapped + 0.998) % 1);
    pBehind.y = trackElevationAt(pBehind.x, pBehind.z);
    tan.copy(pAhead).sub(pBehind).normalize();
    return { pos, tan };
  }

  // Distance in XZ from any point to the track centerline (for placement exclusion & slipstream)
  function distToTrackXZ(x, z) {
    let best = Infinity;
    let bestU = 0;
    for (let i = 0; i < samples.length; i += 2) {
      const s = samples[i];
      const d = Math.hypot(x - s.pos.x, z - s.pos.z);
      if (d < best) { best = d; bestU = s.u; }
    }
    return { dist: best, u: bestU };
  }

  // Find parameter u closest to a given (x, z)
  function nearestU(x, z) {
    return distToTrackXZ(x, z).u;
  }

  // Build 3D printed cardstock rail ties, twin steel-ink rails, and open-trestle sea bridge
  const group = new THREE.Group();
  group.name = 'railway';
  const bridgeHinges = [];

  // 1) Shared dead-matte paper materials for rails & sleepers
  const tieMat = paperMaterial({ color: '#7d5a3b', map: paper.map, normalMap: paper.normalMap, normalScale: 0.4 });
  const railMat = paperMaterial({ color: '#564d47', map: paper.map, normalMap: paper.normalMap, normalScale: 0.25 });
  const deckMat = paperMaterial({ color: PALETTE.woodDeck, map: paper.map, normalMap: paper.normalMap, normalScale: 0.55 });
  const parapetMat = paperMaterial({ color: PALETTE.trainCream, map: paper.map, normalMap: paper.normalMap, normalScale: 0.4 });

  // Wooden cardstock sleepers along the entire loop via InstancedMesh (matte, thin card slabs)
  const tieCount = 260;
  const tieGeo = new THREE.BoxGeometry(2.55, 0.09, 0.34);
  const tiesMesh = new THREE.InstancedMesh(tieGeo, tieMat, tieCount);
  tiesMesh.castShadow = true;
  tiesMesh.receiveShadow = true;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < tieCount; i++) {
    const { pos, tan } = sampleAt(i / tieCount);
    dummy.position.set(pos.x, pos.y + 0.03, pos.z);
    dummy.lookAt(pos.x + tan.x, pos.y + 0.03 + tan.y, pos.z + tan.z);
    dummy.updateMatrix();
    tiesMesh.setMatrixAt(i, dummy.matrix);
  }
  tiesMesh.instanceMatrix.needsUpdate = true;
  group.add(tiesMesh);

  // Twin continuous matte cardstock rails (thin ribbon extrusions)
  function buildRailRibbon(offsetSign) {
    const segs = 260;
    const halfGauge = 0.72 * offsetSign;
    const hw = 0.065;
    const h = 0.11;
    const verts = [];
    const indices = [];
    const normals = [];
    const uvs = [];

    for (let i = 0; i <= segs; i++) {
      const { pos, tan } = sampleAt((i % segs) / segs);
      const right = new THREE.Vector3(-tan.z, 0, tan.x).normalize();
      const cx = pos.x + right.x * halfGauge;
      const cz = pos.z + right.z * halfGauge;
      const y0 = pos.y + 0.07;
      const y1 = y0 + h;
      const rx = right.x * hw, rz = right.z * hw;

      // 4 corners per ring: top-left, top-right, bot-right, bot-left
      verts.push(
        cx - rx, y1, cz - rz,
        cx + rx, y1, cz + rz,
        cx + rx, y0, cz + rz,
        cx - rx, y0, cz - rz,
      );
      normals.push(0, 1, 0, 0, 1, 0, right.x, 0, right.z, -right.x, 0, -right.z);
      const v = i * 0.25;
      uvs.push(0, v, 1, v, 1, v, 0, v);
    }

    for (let i = 0; i < segs; i++) {
      const a = i * 4, b = (i + 1) * 4;
      // top face
      indices.push(a + 0, a + 1, b + 1, a + 0, b + 1, b + 0);
      // right face
      indices.push(a + 1, a + 2, b + 2, a + 1, b + 2, b + 1);
      // left face
      indices.push(a + 3, a + 0, b + 0, a + 3, b + 0, b + 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, railMat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }
  group.add(buildRailRibbon(-1), buildRailRibbon(1));

  // 2) Open-Construction Cardstock Sea Trestle Bridge (海上長橋)
  // Build plank deck segments + side parapet ribbons where elev > 0.25
  const bridgeSegs = [];
  for (let i = 0; i < N; i++) {
    const s = samples[i];
    if (s.elev > 0.26) bridgeSegs.push(s);
  }

  // Continuous plank deck & low cream guardrails for bridge span
  const deckGeo = new THREE.BoxGeometry(3.4, 0.16, 1.55);
  const railPostGeo = new THREE.BoxGeometry(0.14, 0.62, 0.14);
  const railBarGeo = new THREE.BoxGeometry(0.12, 0.12, 1.58);
  const bridgeCount = Math.floor(bridgeSegs.length / 2);

  if (bridgeCount > 0) {
    const deckInst = new THREE.InstancedMesh(deckGeo, deckMat, bridgeCount);
    const railLInst = new THREE.InstancedMesh(railBarGeo, parapetMat, bridgeCount);
    const railRInst = new THREE.InstancedMesh(railBarGeo, parapetMat, bridgeCount);
    const postInst = new THREE.InstancedMesh(railPostGeo, tieMat, bridgeCount * 2);
    deckInst.castShadow = deckInst.receiveShadow = true;
    railLInst.castShadow = railRInst.castShadow = true;
    postInst.castShadow = true;

    let pIdx = 0;
    for (let i = 0; i < bridgeCount; i++) {
      const s = bridgeSegs[i * 2];
      const right = new THREE.Vector3(-s.tan.z, 0, s.tan.x).normalize();

      dummy.position.set(s.pos.x, s.pos.y - 0.08, s.pos.z);
      dummy.lookAt(s.pos.x + s.tan.x, s.pos.y - 0.08 + s.tan.y, s.pos.z + s.tan.z);
      dummy.updateMatrix();
      deckInst.setMatrixAt(i, dummy.matrix);

      // Left & right guardrails
      dummy.position.set(s.pos.x - right.x * 1.62, s.pos.y + 0.52, s.pos.z - right.z * 1.62);
      dummy.lookAt(dummy.position.x + s.tan.x, dummy.position.y + s.tan.y, dummy.position.z + s.tan.z);
      dummy.updateMatrix();
      railLInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(s.pos.x + right.x * 1.62, s.pos.y + 0.52, s.pos.z + right.z * 1.62);
      dummy.lookAt(dummy.position.x + s.tan.x, dummy.position.y + s.tan.y, dummy.position.z + s.tan.z);
      dummy.updateMatrix();
      railRInst.setMatrixAt(i, dummy.matrix);

      // Side posts
      for (const side of [-1, 1]) {
        dummy.position.set(s.pos.x + right.x * 1.62 * side, s.pos.y + 0.28, s.pos.z + right.z * 1.62 * side);
        dummy.rotation.set(0, Math.atan2(s.tan.x, s.tan.z), 0);
        dummy.updateMatrix();
        postInst.setMatrixAt(pIdx++, dummy.matrix);
      }
    }
    deckInst.instanceMatrix.needsUpdate = true;
    railLInst.instanceMatrix.needsUpdate = true;
    railRInst.instanceMatrix.needsUpdate = true;
    postInst.instanceMatrix.needsUpdate = true;
    group.add(deckInst, railLInst, railRInst, postInst);

    // Open-frame die-cut cardstock trestle piers (with arched openings cut through!) on hinges
    const pierPts = [[-1.95, 0], [1.95, 0], [1.65, 2.75], [-1.65, 2.75]];
    const archHole = [
      [-0.82, 0.25], [0.82, 0.25], [0.82, 1.55],
      [0.52, 2.02], [0, 2.18], [-0.52, 2.02], [-0.82, 1.55],
    ];
    const pierPaint = (P) => {
      P.gradient(P2.shade(PALETTE.woodPier, 0.1), P2.shade(PALETTE.woodPier, -0.15), 0.7);
      P.felt(0.75);
      // Timber cross-beams & plank joints
      P.layer((g) => {
        g.fillRect(-1.8, 2.35, 3.6, 0.32);
        g.fillRect(-1.85, 0.05, 0.52, 2.5);
        g.fillRect(1.33, 0.05, 0.52, 2.5);
      }, PALETTE.woodDeck, { depth: 0.7, lip: 0.7, shadow: 0.7 });
      // Rivet / bolt dots & wood grain ticks
      P.marks('rivet', { color: PALETTE.ink, alpha: 0.5, size: 0.08, density: 0.9 });
      P.innerShade(PALETTE.ink, { alpha: 0.22, blurPx: 8 });
    };
    const pierMaterials = makeCard(pierPts, {
      paint: pierPaint,
      paper,
      seed: 410,
      thickness: 0.14,
      edgeWidth: 0.07,
      pxPerUnit: 38,
      holes: [archHole],
      back: 'mirror',
    }).material;

    const pierStride = Math.max(1, Math.floor(bridgeSegs.length / 11));
    for (let i = 3; i < bridgeSegs.length - 3; i += pierStride) {
      const s = bridgeSegs[i];
      if (s.elev < 0.75) continue;
      const scaleY = (s.elev - 0.1) / 2.75;
      const card = makeCard(pierPts, {
        materials: pierMaterials,
        thickness: 0.14,
        holes: [archHole],
      });
      card.scale.set(1, scaleY, 1);
      const yaw = Math.atan2(s.tan.x, s.tan.z);
      const h = hinge(card, {
        at: new THREE.Vector3(s.pos.x, 0.02, s.pos.z),
        yaw,
        open: 0,
        size: 0.35,
        rest: 0,
      });
      h.order = 0.6 + i * 0.012;
      h.swayAmp = 0;
      group.add(h.group);
      bridgeHinges.push(h);
    }
  }

  return {
    group,
    curve,
    samples,
    totalLength,
    sampleAt,
    distToTrackXZ,
    nearestU,
    bridgeHinges,
    // Key railway u positions for camera presets & landmarks
    uBridgeMid: nearestU(44, 0),
    uCliffTunnel: nearestU(18, -36),
    uFlowerSlope: nearestU(8, 40),
  };
}
