import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ItemSummary from '../components/ItemSummary.jsx';
import { useCart } from '../lib/cart.jsx';
import { cartTotal, validateItems, won } from '../lib/price.js';
import { BASE, DEMO_PAYMENT } from '../lib/site.js';
import { getProduct } from '../data/products.js';
import { PENDING_KEY } from './Checkout.jsx';

export default function PaymentSuccess() {
  const [params] = useSearchParams();
  const { clear } = useCart();
  const started = useRef(false);
  const [state, setState] = useState({ status: 'loading' });

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const paymentKey = params.get('paymentKey');
    const orderId = params.get('orderId');
    const amount = Number(params.get('amount'));
    let pending = null;
    try {
      pending = JSON.parse(sessionStorage.getItem(PENDING_KEY) || 'null');
    } catch {
      pending = null;
    }

    if (!paymentKey || !orderId || !pending || pending.orderId !== orderId) {
      setState({ status: 'error', message: '주문 정보를 찾을 수 없어요. 이미 처리된 주문일 수 있어요.' });
      return;
    }

    // 데모 모드(GitHub Pages): 승인 서버가 없어 브라우저에서 금액만 다시 확인하고 완료 화면을 보여 줍니다.
    // 토스페이먼츠 테스트 결제는 승인 요청이 없으면 확정되지 않고 자동으로 취소돼요.
    if (DEMO_PAYMENT) {
      const check = validateItems(pending.items);
      if (!check.ok || cartTotal(pending.items) !== amount) {
        setState({ status: 'error', message: check.ok ? '결제 금액이 주문 금액과 달라요.' : check.message });
        return;
      }
      sessionStorage.removeItem(PENDING_KEY);
      clear();
      setState({ status: 'done', demo: true, payment: { orderId, totalAmount: amount, method: '테스트 결제' }, order: pending });
      return;
    }

    fetch(`${BASE}/api/confirm`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paymentKey, orderId, amount, items: pending.items }),
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.message || '결제 승인에 실패했어요.');
        sessionStorage.removeItem(PENDING_KEY);
        clear();
        setState({ status: 'done', payment: data, order: pending });
      })
      .catch((e) => setState({ status: 'error', message: e.message }));
  }, [params, clear]);

  if (state.status === 'loading') {
    return (
      <div className="container page narrow center">
        <h1>결제를 확인하고 있어요</h1>
        <p className="muted">잠시만 기다려 주세요.</p>
      </div>
    );
  }

  if (state.status === 'error') {
    return (
      <div className="container page narrow center">
        <h1>결제를 완료하지 못했어요</h1>
        <p className="muted">{state.message}</p>
        <Link to="/cart" className="btn primary">장바구니로 돌아가기</Link>
      </div>
    );
  }

  const { payment, order } = state;
  const longest = order.items
    .map((i) => getProduct(i.productId).leadTime)
    .sort()
    .at(-1);

  return (
    <div className="container page narrow">
      <div className="success-head">
        <span className="check-icon" aria-hidden="true">✓</span>
        <h1>주문이 완료됐어요</h1>
        <p className="muted">
          입력하신 치수로 제작을 준비할게요. 1일 안에 {order.customer.phone}로 치수 확인 연락을 드려요.
        </p>
      </div>
      {state.demo && (
        <p className="test-banner">포트폴리오 데모 사이트라 결제 승인 단계는 생략했어요. 실제로 청구된 금액은 없어요.</p>
      )}
      <section className="panel">
        <dl className="receipt">
          <div><dt>주문번호</dt><dd>{payment.orderId}</dd></div>
          <div><dt>결제 금액</dt><dd>{won(payment.totalAmount)}</dd></div>
          <div><dt>결제 수단</dt><dd>{payment.method}{payment.easyPay?.provider ? ` · ${payment.easyPay.provider}` : ''}</dd></div>
          <div><dt>예상 제작 기간</dt><dd>{longest} 후 배송</dd></div>
          <div><dt>배송지</dt><dd>{order.customer.address} {order.customer.detail}</dd></div>
        </dl>
      </section>
      <section className="panel">
        <h2>주문한 가구</h2>
        <ul className="cart-list compact">
          {order.items.map((item) => (
            <li key={item.key} className="cart-row">
              <ItemSummary item={item} />
              <span className="muted small">{item.qty}개</span>
            </li>
          ))}
        </ul>
      </section>
      <div className="center">
        <Link to="/" className="btn">홈으로</Link>
      </div>
    </div>
  );
}
