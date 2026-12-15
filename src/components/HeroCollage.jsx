// 홈 맨 위 히어로: 짙은 바탕 위에 여러 소재(부클레·원목·리넨·스트라이프)로 오려 낸 가구 실루엣이 흩어져 있고,
// 가운데 큰 노란 헤드라인. 가구는 천천히 떠다니고 마우스를 따라 살짝 움직이며, 누르면 그 가구로 이동해요.
// 바닥에는 사람이 밀어 보낸 바퀴 의자가 마우스를 따라 굴러가요(PushScene).
import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PushScene from './PushScene.jsx';

const VB_W = 1440;
const VB_H = 820;

// 소재 무늬 정의
export function Patterns() {
  // 부클레(동글동글한 털실) 점 무늬
  const dots = (seed, n) => {
    const out = [];
    let s = seed;
    for (let i = 0; i < n; i++) {
      s = (s * 16807) % 2147483647;
      const x = (s % 1000) / 1000 * 28;
      s = (s * 16807) % 2147483647;
      const y = (s % 1000) / 1000 * 28;
      s = (s * 16807) % 2147483647;
      out.push([x, y, 2 + (s % 100) / 100 * 2.6]);
    }
    return out;
  };
  return (
    <defs>
      <filter id="hc-shadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#000" floodOpacity="0.35" />
      </filter>
      <filter id="hc-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
        <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.18 0" />
        <feComposite in2="SourceGraphic" operator="in" />
        <feBlend in="SourceGraphic" mode="multiply" />
      </filter>

      <pattern id="hc-boucle-olive" patternUnits="userSpaceOnUse" width="28" height="28">
        <rect width="28" height="28" fill="#5C6B3E" />
        {dots(5, 26).map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={i % 3 ? '#7A8A54' : '#46542E'} />)}
      </pattern>
      <pattern id="hc-boucle-cream" patternUnits="userSpaceOnUse" width="28" height="28">
        <rect width="28" height="28" fill="#D9D2C5" />
        {dots(9, 26).map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={i % 3 ? '#EDE7DC' : '#BDB4A6'} />)}
      </pattern>
      <pattern id="hc-linen" patternUnits="userSpaceOnUse" width="10" height="10" patternTransform="rotate(-28)">
        <rect width="10" height="10" fill="#E9E1D4" />
        <rect width="10" height="1.2" fill="#D3C9B8" />
        <rect y="5" width="10" height="0.7" fill="#F5F0E7" />
      </pattern>
      <pattern id="hc-herringbone" patternUnits="userSpaceOnUse" width="80" height="80" patternTransform="rotate(45)">
        <rect width="80" height="80" fill="#A86E43" />
        <rect x="0" y="0" width="40" height="80" fill="#B97D4E" />
        <rect x="0" y="39" width="80" height="2" fill="#7E4F2E" />
        <rect x="39" y="0" width="2" height="80" fill="#7E4F2E" />
        <rect x="8" y="10" width="26" height="1" fill="#C99363" opacity="0.6" />
        <rect x="48" y="56" width="26" height="1" fill="#93603A" opacity="0.6" />
      </pattern>
      <pattern id="hc-oak" patternUnits="userSpaceOnUse" width="220" height="36">
        <rect width="220" height="36" fill="#D2AE7E" />
        <path d="M0 8 Q55 2 110 9 T220 7" stroke="#BE966A" strokeWidth="2" fill="none" />
        <path d="M0 21 Q60 27 120 20 T220 23" stroke="#E0BF92" strokeWidth="1.6" fill="none" />
        <path d="M0 31 Q50 28 100 32 T220 30" stroke="#B88E60" strokeWidth="1" fill="none" />
      </pattern>
      <pattern id="hc-sheesham" patternUnits="userSpaceOnUse" width="200" height="30">
        <rect width="200" height="30" fill="#7A4329" />
        <path d="M0 9 Q50 4 100 10 T200 8" stroke="#653520" strokeWidth="2" fill="none" />
        <path d="M0 22 Q60 27 120 21 T200 24" stroke="#8D5236" strokeWidth="1.5" fill="none" />
      </pattern>
      <pattern id="hc-stripe" patternUnits="userSpaceOnUse" width="34" height="34">
        <rect width="34" height="34" fill="#EEE7D8" />
        <rect width="13" height="34" fill="#4E6B3E" />
        <rect x="19" width="2" height="34" fill="#B9A68A" />
        <rect x="24" width="2" height="34" fill="#B9A68A" />
      </pattern>
      <linearGradient id="hc-velvet" x1="0" y1="0" x2="0.6" y2="1">
        <stop offset="0" stopColor="#D27A57" />
        <stop offset="1" stopColor="#A9573A" />
      </linearGradient>
      <linearGradient id="hc-felt" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#9DB1C1" />
        <stop offset="1" stopColor="#7E95A7" />
      </linearGradient>
    </defs>
  );
}

