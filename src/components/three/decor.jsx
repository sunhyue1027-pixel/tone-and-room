// 소품 3D 모델: 조명 2종(플로어 램프 · 테이블 램프)과 커피 테이블. 단위는 m.
// 히어로와 소개 구역의 누끼 이미지를 만들 때 쓰여요 (tools/render-scene.jsx).
import { useMemo } from 'react';
import * as THREE from 'three';
import { RoundedBox } from '@react-three/drei';
import { getColor } from '../../data/colors.js';
import { makeMaterial } from './materials.js';

const m = (id, kind = 'paint') => makeMaterial(getColor(id), kind);

// 불이 켜진 린넨 갓: 안쪽에서 빛이 비쳐 따뜻하게 보이도록 살짝 스스로 빛나게
function shadeMaterial() {
  return new THREE.MeshPhysicalMaterial({
    color: '#efe6d6',
    emissive: '#ffd9a0',
    emissiveIntensity: 0.32,
    roughness: 0.95,
    sheen: 0.5,
    sheenColor: new THREE.Color('#fff4e2'),
    side: THREE.DoubleSide,
  });
}

function Shade({ y, rTop, rBottom, h }) {
  const mat = useMemo(shadeMaterial, []);
  return (
    <group position={[0, y, 0]}>
      <mesh material={mat} castShadow>
        <cylinderGeometry args={[rTop, rBottom, h, 64, 1, true]} />
      </mesh>
      {/* 갓 안쪽 전구 빛 */}
      <pointLight position={[0, -h * 0.1, 0]} intensity={0.6} distance={1.6} color="#ffd59a" />
      <mesh position={[0, -h * 0.15, 0]}>
        <sphereGeometry args={[Math.min(rTop, rBottom) * 0.28, 24, 16]} />
        <meshBasicMaterial color="#fff1d6" toneMapped={false} />
      </mesh>
    </group>
  );
}

// 플로어 램프: 둥근 강철 받침 + 가는 기둥 + 원통형 린넨 갓 (높이 약 158cm)
export function FloorLamp() {
  const steel = m('black');
  const brass = m('gold');
  return (
    <group>
      <mesh position={[0, 0.012, 0]} material={steel} castShadow receiveShadow>
        <cylinderGeometry args={[0.15, 0.16, 0.024, 64]} />
      </mesh>
      <mesh position={[0, 0.03, 0]} material={brass} castShadow>
        <cylinderGeometry args={[0.03, 0.04, 0.016, 32]} />
      </mesh>
      <mesh position={[0, 0.72, 0]} material={steel} castShadow>
        <cylinderGeometry args={[0.011, 0.011, 1.38, 20]} />
      </mesh>
      {/* 기둥 가운데 놋쇠 이음새 */}
      <mesh position={[0, 0.78, 0]} material={brass} castShadow>
        <cylinderGeometry args={[0.016, 0.016, 0.05, 24]} />
      </mesh>
      <Shade y={1.43} rTop={0.19} rBottom={0.21} h={0.3} />
    </group>
  );
}

// 테이블 램프: 둥근 도자기 몸통 + 원뿔형 린넨 갓 (높이 약 56cm)
export function TableLamp() {
  const bodyGeo = useMemo(() => {
    // 매끈한 항아리 옆선: 점 몇 개를 곡선으로 이어 촘촘하게
    const curve = new THREE.SplineCurve([
      [0.06, 0], [0.09, 0.025], [0.112, 0.08], [0.118, 0.14], [0.106, 0.2], [0.075, 0.255], [0.035, 0.29], [0.022, 0.305],
    ].map(([x, y]) => new THREE.Vector2(x, y)));
    const pts = [new THREE.Vector2(0, 0), ...curve.getPoints(60), new THREE.Vector2(0.022, 0.32), new THREE.Vector2(0, 0.32)];
    return new THREE.LatheGeometry(pts, 96);
  }, []);
  const ceramic = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#b98466', roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.25 }), []);
  return (
    <group>
      <mesh geometry={bodyGeo} material={ceramic} castShadow receiveShadow />
      <mesh position={[0, 0.36, 0]} material={m('gold')} castShadow>
        <cylinderGeometry args={[0.006, 0.006, 0.08, 12]} />
      </mesh>
      <Shade y={0.46} rTop={0.11} rBottom={0.17} h={0.2} />
    </group>
  );
}

