// 히어로 · 소개 구역에 쓰는 3D 누끼와 비교 장면을 만들어 public/photos 에 저장하고,
// 누끼의 실제 크기 정보는 src/data/cutouts.json 에 적어요.
// 사용법: 개발 서버(npm run dev)를 켠 상태에서  node scripts/render-scene.mjs [http://localhost:5173] [shot 이름...]
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const BASE = args[0]?.startsWith('http') ? args.shift() : 'http://localhost:5173';
const ALL = ['cut-sideboard', 'cut-sofa', 'cut-sofa-parts', 'cut-armchair', 'cut-table', 'cut-floorlamp', 'cut-tablelamp', 'cut-coffeetable', 'room-90', 'room-112'];
const shots = args.length ? args : ALL;
const CHROME = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find((p) => p && existsSync(p));
if (!CHROME) throw new Error('크롬을 찾지 못했어요. CHROME 환경변수로 경로를 알려 주세요.');

const META = 'src/data/cutouts.json';
const meta = existsSync(META) ? JSON.parse(readFileSync(META, 'utf8')) : {};
for (const shot of shots) {
  const html = execFileSync(
    CHROME,
    ['--headless=new', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--window-size=1200,900', '--virtual-time-budget=60000', '--dump-dom', `${BASE}/tools/render-scene.html?shot=${shot}`],
    { encoding: 'utf8', maxBuffer: 128 * 1024 * 1024 },
  );
  const m = html.match(/<pre id="out">([\s\S]*?)<\/pre>/);
  const res = m && m[1] ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&')) : null;
  if (!res || res.error) throw new Error(`${shot}: 렌더 실패 ${res?.error || ''}`);
  const b64 = res.data.split(',')[1];
  writeFileSync(`public/photos/${shot}.webp`, Buffer.from(b64, 'base64'));
  delete res.data;
  delete res.name;
  for (const k of Object.keys(res)) if (typeof res[k] === 'number') res[k] = Math.round(res[k] * 1000) / 1000;
  meta[shot] = res;
  console.log(`✓ ${shot}.webp`, JSON.stringify(res));
}
writeFileSync(META, JSON.stringify(meta, null, 2) + '\n');
