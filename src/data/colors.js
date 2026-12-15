// 실제 가구 매장에서 많이 쓰는 컬러·소재
// 1) 도장·무지 컬러: 서랍장 몸체·상판 같은 칠하는 부분, 그리고 천 부분의 무지 원단 색으로도 씁니다
export const COLORS = [
  { id: 'purewhite', name: '퓨어 화이트', hex: '#F3F2EE', tone: '화이트·그레이' },
  { id: 'warmwhite', name: '아이보리', hex: '#EFE8DA', tone: '화이트·그레이' },
  { id: 'lightgray', name: '라이트 그레이', hex: '#CDCBC6', tone: '화이트·그레이' },
  { id: 'greige', name: '그레이지', hex: '#B8AE9F', tone: '화이트·그레이' },
  { id: 'charcoal', name: '차콜', hex: '#3E3C3A', tone: '화이트·그레이' },
  { id: 'matteblack', name: '무광 블랙', hex: '#2A2928', tone: '화이트·그레이' },
  { id: 'oatmeal', name: '오트밀', hex: '#E2D5C1', tone: '베이지·브라운' },
  { id: 'sand', name: '샌드 베이지', hex: '#CDB38F', tone: '베이지·브라운' },
  { id: 'clay', name: '클레이', hex: '#A97C63', tone: '베이지·브라운' },
  { id: 'mocha', name: '모카 브라운', hex: '#7E6250', tone: '베이지·브라운' },
  { id: 'terracotta', name: '테라코타', hex: '#C46A4A', tone: '웜 컬러' },
  { id: 'mustard', name: '머스타드', hex: '#D2A14A', tone: '웜 컬러' },
  { id: 'burgundy', name: '버건디', hex: '#7A3B40', tone: '웜 컬러' },
  { id: 'rose', name: '더스티 핑크', hex: '#D7A6A0', tone: '웜 컬러' },
  { id: 'sage', name: '세이지', hex: '#A3B18A', tone: '그린' },
  { id: 'olive', name: '올리브', hex: '#6E7149', tone: '그린' },
  { id: 'forest', name: '딥 그린', hex: '#3F5646', tone: '그린' },
  { id: 'dustyblue', name: '더스티 블루', hex: '#8EA3B4', tone: '블루' },
  { id: 'navy', name: '네이비', hex: '#2F3D55', tone: '블루' },
];

export const TONES = ['화이트·그레이', '베이지·브라운', '웜 컬러', '그린', '블루'];

// 2) 원목·금속: 다리·프레임·손잡이, 그리고 서랍장 몸체·식탁 상판에도 쓸 수 있어요
export const WOODS = [
  { id: 'whiteoak', name: '화이트 오크', hex: '#DCC7A4', tone: '원목·금속' },
  { id: 'oak', name: '내추럴 오크', hex: '#C9A57A', tone: '원목·금속' },
  { id: 'teak', name: '티크', hex: '#9C6B3F', tone: '원목·금속' },
  { id: 'sheesham', name: '시샴 우드', hex: '#7A4329', tone: '원목·금속' },
  { id: 'walnut', name: '월넛', hex: '#6B4A33', tone: '원목·금속' },
  { id: 'ebony', name: '다크 에보니', hex: '#2F2520', tone: '원목·금속' },
  { id: 'black', name: '블랙 스틸', hex: '#26221F', tone: '원목·금속', metal: true },
  { id: 'gold', name: '브러시드 골드', hex: '#B89458', tone: '원목·금속', metal: true },
];

// 3) 패브릭·가죽: 천을 씌우는 부분(쿠션·소파)에만. mat = 질감 종류
export const FABRICS = [
  { id: 'boucle-ivory', name: '아이보리 부클레', hex: '#ECE5D6', mat: 'boucle', tone: '패브릭·가죽' },
  { id: 'boucle-oat', name: '오트밀 부클레', hex: '#D5C7B0', mat: 'boucle', tone: '패브릭·가죽' },
  { id: 'linen-natural', name: '내추럴 린넨', hex: '#CFC2AC', mat: 'linen', tone: '패브릭·가죽' },
  { id: 'fabric-gray', name: '그레이 패브릭', hex: '#9C9A95', mat: 'fabric', tone: '패브릭·가죽' },
  { id: 'fabric-charcoal', name: '차콜 패브릭', hex: '#4A4846', mat: 'fabric', tone: '패브릭·가죽' },
  { id: 'velvet-green', name: '그린 벨벳', hex: '#3E5A45', mat: 'velvet', tone: '패브릭·가죽' },
  { id: 'velvet-navy', name: '네이비 벨벳', hex: '#2B3955', mat: 'velvet', tone: '패브릭·가죽' },
  { id: 'velvet-mustard', name: '머스타드 벨벳', hex: '#BE8A2E', mat: 'velvet', tone: '패브릭·가죽' },
  { id: 'leather-cognac', name: '코냑 가죽', hex: '#9A5A2E', mat: 'leather', tone: '패브릭·가죽' },
  { id: 'leather-brown', name: '다크 브라운 가죽', hex: '#4D3326', mat: 'leather', tone: '패브릭·가죽' },
  { id: 'leather-black', name: '블랙 가죽', hex: '#262321', mat: 'leather', tone: '패브릭·가죽' },
];

