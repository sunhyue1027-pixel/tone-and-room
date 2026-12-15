// 3D 재질: 도장(페인트), 원목(나무결), 금속, 패브릭(천 짜임)
// 이미지 파일 없이 캔버스로 질감을 그려 씁니다.
import * as THREE from 'three';

const cache = new Map();
const memo = (key, make) => {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key);
};

// 간단한 난수 (같은 결과가 나오도록 고정 시드)
function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}

// 나무결 텍스처 (기본 색 위에 결 무늬)
function woodTexture(hex) {
  return memo(`wood-${hex}`, () => {
    const size = 512;
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const g = c.getContext('2d');
    const [r, gr, b] = hexToRgb(hex);
    g.fillStyle = hex;
    g.fillRect(0, 0, size, size);
    const rand = rng(7);
    for (let i = 0; i < 140; i++) {
      const y = rand() * size;
      const dark = rand() > 0.5;
      const k = dark ? 0.78 + rand() * 0.12 : 1.06 + rand() * 0.08;
      g.strokeStyle = `rgba(${Math.min(255, r * k)},${Math.min(255, gr * k)},${Math.min(255, b * k)},${0.25 + rand() * 0.35})`;
      g.lineWidth = 0.6 + rand() * 2.2;
      g.beginPath();
      const amp = 2 + rand() * 6;
      const freq = 0.004 + rand() * 0.01;
      for (let x = 0; x <= size; x += 8) g.lineTo(x, y + Math.sin(x * freq + i) * amp);
      g.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 4;
    return t;
  });
}

// 천 짜임 텍스처 (회색조 → 색은 material.color로)
function fabricTexture() {
  return memo('fabric', () => {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const g = c.getContext('2d');
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, size, size);
    const rand = rng(3);
    for (let y = 0; y < size; y += 2) {
      for (let x = 0; x < size; x += 2) {
        const v = 225 + Math.floor(rand() * 30) - ((x + y) % 4 === 0 ? 14 : 0);
        g.fillStyle = `rgb(${v},${v},${v})`;
        g.fillRect(x, y, 2, 2);
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(6, 6);
    return t;
  });
}

// 스트라이프 원단 텍스처: 굵은 색 줄 + 가는 보조 줄 + 천 짜임
function stripeTexture(st) {
  return memo(`stripe-${st.id}`, () => {
    const w = 256, h = 64;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    g.fillStyle = st.base;
    g.fillRect(0, 0, w, h);
    g.fillStyle = st.hex;
    g.fillRect(0, 0, w * 0.36, h);
    g.fillStyle = st.line;
    g.fillRect(w * 0.52, 0, w * 0.03, h);
    g.fillRect(w * 0.66, 0, w * 0.03, h);
    // 천 짜임 결
    const rand = rng(11);
    for (let y = 0; y < h; y += 2) {
      for (let x = 0; x < w; x += 2) {
        g.fillStyle = `rgba(0,0,0,${rand() * 0.07})`;
        g.fillRect(x, y, 2, 2);
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(5, 2);
    t.anisotropy = 4;
    return t;
  });
}

const WOOD_IDS = new Set(['whiteoak', 'oak', 'teak', 'sheesham', 'walnut', 'ebony']);

// 부클레: 동글동글한 털실 뭉치 질감 (밝기 지도, 색은 material.color)
function boucleTexture() {
  return memo('boucle', () => {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const g = c.getContext('2d');
    g.fillStyle = '#d8d8d8';
    g.fillRect(0, 0, size, size);
    const rand = rng(21);
    for (let i = 0; i < 1400; i++) {
      const x = rand() * size, y = rand() * size, r = 2 + rand() * 4;
      const v = 200 + Math.floor(rand() * 55);
      g.fillStyle = `rgb(${v},${v},${v})`;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(4, 4);
    return t;
  });
}

// 가죽: 잔주름 결
function leatherTexture() {
  return memo('leather', () => {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const g = c.getContext('2d');
    g.fillStyle = '#f2f2f2';
    g.fillRect(0, 0, size, size);
    const rand = rng(33);
    for (let i = 0; i < 900; i++) {
      const v = 215 + Math.floor(rand() * 35);
      g.fillStyle = `rgba(${v},${v},${v},0.8)`;
      g.fillRect(rand() * size, rand() * size, 1 + rand() * 3, 1 + rand() * 2);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 3);
    return t;
  });
}

/**
 * 재질 만들기
 * @param color  { id, hex } 컬러 데이터
 * @param kind   'paint' | 'fabric' — 이 부분이 원래 어떤 소재인지
 * @param active 지금 고르는 부분이면 살짝 빛나게
 */
export function makeMaterial(color, kind, active) {
  const key = `${color.id}-${kind}-${active ? 1 : 0}`;
  return memo(key, () => {
    const emissive = new THREE.Color(active ? '#c46a4a' : '#000000');
    const emissiveIntensity = active ? 0.08 : 0;
    if (WOOD_IDS.has(color.id)) {
      return new THREE.MeshStandardMaterial({ map: woodTexture(color.hex), roughness: 0.62, metalness: 0, emissive, emissiveIntensity });
    }
    if (color.base) {
      // 스트라이프 원단
      return new THREE.MeshPhysicalMaterial({ map: stripeTexture(color), roughness: 0.9, sheen: 0.5, sheenRoughness: 0.8, sheenColor: new THREE.Color('#ffffff'), emissive, emissiveIntensity });
    }
    if (color.mat === 'boucle') {
      return new THREE.MeshPhysicalMaterial({ color: color.hex, map: boucleTexture(), bumpMap: boucleTexture(), bumpScale: 2.5, roughness: 1, sheen: 0.4, sheenRoughness: 1, sheenColor: new THREE.Color('#ffffff'), emissive, emissiveIntensity });
    }
    if (color.mat === 'velvet') {
      return new THREE.MeshPhysicalMaterial({ color: color.hex, roughness: 0.75, sheen: 1, sheenRoughness: 0.35, sheenColor: new THREE.Color(color.hex).lerp(new THREE.Color('#ffffff'), 0.55), emissive, emissiveIntensity });
    }
    if (color.mat === 'leather') {
      return new THREE.MeshPhysicalMaterial({ color: color.hex, map: leatherTexture(), roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.45, emissive, emissiveIntensity });
    }
    if (color.mat === 'linen') {
      return new THREE.MeshPhysicalMaterial({ color: color.hex, map: fabricTexture(), roughness: 0.95, sheen: 0.3, sheenRoughness: 0.9, sheenColor: new THREE.Color('#ffffff'), emissive, emissiveIntensity });
    }
    if (color.id === 'gold') {
      return new THREE.MeshStandardMaterial({ color: color.hex, roughness: 0.32, metalness: 0.95, emissive, emissiveIntensity });
    }
    if (color.id === 'black') {
      return new THREE.MeshStandardMaterial({ color: color.hex, roughness: 0.38, metalness: 0.75, emissive, emissiveIntensity });
    }
    if (kind === 'fabric') {
      return new THREE.MeshPhysicalMaterial({
        color: color.hex,
        map: fabricTexture(),
        roughness: 0.92,
        sheen: 0.6,
        sheenRoughness: 0.8,
        sheenColor: new THREE.Color(color.hex).lerp(new THREE.Color('#ffffff'), 0.35),
        emissive,
        emissiveIntensity,
      });
    }
    // 도장 마감: 반무광
    return new THREE.MeshPhysicalMaterial({ color: color.hex, roughness: 0.48, clearcoat: 0.25, clearcoatRoughness: 0.5, emissive, emissiveIntensity });
  });
}

// 서랍 번호 스티커 텍스처
export function numberTexture(n) {
  return memo(`num-${n}`, () => {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const g = c.getContext('2d');
    g.fillStyle = 'rgba(255,255,255,0.92)';
    g.beginPath();
    g.arc(size / 2, size / 2, size / 2 - 4, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#3b2f2a';
    g.font = `800 ${size * 0.58}px Pretendard, "Malgun Gothic", sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(String(n), size / 2, size / 2 + 4);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  });
}
