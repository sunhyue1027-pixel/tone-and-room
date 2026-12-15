import { Link, useSearchParams } from 'react-router-dom';

export default function PaymentFail() {
  const [params] = useSearchParams();
  const code = params.get('code');
  const message = params.get('message');
  const canceled = code === 'PAY_PROCESS_CANCELED' || code === 'USER_CANCEL';
  return (
    <div className="container page narrow center">
      <h1>{canceled ? '결제를 취소했어요' : '결제에 실패했어요'}</h1>
      <p className="muted">{message || '잠시 후 다시 시도해 주세요.'}</p>
      {code && <p className="muted small">오류 코드: {code}</p>}
      <div className="row-gap">
        <Link to="/checkout" className="btn primary">다시 결제하기</Link>
        <Link to="/cart" className="btn">장바구니</Link>
      </div>
    </div>
  );
}
