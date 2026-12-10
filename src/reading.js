// ───────────────────────────────────────────────────────────────
//  해석 조립 — 계산 결과(chart)를 '짧고 밀도 높은' 화면 구조로 바꾼다
//  · 본문에는 한자·전문 용어를 쓰지 않는다 (원국표 접힘 영역만 예외)
//  · 맨 앞에 한 줄 결론 + 점수·키워드 배지를 둘 수 있게 값을 만든다
// ───────────────────────────────────────────────────────────────
import { sewoonMonths, BRANCHES, ELEMENTS_KO, UNSUNG } from './engine.js';
import {
  ILGAN, SIPSEONG, UNSUNG_TXT, ELEM_PRESC, GONGMANG_POS,
  WEATHER, ELEM_STYLE, SIP_PLAIN, UNSUNG_PLAIN, ELEM_PLAIN,
} from './content.js';
import { STEM_ESSAY, SPOUSE_PALACE, YEAR_GROUP, YEAR_DOMAIN, OUTER_NAME, INNER_NAME, MONTH_EXTRA, SIP_YEAR_NOTE } from './essay.js';
import {
  STEM_ONELINE, YEAR_ONELINE, TRAP, CONCERN_MAP, CONCERN_TAKE, CONCERN_DO,
  DOMAIN_LINE, DOMAIN_KW, GROUP_WORD, TIMING_NOTE, RX_NOTE,
} from './digest.js';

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

const GONGMANG_FOCUS = {
  year: '부모·집안·윗사람 쪽',
  month: '직장·중간 기반 쪽',
  day: '배우자·내 자리 쪽',
  hour: '자식·말년·결과 쪽',
};

const LOVE_TIP = [
  '함께 자라는 관계가 잘 맞아요. 상대의 성장을 응원해 주세요.',
  '함께 뜨거워지는 관계가 잘 맞아요. 표현을 아끼지 마세요.',
  '편안히 머무는 관계가 잘 맞아요. 서두르지 않아도 됩니다.',
  '서로의 선을 지키는 관계가 잘 맞아요. 예의가 곧 애정이에요.',
  '흐르듯 편안한 관계가 잘 맞아요. 붙잡기보다 신뢰하세요.',
];

const SEASON = ['입춘·봄의 문턱', '봄', '늦봄', '초여름', '여름', '한여름', '초가을', '가을', '늦가을', '초겨울', '겨울', '겨울 끝'];
const HALF_NAME = ['상반기(2~7월)', '하반기(8월~다음 해 1월)'];
const BRANCH_KO = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];

const GROUP_ADJ = {
  비겁: { money: -5, work: 2, people: 4, health: 2 },
  겁재: { money: -7, work: 0, people: 1, health: -1 },
  식상: { money: 3, work: 6, people: 2, health: 4 },
  재성: { money: 9, work: 4, people: 5, health: -2 },
  관성: { money: 3, work: 9, people: -2, health: -5 },
  인성: { money: -2, work: 3, people: 4, health: 1 },
};

const ELEM_NAME = ['나무', '불', '흙', '쇠', '물'];
const ELEM_MEAN = ['시작하고 뻗어 나가는', '드러내고 데우는', '품고 중심을 잡는', '자르고 정리하는', '흐르고 스며드는'];
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const firstSentence = t => {
  if (!t) return '';
  const i = t.indexOf('. ');
  return i > 0 ? t.slice(0, i + 1) : t;
};
const pickSentences = (arr, n) => (arr || []).slice(0, n).join(' ');

function halfPhrase(avg) {
  if (avg >= 4.2) return '흐름이 아주 환한 편';
  if (avg >= 3.5) return '무난하게 풀리는 편';
  if (avg >= 2.8) return '오르내림이 있는 편';
  return '정비와 준비가 필요한 편';
}

function monthRange(list, i) {
  const next = list[i + 1];
  if (!next) return `${list[i].m}.${list[i].d} ~ 2.3`;
  const end = next.d - 1 <= 0 ? { m: next.m - 1, d: 30 } : { m: next.m, d: next.d - 1 };
  return `${list[i].m}.${list[i].d} ~ ${end.m}.${end.d}`;
}

