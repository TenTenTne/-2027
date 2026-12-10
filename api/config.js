// Vercel Serverless Function — 결제 전 상태(준비중인지)와 공개 가능한 키만 내려준다
//  · PORTONE_API_SECRET 같은 비밀값은 절대 내보내지 않는다.
import { setCors, json, PRICE, ORDER_NAME } from './_lib.js';

export default function handler(req, res) {
  setCors(req, res);
  if (req.method === 'OPTIONS') { res.statusCode = 204; return res.end(); }
  if (req.method !== 'GET') return json(res, 405, { ok: false, code: 'method', message: 'GET으로 요청해 주세요' });

  const storeId = process.env.PORTONE_STORE_ID || '';
  const channelKey = process.env.PORTONE_CHANNEL_KEY || '';
  const secret = process.env.PORTONE_API_SECRET || '';
  const ready = !!(storeId && channelKey && secret);

  return json(res, 200, {
    ok: true,
    ready,
    storeId: ready ? storeId : '',
    channelKey: ready ? channelKey : '',
    price: PRICE,
    orderName: ORDER_NAME,
    // PG 심사 전 화면 확인용 — ALLOW_PREVIEW=true 일 때만 클라이언트가 미리보기 버튼을 보여 준다
    previewAllowed: process.env.ALLOW_PREVIEW === 'true',
  });
}
