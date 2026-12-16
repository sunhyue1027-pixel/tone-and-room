// 완성 사례, 후기, FAQ, 서비스 — 포트폴리오용 예시 콘텐츠입니다.
// room = 사례가 놓인 공간(rooms.js의 id)
export const WORKS = [
  { id: 1, reviewId: 3, title: '신혼집 거실의 스트라이프 암체어', place: '서울 마포구 · 24평', room: 'living', productId: 'chair', size: { w: 55, d: 52, h: 78 }, color: 'stripe-green', leg: 'sheesham', wall: '#F6F3EE', tags: ['스트라이프', '시샴 우드'] },
  { id: 2, reviewId: 1, title: '벽과 벽 사이 113cm에 맞춘 서랍장', place: '경기 성남시 · 32평', room: 'bedroom', productId: 'drawer', size: { w: 113, d: 45, h: 80 }, color: 'terracotta', leg: 'walnut', wall: '#EFE6DA', colors: { d2: 'warmwhite', d3: 'terracotta' }, tags: ['맞춤 사이즈', '두 가지 색'] },
  { id: 3, reviewId: 4, title: '아이와 함께 앉는 낮은 오벌 식탁', place: '부산 해운대구 · 28평', room: 'dining', productId: 'table', size: { w: 120, d: 80, h: 72 }, color: 'oatmeal', leg: 'oak', wall: '#F3EFE8', tags: ['높이 72cm', '오크 다리'] },
  { id: 4, reviewId: 2, title: '거실 폭에 딱 맞춘 3인 소파', place: '서울 송파구 · 34평', room: 'living', productId: 'sofa', size: { w: 210, d: 92, h: 80 }, color: 'dustyblue', leg: 'black', wall: '#F2F1EC', tags: ['3인', '블랙 스틸'] },
  { id: 5, reviewId: 10, title: '좁은 복도에 들어간 슬림 서랍장', place: '인천 연수구 · 18평', room: 'bedroom', productId: 'drawer', size: { w: 70, d: 36, h: 110 }, color: 'forest', leg: 'oak', wall: '#EEE9E0', tags: ['깊이 36cm', '맞춤 사이즈'] },
  { id: 6, reviewId: 5, title: '카페 같은 머스타드 다이닝 체어', place: '대구 수성구 · 30평', room: 'dining', productId: 'chair', size: { w: 62, d: 55, h: 80 }, color: 'mustard', leg: 'walnut', wall: '#F0E7D8', tags: ['와이드', '포인트 컬러'] },
  { id: 7, reviewId: 7, title: '거실 포인트가 된 테라코타 스트라이프 소파', place: '광주 서구 · 27평', room: 'living', productId: 'sofa', size: { w: 160, d: 88, h: 80 }, color: 'stripe-terracotta', leg: 'sheesham', wall: '#F0E6D9', tags: ['2인', '스트라이프'] },
  { id: 8, reviewId: 6, title: '아이 방 알록달록 번호 서랍장', place: '경기 고양시 · 25평', room: 'bedroom', productId: 'drawer', size: { w: 80, d: 45, h: 100 }, color: 'warmwhite', leg: 'oak', wall: '#F4EFE8', colors: { d1: 'rose', d2: 'mustard', d3: 'sage', d4: 'dustyblue' }, tags: ['번호별 컬러', '4단'] },
  { id: 9, reviewId: 8, title: '6인 가족을 위한 롱 식탁', place: '대전 유성구 · 38평', room: 'dining', productId: 'table', size: { w: 180, d: 90, h: 74 }, color: 'forest', leg: 'walnut', wall: '#EEE9E0', tags: ['6인', '월넛 다리'] },
  { id: 10, reviewId: 9, title: '서로 다른 스트라이프로 맞춘 식탁 의자', place: '서울 성동구 · 22평', room: 'dining', productId: 'chair', size: { w: 55, d: 52, h: 78 }, color: 'stripe-navy', leg: 'oak', wall: '#F2EEE7', tags: ['스트라이프', '오크 프레임'] },
];

