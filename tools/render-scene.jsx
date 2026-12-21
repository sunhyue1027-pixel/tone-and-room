// 누끼 · 장면 렌더러 (개발용)
// ?shot=<이름> 으로 열면 아래 SHOTS 의 설정대로 3D 가구를 찍어 #out 에 결과(JSON)를 남겨요.
//  - cutout: 투명 배경, 가구에 딱 맞게 잘라낸 webp + 실제 크기 정보(이미지 높이가 몇 cm인지)
//  - room: 벽 사이 112cm 자리에 서랍장을 놓은 방 장면(불투명 webp). 폭만 다르고 카메라는 같아서 겹쳐 비교할 수 있어요.
// scripts/render-scene.mjs 가 결과를 받아 public/photos 와 src/data/cutouts.json 에 저장합니다.
import { useEffect, useMemo, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { MODELS } from '../src/components/three/models.jsx';
import { DECOR, MushroomTableLamp, MushroomFloorLamp, PedestalTable, WavyMirror, Frame, CactusPot, CheckerRug, MushroomPendant, plankTexture, checkerTexture } from '../src/components/three/decor.jsx';
import { getColor } from '../src/data/colors.js';

const hex = (id) => getColor(id).hex;

const all = (map) => new Proxy(map, { get: (t, k) => (k in t ? t[k] : t.all) });

// 색은 모두 실제로 주문할 수 있는 컬러예요. 부분마다 다른 색을 골라 '컬러를 고르는 가구'라는 점이 보이게 했어요.
export const SHOTS = {
  'cut-sideboard': { model: 'drawer', size: { w: 125, d: 45, h: 75 }, colors: all({ all: 'warmwhite', d1: 'terracotta', d2: 'dustyblue', d3: 'mustard', d4: 'terracotta', d5: 'dustyblue', d6: 'mustard', handle: 'gold' }) },
  'cut-sofa': { model: 'sofa', size: { w: 210, d: 92, h: 80 }, colors: all({ all: 'navy', legs: 'gold' }) },
  'cut-sofa-parts': { model: 'sofa', size: { w: 210, d: 92, h: 80 }, colors: all({ frame: 'mustard', arm: 'terracotta', legs: 'walnut' }) },
  'cut-armchair': { model: 'chair', size: { w: 62, d: 55, h: 80 }, colors: all({ all: 'terracotta', legs: 'whiteoak' }) },
  'cut-table': { model: 'table', size: { w: 120, d: 80, h: 74 }, colors: all({ top: 'dustyblue', legs: 'walnut' }) },
  'cut-floorlamp': { decor: 'mushroomfloor', props: { color: hex('mustard') } },
  'cut-tablelamp': { decor: 'mushroomtable', props: { color: hex('rose') } },
  'cut-coffeetable': { decor: 'pedestal', props: { color: hex('warmwhite') } },
  'room-90': { room: 90 },
  'room-112': { room: 112 },
  // 방 둘러보기: 같은 방을 네 군데에서 찍어요
  'tour-1': { tour: 0 },
  'tour-2': { tour: 1 },
  'tour-3': { tour: 2 },
  'tour-4': { tour: 3 },
};

const name = new URLSearchParams(location.search).get('shot') || 'cut-sofa';
const shot = SHOTS[name];
const out = (o) => (document.getElementById('out').textContent = JSON.stringify(o));

// 모든 누끼는 같은 방향: 정면에서 오른쪽으로 24°, 위에서 9° 내려다보기 (벽 앞에 한 줄로 놓았을 때 자연스러운 각도)
const AZ = THREE.MathUtils.degToRad(24);
const EL = THREE.MathUtils.degToRad(9);

function Lights({ shadowBox = 3 }) {
  return (
    <>
      <hemisphereLight intensity={0.7} color="#ffffff" groundColor="#d8cfc4" />
      <directionalLight position={[2.2, 5, 3.4]} intensity={1.6} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004}>
        <orthographicCamera attach="shadow-camera" args={[-shadowBox, shadowBox, shadowBox, -shadowBox, 0.1, 15]} />
      </directionalLight>
      <directionalLight position={[-3, 2.5, 2]} intensity={0.5} />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.4} position={[0, 4, 3]} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={1.2} position={[-4, 1.5, 1]} rotation-y={Math.PI / 2} scale={[5, 2, 1]} />
        <Lightformer form="rect" intensity={0.9} position={[4, 1.5, -1]} rotation-y={-Math.PI / 2} scale={[5, 2, 1]} />
      </Environment>
    </>
  );
}

