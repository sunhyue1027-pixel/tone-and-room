// 홈 맨 위 히어로: 웜 베이지 벽 위에 화면 폭을 꽉 채운 큰 TONE & ROOM 글자, 그 앞에 린넨 원단과 원목으로
// 오려 낸 가구 실루엣이 놓이고, 바닥 왼쪽에 한 줄 소개와 버튼이 있어요. (h1 제목은 화면 낭독기용)
// 가구는 실제 크기 비율로 바닥에 똑바로 서 있고, 끌어서 원하는 자리로 옮기며 배치해 볼 수 있어요. 두 번 누르면 그 가구로 이동해요.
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
// 소재 무늬 정의: 모든 가구가 한 톤으로 보이도록 원단은 같은 린넨 짜임에 세 가지 웜 뉴트럴(오트 · 샌드 · 클레이),
// 나무는 한 가지 월넛 결과 짙은 테두리색만 써요.
const LINENS = [
  { id: 'oat', base: '#E6DCCB', dark: '#D4C7B2', light: '#F2EBDF' },
  { id: 'sand', base: '#D3BFA2', dark: '#BFA987', light: '#E2D2BA' },
  { id: 'clay', base: '#B98A6C', dark: '#A4775A', light: '#C99D80' },
];
const WOOD_EDGE = '#6B4A33';

export function Patterns() {
  return (
    <defs>
      <filter id="hc-shadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#2a1e15" floodOpacity="0.28" />
      </filter>
      {LINENS.map((l) => (
        <pattern key={l.id} id={`hc-linen-${l.id}`} patternUnits="userSpaceOnUse" width="10" height="10" patternTransform="rotate(-28)">
          <rect width="10" height="10" fill={l.base} />
          <rect width="10" height="1.2" fill={l.dark} />
          <rect y="5" width="10" height="0.7" fill={l.light} />
        </pattern>
      ))}
      <pattern id="hc-wood" patternUnits="userSpaceOnUse" width="220" height="36">
        <rect width="220" height="36" fill="#A0714B" />
        <path d="M0 8 Q55 2 110 9 T220 7" stroke="#8C603D" strokeWidth="2" fill="none" />
        <path d="M0 21 Q60 27 120 20 T220 23" stroke="#B3845B" strokeWidth="1.6" fill="none" />
        <path d="M0 31 Q50 28 100 32 T220 30" stroke="#93673F" strokeWidth="1" fill="none" />
      </pattern>
      {/* 서랍장 문짝처럼 세로로 결이 흐르는 나무 */}
      <pattern id="hc-wood-v" patternUnits="userSpaceOnUse" width="36" height="220">
        <rect width="36" height="220" fill="#A0714B" />
        <path d="M8 0 Q2 55 9 110 T7 220" stroke="#8C603D" strokeWidth="2" fill="none" />
        <path d="M21 0 Q27 60 20 120 T23 220" stroke="#B3845B" strokeWidth="1.6" fill="none" />
        <path d="M31 0 Q28 50 32 100 T30 220" stroke="#93673F" strokeWidth="1" fill="none" />
      </pattern>
    </defs>
  );
}

// ─── 실루엣들 (각자의 좌표계에서 그림) ───
export const ModularSofa = () => (
  <g filter="url(#hc-shadow)">
    <rect x="0" y="0" width="190" height="120" rx="34" fill="url(#hc-linen-oat)" />
    <rect x="182" y="0" width="190" height="120" rx="34" fill="url(#hc-linen-oat)" />
    <rect x="364" y="0" width="190" height="120" rx="34" fill="url(#hc-linen-oat)" />
    <rect x="-20" y="96" width="594" height="110" rx="38" fill="url(#hc-linen-oat)" />
    <path d="M182 110 v80 M364 110 v80" stroke="#CDBFA8" strokeWidth="3" />
    <rect x="10" y="206" width="14" height="22" rx="3" fill={WOOD_EDGE} />
    <rect x="530" y="206" width="14" height="22" rx="3" fill={WOOD_EDGE} />
  </g>
);