function sipOfMonth(dayStem, mStem) {
  const d = STEM_EL_LOCAL(dayStem), t = STEM_EL_LOCAL(mStem);
  const same = dayStem % 2 === mStem % 2;
  if (d === t) return same ? '비견' : '겁재';
  if ((d + 1) % 5 === t) return same ? '식신' : '상관';
  if ((t + 1) % 5 === d) return same ? '편인' : '정인';
  if ((d + 2) % 5 === t) return same ? '편재' : '정재';
  if ((t + 2) % 5 === d) return same ? '편관' : '정관';
  return '비견';
}
function STEM_EL_LOCAL(s) { return [0, 0, 1, 1, 2, 2, 3, 3, 4, 4][s]; }

function hourLabel(hour) {
  const map = { 23: '자시', 0: '자시', 2: '축시', 4: '인시', 6: '묘시', 8: '진시', 10: '사시', 12: '오시', 14: '미시', 16: '신시', 18: '유시', 20: '술시', 22: '해시' };
  return map[hour] || '';
}

// 고민별로 달을 다시 줄 세우는 가중치
function concernDelta(sip, monthRels, concern, gmHit) {
  const has = t => monthRels.includes(t);
  let d = 0;
  if (concern === 'money') {
    if (sip === '편재' || sip === '정재') d += 1.2;
    if (sip === '식신' || sip === '상관') d += 0.5;
    if (sip === '겁재' || sip === '비견') d -= 0.8;
    if (has('육합') || has('삼합')) d += 0.5;
    if (has('충')) d -= 0.6;
  } else if (concern === 'work') {
    if (sip === '정관' || sip === '편관') d += 1.2;
    if (sip === '식신' || sip === '상관') d += 0.6;
    if (sip === '정인' || sip === '편인') d += 0.4;
    if (has('충')) d -= 0.9;
    if (has('육합') || has('삼합')) d += 0.5;
  } else if (concern === 'love') {
    if (sip === '정재' || sip === '정관' || sip === '식신') d += 0.6;
    if (sip === '상관' || sip === '겁재') d -= 0.6;
    if (has('육합') || has('삼합')) d += 1.0;
    if (has('충')) d -= 1.2;
    if (has('해') || has('파')) d -= 0.6;
  } else {
    if (sip === '정인' || sip === '편인') d += 0.9;
    if (sip === '식신') d += 0.4;
    if (sip === '편관') d -= 0.8;
    if (has('충')) d -= 1.2;
    if (gmHit) d -= 0.3;
  }
  return d;
}

