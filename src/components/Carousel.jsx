// 가로 스크롤 캐러셀 (이전/다음 버튼)
import { useRef } from 'react';

export default function Carousel({ label, children }) {
  const ref = useRef(null);
  const move = (dir) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' });
  };
  return (
    <div className="carousel">
      <div className="carousel-track" ref={ref} role="region" aria-label={label} tabIndex={0}>
        {children}
      </div>
      <div className="carousel-nav">
        <button onClick={() => move(-1)} aria-label="이전 항목 보기">‹</button>
        <button onClick={() => move(1)} aria-label="다음 항목 보기">›</button>
      </div>
    </div>
  );
}