export const FrameArmchair = () => (
  <g filter="url(#hc-shadow)">
    <rect x="18" y="0" width="236" height="78" rx="34" fill="url(#hc-linen-sand)" />
    <rect x="0" y="78" width="26" height="246" rx="4" fill="url(#hc-wood)" />
    <rect x="246" y="78" width="26" height="246" rx="4" fill="url(#hc-wood)" />
    <rect x="-6" y="70" width="284" height="22" rx="5" fill="url(#hc-wood)" />
    <rect x="22" y="166" width="228" height="48" rx="20" fill="url(#hc-linen-sand)" />
    <rect x="26" y="214" width="220" height="16" rx="3" fill="url(#hc-wood)" />
  </g>
);

export const LoungeChair = () => (
  <g filter="url(#hc-shadow)">
    <path d="M30 0 h150 q40 0 40 40 v140 h40 q30 0 30 30 v80 q0 30 -30 30 h-240 q-30 0 -30 -30 v-80 q0 -30 30 -30 h10 v-140 q0 -40 40 -40z" fill="url(#hc-linen-clay)" />
    <path d="M60 180 h150" stroke="#A4775A" strokeWidth="3" strokeLinecap="round" />
    <rect x="20" y="318" width="12" height="20" rx="3" fill={WOOD_EDGE} />
    <rect x="236" y="318" width="12" height="20" rx="3" fill={WOOD_EDGE} />
  </g>
);

export const Sideboard = () => (
  <g filter="url(#hc-shadow)">
    <rect x="0" y="0" width="420" height="200" rx="6" fill="url(#hc-wood-v)" />
    <rect x="0" y="0" width="420" height="200" rx="6" fill="none" stroke={WOOD_EDGE} strokeWidth="3" />
    <path d="M210 0 v200" stroke={WOOD_EDGE} strokeWidth="3" />
    <rect x="186" y="90" width="6" height="34" rx="3" fill={WOOD_EDGE} />
    <rect x="228" y="90" width="6" height="34" rx="3" fill={WOOD_EDGE} />
    <rect x="22" y="200" width="10" height="52" fill={WOOD_EDGE} />
    <rect x="388" y="200" width="10" height="52" fill={WOOD_EDGE} />
  </g>
);

export const WavyTable = () => (
  <g filter="url(#hc-shadow)">
    <path d="M0 10 q60 -14 120 0 t120 0 t120 0 l18 10 v24 h-396 v-24z" fill="url(#hc-wood)" />
    {/* 다리는 바닥에 수직으로 */}
    <path d="M14 44 v200 h18 v-200z M346 44 v200 h18 v-200z" fill="url(#hc-wood)" />
    <path d="M62 44 v150 h14 v-150z" fill="#8C603D" />
  </g>
);

export const TubChair = () => (
  <g filter="url(#hc-shadow)">
    <path d="M40 0 h180 q60 0 60 70 v150 q0 50 -50 50 h-200 q-50 0 -50 -50 v-150 q0 -70 60 -70z" fill="url(#hc-linen-oat)" />
    <path d="M60 150 h160" stroke="#CDBFA8" strokeWidth="4" strokeLinecap="round" />
  </g>
);

export const ArchChair = () => (
  <g filter="url(#hc-shadow)">
    <path d="M10 120 a90 90 0 0 1 180 0 v80 h-180z" fill="url(#hc-linen-sand)" />
    <rect x="0" y="196" width="200" height="40" rx="16" fill="url(#hc-linen-sand)" />
    <rect x="16" y="236" width="14" height="110" rx="5" fill={WOOD_EDGE} />
    <rect x="170" y="236" width="14" height="110" rx="5" fill={WOOD_EDGE} />
  </g>
);

export const Stool = () => (
  <g filter="url(#hc-shadow)">
    <ellipse cx="80" cy="22" rx="80" ry="22" fill="url(#hc-linen-clay)" />
    <rect x="0" y="22" width="160" height="30" fill="url(#hc-linen-clay)" />
    <ellipse cx="80" cy="52" rx="80" ry="14" fill="#A4775A" />
    <rect x="30" y="60" width="12" height="90" fill={WOOD_EDGE} />
    <rect x="118" y="60" width="12" height="90" fill={WOOD_EDGE} />
  </g>
);

