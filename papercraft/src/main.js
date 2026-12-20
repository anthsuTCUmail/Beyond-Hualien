/**
 * Beyond the Blue — Papercraft + Tilt-Shift Edition (花蓮山海 · 藍皮紙雕立體書)
 * Main bootstrap: WebGLRenderer, dead-matte paper textures, PCSS world-coloured shadows,
 * PaperPost tilt-shift macro lens, all 5 real Hualien landmarks, vintage Blue Train,
 * slipstream daylily flower slope, hinge pop-up choreography, dual-mood lighting,
 * sketchbook HUD, and deterministic inspection hook (window.__beyondPaper).
 */
import * as THREE from 'three';
import {
  paperTextures, paperLights, enableSoftShadows, fitShadow, PaperPost, PAPER_LIGHT, windSway,
} from './vendor/paperkit-3d.js';
import { PAPER_STOCK, MOODS, DOF_LEVELS, QUALITY_LEVELS, CAMERA_PRESETS, SPOTS } from './palette.js';
import { createRailway } from './railway.js';
import { buildPrintedGround } from './ground.js';
import { createBlueTrain } from './train.js';
import { buildJingSiHall } from './landmarks/jingsi-hall.js';
import { buildJingSiAbode } from './landmarks/jingsi-abode.js';
import { buildTzuChiUniversity } from './landmarks/tzuchi-univ.js';
import { buildQingshuiCliff } from './landmarks/qingshui-cliff.js';
import { buildQixingtan } from './landmarks/qixingtan.js';
import { buildSceneryAndLife } from './scenery.js';
import { createCameraRig } from './camera-rig.js';
import { createAudioStudio } from './audio-studio.js';
import { bindSketchbookHUD } from './ui-hud.js';

const T0 = performance.now();
const Q = new URLSearchParams(window.location.search);

// 1) Renderer (MSAA occurs inside PaperPost half-float target; preserveDrawingBuffer enables P screenshot)
const renderer = new THREE.WebGLRenderer({
  antialias: false,
  preserveDrawingBuffer: true,
  powerPreference: 'high-performance',
});
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.BasicShadowMap; // Patched into contact-hardening PCSS below
const stageEl = document.getElementById('stage') || document.body;
stageEl.appendChild(renderer.domElement);

let qualityKey = 'high';
function applyPixelRatio() {
  const maxDpr = QUALITY_LEVELS[qualityKey].dprMax;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
}
applyPixelRatio();
renderer.setSize(window.innerWidth, window.innerHeight);

const scene = new THREE.Scene();
scene.background = new THREE.Color(MOODS.day.bg);

const camera = new THREE.PerspectiveCamera(28, window.innerWidth / window.innerHeight, 3.5, 650);

// 2) Shared Cotton-Rag Paper Textures (warm-neutral stock so white tiles & Pacific turquoise stay clean)
const paper = paperTextures(renderer, {
  color: PAPER_STOCK,
  seed: 7,
  size: 512,
  unitsPerTile: 5.5,
  fibres: 1.35,
  mottle: 0.065,
  normalStrength: 2.8,
});

// 3) Lighting Rig + Contact-Hardening Soft Shadows (PCSS)
const lights = paperLights(scene, {
  key: MOODS.day.key,
  keyIntensity: MOODS.day.ki,
  keyDir: MOODS.day.dir,
  fill: MOODS.day.fill,
  fillIntensity: MOODS.day.fi,
  fillDir: [0.45, 0.52, 1.0],
  sky: MOODS.day.sky,
  ground: MOODS.day.skyG,
  skyIntensity: MOODS.day.si,
  shadowExtent: 58,
  mapSize: 2048,
  distance: 118,
});
enableSoftShadows(lights.key, {
  softness: 0.25,
  maxPenumbra: 1.35,
  minPenumbra: 0.025,
  sheet: 0.28,
  blockerSamples: 14,
  filterSamples: 20,
});

// 4) Tilt-Shift Macro Lens Post-Processing (PaperPost)
let dofIndex = 0; // Default: 強 (Strong Tilt-Shift Macro DOF)
const post = new PaperPost(renderer, scene, camera, {
  ...DOF_LEVELS[dofIndex],
  ...MOODS.day.post,
  taps: 32,
  falloff: 0.11,
  falloffTint: 0.06,
  edgeLine: 0.26,
  edgeLineColor: '#bfa992',
  edgeLinePx: 1.05,
  ao: QUALITY_LEVELS.high.ao,
  aoRadius: 1.6,
  aoBias: 0.08,
  chroma: QUALITY_LEVELS.high.chroma,
  sharpen: QUALITY_LEVELS.high.sharpen,
  grain: QUALITY_LEVELS.high.grain,
});
post.setSize(window.innerWidth, window.innerHeight);

