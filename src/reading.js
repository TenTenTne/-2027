// ───────────────────────────────────────────────────────────────
//  해석 조립 — 계산 결과(chart)를 문장 구조로 바꾼다
// ───────────────────────────────────────────────────────────────
import { sewoonMonths, STEMS, BRANCHES, ELEMENTS_KO, UNSUNG } from './engine.js';
import {
  ILGAN, SIPSEONG, UNSUNG_TXT, ELEM_PRESC, GONGMANG_POS, REL_TXT,
  SEWOON_YEAR, REL_2027, WEATHER, MONTH_TIP, ELEM_STYLE, josa, MONTH_BRANCH,
} from './content.js';
import { NAYIN_TXT } from './nayin.js';

const R_YUKHAP = { 0: 1, 1: 0, 2: 11, 11: 2, 3: 10, 10: 3, 4: 9, 9: 4, 5: 8, 8: 5, 6: 7, 7: 6 };
const R_CHUNG = { 0: 6, 6: 0, 1: 7, 7: 1, 2: 8, 8: 2, 3: 9, 9: 3, 4: 10, 10: 4, 5: 11, 11: 5 };
const R_PA = { 0: 9, 9: 0, 1: 4, 4: 1, 2: 11, 11: 2, 3: 6, 6: 3, 5: 8, 8: 5, 7: 10, 10: 7 };
const R_HAE = { 0: 7, 7: 0, 1: 6, 6: 1, 2: 5, 5: 2, 3: 4, 4: 3, 8: 11, 11: 8, 9: 10, 10: 9 };
const R_SAMHAP = [[8, 0, 4], [11, 3, 7], [2, 6, 10], [5, 9, 1]];

function rels(a, b) {
  const out = [];
  if (R_YUKHAP[a] === b) out.push('육합');
  if (R_CHUNG[a] === b) out.push('충');
  if (R_PA[a] === b) out.push('파');
  if (R_HAE[a] === b) out.push('해');
  if (R_SAMHAP.some(g => g.includes(a) && g.includes(b))) out.push('삼합');
  return out;
}

const GIL = new Set(['정재', '정관', '정인', '식신']);

