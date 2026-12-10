// ───────────────────────────────────────────────────────────────
//  해석 조립 — 계산 결과(chart) + 세 가지 선택(answers)을 한 장으로 엮는다
//  · 사주: 일간 10 × 신강·신약 2 × 가장 센 십성 묶음 5 = 100
//  · 선택: 관계 반응 4 × 압박 반응 4 × 결정 방식 4 = 64
//  · 두 층은 섹션마다 다른 축으로 맞물린다(①은 관계, ②는 결정, ③은 압박)
//  · 본문에는 한자·전문 용어를 쓰지 않는다 (원국표 접힘 영역만 예외)
// ───────────────────────────────────────────────────────────────
import { sewoonMonths, BRANCHES, ELEMENTS_KO, UNSUNG } from './engine.js';
import {
  ILGAN, SIPSEONG, UNSUNG_TXT, ELEM_PRESC, GONGMANG_POS,
  WEATHER, ELEM_STYLE, SIP_PLAIN, UNSUNG_PLAIN, ELEM_PLAIN,
} from './content.js';
import { STEM_ESSAY, YEAR_GROUP, YEAR_DOMAIN, OUTER_NAME, INNER_NAME, MONTH_EXTRA, SIP_YEAR_NOTE } from './essay.js';
import { STAMP, SCENE, RELATION } from './essence.js';
import {
  STEM_ONELINE, YEAR_ONELINE, TRAP, CONCERN_TAKE, CONCERN_DO_GROUP, CONCERN_DO_AXIS,
  DOMAIN_LINE, GROUP_WORD, TIMING_NOTE, RX_NOTE,
} from './digest.js';
import {
  QUESTIONS, PSY, CONTACT, STEM_ECHO, DOMAIN_PSY, BOMB_LENS,
  TRAP_PSY, TIMING_PSY, BOMB_BASE_ORDER, GROUP_BOMB, CHEAT_KW_BY_DECIDE,
  CHEAT_HINT, SAJU_NATURAL, AXIS_BRIDGE, AXIS_NEAR, BOMB_MONEY, BOMB_WORK, BOMB_PEOPLE,
  YEAR_COLLIDE, FLAVOR, NAT_TAIL,
} from './synapse.js';
import {
  SEASON_Q, EL_KO, REL_Q, REL_ACTION, BAND_Q, GROUP_Q, Q_TITLE, SIP_MONTH,
  BRANCH_REL, ROLE_TITLE, STRONG_LEAD, TEASE_TELL, TEASE_HOOK, FUEL, MASK_BRIDGE,
  GROUP_PLAIN, CAL_NOTE, FLAVOR_TAIL,
} from './flow.js';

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
const SIP_GROUP = {
  비견: '비겁', 겁재: '비겁', 식신: '식상', 상관: '식상',
  편재: '재성', 정재: '재성', 편관: '관성', 정관: '관성', 편인: '인성', 정인: '인성',
};

const GONGMANG_FOCUS = {
  year: '부모·집안·윗사람 쪽',
  month: '직장·중간 기반 쪽',
  day: '배우자·내 자리 쪽',
  hour: '자식·말년·결과 쪽',
};

const SEASON = ['입춘·봄의 문턱', '봄', '늦봄', '초여름', '여름', '한여름', '초가을', '가을', '늦가을', '초겨울', '겨울', '겨울 끝'];
const HALF_NAME = ['상반기(2~7월)', '하반기(8월~다음 해 1월)'];
const BRANCH_KO = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];

// 월지·시지(태어난 달·때)가 자주 머무는 장면 — 같은 일간·같은 답이어도
// 월·시간이 다르면 이 줄이 갈린다. 구체적인 일상 장면만 쓰고, 없는 사실을
// 지어내지 않는다. 의료·법률·투자 조언이 아니다.
const SCENE_BY_BRANCH = [
  '잠들기 전 이불 속에서, 오늘 있었던 일을 처음부터 다시 세어 보는 장면',
  '새벽에 눈이 떠져도 다시 잠들기보다, 조용히 내일 준비를 먼저 챙기는 장면',
  '아침에 일어나자마자 오늘의 제일 큰 일부터 손대는 장면',
  '점심시간에 혼자 밥을 먹으면서, 오전에 나눈 말을 곱씹는 장면',
  '오후에 미뤄 둔 서류가 책상 위에 쌓이고, 그중 하나를 골라 끝내는 장면',
  '해 질 무렵 카톡 답장을 쓰다가 말고, 보내기 전에 세 번을 다시 읽는 장면',
  '한낮에 약속이 몰려도, 그 사이사이 틈을 내서 혼자 숨을 고르는 장면',
  '저녁을 먹고 설거지를 하면서, 오늘 쓴 돈을 머릿속으로 더해 보는 장면',
  '저녁 7시에 집에 들어와 가방을 내려놓고, 오늘 할 일을 하나씩 지워 보는 장면',
  '밤 9시에 내일 입을 옷을 미리 꺼내 놓고, 알람을 두 개 맞추는 장면',
  '밤 10시에 불을 끄기 전, 내일 아침에 할 말을 머릿속으로 한 번 연습하는 장면',
  '사흘이 지나서야 지난 답장을 떠올리고, 답장을 보낼지 말지 고민하는 장면',
];