// 5) Registries for Pop-Up Hinges, Dusk Emissive Windows, and Dusk Lamp Pools
const hinges = [];
const glowers = [];
const lampPools = [];

function addHinge(h) {
  hinges.push(h);
  return h;
}
function registerGlow(group) {
  glowers.push(group);
}
function registerLamp(worldPos, weight = 1.0) {
  // Create all point lights before first render so Three.js never recompiles shaders on mood toggle!
  const pl = new THREE.PointLight('#ffb868', 0, 17, 1);
  pl.position.copy(worldPos);
  scene.add(pl);
  lampPools.push({ light: pl, weight });
}

// 6) Construct the Hualien Papercraft World
const railway = createRailway(paper);
scene.add(railway.group);
for (const bh of railway.bridgeHinges) addHinge(bh);

buildPrintedGround(scene, renderer, paper, railway);

const train = createBlueTrain(scene, paper, railway, registerGlow);

const hall = buildJingSiHall(scene, paper, { addHinge, registerGlow, registerLamp });
const abode = buildJingSiAbode(scene, paper, { addHinge, registerGlow, registerLamp });
const univ = buildTzuChiUniversity(scene, paper, { addHinge, registerGlow, registerLamp });
const cliff = buildQingshuiCliff(scene, paper, railway, { addHinge });
const qixing = buildQixingtan(scene, paper, { addHinge, registerGlow, registerLamp });
const scenery = buildSceneryAndLife(scene, camera, paper, railway, { addHinge, registerGlow, registerLamp });

const camRig = createCameraRig(camera, renderer.domElement);
const audio = createAudioStudio();

// 7) Pop-Up Book Unfolding Choreography (Springy Hinge Pop-up with 8-15% overshoot & 4.5 Hz quiver!)
function triggerPopupUnfold(instant = false) {
  if (instant) {
    for (const h of hinges) {
      h.reset(1);
    }
    return;
  }
  // Fold flat first, then launch staggered wave across all landmarks, cliffs, trees & waves
  for (const h of hinges) {
    h.reset(0);
    const delay = Math.max(0, (h.order ?? 1.0) * 0.48);
    h.set(1, delay);
  }
  audio.playPageFlap('popup-unfold', 0.85, true);
}

// Start with dramatic pop-up book unfolding on entry (or settled immediately if ?settled)
triggerPopupUnfold(Q.has('settled'));

// 8) Dual Time-of-Day Mood Blending (盛夏暖陽 <-> 太平洋黃昏)
let targetMood = Q.get('mood') === 'dusk' ? 'dusk' : 'day';
let moodBlend = targetMood === 'dusk' ? 1 : 0;

const _cA = new THREE.Color();
const _cB = new THREE.Color();
const _cOut = new THREE.Color();
const _dirA = new THREE.Vector3();
const _dirB = new THREE.Vector3();
const _dirOut = new THREE.Vector3();

function lerpColorHex(hexA, hexB, k) {
  _cA.set(hexA);
  _cB.set(hexB);
  return _cOut.copy(_cA).lerp(_cB, k);
}

