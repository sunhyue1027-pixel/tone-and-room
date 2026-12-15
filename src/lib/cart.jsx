import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { cartTotal, validateItems } from './price.js';
import { encodeColors } from './parts.js';

const STORAGE_KEY = 'tone-and-room:cart';
const CartContext = createContext(null);

function load() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    // 예전 형식으로 저장된 항목(컬러 구성 없음)은 버립니다
    return Array.isArray(parsed) ? parsed.filter((i) => validateItems([i]).ok) : [];
  } catch {
    return [];
  }
}

// 같은 가구·치수·컬러·마감이면 같은 항목으로 묶습니다
const keyOf = (i) => [i.productId, i.size.w, i.size.d, i.size.h, encodeColors(i.colors), i.memo || ''].join('|');

export function CartProvider({ children }) {
  const [items, setItems] = useState(load);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const value = useMemo(() => {
    const add = (item) =>
      setItems((prev) => {
        const key = keyOf(item);
        const found = prev.find((p) => p.key === key);
        if (found) return prev.map((p) => (p.key === key ? { ...p, qty: Math.min(10, p.qty + item.qty) } : p));
        return [...prev, { ...item, key }];
      });
    const setQty = (key, qty) =>
      setItems((prev) => prev.map((p) => (p.key === key ? { ...p, qty: Math.max(1, Math.min(10, qty)) } : p)));
    const remove = (key) => setItems((prev) => prev.filter((p) => p.key !== key));
    const clear = () => setItems([]);
    return {
      items,
      add,
      setQty,
      remove,
      clear,
      count: items.reduce((n, i) => n + i.qty, 0),
      total: cartTotal(items),
    };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
