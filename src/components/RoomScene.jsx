// 공간 장면 + "이 공간의 가구" 핫스팟. 점을 누르면 가구 정보 카드가 열립니다.
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FurnitureBody, StripeDefs, shade } from './FurniturePreview.jsx';
import { ROOM_SCALE, itemLink, lookColors } from '../data/rooms.js';
import { getProduct } from '../data/products.js';
import { getColor } from '../data/colors.js';
import { priceOf, won } from '../lib/price.js';

const W = 1200;
const H = 600;
const FLOOR = 470;
// 가구 높이 중 핫스팟 점을 찍을 위치 (아래에서부터 비율)
const DOT_AT = { chair: 0.82, table: 0.62, sofa: 0.6, drawer: 0.6 };

function Decor({ type, wall, floor }) {
  switch (type) {
    case 'window':
      return (
        <g>
          <rect x="300" y="70" width="230" height="250" rx="6" fill={shade(wall, 0.45)} stroke={shade(wall, -0.12)} strokeWidth="10" />
          <line x1="415" x2="415" y1="70" y2="320" stroke={shade(wall, -0.12)} strokeWidth="6" />
          <rect x="285" y="60" width="40" height="290" rx="4" fill={shade(wall, -0.05)} />
        </g>
      );
    case 'frame':
      return (
        <g>
          <rect x="880" y="110" width="130" height="96" rx="3" fill={shade(wall, 0.3)} stroke="#6B4A33" strokeWidth="6" />
          <circle cx="925" cy="150" r="18" fill="#C46A4A" opacity="0.7" />
          <path d="M890 196 L940 160 L1000 196Z" fill="#6E7149" opacity="0.6" />
        </g>
      );
    case 'lamp':
      return (
        <g>
          <line x1="80" x2="80" y1="250" y2={FLOOR} stroke="#3A3330" strokeWidth="4" />
          <path d="M50 250 L110 250 L96 205 L64 205Z" fill="#F4EFE6" stroke="#C9B9A6" />
          <ellipse cx="80" cy={FLOOR} rx="22" ry="5" fill="#3A3330" />
        </g>
      );
    case 'pendant':
      return (
        <g>
          <line x1="600" x2="600" y1="0" y2="150" stroke="#3A3330" strokeWidth="2" />
          <path d="M560 190 Q600 130 640 190Z" fill="#D2A14A" />
        </g>
      );
    case 'plant':
      return (
        <g>
          <path d="M1130 380 q-40 -60 -10 -130 q30 50 10 130Z" fill="#6E7149" />
          <path d="M1135 385 q30 -70 5 -150 q-40 60 -5 150Z" fill="#3F5646" />
          <path d="M1108 380 h50 l-8 90 h-34Z" fill="#B07D62" />
        </g>
      );
    case 'rug':
      return <ellipse cx="560" cy={FLOOR + 50} rx="380" ry="34" fill={shade(floor, -0.12)} opacity="0.55" />;
    default:
      return null;
  }
}

const WALL = '#FFFFFF';
const FLOOR_BG = '#F1EFEC';

export default function RoomScene({ room, interactive = true }) {
  const [open, setOpen] = useState(null);
  const navigate = useNavigate();

  return (
    <div className="room-scene" onMouseLeave={() => setOpen(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${room.name} 공간 연출`}>
        <StripeDefs />
        <rect width={W} height={H} fill={WALL} />
        <rect y={FLOOR} width={W} height={H - FLOOR} fill={FLOOR_BG} />
        <rect y={FLOOR - 8} width={W} height="8" fill="#E8E5E0" />
        {room.decor.map((d) => <Decor key={d} type={d} wall="#ECE9E4" floor={FLOOR_BG} />)}
        {room.items.map((it, i) => {
          const wpx = it.size.w * ROOM_SCALE;
          return (
            <g key={i} className={interactive ? 'room-item' : ''} onClick={interactive ? () => navigate(itemLink(it)) : undefined}>
              <ellipse cx={it.x} cy={FLOOR + 3} rx={wpx / 2 + 10} ry="7" fill="#000" opacity="0.08" />
              <FurnitureBody productId={it.productId} x={it.x} floor={FLOOR} scale={ROOM_SCALE} size={it.size} colors={lookColors(it)} />
            </g>
          );
        })}
      </svg>

      {interactive &&
        room.items.map((it, i) => {
          const p = getProduct(it.productId);
          const color = getColor(it.color);
          const left = (it.x / W) * 100;
          const top = ((FLOOR - it.size.h * ROOM_SCALE * (DOT_AT[it.productId] ?? 0.6)) / H) * 100;
          const isOpen = open === i;
          return (
            <div key={i} className="hotspot" style={{ left: `${left}%`, top: `${top}%` }}>
              <button
                className={`hotspot-dot ${isOpen ? 'on' : ''}`}
                aria-label={`${p.name} 정보 보기`}
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : i)}
                onMouseEnter={() => setOpen(i)}
              />
              {isOpen && (
                <Link to={itemLink(it)} className={`hotspot-card ${left > 60 ? 'left' : ''}`}>
                  <span className="eyebrow">{p.category}</span>
                  <b>{p.name}</b>
                  <span className="muted small">{it.size.w}×{it.size.d}×{it.size.h}cm · {color.name}</span>
                  <span className="price">{won(priceOf(p, it.size, lookColors(it)))}</span>
                  <span className="link-more small">이 구성으로 만들기 →</span>
                </Link>
              )}
            </div>
          );
        })}
    </div>
  );
}
