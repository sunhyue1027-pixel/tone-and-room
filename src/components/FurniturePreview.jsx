// 가구 그림. 부분(part)마다 색이 따로 입혀지고, 치수(cm)가 바뀌면 실제 비율대로 모양이 늘고 줄어듭니다.
// onPart가 있으면 그림의 각 부분을 눌러 고를 수 있어요. 서랍장은 서랍마다 번호가 새겨집니다.
import { getProduct, maxDims } from '../data/products.js';
import { drawerLayout, hexColors } from '../lib/parts.js';
import { STRIPES, isStripe } from '../data/colors.js';

// 칠할 값: 스트라이프 원단은 무늬(pattern), 나머지는 색
const fillColors = (colors) =>
  Object.fromEntries(Object.entries(hexColors(colors)).map(([k, v]) => [k, isStripe(colors[k]) ? `url(#tr-${colors[k]})` : v]));

const VB_W = 440;
const VB_H = 320;
const FLOOR = 262;

// hex 색을 밝게(+)/어둡게(-)
export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const mix = (c) => {
    const t = amt < 0 ? 0 : 255;
    const p = Math.abs(amt);
    return Math.round((t - c) * p + c);
  };
  const r = mix(n >> 16), g = mix((n >> 8) & 255), b = mix(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

// 밝은 색 위에는 어두운 글씨, 어두운 색 위에는 밝은 글씨
function ink(hex) {
  const n = parseInt(hex.slice(1), 16);
  const l = 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
  return l > 150 ? 'rgba(59,47,42,0.75)' : 'rgba(255,255,255,0.85)';
}

// 눌러서 고를 수 있는 부분 묶음
function Part({ id, ctx, children }) {
  const { onPart, active } = ctx;
  if (!onPart) return <g>{children}</g>;
  return (
    <g
      className={`part ${active === id ? 'active' : ''}`}
      onClick={(e) => {
        e.stopPropagation();
        onPart(id);
      }}
    >
      {children}
    </g>
  );
}

// 원목 프레임 암체어 (정면): 굵은 사각 다리가 팔걸이 높이까지 올라오고, 위에 등받이 쿠션
function Chair({ x, f, W, H, c, p, ctx }) {
  const top = f - H;
  const s = Math.max(5, W * 0.1); // 프레임 두께
  const armY = f - H * 0.78; // 팔걸이 높이
  const seatY = f - H * 0.58;
  const seatH = Math.max(8, H * 0.11);
  const backH = armY - top + s * 0.4;
  return (
    <g>
      <Part id="legs" ctx={ctx}>
        {/* 뒤쪽 등받이 받침대 */}
        <rect x={x - W / 2} y={armY} width={W} height={s * 0.9} rx="1.5" fill={shade(c.legs, -0.15)} />
        <rect x={x - W / 2 + s} y={f - H * 0.3} width={W - 2 * s} height={s * 0.6} fill={shade(c.legs, -0.08)} />
      </Part>
      <Part id="back" ctx={ctx}>
        <rect x={x - W * 0.47} y={top} width={W * 0.94} height={backH} rx={Math.min(16, backH / 2.4)} fill={p.back} />
      </Part>
      <Part id="seat" ctx={ctx}>
        <rect x={x - W / 2 + s * 0.7} y={seatY} width={W - s * 1.4} height={seatH} rx={Math.min(8, seatH / 2)} fill={p.seat} />
      </Part>
      <Part id="legs" ctx={ctx}>
        {/* 앞다리 = 팔걸이 기둥 */}
        <rect x={x - W / 2} y={armY} width={s} height={f - armY} rx="1.5" fill={c.legs} />
        <rect x={x + W / 2 - s} y={armY} width={s} height={f - armY} rx="1.5" fill={c.legs} />
        <rect x={x - W / 2 - 1} y={armY - 2} width={s + 2} height={s * 0.7} rx="1.5" fill={shade(c.legs, 0.1)} />
        <rect x={x + W / 2 - s - 1} y={armY - 2} width={s + 2} height={s * 0.7} rx="1.5" fill={shade(c.legs, 0.1)} />
      </Part>
    </g>
  );
}

// 스트라이프 원단 무늬 (2D 그림용)
export function StripeDefs() {
  return (
    <defs>
      {STRIPES.map((st) => (
        <pattern key={st.id} id={`tr-${st.id}`} patternUnits="userSpaceOnUse" width="18" height="18">
          <rect width="18" height="18" fill={st.base} />
          <rect width="7" height="18" fill={st.hex} />
          <rect x="10.5" width="1.2" height="18" fill={st.line} />
          <rect x="13.5" width="1.2" height="18" fill={st.line} />
        </pattern>
      ))}
    </defs>
  );
}

function Drawer({ x, f, W, H, c, size, ctx, numbers }) {
  const { rows, cols } = drawerLayout(size);
  const legH = Math.max(6, H * 0.1);
  const bodyTop = f - H;
  const bodyH = H - legH;
  const pad = Math.max(3, W * 0.03);
  const cellW = (W - pad * (cols + 1)) / cols;
  const cellH = (bodyH - pad * (rows + 1)) / rows;
  const hw = Math.min(24, cellW * 0.3);
  const lw = Math.max(4, W * 0.04);
  const cells = [];
  let n = 0;
  for (let r = 0; r < rows; r++) {
    for (let k = 0; k < cols; k++) {
      n += 1;
      const id = `d${n}`;
      const fill = c[id] || c.body;
      const cx = x - W / 2 + pad + k * (cellW + pad);
      const cy = bodyTop + pad + r * (cellH + pad);
      cells.push(
        <g key={id}>
          <Part id={id} ctx={ctx}>
            <rect x={cx} y={cy} width={cellW} height={cellH} rx="3" fill={fill} />
            {numbers && (
              <text x={cx + 9} y={cy + Math.min(18, cellH * 0.45)} fontSize={Math.min(13, cellH * 0.4)} fontWeight="700" fill={ink(fill)}>
                {n}
              </text>
            )}
          </Part>
          <Part id="handle" ctx={ctx}>
            <rect x={cx + cellW / 2 - hw / 2} y={cy + cellH / 2 - 2} width={hw} height="4" rx="2" fill={c.handle} />
          </Part>
        </g>
      );
    }
  }
  return (
    <g>
      <Part id="handle" ctx={ctx}>
        <rect x={x - W / 2 + W * 0.04} y={f - legH} width={lw} height={legH} fill={c.handle} />
        <rect x={x + W / 2 - W * 0.04 - lw} y={f - legH} width={lw} height={legH} fill={c.handle} />
      </Part>
      <Part id="body" ctx={ctx}>
        <rect x={x - W / 2} y={bodyTop} width={W} height={bodyH} rx="5" fill={shade(c.body, -0.08)} />
      </Part>
      {cells}
    </g>
  );
}

function Table({ x, f, W, H, c, ctx }) {
  const top = f - H;
  const t = Math.max(6, H * 0.07);
  const inset = Math.min(W * 0.12, 40);
  const lw = Math.max(5, W * 0.035);
  return (
    <g>
      <Part id="legs" ctx={ctx}>
        <path d={`M${x - W / 2 + inset} ${top + t} L${x - W / 2 + inset + lw * 0.4} ${f} L${x - W / 2 + inset + lw * 1.3} ${f} L${x - W / 2 + inset + lw} ${top + t}Z`} fill={c.legs} />
        <path d={`M${x + W / 2 - inset} ${top + t} L${x + W / 2 - inset - lw * 0.4} ${f} L${x + W / 2 - inset - lw * 1.3} ${f} L${x + W / 2 - inset - lw} ${top + t}Z`} fill={c.legs} />
      </Part>
      <Part id="top" ctx={ctx}>
        <rect x={x - W / 2} y={top} width={W} height={t} rx={t / 2} fill={c.top} />
        <rect x={x - W / 2 + 6} y={top + t - 2} width={W - 12} height="3" fill={shade(c.top, -0.18)} />
      </Part>
    </g>
  );
}

function Sofa({ x, f, W, H, c, p, size, ctx }) {
  const top = f - H;
  const legH = Math.max(5, H * 0.12);
  const seatTop = f - H * 0.5;
  const armW = Math.max(10, W * 0.08);
  const armTop = f - H * 0.72;
  const seats = size.w < 180 ? 2 : size.w < 235 ? 3 : 4;
  const innerX = x - W / 2 + armW;
  const cw = (W - armW * 2) / seats;
  return (
    <g>
      <Part id="legs" ctx={ctx}>
        <rect x={x - W / 2 + armW * 0.6} y={f - legH} width="6" height={legH} fill={c.legs} />
        <rect x={x + W / 2 - armW * 0.6 - 6} y={f - legH} width="6" height={legH} fill={c.legs} />
      </Part>
      <Part id="frame" ctx={ctx}>
        <rect x={x - W / 2 + armW / 2} y={top} width={W - armW} height={f - legH - top} rx="14" fill={p.frame} />
      </Part>
      <Part id="cushion" ctx={ctx}>
        {Array.from({ length: seats }, (_, i) => (
          <g key={i}>
            <rect x={innerX + i * cw + 2} y={top + 4} width={cw - 4} height={seatTop - top - 2} rx="10" fill={p.cushion.startsWith("url") ? p.cushion : shade(c.cushion, 0.04)} />
            <rect x={innerX + i * cw + 2} y={seatTop} width={cw - 4} height={(f - legH - seatTop) * 0.55} rx="8" fill={p.cushion.startsWith("url") ? p.cushion : shade(c.cushion, 0.12)} />
          </g>
        ))}
      </Part>
      <Part id="arm" ctx={ctx}>
        <rect x={x - W / 2} y={armTop} width={armW} height={f - legH - armTop} rx={armW / 2.2} fill={p.arm} />
        <rect x={x + W / 2 - armW} y={armTop} width={armW} height={f - legH - armTop} rx={armW / 2.2} fill={p.arm} />
      </Part>
    </g>
  );
}

const SHAPES = { chair: Chair, drawer: Drawer, table: Table, sofa: Sofa };

// 공용 가구 몸체: x = 가운데, floor = 바닥선 y, scale = px/cm, colors = 부분별 컬러 id
export function FurnitureBody({ productId, x, floor, scale, size, colors, onPart, active, numbers = false }) {
  const Shape = SHAPES[productId];
  return (
    <Shape x={x} f={floor} W={size.w * scale} H={size.h * scale} c={hexColors(colors)} p={fillColors(colors)} size={size} numbers={numbers} ctx={{ onPart, active }} />
  );
}

// 가구 뒤 배경은 모두 흰색 (wall 값은 예전 호환용으로만 받고 쓰지 않아요)
const BG = '#FFFFFF';
const FLOOR_BG = '#FFFFFF';

export default function FurniturePreview({ productId, size, colors, showDims = true, numbers = false, onPart, active, title }) {
  const product = getProduct(productId);
  const max = maxDims(product);
  // 제품별 최대 치수가 화면에 들어오는 고정 배율 → 치수를 바꾸면 실제 비율대로 커지고 작아집니다
  const scale = Math.min(330 / max.w, 205 / max.h);
  const W = size.w * scale;
  const H = size.h * scale;
  const x = VB_W / 2;
  const hx = Math.min(x + W / 2 + 18, VB_W - 12);
  const label = title || `${product.name} 미리보기, 가로 ${size.w} 깊이 ${size.d} 높이 ${size.h}cm`;

  return (
    <svg className={`preview-svg ${onPart ? 'pickable' : ''}`} viewBox={`0 0 ${VB_W} ${VB_H}`} role="img" aria-label={label}>
      <StripeDefs />
      <rect width={VB_W} height={VB_H} fill={BG} />
      <rect y={FLOOR} width={VB_W} height={VB_H - FLOOR} fill={FLOOR_BG} />
      <ellipse cx={x} cy={FLOOR + 3} rx={W / 2 + 14} ry="7" fill="#000" opacity="0.08" />
      <FurnitureBody productId={productId} x={x} floor={FLOOR} scale={scale} size={size} colors={colors} onPart={onPart} active={active} numbers={numbers} />
      {showDims && (
        <g className="dims" fontSize="12" fill="#1b2a4a" pointerEvents="none">
          <line x1={x - W / 2} x2={x + W / 2} y1={FLOOR + 22} y2={FLOOR + 22} stroke="#a89a90" />
          <line x1={x - W / 2} x2={x - W / 2} y1={FLOOR + 16} y2={FLOOR + 28} stroke="#a89a90" />
          <line x1={x + W / 2} x2={x + W / 2} y1={FLOOR + 16} y2={FLOOR + 28} stroke="#a89a90" />
          <text x={x} y={FLOOR + 42} textAnchor="middle">가로 {size.w}cm</text>
          <line x1={hx} x2={hx} y1={FLOOR - H} y2={FLOOR} stroke="#a89a90" />
          <line x1={hx - 6} x2={hx + 6} y1={FLOOR - H} y2={FLOOR - H} stroke="#a89a90" />
          <text x={Math.min(hx, VB_W - 36)} y={FLOOR - H - 10} textAnchor="middle">높이 {size.h}cm</text>
          <text x="16" y="24">깊이 {size.d}cm</text>
        </g>
      )}
    </svg>
  );
}
