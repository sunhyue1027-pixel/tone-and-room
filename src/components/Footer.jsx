import { useState } from 'react';
import { Link } from 'react-router-dom';
import Photo from './Photo.jsx';
import { photo } from '../data/photos.js';

// 짙은 바탕 푸터: 위 칸(사진 · 메뉴 · 소식 받기) + 맨 아래 화면 폭을 채우는 큰 글자
export default function Footer() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const submit = (e) => {
    e.preventDefault();
    if (email.trim()) setSent(true);
  };

  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <div className="footer-thumbs" aria-hidden="true">
            <Photo src={photo('work-1')} alt="" />
            <Photo src={photo('work-9')} alt="" />
          </div>
          <p className="muted small">나만의 취향으로 완성하는 단 하나의 공간.<br />운영 시간 평일 10:00 – 18:00</p>
        </div>
        <div className="footer-links-col">
          <h4>쇼핑</h4>
          <Link to="/shop">전체 제품</Link>
          <Link to="/color">컬러 팔레트</Link>
          <Link to="/wishlist">찜한 가구</Link>
        </div>
        <div className="footer-links-col">
          <h4>고객 지원</h4>
          <Link to="/contact">상담 · FAQ</Link>
          <Link to="/review">고객 후기</Link>
          <Link to="/works">완성 사례</Link>
        </div>
        <div className="footer-links-col">
          <h4>브랜드</h4>
          <Link to="/about">TONE &amp; ROOM 이야기</Link>
        </div>
      </div>

      <div className="container footer-news">
        <p className="footer-news-title">새 컬러와 컬렉션, 공방 이야기를 가장 먼저 받아 보세요.</p>
        {sent ? (
          <p className="footer-sent" role="status">신청해 주셔서 고마워요. (포트폴리오용 데모라 실제 메일은 보내지 않아요)</p>
        ) : (
          <form className="footer-form" onSubmit={submit}>
            <label htmlFor="footer-email" className="small muted">이메일</label>
            <div>
              <input id="footer-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
              <button type="submit">신청</button>
            </div>
          </form>
        )}
      </div>

      <div className="container footer-bottom muted small">
        이 사이트는 포트폴리오용이며, 결제는 테스트 모드로 동작해 실제 금액이 청구되지 않습니다.
      </div>
      <p className="footer-wordmark" aria-hidden="true">TONE&amp;ROOM</p>
    </footer>
  );
}
