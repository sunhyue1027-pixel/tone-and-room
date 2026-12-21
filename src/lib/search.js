// 헤더 검색: 가구 이름·종류·설명뿐 아니라 컬러·소재 이름으로도 찾아요.
// 예) '소파' → 소파 / '머스타드' → 모든 가구를 머스타드로 / '오크 의자' → 의자를 오크로 / '초록' → 세이지·올리브·딥 그린
import { COLORS, WOODS } from '../data/colors.js';

const ALL_COLORS = [...COLORS, ...WOODS];
const norm = (s) => String(s).toLowerCase().replace(/[\s·]/g, '');

// 사람들이 흔히 쓰는 말 → 컬러 이름·톤에 들어 있는 말
const ALIASES = {
  흰색: '화이트', 하얀: '화이트', 흰: '화이트', 화이트: '화이트',
  검정: '블랙', 검은: '블랙', 검정색: '블랙',
  회색: '그레이', 그레이: '그레이',
  베이지: '베이지', 갈색: '브라운', 밤색: '브라운',
  초록: '그린', 녹색: '그린', 연두: '세이지',
  파랑: '블루', 파란: '블루', 하늘: '더스티블루', 남색: '네이비',
  노랑: '머스타드', 노란: '머스타드', 겨자: '머스타드',
  분홍: '핑크', 핑크: '핑크', 빨강: '버건디', 와인: '버건디', 주황: '테라코타',
  나무: '원목', 우드: '원목', 원목: '원목', 메탈: '금속', 철제: '스틸', 금색: '골드',
};

export function matchColors(word) {
  const w = norm(word);
  if (w.length < 2) return [];
  const key = ALIASES[w] ? norm(ALIASES[w]) : w;
  if (key === '원목') return WOODS.filter((c) => !c.metal);
  if (key === '금속') return WOODS.filter((c) => c.metal);
  // 톤 이름이 곧 색 계열인 말은 그 톤 전체 (그린 → 세이지 · 올리브 · 딥 그린)
  const TONE_WORDS = { 그린: '그린', 블루: '블루', 웜: '웜 컬러', 웜컬러: '웜 컬러' };
  if (TONE_WORDS[key]) return COLORS.filter((c) => c.tone === TONE_WORDS[key]);
  // 그 밖에는 색 이름으로 먼저, 없으면 톤으로
  const byName = ALL_COLORS.filter((c) => [c.name, c.id].some((t) => norm(t).includes(key)));
  return byName.length ? byName : ALL_COLORS.filter((c) => norm(c.tone).includes(key));
}

const matchProduct = (p, word) => [p.name, p.category, p.summary].some((t) => norm(t).includes(norm(word)));

export function searchCatalog(q, products) {
  const query = q.trim();
  if (!query) return { products, colors: [] };

  // 1) 검색어 전체가 컬러 이름이면 모든 가구를 그 색으로 (예: '딥 그린', '원목') — 모든 가구가 모든 색으로 만들어지니까요
  const wholeColors = matchColors(query);
  if (wholeColors.length) return { products, colors: wholeColors };
  // 2) 검색어 전체가 가구에 맞으면 그대로 (예: '소프트 소파')
  const whole = products.filter((p) => matchProduct(p, query));
  if (whole.length) return { products: whole, colors: [] };

  // 3) 낱말별로: 컬러 낱말은 색으로, 나머지는 가구로 (예: '머스타드 의자', '머스타드 오크')
  const colors = [];
  const rest = [];
  for (const word of query.split(/\s+/)) {
    const m = matchColors(word);
    if (m.length && !products.some((p) => matchProduct(p, word))) m.forEach((c) => !colors.includes(c) && colors.push(c));
    else rest.push(word);
  }
  const list = rest.length ? products.filter((p) => rest.every((w) => matchProduct(p, w))) : colors.length ? products : [];
  return { products: list, colors };
}
