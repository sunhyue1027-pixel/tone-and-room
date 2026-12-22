import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import Header from './components/Header.jsx';
import Intro from './components/Intro.jsx';
import Footer from './components/Footer.jsx';
import Home from './pages/Home.jsx';
import About from './pages/About.jsx';
import Shop from './pages/Shop.jsx';
import Product from './pages/Product.jsx';
import ColorPage from './pages/ColorPage.jsx';
import Works from './pages/Works.jsx';
import Review from './pages/Review.jsx';
import Contact from './pages/Contact.jsx';
import Cart from './pages/Cart.jsx';
import Checkout from './pages/Checkout.jsx';
import PaymentSuccess from './pages/PaymentSuccess.jsx';
import PaymentFail from './pages/PaymentFail.jsx';
import NotFound from './pages/NotFound.jsx';
import Wishlist from './pages/Wishlist.jsx';
import Auth from './pages/Auth.jsx';
import { getProduct } from './data/products.js';

// 브라우저 탭 제목: 페이지마다 '페이지 이름 · TONE & ROOM'
const SITE = 'TONE & ROOM';
const TITLES = {
  '/': `${SITE} · 맞춤 컬러 가구`,
  '/about': '브랜드 이야기',
  '/shop': '전체 제품',
  '/wishlist': '찜한 가구',
  '/color': '컬러 팔레트',
  '/works': '완성 사례',
  '/review': '고객 후기',
  '/contact': '서비스 · 상담',
  '/cart': '장바구니',
  '/login': '로그인',
  '/signup': '회원가입',
  '/checkout': '주문 · 결제',
  '/payment/success': '주문 완료',
  '/payment/fail': '결제 실패',
};
function DocumentTitle() {
  const { pathname } = useLocation();
  useEffect(() => {
    const path = pathname.replace(/\/+$/, '') || '/';
    const product = path.startsWith('/shop/') && getProduct(path.slice(6));
    const name = product ? product.name : TITLES[path] ?? '페이지를 찾을 수 없어요';
    document.title = path === '/' ? name : `${name} · ${SITE}`;
  }, [pathname]);
  return null;
}

function ScrollToTop() {
  const { pathname, hash, key } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return undefined;
    }
    // 사례(#w3)·후기(#r5)로 바로 이동해서 잠깐 강조
    const t = setTimeout(() => {
      const el = document.getElementById(hash.slice(1));
      if (!el) return;
      // data-scroll="start"인 곳(홈 샘플칩 서랍)은 윗부분이 보이게, 나머지는 가운데로
      el.scrollIntoView({ behavior: "smooth", block: el.dataset.scroll || "center" });
      el.classList.add("flash");
      setTimeout(() => el.classList.remove("flash"), 2200);
    }, 120);
    return () => clearTimeout(t);
    // 같은 주소 링크를 다시 눌러도(예: 홈에서 샘플칩 링크) 다시 움직이도록 key도 봐요
  }, [pathname, hash, key]);
  return null;
}

// 3D 미리보기 파일(three.js, 약 900KB)은 상품 페이지에서만 쓰지만, 처음 들어갈 때 오래 기다리지 않도록
// 첫 화면이 다 뜬 뒤 브라우저가 한가할 때 미리 받아 둡니다. (데이터 절약 모드면 받지 않아요)
function Prefetch3D() {
  useEffect(() => {
    if (navigator.connection?.saveData) return undefined;
    const load = () => import('./components/three/Stage3D.jsx').catch(() => {});
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(load, { timeout: 4000 });
      return () => window.cancelIdleCallback(id);
    }
    const t = setTimeout(load, 2500);
    return () => clearTimeout(t);
  }, []);
  return null;
}

// 다른 가구로 옮겨 가면 사이즈 · 컬러 선택을 처음부터 (가구마다 새 화면)
function ProductPage() {
  const { id } = useParams();
  return <Product key={id} />;
}

export default function App() {
  return (
    <>
      <Intro />
      <Prefetch3D />
      <ScrollToTop />
      <DocumentTitle />
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/shop/:id" element={<ProductPage />} />
          {/* 예전 공간 페이지 주소는 제품 목록으로 보냅니다 */}
          <Route path="/rooms/*" element={<Navigate to="/shop" replace />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/color" element={<ColorPage />} />
          <Route path="/works" element={<Works />} />
          <Route path="/review" element={<Review />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/login" element={<Auth mode="login" key="login" />} />
          <Route path="/signup" element={<Auth mode="signup" key="signup" />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/payment/success" element={<PaymentSuccess />} />
          <Route path="/payment/fail" element={<PaymentFail />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
