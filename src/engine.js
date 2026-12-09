// ───────────────────────────────────────────────────────────────
//  정통 만세력 엔진 (클라이언트 전용 · 외부 API 없음)
//  · 음양력 : 한국천문연구원(KASI) 월력 데이터 (1899~2050)
//  · 절기(절입) : 태양 황경 계산값, 한국표준시(KST) 보정
//  · 일주 : 율리우스일(JDN) 기반 60갑자
//  · 시주 : 오서둔(五鼠遁) · 두법
// ───────────────────────────────────────────────────────────────
import { LUNAR_BASE_YEAR, LUNAR_YEARS } from './lunar-data.js';
import { JEOL } from './jieqi-data.js';

export const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
export const STEMS_KO = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
export const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
export const BRANCHES_KO = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
export const ELEMENTS = ['木', '火', '土', '金', '水'];
export const ELEMENTS_KO = ['목', '화', '토', '금', '수'];

export const STEM_EL = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4];
export const BRANCH_EL = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];

// 지장간 (여기 · 중기 · 본기)
export const JANGGAN = [
  [[9, '여기']],                                    // 子 癸
  [[9, '여기'], [7, '중기'], [5, '본기']],           // 丑 癸辛己
  [[4, '여기'], [2, '중기'], [0, '본기']],           // 寅 戊丙甲
  [[0, '여기'], [1, '본기']],                        // 卯 甲乙
  [[1, '여기'], [9, '중기'], [4, '본기']],           // 辰 乙癸戊
  [[4, '여기'], [6, '중기'], [2, '본기']],           // 巳 戊庚丙
  [[2, '여기'], [5, '중기'], [3, '본기']],           // 午 丙己丁
  [[3, '여기'], [1, '중기'], [5, '본기']],           // 未 丁乙己
  [[4, '여기'], [8, '중기'], [6, '본기']],           // 申 戊壬庚
  [[6, '여기'], [7, '본기']],                        // 酉 庚辛
  [[7, '여기'], [3, '중기'], [4, '본기']],           // 戌 辛丁戊
  [[4, '여기'], [0, '중기'], [8, '본기']],           // 亥 戊甲壬
];

export const UNSUNG = ['장생', '목욕', '관대', '건록', '제왕', '쇠', '병', '사', '묘', '절', '태', '양'];
export const UNSUNG_HANJA = ['長生', '沐浴', '冠帶', '建祿', '帝旺', '衰', '病', '死', '墓', '絶', '胎', '養'];
const JANGSAENG = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3];

export const NAYIN = [
  ['海中金', '해중금', '바다 속의 금'], ['爐中火', '노중화', '화로 속의 불'],
  ['大林木', '대림목', '큰 숲의 나무'], ['路傍土', '노방토', '길가의 흙'],
  ['劍鋒金', '검봉금', '칼날의 금'], ['山頭火', '산두화', '산꼭대기의 불'],
  ['澗下水', '간하수', '골짜기 흐르는 물'], ['城頭土', '성두토', '성 위의 흙'],
  ['白蠟金', '백랍금', '흰 밀랍 같은 금'], ['楊柳木', '양류목', '버들가지'],
  ['泉中水', '천중수', '샘 속의 물'], ['屋上土', '옥상토', '지붕 위의 흙'],
  ['霹靂火', '벽력화', '벼락의 불'], ['松柏木', '송백목', '소나무와 잣나무'],
  ['長流水', '장류수', '길게 흐르는 물'], ['沙中金', '사중금', '모래 속의 금'],
  ['山下火', '산하화', '산 아래의 불'], ['平地木', '평지목', '평지의 나무'],
  ['壁上土', '벽상토', '벽 위의 흙'], ['金箔金', '금박금', '금박(금가루)'],
  ['覆燈火', '복등화', '등잔의 불'], ['天河水', '천하수', '하늘의 은하수'],
  ['大驛土', '대역토', '큰 길의 흙'], ['釵釧金', '차전금', '비녀와 팔찌의 금'],
  ['桑柘木', '상자목', '뽕나무'], ['大溪水', '대계수', '큰 시냇물'],
  ['沙中土', '사중토', '모래 속의 흙'], ['天上火', '천상화', '하늘의 불'],
  ['石榴木', '석류목', '석류나무'], ['大海水', '대해수', '큰 바다'],
];
export const NAYIN_EL = [3, 1, 0, 2, 3, 1, 4, 2, 3, 0, 4, 2, 1, 0, 4, 3, 1, 0, 2, 3, 1, 4, 2, 3, 0, 4, 2, 1, 0, 4];

