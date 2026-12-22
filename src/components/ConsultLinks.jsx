// 치수 상담 연락 링크 (전화 · 카카오톡). 번호와 채널 주소는 src/lib/site.js 에서 바꿔요.
import { CONTACT_PHONE, KAKAO_URL } from '../lib/site.js';

export default function ConsultLinks() {
  return (
    <p className="drawer-contact">
      <a href={`tel:${CONTACT_PHONE.replace(/-/g, '')}`} className="drawer-pull">전화로 상담하기 {CONTACT_PHONE}</a>
      <a href={KAKAO_URL} target="_blank" rel="noopener noreferrer" className="drawer-pull">카카오톡으로 상담하기 →</a>
    </p>
  );
}
