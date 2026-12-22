// 오늘의 추천 집들이: 실제 집 사진을 표지로 한 카드를 옆으로 넘겨 보는 슬라이드.
// 밀기(터치) · 마우스로 끌기 · 양옆 버튼 · 키보드 ←→ 로 넘기고, 아래 막대로 지금 위치를 보여 줘요.
// 카드를 누르면 그 집 이야기와 '이 집 톤으로 만들기' 추천 구성(바로 만들기 링크)을 크게 봐요.
// 마음에 드는 집은 하트로 표시해 두면 이 브라우저에 저장돼요. 데이터는 src/data/houses.js
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Photo from './Photo.jsx';
import { photo } from '../data/photos.js';
import { HOUSES } from '../data/houses.js';
import { getProduct } from '../data/products.js';
import { getColor } from '../data/colors.js';
import { itemLink } from '../data/rooms.js';

const LIKE_KEY = 'tone-and-room:house-likes';
const AVATAR = ['#C46A4A', '#8EA3B4', '#D2A14A', '#A3B18A', '#D7A6A0', '#2F3D55', '#7E6250', '#6E7149'];
const housePhoto = (h) => photo(`house-${h.id}`);
const pad = (n) => String(n).padStart(2, '0');

function loadLikes() {
  try {
    return new Set(JSON.parse(localStorage.getItem(LIKE_KEY)) || []);
  } catch {
    return new Set();
  }
}

function Owner({ house }) {
  return (
    <div className="ht-owner">
      <span className="ht-avatar" style={{ background: AVATAR[(house.id - 1) % AVATAR.length] }} aria-hidden="true">{house.owner[0]}</span>
      <span>
        <b>{house.owner}님의 집</b>
        <small>{house.place} · {house.size}</small>
      </span>
    </div>
  );
}

// 그 집 추천 구성의 주 색들 (겹친 동그라미)
function Palette({ house }) {
  const ids = [...new Set(house.picks.flatMap((p) => [p.color, p.leg]))].slice(0, 5);
  return (
    <span className="ht-palette" aria-hidden="true">
      {ids.map((id) => <i key={id} style={{ background: getColor(id)?.hex }} />)}
    </span>
  );
}

