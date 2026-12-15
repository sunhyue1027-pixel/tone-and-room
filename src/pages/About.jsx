import { Link } from 'react-router-dom';
import FurniturePreview from '../components/FurniturePreview.jsx';
import { defaultColors } from '../lib/parts.js';

const VALUES = [
  { t: '공간에 맞춘 치수', d: '기성품 크기에 집을 맞추지 않아요. 1cm 단위로 입력한 크기 그대로 만듭니다.' },
  { t: '취향을 담은 컬러', d: '흰색과 원목색만 있는 가구 대신, 내 집의 톤에 맞는 색을 고를 수 있어요.' },
  { t: '오래 쓰는 마감', d: '친환경 도료를 여러 번 얇게 올려 색이 오래가고 손때에도 강해요.' },
];

export default function About() {
  return (
    <div className="page">
      <section className="container about-hero">
        <div>
          <p className="eyebrow">About</p>
          <h1>가구가 공간에 맞춰야 한다고 생각했어요</h1>
          <p className="lead">
            TONE &amp; ROOM은 “마음에 드는 가구는 있는데 우리 집에 맞는 색과 크기가 없다”는 고민에서 시작했어요.
            고객이 직접 잰 치수와 고른 컬러로, 한 점씩 주문 제작합니다.
          </p>
        </div>
        <div className="stage-frame">
          <FurniturePreview productId="drawer" size={{ w: 120, d: 45, h: 90 }} colors={defaultColors('drawer', { w: 120, d: 45, h: 90 }, 'clay', 'walnut')} wall="#EDE3D6" showDims={false} />
        </div>
      </section>
      <section className="section alt">
        <div className="container grid-3">
          {VALUES.map((v) => (
            <div key={v.t} className="value-card">
              <h3>{v.t}</h3>
              <p className="muted">{v.d}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="section container center">
        <h2 className="section-title">우리 집에 맞는 가구를 만들어 보세요</h2>
        <Link to="/shop" className="btn primary">Shop 바로가기</Link>
      </section>
    </div>
  );
}
