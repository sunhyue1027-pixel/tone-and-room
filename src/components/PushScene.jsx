// 홈 히어로 바닥의 작은 장면: 왼쪽 끝에 사람이 작게 가만히 서 있고(손은 몸 가까이),
// 바퀴 달린 의자가 마우스를 따라 굴러가요. 사람이 밀어 보낸 것처럼 미끄러지다가 서고,
// 마우스를 사람 쪽으로 가져가면 다시 손 앞으로 돌아와요. 바퀴는 굴러간 거리만큼 돌고, 의자는 출발·정지 때 살짝 기울어요.
// 마우스가 없거나(터치) 한동안 움직이지 않으면 혼자 천천히 왔다 갔다 합니다.
// 장면은 히어로의 왼쪽 아래 모서리에 붙은 별도 레이어라, 화면 비율이 달라도 사람·바닥이 잘리지 않아요.
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

// 좌표 단위: 히어로 높이 = 820 (화면이 좁으면 가로가 최소 1100이 되도록 전체를 줄여요)
const BASE_H = 820;
const MIN_W = 1100;
const FLOOR_GAP = 46;
// 주인공은 의자: 사람은 작게, 화면 왼쪽 끝에 살짝 걸치게 둡니다
const PERSON_X = -14;
const PERSON_S = 0.66;
const CHAIR_S = 0.84;
// 사람 손(사람 좌표계, 팔을 몸 쪽으로 당긴 자세)과 의자 등받이(의자 좌표계)
const HAND = [184, 150];
const GRIP = [-100, -200];
const WHEEL_R = 15;

const handX = PERSON_X + HAND[0] * PERSON_S;
const CHAIR_REST = handX - GRIP[0] * CHAIR_S;

function sizeFor(el) {
  const w = el?.clientWidth || 1440;
  const h = el?.clientHeight || 820;
  let vw = (BASE_H * w) / h;
  let vh = BASE_H;
  if (vw < MIN_W) {
    vw = MIN_W;
    vh = (MIN_W * h) / w;
  }
  return { w: vw, h: vh, floor: vh - FLOOR_GAP, max: vw - 110 };
}

function Person() {
  // 오른쪽을 보고 서서, 팔꿈치를 굽혀 손을 몸 가까이에 둔 사람 (발바닥이 y=380)
  return (
    <g filter="url(#hc-shadow)" opacity="0.88">
      {/* 뒤쪽 팔 */}
      <path d="M108 112 Q122 168 178 156" stroke="#B7AC99" strokeWidth="24" strokeLinecap="round" fill="none" />
      <circle cx="180" cy="156" r="12" fill="#C99872" />
      {/* 다리 */}
      <path d="M84 206 L50 364" stroke="#2F3D55" strokeWidth="36" strokeLinecap="round" />
      <path d="M96 206 L124 364" stroke="#2F3D55" strokeWidth="36" strokeLinecap="round" />
      <rect x="22" y="356" width="56" height="24" rx="11" fill="#EDE7DC" />
      <rect x="104" y="356" width="58" height="24" rx="11" fill="#EDE7DC" />
      {/* 몸통 (니트) */}
      <path d="M58 222 Q52 142 88 94 Q114 76 138 92 Q148 150 124 226 Z" fill="url(#hc-boucle-cream)" />
      {/* 목·머리 */}
      <rect x="116" y="70" width="18" height="24" rx="6" fill="#C99872" transform="rotate(14 125 82)" />
      <circle cx="136" cy="54" r="30" fill="#D9A67F" />
      <path d="M106 58 Q102 20 138 22 Q168 22 166 46 Q150 36 132 42 Q122 52 124 70 Q112 72 106 58 Z" fill="#8A4B2A" />
      <circle cx="104" cy="40" r="14" fill="#8A4B2A" />
      {/* 앞쪽 팔 */}
      <path d="M118 108 Q132 160 182 150" stroke="#E9E1D4" strokeWidth="25" strokeLinecap="round" fill="none" />
      <circle cx="185" cy="150" r="12.5" fill="#D9A67F" />
    </g>
  );
}

function Wheel({ x, wheelRef }) {
  return (
    <g transform={`translate(${x} ${-WHEEL_R})`}>
      <g ref={wheelRef}>
        <circle r={WHEEL_R} fill="#2B211C" stroke="#D9CFC0" strokeWidth="3" />
        <path d={`M${-WHEEL_R + 4} 0 H${WHEEL_R - 4} M0 ${-WHEEL_R + 4} V${WHEEL_R - 4}`} stroke="#D9CFC0" strokeWidth="2.5" strokeLinecap="round" />
        <circle r="3.5" fill="#D9CFC0" />
      </g>
    </g>
  );
}

