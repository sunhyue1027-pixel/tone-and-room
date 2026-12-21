import { useState } from 'react';
import PageHero from '../components/PageHero.jsx';
import WorkCard from '../components/WorkCard.jsx';
import { WORKS } from '../data/content.js';
import { CATEGORIES, getProduct } from '../data/products.js';
import { ROOMS } from '../data/rooms.js';

export default function Works() {
  const [room, setRoom] = useState('all');
  const [cat, setCat] = useState('전체');
  const list = WORKS.filter((w) => (room === 'all' || w.room === room) && (cat === '전체' || getProduct(w.productId).category === cat));

  return (
    <>
      <PageHero eyebrow="WORKS" title="고객 집에 놓인 가구들" lead="각자의 공간에 맞춰 만든 가구와, 그 집에 사는 고객이 직접 남긴 후기예요. 마음에 드는 집이 있다면 같은 구성으로 바로 시작할 수 있어요." art={['cut-floorlamp', 'cut-sofa', 'cut-armchair']} />

      <div className="container page">
        <div className="filter-bar">
          <div className="chips" role="group" aria-label="공간">
            <button className={`chip ${room === 'all' ? 'on' : ''}`} onClick={() => setRoom('all')}>모든 공간</button>
            {ROOMS.map((r) => (
              <button key={r.id} className={`chip ${room === r.id ? 'on' : ''}`} onClick={() => setRoom(r.id)}>{r.name}</button>
            ))}
          </div>
          <div className="chips small" role="group" aria-label="가구 종류">
            {['전체', ...CATEGORIES].map((c) => (
              <button key={c} className={`chip ${cat === c ? 'on' : ''}`} onClick={() => setCat(c)}>{c}</button>
            ))}
          </div>
        </div>
        <p className="muted small">{list.length}개의 사례</p>

        {list.length ? (
          <div className="works-grid">
            {list.map((w) => <WorkCard key={w.id} work={w} />)}
          </div>
        ) : (
          <p className="empty">조건에 맞는 사례가 아직 없어요.</p>
        )}
      </div>
    </>
  );
}
