// ───────────────────────────────────────────────────────────────
//  해석 조립 — 계산 결과(chart)를 장문의 이야기 구조로 바꾼다
//  · 화면에는 한글만 나가고, 한자는 '원국표 자세히 보기'로만 숨긴다
// ───────────────────────────────────────────────────────────────
import { sewoonMonths, BRANCHES, ELEMENTS_KO, UNSUNG } from './engine.js';
import {
  ILGAN, SIPSEONG, UNSUNG_TXT, ELEM_PRESC, GONGMANG_POS,
  WEATHER, ELEM_STYLE, josa, SIP_PLAIN, UNSUNG_PLAIN, ELEM_PLAIN,
} from './content.js';
import { NAYIN_TXT, NAYIN_STORY } from './nayin.js';
import {
  ANIMAL, STEM_ESSAY, SPOUSE_PALACE, YEAR_GROUP, YEAR_DOMAIN, SIP_YEAR_NOTE,
  OUTER_NAME, INNER_NAME, SEWOON_STORY, LAND_STORY, MONTH_EXTRA, REL_PLAIN,
} from './essay.js';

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

// 사랑 조언 — 일지 오행별 한 줄
const LOVE_TIP = [
  '함께 자라는 관계가 잘 맞아요. 상대의 성장을 응원해 주세요.',
  '함께 뜨거워지는 관계가 잘 맞아요. 표현을 아끼지 마세요.',
  '편안히 머무는 관계가 잘 맞아요. 서두르지 않아도 됩니다.',
  '서로의 선을 지키는 관계가 잘 맞아요. 예의가 곧 애정이에요.',
  '흐르듯 편안한 관계가 잘 맞아요. 붙잡기보다 신뢰하세요.',
];

const HALF_NAME = ['상반기(2~7월)', '하반기(8월~다음 해 1월)'];

function halfPhrase(avg) {
  if (avg >= 4.2) return '흐름이 아주 환한 편';
  if (avg >= 3.5) return '무난하게 풀리는 편';
  if (avg >= 2.8) return '오르내림이 있는 편';
  return '정비와 준비가 필요한 편';
}

