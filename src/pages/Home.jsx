import { useState } from 'react';
import { Link } from 'react-router-dom';
import HeroCollage from '../components/HeroCollage.jsx';
import WorkCard from '../components/WorkCard.jsx';
import { Stars } from '../components/ReviewCard.jsx';
import Carousel from '../components/Carousel.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { PRODUCTS } from '../data/products.js';
import { COLORS, COMBOS, WOODS } from '../data/colors.js';
import Photo from '../components/Photo.jsx';
import SampleDrawer from '../components/SampleDrawer.jsx';
import FitCompare from '../components/FitCompare.jsx';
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

// 어두운 소개 구역: 아래 칩을 누르면 가운데 사진과 설명이 바뀌어요
const CRAFT = [
  { k: '맞춤 치수', s: '1cm 단위로 가로·깊이·높이', compare: true, t: '벽 사이 112cm, 빈틈 없이 꼭 맞게', d: '가운데 손잡이를 좌우로 끌어 기성품과 비교해 보세요. 서랍장과 식탁은 1cm 단위로 치수를 정해요.', to: '/shop/drawer' },
  { k: '부분별 컬러', s: '쿠션·다리·서랍 한 칸까지', photo: 'work-6', t: '쿠션은 머스타드, 프레임은 월넛', d: '쿠션 · 팔걸이 · 다리 · 서랍 한 칸까지 부분마다 다른 색과 소재를 골라요.', to: '/shop/sofa' },
  { k: '공방 제작', s: '주문서 그대로 3~6주', photo: 'work-8', t: '주문서 그대로, 한 점씩', d: '결제 후 공방에서 3~6주 동안 입력한 치수와 색 그대로 만들어요.', to: '/shop' },
  { k: '오래 쓰는 원목', s: '오크·월넛·티크 등 8종', photo: 'work-9', t: '원목 결을 살린 마감', d: '오크 · 월넛 · 티크 등 원목 8종 중에서 다리와 프레임을 골라요.', to: '/shop/table' },
];

const avgRating = REVIEWS.reduce((t, r) => t + r.rating, 0) / REVIEWS.length;

export default function Home() {
  const [craft, setCraft] = useState(0);
  const [homeCat, setHomeCat] = useState('전체');
  const c = CRAFT[craft];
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

      {/* 3. 어두운 모카 바탕 소개 구역 */}
      <section className="craft" aria-labelledby="craft-title">
        <div className="container craft-grid">
          <div className="craft-cell craft-head">
            <h2 id="craft-title">
              치수와 색을 고르면 <span>하나뿐인 가구가 돼요</span>
            </h2>
          </div>

          <div className="craft-cell craft-side">
            <p>기성품 크기에 방을 맞추지 마세요. 내 방에 맞는 크기와 색으로 처음부터 만들어요.</p>
            <div className="craft-chips" role="tablist" aria-label="만드는 방식">
              {CRAFT.map((x, i) => (
                <button
                  key={x.k}
                  type="button"
                  role="tab"
                  aria-selected={craft === i}
                  className={craft === i ? 'on' : ''}
                  onClick={() => setCraft(i)}
                >
                  <span className="craft-num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="craft-chip-text"><b>{x.k}</b><small>{x.s}</small></span>
                </button>
              ))}
            </div>
          </div>

          <figure className="craft-cell craft-card" role="tabpanel" aria-live="polite">
            <div className="craft-photo">
              {c.compare ? <FitCompare /> : <Photo key={c.photo} src={photo(c.photo)} alt={c.t} />}
            </div>
            <figcaption>
              <b>{c.t}</b>
              <span>{c.d}</span>
              <Link to={c.to} className="craft-cta">이 방식으로 만들어 보기 →</Link>
            </figcaption>
          </figure>

          <div className="craft-cell craft-side right">
            <p className="craft-eyebrow">숫자로 보는 맞춤</p>
            <dl className="craft-stats">
              <div><dd>{COLORS.length}</dd><dt>도장 컬러</dt></div>
              <div><dd>{WOODS.length}</dd><dt>원목 · 금속</dt></div>
              <div><dd>1<small>cm</small></dd><dt>치수 단위</dt></div>
            </dl>
          </div>

          <div className="craft-cell craft-foot">
            <p>모든 가구는 주문서 그대로 만들어, 도착한 날부터 2년 동안 무상으로 보증해요.</p>
            <Link to="/about" className="link-more">TONE &amp; ROOM 이야기 →</Link>
          </div>
        </div>
      </section>

      {/* 4. 컬러 아이디어: 가운데 제목 + 캐러셀 (첫 칸은 짙은 안내 카드) */}
      <section className="section ideas">
        <div className="container">
          <div className="center-head">
            <h2 className="section-title">집의 톤에 맞춘 컬러 아이디어</h2>
            <p className="muted">벽과 바닥 색에 어울리는 조합을 골라 두었어요. 누르면 그 조합으로 바로 만들어 볼 수 있어요.</p>
          </div>
          <Carousel label="컬러 조합">
            <Link to="/color" className="idea-lead">
              <span className="eyebrow">COLOR</span>
              <b>톤별 조합 {COMBOS.length}가지</b>
              <span>도장 · 원목 컬러를 한눈에 보고 직접 섞어 보세요.</span>
              <em>컬러 전체 보기 →</em>
            </Link>
            {COMBOS.map((x) => (
              <Link key={x.title} to={itemLink(comboLook(x))} className="card idea-card">
                <div className="card-media">
                  <Photo src={photo(x.photo)} alt={x.title} />
                </div>
                <div className="card-body">
                  <h3>{x.title}</h3>
                  <p className="muted small">{x.desc}</p>
                </div>
              </Link>
            ))}
          </Carousel>
        </div>
      </section>

      {/* 5. 고객 집에 놓인 가구 + 그 고객의 후기 */}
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

      {/* 6. 서비스 */}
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
