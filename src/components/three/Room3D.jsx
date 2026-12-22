// 방 둘러보기 3D: 사방을 꾸민 방 하나를 인형의 집처럼 바깥에서 돌려 보며 구경해요.
// - 끌어서 돌리기(OrbitControls), 카메라 쪽 벽은 자동으로 사라져 어느 방향에서든 방 안이 보여요
// - 가구나 + 표시를 누르면 onPick(id) 으로 알려 주고, 방 전체가 화면에 딱 맞게 카메라 거리를 정해요
// 홈의 RoomTour 에서 화면 가까이 왔을 때만 불러와요 (three.js 덩어리가 커서).
import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Html, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { MODELS } from './models.jsx';
import { FloorLamp, MushroomTableLamp, MushroomFloorLamp, PedestalTable, WavyMirror, Frame, CactusPot, CheckerRug, plankTexture } from './decor.jsx';
import { getColor } from '../../data/colors.js';

const hex = (id) => getColor(id).hex;
// ?poster 로 열면 캔버스 그림을 꺼내 쓸 수 있게 (scripts/render-tour-poster.mjs 용)
const POSTER = typeof location !== 'undefined' && new URLSearchParams(location.search).has('poster');
const all = (map) => new Proxy(map, { get: (t, k) => (k in t ? t[k] : t.all) });

// 방 안쪽 크기 (m). 가운데가 원점, 바닥 y = 0
const RW = 6.4, RD = 5.6, RH = 2.6, WT = 0.1;
const X0 = -RW / 2, X1 = RW / 2, Z0 = -RD / 2, Z1 = RD / 2;

// 가구마다 부분별 색 (모두 실제로 주문할 수 있는 컬러)
export const LOOK = {
  sideboard: { model: 'drawer', size: { w: 125, d: 45, h: 75 }, colors: all({ all: 'warmwhite', d1: 'terracotta', d2: 'dustyblue', d3: 'mustard', d4: 'terracotta', d5: 'dustyblue', d6: 'mustard', handle: 'gold' }) },
  sofa: { model: 'sofa', size: { w: 210, d: 92, h: 80 }, colors: all({ all: 'navy', legs: 'gold' }) },
  table: { model: 'table', size: { w: 120, d: 80, h: 74 }, colors: all({ top: 'dustyblue', legs: 'walnut' }) },
  armchair: { model: 'chair', size: { w: 62, d: 55, h: 80 }, colors: all({ all: 'terracotta', legs: 'whiteoak' }) },
  lounge: { model: 'chair', size: { w: 62, d: 55, h: 80 }, colors: all({ all: 'mustard', legs: 'walnut' }) },
};

// + 표시 자리 (방 좌표). 실제로 주문할 수 있는 가구에만 달아요
const MARKERS = [
  ['sideboard', [-2.95, 0.95, 0.45]],
  ['sofa', [0.3, 1.0, -2.25]],
  ['lounge', [-1.75, 1.0, -0.5]],
  ['table', [1.9, 0.95, 1.75]],
  ['armchair', [2.65, 1.0, 1.75]],
];

function archShape(w, h) {
  const sh = new THREE.Shape();
  sh.moveTo(-w / 2, 0);
  sh.lineTo(w / 2, 0);
  sh.lineTo(w / 2, h - w / 2);
  sh.absarc(0, h - w / 2, w / 2, 0, Math.PI, false);
  sh.lineTo(-w / 2, 0);
  return sh;
}

