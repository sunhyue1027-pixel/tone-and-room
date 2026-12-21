// 서브 페이지 맨 위 띠: 홈 히어로와 같은 베이지 벽 · 큰 영문 머리말 · 3D 누끼 가구(정면, 부분별 컬러)
// 가구는 홈과 같은 'cm당 크기'로 실제 비율대로 오른쪽 바닥선 위에 서고, 뒤 벽에 아치가 칠해져 있어요.
import CUTS from '../data/cutouts.json';
import { photo } from '../data/photos.js';

const ARCH = { terracotta: '#cf8466', sky: '#aebfcc', butter: '#e6c98f' };

export default function PageHero({ eyebrow, title, lead, art = ['cut-sofa', 'cut-armchair'], arch = 'terracotta', children }) {
  return (
    <section className="page-hero">
      {eyebrow && <p className="ph-wordmark" aria-hidden="true">{eyebrow}</p>}
      <div className="ph-furniture" aria-hidden="true">
        <span className="ph-arch" style={{ background: ARCH[arch] || arch }} />
        {art.map((cut) => {
          const m = CUTS[cut];
          if (!m) return null;
          // 이미지 아래쪽 여백(바닥 그림자 자리)만큼 내려서 가구 발이 바닥선에 닿게
          return (
            <img
              key={cut}
              className="ph-item"
              src={photo(cut)}
              alt=""
              style={{ '--cm': m.cmH, '--drop': `${((1 - m.floorY) * 100).toFixed(1)}%`, aspectRatio: `${m.w} / ${m.h}` }}
            />
          );
        })}
      </div>
      <div className="container ph-copy">
        {eyebrow && <p className="hc-eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {lead && <p className="ph-lead">{lead}</p>}
        {children}
      </div>
    </section>
  );
}