// ─── 실루엣들 (각자의 좌표계에서 그림) ───
export const ModularSofa = () => (
  <g filter="url(#hc-shadow)">
    <rect x="0" y="0" width="190" height="120" rx="34" fill="url(#hc-linen)" />
    <rect x="182" y="0" width="190" height="120" rx="34" fill="url(#hc-linen)" />
    <rect x="364" y="0" width="190" height="120" rx="34" fill="url(#hc-linen)" />
    <rect x="-20" y="96" width="594" height="110" rx="38" fill="url(#hc-linen)" />
    <path d="M182 110 v80 M364 110 v80" stroke="#CFC4B1" strokeWidth="3" />
  </g>
);

export const FrameArmchair = () => (
  <g filter="url(#hc-shadow)">
    <rect x="18" y="0" width="236" height="78" rx="34" fill="url(#hc-stripe)" />
    <rect x="0" y="78" width="26" height="246" rx="4" fill="url(#hc-sheesham)" />
    <rect x="246" y="78" width="26" height="246" rx="4" fill="url(#hc-sheesham)" />
    <rect x="-6" y="70" width="284" height="22" rx="5" fill="url(#hc-sheesham)" />
    <rect x="22" y="166" width="228" height="48" rx="20" fill="url(#hc-stripe)" />
    <rect x="26" y="214" width="220" height="16" rx="3" fill="url(#hc-sheesham)" />
  </g>
);

export const LoungeChair = () => (
  <g filter="url(#hc-shadow)">
    <path d="M30 0 h150 q40 0 40 40 v140 h40 q30 0 30 30 v80 q0 30 -30 30 h-240 q-30 0 -30 -30 v-80 q0 -30 30 -30 h10 v-140 q0 -40 40 -40z" fill="url(#hc-boucle-olive)" />
    <rect x="20" y="318" width="12" height="20" rx="3" fill="#3A2A1F" />
    <rect x="236" y="318" width="12" height="20" rx="3" fill="#3A2A1F" />
  </g>
);

export const Sideboard = () => (
  <g filter="url(#hc-shadow)">
    <rect x="0" y="0" width="420" height="200" rx="6" fill="url(#hc-herringbone)" />
    <rect x="0" y="0" width="420" height="200" rx="6" fill="none" stroke="#6E4428" strokeWidth="3" />
    <path d="M210 0 v200" stroke="#6E4428" strokeWidth="3" />
    <rect x="22" y="200" width="10" height="52" fill="#B08A62" />
    <rect x="388" y="200" width="10" height="52" fill="#B08A62" />
  </g>
);

export const WavyTable = () => (
  <g filter="url(#hc-shadow)">
    <path d="M0 10 q60 -14 120 0 t120 0 t120 0 l18 10 v24 h-396 v-24z" fill="url(#hc-oak)" />
    <path d="M24 44 l-6 200 h18 l8 -200z M356 44 l8 200 h18 l-6 -200z" fill="url(#hc-oak)" />
    <path d="M60 44 l-2 150 h14 l4 -150z" fill="#B88E60" />
  </g>
);

export const TubChair = () => (
  <g filter="url(#hc-shadow)">
    <path d="M40 0 h180 q60 0 60 70 v150 q0 50 -50 50 h-200 q-50 0 -50 -50 v-150 q0 -70 60 -70z" fill="url(#hc-boucle-cream)" />
    <path d="M60 150 h160" stroke="#BDB4A6" strokeWidth="4" strokeLinecap="round" />
  </g>
);

export const ArchChair = () => (
  <g filter="url(#hc-shadow)">
    <path d="M10 120 a90 90 0 0 1 180 0 v80 h-180z" fill="url(#hc-felt)" />
    <rect x="0" y="196" width="200" height="40" rx="16" fill="url(#hc-felt)" />
    <rect x="16" y="236" width="14" height="110" rx="5" fill="#2F3D55" />
    <rect x="170" y="236" width="14" height="110" rx="5" fill="#2F3D55" />
  </g>
);