// 육합 · 충 · 파 · 해 · 형
const YUKHAP = { 0: 1, 1: 0, 2: 11, 11: 2, 3: 10, 10: 3, 4: 9, 9: 4, 5: 8, 8: 5, 6: 7, 7: 6 };
const CHUNG = { 0: 6, 6: 0, 1: 7, 7: 1, 2: 8, 8: 2, 3: 9, 9: 3, 4: 10, 10: 4, 5: 11, 11: 5 };
const PA = { 0: 9, 9: 0, 1: 4, 4: 1, 2: 11, 11: 2, 3: 6, 6: 3, 5: 8, 8: 5, 7: 10, 10: 7 };
const HAE = { 0: 7, 7: 0, 1: 6, 6: 1, 2: 5, 5: 2, 3: 4, 4: 3, 8: 11, 11: 8, 9: 10, 10: 9 };
const SAMHAP = [
  { br: [8, 0, 4], el: 4, name: '수(水)국' },
  { br: [11, 3, 7], el: 0, name: '목(木)국' },
  { br: [2, 6, 10], el: 1, name: '화(火)국' },
  { br: [5, 9, 1], el: 3, name: '금(金)국' },
];
const CHEONGAN_HAP = { 0: 5, 5: 0, 1: 6, 6: 1, 2: 7, 7: 2, 3: 8, 8: 3, 4: 9, 9: 4 };
const CHEONGAN_CHUNG = { 0: 6, 6: 0, 1: 7, 7: 1, 2: 8, 8: 2, 3: 9, 9: 3 };

// ── 유틸 ──────────────────────────────────────────────
function toJDN(y, m, d) {
  const a = Math.floor((14 - m) / 12);
  const y2 = y + 4800 - a;
  const m2 = m + 12 * a - 3;
  return d + Math.floor((153 * m2 + 2) / 5) + 365 * y2 + Math.floor(y2 / 4) - Math.floor(y2 / 100) + Math.floor(y2 / 400) - 32045;
}
function fromJDN(jdn) {
  let a = jdn + 32044;
  let b = Math.floor((4 * a + 3) / 146097);
  let c = a - Math.floor(146097 * b / 4);
  let d2 = Math.floor((4 * c + 3) / 1461);
  let e = c - Math.floor(1461 * d2 / 4);
  let m2 = Math.floor((5 * e + 2) / 153);
  const day = e - Math.floor((153 * m2 + 2) / 5) + 1;
  const month = m2 + 3 - 12 * Math.floor(m2 / 10);
  const year = 100 * b + d2 - 4800 + Math.floor(m2 / 10);
  return { y: year, m: month, d: day };
}
const pad = (n, w = 2) => String(n).padStart(w, '0');

// 음력 월 테이블 디코드
function lunarYearInfo(ly) {
  const i = Math.round(ly) - LUNAR_BASE_YEAR;
  if (!Number.isFinite(i) || i < 0 || i >= LUNAR_YEARS.length) return null;
  const [newYear, leap, bits] = LUNAR_YEARS[i];
  return { newYear: String(newYear), leap, bits };
}
function monthList(ly) {
  const info = lunarYearInfo(ly);
  if (!info) return null;
  const out = [];
  for (let m = 1; m <= 12; m++) {
    out.push({ m, leap: false, days: (info.bits >> (m - 1)) & 1 ? 30 : 29 });
    if (info.leap === m) out.push({ m, leap: true, days: (info.bits >> 12) & 1 ? 30 : 29 });
  }
  return { start: info.newYear, months: out };
}

