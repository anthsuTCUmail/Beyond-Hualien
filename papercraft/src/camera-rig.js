/**
 * Macro Tilt-Shift Camera Rig:
 * - 6 curated macro/tilt-shift camera presets (cycled via [ / ] or HUD)
 * - Auto-camera gentle scenic showcase toggle
 * - 7 Landmark one-key teleports (1-7) with silky smooth glide
 * - Free-Fly exploration mode (F: WASD / Q / E / Shift + mouse drag look)
 * - Mouse drag orbit, wheel zoom, and mobile single-finger drag + two-finger pinch zoom
 */
import * as THREE from 'three';
import { CAMERA_PRESETS, SPOTS } from './palette.js';

export function createCameraRig(camera, domElement) {
  let presetIndex = 0; // 0 = 移軸微縮追拍 (default)
  let autoCam = false;
  let autoTimer = 0;
  let freeFly = false;
  let pinnedSpot = null; // When user teleports to landmark 1-7

  // User orbit offsets applied on top of presets
  let orbitYawOffset = 0;
  let orbitPitchOffset = 0;
  let orbitDistMult = 1.0;

  // Smoothly damped actual camera state
  const curPos = new THREE.Vector3(58, 42, 46);
  const curTarget = new THREE.Vector3(36, 2.4, 14);
  let curFov = 28;
  const wantPos = new THREE.Vector3().copy(curPos);
  const wantTarget = new THREE.Vector3().copy(curTarget);
  let wantFov = 28;

  // Free-fly state
  let flyYaw = -0.5;
  let flyPitch = -0.62;
  const flyKeys = new Set();

  // Pointer & touch gesture state
  let dragging = false;
  let lastX = 0, lastY = 0;
  let pinchDist0 = 0;

  const DEG = Math.PI / 180;
  const _fwd = new THREE.Vector3();
  const _right = new THREE.Vector3();
  const _up = new THREE.Vector3(0, 1, 0);

  function setPreset(idx, { clearPin = true, snap = false } = {}) {
    presetIndex = ((idx % CAMERA_PRESETS.length) + CAMERA_PRESETS.length) % CAMERA_PRESETS.length;
    freeFly = false;
    if (clearPin) pinnedSpot = null;
    orbitYawOffset = 0;
    orbitPitchOffset = 0;
    orbitDistMult = 1.0;
    if (snap) snapNext = true;
    return CAMERA_PRESETS[presetIndex];
  }

  let snapNext = true;

  function teleportToSpot(spotIndex, { snap = false } = {}) {
    const spot = SPOTS[spotIndex];
    if (!spot) return null;
    freeFly = false;
    autoCam = false;
    pinnedSpot = spot;
    orbitYawOffset = 0;
    orbitPitchOffset = 0;
    orbitDistMult = 1.0;
    if (snap) snapNext = true;
    return spot;
  }

  function setFreeFly(enabled) {
    freeFly = !!enabled;
    if (freeFly) {
      autoCam = false;
      pinnedSpot = null;
      // Initialize fly Euler from current camera direction
      const dir = new THREE.Vector3().subVectors(curTarget, curPos).normalize();
      flyYaw = Math.atan2(-dir.x, -dir.z);
      flyPitch = Math.asin(THREE.MathUtils.clamp(dir.y, -0.95, 0.95));
    }
    return freeFly;
  }

  function setAutoCam(enabled) {
    autoCam = !!enabled;
    autoTimer = 0;
    if (autoCam) {
      freeFly = false;
      pinnedSpot = null;
    }
    return autoCam;
  }

  // Pointer orbit / look controls on canvas
  domElement.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    domElement.setPointerCapture?.(e.pointerId);
  });

  domElement.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;

    if (freeFly) {
      flyYaw -= dx * 0.0042;
      flyPitch = THREE.MathUtils.clamp(flyPitch - dy * 0.0042, -1.42, 0.65);
    } else {
      orbitYawOffset -= dx * 0.28;
      orbitPitchOffset = THREE.MathUtils.clamp(orbitPitchOffset + dy * 0.20, -14, 18);
    }
  });

  const endDrag = () => { dragging = false; };
  domElement.addEventListener('pointerup', endDrag);
  domElement.addEventListener('pointercancel', endDrag);

  domElement.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (freeFly) {
      camera.getWorldDirection(_fwd);
      curPos.addScaledVector(_fwd, -e.deltaY * 0.035);
    } else {
      orbitDistMult = THREE.MathUtils.clamp(orbitDistMult * Math.exp(e.deltaY * 0.0009), 0.52, 1.85);
    }
  }, { passive: false });

  // Mobile two-finger pinch zoom
  domElement.addEventListener('touchstart', (e) => {
    if (e.touches.length === 2) {
      dragging = false;
      pinchDist0 = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY,
      );
    }
  }, { passive: true });
  domElement.addEventListener('touchmove', (e) => {
    if (e.touches.length === 2 && pinchDist0 > 0) {
      const d = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY,
      );
      orbitDistMult = THREE.MathUtils.clamp(orbitDistMult * (pinchDist0 / Math.max(10, d)), 0.55, 1.85);
      pinchDist0 = d;
    }
  }, { passive: true });

  // Free-fly keyboard tracking
  window.addEventListener('keydown', (e) => {
    if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
    flyKeys.add(e.code);
  });
  window.addEventListener('keyup', (e) => flyKeys.delete(e.code));
  window.addEventListener('blur', () => flyKeys.clear());

  function polarToPos(target, azimDeg, pitchDeg, dist, time, driftAmt = 0.25) {
    const az = (azimDeg + orbitYawOffset) * DEG;
    const pi = THREE.MathUtils.clamp(pitchDeg + orbitPitchOffset, 18, 68) * DEG;
    const r = dist * orbitDistMult;
    const dx = Math.sin(az) * Math.cos(pi) * r + Math.sin(time * 0.42) * driftAmt;
    const dy = Math.sin(pi) * r + Math.cos(time * 0.31) * driftAmt * 0.5;
    const dz = Math.cos(az) * Math.cos(pi) * r;
    return wantPos.set(target.x + dx, Math.max(2.4, target.y + dy), target.z + dz);
  }

  function update(dt, time, trainState) {
    // Auto-camera gently cycles through curated presets every 13 seconds
    if (autoCam && !freeFly) {
      autoTimer += dt;
      if (autoTimer > 13) {
        autoTimer = 0;
        presetIndex = (presetIndex + 1) % CAMERA_PRESETS.length;
        orbitYawOffset = 0;
        orbitPitchOffset = 0;
        orbitDistMult = 1.0;
      }
    }

    if (freeFly) {
      const speed = (flyKeys.has('ShiftLeft') || flyKeys.has('ShiftRight') ? 44 : 22) * dt;
      const cosP = Math.cos(flyPitch);
      _fwd.set(-Math.sin(flyYaw) * cosP, Math.sin(flyPitch), -Math.cos(flyYaw) * cosP).normalize();
      _right.crossVectors(_fwd, _up).normalize();
      if (flyKeys.has('KeyW') || flyKeys.has('ArrowUp')) curPos.addScaledVector(_fwd, speed);
      if (flyKeys.has('KeyS') || flyKeys.has('ArrowDown')) curPos.addScaledVector(_fwd, -speed);
      if (flyKeys.has('KeyD') || flyKeys.has('ArrowRight')) curPos.addScaledVector(_right, speed);
      if (flyKeys.has('KeyA') || flyKeys.has('ArrowLeft')) curPos.addScaledVector(_right, -speed);
      if (flyKeys.has('KeyE')) curPos.y += speed * 0.85;
      if (flyKeys.has('KeyQ')) curPos.y -= speed * 0.85;
      curPos.y = THREE.MathUtils.clamp(curPos.y, 2.2, 115);
      curPos.x = THREE.MathUtils.clamp(curPos.x, -115, 115);
      curPos.z = THREE.MathUtils.clamp(curPos.z, -98, 98);
      // Focus point sits ~28 units ahead along camera sightline (clamped near ground)
      const tGround = curPos.y > 0.5 && _fwd.y < -0.08 ? Math.min(58, (curPos.y - 1.5) / -_fwd.y) : 28;
      curTarget.copy(curPos).addScaledVector(_fwd, tGround);
      wantFov = 32;
      curFov = THREE.MathUtils.lerp(curFov, wantFov, 1 - Math.exp(-6 * dt));
      camera.fov = curFov;
      camera.updateProjectionMatrix();
      camera.position.copy(curPos);
      camera.lookAt(curTarget);
      return { focus: curTarget, preset: CAMERA_PRESETS[presetIndex], spot: null, freeFly: true };
    }

    if (pinnedSpot) {
      const v = pinnedSpot.view;
      wantTarget.set(v.target[0], v.target[1], v.target[2]);
      polarToPos(wantTarget, v.azim + Math.sin(time * 0.16) * 4.5, v.pitch, v.dist, time, 0.18);
      wantFov = v.fov;
    } else {
      const preset = CAMERA_PRESETS[presetIndex].id;
      const tp = trainState.midPos;
      if (preset === 'tilt-chase') {
        // Default: classic Papercraft macro tilt-shift chasing the Blue Train (28 deg FOV, 45 deg down!)
        wantTarget.set(tp.x, tp.y + 1.4, tp.z);
        polarToPos(wantTarget, 22 + Math.sin(time * 0.12) * 8, 45, 48, time, 0.22);
        wantFov = 28;
      } else if (preset === 'bridge-low') {
        // Low telephoto framing across the Pacific sea bridge & lighthouse
        wantTarget.set(42, 2.4, THREE.MathUtils.clamp(tp.z * 0.45, -14, 14));
        polarToPos(wantTarget, -34 + Math.sin(time * 0.18) * 6, 36, 46, time, 0.18);
        wantFov = 27;
      } else if (preset === 'cliff-macro') {
        // Macro tilt-shift gaze across Qingshui Cliff nested mountain sails & turquoise cove
        wantTarget.set(11, 3.6, -42);
        polarToPos(wantTarget, 20 + Math.sin(time * 0.14) * 7, 42, 50, time, 0.20);
        wantFov = 28;
      } else if (preset === 'flower-side') {
        // Intimate low-macro framing of the flower slope halt station & daylilies
        wantTarget.set(8, 1.8, 36.5);
        polarToPos(wantTarget, 14 + Math.sin(time * 0.16) * 6, 43, 38, time, 0.15);
        wantFov = 27;
      } else if (preset === 'cabin-window') {
        // Riding smoothly beside the vintage Blue Train window looking over Hualien
        wantPos.copy(trainState.cabinPos);
        wantTarget.copy(trainState.cabinLookAt);
        wantFov = 38;
      } else {
        // 立體書全景鳥瞰: sweeping tilt-shift diorama overview of all 5 landmarks & sea bridge
        wantTarget.set(-6, 1.5, 1);
        polarToPos(wantTarget, 14 + Math.sin(time * 0.08) * 10, 49, 138, time, 0.28);
        wantFov = 30;
      }
    }

    if (snapNext) {
      curPos.copy(wantPos);
      curTarget.copy(wantTarget);
      curFov = wantFov;
      snapNext = false;
    } else {
      const k = 1 - Math.exp(-4.6 * Math.min(dt, 0.05));
      curPos.lerp(wantPos, k);
      curTarget.lerp(wantTarget, k);
      curFov = THREE.MathUtils.lerp(curFov, wantFov, k);
    }

    camera.fov = curFov;
    camera.updateProjectionMatrix();
    camera.position.copy(curPos);
    camera.lookAt(curTarget);

    return {
      focus: curTarget,
      preset: CAMERA_PRESETS[presetIndex],
      spot: pinnedSpot,
      freeFly: false,
    };
  }

  // Deterministic direct camera pose helper for verification captures
  function setExactView({ target, azim = 20, pitch = 44, dist = 48, fov = 28 }) {
    pinnedSpot = {
      name: 'custom',
      view: { target, azim, pitch, dist, fov },
    };
    freeFly = false;
    orbitYawOffset = 0;
    orbitPitchOffset = 0;
    orbitDistMult = 1.0;
    snapNext = true;
  }

  return {
    update,
    setPreset,
    nextPreset: () => setPreset(presetIndex + 1),
    prevPreset: () => setPreset(presetIndex - 1),
    teleportToSpot,
    setFreeFly,
    setAutoCam,
    setExactView,
    get state() {
      return { presetIndex, autoCam, freeFly, pinnedSpot };
    },
  };
}
