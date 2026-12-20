import * as THREE from './vendor/three.module.js';
import { getTerrainHeight } from './terrain.js';

// Closed-loop Hualien coastal-to-valley railway spline (CatmullRomCurve3)
// Order goes South along Pacific Ocean Viaduct -> Coastal Station -> Qixingtan ->
// Tzu Chi Univ -> Hualien Jing Si Hall -> Jing Si Abode -> Qingshui Cliff Tunnel -> Ocean Viaduct.
const WAYPOINTS = [
  [124, 6.4, -142], // 0: Emerging onto ocean bridge from Qingshui cliff
  [138, 6.4, -84],  // 1: Center of Pacific Ocean Viaduct
  [134, 6.4, -22],  // 2: South span of ocean viaduct
  [104, 6.1, 14],   // 3: Landfall toward coastal station
  [85, 5.8, 38],    // 4: Coastal Whistle-Stop Station & flower slope
  [64, 5.2, 82],    // 5: Qixingtan northern crescent view
  [54, 4.9, 126],   // 6: Qixingtan pebble beach & pavilion overlook
  [34, 4.7, 165],   // 7: Southern headland bend
  [-14, 4.7, 174],  // 8: Passing Tzu Chi University south lawn
  [-62, 5.0, 142],  // 9: Turning north between Tzu Chi Univ & Jing Si Hall
  [-62, 5.3, 66],   // 10: Grand frontal pass of Hualien Jing Si Hall
  [-78, 5.5, 0],    // 11: Huadong green valley straight
  [-94, 5.7, -68],  // 12: Passing Jing Si Abode & golden rice paddies
  [-74, 6.2, -138], // 13: Climbing north toward marble foothills
  [-10, 6.8, -184], // 14: Entering Qingshui Cliff tunnel
  [66, 6.8, -180]   // 15: Exiting cliffside viaduct back to the Pacific
];