function Subject({ s }) {
  if (s.decor) {
    const { C } = DECOR[s.decor];
    return <C {...(s.props || {})} />;
  }
  const Model = MODELS[s.model];
  return <Model size={s.size} ctx={{ colors: s.colors }} numbers={false} />;
}

const sizeOf = (s) => (s.decor ? DECOR[s.decor].size : s.size);

// ── 누끼: 그림자 없이 한 번 찍어 가구 범위를 재고, 그림자를 켜고 다시 찍어 그 범위만 잘라요
function CutoutCapture({ shadowRef }) {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    const size = sizeOf(shot);
    const W = size.w / 100, D = size.d / 100, H = size.h / 100;
    const target = new THREE.Vector3(0, H * 0.45, 0);
    // 키 큰 가구(플로어 램프)도 위아래가 잘리지 않게 거리를 넉넉히
    const r = Math.max(Math.hypot(W, D, H) * 2.4, (H * 0.7) / Math.tan(THREE.MathUtils.degToRad(11)));
    camera.position.set(r * Math.cos(EL) * Math.sin(AZ), target.y + r * Math.sin(EL), r * Math.cos(EL) * Math.cos(AZ));
    camera.lookAt(target);
    camera.updateProjectionMatrix();

    const grab = () => {
      const c = document.createElement('canvas');
      c.width = gl.domElement.width;
      c.height = gl.domElement.height;
      const ctx = c.getContext('2d');
      ctx.drawImage(gl.domElement, 0, 0);
      return c;
    };
    const settle = (n, then) => {
      let f = 0;
      const step = () => {
        gl.render(scene, camera);
        if (++f < n) setTimeout(step, 40);
        else then();
      };
      step();
    };
    const run = () => {
      shadowRef.current.visible = false;
      settle(20, () => {
        const a = grab();
        const { data } = a.getContext('2d').getImageData(0, 0, a.width, a.height);
        let x0 = a.width, y0 = a.height, x1 = 0, y1 = 0;
        for (let y = 0; y < a.height; y++)
          for (let x = 0; x < a.width; x++)
            if (data[(y * a.width + x) * 4 + 3] > 12) {
              if (x < x0) x0 = x;
              if (x > x1) x1 = x;
              if (y < y0) y0 = y;
              if (y > y1) y1 = y;
            }
        // 실제 크기: 가구 한가운데에 세운 높이 H 막대가 화면에서 몇 픽셀인지 → 1m당 픽셀
        const proj = (v) => {
          const p = v.clone().project(camera);
          return [((p.x + 1) / 2) * a.width, ((1 - p.y) / 2) * a.height];
        };
        const [, ya] = proj(new THREE.Vector3(0, 0, 0));
        const [, yb] = proj(new THREE.Vector3(0, H, 0));
        const pxPerM = Math.abs(ya - yb) / H;
        shadowRef.current.visible = true;
        settle(20, () => {
          const b = grab();
          const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
          const padX = Math.round(bw * 0.05), padT = Math.round(bh * 0.02), padB = Math.round(bh * 0.05);
          const sx = Math.max(0, x0 - padX), sy = Math.max(0, y0 - padT);
          const sw = Math.min(b.width - sx, bw + padX * 2), sh = Math.min(b.height - sy, bh + padT + padB);
          const k = Math.min(1, 1400 / Math.max(sw, sh));
          const o = document.createElement('canvas');
          o.width = Math.round(sw * k);
          o.height = Math.round(sh * k);
          const octx = o.getContext('2d');
          octx.imageSmoothingQuality = 'high';
          octx.drawImage(b, sx, sy, sw, sh, 0, 0, o.width, o.height);
          // 바닥선: 원점(가구 바닥 한가운데)이 이미지에서 어디쯤인지 (0~1)
          const floorY = (ya - sy) / sh;
          out({ name, w: o.width, h: o.height, cmH: (sh / pxPerM) * 100, floorY, data: o.toDataURL('image/webp', 0.9) });
        });
      });
    };
    const t = setTimeout(() => {
      try { run(); } catch (e) { out({ error: e.message }); }
    }, 300);
    return () => clearTimeout(t);
  }, [gl, scene, camera, shadowRef]);
  return null;
}

