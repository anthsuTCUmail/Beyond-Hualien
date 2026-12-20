import * as THREE from './vendor/three.module.js';
import {
  LANDMARKS,
  CAMERA_PRESETS,
  SPEED_OPTIONS,
  QUALITY_TIERS,
  detectDefaultQuality
} from './config.js';
import { buildTerrain, getTerrainHeight, getCoastX } from './terrain.js';
import { buildRailway } from './railway.js';
import { buildSkyAndLights } from './sky.js';
import { buildOcean } from './ocean.js';
import { createWindField, buildFoliage } from './foliage.js';
import { buildLandmarks } from './landmarks.js';
import { buildBlueTrain } from './train.js';
import { createFlightController } from './flight.js';
import { createSoundscape } from './soundscape.js';
import { buildHud } from './hud.js';

function checkWebGL2(canvas) {
  try {
    const gl = canvas.getContext('webgl2', { antialias: true, powerPreference: 'high-performance' });
    return Boolean(gl);
  } catch {
    return false;
  }
}

function init() {
  const canvas = document.getElementById('scene-canvas');
  if (!checkWebGL2(canvas)) {
    document.getElementById('webgl-fallback').hidden = false;
    document.getElementById('hud').style.display = 'none';
    return;
  }

  let qualityKey = detectDefaultQuality();
  let tier = QUALITY_TIERS[qualityKey];

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, tier.maxDpr));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.35, 3200);

  // Build world layers
  const sky = buildSkyAndLights(scene, tier.shadowMapSize);
  buildTerrain(scene);
  const railway = buildRailway(scene);
  const ocean = buildOcean(scene, railway.pierPositions, tier.oceanSegs);
  const windField = createWindField();
  const foliage = buildFoliage(scene, railway, windField, tier);
  const landmarks = buildLandmarks(scene, railway);
  const train = buildBlueTrain(scene, railway);
  const flight = createFlightController(camera, canvas);
  const sound = createSoundscape();

  // App state
  let activeCamIdx = 2; // Start on scenic Low-Altitude Sea Chase over Pacific Ocean Viaduct!
  let autoCamEnabled = false;
  let autoCamTimer = 0;
  let paused = false;
  let speedIdx = 1; // 1×
  let targetDusk = 0;
  let currentDusk = 0;
  let elapsed = 0;

  // Camera smoothing vectors
  const desiredPos = new THREE.Vector3();
  const desiredLook = new THREE.Vector3();
  const smoothPos = new THREE.Vector3(165, 11, -92);
  const smoothLook = new THREE.Vector3(135, 8, -80);
  const upVec = new THREE.Vector3(0, 1, 0);
  const rightVec = new THREE.Vector3();
  const outwardVec = new THREE.Vector3();
  let snapCameraNext = true;

  function computeTrainCamera(presetId, outPos, outLook) {
    const p1 = train.pos1;
    const t1 = train.tan1;
    rightVec.crossVectors(t1, upVec).normalize();
    // Outward side (-right) faces Pacific Ocean along east coast AND Jing Si Hall / Abode in the valley!
    outwardVec.copy(rightVec).multiplyScalar(-1);

    if (presetId === 'window') {
      // Cozy inward-bench seat inside Car 1 (-X inward wall looking across aisle & hanging straps out the panoramic +X Pacific window!)
      const seatLocal = new THREE.Vector3(-0.56, 2.24, -1.15);
      seatLocal.applyQuaternion(train.car1.root.quaternion);
      outPos.copy(p1).add(seatLocal);
      outLook
        .copy(outPos)
        .addScaledVector(outwardVec, 22)
        .addScaledVector(t1, 10)
        .add(new THREE.Vector3(0, -0.35, 0));
      return;
    }

    if (presetId === 'cab') {
      // Forward panoramic cab view right along the tracks
      const cabLocal = new THREE.Vector3(0, 2.48, 5.4);
      cabLocal.applyQuaternion(train.car1.root.quaternion);
      outPos.copy(p1).add(cabLocal);
      outLook.copy(p1).addScaledVector(t1, 46).add(new THREE.Vector3(0, 2.0, 0));
      return;
    }

    if (presetId === 'low-sea') {
      // Low sweeping chase shot gliding over waves & meadows alongside the train
      outPos.copy(p1).addScaledVector(t1, -13).addScaledVector(outwardVec, 19);
      const minY = Math.max(getTerrainHeight(outPos.x, outPos.z) + 3.2, 4.4);
      outPos.y = Math.max(p1.y + 2.8, minY);
      outLook.copy(p1).addScaledVector(t1, 6).add(new THREE.Vector3(0, 2.2, 0));
      return;
    }

    if (presetId === 'side-slope') {
      // Classic Ghibli side-tracking shot framing both blue cars against coast/flowers/mountains
      outPos.copy(p1).addScaledVector(t1, -4).addScaledVector(outwardVec, 30);
      const minY = Math.max(getTerrainHeight(outPos.x, outPos.z) + 4.5, 8.5);
      outPos.y = Math.max(p1.y + 6.2, minY);
      outLook.copy(p1).addScaledVector(t1, -3).add(new THREE.Vector3(0, 2.4, 0));
      return;
    }

    if (presetId === 'cliff-wide') {
      // Wide dramatic landscape chase framing Hualien's towering cliffs & ocean scale
      outPos.copy(p1).addScaledVector(t1, -34).addScaledVector(outwardVec, 52);
      const minY = Math.max(getTerrainHeight(outPos.x, outPos.z) + 12, 24);
      outPos.y = Math.max(p1.y + 21, minY);
      outLook.copy(p1).addScaledVector(t1, 4).add(new THREE.Vector3(0, 4.5, 0));
      return;
    }

    // 'aerial': High panoramic diorama view of Hualien's coast, bay, and landmarks
    outPos.copy(p1).addScaledVector(t1, -56).addScaledVector(outwardVec, 74);
    outPos.y = Math.max(p1.y + 74, getTerrainHeight(outPos.x, outPos.z) + 52);
    outLook.copy(p1).lerp(new THREE.Vector3(10, 6, 15), 0.32);
  }

  function selectCamera(idx, snap = false) {
    activeCamIdx = ((idx % CAMERA_PRESETS.length) + CAMERA_PRESETS.length) % CAMERA_PRESETS.length;
    if (flight.active) {
      flight.exit();
      hud.updateFlightUI(false);
    }
    hud.updateCameraUI(activeCamIdx, false);
    hud.setActiveTeleport(-1);
    snapCameraNext = snap || CAMERA_PRESETS[activeCamIdx].id === 'window' || CAMERA_PRESETS[activeCamIdx].id === 'cab';
  }

  function captureScreenshot() {
    renderer.render(scene, camera);
    const url = renderer.domElement.toDataURL('image/png');
    const a = document.createElement('a');
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
    a.download = `hualien-blue-train-${stamp}.png`;
    a.href = url;
    a.click();
  }

  const hud = buildHud({
    selectCamera: (idx) => {
      autoCamEnabled = false;
      hud.updateAutoCamUI(false);
      selectCamera(idx);
    },
    stepCamera: (delta) => {
      autoCamEnabled = false;
      hud.updateAutoCamUI(false);
      selectCamera(activeCamIdx + delta);
      hud.showToast(`機位：${CAMERA_PRESETS[activeCamIdx].name}`);
    },
    toggleFlight: () => {
      if (flight.active) {
        flight.exit();
        hud.updateCameraUI(activeCamIdx, false);
        hud.setActiveTeleport(-1);
        return false;
      }
      autoCamEnabled = false;
      hud.updateAutoCamUI(false);
      flight.enter();
      hud.updateCameraUI(activeCamIdx, true);
      return true;
    },
    teleportLandmark: (idx, instant = false) => {
      const lm = LANDMARKS[idx];
      if (!lm) return;
      autoCamEnabled = false;
      hud.updateAutoCamUI(false);
      flight.teleportTo(lm.teleport.pos, lm.teleport.lookAt, instant);
      hud.updateFlightUI(true);
      hud.updateCameraUI(activeCamIdx, true);
      hud.setActiveTeleport(idx);
      hud.showToast(`已傳送至：${lm.name}`);
    },
    togglePause: () => {
      paused = !paused;
      return paused;
    },
    cycleSpeed: () => {
      speedIdx = (speedIdx + 1) % SPEED_OPTIONS.length;
      return SPEED_OPTIONS[speedIdx];
    },
    toggleDusk: () => {
      targetDusk = targetDusk > 0.5 ? 0 : 1;
      return targetDusk > 0.5;
    },
    toggleSound: () => sound.toggle(),
    toggleAutoCamera: () => {
      autoCamEnabled = !autoCamEnabled;
      autoCamTimer = 0;
      if (autoCamEnabled && flight.active) {
        flight.exit();
        hud.updateFlightUI(false);
        hud.updateCameraUI(activeCamIdx, false);
      }
      return autoCamEnabled;
    },
    setWind: (v) => {
      windField.strength = v;
    },
    toggleQuality: () => {
      qualityKey = qualityKey === 'high' ? 'smooth' : 'high';
      tier = QUALITY_TIERS[qualityKey];
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, tier.maxDpr));
      sky.setShadowQuality(tier.shadowMapSize);
      ocean.rebuildDetail(tier.oceanSegs);
      foliage.setQuality(tier);
      return qualityKey;
    },
    loadBgm: (file) => sound.loadLocalBgm(file),
    clearBgm: () => sound.clearLocalBgm(),
    captureScreenshot,
    setVirtualMove: (x, z, y) => flight.setVirtualMove(x, z, y)
  });

  // Sync initial HUD states
  hud.updateCameraUI(activeCamIdx, false);
  hud.updateFlightUI(false);
  hud.updateDuskUI(false);
  hud.updatePauseUI(false);
  hud.updateSoundUI(false);
  hud.updateQualityUI(qualityKey);
  hud.updateSpeedUI(SPEED_OPTIONS[speedIdx]);

  // Nearest landmark detector for soft-fade HUD proximity badge
  const camFwd = new THREE.Vector3();
  const focusPt = new THREE.Vector3();
  function findNearestLandmark() {
    let refPos;
    if (flight.active) {
      // In free flight, identify the landmark the viewer is actually looking at (~55m ahead)
      camFwd.set(0, 0, -1).applyQuaternion(camera.quaternion);
      focusPt.copy(camera.position).addScaledVector(camFwd, 55);
      refPos = focusPt;
    } else {
      refPos = train.pos1;
    }
    let best = null;
    let bestD = Infinity;
    for (let i = 0; i < LANDMARKS.length; i++) {
      const lm = LANDMARKS[i];
      const d = Math.hypot(refPos.x - lm.pos[0], refPos.z - lm.pos[2]);
      if (d < bestD) {
        bestD = d;
        best = lm;
      }
    }
    return bestD < 86 ? best : null;
  }

  // Handle window resize smoothly
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    hud.updateFlightUI(flight.active);
  });

  // Main animation loop
  let lastTime = performance.now();
  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    elapsed += dt;

    // Smooth Summer <-> Pacific Dusk transition (~1.8s gentle ease)
    currentDusk += (targetDusk - currentDusk) * Math.min(1, dt * 2.2);
    windField.time = elapsed;
    windField.dusk = currentDusk;
    renderer.toneMappingExposure = THREE.MathUtils.lerp(1.06, 0.98, currentDusk);

    // Update sky, train, landmarks, ocean, and wind-driven instanced foliage
    sky.update(dt, elapsed, currentDusk, windField.strength);
    train.update(dt, elapsed, SPEED_OPTIONS[speedIdx], paused, currentDusk, windField);
    landmarks.update(dt, elapsed, currentDusk, windField.strength);
    ocean.update(elapsed, windField.strength, currentDusk, sky.skyUniforms.uSunDir.value, sky.fog);
    foliage.update(elapsed, sky.skyUniforms.uSunDir.value, sky.fog);

    // Optional Auto-Camera Tour cycles smoothly across all 6 classic angles every 11s
    if (autoCamEnabled && !flight.active) {
      autoCamTimer += dt;
      if (autoCamTimer > 11.0) {
        autoCamTimer = 0;
        selectCamera(activeCamIdx + 1);
      }
    }

    // Update camera: either Free Flight or smooth Train-Follow Camera
    if (flight.active) {
      flight.update(dt);
    } else {
      const presetId = CAMERA_PRESETS[activeCamIdx].id;
      computeTrainCamera(presetId, desiredPos, desiredLook);
      if (snapCameraNext || presetId === 'window' || presetId === 'cab') {
        smoothPos.copy(desiredPos);
        smoothLook.copy(desiredLook);
        snapCameraNext = false;
      } else {
        const alpha = 1 - Math.exp(-dt * 4.5);
        smoothPos.lerp(desiredPos, alpha);
        smoothLook.lerp(desiredLook, alpha);
      }
      camera.position.copy(smoothPos);
      camera.lookAt(smoothLook);
    }

    // Update procedural Web Audio soundscape
    const distToTrain = camera.position.distanceTo(train.pos1);
    const distToOcean = Math.max(0, getCoastX(camera.position.z) - camera.position.x);
    sound.update(dt, elapsed, {
      windStrength: windField.strength,
      speedMultiplier: SPEED_OPTIONS[speedIdx],
      paused,
      distToTrain,
      distToOcean
    });

    // Update soft-fade landmark badge
    hud.updateLandmarkBadge(findNearestLandmark());

    renderer.render(scene, camera);
  }

  // Expose minimal clean inspection hook for automated visual verification
  window.__hualienApp = {
    setDuskImmediate(v) {
      targetDusk = v;
      currentDusk = v;
      hud.updateDuskUI(v > 0.5);
    },
    setTrainProgress(t) {
      train.setProgress(t);
      snapCameraNext = true;
    },
    selectCamera(idx) {
      selectCamera(idx, true);
    },
    teleport(idx) {
      const lm = LANDMARKS[idx];
      if (!lm) return;
      flight.teleportTo(lm.teleport.pos, lm.teleport.lookAt, true);
      hud.updateFlightUI(true);
      hud.updateCameraUI(activeCamIdx, true);
      hud.setActiveTeleport(idx);
    },
    setCameraManual(pos, look) {
      flight.teleportTo(pos, look, true);
    },
    setPaused(p) {
      paused = p;
      hud.updatePauseUI(p);
    }
  };

  requestAnimationFrame(animate);
}

init();
