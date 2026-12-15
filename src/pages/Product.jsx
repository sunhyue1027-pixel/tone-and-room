import { Suspense, lazy, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import FurniturePreview from '../components/FurniturePreview.jsx';
import HeartButton from '../components/HeartButton.jsx';
import NotFound from './NotFound.jsx';
import { getProduct } from '../data/products.js';
import { COLORS, STRIPES, TONES, WOODS, getColor, isStripe, swatchBg } from '../data/colors.js';
import { DIM_LABEL, calcPrice, findPreset, validateSize, won } from '../lib/price.js';
import { configLink, decodeColors, drawerLayout, normalizeColors, partsFor } from '../lib/parts.js';
import { useCart } from '../lib/cart.jsx';
import { absUrl } from '../lib/site.js';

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

const WALLS = [
  { id: 'white', name: '화이트 벽', hex: '#F6F3EE' },
  { id: 'beige', name: '베이지 벽', hex: '#EDE3D6' },
  { id: 'gray', name: '그레이 벽', hex: '#E2E1DF' },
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
  const [wall, setWall] = useState(WALLS[0].hex);
  const [memo, setMemo] = useState('');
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
  const paintParts = parts.filter((p) => !p.wood);
  // 스트라이프는 천 부분에만 → "모두 같은 색"도 천 부분끼리만
  const sameKind = (p) => (isStripe(colors[active.id]) ? p.fabric : !p.wood);
  const isDrawer = product.id === 'drawer';

  const setPartColor = (partId, colorId) => setRawColors({ ...colors, [partId]: colorId });
  const applyToAll = (filter) => {
    const next = { ...colors };
    parts.filter(filter).forEach((p) => (next[p.id] = colors[active.id]));
    setRawColors(next);
    flash('같은 색으로 맞췄어요');
  };

  const unitPrice = calcPrice(product, size);
  const shareUrl = absUrl(configLink(product.id, size, colors));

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
    add({ productId: product.id, size, colors, qty, memo: memo.trim() });
    if (goCart) navigate('/cart');
    else flash('장바구니에 담았어요');
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      flash('내 조합 링크를 복사했어요');
    } catch {
      flash('복사하지 못했어요. 주소창의 링크를 사용해 주세요.');
    }
  };

  // 고를 수 있는 색: 원목·금속은 다리·프레임에, 스트라이프 원단은 천을 씌우는 부분에만
  const paintGroups = TONES.map((t) => ({ tone: t, list: COLORS.filter((c) => c.tone === t) }));
  const palette = [
    ...(active.wood ? [{ tone: "원목·금속", list: WOODS }] : []),
    ...(active.fabric ? [{ tone: "스트라이프", list: STRIPES }] : []),
    ...paintGroups,
  ];
  const { rows, cols } = isDrawer ? drawerLayout(size) : { rows: 0, cols: 0 };

  return (
    <div className="configurator container">
      <nav className="breadcrumb" aria-label="현재 위치">
        <Link to="/shop">제품</Link> <span>/</span> <Link to={`/shop?cat=${encodeURIComponent(product.category)}`}>{product.category}</Link> <span>/</span> {product.name}
      </nav>

      <div className="config-grid">
        <section className="config-stage" aria-label="미리보기">
          <div className={`stage-frame ${use3D ? 'stage-3d' : ''}`}>
            {use3D ? (
              <Suspense fallback={<div className="stage-loading">3D 가구를 불러오는 중…</div>}>
                <Stage3D productId={product.id} size={size} colors={colors} wall={wall} onPart={setActivePart} active={active.id} resetKey={resetKey} />
              </Suspense>
            ) : (
              <FurniturePreview productId={product.id} size={size} colors={colors} wall={wall} numbers={isDrawer} onPart={setActivePart} active={active.id} />
            )}
            {use3D && (
              <button className="stage-reset" onClick={() => setResetKey((k) => k + 1)}>처음 각도로</button>
            )}
          </div>
          <p className="stage-hint">
            {use3D ? '드래그해서 돌려 보고, 바꾸고 싶은 부분을 눌러 고르세요' : '그림에서 바꾸고 싶은 부분을 눌러도 골라져요'} · 지금 고르는 곳 <b>{active.name}</b>
          </p>
          <div className="stage-tools">
            <div className="chips small" role="group" aria-label="벽 색으로 미리보기">
              {WALLS.map((wl) => (
                <button key={wl.id} className={`chip ${wall === wl.hex ? 'on' : ''}`} onClick={() => setWall(wl.hex)}>
                  <i style={{ background: wl.hex }} /> {wl.name}
                </button>
              ))}
            </div>
            <p className="muted small">화면의 색은 모니터에 따라 실제와 조금 다르게 보일 수 있어요.</p>
          </div>
        </section>

        <section className="config-panel" aria-label="구성 선택">
          <p className="eyebrow">{product.category} · 컬러 조합 주문</p>
          <div className="title-row">
            <h1>{product.name}</h1>
            <HeartButton id={product.id} name={product.name} className="inline" />
          </div>
          <p className="muted">{product.summary}</p>

          {/* 01 컬러 조합 */}
          <div className="step">
            <h2><b>01</b> 컬러 조합 <span className="muted small">부분을 고르고 색을 눌러요</span></h2>

            {isDrawer ? (
              <div className="drawer-picker">
                <div className="drawer-map" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }} role="group" aria-label="서랍 번호">
                  {parts.filter((p) => p.drawer).map((p) => (
                    <button
                      key={p.id}
                      className={`drawer-cell ${active.id === p.id ? 'on' : ''}`}
                      style={{ background: swatchBg(getColor(colors[p.id])) }}
                      onClick={() => setActivePart(p.id)}
                      aria-label={`${p.name}, ${getColor(colors[p.id]).name}`}
                      aria-pressed={active.id === p.id}
                    >
                      <span>{p.short}</span>
                    </button>
                  ))}
                </div>
                <div className="chips small">
                  {parts.filter((p) => !p.drawer).map((p) => (
                    <button key={p.id} className={`chip ${active.id === p.id ? 'on' : ''}`} onClick={() => setActivePart(p.id)}>
                      <i style={{ background: swatchBg(getColor(colors[p.id])) }} /> {p.name}
                    </button>
                  ))}
                </div>
                <p className="muted small">서랍 {rows * cols}칸 · 사이즈를 바꾸면 서랍 수가 달라져요</p>
              </div>
            ) : (
              <div className="chips part-tabs" role="tablist" aria-label="색을 바꿀 부분">
                {parts.map((p) => (
                  <button key={p.id} role="tab" aria-selected={active.id === p.id} className={`chip ${active.id === p.id ? 'on' : ''}`} onClick={() => setActivePart(p.id)}>
                    <i style={{ background: swatchBg(getColor(colors[p.id])) }} /> {p.name}
                  </button>
                ))}
              </div>
            )}

            <p className="active-label">
              <b>{active.name}</b> · {activeColor.name}
            </p>
            {palette.map(({ tone, list }) => (
              <div key={tone} className="swatch-row">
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
                      title={c.name}
                    />
                  ))}
                </div>
              </div>
            ))}
            <div className="row-gap small-actions">
              {isDrawer && !active.wood && (
                <button className="link-btn" onClick={() => applyToAll((p) => p.drawer)}>모든 서랍을 {activeColor.name}(으)로</button>
              )}
              {!active.wood && paintParts.length > 1 && (
                <button className="link-btn" onClick={() => applyToAll(sameKind)}>다리 빼고 모두 {activeColor.name}(으)로</button>
              )}
            </div>
          </div>

          {/* 02 사이즈 */}
          <div className="step">
            <h2><b>02</b> 사이즈</h2>
            <p className="muted small">{product.sizeMode === 'fixed' ? `${product.category}는 아래 두 가지 사이즈로만 제작해요.` : '기본 평균 사이즈'}</p>
            <div className="size-cards" role="radiogroup" aria-label="사이즈">
              {product.sizes.map((s, i) => (
                <button key={s.label} role="radio" aria-checked={choice === String(i)} className={`size-card ${choice === String(i) ? 'on' : ''}`} onClick={() => pickSize(String(i))}>
                  <b>{s.label}</b>
                  <span>{s.w} × {s.d} × {s.h}cm</span>
                  <em>{won(s.price)}</em>
                </button>
              ))}
            </div>

            {product.sizeMode === 'custom' && (
              <div className={`custom-size ${custom ? 'on' : ''}`}>
                <button className="custom-head" role="radio" aria-checked={custom} onClick={() => pickSize('custom')}>
                  <b>원하시는 사이즈는 작성해주세요</b>
                  <span className="muted small">가로·깊이·높이를 cm로 적어 주세요</span>
                </button>
                <div className="dims-grid">
                  {['w', 'd', 'h'].map((k) => {
                    const [min, max] = product.range[k];
                    return (
                      <label key={k} className={`dim-field ${errors[k] ? 'error' : ''}`}>
                        <span>{DIM_LABEL[k]}</span>
                        <div className="input-unit">
                          <input
                            inputMode="numeric"
                            value={input[k]}
                            onFocus={() => setChoice('custom')}
                            onChange={(e) => setDim(k, e.target.value)}
                            aria-invalid={!!errors[k]}
                            aria-describedby={`hint-${k}`}
                          />
                          <em>cm</em>
                        </div>
                        <small id={`hint-${k}`}>{errors[k] || `${min}~${max}cm`}</small>
                      </label>
                    );
                  })}
                </div>
                <details className="measure-tip">
                  <summary>치수 재는 법</summary>
                  <ol>
                    <li>가구가 놓일 자리의 가로 폭을 벽에서 벽까지 잽니다.</li>
                    <li>걸레받이, 콘센트, 창틀처럼 튀어나온 부분을 빼고 깊이를 잽니다.</li>
                    <li>창문 아래나 선반 밑이라면 높이 제한을 확인합니다.</li>
                    <li>문이나 서랍이 열릴 공간으로 5cm 정도 여유를 둡니다.</li>
                  </ol>
                </details>
              </div>
            )}
          </div>

          {/* 03 요청 사항 */}
          <div className="step">
            <h2><b>03</b> 요청 사항 <span className="muted small">선택</span></h2>
            <textarea value={memo} onChange={(e) => setMemo(e.target.value.slice(0, 200))} placeholder="예: 벽 쪽 뒷면은 마감하지 않아도 돼요" rows={3} />
          </div>

          <div className="summary-bar">
            <div>
              <p className="summary-spec">
                {findPreset(product, size)?.label ?? '맞춤 사이즈'} {size.w}×{size.d}×{size.h}cm
              </p>
              <p className="summary-price">{won(unitPrice * qty)}</p>
              <p className="muted small">예상 제작 기간 {product.leadTime} · 맞춤 제작 상품</p>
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
            <button className="link-btn" onClick={copyLink}>내 조합 링크 복사해서 저장·공유하기</button>
            {!valid && <p className="error-text">사이즈를 제작 가능한 범위로 입력해 주세요.</p>}
          </div>
        </section>
      </div>

      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}