export function buildReading(chart) {
  const day = chart.pillars.find(p => p.key === 'day');
  const monthPillar = chart.pillars.find(p => p.key === 'month');
  const ilgan = ILGAN[chart.dayStem];
  const stemEssay = STEM_ESSAY[chart.dayStem];
  const nIdx = Math.floor(day.idx / 2);
  const ny = NAYIN_TXT[nIdx];
  const nyStory = NAYIN_STORY[nIdx] || { peak: '', risk: '' };
  const sw = chart.sewoon;
  const group = YEAR_GROUP[sw.sip] || '비겁';
  const dom = YEAR_DOMAIN[group];
  const jaeEl = (chart.dayMaster.el + 2) % 5;
  const jaeCount = chart.count[jaeEl];
  const dayAnimal = ANIMAL[day.branch];
  const monthSip = monthPillar.branchSipseong;

  const plainOf = s => (SIPSEONG[s] ? SIPSEONG[s].plain : '');
  const labelOf = s => `${s}(${plainOf(s)})`;

  // ── 공망 ────────────────────────────────────
  const gm = chart.gongmang;
  const gmHits = chart.pillars.filter(p => gm.includes(p.branch) && p.key !== 'day');
  const gmPositions = gmHits.length
    ? gmHits.map(p => ({ key: p.key, ...GONGMANG_POS[p.key] }))
    : [{ key: 'none', ...GONGMANG_POS.none }];
  const gmFocus = gmHits.length ? gmHits.map(h => GM_FOCUS[h.key]).join(' · ') : '';

  // ── 2027 관계 ────────────────────────────────
  const bucket = new Map();
  for (const p of chart.pillars) {
    for (const t of rels(p.branch, sw.branch)) {
      if (!bucket.has(t)) bucket.set(t, []);
      bucket.get(t).push({ where: p.label, ko: `${p.branchKo}(${ANIMAL[p.branch]})` });
    }
  }
  const sewoonRels = [];
  for (const [t, arr] of bucket) {
    sewoonRels.push({
      where: arr.map(a => a.where).join('·'),
      branchKo: [...new Set(arr.map(a => a.ko))].join('·'),
      type: t,
      text: REL_PLAIN[t] || '',
    });
  }
  if (!sewoonRels.length) {
    sewoonRels.push({ where: '사주 전체', branchKo: '—', type: '무관계', text: REL_PLAIN['무관계'] });
  }

  // ── 월별 (먼저 계산: 상·하반기 요약에 씀) ────────────
  const months = sewoonMonths(2027).map((mo, i) => {
    const sipOf = sipOfMonth(chart.dayStem, mo.stem);
    const info = SIPSEONG[sipOf] || SIPSEONG['비견'];
    let score = 3;
    if (GIL.has(sipOf)) score += 0.6;
    if (sipOf === '비견' || sipOf === '겁재') score -= 0.6;
    const dRel = rels(day.branch, mo.branch);
    const mRel = rels(monthPillar.branch, mo.branch);
    const notes = [];
    for (const t of dRel) {
      if (t === '충') { score -= 1.4; notes.push('일지와 부딪히는 달 — 몸과 사는 자리가 흔들려요.'); }
      else if (t === '육합' || t === '삼합') { score += 1; notes.push(`일지와 ${t} — 인연과 계약이 붙어요.`); }
      else { score -= 0.5; notes.push(`일지와 ${t} — 말과 서류를 두 번 확인하세요.`); }
    }
    for (const t of mRel) {
      if (t === '충') { score -= 0.6; notes.push('월지와 부딪히는 달 — 일의 판이 바뀌어요.'); }
      else if (t === '육합' || t === '삼합') { score += 0.6; notes.push(`월지와 ${t} — 일이 풀려요.`); }
    }
    if (gm.includes(mo.branch)) { score -= 0.4; notes.push('내 빈자리와 겹치는 달 — 기대를 줄이고 실속을 챙기세요.'); }
    const idx = Math.max(0, Math.min(4, Math.round(score) - 1));
    const weather = WEATHER[idx];
    return {
      ...mo,
      idx: i,
      season: SEASON[i] || '',
      bnote: MONTH_MOOD[BRANCHES[mo.branch]] || '',
      sip: sipOf,
      sipPlain: SIP_PLAIN[sipOf] || '',
      koName: `${mo.stemKo}${BRANCHES_KO_LOCAL(mo.branch)}월`,
      animal: ANIMAL[mo.branch],
      extra: MONTH_EXTRA[mo.branch] || '',
      weather,
      stars: weather.stars,
      line: info.month,
      tip: info.tip,
      caution: info.caution,
      notes,
      range: monthRange(mo, i),
    };
  });
  const firstAvg = months.slice(0, 6).reduce((a, m) => a + m.stars, 0) / 6;
  const secondAvg = months.slice(6).reduce((a, m) => a + m.stars, 0) / 6;
  const halves = {
    first: { name: HALF_NAME[0], phrase: halfPhrase(firstAvg), avg: firstAvg.toFixed(1) },
    second: { name: HALF_NAME[1], phrase: halfPhrase(secondAvg), avg: secondAvg.toFixed(1) },
    advice: firstAvg < secondAvg
      ? '중요한 시작은 하반기로 미루고, 상반기는 준비와 정리에 쓰는 편이 좋아요.'
      : '중요한 일은 상반기에 매듭짓고, 하반기는 거둔 것을 지키는 데 쓰세요.',
  };

  // ── 표지 ────────────────────────────────────
  const hourAnimal = chart.hourKnown ? ANIMAL[chart.pillars.find(p => p.key === 'hour').branch] : null;
  const hero = {
    dayName: `${day.stemKo}${day.branchKo}일주`,
    dayTitle: ilgan.title,
    ilganKo: ilgan.name,
    animals: [
      `${ANIMAL[chart.pillars[0].branch]}의 해`,
      `${dayAnimal}의 날`,
      hourAnimal ? `${hourAnimal}의 때` : null,
    ].filter(Boolean).join(' · '),
    lead: ilgan.sum,
    kw: [...ilgan.kw],
    yearLine: `2027년은 겉으로는 ‘${OUTER_NAME[sw.sip]}’, 속으로는 ‘${INNER_NAME[sw.branchSip]}’이에요.`,
    strong: chart.strong,
    balance: chart.balance,
    strongPlain: chart.strong ? '기운이 넉넉한 편' : '기운을 채워야 하는 편',
    solarTxt: `${chart.solar.y}년 ${chart.solar.m}월 ${chart.solar.d}일`,
    lunarTxt: chart.lunar ? `음력 ${chart.lunar.y}년 ${chart.lunar.m}월 ${chart.lunar.d}일${chart.lunar.leap ? ' (윤달)' : ''}` : '',
    hourTxt: chart.hourKnown ? hourLabel(chart.solar.hour) : '시간 모름',
    gender: chart.gender === 'm' ? '남' : '여',
  };

  // ── ① 나의 타고난 본질 ────────────────────────
  const dayElKo = ELEM_PRESC[chart.dayMaster.el].ko;
  const balanceLine = chart.strong
    ? `나를 도와주는 기운이 ${chart.balance}%로 넉넉한 편이에요. 넘치는 ${dayElKo} 기운을 어디로 풀어내느냐가 이 사람 인생의 과제입니다.`
    : `나를 도와주는 기운이 ${chart.balance}%로 조금 모자란 편이에요. 나를 받쳐 주는 사람과 습관을 챙기는 것이 무엇보다 중요합니다.`;
  const maxEl = chart.count.indexOf(Math.max(...chart.count));
  const minEl = chart.count.indexOf(Math.min(...chart.count));
  const essence = {
    intro: `사주에서 ‘나’를 뜻하는 글자는 ${day.stemKo}(${ELEM_PLAIN[day.stemEl].split(' · ')[0]})예요. ${balanceLine} 여기에 태어난 날의 자리 ${day.branchKo}(${dayAnimal})가 생활의 결을 더합니다.`,
    items: [
      {
        key: 'personality', name: '성격과 기질', icon: 'sprout',
        paras: [...stemEssay.story, chart.strong
          ? '넉넉한 기운은 고집으로 굳기 쉬워요. 그래서 이 사주에는 “내가 맞아도 한 걸음 물러서기”가 특히 중요합니다.'
          : '모자란 기운은 몸과 마음의 피로로 먼저 나타나요. 그래서 이 사주에는 “쉬는 것을 먼저 일정에 넣기”가 특히 중요합니다.'],
        tip: stemEssay.care,
      },
      {
        key: 'love', name: '연애와 가족', icon: 'heart',
        paras: [...stemEssay.love, SPOUSE_PALACE[day.branch]],
        tip: LOVE_TIP[day.branchEl],
      },
      {
        key: 'work', name: '일과 직업', icon: 'star',
        paras: [
          ...stemEssay.work,
          `태어난 달의 자리는 ${monthSip}(${SIP_PLAIN[monthSip]})예요. ${SIPSEONG[monthSip] ? SIPSEONG[monthSip].def : ''} 쪽으로 사회의 문이 열리니, 그 결에 맞는 일을 고르면 훨씬 덜 힘듭니다.`,
        ],
        tip: `잘 맞는 일 · ${ilgan.fit.join(' · ')}`,
      },
      {
        key: 'money', name: '돈 모으는 습관', icon: 'coin',
        paras: [...stemEssay.money, moneyGrain(jaeCount)],
        tip: jaeCount === 0
          ? '현금과 자산을 눈에 보이는 곳에 묶어 두세요.'
          : (jaeCount >= 2 ? '들어오는 곳마다 통장을 나눠 두세요.' : '잘 되는 한 우물을 깊게 파세요.'),
      },
    ],
    elementSummary: `여덟 글자에서 ${ELEMENTS_KO[maxEl]} 기운이 ${chart.count[maxEl]}개로 가장 많고, ${ELEMENTS_KO[minEl]} 기운이 ${chart.count[minEl]}개로 가장 적어요. 가장 많은 기운은 이 사람의 무기이고, 가장 적은 기운은 채워 줄수록 삶이 편해지는 자리입니다.`,
  };

  // ── ② 2027년 총론 & 네 가지 운세 ────────────────
  const relSummary = sewoonRels.map(r => `${r.where} ${r.branchKo} — ${r.text}`).join(' ');
  const gmYearLine = gmHits.length
    ? `올해 ${gmFocus}에 걸린 빈자리가 자극을 받아요. 기대를 반으로 줄이면 오히려 편해지는 해입니다.`
    : '2027년의 기운은 내 빈자리 밖에서 움직여요. 비워 둔 자리보다 새로 들어오는 사람과 일에 마음이 갑니다.';
  const year2027 = {
    intro: [
      `2027년은 붉은 양의 해예요. 양은 여럿이 함께 풀을 뜯는 동물이라, 혼자보다 여럿이 어울릴 때 힘이 나는 해입니다. 하늘의 기운은 작은 불처럼 밝고, 땅의 기운은 기름진 밭처럼 품는 결이에요.`,
      SIP_YEAR_NOTE[sw.sip],
      SIP_YEAR_NOTE[sw.branchSip] + ' ' + gmYearLine,
      relSummary,
    ],
    halves,
    domains: [
      {
        key: 'money', name: '재물', icon: 'coin',
        paras: [...dom.money.paras, moneyYearLine(jaeCount, gmHits, sw, gmFocus)],
        tip: dom.money.tip, care: dom.money.care,
      },
      {
        key: 'work', name: '직장과 사업', icon: 'brief',
        paras: [...dom.work.paras, `올해 겉으로 드러나는 일은 ${labelOf(sw.sip)} 쪽이에요. ${SIPSEONG[sw.sip] ? SIPSEONG[sw.sip].year : ''}`],
        tip: dom.work.tip, care: dom.work.care,
      },
      {
        key: 'people', name: '인간관계', icon: 'people',
        paras: [...dom.people.paras, `올해 기운과 내 사주는 ${sewoonRels.map(r => `${r.type}(${r.where})`).join(', ')}로 얽혀요. ${sewoonRels[0].text}`],
        tip: dom.people.tip, care: dom.people.care,
      },
      {
        key: 'health', name: '건강', icon: 'leaf',
        paras: [...dom.health.paras, healthYearLine(chart, sewoonRels, dayElKo)],
        tip: dom.health.tip, care: dom.health.care,
      },
    ],
  };

  // ── ③ 세 가지 비법 ───────────────────────────
  const nayin = {
    name: ny.ko,
    img: ny.img,
    kw: ny.kw,
    items: ny.b.map(b => ({ k: b[0], v: b[1] })),
    peak: nyStory.peak,
    risk: nyStory.risk,
    tie: `올해는 ${OUTER_NAME[sw.sip]}예요. 이 기질의 장점을 밖으로 꺼낼수록 값이 되고, 안에만 두면 아깝게 남습니다.`,
    also: chart.pillars.filter(p => p.key !== 'day').map(p => `${p.label} ${p.nayin[1]}`),
    note: '납음은 60갑자를 두 개씩 짝지어 붙인 이름이에요. 같은 날짜라도 태어난 해·달·시의 납음이 달라서 기질의 결이 조금씩 갈립니다.',
  };

  const gongmang = {
    has: gmHits.length > 0,
    branchesKo: gm.map(b => `${BRANCHES_KO_LOCAL(b)}(${ANIMAL[b]})`).join(' · '),
    why: '공망은 ‘비어 있는 자리’라는 뜻이에요. 태어난 날의 간지를 열 개씩 묶어 세면 맨 끝에 두 글자가 짝을 못 지어 남는데, 그 두 글자가 내 여덟 글자 안에 들어 있으면 ‘채워도 잘 채워지지 않는 자리’로 봐요. 팔에 난 구멍이라기보다, 원래 주머니 하나가 비어 있는 셈입니다.',
    hits: gmPositions,
    focus: gmFocus,
    gains: gmHits.length
      ? [
        `내 사주의 ${gmHits.map(h => h.label).join('·')}가 빈자리예요. 이 자리는 ${gmFocus} — 여기서 크게 기대하면 서운해지기 쉬워요.`,
        '억지로 채우려 애쓰지 마세요. 집착을 조금 놓는 순간, 같은 자리가 오히려 편해지고 길이 보입니다.',
      ]
      : [
        '이 사주는 여덟 글자 안에 빈자리가 직접 걸리지 않았어요. 비우는 힘보다 채우는 힘이 앞섭니다.',
        '그래서 “해 볼 만한 일을 미루지 않는 것”이 이 사람에게는 가장 좋은 처방이에요.',
      ],
    fills: [
      `올해는 ${ELEM_PRESC[chart.yongEl].ko} 기운을 채우는 쪽이 실속이에요. ${ELEM_PRESC[chart.yongEl].color[0]} 계열 옷이나 소품, ${ELEM_PRESC[chart.yongEl].dir} 자리처럼 바로 해 볼 수 있는 것부터 시작하세요.`,
      sw.inGongmang
        ? '게다가 2027년의 기운이 내 빈자리와 똑같아요 — 빈자리에 물이 차는 해예요. 미뤄 둔 일이 뒤늦게 풀립니다.'
        : '2027년의 기운은 내 빈자리 밖에 있어요 — 올해 채워지는 건 빈자리가 아니라 실력과 사람입니다.',
    ],
    actions: gmHits.length
      ? [
        ['돈', '빈자리에 큰돈을 넣지 마세요. 보증 → 동업 → 선금 → 잘 모르는 투자 순서로 특히 위험해요.'],
        ['계약', '구두 약속은 반드시 문자나 계약서로 남기세요. 상대가 자꾸 다음으로 미루면 그게 신호예요.'],
        ['사람', '기대를 반으로 줄이면 마음이 편해져요. 연락이 뚝 끊기는 사람을 억지로 붙잡지 마세요.'],
      ]
      : [
        ['돈', '빈자리가 없으니 벌어 둔 돈은 생각보다 잘 남아요. 대신 관리만 소홀히 하지 마세요.'],
        ['계약', '확실한 것 하나를 골라 문서로 확정하는 게 이 사주의 방식이에요.'],
        ['사람', '사람에게 기대는 것도, 누군가의 기대를 받는 것도 이 사주에서는 자연스러워요. 다만 챙길 사람은 골라서 챙기세요.'],
      ],
    story: gmHits.length
      ? `2027년에는 ${gmFocus}에서 “왜 이렇게 안 풀리지” 싶은 장면이 한두 번 생길 수 있어요. 이를테면 열심히 도와준 사람이 고맙다는 말 없이 사라지거나, 계약 직전에 조건이 슬그머니 바뀌는 식이에요. 그럴 때 돈을 더 넣지 말고, 문서를 먼저 챙기세요.`
      : `2027년에는 미뤄 둔 일이 뜻밖에 풀리는 장면이 생겨요. 오래 연락이 없던 사람이 일을 가져오거나, 준비만 하던 서류가 통과되는 식이에요. 빈자리가 없으니 “일단 해 보자”가 이 해의 가장 좋은 전략입니다.`,
    note: '공망은 태어난 날의 간지가 속한 열 개 묶음에서 짝을 못 지은 두 글자로 계산합니다. 채우지 못한 자리이자, 집착을 비우면 트이는 자리예요.',
  };

  const se = SIPSEONG[sw.sip] ? SIPSEONG[sw.sip] : SIPSEONG['비견'];
  const sewoon = {
    outer: {
      name: OUTER_NAME[sw.sip],
      sip: sw.sip, sipPlain: SIP_PLAIN[sw.sip] || '',
      paras: SEWOON_STORY[sw.sip] || [],
      do: (SEWOON_YEAR_STEM[sw.sip] || {}).do || [],
      avoid: (SEWOON_YEAR_STEM[sw.sip] || {}).avoid || [],
    },
    inner: {
      name: INNER_NAME[sw.branchSip],
      sip: sw.branchSip, sipPlain: SIP_PLAIN[sw.branchSip] || '',
      unsung: UNSUNG[sw.unsung], unsungPlain: UNSUNG_PLAIN[UNSUNG[sw.unsung]] || '',
      paras: LAND_STORY[sw.branchSip] || [],
      do: (SEWOON_YEAR_LAND[sw.branchSip] || {}).do || [],
      avoid: (SEWOON_YEAR_LAND[sw.branchSip] || {}).avoid || [],
    },
    halves,
    rels: sewoonRels,
    bridge: `겉이 좋아도 속이 받쳐 주지 않으면 오래가지 않고, 겉이 눌려도 속이 받치면 남는 게 있습니다. 올해는 겉으로 ‘${OUTER_NAME[sw.sip]}’이 보이지만, 통장과 가정에서는 ‘${INNER_NAME[sw.branchSip]}’이 일어나요.`,
    note: '2027년은 하늘의 기운이 겉을, 땅의 기운이 속을 맡아요. 둘을 나눠 봐야 올해의 실속이 보입니다.',
  };

  // ── 용신 처방 ───────────────────────────────
  const yp = ELEM_PRESC[chart.yongEl];
  const thin = ELEM_PRESC[chart.thinEl];
  const outKo = ELEM_PRESC[(chart.dayMaster.el + 1) % 5].ko;
  const jaeKo = ELEM_PRESC[(chart.dayMaster.el + 2) % 5].ko;
  const prescription = {
    el: chart.yongEl, ko: yp.ko, theme: yp.theme, style: ELEM_STYLE[chart.yongEl],
    strong: chart.strong, balance: chart.balance,
    title: `${yp.ko} 기운을 곁에 두면 좋아요`,
    why: chart.strong
      ? `내 사주의 기운을 세어 보니 나를 도와주는 힘이 ${chart.balance}%로 넉넉한 편이에요. 넘치는 ${dayElKo} 기운은 그대로 두면 고집이나 과한 자신감으로 굳기 쉬워요. 그래서 ${outKo}(표현·재능)와 ${jaeKo}(돈·거래) 쪽으로 흘려보내는 게 먼저이고, 그중 이 사주에 가장 필요한 ${yp.ko} 기운을 보태면 균형이 맞습니다.`
      : `내 사주의 기운을 세어 보니 나를 도와주는 힘이 ${chart.balance}%로 조금 모자라요. 몸과 마음이 쉽게 지치는 편이라, 나를 받쳐 주는 기운 중에서 가장 얇은 ${yp.ko} 기운을 채우는 것이 이 사주의 처방이에요.`,
    short: chart.strong
      ? `나를 돕는 힘이 ${chart.balance}%로 넉넉해요. 넘치는 ${dayElKo} 기운은 ${outKo}·${jaeKo} 쪽으로 풀고, 필요한 ${yp.ko} 기운을 보태면 균형이 맞습니다.`
      : `나를 돕는 힘이 ${chart.balance}%로 모자라요. ${yp.ko} 기운을 채워 나를 받쳐 주는 게 처방입니다.`,
    thinNote: chart.thinEl === chart.yongEl ? '' : `이 사주에서 가장 얇은 기운은 ${thin.ko}이에요.`,
    howNote: '색, 방위, 음식은 미신 같은 처방이 아니라 하루에 한 번 나를 돌아보게 만드는 장치예요. 전부 다 할 필요 없이 한두 개만 골라 3주만 해 보세요.',
    color: yp.color, colorHex: yp.colorHex, dir: yp.dir, time: yp.time, num: yp.num,
    space: yp.space, act: yp.act, food: yp.food, item: yp.item,
  };

  // ── 대운 ────────────────────────────────────
  const daewoon = {
    forward: chart.daewoon.forward,
    startAge: chart.daewoon.startAge,
    list: chart.daewoon.list.map(d => ({
      ...d,
      ko: `${d.stemKo || ''}${d.branchKo || ''}`,
      sipPlain: SIP_PLAIN[d.sip] || '',
      unsungKo: UNSUNG[d.unsung],
      unsungPlain: UNSUNG_PLAIN[UNSUNG[d.unsung]] || '',
    })),
    note: chart.daewoon.forward
      ? '순행 — 월주에서 앞으로 흘러가는 흐름이에요.'
      : '역행 — 월주에서 뒤로 흐르는 흐름이에요.',
    plainNote: '대운은 10년마다 바뀌는 “큰 계절”이에요. 지금 내가 어느 계절에 서 있는지 알면, 무리할 때와 아낄 때를 구별할 수 있습니다.',
  };

  // ── 원국표(한자) — 접힌 영역에서만 ─────────────────
  const hanja = {
    pillars: chart.pillars.map(p => ({
      key: p.key, label: p.label, role: p.role,
      stemHanja: p.stemHanja, branchHanja: p.branchHanja,
      stemKo: p.stemKo, branchKo: p.branchKo,
      stemEl: p.stemEl, branchEl: p.branchEl,
      stemSip: p.key === 'day' ? '일간(나)' : p.stemSipseong,
      stemPlain: p.key === 'day' ? '나 자신' : (SIP_PLAIN[p.stemSipseong] || ''),
      branchSip: p.branchSipseong,
      branchSipPlain: SIP_PLAIN[p.branchSipseong] || '',
      unsung: UNSUNG[p.unsung],
      unsungPlain: UNSUNG_PLAIN[UNSUNG[p.unsung]] || '',
      hidden: p.hidden.map(hd => ({ hanja: hd.hanja, ko: hd.ko, sip: hd.sip, role: hd.role })),
      nayinHanja: p.nayin[0], nayinKo: p.nayin[1],
      gongmang: p.isGongmang,
    })),
    sewoonHanja: `${sw.stemHanja}${sw.branchHanja}`,
    nayinHanja: `${ny.h} ${ny.ko}`,
    gongmangHanja: gm.map(b => BRANCHES[b]).join(' '),
  };

  const unsungNote = {};
  for (const k of Object.keys(UNSUNG_TXT)) unsungNote[k] = UNSUNG_TXT[k][2];
  const sipLegend = Object.entries(SIPSEONG).map(([name, v]) => ({
    name, hanja: v.hanja, plain: v.plain, def: v.def,
  }));

  return {
    hero, essence, year2027,
    secrets: { nayin, gongmang, sewoon },
    prescription, months, daewoon,
    hanja, chart,
    elements: [0, 1, 2, 3, 4].map(el => ({
      el, ko: ELEMENTS_KO[el], hanja: ELEM_STYLE[el].hanja,
      plain: ELEM_PLAIN[el], count: chart.count[el], weight: chart.weight[el],
      style: ELEM_STYLE[el], weak: chart.count[el] === 0,
    })),
    totalCount: chart.count.reduce((a, b) => a + b, 0),
    unsungNote, sipLegend,
  };
}

