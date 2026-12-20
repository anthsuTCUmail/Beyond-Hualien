import * as THREE from './vendor/three.module.js';
import { LIGHTHOUSE_POS, smoothstep, lerp } from './config.js';

// Deterministic multi-frequency pseudo-noise for natural organic mountain ridges
function hash2(ix, iz) {
  const s = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function valueNoise(x, z) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz);
  const b = hash2(ix + 1, iz);
  const c = hash2(ix, iz + 1);
  const d = hash2(ix + 1, iz + 1);
  return lerp(lerp(a, b, ux), lerp(c, d, ux), uz);
}

export function fbm(x, z, octaves = 4) {
  let val = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    val += amp * valueNoise(x * freq, z * freq);
    freq *= 2.04;
    amp *= 0.5;
  }
  return val;
}

// Analytical Hualien coastline x(z): x > coastX is Pacific Ocean, x < coastX is land
export function getCoastX(z) {
  return (
    84 +
    10 * Math.exp(-((z + 188) ** 2) / 2400) - // Qingshui cliff promontory (~94)
    44 * Math.exp(-((z + 78) ** 2) / 4000) + // Ocean bridge lagoon bay (~40)
    22 * Math.exp(-((z - 34) ** 2) / 1800) - // Coastal station bluff (~106)
    12 * Math.exp(-((z - 112) ** 2) / 2000) + // Qixingtan crescent cove (~72)
    42 * smoothstep(130, 220, z) // Southern bay headland (~126)
  );
}

// Smooth flat pad blender for landmarks
function blendPad(h, x, z, cx, cz, innerR, outerR, targetY) {
  const d = Math.hypot(x - cx, z - cz);
  const k = 1 - smoothstep(innerR, outerR, d);
  return lerp(h, targetY, k);
}

export function getTerrainHeight(x, z) {
  const coastX = getCoastX(z);
  const inland = coastX - x; // positive on land, negative out in the Pacific

  // Offshore lighthouse reef islet
  const lhDist = Math.hypot(x - LIGHTHOUSE_POS[0], z - LIGHTHOUSE_POS[2]);
  if (lhDist < 34) {
    const islet = 5.4 * (1 - smoothstep(6, 26, lhDist)) + 1.4 * fbm(x * 0.09, z * 0.09, 3);
    if (inland < -22) {
      return lerp(-9.5, islet, 1 - smoothstep(14, 34, lhDist));
    }
  }

  // Base seabed -> gentle pebble beach -> coastal plain
  let h;
  if (inland < 0) {
    // Ocean seabed drops off rapidly off Qingshui cliff, gently off Qixingtan
    const steepness = 0.24 + 0.32 * smoothstep(-130, -210, z);
    h = -Math.min(18, Math.pow(-inland, 1.15) * steepness);
    return h;
  }

  // Gentle coastal rise on land
  const beachSlope = smoothstep(0, 26, inland);
  h = beachSlope * 4.4 + (fbm(x * 0.014, z * 0.014, 3) - 0.5) * 1.6 * beachSlope;

  // Coastal Station flower-slope bluff elevation
  const bluffFactor = Math.exp(-((z - 36) ** 2) / 1500) * smoothstep(2, 18, inland) * (1 - smoothstep(28, 56, inland));
  h += bluffFactor * 3.2;

  // Central Mountain Range rising majestically on the West (x < -150)
  const mountainStart = -155 + 22 * Math.sin(z * 0.013);
  const mtnT = smoothstep(mountainStart, -380, x);
  if (mtnT > 0) {
    const ridge1 = fbm(x * 0.0085 + 3.1, z * 0.0085 + 1.7, 4);
    const ridge2 = 1 - Math.abs(fbm(x * 0.015 - 2.2, z * 0.015 + 4.4, 3) * 2 - 1);
    const peakH = (ridge1 * 95 + ridge2 * ridge2 * 105) * Math.pow(mtnT, 1.25);
    h += peakH;
  }

  // Northern Qingshui Cliff massif (z < -150): dramatic coastal wall plunging to the sea
  const northCliffZ = smoothstep(-142, -238, z);
  const cliffInland = smoothstep(0, 32, inland);
  if (northCliffZ > 0 && cliffInland > 0) {
    const strata = fbm(x * 0.022, z * 0.022, 4);
    const cliffBoost = (62 + strata * 68) * northCliffZ * cliffInland;
    h += cliffBoost;
  }

  // Southern backdrop coastal hills (z > 205)
  const southHill = smoothstep(195, 340, z) * smoothstep(5, 65, inland);
  if (southHill > 0) {
    h += southHill * (28 + fbm(x * 0.015, z * 0.015, 3) * 42);
  }

  // Grade clean flat terraces for the Hualien landmarks so zero buildings float or clip
  // 1. Jing Si Abode + rice fields terrace
  h = blendPad(h, x, z, -142, -68, 28, 58, 5.4);
  h = blendPad(h, x, z, -112, -68, 18, 38, 4.7);
  // 2. Hualien Jing Si Hall grand plaza & lotus ponds
  h = blendPad(h, x, z, -108, 66, 34, 62, 4.8);
  // 3. Tzu Chi University campus
  h = blendPad(h, x, z, -14, 126, 38, 64, 4.2);
  // 4. Qixingtan boardwalk, seawall terrace & crescent pebble beach
  h = blendPad(h, x, z, 65, 110, 8, 24, 1.85);
  h = blendPad(h, x, z, 62, 129, 6, 18, 2.6);
  // 5. Coastal Whistle-Stop Station bluff
  h = blendPad(h, x, z, 84, 38, 10, 24, 5.2);

  // Carve a clean railway bench through Qingshui Cliff corridor (z around -184, x in [-30..92])
  // The sculptural 3D tunnel portal & overhanging marble massif bridge ABOVE this rail bench.
  const tunnelCorridorZ = Math.abs(z + 183);
  if (x > -42 && x < 95 && tunnelCorridorZ < 22) {
    const zBlend = 1 - smoothstep(7, 22, tunnelCorridorZ);
    const xBlend = smoothstep(-42, -16, x) * (1 - smoothstep(74, 95, x));
    h = lerp(h, 6.2, zBlend * xBlend);
  }

  return h;
}

