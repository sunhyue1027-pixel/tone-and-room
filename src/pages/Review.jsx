import { useState } from 'react';
import PageHero from '../components/PageHero.jsx';
import ReviewCard, { Stars } from '../components/ReviewCard.jsx';
import { REVIEWS } from '../data/content.js';
import { PRODUCTS } from '../data/products.js';

const SORTS = [
  { id: 'new', label: '최신순' },
  { id: 'high', label: '별점 높은순' },
  { id: 'low', label: '별점 낮은순' },
];

export default function Review() {
  const [pid, setPid] = useState('all');
  const [sort, setSort] = useState('new');

  const avg = REVIEWS.reduce((s, r) => s + r.rating, 0) / REVIEWS.length;
  const dist = [5, 4, 3, 2, 1].map((n) => ({ n, count: REVIEWS.filter((r) => r.rating === n).length }));
  let list = REVIEWS.filter((r) => pid === 'all' || r.productId === pid);
  if (sort === 'new') list = [...list].sort((a, b) => b.date.localeCompare(a.date));
  if (sort === 'high') list = [...list].sort((a, b) => b.rating - a.rating);
  if (sort === 'low') list = [...list].sort((a, b) => a.rating - b.rating);

  return (
    <>
      <PageHero eyebrow="REVIEW" title="직접 써 본 분들의 이야기" lead="맞춤으로 만든 가구를 받아 본 고객들의 후기예요. 사진을 누르면 그 고객의 집에 놓인 가구를 볼 수 있어요." art={['cut-table', 'cut-armchair']} arch="sky" />

      <div className="container page">
        <section className="rating-summary">
          <div className="rating-big">
            <b>{avg.toFixed(1)}</b>
            <Stars n={Math.round(avg)} />
            <span className="muted small">후기 {REVIEWS.length}개</span>
          </div>
          <ul className="rating-bars" aria-label="별점 분포">
            {dist.map((d) => (
              <li key={d.n}>
                <span className="small">{d.n}점</span>
                <span className="bar"><i style={{ width: `${(d.count / REVIEWS.length) * 100}%` }} /></span>
                <span className="muted small">{d.count}</span>
              </li>
            ))}
          </ul>
          <div className="rating-products">
            {PRODUCTS.map((p) => {
              const rs = REVIEWS.filter((r) => r.productId === p.id);
              const a = rs.length ? (rs.reduce((s, r) => s + r.rating, 0) / rs.length).toFixed(1) : '-';
              return (
                <div key={p.id}>
                  <span className="small">{p.name}</span>
                  <b>★ {a}</b>
                  <span className="muted small">{rs.length}개</span>
                </div>
              );
            })}
          </div>
        </section>

        <div className="list-toolbar">
          <div className="chips small" role="group" aria-label="가구">
            <button className={`chip ${pid === 'all' ? 'on' : ''}`} onClick={() => setPid('all')}>전체</button>
            {PRODUCTS.map((p) => (
              <button key={p.id} className={`chip ${pid === p.id ? 'on' : ''}`} onClick={() => setPid(p.id)}>{p.name}</button>
            ))}
          </div>
          <div className="chips small" role="group" aria-label="정렬">
            {SORTS.map((s) => (
              <button key={s.id} className={`chip ${sort === s.id ? 'on' : ''}`} onClick={() => setSort(s.id)}>{s.label}</button>
            ))}
          </div>
        </div>

        <div className="review-grid">
          {list.map((r) => <ReviewCard key={r.id} review={r} />)}
        </div>
      </div>
    </>
  );
}
