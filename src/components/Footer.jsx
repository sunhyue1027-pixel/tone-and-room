import { Link } from 'react-router-dom';
import { ROOMS } from '../data/rooms.js';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <p className="logo">TONE <span>&amp;</span> ROOM</p>
          <p className="muted">나만의 취향으로 완성하는 단 하나의 공간.</p>
        </div>
        <div>
          <h4>쇼핑</h4>
          <Link to="/shop">전체 제품</Link>
          <Link to="/color">컬러 팔레트</Link>
          <Link to="/wishlist">찜한 가구</Link>
        </div>
        <div>
          <h4>공간</h4>
          {ROOMS.map((r) => <Link key={r.id} to={`/rooms/${r.id}`}>{r.name}</Link>)}
        </div>
        <div>
          <h4>고객 지원</h4>
          <Link to="/contact">상담 · FAQ</Link>
          <Link to="/review">고객 후기</Link>
          <Link to="/works">완성 사례</Link>
        </div>
        <div>
          <h4>브랜드</h4>
          <Link to="/about">TONE &amp; ROOM 이야기</Link>
          <p className="muted small">운영 시간 평일 10:00 – 18:00</p>
        </div>
      </div>
      <div className="container footer-bottom muted small">
        이 사이트는 포트폴리오용이며, 결제는 테스트 모드로 동작해 실제 금액이 청구되지 않습니다.
      </div>
    </footer>
  );
}