function Cutout() {
  const shadowRef = useRef();
  const size = sizeOf(shot);
  const span = Math.max(size.w, size.d) / 100;
  return (
    <Canvas shadows dpr={2} camera={{ fov: 24, near: 0.05, far: 60 }} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}>
      <Lights />
      <Subject s={shot} />
      <group ref={shadowRef}>
        <ContactShadows position={[0, 0.002, 0]} opacity={0.42} scale={span * 2.2 + 0.6} blur={2.4} far={1.2} resolution={1024} frames={1} />
      </group>
      <CutoutCapture shadowRef={shadowRef} />
    </Canvas>
  );
}

// ── 방 장면: 벽 사이 112cm 자리(양옆 벽 기둥), 서랍장은 뒷벽에 붙여 가운데, 위에 테이블 램프와 액자
const ALCOVE = 1.12;
function archShape(w, h) {
  const sh = new THREE.Shape();
  sh.moveTo(-w / 2, 0);
  sh.lineTo(w / 2, 0);
  sh.lineTo(w / 2, h - w / 2);
  sh.absarc(0, h - w / 2, w / 2, 0, Math.PI, false);
  sh.lineTo(-w / 2, 0);
  return sh;
}

function Room({ widthCm }) {
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ color: '#f1e9dc', roughness: 0.95 }), []);
  const pillar = useMemo(() => new THREE.MeshStandardMaterial({ color: '#ede3d4', roughness: 0.95 }), []);
  const floor = useMemo(() => {
    const t = checkerTexture('#9fb3c3', '#f2ebdf', 8);
    t.repeat.set(8 / 2.4, 4 / 2.4); // 30cm 타일
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.55 });
  }, []);
  const trim = useMemo(() => new THREE.MeshStandardMaterial({ color: '#f7f2ea', roughness: 0.6 }), []);
  const arch = useMemo(() => new THREE.ShapeGeometry(archShape(0.98, 1.95), 48), []);
  const archMat = useMemo(() => new THREE.MeshStandardMaterial({ color: hex('terracotta'), roughness: 0.9 }), []);
  const size = { w: widthCm, d: 45, h: 75 };
  const Drawer = MODELS.drawer;
  const colors = all({ all: 'warmwhite', d1: 'mustard', d2: 'dustyblue', d3: 'rose', handle: 'gold' });
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 1.5]} material={floor} receiveShadow>
        <planeGeometry args={[8, 4]} />
      </mesh>
      <mesh position={[0, 1.3, 0]} material={wall} receiveShadow>
        <planeGeometry args={[8, 2.6]} />
      </mesh>
      {/* 뒷벽에 칠한 아치 */}
      <mesh geometry={arch} position={[0, 0, 0.002]} material={archMat} receiveShadow />
      {/* 양옆 벽 기둥: 안쪽 면 사이가 112cm */}
      {[-1, 1].map((k) => (
        <group key={k}>
          <mesh position={[k * (ALCOVE / 2 + 1), 1.3, 0.35]} material={pillar} castShadow receiveShadow>
            <boxGeometry args={[2, 2.6, 0.7]} />
          </mesh>
          <mesh position={[k * (ALCOVE / 2 + 1), 0.045, 0.705]} material={trim} receiveShadow>
            <boxGeometry args={[2, 0.09, 0.012]} />
          </mesh>
        </group>
      ))}
      <group position={[0, 0, 0.012 + 0.225]}>
        <Drawer size={size} ctx={{ colors }} numbers={false} />
      </group>
      <group position={[widthCm / 200 - 0.2, 0.75, 0.2]}>
        <MushroomTableLamp color={hex('navy')} />
      </group>
      <group position={[-0.1, 1.38, 0.01]}>
        <WavyMirror color={hex('mustard')} w={0.44} h={0.6} />
      </group>
    </group>
  );
}