export function solarToLunar(y, m, d) {
  const jdn = toJDN(y, m, d);
  const infoY = lunarYearInfo(y);
  if (!infoY) return null;
  let ly = y;
  if (jdn < toJDN(...ymd(infoY.newYear))) ly = y - 1;
  const ml = monthList(ly);
  if (!ml) return null;
  let cur = toJDN(...ymd(ml.start));
  for (const mo of ml.months) {
    if (jdn < cur + mo.days) {
      const dd = jdn - cur + 1;
      return { y: ly, m: mo.m, d: dd, leap: mo.leap };
    }
    cur += mo.days;
  }
  return null;
}
function ymd(s) {
  return [Number(s.slice(0, 4)), Number(s.slice(4, 6)), Number(s.slice(6, 8))];
}
export function lunarToSolar(ly, lm, ld, leap = false) {
  const ml = monthList(ly);
  if (!ml) return null;
  let cur = toJDN(...ymd(ml.start));
  for (const mo of ml.months) {
    if (mo.m === lm && mo.leap === !!leap) {
      if (ld < 1 || ld > mo.days) return null;
      return fromJDN(cur + ld - 1);
    }
    cur += mo.days;
  }
  return null;
}
export function lunarMonthCount(ly) {
  const ml = monthList(ly);
  if (!ml) return 12;
  return ml.months.length;
}

// 절기 시각 → 시각 문자열 비교용 숫자 (YYYYMMDDHHmm)
function jeolAt(year, idx) {
  const arr = JEOL[year];
  if (!arr) return null;
  const v = arr[idx]; // MMDDHHmm
  const mo = Math.floor(v / 1000000);
  const da = Math.floor(v / 10000) % 100;
  const hh = Math.floor(v / 100) % 100;
  const mi = v % 100;
  return { y: year, m: mo, d: da, h: hh, mi, key: year * 100000000 + mo * 1000000 + da * 10000 + hh * 100 + mi };
}
function stampKey(y, m, d, h = 12, mi = 0) {
  return y * 100000000 + m * 1000000 + d * 10000 + h * 100 + mi;
}

// ── 십성 ─────────────────────────────────────────────
export function sipseong(dayStem, targetStem) {
  const d = STEM_EL[dayStem], t = STEM_EL[targetStem];
  const same = dayStem % 2 === targetStem % 2;
  if (d === t) return same ? '비견' : '겁재';
  if ((d + 1) % 5 === t) return same ? '식신' : '상관';
  if ((t + 1) % 5 === d) return same ? '편인' : '정인';
  if ((d + 2) % 5 === t) return same ? '편재' : '정재';
  if ((t + 2) % 5 === d) return same ? '편관' : '정관';
  return '';
}
export function unsungOf(dayStem, branch) {
  const dir = dayStem % 2 === 0 ? 1 : -1;
  return ((branch - JANGSAENG[dayStem]) * dir + 12) % 12;
}
export function gongmang(dayIdx) {
  const startBranch = (Math.floor(dayIdx / 10) * 10) % 12;
  return [(startBranch + 10) % 12, (startBranch + 11) % 12];
}
export function nayinOf(idx) {
  return NAYIN[Math.floor(idx / 2)];
}
export function nayinEl(idx) {
  return NAYIN_EL[Math.floor(idx / 2)];
}

