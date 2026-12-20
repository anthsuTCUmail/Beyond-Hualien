import * as THREE from './vendor/three.module.js';

const SKY_VERT = /* glsl */ `
  varying vec3 vWorldDir;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldDir = normalize(position);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SKY_FRAG = /* glsl */ `
  uniform vec3 uSunDir;
  uniform float uDusk;
  varying vec3 vWorldDir;

  void main() {
    vec3 dir = normalize(vWorldDir);
    float h = clamp(dir.y, 0.0, 1.0);

    // Fresh Ghibli summer palette
    vec3 sumZenith  = vec3(0.11, 0.43, 0.84);
    vec3 sumMid     = vec3(0.36, 0.72, 0.96);
    vec3 sumHorizon = vec3(0.86, 0.95, 1.00);

    // Pacific golden dusk palette
    vec3 duskZenith  = vec3(0.14, 0.17, 0.40);
    vec3 duskMid     = vec3(0.86, 0.43, 0.40);
    vec3 duskHorizon = vec3(1.00, 0.76, 0.42);

    vec3 zenith  = mix(sumZenith, duskZenith, uDusk);
    vec3 mid     = mix(sumMid, duskMid, uDusk);
    vec3 horizon = mix(sumHorizon, duskHorizon, uDusk);

    vec3 col = mix(horizon, mid, smoothstep(0.0, 0.28, h));
    col = mix(col, zenith, smoothstep(0.22, 0.85, h));

    // Sun glow & crisp disc (balanced so dusk sky stays luminous without blowing out foreground silhouettes)
    float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
    float mie = pow(sunDot, 7.0) * mix(0.20, 0.36, uDusk);
    float halo = pow(sunDot, 72.0) * mix(0.45, 0.65, uDusk);
    float disc = smoothstep(0.9988, 0.9995, sunDot);

    vec3 sunTint = mix(vec3(1.0, 0.98, 0.90), vec3(1.0, 0.76, 0.42), uDusk);
    col += sunTint * (mie + halo) + vec3(1.0, 0.95, 0.82) * disc * 1.1;

    // Subtle below-horizon water mist match
    vec3 belowCol = mix(vec3(0.68, 0.87, 0.96), vec3(0.62, 0.41, 0.42), uDusk);
    col = mix(belowCol, col, smoothstep(-0.08, 0.02, dir.y));

    gl_FragColor = vec4(col, 1.0);
  }