function RoomCapture() {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    camera.position.set(0, 1.05, 4.3);
    camera.lookAt(0, 0.82, 0);
    camera.updateProjectionMatrix();
    let f = 0;
    const step = () => {
      gl.render(scene, camera);
      if (++f < 24) {
        setTimeout(step, 40);
        return;
      }
      const c = document.createElement('canvas');
      c.width = 1500;
      c.height = 1200;
      c.getContext('2d').drawImage(gl.domElement, 0, 0, c.width, c.height);
      // 벽 안쪽 모서리가 이미지에서 어디인지 (비교 화면 표시용)
      const proj = (x, y, z) => {
        const p = new THREE.Vector3(x, y, z).project(camera);
        return [(p.x + 1) / 2, (1 - p.y) / 2];
      };
      out({ name, w: c.width, h: c.height, wallL: proj(-ALCOVE / 2, 0.75, 0.24)[0], wallR: proj(ALCOVE / 2, 0.75, 0.24)[0], data: c.toDataURL('image/webp', 0.88) });
    };
    const t = setTimeout(() => {
      try { step(); } catch (e) { out({ error: e.message }); }
    }, 300);
    return () => clearTimeout(t);
  }, [gl, scene, camera]);
  return null;
}

function RoomShot() {
  return (
    <Canvas shadows dpr={2} camera={{ fov: 30, near: 0.05, far: 60 }} gl={{ antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.0 }}>
      <color attach="background" args={['#ebe3d7']} />
      <Lights />
      <Room widthCm={shot.room} />
      <RoomCapture />
    </Canvas>
  );
}


// ── 방 둘러보기: 서랍장 코너(테라코타 아치) · 거실(네이비 소파, 체커 러그) · 다이닝(하늘색 아치) 이 한 벽을 따라 이어진 방
const ROOM_W = 7.4, ROOM_D = 5.5, ROOM_H = 2.8;
const TOUR_VIEWS = [
  { pos: [0, 1.55, 7.4], look: [0, 0.95, 0.8], fov: 46 },
  { pos: [0.55, 1.2, 3.9], look: [0.1, 0.75, 0.6], fov: 44 },
  { pos: [-1.0, 1.3, 3.0], look: [-2.45, 0.95, 0.3], fov: 44 },
  { pos: [1.0, 1.35, 3.6], look: [2.5, 0.8, 1.0], fov: 44 },
];
// 화면 위에 표시할 가구 자리 (방 좌표)
const ANCHORS = [
  ['sideboard', [-2.45, 0.55, 0.47]],
  ['tablelamp', [-2.0, 1.05, 0.2]],
  ['floorlamp', [-1.35, 1.45, 0.45]],
  ['sofa', [0.25, 0.62, 0.65]],
  ['coffeetable', [0.25, 0.4, 1.85]],
  ['table', [2.5, 0.76, 1.4]],
  ['armchair', [2.5, 0.62, 2.1]],
];