// ── 본 계산 ───────────────────────────────────────────
export function computeChart(input) {
  const { calendar = 'solar', y, m, d, leap = false, hour = null, minute = 0, gender = 'm', jaMode = 'ya' } = input;
  let solar, lunar;
  if (calendar === 'lunar') {
    solar = lunarToSolar(y, m, d, leap);
    if (!solar) return { error: '음력 날짜를 확인해 주세요. (해당 월·일이 없는 해입니다)' };
    lunar = { y, m, d, leap: !!leap };
  } else {
    solar = { y, m, d };
    lunar = solarToLunar(y, m, d);
    if (!lunar) return { error: '지원 범위(1899~2050년)를 벗어난 날짜입니다.' };
  }
  // 23시 출생 · 조자시설 선택 시 하루를 넘겨 계산
  let base = solar;
  if (hour === 23 && jaMode === 'jo') base = fromJDN(toJDN(solar.y, solar.m, solar.d) + 1);
  const hh = hour === null ? 12 : hour;
  const mi = hour === null ? 0 : minute;
  const jdn = toJDN(base.y, base.m, base.d);
  const dayIdx = (jdn + 49) % 60;

  // 연주 (입춘 기준)
  const ipchun = jeolAt(base.y, 1); // 입춘
  const birthKey = stampKey(base.y, base.m, base.d, hh, mi);
  let pillarYear = base.y;
  if (ipchun && birthKey < ipchun.key) pillarYear = base.y - 1;
  const yStem = ((pillarYear - 4) % 10 + 10) % 10;
  const yBranch = ((pillarYear - 4) % 12 + 12) % 12;

  // 월주 (절입 기준)
  const bounds = [];
  for (const Y of [base.y - 1, base.y, base.y + 1]) {
    for (let order = 0; order < 11; order++) {
      const b = jeolAt(Y, order + 1); // 경칩~대설 (인~자월)
      if (b) bounds.push({ ...b, order });
    }
    const sohan = jeolAt(Y, 0); // 소한 = 축월 시작
    if (sohan) bounds.push({ ...sohan, order: 11 });
  }
  bounds.sort((a, b) => a.key - b.key);
  let mOrder = 11, mStart = null;
  for (const b of bounds) {
    if (b.key <= birthKey) { mOrder = b.order; mStart = b; }
  }
  const mBranch = (mOrder + 2) % 12;
  const mStem = ((yStem % 5) * 2 + 2 + mOrder) % 10;
  const monthIdx = ((mStem % 10) + 10) % 10;
  const monthGanzhiIdx = (() => {
    // 60갑자 index for stem/branch pair
    for (let i = 0; i < 60; i++) if (i % 10 === mStem && i % 12 === mBranch) return i;
    return 0;
  })();

  // 일주
  const dStem = dayIdx % 10;
  const dBranch = dayIdx % 12;

  // 시주
  let hBranch = null, hStem = null, hourIdx = null;
  if (hour !== null) {
    hBranch = Math.floor(((hh + 1) % 24) / 2);
    // 야자시설: 23시는 당일 일진을 두고 시주만 다음날 일간으로 세운다
    const baseStem = (hh === 23 && jaMode === 'ya') ? (dayIdx + 1) % 10 : dStem;
    hStem = ((baseStem % 5) * 2 + hBranch) % 10;
    for (let i = 0; i < 60; i++) if (i % 10 === hStem && i % 12 === hBranch) hourIdx = i;
  }

  const gm = gongmang(dayIdx);

  const pillars = [
    { key: 'year', label: '년주', hanja: '年柱', role: '조상·초년(0~17세)', stem: yStem, branch: yBranch, idx: (() => { for (let i = 0; i < 60; i++) if (i % 10 === yStem && i % 12 === yBranch) return i; })() },
    { key: 'month', label: '월주', hanja: '月柱', role: '부모·청년(18~35세)', stem: monthIdx, branch: mBranch, idx: monthGanzhiIdx },
    { key: 'day', label: '일주', hanja: '日柱', role: '나와 배우자(36~50세)', stem: dStem, branch: dBranch, idx: dayIdx },
  ];
  if (hour !== null) {
    pillars.push({ key: 'hour', label: '시주', hanja: '時柱', role: '자식·말년(51세~)', stem: hStem, branch: hBranch, idx: hourIdx });
  }

  const enriched = pillars.map(p => {
    const nay = nayinOf(p.idx);
    const jang = JANGGAN[p.branch].map(([s]) => s);
    return {
      ...p,
      stemHanja: STEMS[p.stem], stemKo: STEMS_KO[p.stem],
      branchHanja: BRANCHES[p.branch], branchKo: BRANCHES_KO[p.branch],
      stemEl: STEM_EL[p.stem], branchEl: BRANCH_EL[p.branch],
      stemSipseong: p.key === 'day' ? '일간(나)' : sipseong(dStem, p.stem),
      mainHidden: jang[jang.length - 1],
      branchSipseong: sipseong(dStem, jang[jang.length - 1]),
      hidden: JANGGAN[p.branch].map(([s, role]) => ({ stem: s, hanja: STEMS[s], ko: STEMS_KO[s], role, el: STEM_EL[s], sip: sipseong(dStem, s) })),
      unsung: unsungOf(dStem, p.branch),
      unsungHanja: UNSUNG_HANJA[unsungOf(dStem, p.branch)],
      nayin: nay,
      nayinEl: nayinEl(p.idx),
      isGongmang: p.key !== 'day' && gm.includes(p.branch),
      isDayGongmang: p.key === 'day' && false,
    };
  });

  // 오행 분포 (8자 기준) + 강약 가중
  const count = [0, 0, 0, 0, 0];
  const w = [0, 0, 0, 0, 0];
  const addW = (el, v) => { w[el] += v; };
  count[STEM_EL[yStem]]++; addW(STEM_EL[yStem], 1);
  count[BRANCH_EL[yBranch]]++; addW(BRANCH_EL[yBranch], 1);
  count[STEM_EL[monthIdx]]++; addW(STEM_EL[monthIdx], 1.2);
  count[BRANCH_EL[mBranch]]++; addW(BRANCH_EL[mBranch], 2.4);
  count[BRANCH_EL[dBranch]]++; addW(BRANCH_EL[dBranch], 1.8);
  if (hour !== null) { count[STEM_EL[hStem]]++; addW(STEM_EL[hStem], 1); count[BRANCH_EL[hBranch]]++; addW(BRANCH_EL[hBranch], 1); }

  // 신강·신약 (억부 간이 판정)
  const selfEl = STEM_EL[dStem];
  const inEl = (selfEl + 4) % 5; // 나를 생하는 오행
  const outEl = (selfEl + 1) % 5;
  const jaeEl = (selfEl + 2) % 5;
  const gwanEl = (selfEl + 3) % 5;
  const support = w[selfEl] + w[inEl];
  const drain = w[outEl] + w[jaeEl] + w[gwanEl];
  const strong = support >= drain;
  const balance = Math.round((support / (support + drain)) * 100);

  // 처방 오행: 신강 → 억제(식상·재성·관성) 중 가장 얇은 것, 신약 → 보강(인성·비겁) 중 가장 얇은 것
  const candidates = strong ? [outEl, jaeEl] : [inEl, selfEl];
  let yongEl = candidates[0];
  for (const c of candidates) if (w[c] < w[yongEl]) yongEl = c;
  let thinEl = 0;
  for (let e = 0; e < 5; e++) if (w[e] < w[thinEl]) thinEl = e;

  // 2027 정미년 세운
  const sewoon = analyseSewoon(enriched, dStem, gm, 2027);

  // 대운
  const daewoon = computeDaewoon({
    yStem, yBranch, monthIdx, mStem, mBranch, gender, birth: { y: solar.y, m: solar.m, d: solar.d, hh, mi },
    dStem, mOrder,
  });

  return {
    solar: { ...solar, hour, minute },
    jaMode,
    lunar,
    hourKnown: hour !== null,
    gender,
    pillars: enriched,
    dayStem: dStem,
    dayMaster: { stem: STEMS[dStem], ko: STEMS_KO[dStem], el: selfEl, yang: dStem % 2 === 0 },
    dayIdx,
    gongmang: gm,
    count, weight: w, support, drain, strong, balance,
    yongEl,
    thinEl,
    sewoon,
    daewoon,
    monthStart: mStart,
  };
}

