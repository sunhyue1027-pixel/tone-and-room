// 가격 규칙
// - 정해진 사이즈: 사이즈별 가격
// - 직접 입력 사이즈: 첫 번째 기본 사이즈 가격 × max(1, 입력 부피 ÷ 기본 부피), 1,000원 단위 반올림
// 브라우저와 결제 승인 서버가 같은 파일을 써서 금액이 항상 일치합니다.
import { getProduct } from '../data/products.js';
import { MAT_NAME, getColor, isFabricOnly, isWood } from '../data/colors.js';
import { partsFor } from './parts.js';

const DIMS = ['w', 'd', 'h'];
export const DIM_LABEL = { w: '가로', d: '깊이', h: '높이' };

const same = (a, b) => a.w === b.w && a.d === b.d && a.h === b.h;
export const findPreset = (product, size) => product.sizes.find((s) => same(s, size));

export function calcPrice(product, size) {
  const preset = findPreset(product, size);
  if (preset) return preset.price;
  const b = product.sizes[0];
  const ratio = (size.w * size.d * size.h) / (b.w * b.d * b.h);
  return Math.round((b.price * Math.max(1, ratio)) / 1000) * 1000;
}

// 치수별 오류 메시지 { w: '...' } — 비어 있으면 통과
export function validateSize(product, size) {
  const errors = {};
  if (product.sizeMode === 'fixed') {
    if (!findPreset(product, { w: Number(size.w), d: Number(size.d), h: Number(size.h) })) errors.w = '정해진 사이즈 중에서 골라 주세요.';
    return errors;
  }
  for (const k of DIMS) {
    const v = Number(size[k]);
    const [min, max] = product.range[k];
    if (size[k] === '' || !Number.isFinite(v)) errors[k] = `${DIM_LABEL[k]}를 입력해 주세요.`;
    else if (!Number.isInteger(v)) errors[k] = '1cm 단위로 입력해 주세요.';
    else if (v < min || v > max) errors[k] = `${min}~${max}cm 사이로 입력해 주세요.`;
  }
  return errors;
}

// 프리미엄 원단(부클레·벨벳·가죽) 추가 금액: 고른 소재 중 가장 비싼 것 하나만 더해요
export function materialExtra(product, colors = {}) {
  const prem = product.premium || {};
  let best = { amount: 0, mat: null, label: "" };
  for (const id of Object.values(colors)) {
    const c = getColor(id);
    const add = c?.mat ? prem[c.mat] || 0 : 0;
    if (add > best.amount) best = { amount: add, mat: c.mat, label: MAT_NAME[c.mat] };
  }
  return best;
}

// 사이즈 가격 + 원단 추가 금액
export const priceOf = (product, size, colors) => calcPrice(product, size) + materialExtra(product, colors).amount;

export function itemPrice(item) {
  return priceOf(getProduct(item.productId), item.size, item.colors) * item.qty;
}

// 장바구니 항목이 실제로 주문 가능한 구성인지 검사 (서버에서도 사용)
export function validateItems(items) {
  if (!Array.isArray(items) || items.length === 0) return { ok: false, message: '주문할 가구가 없어요.' };
  for (const item of items) {
    const product = getProduct(item?.productId);
    if (!product) return { ok: false, message: '알 수 없는 가구가 있어요.' };
    if (!Number.isInteger(item.qty) || item.qty < 1 || item.qty > 10) return { ok: false, message: '수량이 올바르지 않아요.' };
    const size = item.size || {};
    if (Object.keys(validateSize(product, size)).length) return { ok: false, message: '치수가 제작 범위를 벗어났어요.' };
    const parts = partsFor(product.id, size);
    const colors = item.colors || {};
    if (Object.keys(colors).length !== parts.length || parts.some((p) => !getColor(colors[p.id]))) {
      return { ok: false, message: '컬러 구성이 올바르지 않아요.' };
    }
    // 패브릭·가죽·스트라이프는 천 부분에만, 원목·금속은 천 부분에는 쓸 수 없어요
    if (parts.some((p) => (p.fabric ? isWood(colors[p.id]) : isFabricOnly(colors[p.id])))) {
      return { ok: false, message: '고른 소재를 쓸 수 없는 부분이 있어요.' };
    }
  }
  return { ok: true };
}

export function cartTotal(items) {
  return items.reduce((sum, item) => sum + itemPrice(item), 0);
}

export const won = (n) => `${n.toLocaleString('ko-KR')}원`;
