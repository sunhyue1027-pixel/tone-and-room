import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard.jsx';
import CategoryStrip from '../components/CategoryStrip.jsx';
import { PRODUCTS, startPrice } from '../data/products.js';
import { isWood, swatchBg } from '../data/colors.js';
import { searchCatalog } from '../lib/search.js';
import { sampleLink } from '../lib/sample.js';

const SORTS = [
  { id: 'rec', label: '추천순' },
  { id: 'low', label: '낮은 가격순' },
  { id: 'high', label: '높은 가격순' },
];

// 컬러로 검색했을 때: 찾은 색(도장 · 원목) 중 하나씩 골라 가구에 입혀 봐요
function ColorHits({ paints, woods, main, wood, setMain, setWood }) {
  const row = (list, value, set, label) =>
    list.length > 0 && (
      <div className="hit-row">
        <span className="hit-label">{label}</span>
        <div className="chips small" role="group" aria-label={label}>
          {list.map((c) => (
            <button key={c.id} type="button" className={`chip ${value === c.id ? 'on' : ''}`} aria-pressed={value === c.id} onClick={() => set(value === c.id && list.length > 1 ? value : c.id)}>
              <i style={{ background: swatchBg(c) }} />
              {c.name}
            </button>
          ))}
        </div>
      </div>
    );
  return (
    <section className="color-hits" aria-label="컬러 검색 결과">
      <div className="color-hits-text">
        <b>컬러로 찾았어요</b>
        <p className="muted small">모든 가구는 이 색으로 만들 수 있어요. 가구를 누르면 이 색으로 조합한 채로 열려요.</p>
      </div>
      {row(paints, main, setMain, woods.length ? '몸통 · 쿠션 색' : '컬러')}
      {row(woods, wood, setWood, paints.length ? '다리 · 프레임 원목' : '원목 · 금속')}
      <Link to={sampleLink([main, wood])} className="text-link small">이 색 샘플칩 무료로 받기 →</Link>
    </section>
  );
}

function Results({ q, cat, sort }) {
  const base = PRODUCTS.filter((p) => !cat || p.category === cat);
  const { products, colors } = searchCatalog(q, base);
  const paints = colors.filter((c) => !isWood(c.id));
  const woods = colors.filter((c) => isWood(c.id));
  const [main, setMain] = useState(paints[0]?.id);
  const [wood, setWood] = useState(woods[0]?.id);
  const tint = colors.length ? { main, wood } : undefined;

  let list = products;
  if (sort === 'low') list = [...list].sort((a, b) => startPrice(a) - startPrice(b));
  if (sort === 'high') list = [...list].sort((a, b) => startPrice(b) - startPrice(a));

  return (
    <>
      {colors.length > 0 && <ColorHits paints={paints} woods={woods} main={main} wood={wood} setMain={setMain} setWood={setWood} />}
      {list.length ? (
        <div className="grid-4">{list.map((p) => <ProductCard key={p.id} product={p} tint={tint} />)}</div>
      ) : (
        <p className="empty">찾는 가구가 없어요. 의자 · 소파 · 서랍장 · 식탁 같은 가구 이름이나, 머스타드 · 세이지 · 오크 같은 색 이름으로 찾아보세요.</p>
      )}
    </>
  );
}

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const cat = params.get('cat') || '';
  const q = (params.get('q') || '').trim();
  const sort = params.get('sort') || 'rec';
  const count = searchCatalog(q, PRODUCTS.filter((p) => !cat || p.category === cat)).products.length;

  const setSort = (s) => {
    const next = new URLSearchParams(params);
    next.set('sort', s);
    setParams(next, { replace: true });
  };

  return (
    <div className="container page">
      <nav className="breadcrumb" aria-label="현재 위치">제품{cat && <><span>/</span>{cat}</>}</nav>
      <h1>{q ? `'${q}' 검색 결과` : cat || '전체 제품'}</h1>
      <p className="muted">모든 가구는 치수와 컬러를 직접 정해 주문 제작해요. 가격은 입력한 크기에 따라 자동으로 계산돼요.</p>
      <CategoryStrip active={cat} />
      <div className="list-toolbar">
        <span className="muted small">{count}개 제품</span>
        <div className="chips small" role="group" aria-label="정렬">
          {SORTS.map((s) => (
            <button key={s.id} className={`chip ${sort === s.id ? 'on' : ''}`} onClick={() => setSort(s.id)}>{s.label}</button>
          ))}
        </div>
      </div>
      {/* 검색어·종류가 바뀌면 고른 색도 처음부터 */}
      <Results key={`${q}|${cat}`} q={q} cat={cat} sort={sort} />
    </div>
  );
}
