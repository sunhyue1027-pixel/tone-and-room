// 완성 사례, 후기, FAQ, 서비스 — 포트폴리오용 예시 콘텐츠입니다.
// room = 사례가 놓인 공간(rooms.js의 id)
export const WORKS = [
  { id: 1, reviewId: 3, title: '신혼집 거실의 내추럴 린넨 암체어', place: '서울 마포구 · 24평', room: 'living', productId: 'chair', size: { w: 55, d: 52, h: 78 }, color: 'linen-natural', leg: 'teak', wall: '#EAE6E1', tags: ['내추럴 린넨', '티크'] },
  { id: 2, reviewId: 1, title: '벽과 벽 사이 113cm에 맞춘 서랍장', place: '경기 성남시 · 32평', room: 'bedroom', productId: 'drawer', size: { w: 113, d: 45, h: 80 }, color: 'lightgray', leg: 'oak', wall: '#EEF1F1', tags: ['맞춤 사이즈', '라이트 그레이'] },
  { id: 3, reviewId: 4, title: '아이와 함께 앉는 낮은 오벌 식탁', place: '부산 해운대구 · 28평', room: 'dining', productId: 'table', size: { w: 120, d: 80, h: 72 }, color: 'oak', leg: 'black', wall: '#E9ECE8', tags: ['높이 72cm', '오크 상판'] },
  { id: 4, reviewId: 2, title: '거실 폭에 딱 맞춘 3인 소파', place: '서울 송파구 · 34평', room: 'living', productId: 'sofa', size: { w: 210, d: 92, h: 80 }, color: 'fabric-gray', leg: 'black', wall: '#F2F1EC', tags: ['3인', '그레이 패브릭'] },
  { id: 5, reviewId: 10, title: '좁은 복도에 들어간 슬림 서랍장', place: '인천 연수구 · 18평', room: 'bedroom', productId: 'drawer', size: { w: 70, d: 36, h: 110 }, color: 'dustyblue', leg: 'oak', wall: '#EBD3C6', tags: ['깊이 36cm', '더스티 블루'] },
  { id: 6, reviewId: 5, title: '햇살 드는 창가의 머스타드 벨벳 암체어', place: '대구 수성구 · 30평', room: 'living', productId: 'chair', size: { w: 62, d: 55, h: 80 }, color: 'velvet-mustard', leg: 'walnut', wall: '#F0E7D8', tags: ['와이드', '머스타드 벨벳'] },
  { id: 7, reviewId: 7, title: '거실 포인트가 된 더스티 핑크 소파', place: '광주 서구 · 27평', room: 'living', productId: 'sofa', size: { w: 160, d: 88, h: 80 }, color: 'rose', leg: 'sheesham', wall: '#E4E2E0', tags: ['2인', '더스티 핑크'] },
  { id: 8, reviewId: 6, title: '원목 결 그대로 살린 내추럴 서랍장', place: '경기 고양시 · 25평', room: 'bedroom', productId: 'drawer', size: { w: 80, d: 45, h: 100 }, color: 'whiteoak', leg: 'whiteoak', wall: '#F4EFE8', tags: ['4단', '화이트 오크'] },
  { id: 9, reviewId: 8, title: '6인 가족을 위한 롱 식탁', place: '대전 유성구 · 38평', room: 'dining', productId: 'table', size: { w: 180, d: 90, h: 74 }, color: 'oak', leg: 'black', wall: '#EEEDEA', tags: ['6인', '오크 상판'] },
];

// date = 작성일(지난 일이라 글자로만 표시), option = 주문한 구성
export const REVIEWS = [
  { id: 1, name: '김*은', productId: 'drawer', rating: 5, date: '2026.11.28', option: '맞춤 113×45×80 · 라이트 그레이 · 내추럴 오크', text: '벽과 벽 사이 113cm 공간에 딱 맞게 들어갔어요. 기성품으로는 절대 못 찾던 크기예요. 밝은 그레이라 벽이랑 이어져 보여서 방이 더 넓어 보여요.' },
  { id: 2, name: '이*호', productId: 'sofa', rating: 5, date: '2026.11.20', option: '3인 · 그레이 패브릭 · 블랙 스틸', text: '미리보기에서 본 그레이 색 그대로 왔어요. 거실이 훨씬 넓어 보입니다. 쿠션이 단단한 편이라 오래 앉아도 꺼지지 않아요.' },
  { id: 3, name: '박*연', productId: 'chair', rating: 4, date: '2026.11.14', option: '기본 · 내추럴 린넨 · 티크', text: '린넨 원단이 은은해서 원목 프레임이랑 잘 어울려요. 창가 한쪽에 두었더니 거실 분위기가 확 달라졌어요. 제작 기간이 4주 정도 걸려서 조금 길었지만 기다린 보람이 있어요.' },
  { id: 4, name: '최*진', productId: 'table', rating: 5, date: '2026.11.09', option: '맞춤 120×80×72 · 내추럴 오크 · 블랙 스틸', text: '식탁 높이를 72cm로 낮췄더니 아이랑 같이 앉기 편해졌어요. 상판 모서리가 둥글어서 부딪혀도 안심이에요.' },
  { id: 5, name: '정*아', productId: 'chair', rating: 5, date: '2026.10.30', option: '와이드 · 머스타드 벨벳 · 월넛', text: '창가에 두었더니 햇살 받을 때 벨벳 색이 정말 예뻐요. 원목 프레임이 묵직해서 흔들림이 없어요.' },
  { id: 6, name: '한*수', productId: 'drawer', rating: 5, date: '2026.10.22', option: '4단 · 화이트 오크 · 화이트 오크', text: '원목 결이 그대로 보이게 화이트 오크로 맞췄어요. 4단이라 수납이 넉넉하고 서랍도 부드럽게 열려요.' },
  { id: 7, name: '오*린', productId: 'sofa', rating: 4, date: '2026.10.15', option: '2인 · 더스티 핑크 · 시샴 우드', text: '핑크 색이 화면보다 살짝 더 진하게 느껴졌는데, 실물이 오히려 더 고급스러워요. 샘플칩 먼저 받아 보길 추천해요.' },
  { id: 8, name: '윤*준', productId: 'table', rating: 5, date: '2026.10.03', option: '6인 · 내추럴 오크 · 블랙 스틸', text: '원목 상판 결이 생각보다 훨씬 고급스러워요. 배송 기사님이 자리까지 옮겨 주시고 포장재도 다 가져가셨어요.' },
  { id: 9, name: '서*희', productId: 'chair', rating: 5, date: '2026.09.25', option: '기본 · 네이비 벨벳 · 내추럴 오크', text: '의자 두 개를 서로 다른 컬러로 주문했는데 식탁 주변이 확 살아났어요.' },
  { id: 10, name: '강*민', productId: 'drawer', rating: 3, date: '2026.09.18', option: '맞춤 70×36×110 · 더스티 블루 · 내추럴 오크', text: '깊이 36cm라 복도에 두어도 지나다니기 편해요. 다만 손잡이를 블랙으로 할 걸 그랬어요. 다음엔 손잡이도 꼼꼼히 골라 볼게요.' },
];