export function buildReading(chart, opts = {}) {
  const concernKey = CONCERN_MAP[opts.concern] ? opts.concern : 'money';
  const concernInfo = CONCERN_MAP[concernKey];

  const day = chart.pillars.find(p => p.key === 'day');
  const monthPillar = chart.pillars.find(p => p.key === 'month');
  const ilgan = ILGAN[chart.dayStem];
  const stemEssay = STEM_ESSAY[chart.dayStem];
  const sw = chart.sewoon;
  const group = YEAR_GROUP[sw.sip] || '비겁';
  const dom = YEAR_DOMAIN[group];
  const jaeEl = (chart.dayMaster.el + 2) % 5;
  const jaeCount = chart.count[jaeEl];
  const dayAnimal = ANIMAL_LOCAL[day.branch];
  const monthSip = monthPillar.branchSipseong;

  // ── 공망(원국표 영역에서만 씀) ───────────────────
  const gm = chart.gongmang;
  const gmHits = chart.pillars.filter(p => gm.includes(p.branch) && p.key !== 'day');
  const gmFocus = gmHits.length ? gmHits.map(h => GONGMANG_FOCUS[h.key]).join(' · ') : '';

  // ── 2027년과 내 사주의 관계 ──────────────────────
  const relBucket = new Map();
  for (const p of chart.pillars) {
    for (const t of rels(p.branch, sw.branch)) {
      if (!relBucket.has(t)) relBucket.set(t, []);
      relBucket.get(t).push(p.label);
    }
  }
  const relTypes = [...relBucket.keys()];
  const REL_PLAIN_WORD = { 육합: '인연이 붙는 자리', 삼합: '사람이 모이는 자리', 충: '부딪히는 자리', 파: '금이 가는 자리', 해: '은근히 걸리는 자리' };
  const relAdj = {
    money: (relTypes.includes('육합') || relTypes.includes('삼합') ? 3 : 0) + (relTypes.includes('충') ? -5 : 0) + (relTypes.includes('파') ? -2 : 0),
    work: (relTypes.includes('육합') || relTypes.includes('삼합') ? 3 : 0) + (relTypes.includes('충') ? -6 : 0),
    people: (relTypes.includes('육합') || relTypes.includes('삼합') ? 4 : 0) + (relTypes.includes('충') ? -4 : 0) + (relTypes.includes('해') ? -3 : 0),
    health: (relTypes.includes('충') ? -6 : 0) + (relTypes.includes('파') ? -2 : 0),
  };

  // ── 열두 달 ────────────────────────────────────
  const raw = sewoonMonths(2027).map((mo, i) => {
    const sip = sipOfMonth(chart.dayStem, mo.stem);
    const info = SIPSEONG[sip] || SIPSEONG['비견'];
    let score = 3;
    if (GIL.has(sip)) score += 0.6;
    if (sip === '비견' || sip === '겁재') score -= 0.6;
    const dRel = rels(day.branch, mo.branch);
    const mRel = rels(monthPillar.branch, mo.branch);
    const monthRels = [...dRel, ...mRel];
    for (const t of dRel) {
      if (t === '충') score -= 1.4;
      else if (t === '육합' || t === '삼합') score += 1;
      else score -= 0.5;
    }
    for (const t of mRel) {
      if (t === '충') score -= 0.6;
      else if (t === '육합' || t === '삼합') score += 0.6;
    }
    if (gm.includes(mo.branch)) score -= 0.4;

    const stars = clamp(Math.round(score), 1, 5);
    const weather = WEATHER[stars - 1]; // WEATHER[0] = 1★
    const concernScore = score + concernDelta(sip, monthRels, concernKey, gm.includes(mo.branch));

    return {
      order: i,
      m: mo.m,
      d: mo.d,
      range: '',
      season: SEASON[i % 12],
      stars,
      weather: { key: weather.key, name: weather.name, desc: weather.desc },
      score,
      concernScore,
      tag: weather.desc,
      line: stars <= 2 ? info.caution : info.tip,
      extra: firstSentence(MONTH_EXTRA[BRANCHES[mo.branch]] || ''),
      do: info.tip,
      avoid: info.caution,
      notes: [],
      rels: monthRels,
      _sip: sip,
    };
  });
  const list = sewoonMonths(2027);
  raw.forEach((m, i) => { m.range = monthRange(list, i); });
  const months = raw;

  // 상·하반기
  const firstAvg = months.slice(0, 6).reduce((a, m) => a + m.stars, 0) / 6;
  const secondAvg = months.slice(6).reduce((a, m) => a + m.stars, 0) / 6;
  const halves = {
    first: { name: HALF_NAME[0], phrase: halfPhrase(firstAvg), avg: firstAvg.toFixed(1) },
    second: { name: HALF_NAME[1], phrase: halfPhrase(secondAvg), avg: secondAvg.toFixed(1) },
    advice: firstAvg < secondAvg
      ? '중요한 시작은 하반기로 미루고, 상반기는 준비와 정리에 쓰세요.'
      : '중요한 일은 상반기에 매듭짓고, 하반기는 거둔 것을 지키는 데 쓰세요.',
  };

  // 전체 흐름 기준 기회/주의 달
  const byStars = [...months].sort((a, b) => (b.stars - a.stars) || (b.score - a.score) || (a.order - b.order));
  const best = byStars.slice(0, 2).sort((a, b) => a.order - b.order);
  const worst = [...byStars].reverse().filter(m => !best.includes(m)).slice(0, 2).sort((a, b) => a.order - b.order);

  // 고민 기준 기회/주의 달
  const byConcern = [...months].sort((a, b) => (b.concernScore - a.concernScore) || (b.stars - a.stars) || (a.order - b.order));
  const cBest = byConcern.slice(0, 2).sort((a, b) => a.order - b.order);
  const cWorst = [...byConcern].reverse().filter(m => !cBest.includes(m)).slice(0, 2).sort((a, b) => a.order - b.order);

  // ── 점수 ────────────────────────────────────
  const avgStars = months.reduce((a, m) => a + m.stars, 0) / 12;
  const scoreOf = (key, extra = 0) => clamp(Math.round(56 + avgStars * 4 + GROUP_ADJ[group][key] + relAdj[key] + extra), 45, 96);
  const domScores = {
    money: scoreOf('money', jaeCount * 2),
    work: scoreOf('work', gmHits.length ? -2 : 1),
    people: scoreOf('people', 0),
    health: scoreOf('health', chart.strong ? 1 : -1),
  };
  const totalScore = Math.round((domScores.money + domScores.work + domScores.people + domScores.health) / 4);

  // ── 표지 ────────────────────────────────────
  const hourAnimal = chart.hourKnown ? ANIMAL_LOCAL[chart.pillars.find(p => p.key === 'hour').branch] : null;
  const hero = {
    dayTitle: ilgan.title,
    dayName: `${dayAnimal}의 날`,
    animals: [`${ANIMAL_LOCAL[chart.pillars[0].branch]}의 해`, `${dayAnimal}의 날`, hourAnimal ? `${hourAnimal}의 때` : null].filter(Boolean).join(' · '),
    oneLine: STEM_ONELINE[chart.dayStem],
    kw: [...ilgan.kw].slice(0, 3),
    strong: chart.strong,
    balance: chart.balance,
    score: totalScore,
    solarTxt: `${chart.solar.y}년 ${chart.solar.m}월 ${chart.solar.d}일`,
    lunarTxt: chart.lunar ? `음력 ${chart.lunar.y}년 ${chart.lunar.m}월 ${chart.lunar.d}일${chart.lunar.leap ? ' (윤달)' : ''}` : '',
    hourTxt: chart.hourKnown ? hourLabel(chart.solar.hour) : '시간 모름',
    gender: chart.gender === 'm' ? '남' : '여',
    concern: concernInfo,
  };

  // ── 무료로 보여 주는 부분 ─────────────────────
  const trap = TRAP[group];
  const free = {
    yearLine: YEAR_ONELINE[group],
    yinYang: `남들 눈에 보이는 성과는 ‘${OUTER_NAME[sw.sip]}’, 통장과 가정에 남는 실속은 ‘${INNER_NAME[sw.branchSip]}’이에요.`,
    trap: {
      title: trap.title,
      text: `${trap.text} 특히 ${worst[0].m}월(${worst[0].range})에 이 함정이 크게 열려요.`,
      month: `${worst[0].m}월`,
    },
    concern: concernInfo,
  };

  // ── ① 내 고민 맞춤 ───────────────────────────
  const concern = {
    key: concernKey,
    emoji: concernInfo.emoji,
    label: concernInfo.label,
    q: concernInfo.q,
    score: domScores[concernKey === 'love' ? 'people' : concernKey],
    kw: [GROUP_WORD[group][concernKey === 'love' ? 'people' : concernKey], ...(DOMAIN_KW[concernKey === 'love' ? 'people' : concernKey] || [])].slice(0, 3),
    headline: `${concernInfo.emoji} ${concernInfo.label} — ${DOMAIN_LINE[group][concernKey === 'love' ? 'people' : concernKey]}.`,
    take: CONCERN_TAKE[group][concernKey],
    do: CONCERN_DO[concernKey].do,
    avoid: CONCERN_DO[concernKey].avoid,
    timing: {
      best: cBest,
      worst: cWorst,
      note: TIMING_NOTE[concernKey],
      diff: cBest[0].m !== best[0].m || cWorst[0].m !== worst[0].m,
      summary: `${TIMING_NOTE[concernKey].best.label}은 ${cBest.map(m => `${m.m}월`).join('·')}, ${TIMING_NOTE[concernKey].worst.label}은 ${cWorst.map(m => `${m.m}월`).join('·')}이에요. ${TIMING_NOTE[concernKey].best.act}`,
    },
  };

  // ── ② 피할 달 · 기회 달 (전체 흐름) ─────────────
  const timing = {
    best: best.map(monthCard),
    worst: worst.map(monthCard),
    bestNote: `${TIMING_NOTE[concernKey].best.label}이에요. ${TIMING_NOTE[concernKey].best.act}`,
    worstNote: `${TIMING_NOTE[concernKey].worst.label}이에요. ${TIMING_NOTE[concernKey].worst.act}`,
    line: `${worst.map(m => `${m.m}월`).join('·')}은 피하고, ${best.map(m => `${m.m}월`).join('·')}에 움직이세요.`,
  };

  // ── ③ 네 가지 운세 ───────────────────────────
  const domainParas = (key) => {
    const d = dom[key];
    const p0 = (d.paras[0] || '');
    const p1 = (d.paras[1] || '');
    const extra = key === 'money'
      ? (jaeCount === 0 ? '올해는 돈이 보이는 곳으로 들어오니, 들어온 즉시 자산으로 바꿔 두세요.' : '올해 번 돈을 어떻게 붙잡느냐가 핵심이에요.')
      : key === 'health'
        ? (relTypes.includes('충') ? '몸에서는 자리가 흔들리는 신호가 먼저 와요. 잠과 허리를 챙기세요.' : chart.strong ? '에너지는 좋지만 그 힘으로 무리하기 쉬워요. 일주일에 하루는 비워 두세요.' : '피로가 쌓이기 쉬운 해예요. 잠을 보약처럼 챙기세요.')
        : key === 'people'
          ? `올해 기운은 내 사주와 ${relTypes.map(t => REL_PLAIN_WORD[t] || '').filter(Boolean).join(' · ') || '직접 맞닿지 않는 자리'}에서 만나요.`
          : '';
    return [p0, p1, extra].filter(Boolean).join(' ');
  };
  const domains = [
    { key: 'money', name: '재물', icon: 'coin', score: domScores.money, line: DOMAIN_LINE[group].money, kw: [GROUP_WORD[group].money, ...DOMAIN_KW.money], paras: [domainParas('money')], do: dom.money.tip, avoid: dom.money.care },
    { key: 'work', name: '직장과 사업', icon: 'brief', score: domScores.work, line: DOMAIN_LINE[group].work, kw: [GROUP_WORD[group].work, ...DOMAIN_KW.work], paras: [domainParas('work')], do: dom.work.tip, avoid: dom.work.care },
    { key: 'people', name: '인간관계', icon: 'people', score: domScores.people, line: DOMAIN_LINE[group].people, kw: [GROUP_WORD[group].people, ...DOMAIN_KW.people], paras: [domainParas('people')], do: dom.people.tip, avoid: dom.people.care },
    { key: 'health', name: '건강', icon: 'leaf', score: domScores.health, line: DOMAIN_LINE[group].health, kw: [GROUP_WORD[group].health, ...DOMAIN_KW.health], paras: [domainParas('health')], do: dom.health.tip, avoid: dom.health.care },
  ];

  const year = {
    score: totalScore,
    kw: [GROUP_WORD[group].money, GROUP_WORD[group].work, GROUP_WORD[group].health],
    headline: `${free.yearLine}`,
    outer: OUTER_NAME[sw.sip],
    inner: INNER_NAME[sw.branchSip],
    halves,
    note: SIP_YEAR_NOTE[sw.sip],
  };

  // ── ④ 타고난 본질 (짧게) ──────────────────────
  const dayElKo = ELEM_PRESC[chart.dayMaster.el].ko;
  const maxEl = chart.count.indexOf(Math.max(...chart.count));
  const minEl = chart.count.indexOf(Math.min(...chart.count));
  const essence = {
    headline: chart.strong
      ? `나를 돕는 힘이 ${chart.balance}% — 넘치는 기운을 어디로 풀지가 관건이에요.`
      : `나를 돕는 힘이 ${chart.balance}% — 모자란 기운을 무엇으로 채울지가 관건이에요.`,
    kw: [...ilgan.kw].slice(0, 3),
    score: chart.balance,
    items: [
      {
        key: 'personality', name: '성격과 기질', icon: 'sprout',
        paras: [pickSentences(stemEssay.story, 2), chart.strong
          ? '넉넉한 기운은 고집으로 굳기 쉬워요. 내가 맞아도 한 걸음 물러서는 연습이 오래가는 비결입니다.'
          : '모자란 기운은 몸과 마음의 피로로 먼저 나타나요. 쉬는 것을 일정에 먼저 넣는 게 이 사람의 숙제입니다.'],
        tip: stemEssay.care,
      },
      { key: 'love', name: '연애와 가족', icon: 'heart', paras: [firstSentence(stemEssay.love[0]), SPOUSE_PALACE[day.branch]], tip: LOVE_TIP[day.branchEl] },
      { key: 'work', name: '일과 직업', icon: 'star', paras: [pickSentences(stemEssay.work, 2)], tip: `잘 맞는 일 · ${ilgan.fit.join(' · ')}` },
      { key: 'money', name: '돈 모으는 습관', icon: 'coin', paras: [pickSentences(stemEssay.money, 2)], tip: jaeCount >= 2 ? '들어오는 곳마다 통장을 나눠 두세요.' : '잘 되는 한 우물을 깊게 파세요.' },
    ],
    elementLine: `${ELEM_NAME[maxEl]} 기운이 ${chart.count[maxEl]}개로 가장 많고, ${ELEM_NAME[minEl]} 기운이 ${chart.count[minEl]}개로 가장 적어요. 많은 쪽은 무기, 적은 쪽은 채울수록 편해지는 자리예요.`,
  };

  // ── ⑤ 처방 ──────────────────────────────────
  const yp = ELEM_PRESC[chart.yongEl];
  const yongName = ELEM_NAME[chart.yongEl];
  const prescription = {
    el: chart.yongEl,
    title: `${yongName} 기운을 곁에 두면 좋아요`,
    short: chart.strong
      ? `나를 돕는 힘이 ${chart.balance}%로 넉넉해요. 넘치는 ${ELEM_NAME[chart.dayMaster.el]} 기운은 일과 거래로 풀고, 필요한 ${yongName} 기운을 보태면 균형이 맞습니다.`
      : `나를 돕는 힘이 ${chart.balance}%로 모자라요. ${yongName} 기운을 채워 나를 받쳐 주는 게 처방이에요.`,
    color: yp.color, colorHex: yp.colorHex, dir: yp.dir, time: yp.time, num: yp.num,
    act: yp.act[0], food: yp.food[0], space: yp.space[0], item: yp.item[0],
    why: `이 사주에 필요한 건 ${yongName} — ${ELEM_MEAN[chart.yongEl]} 기운이에요. ${yp.theme} 쪽으로 하루를 조금씩 옮겨 보세요.`,
    note: RX_NOTE,
  };

  // ── 원국표(접힘) ──────────────────────────────
  const hanja = {
    pillars: chart.pillars.map(p => ({
      key: p.key, label: p.label,
      stemHanja: p.stemHanja, branchHanja: p.branchHanja,
      stemKo: p.stemKo, branchKo: p.branchKo,
      stemEl: p.stemEl, branchEl: p.branchEl,
      stemSip: p.key === 'day' ? '일간(나)' : p.stemSipseong,
      stemPlain: p.key === 'day' ? '나 자신' : (SIP_PLAIN[p.stemSipseong] || ''),
      branchSip: p.branchSipseong,
      branchSipPlain: SIP_PLAIN[p.branchSipseong] || '',
      unsung: UNSUNG[p.unsung],
      unsungPlain: UNSUNG_PLAIN[UNSUNG[p.unsung]] || '',
      hidden: p.hidden.map(hd => ({ hanja: hd.hanja, ko: hd.ko, sip: hd.sip })),
      nayinHanja: p.nayin[0], nayinKo: p.nayin[1],
      gongmang: p.isGongmang,
    })),
    gongmangHanja: gm.map(b => BRANCHES[b]).join(' '),
    monthSip,
  };
  const unsungNote = {};
  for (const k of Object.keys(UNSUNG_TXT)) unsungNote[k] = UNSUNG_TXT[k][2];
  const sipLegend = Object.entries(SIPSEONG).map(([name, v]) => ({ name, hanja: v.hanja, plain: v.plain, def: v.def }));

  return {
    hero, free, concern, timing, year, domains, months, essence, prescription,
    hanja, chart, unsungNote, sipLegend,
    elements: [0, 1, 2, 3, 4].map(el => ({
      el, ko: ELEMENTS_KO[el], plain: ELEM_PLAIN[el],
      count: chart.count[el], weight: chart.weight[el], style: ELEM_STYLE[el],
    })),
    meta: { gmFocus, gmHits: gmHits.length, hourKnown: chart.hourKnown, sewoon: { outer: OUTER_NAME[sw.sip], inner: INNER_NAME[sw.branchSip] } },
  };
}

function monthCard(m) {
  return { m: m.m, range: m.range, stars: m.stars, weather: m.weather, tag: m.tag, line: m.line };
}

const ANIMAL_LOCAL = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];
