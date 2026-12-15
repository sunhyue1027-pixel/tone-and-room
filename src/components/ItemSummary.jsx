import FurniturePreview from './FurniturePreview.jsx';
import { getProduct } from '../data/products.js';
import { colorSummary } from '../lib/parts.js';
import { findPreset } from '../lib/price.js';

export default function ItemSummary({ item }) {
  const product = getProduct(item.productId);
  const preset = findPreset(product, item.size);
  return (
    <div className="item-summary">
      <div className="item-thumb">
        <FurniturePreview productId={product.id} size={item.size} colors={item.colors} showDims={false} numbers={product.id === 'drawer'} />
      </div>
      <div>
        <h3>{product.name}</h3>
        <p className="muted small">
          {preset ? `${preset.label} · ` : '맞춤 사이즈 · '}가로 {item.size.w} × 깊이 {item.size.d} × 높이 {item.size.h}cm
        </p>
        <p className="muted small">{colorSummary(product.id, item.size, item.colors)}</p>
        {item.memo && <p className="muted small">요청: {item.memo}</p>}
      </div>
    </div>
  );
}
