// Core geographic layout, landmark coordinates, camera presets, and quality tiers.

export const LANDMARKS = [
  {
    id: 'qingshui',
    key: '1',
    name: '清水斷崖',
    en: 'Qingshui Cliff',
    subtitle: '連綿青翠岬角與灰白大理石峭壁直落雙色太平洋，附觀景大理石碑',
    railT: 0.94,
    pos: [52, 7.0, -182],
    teleport: { pos: [59.8, 14.3, -152.6], lookAt: [118, 14.8, -234] }
  },
  {
    id: 'qixingtan',
    key: '2',
    name: '七星潭',
    en: 'Qixingtan Bay',
    subtitle: '七星潭海堤巨碑、疊石塔群、月牙礫灘翻湧白浪與遠山海天',
    railT: 0.28,
    pos: [69, 1.8, 112],
    teleport: { pos: [66.8, 5.5, 141.0], lookAt: [72, 4.4, 92] }
  },
  {
    id: 'jingsi-abode',
    key: '3',
    name: '花蓮慈濟靜思精舍',
    en: 'Jing Si Abode',
    subtitle: '潔白瓦片反宇前殿、二層灰瓦主殿、圓形蓮花花圃與金黃稻田',
    railT: 0.72,
    pos: [-142, 5.4, -68],
    teleport: { pos: [-104, 13.8, -56], lookAt: [-144, 10.6, -68] }
  },
  {
    id: 'jingsi-hall',
    key: '4',
    name: '花蓮靜思堂',
    en: 'Hualien Jing Si Hall',
    subtitle: '三層下凹反宇銅瓦重簷、花崗石立面、含苞蓮花石雕與雙蓮花池',
    railT: 0.59,
    pos: [-108, 4.8, 66],
    teleport: { pos: [-60, 17.5, 84], lookAt: [-108, 13.8, 66] }
  },
  {
    id: 'tzuchi-univ',
    key: '5',
    name: '慈濟大學',
    en: 'Tzu Chi University',
    subtitle: '純白方格磁磚現代平頂大樓、校徽門楣、三支飄揚旗桿與植草磚廣場',
    railT: 0.45,
    pos: [-14, 4.2, 126],
    teleport: { pos: [3, 14.5, 168], lookAt: [-14, 10.5, 126] }
  },
  {
    id: 'ocean-bridge',
    key: '6',
    name: '太平洋海上長橋',
    en: 'Pacific Ocean Viaduct',
    subtitle: '藍皮列車馳騁湛藍海面長橋，遠眺白色海岸燈塔',
    railT: 0.06,
    pos: [137, 6.4, -84],
    teleport: { pos: [192, 20, -34], lookAt: [132, 8, -90] }
  },
  {
    id: 'coastal-station',
    key: '7',
    name: '山海臨海小站與花坡',
    en: 'Coastal Station & Blossom Slope',
    subtitle: '紅欄杆月台、海風風鈴與滿坡金針花迎向太平洋',
    railT: 0.19,
    pos: [85, 5.8, 38],
    teleport: { pos: [124, 15, 62], lookAt: [82, 6.5, 36] }
  }
];

export const LIGHTHOUSE_POS = [204, 0, -96];

export const CAMERA_PRESETS = [
  { id: 'window', name: '車廂靠窗海景', hint: '坐於藍皮車廂窗畔凝望山海' },
  { id: 'cab', name: '車頭展望', hint: '沿鐵道向前展開山海視界' },
  { id: 'low-sea', name: '低空海面追拍', hint: '貼近海浪隨列車滑翔' },
  { id: 'side-slope', name: '側拍花坡', hint: '橫向構圖收納列車與花海山景' },
  { id: 'cliff-wide', name: '斷崖遠景', hint: '遠景襯托花蓮山海壯闊尺度' },
  { id: 'aerial', name: '高空全景', hint: '俯瞰整段山海閉環與地標群' }
];

export const SPEED_OPTIONS = [0.5, 1, 1.5, 2];

export const QUALITY_TIERS = {
  high: {
    label: '高畫質',
    maxDpr: 2.0,
    shadowMapSize: 2048,
    grassCount: 14000,
    riceCount: 5200,
    flowerCount: 3600,
    oceanSegs: 170
  },
  smooth: {
    label: '流暢',
    maxDpr: 1.25,
    shadowMapSize: 1024,
    grassCount: 5500,
    riceCount: 2200,
    flowerCount: 1500,
    oceanSegs: 110
  }
};

export function detectDefaultQuality() {
  const isTouch = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;
  const lowCores = (typeof navigator !== 'undefined' && (navigator.hardwareConcurrency || 4)) <= 4;
  return isTouch || lowCores ? 'smooth' : 'high';
}

export function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}