// ── 세운(2027 丁未) ────────────────────────────────────
function relation(fromBranch, toBranch) {
  const out = [];
  const a = Math.min(fromBranch, toBranch), b = Math.max(fromBranch, toBranch);
  if (YUKHAP[fromBranch] === toBranch) out.push('육합(六合)');
  if (CHUNG[fromBranch] === toBranch) out.push('충(沖)');
  if (PA[fromBranch] === toBranch) out.push('파(破)');
  if (HAE[fromBranch] === toBranch) out.push('해(害)');
  const sanhe = SAMHAP.find(s => s.br.includes(fromBranch) && s.br.includes(toBranch));
  if (sanhe) out.push('삼합(三合)');
  // 형
  const triple = [[2, 5, 8], [1, 10, 7]];
  const t = triple.find(g => g.includes(fromBranch) && g.includes(toBranch));
  if (t) out.push('형(刑)');
  if (fromBranch === toBranch && [4, 6, 9, 11].includes(fromBranch)) out.push('자형(自刑)');
  return out;
}

function analyseSewoon(pillars, dStem, gm, year) {
  const stem = ((year - 4) % 10 + 10) % 10;
  const branch = ((year - 4) % 12 + 12) % 12;
  const sip = sipseong(dStem, stem);
  const branchSip = sipseong(dStem, JANGGAN[branch].slice(-1)[0][0]);
  const unsung = unsungOf(dStem, branch);
  const relations = [];
  for (const p of pillars) {
    const rel = relation(p.branch, branch);
    if (rel.length) relations.push({ where: p.label, branch: p.branchHanja, branchKo: p.branchKo, rel });
  }
  // 천간 관계
  const stemRel = [];
  for (const p of pillars) {
    if (CHEONGAN_HAP[p.stem] === stem) stemRel.push({ where: p.label, stem: p.stemHanja, type: '천간합(天干合)' });
    if (CHEONGAN_CHUNG[p.stem] === stem) stemRel.push({ where: p.label, stem: p.stemHanja, type: '천간충(天干沖)' });
  }
  const inGongmang = gm.includes(branch);
  const natalGongmangHit = pillars.filter(p => gm.includes(p.branch) && p.key !== 'day');
  return {
    year, stem, branch, stemHanja: STEMS[stem], branchHanja: BRANCHES[branch],
    stemKo: STEMS_KO[stem], branchKo: BRANCHES_KO[branch],
    stemEl: STEM_EL[stem], branchEl: BRANCH_EL[branch],
    sip, branchSip, unsung, unsungHanja: UNSUNG_HANJA[unsung],
    relations, stemRel, inGongmang, natalGongmangHit,
    // 정미년 내부: 丁火 → 未土 (화생토)
    nayin: nayinOf((() => { for (let i = 0; i < 60; i++) if (i % 10 === stem && i % 12 === branch) return i; })()),
  };
}

