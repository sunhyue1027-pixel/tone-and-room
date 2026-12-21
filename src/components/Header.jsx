import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../lib/cart.jsx';
import { useWishlist } from '../lib/wishlist.jsx';
import { sampleLink } from '../lib/sample.js';

const NAV = [
  { to: '/shop', label: '제품' },
  { to: '/color', label: '컬러' },
  { to: '/works', label: '완성 사례' },
  { to: '/contact', label: '서비스' },
];

export default function Header() {
  const { count } = useCart();
  const { ids } = useWishlist();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const { pathname } = useLocation();
  const navigate = useNavigate();
  useEffect(() => setOpen(false), [pathname]);

  const search = (e) => {
    e.preventDefault();
    navigate(q.trim() ? `/shop?q=${encodeURIComponent(q.trim())}` : '/shop');
    // 모바일: 같은 /shop 안에서 검색해도 메뉴를 닫고 키보드를 내려요
    setOpen(false);
    e.currentTarget.querySelector('input')?.blur();
  };

  const searchForm = (cls, id) => (
    <form className={cls} role="search" onSubmit={search}>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" />
      </svg>
      <input id={id} type="search" enterKeyHint="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="가구나 색 이름으로 찾기" />
    </form>
  );

  return (
    <header className="header">
      <div className="topbar">
        <div className="container topbar-inner">
          <span>전 제품 맞춤 제작 · 무료 배송</span>
          <Link to={sampleLink()} className="hide-sm">컬러 샘플칩 무료 발송</Link>
          <Link to="/contact" className="hide-sm">쇼룸 방문 예약</Link>
        </div>
      </div>
      <div className="container header-inner">
        <Link to="/" className="logo" aria-label="TONE & ROOM 홈">
          TONE <span>&amp;</span> ROOM
        </Link>
        <nav className={`nav ${open ? 'open' : ''}`} aria-label="주 메뉴">
          {/* 모바일 메뉴 맨 위 검색창 (넓은 화면에서는 숨기고 헤더 검색창을 써요) */}
          {searchForm('search nav-search', 'nav-search')}
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              className={({ isActive }) => (isActive || (n.match && pathname.startsWith(n.match)) ? 'active' : '')}
            >
              {n.label}
            </NavLink>
          ))}
          <div className="nav-auth">
            <Link to="/login">로그인</Link>
            <Link to="/signup">회원가입</Link>
          </div>
        </nav>
        {searchForm('search header-search', 'header-search')}
        <div className="header-actions">
          <Link to="/wishlist" className="icon-link" aria-label={`찜한 가구, ${ids.length}개`}>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              {/* 장바구니 아이콘과 같은 폭(3.5~20.5) · 높이로 맞춘 하트 */}
              <path d="M12 20.5s-8.5-5-8.5-11.2A4.7 4.7 0 0 1 12 6.3a4.7 4.7 0 0 1 8.5 3c0 6.2-8.5 11.2-8.5 11.2Z" />
            </svg>
            {ids.length > 0 && <span className="badge">{ids.length}</span>}
          </Link>
          <Link to="/cart" className="icon-link" aria-label={`장바구니, ${count}개 담김`}>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M5 7h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 7Z" />
              <path d="M9 7V6a3 3 0 0 1 6 0v1" />
            </svg>
            {count > 0 && <span className="badge">{count}</span>}
          </Link>
          <div className="auth-links">
            <Link to="/login">로그인</Link>
            <Link to="/signup" className="signup">회원가입</Link>
          </div>
          <button className="menu-btn" aria-label={open ? "메뉴 닫기" : "메뉴 열기"} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
            <span /><span /><span />
          </button>
        </div>
      </div>
    </header>
  );
}
