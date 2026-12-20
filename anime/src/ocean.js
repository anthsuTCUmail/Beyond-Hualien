import * as THREE from './vendor/three.module.js';
import { LIGHTHOUSE_POS } from './config.js';

const MAX_PIERS = 24;

const OCEAN_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uWindStrength;
  varying vec3 vWorldPos;
  varying float vWaveH;

  float waveField(vec2 p, float t, float w) {
    float h = 0.0;
    h += sin(p.x * 0.075 + p.y * 0.032 + t * 1.35) * 0.24;
    h += sin(p.x * -0.052 + p.y * 0.095 + t * 1.05) * 0.18;
    h += sin(p.x * 0.17 - p.y * 0.14 + t * 2.10) * 0.08;
    h += cos(p.x * 0.26 + p.y * 0.21 - t * 2.45) * 0.04;
    return h * (0.55 + w * 0.85);
  }

  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    // Keep waves calmer near outer horizon skirt so horizon stays clean
    float nearMask = 1.0 - smoothstep(420.0, 950.0, length(wp.xz));
    float h = waveField(wp.xz, uTime, uWindStrength) * nearMask;
    wp.y += h;
    vWorldPos = wp.xyz;
    vWaveH = h;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const OCEAN_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uWindStrength;
  uniform float uDusk;
  uniform vec3 uSunDir;
  uniform vec3 uFogColor;
  uniform float uFogDensity;
  uniform vec2 uLighthousePos;
  uniform int uPierCount;
  uniform vec2 uPierPos[${MAX_PIERS}];

  varying vec3 vWorldPos;
  varying float vWaveH;

  float smoothstepVal(float e0, float e1, float x) {
    float t = clamp((x - e0) / (e1 - e0), 0.0, 1.0);
    return t * t * (3.0 - 2.0 * t);
  }

  // Exact match of terrain.js getCoastX(z) for razor-accurate shoreline color & breaking surf
  float getCoastX(float z) {
    float d1 = z + 188.0;
    float d2 = z + 78.0;
    float d3 = z - 34.0;
    float d4 = z - 112.0;
    return 84.0
      + 10.0 * exp(-(d1 * d1) / 2400.0)
      - 44.0 * exp(-(d2 * d2) / 4000.0)
      + 22.0 * exp(-(d3 * d3) / 1800.0)
      - 12.0 * exp(-(d4 * d4) / 2000.0)
      + 42.0 * smoothstepVal(130.0, 220.0, z);
  }

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise2(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    vec2 xz = vWorldPos.xz;
    float t = uTime;
    float w = 0.55 + uWindStrength * 0.85;

    // Multi-scale ripple normal perturbation for lively shimmering water
    vec2 uv1 = xz * 0.095 + vec2(t * 0.22, t * 0.14);
    vec2 uv2 = xz * 0.19 - vec2(t * 0.18, -t * 0.26);
    float n1 = noise2(uv1);
    float n2 = noise2(uv2);
    float n3 = noise2(xz * 0.42 + vec2(t * 0.35, -t * 0.28));

    float nx = (n1 - 0.5) * 0.18 + (n2 - 0.5) * 0.14 + (n3 - 0.5) * 0.08;
    float nz = (n2 - 0.5) * 0.18 - (n1 - 0.5) * 0.14 + (n3 - 0.5) * 0.08;
    vec3 N = normalize(vec3(nx * w, 1.0, nz * w));

    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uSunDir);

    // Distance from coast & offshore islet for iconic Hualien dual-tone turquoise -> deep sapphire Pacific
    float coastDist = xz.x - getCoastX(xz.y);
    float isletDist = length(xz - uLighthousePos) - 16.0;
    float shoreDist = min(coastDist, isletDist);

    // Organic wavering current front (陰陽海漸層分界) seen at Qingshui Cliff & Qixingtan
    float currentWobble = (n1 - 0.5) * 16.0 + (n2 - 0.5) * 8.0 + sin(xz.y * 0.022) * 7.5;
    float effectiveDist = shoreDist + currentWobble;

    // Summer Pacific hues: radiant Tiffany turquoise shallow shelf -> vivid cerulean -> deep jewel sapphire
    vec3 sumShallow = vec3(0.06, 0.80, 0.85);
    vec3 sumTurq    = vec3(0.04, 0.66, 0.86);
    vec3 sumMid     = vec3(0.03, 0.39, 0.74);
    vec3 sumDeep    = vec3(0.02, 0.18, 0.49);

    // Pacific Dusk hues: warm jade-indigo -> deep twilight slate-blue
    vec3 duskShallow = vec3(0.20, 0.56, 0.62);
    vec3 duskTurq    = vec3(0.15, 0.39, 0.54);
    vec3 duskMid     = vec3(0.11, 0.24, 0.46);
    vec3 duskDeep    = vec3(0.06, 0.11, 0.28);

    vec3 shallowCol = mix(sumShallow, duskShallow, uDusk);
    vec3 turqCol    = mix(sumTurq, duskTurq, uDusk);
    vec3 midCol     = mix(sumMid, duskMid, uDusk);
    vec3 deepCol    = mix(sumDeep, duskDeep, uDusk);

    // Crisp, recognizable Hualien two-tone shelf drop-off around 42-68m offshore
    float tTurq = smoothstep(2.0, 26.0, effectiveDist);
    float tShelfDrop = smoothstep(38.0, 68.0, effectiveDist);
    float tDeep = smoothstep(72.0, 195.0, effectiveDist);
    vec3 waterCol = mix(shallowCol, turqCol, tTurq);
    waterCol = mix(waterCol, midCol, tShelfDrop);
    waterCol = mix(waterCol, deepCol, tDeep);

    // Subtle sunlit current-line shimmer right along the turquoise-to-sapphire boundary
    float currentLine = exp(-pow((effectiveDist - 48.0) * 0.14, 2.0)) * (0.45 + 0.55 * n3) * (1.0 - uDusk * 0.7);
    waterCol += vec3(0.14, 0.26, 0.28) * currentLine * 0.35;

    // Subsurface turquoise scatter on sunlit wave crests
    float crest = smoothstep(-0.1, 0.35, vWaveH);
    waterCol += mix(vec3(0.05, 0.25, 0.24), vec3(0.12, 0.08, 0.04), uDusk) * crest * (1.0 - tDeep * 0.65);

    // Fresnel sky & sunset reflection
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.8);
    vec3 skyReflectSum  = vec3(0.56, 0.85, 1.00);
    vec3 skyReflectDusk = vec3(0.98, 0.62, 0.44);
    vec3 skyReflect = mix(skyReflectSum, skyReflectDusk, uDusk);
    vec3 col = mix(waterCol, skyReflect, clamp(fresnel * 0.65 + 0.04, 0.0, 0.78));

    // Anime sparkling sun reflection path across the waves
    vec3 H = normalize(L + V);
    float specWide = pow(max(dot(N, H), 0.0), 42.0) * mix(0.35, 0.95, uDusk);
    float specGlint = pow(max(dot(N, H), 0.0), 260.0) * (1.2 + n3 * 1.4);
    vec3 sunSpecCol = mix(vec3(1.0, 0.98, 0.92), vec3(1.0, 0.78, 0.36), uDusk);
    col += sunSpecCol * (specWide + specGlint);

    // Animated multi-layered churning white breaking surf (especially rich along Qixingtan crescent & Qingshui coves!)
    float qxBoost = smoothstep(58.0, 88.0, xz.y) * (1.0 - smoothstep(145.0, 175.0, xz.y));
    float surfZone = 24.0 + qxBoost * 10.0;
    float foam = 0.0;
    if (shoreDist > -4.0 && shoreDist < surfZone) {
      float surfWave1 = sin(shoreDist * 0.68 - t * 2.15 + n1 * 4.2);
      float surfWave2 = sin(shoreDist * 1.18 - t * 2.85 + n2 * 4.8);
      float surfWave3 = sin(shoreDist * 1.85 - t * 3.40 + n3 * 5.2);
      float shoreFade = 1.0 - smoothstep(1.5, surfZone - 1.5, shoreDist);
      float innerEdge = 1.0 - smoothstep(-1.0, 4.4 + qxBoost * 2.2, shoreDist);
      float lacy = smoothstep(0.28, 0.72, n2 * 0.6 + n3 * 0.4);
      float band1 = smoothstep(0.45, 0.86, surfWave1) * shoreFade * (0.85 + qxBoost * 0.25);
      float band2 = smoothstep(0.54, 0.90, surfWave2) * shoreFade * (0.62 + qxBoost * 0.22);
      float band3 = smoothstep(0.60, 0.92, surfWave3) * shoreFade * lacy * 0.55;
      foam = max(foam, clamp(innerEdge * (0.85 + lacy * 0.25) + band1 + band2 + band3, 0.0, 1.0));
    }

    // Dynamic swirling foam rings around every Pacific Ocean Viaduct pier
    for (int i = 0; i < ${MAX_PIERS}; i++) {
      if (i >= uPierCount) break;
      float pd = length(xz - uPierPos[i]);
      if (pd < 8.5) {
        float ring = sin(pd * 2.4 - t * 3.2 + n2 * 3.0);
        float pFade = 1.0 - smoothstep(1.2, 7.8, pd);
        float tight = 1.0 - smoothstep(1.0, 2.3, pd);
        foam = max(foam, clamp(tight * 0.92 + smoothstep(0.35, 0.85, ring) * pFade * 0.65, 0.0, 1.0));
      }
    }

    // Occasional gentle offshore whitecaps when wind is strong
    float whitecap = smoothstep(0.68, 0.88, n1 * n2 * 1.65 + crest * 0.28) * smoothstep(0.65, 1.6, uWindStrength) * 0.35;
    foam = clamp(foam + whitecap, 0.0, 1.0);

    vec3 foamCol = mix(vec3(0.95, 0.99, 1.0), vec3(1.0, 0.86, 0.72), uDusk * 0.75);
    col = mix(col, foamCol, foam * 0.88);

    // Subtle transparency right on wet pebble shoreline so beach blends organically
    float alpha = clamp(smoothstep(-1.5, 2.8, shoreDist) * 0.96 + foam * 0.5, 0.15, 0.98);

    // Match scene FogExp2 seamlessly into the horizon
    float dist = length(cameraPosition - vWorldPos);
    float fogFactor = 1.0 - exp(-pow(dist * uFogDensity, 2.0));
    col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));

    gl_FragColor = vec4(col, alpha);
  }
