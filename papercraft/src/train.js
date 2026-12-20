/**
 * Vintage 2-car Hualien Papercraft Blue Train (藍皮解憂號雙節紙雕電車)
 * Built strictly from printed cardstock slabs & folded volumes (dead matte, cut edges,
 * glowing tracing-paper dusk windows, swaying miniature folded paper curtains,
 * rooftop AC boxes, accordion coupler, and rotating cardstock wheel discs).
 */
import * as THREE from 'three';
import * as P2 from './vendor/paperkit-2d.js';
import { makeCard, paperMaterial } from './vendor/paperkit-3d.js';
import { PALETTE } from './palette.js';

export function createBlueTrain(scene, paper, railway, registerGlow) {
  const root = new THREE.Group();
  root.name = 'blue-train';
  scene.add(root);

  const carLen = 7.4;
  const carW = 2.42;
  const carH = 2.48;
  const wheelR = 0.42;
  const floorY = wheelR * 1.48;

  const wheels = [];
  const curtains = [];
  const duskLights = [];

  // Shared side-wall collage print (vintage cerulean blue + cream waist stripe + 6 windows + rivets)
  function makeSidePaint(carCode) {
    return (P) => {
      const { x0, y0, w, h } = P.box;
      P.gradient(P2.shade(PALETTE.trainBlue, 0.08), P2.shade(PALETTE.trainBlue, -0.14), 0.7);
      P.felt(0.75);

      // Lower dark-blue skirt band
      P.layer((g) => g.fillRect(x0, y0, w, h * 0.16), PALETTE.trainBlueDark, { depth: 0.5, lip: 0.4, shadow: 0.4 });

      // Iconic horizontal cream railway waist stripe
      P.layer((g) => g.fillRect(x0, y0 + h * 0.34, w, h * 0.14), PALETTE.trainCream, { depth: 0.65, lip: 0.7, shadow: 0.6 });

      // Upper narrow cream eave band
      P.layer((g) => g.fillRect(x0, y0 + h * 0.90, w, h * 0.08), PALETTE.trainCream, { depth: 0.5, lip: 0.5, shadow: 0.4 });

      // Side boarding doors at both ends (recessed blue panels with tall glass)
      const doorXs = [x0 + 0.32, x0 + w - 0.94];
      for (const dx of doorXs) {
        P.layer((g) => g.fillRect(dx, y0 + 0.16, 0.62, h * 0.72), P2.shade(PALETTE.trainBlue, -0.18), { depth: 0.55, lip: 0.6, shadow: 0.6 });
        P.layer((g) => g.fillRect(dx + 0.12, y0 + h * 0.48, 0.38, h * 0.34), '#d8bd8c', { depth: 0.4, lip: 0.4, shadow: 0.5 });
        P.glow((g) => g.fillRect(dx + 0.14, y0 + h * 0.50, 0.34, h * 0.30));
      }

      // 5 Classic rounded-top passenger windows with glowing translucent tracing-paper panes
      const winCount = 5;
      const spanStart = x0 + 1.18;
      const spanW = w - 2.36;
      const step = spanW / winCount;
      for (let i = 0; i < winCount; i++) {
        const wx = spanStart + i * step + 0.09;
        const ww = step - 0.18;
        const wy = y0 + h * 0.48;
        const wh = h * 0.36;
        // Dark ink outer window frame
        P.layer((g) => g.fillRect(wx - 0.05, wy - 0.05, ww + 0.10, wh + 0.10), PALETTE.ink, { depth: 0.5, lip: 0.4, shadow: 0.6 });
        // Warm tracing-paper backlit pane (dim amber by day, radiant warm lamp at dusk)
        P.layer((g) => {
          const gr = g.createLinearGradient(0, wy, 0, wy + wh);
          gr.addColorStop(0, '#c8a66e');
          gr.addColorStop(0.5, '#f2d394');
          gr.addColorStop(1, '#e6bd78');
          g.fillStyle = gr;
          g.fillRect(wx, wy, ww, wh);
        }, '#eac985', { depth: 0.3, lip: 0.3, shadow: 0.4 });
        // Horizontal lower sash bar (classic opening window of Blue Train)
        P.draw((g) => {
          g.fillStyle = P2.rgba(PALETTE.ink, 0.55);
          g.fillRect(wx, wy + wh * 0.42, ww, 0.045);
        });
        P.glow((g) => g.fillRect(wx + 0.03, wy + 0.03, ww - 0.06, wh - 0.06));
      }

      // Destination plaque & car code in crisp ink
      P.draw((g) => {
        g.save();
        g.scale(1, -1); // Canvas text is upright when y is flipped in P.draw (P is y-up)
        g.fillStyle = PALETTE.trainBlueDark;
        g.font = 'bold 0.24px Georgia, serif';
        g.textAlign = 'center';
        g.fillText(`花蓮 · 藍皮解憂  ${carCode}`, 0, -(y0 + h * 0.38));
        g.restore();
      });

      // Rivet dots along lower panel seam
      P.marks('rivet', { color: PALETTE.ink, alpha: 0.35, size: 0.04, density: 1.0, region: { x0, y0: y0 + 0.18, w, h: 0.25 } });
      P.innerShade(PALETTE.ink, { alpha: 0.22, blurPx: 8 });
    };
  }

  // Front / Rear cab face print
  function makeEndPaint(isFront) {
    return (P) => {
      const { x0, y0, w, h } = P.box;
      P.gradient(P2.shade(PALETTE.trainBlue, 0.09), P2.shade(PALETTE.trainBlue, -0.14), 0.7);
      P.felt(0.75);
      // Cream V-chevron stripe on front cab!
      P.layer((g) => {
        g.beginPath();
        g.moveTo(x0, y0 + h * 0.46);
        g.lineTo(0, y0 + h * 0.26);
        g.lineTo(x0 + w, y0 + h * 0.46);
        g.lineTo(x0 + w, y0 + h * 0.34);
        g.lineTo(0, y0 + h * 0.14);
        g.lineTo(x0, y0 + h * 0.34);
        g.closePath();
        g.fill();
      }, PALETTE.trainCream, { depth: 0.65, lip: 0.6, shadow: 0.5 });

      // Twin cab windshields
      for (const sx of [-0.56, 0.56]) {
        P.layer((g) => g.fillRect(sx - 0.42, y0 + h * 0.52, 0.84, h * 0.32), PALETTE.ink, { depth: 0.45, lip: 0.35, shadow: 0.5 });
        P.layer((g) => g.fillRect(sx - 0.36, y0 + h * 0.56, 0.72, h * 0.24), '#e8cb8e', { depth: 0.25, lip: 0.25, shadow: 0.3 });
        P.glow((g) => g.fillRect(sx - 0.33, y0 + h * 0.58, 0.66, h * 0.20));
      }

      // Headlights & central gold badge on front
      if (isFront) {
        for (const sx of [-0.68, 0.68]) {
          P.layer((g) => { g.beginPath(); g.arc(sx, y0 + h * 0.25, 0.17, 0, Math.PI * 2); g.fill(); }, PALETTE.goldLeaf, { depth: 0.5, lip: 0.5, shadow: 0.4 });
          P.glow((g) => { g.beginPath(); g.arc(sx, y0 + h * 0.25, 0.13, 0, Math.PI * 2); g.fill(); });
        }
        // Central round emblem plaque
        P.layer((g) => { g.beginPath(); g.arc(0, y0 + h * 0.36, 0.22, 0, Math.PI * 2); g.fill(); }, PALETTE.goldLeaf, { depth: 0.55, lip: 0.5, shadow: 0.5 });
      }
      P.innerShade(PALETTE.ink, { alpha: 0.22, blurPx: 8 });
    };
  }

  // Roof print (weathered paper-grey riveted coach roof)
  const roofPaint = (P) => {
    const { x0, y0, w, h } = P.box;
    P.gradient('#8a9092', '#6e7578', 0.4);
    P.felt(0.75);
    P.marks('panel', { color: PALETTE.ink, alpha: 0.25, size: 0.26, density: 0.9 });
    P.marks('rivet', { color: PALETTE.cream, alpha: 0.3, size: 0.04, density: 0.7 });
    P.innerShade(PALETTE.ink, { alpha: 0.2, blurPx: 7 });
  };

  // AC unit roof box print
  const acPaint = (P) => {
    const { x0, y0, w, h } = P.box;
    P.gradient('#dcdad0', '#c2c0b6', 0.5);
    P.felt(0.6);
    P.marks('stripe', { color: PALETTE.ink, alpha: 0.35, size: 0.16, density: 1.0, region: { x0: x0 + 0.15, y0: y0 + 0.1, w: w - 0.3, h: h - 0.2 } });
  };

  // Wheel cardstock disc print
  const wheelPts = P2.shape.ngon(14, wheelR).map(([x, y]) => [x, y + wheelR]);
  const wheelPaint = (P) => {
    P.fill(PALETTE.trainWheel);
    P.layer((g) => { g.beginPath(); g.arc(0, wheelR, wheelR * 0.62, 0, Math.PI * 2); g.fill(); }, '#706358', { depth: 0.4, lip: 0.4, shadow: 0.4 });
    P.layer((g) => { g.beginPath(); g.arc(0, wheelR, wheelR * 0.22, 0, Math.PI * 2); g.fill(); }, PALETTE.goldLeaf, { depth: 0.4, lip: 0.5, shadow: 0.3 });
  };
  const wheelMats = makeCard(wheelPts, {
    paint: wheelPaint, paper, seed: 501, thickness: 0.09, edgeWidth: 0.04, pxPerUnit: 44, back: 'mirror', folds: [],
  }).material;

  // Miniature folded paper window curtain card
  const curtainPts = [[-0.22, 0], [0.22, 0], [0.18, 0.56], [-0.18, 0.56]];
  const curtainMats = makeCard(curtainPts, {
    paint: (P) => {
      P.gradient('#f4ebd6', '#e4d6b6', 0.3);
      P.draw((g) => {
        g.strokeStyle = P2.rgba('#b58958', 0.45);
        g.lineWidth = 0.03;
        g.beginPath();
        g.moveTo(-0.08, 0.05); g.lineTo(-0.06, 0.52);
        g.moveTo(0.06, 0.05); g.lineTo(0.08, 0.52);
        g.stroke();
      });
    },
    paper, seed: 512, thickness: 0.03, edgeWidth: 0.02, pxPerUnit: 40, back: 'mirror', folds: ['top'],
  }).material;

  function buildCoach(carIndex, carCode) {
    const coach = new THREE.Group();
    coach.name = `blue-coach-${carIndex}`;

    // Chassis underframe slab (matte dark kraft-ink paper)
    const chassis = new THREE.Mesh(
      new THREE.BoxGeometry(carW * 0.88, 0.28, carLen * 0.94),
      paperMaterial({ color: '#473c34', map: paper.map, normalMap: paper.normalMap, normalScale: 0.35 }),
    );
    chassis.position.y = floorY - 0.14;
    chassis.castShadow = chassis.receiveShadow = true;
    coach.add(chassis);

    // Left & right printed cardstock body walls
    const sidePts = P2.shape.rect(carLen, carH);
    const sideCardL = makeCard(sidePts, {
      paint: makeSidePaint(carCode), paper, seed: 520 + carIndex * 11,
      thickness: 0.09, edgeWidth: 0.055, pxPerUnit: 48, folds: ['bottom'], glowColor: PALETTE.glowWarm, glow: 0.28,
    });
    sideCardL.position.set(-carW / 2, floorY, 0);
    sideCardL.rotation.y = -Math.PI / 2;

    const sideCardR = makeCard(sidePts, {
      paint: makeSidePaint(carCode), paper, seed: 525 + carIndex * 11,
      thickness: 0.09, edgeWidth: 0.055, pxPerUnit: 48, folds: ['bottom'], glowColor: PALETTE.glowWarm, glow: 0.28,
    });
    sideCardR.position.set(carW / 2, floorY, 0);
    sideCardR.rotation.y = Math.PI / 2;

    // Front (+Z) & rear (-Z) cab walls
    const endPts = P2.shape.rect(carW, carH);
    const frontCard = makeCard(endPts, {
      paint: makeEndPaint(carIndex === 0), paper, seed: 530 + carIndex * 7,
      thickness: 0.09, edgeWidth: 0.055, pxPerUnit: 48, folds: ['bottom'], glowColor: PALETTE.glowWarm, glow: 0.28,
    });
    frontCard.position.set(0, floorY, carLen / 2);

    const rearCard = makeCard(endPts, {
      paint: makeEndPaint(carIndex === 1), paper, seed: 535 + carIndex * 7,
      thickness: 0.09, edgeWidth: 0.055, pxPerUnit: 48, folds: ['bottom'], glowColor: PALETTE.glowWarm, glow: 0.28,
    });
    rearCard.position.set(0, floorY, -carLen / 2);
    rearCard.rotation.y = Math.PI;

    // Slight overhang folded paper roof (two angled strips + center crown card)
    const roofCenter = makeCard(P2.shape.rect(carW + 0.16, carLen + 0.24), {
      paint: roofPaint, paper, seed: 540 + carIndex * 5,
      thickness: 0.09, edgeWidth: 0.05, pxPerUnit: 34, folds: [],
    });
    roofCenter.rotation.x = -Math.PI / 2;
    roofCenter.position.set(0, floorY + carH + 0.04, (carLen + 0.24) / 2);

    // 2 Folded cardstock rooftop AC boxes per coach
    const acPts = P2.shape.rect(1.38, 1.55);
    const acMats = makeCard(acPts, {
      paint: acPaint, paper, seed: 550 + carIndex, thickness: 0.32, edgeWidth: 0.04, pxPerUnit: 32, folds: [],
    }).material;
    for (const az of [-1.75, 1.75]) {
      const ac = makeCard(acPts, { materials: acMats, thickness: 0.32 });
      ac.rotation.x = -Math.PI / 2;
      ac.position.set(0, floorY + carH + 0.22, az + 0.775);
      coach.add(ac);
    }

    // Miniature swaying folded paper curtains protruding subtly inside/along window sills
    for (const side of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const pivot = new THREE.Group();
        pivot.position.set(side * (carW / 2 + 0.06), floorY + carH * 0.84, -2.0 + i * 1.32);
        const cCard = makeCard(curtainPts, { materials: curtainMats, thickness: 0.03 });
        cCard.position.y = -0.56;
        cCard.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
        pivot.add(cCard);
        coach.add(pivot);
        curtains.push({ pivot, side, phase: i * 1.1 + carIndex * 2.3 });
      }
    }

    // 4 Bogie Wheel Discs per side (8 wheels per coach)
    const wheelZs = [-2.45, -1.55, 1.55, 2.45];
    for (const side of [-1, 1]) {
      for (const wz of wheelZs) {
        const axle = new THREE.Group();
        axle.position.set(side * (carW * 0.44), wheelR + 0.11, wz);
        const wCard = makeCard(wheelPts, { materials: wheelMats, thickness: 0.09 });
        wCard.position.y = -wheelR;
        wCard.rotation.y = Math.PI / 2;
        axle.add(wCard);
        coach.add(axle);
        wheels.push(axle);
      }
    }

    coach.add(sideCardL, sideCardR, frontCard, rearCard, roofCenter);

    // Warm cabin & headlight PointLights (toggled smoothly by dusk mood)
    const cabinLight = new THREE.PointLight('#ffc26e', 0, 14, 1);
    cabinLight.position.set(0, floorY + 1.4, 0);
    coach.add(cabinLight);
    duskLights.push({ light: cabinLight, power: 4.5 });

    if (carIndex === 0) {
      const headLight = new THREE.PointLight('#ffe09c', 0, 22, 1);
      headLight.position.set(0, floorY + 0.9, carLen / 2 + 1.2);
      coach.add(headLight);
      duskLights.push({ light: headLight, power: 7.5 });
    }

    registerGlow(coach);
    return coach;
  }

  const car1 = buildCoach(0, 'DR2053');
  const car2 = buildCoach(1, 'DR2054');

  // Accordion kraft-paper coupler between the 2 coaches
  const coupler = new THREE.Mesh(
    new THREE.BoxGeometry(1.55, 2.05, 0.95),
    paperMaterial({ color: '#5b4b3d', map: paper.map, normalMap: paper.normalMap, normalScale: 0.5 }),
  );
  coupler.castShadow = true;
  root.add(car1, car2, coupler);

  // Start the train right near the southern approach of the Pacific Sea Bridge for an iconic first frame!
  let progressU = railway.nearestU(41, 14);
  const gapU = (carLen + 0.85) / railway.totalLength;
  const _up = new THREE.Vector3(0, 1, 0);
  const _mat = new THREE.Matrix4();
  const _right = new THREE.Vector3();
  const _upReal = new THREE.Vector3();
  const _fwd = new THREE.Vector3();

  function orientCoach(obj, pos, tan, swayRoll) {
    obj.position.copy(pos);
    _fwd.copy(tan).normalize();
    _right.crossVectors(_up, _fwd).normalize();
    _upReal.crossVectors(_fwd, _right).normalize();
    _mat.makeBasis(_right, _upReal, _fwd);
    obj.quaternion.setFromRotationMatrix(_mat);
    obj.rotateZ(swayRoll);
  }

  const state = {
    u: progressU,
    headPos: new THREE.Vector3(),
    headTan: new THREE.Vector3(0, 0, 1),
    midPos: new THREE.Vector3(),
    cabinPos: new THREE.Vector3(),
    cabinLookAt: new THREE.Vector3(),
    wheelAngle: 0,
  };

  function update(dt, speedMult, time, duskK) {
    const baseSpeed = 10.5; // calm tabletop miniature cruise (~10.5 units/s)
    const distMoved = baseSpeed * speedMult * dt;
    progressU = (progressU + distMoved / railway.totalLength) % 1;
    state.u = progressU;
    state.wheelAngle += distMoved / wheelR;

    const s1 = railway.sampleAt(progressU);
    const s2 = railway.sampleAt(progressU - gapU);
    const sMid = railway.sampleAt(progressU - gapU * 0.5);

    const roll1 = Math.sin(time * 2.6) * 0.014 * Math.min(1, speedMult);
    const roll2 = Math.sin(time * 2.6 - 0.8) * 0.014 * Math.min(1, speedMult);

    orientCoach(car1, s1.pos, s1.tan, roll1);
    orientCoach(car2, s2.pos, s2.tan, roll2);
    orientCoach(coupler, new THREE.Vector3(sMid.pos.x, sMid.pos.y + floorY + 1.02, sMid.pos.z), sMid.tan, (roll1 + roll2) * 0.5);

    for (const w of wheels) w.rotation.x = state.wheelAngle;
    for (const c of curtains) {
      const breeze = Math.sin(time * 3.8 + c.phase) * 0.14 * (0.4 + 0.6 * Math.min(1.2, speedMult));
      c.pivot.rotation.z = c.side * (0.06 + Math.abs(breeze));
    }
    for (const dl of duskLights) {
      dl.light.intensity = dl.power * duskK;
    }

    state.headPos.copy(s1.pos);
    state.headTan.copy(s1.tan);
    state.midPos.copy(sMid.pos);

    // Cabin window viewpoint (right side window looking slightly forward & outward at Hualien landmarks/sea)
    const right = new THREE.Vector3(-s1.tan.z, 0, s1.tan.x).normalize();
    state.cabinPos.copy(s1.pos).addScaledVector(right, 1.48).add(new THREE.Vector3(0, floorY + 1.55, 0));
    state.cabinLookAt.copy(s1.pos).addScaledVector(s1.tan, 12.0).addScaledVector(right, 3.2).add(new THREE.Vector3(0, floorY + 1.15, 0));

    return state;
  }

  function setU(u) {
    progressU = ((u % 1) + 1) % 1;
    return update(0, 0, 0, 0);
  }

  // Initial pose
  update(0, 0, 0, 0);

  return { root, update, setU, state, duskLights };
}
