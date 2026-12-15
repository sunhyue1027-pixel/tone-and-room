import { Link } from 'react-router-dom';
import Photo from './Photo.jsx';
import { workPhoto } from '../data/photos.js';
import { getProduct } from '../data/products.js';
import { itemLink } from '../data/rooms.js';
import { workOfReview } from '../data/content.js';

export const Stars = ({ n }) => (
  <span className="stars" aria-label={`별점 ${n}점`}>
    {'★'.repeat(n)}
    <span className="stars-off">{'★'.repeat(5 - n)}</span>
  </span>
);

// 후기 + 이 고객의 집에 놓인 가구 (완성 사례로 이어짐)
export default function ReviewCard({ review, highlight = false }) {
  const p = getProduct(review.productId);
  const work = workOfReview(review);
  return (
    <article id={`r${review.id}`} className={`review-card ${work ? 'with-home' : ''} ${highlight ? 'flash' : ''}`}>
      {work && (
        <Link to={`/works#w${work.id}`} className="review-home" aria-label={`${review.name} 님의 집 보기`}>
          <Photo src={workPhoto(work)} alt={work.title} />
          <span>{work.place}</span>
        </Link>
      )}
      <div className="review-main">
        <div className="review-top">
          <Stars n={review.rating} />
          <span className="muted small">{review.date}</span>
        </div>
        <p className="review-text">{review.text}</p>
        <footer className="review-foot">
          <span className="small"><b>{review.name}</b></span>
          <span className="small">
            {p.name} · <span className="muted">{review.option}</span>
          </span>
          <span className="review-links small">
            {work && <Link to={`/works#w${work.id}`}>고객 집 보기 →</Link>}
            {work && <Link to={itemLink(work)}>같은 구성으로 만들기 →</Link>}
            {!work && <Link to={`/shop/${p.id}`}>{p.name} 보러 가기 →</Link>}
          </span>
        </footer>
      </div>
    </article>
  );
}