// ─── 실제 가구 크기로 배치 ───
// 그림마다 실제 높이(cm)를 정해 두고, 모든 가구에 같은 'cm당 크기'를 써서 서로 크기가 실제처럼 맞아요.
// 가구는 기울이지 않고, 벽과 바닥이 만나는 선(히어로 높이의 80%) 위에 똑바로 세워요.
// box: 그림 좌표계에서 가구가 차지하는 범위 [왼쪽 x, 위 y, 폭, 높이]
const ITEMS = [
  { id: 'sideboard', C: Sideboard, cm: 75, box: [0, 0, 420, 252], to: '/shop/drawer', label: '서랍장 (폭 약 125cm)' },
  { id: 'sofa', C: ModularSofa, cm: 80, box: [-20, 0, 594, 228], to: '/shop/sofa', label: '3인 소파 (폭 약 210cm)' },
  { id: 'stool', C: Stool, cm: 45, box: [0, 0, 160, 150], to: '/shop/chair', label: '스툴 (높이 45cm)' },
  { id: 'lounge', C: LoungeChair, cm: 80, box: [-10, 0, 300, 338], to: '/shop/chair', label: '1인 소파 (폭 약 70cm)' },
  { id: 'table', C: WavyTable, cm: 74, box: [-18, -4, 396, 248], to: '/shop/table', label: '식탁 (폭 약 120cm)' },
  { id: 'armchair', C: FrameArmchair, cm: 78, box: [-6, 0, 284, 324], to: '/shop/chair', label: '암체어 (폭 약 68cm)' },
];
const BY_ID = Object.fromEntries(ITEMS.map((it) => [it.id, it]));
const widthCm = (it) => (it.box[2] * it.cm) / it.box[3];
// 한 줄 배치(넓은 화면): 왼쪽부터 순서와 다음 가구까지 간격(cm)
const ROW = [['sideboard', 34], ['sofa', 8], ['stool', 14], ['lounge', 46], ['table', 6], ['armchair', 0]];
// 두 줄 배치(좁은 화면): 뒤쪽 줄은 벽에 붙이고, 앞쪽 줄은 바닥 앞쪽에 (조금 겹쳐 보여 깊이감이 나요)
const BACK = [['sideboard', 16], ['sofa', 0]];
const FRONT = [['lounge', 6], ['stool', 14], ['table', 4], ['armchair', 0]];
// 벽과 바닥이 만나는 높이: 한 줄이면 80%, 두 줄이면 앞 줄이 설 바닥이 넓게 보이도록 62% (CSS 배경도 이 값을 따라가요)
const FLOOR = { row: 0.8, two: 0.62 };

const rowCm = (row) => row.reduce((t, [id, gap]) => t + widthCm(BY_ID[id]) + gap, 0);

// 화면에 실제로 보이는 viewBox 영역(slice라 위아래나 좌우가 잘려요)에 맞춰 가구 자리와 크기를 계산
function computeLayout(VB_W, VB_H, view) {
  const k0 = Math.max(view.w / VB_W, view.h / VB_H) || 1;
  const vw = view.w / k0;
  const vh = view.h / k0;
  const left = (VB_W - vw) / 2;
  const top = (VB_H - vh) / 2;
  const kind = vw / vh >= 1.35 ? 'row' : 'two';
  const floor = FLOOR[kind];
  const floorY = top + vh * floor;
  const margin = vw * 0.045;
  const out = {};
  const place = (row, k, bottom, shift = 0) => {
    const total = rowCm(row) * k;
    let x = left + (vw - total) / 2 + shift;
    for (const [id, gap] of row) {
      const it = BY_ID[id];
      const s = (it.cm * k) / it.box[3];
      out[id] = { x: x - it.box[0] * s, y: bottom - (it.box[1] + it.box[3]) * s, s };
      x += widthCm(it) * k + gap * k;
    }
  };
  if (kind === 'row') {
    // 넓은 화면: 모두 벽에 붙여 한 줄로
    const k = Math.min(2.4, (vw - margin * 2) / rowCm(ROW));
    place(ROW, k, floorY);
  } else {
    // 좁은 화면: 뒤 줄은 벽에 붙이고, 앞 줄은 바닥 앞쪽으로
    const k = Math.min((vw - margin * 2) / rowCm(BACK), (vw - margin * 2) / rowCm(FRONT), 2.4);
    place(BACK, k, floorY);
    // 앞 줄은 바닥 위 앞쪽에 (뒤 줄과 겹치지 않을 만큼 앞으로)
    place(FRONT, k, floorY + vh * (1 - floor) * 0.55);
  }
  return { items: out, floor };
}

