// 3D 미리보기 무대: 조명·그림자·회전 조작. 배경은 투명이라 가구와 바닥 그림자만 보여요. 컨피규레이터(가구 상세)에서만 불러옵니다.
import { useEffect, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Html, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { MODELS } from './models.jsx';
import { getProduct, maxDims } from '../../data/products.js';

function Dims({ size }) {
  const W = size.w / 100, D = size.d / 100, H = size.h / 100;
  return (
    <>
      <Html position={[0, 0.005, D / 2 + 0.24]} center className="dim-tag" zIndexRange={[5, 0]}>가로 {size.w}cm</Html>
      <Html position={[0, H + 0.12, -D / 2]} center className="dim-tag" zIndexRange={[5, 0]}>높이 {size.h}cm</Html>
      <Html position={[W / 2 + 0.26, 0.005, 0]} center className="dim-tag" zIndexRange={[5, 0]}>깊이 {size.d}cm</Html>
    </>
  );
}

// 가구 크기가 바뀌면 카메라 거리를 맞춰 화면에 꽉 차게 (보는 방향은 그대로)
// 화면이 좁으면(모바일 세로) 좌우의 치수 글자까지 들어오도록 가로 폭 기준으로도 거리를 재서 더 먼 쪽을 써요
function Fit({ size, controls }) {
  const { camera, invalidate, size: view } = useThree();
  const aspect = view.width / Math.max(view.height, 1);
  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    const W = size.w / 100, H = size.h / 100, D = size.d / 100;
    const halfFrame = (W + D * 0.35 + 0.95) / 2; // 가구 폭 + 비스듬한 깊이 + 좌우 치수 글자 여유
    const tanH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * aspect;
    const dist = Math.max(Math.max(W, H * 1.3) * 1.25 + 0.85, halfFrame / tanH);
    const target = new THREE.Vector3(0, H * 0.45, 0);
    const dir = camera.position.clone().sub(c.target).normalize();
    c.target.copy(target);
    camera.position.copy(target).add(dir.multiplyScalar(dist));
    c.update();
    c.saveState(); // "처음 각도로"도 이 크기에 맞춤
    invalidate();
  }, [size.w, size.h, size.d, aspect, camera, controls, invalidate]);
  return null;
}

export default function Stage3D({ productId, size, colors, active, onPart, wall, showDims = true, resetKey = 0 }) {
  const product = getProduct(productId);
  const Model = MODELS[productId];
  const max = maxDims(product);
  const span = Math.max(max.w, max.h) / 100;
  const dist = span * 1.55 + 1.0;
  // 살짝 위에서 내려다보는 각도 (식탁 상판·서랍장 윗면이 보이도록)
  const camPos = [dist * 0.5, (max.h / 100) * 0.42 + dist * 0.45, dist * 0.95];
  const target = [0, (max.h / 100) * 0.42, 0];
  const controls = useRef(null);

  // "정면으로" 버튼
  useEffect(() => {
    if (resetKey && controls.current) controls.current.reset();
  }, [resetKey]);

  useEffect(() => () => (document.body.style.cursor = ''), []);

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      frameloop="demand"
      camera={{ position: camPos, fov: 34, near: 0.05, far: 50 }}
      gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
      onPointerMissed={() => (document.body.style.cursor = '')}
    >
      <hemisphereLight intensity={0.55} color="#ffffff" groundColor="#b9a58f" />
      <directionalLight position={[2.5, 4.5, 3.2]} intensity={1.7} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004}>
        <orthographicCamera attach="shadow-camera" args={[-3, 3, 3, -3, 0.1, 15]} />
      </directionalLight>
      <directionalLight position={[-3, 2.2, -1.5]} intensity={0.45} />
      {/* 이미지 파일 없이 만든 스튜디오 조명 반사 */}
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.2} position={[0, 4, 2]} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={1.2} position={[-4, 1.5, 1]} rotation-y={Math.PI / 2} scale={[5, 2, 1]} />
        <Lightformer form="rect" intensity={0.8} position={[4, 1.5, -1]} rotation-y={-Math.PI / 2} scale={[5, 2, 1]} />
      </Environment>

      <Model size={size} ctx={{ colors, active, onPart }} />
      {showDims && <Dims size={size} />}

      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[30, 30]} />
        {/* 바닥은 보이지 않고 가구 그림자만 받아요 */}
        <shadowMaterial transparent opacity={0.13} />
      </mesh>
      <ContactShadows position={[0, 0.002, 0]} opacity={0.5} scale={span * 3 + 2} blur={2.4} far={1.5} resolution={512} frames={1} key={`${size.w}-${size.d}-${size.h}`} />

      <Fit size={size} controls={controls} />
      <OrbitControls
        ref={controls}
        makeDefault
        target={target}
        enablePan={false}
        minPolarAngle={0.2}
        maxPolarAngle={1.45}
        minDistance={dist * 0.45}
        maxDistance={dist * 1.6}
        enableDamping
      />
    </Canvas>
  );
}
