// 가구 데이터. 단위: cm / 원. w = 가로, d = 깊이, h = 높이
// sizeMode: 'fixed' = 정해진 사이즈 2가지 중에서만, 'custom' = 기본 사이즈 2가지 + 원하는 사이즈 직접 입력
export const PRODUCTS = [
  {
    id: 'chair',
    name: '프레임 암체어',
    category: '의자',
    summary: '도톰한 원목 프레임에 쿠션을 얹은 암체어. 쿠션 원단과 프레임을 따로 골라요',
    sizeMode: 'fixed',
    sizes: [
      { label: '기본', w: 55, d: 52, h: 78, price: 180000 },
      { label: '와이드', w: 62, d: 55, h: 80, price: 210000 },
    ],
    leadTime: '3~4주',
    // 프리미엄 원단을 고르면 추가되는 금액 (쿠션 중 가장 비싼 소재 기준)
    premium: { boucle: 20000, velvet: 20000, leather: 60000 },
    main: 'stripe-green',
    wood: 'sheesham',
  },
  {
    id: 'sofa',
    name: '소프트 소파',
    category: '소파',
    summary: '몸통·쿠션·팔걸이·다리를 각각 다른 원단과 색으로 조합하는 소파',
    sizeMode: 'fixed',
    sizes: [
      { label: '2인', w: 160, d: 88, h: 80, price: 1050000 },
      { label: '3인', w: 210, d: 92, h: 80, price: 1290000 },
    ],
    leadTime: '5~6주',
    premium: { boucle: 150000, velvet: 120000, leather: 400000 },
    main: 'dustyblue',
    wood: 'oak',
  },
  {
    id: 'drawer',
    name: '모노 서랍장',
    category: '서랍장',
    summary: '서랍마다 번호를 매겨 칸마다 다른 색을 입히는 수납장',
    sizeMode: 'custom',
    sizes: [
      { label: '3단 기본', w: 80, d: 45, h: 75, price: 390000 },
      { label: '와이드 2열', w: 120, d: 45, h: 75, price: 520000 },
    ],
    range: { w: [60, 150], d: [35, 60], h: [50, 120] },
    leadTime: '4~5주',
    main: 'terracotta',
    wood: 'walnut',
  },
  {
    id: 'table',
    name: '오벌 식탁',
    category: '식탁',
    summary: '모서리를 둥글린 상판. 상판과 다리 색을 따로 정해요',
    sizeMode: 'custom',
    sizes: [
      { label: '4인', w: 120, d: 80, h: 74, price: 450000 },
      { label: '6인', w: 180, d: 90, h: 74, price: 620000 },
    ],
    range: { w: [80, 200], d: [60, 100], h: [70, 78] },
    leadTime: '4~5주',
    main: 'oatmeal',
    wood: 'walnut',
  },
];

export const CATEGORIES = PRODUCTS.map((p) => p.category);
export const getProduct = (id) => PRODUCTS.find((p) => p.id === id);
export const baseSize = (p) => ({ w: p.sizes[0].w, d: p.sizes[0].d, h: p.sizes[0].h });
export const startPrice = (p) => p.sizes[0].price;
// 미리보기 배율용 최대 치수
export const maxDims = (p) =>
  p.range ? { w: p.range.w[1], h: p.range.h[1] } : { w: Math.max(...p.sizes.map((s) => s.w)), h: Math.max(...p.sizes.map((s) => s.h)) };