// 커피 테이블: 두꺼운 원형 오크 상판 + 안쪽으로 모인 둥근 다리 4개 (지름 90cm, 높이 40cm)
export function CoffeeTable({ wood = 'oak' }) {
  const R = 0.45, H = 0.4, t = 0.045;
  const mat = m(wood);
  const legLen = H - t;
  const lr = R * 0.62;
  return (
    <group>
      <mesh position={[0, H - t / 2, 0]} material={mat} castShadow receiveShadow>
        <cylinderGeometry args={[R, R - 0.008, t, 96]} />
      </mesh>
      {[0, 1, 2, 3].map((i) => {
        const a = Math.PI / 4 + (i * Math.PI) / 2;
        return (
          <mesh key={i} position={[Math.cos(a) * lr, legLen / 2, Math.sin(a) * lr]} material={mat} castShadow receiveShadow>
            <cylinderGeometry args={[0.032, 0.022, legLen, 24]} />
          </mesh>
        );
      })}
      {/* 다리를 잡아 주는 십자 받침 */}
      <RoundedBox args={[lr * 2, 0.03, 0.03]} radius={0.008} position={[0, legLen - 0.03, 0]} rotation={[0, Math.PI / 4, 0]} material={mat} castShadow />
      <RoundedBox args={[lr * 2, 0.03, 0.03]} radius={0.008} position={[0, legLen - 0.03, 0]} rotation={[0, -Math.PI / 4, 0]} material={mat} castShadow />
    </group>
  );
}

// ── 도파민 인테리어 소품: 버섯 모양 조명 2종 · 둥근 받침 커피 테이블 · 물결 거울 · 체커 바닥 ──
// 광택 도장(래커) 느낌: 고른 도장 컬러 그대로, 반짝임만 더해요
export function lacquer(hex) {
  return new THREE.MeshPhysicalMaterial({ color: hex, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12 });
}

function Glow({ y, r }) {
  return (
    <group position={[0, y, 0]}>
      <pointLight intensity={0.7} distance={1.8} color="#ffd59a" />
      <mesh>
        <sphereGeometry args={[r, 24, 16]} />
        <meshBasicMaterial color="#fff1d6" toneMapped={false} />
      </mesh>
    </group>
  );
}

