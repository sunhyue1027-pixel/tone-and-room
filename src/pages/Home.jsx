import { useState } from 'react';
import { Link } from 'react-router-dom';
import HeroCollage from '../components/HeroCollage.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { PRODUCTS } from '../data/products.js';
import SampleDrawer from '../components/SampleDrawer.jsx';
import RoomTour from '../components/RoomTour.jsx';
import HouseTour from '../components/HouseTour.jsx';
// 서비스 페이지와 같은 내용 (01 샘플칩 · 02 치수 상담 · 03 주문 제작 · 04 배송 · 설치)
import { SERVICES } from '../data/content.js';
import { CONTACT_PHONE, KAKAO_URL } from '../lib/site.js';

export default function Home() {
  const [homeCat, setHomeCat] = useState('전체');
  return (
    <>
      {/* 1. 맨 위 히어로: 큰 글자 + 끌어서 배치하는 가구 */}
      <HeroCollage />

      {/* 2. 가구 고르기: 종류 칩 + 제품 카드 */}
      <section className="section home-products">
        <div className="container">
          <div className="hp-bar">
            {/* 종류 칩: 누르면 이 자리에서 아래 카드를 걸러 보여요 */}
            <div className="pill-row" role="group" aria-label="가구 종류로 거르기">
              {['전체', ...PRODUCTS.map((p) => p.category)].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`pill ${homeCat === cat ? 'on' : ''}`}
                  aria-pressed={homeCat === cat}
                  onClick={() => setHomeCat(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
            <Link to="/shop" className="pill dark">가구 전체 보기 →</Link>
          </div>
          <div className="grid-4">
            {PRODUCTS.filter((p) => homeCat === '전체' || p.category === homeCat).map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      </section>

      {/* 3. 방 둘러보기: 스크롤하면 시점이 바뀌는 3D 인테리어 */}
      <RoomTour />

      {/* 4. 오늘의 추천 집들이: 실제 집 사진을 옆으로 넘겨 보는 슬라이드 */}
      <HouseTour />

      {/* 5. 서비스 */}
      <section className="section">
        <div className="container">
          <h2 className="section-title center">주문부터 설치까지 함께해요</h2>
          {/* 서랍장 모양 프레임: 상판 · 몸통(서랍 4칸) · 다리 */}
          <div className="dresser">
            <div className="dresser-top" aria-hidden="true" />
            <div className="dresser-body">
              {SERVICES.map((s, i) => i === 0 ? (
                <SampleDrawer key={s.id} no="01" title={s.t} desc={s.d} note={s.note} />
              ) : (
                <div key={s.id} className="drawer">
                  <span className="drawer-handle" aria-hidden="true" />
                  <span className="drawer-no" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                  <h3>{s.t}</h3>
                  <p className="muted small">{s.d}</p>
                  <p className="service-note small">{s.note}</p>
                  {s.id === 'measure' && (
                    <p className="drawer-contact">
                      <a href={`tel:${CONTACT_PHONE.replace(/-/g, '')}`} className="drawer-pull">전화로 상담하기 {CONTACT_PHONE}</a>
                      <a href={KAKAO_URL} target="_blank" rel="noopener noreferrer" className="drawer-pull">카카오톡으로 상담하기 →</a>
                    </p>
                  )}
                </div>
              ))}
            </div>
            <div className="dresser-legs" aria-hidden="true"><span /><span /></div>
          </div>
        </div>
      </section>
    </>
  );
}
