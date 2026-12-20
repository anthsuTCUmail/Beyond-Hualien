/**
 * Hualien Papercraft Palette, Dual-Time Moods, Landmarks & Camera Presets
 *
 * Paper Spec Summary:
 * - Stock: Warm-neutral cotton-rag cardstock (#f5efe4) so white architecture & Pacific turquoise stay crisp
 * - Ink: Deep warm espresso (#3d2c20), never pure black; cream highlights (#f8f2e4), never pure white
 * - Shadows: World-coloured soft leaks (warm coastal amber-umber by day, warm violet-indigo at dusk)
 * - Grade: greenDesat = 0.08 so Hualien's Pacific turquoise stays vivid under ACES
 */

export const PAPER_STOCK = '#f5efe4';

export const PALETTE = {
  // Ground & Coast (authored ~0.18-0.22 brighter & muted so standing cards carry the colour)
  meadowLight: '#dce2ce',
  meadowDark: '#c5d0b8',
  meadowWarm: '#e4dec4',
  riceGold: '#dfc87c',
  riceGreen: '#b8c796',
  soilBed: '#b8a588',
  pebbleLight: '#d5d6d0',
  pebbleMid: '#b5b8b2',
  pebbleDark: '#878b86',
  plazaStone: '#d6d2c6',
  plazaBrick: '#c2beb2',
  grassBrick: '#aeb69d',

  // Pacific Ocean (authored slightly bluer so warm grade lands on Hualien turquoise -> cobalt)
  seaFoam: '#eef3ef',
  seaShallow: '#68bac6',
  seaMid: '#4597b6',
  seaDeep: '#2e6c98',
  seaAbyss: '#23557e',

  // Architectural & Landmark Cardstock
  graniteLight: '#c8cac4',
  graniteMid: '#aeb2ac',
  graniteDark: '#8c908a',
  copperRoof: '#6e6452',
  copperDark: '#4f483b',
  verdigris: '#5c8277',
  copperSwastika: '#944a32',
  goldLeaf: '#d8a648',

  abodeWhiteRoof: '#eceae2',
  abodeWall: '#b8b6ac',
  abodeGrayTile: '#8d918c',
  abodeRedRail: '#94432a',

  univWhite: '#eceae0',
  univTileLine: '#cfcbb8',
  univSilverEmblem: '#8c9092',
  univDarkWindow: '#46525a',

  // Cliff & Foliage
  cliffForestDark: '#3f6246',
  cliffForestMid: '#567a54',
  cliffForestLight: '#769568',
  marbleLight: '#d6d7d2',
  marbleMid: '#a7aba6',
  marbleDark: '#6c7270',

  foliageDeep: '#3b6142',
  foliageMid: '#547d50',
  foliageBright: '#789b5f',
  lotusHedge: '#4c7946',
  daylilyGold: '#e39434',
  daylilyAmber: '#cf6d28',
  lotusPink: '#d98a88',

  // Vintage Blue Train & Railway
  trainBlue: '#2c6094',
  trainBlueDark: '#204973',
  trainCream: '#f2e8d4',
  trainRoof: '#7a8082',
  trainWheel: '#463c34',
  woodDeck: '#b58d60',
  woodPier: '#9a754c',
  ballast: '#c9c2b2',
  railInk: '#5c4d42',

  // Universal Paper Roles
  ink: '#3d2c20',
  cream: '#f8f2e4',
  kraft: '#e4cfa8',
  glowWarm: '#ffc868',
  glowDim: '#9e8054',
};

/**
 * Dual time-of-day moods (toggled by T key).
 * Colours are interpolated in linear space by main.js so transitions feel silky and organic.
 */
export const MOODS = {
  day: {
    name: '盛夏暖陽',
    key: '#ffe5c6',
    ki: 2.95,
    dir: [-0.76, 0.94, 0.54],
    fill: '#eae3d6',
    fi: 0.86,
    sky: '#f8f5ec',
    skyG: '#9ea897',
    si: 0.44,
    leak: '#7c6244',
    wrap: 0.30,
    trans: 0.28,
    transTint: '#ffc07e',
    glow: 0.28,
    lamp: 0.0,
    bg: '#4b8da6',
    post: {
      exposure: 0.84,
      tint: [1.02, 0.995, 0.985],
      saturation: 1.0,
      contrast: 1.14,
      greenDesat: 0.08,
      shadowTint: '#36261a',
      shadowLift: 0.028,
      aoTint: '#4f3a26',
      haze: '#c8d6d3',
      hazeStart: 62,
      hazeEnd: 165,
      hazeAmount: 0.24,
      vignette: 0.035,
      vignetteColor: '#2c1e14',
    },
  },
  dusk: {
    name: '太平洋黃昏',
    key: '#ffab6e',
    ki: 3.15,
    dir: [-0.90, 0.42, 0.44],
    fill: '#7566ae',
    fi: 1.25,
    sky: '#d9988c',
    skyG: '#544374',
    si: 0.92,
    leak: '#513c7a',
    wrap: 0.35,
    trans: 0.22,
    transTint: '#ff9c64',
    glow: 1.55,
    lamp: 6.2,
    bg: '#4a436e',
    post: {
      exposure: 0.98,
      tint: [1.04, 0.97, 0.99],
      saturation: 0.98,
      contrast: 1.15,
      greenDesat: 0.06,
      shadowTint: '#241c4c',
      shadowLift: 0.036,
      aoTint: '#362458',
      haze: '#c28686',
      hazeStart: 50,
      hazeEnd: 145,
      hazeAmount: 0.36,
      vignette: 0.11,
      vignetteColor: '#1b1433',
    },
  },
};

