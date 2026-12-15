import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'tone-and-room:wishlist';
const WishContext = createContext(null);

function load() {
  try {
    const v = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

// 찜한 가구 id 목록
export function WishlistProvider({ children }) {
  const [ids, setIds] = useState(load);
  useEffect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(ids)), [ids]);
  const value = useMemo(
    () => ({
      ids,
      has: (id) => ids.includes(id),
      toggle: (id) => setIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])),
    }),
    [ids]
  );
  return <WishContext.Provider value={value}>{children}</WishContext.Provider>;
}

export const useWishlist = () => useContext(WishContext);