// 4) 스트라이프 원단 (천 부분 전용). hex = 대표 색, base = 바탕 색, line = 가는 보조 줄 색
export const STRIPES = [
  { id: 'stripe-green', name: '그린 스트라이프', hex: '#4E6B3E', base: '#EEE7D8', line: '#B9A68A', tone: '스트라이프' },
  { id: 'stripe-terracotta', name: '테라코타 스트라이프', hex: '#B9603F', base: '#F1E8DA', line: '#C9B193', tone: '스트라이프' },
  { id: 'stripe-navy', name: '네이비 스트라이프', hex: '#2F3D55', base: '#ECE8E0', line: '#A9A190', tone: '스트라이프' },
  { id: 'stripe-mustard', name: '머스타드 스트라이프', hex: '#C9962F', base: '#F2EBDC', line: '#BFA984', tone: '스트라이프' },
];

// 질감별 추가 금액 이름
export const MAT_NAME = { boucle: '부클레', velvet: '벨벳', leather: '가죽', linen: '린넨', fabric: '패브릭' };

// 인테리어 톤별 추천 조합 (main = 주 색, wood = 다리·손잡이)
export const COMBOS = [
  { title: '화이트톤 집', desc: '밝은 벽에 부드러운 초록으로 생기를', color: 'sage', leg: 'whiteoak', wall: '#F6F3EE', product: 'chair', photo: 'combo-white' },
  { title: '우드톤 집', desc: '원목 바닥과 어울리는 따뜻한 흙빛', color: 'terracotta', leg: 'walnut', wall: '#EFE6DA', product: 'drawer', photo: 'combo-wood' },
  { title: '모던 그레이', desc: '차분한 회색 공간에 깊이를 더하는 짙은 색', color: 'fabric-charcoal', leg: 'black', wall: '#E4E3E1', product: 'sofa', photo: 'combo-grey' },
  { title: '빈티지 무드', desc: '코냑 가죽과 티크가 만드는 따뜻한 분위기', color: 'leather-cognac', leg: 'teak', wall: '#F0E7D8', product: 'chair', photo: 'combo-vintage' },
  { title: '호텔 라운지', desc: '아이보리 부클레와 브러시드 골드 다리', color: 'boucle-ivory', leg: 'gold', wall: '#F3F1EC', product: 'sofa', photo: 'combo-lounge' },
  { title: '클래식 다이닝', desc: '짙은 초록 식탁으로 묵직한 분위기', color: 'forest', leg: 'walnut', wall: '#EEE9E0', product: 'table', photo: 'combo-dining' },
];

const ALL = [...COLORS, ...WOODS, ...FABRICS, ...STRIPES];
export const getColor = (id) => ALL.find((c) => c.id === id);
export const isStripe = (id) => STRIPES.some((c) => c.id === id);
export const isWood = (id) => WOODS.some((c) => c.id === id);
// 천 부분에만 쓸 수 있는 소재 (패브릭·가죽·스트라이프)
export const isFabricOnly = (id) => FABRICS.some((c) => c.id === id) || isStripe(id);

// 칩·스와치 배경: 소재마다 질감이 느껴지게
export function swatchBg(c) {
  if (!c) return undefined;
  if (c.base) return `repeating-linear-gradient(90deg, ${c.hex} 0 6px, ${c.base} 6px 10px, ${c.line} 10px 11px, ${c.base} 11px 15px)`;
  if (c.mat === 'boucle') return `radial-gradient(circle at 30% 30%, rgba(255,255,255,0.55) 0 2px, transparent 2.5px) 0 0 / 7px 7px, radial-gradient(circle at 70% 70%, rgba(0,0,0,0.12) 0 2px, transparent 2.5px) 0 0 / 7px 7px, ${c.hex}`;
  if (c.mat === 'velvet') return `linear-gradient(135deg, rgba(255,255,255,0.28), transparent 45%, rgba(0,0,0,0.25)), ${c.hex}`;
  if (c.mat === 'leather') return `radial-gradient(ellipse at 30% 25%, rgba(255,255,255,0.35), transparent 55%), ${c.hex}`;
  if (c.mat === 'linen') return `repeating-linear-gradient(0deg, rgba(0,0,0,0.06) 0 1px, transparent 1px 3px), repeating-linear-gradient(90deg, rgba(255,255,255,0.15) 0 1px, transparent 1px 3px), ${c.hex}`;
  if (c.metal) return `linear-gradient(135deg, rgba(255,255,255,0.45), transparent 40%, rgba(0,0,0,0.3)), ${c.hex}`;
  if (WOODS.includes(c)) return `repeating-linear-gradient(100deg, rgba(0,0,0,0.08) 0 2px, transparent 2px 6px, rgba(255,255,255,0.08) 6px 7px, transparent 7px 11px), ${c.hex}`;
  return c.hex;
}
