// 가구별로 색을 따로 고를 수 있는 부분(part). 서랍장은 서랍마다 번호(1, 2, 3…)가 붙습니다.
import { getProduct, baseSize } from '../data/products.js';
import { getColor } from '../data/colors.js';

// 서랍 배치: 높이가 높을수록 칸이 늘고, 가로 120cm 이상이면 2열
export function drawerLayout(size) {
  const rows = Math.max(2, Math.min(6, Math.round(size.h / 24)));
  const cols = size.w >= 120 ? 2 : 1;
  return { rows, cols, count: rows * cols };
}

const FIXED_PARTS = {
  // fabric = 천을 씌우는 부분 → 원목·금속은 고를 수 없어요
  chair: [
    // 등받이와 좌석 쿠션은 한 번에 같은 색으로 바뀌어요
    { id: 'cushion', name: '쿠션 (등받이·좌석)', fabric: true },
    { id: 'legs', name: '원목 프레임', wood: true },
  ],
  sofa: [
    { id: 'frame', name: '몸통', fabric: true },
    { id: 'cushion', name: '쿠션', fabric: true },
    { id: 'arm', name: '팔걸이', fabric: true },
    { id: 'legs', name: '다리', wood: true },
  ],
  table: [
    { id: 'top', name: '상판' },
    { id: 'legs', name: '다리', wood: true },
  ],
};

export function partsFor(productId, size) {
  if (productId !== 'drawer') return FIXED_PARTS[productId];
  const { count } = drawerLayout(size);
  const drawers = Array.from({ length: count }, (_, i) => ({ id: `d${i + 1}`, name: `${i + 1}번 서랍`, short: String(i + 1), drawer: true }));
  return [{ id: 'body', name: '몸체' }, ...drawers, { id: 'handle', name: '손잡이·다리', wood: true }];
}

// 기본 색 조합. main = 주 색, wood = 다리·손잡이
export function defaultColors(productId, size, main, wood) {
  const p = getProduct(productId);
  const m = main || p.main;
  const w = wood || p.wood;
  const out = {};
  for (const part of partsFor(productId, size)) out[part.id] = part.wood ? w : m;
  return out;
}

// 크기가 바뀌어 서랍 수가 달라져도 색이 비지 않게 채우고, 없는 부분은 지웁니다
export function normalizeColors(productId, size, colors = {}) {
  const parts = partsFor(productId, size);
  const base = defaultColors(productId, size);
  const out = {};
  for (const part of parts) {
    let v = colors[part.id];
    // 예전 링크(의자 등받이 back / 좌석 seat 따로)는 좌석 색, 없으면 등받이 색으로 쿠션을 맞춰요
    if (!getColor(v) && part.id === 'cushion') v = getColor(colors.seat) ? colors.seat : colors.back;
    if (!getColor(v)) {
      // 새로 생긴 서랍은 1번 서랍 색(없으면 몸체 색)을 따라갑니다
      if (part.drawer) v = getColor(colors.d1) ? colors.d1 : getColor(colors.body) ? colors.body : base[part.id];
      else v = base[part.id];
    }
    out[part.id] = v;
  }
  return out;
}

// URL용: back.sage_seat.warmwhite_legs.oak (예전 원단 id에 - 가 있어서 구분자는 _)
export const encodeColors = (colors) => Object.entries(colors).map(([k, v]) => `${k}.${v}`).join('_');
export function decodeColors(str) {
  const out = {};
  if (!str) return out;
  // 예전 링크(- 구분)도 읽을 수 있게
  for (const pair of str.split(str.includes('_') ? '_' : '-')) {
    const [k, v] = pair.split('.');
    if (k && v) out[k] = v;
  }
  return out;
}

// 화면 표시용 색 이름 요약: 등받이 세이지 · 좌석 세이지 · 다리 오크
export function colorSummary(productId, size, colors) {
  return partsFor(productId, size)
    .map((p) => `${p.drawer ? p.short + '번' : p.name} ${getColor(colors[p.id])?.name ?? ''}`)
    .join(' · ');
}

// 구성 페이지 링크
export function configLink(productId, size, colors) {
  const q = new URLSearchParams({ w: size.w, d: size.d, h: size.h, c: encodeColors(colors) });
  return `/shop/${productId}?${q}`;
}

// 이전 데이터(주 색 + 다리 색)를 부분별 색으로 바꿀 때
export const hexColors = (colors) => Object.fromEntries(Object.entries(colors).map(([k, v]) => [k, getColor(v)?.hex]));

// 추천 조합(COMBOS) 하나를 공간 가구와 같은 형태로
export const comboLook = (c) => ({ productId: c.product, size: baseSize(getProduct(c.product)), color: c.color, leg: c.leg });
