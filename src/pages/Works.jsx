import { useState } from 'react';
import { Link } from 'react-router-dom';
import FurniturePreview from '../components/FurniturePreview.jsx';
import { WORKS } from '../data/content.js';
import { CATEGORIES, getProduct } from '../data/products.js';
import { getColor } from '../data/colors.js';
import LookPreview from '../components/LookPreview.jsx';
import { itemLink } from '../data/rooms.js';

export default function Works() {
  const [cat, setCat] = useState('전체');
  const list = cat === '전체' ? WORKS : WORKS.filter((w) => getProduct(w.productId).category === cat);
  return (
    <div className="container page">
      <p className="eyebrow">Works</p>
      <h1>고객 집에 놓인 완성 사례</h1>
      <p className="muted">마음에 드는 사례가 있다면 같은 구성으로 바로 시작할 수 있어요.</p>
      <div className="chips filter" role="group" aria-label="카테고리">
        {['전체', ...CATEGORIES].map((c) => (
          <button key={c} className={`chip ${cat === c ? 'on' : ''}`} onClick={() => setCat(c)}>{c}</button>
        ))}
      </div>
      <div className="grid-3">
        {list.map((w) => {
          const p = getProduct(w.productId);
          const color = getColor(w.color);
          return (
            <article key={w.id} className="card">
              <div className="card-media">
                <LookPreview look={w} />
              </div>
              <div className="card-body">
                <h3>{w.title}</h3>
                <p className="muted small">{w.place}</p>
                <p className="small">{p.name} · {w.size.w}×{w.size.d}×{w.size.h}cm · {color.name}</p>
                <Link className="link-more" to={itemLink(w)}>
                  이 구성으로 만들기 →
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