// 벽 하나 + 그 벽에 걸린 것들. 카메라가 벽 바깥쪽에 있으면 서서히 사라져요.
// at = 벽 안쪽 면 위의 한 점, n = 방 안쪽을 향하는 방향
function Wall({ at, n, len, children }) {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#f3ece0', roughness: 0.95, transparent: true }), []);
  const top = useMemo(() => new THREE.MeshStandardMaterial({ color: '#e2d6c6', roughness: 0.9, transparent: true }), []);
  const mesh = useRef(null);
  const deco = useRef(null);
  const P = useMemo(() => new THREE.Vector3(...at), [at]);
  const N = useMemo(() => new THREE.Vector3(...n), [n]);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera }, dt) => {
    const outside = tmp.copy(camera.position).sub(P).dot(N) < 0;
    const goal = outside ? 0 : 1;
    const o = THREE.MathUtils.damp(mat.opacity, goal, 10, dt);
    mat.opacity = o;
    top.opacity = o;
    mat.depthWrite = o > 0.95;
    mesh.current.visible = o > 0.02;
    mesh.current.castShadow = o > 0.5;
    if (deco.current) deco.current.visible = o > 0.5;
  });
  const rotY = Math.atan2(n[0], n[2]);
  const pos = [at[0] - (n[0] * WT) / 2, RH / 2, at[2] - (n[2] * WT) / 2];
  return (
    <group>
      <group ref={mesh} position={pos} rotation-y={rotY}>
        <mesh material={mat} receiveShadow>
          <boxGeometry args={[len, RH, WT]} />
        </mesh>
        <mesh position={[0, RH / 2 + 0.004, 0]} material={top}>
          <boxGeometry args={[len, 0.008, WT]} />
        </mesh>
      </group>
      <group ref={deco} position={[at[0], 0, at[2]]} rotation-y={rotY}>
        {children}
      </group>
    </group>
  );
}

// 앞벽 창문: 하얀 창틀 + 하늘빛 유리
function Window({ w = 1.5, h = 1.5 }) {
  const frame = useMemo(() => new THREE.MeshStandardMaterial({ color: '#faf6f0', roughness: 0.5 }), []);
  const bar = 0.05;
  return (
    <group>
      <mesh position={[0, 0, 0.004]}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial color="#dfeaf0" toneMapped={false} />
      </mesh>
      {[[0, h / 2, w + bar, bar], [0, -h / 2, w + bar, bar], [0, 0, w, bar * 0.6]].map(([x, y, a, b], i) => (
        <mesh key={`h${i}`} position={[x, y, 0.03]} material={frame} castShadow>
          <boxGeometry args={[a, b, 0.05]} />
        </mesh>
      ))}
      {[-w / 2, 0, w / 2].map((x, i) => (
        <mesh key={`v${i}`} position={[x, 0, 0.03]} material={frame} castShadow>
          <boxGeometry args={[i === 1 ? bar * 0.6 : bar, h, 0.05]} />
        </mesh>
      ))}
      <mesh position={[0, -h / 2 - 0.04, 0.07]} material={frame} castShadow>
        <boxGeometry args={[w + 0.2, 0.04, 0.14]} />
      </mesh>
    </group>
  );
}

// 누를 수 있는 가구 (부분을 눌러도 가구 전체가 선택돼요)
function Piece({ id, onPick, position, rotation = 0 }) {
  const L = LOOK[id];
  const Model = MODELS[L.model];
  const ctx = useMemo(() => ({ colors: L.colors, onPart: () => onPick(id) }), [L, id, onPick]);
  return (
    <group position={position} rotation-y={rotation}>
      <Model size={L.size} ctx={ctx} numbers={false} />
    </group>
  );
}

// 무늬 없는 타원 러그: 오트밀 바탕 + 조금 진한 테두리
function PlainRug({ rx = 1.2, rz = 1.0 }) {
  const base = useMemo(() => new THREE.MeshStandardMaterial({ color: hex('oatmeal'), roughness: 1 }), []);
  const edge = useMemo(() => new THREE.MeshStandardMaterial({ color: hex('sand'), roughness: 1 }), []);
  return (
    <group scale={[rx, 1, rz]}>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.005, 0]} material={edge} receiveShadow>
        <circleGeometry args={[1, 96]} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.007, 0]} material={base} receiveShadow>
        <circleGeometry args={[0.93, 96]} />
      </mesh>
    </group>
  );
}

