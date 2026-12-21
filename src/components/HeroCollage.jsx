// 홈 맨 위 히어로: 웜 베이지 벽 위에 화면 폭을 꽉 채운 큰 TONE & ROOM 글자, 그 앞에 3D로 렌더링한
// 실물 같은 가구 누끼(서랍장 · 버섯 램프 2종 · 소파 · 받침 커피 테이블 · 암체어 · 식탁)가 놓이고,
// 가구마다 부분별로 다른 컬러를 입혀 '색을 고르는 가구'라는 점이 바로 보이게 했어요. 벽엔 아치, 바닥은 체커 무늬예요. 바닥 왼쪽에 한 줄 소개와 버튼이 있어요. (h1 제목은 화면 낭독기용)
// 가구는 모두 정면을 보고 거실처럼 놓여요: 벽 쪽에 서랍장 · 플로어 램프 · 소파 · 식탁, 앞쪽에 커피 테이블과 암체어.
// 끌어서 원하는 자리로 옮겨 볼 수 있고(이 브라우저에 저장), 두 번 누르면 그 가구 페이지로 이동해요.
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
// 벽 쪽 줄: 왼쪽부터 순서와 다음 가구까지 간격(cm). 테이블 램프는 서랍장 위에 놓여요
const BACK = [['sideboard', 14], ['floorlamp', 10], ['sofa', 96], ['table', 0]];
// 벽과 바닥이 만나는 높이 (CSS 배경도 이 값을 따라가요). 앞쪽 가구가 설 바닥이 보이도록 넉넉히
const FLOOR = { wide: 0.7, tall: 0.6 };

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
  const k = Math.min(2.4, (vw - margin * 2) / rowCm(BACK));
  let x = left + (vw - rowCm(BACK) * k) / 2;
  for (const [id, gap] of BACK) {
    const wc = widthCm(BY_ID[id]) * k;
    stand(id, x + wc / 2, floorY, k);
    x += wc + gap * k;
  }
  // 앞쪽: 소파 앞 커피 테이블, 소파와 식탁 사이 앞쪽에 암체어 (조금 아래 = 더 앞)
  const front = floorY + Math.min(vh * (1 - floor) * 0.42, 70 * k);
  const so = out.sofa;
  const tb = out.table;
  stand('coffeetable', so.x + so.w / 2, front, k);
  stand('armchair', (so.x + so.w + tb.x) / 2, front, k);
  const sb = out.sideboard;
  stand('tablelamp', sb.x + sb.w * 0.7, sb.y + sb.h * 0.06, k);
  // 벽에 칠한 아치: 서랍장 뒤(테라코타) · 식탁 뒤(하늘색)
  const arch = (id, wCm, hCm, color) => {
    const it = out[id];
    // 화면 위로 넘치지 않게 높이를 제한해요
    const w = wCm * k, h = Math.min(hCm * k, floorY - top - vh * 0.12);
    return { x: it.x + it.w / 2 - w / 2, y: floorY - h, w, h, color };
  };
  const arches = [arch('sideboard', 160, 215, '#cf8466'), arch('table', 170, 200, '#aebfcc')];
  return { items: out, floor, arches };
}

// 끌어서 옮긴 자리는 '처음 자리에서 얼마나 옮겼는지'로 저장해요 (화면 크기가 바뀌어도 자연스럽게)
const storeKey = (mode) => `tone-and-room:hero-layout-v7${mode === 'mobile' ? '-mobile' : ''}`;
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

// 처음 그리는 순서: 벽 쪽 가구 → 서랍장 위 램프 → 앞쪽 가구 (나중에 옮긴 가구가 맨 위로 와요)
const ORDER = ['sideboard', 'tablelamp', 'floorlamp', 'sofa', 'table', 'coffeetable', 'armchair'];

export default function HeroCollage() {
  const navigate = useNavigate();
  const svgRef = useRef(null);
  const mode = useMode();
  const [VB_W, VB_H] = VIEW[mode];
  const view = useSize(svgRef, { w: VB_W, h: VB_H });
  const { items: base, floor, arches } = computeLayout(VB_W, VB_H, view);
  const [moves, setMoves] = useState(() => loadMoves(mode));
  const [movesMode, setMovesMode] = useState(mode);
  // 화면 폭이 바뀌어 PC ↔ 모바일이 바뀌면 그 화면의 배치를 불러와요
  if (movesMode !== mode) {
    setMovesMode(mode);
    setMoves(loadMoves(mode));
  }
  const pos = Object.fromEntries(ORDER.map((id) => {
    const b = base[id];
    const m = moves[id];
    return [id, { ...b, x: b.x + (m?.dx || 0), y: b.y + (m?.dy || 0) }];
  }));
  const [order, setOrder] = useState(ORDER);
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
    const k = VB_W / 1440 + 0.25;
    const x = Math.min(VB_W - 80 * k, Math.max(-260 * k, p.x - d.dx));
    const y = Math.min(VB_H - 60 * k, Math.max(-160 * k, p.y - d.dy));
    setMoves((prev) => ({ ...prev, [d.id]: { dx: x - d.bx, dy: y - d.by } }));
  };
  const onUp = () => {
    drag.current = null;
    setDragging(null);
  };
  // 키보드: 화살표로 옮기고 Enter로 보러 가기
  const onKey = (id, to) => (e) => {
    const step = e.shiftKey ? 40 : 12;
    const dir = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (dir) {
      e.preventDefault();
      setMoves((prev) => {
        const m = prev[id] || { dx: 0, dy: 0 };
        return { ...prev, [id]: { dx: m.dx + dir[0], dy: m.dy + dir[1] } };
      });
    } else if (e.key === 'Enter') {
      navigate(to);
    }
  };

  return (
    <section className="hero-collage" aria-label="TONE & ROOM 소개" style={{ '--floor': `${floor * 100}%` }}>
      <h1 className="sr-only">TONE &amp; ROOM · 내 방의 치수와 취향 그대로 만드는 맞춤 컬러 가구</h1>
      {/* 바닥(체커 무늬)은 CSS, 벽에 칠한 아치는 큰 글자 뒤, 가구(svg)는 글자 앞에 놓여요 */}
      <div className="hc-decor" aria-hidden="true" />
      <svg className="hc-arches" viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {arches.map((a, i) => (
          <path key={i} d={`M${a.x} ${a.y + a.h} V${a.y + a.w / 2} A${a.w / 2} ${a.w / 2} 0 0 1 ${a.x + a.w} ${a.y + a.w / 2} V${a.y + a.h} Z`} fill={a.color} />
        ))}
      </svg>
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
        {order.map((id) => {
          const { cut, to, label } = BY_ID[id];
          const { x, y, w, h } = pos[id];
          return (
            <g key={id} transform={`translate(${x} ${y})`}>
              <g className={`hc-grab${dragging === id ? ' dragging' : ''}`}>
                <g
                  className={`hc-item${dragging === id ? ' dragging' : ''}`}
                  onPointerDown={onDown(id)}
                  onDoubleClick={() => navigate(to)}
                  onKeyDown={onKey(id, to)}
                  tabIndex={0}
                  role="img"
                  aria-label={`${label}: 끌어서(또는 화살표 키로) 옮기고, 두 번 누르면(Enter) 보러 가기`}
                >
                  <title>{label} · 끌어서 옮기기 / 두 번 누르면 보러 가기</title>
                  <image href={photo(cut)} width={w} height={h} preserveAspectRatio="none" />
                </g>
              </g>
            </g>
          );
        })}
      </svg>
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
