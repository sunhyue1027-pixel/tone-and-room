import { Link } from 'react-router-dom';
import Photo from './Photo.jsx';
import { photo } from '../data/photos.js';
import { sampleLink } from '../lib/sample.js';

// 짙은 바탕 푸터: 위 칸(사진 · 메뉴 · 상담 안내) + 맨 아래 화면 폭을 채우는 큰 글자
export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <div className="footer-thumbs" aria-hidden="true">
            <Photo src={photo('work-1')} alt="" />
            <Photo src={photo('work-7')} alt="" />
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
          <Link to="/contact">서비스 · 상담 · FAQ</Link>
          <Link to="/review">고객 후기</Link>
          <Link to="/works">완성 사례</Link>
        </div>
        <div className="footer-links-col">
          <h4>브랜드</h4>
          <Link to="/about">TONE &amp; ROOM 이야기</Link>
        </div>
      </div>

      <div className="container footer-news">
        <p className="footer-news-title">어떤 색이 내 방에 어울릴지 고민된다면, 샘플칩부터 받아 보세요.</p>
        <div className="footer-cta">
          <Link to={sampleLink()} className="footer-cta-link">무료 샘플칩 신청하기 →</Link>
          <span className="small muted">평일 10:00 – 18:00 · 신청 후 2~3일 도착</span>
        </div>
      </div>

      <div className="container footer-bottom muted small">
        이 사이트는 포트폴리오용이며, 결제는 테스트 모드로 동작해 실제 금액이 청구되지 않습니다.
      </div>
      <p className="footer-wordmark" aria-hidden="true">TONE&amp;ROOM</p>
    </footer>
  );
}
