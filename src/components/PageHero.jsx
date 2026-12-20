// 서브 페이지 맨 위 띠: 홈 히어로와 같은 베이지 벽 + 뒤에 큰 영문 머리말 + 양옆에 가구 실루엣 두어 개
import { ArchChair, FrameArmchair, LoungeChair, ModularSofa, Patterns, Sideboard, Stool, TubChair, WavyTable } from './HeroCollage.jsx';

const ART = { ArchChair, FrameArmchair, LoungeChair, ModularSofa, Sideboard, Stool, TubChair, WavyTable };

// 실루엣 배치: 왼쪽 위·오른쪽 아래 등 (viewBox 1440×420 기준)
const SPOTS = [
  { x: -130, y: 170, r: -8, s: 0.62 },
  { x: 1180, y: 60, r: 10, s: 0.7 },
  { x: 1040, y: 300, r: -4, s: 0.6 },
];

export default function PageHero({ eyebrow, title, lead, art = ['LoungeChair', 'FrameArmchair'], children }) {
  return (
    <section className="page-hero">
      {/* 홈 히어로처럼: 베이지 벽(CSS 배경) 위에 영문 머리말을 큰 글자로 깔고, 그 앞에 가구와 제목 */}
      {eyebrow && <p className="ph-wordmark" aria-hidden="true">{eyebrow}</p>}
      <svg className="ph-art" viewBox="0 0 1440 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <Patterns />
        {art.map((name, i) => {
          const C = ART[name];
          const p = SPOTS[i];
          return (
            <g key={name} transform={`translate(${p.x} ${p.y}) rotate(${p.r}) scale(${p.s})`}>
              <g className="hc-item" style={{ animationDuration: `${8 + i * 1.5}s`, animationDelay: `${-i * 2}s`, cursor: 'default' }}>
                <C />
              </g>
            </g>
          );
        })}
      </svg>
      <div className="container ph-copy">
        {eyebrow && <p className="hc-eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {lead && <p className="ph-lead">{lead}</p>}
        {children}
      </div>
    </section>
  );
}