// ── 문장 조각들 ────────────────────────────────────────
function moneyGrain(n) {
  if (n === 0) return '이 사주에는 돈을 담는 그릇(재성)이 겉으로 드러나지 않았어요. 벌이가 없어서가 아니라 돈이 ‘보이는 형태’로 잘 안 남는다는 뜻이에요. 통장, 현금, 자산처럼 눈에 보이는 곳에 먼저 묶어 두는 습관이 특히 중요합니다.';
  if (n === 1) return '돈을 담는 그릇이 하나 있는 사주예요. 한 우물에서 확실히 버는 힘이 있으니, 여러 곳으로 벌리기보다 잘 되는 하나를 깊게 파세요.';
  return `돈을 담는 그릇이 ${n}개 있는 사주예요. 돈이 여러 갈래로 들어올 수 있지만 그만큼 새는 곳도 많아요. 들어오는 곳마다 통장을 나눠 두면 실속이 남습니다.`;
}

function moneyYearLine(jaeCount, gmHits, sw, focus) {
  if (sw.inGongmang && gmHits.length) return `게다가 올해 기운이 내 빈자리와 똑같아요. ${focus}에서 미뤄 둔 돈이 뒤늦게 풀릴 수 있으니, 예전에 포기했던 정산이나 미수금을 한 번 확인해 보세요.`;
  if (gmHits.length) return `다만 ${focus}에 빈자리가 있어요. 큰돈을 넣기 전에 계약서와 상대를 한 번 더 확인하세요.`;
  if (jaeCount === 0) return '올해는 돈이 보이는 곳으로 들어오니, 들어온 즉시 자산으로 바꿔 두는 게 좋아요.';
  return '올해 벌어들인 돈을 어떻게 붙잡느냐가 핵심이에요. 들어오는 대로 쓰지 말고, 일정 비율을 먼저 떼어 두세요.';
}

