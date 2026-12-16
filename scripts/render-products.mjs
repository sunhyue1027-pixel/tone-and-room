// 제품 사진 4장을 같은 각도·조명·톤으로 다시 만들어 public/photos/product-*.webp 에 저장합니다.
// 사용법: 개발 서버(npm run dev)를 켠 상태에서  node scripts/render-products.mjs [http://localhost:5173]
// 크롬(헤드리스)으로 tools/render-products.html 을 열어 결과 data URL을 받아 저장해요.
import { execFileSync } from 'node:child_process';
import { existsSync, writeFileSync } from 'node:fs';

const BASE = process.argv[2] || 'http://localhost:5173';
const CHROME = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find((p) => p && existsSync(p));
if (!CHROME) throw new Error('크롬을 찾지 못했어요. CHROME 환경변수로 경로를 알려 주세요.');

for (const id of ['chair', 'sofa', 'drawer', 'table']) {
  const html = execFileSync(
    CHROME,
    ['--headless=new', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--window-size=1200,900', '--virtual-time-budget=40000', '--dump-dom', `${BASE}/tools/render-products.html?id=${id}`],
    { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
  );
  const m = html.match(/data:image\/webp;base64,([A-Za-z0-9+/=]+)/);
  if (!m) throw new Error(`${id}: 렌더 결과가 없어요`);
  writeFileSync(`public/photos/product-${id}.webp`, Buffer.from(m[1], 'base64'));
  console.log(`✓ product-${id}.webp`);
}
