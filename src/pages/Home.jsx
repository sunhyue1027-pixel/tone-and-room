import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import RoomScene from '../components/RoomScene.jsx';
import HeroCollage from '../components/HeroCollage.jsx';
import CategoryStrip from '../components/CategoryStrip.jsx';
import Carousel from '../components/Carousel.jsx';
import ProductCard from '../components/ProductCard.jsx';
import FurniturePreview from '../components/FurniturePreview.jsx';
import { ROOMS } from '../data/rooms.js';
import { PRODUCTS, getProduct } from '../data/products.js';
import { COMBOS } from '../data/colors.js';
import LookPreview from '../components/LookPreview.jsx';
import { itemLink } from '../data/rooms.js';
import { comboLook } from '../lib/parts.js';
import { REVIEWS, WORKS } from '../data/content.js';

const SERVICES = [
  { t: '무료 컬러 샘플칩', d: '화면으로 고르기 어렵다면 실제 색을 집에서 대 보세요.' },
  { t: '치수 상담', d: '어디를 재야 할지 모르겠다면 사진만 보내 주세요. 함께 정해 드려요.' },
  { t: '배송 · 설치', d: '제작이 끝나면 원하는 자리에 놓아 드리고 포장재도 가져가요.' },
  { t: '하자 보증 2년', d: '제작 하자가 생기면 무상으로 고치거나 교환해 드려요.' },
];

export default function Home() {
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return undefined;
    const t = setInterval(() => setSlide((s) => (s + 1) % ROOMS.length), 6000);
    return () => clearInterval(t);
  }, [paused]);
  const room = ROOMS[slide];

  return (
    <>
      {/* 0. 맨 위 히어로: 소재별 가구 실루엣 콜라주 */}
      <HeroCollage />

      {/* 1. 공간 히어로 캐러셀 */}
      <section className="hero-rooms" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
        <div className="container">
          <div className="hero-room">
            <RoomScene key={room.id} room={room} />
            <div className="hero-copy">
              <p className="eyebrow">{room.name}</p>
              <h2 className="hero-room-title">{room.headline}</h2>
              <div className="row-gap">
                <Link to={`/rooms/${room.id}`} className="btn primary">{room.name} 둘러보기</Link>
                <Link to="/shop" className="btn light">내 치수로 만들기</Link>
              </div>
            </div>
          </div>
          <div className="dots" role="tablist" aria-label="공간 선택">
            {ROOMS.map((r, i) => (
              <button key={r.id} role="tab" aria-selected={i === slide} className={i === slide ? 'on' : ''} onClick={() => setSlide(i)}>
                {r.name}
              </button>
            ))}
          </div>
          <p className="muted small hint">장면 속 점을 누르면 가구 정보를 볼 수 있어요.</p>
        </div>
      </section>

      {/* 2. 카테고리 타일 */}
      <section className="section tight">
        <div className="container">
          <h2 className="section-title">어떤 가구가 필요하세요?</h2>
          <CategoryStrip />
        </div>
      </section>

      {/* 3. 공간별 둘러보기 */}
      <section className="section alt">
        <div className="container">
          <div className="section-head">
            <h2 className="section-title">공간별로 둘러보기</h2>
          </div>
          <div className="grid-3">
            {ROOMS.map((r) => (
              <Link key={r.id} to={`/rooms/${r.id}`} className="room-tile">
                <RoomScene room={r} interactive={false} />
                <span className="room-tile-label">{r.name} <em>→</em></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. 제품 캐러셀 */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <h2 className="section-title">내 치수로 만드는 가구</h2>
            <Link to="/shop" className="link-more">전체 보기 →</Link>
          </div>
          <Carousel label="가구 목록">
            {PRODUCTS.map((p) => <ProductCard key={p.id} product={p} />)}
          </Carousel>
        </div>
      </section>

      {/* 5. 컬러 아이디어 */}
      <section className="section alt">
        <div className="container">
          <div className="section-head">
            <h2 className="section-title">인테리어 톤별 컬러 아이디어</h2>
            <Link to="/color" className="link-more">컬러 전체 보기 →</Link>
          </div>
          <Carousel label="컬러 조합">
            {COMBOS.map((c) => (
              <Link key={c.title} to={itemLink(comboLook(c))} className="card idea-card">
                <div className="card-media">
                  <LookPreview look={comboLook(c)} wall={c.wall} />
                </div>
                <div className="card-body">
                  <h3>{c.title}</h3>
                  <p className="muted small">{c.desc}</p>
                </div>
              </Link>
            ))}
          </Carousel>
        </div>
      </section>

      {/* 6. 완성 사례 */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <h2 className="section-title">고객 집에 놓인 가구</h2>
            <Link to="/works" className="link-more">완성 사례 더 보기 →</Link>
          </div>
          <div className="grid-3">
            {WORKS.slice(0, 3).map((w) => (
              <Link key={w.id} to={itemLink(w)} className="card">
                <div className="card-media">
                  <LookPreview look={w} />
                </div>
                <div className="card-body">
                  <h3>{w.title}</h3>
                  <p className="muted small">{w.place}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. 서비스 */}
      <section className="section alt">
        <div className="container">
          <h2 className="section-title">주문부터 설치까지 함께해요</h2>
          <div className="grid-4">
            {SERVICES.map((s) => (
              <div key={s.t} className="service-card">
                <h3>{s.t}</h3>
                <p className="muted small">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. 후기 */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <h2 className="section-title">고객 후기</h2>
            <Link to="/review" className="link-more">전체 후기 →</Link>
          </div>
          <div className="grid-3">
            {REVIEWS.slice(0, 3).map((r) => (
              <blockquote key={r.name} className="review-card">
                <p className="stars" aria-label={`별점 ${r.rating}점`}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</p>
                <p>{r.text}</p>
                <footer className="muted small">{r.name} · {r.product}</footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
