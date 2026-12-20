import { Link } from 'react-router-dom';
import HeroCollage from '../components/HeroCollage.jsx';
import WorkCard from '../components/WorkCard.jsx';
import { Stars } from '../components/ReviewCard.jsx';
import CategoryStrip from '../components/CategoryStrip.jsx';
import Carousel from '../components/Carousel.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { PRODUCTS } from '../data/products.js';
import { COMBOS } from '../data/colors.js';
import Photo from '../components/Photo.jsx';
import { photo } from '../data/photos.js';
import { itemLink } from '../data/rooms.js';
import { comboLook } from '../lib/parts.js';
import { REVIEWS, WORKS } from '../data/content.js';

const SERVICES = [
  { t: '무료 컬러 샘플칩', d: '화면으로 고르기 어렵다면 실제 색을 집에서 대 보세요.' },
  { t: '치수 상담', d: '어디를 재야 할지 모르겠다면 사진만 보내 주세요. 함께 정해 드려요.' },
  { t: '배송 · 설치', d: '제작이 끝나면 원하는 자리에 놓아 드리고 포장재도 가져가요.' },
  { t: '하자 보증 2년', d: '제작 하자가 생기면 무상으로 고치거나 교환해 드려요.' },
];

const avgRating = REVIEWS.reduce((t, r) => t + r.rating, 0) / REVIEWS.length;

export default function Home() {
  return (
    <>
      {/* 0. 맨 위 히어로: 소재별 가구 실루엣 콜라주 */}
      <HeroCollage />

      {/* 2. 카테고리 타일 */}
      <section className="section tight">
        <div className="container">
          <h2 className="section-title">어떤 가구가 필요하세요?</h2>
          <CategoryStrip />
        </div>
      </section>

      {/* 3. 가구 한눈에 보기 */}
      <section className="section alt">
        <div className="container">
          <div className="section-head">
            <div>
              <h2 className="section-title">치수와 색을 정해 만드는 가구</h2>
              <p className="muted small">가구를 고르고, 부분마다 색과 소재를 바꿔 내 방에 맞게 주문해요.</p>
            </div>
            <Link to="/shop" className="link-more">가구 전체 보기 →</Link>
          </div>
          <div className="grid-4">
            {PRODUCTS.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      </section>

      {/* 5. 컬러 아이디어 */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <h2 className="section-title">인테리어 톤별 컬러 아이디어</h2>
            <Link to="/color" className="link-more">컬러 전체 보기 →</Link>
          </div>
          <Carousel label="컬러 조합">
            {COMBOS.map((c) => (
              <Link key={c.title} to={itemLink(comboLook(c))} className="card idea-card">
                <div className="card-media">
                  <Photo src={photo(c.photo)} alt={c.title} />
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

      {/* 6. 고객 집에 놓인 가구 + 그 고객의 후기 */}
      <section className="section alt">
        <div className="container">
          <div className="section-head">
            <div>
              <h2 className="section-title">고객 집에 놓인 가구와 후기</h2>
              <p className="muted small rating-inline">
                <Stars n={Math.round(avgRating)} /> {avgRating.toFixed(1)} · 후기 {REVIEWS.length}개
              </p>
            </div>
            <div className="row-gap">
              <Link to="/works" className="link-more">고객 집 더 보기 →</Link>
              <Link to="/review" className="link-more">후기 전체 보기 →</Link>
            </div>
          </div>
          <div className="works-grid">
            {WORKS.slice(0, 3).map((w) => <WorkCard key={w.id} work={w} />)}
          </div>
        </div>
      </section>

      {/* 7. 서비스 */}
      <section className="section">
        <div className="container">
          <h2 className="section-title">주문부터 설치까지 함께해요</h2>
          {/* 서랍장 모양 프레임: 상판 · 몸통(서랍 4칸) · 다리 */}
          <div className="dresser">
            <div className="dresser-top" aria-hidden="true" />
            <div className="dresser-body">
              {SERVICES.map((s, i) => (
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