function TourRoom() {
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ color: '#f3ece0', roughness: 0.95 }), []);
  const floor = useMemo(() => {
    const t = plankTexture();
    t.repeat.set(ROOM_W / 2.2, ROOM_D / 2.2);
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 });
  }, []);
  const trim = useMemo(() => new THREE.MeshStandardMaterial({ color: '#faf6f0', roughness: 0.6 }), []);
  const archA = useMemo(() => new THREE.ShapeGeometry(archShape(1.55, 2.25), 48), []);
  const archB = useMemo(() => new THREE.ShapeGeometry(archShape(1.7, 2.1), 48), []);
  const terracotta = useMemo(() => new THREE.MeshStandardMaterial({ color: hex('terracotta'), roughness: 0.9 }), []);
  const sky = useMemo(() => new THREE.MeshStandardMaterial({ color: '#aebfcc', roughness: 0.9 }), []);
  return (
    <group>
      {/* 바닥 · 벽 · 걸레받이 */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, ROOM_D / 2]} material={floor} receiveShadow>
        <planeGeometry args={[ROOM_W, ROOM_D]} />
      </mesh>
      <mesh position={[0, ROOM_H / 2, 0]} material={wall} receiveShadow>
        <planeGeometry args={[ROOM_W, ROOM_H]} />
      </mesh>
      {[-1, 1].map((k) => (
        <mesh key={k} position={[(k * ROOM_W) / 2, ROOM_H / 2, ROOM_D / 2]} rotation-y={-k * Math.PI / 2} material={wall} receiveShadow>
          <planeGeometry args={[ROOM_D, ROOM_H]} />
        </mesh>
      ))}
      <mesh position={[0, 0.05, 0.006]} material={trim}>
        <boxGeometry args={[ROOM_W, 0.1, 0.012]} />
      </mesh>
      <mesh rotation-x={Math.PI / 2} position={[0, ROOM_H, ROOM_D / 2]}>
        <planeGeometry args={[ROOM_W, ROOM_D]} />
        <meshBasicMaterial color="#efe7db" />
      </mesh>

      {/* 서랍장 코너: 테라코타 아치 + 물결 거울 + 버섯 테이블 램프 */}
      <mesh geometry={archA} position={[-2.45, 0, 0.004]} material={terracotta} receiveShadow />
      <group position={[-2.45, 0, 0.012 + 0.225]}>
        <MODELS.drawer size={{ w: 125, d: 45, h: 75 }} ctx={{ colors: SHOTS['cut-sideboard'].colors }} numbers={false} />
      </group>
      <group position={[-2.0, 0.75, 0.2]}>
        <MushroomTableLamp color={hex('rose')} />
      </group>
      <group position={[-2.6, 1.5, 0.012]}>
        <WavyMirror color={hex('mustard')} w={0.5} h={0.7} />
      </group>

      {/* 거실: 네이비 소파, 그림 두 점, 버섯 플로어 램프, 체커 러그 위 받침 테이블, 선인장 */}
      <group position={[-1.35, 0, 0.45]}>
        <MushroomFloorLamp color={hex('mustard')} />
      </group>
      <group position={[0.25, 0, 0.48]}>
        <MODELS.sofa size={{ w: 210, d: 92, h: 80 }} ctx={{ colors: SHOTS['cut-sofa'].colors }} numbers={false} />
      </group>
      <group position={[-0.25, 1.62, 0.02]}>
        <Frame w={0.62} h={0.82} variant={0} />
      </group>
      <group position={[0.75, 1.55, 0.02]}>
        <Frame w={0.5} h={0.66} variant={1} color="#c9a57a" />
      </group>
      <group position={[0.25, 0, 1.9]}>
        <CheckerRug rx={1.35} rz={0.95} />
        <PedestalTable color={hex('warmwhite')} />
      </group>
      <group position={[1.62, 0, 0.42]}>
        <CactusPot pot={hex('terracotta')} />
      </group>

      {/* 다이닝: 하늘색 아치, 하늘색 상판 식탁, 테라코타 암체어 두 개, 버섯 펜던트 */}
      <mesh geometry={archB} position={[2.6, 0, 0.004]} material={sky} receiveShadow />
      <group position={[2.6, 1.75, 0.02]}>
        <Frame w={0.46} h={0.6} variant={2} color="#faf6f0" />
      </group>
      <group position={[2.5, 0, 1.4]}>
        <MODELS.table size={{ w: 120, d: 80, h: 74 }} ctx={{ colors: SHOTS['cut-table'].colors }} numbers={false} />
      </group>
      <group position={[2.5, 0, 0.72]}>
        <MODELS.chair size={{ w: 62, d: 55, h: 80 }} ctx={{ colors: SHOTS['cut-armchair'].colors }} numbers={false} />
      </group>
      <group position={[2.5, 0, 2.1]} rotation-y={Math.PI}>
        <MODELS.chair size={{ w: 62, d: 55, h: 80 }} ctx={{ colors: SHOTS['cut-armchair'].colors }} numbers={false} />
      </group>
      <group position={[2.5, 1.72, 1.4]}>
        <MushroomPendant color={hex('terracotta')} drop={ROOM_H - 1.72} />
      </group>
      <group position={[3.4, 0, 0.35]}>
        <CactusPot pot={hex('mustard')} scale={1.25} />
      </group>
    </group>
  );
}

