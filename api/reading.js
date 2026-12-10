// Vercel Serverless Function — 유료 심층 리포트 본문
//  · 브라우저는 결제만 하고, 유료 본문은 이 함수가 결제 검증을 통과한 요청에만 돌려준다.
//  · 검증: 포트원 V2 GET /payments/{paymentId} → status=PAID, 금액=990, 통화=KRW
//  · paymentId 에 입력 서명이 묶여 있어, 한 건의 결제로 다른 사주를 열 수 없다.
import { computeChart } from '../src/engine.js';
import { buildReading } from '../src/reading.js';
import { renderPaid } from '../src/paid-view.js';
import {
  setCors, json, readBody, validBirth, validAnswers, bindHash, verifyPortOne,
  PRICE, ORDER_NAME,
} from './_lib.js';

export default async function handler(req, res) {
  setCors(req, res);
  if (req.method === 'OPTIONS') { res.statusCode = 204; return res.end(); }
  if (req.method !== 'POST') return json(res, 405, { ok: false, code: 'method', message: 'POST로 요청해 주세요' });

  const body = await readBody(req);
  if (!body) return json(res, 413, { ok: false, code: 'too_large', message: '요청이 너무 큽니다' });

  const birth = body.birth;
  const answers = body.answers || {};
  const err = validBirth(birth);
  if (err) return json(res, 400, { ok: false, code: 'birth', message: err });
  if (!validAnswers(answers)) return json(res, 400, { ok: false, code: 'answers', message: '세 가지 선택을 모두 골라 주세요' });

  const chart = computeChart({
    calendar: birth.calendar === 'lunar' ? 'lunar' : 'solar',
    y: +birth.y, m: +birth.m, d: +birth.d,
    leap: !!birth.leap,
    hour: birth.hour === null || birth.hour === undefined ? null : +birth.hour,
    minute: 0,
    gender: birth.gender,
    jaMode: birth.jaMode === 'jo' ? 'jo' : 'ya',
  });
  if (chart.error) return json(res, 400, { ok: false, code: 'chart', message: chart.error });

  const build = () => {
    const reading = buildReading(chart, { answers });
    return renderPaid(reading);
  };

  /* ── 미리보기: PG 심사·화면 확인용. ALLOW_PREVIEW=true 일 때만 ── */
  if (body.preview === true) {
    if (process.env.ALLOW_PREVIEW !== 'true') {
      return json(res, 403, { ok: false, code: 'preview_off', message: '미리보기가 꺼져 있습니다' });
    }
    return json(res, 200, { ok: true, mode: 'preview', price: PRICE, html: build() });
  }

  /* ── 결제 검증 ── */
  const paymentId = typeof body.paymentId === 'string' ? body.paymentId.trim() : '';
  if (!paymentId) {
    return json(res, 402, { ok: false, code: 'payment_required', message: '결제가 확인되지 않았습니다' });
  }
  const parts = paymentId.split('-');
  if (parts[0] !== 'saju27' || parts[1] !== bindHash(birth, answers)) {
    return json(res, 403, { ok: false, code: 'binding', message: '이 결제는 지금 사주와 맞지 않습니다' });
  }

  const verified = await verifyPortOne(paymentId);
  if (!verified.ok) {
    const status = verified.code === 'not_configured' ? 503
      : verified.code === 'not_paid' || verified.code === 'amount' || verified.code === 'currency' || verified.code === 'not_found' ? 402
        : 502;
    return json(res, status, { ok: false, code: verified.code, message: verified.message });
  }

  return json(res, 200, {
    ok: true,
    mode: 'paid',
    paymentId,
    price: PRICE,
    orderName: ORDER_NAME,
    paidAt: verified.payment.paidAt || null,
    html: build(),
  });
}
