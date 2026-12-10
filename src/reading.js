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
import { STAMP, SCENE, SCENE_MOVE, RELATION, CONCERN_QUESTION, SABOTAGE_FIX, CONCERN_PLAN } from './essence.js';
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

// ── 고민별 무료 티저 — 고민 칩을 누르면 무료 영역에서도 이 세 줄이 통째로 바뀐다 ──
const TEASER_KICKER = {
  money: '먼저 통장부터',
  work: '먼저 자리부터',
  love: '먼저 사람부터',
  health: '먼저 몸부터',
};
const TEASER_WHY = {
  money: '잠금 안에서 새는 돈 세 곳과 돈이 붙는 달 두 곳을 순서대로 짚어요.',
  work: '잠금 안에서 자리가 흔들리는 달과 내 이름을 걸 자리를 순서대로 짚어요.',
  love: '잠금 안에서 마음이 붙는 달과 선을 그어야 할 자리를 짚어요.',
  health: '잠금 안에서 몸이 먼저 지치는 달과 회복되는 달을 짚어요.',
};

// ── 고민별 함정 렌즈 — 기본 함정에 고민 기준 한 줄을 덧붙인다 ──
const TRAP_LENS = {
  money: m => `돈으로 보면 이 함정이 그대로 ‘새는 돈’이에요. ${m}월에 큰 결제·보증·동업 이야기가 나오면 하루만 미루세요.`,
  work: m => `일로 보면 이 함정이 ‘자리를 잃는 지점’이에요. ${m}월엔 말로 승부하지 말고 결과로 남기세요.`,
  love: m => `인연으로 보면 이 함정이 ‘관계가 끊기는 지점’이에요. ${m}월엔 서운한 말을 그날 안에 꺼내세요.`,
  health: m => `건강으로 보면 이 함정이 ‘몸이 먼저 멈추는 지점’이에요. ${m}월엔 일정을 하나 줄이고 잠을 먼저 챙기세요.`,
};

// ── 자폭 버튼을 고민에 맞춰 다시 줄 세우기 ──
// 0 = 돈이 샐 때 · 1 = 일이 엎어질 때 · 2 = 사람이 끊길 때 (열 가지 기질 모두 같은 세 자리)
const BOMB_ORDER = {
  money: [0, 1, 2],
  work: [1, 0, 2],
  love: [2, 0, 1],
  health: [1, 2, 0],
};
const BOMB_REL = { money: [0], work: [1], love: [2], health: [1] };
const BOMB_LENS = {
  money: {
    0: '돈 고민이면 이게 첫 번째 버튼이에요. 이번 달 카드값·정기결제부터 눈으로 확인하세요.',
    1: '돈은 일에서도 새요. “내가 하면 되지”로 떠안은 일이 다음 달 청구서로 옵니다.',
    2: '사람에게 쓰는 돈이 여기서 정해져요. “이번만”이 두 번 반복되면 그건 고정지출이에요.',
  },
  work: {
    0: '일 고민이면 돈이 새는 순간이 곧 신뢰가 깎이는 순간이에요. 결재 전에 한 번만 물어보세요.',
    1: '일 고민의 핵심 버튼이에요. 혼자 다 떠안는 순간 자리는 안 올라가요.',
    2: '일에서 사람이 끊기면 다음 기회도 같이 끊겨요. 문 닫기 전에 한 번은 말하세요.',
  },
  love: {
    0: '인연 고민이면 돈 이야기가 관계를 먼저 상하게 해요. 같이 쓰는 돈은 말로 정하고 시작하세요.',
    1: '인연 고민이면 일이 바쁠수록 관계가 뒤로 밀려요. 바쁜 주에도 짧은 연락 하나는 남기세요.',
    2: '인연 고민의 핵심 버튼이에요. 말없이 문을 닫으면 상대는 이유를 몰라요.',
  },
  health: {
    0: '건강 고민이면 돈 걱정이 잠을 먼저 가져가요. 밤에 결제 앱은 닫고 아침에 보세요.',
    1: '건강 고민의 핵심 버튼이에요. 몸이 보내는 신호를 “이번만”으로 넘기지 마세요.',
    2: '마음 건강은 관계에서 먼저 지쳐요. 참는 대신 그날 짧게 말하세요.',
  },
};