// 2027 정미년 12개월 (절입 기준)
export function sewoonMonths(year = 2027) {
  const yStem = ((year - 4) % 10 + 10) % 10;
  const list = [];
  const bounds = [];
  for (const Y of [year, year + 1]) {
    for (let order = 0; order < 11; order++) {
      const b = jeolAt(Y, order + 1);
      if (b) bounds.push({ ...b, order, yy: Y });
    }
    const sohan = jeolAt(Y, 0);
    if (sohan) bounds.push({ ...sohan, order: 11, yy: Y });
  }
  bounds.sort((a, b) => a.key - b.key);
  for (const b of bounds) {
    // 2027 입춘 이후 ~ 2028 소한 전
    const inRange = (b.yy === year && b.order <= 10) || (b.yy === year + 1 && b.order === 11);
    if (!inRange) continue;
    const mBranch = (b.order + 2) % 12;
    const mStem = ((yStem % 5) * 2 + 2 + b.order) % 10;
    list.push({
      order: b.order, m: b.m, d: b.d, hh: b.h, mi: b.mi,
      stem: mStem, branch: mBranch,
      stemEl: STEM_EL[mStem], branchEl: BRANCH_EL[mBranch],
      stemHanja: STEMS[mStem], branchHanja: BRANCHES[mBranch],
      stemKo: STEMS_KO[mStem], branchKo: BRANCHES[mBranch],
      monthKo: ELEMENTS_KO[0],
    });
  }
  return list;
}

