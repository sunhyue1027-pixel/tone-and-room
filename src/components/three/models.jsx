// 3D 가구 모델. 단위는 m (입력 cm ÷ 100). 치수를 바꾸면 모양이 실제 비율대로 바뀝니다.
// 부분(part)마다 재질이 따로 입혀지고, 누르면 그 부분이 선택됩니다.
import { useMemo } from 'react';
import * as THREE from 'three';
import { RoundedBox } from '@react-three/drei';
import { drawerLayout } from '../../lib/parts.js';
import { getColor } from '../../data/colors.js';
import { makeMaterial, numberTexture } from './materials.js';

// 부분 묶음: 누르면 선택, 올리면 손가락 커서
function Part({ id, ctx, children }) {
  return (
    <group
      onClick={(e) => {
        if (e.delta > 6) return; // 돌리려고 끈 경우는 무시
        e.stopPropagation();
        ctx.onPart?.(id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => (document.body.style.cursor = '')}
    >
      {children}
    </group>
  );
}

const mat = (ctx, id, kind = 'paint') => makeMaterial(getColor(ctx.colors[id]), kind, ctx.active === id);

// 위가 둥근 판 모양(의자 등받이, 식탁 상판)
function roundedShape(w, h, rTop, rBottom) {
  const s = new THREE.Shape();
  const x0 = -w / 2, x1 = w / 2;
  s.moveTo(x0 + rBottom, 0);
  s.lineTo(x1 - rBottom, 0);
  s.quadraticCurveTo(x1, 0, x1, rBottom);
  s.lineTo(x1, h - rTop);
  if (rTop >= w / 2 - 1e-4) {
    // 위가 반원(아치)인 경우: 하나의 반원으로 그려 꼭대기가 매끈하게
    s.absarc(0, h - w / 2, w / 2, 0, Math.PI, false);
  } else {
    s.absarc(x1 - rTop, h - rTop, rTop, 0, Math.PI / 2, false);
    s.lineTo(x0 + rTop, h);
    s.absarc(x0 + rTop, h - rTop, rTop, Math.PI / 2, Math.PI, false);
  }
  s.lineTo(x0, rBottom);
  s.quadraticCurveTo(x0, 0, x0 + rBottom, 0);
  return s;
}

function Leg({ x, y = 0, z, len, rTop, rBottom, tiltX = 0, tiltZ = 0, material }) {
  return (
    <mesh position={[x, y + len / 2, z]} rotation={[tiltX, 0, tiltZ]} material={material} castShadow receiveShadow>
      <cylinderGeometry args={[rTop, rBottom, len, 20]} />
    </mesh>
  );
}

// 원목 프레임 암체어: 굵은 사각 기둥이 팔걸이까지 올라오고, 팔걸이와 등받이 받침이 ㄷ자로 이어집니다.
// 그 위에 도톰한 좌석 쿠션과 등받이 쿠션을 얹어요.
// 각진 원목 부재 (모서리만 살짝 둥글게)
function Beam({ size, pos, rot, material }) {
  return <RoundedBox args={size} radius={Math.min(0.006, Math.min(...size) / 2.2)} smoothness={2} position={pos} rotation={rot} material={material} castShadow receiveShadow />;
}

export function Chair3D({ size, ctx }) {
  const W = size.w / 100, D = size.d / 100, H = size.h / 100;
  const s = 0.046; // 프레임 굵기
  const armTop = H * 0.78;
  const seatBase = H * 0.5;
  const wood = mat(ctx, "legs");
  const px = W / 2 - s / 2, pz = D / 2 - s / 2;
  const cushT = 0.085;
  const backH = H - armTop + 0.03;
  return (
    <group>
      <Part id="legs" ctx={ctx}>
        {[[-px, -pz], [px, -pz], [-px, pz], [px, pz]].map(([x, z], i) => (
          <Beam key={i} size={[s, armTop - s * 0.9, s]} pos={[x, (armTop - s * 0.9) / 2, z]} material={wood} />
        ))}
        {/* 팔걸이 (앞으로 살짝 나옴) + 등받이 받침 = ㄷ자 */}
        {[-1, 1].map((k) => (
          <Beam key={"arm" + k} size={[s * 1.08, s * 0.9, D + 0.03]} pos={[k * px, armTop - s * 0.45, 0.015]} material={wood} />
        ))}
        <Beam size={[W - s * 2, s * 0.9, s]} pos={[0, armTop - s * 0.45, -pz]} material={wood} />
        {/* 좌석 받침과 옆 아래 가로대 */}
        <Beam size={[W - s * 2, s * 0.8, s * 0.75]} pos={[0, seatBase - s * 0.4, pz]} material={wood} />
        <Beam size={[W - s * 2, s * 0.8, s * 0.75]} pos={[0, seatBase - s * 0.4, -pz]} material={wood} />
        {[-1, 1].map((k) => (
          <Beam key={"rail" + k} size={[s * 0.7, s * 0.7, D - s * 2]} pos={[k * px, H * 0.2, 0]} material={wood} />
        ))}
      </Part>
      <Part id="seat" ctx={ctx}>
        <RoundedBox args={[W - s * 2 + 0.02, cushT, D - s * 0.6]} radius={0.03} smoothness={5} position={[0, seatBase + cushT / 2, s * 0.25]} material={mat(ctx, "seat", "fabric")} castShadow receiveShadow />
      </Part>
      <Part id="back" ctx={ctx}>
        <RoundedBox args={[W + 0.01, backH, 0.075]} radius={0.034} smoothness={5} position={[0, armTop - 0.03 + backH / 2, -pz + 0.006]} rotation={[-0.07, 0, 0]} material={mat(ctx, "back", "fabric")} castShadow receiveShadow />
      </Part>
    </group>
  );
}

export function Sofa3D({ size, ctx }) {
  const W = size.w / 100, D = size.d / 100, H = size.h / 100;
  const legH = 0.09, baseH = 0.2, armW = 0.15, backT = 0.16;
  const armH = H * 0.72;
  const seats = size.w < 180 ? 2 : size.w < 235 ? 3 : 4;
  const innerW = W - armW * 2;
  const cw = innerW / seats;
  const seatY = legH + baseH;
  const seatT = 0.13;
  const cushD = D - backT - 0.03;
  const backCushH = H - seatY - seatT - 0.02;
  const lx = W / 2 - 0.08, lz = D / 2 - 0.08;
  return (
    <group>
      <Part id="legs" ctx={ctx}>
        {[[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]].map(([x, z], i) => (
          <Beam key={i} size={[0.05, legH, 0.05]} pos={[x, legH / 2, z]} material={mat(ctx, 'legs')} />
        ))}
      </Part>
      <Part id="frame" ctx={ctx}>
        <RoundedBox args={[W - 0.02, baseH, D]} radius={0.04} smoothness={4} position={[0, legH + baseH / 2, 0]} material={mat(ctx, 'frame', 'fabric')} castShadow receiveShadow />
        <RoundedBox args={[innerW + 0.06, H - legH, backT]} radius={0.05} smoothness={4} position={[0, legH + (H - legH) / 2, -D / 2 + backT / 2]} material={mat(ctx, 'frame', 'fabric')} castShadow receiveShadow />
      </Part>
      <Part id="arm" ctx={ctx}>
        {[-1, 1].map((s) => (
          <RoundedBox key={s} args={[armW, armH - legH, D]} radius={0.06} smoothness={5} position={[s * (W / 2 - armW / 2), legH + (armH - legH) / 2, 0]} material={mat(ctx, 'arm', 'fabric')} castShadow receiveShadow />
        ))}
      </Part>
      <Part id="cushion" ctx={ctx}>
        {Array.from({ length: seats }, (_, i) => {
          const x = -innerW / 2 + cw * (i + 0.5);
          return (
            <group key={i}>
              <RoundedBox args={[cw - 0.012, seatT, cushD]} radius={0.05} smoothness={5} position={[x, seatY + seatT / 2, -D / 2 + backT + cushD / 2]} material={mat(ctx, 'cushion', 'fabric')} castShadow receiveShadow />
              <RoundedBox args={[cw - 0.016, backCushH, 0.17]} radius={0.06} smoothness={5} position={[x, seatY + seatT + backCushH / 2, -D / 2 + backT + 0.07]} rotation={[-0.12, 0, 0]} material={mat(ctx, 'cushion', 'fabric')} castShadow receiveShadow />
            </group>
          );
        })}
      </Part>
    </group>
  );
}

export function Table3D({ size, ctx }) {
  const W = size.w / 100, D = size.d / 100, H = size.h / 100;
  const t = 0.035;
  const topGeo = useMemo(() => {
    const r = Math.min(D / 2, W / 2) * 0.96;
    const shape = roundedShape(W, D, r, r);
    const g = new THREE.ExtrudeGeometry(shape, { depth: t, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.006, bevelSegments: 3, curveSegments: 48 });
    g.translate(0, -D / 2, 0); // 가운데 정렬
    g.rotateX(-Math.PI / 2); // 눕히기
    return g;
  }, [W, D]);
  const legLen = H - t;
  const lx = W / 2 - Math.min(0.2, W * 0.16), lz = D / 2 - 0.14;
  return (
    <group>
      <Part id="legs" ctx={ctx}>
        {[[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]].map(([x, z], i) => (
          <Beam key={i} size={[0.056, legLen, 0.056]} pos={[x, legLen / 2, z]} material={mat(ctx, 'legs')} />
        ))}
        {/* 상판 아래 테두리(에이프런): 다리를 잡아 주는 굵은 원목 가로대 */}
        {[-1, 1].map((k) => (
          <Beam key={"ax" + k} size={[lx * 2, 0.075, 0.026]} pos={[0, legLen - 0.0375, k * lz]} material={mat(ctx, 'legs')} />
        ))}
        {[-1, 1].map((k) => (
          <Beam key={"az" + k} size={[0.026, 0.075, lz * 2]} pos={[k * lx, legLen - 0.0375, 0]} material={mat(ctx, 'legs')} />
        ))}
      </Part>
      <Part id="top" ctx={ctx}>
        <mesh geometry={topGeo} position={[0, H - t, 0]} material={mat(ctx, 'top')} castShadow receiveShadow />
      </Part>
    </group>
  );
}

export function Drawer3D({ size, ctx, numbers = true }) {
  const W = size.w / 100, D = size.d / 100, H = size.h / 100;
  const { rows, cols } = drawerLayout(size);
  const legH = 0.08;
  const bodyH = H - legH;
  const pad = 0.012;
  const cellW = (W - pad * (cols + 1)) / cols;
  const cellH = (bodyH - pad * (rows + 1)) / rows;
  const frontT = 0.02;
  const zFront = D / 2 + frontT / 2 - 0.004;
  const handleW = Math.min(0.12, cellW * 0.3);
  const tag = Math.min(0.075, cellH * 0.5, cellW * 0.3);
  const lx = W / 2 - 0.05, lz = D / 2 - 0.05;

  const fronts = [];
  let n = 0;
  for (let r = 0; r < rows; r++) {
    for (let k = 0; k < cols; k++) {
      n += 1;
      const id = `d${n}`;
      const x = -W / 2 + pad + cellW / 2 + k * (cellW + pad);
      const y = legH + bodyH - pad - cellH / 2 - r * (cellH + pad);
      fronts.push(
        <group key={id}>
          <Part id={id} ctx={ctx}>
            <RoundedBox args={[cellW, cellH, frontT]} radius={0.006} smoothness={3} position={[x, y, zFront]} material={mat(ctx, id)} castShadow receiveShadow />
            {numbers && (
              <mesh position={[x - cellW / 2 + tag / 2 + 0.014, y + cellH / 2 - tag / 2 - 0.012, zFront + frontT / 2 + 0.0012]}>
                <planeGeometry args={[tag, tag]} />
                <meshBasicMaterial map={numberTexture(n)} transparent toneMapped={false} />
              </mesh>
            )}
          </Part>
          <Part id="handle" ctx={ctx}>
            <RoundedBox args={[handleW, 0.014, 0.022]} radius={0.006} smoothness={3} position={[x, y, zFront + frontT / 2 + 0.011]} material={mat(ctx, 'handle')} castShadow />
          </Part>
        </group>
      );
    }
  }

  return (
    <group>
      <Part id="handle" ctx={ctx}>
        {[[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]].map(([x, z], i) => (
          <Beam key={i} size={[0.045, legH, 0.045]} pos={[x, legH / 2, z]} material={mat(ctx, 'handle')} />
        ))}
      </Part>
      <Part id="body" ctx={ctx}>
        <RoundedBox args={[W, bodyH, D]} radius={0.01} smoothness={3} position={[0, legH + bodyH / 2, 0]} material={mat(ctx, 'body')} castShadow receiveShadow />
      </Part>
      {fronts}
    </group>
  );
}

export const MODELS = { chair: Chair3D, sofa: Sofa3D, table: Table3D, drawer: Drawer3D };