`;

const CLOUD_VERT = /* glsl */ `
  varying vec3 vNormalW;
  varying vec3 vLocalPos;
  void main() {
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vLocalPos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const CLOUD_FRAG = /* glsl */ `
  uniform vec3 uSunDir;
  uniform float uDusk;
  varying vec3 vNormalW;
  varying vec3 vLocalPos;

  void main() {
    float ndl = dot(normalize(vNormalW), normalize(uSunDir)) * 0.5 + 0.5;
    float topMask = smoothstep(-0.6, 0.8, vNormalW.y);
    float lit = clamp(ndl * 0.65 + topMask * 0.45, 0.0, 1.0);

    // Ghibli painterly sunlit cream + cool azure underside -> dusk apricot-gold + dusty violet
    vec3 sumBright = vec3(1.00, 0.99, 0.96);
    vec3 sumShade  = vec3(0.66, 0.80, 0.94);

    vec3 duskBright = vec3(1.00, 0.82, 0.58);
    vec3 duskShade  = vec3(0.46, 0.34, 0.50);

    vec3 bright = mix(sumBright, duskBright, uDusk);
    vec3 shade  = mix(sumShade, duskShade, uDusk);
    vec3 col = mix(shade, bright, smoothstep(0.18, 0.82, lit));

    gl_FragColor = vec4(col, 0.96);
  }
`;

export function buildSkyAndLights(scene, shadowMapSize = 2048) {
  const skyUniforms = {
    uSunDir: { value: new THREE.Vector3(0.62, 0.58, -0.52).normalize() },
    uDusk: { value: 0 }
  };

  // Sky dome
  const skyGeo = new THREE.SphereGeometry(2100, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    vertexShader: SKY_VERT,
    fragmentShader: SKY_FRAG,
    uniforms: skyUniforms,
    side: THREE.BackSide,
    depthWrite: false
  });
  const skyMesh = new THREE.Mesh(skyGeo, skyMat);
  scene.add(skyMesh);

  // Soft anime fog (no harsh clipping, adds atmospheric depth to mountains & horizon)
  const fog = new THREE.FogExp2('#c8e8fa', 0.00105);
  scene.fog = fog;

  // Lighting rig: directional sun + hemisphere sky/ground bounce + gentle ambient
  const sunLight = new THREE.DirectionalLight('#fff6e4', 2.45);
  sunLight.position.set(220, 210, -180);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(shadowMapSize, shadowMapSize);
  sunLight.shadow.camera.near = 20;
  sunLight.shadow.camera.far = 780;
  const d = 230;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.00045;
  sunLight.shadow.normalBias = 0.04;
  scene.add(sunLight);

  const hemiLight = new THREE.HemisphereLight('#9ed8ff', '#5c8f5e', 1.15);
  scene.add(hemiLight);

  // Sculptural puffy Ghibli cumulus clouds ringing the Pacific & mountain horizon
  const cloudMat = new THREE.ShaderMaterial({
    vertexShader: CLOUD_VERT,
    fragmentShader: CLOUD_FRAG,
    uniforms: skyUniforms,
    transparent: true,
    depthWrite: true
  });

  const cloudGroup = new THREE.Group();
  scene.add(cloudGroup);
  const clouds = [];
  const puffGeo = new THREE.IcosahedronGeometry(1, 2);

  // Deterministic pseudo-random cloud ring (emphasizing Pacific east & north horizons)
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let i = 0; i < 28; i++) {
    const angle = (i / 28) * Math.PI * 2 + (rand() - 0.5) * 0.18;
    const dist = 420 + rand() * 520;
    const cx = Math.cos(angle) * dist + 90;
    const cz = Math.sin(angle) * dist - 20;
    const cy = 105 + rand() * 85;
    const cluster = new THREE.Group();
    cluster.position.set(cx, cy, cz);

    const puffs = 5 + Math.floor(rand() * 5);
    const scaleBase = 16 + rand() * 24;
    for (let p = 0; p < puffs; p++) {
      const m = new THREE.Mesh(puffGeo, cloudMat);
      const t = (p / (puffs - 1 || 1)) - 0.5;
      const sx = scaleBase * (0.75 + rand() * 0.85);
      const sy = scaleBase * (0.55 + (1 - Math.abs(t)) * 0.72);
      const sz = scaleBase * (0.7 + rand() * 0.6);
      m.scale.set(sx, sy, sz);
      m.position.set(
        t * scaleBase * 2.8 + (rand() - 0.5) * 10,
        (1 - Math.abs(t) * 1.4) * scaleBase * 0.55 + (rand() - 0.5) * 6,
        (rand() - 0.5) * scaleBase * 1.1
      );
      cluster.add(m);
    }
    cloudGroup.add(cluster);
    clouds.push({ mesh: cluster, baseAngle: angle, dist, speed: 0.004 + rand() * 0.005, baseY: cy });
  }

  // Low-floating Pacific summer marshmallow cumulus cloud bank along distant eastern/northern sea horizon
  for (let i = 0; i < 14; i++) {
    const angle = -1.25 + (i / 13) * 2.35; // East & Northeast Pacific horizon
    const dist = 760 + rand() * 260;
    const cx = Math.cos(angle) * dist + 140;
    const cz = Math.sin(angle) * dist - 40;
    const cy = 22 + rand() * 24; // Low hovering marshmallow towers right above the ocean horizon!
    const cluster = new THREE.Group();
    cluster.position.set(cx, cy, cz);

    const puffs = 5 + Math.floor(rand() * 4);
    const scaleBase = 15 + rand() * 16;
    for (let p = 0; p < puffs; p++) {
      const m = new THREE.Mesh(puffGeo, cloudMat);
      const t = (p / (puffs - 1 || 1)) - 0.5;
      const tower = (1 - Math.abs(t) * 1.35) * (0.9 + rand() * 0.9);
      m.scale.set(scaleBase * (0.7 + rand() * 0.5), scaleBase * Math.max(0.45, tower), scaleBase * 0.65);
      m.position.set(
        t * scaleBase * 2.4 + (rand() - 0.5) * 6,
        Math.max(0, tower) * scaleBase * 0.55,
        (rand() - 0.5) * scaleBase * 0.8
      );
      cluster.add(m);
    }
    cloudGroup.add(cluster);
    clouds.push({ mesh: cluster, baseAngle: angle, dist, speed: 0.0018 + rand() * 0.0022, baseY: cy, horizon: true });
  }

  // Low-clinging mountain cloud mist ribbons draped across Qingshui Cliffs & Central Mountain Range summits
  const ridgeCloudSpecs = [
    [-65, 92, -238, 34],
    [15, 102, -236, 38],
    [72, 86, -245, 28],
    [-148, 84, -225, 32],
    [-265, 98, -75, 42],
    [-255, 94, 48, 38]
  ];
  for (let i = 0; i < ridgeCloudSpecs.length; i++) {
    const [rx, ry, rz, sc] = ridgeCloudSpecs[i];
    const cluster = new THREE.Group();
    cluster.position.set(rx, ry, rz);
    for (let p = 0; p < 6; p++) {
      const m = new THREE.Mesh(puffGeo, cloudMat);
      const t = (p / 5) - 0.5;
      m.scale.set(sc * (0.85 + (p % 2) * 0.3), sc * (0.36 + (1 - Math.abs(t)) * 0.25), sc * 0.6);
      m.position.set(t * sc * 2.5, (1 - Math.abs(t)) * sc * 0.2, Math.sin(p * 1.7) * sc * 0.35);
      cluster.add(m);
    }
    cloudGroup.add(cluster);
    clouds.push({ mesh: cluster, fixed: true, baseX: rx, baseY: ry, baseZ: rz, phase: i * 1.1 });
  }

  // Soaring coastal seagulls wheeling above the ocean viaduct & Qixingtan
  const gullGroup = new THREE.Group();
  scene.add(gullGroup);
  const gulls = [];
  const gullMat = new THREE.MeshStandardMaterial({ color: '#f8fbff', roughness: 0.7, side: THREE.DoubleSide });
  const wingGeo = new THREE.PlaneGeometry(0.95, 0.34);
  wingGeo.translate(0.47, 0, 0);

  for (let i = 0; i < 14; i++) {
    const bird = new THREE.Group();
    const leftWing = new THREE.Mesh(wingGeo, gullMat);
    const rightWing = new THREE.Mesh(wingGeo, gullMat);
    rightWing.rotation.y = Math.PI;
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.7, 5), gullMat);
    body.rotation.x = Math.PI / 2;
    bird.add(body, leftWing, rightWing);
    gullGroup.add(bird);

    const flockCenter = i < 8 ? new THREE.Vector3(145, 22 + (i % 4) * 5, -75) : new THREE.Vector3(96, 18 + (i % 3) * 5, 105);
    gulls.push({
      bird,
      leftWing,
      rightWing,
      center: flockCenter,
      radius: 26 + rand() * 38,
      angle: rand() * Math.PI * 2,
      speed: 0.24 + rand() * 0.16,
      phase: rand() * Math.PI * 2,
      bobAmp: 1.5 + rand() * 2.2
    });
  }

  // Color helpers for smooth Summer <-> Pacific Dusk transition
  const sumSunDir = new THREE.Vector3(0.58, 0.62, -0.52).normalize();
  const duskSunDir = new THREE.Vector3(0.92, 0.15, -0.35).normalize(); // Low golden sun over Pacific!
  const sumSunCol = new THREE.Color('#fff7e6');
  const duskSunCol = new THREE.Color('#ff9a52');
  const sumHemiSky = new THREE.Color('#9cd7ff');
  const duskHemiSky = new THREE.Color('#f09582');
  const sumHemiGround = new THREE.Color('#5a8e5c');
  const duskHemiGround = new THREE.Color('#4a3c58');
  const sumFog = new THREE.Color('#cae9fa');
  const duskFog = new THREE.Color('#db9678');

  function update(dt, elapsed, dusk, windStrength) {
    skyUniforms.uDusk.value = dusk;
    skyUniforms.uSunDir.value.copy(sumSunDir).lerp(duskSunDir, dusk).normalize();

    sunLight.position.copy(skyUniforms.uSunDir.value).multiplyScalar(320);
    sunLight.color.copy(sumSunCol).lerp(duskSunCol, dusk);
    sunLight.intensity = THREE.MathUtils.lerp(2.45, 2.15, dusk);

    hemiLight.color.copy(sumHemiSky).lerp(duskHemiSky, dusk);
    hemiLight.groundColor.copy(sumHemiGround).lerp(duskHemiGround, dusk);
    hemiLight.intensity = THREE.MathUtils.lerp(1.18, 0.92, dusk);

    fog.color.copy(sumFog).lerp(duskFog, dusk);
    fog.density = THREE.MathUtils.lerp(0.00095, 0.00125, dusk);

    // Gentle cloud drift driven by wind
    const windMul = 0.45 + windStrength * 0.9;
    for (let i = 0; i < clouds.length; i++) {
      const c = clouds[i];
      if (c.fixed) {
        c.mesh.position.x = c.baseX + Math.sin(elapsed * 0.08 * windMul + c.phase) * 8.0;
        c.mesh.position.y = c.baseY + Math.sin(elapsed * 0.22 + c.phase) * 1.6;
        c.mesh.position.z = c.baseZ;
      } else {
        c.baseAngle += dt * c.speed * windMul;
        const ox = c.horizon ? 140 : 90;
        const oz = c.horizon ? -40 : -20;
        c.mesh.position.x = Math.cos(c.baseAngle) * c.dist + ox;
        c.mesh.position.z = Math.sin(c.baseAngle) * c.dist + oz;
        c.mesh.position.y = c.baseY + Math.sin(elapsed * 0.25 + i) * 1.5;
      }
    }

    // Seagull soaring & wing flapping
    for (let i = 0; i < gulls.length; i++) {
      const g = gulls[i];
      g.angle += dt * g.speed;
      const nx = g.center.x + Math.cos(g.angle) * g.radius;
      const nz = g.center.z + Math.sin(g.angle) * g.radius;
      const ny = g.center.y + Math.sin(elapsed * 0.8 + g.phase) * g.bobAmp;
      const dx = -Math.sin(g.angle);
      const dz = Math.cos(g.angle);
      g.bird.position.set(nx, ny, nz);
      g.bird.lookAt(nx + dx, ny, nz + dz);

      const flap = Math.sin(elapsed * 5.2 + g.phase) * 0.45 + 0.12;
      g.leftWing.rotation.z = flap;
      g.rightWing.rotation.z = -flap;
    }
  }

  function setShadowQuality(mapSize) {
    if (sunLight.shadow.mapSize.width !== mapSize) {
      sunLight.shadow.mapSize.set(mapSize, mapSize);
      if (sunLight.shadow.map) {
        sunLight.shadow.map.dispose();
        sunLight.shadow.map = null;
      }
    }
  }

  return {
    skyUniforms,
    sunLight,
    hemiLight,
    fog,
    update,
    setShadowQuality
  };
}
