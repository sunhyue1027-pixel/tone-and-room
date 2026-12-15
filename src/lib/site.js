// 배포 위치에 따른 주소 처리
// 로컬·Vercel: '/'  /  GitHub Pages: '/tone-and-room/'
export const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

// 앱 안 경로('/shop/chair')를 전체 주소로
export const absUrl = (path) => `${window.location.origin}${BASE}${path}`;

// GitHub Pages처럼 서버가 없는 곳에서는 결제 승인(서버)을 건너뛰는 데모 모드로 동작합니다
export const DEMO_PAYMENT = import.meta.env.VITE_PAYMENT_MODE === 'demo';
