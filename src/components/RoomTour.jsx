// 방 둘러보기: 사방을 꾸민 3D 방을 끌어서 돌려 보며 구경해요 (인형의 집처럼, 카메라 쪽 벽은 자동으로 사라짐).
// 오른쪽 버튼으로 전체 · 거실 · 서랍장 코너 · 다이닝으로 카메라가 날아가고, 가구나 + 표시를 누르면 부분별 컬러가 보여요.
// 3D 파일(three.js)은 이 구역이 화면 가까이 올 때 불러오고, 그 전에는 같은 방을 찍어 둔 사진(tour-1)을 보여 줘요.
// 장면 자체는 src/components/three/Room3D.jsx
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { photo } from '../data/photos.js';
import { getColor } from '../data/colors.js';

const Room3D = lazy(() => import('./three/Room3D.jsx'));

const VIEWS = [
  { name: '한눈에 보기', t: '사방을 꾸민 방 하나', d: '서랍장 코너, 거실, 다이닝까지. 끌어서 돌려 보면 가구마다 부분별로 다른 색을 고른 게 보여요.' },
  { name: '거실', t: '네이비 소파에 금색 다리', d: '머스타드 라운지 체어와 버섯 조명, 하늘색 체커 러그가 진한 소파 색을 받쳐 줘요.' },
  { name: '서랍장 코너', t: '서랍 여섯 칸, 세 가지 색', d: '서랍마다 색을 따로 골라 테라코타 · 더스티 블루 · 머스타드로 엇갈려 칠했어요.' },
  { name: '다이닝', t: '하늘색 상판, 테라코타 쿠션', d: '식탁은 상판과 다리, 암체어는 쿠션과 프레임 색을 각각 골라요.' },
];

// 가구 정보. parts: [부분, 컬러 id]. to 가 없으면 연출 소품이에요
const SPOTS = {
  sideboard: { name: '서랍장 · 폭 125cm', to: '/shop/drawer', parts: [['몸체', 'warmwhite'], ['서랍', 'terracotta'], ['서랍', 'dustyblue'], ['서랍', 'mustard'], ['손잡이·다리', 'gold']] },
  sofa: { name: '3인 소파 · 폭 210cm', to: '/shop/sofa', parts: [['몸통·쿠션', 'navy'], ['팔걸이', 'navy'], ['다리', 'gold']] },
  table: { name: '식탁 · 폭 120cm', to: '/shop/table', parts: [['상판', 'dustyblue'], ['다리', 'walnut']] },
  armchair: { name: '암체어 · 와이드', to: '/shop/chair', parts: [['쿠션', 'terracotta'], ['프레임', 'whiteoak']] },
  lounge: { name: '라운지 암체어 · 와이드', to: '/shop/chair', parts: [['쿠션', 'mustard'], ['프레임', 'walnut']] },
  floorlamp: { name: '버섯 플로어 램프', parts: [['갓', 'mustard']] },
  tablelamp: { name: '버섯 테이블 램프', parts: [['몸체', 'rose']] },
  coffeetable: { name: '받침 커피 테이블', parts: [['상판·받침', 'warmwhite']] },
};
const NAMES = Object.fromEntries(Object.entries(SPOTS).map(([k, v]) => [k, v.name]));

const pad = (n) => String(n).padStart(2, '0');

// WebGL 을 못 쓰는 브라우저면 사진만 보여 줘요
function canWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

function SpotCard({ id, onClose }) {
  const info = SPOTS[id];
  return (
    <div className="r3-card" role="dialog" aria-label={info.name}>
      <button type="button" className="r3-card-x" onClick={onClose} aria-label="닫기">×</button>
      <b>{info.name}</b>
      <ul>
        {info.parts.map(([part, cid], i) => {
          const c = getColor(cid);
          return (
            <li key={part + i}>
              <i style={{ background: c.hex }} />
              <span>{part}</span>
              <em>{c.name}</em>
            </li>
          );
        })}
      </ul>
      {info.to ? <Link to={info.to}>이 가구 컬러 골라 보기 →</Link> : <small>연출 소품이에요</small>}
    </div>
  );
}

