// ───────────────────────────────────────────────────────────────
//  해석 조립 — 계산 결과(chart)를 문장 구조로 바꾼다
// ───────────────────────────────────────────────────────────────
import { sewoonMonths, STEMS, BRANCHES, ELEMENTS_KO, UNSUNG } from './engine.js';
import {
  ILGAN, SIPSEONG, UNSUNG_TXT, ELEM_PRESC, GONGMANG_POS, REL_TXT,
  SEWOON_YEAR, REL_2027, WEATHER, ELEM_STYLE, josa, MONTH_BRANCH,
  SIP_PLAIN, UNSUNG_PLAIN, ELEM_PLAIN,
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

// 공망이 걸린 기둥별로 "어디를 조심할지"를 정한다
const GM_FOCUS = {
  year: '부모·집안·윗사람 쪽',
  month: '직장·부모·중간 기반 쪽',
  day: '배우자·내 자리 쪽',
  hour: '자식·말년·결과 쪽',
};

export function buildReading(chart) {
  const day = chart.pillars.find(p => p.key === 'day');
  const ilgan = ILGAN[chart.dayStem];
  const nIdx = Math.floor(day.idx / 2);
  const ny = NAYIN_TXT[nIdx];
  const sw = chart.sewoon;

  const plainOf = s => (SIPSEONG[s] ? SIPSEONG[s].plain : '');
  const labelOf = s => `${s}(${plainOf(s)})`;

  // ── 표지 요약 ────────────────────────────────
  const dayName = `${day.stemHanja}${day.branchHanja}일주`;
  const hero = {
    dayName,
    ilgan: ilgan.name,
    title: ilgan.title,
    kw: [ilgan.kw[0], ny.kw[0], sw.sip].filter(Boolean),
    kwPlain: { [sw.sip]: SIPSEONG[sw.sip] ? SIPSEONG[sw.sip].plain : '' },
    summary: ilgan.sum,
    bullets: ilgan.bullets,
    fit: ilgan.fit,
    yearLine: `${sw.year}년은 겉으로는 ${labelOf(sw.sip)} 쪽이 드러나고, 속으로는 ${labelOf(sw.branchSip)} 쪽이 남는 해예요.`,
  };

  // ── 원국표 ──────────────────────────────────
  const pillarCards = chart.pillars.map(p => ({
    key: p.key,
    label: p.label,
    role: p.role,
    hanja: p.hanja,
    stem: {
      hanja: p.stemHanja, ko: p.stemKo, el: p.stemEl,
      sip: p.stemSipseong,
      plain: SIP_PLAIN[p.stemSipseong] || '나 자신',
      elPlain: ELEM_PLAIN[p.stemEl],
    },
    branch: {
      hanja: p.branchHanja, ko: p.branchKo, el: p.branchEl,
      sip: p.branchSipseong,
      sipPlain: SIP_PLAIN[p.branchSipseong] || '',
      unsung: UNSUNG[p.unsung],
      unsungHanja: p.unsungHanja,
      unsungPlain: UNSUNG_PLAIN[UNSUNG[p.unsung]] || '',
      elPlain: ELEM_PLAIN[p.branchEl],
    },
    hidden: p.hidden.map(hd => ({ ...hd, plain: SIP_PLAIN[hd.sip] || '' })),
    nayin: { h: p.nayin[0], ko: p.nayin[1], el: p.nayinEl, img: NAYIN_TXT[Math.floor(p.idx / 2)].img },
    gongmang: p.isGongmang,
  }));

  const elements = [0, 1, 2, 3, 4].map(el => ({
    el, ko: ELEMENTS_KO[el], hanja: ELEM_STYLE[el].hanja,
    plain: ELEM_PLAIN[el],
    count: chart.count[el], weight: chart.weight[el],
    style: ELEM_STYLE[el], weak: chart.count[el] === 0,
  }));
  const totalCount = chart.count.reduce((a, b) => a + b, 0);

  // ── 비법 ① 납음오행 ──────────────────────────
  const nayin = {
    ko: ny.ko, hanja: ny.h, img: ny.img, kw: ny.kw, bullets: ny.b,
    element: day.nayinEl, elStyle: ELEM_STYLE[day.nayinEl],
    also: chart.pillars.filter(p => p.key !== 'day').map(p => ({ label: p.label, ko: p.nayin[1], h: p.nayin[0] })),
    note: '납음은 60갑자를 두 개씩 짝지어 붙인 이름이에요. 같은 날짜라도 태어난 해·달·시의 납음이 달라서, 기질의 결이 조금씩 갈립니다.',
  };

  // ── 비법 ② 공망 ─────────────────────────────
  const gm = chart.gongmang;
  const hits = chart.pillars.filter(p => gm.includes(p.branch) && p.key !== 'day');
  const gmPositions = hits.map(p => ({ key: p.key, ...GONGMANG_POS[p.key] }));
  if (!gmPositions.length) gmPositions.push({ key: 'none', ...GONGMANG_POS.none });
  const gmNames = gm.map(b => BRANCHES[b]);
  const focus = hits.length ? hits.map(h => GM_FOCUS[h.key]).join(' · ') : '';
  const gongmang = {
    branches: gmNames,
    hits: gmPositions,
    focus,
    q: hits.length
      ? '사주 여덟 글자 중에서 “짝을 못 지은 두 글자”예요. 채우려 애쓰면 헛되고, 비워 두면 오히려 트입니다.'
      : '공망은 누구에게나 두 글자씩 정해져 있어요. 다만 이 사주는 그 두 글자가 여덟 글자 안에 없어서, 비움보다 채우는 힘이 앞섭니다.',
    why: '공망(空亡)은 “비어 있는 자리”라는 뜻이에요. 태어났을 때의 간지를 열 개씩 묶어 세면, 맨 끝에 두 글자가 짝을 못 지어 남는데 — 그 두 글자가 내 사주 여덟 글자 안에 들어 있으면 “채워도 잘 안 채워지는 자리”로 봅니다. 팔에 난 구멍이라기보다, 원래 주머니가 하나 비어 있는 셈이에요.',
    gains: hits.length
      ? [
        `내 사주의 ${hits.map(h => h.label).join('·')}가 공망이에요. 이 자리는 ${focus} — 여기서 크게 기대하면 서운해지기 쉬워요.`,
        '억지로 채우려 애쓰지 마세요. 집착을 조금 놓는 순간, 같은 자리가 오히려 편해지고 길이 보입니다.',
      ]
      : [
        '이 사주는 원국 여덟 글자 안에 공망이 직접 걸리지 않았어요. 비우는 힘보다 채우는 힘이 앞섭니다.',
        '그래서 “해 볼 만한 일을 미루지 않는 것”이 이 사람에게는 가장 좋은 처방이에요.',
      ],
    fills: [
      `올해는 ${ELEM_PRESC[chart.yongEl].ko}(${ELEM_PRESC[chart.yongEl].hanja}) 기운을 채우는 쪽이 실속이에요. ${ELEM_PRESC[chart.yongEl].color[0]} 계열 옷이나 소품, ${ELEM_PRESC[chart.yongEl].dir} 자리처럼 바로 해 볼 수 있는 것부터 시작하세요.`,
      sw.inGongmang
        ? `게다가 2027년 未가 내 공망과 똑같아요 — 빈자리에 물이 차는 해예요. 미뤄 둔 일이 뒤늦게 풀립니다.`
        : `2027년 未는 내 공망 밖에 있어요 — 올해 채워지는 건 공망이 아니라 실력과 사람입니다.`,
    ],
    // 돈·계약·인간관계 — 실제로 어떻게 행동할지
    actions: hits.length
      ? [
        ['돈', '공망 자리엔 큰돈을 넣지 마세요. 보증 → 동업 → 선금 → 잘 모르는 투자 순서로 특히 위험해요.'],
        ['계약', '구두 약속은 반드시 문자나 계약서로 남기세요. 상대가 자꾸 다음으로 미루면 그게 신호예요.'],
        ['사람', '기대를 반으로 줄이면 마음이 편해져요. 연락이 뚝 끊기는 사람을 억지로 붙잡지 마세요.'],
      ]
      : [
        ['돈', '공망이 없으니 벌어 둔 돈은 생각보다 잘 남아요. 대신 관리만 소홀히 하지 마세요.'],
        ['계약', '확실한 것 하나를 골라 문서로 확정하는 게 이 사주의 방식이에요.'],
        ['사람', '사람에게 기대는 것도, 누군가의 기대를 받는 것도 이 사주에서는 자연스러워요. 다만 챙길 사람은 골라서 챙기세요.'],
      ],
    note: '공망은 “일주가 속한 열 개 묶음에서 짝을 못 지은 두 글자”로 계산합니다. 채우지 못한 자리이자, 집착을 비우면 트이는 자리예요.',
  };

  // ── 비법 ③ 정미년 이중 세운 ─────────────────
  const se = SEWOON_YEAR.stemNote[sw.sip] || { line: '', do: [], avoid: [] };
  const la = SEWOON_YEAR.landNote[sw.branchSip] || { line: '', do: [], avoid: [] };
  const sewoon = {
    ganzhi: `${sw.stemHanja}${sw.branchHanja}`,
    ganzhiKo: `${sw.stemKo}${sw.branchKo}`,
    stem: {
      hanja: sw.stemHanja, ko: sw.stemKo, el: sw.stemEl, sip: sw.sip,
      sipPlain: SIPSEONG[sw.sip] ? SIPSEONG[sw.sip].plain : '',
      title: '겉운 · 남들 눈에 보이는 일',
      domain: '일 · 직장 · 문서 · 대외 활동',
      line: se.line,
      do: se.do,
      avoid: se.avoid,
      unsung: null,
    },
    land: {
      hanja: sw.branchHanja, ko: sw.branchKo, el: sw.branchEl, sip: sw.branchSip,
      sipPlain: SIPSEONG[sw.branchSip] ? SIPSEONG[sw.branchSip].plain : '',
      title: '속운 · 내 통장과 가정',
      domain: '돈 · 건강 · 가족 · 실속',
      line: la.line,
      do: la.do,
      avoid: la.avoid,
      unsung: UNSUNG[sw.unsung], unsungHanja: sw.unsungHanja,
      unsungPlain: UNSUNG_PLAIN[UNSUNG[sw.unsung]] || '',
    },
    rels: [],
    stemRels: sw.stemRel.map(x => ({
      ...x,
      text: x.type.startsWith('천간합')
        ? `${x.stem}과 丁이 서로 합해요 — 문서나 사람이 엮여서 명예로 이어지는 자리예요.`
        : `${x.stem}과 丁이 부딪혀요 — 대외 자리에서 말과 서류를 조심하세요.`,
    })),
    inGongmang: sw.inGongmang,
    note: '세운은 천간(겉)과 지지(속)를 나눠 봐요. 겉이 좋아도 속이 받쳐 주지 않으면 오래가지 않고, 겉이 눌려도 속이 받치면 남는 게 있습니다.',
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
      branch: [...new Set(arr.map(a => a.branch))].join('·'),
      type: t,
      text: REL_2027[t] || REL_TXT[t],
    });
  }
  if (!sewoon.rels.length) {
    sewoon.rels.push({ where: '사주 전체', branch: '—', type: '무관계', text: REL_2027['무관계'] });
  }

  // ── 용신 처방 ───────────────────────────────
  const yp = ELEM_PRESC[chart.yongEl];
  const thin = ELEM_PRESC[chart.thinEl];
  const dayElKo = ELEM_PRESC[chart.dayMaster.el].ko;
  const outKo = ELEM_PRESC[(chart.dayMaster.el + 1) % 5].ko;
  const jaeKo = ELEM_PRESC[(chart.dayMaster.el + 2) % 5].ko;
  const prescription = {
    el: chart.yongEl, ko: yp.ko, hanja: yp.hanja, theme: yp.theme, style: ELEM_STYLE[chart.yongEl],
    strong: chart.strong, balance: chart.balance, thinKo: thin.ko, thinHanja: thin.hanja,
    strongKo: chart.strong ? '신강' : '신약',
    strongPlain: chart.strong ? '내 기운이 넉넉한 편' : '내 기운이 조금 모자란 편',
    why: chart.strong
      ? `내 사주의 기운을 세어 보니, 나를 도와주는 힘이 ${chart.balance}%로 넉넉한 편이에요. 이걸 명리에서는 ‘신강(身強)’이라고 해요. 넘치는 ${dayElKo} 기운은 그대로 두면 고집이나 과한 자신감으로 굳기 쉬워요. 그래서 ${outKo}(표현·재능)와 ${jaeKo}(돈·거래) 쪽으로 흘려보내는 게 먼저이고, 그중 이 사주에서 가장 얇은 ${yp.ko}${josa(yp.ko, 'eul')} 보태면 균형이 맞습니다.`
      : `내 사주의 기운을 세어 보니, 나를 도와주는 힘이 ${chart.balance}%로 조금 모자라요. 이걸 명리에서는 ‘신약(身弱)’이라고 해요. 몸과 마음이 쉽게 지치는 편이라, 나를 받쳐 주는 기운 중에서 가장 얇은 ${yp.ko}${josa(yp.ko, 'eul')} 채우는 것이 이 사주의 처방이에요.`,
    short: chart.strong
      ? `나를 돕는 힘이 ${chart.balance}%로 넉넉해요(신강). 넘치는 ${dayElKo} 기운은 ${outKo}·${jaeKo} 쪽으로 풀고, 가장 얇은 ${yp.ko}${josa(yp.ko, 'eul')} 보태면 균형이 맞습니다.`
      : `나를 돕는 힘이 ${chart.balance}%로 모자라요(신약). 가장 얇은 ${yp.ko}${josa(yp.ko, 'eul')} 채워 나를 받쳐 주는 게 처방입니다.`,
    thinNote: chart.thinEl === chart.yongEl ? '' : `이 사주에서 가장 얇은 기운은 ${thin.hanja} ${thin.ko}이에요.`,
    howNote: '색·방위·음식은 미신 같은 처방이 아니라, 하루에 한 번 나를 되돌아보게 만드는 장치예요. 전부 다 할 필요 없이 한두 개만 골라 3주만 해 보세요.',
    color: yp.color, colorHex: yp.colorHex, dir: yp.dir, time: yp.time, num: yp.num,
    space: yp.space, act: yp.act, food: yp.food, item: yp.item,
  };

  // ── 2027 월별 ───────────────────────────────
  const months = sewoonMonths(2027).map((mo, i) => {
    const sipOf = sipOfMonth(chart.dayStem, mo.stem);
    const info = SIPSEONG[sipOf] || SIPSEONG['비견'];
    let score = 3;
    if (GIL.has(sipOf)) score += 0.6;
    if (sipOf === '비견' || sipOf === '겁재') score -= 0.6;
    const dRel = rels(chart.pillars.find(p => p.key === 'day').branch, mo.branch);
    const mRel = rels(chart.pillars.find(p => p.key === 'month').branch, mo.branch);
    const notes = [];
    for (const t of dRel) {
      if (t === '충') { score -= 1.4; notes.push('일지와 충 — 몸과 사는 자리가 흔들려요.'); }
      else if (t === '육합' || t === '삼합') { score += 1; notes.push(`일지와 ${t} — 인연과 계약이 붙어요.`); }
      else { score -= 0.5; notes.push(`일지와 ${t} — ${SHORT_REL[t] || '흔들리는 자리예요.'}`); }
    }
    for (const t of mRel) {
      if (t === '충') { score -= 0.6; notes.push('월지와 충 — 일의 판이 바뀌어요.'); }
      else if (t === '육합' || t === '삼합') { score += 0.6; notes.push(`월지와 ${t} — 일이 풀려요.`); }
    }
    if (chart.gongmang.includes(mo.branch)) { score -= 0.4; notes.push('내 공망과 겹쳐요 — 기대를 줄이고 실속을 챙기세요.'); }
    const idx = Math.max(0, Math.min(4, Math.round(score) - 1));
    const weather = WEATHER[idx];
    return {
      ...mo,
      season: SEASON[i] || '',
      bnote: MONTH_BRANCH[BRANCHES[mo.branch]] || '',
      sip: sipOf,
      sipPlain: SIP_PLAIN[sipOf] || '',
      hanjaName: `${mo.stemHanja}${mo.branchHanja}`,
      koName: `${mo.stemKo}${mo.branchKo}`,
      weather,
      stars: weather.stars,
      title: SIPSEONG[sipOf] ? SIPSEONG[sipOf].def : '',
      line: info.month,
      tip: info.tip,
      caution: info.caution,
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
      sipPlain: SIP_PLAIN[d.sip] || '',
      unsungKo: UNSUNG[d.unsung],
      unsungPlain: UNSUNG_PLAIN[UNSUNG[d.unsung]] || '',
    })),
    note: chart.daewoon.forward
      ? '순행(順行) — 월주에서 앞으로 흘러가는 흐름이에요.'
      : '역행(逆行) — 월주에서 뒤로 흐르는 흐름이에요.',
    plainNote: '대운은 10년마다 바뀌는 “큰 계절”이에요. 지금 내가 어느 계절에 서 있는지 알면, 무리할 때와 아낄 때를 구별할 수 있습니다.',
  };

  const unsungNote = {};
  for (const k of Object.keys(UNSUNG_TXT)) unsungNote[k] = UNSUNG_TXT[k][2];
  const sipLegend = Object.entries(SIPSEONG).map(([name, v]) => ({
    name, hanja: v.hanja, plain: v.plain, def: v.def,
  }));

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

// 월 카드의 한 줄 경고문
const SHORT_REL = {
  '형': '규칙과 서류를 정확히 하세요.',
  '파': '말과 서류를 두 번 확인하세요.',
  '해': '뒷말과 돈 문제를 조심하세요.',
  '자형': '생각이 많아져 판단이 늦어져요.',
};