function RoomModel({ onPick }) {
  const floor = useMemo(() => {
    const t = plankTexture();
    t.repeat.set(RW / 2.2, RD / 2.2);
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 });
  }, []);
  const slab = useMemo(() => new THREE.MeshStandardMaterial({ color: '#cbb79c', roughness: 0.9 }), []);
  const trim = useMemo(() => new THREE.MeshStandardMaterial({ color: '#faf6f0', roughness: 0.6 }), []);
  const archA = useMemo(() => new THREE.ShapeGeometry(archShape(1.55, 2.2), 48), []);
  const archB = useMemo(() => new THREE.ShapeGeometry(archShape(1.6, 2.05), 48), []);
  const terracotta = useMemo(() => new THREE.MeshStandardMaterial({ color: hex('terracotta'), roughness: 0.9 }), []);
  const sky = useMemo(() => new THREE.MeshStandardMaterial({ color: '#aebfcc', roughness: 0.9 }), []);
  const skirting = (len) => (
    <mesh position={[0, 0.05, 0.007]} material={trim}>
      <boxGeometry args={[len, 0.1, 0.014]} />
    </mesh>
  );
  return (
    <group>
      {/* 바닥판: 원목 마루 + 두께 있는 받침 (인형의 집처럼) */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.001, 0]} material={floor} receiveShadow>
        <planeGeometry args={[RW, RD]} />
      </mesh>
      <mesh position={[0, -0.09, 0]} material={slab} receiveShadow>
        <boxGeometry args={[RW + WT * 2, 0.18, RD + WT * 2]} />
      </mesh>

      {/* 뒷벽: 거실 (그림 두 점) */}
      <Wall at={[0, 0, Z0]} n={[0, 0, 1]} len={RW + WT * 2}>
        {skirting(RW)}
        <group position={[-0.25, 1.62, 0.02]}>
          <Frame w={0.62} h={0.82} variant={0} />
        </group>
        <group position={[0.8, 1.55, 0.02]}>
          <Frame w={0.5} h={0.66} variant={1} color="#c9a57a" />
        </group>
      </Wall>
      {/* 왼쪽 벽: 서랍장 코너 (테라코타 아치 + 물결 거울) — 벽 기준 x 는 방의 -z 방향 */}
      <Wall at={[X0, 0, 0]} n={[1, 0, 0]} len={RD}>
        {skirting(RD)}
        <mesh geometry={archA} position={[-0.9, 0, 0.004]} material={terracotta} receiveShadow />
        <group position={[-1.05, 1.5, 0.012]}>
          <WavyMirror color={hex('mustard')} w={0.5} h={0.7} />
        </group>
      </Wall>
      {/* 오른쪽 벽: 다이닝 (하늘색 아치 + 액자) — 벽 기준 x 는 방의 +z 방향 */}
      <Wall at={[X1, 0, 0]} n={[-1, 0, 0]} len={RD}>
        {skirting(RD)}
        <mesh geometry={archB} position={[1.75, 0, 0.004]} material={sky} receiveShadow />
        <group position={[1.75, 1.7, 0.02]}>
          <Frame w={0.46} h={0.6} variant={2} color="#faf6f0" />
        </group>
      </Wall>
      {/* 앞벽: 창문 */}
      <Wall at={[0, 0, Z1]} n={[0, 0, -1]} len={RW + WT * 2}>
        {skirting(RW)}
        <group position={[1.3, 1.45, 0]}>
          <Window />
        </group>
      </Wall>

      {/* 거실: 네이비 소파, 체커 러그 위 받침 테이블, 머스타드 라운지 체어, 버섯 플로어 램프, 선인장 */}
      <Piece id="sofa" onPick={onPick} position={[0.3, 0, Z0 + 0.48]} />
      <group position={[-1.15, 0, Z0 + 0.4]}>
        <MushroomFloorLamp color={hex('mustard')} />
      </group>
      <group position={[0.3, 0, -0.6]}>
        <CheckerRug rx={1.45} rz={1.05} />
        <PedestalTable color={hex('warmwhite')} />
      </group>
      <Piece id="lounge" onPick={onPick} position={[-1.75, 0, -0.5]} rotation={Math.PI / 2} />
      <group position={[1.75, 0, Z0 + 0.38]}>
        <CactusPot pot={hex('terracotta')} />
      </group>

      {/* 서랍장 코너: 왼쪽 벽에 붙인 서랍장 + 버섯 테이블 램프 + 선인장 */}
      <Piece id="sideboard" onPick={onPick} position={[X0 + 0.012 + 0.225, 0, 0.9]} rotation={Math.PI / 2} />
      <group position={[X0 + 0.25, 0.75, 1.3]}>
        <MushroomTableLamp color={hex('rose')} />
      </group>
      <group position={[X0 + 0.4, 0, 2.3]}>
        <CactusPot pot={hex('mustard')} scale={1.25} />
      </group>

      {/* 다이닝: 앞쪽으로 당겨 빈 바닥을 채워요. 무늬 없는 오트밀 러그 위 하늘색 식탁 + 테라코타 암체어 두 개, 구석엔 린넨 갓 스탠드 */}
      <group position={[1.9, 0, 1.75]}>
        <PlainRug rx={1.2} rz={1.0} />
      </group>
      <Piece id="table" onPick={onPick} position={[1.9, 0, 1.75]} rotation={Math.PI / 2} />
      <Piece id="armchair" onPick={onPick} position={[1.15, 0, 1.75]} rotation={Math.PI / 2} />
      <Piece id="armchair" onPick={onPick} position={[2.65, 0, 1.75]} rotation={-Math.PI / 2} />
      <group position={[X1 - 0.38, 0, 0.45]}>
        <FloorLamp />
      </group>
    </group>
  );
}

