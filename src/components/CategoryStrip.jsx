// 카테고리 타일 띠: 작은 그림 + 이름
import { Link } from 'react-router-dom';
import Photo from './Photo.jsx';
import { PRODUCTS } from '../data/products.js';
import { productPhoto } from '../data/photos.js';

export default function CategoryStrip({ active }) {
  return (
    <nav className="category-strip" aria-label="가구 종류">
      <Link to="/shop" className={`cat-tile ${!active ? 'on' : ''}`}>
        <span className="cat-thumb all" aria-hidden="true">ALL</span>
        <span>전체</span>
      </Link>
      {PRODUCTS.map((p) => (
        <Link key={p.id} to={`/shop?cat=${encodeURIComponent(p.category)}`} className={`cat-tile ${active === p.category ? 'on' : ''}`}>
          <span className="cat-thumb">
            <Photo src={productPhoto(p.id)} alt="" className="cutout" />
          </span>
          <span>{p.category}</span>
        </Link>
      ))}
    </nav>
  );
}
