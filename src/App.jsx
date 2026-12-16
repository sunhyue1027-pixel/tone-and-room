import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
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
  '/contact': '상담 · FAQ',
  '/cart': '장바구니',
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
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return undefined;
    }
    // 사례(#w3)·후기(#r5)로 바로 이동해서 잠깐 강조
    const t = setTimeout(() => {
      const el = document.getElementById(hash.slice(1));
      if (!el) return;
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.add("flash");
      setTimeout(() => el.classList.remove("flash"), 2200);
    }, 120);
    return () => clearTimeout(t);
  }, [pathname, hash]);
  return null;
}

export default function App() {
  return (
    <>
      <Intro />
      <ScrollToTop />
      <DocumentTitle />
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/shop/:id" element={<Product />} />
          {/* 예전 공간 페이지 주소는 제품 목록으로 보냅니다 */}
          <Route path="/rooms/*" element={<Navigate to="/shop" replace />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/color" element={<ColorPage />} />
          <Route path="/works" element={<Works />} />
          <Route path="/review" element={<Review />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/cart" element={<Cart />} />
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
