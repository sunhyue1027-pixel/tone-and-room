import { Link } from 'react-router-dom';
import PageHero from '../components/PageHero.jsx';
import FurniturePreview from '../components/FurniturePreview.jsx';
import { COLORS, FABRICS, STRIPES, WOODS, swatchBg } from '../data/colors.js';
import { PROCESS } from '../data/content.js';
import { defaultColors } from '../lib/parts.js';

const STATS = [
  { n: '1cm', t: '단위로 맞추는 사이즈' },
  { n: `${COLORS.length + FABRICS.length + STRIPES.length}가지`, t: '컬러와 원단' },
  { n: '3~6주', t: '한 점씩 만드는 기간' },
  { n: '2년', t: '제작 하자 무상 보증' },
];

const VALUES = [
  { t: '공간에 맞춘 치수', d: '기성품 크기에 집을 맞추지 않아요. 서랍장과 식탁은 1cm 단위로, 의자와 소파는 가장 편한 두 가지 사이즈로 만들어요.' },
  { t: '취향을 담은 컬러', d: '흰색과 원목색만 있는 가구 대신, 부분마다 다른 색과 원단을 골라 내 집의 톤에 맞출 수 있어요.' },
  { t: '오래 쓰는 원목', d: '굵은 원목으로 프레임을 짜고 친환경 도료를 여러 번 얇게 올려, 흔들림 없이 오래 쓸 수 있어요.' },
];

const MATERIALS = [
  { t: '원목', d: '화이트 오크부터 다크 에보니까지 원목을 쓰고, 다리와 프레임은 굵은 각재로 만들어요.', list: WOODS.filter((w) => !w.metal) },
  { t: '패브릭 · 가죽', d: '부클레, 린넨, 벨벳, 천연 가죽 중에서 쿠션과 소파 원단을 골라요.', list: FABRICS.slice(0, 8) },
  { t: '스트라이프 원단', d: '도톰한 면 혼방 원단이에요. 쿠션과 소파 몸통에 쓸 수 있어요.', list: STRIPES },
  { t: '도장 컬러', d: '반무광 친환경 도료로 칠해 손때가 덜 타고 색이 오래가요.', list: COLORS.slice(4, 10) },
];

const SHOWCASE = { w: 120, d: 45, h: 100 };

export default function About() {
  const showcaseColors = { ...defaultColors('drawer', SHOWCASE, 'oatmeal', 'oak'), d1: 'sage', d4: 'terracotta', d5: 'mustard', d8: 'dustyblue' };
  return (
    <>
      <PageHero eyebrow="ABOUT" title="가구가 공간에 맞춰야 한다고 생각했어요" lead="마음에 드는 가구는 있는데, 우리 집에 맞는 색과 크기가 없었던 경험에서 TONE & ROOM이 시작됐어요." art={['TubChair', 'Sideboard']} />

      <section className="section">
        <div className="container about-story">
          <div>
            <p className="eyebrow">Our Story</p>
            <h2 className="section-title">한 점씩, 주문하신 그대로</h2>
            <p className="lead">
              TONE &amp; ROOM은 고객이 직접 잰 치수와 고른 컬러로 가구를 한 점씩 만드는 공방이에요.
              미리 만들어 두는 재고가 없어서, 모든 가구가 주문한 집 한 곳만을 위해 만들어져요.
            </p>
            <p className="muted">
              서랍마다 다른 색을 넣고 싶다면 번호별로, 쿠션만 스트라이프로 바꾸고 싶다면 부분별로 고를 수 있어요.
              주문 후에는 담당자가 치수를 한 번 더 확인하고 제작을 시작해요.
            </p>
          </div>
          <div className="stage-frame">
            <FurniturePreview productId="drawer" size={SHOWCASE} colors={showcaseColors} wall="#EDE3D6" showDims={false} numbers />
          </div>
        </div>
      </section>

      <section className="stats-band">
        <div className="container stats">
          {STATS.map((s) => (
            <div key={s.t}>
              <b>{s.n}</b>
              <span>{s.t}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2 className="section-title">우리가 지키는 세 가지</h2>
          <div className="grid-3">
            {VALUES.map((v, i) => (
              <div key={v.t} className="value-card">
                <span className="value-num">0{i + 1}</span>
                <h3>{v.t}</h3>
                <p className="muted">{v.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section alt">
        <div className="container">
          <h2 className="section-title">소재</h2>
          <div className="grid-4">
            {MATERIALS.map((m) => (
              <div key={m.t} className="material-card">
                <div className="material-swatches">
                  {m.list.map((c) => <span key={c.id} style={{ background: swatchBg(c) }} title={c.name} />)}
                </div>
                <h3>{m.t}</h3>
                <p className="muted small">{m.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2 className="section-title">주문부터 설치까지</h2>
          <ol className="process">
            {PROCESS.map((p) => (
              <li key={p.n}>
                <b>{p.n}</b>
                <h3>{p.t}</h3>
                <p className="muted small">{p.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="cta-band">
        <div className="container center">
          <h2>우리 집에 맞는 가구를 만들어 보세요</h2>
          <div className="row-gap">
            <Link to="/shop" className="btn hc-primary">제품 둘러보기</Link>
            <Link to="/contact" className="btn hc-ghost">상담 신청</Link>
          </div>
        </div>
      </section>
    </>
  );
}
