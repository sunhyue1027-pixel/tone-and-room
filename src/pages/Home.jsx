import { useState } from 'react';
import { Link } from 'react-router-dom';
import HeroCollage from '../components/HeroCollage.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { PRODUCTS } from '../data/products.js';
import SampleDrawer from '../components/SampleDrawer.jsx';
import RoomTour from '../components/RoomTour.jsx';
import CustomerAlbum from '../components/CustomerAlbum.jsx';

const SERVICES = [
  { t: '무료 컬러 샘플칩', d: '화면으로 고르기 어렵다면 실제 색을 집에서 대 보세요.' },
  { t: '치수 상담', d: '어디를 재야 할지 모르겠다면 사진만 보내 주세요. 함께 정해 드려요.' },
  { t: '배송 · 설치', d: '제작이 끝나면 원하는 자리에 놓아 드리고 포장재도 가져가요.' },
  { t: '하자 보증 2년', d: '제작 하자가 생기면 무상으로 고치거나 교환해 드려요.' },
];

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
          <div className="hp-note">
            <p className="muted small">가구를 고르고, 부분마다 색과 소재를 바꿔 내 방에 맞게 주문해요.</p>
            <ol className="hp-steps" aria-label="주문 순서">
              {['가구 고르기', '치수 정하기', '컬러 조합', '제작 · 설치'].map((s, i) => (
                <li key={s}><span>{String(i + 1).padStart(2, '0')}</span>{s}</li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* 3. 방 둘러보기: 스크롤하면 시점이 바뀌는 3D 인테리어 */}
      <RoomTour />

      {/* 4. 고객 방 앨범: 고객 집 사진을 사진첩처럼 */}
      <CustomerAlbum />

      {/* 5. 서비스 */}
      <section className="section">
        <div className="container">
          <h2 className="section-title center">주문부터 설치까지 함께해요</h2>
          {/* 서랍장 모양 프레임: 상판 · 몸통(서랍 4칸) · 다리 */}
          <div className="dresser">
            <div className="dresser-top" aria-hidden="true" />
            <div className="dresser-body">
              {SERVICES.map((s, i) => i === 0 ? (
                <SampleDrawer key={s.t} no="01" title={s.t} desc={s.d} />
              ) : (
                <div key={s.t} className="drawer">
                  <span className="drawer-handle" aria-hidden="true" />
                  <span className="drawer-no" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                  <h3>{s.t}</h3>
                  <p className="muted small">{s.d}</p>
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
