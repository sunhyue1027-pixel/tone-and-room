// 홈 맨 위 히어로: 웜 베이지 벽 위에 화면 폭을 꽉 채운 큰 TONE & ROOM 글자, 그 앞에 3D로 렌더링한
// 실물 같은 가구 누끼(서랍장 · 버섯 램프 2종 · 소파 · 받침 커피 테이블 · 암체어 · 식탁)가 놓이고,
// 가구마다 부분별로 다른 컬러를 입혀 '색을 고르는 가구'라는 점이 바로 보이게 했어요. 벽엔 아치, 바닥은 체커 무늬예요. 바닥 왼쪽에 한 줄 소개와 버튼이 있어요. (h1 제목은 화면 낭독기용)
// 가구는 실제 크기 비율로 바닥선 위에 한 줄로 가지런히 서 있고, 누르면 그 가구 페이지로 이동해요.
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import CUTS from '../data/cutouts.json';
import { photo } from '../data/photos.js';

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
// 누끼마다 '이미지 높이가 실제로 몇 cm인지'(cmH)와 바닥선 위치(floorY)를 렌더링할 때 재 두었어요 (src/data/cutouts.json).
// 모든 가구에 같은 'cm당 크기'를 써서 서로 크기가 실제처럼 맞고, 바닥선을 벽과 바닥이 만나는 선에 맞춰 세워요.
const ITEMS = [
  { id: 'sideboard', cut: 'cut-sideboard', to: '/shop/drawer', label: '서랍장 (폭 125cm)' },
  { id: 'tablelamp', cut: 'cut-tablelamp', to: '/shop/drawer', label: '버섯 테이블 램프', on: 'sideboard' },
  { id: 'floorlamp', cut: 'cut-floorlamp', to: '/shop/sofa', label: '버섯 플로어 램프' },
  { id: 'sofa', cut: 'cut-sofa', to: '/shop/sofa', label: '3인 소파 (폭 210cm)' },
  { id: 'coffeetable', cut: 'cut-coffeetable', to: '/shop/table', label: '받침 커피 테이블 (지름 90cm)', front: 'sofa' },
  { id: 'armchair', cut: 'cut-armchair', to: '/shop/chair', label: '암체어 (폭 62cm)' },
  { id: 'table', cut: 'cut-table', to: '/shop/table', label: '식탁 (폭 120cm)' },
];
const BY_ID = Object.fromEntries(ITEMS.map((it) => [it.id, it]));
const meta = (it) => CUTS[it.cut];
// 이미지 폭(cm) · 가구 자체 폭(이미지 양옆 여백 5%씩을 뺀 값)
const imgWcm = (it) => (meta(it).cmH * meta(it).w) / meta(it).h;
const widthCm = (it) => imgWcm(it) / 1.1;
// 한 줄 배치: 왼쪽부터 순서와 다음 가구까지 간격(cm). 테이블 램프는 서랍장 위에 놓여요
const ROW = [['sideboard', 16], ['floorlamp', 6], ['sofa', 14], ['coffeetable', 26], ['armchair', 26], ['table', 0]];
// 벽과 바닥이 만나는 높이 (CSS 배경도 이 값을 따라가요). 세로로 긴 휴대폰 화면은 가구가 가운데쯤 오도록 조금 위로
const FLOOR = { wide: 0.8, tall: 0.66 };

const rowCm = (row) => row.reduce((t, [id, gap]) => t + widthCm(BY_ID[id]) + gap, 0);