const GROUP_ADJ = {
  비겁: { money: -5, work: 2, people: 4, health: 2 },
  겁재: { money: -7, work: 0, people: 1, health: -1 },
  식상: { money: 3, work: 6, people: 2, health: 4 },
  재성: { money: 9, work: 4, people: 5, health: -2 },
  관성: { money: 3, work: 9, people: -2, health: -5 },
  인성: { money: -2, work: 3, people: 4, health: 1 },
};

const ELEM_NAME = ['나무', '불', '흙', '쇠', '물'];
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const magPhrase = (v, subject) => {
  if (v >= 6) return `${subject}에 크게 보태고`;
  if (v >= 3) return `${subject}에 보태고`;
  if (v >= 1) return `${subject}에 조금 보태고`;
  if (v === 0) return `${subject}에는 거의 닿지 않고`;
  if (v > -3) return `${subject}에서 조금 깎고`;
  if (v > -6) return `${subject}에서 깎고`;
  return `${subject}에서 크게 깎고`;
};
const firstSentence = t => {
  if (!t) return '';
  const i = t.indexOf('. ');
  return i > 0 ? t.slice(0, i + 1) : t;
};

function halfPhrase(avg) {
  if (avg >= 4.2) return '흐름이 아주 환한 편';
  if (avg >= 3.5) return '무난하게 풀리는 편';
  if (avg >= 2.8) return '오르내림이 있는 편';
  return '숨 고르며 가는 편';
}

// 계절 기운 ↔ 내 기운 — 생극 관계를 다섯 갈래로
function relKey(seasonEl, dayEl) {
  if (seasonEl === dayEl) return 'same';
  if ((dayEl + 1) % 5 === seasonEl) return 'out';
  if ((dayEl + 2) % 5 === seasonEl) return 'in';
  if ((seasonEl + 2) % 5 === dayEl) return 'press';
  return 'feed';
}

function bandOf(avg) {
  if (avg >= 4.2) return 'bright';
  if (avg >= 3.5) return 'fine';
  if (avg >= 2.8) return 'mixed';
  return 'low';
}

const REL_JOIN = { 육합: '정답게 붙어', 삼합: '힘을 합쳐', 충: '정면으로 부딪혀', 파: '금이 가서', 해: '어긋나서' };

