import { Link, useParams } from 'react-router-dom';
import RoomScene from '../components/RoomScene.jsx';
import Carousel from '../components/Carousel.jsx';
import ProductCard from '../components/ProductCard.jsx';
import FurniturePreview from '../components/FurniturePreview.jsx';
import NotFound from './NotFound.jsx';
import { ROOMS, getRoom, itemLink, lookColors } from '../data/rooms.js';
import { getProduct } from '../data/products.js';
import { getColor } from '../data/colors.js';
import LookPreview from '../components/LookPreview.jsx';
import { WORKS } from '../data/content.js';
import { priceOf, won } from '../lib/price.js';

export default function Room() {
  const { id } = useParams();
  const room = getRoom(id);
  if (!room) return <NotFound />;

  const productIds = [...new Set(room.items.map((i) => i.productId))];
  const works = WORKS.filter((w) => productIds.includes(w.productId));

  return (
    <div className="page room-page">
      <div className="container">
        <nav className="breadcrumb" aria-label="현재 위치">공간<span>/</span>{room.name}</nav>
        <h1>{room.name}</h1>

        <div className="room-tabs" role="tablist" aria-label="공간">
          {ROOMS.map((r) => (
            <Link key={r.id} to={`/rooms/${r.id}`} role="tab" aria-selected={r.id === room.id} className={`chip ${r.id === room.id ? 'on' : ''}`}>
              {r.name}
            </Link>
          ))}
        </div>

        {/* 공간 장면 + 이 공간의 가구 */}
        <section className="shop-look">
          <RoomScene room={room} />
          <div className="look-list">
            <h2>{room.headline}</h2>
            <p className="muted">{room.intro}</p>
            <ul>
              {room.items.map((it, i) => {
                const p = getProduct(it.productId);
                return (
                  <li key={i}>
                    <Link to={itemLink(it)} className="look-item">
                      <span className="look-thumb">
                        <LookPreview look={it} wall={room.wall} />
                      </span>
                      <span>
                        <b>{p.name}</b>
                        <span className="muted small">{it.size.w}×{it.size.d}×{it.size.h}cm · {getColor(it.color).name}</span>
                        <span className="price">{won(priceOf(p, it.size, lookColors(it)))}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      </div>

      <section className="section">
        <div className="container">
          <h2 className="section-title">{room.name}에 어울리는 가구</h2>
          <Carousel label={`${room.name} 가구`}>
            {productIds.map((pid) => <ProductCard key={pid} product={getProduct(pid)} />)}
          </Carousel>
        </div>
      </section>

      {works.length > 0 && (
        <section className="section alt">
          <div className="container">
            <div className="section-head">
              <h2 className="section-title">{room.name} 완성 사례</h2>
              <Link to="/works" className="link-more">더 보기 →</Link>
            </div>
            <Carousel label="완성 사례">
              {works.map((w) => (
                <Link key={w.id} to={itemLink(w)} className="card idea-card">
                  <div className="card-media">
                    <LookPreview look={w} />
                  </div>
                  <div className="card-body">
                    <h3>{w.title}</h3>
                    <p className="muted small">{w.place}</p>
                  </div>
                </Link>
              ))}
            </Carousel>
          </div>
        </section>
      )}

      <section className="section container center">
        <h2 className="section-title">우리 집 {room.name} 치수로 직접 만들어 보세요</h2>
        <Link to="/shop" className="btn primary">제품 둘러보기</Link>
      </section>
    </div>
  );
}
