import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { confirmPayment } from './server/confirm.js';

// 개발 서버에서도 /api/confirm(결제 승인)이 동작하도록 붙이는 미들웨어.
// 배포(Vercel)에서는 api/confirm.js 서버 함수가 같은 일을 합니다.
function devApi(env) {
  return {
    name: 'tone-and-room-dev-api',
    configureServer(server) {
      server.middlewares.use('/api/confirm', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end(JSON.stringify({ message: 'Method Not Allowed' }));
          return;
        }
        let raw = '';
        req.on('data', (chunk) => (raw += chunk));
        req.on('end', async () => {
          let result;
          try {
            result = await confirmPayment(JSON.parse(raw || '{}'), env.TOSS_SECRET_KEY);
          } catch (e) {
            result = { status: 500, data: { code: 'SERVER_ERROR', message: e.message } };
          }
          res.statusCode = result.status;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify(result.data));
        });
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    // GitHub Pages 주소는 https://<아이디>.github.io/tone-and-room/ 이라 배포 빌드에서만 앞에 /tone-and-room/ 을 붙입니다
    base: env.BASE_PATH || '/',
    plugins: [react(), devApi(env)],
    // 3D 미리보기 조각(three.js)은 원래 900KB 정도라 경고 기준을 그만큼 올려 둡니다. 상품 페이지에서만 따로 불러와요.
    build: { chunkSizeWarningLimit: 1000 },
  };
});