function Viewer({ index, setIndex, likes, toggle }) {
  const house = HOUSES[index];
  const n = HOUSES.length;
  const go = (d) => setIndex((index + d + n) % n);
  const closeRef = useRef(null);
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setIndex(null);
      if (e.key === 'ArrowRight') setIndex((i) => (i + 1) % n);
      if (e.key === 'ArrowLeft') setIndex((i) => (i - 1 + n) % n);
    };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [n, setIndex]);
  const liked = likes.has(house.id);
  return (
    <div className="ht-viewer" role="dialog" aria-modal="true" aria-label={house.title} onClick={() => setIndex(null)}>
      <div className="ht-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="ht-big">
          <Photo key={house.id} src={housePhoto(house)} alt={`${house.owner}님의 집: ${house.title}`} eager />
          <button type="button" className="ht-nav prev" onClick={() => go(-1)} aria-label="이전 집">‹</button>
          <button type="button" className="ht-nav next" onClick={() => go(1)} aria-label="다음 집">›</button>
          <span className="ht-count">{index + 1} / {n}</span>
        </div>
        <div className="ht-info">
          <button type="button" ref={closeRef} className="ht-close" onClick={() => setIndex(null)} aria-label="닫기">×</button>
          <Owner house={house} />
          <h3>{house.title}</h3>
          <dl className="ht-facts">
            <div><dt>평수</dt><dd>{house.size}</dd></div>
            <div><dt>가족</dt><dd>{house.family}</dd></div>
            <div><dt>스타일</dt><dd>{house.style}</dd></div>
          </dl>
          <p className="ht-story">{house.story}</p>
          <div className="ht-tags">{house.tags.map((t) => <span key={t}>#{t}</span>)}</div>

          <div className="ht-picks">
            <span className="ht-label">이 집 톤으로 만든다면</span>
            {house.picks.map((it, i) => {
              const p = getProduct(it.productId);
              return (
                <Link key={i} to={itemLink(it)} className="ht-pick">
                  <span className="ht-palette" aria-hidden="true">
                    <i style={{ background: getColor(it.color)?.hex }} />
                    <i style={{ background: getColor(it.leg)?.hex }} />
                  </span>
                  <span className="ht-pick-text">
                    <b>{p.name} <em>{it.note}</em></b>
                    <small>{it.size.w}×{it.size.d}×{it.size.h}cm · {getColor(it.color)?.name} · {getColor(it.leg)?.name}</small>
                  </span>
                  <span className="ht-pick-go" aria-hidden="true">만들기 →</span>
                </Link>
              );
            })}
          </div>

          <button type="button" className={`ht-like-wide${liked ? ' on' : ''}`} aria-pressed={liked} onClick={() => toggle(house.id)}>
            {liked ? '♥ 마음에 든 집' : '♡ 이 집 마음에 들어요'}
          </button>
          <p className="ht-credit">
            사진 <a href={house.source} target="_blank" rel="noreferrer">Unsplash</a> · 사진 속 가구는 참고용이고, 위 구성은 TONE &amp; ROOM에서 맞출 수 있는 추천이에요.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function HouseTour() {
  const [open, setOpen] = useState(null);
  const [likes, setLikes] = useState(loadLikes);
  const [pos, setPos] = useState({ at: 0, start: true, end: false, ratio: 0, view: 1 });
  const trackRef = useRef(null);
  const drag = useRef(null);
  const dragged = useRef(false);

  // 지금 맨 왼쪽에 보이는 카드 번호 · 양 끝 여부 · 막대 위치
  const onScroll = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.firstElementChild;
    const step = card ? card.getBoundingClientRect().width + parseFloat(getComputedStyle(el).columnGap || 0) : el.clientWidth;
    const max = Math.max(1, el.scrollWidth - el.clientWidth);
    setPos({
      at: Math.min(HOUSES.length - 1, Math.round(el.scrollLeft / step)),
      start: el.scrollLeft <= 8,
      end: el.scrollLeft >= max - 8,
      ratio: el.scrollLeft / max,
      view: Math.min(1, el.clientWidth / el.scrollWidth),
    });
  }, []);
  useEffect(() => {
    onScroll();
    window.addEventListener('resize', onScroll);
    return () => window.removeEventListener('resize', onScroll);
  }, [onScroll]);

  // 카드 한 장씩 넘기기
  const page = (dir) => {
    const el = trackRef.current;
    const card = el.firstElementChild;
    const step = card.getBoundingClientRect().width + parseFloat(getComputedStyle(el).columnGap || 0);
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  // 마우스로 끌어 넘기기 (터치는 기본 스크롤)
  const onDown = (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    drag.current = { x: e.clientX, left: trackRef.current.scrollLeft, moved: false };
  };
  const onMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 5) {
      d.moved = true;
      trackRef.current.classList.add('dragging');
    }
    trackRef.current.scrollLeft = d.left - dx;
  };
  const onUp = () => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    dragged.current = d.moved;
    setTimeout(() => (dragged.current = false), 0);
    trackRef.current.classList.remove('dragging');
  };

  const toggle = (id) => {
    setLikes((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      try {
        localStorage.setItem(LIKE_KEY, JSON.stringify([...next]));
      } catch {
        /* 저장 공간을 못 쓰면 이번 방문에서만 */
      }
      return next;
    });
  };

  return (
    <section className="section ht" aria-labelledby="ht-title">
      <div className="container">
        <div className="ht-head">
          <div>
            <p className="ht-eyebrow">HOUSEWARMING</p>
            <h2 id="ht-title" className="section-title">오늘의 추천 집들이</h2>
            <p className="muted">실제 집 사진으로 둘러보는 공간 이야기. 마음에 드는 집의 톤 그대로 가구를 맞춰 보세요.</p>
          </div>
          <div className="ht-controls">
            <span className="ht-index" aria-live="polite"><b>{pad(pos.at + 1)}</b> / {pad(HOUSES.length)}</span>
            <button type="button" className="ht-arrow" onClick={() => page(-1)} disabled={pos.start} aria-label="이전 집">←</button>
            <button type="button" className="ht-arrow" onClick={() => page(1)} disabled={pos.end} aria-label="다음 집">→</button>
          </div>
        </div>

        <div
          className="ht-track"
          ref={trackRef}
          role="region"
          aria-label="추천 집들이 목록"
          tabIndex={0}
          onScroll={onScroll}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') { e.preventDefault(); page(1); }
            if (e.key === 'ArrowLeft') { e.preventDefault(); page(-1); }
          }}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerLeave={onUp}
          onClickCapture={(e) => {
            if (dragged.current) {
              e.preventDefault();
              e.stopPropagation();
            }
          }}
        >
          {HOUSES.map((h, i) => {
            const liked = likes.has(h.id);
            return (
              <article key={h.id} className="ht-card">
                <div className="ht-cover">
                  <button type="button" className="ht-open" onClick={() => setOpen(i)} aria-label={`${h.owner}님의 집 '${h.title}' 자세히 보기`}>
                    <Photo src={housePhoto(h)} alt="" />
                    <span className="ht-shade" aria-hidden="true" />
                    <span className="ht-cover-text" aria-hidden="true">
                      <span className="ht-badge">{h.size} · {h.family}</span>
                      <strong>{h.title}</strong>
                    </span>
                  </button>
                  <button type="button" className={`ht-like${liked ? ' on' : ''}`} aria-pressed={liked} aria-label={liked ? '마음에 든 집에서 빼기' : '이 집 마음에 들어요'} onClick={() => toggle(h.id)}>
                    {liked ? '♥' : '♡'}
                  </button>
                </div>
                <div className="ht-meta">
                  <Owner house={h} />
                  <span className="ht-style"><Palette house={h} />{h.style}</span>
                </div>
              </article>
            );
          })}
        </div>

        <div className="ht-bar" aria-hidden="true">
          <i style={{ width: `${pos.view * 100}%`, left: `${pos.ratio * (1 - pos.view) * 100}%` }} />
        </div>
      </div>
      {open !== null && <Viewer index={open} setIndex={setOpen} likes={likes} toggle={toggle} />}
    </section>
  );
}
