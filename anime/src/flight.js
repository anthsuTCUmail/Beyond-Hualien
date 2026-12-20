import * as THREE from './vendor/three.module.js';
import { getTerrainHeight } from './terrain.js';

// Free-flight camera controller with ground/ocean collision guard, smooth landmark teleports,
// desktop mouse drag + WASD/QE/Shift, and mobile virtual joystick / touch-drag support.
export function createFlightController(camera, domElement) {
  let active = false;
  let yaw = 0;
  let pitch = -0.15;

  const keys = new Set();
  const virtualMove = { x: 0, z: 0, y: 0 }; // Driven by mobile virtual joystick / buttons

  let dragging = false;
  let dragPointerId = null;
  let lastX = 0;
  let lastY = 0;

  // Smooth teleport glide animation state
  let glide = null;

  const euler = new THREE.Euler(0, 0, 0, 'YXZ');
  const forward = new THREE.Vector3();
  const right = new THREE.Vector3();
  const moveVec = new THREE.Vector3();
  const tmpMat = new THREE.Matrix4();
  const tmpQuat = new THREE.Quaternion();
  const upVec = new THREE.Vector3(0, 1, 0);

  function syncAnglesFromCamera() {
    euler.setFromQuaternion(camera.quaternion, 'YXZ');
    yaw = euler.y;
    pitch = THREE.MathUtils.clamp(euler.x, -1.38, 1.38);
  }

  function enter() {
    if (active) return;
    active = true;
    glide = null;
    syncAnglesFromCamera();
    clampAboveWorld(camera.position);
  }

  function exit() {
    active = false;
    glide = null;
    dragging = false;
    dragPointerId = null;
    keys.clear();
  }

  function clampAboveWorld(pos) {
    // Keep within scenic Hualien bounds and strictly above terrain & ocean surface
    pos.x = THREE.MathUtils.clamp(pos.x, -380, 420);
    pos.z = THREE.MathUtils.clamp(pos.z, -380, 380);
    const ground = getTerrainHeight(pos.x, pos.z);
    const minY = Math.max(ground + 2.4, 2.4);
    pos.y = THREE.MathUtils.clamp(pos.y, minY, 260);
  }

  function teleportTo(posArr, lookAtArr, instant = false) {
    enter();
    const targetPos = new THREE.Vector3(posArr[0], posArr[1], posArr[2]);
    clampAboveWorld(targetPos);
    const targetLook = new THREE.Vector3(lookAtArr[0], lookAtArr[1], lookAtArr[2]);

    tmpMat.lookAt(targetPos, targetLook, upVec);
    tmpQuat.setFromRotationMatrix(tmpMat);
    euler.setFromQuaternion(tmpQuat, 'YXZ');

    if (instant) {
      camera.position.copy(targetPos);
      yaw = euler.y;
      pitch = THREE.MathUtils.clamp(euler.x, -1.38, 1.38);
      camera.quaternion.setFromEuler(new THREE.Euler(pitch, yaw, 0, 'YXZ'));
      glide = null;
      return;
    }

    glide = {
      startPos: camera.position.clone(),
      endPos: targetPos,
      startQuat: camera.quaternion.clone(),
      endQuat: tmpQuat.clone(),
      t: 0,
      duration: 0.95
    };
  }

  // Pointer drag look (mouse or touch on canvas)
  function onPointerDown(e) {
    if (!active) return;
    if (e.target !== domElement) return;
    dragging = true;
    dragPointerId = e.pointerId;
    lastX = e.clientX;
    lastY = e.clientY;
    glide = null;
    domElement.setPointerCapture?.(e.pointerId);
  }

  function onPointerMove(e) {
    if (!active || !dragging || e.pointerId !== dragPointerId) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    const sens = e.pointerType === 'touch' ? 0.0046 : 0.0032;
    yaw -= dx * sens;
    pitch = THREE.MathUtils.clamp(pitch - dy * sens, -1.38, 1.38);
  }

  function onPointerUp(e) {
    if (e.pointerId === dragPointerId) {
      dragging = false;
      dragPointerId = null;
    }
  }

  function onKeyDown(e) {
    if (!active) return;
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    const code = e.code;
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyQ', 'KeyE', 'ShiftLeft', 'ShiftRight'].includes(code)) {
      keys.add(code);
      glide = null;
    }
  }

  function onKeyUp(e) {
    keys.delete(e.code);
  }

  domElement.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', () => keys.clear());

  function update(dt) {
    if (!active) return;

    // Smooth cubic ease-out teleport glide
    if (glide) {
      glide.t = Math.min(1, glide.t + dt / glide.duration);
      const u = 1 - Math.pow(1 - glide.t, 3);
      camera.position.lerpVectors(glide.startPos, glide.endPos, u);
      camera.quaternion.slerpQuaternions(glide.startQuat, glide.endQuat, u);
      clampAboveWorld(camera.position);
      if (glide.t >= 1) {
        syncAnglesFromCamera();
        glide = null;
      }
      return;
    }

    euler.set(pitch, yaw, 0, 'YXZ');
    camera.quaternion.setFromEuler(euler);

    const boost = keys.has('ShiftLeft') || keys.has('ShiftRight') ? 2.6 : 1.0;
    const speed = 34 * boost;

    forward.set(0, 0, -1).applyQuaternion(camera.quaternion);
    right.set(1, 0, 0).applyQuaternion(camera.quaternion);
    moveVec.set(0, 0, 0);

    const fwdInput = (keys.has('KeyW') ? 1 : 0) - (keys.has('KeyS') ? 1 : 0) + virtualMove.z;
    const sideInput = (keys.has('KeyD') ? 1 : 0) - (keys.has('KeyA') ? 1 : 0) + virtualMove.x;
    const upInput = (keys.has('KeyE') ? 1 : 0) - (keys.has('KeyQ') ? 1 : 0) + virtualMove.y;

    moveVec.addScaledVector(forward, fwdInput);
    moveVec.addScaledVector(right, sideInput);
    moveVec.y += upInput;

    if (moveVec.lengthSq() > 0.0001) {
      if (moveVec.lengthSq() > 1) moveVec.normalize();
      camera.position.addScaledVector(moveVec, speed * dt);
      clampAboveWorld(camera.position);
    }
  }

  function setVirtualMove(x, z, y) {
    virtualMove.x = x;
    virtualMove.z = z;
    if (y !== undefined) virtualMove.y = y;
  }

  return {
    get active() { return active; },
    enter,
    exit,
    teleportTo,
    update,
    setVirtualMove
  };
}
