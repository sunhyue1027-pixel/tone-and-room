import { Link } from 'react-router-dom';
import Photo from './Photo.jsx';
import HeartButton from './HeartButton.jsx';
import FurniturePreview from './FurniturePreview.jsx';
import { baseSize, startPrice } from '../data/products.js';
import { configLink, defaultColors } from '../lib/parts.js';
import { productPhoto } from '../data/photos.js';
import { getColor, swatchBg } from '../data/colors.js';
import { won } from '../lib/price.js';

// 샌드색 사진 칸 + 아래에 이름 · 기본 색 점 · 시작 가격
// tint({ main, wood })를 주면(컬러 검색) 사진 대신 그 색을 입힌 그림을 보여 주고, 그 색으로 조합한 채 상세로 가요
export default function ProductCard({ product, tint }) {
  const size = tint && baseSize(product);
  const colors = tint && defaultColors(product.id, size, tint.main, tint.wood);
  const dots = [tint?.main || product.main, tint?.wood || product.wood].map(getColor).filter(Boolean);
  return (
    <article className="card product-card">
      <Link to={tint ? configLink(product.id, size, colors) : `/shop/${product.id}`} className="card-link" aria-label={`${product.name} ${tint ? `${dots.map((c) => c.name).join(' · ')}(으)로 ` : ''}컬러 조합하기`}>
        <div className="card-media">
          <span className="tag">{product.sizeMode === 'custom' ? '맞춤 사이즈' : '컬러 조합'}</span>
          {tint ? (
            <FurniturePreview productId={product.id} size={size} colors={colors} showDims={false} />
          ) : (
            <Photo src={productPhoto(product.id)} alt={product.name} className="cutout" />
          )}
        </div>
        <div className="card-body">
          <h3>{product.name}</h3>
          <p className="muted small pc-summary">{product.category} · {product.summary}</p>
          <div className="pc-foot">
            <span className="pc-dots" aria-label={`${tint ? '이 색' : '기본 색'}: ${dots.map((c) => c.name).join(', ')}`}>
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
