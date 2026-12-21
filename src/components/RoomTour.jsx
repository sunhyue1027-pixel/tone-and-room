// 방 둘러보기: 서랍장 코너 · 거실 · 다이닝이 한 벽을 따라 이어진 3D 방을 네 군데에서 찍어 두고,
// 스크롤을 내리면 화면이 멈춘 채 시점이 차례로 바뀌어요 (전체 → 거실 → 서랍장 코너 → 다이닝).
// 사진 위 + 표시를 누르면 그 가구의 부분별 컬러와 보러 가기 링크가 나와요.
// 장면 이미지와 + 표시 자리는 scripts/render-scene.mjs 로 만들어요 (tour-1~4, src/data/cutouts.json).
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import CUTS from '../data/cutouts.json';
import { photo } from '../data/photos.js';
import { getColor } from '../data/colors.js';

const IMG_W = 1920;
const IMG_H = 1200;

const VIEWS = [
  { shot: 'tour-1', name: '한눈에 보기', t: '한 벽을 따라 이어진 세 공간', d: '서랍장 코너, 거실, 다이닝까지. 가구마다 부분별로 다른 색을 골라 방 전체의 톤을 맞췄어요.' },
  { shot: 'tour-2', name: '거실', t: '네이비 소파에 금색 다리', d: '머스타드 버섯 조명과 하늘색 체커 러그가 진한 소파 색을 받쳐 줘요.' },
  { shot: 'tour-3', name: '서랍장 코너', t: '서랍 여섯 칸, 세 가지 색', d: '서랍마다 색을 따로 골라 테라코타 · 더스티 블루 · 머스타드로 엇갈려 칠했어요.' },
  { shot: 'tour-4', name: '다이닝', t: '하늘색 상판, 테라코타 쿠션', d: '식탁은 상판과 다리, 암체어는 쿠션과 프레임 색을 각각 골라요.' },
];

// + 표시를 누르면 보이는 가구 정보. parts: [부분, 컬러 id]. to 가 없으면 연출 소품이에요
const SPOTS = {
  sideboard: { name: '서랍장 · 폭 125cm', to: '/shop/drawer', parts: [['몸체', 'warmwhite'], ['서랍', 'terracotta'], ['서랍', 'dustyblue'], ['서랍', 'mustard'], ['손잡이·다리', 'gold']] },
  sofa: { name: '3인 소파 · 폭 210cm', to: '/shop/sofa', parts: [['몸통·쿠션', 'navy'], ['팔걸이', 'navy'], ['다리', 'gold']] },
  table: { name: '식탁 · 폭 120cm', to: '/shop/table', parts: [['상판', 'dustyblue'], ['다리', 'walnut']] },
  armchair: { name: '암체어', to: '/shop/chair', parts: [['쿠션', 'terracotta'], ['프레임', 'whiteoak']] },
  floorlamp: { name: '버섯 플로어 램프', parts: [['갓', 'mustard']] },
  tablelamp: { name: '버섯 테이블 램프', parts: [['몸체', 'rose']] },
  coffeetable: { name: '받침 커피 테이블', parts: [['상판·받침', 'warmwhite']] },
};

const pad = (n) => String(n).padStart(2, '0');

// 화면 비율이 달라도 장면이 꽉 차도록 잘라서 놓되, + 표시들이 최대한 화면 안에 오도록 가운데를 잡아요
function useFit(ref, spots) {
  const [fit, setFit] = useState({ k: 1, x: 0, y: 0 });
  const calc = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const w = el.clientWidth;
    const h = el.clientHeight;
    const k = Math.max(w / IMG_W, h / IMG_H);
    const iw = IMG_W * k;
    const ih = IMG_H * k;
    const fx = spots.length ? spots.reduce((t, s) => t + s.x, 0) / spots.length : 0.5;
    const x = Math.min(0, Math.max(w - iw, w / 2 - fx * iw));
    setFit({ k, x, y: (h - ih) / 2 });
  }, [ref, spots]);
  useLayoutEffect(() => {
    calc();
    window.addEventListener('resize', calc);
    return () => window.removeEventListener('resize', calc);
  }, [calc]);
  return fit;
}

