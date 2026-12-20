import * as THREE from './vendor/three.module.js';

// Build a crisp vintage Taiwan Blue Train destination headsign texture
function makeHeadsignTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#183862';
  ctx.fillRect(0, 0, 256, 64);
  ctx.strokeStyle = '#e8e4d8';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 248, 56);
  ctx.fillStyle = '#fff5dc';
  ctx.font = 'bold 28px "PingFang TC", "Noto Sans TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('花蓮山海 · 藍皮', 128, 34);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildBlueTrain(scene, railway) {
  const trainGroup = new THREE.Group();
  scene.add(trainGroup);

  // Vintage Taiwan Blue Coastal Train (藍皮海線電車) palette
  const blueBodyMat = new THREE.MeshStandardMaterial({ color: '#1b4f91', roughness: 0.48, metalness: 0.12 });
  const creamBandMat = new THREE.MeshStandardMaterial({ color: '#f3efe4', roughness: 0.62 });
  const roofSilverMat = new THREE.MeshStandardMaterial({ color: '#c4cdd6', roughness: 0.52, metalness: 0.25 });
  const darkSteelMat = new THREE.MeshStandardMaterial({ color: '#394149', roughness: 0.62, metalness: 0.45 });
  const interiorWallMat = new THREE.MeshStandardMaterial({ color: '#eae4d6', roughness: 0.82 });
  const woodFloorMat = new THREE.MeshStandardMaterial({ color: '#8f6b4b', roughness: 0.85 });
  const seatMat = new THREE.MeshStandardMaterial({ color: '#24687d', roughness: 0.86 });
  const strapMat = new THREE.MeshStandardMaterial({ color: '#f4efe2', roughness: 0.55 });
  const curtainMat = new THREE.MeshStandardMaterial({
    color: '#fffcf4',
    roughness: 0.9,
    transparent: true,
    opacity: 0.86,
    side: THREE.DoubleSide
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: '#cce7f7',
    roughness: 0.1,
    metalness: 0.1,
    transparent: true,
    opacity: 0.22,
    depthWrite: false
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: '#fff6da',
    emissive: '#ffd580',
    emissiveIntensity: 1.4,
    roughness: 0.2
  });
  const tailLightMat = new THREE.MeshStandardMaterial({
    color: '#c92e2e',
    emissive: '#ff3b30',
    emissiveIntensity: 1.1,
    roughness: 0.25
  });
  const interiorLampMat = new THREE.MeshStandardMaterial({
    color: '#fff4d6',
    emissive: '#ffcb74',
    emissiveIntensity: 0.25,
    roughness: 0.4
  });
  const headsignMat = new THREE.MeshStandardMaterial({
    map: makeHeadsignTexture(),
    emissive: '#ffdf9e',
    emissiveIntensity: 0.2,
    roughness: 0.4
  });

  const allWheelsets = [];
  const allStraps = [];
  const allCurtains = [];
  const interiorLights = [];

  // Build one enterable vintage blue rail car (length 13.0m, width 2.74m, height 3.55m above rail)
  function createCar(isLead) {
    const car = new THREE.Group();
    const L = 13.0;
    const W = 2.74;
    const bodyTilt = new THREE.Group(); // Suspends car body above bogies for gentle rhythmic rail sway
    car.add(bodyTilt);

    // 1. Undercarriage chassis & floor slab (y = 0.88)
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(W - 0.14, 0.36, L - 0.2), darkSteelMat);
    chassis.position.y = 0.72;
    chassis.castShadow = true;
    bodyTilt.add(chassis);

    const floor = new THREE.Mesh(new THREE.BoxGeometry(W - 0.18, 0.12, L - 0.24), woodFloorMat);
    floor.position.y = 0.94;
    floor.receiveShadow = true;
    bodyTilt.add(floor);

    // 2. Lower Deep Ocean Blue side skirts (y = 0.92..1.98) — thin walls so interior is genuinely hollow!
    const wallT = 0.1;
    for (const sx of [-1, 1]) {
      const lowerSide = new THREE.Mesh(new THREE.BoxGeometry(wallT, 1.06, L), blueBodyMat);
      lowerSide.position.set(sx * (W * 0.5 - wallT * 0.5), 1.44, 0);
      lowerSide.castShadow = true;
      lowerSide.receiveShadow = true;
      bodyTilt.add(lowerSide);

      // Thin cream stripe just below the windows
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.14, L + 0.02), creamBandMat);
      stripe.position.set(sx * (W * 0.5 + 0.005), 1.94, 0);
      bodyTilt.add(stripe);

      // Upper header frieze above windows (y = 3.06..3.42)
      const upperSide = new THREE.Mesh(new THREE.BoxGeometry(wallT, 0.36, L), blueBodyMat);
      upperSide.position.set(sx * (W * 0.5 - wallT * 0.5), 3.24, 0);
      upperSide.castShadow = true;
      bodyTilt.add(upperSide);

      // Window mullions/pillars creating 6 wide panoramic window bays per side!
      const pillarZ = [-6.35, -4.3, -2.15, 0, 2.15, 4.3, 6.35];
      for (let i = 0; i < pillarZ.length; i++) {
        const pw = i === 0 || i === pillarZ.length - 1 ? 0.34 : 0.22;
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(wallT + 0.01, 1.12, pw), creamBandMat);
        pillar.position.set(sx * (W * 0.5 - wallT * 0.5), 2.52, pillarZ[i]);
        pillar.castShadow = true;
        bodyTilt.add(pillar);
      }

      // Subtle clear glass strip across windows
      const glass = new THREE.Mesh(new THREE.PlaneGeometry(L - 0.6, 1.06), glassMat);
      glass.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
      glass.position.set(sx * (W * 0.5 - 0.04), 2.52, 0);
      bodyTilt.add(glass);

      // Neatly gathered translucent cream curtains tucked beside window mullions (never blocking lens!)
      for (const cz of [-4.05, -1.92, 0.22, 2.38, 4.52]) {
        const cPivot = new THREE.Group();
        cPivot.position.set(sx * (W * 0.5 - 0.11), 3.04, cz);
        const cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.84, 2, 4), curtainMat);
        cloth.rotation.y = Math.PI / 2;
        cloth.position.y = -0.42;
        cPivot.add(cloth);
        bodyTilt.add(cPivot);
        allCurtains.push({ pivot: cPivot, side: sx, phase: cz * 0.9 + (isLead ? 0 : 2.1) });
      }
    }

    // 3. Front & Rear bulkheads (with wide open front panoramic windshield on lead car!)
    const frontZ = L * 0.5;
    const rearZ = -L * 0.5;

    // Lead nose (+Z) & tail (-Z)
    for (const [endZ, isCabEnd] of [[frontZ, isLead], [rearZ, !isLead]]) {
      const dir = Math.sign(endZ);
      const lowerEnd = new THREE.Mesh(new THREE.BoxGeometry(W, 1.12, 0.16), blueBodyMat);
      lowerEnd.position.set(0, 1.48, endZ - dir * 0.08);
      lowerEnd.castShadow = true;
      bodyTilt.add(lowerEnd);

      // Side corner pillars framing wide front/rear window
      for (const sx of [-1, 1]) {
        const cp = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.24, 0.18), creamBandMat);
        cp.position.set(sx * (W * 0.5 - 0.16), 2.58, endZ - dir * 0.08);
        bodyTilt.add(cp);
      }
      const centerBar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.18, 0.14), creamBandMat);
      centerBar.position.set(0, 2.58, endZ - dir * 0.08);
      bodyTilt.add(centerBar);

      const headerEnd = new THREE.Mesh(new THREE.BoxGeometry(W, 0.42, 0.18), blueBodyMat);
      headerEnd.position.set(0, 3.24, endZ - dir * 0.08);
      bodyTilt.add(headerEnd);

      // Headlights & destination headsign on outer ends
      if (isCabEnd) {
        const sign = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.3, 0.08), headsignMat);
        sign.position.set(0, 3.22, endZ + dir * 0.03);
        bodyTilt.add(sign);

        const lampMat = isLead ? headlightMat : tailLightMat;
        for (const lx of [-0.88, 0.88]) {
          const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.1, 12), lampMat);
          lamp.rotation.x = Math.PI / 2;
          lamp.position.set(lx, 1.38, endZ + dir * 0.04);
          bodyTilt.add(lamp);
        }
        // Classic stainless front bumper & coupler
        const bumper = new THREE.Mesh(new THREE.BoxGeometry(W * 0.92, 0.24, 0.24), darkSteelMat);
        bumper.position.set(0, 0.78, endZ + dir * 0.12);
        bodyTilt.add(bumper);
      }
    }

    // 4. Gently domed roof + HVAC units + diamond pantograph (集電弓)
    const roof = new THREE.Mesh(new THREE.BoxGeometry(W + 0.06, 0.22, L + 0.12), roofSilverMat);
    roof.position.y = 3.52;
    roof.castShadow = true;
    bodyTilt.add(roof);

    const roofCrown = new THREE.Mesh(new THREE.BoxGeometry(W - 0.48, 0.18, L - 0.4), roofSilverMat);
    roofCrown.position.y = 3.68;
    bodyTilt.add(roofCrown);

    // Roof HVAC box units
    for (const hz of [-3.4, 3.2]) {
      const hvac = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.36, 2.2), roofSilverMat);
      hvac.position.set(0, 3.92, hz);
      hvac.castShadow = true;
      bodyTilt.add(hvac);
    }

    // Sculptural folding diamond pantograph (集電弓) on Car 1 & Car 2
    if (!isLead) {
      const panto = new THREE.Group();
      panto.position.set(0, 3.78, 0.2);
      const pBase = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.12, 1.1), darkSteelMat);
      panto.add(pBase);
      const armGeo = new THREE.CylinderGeometry(0.03, 0.03, 1.05, 6);
      for (const sx of [-0.36, 0.36]) {
        const lowerArm = new THREE.Mesh(armGeo, darkSteelMat);
        lowerArm.position.set(sx, 0.34, -0.25);
        lowerArm.rotation.x = 0.75;
        const upperArm = new THREE.Mesh(armGeo, darkSteelMat);
        upperArm.position.set(sx, 0.72, -0.25);
        upperArm.rotation.x = -0.75;
        panto.add(lowerArm, upperArm);
      }
      const collectorBar = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.06, 0.22), darkSteelMat);
      collectorBar.position.set(0, 0.92, 0);
      panto.add(collectorBar);
      bodyTilt.add(panto);
    }

    // 5. Enterable Cozy Interior: Longitudinal Vintage Blue-Teal Bench Seats, Overhead Rails & Swaying Hand Straps!
    for (const sx of [-1, 1]) {
      // Bench cushion + backrest along both walls leaving a clean central aisle
      const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.18, L - 2.6), seatMat);
      cushion.position.set(sx * (W * 0.5 - 0.42), 1.34, 0);
      const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.56, L - 2.6), seatMat);
      backrest.position.set(sx * (W * 0.5 - 0.19), 1.66, 0);
      const seatBase = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.32, L - 2.7), interiorWallMat);
      seatBase.position.set(sx * (W * 0.5 - 0.42), 1.12, 0);
      bodyTilt.add(cushion, backrest, seatBase);

      // Overhead chrome grab rod
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, L - 2.4, 6), roofSilverMat);
      rod.rotation.x = Math.PI / 2;
      rod.position.set(sx * 0.62, 3.05, 0);
      bodyTilt.add(rod);

      // Hanging swaying hand straps (拉環)
      for (let sz = -4.2; sz <= 4.2; sz += 1.68) {
        const sPivot = new THREE.Group();
        sPivot.position.set(sx * 0.62, 3.05, sz);
        const cord = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.28, 0.025), strapMat);
        cord.position.y = -0.14;
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.018, 6, 12), strapMat);
        ring.position.y = -0.34;
        sPivot.add(cord, ring);
        bodyTilt.add(sPivot);
        allStraps.push({ pivot: sPivot, phase: sz * 0.8 + sx });
      }
    }

    // Warm interior ceiling light strip + PointLight for Pacific Dusk glow
    const ceilingStrip = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.07, L - 2.2), interiorLampMat);
    ceilingStrip.position.y = 3.38;
    bodyTilt.add(ceilingStrip);

    const carLight = new THREE.PointLight('#ffca72', 0.4, 18, 1.5);
    carLight.position.set(0, 2.95, 0);
    bodyTilt.add(carLight);
    interiorLights.push(carLight);

    // 6. Dual Bogies & Rotating Steel Wheelsets (4 axles per car)
    const wheelGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.12, 14);
    wheelGeo.rotateZ(Math.PI / 2);
    const axleGeo = new THREE.CylinderGeometry(0.07, 0.07, 1.48, 8);
    axleGeo.rotateZ(Math.PI / 2);

    for (const bz of [-4.2, 4.2]) {
      const bogieFrame = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.28, 2.3), darkSteelMat);
      bogieFrame.position.set(0, 0.52, bz);
      car.add(bogieFrame);

      for (const az of [-0.72, 0.72]) {
        const wheelset = new THREE.Group();
        wheelset.position.set(0, 0.44, bz + az);
        const axle = new THREE.Mesh(axleGeo, darkSteelMat);
        const wL = new THREE.Mesh(wheelGeo, darkSteelMat);
        wL.position.x = -0.62;
        const wR = new THREE.Mesh(wheelGeo, darkSteelMat);
        wR.position.x = 0.62;
        wheelset.add(axle, wL, wR);
        car.add(wheelset);
        allWheelsets.push(wheelset);
      }
    }

    return { root: car, bodyTilt };
  }

  const car1 = createCar(true);
  const car2 = createCar(false);
  trainGroup.add(car1.root, car2.root);

  // Flexible accordion gangway connecting Car 1 and Car 2
  const gangway = new THREE.Mesh(new THREE.BoxGeometry(1.65, 2.45, 1.35), darkSteelMat);
  trainGroup.add(gangway);

  // Forward warm headlight illumination beam for dusk (on lead car)
  const headSpot = new THREE.PointLight('#ffe09e', 0, 32, 1.4);
  headSpot.position.set(0, 1.5, 7.6);
  car1.bodyTilt.add(headSpot);

  // State along closed-loop spline (starts right over the breathtaking Pacific Ocean Viaduct!)
  let progress = 0.045;
  const carSpacingMeters = 13.85;
  const baseSpeedMetersPerSec = 14.5; // Gentle nostalgic scenic speed (~52 km/h feel)

  const pos1 = new THREE.Vector3();
  const tan1 = new THREE.Vector3();
  const pos2 = new THREE.Vector3();
  const tan2 = new THREE.Vector3();
  const lookTmp = new THREE.Vector3();
  let wheelAngle = 0;

  function placeCarOnCurve(carObj, t, outPos, outTan, elapsed, swayMul) {
    railway.sampleAt(t, outPos, outTan);
    carObj.root.position.copy(outPos);
    lookTmp.copy(outPos).add(outTan);
    carObj.root.lookAt(lookTmp);

    // Subtle nostalgic rail suspension sway & vertical bounce
    carObj.bodyTilt.rotation.z = Math.sin(elapsed * 2.1) * 0.016 * swayMul;
    carObj.bodyTilt.position.y = Math.sin(elapsed * 5.8) * 0.022 * swayMul;
  }

  function update(dt, elapsed, speedMultiplier, paused, dusk, windField) {
    const activeSpeed = paused ? 0 : baseSpeedMetersPerSec * speedMultiplier;
    const deltaMeters = activeSpeed * dt;
    progress = (progress + deltaMeters / railway.totalLength) % 1;
    const t2 = (progress - carSpacingMeters / railway.totalLength + 1) % 1;

    const swayMul = paused ? 0.15 : 0.75 + speedMultiplier * 0.35;
    placeCarOnCurve(car1, progress, pos1, tan1, elapsed, swayMul);
    placeCarOnCurve(car2, t2, pos2, tan2, elapsed + 0.6, swayMul);

    // Connect flexible gangway cleanly between Car 1 and Car 2
    gangway.position.copy(pos1).lerp(pos2, 0.5);
    gangway.position.y += 2.18;
    gangway.lookAt(pos1.x, gangway.position.y, pos1.z);

    // Rotate wheelsets accurately with distance traveled
    wheelAngle += deltaMeters / 0.4;
    for (let i = 0; i < allWheelsets.length; i++) {
      allWheelsets[i].rotation.x = wheelAngle;
    }

    // Sway interior hand straps gently with motion
    for (let i = 0; i < allStraps.length; i++) {
      const s = allStraps[i];
      s.pivot.rotation.z = Math.sin(elapsed * 2.6 + s.phase) * 0.14 * swayMul;
      s.pivot.rotation.x = Math.cos(elapsed * 1.9 + s.phase) * 0.06 * swayMul;
    }

    // Animate window curtains gently from the unified wind field + train slipstream
    const breeze = windField.strength * 0.55 + (paused ? 0.04 : 0.35 * speedMultiplier);
    for (let i = 0; i < allCurtains.length; i++) {
      const c = allCurtains[i];
      const flutter = Math.sin(elapsed * (3.4 + breeze * 2.0) + c.phase);
      // Soft inward breeze sway without ever jutting sharply into the cabin aisle
      c.pivot.rotation.z = -c.side * (0.05 + Math.abs(flutter) * 0.14 * Math.min(breeze, 1.5));
      c.pivot.rotation.y = flutter * 0.09 * Math.min(breeze, 1.3);
    }

    // Dusk warm cabin lighting & headlights
    const duskGlow = THREE.MathUtils.smoothstep(dusk, 0.18, 0.82);
    interiorLampMat.emissiveIntensity = 0.25 + duskGlow * 2.2;
    headsignMat.emissiveIntensity = 0.2 + duskGlow * 1.25;
    headlightMat.emissiveIntensity = 1.2 + duskGlow * 2.2;
    headSpot.intensity = duskGlow * 34;
    for (let i = 0; i < interiorLights.length; i++) {
      interiorLights[i].intensity = 0.5 + duskGlow * 14.5;
    }

    // Feed live train positions into the unified WindField for trackside grass wake!
    windField.trainPos1.copy(pos1);
    windField.trainPos2.copy(pos2);
    windField.trainVel.copy(tan1).multiplyScalar(activeSpeed);
    windField.trainSpeed = paused ? 0 : speedMultiplier;
  }

  function setProgress(t) {
    progress = ((t % 1) + 1) % 1;
  }

  return {
    group: trainGroup,
    car1,
    car2,
    get progress() { return progress; },
    setProgress,
    pos1,
    tan1,
    pos2,
    tan2,
    update
  };
}