// 점수 근거 문장에 쓰는 '왜' — 실제 계산에 들어간 네 값을 말로 푼다
function whyClause(v, subject) {
  if (v >= 6) return `${subject}에 크게 보태`;
  if (v >= 3) return `${subject}에 보태`;
  if (v >= 1) return `${subject}에 조금 보태`;
  if (v === 0) return `${subject}에는 거의 닿지 않`;
  if (v > -3) return `${subject}에서 조금 깎`;
  if (v > -6) return `${subject}에서 깎`;
  return `${subject}에서 크게 깎`;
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

// 가장 센 십성 묶음 — 월지(환경)에 무게를 크게 준다
function dominantGroup(chart) {
  const w = { 비겁: 0, 식상: 0, 재성: 0, 관성: 0, 인성: 0 };
  const add = (sip, v) => { if (SIP_GROUP[sip]) w[SIP_GROUP[sip]] += v; };
  for (const p of chart.pillars) {
    const stemW = p.key === 'month' ? 1.2 : 1;
    const branchW = p.key === 'month' ? 2.4 : (p.key === 'day' ? 1.8 : 1);
    if (p.key !== 'day') add(p.stemSipseong, stemW);
    add(p.branchSipseong, branchW);
    for (const hd of p.hidden) add(hd.sip, 0.3);
  }
  let best = '비겁';
  for (const k of Object.keys(w)) if (w[k] > w[best]) best = k;
  return best;
}

const AXIS_META = {
  contact: { no: '1', k: '친구의 답이 하루 비었을 때', domain: '사람' },
  stress: { no: '2', k: '발표 전날 자료가 날아갔을 때', domain: '압박' },
  decide: { no: '3', k: '모은 돈을 걸라는 제안 앞에서', domain: '결정' },
};

// 사주 쪽과 고른 답이 만나는 자리 — 두 쪽이 겹칠 때와 엇갈릴 때 생기는 일
const MIX = {
  contact: {
    align: '사주도 당신도 ‘{pick}’ 쪽이라 이 장면에서 망설임이 없고, 대신 같은 방식이 반복돼서 상대는 당신의 속도를 고칠 기회를 못 가져요.',
    clash: '같은 밤에도 ‘{pick}’ 쪽과 ‘{nat}’ 쪽이 번갈아 올라와서, 가까운 사람도 당신을 한쪽으로만 기억하지 못해요.',
  },
  stress: {
    align: '압박이 오면 사주도 당신도 ‘{pick}’ 쪽이라 그 자리에서 고민 없이 몸이 먼저 움직이고, 대신 그 방식이 굳어 다른 방법을 떠올리지 못해요.',
    clash: '일이 터진 직후엔 ‘{pick}’ 쪽으로 가지만 며칠 뒤엔 사주가 말하는 ‘{nat}’ 쪽이 남아서, 끝난 일을 다시 손대게 돼요.',
  },
  decide: {
    align: '결정 앞에서 사주도 당신도 ‘{pick}’이라 정하는 데 오래 걸리지 않고, 대신 정하고 나서도 같은 자리에서 다시 망설여요.',
    clash: '답을 달라면 ‘{pick}’에서 손이 나가지만 혼자 남으면 ‘{nat}’으로 마음이 돌아서서, 남들 앞에서 정한 것과 혼자 정한 것이 달라져요.',
  },
};

const ANSWER_DEFAULT = { contact: 'move', stress: 'solve', decide: 'safe' };

function normAnswers(a = {}) {
  const out = {};
  for (const q of QUESTIONS) {
    const key = a[q.id];
    out[q.id] = q.options.some(o => o.key === key) ? key : ANSWER_DEFAULT[q.id];
  }
  return out;
}

export function buildReading(chart, opts = {}) {
  const ans = normAnswers(opts.answers);
  const contact = ans.contact, stress = ans.stress, decide = ans.decide;

  const day = chart.pillars.find(p => p.key === 'day');
  const monthPillar = chart.pillars.find(p => p.key === 'month');
  const ilgan = ILGAN[chart.dayStem];
  const stemEssay = STEM_ESSAY[chart.dayStem];
  const st = STAMP[chart.dayStem];
  const sw = chart.sewoon;
  const group = YEAR_GROUP[sw.sip] || '비겁';
  const dom = YEAR_DOMAIN[group];
  const domGroup = dominantGroup(chart);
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
  const relAdj = {
    money: (relTypes.includes('육합') || relTypes.includes('삼합') ? 3 : 0) + (relTypes.includes('충') ? -5 : 0) + (relTypes.includes('파') ? -2 : 0),
    work: (relTypes.includes('육합') || relTypes.includes('삼합') ? 3 : 0) + (relTypes.includes('충') ? -6 : 0),
    people: (relTypes.includes('육합') || relTypes.includes('삼합') ? 4 : 0) + (relTypes.includes('충') ? -4 : 0) + (relTypes.includes('해') ? -3 : 0),
    health: (relTypes.includes('충') ? -6 : 0) + (relTypes.includes('파') ? -2 : 0),
  };

  // ── 달별 점수 (화면에는 사계절 4장 + 결정적 3달만 보여 준다) ──────
  const list = sewoonMonths(2027);
  const months = list.map((mo, i) => {
    const sip = sipOfMonth(chart.dayStem, mo.stem);
    const info = SIPSEONG[sip] || SIPSEONG['비견'];
    let score = 3;
    if (GIL.has(sip)) score += 0.6;
    if (sip === '비견' || sip === '겁재') score -= 0.6;
    const dRel = rels(day.branch, mo.branch);
    const mRel = rels(monthPillar.branch, mo.branch);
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
    const mainRel = ['충', '육합', '삼합', '파', '해'].find(t => dRel.includes(t)) || 'none';

    return {
      order: i,
      m: mo.m,
      d: mo.d,
      range: monthRange(list, i),
      season: SEASON[i % 12],
      stars,
      weather: { key: weather.key, name: weather.name, desc: weather.desc },
      score,
      tag: weather.desc,
      line: stars <= 2 ? info.caution : info.tip,
      todo: stars <= 2 ? `대신 이 달엔 ${info.tip}` : `이 달엔 ${info.caution}`,
      do: info.tip,
      avoid: info.caution,
      sip,
      mainRel,
      rels: [...dRel, ...mRel],
    };
  });

  // 상·하반기
  const firstAvg = months.slice(0, 6).reduce((a, m) => a + m.stars, 0) / 6;
  const secondAvg = months.slice(6).reduce((a, m) => a + m.stars, 0) / 6;
  const weakFirst = [...months.slice(0, 6)].sort((a, b) => a.stars - b.stars)[0];
  const weakSecond = [...months.slice(6)].sort((a, b) => a.stars - b.stars)[0];
  const halves = {
    first: { name: HALF_NAME[0], phrase: halfPhrase(firstAvg), avg: firstAvg.toFixed(1), weak: weakFirst },
    second: { name: HALF_NAME[1], phrase: halfPhrase(secondAvg), avg: secondAvg.toFixed(1), weak: weakSecond },
    advice: firstAvg < secondAvg
      ? `중요한 시작은 하반기로 미루고 상반기는 준비에 쓰세요 — 상반기에서 가장 흔들리는 달은 ${weakFirst.m}월이에요.`
      : `중요한 일은 상반기에 매듭짓고 하반기는 지키는 데 쓰세요 — 하반기에서 가장 흔들리는 달은 ${weakSecond.m}월이에요.`,
  };

  const byStars = [...months].sort((a, b) => (b.stars - a.stars) || (b.score - a.score) || (a.order - b.order));
  const best = byStars.slice(0, 2).sort((a, b) => a.order - b.order);
  const worst = [...byStars].reverse().filter(m => !best.includes(m)).slice(0, 2).sort((a, b) => a.order - b.order);

  // ── 사계절 네 장 — 계절 기운과 내 기운의 관계로 문장이 갈린다 ──────────
  const quarters = SEASON_Q.map(q => {
    const set = months.slice(q.from, q.to + 1);
    const avg = set.reduce((a, m) => a + m.stars, 0) / set.length;
    const rel = relKey(q.el, chart.dayMaster.el);
    const band = bandOf(avg);
    const head = `${q.key}(${q.months})은 ${EL_KO[q.el]} 기운이 도는 석 달이라 ${REL_Q[rel][chart.strong ? 'strong' : 'weak']}`;
    const bandLine = `${q.key} 석 달의 별은 ${set.map(m => m.stars).join('·')}개 — ${BAND_Q[band]}`;
    const top = [...set].sort((a, b) => (b.stars - a.stars) || (b.score - a.score) || (a.order - b.order))[0];
    const actLine = `${top.m}월엔 ${REL_ACTION[rel]}`;
    return {
      key: q.key,
      range: q.range,
      months: q.months,
      avg: avg.toFixed(1),
      stars: Math.round(avg),
      title: Q_TITLE[rel][chart.strong ? 'strong' : 'weak'],
      lead: head,
      bandLine,
      actLine,
      text: `${head} ${bandLine} ${actLine}`,
    };
  });

  // ── 결정적 세 달 — 가장 좋은 달 · 가장 조심할 달 · 돈이 움직이는 달 ────
  const bestM = byStars[0];
  const worstM = [...byStars].reverse()[0];
  const moneyM = byStars.find(m => m !== bestM && m !== worstM && (m.sip === '편재' || m.sip === '정재'))
    || byStars.find(m => m !== bestM && m !== worstM)
    || bestM;
  const decisiveOf = (m, role) => {
    const sm = SIP_MONTH[m.sip] || SIP_MONTH['비견'];
    const tail = role === 'best'
      ? (chart.strong
        ? `${m.m}월엔 미뤄 둔 연락과 지원을 한꺼번에 꺼내고, 그 달에 건 일은 다음 계절까지 그대로 밀고 가세요.`
        : `${m.m}월엔 미뤄 둔 연락과 지원 중 하나를 골라 이 달 안에 매듭지으세요.`)
      : role === 'worst'
        ? `${m.m}월엔 새로 벌이지 말고 이미 벌인 일만 정리하고, 큰 지출은 다음 달로 넘기세요.`
        : `${m.m}월엔 정산·계약·영업을 모아서 받은 돈이 오래 남게 하세요 — 조건은 그 자리에서 문서로 남기고요.`;
    return {
      role,
      title: ROLE_TITLE[role],
      m: m.m,
      range: m.range,
      stars: m.stars,
      weather: m.weather,
      text: `${BRANCH_REL[m.mainRel]}, ${sm.ph}이에요. ${STRONG_LEAD[`${chart.strong}_${role}`]} ${sm.act} ${tail}`,
      action: sm.act,
    };
  };
  const decisive = [decisiveOf(bestM, 'best'), decisiveOf(worstM, 'worst'), decisiveOf(moneyM, 'money')];


  // ── 점수 — 사주 축 + 선택 축을 함께 반영(같은 사주라도 답이 다르면 점수가 갈린다) ──
  const avgStars = months.reduce((a, m) => a + m.stars, 0) / 12;
  const axAdj = {
    money: { safe: -1, go: 2, data: 0, gut: 1 }[decide],
    work: { solve: 2, talk: 1, alone: -1, stall: -3 }[stress],
    people: { push: 0, hold: -1, move: 1, fold: -2 }[contact],
    health: { solve: -1, talk: 1, alone: -2, stall: -2 }[stress],
  };
  const EXTRA = { money: jaeCount * 2, work: gmHits.length ? -2 : 1, people: 0, health: chart.strong ? 1 : -1 };
  // 화면에는 항목을 세 개만 보여 준다 — 올해의 흐름 · 사주 · 고른 답 (기본 56 포함, 소수점 없음)
  const flowPts = Math.round(avgStars * 4);
  const partsOf = (key) => {
    const saju = GROUP_ADJ[group][key] + relAdj[key] + (EXTRA[key] || 0);
    const ansPts = axAdj[key] || 0;
    const raw = 56 + flowPts + saju + ansPts;
    return { flow: flowPts, saju, ans: ansPts, raw, score: clamp(raw, 45, 96) };
  };
  const domParts = {
    money: partsOf('money'), work: partsOf('work'),
    people: partsOf('people'), health: partsOf('health'),
  };
  const domScores = {
    money: domParts.money.score, work: domParts.work.score,
    people: domParts.people.score, health: domParts.health.score,
  };
  const totalScore = Math.round((domScores.money + domScores.work + domScores.people + domScores.health) / 4);

  // ── 점수 근거 — 화면에 같이 적어 '왜 이 점수인지'를 말로 남긴다 ─────
  const DKEY = { money: '돈', work: '일', people: '인연', health: '건강' };
  const DOM_REL = {
    money: { up: '돈이 잘 붙고', zero: '돈에는 크게 닿지 않고', down: '돈이 새기 쉽고' },
    work: { up: '일이 잘 풀리고', zero: '일에는 크게 닿지 않고', down: '일이 자주 흔들리고' },
    people: { up: '사람이 붙고', zero: '인연에는 크게 닿지 않고', down: '사람 사이가 엇갈리고' },
    health: { up: '몸이 편하게 가고', zero: '몸에는 크게 닿지 않고', down: '몸이 흔들리고' },
  };
  const DPR = {
    money: { safe: '잃을 걸 세어 보는 쪽', go: '해볼 만한 쪽', data: '끝까지 따지는 쪽', gut: '끌리는 쪽' },
    work: { solve: '손부터 움직이는 쪽', talk: '말하며 푸는 쪽', alone: '혼자 삭이는 쪽', stall: '내일로 넘기는 쪽' },
    people: { push: '한 번 더 보내는 쪽', hold: '나도 안 보내는 쪽', move: '까먹고 내 일 하는 쪽', fold: '조용히 접는 쪽' },
    health: { solve: '손부터 움직이는 쪽', talk: '말하며 푸는 쪽', alone: '혼자 삭이는 쪽', stall: '내일로 넘기는 쪽' },
  };
  const sign = v => (v > 0 ? 'up' : v === 0 ? 'zero' : 'down');
  const magLast = v => {
    if (v >= 6) return '크게 보태요';
    if (v >= 3) return '보태요';
    if (v >= 1) return '조금 보태요';
    if (v === 0) return '영향은 없어요';
    if (v > -3) return '조금 깎아요';
    if (v > -6) return '깎아요';
    return '크게 깎아요';
  };
  const AXIS_OF = { money: 'decide', work: 'stress', people: 'contact', health: 'stress' };
  const relWordFor = (key) => {
    const v = relAdj[key];
    if (v > 0) return '붙는 자리가 있어';
    if (v === 0) return '부딪히지도 붙지도 않아';
    if (relTypes.includes('충')) return '부딪히는 자리가 있어';
  if (relTypes.includes('파')) return '금이 가는 자리가 있어';
  return '어긋나는 자리가 있어';
  };

  const whyOf = (key) => {
    const ax = AXIS_OF[key];
    const pr = domParts[key];
    const p1 = `올해 기운이 ‘${GROUP_PLAIN[group]}’이라 ${magPhrase(GROUP_ADJ[group][key], DKEY[key])}`;
    const p2 = `2027년이 내 사주와 ${relWordFor(key)} ${DOM_REL[key][sign(relAdj[key])]}`;
    const p3 = `고른 답 ‘${DPR[key][ans[ax]]}’도 ${magLast(axAdj[key] || 0)}`;
    const tailTxt = pr.raw === pr.score ? `${pr.score}점` : `${pr.raw}점 → 최저·최고선에 맞춰 ${pr.score}점`;
    const calc = `흐름 ${pr.flow} · 사주 ${pr.saju} · 고른 답 ${pr.ans} (기본 56 포함) = ${tailTxt}`;
    return { why: `왜 ${pr.score}점이냐면 — ${p1}, ${p2}, ${p3}. 이 셋을 겹친 값이에요.`, calc };
  };

  // ── 표지 ────────────────────────────────────
  const hourAnimal = chart.hourKnown ? ANIMAL_LOCAL[chart.pillars.find(p => p.key === 'hour').branch] : null;
  const read = CONTACT[chart.dayStem][contact];
  // 사주가 이 자리에서 '기본으로' 하는 행동 — 고른 답과 견줄 기준이다(교차 판정의 엉킴 수정)
  const nat = SAJU_NATURAL[chart.dayStem];
  const natRead = CONTACT[chart.dayStem][nat.contact];
  // 강약·기운 묶음 보정 한 줄 — 같은 일간이라도 100가지 사주가 ①장에서 갈린다
  const natTail = (axis) => (NAT_TAIL[axis] && NAT_TAIL[axis][domGroup]
    ? NAT_TAIL[axis][domGroup][chart.strong ? 'strong' : 'weak'] || ''
    : '');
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
    tag: read.nick,
  };

  // ── 본질 — 기질은 그대로, '관계에서 드러나는 모습'은 고른 답이 정한다 ──
  const identity = {
    tag: read.nick,
    stemTag: st.tag,
    title: chart.strong ? st.title : st.titleLow,
    sub: chart.strong ? st.sub : st.subLow,
    tank: chart.strong ? st.tankFull : st.tankLow,
    balance: chart.balance,
    flavor: FLAVOR[domGroup] + FLAVOR_TAIL[chart.strong ? 'strong' : 'weak'],
    fuel: FUEL[chart.dayStem],
  };

  const mask = {
    outer: st.mask.outer,
    inner: st.mask.inner,
    bridge: chart.strong ? MASK_BRIDGE.true : MASK_BRIDGE.false,
    clash: (RELATION[chart.dayStem] || {}).clash || '',
    breakAt: (RELATION[chart.dayStem] || {}).breakAt || '',
  };

  // ── ① 시냅스 — 세 선택 × 사주 ───────────────────
  const stemEcho = STEM_ECHO[chart.dayStem];
  // 라벨은 다르지만 행동이 가까운 쌍이면 '엇갈림' 대신 그 차이를 설명한다
  const nearOf = (axis) => {
    const spec = AXIS_NEAR[axis];
    if (!spec) return '';
    const mine = [nat[axis], ans[axis]];
    const hit = (spec.pairs || []).find(p => mine.includes(p.pair[0]) && mine.includes(p.pair[1]));
    return hit
      ? hit.text
        .replace('{nat}', questionOption(axis, nat[axis]).label)
        .replace('{pick}', questionOption(axis, ans[axis]).label)
      : '';
  };
  const bridgeOf = (axis) => (nat[axis] === ans[axis]
    ? AXIS_BRIDGE[axis].align.replace('{nat}', questionOption(axis, nat[axis]).label).replace('{pick}', questionOption(axis, ans[axis]).label)
    : (nearOf(axis) || AXIS_BRIDGE[axis].clash
      .replace('{nat}', questionOption(axis, nat[axis]).label)
      .replace('{pick}', questionOption(axis, ans[axis]).label)));
  const lines = [
    {
      axis: 'contact',
      no: AXIS_META.contact.no,
      k: AXIS_META.contact.k,
      pick: questionOption('contact', contact).label,
      note: questionOption('contact', contact).note,
      psy: PSY.contact[contact].text,
      echoLabel: '사주가 이 자리에서 하는 쪽',
      echo: `${natRead.hit} ${natRead.cost} ${natTail('contact')}`,
      bridge: bridgeOf('contact'),
      mix: (nat.contact === contact || (nearOf('contact') && nat.contact !== contact)) ? '' : MIX.contact['clash']
        .replace('{nat}', questionOption('contact', nat.contact).label)
        .replace('{pick}', questionOption('contact', contact).label),
      align: nat.contact === contact,
      near: !!(nearOf('contact') && nat.contact !== contact),
    },
    {
      axis: 'stress',
      no: AXIS_META.stress.no,
      k: AXIS_META.stress.k,
      pick: questionOption('stress', stress).label,
      note: questionOption('stress', stress).note,
      psy: PSY.stress[stress].text,
      echoLabel: '사주의 기본값',
      echo: `${stemEcho.stress} ${natTail('stress')}`,
      bridge: bridgeOf('stress'),
      mix: (nat.stress === stress || (nearOf('stress') && nat.stress !== stress)) ? '' : MIX.stress['clash']
        .replace('{nat}', questionOption('stress', nat.stress).label)
        .replace('{pick}', questionOption('stress', stress).label),
      align: nat.stress === stress,
      near: !!(nearOf('stress') && nat.stress !== stress),
    },
    {
      axis: 'decide',
      no: AXIS_META.decide.no,
      k: AXIS_META.decide.k,
      pick: questionOption('decide', decide).label,
      note: questionOption('decide', decide).note,
      psy: PSY.decide[decide].text,
      echoLabel: '사주의 기본값',
      echo: `${stemEcho.decide} ${natTail('decide')}`,
      bridge: bridgeOf('decide'),
      mix: (nat.decide === decide || (nearOf('decide') && nat.decide !== decide)) ? '' : MIX.decide['clash']
        .replace('{nat}', questionOption('decide', nat.decide).label)
        .replace('{pick}', questionOption('decide', decide).label),
      align: nat.decide === decide,
      near: !!(nearOf('decide') && nat.decide !== decide),
    },
  ];
  const alignCount = lines.filter(l => l.align).length;

  const synapse = {
    name: read.nick,
    stemTag: st.tag,
    lines,
    alignCount,
    summary: (() => {
      const nearCount = lines.filter(l => l.near).length;
      const clashCount = 3 - alignCount - nearCount;
      const tally = [
        alignCount ? `${alignCount}개는 사주와 같은 쪽` : '',
        nearCount ? `${nearCount}개는 비슷하지만 결이 다르고` : '',
        clashCount ? `${clashCount}개는 사주와 다른 쪽` : '',
      ].filter(Boolean).join(', ');
      return alignCount >= 2
        ? `세 답 중 ${tally}이에요 — 겉과 속이 크게 다르지 않은 대신, 약점도 숨기지 못해요.`
        : `세 답 중 ${tally}이에요 — 그래서 스스로도 ‘내가 원래 이런 사람인가’ 싶을 때가 있어요.`;
    })(),
  };

  // ── 장면 한 줄 — 월지·시지 조합으로 갈리는 디테일 ──
  const hourPillar = chart.pillars.find(p => p.key === 'hour');
  const sceneLine = (() => {
    const mScene = SCENE_BY_BRANCH[monthPillar.branch] || '';
    const hScene = (chart.hourKnown && hourPillar) ? (SCENE_BY_BRANCH[hourPillar.branch] || '') : '';
    if (mScene && hScene && hourPillar.branch !== monthPillar.branch) return `${mScene} — 그리고 ${hScene}에도 자주 머물러요.`;
    return mScene ? `${mScene}에 자주 머물러요.` : '';
  })();

  // ── 무료로 보여 주는 부분 ───────────────
  const trapInfo = TRAP[group];
  const free = {
    yearLine: YEAR_ONELINE[group],
    scene: sceneLine,
    trap: {
      title: trapInfo.title,
      text: `${trapInfo.text} 특히 ${worst[0].m}월(${worst[0].range})에는 이 함정에 걸리기 쉬워요.`,
      month: `${worst[0].m}월`,
      lens: TRAP_PSY[stress],
    },
    read: {
      nick: read.nick,
      hit: TEASE_TELL[chart.dayStem],
      cost: TEASE_HOOK[contact],
      line: `${read.nick} — ${TEASE_TELL[chart.dayStem]}`,
    },
  };

  // ── ② 통합 풀이 — 돈·일·인연·건강 ─────────────
  const DOMAIN_META = [
    { key: 'money', src: 'money', psy: 'money', name: '돈', icon: 'coin', axis: 'decide' },
    { key: 'work', src: 'work', psy: 'work', name: '일', icon: 'brief', axis: 'stress' },
    { key: 'people', src: 'love', psy: 'people', name: '인연', icon: 'people', axis: 'contact' },
    { key: 'health', src: 'health', psy: 'health', name: '건강', icon: 'leaf', axis: 'stress' },
  ];
  const domains = DOMAIN_META.map(d => {
    const gDo = CONCERN_DO_GROUP[d.src][domGroup];
    const aDo = CONCERN_DO_AXIS[d.src][ans[d.axis]];
    return {
      key: d.key,
      name: d.name,
      icon: d.icon,
      score: domScores[d.key],
      line: DOMAIN_LINE[group][d.key],
      take: CONCERN_TAKE[group][d.src],
      psy: DOMAIN_PSY[d.psy][ans[d.axis]],
      do: [gDo.do, aDo.do],
      avoid: [gDo.avoid, aDo.avoid],
      tip: dom[d.key].tip,
      ...(() => { const w = whyOf(d.key); return { why: w.why, calc: w.calc }; })(),
    };
  });

  const rxEl = ELEM_PRESC[chart.yongEl];
  const yongName = ELEM_NAME[chart.yongEl];
  const prescription = {
    el: chart.yongEl,
    color: rxEl.color, colorHex: rxEl.colorHex, dir: rxEl.dir, time: rxEl.time, num: rxEl.num,
    act: rxEl.act[0], food: rxEl.food[0], space: rxEl.space[0], item: rxEl.item[0],
    short: chart.strong
      ? `기운이 ${chart.balance}%로 넉넉해요. 넘치는 힘은 일로 풀고, ${yongName} 기운을 곁에 두면 균형이 맞아요.`
      : `기운이 ${chart.balance}%로 모자라요. ${yongName} 기운을 채워 나를 받쳐 주는 게 처방이에요.`,
    note: `${yongName} 기운은 ${rxEl.space[0]}에서 가장 잘 붙어요. ${rxEl.time}에 그 자리에 앉아 ${rxEl.act[0]}를 해 보세요. 색은 ${rxEl.color.slice(0, 2).join('·')} 중 하나만 골라 3주만 곁에 두면 돼요.`,
  };

  // ── ③ 자폭 버튼 — 세 답이 각각의 버릇을 정한다 ─────
  const bombDefs = [
    { idx: 0, k: '돈이 샐 때', b: BOMB_MONEY[decide], lens: BOMB_LENS[decide].money },
    { idx: 1, k: '일이 엎어질 때', b: BOMB_WORK[stress], lens: BOMB_LENS[decide].work },
    { idx: 2, k: '사람이 끊길 때', b: BOMB_PEOPLE[contact], lens: BOMB_LENS[decide].people },
  ];
  const bombOrder = BOMB_BASE_ORDER[decide] || [0, 1, 2];
  const hotBomb = GROUP_BOMB[domGroup];
  const bombs = bombOrder.map((idx, pos) => {
    const d = bombDefs[idx];
    return { no: pos + 1, k: d.k, h: d.b.h, t: d.b.t, fix: d.b.fix, lens: '', hot: idx === hotBomb };
  });

  // ── ④ 치트키 ────────────────────────────────
  const cheat = st.cheat.map(x => ({ k: x.k, h: x.h, t: x.t }));
  const kw = CHEAT_KW_BY_DECIDE[decide] || [];
  let cheatTop = 0, topScore = 0;
  cheat.forEach((x, i) => {
    const txt = `${x.k} ${x.h} ${x.t}`;
    const s = kw.reduce((a, word) => a + (txt.split(word).length - 1), 0);
    if (s > topScore) { topScore = s; cheatTop = i; }
  });

  // ── ⑤ 2027 화학반응 ──────────────────────────
  const road = SCENE[group];
  const chem = {
    tag: read.nick,
    roadName: road.name,
    road: road.text,
    collide: `${YEAR_COLLIDE[group]} 여기에 ‘${PSY.decide[decide].nick}’의 버릇이 겹치면, 그 장면은 올해 더 크게 반복돼요.`,
    open: `당신은 ‘${read.nick}’. 그런 당신에게 2027년은 ‘${road.name}’. 이 둘이 만나면 이렇게 돼요.`,
    note: SIP_YEAR_NOTE[sw.sip],
    peak: `${best.map(m => m.m + '월').join('·')}에 밀어 두었던 연락과 지원을 한꺼번에 꺼내면, 그 두 달에 건 일이 다음 계절까지 굴러갑니다.`,
    pit: `${worst.map(m => m.m + '월').join('·')}엔 새로 시작하지 말고 이미 벌인 일만 정리하세요 — 큰 지출도 그 두 달은 피하는 게 좋아요.`,
  };
  chem.first = `상반기는 ${halves.first.phrase}이라 ${firstAvg < secondAvg ? '준비에 쓰고 큰 시작은 다음으로 미루세요' : '중요한 일은 여기서 매듭지으세요'} — 이 구간에서 ${weakFirst.m}월이 가장 흔들려요.`;
  chem.second = `하반기는 ${halves.second.phrase}이라 ${firstAvg < secondAvg ? '큰 시작을 이쪽으로 가져오세요' : '거둔 것은 여기서 지키는 데 쓰세요'} — 이 구간에서 ${weakSecond.m}월이 가장 흔들려요.`;

  // ── ⑥ 타이밍 ────────────────────────────────
  const timing = {
    best: best.map(monthCard),
    worst: worst.map(monthCard),
    bestNote: `${best.map(m => m.m + '월').join('·')}에 계약·정산·영업을 몰아넣으세요 — 올해 돈이 붙는 자리가 그 두 달이에요.`,
    worstNote: `${worst.map(m => m.m + '월').join('·')}엔 큰 지출과 보증을 다음 달로 미루세요 — 그 두 달은 돈이 새기 쉬워요.`,
    line: `${worst.map(m => `${m.m}월`).join('·')}은 피하고, ${best.map(m => `${m.m}월`).join('·')}에 움직이세요.`,
    psy: TIMING_PSY[decide],
  };

  const year = {
    score: totalScore,
    kw: [GROUP_WORD[group].money, GROUP_WORD[group].work, GROUP_WORD[group].health],
    headline: free.yearLine,
    outer: OUTER_NAME[sw.sip],
    inner: INNER_NAME[sw.branchSip],
    halves,
    note: SIP_YEAR_NOTE[sw.sip],
  };

  const sortedDom = [...domains].sort((a, b) => b.score - a.score);
  const strongestName = sortedDom[0].name;
  const weakestName = sortedDom[sortedDom.length - 1].name;

  const intro = {
    synapse: `${read.nick}이라는 이름은 세 답 중 ‘${questionOption('contact', contact).label}’에서 나온 거예요 — 이 장은 그 답과 사주가 어디서 겹치고 어디서 어긋나는지를 장면 셋으로 봐요.`,
    manual: `네 영역 중 올해 가장 센 곳은 ‘${strongestName}’, 가장 약한 곳은 ‘${weakestName}’이에요. ${GROUP_Q[group]}`,
    bomb: `자폭은 성격이 나빠서가 아니라 지칠 때마다 같은 순서로 무너져서 생겨요 — 당신은 그 순서가 ‘${bombDefs[bombOrder[0]].k}’에서 시작해요.`,
    cheat: `치트키는 재능이 아니라 조건이에요 — ‘${st.cheat[cheatTop].k}’, 이 치트키가 당신에게 먼저인 것도 조건이 맞아서예요.`,
    timing: `큰일은 예고 없이 오지 않아요. 당신 사주에서는 ${worst[0].m}월이 가장 조심할 달이라, 그 달을 기준으로 앞뒤를 봐요.`,
    closing: `달력에 ${bestM.m}월·${moneyM.m}월·${worstM.m}월 세 달만 표시해 두세요. 결정이 흔들릴 때는 이 한 줄을 꺼내 보세요 — ${stemEssay.care}`,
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
    ans,
    hero, free, identity, mask, synapse, bombs, cheat, cheatTop, cheatHint: CHEAT_HINT[decide],
    chem, intro, timing, year, domains, months, quarters, decisive, prescription,
    calNote: CAL_NOTE,
    yearLineNote: GROUP_Q[group],
    hanja, chart, unsungNote, sipLegend,
    domGroup,
    elements: [0, 1, 2, 3, 4].map(el => ({
      el, ko: ELEMENTS_KO[el], plain: ELEM_PLAIN[el],
      count: chart.count[el], weight: chart.weight[el], style: ELEM_STYLE[el],
    })),
    meta: { gmFocus, gmHits: gmHits.length, hourKnown: chart.hourKnown, sewoon: { outer: OUTER_NAME[sw.sip], inner: INNER_NAME[sw.branchSip] } },
  };
}

function questionOption(axis, key) {
  const q = QUESTIONS.find(x => x.id === axis);
  return q.options.find(o => o.key === key) || q.options[0];
}

function monthCard(m) {
  return {
    m: m.m, range: m.range, stars: m.stars, weather: m.weather, tag: m.tag, line: m.line,
    act: m.stars <= 2 ? m.do : m.avoid,
  };
}

const ANIMAL_LOCAL = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];