// ── 치트키를 고민에 맞춰 읽기 ──
const CHEAT_HINT = {
  money: '치트키를 ‘수입이 남는 조건’으로만 골라 쓰세요. 오늘 바로 쓸 수 있는 하나면 충분해요.',
  work: '치트키를 ‘내가 앞에 나설 때 값이 붙는 조건’부터 쓰세요. 나머지는 그다음이에요.',
  love: '치트키를 ‘사람이 내 곁에 남는 조건’부터 쓰세요. 관계는 그 위에 쌓입니다.',
  health: '치트키를 ‘매일 반복해도 안 지치는 조건’부터 쓰세요. 몸이 버텨야 나머지가 됩니다.',
};
const CHEAT_KW = {
  money: ['돈', '수입', '값', '결제', '통장', '자산', '적립', '실속'],
  work: ['일', '자리', '경력', '판', '무대', '실력', '약속', '신뢰', '집중', '판단', '기획'],
  love: ['사람', '관계', '인연', '연결', '소개', '부드러', '솔직', '품'],
  health: ['루틴', '잠', '쉬', '회복', '반복', '충전', '체력', '몸'],
};
const CHEAT_DEFAULT = { money: 0, work: 0, love: 2, health: 1 };

// ── 달마다 ‘고민 기준’ 한 줄 — [좋고 나쁨, 문장] ──
const MONTH_LENS = {
  money: (sip, rels) => {
    if (rels.includes('충')) return ['bad', '계약이 틀어지기 쉬운 기운'];
    if (sip === '정재' || sip === '편재') return ['good', '돈이 직접 들어오는 기운'];
    if (sip === '겁재' || sip === '비견') return ['bad', '지출이 같이 커지는 기운'];
    if (sip === '식신' || sip === '상관') return ['good', '만들어 둔 것이 값이 되는 기운'];
    if (sip === '정관' || sip === '편관') return ['flat', '책임과 지출이 함께 오는 기운'];
    return ['flat', '준비가 돈으로 바뀌는 기운'];
  },
  work: (sip, rels) => {
    if (rels.includes('충')) return ['bad', '자리가 흔들리기 쉬운 기운'];
    if (sip === '정관' || sip === '편관') return ['good', '평가와 책임이 걸리는 기운'];
    if (sip === '식신' || sip === '상관') return ['good', '솜씨가 밖으로 드러나는 기운'];
    if (sip === '정인' || sip === '편인') return ['good', '배움과 문서가 붙는 기운'];
    if (sip === '정재' || sip === '편재') return ['good', '성과가 숫자로 남는 기운'];
    return ['bad', '경쟁이 붙는 기운'];
  },
  love: (sip, rels) => {
    if (rels.includes('육합') || rels.includes('삼합')) return ['good', '사람이 붙는 기운'];
    if (rels.includes('충')) return ['bad', '부딪히기 쉬운 기운'];
    if (rels.includes('해') || rels.includes('파')) return ['bad', '말이 얽히기 쉬운 기운'];
    if (sip === '식신' || sip === '상관') return ['good', '표현이 통해 마음이 오가는 기운'];
    if (sip === '정관' || sip === '편관') return ['flat', '예의와 기준이 중요해지는 기운'];
    if (sip === '정재' || sip === '편재') return ['good', '만남이 늘어나는 기운'];
    return ['flat', '서로의 선이 부딪히는 기운'];
  },
  health: (sip, rels) => {
    if (rels.includes('충')) return ['bad', '몸이 흔들리기 쉬운 기운'];
    if (sip === '정인' || sip === '편인') return ['good', '몸을 채우는 기운'];
    if (sip === '정관' || sip === '편관') return ['bad', '긴장이 몸에 쌓이는 기운'];
    if (sip === '식신' || sip === '상관') return ['flat', '먹고 쓰는 기운'];
    if (sip === '정재' || sip === '편재') return ['flat', '바쁘게 돌아다니는 기운'];
    return ['bad', '과로가 붙는 기운'];
  },
};