export const DOF_LEVELS = [
  { id: 'strong', label: '強', focusBand: 0.23, ramp: 0.25, maxBlur: 20, nearGain: 1.65, farGain: 1.15, depthWeight: 0.78 },
  { id: 'soft',   label: '柔', focusBand: 0.35, ramp: 0.34, maxBlur: 11, nearGain: 1.38, farGain: 0.92, depthWeight: 0.80 },
  { id: 'off',    label: '關', focusBand: 2.0,  ramp: 1.0,  maxBlur: 0,  nearGain: 1.0,  farGain: 1.0,  depthWeight: 0.80 },
];

export const QUALITY_LEVELS = {
  high:   { label: '高畫質', dprMax: 2.0,  ao: 1.15, chroma: 0.55, sharpen: 0.30, grain: 0.011 },
  smooth: { label: '流暢',   dprMax: 1.25, ao: 0.0,  chroma: 0.0,  sharpen: 0.15, grain: 0.008 },
};

/**
 * 7 Named Landmark & Scenic Teleport Spots (keys 1-7).
 * Each includes an ideal macro tilt-shift viewing pose (target, azim deg, pitch deg, dist, fov).
 */
export const SPOTS = [
  {
    key: '1',
    id: 'qingshui-cliff',
    name: '清水斷崖',
    subtitle: '太魯閣國家公園 · 嵌套紙山岬與海灣隧道',
    pos: [14, 3.0, -38],
    view: { target: [14, 3.2, -38], azim: 22, pitch: 41, dist: 48, fov: 28 },
  },
  {
    key: '2',
    id: 'qixingtan',
    name: '七星潭',
    subtitle: '月牙礫石灘 · 疊石塔、海堤巨碑與摺紙燈塔',
    pos: [15, 1.8, 5],
    view: { target: [15, 1.8, 5], azim: 18, pitch: 44, dist: 42, fov: 28 },
  },
  {
    key: '3',
    id: 'jingsi-abode',
    name: '靜思精舍',
    subtitle: '潔白反宇前殿 · 蓮花綠籬與金黃稻田',
    pos: [-22, 2.5, -15],
    view: { target: [-22, 2.5, -14], azim: 18, pitch: 44, dist: 40, fov: 27 },
  },
  {
    key: '4',
    id: 'jingsi-hall',
    name: '花蓮靜思堂',
    subtitle: '三層反宇銅瓦重簷 · 含苞蓮花坡道與雙蓮池',
    pos: [-17, 3.8, 10],
    view: { target: [-16, 3.5, 11], azim: 20, pitch: 44, dist: 44, fov: 27 },
  },
  {
    key: '5',
    id: 'tzuchi-univ',
    name: '慈濟大學',
    subtitle: '白磚和敬樓 · 浮雕銀灰蓮花校徽與三支紙旗',
    pos: [-60, 3.2, 20],
    view: { target: [-59, 3.2, 21], azim: 24, pitch: 43, dist: 46, fov: 27 },
  },
  {
    key: '6',
    id: 'sea-bridge',
    name: '海上長橋',
    subtitle: '藍皮紙電車橫跨太平洋疊浪木棧橋',
    pos: [43, 2.8, 0],
    view: { target: [41, 2.6, 0], azim: -24, pitch: 44, dist: 52, fov: 28 },
  },
  {
    key: '7',
    id: 'flower-slope',
    name: '山海小站花坡',
    subtitle: '金針花海順風傾倒 · 紙藝木造小站',
    pos: [8, 1.8, 37],
    view: { target: [8, 1.8, 37], azim: 12, pitch: 45, dist: 38, fov: 27 },
  },
];

/**
 * 6 Macro / Tilt-Shift Camera Presets (cycled via [ / ] or HUD selector).
 */
export const CAMERA_PRESETS = [
  { id: 'tilt-chase',    name: '移軸微縮追拍',   desc: '長焦俯瞰藍皮紙電車，中央清晰前後柔焦' },
  { id: 'bridge-low',    name: '海面紙橋低空',   desc: '近距斜俯看藍皮電車掠過太平洋紙橋與燈塔' },
  { id: 'cliff-macro',   name: '斷崖微縮俯瞰',   desc: '微距凝視清水斷崖嵌套紙山與土耳其藍海灣' },
  { id: 'flower-side',   name: '花坡紙藝側拍',   desc: '貼近山海小站花坡，看金針花草片順風傾倒' },
  { id: 'cabin-window',  name: '車廂窗景',       desc: '隨藍皮電車車窗望向花蓮山海與五大地標' },
  { id: 'popup-panoram', name: '立體書全景鳥瞰', desc: '高空移軸全景，一覽整座花蓮紙雕立體書' },
];