export const Stool = () => (
  <g filter="url(#hc-shadow)">
    <ellipse cx="80" cy="22" rx="80" ry="22" fill="url(#hc-velvet)" />
    <rect x="0" y="22" width="160" height="30" fill="url(#hc-velvet)" />
    <ellipse cx="80" cy="52" rx="80" ry="14" fill="#9C5034" />
    <rect x="30" y="60" width="12" height="90" fill="#3A2A1F" />
    <rect x="118" y="60" width="12" height="90" fill="#3A2A1F" />
  </g>
);

// 위치(x,y), 회전, 크기, 깊이(마우스 따라 움직이는 정도), 떠다니는 속도, 이동할 가구
// 배치 규칙: 큼직하게, 일부는 화면 끝에 걸치고 살짝 기울여 재미있게.
// 단, 가구끼리는 겹치지 않게(회전까지 계산해 20~30 정도 간격), 가운데 헤드라인(x 430~1000, y 220~650)과
// 바닥의 굴러가는 의자 자리(y 545 아래)는 비워 둡니다. 색은 모두 크림색(styles.css)이라 굴러가는 의자가 포인트예요.
const ITEMS = [
  // 위쪽 띠: 소파는 위로 걸치고, 스툴은 헤드라인 위에
  { C: ModularSofa, x: 260, y: 0, r: 0, s: 0.9, depth: 12, dur: 9, to: '/shop/sofa', label: '소파' },
  { C: Stool, x: 810, y: 70, r: 6, s: 0.75, depth: 26, dur: 7, to: '/shop/chair', label: '스툴' },
  // 오른쪽: 기울어진 암체어 아래 서랍장(오른쪽 끝에 살짝 잘리게)
  { C: FrameArmchair, x: 1110, y: 20, r: 10, s: 0.8, depth: 20, dur: 8, to: '/shop/chair', label: '암체어' },
  { C: Sideboard, x: 1185, y: 345, r: -3, s: 0.78, depth: 12, dur: 11, to: '/shop/drawer', label: '서랍장' },
  // 왼쪽: 라운지 체어는 왼쪽 끝에 걸치고, 옆에 아치 체어
  { C: LoungeChair, x: -60, y: 175, r: -6, s: 0.85, depth: 16, dur: 10, to: '/shop/chair', label: '라운지 체어' },
  { C: ArchChair, x: 250, y: 250, r: -8, s: 0.6, depth: 24, dur: 7.5, to: '/shop/chair', label: '아치 체어' },
];

export default function HeroCollage() {
  const navigate = useNavigate();
  const [m, setM] = useState({ x: 0, y: 0 });
  const raf = useRef(0);
  // 굴러가는 의자가 읽는 마지막 포인터 위치 (리렌더 없이 공유)
  const pointer = useRef({ x: 0, y: 0, t: 0, active: false });

  const onMove = (e) => {
    pointer.current = { x: e.clientX, y: e.clientY, t: performance.now(), active: true };
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => setM({ x, y }));
  };

  return (
    <section
      className="hero-collage"
      onPointerMove={onMove}
      onPointerLeave={() => {
        setM({ x: 0, y: 0 });
        pointer.current = { ...pointer.current, active: false };
      }}
      aria-label="TONE & ROOM 소개"
    >
      <svg className="hc-art" viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <Patterns />
        <rect width={VB_W} height={VB_H} fill="#3D1D18" filter="url(#hc-grain)" />
        {ITEMS.map(({ C, x, y, r, s, depth, dur, to, label }, i) => (
          <g key={i} style={{ transform: `translate(${m.x * depth}px, ${m.y * depth}px)`, transition: 'transform 0.4s ease-out' }}>
            <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
              <g className="hc-item" style={{ animationDuration: `${dur}s`, animationDelay: `${-i * 1.3}s` }} onClick={() => navigate(to)}>
                <title>{label} 보러 가기</title>
                <C />
              </g>
            </g>
          </g>
        ))}
      </svg>
      <PushScene pointer={pointer} />
      <div className="hc-copy">
        <p className="hc-eyebrow">TONE &amp; ROOM · 맞춤 컬러 가구</p>
        <h1>
          Your Tone,
          <br />
          Your Room.
        </h1>
        <p className="hc-sub">내 방의 치수와 취향 그대로, 하나씩 만드는 컬러 가구</p>
        <div className="row-gap hc-actions">
          <Link to="/shop" className="btn hc-primary">지금 조합해 보기</Link>
          <Link to="/color" className="btn hc-ghost">컬러 둘러보기</Link>
        </div>
      </div>
    </section>
  );
}
