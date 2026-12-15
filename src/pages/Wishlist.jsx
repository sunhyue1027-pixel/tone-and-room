import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard.jsx';
import { useWishlist } from '../lib/wishlist.jsx';
import { getProduct } from '../data/products.js';

export default function Wishlist() {
  const { ids } = useWishlist();
  const list = ids.map(getProduct).filter(Boolean);
  return (
    <div className="container page">
      <h1>찜한 가구</h1>
      {list.length ? (
        <div className="grid-4">{list.map((p) => <ProductCard key={p.id} product={p} />)}</div>
      ) : (
        <div className="empty center">
          <p>아직 찜한 가구가 없어요. 마음에 드는 가구의 하트를 눌러 보세요.</p>
          <Link to="/shop" className="btn primary">제품 둘러보기</Link>
        </div>
      )}
    </div>
  );
}
