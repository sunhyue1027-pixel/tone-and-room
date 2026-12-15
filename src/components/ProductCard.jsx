import { Link } from 'react-router-dom';
import FurniturePreview from './FurniturePreview.jsx';
import HeartButton from './HeartButton.jsx';
import { baseSize, startPrice } from '../data/products.js';
import { defaultColors } from '../lib/parts.js';
import { won } from '../lib/price.js';

export default function ProductCard({ product }) {
  const size = baseSize(product);
  return (
    <article className="card product-card">
      <Link to={`/shop/${product.id}`} className="card-link" aria-label={`${product.name} 컬러 조합하기`}>
        <div className="card-media">
          <span className="tag">{product.sizeMode === 'custom' ? '맞춤 사이즈' : '컬러 조합'}</span>
          <FurniturePreview productId={product.id} size={size} colors={defaultColors(product.id, size)} showDims={false} />
        </div>
        <div className="card-body">
          <h3>{product.name}</h3>
          <p className="muted small">{product.category} · {product.summary}</p>
          <p className="price">{won(startPrice(product))}<span className="muted small"> 부터</span></p>
        </div>
      </Link>
      <HeartButton id={product.id} name={product.name} />
    </article>
  );
}
