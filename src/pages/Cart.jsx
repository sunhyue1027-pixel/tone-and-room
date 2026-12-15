import { Link, useNavigate } from 'react-router-dom';
import ItemSummary from '../components/ItemSummary.jsx';
import { useCart } from '../lib/cart.jsx';
import { itemPrice, won } from '../lib/price.js';

export default function Cart() {
  const { items, setQty, remove, total } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="container page narrow center">
        <h1>장바구니가 비어 있어요</h1>
        <p className="muted">원하는 치수와 컬러로 가구를 만들어 보세요.</p>
        <Link to="/shop" className="btn primary">가구 둘러보기</Link>
      </div>
    );
  }

  return (
    <div className="container page">
      <h1>장바구니</h1>
      <div className="cart-grid">
        <ul className="cart-list">
          {items.map((item) => (
            <li key={item.key} className="cart-row">
              <ItemSummary item={item} />
              <div className="cart-row-side">
                <div className="qty" aria-label="수량">
                  <button onClick={() => setQty(item.key, item.qty - 1)} aria-label="수량 줄이기">−</button>
                  <span>{item.qty}</span>
                  <button onClick={() => setQty(item.key, item.qty + 1)} aria-label="수량 늘리기">+</button>
                </div>
                <p className="price">{won(itemPrice(item))}</p>
                <button className="link-btn" onClick={() => remove(item.key)}>삭제</button>
              </div>
            </li>
          ))}
        </ul>
        <aside className="order-box">
          <h2>주문 금액</h2>
          <dl>
            <div><dt>상품 금액</dt><dd>{won(total)}</dd></div>
            <div><dt>배송비</dt><dd>무료</dd></div>
            <div className="total"><dt>합계</dt><dd>{won(total)}</dd></div>
          </dl>
          <button className="btn primary block" onClick={() => navigate('/checkout')}>주문하기</button>
          <p className="muted small">입력한 치수로 만드는 맞춤 제작 상품이에요. 결제 전 치수를 한 번 더 확인해 주세요.</p>
        </aside>
      </div>
    </div>
  );
}