function RollingChair({ wheelRefs }) {
  // 옆에서 본 바퀴 의자. 원점이 바닥 가운데, 등받이가 왼쪽(사람 쪽)
  return (
    <g filter="url(#hc-shadow)">
      {/* 다리(별 모양 받침) */}
      <path d="M0 -44 L-66 -28 M0 -44 L66 -28 M0 -44 L-24 -26 M0 -44 L24 -26" stroke="#CFC4B1" strokeWidth="9" strokeLinecap="round" />
      {/* 가스 실린더 */}
      <rect x="-7" y="-116" width="14" height="74" rx="4" fill="#B8AC98" />
      <rect x="-11" y="-120" width="22" height="16" rx="5" fill="#8F8372" />
      {/* 등받이 지지대 */}
      <path d="M-6 -124 Q-62 -122 -70 -160" stroke="#8F8372" strokeWidth="10" fill="none" strokeLinecap="round" />
      {/* 등받이 */}
      <rect x="-104" y="-252" width="44" height="114" rx="20" fill="url(#hc-velvet)" transform="rotate(-8 -82 -195)" />
      {/* 좌석 */}
      <rect x="-74" y="-148" width="158" height="34" rx="16" fill="url(#hc-velvet)" />
      <rect x="-66" y="-118" width="140" height="8" rx="4" fill="#9C5034" />
      <Wheel x={-62} wheelRef={wheelRefs[0]} />
      <Wheel x={62} wheelRef={wheelRefs[1]} />
    </g>
  );
}

// 화면 좌표 → SVG(viewBox) 좌표의 x
function toViewBoxX(svg, clientX, clientY) {
  const ctm = svg?.getScreenCTM();
  if (!ctm) return null;
  const pt = new DOMPoint(clientX, clientY).matrixTransform(ctm.inverse());
  return pt.x;
}

export default function PushScene({ pointer }) {
  const navigate = useNavigate();
  const svgRef = useRef(null);
  const chairRef = useRef(null);
  const tiltRef = useRef(null);
  const shadowRef = useRef(null);
  const wheelRefs = [useRef(null), useRef(null)];
  const [size, setSize] = useState(() => sizeFor(null));
  const sizeRef = useRef(size);

  // 히어로 크기가 바뀌면 좌표계(가로 폭·바닥 높이)를 다시 맞춰요
  useEffect(() => {
    const el = svgRef.current?.parentElement;
    if (!el) return undefined;
    const update = () => {
      const s = sizeFor(el);
      sizeRef.current = s;
      setSize(s);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const st = { x: CHAIR_REST, v: 0, angle: 0, tilt: 0 };
    let raf = 0;
    let visible = true;
    const start = performance.now();

    const render = () => {
      const { floor } = sizeRef.current;
      chairRef.current?.setAttribute('transform', `translate(${st.x.toFixed(2)} ${floor})`);
      tiltRef.current?.setAttribute('transform', `rotate(${st.tilt.toFixed(2)})`);
      shadowRef.current?.setAttribute('cx', st.x.toFixed(2));
      const deg = (st.angle * 180) / Math.PI;
      wheelRefs.forEach((r) => r.current?.setAttribute('transform', `rotate(${deg.toFixed(1)})`));
    };

    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      const { max } = sizeRef.current;
      const p = pointer.current;
      let target;
      if (p.active && now - p.t < 4000) {
        const vx = toViewBoxX(svgRef.current, p.x, p.y);
        target = vx == null ? CHAIR_REST : vx;
      } else {
        // 혼자 놀기: 천천히 밀려 나갔다 돌아오기
        const k = (Math.sin(((now - start) / 1000) * 0.55 - Math.PI / 2) + 1) / 2;
        target = CHAIR_REST + k * Math.min(520, max - CHAIR_REST);
      }
      target = Math.min(max, Math.max(CHAIR_REST, target));
      // 용수철 + 마찰: 밀린 듯 미끄러지다 멈춰요
      const prev = st.x;
      st.v += (target - st.x) * 0.012;
      st.v *= 0.9;
      st.x += st.v;
      // 손 앞보다 더 뒤로는 못 가요(사람 손에 받쳐짐)
      if (st.x < CHAIR_REST) {
        st.x = CHAIR_REST;
        st.v = Math.max(0, st.v) * 0.3;
      }
      const dx = st.x - prev;
      st.angle += dx / (WHEEL_R * CHAIR_S);
      // 출발할 때는 윗부분이 뒤로 처지고, 멈출 때는 앞으로 쏠려요
      const want = Math.max(-7, Math.min(7, -st.v * 0.9));
      st.tilt += (want - st.tilt) * 0.18;
      render();
    };

    render();
    if (reduce) return undefined;
    raf = requestAnimationFrame(tick);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    if (svgRef.current) io.observe(svgRef.current);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { w, h, floor } = size;
  return (
    <svg ref={svgRef} className="push-scene" viewBox={`0 0 ${w.toFixed(1)} ${h.toFixed(1)}`} preserveAspectRatio="xMinYMax meet" aria-hidden="true">
      <path d={`M0 ${floor} H${w}`} stroke="rgba(244, 236, 223, 0.14)" strokeWidth="2" />
      <ellipse ref={shadowRef} cx={CHAIR_REST} cy={floor + 2} rx="80" ry="7" fill="rgba(0, 0, 0, 0.28)" />
      <g transform={`translate(${PERSON_X} ${floor - 380 * PERSON_S}) scale(${PERSON_S})`}>
        <Person />
      </g>
      <g ref={chairRef} transform={`translate(${CHAIR_REST} ${floor})`}>
        {/* 바퀴 축을 중심으로 기울어요 */}
        <g ref={tiltRef}>
          <g transform={`scale(${CHAIR_S})`} className="push-chair" onClick={() => navigate('/shop/chair')}>
            <title>의자 보러 가기</title>
            <RollingChair wheelRefs={wheelRefs} />
          </g>
        </g>
      </g>
    </svg>
  );
}
