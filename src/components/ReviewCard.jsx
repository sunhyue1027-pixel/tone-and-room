import { Link } from 'react-router-dom';
import { getProduct } from '../data/products.js';

export const Stars = ({ n }) => (
  <span className="stars" aria-label={`별점 ${n}점`}>
    {'★'.repeat(n)}
    <span className="stars-off">{'★'.repeat(5 - n)}</span>
  </span>
);

export default function ReviewCard({ review, showProduct = true }) {
  const p = getProduct(review.productId);
  return (
    <article className="review-card">
      <div className="review-top">
        <Stars n={review.rating} />
        <span className="muted small">{review.date}</span>
      </div>
      <p className="review-text">{review.text}</p>
      <footer className="review-foot">
        <span className="small"><b>{review.name}</b></span>
        {showProduct && (
          <Link to={`/shop/${p.id}`} className="review-product small">
            {p.name} · <span className="muted">{review.option}</span>
          </Link>
        )}
      </footer>
    </article>
  );
}
