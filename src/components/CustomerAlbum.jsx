// 고객 방 앨범: 고객 집에 놓인 가구 사진을 사진첩처럼 비율을 섞어 옆으로 늘어놓고, 밀거나 끌어서 · 양옆 버튼으로 넘겨 봐요.
// 사진을 누르면 크게 보며 그 고객의 후기 · 들인 가구의 치수와 컬러 · 같은 구성으로 만들기 링크를 볼 수 있어요.
// 마음에 드는 사진은 하트로 표시해 두면 이 브라우저에 저장돼요.
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Photo from './Photo.jsx';
import { Stars } from './ReviewCard.jsx';
import { workPhoto } from '../data/photos.js';
import { getProduct } from '../data/products.js';
import { getRoom, itemLink } from '../data/rooms.js';
import { getColor } from '../data/colors.js';
import { WORKS, reviewOfWork } from '../data/content.js';

const LIKE_KEY = 'tone-and-room:album-likes';
// 사진첩처럼 세로 · 정사각 · 가로 비율을 섞어요
const SHAPES = [4 / 5, 1, 3 / 4, 4 / 3, 4 / 5, 1];
const AVATAR = ['#C46A4A', '#8EA3B4', '#D2A14A', '#A3B18A', '#D7A6A0', '#2F3D55'];

function loadLikes() {
  try {
    return new Set(JSON.parse(localStorage.getItem(LIKE_KEY)) || []);
  } catch {
    return new Set();
  }
}

function Author({ work }) {
  const review = reviewOfWork(work);
  const name = review?.name || '고객';
  return (
    <div className="al-author">
      <span className="al-avatar" style={{ background: AVATAR[work.id % AVATAR.length] }} aria-hidden="true">{name[0]}</span>
      <span>
        <b>{name}</b>
        <small>{work.place}</small>
      </span>
    </div>
  );
}

function Swatches({ work }) {
  return (
    <span className="al-swatches" aria-hidden="true">
      {[work.color, work.leg].map((id) => (
        <i key={id} style={{ background: getColor(id)?.hex }} />
      ))}
    </span>
  );
}