// date = 작성일(지난 일이라 글자로만 표시), option = 주문한 구성
export const REVIEWS = [
  { id: 1, name: '김*은', productId: 'drawer', rating: 5, date: '2026.11.28', option: '맞춤 113×45×80 · 테라코타·아이보리 · 월넛', text: '벽과 벽 사이 113cm 공간에 딱 맞게 들어갔어요. 기성품으로는 절대 못 찾던 크기예요. 서랍 번호마다 색을 다르게 하려다 결국 두 가지 색만 번갈아 넣었는데 그게 더 예뻐요.' },
  { id: 2, name: '이*호', productId: 'sofa', rating: 5, date: '2026.11.20', option: '3인 · 더스티 블루 · 블랙 스틸', text: '미리보기에서 본 더스티 블루 그대로 왔어요. 거실이 훨씬 넓어 보입니다. 쿠션이 단단한 편이라 오래 앉아도 꺼지지 않아요.' },
  { id: 3, name: '박*연', productId: 'chair', rating: 4, date: '2026.11.14', option: '기본 · 그린 스트라이프 · 시샴 우드', text: '스트라이프 원단이 정말 예뻐요. 창가 한쪽에 두었더니 거실 분위기가 확 달라졌어요. 제작 기간이 4주 정도 걸려서 조금 길었지만 기다린 보람이 있어요.' },
  { id: 4, name: '최*진', productId: 'table', rating: 5, date: '2026.11.09', option: '맞춤 120×80×72 · 오트밀 · 내추럴 오크', text: '식탁 높이를 72cm로 낮췄더니 아이랑 같이 앉기 편해졌어요. 상판 모서리가 둥글어서 부딪혀도 안심이에요.' },
  { id: 5, name: '정*아', productId: 'chair', rating: 5, date: '2026.10.30', option: '와이드 · 머스타드 · 월넛', text: '식탁 의자만 바꿨는데 집이 카페 같아졌어요. 원목 프레임이 묵직해서 흔들림이 없어요.' },
  { id: 6, name: '한*수', productId: 'drawer', rating: 5, date: '2026.10.22', option: '4단 · 1~4번 다른 색 · 내추럴 오크', text: '아이 방에 놓으려고 서랍마다 색을 다르게 했어요. 번호로 고르니까 헷갈리지 않고 주문할 수 있었고, 아이가 색깔별로 스스로 정리해요.' },
  { id: 7, name: '오*린', productId: 'sofa', rating: 4, date: '2026.10.15', option: '2인 · 테라코타 스트라이프 · 시샴 우드', text: '스트라이프가 화면보다 살짝 더 진하게 느껴졌는데, 실물이 오히려 더 고급스러워요. 샘플칩 먼저 받아 보길 추천해요.' },
  { id: 8, name: '윤*준', productId: 'table', rating: 5, date: '2026.10.03', option: '6인 · 딥 그린 · 월넛', text: '짙은 초록 상판이 생각보다 훨씬 고급스러워요. 배송 기사님이 자리까지 옮겨 주시고 포장재도 다 가져가셨어요.' },
  { id: 9, name: '서*희', productId: 'chair', rating: 5, date: '2026.09.25', option: '기본 · 네이비 스트라이프 · 내추럴 오크', text: '의자 두 개를 서로 다른 스트라이프로 주문했는데 식탁 주변이 확 살아났어요.' },
  { id: 10, name: '강*민', productId: 'drawer', rating: 3, date: '2026.09.18', option: '맞춤 70×36×110 · 딥 그린 · 내추럴 오크', text: '깊이 36cm라 복도에 두어도 지나다니기 편해요. 다만 손잡이를 블랙으로 할 걸 그랬어요. 다음엔 손잡이도 꼼꼼히 골라 볼게요.' },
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
  { cat: '컬러', q: '스트라이프 원단은 어디에 쓸 수 있나요?', a: '천을 씌우는 부분에만 쓸 수 있어요. 의자의 등받이·좌석 쿠션, 소파의 몸통·쿠션·팔걸이가 해당돼요.' },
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
