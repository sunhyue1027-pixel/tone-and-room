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

// (패브릭·가죽 원단 옵션은 없앴어요. 쿠션·소파 같은 천 부분은 위 도장·무지 컬러로 골라요)

// 인테리어 톤별 추천 조합 (main = 주 색, wood = 다리·손잡이)
export const COMBOS = [
  { title: '화이트톤 집', desc: '밝은 벽에 부드러운 초록으로 생기를', color: 'sage', leg: 'whiteoak', wall: '#F6F3EE', product: 'chair', photo: 'combo-white' },
  { title: '우드톤 집', desc: '원목 바닥과 어울리는 따뜻한 흙빛', color: 'terracotta', leg: 'walnut', wall: '#EFE6DA', product: 'drawer', photo: 'combo-wood' },
  { title: '모던 그레이', desc: '차분한 회색 공간에 깊이를 더하는 짙은 색', color: 'charcoal', leg: 'black', wall: '#E4E3E1', product: 'sofa', photo: 'combo-grey' },
  { title: '빈티지 무드', desc: '클레이 브라운과 티크가 만드는 따뜻한 분위기', color: 'clay', leg: 'teak', wall: '#F0E7D8', product: 'chair', photo: 'combo-vintage' },
  { title: '호텔 라운지', desc: '아이보리와 브러시드 골드 다리', color: 'warmwhite', leg: 'gold', wall: '#F3F1EC', product: 'sofa', photo: 'combo-lounge' },
  { title: '클래식 다이닝', desc: '짙은 초록 식탁으로 묵직한 분위기', color: 'forest', leg: 'walnut', wall: '#EEE9E0', product: 'table', photo: 'combo-dining' },
];

const ALL = [...COLORS, ...WOODS];
export const getColor = (id) => ALL.find((c) => c.id === id);
export const isWood = (id) => WOODS.some((c) => c.id === id);

// 칩·스와치 배경: 원목은 나뭇결, 금속은 광택이 느껴지게
export function swatchBg(c) {
  if (!c) return undefined;
  if (c.metal) return `linear-gradient(135deg, rgba(255,255,255,0.45), transparent 40%, rgba(0,0,0,0.3)), ${c.hex}`;
  if (WOODS.includes(c)) return `repeating-linear-gradient(100deg, rgba(0,0,0,0.08) 0 2px, transparent 2px 6px, rgba(255,255,255,0.08) 6px 7px, transparent 7px 11px), ${c.hex}`;
  return c.hex;
}
