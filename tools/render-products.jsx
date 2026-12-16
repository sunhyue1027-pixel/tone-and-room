// 제품 사진 렌더러 (개발용)
// 4개 제품을 같은 카메라 각도·같은 조명·같은 톤(크림 + 내추럴 오크)으로 렌더링해서
// 같은 크기(1200×900)·같은 바닥선의 투명 배경 webp로 만들어요.
// 결과는 #out 에 data URL로 찍히고, scripts/render-products.mjs 가 받아서 public/photos 에 저장합니다.
import { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { MODELS } from '../src/components/three/models.jsx';
import { getProduct, baseSize } from '../src/data/products.js';
import { partsFor } from '../src/lib/parts.js';

// 사진용 통일 컬러: 천·도장은 크림 계열, 원목은 내추럴 오크
const LOOK = {
  chair: { back: 'boucle-ivory', seat: 'boucle-ivory', legs: 'oak' },
  sofa: { frame: 'boucle-oat', cushion: 'boucle-oat', arm: 'boucle-oat', legs: 'oak' },
  drawer: { body: 'warmwhite', drawer: 'warmwhite', handle: 'oak' },
  table: { top: 'warmwhite', legs: 'oak' },
};

// 모든 제품이 같은 방향에서 보이도록: 정면에서 오른쪽으로 32°, 위에서 16° 내려다보기
const AZIMUTH = THREE.MathUtils.degToRad(32);
const ELEVATION = THREE.MathUtils.degToRad(16);

const OUT_W = 1200, OUT_H = 900;
const MAX_W = 0.84, MAX_H = 0.8, FLOOR_Y = 0.92; // 결과 사진에서 가구가 차지할 최대 폭·높이, 바닥선 위치

const id = new URLSearchParams(location.search).get('id') || 'chair';
const product = getProduct(id);
const size = baseSize(product);
const colors = {};
for (const p of partsFor(id, size)) colors[p.id] = LOOK[id][p.drawer ? 'drawer' : p.id];
const Model = MODELS[id];

function Camera() {
  const { camera } = useThree();
  useEffect(() => {
    const W = size.w / 100, D = size.d / 100, H = size.h / 100;
    const target = new THREE.Vector3(0, H * 0.45, 0);
    const r = Math.hypot(W, D, H) * 2.2;
    camera.position.set(
      target.x + r * Math.cos(ELEVATION) * Math.sin(AZIMUTH),
      target.y + r * Math.sin(ELEVATION),
      target.z + r * Math.cos(ELEVATION) * Math.cos(AZIMUTH),
    );
    camera.lookAt(target);
    camera.updateProjectionMatrix();
  }, [camera]);
  return null;
}

// 렌더된 화면에서 가구(+그림자)만 잘라 같은 틀에 바닥선을 맞춰 놓고 webp로
function Capture() {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    let frames = 0;
    let raf;
    const tick = () => {
      gl.render(scene, camera);
      if (++frames < 30) {
        raf = setTimeout(tick, 50);
        return;
      }
      const src = gl.domElement;
      const tmp = document.createElement('canvas');
      tmp.width = src.width;
      tmp.height = src.height;
      const tctx = tmp.getContext('2d');
      tctx.drawImage(src, 0, 0);
      const { data } = tctx.getImageData(0, 0, tmp.width, tmp.height);
      let x0 = tmp.width, y0 = tmp.height, x1 = 0, y1 = 0;
      for (let y = 0; y < tmp.height; y++)
        for (let x = 0; x < tmp.width; x++)
          if (data[(y * tmp.width + x) * 4 + 3] > 10) {
            if (x < x0) x0 = x;
            if (x > x1) x1 = x;
            if (y < y0) y0 = y;
            if (y > y1) y1 = y;
          }
      const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
      const k = Math.min((OUT_W * MAX_W) / bw, (OUT_H * MAX_H) / bh);
      const out = document.createElement('canvas');
      out.width = OUT_W;
      out.height = OUT_H;
      const octx = out.getContext('2d');
      octx.imageSmoothingQuality = 'high';
      const dw = bw * k, dh = bh * k;
      octx.drawImage(tmp, x0, y0, bw, bh, (OUT_W - dw) / 2, OUT_H * FLOOR_Y - dh, dw, dh);
      document.getElementById('out').textContent = out.toDataURL('image/webp', 0.9);
    };
    raf = setTimeout(() => { try { tick(); } catch (e) { document.getElementById('out').textContent = 'ERR ' + e.message; } }, 300);
    return () => clearTimeout(raf);
  }, [gl, scene, camera]);
  return null;
}

function Scene() {
  const span = Math.max(size.w, size.d) / 100;
  return (
    <Canvas
      shadows
      dpr={2}
      camera={{ fov: 26, near: 0.05, far: 50 }}
      gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
    >
      <hemisphereLight intensity={0.7} color="#ffffff" groundColor="#d8cfc4" />
      <directionalLight position={[2.2, 5, 3.4]} intensity={1.6} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004}>
        <orthographicCamera attach="shadow-camera" args={[-3, 3, 3, -3, 0.1, 15]} />
      </directionalLight>
      <directionalLight position={[-3, 2.5, 2]} intensity={0.5} />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.4} position={[0, 4, 3]} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={1.2} position={[-4, 1.5, 1]} rotation-y={Math.PI / 2} scale={[5, 2, 1]} />
        <Lightformer form="rect" intensity={0.9} position={[4, 1.5, -1]} rotation-y={-Math.PI / 2} scale={[5, 2, 1]} />
      </Environment>
      <Model size={size} ctx={{ colors }} numbers={false} />
      <ContactShadows position={[0, 0.002, 0]} opacity={0.35} scale={span * 2.6 + 1} blur={2.8} far={1.2} resolution={1024} frames={1} />
      <Camera />
      <Capture />
    </Canvas>
  );
}

createRoot(document.getElementById('stage')).render(<Scene />);
