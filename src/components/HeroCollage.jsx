// 홈 맨 위 히어로: 웜 베이지 벽 위에 화면 폭을 꽉 채운 큰 TONE & ROOM 글자, 그 앞에 여러 소재(부클레·원목·리넨)로
// 오려 낸 가구 실루엣이 놓이고, 왼쪽 아래 작은 카드에 헤드라인과 버튼이 있어요.
// 가구는 천천히 떠다니고, 끌어서 원하는 자리로 옮기며 배치해 볼 수 있어요. 두 번 누르면 그 가구로 이동해요.
// 옮긴 배치는 이 브라우저에 저장되고, '처음 배치로'를 누르면 되돌아가요.
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

// PC는 가로로 넓은 판(1440×820), 모바일은 세로로 긴 판(600×1000)에 따로 배치해요
const VIEW = { desk: [1440, 820], mobile: [600, 1000] };
const MOBILE_QUERY = '(max-width: 760px)';
function useMode() {
  const get = () => (typeof window !== 'undefined' && window.matchMedia?.(MOBILE_QUERY).matches ? 'mobile' : 'desk');
  const [mode, setMode] = useState(get);
  useEffect(() => {
    const mq = window.matchMedia?.(MOBILE_QUERY);
    if (!mq) return undefined;
    const on = () => setMode(get());
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return mode;
}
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
    <rect x="18" y="0" width="236" height="78" rx="34" fill="url(#hc-velvet)" />
    <rect x="0" y="78" width="26" height="246" rx="4" fill="url(#hc-sheesham)" />
    <rect x="246" y="78" width="26" height="246" rx="4" fill="url(#hc-sheesham)" />
    <rect x="-6" y="70" width="284" height="22" rx="5" fill="url(#hc-sheesham)" />
    <rect x="22" y="166" width="228" height="48" rx="20" fill="url(#hc-velvet)" />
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

// 처음 배치: desk = PC, mobile = 휴대폰. [x, y, 회전, 크기]
// PC: 위쪽 큰 글자의 아랫부분에 살짝 걸치게 가운데~오른쪽에 모아 두고, 왼쪽 아래 카드 자리는 비워 둡니다.
// 모바일: 위 글자와 아래 카드 사이 띠에 두 줄로, 모두 화면 안에 보이게.
const ITEMS = [
  { id: 'sofa', C: ModularSofa, desk: [800, 300, 0, 0.78], mobile: [40, 170, 0, 0.42], dur: 9, to: '/shop/sofa', label: '소파' },
  { id: 'stool', C: Stool, desk: [745, 540, 6, 0.62], mobile: [320, 200, 6, 0.45], dur: 7, to: '/shop/chair', label: '스툴' },
  { id: 'armchair', C: FrameArmchair, desk: [1200, 380, 8, 0.72], mobile: [420, 150, 8, 0.4], dur: 8, to: '/shop/chair', label: '암체어' },
  { id: 'sideboard', C: Sideboard, desk: [60, 330, -2, 0.72], mobile: [400, 360, -3, 0.38], dur: 11, to: '/shop/drawer', label: '서랍장' },
  { id: 'lounge', C: LoungeChair, desk: [430, 330, -4, 0.98], mobile: [20, 320, -5, 0.5], dur: 10, to: '/shop/chair', label: '라운지 체어' },
  { id: 'table', C: WavyTable, desk: [880, 520, 0, 0.62], mobile: [200, 400, 0, 0.42], dur: 12, to: '/shop/table', label: '식탁' },
];

// 배치를 바꿨으니 예전에 저장된 자리는 쓰지 않도록 이름에 v2 를 붙였어요
const storeKey = (mode) => `tone-and-room:hero-layout-v2${mode === 'mobile' ? '-mobile' : ''}`;
const initialLayout = (mode) => Object.fromEntries(ITEMS.map((it) => [it.id, { x: it[mode][0], y: it[mode][1] }]));
function loadLayout(mode) {
  try {
    const saved = JSON.parse(localStorage.getItem(storeKey(mode)));
    if (saved && ITEMS.every((it) => Number.isFinite(saved[it.id]?.x) && Number.isFinite(saved[it.id]?.y))) return saved;
  } catch {
    /* 저장된 배치가 없거나 깨졌으면 처음 배치로 */
  }
  return initialLayout(mode);
}

export default function HeroCollage() {
  const navigate = useNavigate();
  const svgRef = useRef(null);
  const mode = useMode();
  const [VB_W, VB_H] = VIEW[mode];
  const [pos, setPos] = useState(() => loadLayout(mode));
  const [posMode, setPosMode] = useState(mode);
  // 화면 폭이 바뀌어 PC ↔ 모바일이 바뀌면 그 화면의 배치를 불러와요
  if (posMode !== mode) {
    setPosMode(mode);
    setPos(loadLayout(mode));
  }
  // 나중에 옮긴 가구가 위로 오도록 그리는 순서
  const [order, setOrder] = useState(() => ITEMS.map((it) => it.id));
  const [dragging, setDragging] = useState(null);
  const drag = useRef(null);
  const moved = JSON.stringify(pos) !== JSON.stringify(initialLayout(mode));

  useEffect(() => {
    try {
      if (posMode === mode) localStorage.setItem(storeKey(mode), JSON.stringify(pos));
    } catch {
      /* 저장 공간을 못 쓰면 이번 방문에서만 유지 */
    }
  }, [pos, mode, posMode]);

  // 화면 좌표 → SVG(viewBox) 좌표
  const toSvg = (e) => {
    const svg = svgRef.current;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  };

  const onDown = (id) => (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = toSvg(e);
    drag.current = { id, dx: p.x - pos[id].x, dy: p.y - pos[id].y };
    setDragging(id);
    setOrder((o) => [...o.filter((k) => k !== id), id]);
  };
  const onMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const p = toSvg(e);
    // 화면 밖으로 완전히 빠지지 않게 살짝만 걸칠 수 있도록 제한
    const k = VB_W / 1440 + 0.25; // 모바일 판은 작아서 걸칠 수 있는 폭도 줄여요
    const x = Math.min(VB_W - 80 * k, Math.max(-260 * k, p.x - d.dx));
    const y = Math.min(VB_H - 60 * k, Math.max(-160 * k, p.y - d.dy));
    setPos((prev) => ({ ...prev, [d.id]: { x, y } }));
  };
  const onUp = () => {
    drag.current = null;
    setDragging(null);
  };

  return (
    <section className="hero-collage" aria-label="TONE & ROOM 소개">
      {/* 벽 · 바닥은 CSS 배경, 큰 글자는 그 위, 가구(svg)는 글자 앞에 놓여요 */}
      <p className="hc-wordmark" aria-hidden="true">TONE&amp;ROOM</p>
      <svg
        ref={svgRef}
        className="hc-art"
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        preserveAspectRatio="xMidYMid slice"
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <Patterns />
        {order.map((id) => {
          const i = ITEMS.findIndex((it) => it.id === id);
          const { C, dur, to, label } = ITEMS[i];
          const [, , r, s] = ITEMS[i][mode];
          const { x, y } = pos[id];
          return (
            <g key={id} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
              {/* 마우스를 올리면 살짝 커져서 움직일 수 있다는 걸 알려 줘요 (떠다니는 움직임과 따로 겹치도록 한 겹 더) */}
              <g className={`hc-grab${dragging === id ? ' dragging' : ''}`}>
                <g
                  className={`hc-item${dragging === id ? ' dragging' : ''}`}
                  style={{ animationDuration: `${dur}s`, animationDelay: `${-i * 1.3}s` }}
                  onPointerDown={onDown(id)}
                  onDoubleClick={() => navigate(to)}
                  role="img"
                  aria-label={`${label}: 끌어서 옮기고, 두 번 누르면 보러 가기`}
                >
                  <title>{label} · 끌어서 옮기기 / 두 번 누르면 보러 가기</title>
                  <C />
                </g>
              </g>
            </g>
          );
        })}
      </svg>
      <div className="hc-copy">
        <p className="hc-eyebrow">맞춤 컬러 가구</p>
        <h1>Your Tone,<br />Your Room.</h1>
        <p className="hc-sub">내 방의 치수와 취향 그대로, 한 점씩 만드는 컬러 가구</p>
        <div className="row-gap hc-actions">
          <Link to="/shop" className="btn hc-primary">지금 조합해 보기</Link>
          <Link to="/color" className="btn hc-ghost">컬러 둘러보기</Link>
        </div>
      </div>
      <div className="hc-arrange">
        <span>가구를 끌어서 내 방처럼 배치해 보세요</span>
        {moved && (
          <button type="button" onClick={() => setPos(initialLayout(mode))}>
            처음 배치로
          </button>
        )}
      </div>
    </section>
  );
}
