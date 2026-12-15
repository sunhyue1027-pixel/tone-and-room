import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ANONYMOUS, loadTossPayments } from '@tosspayments/tosspayments-sdk';
import ItemSummary from '../components/ItemSummary.jsx';
import { useCart } from '../lib/cart.jsx';
import { itemPrice, won } from '../lib/price.js';
import { getProduct } from '../data/products.js';
import { absUrl } from '../lib/site.js';

// 토스페이먼츠 공식 문서에 공개된 테스트용 결제위젯 클라이언트 키 (실제 결제 안 됨)
const CLIENT_KEY = import.meta.env.VITE_TOSS_CLIENT_KEY || 'test_gck_docs_Ovk5rk1EwkEbP0W43n07xlzm';
export const PENDING_KEY = 'tone-and-room:pending-order';

const makeOrderId = () => `TR${Date.now()}${Math.random().toString(36).slice(2, 8)}`;

export default function Checkout() {
  const { items, total } = useCart();
  const widgetsRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [widgetError, setWidgetError] = useState('');
  const [paying, setPaying] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', email: '', address: '', detail: '', request: '' });
  const [agreeSize, setAgreeSize] = useState(false);
  const [agreeCustom, setAgreeCustom] = useState(false);
  const [formError, setFormError] = useState('');

  // 결제위젯 불러오기
  useEffect(() => {
    if (items.length === 0) return;
    let cancelled = false;
    (async () => {
      const toss = await loadTossPayments(CLIENT_KEY);
      const widgets = toss.widgets({ customerKey: ANONYMOUS });
      await widgets.setAmount({ currency: 'KRW', value: total });
      await Promise.all([
        widgets.renderPaymentMethods({ selector: '#payment-method', variantKey: 'DEFAULT' }),
        widgets.renderAgreement({ selector: '#agreement', variantKey: 'AGREEMENT' }),
      ]);
      if (!cancelled) {
        widgetsRef.current = widgets;
        setReady(true);
      }
    })().catch((e) => !cancelled && setWidgetError(e.message || '결제 수단을 불러오지 못했어요.'));
    return () => {
      cancelled = true;
    };
    // 위젯은 한 번만 그리고, 금액 변경은 아래 effect에서 반영합니다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (ready && widgetsRef.current) widgetsRef.current.setAmount({ currency: 'KRW', value: total });
  }, [ready, total]);

  if (items.length === 0) {
    return (
      <div className="container page narrow center">
        <h1>주문할 가구가 없어요</h1>
        <Link to="/shop" className="btn primary">가구 둘러보기</Link>
      </div>
    );
  }

  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const pay = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.name.trim() || !/^01[0-9]-?\d{3,4}-?\d{4}$/.test(form.phone.trim()) || !form.address.trim()) {
      setFormError('이름, 휴대폰 번호(010-0000-0000), 배송지 주소를 정확히 입력해 주세요.');
      return;
    }
    if (!agreeSize || !agreeCustom) {
      setFormError('치수 확인과 맞춤 제작 안내에 모두 동의해 주세요.');
      return;
    }
    if (!widgetsRef.current) return;

    const orderId = makeOrderId();
    const first = getProduct(items[0].productId).name;
    const orderName = items.length > 1 ? `${first} 외 ${items.length - 1}건` : first;
    sessionStorage.setItem(
      PENDING_KEY,
      JSON.stringify({ orderId, items, customer: form, createdAt: new Date().toISOString() })
    );

    setPaying(true);
    try {
      await widgetsRef.current.requestPayment({
        orderId,
        orderName,
        successUrl: absUrl('/payment/success'),
        failUrl: absUrl('/payment/fail'),
        customerName: form.name.trim(),
        customerEmail: form.email.trim() || undefined,
        customerMobilePhone: form.phone.replace(/-/g, ''),
      });
    } catch (err) {
      // 사용자가 결제창을 닫은 경우 등
      setFormError(err?.message || '결제를 진행하지 못했어요.');
      setPaying(false);
    }
  };

  return (
    <div className="container page">
      <h1>주문 · 결제</h1>
      <p className="test-banner">테스트 결제 모드예요. 결제 과정은 실제와 같지만 돈은 청구되지 않아요.</p>
      <form className="checkout-grid" onSubmit={pay} noValidate>
        <div className="checkout-main">
          <section className="panel">
            <h2>주문자 · 배송 정보</h2>
            <div className="form-grid">
              <label>이름<input value={form.name} onChange={update('name')} autoComplete="name" required /></label>
              <label>휴대폰 번호<input value={form.phone} onChange={update('phone')} inputMode="tel" placeholder="010-0000-0000" autoComplete="tel" required /></label>
              <label className="full">이메일 <span className="muted small">선택 · 주문 안내를 받을 주소</span><input type="email" value={form.email} onChange={update('email')} autoComplete="email" /></label>
              <label className="full">배송지 주소<input value={form.address} onChange={update('address')} autoComplete="street-address" required /></label>
              <label className="full">상세 주소<input value={form.detail} onChange={update('detail')} /></label>
              <label className="full">배송 요청 사항<input value={form.request} onChange={update('request')} placeholder="예: 엘리베이터 없음, 3층" /></label>
            </div>
          </section>

          <section className="panel">
            <h2>치수 최종 확인</h2>
            <ul className="cart-list compact">
              {items.map((item) => (
                <li key={item.key} className="cart-row">
                  <ItemSummary item={item} />
                  <div className="cart-row-side">
                    <span className="muted small">{item.qty}개</span>
                    <p className="price">{won(itemPrice(item))}</p>
                  </div>
                </li>
              ))}
            </ul>
            <label className="check">
              <input type="checkbox" checked={agreeSize} onChange={(e) => setAgreeSize(e.target.checked)} />
              위 치수가 가구를 놓을 공간에 맞는지 확인했어요.
            </label>
            <label className="check">
              <input type="checkbox" checked={agreeCustom} onChange={(e) => setAgreeCustom(e.target.checked)} />
              입력한 치수로 만드는 맞춤 제작 상품이라 단순 변심으로는 교환·환불이 어렵다는 점을 확인했어요.
            </label>
          </section>

          <section className="panel">
            <h2>결제 수단</h2>
            {widgetError && <p className="error-text">결제위젯 오류: {widgetError}</p>}
            {!ready && !widgetError && <p className="muted">결제 수단을 불러오는 중…</p>}
            <div id="payment-method" />
            <div id="agreement" />
          </section>
        </div>

        <aside className="order-box sticky">
          <h2>결제 금액</h2>
          <dl>
            <div><dt>상품 금액</dt><dd>{won(total)}</dd></div>
            <div><dt>배송비</dt><dd>무료</dd></div>
            <div className="total"><dt>합계</dt><dd>{won(total)}</dd></div>
          </dl>
          {formError && <p className="error-text" role="alert">{formError}</p>}
          <button type="submit" className="btn primary block" disabled={!ready || paying}>
            {paying ? '결제창 여는 중…' : `${won(total)} 결제하기`}
          </button>
          <p className="muted small">결제 후 1일 안에 치수를 다시 확인하는 연락을 드려요.</p>
        </aside>
      </form>
    </div>
  );
}
