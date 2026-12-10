// Vercel Serverless Function 공용 설정 — CORS·응답·결제 검증
//  · 유료 본문은 이 서버에서만 조립한다. 브라우저(공개 JS)에는 유료 화면 코드가 없다.

export const PRICE = 990;
export const CURRENCY = 'KRW';
export const ORDER_NAME = '사주탐정 2027 심층 리포트';

const ALLOWED_ORIGINS = [
  'https://tententne.github.io',
  'https://saju-2027-six.vercel.app',
  'https://saju-2027-six.vercel.app/',
];

export function setCors(req, res) {
  const origin = req.headers.origin || '';
  const ok = ALLOWED_ORIGINS.includes(origin) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
  res.setHeader('Access-Control-Allow-Origin', ok ? origin : ALLOWED_ORIGINS[1]);
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Max-Age', '86400');
}

export function json(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

export async function readBody(req, limit = 8192) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    try { return JSON.parse(req.body); } catch (e) { return {}; }
  }
  return await new Promise(resolve => {
    let size = 0;
    const chunks = [];
    req.on('data', c => {
      size += c.length;
      if (size > limit) { req.destroy(); resolve(null); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); }
      catch (e) { resolve({}); }
    });
    req.on('error', () => resolve({}));
  });
}

/** 생년월일·답변 서명 — 클라이언트와 같은 식으로 계산해 결제 재사용을 막는다 */
export function sigOf(birth, answers = {}) {
  if (!birth) return '';
  const hour = birth.hour === null || birth.hour === undefined ? 'x' : birth.hour;
  return [
    birth.calendar, birth.y, birth.m, birth.d, birth.leap ? 1 : 0,
    hour, birth.gender, birth.jaMode || 'ya',
    answers.contact || '', answers.stress || '', answers.decide || '',
  ].join('|');
}

export function bindHash(birth, answers) {
  const s = sigOf(birth, answers);
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return h.toString(16);
}

export function validBirth(b) {
  if (!b || typeof b !== 'object') return '생년월일이 없습니다';
  const y = +b.y, m = +b.m, d = +b.d;
  if (!(y >= 1900 && y <= 2026)) return '출생 연도를 확인해 주세요';
  if (!(m >= 1 && m <= 12)) return '출생 월을 확인해 주세요';
  if (!(d >= 1 && d <= 31)) return '출생 일을 확인해 주세요';
  if (b.hour !== null && b.hour !== undefined && !(+b.hour >= 0 && +b.hour <= 23)) return '태어난 시각을 확인해 주세요';
  if (b.gender !== 'm' && b.gender !== 'f') return '성별을 확인해 주세요';
  if (b.calendar && b.calendar !== 'solar' && b.calendar !== 'lunar') return '달력 구분을 확인해 주세요';
  return null;
}

export const ANSWERS = {
  contact: ['push', 'hold', 'fold'],
  stress: ['solve', 'alone', 'stall'],
  decide: ['safe', 'data', 'gut'],
};

export function validAnswers(a = {}) {
  return Object.keys(ANSWERS).every(k => ANSWERS[k].includes(a[k]));
}

/** 포트원 V2 결제 단건 조회 — PAID·금액·통화·상점 확인 */
export async function verifyPortOne(paymentId) {
  const secret = process.env.PORTONE_API_SECRET || '';
  const storeId = process.env.PORTONE_STORE_ID || '';
  if (!secret) {
    return { ok: false, code: 'not_configured', message: '결제 연동이 아직 설정되지 않았습니다' };
  }
  let res;
  try {
    res = await fetch(`https://api.portone.io/payments/${encodeURIComponent(paymentId)}`, {
      headers: { Authorization: `PortOne ${secret}` },
    });
  } catch (e) {
    return { ok: false, code: 'network', message: '결제 서버에 연결하지 못했습니다 — 잠시 뒤 다시 시도해 주세요' };
  }
  if (res.status === 404) return { ok: false, code: 'not_found', message: '결제 기록을 찾지 못했습니다' };
  if (!res.ok) return { ok: false, code: 'lookup', message: '결제를 확인하지 못했습니다', status: res.status };
  let p;
  try { p = await res.json(); } catch (e) { return { ok: false, code: 'lookup', message: '결제 응답을 읽지 못했습니다' }; }

  if (p.status !== 'PAID') return { ok: false, code: 'not_paid', message: '결제가 완료되지 않았습니다', status: p.status };
  const total = p.amount ? (p.amount.total ?? p.amount.paid) : null;
  if (Number(total) !== PRICE) return { ok: false, code: 'amount', message: '결제 금액이 상품 금액과 다릅니다', amount: total };
  if (p.currency && p.currency !== CURRENCY) return { ok: false, code: 'currency', message: '결제 통화가 다릅니다', currency: p.currency };
  if (storeId && p.storeId && p.storeId !== storeId) return { ok: false, code: 'store', message: '다른 상점의 결제입니다' };
  return { ok: true, payment: p };
}
