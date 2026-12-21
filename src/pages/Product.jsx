import { Suspense, lazy, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import FurniturePreview from '../components/FurniturePreview.jsx';
import HeartButton from '../components/HeartButton.jsx';
import ProductCard from '../components/ProductCard.jsx';
import NotFound from './NotFound.jsx';
import { PRODUCTS, getProduct } from '../data/products.js';
import { COLORS, TONES, WOODS, getColor, isWood, swatchBg } from '../data/colors.js';
import { DIM_LABEL, calcPrice, findPreset, validateSize, won } from '../lib/price.js';
import { decodeColors, drawerLayout, normalizeColors, partsFor } from '../lib/parts.js';
import { useCart } from '../lib/cart.jsx';
import { sampleLink } from '../lib/sample.js';

// 3D는 무거워서 가구 상세 페이지에 들어올 때만 따로 불러옵니다
const Stage3D = lazy(() => import('../components/three/Stage3D.jsx'));

// 3D(WebGL)를 쓸 수 있는 기기인지 — 안 되면 2D 그림으로 보여 줍니다
function hasWebGL() {
  try {
    if (typeof window === 'undefined') return false;
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}


// 서랍장 '한 번에 칠하기' 조합: 서랍 자리(줄 r, 칸 c)마다 색을 정해요. 몸체 · 손잡이(다리)도 함께 바뀌어요
const DRAWER_PRESETS = [
  { id: 'checker', name: '체커 3색', body: 'warmwhite', handle: 'gold', f: (r, c) => ['terracotta', 'dustyblue', 'mustard'][(r + c * 2) % 3] },
  { id: 'blue', name: '블루 그라데이션', body: 'warmwhite', handle: 'oak', f: (r, c, rows) => ['lightgray', 'dustyblue', 'navy'][Math.round((r / Math.max(1, rows - 1)) * 2)] },
  { id: 'sage', name: '세이지 투톤', body: 'sage', handle: 'whiteoak', f: (r, c) => ((r + c) % 2 ? 'sage' : 'warmwhite') },
  { id: 'warm', name: '웜 컬러', body: 'oatmeal', handle: 'walnut', f: (r) => ['rose', 'terracotta', 'mustard', 'clay', 'burgundy', 'sand'][r % 6] },
  { id: 'mono', name: '한 가지 색', body: 'greige', handle: 'black', f: () => 'greige' },
];

export default function Product() {
  const { id } = useParams();
  const product = getProduct(id);
  if (!product) return <NotFound />;
  return <Configurator key={product.id} product={product} />;
}

// URL(?w=&d=&h=)로 들어온 사이즈를 기본 사이즈 / 직접 입력 중 하나로 맞춥니다
function initialSize(product, params) {
  const s = { w: Number(params.get('w')), d: Number(params.get('d')), h: Number(params.get('h')) };
  const idx = product.sizes.findIndex((p) => p.w === s.w && p.d === s.d && p.h === s.h);
  if (idx >= 0) return { choice: String(idx), input: { w: String(s.w), d: String(s.d), h: String(s.h) } };
  if (product.sizeMode === 'custom' && !Object.keys(validateSize(product, s)).length) {
    return { choice: 'custom', input: { w: String(s.w), d: String(s.d), h: String(s.h) } };
  }
  const b = product.sizes[0];
  return { choice: '0', input: { w: String(b.w), d: String(b.d), h: String(b.h) } };
}

function Configurator({ product }) {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { add } = useCart();

  const [{ choice: initChoice, input: initInput }] = useState(() => initialSize(product, params));
  const [choice, setChoice] = useState(initChoice); // '0' | '1' | 'custom'
  const [input, setInput] = useState(initInput);
  const [rawColors, setRawColors] = useState(() => decodeColors(params.get('c')));
  const [activePart, setActivePart] = useState(null);
  const [qty, setQty] = useState(1);
  const [toast, setToast] = useState('');
  const [use3D] = useState(hasWebGL);
  const [resetKey, setResetKey] = useState(0);

  // 사이즈
  const custom = choice === 'custom';
  const preset = custom ? null : product.sizes[Number(choice)];
  const typed = { w: Number(input.w), d: Number(input.d), h: Number(input.h) };
  const errors = custom ? validateSize(product, input) : {};
  const valid = Object.keys(errors).length === 0;
  const [lastValid, setLastValid] = useState(() => ({ w: Number(initInput.w), d: Number(initInput.d), h: Number(initInput.h) }));
  const size = preset ? { w: preset.w, d: preset.d, h: preset.h } : valid ? typed : lastValid;
  if (valid && (lastValid.w !== size.w || lastValid.d !== size.d || lastValid.h !== size.h)) setLastValid(size);

  // 컬러 (서랍 수가 바뀌어도 빈 칸 없이 채움)
  const parts = partsFor(product.id, size);
  const colors = normalizeColors(product.id, size, rawColors);
  const active = parts.find((p) => p.id === activePart) || parts[0];
  const activeColor = getColor(colors[active.id]);
  // 이 소재를 이 부분에 쓸 수 있는지: 원목·금속은 천 부분에는 못 써요
  const allowed = (p, id) => !(p.fabric && isWood(id));
  const sameTargets = parts.filter((p) => !p.wood && p.id !== active.id && allowed(p, colors[active.id]));
  const isDrawer = product.id === 'drawer';
  // 의자 · 소파는 정해진 사이즈로만 만들어서 치수 표시가 필요 없어요
  const showDims = product.sizeMode === 'custom';

  const setPartColor = (partId, colorId) => setRawColors({ ...colors, [partId]: colorId });
  const applyToAll = (filter) => {
    const next = { ...colors };
    parts.filter(filter).forEach((p) => (next[p.id] = colors[active.id]));
    setRawColors(next);
    flash('같은 색으로 맞췄어요');
  };

  const sizePrice = calcPrice(product, size);
  const unitPrice = sizePrice;

  function flash(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 2200);
  }

  const pickSize = (c) => {
    setChoice(c);
    if (c !== 'custom') {
      const p = product.sizes[Number(c)];
      setInput({ w: String(p.w), d: String(p.d), h: String(p.h) });
    }
  };
  const setDim = (k, v) => {
    setChoice('custom');
    setInput((prev) => ({ ...prev, [k]: v.replace(/[^0-9]/g, '').slice(0, 3) }));
  };

  const addToCart = (goCart) => {
    if (!valid) return;
    add({ productId: product.id, size, colors, qty });
    if (goCart) navigate('/cart');
    else flash('장바구니에 담았어요');
  };

  // 이 부분에서 고를 수 있는 컬러·소재 묶음
  const paintGroups = TONES.map((t) => ({ tone: t, list: COLORS.filter((c) => c.tone === t) }));
  const palette = active.wood
    ? [{ tone: '원목·금속', list: WOODS }, ...paintGroups]
    : active.fabric
      ? paintGroups
      : [...paintGroups, { tone: '원목', list: WOODS.filter((w) => !w.metal) }];
  const { cols, rows } = isDrawer ? drawerLayout(size) : { cols: 1, rows: 1 };
  // 조합을 이 서랍장 크기(줄 · 칸 수)에 맞춰 칠한 결과
  const presetColors = (pr) => {
    const next = { ...colors, body: pr.body, handle: pr.handle };
    parts.filter((pt) => pt.drawer).forEach((pt, i) => (next[pt.id] = pr.f(Math.floor(i / cols), i % cols, rows)));
    return next;
  };
  const applyPreset = (pr) => {
    setRawColors(presetColors(pr));
    flash(`'${pr.name}'으로 칠했어요`);
  };

  return (
    <div className="configurator container">
      <nav className="breadcrumb" aria-label="현재 위치">
        <Link to="/shop">제품</Link> <span>/</span> <Link to={`/shop?cat=${encodeURIComponent(product.category)}`}>{product.category}</Link> <span>/</span> {product.name}
      </nav>

      {/* 제목 줄 (한 줄로 짧게) */}
      <header className="cfg-head">
        <h1>{product.name}</h1>
        <HeartButton id={product.id} name={product.name} className="inline" />
        <p className="muted small">{product.summary}</p>
      </header>

      <div className="cfg-main">
        {/* 오른쪽(모바일은 맨 위): 가구 미리보기 */}
        <section className="cfg-stage" aria-label="미리보기">
          <div className={`stage-frame ${use3D ? 'stage-3d' : ''}`}>
            {use3D ? (
              <Suspense fallback={<div className="stage-loading">3D 가구를 불러오는 중…</div>}>
                <Stage3D productId={product.id} size={size} colors={colors} onPart={setActivePart} active={active.id} resetKey={resetKey} showDims={showDims} />
              </Suspense>
            ) : (
              <FurniturePreview productId={product.id} size={size} colors={colors} numbers={isDrawer} onPart={setActivePart} active={active.id} showDims={showDims} />
            )}
            {use3D && <button className="stage-reset" onClick={() => setResetKey((k) => k + 1)}>처음 각도로</button>}
          </div>
        </section>

        {/* 왼쪽: 컬러 → 사이즈 → 가격 · 주문을 한 줄기로 */}
        <div className="cfg-side">
          <section className="cfg-colors" aria-label="컬러 조합">
            <h2 className="cfg-label">컬러</h2>
            <div className="part-row" role="tablist" aria-label="색을 바꿀 부분">
              {isDrawer ? (
                <div className="drawer-picker">
                  <p className="dp-steps"><b>1</b> 색을 바꿀 서랍을 누르고 <b>2</b> 아래 팔레트에서 색을 골라요</p>
                  <div className="dp-body">
                    <div className="dp-map" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, background: swatchBg(getColor(colors.body)) }} role="group" aria-label="서랍 번호">
                      {parts.filter((p) => p.drawer).map((p) => {
                        const c = getColor(colors[p.id]);
                        return (
                          <button
                            key={p.id}
                            type="button"
                            className={`dp-cell ${active.id === p.id ? 'on' : ''}`}
                            style={{ background: swatchBg(c) }}
                            onClick={() => setActivePart(p.id)}
                            aria-label={`${p.name}, ${c.name}`}
                            aria-pressed={active.id === p.id}
                          >
                            <span className="dp-no">{p.short}</span>
                            <span className="dp-name">{c.name}</span>
                          </button>
                        );
                      })}
                    </div>
                    <div className="dp-others">
                      {parts.filter((p) => !p.drawer).map((p) => (
                        <button key={p.id} type="button" role="tab" aria-selected={active.id === p.id} className={`chip ${active.id === p.id ? 'on' : ''}`} onClick={() => setActivePart(p.id)}>
                          <i style={{ background: swatchBg(getColor(colors[p.id])) }} /> {p.name}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="dp-presets" aria-label="한 번에 칠하기">
                    <span className="dp-label">한 번에 칠하기</span>
                    <div className="dp-preset-row">
                      {DRAWER_PRESETS.map((pr) => {
                        const pc = presetColors(pr);
                        return (
                          <button key={pr.id} type="button" className="dp-preset" onClick={() => applyPreset(pr)}>
                            <span className="dp-mini" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, background: swatchBg(getColor(pc.body)) }} aria-hidden="true">
                              {parts.filter((p) => p.drawer).map((p) => <i key={p.id} style={{ background: swatchBg(getColor(pc[p.id])) }} />)}
                            </span>
                            {pr.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : (
                parts.map((p) => (
                  <button key={p.id} role="tab" aria-selected={active.id === p.id} className={`chip ${active.id === p.id ? 'on' : ''}`} onClick={() => setActivePart(p.id)}>
                    <i style={{ background: swatchBg(getColor(colors[p.id])) }} /> {p.name}
                  </button>
                ))
              )}
            </div>

            <p className="active-label">
              <span><b>{active.name}</b> · {activeColor.name}</span>
              {sameTargets.length > 0 && (
                <button className="link-btn" onClick={() => applyToAll((p) => sameTargets.includes(p))}>
                  {isDrawer && active.drawer ? '모든 서랍·몸체에도 적용' : '다른 부분에도 같은 소재 적용'}
                </button>
              )}
            </p>

            {/* 톤 이름은 왼쪽에, 그 톤의 색은 한 줄로 */}
            <div className="palette-list">
              {palette.map(({ tone, list }) => (
                <div key={tone} className="palette-row">
                  <span className="tone-label">{tone}</span>
                  <div className="swatches">
                    {list.map((c) => (
                      <button
                        key={c.id}
                        className={`swatch ${colors[active.id] === c.id ? 'on' : ''}`}
                        style={{ background: swatchBg(c) }}
                        onClick={() => setPartColor(active.id, c.id)}
                        aria-label={`${active.name} 색: ${c.name}`}
                        aria-pressed={colors[active.id] === c.id}
                        data-name={c.name}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <p className="muted small cfg-note">화면의 색은 모니터에 따라 조금 다르게 보일 수 있어요. <Link to={sampleLink(Object.values(colors))} className="text-link">고른 색 샘플칩 무료로 받기 →</Link></p>
          </section>

          {/* 사이즈: 한 줄로 간단하게 */}
          <section className="cfg-size" id="cfg-size" aria-label="사이즈">
            <h2 className="cfg-label">사이즈 <span className="muted small">가로 × 깊이 × 높이(cm)</span></h2>
            <div className="size-chips" role="radiogroup" aria-label="사이즈">
              {product.sizes.map((s, i) => (
                <button key={s.label} role="radio" aria-checked={choice === String(i)} className={`size-chip ${choice === String(i) ? 'on' : ''}`} onClick={() => pickSize(String(i))}>
                  <b>{s.label}</b>
                  <span>{s.w}×{s.d}×{s.h}</span>
                </button>
              ))}
              {product.sizeMode === 'custom' && (
                <button role="radio" aria-checked={custom} className={`size-chip ${custom ? 'on' : ''}`} onClick={() => pickSize('custom')}>
                  <b>직접 입력</b>
                  <span>1cm 단위</span>
                </button>
              )}
            </div>
            {product.sizeMode === 'custom' && custom && (
              <div className="dims-inline">
                {['w', 'd', 'h'].map((k) => {
                  const [min, max] = product.range[k];
                  return (
                    <label key={k} className={`dim-mini ${errors[k] ? 'error' : ''}`}>
                      <span>{DIM_LABEL[k]}</span>
                      <input inputMode="numeric" value={input[k]} onChange={(e) => setDim(k, e.target.value)} aria-invalid={!!errors[k]} aria-describedby={`hint-${k}`} />
                      <small id={`hint-${k}`}>{errors[k] || `${min}~${max}`}</small>
                    </label>
                  );
                })}
              </div>
            )}
            {product.sizeMode === 'custom' && (
              <details className="measure-tip">
                <summary>치수 재는 법</summary>
                <ol>
                  <li>가구가 놓일 자리의 가로 폭을 벽에서 벽까지 잽니다.</li>
                  <li>걸레받이, 콘센트, 창틀처럼 튀어나온 부분을 빼고 깊이를 잽니다.</li>
                  <li>창문 아래나 선반 밑이라면 높이 제한을 확인합니다.</li>
                  <li>문이나 서랍이 열릴 공간으로 5cm 정도 여유를 둡니다.</li>
                </ol>
              </details>
            )}
          </section>

          {/* 가격 · 주문 */}
          <section className="cfg-price" aria-label="가격">
            <div className="price-info">
              <p className="summary-spec">{findPreset(product, size)?.label ?? '맞춤 사이즈'} · {size.w}×{size.d}×{size.h}cm · 제작 {product.leadTime}</p>
              <p className="summary-price">{won(unitPrice * qty)}</p>
              <p className="muted small">컬러·마감 추가 금액 없음</p>
            </div>
            <div className="summary-actions">
              <div className="qty" aria-label="수량">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="수량 줄이기">−</button>
                <span>{qty}</span>
                <button onClick={() => setQty((q) => Math.min(10, q + 1))} aria-label="수량 늘리기">+</button>
              </div>
              <button className="btn" disabled={!valid} onClick={() => addToCart(false)}>장바구니 담기</button>
              <button className="btn primary" disabled={!valid} onClick={() => addToCart(true)}>바로 주문</button>
            </div>
            {!valid && <p className="error-text">사이즈를 제작 가능한 범위로 입력해 주세요.</p>}
          </section>
        </div>
      </div>

      {/* 다른 추천 가구 */}
      <section className="related" aria-labelledby="related-title">
        <h2 id="related-title" className="section-title">함께 보면 좋은 가구</h2>
        <div className="grid-3">
          {PRODUCTS.filter((p) => p.id !== product.id).map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}
