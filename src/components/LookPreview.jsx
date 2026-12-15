// 공간·사례·추천 조합처럼 "주 색 + 다리 색"으로 정의된 가구를 그리는 썸네일
import FurniturePreview from './FurniturePreview.jsx';
import { lookColors } from '../data/rooms.js';

export default function LookPreview({ look }) {
  return <FurniturePreview productId={look.productId} size={look.size} colors={lookColors(look)} showDims={false} />;
}
