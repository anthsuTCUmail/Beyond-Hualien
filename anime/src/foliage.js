import * as THREE from './vendor/three.module.js';
import { getTerrainHeight, getCoastX } from './terrain.js';

// Shared wind field state driving ocean, curtains, and instanced foliage in sync
export function createWindField() {
  return {
    time: 0,
    strength: 1.0, // 0.0 to 2.0 user-adjustable
    dir: new THREE.Vector2(0.86, 0.51).normalize(),
    trainPos1: new THREE.Vector3(999, 0, 999),
    trainPos2: new THREE.Vector3(999, 0, 999),
    trainVel: new THREE.Vector3(0, 0, 1),
    trainSpeed: 1.0,
    dusk: 0
  };
}

const BLADE_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uWindStrength;
  uniform vec2 uWindDir;
  uniform vec3 uTrainPos1;
  uniform vec3 uTrainPos2;
  uniform float uTrainSpeed;
  uniform float uMaxDist;

  attribute vec3 aColor;
  attribute float aPhase;

  varying vec3 vColor;
  varying float vHeightT;
  varying float vDist;

  void main() {
    // Instance world origin
    vec4 instOrigin = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    float camDist = length(cameraPosition - instOrigin.xyz);

    // Distance LOD smooth fade-out so far grass gracefully disappears without popping
    float lodScale = 1.0 - smoothstep(uMaxDist * 0.68, uMaxDist, camDist);

    vec3 localPos = position * lodScale;
    float h = clamp(position.y, 0.0, 1.0);
    vHeightT = h;

    // Traveling coherent wind gusts across hills & rice paddies
    float gustWave = sin(dot(instOrigin.xz, uWindDir) * 0.085 - uTime * (1.8 + uWindStrength * 0.9) + aPhase);
    float microFlutter = sin(uTime * 3.7 + aPhase * 3.1) * 0.16;
    float sway = (gustWave * 0.42 + 0.25 + microFlutter) * uWindStrength * h * h;

    vec4 worldPos = modelMatrix * instanceMatrix * vec4(localPos, 1.0);
    worldPos.x += uWindDir.x * sway;
    worldPos.z += uWindDir.y * sway;
    worldPos.y -= abs(sway) * 0.18;

    // Train aerodynamic slipstream wake: presses trackside grass down & springs back!
    vec2 toCar1 = worldPos.xz - uTrainPos1.xz;
    vec2 toCar2 = worldPos.xz - uTrainPos2.xz;
    float d1 = length(toCar1);
    float d2 = length(toCar2);
    float minD = min(d1, d2);
    vec2 pushDir = d1 < d2 ? normalize(toCar1 + vec2(0.001)) : normalize(toCar2 + vec2(0.001));

    if (minD < 10.5 && uTrainSpeed > 0.01) {
      float wake = (1.0 - smoothstep(1.8, 10.5, minD)) * clamp(uTrainSpeed, 0.35, 1.8);
      // Elastic rebound flutter right behind the train
      float rebound = 0.72 + 0.28 * sin(uTime * 11.0 - minD * 1.4 + aPhase);
      float push = wake * rebound * h * h * 1.15;
      worldPos.x += pushDir.x * push;
      worldPos.z += pushDir.y * push;
      worldPos.y -= wake * h * 0.52;
    }

    vColor = aColor;
    vDist = camDist;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const BLADE_FRAG = /* glsl */ `
  uniform vec3 uSunDir;
  uniform float uDusk;
  uniform vec3 uFogColor;
  uniform float uFogDensity;

  varying vec3 vColor;
  varying float vHeightT;
  varying float vDist;

  void main() {
    // Painterly anime shading: cool shaded base -> bright sunlit translucent tips
    vec3 sunTint = mix(vec3(1.06, 1.04, 0.90), vec3(1.12, 0.76, 0.48), uDusk);
    vec3 shadeTint = mix(vec3(0.55, 0.72, 0.62), vec3(0.45, 0.36, 0.48), uDusk);

    float lightMix = smoothstep(0.05, 0.95, vHeightT);
    vec3 col = vColor * mix(shadeTint, sunTint, lightMix);

    // Fog blend matching sky & ocean
    float fogF = 1.0 - exp(-pow(vDist * uFogDensity, 2.0));
    col = mix(col, uFogColor, clamp(fogF, 0.0, 1.0));

    gl_FragColor = vec4(col, 1.0);
  }
`;

// Tapered 5-vertex curved grass/stalk blade geometry (root at y=0, tip at y=1)
function createBladeGeometry(width = 0.14, height = 1.0, curve = 0.16) {
  const geo = new THREE.BufferGeometry();
  const hw = width * 0.5;
  const mw = width * 0.32;
  const positions = new Float32Array([
    -hw, 0.0, 0.0,
     hw, 0.0, 0.0,
    -mw, height * 0.52, curve * 0.35,
     mw, height * 0.52, curve * 0.35,
     0.0, height, curve
  ]);
  const indices = [0, 1, 2, 1, 3, 2, 2, 3, 4];
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// Stylized flower stem + cup bloom geometry for Hualien golden daylilies & coastal flowers
function createFlowerGeometry() {
  const geo = new THREE.BufferGeometry();
  // Crossed petal crown on top of a slender stalk (y from 0 to 1)
  const positions = new Float32Array([
    // Stalk
    -0.035, 0.0, 0.0,  0.035, 0.0, 0.0,  0.0, 0.82, 0.04,
    // Petal fan 1
    0.0, 0.78, 0.04,  -0.22, 1.02, 0.12,   0.22, 1.02, 0.12,
    // Petal fan 2 (rotated 90deg)
    0.0, 0.78, 0.04,   0.04, 1.04, -0.18,  0.04, 1.04, 0.26
  ]);
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  return geo;
}

export function buildFoliage(scene, railway, windField, qualityTier) {
  const group = new THREE.Group();
  scene.add(group);

  const sharedUniforms = {
    uTime: { value: 0 },
    uWindStrength: { value: windField.strength },
    uWindDir: { value: windField.dir.clone() },
    uTrainPos1: { value: windField.trainPos1.clone() },
    uTrainPos2: { value: windField.trainPos2.clone() },
    uTrainSpeed: { value: 1.0 },
    uMaxDist: { value: 255.0 },
    uSunDir: { value: new THREE.Vector3(0.58, 0.62, -0.52).normalize() },
    uDusk: { value: 0 },
    uFogColor: { value: new THREE.Color('#cae9fa') },
    uFogDensity: { value: 0.00095 }
  };

  function makeBladeMat(maxDist) {
    return new THREE.ShaderMaterial({
      vertexShader: BLADE_VERT,
      fragmentShader: BLADE_FRAG,
      uniforms: {
        ...sharedUniforms,
        uMaxDist: { value: maxDist }
      },
      side: THREE.DoubleSide
    });
  }

  // Deterministic PRNG for consistent lush botanical placement
  let seed = 202607;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  // Exclusion zones so grass & wild trees never clip into building footprints, plazas, or monuments
  function isInsideBuildingPad(x, z) {
    // Jing Si Abode courtyard, buildings, front circular garden & vegetable beds
    if (x > -170 && x < -113 && z > -96 && z < -34) return true;
    // Hualien Jing Si Hall building, plaza, ramps & lotus ponds
    if (x > -142 && x < -68 && z > 32 && z < 100) return true;
    // Tzu Chi Univ modern campus, forecourt grass-paver plaza & side track
    if (x > -54 && x < 28 && z > 90 && z < 166) return true;
    // Coastal station platform
    if (x > 80 && x < 95 && z > 22 && z < 54) return true;
    // Qixingtan seawall monument, stacked cairns, pavilion & boardwalk vista
    if (x > 54 && x < 82 && z > 80 && z < 146) return true;
    // Qingshui Cliffs overlook terrace & marble monument
    if (x > 48 && x < 76 && z > -168 && z < -142) return true;
    return false;
  }

  // Exact local slope & minimum surrounding ground height sampler to eliminate floating flora on slopes
  function sampleGroundSupport(x, z, r = 2.2) {
    const hC = getTerrainHeight(x, z);
    const hN = getTerrainHeight(x, z - r);
    const hS = getTerrainHeight(x, z + r);
    const hE = getTerrainHeight(x + r, z);
    const hW = getTerrainHeight(x - r, z);
    const minY = Math.min(hC, hN, hS, hE, hW);
    const maxY = Math.max(hC, hN, hS, hE, hW);
    const slope = Math.hypot(hE - hW, hS - hN) / (2 * r);
    return { hC, minY, maxY, slope };
  }

  let grassMesh = null;
  let riceMesh = null;
  let flowerMesh = null;

  const bladeGeo = createBladeGeometry(0.16, 1.0, 0.22);
  const riceGeo = createBladeGeometry(0.11, 1.12, 0.34);
  const flowerGeo = createFlowerGeometry();

  const grassMat = makeBladeMat(250.0);
  const riceMat = makeBladeMat(280.0);
  const flowerMat = makeBladeMat(230.0);

  function populateDynamicInstances(tier) {
    if (grassMesh) { group.remove(grassMesh); grassMesh.geometry.dispose(); }
    if (riceMesh) { group.remove(riceMesh); riceMesh.geometry.dispose(); }
    if (flowerMesh) { group.remove(flowerMesh); flowerMesh.geometry.dispose(); }

    seed = 202607;
    const dummy = new THREE.Object3D();
    const tmpCol = new THREE.Color();

    // 1. Trackside grass, meadow blades, and coastal silvergrass (芒草)
    const grassCount = tier.grassCount;
    const gGeo = bladeGeo.clone();
    const gColors = new Float32Array(grassCount * 3);
    const gPhases = new Float32Array(grassCount);
    grassMesh = new THREE.InstancedMesh(gGeo, grassMat, grassCount);
    grassMesh.frustumCulled = false;

    let placed = 0;
    let guard = 0;
    while (placed < grassCount && guard < grassCount * 6) {
      guard++;
      let x, z;
      // 45% clustered closely along the railway corridor so the train slipstream wake is super visible!
      if (placed < grassCount * 0.45) {
        const pt = railway.curve.getPointAt(rand());
        const ang = rand() * Math.PI * 2;
        const rad = 2.4 + rand() * 14.0;
        x = pt.x + Math.cos(ang) * rad;
        z = pt.z + Math.sin(ang) * rad;
      } else {
        x = -195 + rand() * 310;
        z = -175 + rand() * 365;
      }

      const coastDist = getCoastX(z) - x;
      if (coastDist < 4.5) continue; // stay off ocean & wet beach
      if (isInsideBuildingPad(x, z)) continue;
      if (railway.distanceToTrackXZ(x, z) < 2.15) continue;

      const gInfo = sampleGroundSupport(x, z, 1.4);
      if (gInfo.hC < 2.2 || gInfo.hC > 40 || gInfo.slope > 0.65) continue;

      const isSilvergrass = coastDist < 22 && rand() < 0.42;
      const scaleH = isSilvergrass ? 1.15 + rand() * 0.95 : 0.65 + rand() * 0.85;
      const scaleW = isSilvergrass ? 1.2 + rand() * 0.5 : 0.85 + rand() * 0.6;

      dummy.position.set(x, gInfo.minY - 0.12, z);
      dummy.rotation.set(0, rand() * Math.PI * 2, 0);
      dummy.scale.set(scaleW, scaleH, scaleW);
      dummy.updateMatrix();
      grassMesh.setMatrixAt(placed, dummy.matrix);

      if (isSilvergrass) {
        tmpCol.setHSL(0.14 + rand() * 0.04, 0.32, 0.72 + rand() * 0.14); // Silvery warm miscanthus plumes
      } else {
        tmpCol.setHSL(0.24 + rand() * 0.07, 0.48 + rand() * 0.18, 0.36 + rand() * 0.18);
      }
      gColors[placed * 3] = tmpCol.r;
      gColors[placed * 3 + 1] = tmpCol.g;
      gColors[placed * 3 + 2] = tmpCol.b;
      gPhases[placed] = rand() * Math.PI * 2;
      placed++;
    }
    grassMesh.count = placed;
    gGeo.setAttribute('aColor', new THREE.InstancedBufferAttribute(gColors, 3));
    gGeo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(gPhases, 1));
    grassMesh.instanceMatrix.needsUpdate = true;
    group.add(grassMesh);

    // 2. Golden Rice Paddies beside Jing Si Abode (金黃稻田)
    const riceCount = tier.riceCount;
    const rGeo = riceGeo.clone();
    const rColors = new Float32Array(riceCount * 3);
    const rPhases = new Float32Array(riceCount);
    riceMesh = new THREE.InstancedMesh(rGeo, riceMat, riceCount);
    riceMesh.frustumCulled = false;

    let rPlaced = 0;
    for (let i = 0; i < riceCount; i++) {
      // Neatly divided paddy plots cleanly east of Jing Si Abode's grey-brick courtyard
      const x = -116 + rand() * 21;
      const z = -98 + rand() * 58;
      // Leave crisp narrow mud footpaths between paddy rectangles
      if (Math.abs(z + 68) < 1.8 || Math.abs(x + 105) < 1.3) continue;
      if (railway.distanceToTrackXZ(x, z) < 3.0) continue;
      const y = getTerrainHeight(x, z);

      dummy.position.set(x, y - 0.05, z);
      dummy.rotation.set(0, rand() * Math.PI * 2, 0);
      const s = 0.85 + rand() * 0.45;
      dummy.scale.set(s, 0.95 + rand() * 0.45, s);
      dummy.updateMatrix();
      riceMesh.setMatrixAt(rPlaced, dummy.matrix);

      // Sunlit golden-amber rice heads with hints of lime-green stems
      tmpCol.setHSL(0.115 + rand() * 0.035, 0.72 + rand() * 0.14, 0.52 + rand() * 0.14);
      rColors[rPlaced * 3] = tmpCol.r;
      rColors[rPlaced * 3 + 1] = tmpCol.g;
      rColors[rPlaced * 3 + 2] = tmpCol.b;
      rPhases[rPlaced] = rand() * Math.PI * 2;
      rPlaced++;
    }
    riceMesh.count = rPlaced;
    rGeo.setAttribute('aColor', new THREE.InstancedBufferAttribute(rColors, 3));
    rGeo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(rPhases, 1));
    riceMesh.instanceMatrix.needsUpdate = true;
    group.add(riceMesh);

    // 3. Hualien Golden Daylilies & Coastal Wildflowers (花坡金針花與野花)
    const flowerCount = tier.flowerCount;
    const fGeo = flowerGeo.clone();
    const fColors = new Float32Array(flowerCount * 3);
    const fPhases = new Float32Array(flowerCount);
    flowerMesh = new THREE.InstancedMesh(fGeo, flowerMat, flowerCount);
    flowerMesh.frustumCulled = false;

    let fPlaced = 0;
    let fGuard = 0;
    while (fPlaced < flowerCount && fGuard < flowerCount * 5) {
      fGuard++;
      let x, z;
      if (fPlaced < flowerCount * 0.65) {
        // Dense blooming golden daylily hillslope by Coastal Station & Qixingtan bluff
        x = 64 + rand() * 38;
        z = 12 + rand() * 76;
      } else {
        // Wildflower ribbons along southern valley & campus meadows
        x = -95 + rand() * 145;
        z = 55 + rand() * 135;
      }
      if (getCoastX(z) - x < 4.0) continue;
      if (isInsideBuildingPad(x, z)) continue;
      if (railway.distanceToTrackXZ(x, z) < 2.4) continue;
      const gInfo = sampleGroundSupport(x, z, 1.2);
      if (gInfo.hC < 2.4 || gInfo.hC > 26 || gInfo.slope > 0.55) continue;

      dummy.position.set(x, gInfo.minY - 0.1, z);
      dummy.rotation.set(0, rand() * Math.PI * 2, 0);
      const s = 0.72 + rand() * 0.58;
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      flowerMesh.setMatrixAt(fPlaced, dummy.matrix);

      const pick = rand();
      if (pick < 0.66) {
        // Iconic Hualien golden-orange daylily (金針花)
        tmpCol.setHSL(0.085 + rand() * 0.035, 0.92, 0.56 + rand() * 0.1);
      } else if (pick < 0.85) {
        // Crisp white coastal daisy
        tmpCol.setHSL(0.14, 0.15, 0.94);
      } else {
        // Soft sakura-pink cosmos
        tmpCol.setHSL(0.94 + rand() * 0.03, 0.68, 0.74);
      }
      fColors[fPlaced * 3] = tmpCol.r;
      fColors[fPlaced * 3 + 1] = tmpCol.g;
      fColors[fPlaced * 3 + 2] = tmpCol.b;
      fPhases[fPlaced] = rand() * Math.PI * 2;
      fPlaced++;
    }
    flowerMesh.count = fPlaced;
    fGeo.setAttribute('aColor', new THREE.InstancedBufferAttribute(fColors, 3));
    fGeo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(fPhases, 1));
    flowerMesh.instanceMatrix.needsUpdate = true;
    group.add(flowerMesh);
  }

  // 4. Stylized Ghibli Broadleaf Trees — strictly terrain-grounded with slope filtering (zero floating trees!)
  function buildTrees() {
    const treeCount = 240;
    // Deep-rooted trunk extending 0.9m BELOW local origin so hillside roots stay firmly buried
    const trunkGeo = new THREE.CylinderGeometry(0.24, 0.48, 4.1, 6);
    trunkGeo.translate(0, 1.15, 0);
    const trunkMat = new THREE.MeshStandardMaterial({ color: '#6b4f3a', roughness: 0.92 });

    const canopyGeo = new THREE.DodecahedronGeometry(2.4, 1);
    canopyGeo.translate(0, 4.0, 0);
    const canopyMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.88, flatShading: true });

    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
    const canopies = new THREE.InstancedMesh(canopyGeo, canopyMat, treeCount);
    trunks.castShadow = true;
    canopies.castShadow = true;
    canopies.receiveShadow = true;

    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    let count = 0;
    let tries = 0;

    while (count < treeCount && tries < 4200) {
      tries++;
      const x = -215 + rand() * 305;
      const z = -158 + rand() * 345;
      if (getCoastX(z) - x < 10.5) continue;
      if (isInsideBuildingPad(x, z)) continue;
      // Keep rice paddies clear of tall trees
      if (x > -128 && x < -94 && z > -104 && z < -34) continue;
      if (railway.distanceToTrackXZ(x, z) < 8.5) continue;

      // Sample 5-point ground patch around trunk footprint to reject steep mountain walls & guarantee firm seating
      const gInfo = sampleGroundSupport(x, z, 2.6);
      if (gInfo.hC < 2.8 || gInfo.hC > 38) continue;
      if (gInfo.slope > 0.42 || (gInfo.maxY - gInfo.minY) > 1.8) continue;

      const s = 0.82 + rand() * 1.1;
      // Anchor at lowest neighbor ground height minus 0.5m embed -> mathematically impossible to float!
      dummy.position.set(x, gInfo.minY - 0.5, z);
      dummy.rotation.set(0, rand() * Math.PI * 2, 0);
      dummy.scale.set(s, s * (0.85 + rand() * 0.38), s);
      dummy.updateMatrix();
      trunks.setMatrixAt(count, dummy.matrix);
      canopies.setMatrixAt(count, dummy.matrix);

      // Rich layered Ghibli greens (sunlit olive-emerald to cool mountain jade)
      col.setHSL(0.27 + rand() * 0.09, 0.42 + rand() * 0.18, 0.28 + rand() * 0.16);
      canopies.setColorAt(count, col);
      count++;
    }
    trunks.count = count;
    canopies.count = count;
    trunks.instanceMatrix.needsUpdate = true;
    canopies.instanceMatrix.needsUpdate = true;
    if (canopies.instanceColor) canopies.instanceColor.needsUpdate = true;
    group.add(trunks, canopies);
  }

  populateDynamicInstances(qualityTier);
  buildTrees();

  function update(elapsed, sunDir, fog) {
    sharedUniforms.uTime.value = elapsed;
    sharedUniforms.uWindStrength.value = windField.strength;
    sharedUniforms.uTrainPos1.value.copy(windField.trainPos1);
    sharedUniforms.uTrainPos2.value.copy(windField.trainPos2);
    sharedUniforms.uTrainSpeed.value = windField.trainSpeed;
    sharedUniforms.uDusk.value = windField.dusk;
    sharedUniforms.uSunDir.value.copy(sunDir);
    sharedUniforms.uFogColor.value.copy(fog.color);
    sharedUniforms.uFogDensity.value = fog.density;
  }

  return {
    update,
    setQuality: populateDynamicInstances
  };
}