// 버섯 플로어 램프: 둥근 받침 + 가는 놋쇠 기둥 + 넓은 반구 갓 (높이 약 160cm)
export function MushroomFloorLamp({ color = '#C46A4A' }) {
  const shell = useMemo(() => lacquer(color), [color]);
  const inner = useMemo(() => new THREE.MeshStandardMaterial({ color: '#fff3df', emissive: '#ffcf8a', emissiveIntensity: 0.6, side: THREE.BackSide }), []);
  const brass = m('gold');
  return (
    <group>
      <mesh position={[0, 0.02, 0]} material={shell} castShadow receiveShadow>
        <cylinderGeometry args={[0.16, 0.17, 0.04, 64]} />
      </mesh>
      <mesh position={[0, 0.74, 0]} material={brass} castShadow>
        <cylinderGeometry args={[0.012, 0.012, 1.4, 20]} />
      </mesh>
      <group position={[0, 1.42, 0]}>
        <mesh material={shell} castShadow>
          <sphereGeometry args={[0.27, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
        <mesh material={inner}>
          <sphereGeometry args={[0.265, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
        <Glow y={0.02} r={0.05} />
      </group>
    </group>
  );
}

// 버섯 테이블 램프: 통통한 기둥 + 동그란 갓, 한 가지 광택 컬러 (높이 약 38cm)
export function MushroomTableLamp({ color = '#D2A14A' }) {
  const shell = useMemo(() => lacquer(color), [color]);
  const stem = useMemo(() => {
    const pts = [[0, 0], [0.085, 0], [0.09, 0.012], [0.06, 0.05], [0.042, 0.12], [0.036, 0.2], [0.036, 0.26], [0, 0.26]].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, 64);
  }, []);
  const inner = useMemo(() => new THREE.MeshStandardMaterial({ color: '#fff3df', emissive: '#ffcf8a', emissiveIntensity: 0.5, side: THREE.BackSide }), []);
  return (
    <group>
      <mesh geometry={stem} material={shell} castShadow receiveShadow />
      <group position={[0, 0.25, 0]}>
        <mesh material={shell} castShadow>
          <sphereGeometry args={[0.17, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
        <mesh material={inner}>
          <sphereGeometry args={[0.165, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
        <Glow y={0.01} r={0.03} />
      </group>
    </group>
  );
}

// 둥근 받침 커피 테이블: 두툼한 원형 상판 + 튤립처럼 퍼지는 받침 하나 (지름 90cm, 높이 38cm)
export function PedestalTable({ color = '#EFE8DA' }) {
  const mat = useMemo(() => lacquer(color), [color]);
  const base = useMemo(() => {
    const curve = new THREE.SplineCurve([[0.26, 0], [0.2, 0.03], [0.11, 0.1], [0.085, 0.2], [0.11, 0.3], [0.2, 0.33]].map(([x, y]) => new THREE.Vector2(x, y)));
    return new THREE.LatheGeometry([new THREE.Vector2(0, 0), ...curve.getPoints(50), new THREE.Vector2(0, 0.33)], 96);
  }, []);
  return (
    <group>
      <mesh geometry={base} material={mat} castShadow receiveShadow />
      <mesh position={[0, 0.355, 0]} material={mat} castShadow receiveShadow>
        <cylinderGeometry args={[0.45, 0.44, 0.05, 96]} />
      </mesh>
    </group>
  );
}

// 물결 테두리 거울: 테두리는 도장 컬러, 안은 거울
export function WavyMirror({ color = '#8EA3B4', w = 0.5, h = 0.7 }) {
  const { frame, glass } = useMemo(() => {
    const wavy = (rx, ry, amp, n) => {
      const sh = new THREE.Shape();
      for (let i = 0; i <= 200; i++) {
        const a = (i / 200) * Math.PI * 2;
        const k = 1 + amp * Math.sin(a * n);
        const x = Math.cos(a) * rx * k, y = Math.sin(a) * ry * k;
        if (i === 0) sh.moveTo(x, y);
        else sh.lineTo(x, y);
      }
      return sh;
    };
    const outer = wavy(w / 2, h / 2, 0.06, 10);
    return {
      frame: new THREE.ExtrudeGeometry(outer, { depth: 0.025, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 3 }),
      glass: new THREE.ShapeGeometry(wavy(w / 2 - 0.045, h / 2 - 0.045, 0.05, 10)),
    };
  }, [w, h]);
  const fm = useMemo(() => lacquer(color), [color]);
  return (
    <group>
      <mesh geometry={frame} material={fm} castShadow />
      <mesh geometry={glass} position={[0, 0, 0.032]}>
        {/* 거울 면: 주변 빛이 비친 듯한 옅은 하늘빛 유리 */}
        <meshPhysicalMaterial color="#d6e2e8" metalness={0.15} roughness={0.08} clearcoat={1} clearcoatRoughness={0.05} />
      </mesh>
    </group>
  );
}

// 체커 무늬 텍스처 (바닥 · 러그)
export function checkerTexture(a, b, n = 8) {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const x = c.getContext('2d');
  const s = 512 / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    x.fillStyle = (i + j) % 2 ? a : b;
    x.fillRect(i * s, j * s, s, s);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

export const DECOR = {
  floorlamp: { C: FloorLamp, size: { w: 32, d: 32, h: 158 } },
  tablelamp: { C: TableLamp, size: { w: 34, d: 34, h: 56 } },
  coffeetable: { C: CoffeeTable, size: { w: 90, d: 90, h: 40 } },
  mushroomfloor: { C: MushroomFloorLamp, size: { w: 54, d: 54, h: 160 } },
  mushroomtable: { C: MushroomTableLamp, size: { w: 34, d: 34, h: 38 } },
  pedestal: { C: PedestalTable, size: { w: 90, d: 90, h: 38 } },
};

// ── 방 둘러보기용 소품 ──
// 원목 마루 텍스처: 폭 18cm 정도의 오크 판재가 엇갈려 깔린 바닥
export function plankTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const x = c.getContext('2d');
  const tones = ['#c9a57a', '#c29d71', '#cfac82', '#bd9668', '#c6a175'];
  const rows = 12;
  const h = 1024 / rows;
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let r = 0; r < rows; r++) {
    let px = -rnd() * 400;
    while (px < 1024) {
      const len = 300 + rnd() * 380;
      x.fillStyle = tones[Math.floor(rnd() * tones.length)];
      x.fillRect(px, r * h, len, h);
      x.strokeStyle = 'rgba(80, 50, 25, 0.06)';
      for (let k = 0; k < 4; k++) {
        x.beginPath();
        const y = r * h + 6 + rnd() * (h - 12);
        x.moveTo(px, y);
        x.bezierCurveTo(px + len * 0.3, y + 4, px + len * 0.6, y - 4, px + len, y + 2);
        x.stroke();
      }
      x.fillStyle = 'rgba(70, 45, 25, 0.35)';
      x.fillRect(px, r * h, 2, h);
      px += len;
    }
    x.fillStyle = 'rgba(70, 45, 25, 0.3)';
    x.fillRect(0, r * h, 1024, 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

// 멤피스 풍 추상화: 동그라미 · 반원 · 물결 · 점
export function artTexture(variant = 0) {
  const c = document.createElement('canvas');
  c.width = 600;
  c.height = 800;
  const x = c.getContext('2d');
  const P = { cream: '#f4ede1', red: '#c4523a', blue: '#2f4f8f', sky: '#9fb7cc', mustard: '#d9a441', pink: '#e2a7a0', ink: '#1f1b18' };
  x.fillStyle = P.cream;
  x.fillRect(0, 0, 600, 800);
  if (variant === 0) {
    x.fillStyle = P.blue;
    x.beginPath(); x.arc(300, 560, 230, Math.PI, 0); x.fill();
    x.fillStyle = P.red;
    x.beginPath(); x.arc(410, 250, 120, 0, Math.PI * 2); x.fill();
    x.strokeStyle = P.ink; x.lineWidth = 16; x.lineCap = 'round';
    x.beginPath();
    for (let i = 0; i <= 8; i++) x[i ? 'lineTo' : 'moveTo'](80 + i * 40, 160 + (i % 2 ? -30 : 30));
    x.stroke();
    x.fillStyle = P.mustard; x.fillRect(70, 600, 460, 90);
  } else if (variant === 1) {
    x.fillStyle = P.mustard; x.fillRect(0, 0, 600, 380);
    x.fillStyle = P.pink;
    x.beginPath(); x.arc(300, 380, 200, Math.PI, 0); x.fill();
    x.fillStyle = P.sky; x.fillRect(0, 380, 600, 420);
    x.fillStyle = P.ink;
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { x.beginPath(); x.arc(120 + i * 72, 500 + j * 70, 9, 0, Math.PI * 2); x.fill(); }
  } else {
    for (let i = 0; i < 6; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? P.ink : P.cream; x.fillRect(i * 100, j * 100, 100, 100); }
    x.fillStyle = P.red;
    x.beginPath(); x.arc(300, 400, 190, 0, Math.PI * 2); x.fill();
    x.fillStyle = P.cream;
    x.font = 'bold 120px Arial Black, Impact, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('T&R', 300, 410);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function Frame({ w, h, variant, color = '#1f1b18' }) {
  const tex = useMemo(() => artTexture(variant), [variant]);
  return (
    <group>
      <mesh castShadow>
        <boxGeometry args={[w, h, 0.03]} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0, 0.016]}>
        <planeGeometry args={[w - 0.05, h - 0.05]} />
        <meshStandardMaterial map={tex} roughness={0.85} />
      </mesh>
    </group>
  );
}

// 바니 귀 선인장 화분: 광택 화분 + 통통한 캡슐 모양 줄기
export function CactusPot({ pot = '#EFE8DA', scale = 1 }) {
  const potMat = useMemo(() => lacquer(pot), [pot]);
  const green = useMemo(() => new THREE.MeshStandardMaterial({ color: '#5b7a4f', roughness: 0.7 }), []);
  const pads = [
    [0, 0.42, 0, 0, 0.13], [0.09, 0.6, 0.02, -0.5, 0.1], [-0.1, 0.58, -0.02, 0.55, 0.1], [0.14, 0.78, 0.03, -0.25, 0.075], [-0.04, 0.76, 0, 0.15, 0.08],
  ];
  return (
    <group scale={scale}>
      <mesh position={[0, 0.16, 0]} material={potMat} castShadow receiveShadow>
        <cylinderGeometry args={[0.17, 0.13, 0.32, 48]} />
      </mesh>
      {pads.map(([x, y, z, rz, r], i) => (
        <mesh key={i} position={[x, y, z]} rotation={[0, i * 0.7, rz]} material={green} castShadow>
          <capsuleGeometry args={[r, r * 1.4, 8, 24]} />
        </mesh>
      ))}
    </group>
  );
}

// 둥근 체커 러그
export function CheckerRug({ rx = 1.2, rz = 0.85, a = '#9fb3c3', b = '#f2ebdf' }) {
  const tex = useMemo(() => {
    const t = checkerTexture(a, b, 8);
    t.repeat.set(1.6, 1.6);
    t.rotation = Math.PI / 4;
    return t;
  }, [a, b]);
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0.006, 0]} scale={[rx, rz, 1]} receiveShadow>
      <circleGeometry args={[1, 96]} />
      <meshStandardMaterial map={tex} roughness={0.95} />
    </mesh>
  );
}

// 천장에 매다는 버섯 펜던트
export function MushroomPendant({ color = '#C46A4A', drop = 1.0 }) {
  const shell = useMemo(() => lacquer(color), [color]);
  const inner = useMemo(() => new THREE.MeshStandardMaterial({ color: '#fff3df', emissive: '#ffcf8a', emissiveIntensity: 0.6, side: THREE.BackSide }), []);
  return (
    <group>
      <mesh position={[0, drop / 2, 0]}>
        <cylinderGeometry args={[0.004, 0.004, drop, 8]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      <mesh material={shell} castShadow>
        <sphereGeometry args={[0.24, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      <mesh material={inner}>
        <sphereGeometry args={[0.235, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      <pointLight position={[0, -0.05, 0]} intensity={1.2} distance={2.5} color="#ffd59a" />
      <mesh position={[0, 0.01, 0]}>
        <sphereGeometry args={[0.05, 24, 16]} />
        <meshBasicMaterial color="#fff1d6" toneMapped={false} />
      </mesh>
    </group>
  );
}