// 화면에 실제로 보이는 viewBox 영역(slice라 위아래나 좌우가 잘려요)에 맞춰 가구 자리와 크기를 계산
function computeLayout(VB_W, VB_H, view) {
  const k0 = Math.max(view.w / VB_W, view.h / VB_H) || 1;
  const vw = view.w / k0;
  const vh = view.h / k0;
  const left = (VB_W - vw) / 2;
  const top = (VB_H - vh) / 2;
  const floor = vw / vh >= 1 ? FLOOR.wide : FLOOR.tall;
  const floorY = top + vh * floor;
  const margin = vw * 0.04;
  const out = {};
  // 가구 하나를 바닥선 bottom 위, 가운데 cx 에 세워요 (k: cm당 크기)
  const stand = (id, cx, bottom, k) => {
    const m = meta(BY_ID[id]);
    const h = m.cmH * k;
    const w = (h * m.w) / m.h;
    out[id] = { x: cx - w / 2, y: bottom - h * m.floorY, w, h };
  };
  const k = Math.min(2.6, (vw - margin * 2) / rowCm(ROW));
  let x = left + (vw - rowCm(ROW) * k) / 2;
  for (const [id, gap] of ROW) {
    const wc = widthCm(BY_ID[id]) * k;
    stand(id, x + wc / 2, floorY, k);
    x += wc + gap * k;
  }
  const sb = out.sideboard;
  stand('tablelamp', sb.x + sb.w * 0.7, sb.y + sb.h * 0.115, k);
  // 벽에 칠한 아치: 서랍장 뒤(테라코타) · 식탁 뒤(하늘색)
  const arch = (id, wCm, hCm, color) => {
    const it = out[id];
    const w = wCm * k, h = hCm * k;
    return { x: it.x + it.w / 2 - w / 2, y: floorY - h, w, h, color };
  };
  const arches = [arch('sideboard', 160, 215, '#cf8466'), arch('table', 170, 200, '#aebfcc')];
  return { items: out, floor, arches };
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

// 그리는 순서: 서랍장 위 램프가 서랍장보다 위에 오도록
const ORDER = ['sideboard', 'tablelamp', 'floorlamp', 'sofa', 'coffeetable', 'armchair', 'table'];

export default function HeroCollage() {
  const navigate = useNavigate();
  const svgRef = useRef(null);
  const mode = useMode();
  const [VB_W, VB_H] = VIEW[mode];
  const view = useSize(svgRef, { w: VB_W, h: VB_H });
  const { items, floor, arches } = computeLayout(VB_W, VB_H, view);

  return (
    <section className="hero-collage" aria-label="TONE & ROOM 소개" style={{ '--floor': `${floor * 100}%` }}>
      <h1 className="sr-only">TONE &amp; ROOM · 내 방의 치수와 취향 그대로 만드는 맞춤 컬러 가구</h1>
      {/* 바닥(체커 무늬)은 CSS, 큰 글자는 그 위, 아치와 가구(svg)는 글자 앞에 놓여요 */}
      <div className="hc-decor" aria-hidden="true" />
      {/* 벽에 칠한 아치는 큰 글자 뒤에 */}
      <svg className="hc-arches" viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {arches.map((a, i) => (
          <path key={i} d={`M${a.x} ${a.y + a.h} V${a.y + a.w / 2} A${a.w / 2} ${a.w / 2} 0 0 1 ${a.x + a.w} ${a.y + a.w / 2} V${a.y + a.h} Z`} fill={a.color} />
        ))}
      </svg>
      <p className="hc-wordmark" aria-hidden="true">TONE&amp;ROOM</p>
      <svg ref={svgRef} className="hc-art" viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="xMidYMid slice">
        {ORDER.map((id) => {
          const { cut, to, label } = BY_ID[id];
          const { x, y, w, h } = items[id];
          const go = () => navigate(to);
          return (
            <g key={id} transform={`translate(${x} ${y})`}>
              <g className="hc-grab">
                <g
                  className="hc-item"
                  role="link"
                  tabIndex={0}
                  aria-label={`${label} 보러 가기`}
                  onClick={go}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      go();
                    }
                  }}
                >
                  <title>{label}</title>
                  <image href={photo(cut)} width={w} height={h} preserveAspectRatio="none" />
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
    </section>
  );
}
