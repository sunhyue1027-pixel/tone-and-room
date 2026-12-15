import { useState } from 'react';
import { Link } from 'react-router-dom';
import PageHero from '../components/PageHero.jsx';
import Photo from '../components/Photo.jsx';
import { photo } from '../data/photos.js';
import FurniturePreview from '../components/FurniturePreview.jsx';
import { COLORS, COMBOS, FABRICS, STRIPES, TONES, WOODS, getColor, isFabricOnly, swatchBg } from '../data/colors.js';
import { PRODUCTS, baseSize, getProduct } from '../data/products.js';
import { itemLink } from '../data/rooms.js';
import { comboLook, configLink, defaultColors } from '../lib/parts.js';

// 고른 색을 입힐 수 있는 가구 (스트라이프는 천 부분이 있는 의자·소파만)
const productsFor = (c) => PRODUCTS.filter((p) => !isFabricOnly(c.id) || p.id === 'chair' || p.id === 'sofa');

export default function ColorPage() {
  const [tone, setTone] = useState('전체');
  const [picked, setPicked] = useState('terracotta');
  const list = tone === '전체' ? COLORS : COLORS.filter((c) => c.tone === tone);
  const pc = getColor(picked);

  return (
    <>
      <PageHero eyebrow="COLOR" title="색을 고르면, 방이 달라져요" lead={`가구 매장에서 많이 쓰는 컬러 ${COLORS.length}가지, 패브릭·가죽 ${FABRICS.length}가지, 스트라이프 ${STRIPES.length}가지, 원목·금속 ${WOODS.length}가지를 부분마다 조합할 수 있어요.`} art={['ArchChair', 'Stool']} />

      <section className="section">
        <div className="container color-lab">
          <div>
            <div className="chips filter" role="group" aria-label="톤">
              {['전체', ...TONES].map((t) => (
                <button key={t} className={`chip ${tone === t ? 'on' : ''}`} onClick={() => setTone(t)}>{t}</button>
              ))}
            </div>
            <div className="palette">
              {list.map((c) => (
                <button key={c.id} className={`palette-chip ${picked === c.id ? 'on' : ''}`} onClick={() => setPicked(c.id)} aria-pressed={picked === c.id}>
                  <span style={{ background: c.hex }} />
                  <b>{c.name}</b>
                  <em>{c.tone} · {c.hex}</em>
                </button>
              ))}
            </div>

            <h2 className="sub-title">패브릭 · 가죽 <span className="muted small">쿠션·소파 전용 · 부클레·벨벳·가죽은 추가 금액</span></h2>
            <div className="palette">
              {FABRICS.map((c) => (
                <button key={c.id} className={`palette-chip ${picked === c.id ? 'on' : ''}`} onClick={() => setPicked(c.id)} aria-pressed={picked === c.id}>
                  <span style={{ background: swatchBg(c) }} />
                  <b>{c.name}</b>
                  <em>{c.hex}</em>
                </button>
              ))}
            </div>

            <h2 className="sub-title">스트라이프 원단 <span className="muted small">쿠션·소파 몸통 전용</span></h2>
            <div className="palette">
              {STRIPES.map((c) => (
                <button key={c.id} className={`palette-chip ${picked === c.id ? 'on' : ''}`} onClick={() => setPicked(c.id)} aria-pressed={picked === c.id}>
                  <span style={{ background: swatchBg(c) }} />
                  <b>{c.name}</b>
                  <em>면 혼방 원단</em>
                </button>
              ))}
            </div>

            <h2 className="sub-title">원목 · 금속 마감 <span className="muted small">다리·프레임·손잡이</span></h2>
            <div className="wood-row">
              {WOODS.map((w) => (
                <div key={w.id} className="wood-chip">
                  <span style={{ background: swatchBg(w) }} />
                  <b>{w.name}</b>
                </div>
              ))}
            </div>
          </div>

          {/* 고른 색을 가구에 입혀 보기 */}
          <aside className="color-try">
            <p className="eyebrow">미리 입혀 보기</p>
            <h2>{pc.name}</h2>
            <div className="try-grid">
              {productsFor(pc).map((p) => {
                const size = baseSize(p);
                const colors = defaultColors(p.id, size, picked);
                return (
                  <Link key={p.id} to={configLink(p.id, size, colors)} className="try-item">
                    <FurniturePreview productId={p.id} size={size} colors={colors} showDims={false} />
                    <span>{p.name} →</span>
                  </Link>
                );
              })}
            </div>
            <Link to="/contact" className="btn block">이 색 샘플칩 무료로 받기</Link>
          </aside>
        </div>
      </section>

      <section className="section alt">
        <div className="container">
          <h2 className="section-title">인테리어 톤별 추천 조합</h2>
          <div className="grid-3">
            {COMBOS.map((combo) => {
              const p = getProduct(combo.product);
              return (
                <Link key={combo.title} to={itemLink(comboLook(combo))} className="card">
                  <div className="card-media">
                    <Photo src={photo(combo.photo)} alt={combo.title} />
                  </div>
                  <div className="card-body">
                    <h3>{combo.title}</h3>
                    <p className="muted small">{combo.desc}</p>
                    <p className="combo-chips small">
                      <i style={{ background: getColor(combo.color).hex }} /> {getColor(combo.color).name}
                      <i style={{ background: getColor(combo.leg).hex }} /> {getColor(combo.leg).name} · {p.name}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
