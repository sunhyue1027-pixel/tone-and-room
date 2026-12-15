import { useWishlist } from '../lib/wishlist.jsx';

export default function HeartButton({ id, name, className = '' }) {
  const { has, toggle } = useWishlist();
  const on = has(id);
  return (
    <button
      className={`heart-btn ${on ? 'on' : ''} ${className}`}
      onClick={() => toggle(id)}
      aria-pressed={on}
      aria-label={on ? `${name} 찜 해제` : `${name} 찜하기`}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <path
          d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"
          fill={on ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="1.6"
        />
      </svg>
    </button>
  );
}