// 사례 ↔ 후기 연결
export const reviewOfWork = (w) => REVIEWS.find((r) => r.id === w.reviewId);
export const workOfReview = (r) => WORKS.find((w) => w.reviewId === r.id);

// 자주 묻는 질문 (cat = 분류)
export const FAQ = [
  { cat: '치수', q: '치수는 어떻게 재나요?', a: '가구가 놓일 자리의 가로·깊이·높이를 줄자로 재 주세요. 걸레받이나 콘센트, 문이 열리는 공간도 함께 확인하면 좋아요.' },
  { cat: '치수', q: '의자와 소파는 왜 사이즈를 고를 수 없나요?', a: '앉는 가구는 앉는 높이와 깊이가 편안함을 좌우해서, 가장 편한 두 가지 사이즈로만 만들어요. 서랍장과 식탁은 원하는 사이즈로 제작할 수 있어요.' },
  { cat: '치수', q: '주문 후 치수를 바꿀 수 있나요?', a: '결제 후 1일 안에 치수를 다시 확인하는 연락을 드려요. 제작이 시작되기 전까지는 변경할 수 있어요.' },
  { cat: '컬러', q: '화면에서 본 색과 실제 색이 같나요?', a: '모니터마다 색이 조금씩 다르게 보일 수 있어요. 원하시면 실제 컬러 샘플칩을 무료로 보내 드려요.' },
  { cat: '제작·배송', q: '제작 기간은 얼마나 걸리나요?', a: '결제 후 가구별로 3~6주가 걸려요. 상품 페이지에서 예상 제작 기간을 확인할 수 있어요.' },
  { cat: '제작·배송', q: '배송비가 있나요?', a: '전 제품 무료 배송이에요. 원하는 자리에 놓아 드리고 포장재도 수거해 가요.' },
  { cat: '교환·환불', q: '교환이나 환불이 되나요?', a: '입력한 치수로 만드는 맞춤 제작 상품이라 단순 변심으로는 교환·환불이 어려워요. 제품에 하자가 있으면 무상으로 수리하거나 교환해 드려요.' },
  { cat: '교환·환불', q: '보증 기간은 얼마인가요?', a: '제작 하자에 대해 2년 동안 무상으로 수리해 드려요.' },
];

export const SERVICES = [
  { id: 'sample', t: '무료 컬러 샘플칩', d: '화면으로 고르기 어렵다면 실제 색과 원단을 집에서 대 보세요. 최대 6가지까지 무료로 보내 드려요.', note: '신청 후 2~3일 도착' },
  { id: 'measure', t: '치수 상담', d: '어디를 재야 할지 모르겠다면 공간 사진과 대략적인 크기만 보내 주세요. 알맞은 사이즈를 함께 정해 드려요.', note: '카카오톡·전화 상담' },
  { id: 'delivery', t: '배송 · 설치', d: '제작이 끝나면 원하는 자리에 놓아 드리고, 포장재도 모두 가져가요. 전 제품 무료 배송이에요.', note: '전국 무료' },
  { id: 'warranty', t: '하자 보증 2년', d: '제작 하자가 생기면 2년 동안 무상으로 고치거나 교환해 드려요.', note: '구매일부터 2년' },
];

export const PROCESS = [
  { n: '01', t: '컬러 · 치수 확인', d: '가구를 고르고 컬러와 치수를 정해요. 샘플칩과 치수 상담으로 함께 확인할 수 있어요.' },
  { n: '02', t: '결제', d: '결제하면 1일 안에 담당자가 연락해 주문 내용을 한 번 더 확인해요.' },
  { n: '03', t: '제작', d: '공방에서 입력한 치수 그대로 한 점씩 만들어요. 3~6주가 걸려요.' },
  { n: '04', t: '배송 · 설치', d: '원하는 자리에 놓아 드리고 포장재까지 수거해요.' },
];
