import { Link } from 'react-router-dom';
import Photo from './Photo.jsx';
import HeartButton from './HeartButton.jsx';
import { startPrice } from '../data/products.js';
import { productPhoto } from '../data/photos.js';
import { getColor, swatchBg } from '../data/colors.js';
import { won } from '../lib/price.js';

// 샌드색 사진 칸 + 아래에 이름 · 기본 색 점 · 시작 가격
export default function ProductCard({ product }) {
  const dots = [product.main, product.wood].map(getColor).filter(Boolean);
  return (
    <article className="card product-card">
      <Link to={`/shop/${product.id}`} className="card-link" aria-label={`${product.name} 컬러 조합하기`}>
        <div className="card-media">
          <span className="tag">{product.sizeMode === 'custom' ? '맞춤 사이즈' : '컬러 조합'}</span>
          <Photo src={productPhoto(product.id)} alt={product.name} className="cutout" />
        </div>
        <div className="card-body">
          <h3>{product.name}</h3>
          <p className="muted small pc-summary">{product.category} · {product.summary}</p>
          <div className="pc-foot">
            <span className="pc-dots" aria-label={`기본 색: ${dots.map((c) => c.name).join(', ')}`}>
              {dots.map((c) => <i key={c.id} style={{ background: swatchBg(c) }} />)}
            </span>
            <p className="price">{won(startPrice(product))}<span className="muted small"> 부터</span></p>
          </div>
        </div>
      </Link>
      <HeartButton id={product.id} name={product.name} />
    </article>
  );
}
