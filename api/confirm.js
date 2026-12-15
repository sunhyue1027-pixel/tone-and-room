// Vercel 서버 함수: POST /api/confirm
import { confirmPayment } from '../server/confirm.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ message: 'Method Not Allowed' });
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const result = await confirmPayment(body, process.env.TOSS_SECRET_KEY);
    return res.status(result.status).json(result.data);
  } catch (e) {
    return res.status(500).json({ code: 'SERVER_ERROR', message: e.message });
  }
}