function TourCapture() {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    const v = TOUR_VIEWS[shot.tour];
    camera.fov = v.fov;
    camera.position.set(...v.pos);
    camera.lookAt(...v.look);
    camera.updateProjectionMatrix();
    let f = 0;
    const step = () => {
      gl.render(scene, camera);
      if (++f < 30) {
        setTimeout(step, 40);
        return;
      }
      const c = document.createElement('canvas');
      c.width = 1920;
      c.height = 1200;
      c.getContext('2d').drawImage(gl.domElement, 0, 0, c.width, c.height);
      // 이 시점에서 보이는 가구 자리 (이미지 폭 · 높이 대비 0~1)
      const spots = [];
      for (const [id, p] of ANCHORS) {
        const q = new THREE.Vector3(...p).project(camera);
        const x = (q.x + 1) / 2, y = (1 - q.y) / 2;
        if (q.z < 1 && x > 0.05 && x < 0.95 && y > 0.06 && y < 0.94) spots.push({ id, x: Math.round(x * 1000) / 1000, y: Math.round(y * 1000) / 1000 });
      }
      out({ name, w: c.width, h: c.height, spots, data: c.toDataURL('image/webp', 0.86) });
    };
    const t = setTimeout(() => {
      try { step(); } catch (e) { out({ error: e.message }); }
    }, 400);
    return () => clearTimeout(t);
  }, [gl, scene, camera]);
  return null;
}

function TourShot() {
  return (
    <Canvas shadows dpr={2} camera={{ fov: 44, near: 0.05, far: 60 }} gl={{ antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.0 }}>
      <color attach="background" args={['#f3ece0']} />
      <hemisphereLight intensity={0.65} color="#ffffff" groundColor="#d8c6ad" />
      <directionalLight position={[-3, 5.5, 6]} intensity={1.5} castShadow shadow-mapSize={[4096, 4096]} shadow-bias={-0.0003}>
        <orthographicCamera attach="shadow-camera" args={[-6, 6, 6, -6, 0.1, 20]} />
      </directionalLight>
      <directionalLight position={[4, 3, 4]} intensity={0.35} />
      {/* 왼쪽 벽이 어둡지 않게 오른쪽에서 채워 주는 빛, 천장 쪽 은은한 빛 */}
      <directionalLight position={[6, 2.5, 2.5]} intensity={0.7} />
      <pointLight position={[0, 2.5, 2.5]} intensity={1.2} distance={9} color="#fff4e6" />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.2} position={[0, 4, 5]} scale={[10, 3, 1]} />
        <Lightformer form="rect" intensity={1.0} position={[-5, 1.5, 2]} rotation-y={Math.PI / 2} scale={[6, 2, 1]} />
      </Environment>
      <TourRoom />
      <TourCapture />
    </Canvas>
  );
}

createRoot(document.getElementById('stage')).render(!shot ? <p>unknown shot</p> : shot.tour !== undefined ? <TourShot /> : shot.room ? <RoomShot /> : <Cutout />);