// 방 전체(벽 · 바닥판 포함)가 화면을 최대한 꽉 채우도록 카메라 거리를 정해요.
// 지금 보는 방향에서 딱 들어오는 거리를 매 순간 다시 재서, 끌어서 돌려도 잘리지 않고 늘 크게 보여요.
// 바닥판 모서리 4개 + 벽 꼭대기 모서리 4개. 카메라를 마주 보는 쪽 벽은 사라지니, 그 벽 양 끝의 꼭대기 모서리는 빼고 맞춰요
// (그래서 옆벽 앞쪽 끝은 화면 밖으로 살짝 나가도 방이 크게 보여요)
const CORNERS = [];
for (const x of [X0 - WT, X1 + WT]) for (const z of [Z0 - WT, Z1 + WT]) {
  CORNERS.push({ p: new THREE.Vector3(x, -0.18, z), sx: 0, sz: 0 });
  CORNERS.push({ p: new THREE.Vector3(x, RH, z), sx: Math.sign(x), sz: Math.sign(z) });
}
const LOOK_AT = new THREE.Vector3(0, 0.9, 0);
const POLAR = { min: 0.92, start: 1.02, max: 1.18 };
// 처음 보는 방향: 정면에서 (뒷벽 · 양옆 벽이 다 보이게)
const startAz = () => 0;
const MARGIN_X = 0.99;
const MARGIN_Y = 0.985;

const probe = new THREE.PerspectiveCamera();
const pv = new THREE.Vector3();
// dir(길이 1) 방향에서 방이 화면 안에 들어오는 가장 가까운 거리
function fitDistance(dir, fov, aspect) {
  probe.fov = fov;
  probe.aspect = aspect;
  probe.updateProjectionMatrix();
  const fits = (d) => {
    probe.position.copy(dir).multiplyScalar(d).add(LOOK_AT);
    probe.lookAt(LOOK_AT);
    probe.updateMatrixWorld();
    for (const c of CORNERS) {
      if (c.sx && (Math.abs(dir.z) >= Math.abs(dir.x) ? dir.z * c.sz > 0 : dir.x * c.sx > 0)) continue;
      pv.copy(c.p).project(probe);
      if (pv.z > 1 || Math.abs(pv.x) > MARGIN_X || Math.abs(pv.y) > MARGIN_Y) return false;
    }
    return true;
  };
  let lo = 2, hi = 60;
  for (let i = 0; i < 22; i++) {
    const mid = (lo + hi) / 2;
    if (fits(mid)) hi = mid;
    else lo = mid;
  }
  return hi;
}