export function buildRailway(scene) {
  const pts = WAYPOINTS.map(([x, y, z]) => new THREE.Vector3(x, y, z));
  const curve = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.45);
  const totalLength = curve.getLength();

  const group = new THREE.Group();
  scene.add(group);

  // Materials
  const railMat = new THREE.MeshStandardMaterial({ color: '#8e99a4', roughness: 0.35, metalness: 0.72 });
  const sleeperMat = new THREE.MeshStandardMaterial({ color: '#5f4b3b', roughness: 0.9, metalness: 0.0 });
  const concreteMat = new THREE.MeshStandardMaterial({ color: '#d5d2c9', roughness: 0.86, metalness: 0.0 });
  const pierMat = new THREE.MeshStandardMaterial({ color: '#c4c2ba', roughness: 0.88, metalness: 0.0 });
  const ballastMat = new THREE.MeshStandardMaterial({ color: '#7a756c', roughness: 0.95, metalness: 0.0 });
  const mastMat = new THREE.MeshStandardMaterial({ color: '#7d8a92', roughness: 0.6, metalness: 0.35 });

  // Helper: build continuous ribbon/extruded rail along curve with lateral offset
  function buildOffsetRail(lateralOffset, yOffset, width, height, mat, steps = 420) {
    const positions = [];
    const normals = [];
    const indices = [];
    const up = new THREE.Vector3(0, 1, 0);
    const tan = new THREE.Vector3();
    const right = new THREE.Vector3();
    const center = new THREE.Vector3();

    const halfW = width * 0.5;
    // 4-point cross section (top-left, top-right, bottom-right, bottom-left)
    const profile = [
      [-halfW, height],
      [halfW, height],
      [halfW, 0],
      [-halfW, 0]
    ];

    for (let i = 0; i <= steps; i++) {
      const t = (i % steps) / steps;
      curve.getPointAt(t, center);
      curve.getTangentAt(t, tan).normalize();
      right.crossVectors(tan, up).normalize();

      for (let p = 0; p < 4; p++) {
        const px = center.x + right.x * (lateralOffset + profile[p][0]);
        const py = center.y + yOffset + profile[p][1];
        const pz = center.z + right.z * (lateralOffset + profile[p][0]);
        positions.push(px, py, pz);
        normals.push(p < 2 ? 0 : (p === 2 ? right.x : -right.x), p < 2 ? 1 : 0, p < 2 ? 0 : (p === 2 ? right.z : -right.z));
      }
    }

    for (let i = 0; i < steps; i++) {
      const a = i * 4;
      const b = (i + 1) * 4;
      for (let p = 0; p < 4; p++) {
        const p2 = (p + 1) % 4;
        indices.push(a + p, b + p, b + p2, a + p, b + p2, a + p2);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }

  // Twin steel rails (gauge ~1.25m visually clear in 3D)
  const gaugeHalf = 0.62;
  group.add(buildOffsetRail(-gaugeHalf, 0.12, 0.11, 0.14, railMat, 460));
  group.add(buildOffsetRail(gaugeHalf, 0.12, 0.11, 0.14, railMat, 460));

  // Continuous concrete bridge deck / ballast bed ribbon
  group.add(buildOffsetRail(0, -0.52, 3.2, 0.64, concreteMat, 400));
  // Raised safety curb edges along deck
  group.add(buildOffsetRail(-1.55, 0.1, 0.22, 0.34, concreteMat, 360));
  group.add(buildOffsetRail(1.55, 0.1, 0.22, 0.34, concreteMat, 360));

  // Instanced wooden/concrete sleepers
  const sleeperCount = Math.floor(totalLength / 1.15);
  const sleeperGeo = new THREE.BoxGeometry(2.15, 0.14, 0.26);
  const sleeperMesh = new THREE.InstancedMesh(sleeperGeo, sleeperMat, sleeperCount);
  sleeperMesh.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const up = new THREE.Vector3(0, 1, 0);
  const p = new THREE.Vector3();
  const tan = new THREE.Vector3();
  const lookTarget = new THREE.Vector3();

  for (let i = 0; i < sleeperCount; i++) {
    const t = i / sleeperCount;
    curve.getPointAt(t, p);
    curve.getTangentAt(t, tan).normalize();
    dummy.position.set(p.x, p.y + 0.05, p.z);
    lookTarget.copy(dummy.position).add(tan);
    dummy.lookAt(lookTarget);
    dummy.updateMatrix();
    sleeperMesh.setMatrixAt(i, dummy.matrix);
  }
  sleeperMesh.instanceMatrix.needsUpdate = true;
  group.add(sleeperMesh);

  // Viaduct piers over water & low ground + embankment skirts on land + overhead catenary poles
  const pierPositions = []; // Exported so ocean shader renders white foam rings around sea piers!
  const pierInterval = 18; // meters between piers
  const pierSteps = Math.floor(totalLength / pierInterval);

  const pierColGeo = new THREE.CylinderGeometry(0.95, 1.35, 1, 10);
  const pierCapGeo = new THREE.BoxGeometry(3.8, 0.75, 1.85);
  const mastPoleGeo = new THREE.CylinderGeometry(0.08, 0.11, 5.4, 6);
  const mastArmGeo = new THREE.BoxGeometry(2.2, 0.09, 0.09);

  const pierGroup = new THREE.Group();
  const mastGroup = new THREE.Group();
  group.add(pierGroup, mastGroup);

  for (let i = 0; i < pierSteps; i++) {
    const t = i / pierSteps;
    curve.getPointAt(t, p);
    curve.getTangentAt(t, tan).normalize();
    const right = new THREE.Vector3().crossVectors(tan, up).normalize();
    const groundY = getTerrainHeight(p.x, p.z);
    const clearance = p.y - groundY;

    // Skip tunnel interior for catenary masts & tall piers
    const inTunnel = p.z < -172 && p.x > -24 && p.x < 56;

    if (clearance > 1.2 && !inTunnel) {
      const bottomY = Math.min(groundY - 2.0, -4.5);
      const colH = Math.max(1.5, p.y - 0.55 - bottomY);
      const col = new THREE.Mesh(pierColGeo, pierMat);
      col.position.set(p.x, bottomY + colH * 0.5, p.z);
      col.scale.set(1, colH, 1);
      col.castShadow = true;
      col.receiveShadow = true;
      pierGroup.add(col);

      const cap = new THREE.Mesh(pierCapGeo, concreteMat);
      cap.position.set(p.x, p.y - 0.72, p.z);
      cap.lookAt(p.x + tan.x, p.y - 0.72, p.z + tan.z);
      cap.castShadow = true;
      cap.receiveShadow = true;
      pierGroup.add(cap);

      // Record sea-pier coordinates for animated surf foam rings in ocean shader
      if (groundY < 0.35) {
        pierPositions.push(new THREE.Vector2(p.x, p.z));
      }
    } else if (!inTunnel && clearance > 0.15) {
      // Short stone embankment pier on land
      const colH = clearance + 1.5;
      const emb = new THREE.Mesh(new THREE.BoxGeometry(3.7, colH, pierInterval * 0.92), ballastMat);
      emb.position.set(p.x, p.y - 0.55 - colH * 0.5, p.z);
      emb.lookAt(p.x + tan.x, emb.position.y, p.z + tan.z);
      emb.receiveShadow = true;
      pierGroup.add(emb);
    }

    // Minimalist coastal electrified catenary poles every 2nd pier (iconic Taiwan railway feel)
    if (i % 2 === 0 && !inTunnel) {
      const poleSide = -1.95; // inside/west side so ocean view stays open and clean!
      const px = p.x + right.x * poleSide;
      const pz = p.z + right.z * poleSide;
      const pole = new THREE.Mesh(mastPoleGeo, mastMat);
      pole.position.set(px, p.y + 2.35, pz);
      pole.castShadow = true;
      mastGroup.add(pole);

      const arm = new THREE.Mesh(mastArmGeo, mastMat);
      arm.position.set(p.x + right.x * -0.85, p.y + 4.75, p.z + right.z * -0.85);
      arm.lookAt(arm.position.x + tan.x, arm.position.y, arm.position.z + tan.z);
      mastGroup.add(arm);
    }
  }

  // Thin overhead contact wire ribbon (subtle dark silhouette against the sky)
  const wirePoints = [];
  for (let i = 0; i <= 260; i++) {
    const pt = curve.getPointAt((i % 260) / 260);
    wirePoints.push(new THREE.Vector3(pt.x, pt.y + 4.65, pt.z));
  }
  const wireGeo = new THREE.BufferGeometry().setFromPoints(wirePoints);
  const wireMat = new THREE.LineBasicMaterial({ color: '#394652', transparent: true, opacity: 0.45 });
  group.add(new THREE.Line(wireGeo, wireMat));

  // Helper to sample position, tangent, right, up cleanly for train & cameras
  function sampleAt(t, outPos = new THREE.Vector3(), outTan = new THREE.Vector3()) {
    const u = ((t % 1) + 1) % 1;
    curve.getPointAt(u, outPos);
    curve.getTangentAt(u, outTan).normalize();
    return { pos: outPos, tan: outTan };
  }

  // Fast closest-point-on-railway approximation for grass & placement avoidance
  const lut = [];
  const lutN = 240;
  for (let i = 0; i < lutN; i++) {
    lut.push(curve.getPointAt(i / lutN));
  }
  function distanceToTrackXZ(x, z) {
    let minSq = Infinity;
    for (let i = 0; i < lutN; i++) {
      const dx = x - lut[i].x;
      const dz = z - lut[i].z;
      const d2 = dx * dx + dz * dz;
      if (d2 < minSq) minSq = d2;
    }
    return Math.sqrt(minSq);
  }

  return {
    curve,
    totalLength,
    pierPositions,
    sampleAt,
    distanceToTrackXZ,
    group
  };
}
