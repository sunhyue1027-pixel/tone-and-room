// 토스페이먼츠 결제 승인.
// 1) 주문 항목으로 금액을 서버에서 다시 계산해, 브라우저에서 금액을 조작해도 통과하지 못하게 합니다.
// 2) 금액이 맞으면 토스페이먼츠 승인 API를 호출합니다.
import { cartTotal, validateItems } from '../src/lib/price.js';

// 토스페이먼츠 공식 문서에 공개된 "테스트용" 시크릿 키입니다. 실제 돈이 나가지 않습니다.
// 실제 운영 시에는 환경 변수 TOSS_SECRET_KEY에 라이브 키를 넣고, 코드에는 절대 적지 마세요.
const DOCS_TEST_SECRET_KEY = 'test_gsk_docs_OaPz8L5KdmQXkzRz3y47BMw6';

export async function confirmPayment(body, secretKey) {
  const key = secretKey || DOCS_TEST_SECRET_KEY;
  const { paymentKey, orderId, amount, items } = body || {};

  if (!paymentKey || !orderId || amount === undefined) {
    return { status: 400, data: { code: 'INVALID_REQUEST', message: '결제 정보가 올바르지 않아요.' } };
  }
  const check = validateItems(items);
  if (!check.ok) return { status: 400, data: { code: 'INVALID_ITEMS', message: check.message } };

  const expected = cartTotal(items);
  if (Number(amount) !== expected) {
    return { status: 400, data: { code: 'AMOUNT_MISMATCH', message: '결제 금액이 주문 금액과 달라요.' } };
  }

  const res = await fetch('https://api.tosspayments.com/v1/payments/confirm', {
    method: 'POST',
    headers: {
      Authorization: 'Basic ' + Buffer.from(key + ':').toString('base64'),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ paymentKey, orderId, amount: expected }),
  });
  const data = await res.json();
  return { status: res.status, data };
}