function cheatPick(cheat, concern) {
  let pick = CHEAT_DEFAULT[concern] ?? 0;
  let bestScore = 0;
  cheat.forEach((x, i) => {
    const t = `${x.k} ${x.h} ${x.t}`;
    const s = CHEAT_KW[concern].reduce((a, word) => a + (t.split(word).length - 1), 0);
    if (s > bestScore) { bestScore = s; pick = i; }
  });
  return pick;
}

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
  return '숨 고르며 가는 편';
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
    if (sip === '정관' || sip === '편관') d -= 0.8;
    if (sip === '겁재') d -= 0.4;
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
      extra: MONTH_EXTRA[BRANCHES[mo.branch]] || '',
      act: stars <= 2 ? info.tip : info.caution,
      todo: stars <= 2 ? `대신 이 달엔 ${info.tip}` : `이 달엔 ${info.caution}`,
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

  // 고민 기준으로 달마다 한 줄 — 타이밍 카드가 고민에 맞춰 다르게 읽히게
  const cBestSet = new Set(cBest.map(m => m.order));
  const cWorstSet = new Set(cWorst.map(m => m.order));
  const dkey = concernKey === 'love' ? 'people' : concernKey;
  for (const m of months) {
    const [tone, lens] = MONTH_LENS[concernKey](m._sip, m.rels);
    const inBest = cBestSet.has(m.order), inWorst = cWorstSet.has(m.order);
    m.lense = lens;
    m.tone = tone;
    if (inBest && tone !== 'bad') m.verdict = '공략 달';
    else if (inBest) m.verdict = '공략 후보';
    else if (inWorst && tone !== 'good') m.verdict = '조심 달';
    else if (inWorst) m.verdict = '조심 후보';
    else if (tone === 'good') m.verdict = '한 걸음 달';
    else if (tone === 'bad') m.verdict = '숨 고르는 달';
    else m.verdict = '지나가는 달';
    m.why = `${concernInfo.emoji} ${concernInfo.short} 기준 ${m.verdict} — ${m.lense}`;
  }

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
    el: chart.dayMaster.el,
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
    tip: '잠금 안에서는 당신이 어디서 새는지, 어디서 두 배로 나가는지를 순서대로 짚어요.',
  };

  // ── 본질 부검 — 태어난 날의 기질을 일상 비유로 ─────────
  const st = STAMP[chart.dayStem];
  const road = SCENE[group];
  const trap = TRAP[group];
  const identity = {
    tag: st.tag,
    title: chart.strong ? st.title : st.titleLow,
    sub: chart.strong ? st.sub : st.subLow,
    tank: chart.strong ? st.tankFull : st.tankLow,
    balance: chart.balance,
    fuel: '이 사람의 힘은 칭찬이 아니라 ‘해냈다는 느낌’에서 나와요. 하루에 작은 완료를 하나씩 만들면 하루가 확 가벼워져요.',
  };
  const mask = {
    outer: st.mask.outer, inner: st.mask.inner,
    bridge: '이 두 사람이 하루에도 몇 번씩 오가요. 밖에서 웃느라 쓴 힘을 집에서 되찾지 못하면 다음 날 가면이 더 두꺼워지고, 그만큼 혼자 있을 때 더 지쳐요.',
    clash: (RELATION[chart.dayStem] || {}).clash || '',
    breakAt: (RELATION[chart.dayStem] || {}).breakAt || '',
  };
  const fixes = SABOTAGE_FIX[chart.dayStem] || [];
  const sabotage = st.sabotage.map((x, i) => ({ k: x.k, h: x.h, t: x.t, fix: fixes[i] || '' }));
  const cheat = st.cheat.map(x => ({ k: x.k, h: x.h, t: x.t }));

  // ── 무료로 보여 주는 부분 ───────────────
  const free = {
    yearLine: YEAR_ONELINE[group],
    outer: `2027년 남들 눈에 보이는 건 ‘${OUTER_NAME[sw.sip]}’, 통장과 가정에 남는 건 ‘${INNER_NAME[sw.branchSip]}’이에요.`,
    trap: {
      title: trap.title,
      text: `${trap.text} 특히 ${worst[0].m}월(${worst[0].range})에 이 함정이 크게 열려요.`,
      month: `${worst[0].m}월`,
      lens: TRAP_LENS[concernKey](worst[0].m),
    },
    // 고민 칩을 누를 때마다 통째로 바뀌는 무료 티저 — 제목·한 줄 진단·맛보기 이유
    teaser: {
      kicker: TEASER_KICKER[concernKey],
      title: `${concernInfo.emoji} ${concernInfo.label} — ${DOMAIN_LINE[group][dkey]}.`,
      score: domScores[dkey],
      line: firstSentence(CONCERN_TAKE[group][concernKey]),
      why: TEASER_WHY[concernKey],
    },
    concern: concernInfo,
    tip: '잠금 안에서는 당신이 어디서 새는지, 어디서 두 배로 나가는지를 순서대로 짚어요.',
  };

  // ── ① 내 고민 맞춤 ───────────────────────────
  const concern = {
    key: concernKey,
    emoji: concernInfo.emoji,
    label: concernInfo.label,
    short: concernInfo.short,
    q: concernInfo.q,
    score: domScores[dkey],
    kw: [GROUP_WORD[group][dkey], ...(DOMAIN_KW[dkey] || [])].slice(0, 3),
    headline: `${concernInfo.emoji} ${concernInfo.label} — ${DOMAIN_LINE[group][dkey]}.`,
    take: CONCERN_TAKE[group][concernKey],
    why: chart.strong
      ? `기운이 넉넉한 편이라 ${concernInfo.label} 문제도 ‘내가 하면 되지’로 밀어붙이다가, 한 번에 크게 새는 쪽이에요.`
      : `기운을 아껴 쓰는 편이라 ${concernInfo.label} 문제에서 먼저 지치는 쪽이에요. 작게 자주 확인하는 게 맞아요.`,
    do: CONCERN_DO[concernKey].do,
    avoid: CONCERN_DO[concernKey].avoid,
    plan: CONCERN_PLAN[concernKey],
    next: `아래 ② 자폭 버튼과 ③ 치트키에도 ${concernInfo.emoji} ${concernInfo.short} 기준 표시를 붙여 뒀어요. 위쪽 ‘내 고민’ 칩을 바꾸면 ①~⑤가 한 번에 다시 풀립니다.`,
    timing: {
      best: cBest,
      worst: cWorst,
      note: TIMING_NOTE[concernKey],
      diff: cBest[0].m !== best[0].m || cWorst[0].m !== worst[0].m,
      summary: `${TIMING_NOTE[concernKey].best.label}은 ${cBest.map(m => `${m.m}월`).join('·')}, ${TIMING_NOTE[concernKey].worst.label}은 ${cWorst.map(m => `${m.m}월`).join('·')}이에요. ${TIMING_NOTE[concernKey].best.act}`,
    },
  };

  // ── 자폭 버튼·치트키를 고민에 맞춰 다시 읽기 ─────
  const bombOrder = BOMB_ORDER[concernKey] || [0, 1, 2];
  const bombs = bombOrder.map((idx, pos) => ({
    ...sabotage[idx],
    no: pos + 1,
    rel: (BOMB_REL[concernKey] || []).includes(idx),
    lens: (BOMB_LENS[concernKey] || {})[idx] || '',
  }));
  const cheatTop = cheatPick(cheat, concernKey);

  // ── ② 피할 달 · 기회 달 (전체 흐름) ─────────────
  const timing = {
    best: best.map(monthCard),
    worst: worst.map(monthCard),
    bestNote: `${TIMING_NOTE[concernKey].best.label}이에요. ${TIMING_NOTE[concernKey].best.act}`,
    worstNote: `${TIMING_NOTE[concernKey].worst.label}이에요. ${TIMING_NOTE[concernKey].worst.act}`,
    line: `${worst.map(m => `${m.m}월`).join('·')}은 피하고, ${best.map(m => `${m.m}월`).join('·')}에 움직이세요.`,
    concernLine: `${concernInfo.emoji} ${concernInfo.label} 기준으로 다시 줄 세우면 ${TIMING_NOTE[concernKey].worst.label}은 ${cWorst.map(m => `${m.m}월`).join('·')}, ${TIMING_NOTE[concernKey].best.label}은 ${cBest.map(m => `${m.m}월`).join('·')}이에요.`,
    concernBest: cBest.map(monthCard),
    concernWorst: cWorst.map(monthCard),
  };

  // ── ③ 2027년 화학반응 — 나라는 사람 × 올해의 장면 ────────
  const chem = {
    tag: st.tag,
    roadName: road.name,
    road: road.text,
    collide: road.collide,
    open: `당신은 ‘${st.tag}’. 그런 당신에게 2027년은 ‘${road.name}’. 이 둘이 만나면 이렇게 돼요.`,
    note: SIP_YEAR_NOTE[sw.sip],
    move: SCENE_MOVE[group],
    peak: `힘이 잘 오르는 달이에요. 미뤄 둔 연락과 지원을 이 두 달에 몰아서 하세요. 여기서 건 일이 다음 계절까지 굴러갑니다.`,
    pit: `숨을 고르며 가야 하는 달이에요. 새로 시작하지 말고, 이미 벌인 일을 정리하는 데만 쓰세요. 큰 지출은 이 두 달을 피하는 게 좋아요.`,
  };
  chem.first = `상반기는 ${halves.first.phrase}이에요. ${halves.first.phrase.includes('숨 고르') ? '먼저 숨을 고르고 시작하세요. 급하게 나서면 반드시 어딘가에서 다시 멈춰요.' : '이 구간에서는 조금 서둘러도 괜찮아요. 다만 앞사람과 거리를 두는 건 잊지 마세요.'}`;
  chem.second = `하반기는 ${halves.second.phrase}이에요. ${halves.advice}`;

  // ── 네 가지 운세 (한 줄 요약) ───────────────────
  const domains = [
    { key: 'money', name: '재물', icon: 'coin', score: domScores.money, line: DOMAIN_LINE[group].money, tip: dom.money.tip },
    { key: 'work', name: '직장·사업', icon: 'brief', score: domScores.work, line: DOMAIN_LINE[group].work, tip: dom.work.tip },
    { key: 'people', name: '인간관계', icon: 'people', score: domScores.people, line: DOMAIN_LINE[group].people, tip: dom.people.tip },
    { key: 'health', name: '건강', icon: 'leaf', score: domScores.health, line: DOMAIN_LINE[group].health, tip: dom.health.tip },
  ];
  const manual = [
    { k: '연애', t: `${firstSentence(stemEssay.love[0])} ${SPOUSE_PALACE[day.branch]}` },
    { k: '일', t: `잘 맞는 자리는 ${ilgan.fit.join(', ')} 쪽이에요. ${firstSentence(stemEssay.work[0])}` },
    { k: '돈', t: firstSentence(stemEssay.money[0]) },
    { k: '몸', t: chart.strong ? '기운이 넘치는 편이라 무리로 버팁니다. 잠을 줄이면 그 힘이 오히려 독이 돼요.' : '기운을 아껴 쓰는 편이라 쉽게 지칩니다. 쉬는 시간을 일정에 먼저 넣으세요.' },
  ];

  const year = {
    score: totalScore,
    kw: [GROUP_WORD[group].money, GROUP_WORD[group].work, GROUP_WORD[group].health],
    headline: `${free.yearLine}`,
    outer: OUTER_NAME[sw.sip],
    inner: INNER_NAME[sw.branchSip],
    halves,
    note: SIP_YEAR_NOTE[sw.sip],
    move: SCENE_MOVE[group],
  };

  // ── 처방 (한 줄) ───────────────────────────
  const yp = ELEM_PRESC[chart.yongEl];
  const yongName = ELEM_NAME[chart.yongEl];
  const prescription = {
    el: chart.yongEl,
    color: yp.color, colorHex: yp.colorHex, dir: yp.dir, time: yp.time, num: yp.num,
    act: yp.act[0], food: yp.food[0], space: yp.space[0], item: yp.item[0],
    short: chart.strong
      ? `기운이 ${chart.balance}%로 넉넉해요. 넘치는 힘은 일로 풀고, ${yongName} 기운을 곁에 두면 균형이 맞아요.`
      : `기운이 ${chart.balance}%로 모자라요. ${yongName} 기운을 채워 나를 받쳐 주는 게 처방이에요.`,
    note: RX_NOTE,
  };

  const intro = {
    bomb: '자폭은 성격이 나빠서가 아니라, 지칠 때마다 같은 순서로 무너지기 때문에 생겨요. 그래서 패턴을 알면 미리 멈출 수 있어요.',
    cheat: '치트키는 재능이 아니라 조건이에요. 조건이 맞으면 같은 사람이 두 배로 나가고, 안 맞으면 반도 못 내요.',
    timing: '큰일은 예고 없이 오지 않아요. 대개 사람이 지치는 달, 돈이 크게 움직이는 달에 몰려서 와요.',
    closing: `${stemEssay.care} 이 한 줄만 저장해 두고, 결정이 흔들릴 때 꺼내 보세요. 그리고 달력에 표시한 세 달만 지키면 나머지는 잊어도 괜찮아요.`,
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
    hero, free, identity, mask, sabotage, bombs, cheat, cheatTop, cheatHint: CHEAT_HINT[concernKey], chem, manual, intro, concern, timing, year, domains, months, prescription,
    hanja, chart, unsungNote, sipLegend,
    elements: [0, 1, 2, 3, 4].map(el => ({
      el, ko: ELEMENTS_KO[el], plain: ELEM_PLAIN[el],
      count: chart.count[el], weight: chart.weight[el], style: ELEM_STYLE[el],
    })),
    meta: { gmFocus, gmHits: gmHits.length, hourKnown: chart.hourKnown, sewoon: { outer: OUTER_NAME[sw.sip], inner: INNER_NAME[sw.branchSip] } },
  };
}

function monthCard(m) {
  return {
    m: m.m, range: m.range, stars: m.stars, weather: m.weather, tag: m.tag, line: m.line, act: m.act,
    verdict: m.verdict, lense: m.lense, why: m.why,
  };
}

const ANIMAL_LOCAL = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];
