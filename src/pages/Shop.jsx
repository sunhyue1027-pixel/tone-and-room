import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard.jsx';
import CategoryStrip from '../components/CategoryStrip.jsx';
import { PRODUCTS, startPrice } from '../data/products.js';

const SORTS = [
  { id: 'rec', label: '추천순' },
  { id: 'low', label: '낮은 가격순' },
  { id: 'high', label: '높은 가격순' },
];

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const cat = params.get('cat') || '';
  const q = (params.get('q') || '').trim();
  const sort = params.get('sort') || 'rec';

  let list = PRODUCTS.filter((p) => !cat || p.category === cat);
  if (q) list = list.filter((p) => [p.name, p.category, p.summary].some((t) => t.includes(q)));
  if (sort === 'low') list = [...list].sort((a, b) => startPrice(a) - startPrice(b));
  if (sort === 'high') list = [...list].sort((a, b) => startPrice(b) - startPrice(a));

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
        <span className="muted small">{list.length}개 제품</span>
        <div className="chips small" role="group" aria-label="정렬">
          {SORTS.map((s) => (
            <button key={s.id} className={`chip ${sort === s.id ? 'on' : ''}`} onClick={() => setSort(s.id)}>{s.label}</button>
          ))}
        </div>
      </div>
      {list.length ? (
        <div className="grid-4">{list.map((p) => <ProductCard key={p.id} product={p} />)}</div>
      ) : (
        <p className="empty">찾는 가구가 없어요. 의자, 서랍장, 식탁, 소파로 검색해 보세요.</p>
      )}
    </div>
  );
}