function Viewer({ list, index, setIndex, likes, toggle }) {
  const work = list[index];
  const p = getProduct(work.productId);
  const review = reviewOfWork(work);
  const go = (d) => setIndex((index + d + list.length) % list.length);
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setIndex(null);
      if (e.key === 'ArrowRight') setIndex((i) => (i + 1) % list.length);
      if (e.key === 'ArrowLeft') setIndex((i) => (i - 1 + list.length) % list.length);
    };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [list.length, setIndex]);
  return (
    <div className="al-viewer" role="dialog" aria-modal="true" aria-label={work.title} onClick={() => setIndex(null)}>
      <div className="al-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="al-big">
          <Photo key={work.id} src={workPhoto(work)} alt={work.title} eager />
          <button type="button" className="al-nav prev" onClick={() => go(-1)} aria-label="이전 사진">‹</button>
          <button type="button" className="al-nav next" onClick={() => go(1)} aria-label="다음 사진">›</button>
          <span className="al-count">{index + 1} / {list.length}</span>
        </div>
        <div className="al-info">
          <button type="button" className="al-close" onClick={() => setIndex(null)} aria-label="닫기">×</button>
          <Author work={work} />
          <h3>{work.title}</h3>
          {review && (
            <div className="al-review">
              <Stars n={review.rating} />
              <p>{review.text}</p>
            </div>
          )}
          <div className="al-tags">{work.tags.map((t) => <span key={t}>#{t}</span>)}</div>
          <div className="al-product">
            <span className="al-label">사진 속 가구</span>
            <div className="al-product-row">
              <Swatches work={work} />
              <span>
                <b>{p.name}</b>
                <small>{work.size.w}×{work.size.d}×{work.size.h}cm · {getColor(work.color)?.name} · {getColor(work.leg)?.name}</small>
              </span>
            </div>
            <Link className="btn hc-primary al-cta" to={itemLink(work)}>이 구성으로 만들기 →</Link>
          </div>
          <button type="button" className={`al-like-wide${likes.has(work.id) ? ' on' : ''}`} aria-pressed={likes.has(work.id)} onClick={() => toggle(work.id)}>
            {likes.has(work.id) ? '♥ 마음에 든 사진' : '♡ 마음에 들어요'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function CustomerAlbum() {
  const [room, setRoom] = useState('all');
  const [open, setOpen] = useState(null);
  const [likes, setLikes] = useState(loadLikes);
  const rooms = ['all', ...new Set(WORKS.map((w) => w.room))];
  const list = WORKS.filter((w) => room === 'all' || w.room === room);
  const trackRef = useRef(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const drag = useRef(null);
  const dragged = useRef(false);

  // 양 끝에 닿았는지 (버튼 감추기용)
  const onScroll = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft <= 24, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 24 });
  }, []);
  useEffect(() => {
    const el = trackRef.current;
    if (el) el.scrollLeft = 0;
    onScroll();
    window.addEventListener('resize', onScroll);
    return () => window.removeEventListener('resize', onScroll);
  }, [room, onScroll]);
  const page = (dir) => {
    const el = trackRef.current;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' });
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
    <section className="section album" aria-labelledby="album-title">
      <div className="container">
        <div className="album-head">
          <div>
            <p className="al-eyebrow">PHOTO ALBUM</p>
            <h2 id="album-title" className="section-title">고객 방 앨범</h2>
            <p className="muted">고객 집에 놓인 TONE &amp; ROOM 가구예요. 사진을 누르면 후기와 치수 · 컬러를 볼 수 있어요.</p>
          </div>
          <Link to="/review" className="link-more">후기 전체 보기 →</Link>
        </div>

        <div className="pill-row al-filter" role="group" aria-label="공간으로 거르기">
          {rooms.map((r) => (
            <button key={r} type="button" className={`pill ${room === r ? 'on' : ''}`} aria-pressed={room === r} onClick={() => setRoom(r)}>
              {r === 'all' ? '전체' : getRoom(r).name}
            </button>
          ))}
        </div>

        <div className="al-stage">
          <button type="button" className="al-arrow prev" onClick={() => page(-1)} disabled={edge.start} aria-label="이전 사진들">←</button>
          <button type="button" className="al-arrow next" onClick={() => page(1)} disabled={edge.end} aria-label="다음 사진들">→</button>
        <div
          className="al-grid"
          ref={trackRef}
          onScroll={onScroll}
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
          {list.map((w, i) => {
            const p = getProduct(w.productId);
            const liked = likes.has(w.id);
            return (
              <article key={w.id} className="al-card" style={{ '--ar': SHAPES[(w.id + i) % SHAPES.length] }}>
                <div className="al-photo">
                  <button type="button" className="al-open" onClick={() => setOpen(i)} aria-label={`${w.title} 크게 보기`}>
                    <Photo src={workPhoto(w)} alt={w.title} />
                  </button>
                  <span className="al-room">{getRoom(w.room).name}</span>
                  <button type="button" className={`al-like${liked ? ' on' : ''}`} aria-pressed={liked} aria-label={liked ? '마음에 든 사진에서 빼기' : '마음에 들어요'} onClick={() => toggle(w.id)}>
                    {liked ? '♥' : '♡'}
                  </button>
                </div>
                <Author work={w} />
                <p className="al-title">{w.title}</p>
                <Link to={itemLink(w)} className="al-chip">
                  <Swatches work={w} />
                  {p.name} · {w.size.w}×{w.size.d}×{w.size.h}cm
                </Link>
              </article>
            );
          })}
        </div>
        </div>
      </div>
      {open !== null && list[open] && <Viewer list={list} index={open} setIndex={setOpen} likes={likes} toggle={toggle} />}
    </section>
  );
}