function Fit({ controls, reserveLeft }) {
  const { camera, size, invalidate } = useThree();
  const aspectRef = useRef(1);
  const dir = useMemo(() => new THREE.Vector3(), []);

  // 화면 크기가 바뀌면: 안내 상자를 피해 방을 오른쪽으로 옮겨 그리고, 바로 맞는 거리로
  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    const W = size.width, H = Math.max(size.height, 1);
    const left = W > 900 ? Math.min(reserveLeft, W * 0.35) : 0;
    aspectRef.current = (W - left) / H;
    if (left) camera.setViewOffset(W, H, -left / 2, 0, W, H);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    c.target.copy(LOOK_AT);
    if (!c.userStarted) {
      dir.setFromSpherical(new THREE.Spherical(1, POLAR.start, startAz(aspectRef.current)));
      c.userStarted = true;
    } else {
      dir.copy(camera.position).sub(LOOK_AT).normalize();
    }
    camera.position.copy(LOOK_AT).add(dir.clone().multiplyScalar(fitDistance(dir, camera.fov, aspectRef.current)));
    c.update();
    invalidate();
  }, [size.width, size.height, reserveLeft, camera, controls, invalidate, dir]);

  // 돌리는 동안: 그 방향에 맞는 거리로 부드럽게
  useFrame((_, dt) => {
    const c = controls.current;
    if (!c) return;
    dir.copy(camera.position).sub(c.target);
    const cur = dir.length();
    dir.normalize();
    const goal = fitDistance(dir, camera.fov, aspectRef.current);
    if (Math.abs(goal - cur) < 0.002) return;
    camera.position.copy(c.target).add(dir.multiplyScalar(THREE.MathUtils.damp(cur, goal, 8, dt)));
  });
  return null;
}

export default function Room3D({ selected, onPick, names, running, onReady, reserveLeft = 0 }) {
  const controls = useRef(null);

  useEffect(() => () => (document.body.style.cursor = ''), []);

  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      frameloop={running ? 'always' : 'never'}
      camera={{ position: [7.4, 6.4, 8.6], fov: 36, near: 0.1, far: 120 }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.0, preserveDrawingBuffer: POSTER }}
      onCreated={() => onReady?.()}
      onPointerMissed={() => onPick(null)}
    >
      <hemisphereLight intensity={0.65} color="#ffffff" groundColor="#d8c6ad" />
      <directionalLight position={[-4, 7, 6]} intensity={1.5} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0003}>
        <orthographicCamera attach="shadow-camera" args={[-6, 6, 6, -6, 0.1, 25]} />
      </directionalLight>
      <directionalLight position={[6, 3, 3]} intensity={0.6} />
      <pointLight position={[0, 2.3, 0]} intensity={1.2} distance={8} color="#fff4e6" />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.2} position={[0, 5, 6]} scale={[10, 3, 1]} />
        <Lightformer form="rect" intensity={1.0} position={[-6, 2, 2]} rotation-y={Math.PI / 2} scale={[6, 2, 1]} />
      </Environment>

      <RoomModel onPick={onPick} />

      {MARKERS.map(([id, p]) => (
        <Html key={id} position={p} center zIndexRange={[20, 0]}>
          <button
            type="button"
            className={`r3-spot${selected === id ? ' on' : ''}`}
            aria-label={`${names[id]} 컬러 보기`}
            aria-pressed={selected === id}
            // 3D 캔버스까지 올라가면 '빈 곳 클릭'으로 처리돼 바로 닫히니 여기서 멈춰요
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onPick(selected === id ? null : id);
            }}
          >
            +
          </button>
        </Html>
      ))}

      <Fit controls={controls} reserveLeft={reserveLeft} />
      <OrbitControls
        ref={controls}
        makeDefault
        target={[0, 0.9, 0]}
        enablePan={false}
        enableZoom={false}
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={0.7}
        minPolarAngle={POLAR.min}
        maxPolarAngle={POLAR.max}
      />
    </Canvas>
  );
}