// ── 대운 ───────────────────────────────────────────────
function computeDaewoon({ yStem, monthIdx, gender, birth, dStem, mOrder }) {
  const yangYear = yStem % 2 === 0;
  const male = gender === 'm';
  const forward = (yangYear && male) || (!yangYear && !male);
  // 다음/이전 절까지 일수
  const birthKey = stampKey(birth.y, birth.m, birth.d, birth.hh, birth.mi);
  const ys = [];
  for (let Y = birth.y - 1; Y <= birth.y + 1; Y++) {
    for (let i = 0; i < 12; i++) {
      const j = jeolAt(Y, i);
      if (j) ys.push({ ...j, i });
    }
  }
  ys.sort((a, b) => a.key - b.key);
  let target = null;
  if (forward) target = ys.find(j => j.key > birthKey);
  else target = [...ys].reverse().find(j => j.key <= birthKey);
  let days = 30;
  if (target) {
    // 일 단위 차이 계산
    const bJdn = toJDN(birth.y, birth.m, birth.d);
    const tJdn = toJDN(target.y, target.m, target.d);
    days = Math.abs(tJdn - bJdn) + (target.h * 60 + target.mi - (birth.hh * 60 + birth.mi)) / 1440;
  }
  const startAge = Math.max(1, Math.round(days / 3 * 10) / 10);
  const list = [];
  for (let i = 1; i <= 8; i++) {
    const idx = (() => {
      const base = monthIdx + (forward ? i : -i) * 1;
      return ((base % 60) + 60) % 60;
    })();
    const st = idx % 10, br = idx % 12;
    list.push({
      n: i,
      fromAge: Math.round((startAge + (i - 1) * 10) * 10) / 10,
      fromYear: birth.y + Math.floor(startAge) + (i - 1) * 10,
      stem: st, branch: br,
      stemHanja: STEMS[st], branchHanja: BRANCHES[br],
      stemKo: STEMS_KO[st], branchKo: BRANCHES_KO[br],
      sip: sipseong(dStem, st),
      unsung: unsungOf(dStem, br),
    });
  }
  return { forward, days: Math.round(days * 10) / 10, startAge, list };
}

// ── 포맷 도우미 ─────────────────────────────────────────
export function ganzhiName(stem, branch) {
  return STEMS_KO[stem] + BRANCHES_KO[branch];
}
export function fullGanzhi(stem, branch) {
  return STEMS[stem] + STEMS_KO[stem] + ' ' + BRANCHES[branch] + BRANCHES_KO[branch];
}
export function formatDate(y, m, d) {
  return `${y}년 ${m}월 ${d}일`;
}
export function hourName(branch) {
  if (branch === null) return '시간 모름';
  const names = ['자시', '축시', '인시', '묘시', '진시', '사시', '오시', '미시', '신시', '유시', '술시', '해시'];
  const ranges = ['23:00~01:00', '01:00~03:00', '03:00~05:00', '05:00~07:00', '07:00~09:00', '09:00~11:00', '11:00~13:00', '13:00~15:00', '15:00~17:00', '17:00~19:00', '19:00~21:00', '21:00~23:00'];
  return `${names[branch]} ${ranges[branch]}`;
}
export const HOUR_OPTIONS = [
  { label: '자시 子 (23:00~24:00)', hour: 23, branch: 0 },
  { label: '자시 子 (00:00~01:00)', hour: 0, branch: 0 },
  { label: '축시 丑 (01:00~03:00)', hour: 2, branch: 1 },
  { label: '인시 寅 (03:00~05:00)', hour: 4, branch: 2 },
  { label: '묘시 卯 (05:00~07:00)', hour: 6, branch: 3 },
  { label: '진시 辰 (07:00~09:00)', hour: 8, branch: 4 },
  { label: '사시 巳 (09:00~11:00)', hour: 10, branch: 5 },
  { label: '오시 午 (11:00~13:00)', hour: 12, branch: 6 },
  { label: '미시 未 (13:00~15:00)', hour: 14, branch: 7 },
  { label: '신시 申 (15:00~17:00)', hour: 16, branch: 8 },
  { label: '유시 酉 (17:00~19:00)', hour: 18, branch: 9 },
  { label: '술시 戌 (19:00~21:00)', hour: 20, branch: 10 },
  { label: '해시 亥 (21:00~23:00)', hour: 22, branch: 11 },
];
