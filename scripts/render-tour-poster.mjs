// 방 둘러보기 3D 가 뜨기 전에 보여 줄 사진(public/photos/tour-front.webp)을 실제 3D 방에서 그대로 찍어요.
// 3D 와 같은 정면 구도 · 같은 크기 맞춤이라, 사진에서 3D 로 바뀌어도 방이 튀지 않아요. 배경은 투명.
// 사용법: npm run build && npx vite preview --port 4179  을 켠 상태에서
//         node scripts/render-tour-poster.mjs [http://localhost:4179]
// 방 구성(src/components/three/Room3D.jsx)을 바꾸면 다시 찍어 주세요.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const BASE = process.argv[2] || 'http://localhost:4179';
const OUT = 'public/photos/tour-front.webp';
// 데스크톱 기준 화면 (헤더 101px 아래 1600×1000)
const W = 1600, H = 1101, PORT = 9334;

const CHROME = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find((p) => p && existsSync(p));
if (!CHROME) throw new Error('크롬을 찾지 못했어요. CHROME 환경변수로 경로를 알려 주세요.');

const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'poster-'))}`, '--use-angle=swiftshader', '--enable-unsafe-swiftshader', `--window-size=${W},${H}`, 'about:blank']);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

try {
  let ws;
  for (let i = 0; i < 40 && !ws; i++) {
    try {
      const page = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === 'page');
      if (page) ws = new WebSocket(page.webSocketDebuggerUrl);
    } catch { /* 아직 안 뜸 */ }
    if (!ws) await sleep(250);
  }
  await new Promise((r) => ws.addEventListener('open', r));
  let id = 0;
  const pending = new Map();
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  });
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.result?.value;

  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  // 첫 방문 인트로는 건너뛰어요
  await send('Page.addScriptToEvaluateOnNewDocument', { source: "sessionStorage.setItem('tone-and-room:intro-seen', '1')" });
  await send('Page.navigate', { url: `${BASE}/?poster` });
  await sleep(4000);

  // 구역을 헤더 바로 아래에 맞추고 3D 가 뜰 때까지 기다려요
  await evaluate("window.scrollTo({ top: document.querySelector('.tour').getBoundingClientRect().top + scrollY - 101, behavior: 'instant' })");
  let ok = false;
  for (let i = 0; i < 60 && !(ok = await evaluate("!!document.querySelector('.r3-canvas.on')")); i++) await sleep(500);
  if (!ok) throw new Error('3D 방이 뜨지 않았어요');
  await sleep(2500);

  // 3D 캔버스 그림을 그대로 꺼내요 (배경은 투명, + 표시는 캔버스 밖 요소라 안 담겨요)
  const out = await evaluate(`(() => {
    const c = document.querySelector('.r3-canvas canvas');
    return { w: c.width, h: c.height, data: c.toDataURL('image/webp', 0.86) };
  })()`);
  const rect = { width: out.w, height: out.h };
  const webp = out.data;
  writeFileSync(OUT, Buffer.from(webp.split(',')[1], 'base64'));
  console.log(`저장: ${OUT} (${Math.round(rect.width)}×${Math.round(rect.height)})`);
  ws.close();
} finally {
  chrome.kill();
}
