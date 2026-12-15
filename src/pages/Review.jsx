import { REVIEWS } from '../data/content.js';

export default function Review() {
  const avg = (REVIEWS.reduce((s, r) => s + r.rating, 0) / REVIEWS.length).toFixed(1);
  return (
    <div className="container page">
      <p className="eyebrow">Review</p>
      <h1>고객 후기</h1>
      <p className="lead">평균 별점 <b>{avg}</b> / 5 · 후기 {REVIEWS.length}개</p>
      <div className="grid-3">
        {REVIEWS.map((r) => (
          <blockquote key={r.name + r.product} className="review-card">
            <p className="stars" aria-label={`별점 ${r.rating}점`}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</p>
            <p>{r.text}</p>
            <footer className="muted small">{r.name} · {r.product}</footer>
          </blockquote>
        ))}
      </div>
    </div>
  );
}