export function buildReading(chart) {
  const day = chart.pillars.find(p => p.key === 'day');
  const ilgan = ILGAN[chart.dayStem];
  const nIdx = Math.floor(day.idx / 2);
  const ny = NAYIN_TXT[nIdx];

  // ── 표지 요약 ────────────────────────────────
  const dayName = `${day.stemHanja}${day.branchHanja}일주`;
  const hero = {
    dayName,
    ilgan: ilgan.name,
    title: ilgan.title,
    kw: [ilgan.kw[0], ny.kw[0], chart.sewoon.sip].filter(Boolean),
    summary: ilgan.sum,
    oneLine: `${ilgan.title}의 기질 위에 ${chart.sewoon.year}년은 ‘${chart.sewoon.sip}’의 결이 얹힙니다.`,
    yearLine: `${chart.sewoon.year}년은 겉으로 ${chart.sewoon.sip}${josa(chart.sewoon.sip, 'i')} 드러나고, 속으로는 ${chart.sewoon.branchSip}${josa(chart.sewoon.branchSip, 'i')} 남는 해입니다.`,
  };

  // ── 원국표 ──────────────────────────────────
  const pillarCards = chart.pillars.map(p => ({
    key: p.key,
    label: p.label,
    hanja: p.hanja,
    role: p.role,
    stem: { hanja: p.stemHanja, ko: p.stemKo, el: p.stemEl, sip: p.stemSipseong },
    branch: { hanja: p.branchHanja, ko: p.branchKo, el: p.branchEl, sip: p.branchSipseong, unsung: UNSUNG[p.unsung], unsungHanja: p.unsungHanja },
    hidden: p.hidden,
    nayin: { h: p.nayin[0], ko: p.nayin[1], el: p.nayinEl },
    gongmang: p.isGongmang,
  }));

  const elements = [0, 1, 2, 3, 4].map(el => ({
    el, ko: ELEMENTS_KO[el], hanja: ELEM_STYLE[el].hanja,
    count: chart.count[el], weight: chart.weight[el],
    style: ELEM_STYLE[el], weak: chart.count[el] === 0,
  }));
  const totalCount = chart.count.reduce((a, b) => a + b, 0);

  // ── 비법 ① 납음오행 ──────────────────────────
  const nayin = {
    ko: ny.ko, hanja: ny.h, img: ny.img, kw: ny.kw, bullets: ny.b,
    element: day.nayinEl, elStyle: ELEM_STYLE[day.nayinEl],
    also: chart.pillars.filter(p => p.key !== 'day').map(p => ({ label: p.label, ko: p.nayin[1], h: p.nayin[0] })),
    note: '납음은 60갑자를 둘씩 묶어 붙인 이름입니다. 같은 을묘라도 태어난 해·달·시의 납음이 달라 기질의 결이 갈립니다.',
  };

  // ── 비법 ② 공망 ─────────────────────────────
  const gm = chart.gongmang;
  const hits = chart.pillars.filter(p => gm.includes(p.branch) && p.key !== 'day');
  const gmPositions = hits.map(p => ({ key: p.key, ...GONGMANG_POS[p.key] }));
  if (!gmPositions.length) gmPositions.push({ key: 'none', ...GONGMANG_POS.none });
  const gongmang = {
    branches: gm.map(b => BRANCHES[b]),
    branchesKo: gm.map(b => BRANCHES[b]),
    hits: gmPositions,
    gains: [
      hits.length
        ? `내 사주의 ${hits.map(h => h.label).join('·')}가 공망입니다 — 그 자리에서 기대를 내려놓을 때 오히려 길이 열립니다.`
        : '이 사주는 공망이 원국에 직접 걸리지 않았습니다 — 채우는 힘이 비우는 힘보다 앞섭니다.',
      '비어 있는 자리는 억지로 채우지 마십시오. 집착을 놓는 순간 그 자리가 트입니다.',
    ],
    fills: [
      `기운이 얇은 ${ELEM_PRESC[chart.yongEl].ko}(${ELEM_PRESC[chart.yongEl].hanja})${josa(ELEM_PRESC[chart.yongEl].ko, 'eul')} 채우는 쪽이 올해의 실속입니다.`,
      chart.sewoon.inGongmang
        ? '2027년 未가 내 공망을 직접 채우는 해입니다 — 미뤄 둔 일이 뒤늦게 결실을 봅니다.'
        : `${chart.sewoon.branchHanja}는 내 공망 밖에 있습니다 — 올해 채워지는 것은 공망이 아니라 실력과 사람입니다.`,
    ],
    note: '공망은 일주(순중)에서 60갑자 열 개를 세고 남은 두 글자입니다. 채우지 못한 자리이자, 집착을 비우면 트이는 자리로 봅니다.',
  };

  // ── 비법 ③ 정미년 이중 세운 ─────────────────
  const sw = chart.sewoon;
  const sewoon = {
    ganzhi: `${sw.stemHanja}${sw.branchHanja}`,
    ganzhiKo: `${sw.stemKo}${sw.branchKo}`,
    stem: {
      hanja: sw.stemHanja, ko: sw.stemKo, el: sw.stemEl, sip: sw.sip,
      title: '겉운 · 드러나는 자리',
      domain: '대외 · 명예 · 문서 · 사람',
      line: SEWOON_YEAR.stemNote[sw.sip],
      unsung: null,
    },
    land: {
      hanja: sw.branchHanja, ko: sw.branchKo, el: sw.branchEl, sip: sw.branchSip,
      title: '속운 · 남는 자리',
      domain: '재물 · 건강 · 실속 · 가족',
      line: SEWOON_YEAR.landNote[sw.branchSip],
      unsung: UNSUNG[sw.unsung], unsungHanja: sw.unsungHanja,
    },
    rels: [],
    stemRels: sw.stemRel.map(x => ({
      ...x,
      text: x.type.startsWith('천간합')
        ? `${x.stem}과 丁이 합합니다 — 문서·사람이 엮여 명예로 이어지는 자리입니다.`
        : `${x.stem}과 丁이 부딪힙니다 — 대외 자리에서 말과 서류를 조심하십시오.`,
    })),
    inGongmang: sw.inGongmang,
    note: '세운은 천간(겉)과 지지(속)를 나누어 봅니다. 겉이 좋아도 속이 받쳐 주지 않으면 오래가지 않고, 겉이 눌려도 속이 받치면 남는 것이 있습니다.',
  };
  const bucket = new Map();
  for (const p of chart.pillars) {
    for (const t of rels(p.branch, sw.branch)) {
      if (!bucket.has(t)) bucket.set(t, []);
      bucket.get(t).push({ where: p.label, branch: `${p.branchHanja}${p.branchKo}` });
    }
  }
  for (const [t, arr] of bucket) {
    sewoon.rels.push({
      where: arr.map(a => a.where).join('·'),
      branch: arr.map(a => a.branch).join('·'),
      type: t,
      text: REL_2027[t] || REL_TXT[t],
    });
  }
  if (!sewoon.rels.length) {
    sewoon.rels.push({ where: '원국 전체', branch: '—', type: '무관계', text: '未와 직접 부딪히는 자리가 없습니다 — 올해의 변화는 사주 밖에서 옵니다.' });
  }

  // ── 용신 처방 ───────────────────────────────
  const yp = ELEM_PRESC[chart.yongEl];
  const thin = ELEM_PRESC[chart.thinEl];
  const prescription = {
    el: chart.yongEl, ko: yp.ko, hanja: yp.hanja, theme: yp.theme, style: ELEM_STYLE[chart.yongEl],
    strong: chart.strong, balance: chart.balance, thinKo: thin.ko, thinHanja: thin.hanja,
    why: chart.strong
      ? `일간의 힘이 ${chart.balance}%로 넉넉합니다. 넘치는 ${ELEM_PRESC[chart.dayMaster.el].ko} 기운을 ${ELEM_PRESC[(chart.dayMaster.el + 1) % 5].ko}(식상)${josa(ELEM_PRESC[(chart.dayMaster.el + 1) % 5].ko, 'gwa')} ${ELEM_PRESC[(chart.dayMaster.el + 2) % 5].ko}(재성)으로 흘려보내는 쪽이 먼저이고, 그중 얇은 ${yp.ko}${josa(yp.ko, 'eul')} 보탑니다.`
      : `일간의 힘이 ${chart.balance}%로 아직 모자랍니다. 나를 받쳐 주는 인성·비겁 중 얇은 ${yp.ko}${josa(yp.ko, 'eul')} 채우는 것이 처방입니다.`,
    thinNote: chart.thinEl === chart.yongEl ? '' : `이 사주에서 가장 얇은 기운은 ${thin.hanja} ${thin.ko}입니다.`,
    color: yp.color, colorHex: yp.colorHex, dir: yp.dir, time: yp.time, num: yp.num,
    space: yp.space, act: yp.act, food: yp.food, item: yp.item,
  };

  // ── 2027 월별 ───────────────────────────────
  const months = sewoonMonths(2027).map((mo, i) => {
    const sip = chart.sewoon ? null : null;
    const sipOf = sipOfMonth(chart.dayStem, mo.stem);
    const info = SIPSEONG[sipOf] || SIPSEONG['비견'];
    let score = 3;
    if (GIL.has(sipOf)) score += 0.6;
    if (sipOf === '비견' || sipOf === '겁재') score -= 0.6;
    const dRel = rels(chart.pillars.find(p => p.key === 'day').branch, mo.branch);
    const mRel = rels(chart.pillars.find(p => p.key === 'month').branch, mo.branch);
    const notes = [];
    for (const t of dRel) {
      if (t === '충') { score -= 1.4; notes.push('일지와 충 — 몸과 자리가 흔들립니다.'); }
      else if (t === '육합' || t === '삼합') { score += 1; notes.push(`일지와 ${t} — 인연과 계약이 붙습니다.`); }
      else { score -= 0.5; notes.push(`일지와 ${t} — ${REL_TXT[t] || '흔들리는 자리입니다.'}`); }
    }
    for (const t of mRel) {
      if (t === '충') { score -= 0.6; notes.push('월지와 충 — 일의 판이 바뀝니다.'); }
      else if (t === '육합' || t === '삼합') { score += 0.6; notes.push(`월지와 ${t} — 일이 풀립니다.`); }
    }
    if (chart.gongmang.includes(mo.branch)) { score -= 0.4; notes.push('내 공망과 겹칩니다 — 기대를 줄이고 실속을 챙기십시오.'); }
    const idx = Math.max(0, Math.min(4, Math.round(score) - 1));
    const weather = WEATHER[idx];
    return {
      ...mo,
      season: SEASON[i] || '',
      bnote: MONTH_BRANCH[BRANCHES[mo.branch]] || '',
      sip: sipOf,
      hanjaName: `${mo.stemHanja}${mo.branchHanja}`,
      koName: `${mo.stemKo}${mo.branchKo}`,
      weather,
      stars: weather.stars,
      title: SIPSEONG[sipOf] ? SIPSEONG[sipOf].def : '',
      line: info.month,
      tip: MONTH_TIP[sipOf] || '',
      notes,
      range: monthRange(mo, i),
    };
  });

  // ── 대운 ─────────────────────────────────────
  const daewoon = {
    forward: chart.daewoon.forward,
    startAge: chart.daewoon.startAge,
    list: chart.daewoon.list.map(d => ({
      ...d,
      sipDef: SIPSEONG[d.sip] ? SIPSEONG[d.sip].def : '',
      unsungKo: UNSUNG[d.unsung],
    })),
    note: chart.daewoon.forward ? '순행(順行) — 월주에서 앞으로 흐릅니다.' : '역행(逆行) — 월주에서 뒤로 흐릅니다.',
  };

  const unsungNote = {};
  for (const k of Object.keys(UNSUNG_TXT)) unsungNote[k] = UNSUNG_TXT[k][2];
  const sipLegend = Object.entries(SIPSEONG).map(([name, v]) => ({ name, hanja: v.hanja, def: v.def }));

  return { hero, pillars: pillarCards, elements, totalCount, nayin, gongmang, sewoon, prescription, months, daewoon, chart, unsungNote, sipLegend };
}