// 끌어서 옮긴 자리는 '처음 자리에서 얼마나 옮겼는지'로 저장해요 (화면 크기가 바뀌어도 자연스럽게)
const storeKey = (mode) => `tone-and-room:hero-layout-v5${mode === 'mobile' ? '-mobile' : ''}`;
function loadMoves(mode) {
  try {
    const saved = JSON.parse(localStorage.getItem(storeKey(mode)));
    if (saved && typeof saved === 'object') return saved;
  } catch {
    /* 저장된 배치가 없거나 깨졌으면 처음 배치로 */
  }
  return {};
}

// 히어로 svg의 실제 크기 (가구 배치 계산용)
function useSize(ref, fallback) {
  const [size, setSize] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      if (width && height) setSize({ w: width, h: height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

export default function HeroCollage() {
  const navigate = useNavigate();
  const svgRef = useRef(null);
  const mode = useMode();
  const [VB_W, VB_H] = VIEW[mode];
  const view = useSize(svgRef, { w: VB_W, h: VB_H });
  const { items: base, floor } = computeLayout(VB_W, VB_H, view);
  const [moves, setMoves] = useState(() => loadMoves(mode));
  const [movesMode, setMovesMode] = useState(mode);
  // 화면 폭이 바뀌어 PC ↔ 모바일이 바뀌면 그 화면의 배치를 불러와요
  if (movesMode !== mode) {
    setMovesMode(mode);
    setMoves(loadMoves(mode));
  }
  const pos = Object.fromEntries(ITEMS.map((it) => {
    const b = base[it.id];
    const m = moves[it.id];
    return [it.id, { x: b.x + (m?.dx || 0), y: b.y + (m?.dy || 0), s: b.s }];
  }));
  // 나중에 옮긴 가구가 위로 오도록 그리는 순서
  const [order, setOrder] = useState(() => ITEMS.map((it) => it.id));
  const [dragging, setDragging] = useState(null);
  const drag = useRef(null);
  const moved = Object.keys(moves).length > 0;

  useEffect(() => {
    try {
      if (movesMode === mode) localStorage.setItem(storeKey(mode), JSON.stringify(moves));
    } catch {
      /* 저장 공간을 못 쓰면 이번 방문에서만 유지 */
    }
  }, [moves, mode, movesMode]);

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
    drag.current = { id, dx: p.x - pos[id].x, dy: p.y - pos[id].y, bx: base[id].x, by: base[id].y };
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
    setMoves((prev) => ({ ...prev, [d.id]: { dx: x - d.bx, dy: y - d.by } }));
  };
  const onUp = () => {
    drag.current = null;
    setDragging(null);
  };

  return (
    <section className="hero-collage" aria-label="TONE & ROOM 소개" style={{ '--floor': `${floor * 100}%` }}>
      <h1 className="sr-only">TONE &amp; ROOM · 내 방의 치수와 취향 그대로 만드는 맞춤 컬러 가구</h1>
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
          const { C, to, label } = ITEMS[i];
          const { x, y, s } = pos[id];
          return (
            <g key={id} transform={`translate(${x} ${y}) scale(${s})`}>
              {/* 마우스를 올리면 살짝 커져서 움직일 수 있다는 걸 알려 줘요 (떠다니는 움직임과 따로 겹치도록 한 겹 더) */}
              <g className={`hc-grab${dragging === id ? ' dragging' : ''}`}>
                <g
                  className={`hc-item${dragging === id ? ' dragging' : ''}`}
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
      {/* 왼쪽 아래 바닥 위: 한 줄 소개 + 버튼 */}
      <div className="hc-cta">
        <p>치수와 색을 골라 한 점씩 만드는 맞춤 가구</p>
        <Link to="/shop" className="btn hc-primary">조합해 보기 →</Link>
      </div>
      <div className="hc-arrange">
        <span>가구를 끌어서 내 방처럼 배치해 보세요</span>
        {moved && (
          <button type="button" onClick={() => setMoves({})}>
            처음 배치로
          </button>
        )}
      </div>
    </section>
  );
}