export default function RoomTour() {
  const sectionRef = useRef(null);
  const roomRef = useRef(null);
  const [near, setNear] = useState(false); // 화면 가까이 온 적이 있으면 3D 를 불러와요
  const [inView, setInView] = useState(false); // 화면에 보이는 동안만 그려요
  const [ready, setReady] = useState(false);
  const [gl] = useState(() => typeof window !== 'undefined' && canWebGL());
  const [view, setView] = useState(0);
  const [flyKey, setFlyKey] = useState(0);
  const [selected, setSelected] = useState(null);
  const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const [spin, setSpin] = useState(!reduce);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !('IntersectionObserver' in window)) {
      setNear(true);
      setInView(true);
      return undefined;
    }
    const pre = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '600px 0px' });
    const vis = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.05 });
    pre.observe(el);
    vis.observe(el);
    return () => {
      pre.disconnect();
      vis.disconnect();
    };
  }, []);

  const goView = (i) => {
    setView(i);
    setFlyKey((k) => k + 1);
    setSelected(null);
    setSpin(false);
  };
  const onPick = useCallback((id) => setSelected(id), []);
  const onInteract = useCallback(() => setSpin(false), []);
  const v = VIEWS[view];

  return (
    <section ref={sectionRef} className="tour r3" aria-labelledby="tour-title">
      <div className="r3-stage">
        <img className={`r3-poster${ready ? ' off' : ''}`} src={photo('tour-1')} alt="" aria-hidden="true" draggable="false" />
        {gl && near && (
          <Suspense fallback={null}>
            <div className={`r3-canvas${ready ? ' on' : ''}`} onPointerDown={onInteract}>
              <Room3D
                ref={roomRef}
                view={view}
                flyKey={flyKey}
                selected={selected}
                onPick={onPick}
                names={NAMES}
                autoRotate={spin && !selected}
                onInteract={onInteract}
                running={inView}
                onReady={() => setReady(true)}
              />
            </div>
          </Suspense>
        )}
        {gl && near && !ready && <p className="r3-loading">3D 방을 불러오는 중…</p>}

        <div className="tour-panel">
          <p className="tour-eyebrow">ROOM TOUR · {pad(view + 1)} / {pad(VIEWS.length)}</p>
          <h2 id="tour-title">방을 둘러보세요</h2>
          <div className="tour-copy" key={view} aria-live="polite">
            <b>{v.t}</b>
            <p>{v.d}</p>
          </div>
          {gl ? (
            <p className="tour-hint r3-hint">
              <span aria-hidden="true">↻</span> 끌어서 방을 돌려 보세요 · 가구나 <span aria-hidden="true">+</span> 를 누르면 컬러가 보여요
            </p>
          ) : (
            <p className="tour-hint">이 브라우저에서는 3D 를 볼 수 없어 사진으로 보여 드려요.</p>
          )}
          {selected && <SpotCard id={selected} onClose={() => setSelected(null)} />}
        </div>

        <ol className="tour-steps" aria-label="둘러볼 곳">
          {VIEWS.map((item, i) => (
            <li key={item.name}>
              <button type="button" className={i === view ? 'on' : ''} aria-current={i === view ? 'step' : undefined} onClick={() => goView(i)} disabled={!gl}>
                <span>{pad(i + 1)}</span>
                {item.name}
              </button>
            </li>
          ))}
        </ol>

        {gl && (
          <div className="r3-tools" role="group" aria-label="보기 조절">
            <button type="button" onClick={() => roomRef.current?.zoom(0.8)} aria-label="가까이">＋</button>
            <button type="button" onClick={() => roomRef.current?.zoom(1.25)} aria-label="멀리">－</button>
            <button type="button" className={spin ? 'on' : ''} aria-pressed={spin} onClick={() => setSpin((s) => !s)}>
              {spin ? '자동 회전 끄기' : '자동 회전'}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
