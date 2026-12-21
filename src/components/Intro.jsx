// 첫 방문 인트로: TONE & ROOM이 크게 나타났다가 화면이 좌우로 갈라지며 사이트가 열립니다.
// 가운데 &는 실로 그려져 끝이 살짝 풀려 있고, 화면이 갈라질 때 양쪽으로 당겨지듯 풀려 나갑니다.
// 한 번 본 뒤(같은 탭)에는 다시 나오지 않고, 화면을 누르면 바로 건너뜁니다. 움직임 줄이기 설정이면 생략합니다.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

const KEY = 'tone-and-room:intro-seen';

// & 한 획을 두 토막으로 나눕니다 (좌표계 0~110 × 0~135)
// AMP_A: 오른쪽 아래 꼬리 → 위쪽 고리 → 아래 고리의 가장 왼쪽 점
// AMP_B: 아래 고리 왼쪽 점 → 아래 고리 → 오른쪽 팔 → 바깥으로 말린 끝
const AMP_A = 'M90 125 C70 100 40 72 35 50 C28 30 40 10 55 12 C70 14 72 35 58 48 C40 62 12 80 14 103';
const AMP_B = 'M14 103 C16 125 50 130 68 112 C78 102 84 90 88 80 C92 71 101 70 104 77';
const VB_W = 110;
const VB_H = 135;
// 실이 당겨져 나가는 지점(위 좌표계): 왼쪽은 아래 고리 왼쪽 끝, 오른쪽은 팔 끝
const LEFT_ANCHOR = [14, 103];
const RIGHT_ANCHOR = [104, 77];

function shouldShow() {
  try {
    if (sessionStorage.getItem(KEY)) return false;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
    return true;
  } catch {
    return false;
  }
}

// 기준점에서 화면 끝까지 출렁이다가 점점 팽팽해지는 실 한 가닥
function strandPath(x0, y0, x1, y1, h) {
  const n = 6;
  let d = `M${x0.toFixed(1)} ${y0.toFixed(1)}`;
  for (let i = 0; i < n; i += 1) {
    const t0 = i / n;
    const t1 = (i + 1) / n;
    const xa = x0 + (x1 - x0) * t0;
    const xb = x0 + (x1 - x0) * t1;
    const ya = y0 + (y1 - y0) * t0;
    const yb = y0 + (y1 - y0) * t1;
    const amp = h * 0.32 * (1 - t0) ** 1.6 * (i % 2 ? 1 : -1);
    const c1x = xa + (xb - xa) / 3;
    const c2x = xa + ((xb - xa) * 2) / 3;
    d += ` C${c1x.toFixed(1)} ${(ya + amp).toFixed(1)} ${c2x.toFixed(1)} ${(yb + amp).toFixed(1)} ${xb.toFixed(1)} ${yb.toFixed(1)}`;
  }
  return d;
}

// 실처럼 보이도록 진한 가닥 위에 밝은 가닥을 살짝 어긋나게 겹칩니다
function Thread({ d, className, width }) {
  return (
    <g className={className}>
      <path d={d} pathLength="1" className="thread-core" style={{ strokeWidth: width }} />
      <path d={d} pathLength="1" className="thread-ply" style={{ strokeWidth: width * 0.34 }} transform="translate(0.6 -0.5)" />
    </g>
  );
}

function ThreadAmp({ svgRef }) {
  return (
    <svg ref={svgRef} className="intro-amp" viewBox={`0 0 ${VB_W} ${VB_H}`} aria-hidden="true">
      <Thread d={AMP_A} className="amp-a" width={6.5} />
      <Thread d={AMP_B} className="amp-b" width={6.5} />
      {/* 꼬리 쪽 보풀: 처음부터 살짝 풀린 느낌 */}
      <g className="amp-fray">
        <path d="M90 125 C94 129 99 131 104 130" />
        <path d="M89 126 C91 131 95 135 100 136" />
        <path d="M104 77 C107 81 108 85 106 89" />
        <path d="M104 77 C108 78 111 76 112 73" />
      </g>
    </svg>
  );
}

function Mark({ ampRef, threadLayer }) {
  return (
    <div className="intro-mark">
      <p className="intro-logo">
        TONE <span className="intro-and">{threadLayer ? <ThreadAmp svgRef={ampRef} /> : <span className="amp-space" />}</span> ROOM
      </p>
      <p className="intro-sub">나만의 취향으로 완성하는 단 하나의 공간.</p>
    </div>
  );
}

export default function Intro() {
  const [stage, setStage] = useState(() => (shouldShow() ? 'show' : 'done'));
  const [strands, setStrands] = useState(null);
  const ampRef = useRef(null);

  useEffect(() => {
    if (stage !== 'show') return undefined;
    sessionStorage.setItem(KEY, '1');
    document.body.style.overflow = 'hidden';
    const t1 = setTimeout(() => setStage('split'), 1300);
    const t2 = setTimeout(() => setStage('done'), 2500);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      document.body.style.overflow = '';
    };
    // 처음 한 번만 타이머를 겁니다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 갈라지는 순간 & 위치를 재서, 양 끝에서 화면 밖까지 이어지는 실 두 가닥을 만듭니다
  useLayoutEffect(() => {
    if (stage !== 'split' || !ampRef.current) return;
    const r = ampRef.current.getBoundingClientRect();
    const map = ([x, y]) => [r.left + (x / VB_W) * r.width, r.top + (y / VB_H) * r.height];
    const [lx, ly] = map(LEFT_ANCHOR);
    const [rx, ry] = map(RIGHT_ANCHOR);
    const w = window.innerWidth;
    setStrands({
      w,
      h: window.innerHeight,
      width: (6.5 / VB_H) * r.height,
      left: strandPath(lx, ly, -60, ly + r.height * 0.18, r.height),
      right: strandPath(rx, ry, w + 60, ry - r.height * 0.08, r.height),
    });
  }, [stage]);

  useEffect(() => {
    if (stage === 'done') {
      document.body.style.overflow = '';
      return undefined;
    }
    // 아무 키나 눌러도 건너뛰어요
    const skip = () => setStage('done');
    window.addEventListener('keydown', skip);
    return () => window.removeEventListener('keydown', skip);
  }, [stage]);

  if (stage === 'done') return null;
  return (
    <div className={`intro ${stage}`} onClick={() => setStage('done')} aria-hidden="true">
      <div className="intro-half left"><div className="intro-inner"><Mark /></div></div>
      <div className="intro-half right"><div className="intro-inner"><Mark /></div></div>
      <div className="intro-thread">
        <div className="intro-inner"><Mark ampRef={ampRef} threadLayer /></div>
        {strands && (
          <svg className="intro-strands" viewBox={`0 0 ${strands.w} ${strands.h}`}>
            <Thread d={strands.left} className="strand" width={strands.width} />
            <Thread d={strands.right} className="strand" width={strands.width} />
          </svg>
        )}
      </div>
      <span className="intro-skip">건너뛰기 →</span>
    </div>
  );
}