export function buildTerrain(scene) {
  const size = 900;
  const segs = 220;
  const geo = new THREE.PlaneGeometry(size, size, segs, segs);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  // Fresh Japanese anime / Ghibli matte color palette
  const cSeabed = new THREE.Color('#19647a');
  const cPebbleWet = new THREE.Color('#47525c');
  const cPebbleMid = new THREE.Color('#7f8991');
  const cPebbleDry = new THREE.Color('#adb4b8');
  const cMeadowLight = new THREE.Color('#6fb556');
  const cMeadowDeep = new THREE.Color('#478f4b');
  const cForest = new THREE.Color('#27623f');
  const cMountainMist = new THREE.Color('#3c7864');
  const cMarbleLight = new THREE.Color('#d8d7d0');
  const cMarbleMid = new THREE.Color('#979b99');
  const cRicePad = new THREE.Color('#8cb54a');
  const cCampusLawn = new THREE.Color('#5fa94c');
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = getTerrainHeight(x, z);
    pos.setY(i, y);
  }

  geo.computeVertexNormals();
  const norm = geo.attributes.normal;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const ny = norm.getY(i);
    const n = fbm(x * 0.032 + 11, z * 0.032 - 7, 3);

    if (y < -0.4) {
      tmp.copy(cSeabed);
    } else if (y < 2.35 && z > 62 && z < 168 && x > 56) {
      // Qixingtan iconic wide crescent pebble beach: wet dark-slate waterline -> mottled pale grey-white dry pebbles
      const wetT = smoothstep(-0.2, 0.72, y);
      const dryT = smoothstep(0.68, 2.15, y);
      const grain = fbm(x * 0.28 + 5.3, z * 0.28 - 3.1, 2);
      tmp.copy(cPebbleWet).lerp(cPebbleMid, wetT).lerp(cPebbleDry, dryT * (0.72 + grain * 0.35));
    } else if (y < 2.2) {
      // General coastal pebble & rocky shoreline
      const t = smoothstep(-0.3, 2.0, y);
      tmp.copy(cPebbleWet).lerp(cPebbleDry, t);
      if (z < -130) {
        tmp.lerp(cMarbleMid, 0.55);
      }
    } else {
      // Base sunlit verdant valley meadow
      tmp.copy(cMeadowDeep).lerp(cMeadowLight, smoothstep(0.28, 0.72, n));

      // Higher elevations shift into deeper subtropical forest & misty peaks
      const forestT = smoothstep(14, 52, y);
      tmp.lerp(cForest, forestT * 0.78);
      const mistT = smoothstep(55, 130, y);
      tmp.lerp(cMountainMist, mistT * 0.5);

      // Qingshui Cliff exposed stratified grey-white marble rock on steep slopes
      const isNorthCliff = smoothstep(-125, -168, z);
      const slopeFactor = smoothstep(0.84, 0.48, ny);
      if (isNorthCliff > 0.01 || slopeFactor > 0.35) {
        const strata = Math.sin(y * 0.55 + x * 0.08 + n * 4.0) * 0.5 + 0.5;
        const marbleCol = tmp.clone().copy(cMarbleMid).lerp(cMarbleLight, strata);
        const cliffMix = Math.min(1, slopeFactor * (0.55 + 0.45 * isNorthCliff) + isNorthCliff * smoothstep(10, 48, y) * 0.45);
        tmp.lerp(marbleCol, cliffMix);
      }

      // Jing Si Abode surrounding golden-green rice paddy terraces
      if (x > -132 && x < -96 && z > -104 && z < -34) {
        tmp.lerp(cRicePad, 0.65);
      }

      // Tzu Chi University central lawn tint
      if (Math.hypot(x + 14, z - 126) < 38) {
        tmp.lerp(cCampusLawn, 0.55);
      }

      // Offshore lighthouse rock islet
      if (Math.hypot(x - LIGHTHOUSE_POS[0], z - LIGHTHOUSE_POS[2]) < 28) {
        tmp.copy(cMarbleMid).lerp(cMarbleLight, smoothstep(1.5, 5.2, y));
      }
    }

    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.92,
    metalness: 0.0,
    flatShading: false
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  mesh.castShadow = true;
  scene.add(mesh);

  return { mesh };
}
