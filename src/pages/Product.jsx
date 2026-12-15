import { Suspense, lazy, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import FurniturePreview from '../components/FurniturePreview.jsx';
import HeartButton from '../components/HeartButton.jsx';
import Photo from '../components/Photo.jsx';
import { productPhoto, workPhoto } from '../data/photos.js';
import { WORKS } from '../data/content.js';
import NotFound from './NotFound.jsx';
import { getProduct } from '../data/products.js';
import { COLORS, FABRICS, STRIPES, TONES, WOODS, getColor, isFabricOnly, isWood, swatchBg } from '../data/colors.js';
import { DIM_LABEL, calcPrice, findPreset, materialExtra, validateSize, won } from '../lib/price.js';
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
  // 이 소재를 이 부분에 쓸 수 있는지: 패브릭·가죽은 천 부분에만, 원목·금속은 천 부분 말고
  const allowed = (p, id) => (p.fabric ? !isWood(id) : !isFabricOnly(id));
  const sameTargets = parts.filter((p) => !p.wood && p.id !== active.id && allowed(p, colors[active.id]));
  const isDrawer = product.id === 'drawer';

  const setPartColor = (partId, colorId) => setRawColors({ ...colors, [partId]: colorId });
  const applyToAll = (filter) => {
    const next = { ...colors };
    parts.filter(filter).forEach((p) => (next[p.id] = colors[active.id]));
    setRawColors(next);
    flash('같은 색으로 맞췄어요');
  };

  const sizePrice = calcPrice(product, size);
  const extra = materialExtra(product, colors);
  const unitPrice = sizePrice + extra.amount;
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

  // 이 부분에서 고를 수 있는 컬러·소재 묶음
  const paintGroups = TONES.map((t) => ({ tone: t, list: COLORS.filter((c) => c.tone === t) }));
  const palette = active.wood
    ? [{ tone: '원목·금속', list: WOODS }, ...paintGroups]
    : active.fabric
      ? [{ tone: '패브릭·가죽', list: FABRICS }, { tone: '스트라이프', list: STRIPES }, ...paintGroups.map((g) => ({ ...g, tone: `${g.tone} 무지` }))]
      : [...paintGroups, { tone: '원목', list: WOODS.filter((w) => !w.metal) }];
  const { cols } = isDrawer ? drawerLayout(size) : { cols: 1 };
  const premiumOf = (c) => (c.mat && product.premium?.[c.mat] ? product.premium[c.mat] : 0);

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

      {/* 가운데 크게: 가구 미리보기 */}
      <section className="cfg-stage" aria-label="미리보기">
        <div className={`stage-frame ${use3D ? 'stage-3d' : ''}`}>
          {use3D ? (
            <Suspense fallback={<div className="stage-loading">3D 가구를 불러오는 중…</div>}>
              <Stage3D productId={product.id} size={size} colors={colors} onPart={setActivePart} active={active.id} resetKey={resetKey} />
            </Suspense>
          ) : (
            <FurniturePreview productId={product.id} size={size} colors={colors} numbers={isDrawer} onPart={setActivePart} active={active.id} />
          )}
          {use3D && <button className="stage-reset" onClick={() => setResetKey((k) => k + 1)}>처음 각도로</button>}
          <p className="stage-hint-overlay">
            {use3D ? '드래그해서 돌려 보고, ' : ''}바꾸고 싶은 부분을 눌러 고르세요
          </p>
        </div>
      </section>

      {/* 바로 밑: 부분 고르기 + 컬러 나열 (한 화면에) */}
      <section className="cfg-colors" aria-label="컬러 조합">
        <div className="part-row" role="tablist" aria-label="색을 바꿀 부분">
          {isDrawer ? (
            <>
              <div className="drawer-map mini" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }} role="group" aria-label="서랍 번호">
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
              {parts.filter((p) => !p.drawer).map((p) => (
                <button key={p.id} role="tab" aria-selected={active.id === p.id} className={`chip ${active.id === p.id ? 'on' : ''}`} onClick={() => setActivePart(p.id)}>
                  <i style={{ background: swatchBg(getColor(colors[p.id])) }} /> {p.name}
                </button>
              ))}
            </>
          ) : (
            parts.map((p) => (
              <button key={p.id} role="tab" aria-selected={active.id === p.id} className={`chip ${active.id === p.id ? 'on' : ''}`} onClick={() => setActivePart(p.id)}>
                <i style={{ background: swatchBg(getColor(colors[p.id])) }} /> {p.name}
              </button>
            ))
          )}
        </div>

        <p className="active-label">
          <b>{active.name}</b> · {activeColor.name}
          {premiumOf(activeColor) > 0 && <span className="premium-tag">+{won(premiumOf(activeColor))}</span>}
          {sameTargets.length > 0 && (
            <button className="link-btn" onClick={() => applyToAll((p) => sameTargets.includes(p))}>
              {isDrawer && active.drawer ? '모든 서랍·몸체에도 적용' : '다른 부분에도 같은 소재 적용'}
            </button>
          )}
        </p>

        <div className="palette-flow">
          {palette.map(({ tone, list }) => (
            <div key={tone} className="swatch-group">
              <span className="tone-label">{tone}</span>
              <div className="swatches">
                {list.map((c) => (
                  <button
                    key={c.id}
                    className={`swatch ${colors[active.id] === c.id ? 'on' : ''}`}
                    style={{ background: swatchBg(c) }}
                    onClick={() => setPartColor(active.id, c.id)}
                    aria-label={`${active.name} 색: ${c.name}${premiumOf(c) ? ` (+${won(premiumOf(c))})` : ''}`}
                    aria-pressed={colors[active.id] === c.id}
                    data-name={c.name}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 컬러 바로 밑: 가격 */}
      <section className="cfg-price" aria-label="가격">
        <div className="price-info">
          <p className="summary-spec">
            {findPreset(product, size)?.label ?? '맞춤 사이즈'} {size.w}×{size.d}×{size.h}cm ·{' '}
            <a href="#cfg-size" className="link-btn">사이즈 바꾸기</a>
          </p>
          <p className="summary-price">{won(unitPrice * qty)}</p>
          <p className="muted small">
            {extra.amount > 0 ? `사이즈 가격 ${won(sizePrice)} + ${extra.label} 원단 ${won(extra.amount)}` : product.premium ? '기본 원단 · 추가 금액 없음' : '컬러·마감 추가 금액 없음'} · 제작 {product.leadTime}
          </p>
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
        <button className="link-btn share" onClick={copyLink}>내 조합 링크 복사해서 저장·공유하기</button>
        {!valid && <p className="error-text">사이즈를 제작 가능한 범위로 입력해 주세요.</p>}
      </section>

      {/* 아래: 사이즈 · 요청 사항 */}
      <div className="cfg-more">
        <section className="step" id="cfg-size">
          <h2><b>사이즈</b></h2>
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
                        <input inputMode="numeric" value={input[k]} onFocus={() => setChoice('custom')} onChange={(e) => setDim(k, e.target.value)} aria-invalid={!!errors[k]} aria-describedby={`hint-${k}`} />
                        <em>cm</em>
                      </div>
                      <small id={`hint-${k}`}>{errors[k] || `${min}~${max}cm`}</small>
                    </label>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        <section className="step">
          <h2><b>요청 사항</b> <span className="muted small">선택</span></h2>
          <textarea value={memo} onChange={(e) => setMemo(e.target.value.slice(0, 200))} placeholder="예: 벽 쪽 뒷면은 마감하지 않아도 돼요" rows={4} />
          <details className="measure-tip">
            <summary>치수 재는 법</summary>
            <ol>
              <li>가구가 놓일 자리의 가로 폭을 벽에서 벽까지 잽니다.</li>
              <li>걸레받이, 콘센트, 창틀처럼 튀어나온 부분을 빼고 깊이를 잽니다.</li>
              <li>창문 아래나 선반 밑이라면 높이 제한을 확인합니다.</li>
              <li>문이나 서랍이 열릴 공간으로 5cm 정도 여유를 둡니다.</li>
            </ol>
          </details>
          <p className="muted small">화면의 색은 모니터에 따라 실제와 조금 다르게 보일 수 있어요. 실물 샘플칩은 서비스 페이지에서 무료로 신청할 수 있어요.</p>
        </section>
      </div>

      {/* 실물 사진: 대표 사진 + 이 가구가 놓인 고객 집 */}
      <section className="cfg-photos" aria-label="실물 사진">
        <h2 className="section-title">실물 사진</h2>
        <div className="photo-grid">
          <figure className="photo-tile main">
            <Photo src={productPhoto(product.id)} alt={product.name} className="cutout" />
            <figcaption>{product.name}</figcaption>
          </figure>
          {WORKS.filter((w) => w.productId === product.id).map((w) => (
            <Link key={w.id} to={`/works#w${w.id}`} className="photo-tile">
              <Photo src={workPhoto(w)} alt={w.title} />
              <span>{w.title}</span>
            </Link>
          ))}
        </div>
      </section>

      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}