function Scene({ view, active, open, setOpen }) {
  const ref = useRef(null);
  const spots = CUTS[view.shot]?.spots || [];
  const fit = useFit(ref, spots);
  return (
    <div ref={ref} className={`tour-scene${active ? ' on' : ''}`} aria-hidden={!active}>
      <div className="tour-pan" style={{ width: IMG_W * fit.k, height: IMG_H * fit.k, transform: `translate(${fit.x}px, ${fit.y}px)` }}>
        <div className="tour-zoom">
          <img src={photo(view.shot)} alt={`${view.name}: ${view.t}`} draggable="false" />
          {spots.map((s) => {
            const info = SPOTS[s.id];
            const isOpen = active && open === s.id;
            const right = s.x > 0.62;
            return (
              <div key={s.id} className={`tour-spot${isOpen ? ' open' : ''}${right ? ' left' : ''}`} style={{ left: `${s.x * 100}%`, top: `${s.y * 100}%` }}>
                <button
                  type="button"
                  tabIndex={active ? 0 : -1}
                  aria-expanded={isOpen}
                  aria-label={`${info.name} 컬러 보기`}
                  onClick={() => setOpen(isOpen ? null : s.id)}
                >
                  +
                </button>
                {isOpen && (
                  <div className="tour-card" role="dialog" aria-label={info.name}>
                    <b>{info.name}</b>
                    <ul>
                      {info.parts.map(([part, id], i) => {
                        const c = getColor(id);
                        return (
                          <li key={part + i}>
                            <i style={{ background: c.hex }} />
                            <span>{part}</span>
                            <em>{c.name}</em>
                          </li>
                        );
                      })}
                    </ul>
                    {info.to ? <Link to={info.to}>이 조합으로 만들어 보기 →</Link> : <small>연출 소품이에요</small>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function RoomTour() {
  const sectionRef = useRef(null);
  const [idx, setIdx] = useState(0);
  const [open, setOpen] = useState(null);

  // 스크롤 위치 → 지금 보여 줄 시점
  useEffect(() => {
    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const total = el.offsetHeight - window.innerHeight;
      const p = total > 0 ? Math.min(0.999, Math.max(0, -r.top / total)) : 0;
      const next = Math.floor(p * VIEWS.length);
      setIdx((cur) => (cur === next ? cur : next));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => setOpen(null), [idx]);

  // 단계 버튼: 그 시점이 보이는 스크롤 위치로 이동
  const goTo = (i) => {
    const el = sectionRef.current;
    const total = el.offsetHeight - window.innerHeight;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + total * ((i + 0.5) / VIEWS.length), behavior: 'smooth' });
  };

  const v = VIEWS[idx];
  return (
    <section ref={sectionRef} className="tour" aria-labelledby="tour-title" style={{ '--steps': VIEWS.length }}>
      <div className="tour-stage">
        {VIEWS.map((view, i) => (
          <Scene key={view.shot} view={view} active={i === idx} open={open} setOpen={setOpen} />
        ))}

        <div className="tour-panel">
          <p className="tour-eyebrow">ROOM TOUR · {pad(idx + 1)} / {pad(VIEWS.length)}</p>
          <h2 id="tour-title">방을 둘러보세요</h2>
          <div className="tour-copy" key={v.shot} aria-live="polite">
            <b>{v.t}</b>
            <p>{v.d}</p>
          </div>
          <p className="tour-hint">사진 위 <span>+</span> 를 누르면 부분별 컬러가 보여요</p>
        </div>

        <ol className="tour-steps" aria-label="둘러볼 곳">
          {VIEWS.map((view, i) => (
            <li key={view.shot}>
              <button type="button" className={i === idx ? 'on' : ''} aria-current={i === idx ? 'step' : undefined} onClick={() => goTo(i)}>
                <span>{pad(i + 1)}</span>
                {view.name}
              </button>
            </li>
          ))}
        </ol>

        {idx < VIEWS.length - 1 && <p className="tour-scroll" aria-hidden="true">스크롤해서 둘러보기 ↓</p>}
      </div>
    </section>
  );
}