`;

export function buildOcean(scene, pierPositions, oceanSegs = 170) {
  const paddedPiers = [];
  for (let i = 0; i < MAX_PIERS; i++) {
    paddedPiers.push(pierPositions[i] ? pierPositions[i].clone() : new THREE.Vector2(9999, 9999));
  }

  const uniforms = {
    uTime: { value: 0 },
    uWindStrength: { value: 1.0 },
    uDusk: { value: 0 },
    uSunDir: { value: new THREE.Vector3(0.58, 0.62, -0.52).normalize() },
    uFogColor: { value: new THREE.Color('#cae9fa') },
    uFogDensity: { value: 0.00095 },
    uLighthousePos: { value: new THREE.Vector2(LIGHTHOUSE_POS[0], LIGHTHOUSE_POS[2]) },
    uPierCount: { value: Math.min(pierPositions.length, MAX_PIERS) },
    uPierPos: { value: paddedPiers }
  };

  const mat = new THREE.ShaderMaterial({
    vertexShader: OCEAN_VERT,
    fragmentShader: OCEAN_FRAG,
    uniforms,
    transparent: true,
    depthWrite: true
  });

  // High-detail coastal & bridge ocean plane shifted slightly east toward the Pacific
  const geo = new THREE.PlaneGeometry(2600, 2600, oceanSegs, oceanSegs);
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(420, 0, 0);
  scene.add(mesh);

  function update(elapsed, windStrength, dusk, sunDir, fog) {
    uniforms.uTime.value = elapsed;
    uniforms.uWindStrength.value = windStrength;
    uniforms.uDusk.value = dusk;
    uniforms.uSunDir.value.copy(sunDir);
    uniforms.uFogColor.value.copy(fog.color);
    uniforms.uFogDensity.value = fog.density;
  }

  function rebuildDetail(segs) {
    const newGeo = new THREE.PlaneGeometry(2600, 2600, segs, segs);
    newGeo.rotateX(-Math.PI / 2);
    mesh.geometry.dispose();
    mesh.geometry = newGeo;
  }

  return { mesh, uniforms, update, rebuildDetail };
}