function sipOfMonth(dayStem, mStem) {
  const d = chartStemEl(dayStem), t = chartStemEl(mStem);
  const same = dayStem % 2 === mStem % 2;
  if (d === t) return same ? '비견' : '겁재';
  if ((d + 1) % 5 === t) return same ? '식신' : '상관';
  if ((t + 1) % 5 === d) return same ? '편인' : '정인';
  if ((d + 2) % 5 === t) return same ? '편재' : '정재';
  if ((t + 2) % 5 === d) return same ? '편관' : '정관';
  return '비견';
}
function chartStemEl(s) { return [0, 0, 1, 1, 2, 2, 3, 3, 4, 4][s]; }

// 월 구간 표기 (다음 월 시작 전날까지)
function monthRange(mo, i) {
  const next = sewoonMonths(2027)[i + 1];
  const endM = next ? next.m : 2, endD = next ? next.d - 1 : 3;
  const end = next ? (endD <= 0 ? { m: next.m - 1, d: 30 } : { m: next.m, d: endD }) : { m: 2, d: 3 };
  return `${mo.m}.${mo.d} ~ ${end.m}.${end.d}`;
}


const SEASON = ['입춘·봄의 문턱', '봄', '늦봄', '초여름', '여름', '한여름', '초가을', '가을', '늦가을', '초겨울', '겨울', '겨울 끝'];
