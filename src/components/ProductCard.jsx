import { Link } from 'react-router-dom';
import Photo from './Photo.jsx';
import HeartButton from './HeartButton.jsx';
import { startPrice } from '../data/products.js';
import { productPhoto } from '../data/photos.js';
import { won } from '../lib/price.js';

export default function ProductCard({ product }) {
  return (
    <article className="card product-card">
      <Link to={`/shop/${product.id}`} className="card-link" aria-label={`${product.name} 컬러 조합하기`}>
        <div className="card-media">
          <span className="tag">{product.sizeMode === 'custom' ? '맞춤 사이즈' : '컬러 조합'}</span>
          <Photo src={productPhoto(product.id)} alt={product.name} className="cutout" />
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
