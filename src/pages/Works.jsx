import { useState } from 'react';
import { Link } from 'react-router-dom';
import PageHero from '../components/PageHero.jsx';
import LookPreview from '../components/LookPreview.jsx';
import { WORKS } from '../data/content.js';
import { CATEGORIES, getProduct } from '../data/products.js';
import { ROOMS, getRoom, itemLink } from '../data/rooms.js';
import { getColor } from '../data/colors.js';

export default function Works() {
  const [room, setRoom] = useState('all');
  const [cat, setCat] = useState('전체');
  const list = WORKS.filter((w) => (room === 'all' || w.room === room) && (cat === '전체' || getProduct(w.productId).category === cat));

  return (
    <>
      <PageHero eyebrow="WORKS" title="고객 집에 놓인 가구들" lead="각자의 공간에 맞춰 만든 가구예요. 마음에 드는 사례가 있다면 같은 구성으로 바로 시작할 수 있어요." art={['ModularSofa', 'FrameArmchair']} />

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
            {list.map((w) => {
              const p = getProduct(w.productId);
              return (
                <article key={w.id} className="card work-card">
                  <div className="card-media">
                    <span className="tag">{getRoom(w.room).name}</span>
                    <LookPreview look={w} />
                  </div>
                  <div className="card-body">
                    <h3>{w.title}</h3>
                    <p className="muted small">{w.place}</p>
                    <blockquote className="work-quote">“{w.quote}”</blockquote>
                    <p className="small">
                      {p.name} · {w.size.w}×{w.size.d}×{w.size.h}cm · {getColor(w.color).name}
                    </p>
                    <div className="tag-row">
                      {w.tags.map((t) => <span key={t}>#{t}</span>)}
                    </div>
                    <Link className="link-more" to={itemLink(w)}>이 구성으로 만들기 →</Link>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <p className="empty">조건에 맞는 사례가 아직 없어요.</p>
        )}
      </div>
    </>
  );
}