function healthYearLine(chart, rels, dayElKo) {
  const hasChung = rels.some(r => r.type === '충');
  if (hasChung) return '몸에서는 자리가 흔들리는 신호가 먼저 와요. 잠과 허리, 무릎을 챙기고, 이사나 이직처럼 몸을 쓰는 일은 일정을 여유 있게 잡으세요.';
  if (chart.strong) return `${dayElKo} 기운이 넉넉해서 에너지는 좋지만, 그 힘으로 무리하기 쉬워요. 일주일에 하루는 아무 일도 잡지 않는 날로 남겨 두세요.`;
  return `${dayElKo} 기운이 조금 모자라서 피로가 쌓이기 쉬운 해예요. 잠을 보약처럼 챙기고, 기운을 빼는 사람과 일을 멀리하세요.`;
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

function hourLabel(hour) {
  const map = { 23: '자시', 0: '자시', 2: '축시', 4: '인시', 6: '묘시', 8: '진시', 10: '사시', 12: '오시', 14: '미시', 16: '신시', 18: '유시', 20: '술시', 22: '해시' };
  return map[hour] || '';
}

function BRANCHES_KO_LOCAL(b) {
  return ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'][b];
}

const SEASON = ['입춘·봄의 문턱', '봄', '늦봄', '초여름', '여름', '한여름', '초가을', '가을', '늦가을', '초겨울', '겨울', '겨울 끝'];

const MONTH_MOOD = {
  '寅': '시작과 발아 — 새로 벌이기 좋은 달',
  '卯': '성장과 확장 — 사람이 늘어나는 달',
  '辰': '전환과 정리 — 흙이 물을 머금는 달',
  '巳': '열기와 확산 — 안이 드러나는 달',
  '午': '왕성과 절정 — 가장 뜨거운 달',
  '未': '매듭과 저장 — 한여름의 쉼표',
  '申': '결단과 수확 — 베어 들이는 달',
  '酉': '완성과 마감 — 값이 매겨지는 달',
  '戌': '지킴과 수축 — 담을 쌓는 달',
  '亥': '비움과 회복 — 물이 차오르는 달',
  '子': '고요와 설계 — 밤이 가장 긴 달',
  '丑': '축적과 인내 — 땅이 얼어 있는 달',
};

// 세운의 챙길 것/피할 것 (정미년 고정)
const SEWOON_YEAR_STEM = {
  비견: { do: ['내 이름으로 새 일을 시작하기', '실력으로 증명할 자리에 지원하기'], avoid: ['동업이나 공동명의로 시작하기', '친구와 같은 일을 두고 경쟁하기'] },
  겁재: { do: ['사람 만나 판 벌이기', '쓸 돈의 한도를 먼저 정해 두기'], avoid: ['보증과 공동투자', '지인에게 돈 빌려주기'] },
  식신: { do: ['작업물과 포트폴리오를 밖으로 내놓기', '맛있는 것 챙겨 먹고 몸 돌보기'], avoid: ['편한 것에 기대어 미루기', '과식과 야식'] },
  상관: { do: ['실력이 드러나는 무대에 서기', '중요한 말은 문자와 문서로 남기기'], avoid: ['윗사람과 정면 언쟁', '기관이나 회사와 말로 승부하기'] },
  편재: { do: ['거래처와 고객을 직접 만나기', '발품 팔아 새 판로 찾기'], avoid: ['한 곳에 몰빵하기', '수입보다 큰 확장'] },
  정재: { do: ['계약과 정산서를 직접 확인하기', '저축과 적립을 자동으로 걸기'], avoid: ['말로만 하는 거래', '애매한 지분과 수익 약속'] },
  편관: { do: ['책임 있는 자리를 맡아 버티기', '자격과 전문성 하나 더 붙이기'], avoid: ['무리한 일정', '몸 상태를 참고 버티기'] },
  정관: { do: ['시험, 평가, 인허가에 도전하기', '공식 문서와 계약 챙기기'], avoid: ['규칙을 대충 넘기기', '눈치 보며 결정 미루기'] },
  편인: { do: ['기술과 자격 공부 시작하기', '남들이 안 보는 자료 파기'], avoid: ['사람 끊고 혼자만 파기', '의심만 하고 시작 안 하기'] },
  정인: { do: ['지원사업과 공모전에 넣기', '도와주는 사람에게 먼저 인사하기'], avoid: ['받기만 하고 결정 미루기', '서류 마감 놓치기'] },
};

const SEWOON_YEAR_LAND = {
  비견: { do: ['내 몫을 숫자로 정리하기', '내 자리에서 실력을 쌓기'], avoid: ['동업으로 시작하기', '형제나 친구와 재산 얘기 꺼내기'] },
  겁재: { do: ['고정 지출을 먼저 줄이기', '현금 흐름을 매달 확인하기'], avoid: ['보증', '큰 지출과 충동구매'] },
  식신: { do: ['꾸준히 만든 것을 마무리하기', '제때 밥 먹고 재우기'], avoid: ['성과를 서두르기', '몸을 혹사하기'] },
  상관: { do: ['작품과 콘텐츠로 말하기', '감정이 올라오면 하루 묵혔다 보내기'], avoid: ['SNS에 감정 올리기', '남 뒷담화'] },
  편재: { do: ['실물 자산 공부하기', '거래처와 관계 챙기기'], avoid: ['빚내서 투자하기', '확실하지 않은 부동산 계약'] },
  정재: { do: ['저축과 적립 늘리기', '쓸 곳엔 시원하게 쓰기'], avoid: ['지나친 절약으로 관계 상하게 하기', '숨은 지출 만들기'] },
  편관: { do: ['건강 검진 예약하기', '일의 우선순위 줄이기'], avoid: ['밤샘과 과로', '아픈 걸 참고 넘기기'] },
  정관: { do: ['직책과 계약 조건을 문서로 받기', '평가를 미리 준비하기'], avoid: ['구두 약속만 믿기', '규정 위반'] },
  편인: { do: ['걷기와 운동으로 머리 비우기', '배운 것을 하나씩 써먹기'], avoid: ['혼자 새벽까지 생각하기', '시작만 하고 접기'] },
  정인: { do: ['자격과 학위 준비하기', '문서를 정리해 두기'], avoid: ['도움만 기다리기', '미루는 버릇'] },
};
