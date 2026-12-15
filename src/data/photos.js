// 실물 사진: public/photos 에 있는 사진 경로를 만들어 줍니다.
// 사진은 모두 Unsplash(https://unsplash.com/license, 상업적 사용 무료)에서 가져왔고, 출처는 아래 PHOTO_SOURCES에 남겨 둡니다.
// 색을 고르면 바뀌어야 하는 화면(컬러 조합 미리보기·장바구니·컬러 팔레트)은 그림 미리보기를 그대로 써요.

export const photo = (name) => `${import.meta.env.BASE_URL}photos/${name}.jpg`;

export const productPhoto = (productId) => photo(`product-${productId}`);
export const workPhoto = (work) => photo(`work-${work.id}`);

export const PHOTO_SOURCES = {
  'product-chair': 'https://unsplash.com/photos/a-light-colored-armchair-with-a-cushion-on-wooden-floor-7mmmEkyk0aQ',
  'product-sofa': 'https://unsplash.com/photos/a-light-grey-sofa-in-a-modern-living-room-upT3v0yLnvk',
  'product-drawer': 'https://unsplash.com/photos/a-room-with-a-dresser-and-a-picture-on-the-wall-QCbywevHtaI',
  'product-table': 'https://unsplash.com/photos/dining-table-with-four-chairs-in-a-well-lit-room-GjGrTfKf_dE',
  'combo-white': 'https://unsplash.com/photos/green-and-white-wooden-dining-table-and-chairs-AAy5l4-oFuw',
  'combo-wood': 'https://unsplash.com/photos/brown-wooden-chair-beside-brown-wooden-drawer-Fr62lAJFnII',
  'combo-grey': 'https://unsplash.com/photos/light-candle-on-round-white-coffee-table-and-sectional-sofa-GZ5cKOgeIB0',
  'combo-vintage': 'https://unsplash.com/photos/brown-leather-armchair-beside-brown-wooden-table-zO_ZJgfCCEM',
  'combo-lounge': 'https://unsplash.com/photos/a-white-couch-sitting-on-top-of-a-white-floor-kcxZ-YUZ8VE',
  'combo-dining': 'https://unsplash.com/photos/brown-wooden-chair-beside-table-bHt54uNa1mo',
  'work-1': 'https://unsplash.com/photos/a-wooden-chair-on-a-wood-floor-EDdHTQcxzAE',
  'work-2': 'https://unsplash.com/photos/a-picture-hanging-on-a-wall-above-a-dresser-alrNDNIP0VE',
  'work-3': 'https://unsplash.com/photos/round-wooden-table-with-white-chairs-_y67HVqFijU',
  'work-4': 'https://unsplash.com/photos/a-couch-with-pillows-GJ56YC4z7Oo',
  'work-5': 'https://unsplash.com/photos/a-blue-dresser-with-flowers-on-top-of-it-6KhXVzpo8To',
  'work-6': 'https://unsplash.com/photos/yellow-armchairs-with-striped-rug-and-sunlight-Qqwii4QvDOY',
  'work-7': 'https://unsplash.com/photos/a-modern-peach-sofa-with-pillows-in-a-room-in2D_wh4sq8',
  'work-8': 'https://unsplash.com/photos/brown-wooden-drawer-dresser-wyqO9wQ9pTg',
  'work-9': 'https://unsplash.com/photos/a-wooden-table-with-green-chairs-in-a-room-L45EHVR2xDY',
  'work-10': 'https://unsplash.com/photos/two-modern-chairs-with-chrome-frames-and-striped-upholstery-6Unj6Dp-NPw',
};