function applyMood(k, focusTarget) {
  const A = MOODS.day;
  const B = MOODS.dusk;

  lights.key.color.copy(lerpColorHex(A.key, B.key, k));
  lights.key.intensity = THREE.MathUtils.lerp(A.ki, B.ki, k);

  _dirA.set(...A.dir).normalize();
  _dirB.set(...B.dir).normalize();
  _dirOut.copy(_dirA).lerp(_dirB, k).normalize();
  lights.key.position.copy(focusTarget).addScaledVector(_dirOut, 118);
  lights.key.target.position.copy(focusTarget);

  lights.fill.color.copy(lerpColorHex(A.fill, B.fill, k));
  lights.fill.intensity = THREE.MathUtils.lerp(A.fi, B.fi, k);

  lights.sky.color.copy(lerpColorHex(A.sky, B.sky, k));
  lights.sky.groundColor.copy(lerpColorHex(A.skyG, B.skyG, k));
  lights.sky.intensity = THREE.MathUtils.lerp(A.si, B.si, k);

  PAPER_LIGHT.leak.value.copy(lerpColorHex(A.leak, B.leak, k));
  PAPER_LIGHT.wrap.value = THREE.MathUtils.lerp(A.wrap, B.wrap, k);
  PAPER_LIGHT.trans.value = THREE.MathUtils.lerp(A.trans, B.trans, k);
  PAPER_LIGHT.transTint.value.copy(lerpColorHex(A.transTint, B.transTint, k));

  scene.background.copy(lerpColorHex(A.bg, B.bg, k));

  // Backlit translucent tracing-paper window glow intensity
  const glowVal = THREE.MathUtils.lerp(A.glow, B.glow, k);
  for (const grp of glowers) {
    grp.traverse((o) => {
      if (o.userData?.setGlow) o.userData.setGlow(glowVal);
    });
  }

  // Warm dusk lamp pools at landmarks & lighthouse
  const lampPower = THREE.MathUtils.lerp(A.lamp, B.lamp, k);
  for (const lp of lampPools) {
    lp.light.intensity = lampPower * lp.weight;
  }

  // Update PaperPost grade, shadow tint, AO tint, vignette & far haze
  const po = post.o;
  po.exposure = THREE.MathUtils.lerp(A.post.exposure, B.post.exposure, k);
  po.tint = [
    THREE.MathUtils.lerp(A.post.tint[0], B.post.tint[0], k),
    THREE.MathUtils.lerp(A.post.tint[1], B.post.tint[1], k),
    THREE.MathUtils.lerp(A.post.tint[2], B.post.tint[2], k),
  ];
  po.saturation = THREE.MathUtils.lerp(A.post.saturation, B.post.saturation, k);
  po.contrast = THREE.MathUtils.lerp(A.post.contrast, B.post.contrast, k);
  po.greenDesat = THREE.MathUtils.lerp(A.post.greenDesat, B.post.greenDesat, k);
  po.shadowLift = THREE.MathUtils.lerp(A.post.shadowLift, B.post.shadowLift, k);
  po.hazeStart = THREE.MathUtils.lerp(A.post.hazeStart, B.post.hazeStart, k);
  po.hazeEnd = THREE.MathUtils.lerp(A.post.hazeEnd, B.post.hazeEnd, k);
  po.hazeAmount = THREE.MathUtils.lerp(A.post.hazeAmount, B.post.hazeAmount, k);
  po.vignette = THREE.MathUtils.lerp(A.post.vignette, B.post.vignette, k);

  po.shadowTint = '#' + lerpColorHex(A.post.shadowTint, B.post.shadowTint, k).getHexString();
  po.aoTint = '#' + lerpColorHex(A.post.aoTint, B.post.aoTint, k).getHexString();
  po.haze = '#' + lerpColorHex(A.post.haze, B.post.haze, k).getHexString();
  po.vignetteColor = '#' + lerpColorHex(A.post.vignetteColor, B.post.vignetteColor, k).getHexString();

  // Apply DOF & quality settings
  const dof = DOF_LEVELS[dofIndex];
  po.focusBand = dof.focusBand;
  po.ramp = dof.ramp;
  po.maxBlur = dof.maxBlur;
  po.nearGain = dof.nearGain;
  po.farGain = dof.farGain;
  po.depthWeight = dof.depthWeight;

  const ql = QUALITY_LEVELS[qualityKey];
  po.ao = ql.ao;
  po.chroma = ql.chroma;
  po.sharpen = ql.sharpen;
  po.grain = ql.grain;

  post.apply();
}

// 9) Main Fixed-Clamp Animation Loop
let paused = false;
let speedMult = 1.0;
let simTime = 0;
let lastNow = performance.now();
let autoLoop = true;

function stepSimulation(dt) {
  simTime += dt;

  // Smooth mood transition (day <-> dusk)
  const wantK = targetMood === 'dusk' ? 1 : 0;
  if (Math.abs(moodBlend - wantK) > 0.0005) {
    moodBlend += (wantK - moodBlend) * Math.min(1, dt * 3.2);
  } else {
    moodBlend = wantK;
  }

  // Update Blue Train along the closed Hualien coastal loop
  const trainState = train.update(paused ? 0 : dt, speedMult, simTime, moodBlend);

  // Update Camera Rig & Focus Point
  const camInfo = camRig.update(dt, simTime, trainState);
  post.focus.copy(camInfo.focus);

  // Update Pop-up Hinges & Gentle Paper Wind Sway
  for (const h of hinges) {
    if (h.swayAmp > 0) {
      h.sway = windSway(simTime, h.x || 0, h.z || 0, { amp: 1.5 * h.swayAmp, heroHeight: 3.6 });
    }
    h.update(dt);
  }

  // Update Animated Landmarks & Slipstream Flower Slope + Living World
  univ.update(simTime);
  cliff.update(simTime);
  qixing.update(simTime, moodBlend);
  scenery.update(dt, simTime, trainState, moodBlend, camInfo.focus);

  // Update Mood Lights & Snap Shadow Frustum to Active Focus Point
  applyMood(moodBlend, camInfo.focus);
  fitShadow(lights, camInfo.focus);

  // Update Web Audio Soundscape
  audio.update(dt, simTime, speedMult, paused);
}

