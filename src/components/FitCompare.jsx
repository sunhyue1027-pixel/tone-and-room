// 기성품 vs 맞춤 비교: 벽 사이 112cm 자리를 같은 카메라로 두 번 렌더링한 장면(3D)을 겹쳐 놓고,
// 가운데 손잡이를 좌우로 끌면 왼쪽은 기성품(90cm, 양옆 11cm 틈), 오른쪽은 맞춤(112cm, 꼭 맞음)이 보여요.
// 장면 이미지는 scripts/render-scene.mjs 로 만들어요 (room-90, room-112).
import { useState } from 'react';
import { photo } from '../data/photos.js';
import CUTS from '../data/cutouts.json';

// 렌더링할 때 잰 벽 안쪽 모서리 위치(이미지 폭 대비)로 기성품 양옆 틈 자리를 표시해요
const { wallL, wallR } = CUTS['room-90'];
const gapW = ((wallR - wallL) * 11) / 112;

export default function FitCompare() {
  const [pos, setPos] = useState(50);
  return (
    <div className="fit-compare" style={{ '--pos': `${pos}%` }}>
      <div className="fit-layer">
        <img src={photo('room-90')} alt="" draggable="false" />
        <span className="fit-gap" style={{ left: `${wallL * 100}%`, width: `${gapW * 100}%` }} />
        <span className="fit-gap" style={{ left: `${(wallR - gapW) * 100}%`, width: `${gapW * 100}%` }} />
      </div>
      <div className="fit-layer fit-custom">
        <img src={photo('room-112')} alt="" draggable="false" />
      </div>
      <span className="fit-tag left">기성품 90cm · 양옆 11cm 틈</span>
      <span className="fit-tag right">맞춤 112cm · 꼭 맞음</span>
      <span className="fit-handle" aria-hidden="true"><span>⇆</span></span>
      <input
        type="range"
        min="0"
        max="100"
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label="벽 사이 112cm 자리의 기성품 90cm 서랍장과 맞춤 112cm 서랍장 비교: 좌우로 움직여 보세요"
      />
    </div>
  );
}
