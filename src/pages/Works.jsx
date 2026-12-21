// 완성 사례: 고객 집에 놓인 가구 + 그 고객의 후기를 카드 넘기듯 옆으로 넘겨 봐요.
// 손가락으로 밀거나 마우스로 끌고, 양옆 화살표 · 아래 점 · 키보드 ←→ 로도 넘길 수 있어요. 가운데 카드가 또렷하게 보여요.
import { useCallback, useEffect, useRef, useState } from 'react';
import PageHero from '../components/PageHero.jsx';
import WorkCard from '../components/WorkCard.jsx';
import { WORKS } from '../data/content.js';

export default function Works() {
  const trackRef = useRef(null);
  const [index, setIndex] = useState(0);
  const drag = useRef(null);
  const dragged = useRef(false);

  // 지금 가운데에 가장 가까운 카드
  const onScroll = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const mid = el.scrollLeft + el.clientWidth / 2;
    let best = 0;
    let dist = Infinity;
    [...el.children].forEach((c, i) => {
      const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid);
      if (d < dist) {
        dist = d;
        best = i;
      }
    });
    setIndex(best);
  }, []);

  useEffect(() => {
    onScroll();
    window.addEventListener('resize', onScroll);
    return () => window.removeEventListener('resize', onScroll);
  }, [onScroll]);

  const goTo = (i) => {
    const el = trackRef.current;
    const n = Math.max(0, Math.min(WORKS.length - 1, i));
    const c = el.children[n];
    el.scrollTo({ left: c.offsetLeft - (el.clientWidth - c.offsetWidth) / 2, behavior: 'smooth' });
  };

  // 마우스로 끌어 넘기기 (터치는 기본 스크롤로)
  const onDown = (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    drag.current = { x: e.clientX, left: trackRef.current.scrollLeft, moved: false };
    trackRef.current.classList.add('dragging');
  };
  const onMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 4) d.moved = true;
    trackRef.current.scrollLeft = d.left - dx;
  };
  const onUp = () => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    dragged.current = d.moved;
    setTimeout(() => (dragged.current = false), 0);
    trackRef.current.classList.remove('dragging');
    goTo(index);
  };
  // 끌다가 놓을 때 카드 안 링크가 눌리지 않게
  const onClickCapture = (e) => {
    if (dragged.current) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  return (
    <>
      <PageHero eyebrow="WORKS" title="고객 집에 놓인 가구들" lead="각자의 공간에 맞춰 만든 가구와, 그 집에 사는 고객이 직접 남긴 후기예요. 옆으로 넘기며 둘러보세요." art={['cut-floorlamp', 'cut-sofa', 'cut-armchair']} />

      <section className="container page works-slider" aria-roledescription="carousel" aria-label="고객 집과 후기">
        <div className="ws-head">
          <p className="muted small">
            <b className="ws-count">{String(index + 1).padStart(2, '0')}</b> / {String(WORKS.length).padStart(2, '0')}
          </p>
          <div className="ws-arrows">
            <button type="button" onClick={() => goTo(index - 1)} disabled={index === 0} aria-label="이전 카드">←</button>
            <button type="button" onClick={() => goTo(index + 1)} disabled={index === WORKS.length - 1} aria-label="다음 카드">→</button>
          </div>
        </div>

        <div
          ref={trackRef}
          className="ws-track"
          onScroll={onScroll}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerLeave={onUp}
          onClickCapture={onClickCapture}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') goTo(index + 1);
            if (e.key === 'ArrowLeft') goTo(index - 1);
          }}
          tabIndex={0}
        >
          {WORKS.map((w, i) => (
            <div
              key={w.id}
              className={`ws-slide${i === index ? ' on' : ''}${i < index ? ' before' : ''}${i > index ? ' after' : ''}`}
              aria-roledescription="slide"
              aria-label={`${i + 1} / ${WORKS.length}`}
            >
              <WorkCard work={w} />
            </div>
          ))}
        </div>

        <div className="ws-dots" role="group" aria-label="카드 고르기">
          {WORKS.map((w, i) => (
            <button key={w.id} type="button" className={i === index ? 'on' : ''} aria-label={`${i + 1}번째 카드`} aria-current={i === index} onClick={() => goTo(i)} />
          ))}
        </div>
      </section>
    </>
  );
}
