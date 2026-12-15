// 실물 사진 한 장: 칸을 꽉 채우고(잘라서 맞춤), 화면에 가까워질 때 불러와요.
export default function Photo({ src, alt, className = '', eager = false }) {
  return <img className={`photo ${className}`} src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" />;
}
