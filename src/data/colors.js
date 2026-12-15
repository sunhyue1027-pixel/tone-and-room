// 도장 컬러 14종
export const COLORS = [
  { id: 'warmwhite', name: '웜 화이트', hex: '#F1EBE1', tone: '뉴트럴' },
  { id: 'oatmeal', name: '오트밀', hex: '#E2D5C1', tone: '뉴트럴' },
  { id: 'sand', name: '샌드', hex: '#CDB38F', tone: '뉴트럴' },
  { id: 'charcoal', name: '차콜', hex: '#3E3C3A', tone: '뉴트럴' },
  { id: 'terracotta', name: '테라코타', hex: '#C46A4A', tone: '어스' },
  { id: 'clay', name: '클레이', hex: '#A97C63', tone: '어스' },
  { id: 'mustard', name: '머스타드', hex: '#D2A14A', tone: '어스' },
  { id: 'burgundy', name: '버건디', hex: '#7A3B40', tone: '어스' },
  { id: 'sage', name: '세이지', hex: '#A3B18A', tone: '그린' },
  { id: 'olive', name: '올리브', hex: '#6E7149', tone: '그린' },
  { id: 'forest', name: '포레스트', hex: '#3F5646', tone: '그린' },
  { id: 'dustyblue', name: '더스티 블루', hex: '#8EA3B4', tone: '블루' },
  { id: 'navy', name: '네이비', hex: '#2F3D55', tone: '블루' },
  { id: 'rose', name: '로즈', hex: '#D7A6A0', tone: '포인트' },
];

export const TONES = ['뉴트럴', '어스', '그린', '블루', '포인트'];

// 다리·손잡이·프레임에 쓸 수 있는 원목·금속 마감 (도장 컬러도 함께 고를 수 있음)
export const WOODS = [
  { id: 'oak', name: '내추럴 오크', hex: '#C9A57A', tone: '원목·금속' },
  { id: 'sheesham', name: '시샴 우드', hex: '#7A4329', tone: '원목·금속' },
  { id: 'walnut', name: '월넛', hex: '#6B4A33', tone: '원목·금속' },
  { id: 'black', name: '블랙 스틸', hex: '#26221F', tone: '원목·금속' },
];

// 천을 씌우는 부분(쿠션·소파 몸통)에만 고를 수 있는 스트라이프 원단
// hex = 대표 색(2D 그림·칩), base = 바탕 색, line = 가는 보조 줄 색
export const STRIPES = [
  { id: 'stripe-green', name: '그린 스트라이프', hex: '#4E6B3E', base: '#EEE7D8', line: '#B9A68A', tone: '스트라이프' },
  { id: 'stripe-terracotta', name: '테라코타 스트라이프', hex: '#B9603F', base: '#F1E8DA', line: '#C9B193', tone: '스트라이프' },
  { id: 'stripe-navy', name: '네이비 스트라이프', hex: '#2F3D55', base: '#ECE8E0', line: '#A9A190', tone: '스트라이프' },
  { id: 'stripe-mustard', name: '머스타드 스트라이프', hex: '#C9962F', base: '#F2EBDC', line: '#BFA984', tone: '스트라이프' },
];

// 인테리어 톤별 추천 조합 (main = 주 색, wood = 다리·손잡이)
export const COMBOS = [
  { title: '화이트톤 집', desc: '밝은 벽에 부드러운 초록으로 생기를', color: 'sage', leg: 'oak', wall: '#F6F3EE', product: 'chair' },
  { title: '우드톤 집', desc: '원목 바닥과 어울리는 따뜻한 흙빛', color: 'terracotta', leg: 'walnut', wall: '#EFE6DA', product: 'drawer' },
  { title: '모던 그레이', desc: '차분한 회색 공간에 깊이를 더하는 짙은 색', color: 'charcoal', leg: 'black', wall: '#E4E3E1', product: 'sofa' },
  { title: '빈티지 무드', desc: '오래된 듯 편안한 머스타드 포인트', color: 'mustard', leg: 'walnut', wall: '#F0E7D8', product: 'chair' },
  { title: '북유럽 스타일', desc: '푸른빛 소파와 밝은 오크의 조합', color: 'dustyblue', leg: 'oak', wall: '#F3F1EC', product: 'sofa' },
  { title: '클래식 다이닝', desc: '짙은 초록 식탁으로 묵직한 분위기', color: 'forest', leg: 'walnut', wall: '#EEE9E0', product: 'table' },
];

const ALL = [...COLORS, ...WOODS, ...STRIPES];
export const getColor = (id) => ALL.find((c) => c.id === id);
export const isStripe = (id) => STRIPES.some((c) => c.id === id);

// 칩·스와치 배경: 스트라이프는 줄무늬로
export const swatchBg = (c) =>
  c?.base ? `repeating-linear-gradient(90deg, ${c.hex} 0 6px, ${c.base} 6px 10px, ${c.line} 10px 11px, ${c.base} 11px 15px)` : c?.hex;
