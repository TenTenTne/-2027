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
  STEM_ONELINE, YEAR_ONELINE, TRAP, CONCERN_TAKE, CONCERN_DO,
  DOMAIN_LINE, GROUP_WORD, TIMING_NOTE, RX_NOTE,
} from './digest.js';
import {
  QUESTIONS, PSY, CONTACT, STEM_ECHO, DOMAIN_PSY, BOMB_LENS,
  TRAP_PSY, TIMING_PSY, BOMB_BASE_ORDER, GROUP_BOMB, CHEAT_KW_BY_DECIDE,
  CHEAT_HINT, SAJU_NATURAL, AXIS_BRIDGE, BOMB_MONEY, BOMB_WORK, BOMB_PEOPLE,
  YEAR_COLLIDE, FLAVOR,
} from './synapse.js';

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

  // ── 열두 달 ────────────────────────────────────
  const raw = sewoonMonths(2027).map((mo, i) => {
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

    return {
      order: i,
      m: mo.m,
      d: mo.d,
      range: '',
      season: SEASON[i % 12],
      stars,
      weather: { key: weather.key, name: weather.name, desc: weather.desc },
      score,
      tag: weather.desc,
      line: stars <= 2 ? info.caution : info.tip,
      extra: MONTH_EXTRA[BRANCHES[mo.branch]] || '',
      act: stars <= 2 ? info.tip : info.caution,
      todo: stars <= 2 ? `대신 이 달엔 ${info.tip}` : `이 달엔 ${info.caution}`,
      do: info.tip,
      avoid: info.caution,
      rels: [...dRel, ...mRel],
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

  const byStars = [...months].sort((a, b) => (b.stars - a.stars) || (b.score - a.score) || (a.order - b.order));
  const best = byStars.slice(0, 2).sort((a, b) => a.order - b.order);
  const worst = [...byStars].reverse().filter(m => !best.includes(m)).slice(0, 2).sort((a, b) => a.order - b.order);

  // ── 점수 — 사주 축 + 선택 축을 함께 반영(같은 사주라도 답이 다르면 점수가 갈린다) ──
  const avgStars = months.reduce((a, m) => a + m.stars, 0) / 12;
  const axAdj = {
    money: { safe: -1, go: 2, data: 0, gut: 1 }[decide],
    work: { solve: 2, talk: 1, alone: -1, stall: -3 }[stress],
    people: { push: 0, hold: -1, move: 1, fold: -2 }[contact],
    health: { solve: -1, talk: 1, alone: -2, stall: -2 }[stress],
  };
  const scoreOf = (key, extra = 0) => clamp(Math.round(56 + avgStars * 4 + GROUP_ADJ[group][key] + relAdj[key] + extra + (axAdj[key] || 0)), 45, 96);
  const domScores = {
    money: scoreOf('money', jaeCount * 2),
    work: scoreOf('work', gmHits.length ? -2 : 1),
    people: scoreOf('people', 0),
    health: scoreOf('health', chart.strong ? 1 : -1),
  };
  const totalScore = Math.round((domScores.money + domScores.work + domScores.people + domScores.health) / 4);

  // ── 표지 ────────────────────────────────────
  const hourAnimal = chart.hourKnown ? ANIMAL_LOCAL[chart.pillars.find(p => p.key === 'hour').branch] : null;
  const read = CONTACT[chart.dayStem][contact];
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
    flavor: FLAVOR[domGroup],
    fuel: '이 사람의 힘은 칭찬이 아니라 ‘해냈다는 느낌’에서 나와요. 하루에 작은 완료를 하나씩 만들면 하루가 확 가벼워져요.',
  };

  const mask = {
    outer: st.mask.outer,
    inner: st.mask.inner,
    bridge: '이 두 사람이 하루에도 몇 번씩 오가요. 밖에서 웃느라 쓴 힘을 집에서 되찾지 못하면 다음 날 가면이 더 두꺼워지고, 그만큼 혼자 있을 때 더 지쳐요.',
    clash: (RELATION[chart.dayStem] || {}).clash || '',
    breakAt: (RELATION[chart.dayStem] || {}).breakAt || '',
  };

  // ── ① 시냅스 — 세 선택 × 사주 ───────────────────
  const stemEcho = STEM_ECHO[chart.dayStem];
  const nat = SAJU_NATURAL[chart.dayStem];
  const bridgeOf = (axis) => AXIS_BRIDGE[axis][nat[axis] === ans[axis] ? 'align' : 'clash']
    .replace('{nat}', questionOption(axis, nat[axis]).label)
    .replace('{pick}', questionOption(axis, ans[axis]).label);
  const lines = [
    {
      axis: 'contact',
      no: AXIS_META.contact.no,
      k: AXIS_META.contact.k,
      pick: questionOption('contact', contact).label,
      note: questionOption('contact', contact).note,
      psy: PSY.contact[contact].text,
      echoLabel: '사주가 보는 같은 장면',
      echo: `${read.hit} ${read.cost}`,
      bridge: bridgeOf('contact'),
      align: nat.contact === contact,
    },
    {
      axis: 'stress',
      no: AXIS_META.stress.no,
      k: AXIS_META.stress.k,
      pick: questionOption('stress', stress).label,
      note: questionOption('stress', stress).note,
      psy: PSY.stress[stress].text,
      echoLabel: '사주의 기본값',
      echo: stemEcho.stress,
      bridge: bridgeOf('stress'),
      align: nat.stress === stress,
    },
    {
      axis: 'decide',
      no: AXIS_META.decide.no,
      k: AXIS_META.decide.k,
      pick: questionOption('decide', decide).label,
      note: questionOption('decide', decide).note,
      psy: PSY.decide[decide].text,
      echoLabel: '사주의 기본값',
      echo: stemEcho.decide,
      bridge: bridgeOf('decide'),
      align: nat.decide === decide,
    },
  ];
  const alignCount = lines.filter(l => l.align).length;

  const synapse = {
    name: read.nick,
    stemTag: st.tag,
    lines,
    alignCount,
    summary: alignCount >= 2
      ? '세 답 중 둘 이상이 사주가 말하는 방향과 겹쳐요. 그래서 이 사람은 겉과 속이 크게 다르지 않고, 대신 약점도 숨기지 못해요.'
      : '세 답 가운데 사주와 다른 방향이 많아요. 겉으로 보이는 모습과 실제로 움직이는 방식이 달라서, 가까운 사람도 당신을 한쪽으로만 기억해요.',
  };

  // ── 무료로 보여 주는 부분 ───────────────
  const trapInfo = TRAP[group];
  const free = {
    yearLine: YEAR_ONELINE[group],
    trap: {
      title: trapInfo.title,
      text: `${trapInfo.text} 특히 ${worst[0].m}월(${worst[0].range})에 이 함정이 크게 열려요.`,
      month: `${worst[0].m}월`,
      lens: TRAP_PSY[stress],
    },
    read: {
      nick: read.nick,
      hit: read.hit,
      cost: read.cost,
      line: `${read.nick} — ${firstSentence(read.hit)}`,
    },
  };

  // ── ② 통합 풀이 — 돈·일·인연·건강 ─────────────
  const DOMAIN_META = [
    { key: 'money', src: 'money', psy: 'money', name: '돈', icon: 'coin', axis: 'decide' },
    { key: 'work', src: 'work', psy: 'work', name: '일', icon: 'brief', axis: 'stress' },
    { key: 'people', src: 'love', psy: 'people', name: '인연', icon: 'people', axis: 'contact' },
    { key: 'health', src: 'health', psy: 'health', name: '건강', icon: 'leaf', axis: 'stress' },
  ];
  const domains = DOMAIN_META.map(d => ({
    key: d.key,
    name: d.name,
    icon: d.icon,
    score: domScores[d.key],
    line: DOMAIN_LINE[group][d.key],
    take: CONCERN_TAKE[group][d.src],
    psy: DOMAIN_PSY[d.psy][ans[d.axis]],
    do: CONCERN_DO[d.src].do,
    avoid: CONCERN_DO[d.src].avoid,
    tip: dom[d.key].tip,
  }));

  const rxEl = ELEM_PRESC[chart.yongEl];
  const yongName = ELEM_NAME[chart.yongEl];
  const prescription = {
    el: chart.yongEl,
    color: rxEl.color, colorHex: rxEl.colorHex, dir: rxEl.dir, time: rxEl.time, num: rxEl.num,
    act: rxEl.act[0], food: rxEl.food[0], space: rxEl.space[0], item: rxEl.item[0],
    short: chart.strong
      ? `기운이 ${chart.balance}%로 넉넉해요. 넘치는 힘은 일로 풀고, ${yongName} 기운을 곁에 두면 균형이 맞아요.`
      : `기운이 ${chart.balance}%로 모자라요. ${yongName} 기운을 채워 나를 받쳐 주는 게 처방이에요.`,
    note: RX_NOTE,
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
    peak: '힘이 잘 오르는 달이에요. 미뤄 둔 연락과 지원을 이 두 달에 몰아서 하세요. 여기서 건 일이 다음 계절까지 굴러갑니다.',
    pit: '숨을 고르며 가야 하는 달이에요. 새로 시작하지 말고, 이미 벌인 일을 정리하는 데만 쓰세요. 큰 지출은 이 두 달을 피하는 게 좋아요.',
  };
  chem.first = `상반기는 ${halves.first.phrase}이에요. ${halves.first.phrase.includes('숨 고르') ? '먼저 숨을 고르고 시작하세요. 급하게 나서면 반드시 어딘가에서 다시 멈춰요.' : '이 구간에서는 조금 서둘러도 괜찮아요. 다만 앞사람과 거리를 두는 건 잊지 마세요.'}`;
  chem.second = `하반기는 ${halves.second.phrase}이에요. ${halves.advice}`;

  // ── ⑥ 타이밍 ────────────────────────────────
  const timing = {
    best: best.map(monthCard),
    worst: worst.map(monthCard),
    bestNote: `${TIMING_NOTE.money.best.label}이에요. ${TIMING_NOTE.money.best.act}`,
    worstNote: `${TIMING_NOTE.money.worst.label}이에요. ${TIMING_NOTE.money.worst.act}`,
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

  const intro = {
    synapse: '사주는 태어난 날의 결을 말해요. 아래 세 답은 그 결이 지금 어디로 쓰이고 있는지를 말해 줘요. 둘을 겹쳐 놓으면, 같은 사주라도 사람마다 다른 지점이 드러나요.',
    manual: '2027년 이 네 영역은 한 줄씩 따로 떼어 보면 안 보이는 게 있어요. 돈이 새는 자리가 사람에게 있고, 몸이 먼저 지치는 자리가 일에 있어요. 그래서 네 개를 붙여서 읽어요.',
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
    ans,
    hero, free, identity, mask, synapse, bombs, cheat, cheatTop, cheatHint: CHEAT_HINT[decide],
    chem, intro, timing, year, domains, months, prescription,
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
    m: m.m, range: m.range, stars: m.stars, weather: m.weather, tag: m.tag, line: m.line, act: m.act,
  };
}

const ANIMAL_LOCAL = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];