function renderFrame() {
  post.render(simTime);
}

renderer.setAnimationLoop((now) => {
  if (!autoLoop) return;
  const dt = Math.min(0.05, Math.max(0, (now - lastNow) / 1000));
  lastNow = now;
  stepSimulation(dt);
  renderFrame();
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  applyPixelRatio();
  renderer.setSize(window.innerWidth, window.innerHeight);
  post.setSize(window.innerWidth, window.innerHeight);
});

// 10) Bind Sketchbook HUD & App Controller API
const app = {
  getState: () => ({
    paused,
    speed: speedMult,
    mood: targetMood,
    dofIndex,
    quality: qualityKey,
    camState: camRig.state,
    audio: audio.state,
  }),
  togglePause: () => { paused = !paused; return paused; },
  setSpeed: (s) => { speedMult = s; return speedMult; },
  toggleMood: () => {
    targetMood = targetMood === 'day' ? 'dusk' : 'day';
    audio.playPageFlap('mood-toggle', 0.45, targetMood === 'dusk');
    return targetMood;
  },
  replayPopup: () => triggerPopupUnfold(false),
  cycleDof: () => {
    dofIndex = (dofIndex + 1) % DOF_LEVELS.length;
    return DOF_LEVELS[dofIndex];
  },
  toggleQuality: () => {
    qualityKey = qualityKey === 'high' ? 'smooth' : 'high';
    applyPixelRatio();
    renderer.setSize(window.innerWidth, window.innerHeight);
    post.setSize(window.innerWidth, window.innerHeight);
    return qualityKey;
  },
  nextCamera: () => {
    audio.playPageFlap('cam-next', 0.35, true);
    return camRig.nextPreset();
  },
  prevCamera: () => {
    audio.playPageFlap('cam-prev', 0.35, false);
    return camRig.prevPreset();
  },
  toggleAutoCam: () => camRig.setAutoCam(!camRig.state.autoCam),
  toggleFreeFly: () => camRig.setFreeFly(!camRig.state.freeFly),
  jumpToSpot: (idx) => {
    audio.playPageFlap(`spot-${idx}`, 0.55, true);
    return camRig.teleportToSpot(idx);
  },
  toggleAmbient: () => audio.toggleAmbient(),
  togglePiano: () => audio.togglePiano(),
  loadLocalBGM: (f) => audio.loadLocalBGM(f),
  renderNow: () => renderFrame(),
  getCanvas: () => renderer.domElement,
};

const hud = bindSketchbookHUD(app);

// Pre-render one settled initial state check & expose deterministic capture/inspection hook
const buildMs = Math.round(performance.now() - T0);
window.__beyondPaper = {
  ready: true,
  buildMs,
  hingeCount: hinges.length,
  spots: SPOTS.map((s) => s.id),
  presets: CAMERA_PRESETS.map((p) => p.id),
  settle() {
    triggerPopupUnfold(true);
    stepSimulation(1 / 60);
    renderFrame();
  },
  setMood(m) {
    targetMood = m === 'dusk' ? 'dusk' : 'day';
    moodBlend = targetMood === 'dusk' ? 1 : 0;
    stepSimulation(1 / 60);
    renderFrame();
  },
  setDof(idx) {
    dofIndex = idx;
    stepSimulation(1 / 60);
    renderFrame();
  },
  setTrainU(u) {
    train.setU(u);
    stepSimulation(1 / 60);
    renderFrame();
  },
  setPreset(idx) {
    camRig.setPreset(idx, { snap: true });
    hud.syncUI();
    stepSimulation(1 / 60);
    renderFrame();
  },
  jumpSpot(idx) {
    camRig.teleportToSpot(idx, { snap: true });
    hud.syncUI();
    stepSimulation(1 / 60);
    renderFrame();
  },
  setExactView(v) {
    camRig.setExactView(v);
    stepSimulation(1 / 60);
    renderFrame();
  },
  setHudHidden(h, hideReveal = false) {
    hud.setHudHidden(h, hideReveal);
  },
  step(sec = 1, fps = 30) {
    autoLoop = false;
    const n = Math.max(1, Math.round(sec * fps));
    for (let i = 0; i < n; i++) stepSimulation(1 / fps);
    renderFrame();
    return simTime;
  },
  resume() {
    lastNow = performance.now();
    autoLoop = true;
  },
  replayPopup() {
    triggerPopupUnfold(false);
  },
};

console.info(`[Beyond the Blue · Papercraft] Ready in ${buildMs} ms (${hinges.length} hinged paper pieces)`);
