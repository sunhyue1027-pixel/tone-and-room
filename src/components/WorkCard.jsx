// 고객 집에 놓인 가구 + 그 고객이 남긴 후기 (한 카드로 이어서)
import { Link } from 'react-router-dom';
import Photo from './Photo.jsx';
import { workPhoto } from '../data/photos.js';
import { Stars } from './ReviewCard.jsx';
import { getProduct } from '../data/products.js';
import { getRoom, itemLink } from '../data/rooms.js';
import { reviewOfWork } from '../data/content.js';

export default function WorkCard({ work, highlight = false }) {
  const p = getProduct(work.productId);
  const review = reviewOfWork(work);
  return (
    <article id={`w${work.id}`} className={`card work-card ${highlight ? 'flash' : ''}`}>
      <div className="card-media">
        <span className="tag">{getRoom(work.room).name}</span>
        <Photo src={workPhoto(work)} alt={work.title} />
      </div>
      <div className="card-body">
        <h3>{work.title}</h3>
        <p className="muted small">{work.place} · {p.name} {work.size.w}×{work.size.d}×{work.size.h}cm</p>
        <div className="tag-row">
          {work.tags.map((t) => <span key={t}>#{t}</span>)}
        </div>
        {review && (
          <div className="work-review">
            <div className="review-top">
              <Stars n={review.rating} />
              <span className="small"><b>{review.name}</b> 님의 후기</span>
            </div>
            <p className="work-review-text">{review.text}</p>
            <Link to={`/review#r${review.id}`} className="small review-link">후기 전체 보기 →</Link>
          </div>
        )}
        <Link className="btn small-btn" to={itemLink(work)}>이 구성으로 만들기</Link>
      </div>
    </article>
  );
}
