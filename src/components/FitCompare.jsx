// 기성품 vs 맞춤 비교: 벽 사이 112cm 자리에 서랍장을 놓은 그림 두 장을 겹치고,
// 가운데 손잡이를 좌우로 끌면 왼쪽은 기성품(90cm, 양옆 11cm 틈), 오른쪽은 맞춤(112cm, 꼭 맞음)이 보여요.
import { useState } from 'react';

const W = 500;
const H = 400;
const FLOOR = 340;
const WALL_L = 80; // 왼쪽 벽 안쪽 x
const WALL_R = 420; // 오른쪽 벽 안쪽 x → 340칸 = 112cm
const CM = (WALL_R - WALL_L) / 112;

function Dresser({ widthCm }) {
  const w = widthCm * CM;
  const x = (WALL_L + WALL_R - w) / 2;
  const h = 75 * CM;
  const top = FLOOR - h;
  const legH = 14;
  const bodyTop = top + 8;
  const bodyH = h - 8 - legH;
  const rowH = bodyH / 3;
  return (
    <g>
      {/* 다리 */}
      <rect x={x + 10} y={FLOOR - legH} width="8" height={legH} fill="#6f5a47" />
      <rect x={x + w - 18} y={FLOOR - legH} width="8" height={legH} fill="#6f5a47" />
      {/* 몸통 */}
      <rect x={x} y={bodyTop} width={w} height={bodyH} fill="#7f97ad" />
      {/* 상판 */}
      <rect x={x - 3} y={top} width={w + 6} height="9" rx="2" fill="#b98a5e" />
      {/* 서랍: 맨 위 두 칸, 아래 두 줄은 한 칸씩 */}
      {[0, 1, 2].map((r) => {
        const y = bodyTop + 6 + r * rowH;
        const dh = rowH - 9;
        if (r === 0) {
          const half = (w - 18) / 2;
          return (
            <g key={r}>
              <rect x={x + 6} y={y} width={half} height={dh} rx="2" fill="#8ea5ba" />
              <rect x={x + 12 + half} y={y} width={half} height={dh} rx="2" fill="#8ea5ba" />
              <circle cx={x + 6 + half / 2} cy={y + dh / 2} r="3.5" fill="#4d4038" />
              <circle cx={x + 12 + half * 1.5} cy={y + dh / 2} r="3.5" fill="#4d4038" />
            </g>
          );
        }
        return (
          <g key={r}>
            <rect x={x + 6} y={y} width={w - 12} height={dh} rx="2" fill="#8ea5ba" />
            <circle cx={x + w * 0.3} cy={y + dh / 2} r="3.5" fill="#4d4038" />
            <circle cx={x + w * 0.7} cy={y + dh / 2} r="3.5" fill="#4d4038" />
          </g>
        );
      })}
      {/* 치수선 */}
      <g stroke="#3b302a" strokeWidth="1.5">
        <line x1={x} y1={top - 26} x2={x + w} y2={top - 26} />
        <line x1={x} y1={top - 32} x2={x} y2={top - 20} />
        <line x1={x + w} y1={top - 32} x2={x + w} y2={top - 20} />
      </g>
      <rect x={(WALL_L + WALL_R) / 2 - 34} y={top - 38} width="68" height="24" rx="12" fill="#faf6f0" />
      <text x={(WALL_L + WALL_R) / 2} y={top - 21} textAnchor="middle" fontSize="15" fontWeight="700" fill="#1f1b18">
        {widthCm}cm
      </text>
    </g>
  );
}

function Scene({ widthCm }) {
  const gap = (112 - widthCm) / 2;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <pattern id={`hatch-${widthCm}`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6" stroke="#c0563f" strokeWidth="2" />
        </pattern>
      </defs>
      {/* 벽 · 바닥 · 양옆 기둥 */}
      <rect width={W} height={H} fill="#ece3d6" />
      <rect y={FLOOR} width={W} height={H - FLOOR} fill="#d7c4aa" />
      <rect x="0" width={WALL_L} height={FLOOR} fill="#ddd1c1" />
      <rect x={WALL_R} width={W - WALL_R} height={FLOOR} fill="#ddd1c1" />
      <line x1={WALL_L} y1="0" x2={WALL_L} y2={FLOOR} stroke="#c9baa6" strokeWidth="2" />
      <line x1={WALL_R} y1="0" x2={WALL_R} y2={FLOOR} stroke="#c9baa6" strokeWidth="2" />
      {/* 벽 사이 폭 */}
      <text x={(WALL_L + WALL_R) / 2} y="40" textAnchor="middle" fontSize="13" fill="#6f655c">벽 사이 112cm</text>
      <Dresser widthCm={widthCm} />
      {gap > 0 && (
        <g>
          <rect x={WALL_L} y={FLOOR - 75 * CM} width={gap * CM} height={75 * CM} fill={`url(#hatch-${widthCm})`} opacity="0.55" />
          <rect x={WALL_R - gap * CM} y={FLOOR - 75 * CM} width={gap * CM} height={75 * CM} fill={`url(#hatch-${widthCm})`} opacity="0.55" />
        </g>
      )}
    </svg>
  );
}

export default function FitCompare() {
  const [pos, setPos] = useState(50);
  return (
    <div className="fit-compare" style={{ '--pos': `${pos}%` }}>
      <div className="fit-layer"><Scene widthCm={90} /></div>
      <div className="fit-layer fit-custom"><Scene widthCm={112} /></div>
      <span className="fit-tag left">기성품 90cm · 양옆 11cm 틈</span>
      <span className="fit-tag right">맞춤 112cm · 꼭 맞음</span>
      <span className="fit-handle" aria-hidden="true"><span>⇆</span></span>
      <input
        type="range"
        min="0"
        max="100"
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label="기성품과 맞춤 서랍장 비교: 좌우로 움직여 보세요"
      />
    </div>
  );
}
