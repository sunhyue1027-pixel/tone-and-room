import { Link } from 'react-router-dom';
import FurniturePreview from '../components/FurniturePreview.jsx';
import { COLORS, COMBOS, TONES, getColor } from '../data/colors.js';
import LookPreview from '../components/LookPreview.jsx';
import { itemLink } from '../data/rooms.js';
import { comboLook, configLink, defaultColors } from '../lib/parts.js';
import { baseSize } from '../data/products.js';
import { getProduct } from '../data/products.js';

export default function ColorPage() {
  return (
    <div className="container page">
      <p className="eyebrow">Color</p>
      <h1>컬러 팔레트</h1>
      <p className="muted">모든 가구에 같은 14가지 컬러를 쓸 수 있어요. 컬러를 누르면 그 색으로 소파를 만들어 볼 수 있어요.</p>

      {TONES.map((tone) => (
        <section key={tone} className="palette-group">
          <h2>{tone}</h2>
          <div className="palette">
            {COLORS.filter((c) => c.tone === tone).map((c) => (
              <Link key={c.id} to={configLink('sofa', baseSize(getProduct('sofa')), defaultColors('sofa', baseSize(getProduct('sofa')), c.id))} className="palette-chip">
                <span style={{ background: c.hex }} />
                <b>{c.name}</b>
                <em>{c.hex}</em>
              </Link>
            ))}
          </div>
        </section>
      ))}

      <section className="section">
        <h2 className="section-title">인테리어 톤별 추천 조합</h2>
        <div className="grid-3">
          {COMBOS.map((combo) => {
            const p = getProduct(combo.product);
            const color = getColor(combo.color);
            const leg = getColor(combo.leg);
            return (
              <Link key={combo.title} to={itemLink(comboLook(combo))} className="card">
                <div className="card-media">
                  <LookPreview look={comboLook(combo)} wall={combo.wall} />
                </div>
                <div className="card-body">
                  <h3>{combo.title}</h3>
                  <p className="muted small">{combo.desc}</p>
                  <p className="small">{color.name} + {leg.name} · {p.name}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
