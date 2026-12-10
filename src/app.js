// ───────────────────────────────────────────────────────────────
//  화면 조립 — 무료 맛보기 → 990원 잠금 → 고민 맞춤 풀이
//  · 본문에는 쉬운 한글만. 한자는 '원국표 자세히 보기' 안에서만.
// ───────────────────────────────────────────────────────────────
import { computeChart, HOUR_OPTIONS, lunarToSolar } from './engine.js';
import { buildReading } from './reading.js';
import { ELEM_STYLE } from './content.js';
import { renderCard, renderOg } from './card.js';
import { QUESTIONS } from './synapse.js';
import { PAY_FREE_RATIO } from './flow.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const state = { calendar: 'solar', gender: 'm', answers: { contact: null, stress: null, decide: null }, unlocked: false };
const UNLOCK_KEY = 'sajutamjung2027.unlock';
let lastInput = null;

/* ── 그림(인라인 SVG) ───────────────────────── */
// 등딱지 무늬 — 육각형 조각(scute)으로 거북이 등짝처럼
const hexPath = (cx, cy, r) => {
  const h = r * 0.866;
  return `M${cx - r} ${cy}L${cx - r / 2} ${cy - h}L${cx + r / 2} ${cy - h}L${cx + r} ${cy}L${cx + r / 2} ${cy + h}L${cx - r / 2} ${cy + h}Z`;
};
const SHELL_SCUTES = [
  [80, 112, 13], [56, 112, 10], [104, 112, 10], [68, 131, 9], [92, 131, 9],
].map(([x, y, r]) => `<path class="m-shell-line" d="${hexPath(x, y, r)}"/>`).join('');

const ART = {
  // 거북이 탐정 (얼굴) — 등딱지·몸통 색은 오행에 따라 입혀요
  mascotBody: (c) => `<svg viewBox="0 0 160 168" class="mascot-svg" aria-hidden="true">
    <ellipse class="m-shadow" cx="80" cy="156" rx="45" ry="8"/>
    <ellipse class="m-limb" cx="44" cy="144" rx="13" ry="9" style="fill:${c}"/>
    <ellipse class="m-limb" cx="116" cy="144" rx="13" ry="9" style="fill:${c}"/>
    <ellipse class="m-limb" cx="28" cy="110" rx="11" ry="8" style="fill:${c}"/>
    <ellipse class="m-limb" cx="132" cy="110" rx="11" ry="8" style="fill:${c}"/>
    <ellipse class="m-shell" cx="80" cy="112" rx="50" ry="33" style="fill:${c}"/>
    ${SHELL_SCUTES}
    <circle class="m-head" cx="80" cy="62" r="29" style="fill:${c}"/>
    <g class="m-face">
      <circle class="m-eye" cx="69" cy="62" r="7.2"/>
      <circle class="m-eye" cx="91" cy="62" r="7.2"/>
      <circle class="m-glint" cx="71.4" cy="59.2" r="2.6"/>
      <circle class="m-glint" cx="93.4" cy="59.2" r="2.6"/>
      <ellipse class="m-blush" cx="56" cy="74" rx="7" ry="4.4"/>
      <ellipse class="m-blush" cx="104" cy="74" rx="7" ry="4.4"/>
      <path class="m-mouth" d="M75.2 73.4c1.5 2.3 4 2.3 5.5 0"/>
      <path class="m-mouth" d="M84.3 73.4c1.5 2.3 4 2.3 5.5 0"/>
    </g>
    <g class="m-hat">
      <path class="m-crown" d="M56 45c0-15 10-24 24-24s24 9 24 24z"/>
      <rect class="m-band" x="56" y="39" width="48" height="6.4" rx="3.2"/>
      <ellipse class="m-brim" cx="80" cy="47.4" rx="36" ry="7"/>
      <circle class="m-badge" cx="80" cy="30" r="3.2"/>
    </g>
    <g class="m-glass">
      <circle class="m-lens" cx="130" cy="126" r="12"/>
      <path class="m-lens-shine" d="M123 119a9 9 0 0 1 6-3.4"/>
      <path class="m-handle" d="M138 134l9 9"/>
    </g>
    <path class="m-spark" d="M26 56l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>
    <path class="m-spark sm" d="M134 64l1.5 3.6 3.6 1.5-3.6 1.5-1.5 3.6-1.5-3.6-3.6-1.5 3.6-1.5z"/>
  </svg>`,
  detectiveHead: (c) => `<svg viewBox="42 14 76 84" class="head-svg" aria-hidden="true">
    <circle class="m-head" cx="80" cy="62" r="29" style="fill:${c}"/>
    <g class="m-face">
      <circle class="m-eye" cx="69" cy="62" r="7.2"/>
      <circle class="m-eye" cx="91" cy="62" r="7.2"/>
      <circle class="m-glint" cx="71.4" cy="59.2" r="2.6"/>
      <circle class="m-glint" cx="93.4" cy="59.2" r="2.6"/>
      <ellipse class="m-blush" cx="56" cy="74" rx="7" ry="4.4"/>
      <ellipse class="m-blush" cx="104" cy="74" rx="7" ry="4.4"/>
      <path class="m-mouth" d="M75.2 73.4c1.5 2.3 4 2.3 5.5 0"/>
      <path class="m-mouth" d="M84.3 73.4c1.5 2.3 4 2.3 5.5 0"/>
    </g>
    <g class="m-hat">
      <path class="m-crown" d="M56 45c0-15 10-24 24-24s24 9 24 24z"/>
      <rect class="m-band" x="56" y="39" width="48" height="6.4" rx="3.2"/>
      <ellipse class="m-brim" cx="80" cy="47.4" rx="36" ry="7"/>
      <circle class="m-badge" cx="80" cy="30" r="3.2"/>
    </g>
  </svg>`,
  sprout: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21v-7"/><path d="M12 14c0-3.3-2.7-6-6-6 0 3.3 2.7 6 6 6z" fill="currentColor" fill-opacity=".14"/><path d="M12 12c0-3.3 2.7-6 6-6 0 3.3-2.7 6-6 6z" fill="currentColor" fill-opacity=".1"/></svg>`,
  flame: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 3c1.2 3.2 4.8 4.4 4.8 9a4.8 4.8 0 0 1-9.6 0c0-2 1-3.2 2.4-4.2 0 1.6.7 2.6 1.8 2.6 1 0 1.6-.8 1.6-2.1 0-2-.8-3.6-1-5.3z" fill="currentColor" fill-opacity=".12"/></svg>`,
  pebble: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M4.5 13.4c0-3.6 3.3-6.9 7.5-6.9s7.5 2.6 7.5 6.2c0 3.3-2.8 5.3-7.4 5.3-4.2 0-7.6-1.5-7.6-4.6z" fill="currentColor" fill-opacity=".14"/><path d="M9.4 13.2h.01M14.4 13.2h.01"/><path d="M10.6 15.6c.9.8 2 .8 2.9 0"/></svg>`,
  bell: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 16.5h10l-1.1-1.8V10a3.9 3.9 0 0 0-7.8 0v4.7z" fill="currentColor" fill-opacity=".13"/><path d="M5 16.5h14"/><path d="M10.3 19a1.8 1.8 0 0 0 3.4 0"/><path d="M12 4.6V3.3"/></svg>`,
  drop: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 3.6c3 4.2 5.6 7 5.6 10a5.6 5.6 0 0 1-11.2 0c0-3 2.6-5.8 5.6-10z" fill="currentColor" fill-opacity=".13"/><path d="M9.6 14.2c.2 1.2 1 2 2.2 2.2"/></svg>`,
  heart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 20s-7.5-4.6-7.5-9.4A4.1 4.1 0 0 1 12 7.6a4.1 4.1 0 0 1 7.5 3C19.5 15.4 12 20 12 20z" fill="currentColor" fill-opacity=".12"/></svg>`,
  star: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 4l2.3 4.9 5.2.7-3.8 3.7.9 5.3-4.6-2.5-4.6 2.5.9-5.3L4.5 9.6l5.2-.7z" fill="currentColor" fill-opacity=".12"/></svg>`,
  coin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="7.6" fill="currentColor" fill-opacity=".1"/><path d="M9 8.4l3 7 3-7"/><path d="M9.7 12.6h4.6"/></svg>`,
  brief: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="3.6" y="7.6" width="16.8" height="11.4" rx="2.4" fill="currentColor" fill-opacity=".08"/><path d="M9 7.6V6.2A1.6 1.6 0 0 1 10.6 4.6h2.8A1.6 1.6 0 0 1 15 6.2v1.4"/><path d="M3.8 12.4h16.4"/></svg>`,
  people: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="9" cy="9" r="3.1" fill="currentColor" fill-opacity=".1"/><path d="M3.8 18.6c.4-3 2.6-4.7 5.2-4.7s4.8 1.7 5.2 4.7"/><circle cx="16.6" cy="9.6" r="2.4" fill="currentColor" fill-opacity=".08"/><path d="M15.4 14.2c2.3.2 4 1.8 4.4 4.4"/></svg>`,
  leaf: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19c0-7 4.6-12 14-12 0 9-5 13-11 13H5z" fill="currentColor" fill-opacity=".1"/><path d="M5 19c2.2-4.6 5.4-7.6 9.4-9.4"/></svg>`,
  book: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M4 5.4c2.8-.8 5.4-.4 8 1.2 2.6-1.6 5.2-2 8-1.2v12.6c-2.8-.8-5.4-.4-8 1.2-2.6-1.6-5.2-2-8-1.2z" fill="currentColor" fill-opacity=".08"/><path d="M12 6.6v12.6"/></svg>`,
  sun: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="4.2" fill="currentColor" fill-opacity=".18"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.4 5.4l1.7 1.7M16.9 16.9l1.7 1.7M18.6 5.4l-1.7 1.7M7.1 16.9l-1.7 1.7"/></svg>`,
  moon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M19 14.6A7.6 7.6 0 0 1 9.4 5a7.8 7.8 0 1 0 9.6 9.6z" fill="currentColor" fill-opacity=".12"/><path d="M16.2 5.4l.7 1.6 1.6.7-1.6.7-.7 1.6-.7-1.6-1.6-.7 1.6-.7z"/></svg>`,
  cloud: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M7.4 18.2h9.2a3.1 3.1 0 0 0 0-6.2 4.3 4.3 0 0 0-8.2-1 3.5 3.5 0 0 0-1 7.2z" fill="currentColor" fill-opacity=".12"/></svg>`,
  sparkle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 3.4l1.9 5 5 1.9-5 1.9-1.9 5-1.9-5-5-1.9 5-1.9z" fill="currentColor" fill-opacity=".14"/><path d="M18.6 16.4l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/></svg>`,
  gift: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="4" y="10.4" width="16" height="9.6" rx="2" fill="currentColor" fill-opacity=".08"/><path d="M3.4 7.4h17.2v3H3.4z"/><path d="M12 7.4v12.6"/><path d="M12 7.4C10.6 4.4 8.6 3.8 7.6 5c-1 1.2.2 2.4 2.6 2.4z"/><path d="M12 7.4c1.4-3 3.4-3.6 4.4-2.4 1 1.2-.2 2.4-2.6 2.4z"/></svg>`,
  moonSmall: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M18 14.4A6.8 6.8 0 0 1 9.6 6a7 7 0 1 0 8.4 8.4z"/></svg>`,
  target: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="7.6" fill="currentColor" fill-opacity=".08"/><circle cx="12" cy="12" r="4.2"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/></svg>`,
  calendar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="4" y="6" width="16" height="14" rx="2.4" fill="currentColor" fill-opacity=".08"/><path d="M4 10.4h16"/><path d="M8.6 3.8v3M15.4 3.8v3"/><path d="M8.4 14h2M13.6 14h2M8.4 17h2"/></svg>`,
};

const ELEM_ICON = ['sprout', 'flame', 'pebble', 'bell', 'drop'];

// 오행별 캐릭터 색 — 크림·민트·버터·라일락·스카이 파스텔
const MASCOT_TINT = { 0: '#D5F2DB', 1: '#FFD8C9', 2: '#FFEDBE', 3: '#E0E3FF', 4: '#CFE8FF' };
const mascot = (el = 2, cls = '') =>
  `<span class="mascot ${cls}">${ART.mascotBody(MASCOT_TINT[el] ?? MASCOT_TINT[2])}</span>`;
const head = (el = 2, cls = '') =>
  `<span class="mascot head ${cls}">${ART.detectiveHead(MASCOT_TINT[el] ?? MASCOT_TINT[2])}</span>`;

const ico = (name, size = 18) =>
  `<span class="ico" style="width:${size}px;height:${size}px">${ART[name] || ART.sparkle}</span>`;

const elemBadge = (el, size = 34) =>
  `<span class="elem-badge" style="--c:${ELEM_STYLE[el].color};--b:${ELEM_STYLE[el].bg};width:${size}px;height:${size}px">${ART[ELEM_ICON[el]]}</span>`;


/* ── 폼 채우기 ─────────────────────────────── */
function fillSelect(sel, from, to, fmt = v => v, selected) {
  sel.innerHTML = '';
  for (let v = from; v <= to; v++) {
    const o = document.createElement('option');
    o.value = v; o.textContent = fmt(v);
    if (v === selected) o.selected = true;
    sel.appendChild(o);
  }
}

function initForm() {
  fillSelect($('#fYear'), 1900, 2026, v => `${v}년`, 1999);
  fillSelect($('#fMonth'), 1, 12, v => `${v}월`, 3);
  const plainHour = i => (i === HOUR_OPTIONS.length
    ? '시간 모름'
    : HOUR_OPTIONS[i].label.replace(/[\u4e00-\u9fff\u3400-\u4dbf]/g, '').replace(/\s{2,}/g, ' ').trim());
  fillSelect($('#fHour'), 0, HOUR_OPTIONS.length, plainHour, HOUR_OPTIONS.length);
  $('#fNoHour').checked = true;
  updateDays(4);
  renderQuiz();
}

/* ── 세 가지 선택 — 사주가 닿지 못하는 자리를 좁히는 질문 ─────── */
function quizMarkup() {
  return QUESTIONS.map(q => `
    <div class="q-card${state.answers[q.id] ? ' is-done' : ''}" data-axis="${q.id}">
      <div class="q-head">
        <span class="q-no">${q.num}</span>
        <div><b>${q.title}</b><p>${q.sub}</p></div>
      </div>
      <div class="q-opts" role="group" aria-label="${q.title}">
        ${q.options.map(o => `
          <button class="q-opt${state.answers[q.id] === o.key ? ' is-on' : ''}" type="button"
            data-axis="${q.id}" data-key="${o.key}" aria-pressed="${state.answers[q.id] === o.key}">
            <b>${o.label}</b><span>${o.note}</span>
          </button>`).join('')}
      </div>
    </div>`).join('');
}

function renderQuiz() {
  const box = $('#quizList');
  if (!box) return;
  box.innerHTML = quizMarkup();
  updateCalcButton();
}

function setAnswer(axis, key) {
  if (!QUESTIONS.some(q => q.id === axis && q.options.some(o => o.key === key))) return;
  state.answers[axis] = key;
  renderQuiz();
}

function missingAnswers() {
  return QUESTIONS.filter(q => !state.answers[q.id]);
}

function updateCalcButton() {
  const btn = $('#btnCalc');
  if (!btn) return;
  const left = missingAnswers().length;
  btn.classList.toggle('is-ready', left === 0);
  btn.textContent = left === 0 ? '내 본질부터 뜯어보기' : `질문 ${left}개만 더 고르면 돼요`;
}

function monthDays(y, m, calendar, leap) {
  if (calendar === 'solar') return new Date(y, m, 0).getDate();
  const days = [];
  for (let d = 1; d <= 30; d++) if (lunarToSolar(y, m, d, leap)) days.push(d);
  return days.length;
}

function updateDays(keep) {
  const y = +$('#fYear').value, m = +$('#fMonth').value;
  const leap = $('#fLeap').checked;
  const n = monthDays(y, m, state.calendar, leap);
  const prev = keep ?? +$('#fDay').value;
  fillSelect($('#fDay'), 1, n, v => `${v}일`, Math.min(prev || 1, n));
}

function refreshLeap() {
  const wrap = $('#leapWrap');
  if (state.calendar !== 'lunar') { wrap.hidden = true; $('#fLeap').checked = false; return; }
  wrap.hidden = false;
  const y = +$('#fYear').value, m = +$('#fMonth').value;
  let leapOk = false;
  for (let d = 1; d <= 30; d++) if (lunarToSolar(y, m, d, true)) { leapOk = true; break; }
  $('#fLeap').disabled = !leapOk;
  if (!leapOk) $('#fLeap').checked = false;
  const lbl = $('#leapWrap span');
  if (lbl) lbl.textContent = leapOk ? '윤달입니다 — 한 해에 한 번 더 있는 달' : `${y}년 ${m}월에는 윤달이 없어요`;
}

/* ── 원국표(한자) — 접힌 영역 안에서만 ───────── */
function renderPillars(r) {
  const cards = r.hanja.pillars.map(p => `
    <div class="pillar">
      <div class="p-label">${p.label}</div>
      <div class="p-sip">${p.stemSip === '일간(나)' ? '<b>일간 · 나</b>' : p.stemSip}${p.gongmang ? '<span class="badge-gm">空</span>' : ''}</div>
      <div class="p-stem" style="color:${ELEM_STYLE[p.stemEl].color}">${p.stemHanja}</div>
      <div class="p-branch" style="color:${ELEM_STYLE[p.branchEl].color}">${p.branchHanja}
        <span class="unsung">${p.unsung} · ${p.branchSip}</span>
      </div>
      <div class="p-hidden">${p.hidden.map(hd => `${hd.hanja} ${hd.sip}`).join('<br>')}</div>
      <div class="p-nayin">${p.nayinHanja} ${p.nayinKo}</div>
    </div>`).join('');

  const plain = r.hanja.pillars.map(p => `
    <div class="plain-row">
      <span class="tag">${p.label}</span>
      <span class="plain-txt"><b>${p.stemKo}${p.branchKo}</b> —
        ${p.stemSip === '일간(나)' ? '나 자신' : `${p.stemSip}(${p.stemPlain})`} ·
        ${p.unsung}(${p.unsungPlain}) ·
        ${p.branchSip}(${p.branchSipPlain}) · 납음 ${p.nayinKo}</span>
    </div>`).join('');

  return `<div class="pillar-grid ${r.hanja.pillars.length === 3 ? 'three' : ''}">${cards}</div>
  <div class="plain-list"><h4>쉬운 말로 다시 읽으면</h4>${plain}</div>`;
}

function renderGlossary(r) {
  const un = r.hanja.pillars.map(p => `<div class="rel"><span class="tag">${p.label}</span><span><b>${p.unsung}</b> — ${r.unsungNote[p.unsung] || ''}</span></div>`).join('');
  const sip = r.sipLegend.map(x => `<div class="sip-item"><b>${x.hanja} ${x.name}</b><span>${x.plain} — ${x.def}</span></div>`).join('');
  return `
  <details class="glossary">
    <summary>글자가 낯설면 여기서 확인하세요 — 12운성 · 십성</summary>
    <div class="glossary-body">
      <h4>12운성 · 기둥마다의 기세</h4>
      <div class="rel-list">${un}</div>
      <h4 style="margin-top:12px">십성 · 나와의 관계</h4>
      <div class="sip-grid">${sip}</div>
    </div>
  </details>`;
}

function renderWonguk(r) {
  return `
  <details class="wonguk">
    <summary>
      <span class="w-sum-ico">${ico('book', 18)}</span>
      <span class="w-sum-txt"><b>한자 여덟 글자 펼쳐 보기</b><i>옛 용어가 궁금할 때만 열어 보세요</i></span>
      <span class="w-sum-arrow">▾</span>
    </summary>
    <div class="wonguk-body">
      <p class="tiny">태어난 해·달·날·시를 네 기둥으로 세운 표예요. 한자는 그대로 두고 바로 아래에 쉬운 말로 다시 적었어요.</p>
      ${renderPillars(r)}
      <p class="tiny">기둥 위쪽 작은 글씨는 ‘십성(나와의 관계)’, 지지 아래는 ‘12운성과 지지 십성’, 맨 아래 금색 글씨는 ‘납음오행’이에요.</p>
      ${!r.meta.hourKnown ? '<p class="tiny">시간을 모르면 시주를 비우고 세 기둥으로 읽어요. 말년·자식 영역만 비어 있을 뿐, 나머지 판단에는 큰 지장이 없습니다.</p>' : ''}
      ${renderGlossary(r)}
    </div>
  </details>`;
}

/* ── 공통 조각 ─────────────────────────────── */
const secHead = (cls, icon, title, sub, num) => `
  <div class="sec-head">
    <span class="sec-ico ${cls}">${num ? `<b>${num}</b>` : ico(icon, 18)}</span>
    <div><h3>${title}</h3><p>${sub}</p></div>
  </div>`;

const starsOf = n => '★'.repeat(n) + '☆'.repeat(Math.max(0, 5 - n));

/* ── 표지 · 본질 한 줄 비유 ───────────────── */
function renderHero(r) {
  const h = r.hero, i = r.identity;
  return `
  <section class="card hero-card" id="sel0">
    <div class="hero-top">
      ${mascot(h.el, 'big')}
      <div class="bubble hero-bubble">
        <b>이 사주, 제가 다 훑어봤어요</b>
        <span>먼저 딱 한 줄만. 타고난 결은 <em>&lsquo;${i.stemTag}&rsquo;</em>이에요.</span>
      </div>
    </div>
    <p class="hero-anim">${h.animals}</p>
    <h2 class="hero-day">${h.dayTitle}</h2>
    <p class="hero-quote">${i.title}</p>
    <p class="hero-sub">${i.sub}</p>
    <div class="chip-row">
      ${h.kw.map(k => `<span class="chip">${k}</span>`).join('')}
      <span class="chip score">2027년 ${h.score}점</span>
    </div>
    <p class="hero-date">${h.solarTxt}${h.lunarTxt ? ' · ' + h.lunarTxt : ''} · ${h.hourTxt} · ${h.gender}</p>
  </section>`;
}

/* ── 사회적 가면 vs 방구석 본성 ────────────── */
function renderMask(r) {
  return `
  <section class="card vs-card">
    ${secHead('coral', 'people', '남들이 보는 나 vs 방구석의 나', '이 격차가 클수록 혼자 있을 때 더 지쳐요')}
    <div class="vs-grid">
      <div class="vs-col">
        <div class="vs-tag">😎 남들이 보는 나</div>
        <div class="vs-bubble">${r.mask.outer}</div>
      </div>
      <div class="vs-line" aria-hidden="true"><span>↕</span></div>
      <div class="vs-col">
        <div class="vs-tag">🛋️ 방구석의 나</div>
        <div class="vs-bubble">${r.mask.inner}</div>
      </div>
    </div>
    <p class="vs-bridge">${r.mask.clash}</p>
    <p class="vs-bridge soft">${r.mask.breakAt}</p>
    <p class="vs-flavor">${r.identity.flavor}</p>
    <p class="vs-bridge">${r.mask.bridge}</p>
    <p class="tiny">${r.identity.tank}</p>
    <p class="tiny">${r.identity.fuel}</p>
  </section>`;
}

/* ── 무료 맛보기 — 본질 한 장면 + 2027년 한 줄 + 함정 ─── */
function renderPreview(r) {
  const f = r.free;
  const preview = shareCopy(r);
  return `
  <section class="card preview-card" id="free">
    <div class="free-tag">🔍 여기까지는 무료</div>
    <div class="free-read">
      <div class="fr-top">
        <span class="fr-k">먼저 하나만 짚어볼게요</span>
        <span class="fr-nick">${f.read.nick}</span>
      </div>
      <p class="fr-hit">${f.read.hit}</p>
      <p class="fr-cost">${f.read.cost}</p>
      <p class="fr-more">여기서 끊었어요 — 그다음에 벌어지는 일은 1장에서 이어집니다.</p>
    </div>
    <h3 class="free-h">2027년, 한 줄 예고</h3>
    <p class="pv-line">${f.yearLine}</p>
    <div class="trap">
      <div class="trap-head">${head(2, 'sm')}<b>올해 가장 조심해야 할 함정 1가지</b></div>
      <p class="trap-title">${f.trap.title}</p>
      <p class="trap-text">${f.trap.text}</p>
      <p class="trap-lens">${f.trap.lens}</p>
    </div>
    <div class="share-cta">
      <p class="sc-k">💌 친구한테 보내서 "너는 뭐 나와?" 받아내기</p>
      <p class="sc-preview">“${preview}”</p>
      <button class="btn-share" id="btnShareFree" type="button">친구한테 보내고 캡처 받기 💌</button>
      <button class="linkish center" id="btnLinkFree" type="button">링크만 복사</button>
    </div>
  </section>`;
}

/* ── ① 시냅스 — 사주 × 세 가지 선택 ───────── */
function renderSynapse(r) {
  const s = r.synapse;
  const blocks = s.lines.map(l => `
    <div class="syn-block${l.align ? ' is-align' : l.near ? ' is-near' : ' is-clash'}">
      <div class="sb-head">
        <span class="sb-no">${l.no}</span>
        <div><b>${l.k}</b><span>고른 답 · ${l.pick}</span></div>
        <span class="sb-tag">${l.align ? '사주와 같은 쪽' : l.near ? '비슷하지만 다름' : '사주와 엇갈리는 쪽'}</span>
      </div>
      <p class="sb-psy">${l.psy}</p>
      <p class="sb-echo"><b>${l.echoLabel}</b> ${l.echo}</p>
      <p class="sb-bridge">${l.bridge}</p>
      ${l.mix ? `<p class="sb-mix">${l.mix}</p>` : ''}
    </div>`).join('');
  return `
  <section class="card synapse-card" id="sel1">
    ${secHead('sky', 'sparkle', '내 사주 × 내가 고른 답', '같은 생년월일이라도, 세 답이 다르면 다른 사람이 돼요', '1')}
    <div class="syn-top">
      <span class="syn-name">${s.name}</span>
      <span class="syn-stem">타고난 결 · ${s.stemTag}</span>
    </div>
    <p class="sec-intro">${r.intro.synapse}</p>
    ${blocks}
    <p class="syn-sum">${s.summary}</p>
  </section>`;
}

/* ── ② 통합 풀이 — 돈·일·인연·건강 ──────── */
function renderManual(r) {
  const items = r.domains.map(d => `
    <article class="rp-block">
      <div class="rp-head">
        <span class="rp-ico">${ico(d.icon, 18)}</span>
        <b>${d.name}</b>
        <span class="rp-line">${d.line}</span>
        <span class="rp-score">${d.score}</span>
      </div>
      <p class="rp-take">${d.take}</p>
      <p class="rp-why">${d.why}</p>
      <p class="rp-calc">${d.calc}</p>
      <p class="rp-psy"><b>당신의 경우</b> ${d.psy}</p>
      <div class="doavoid">
        <div class="do"><b>챙길 것</b><div class="da-list">${d.do.map(v => `<span>${v}</span>`).join('')}</div></div>
        <div class="dont"><b>피할 것</b><div class="da-list">${d.avoid.map(v => `<span>${v}</span>`).join('')}</div></div>
      </div>
    </article>`).join('');
  return `
  <section class="card manual-card" id="sel2">
    ${secHead('coral', 'target', '2027년 돈 · 일 · 인연 · 건강', '네 개를 따로 보면 놓치는 게 있어요. 붙여서 읽어요', '2')}
    <p class="sec-intro">${r.intro.manual}</p>
    ${items}
    <div class="rx-line">${ico('drop', 15)} <span>${r.prescription.short}</span></div>
    <p class="rx-badges">${r.prescription.color.slice(0, 2).map(c => `<span class="chip">${c}</span>`).join('')}
      <span class="chip">${r.prescription.dir}</span><span class="chip">${r.prescription.time}</span></p>
  </section>`;
}

/* ── ③ 자폭 버튼 3 ──────────────────────── */
function renderBombs(r) {
  const items = r.bombs.map(x => `
    <article class="bomb${x.hot ? ' is-rel' : ''}">
      <div class="bomb-no">${x.no}</div>
      <div class="bomb-body">
        <span class="bomb-k">${x.k}</span>${x.hot ? '<span class="bomb-rel">올해 제일 뜨거운 자리</span>' : ''}
        <h4>${x.h}</h4>
        <p>${x.t}</p>
        ${x.fix ? `<p class="bomb-fix"><b>막는 법</b> ${x.fix}</p>` : ''}
      </div>
    </article>`).join('');
  return `
  <section class="card mark-card" id="sel3">
    ${secHead('coral', 'flame', '내 인생 자폭 버튼 3가지', '누르면 반드시 터지는, 내가 반복하는 버릇이에요', '3')}
    <p class="sec-lead-line">좋은 말은 안 해요. 이 세 개만 안 눌러도 인생이 두 배 편해져요.</p>
    <p class="sec-intro">${r.intro.bomb}</p>
    <p class="bomb-order">고른 답을 기준으로 줄을 세웠어요. 첫 번째 버튼부터 막으면 나머지 둘도 같이 느슨해져요.</p>
    <div class="bomb-list">${items}</div>
  </section>`;
}

/* ── ④ 인생 치트키 3 ─────────────────────── */
function renderCheats(r) {
  const items = r.cheat.map((x, i) => `
    <article class="cheat${i === r.cheatTop ? ' is-rel' : ''}">
      <div class="cheat-top"><span class="cheat-k">${x.k}</span><span class="cheat-no">0${i + 1}</span></div>
      ${i === r.cheatTop ? '<span class="cheat-rel">내 결정 방식엔 이 치트키부터</span>' : ''}
      <h4>${x.h}</h4>
      <p>${x.t}</p>
    </article>`).join('');
  return `
  <section class="card cheat-card" id="sel4">
    ${secHead('mint', 'sparkle', '내 인생 치트키 3가지', '이 조건만 맞으면 남들보다 두 배 치고 나가요', '4')}
    <p class="sec-intro">${r.intro.cheat}</p>
    <p class="cheat-hint">${r.cheatHint}</p>
    <div class="cheat-grid">${items}</div>
    <div class="rx-line">${ico('drop', 15)} <span>${r.prescription.short}</span></div>
  </section>`;
}

/* ── ⑤ 2027년 화학반응 ──────────────────── */
function renderChem(r) {
  const x = r.chem;
  const scores = r.domains.map(d => `
    <div class="score-item">
      <span class="si-ico">${ico(d.icon, 15)}</span>
      <span class="si-name">${d.name}</span>
      <span class="si-bar"><i style="width:${d.score}%"></i></span>
      <span class="si-num">${d.score}</span>
      <span class="si-line"><b>${d.line}</b> ${d.tip}</span>
    </div>`).join('');
  return `
  <section class="card chem-card" id="sel5">
    ${secHead('sky', 'target', '2027년 화학반응', '당신이라는 사람 × 2027년의 장면', '5')}
    <div class="road">
      <span class="road-name">2027년은 · ${x.roadName}</span>
      <p>${x.road}</p>
    </div>
    <div class="bubble chem-bubble">
      ${head(2, 'sm')}
      <p>${x.collide}</p>
    </div>
    <div class="chem-notes">
      <p>${x.first}</p>
      <p>${x.second}</p>
      <p class="chem-note">${x.note}</p>
      <div class="chem-pair">
        <div class="cp good"><b>🌞 ${r.timing.best.map(m => m.m + '월').join('·')}</b><span>${x.peak}</span></div>
        <div class="cp bad"><b>☔ ${r.timing.worst.map(m => m.m + '월').join('·')}</b><span>${x.pit}</span></div>
      </div>
    </div>
    <div class="score-strip">${scores}</div>
    <p class="tiny">네 영역 점수는 사주와 고른 답을 함께 반영한 값이에요.</p>
  </section>`;
}

/* ── ⑥ 소나기 오는 달 · 햇살 좋은 달 ──────────── */
function renderTiming(r) {
  const card = (m, kind) => `
    <article class="tl-card ${kind}">
      <div class="tl-top"><span class="tl-m">${m.m}월</span><span class="tl-range">${m.range}</span></div>
      <div class="tl-stars">${starsOf(m.stars)}</div>
      <b class="tl-tag">${m.tag}</b>
      <p>${m.line}</p>
    </article>`;
  return `
  <section class="card timing-card" id="sel6">
    ${secHead('coral', 'calendar', '2027년 소나기 오는 달 vs 햇살 좋은 달', '우산 챙길 달 2곳, 소풍 가는 달 2곳', '6')}
    <p class="sec-lead-line">${r.timing.line}</p>
    <p class="sec-intro">${r.intro.timing}</p>
    <div class="tl-psy"><b>당신의 결정 방식에 맞춰</b><p>${r.timing.psy}</p></div>
    <h4 class="tl-h bad">☔ 소나기 오는 달</h4>
    <p class="tl-note bad">${r.timing.worstNote}</p>
    <div class="tl-col">${r.timing.worst.map(m => card(m, 'bad')).join('')}</div>
    <h4 class="tl-h good">🌞 햇살 좋은 달</h4>
    <p class="tl-note good">${r.timing.bestNote}</p>
    <div class="tl-col">${r.timing.best.map(m => card(m, 'good')).join('')}</div>
    <div class="halves">
      <div class="half-line"><b>상반기</b><span>${r.year.halves.first.phrase}</span></div>
      <div class="half-line"><b>하반기</b><span>${r.year.halves.second.phrase}</span></div>
    </div>
    <p class="tiny">${r.year.halves.advice} 절기 기준이라 달력 1일이 아니라 절입일부터 그 달이 시작해요.</p>
  </section>`;
}


function weatherIcon(key) {
  const c = { rain: '#8FA6B8', cloud: '#C0B5A6', breeze: '#8FBFA6', clear: '#8FC59B', sun: '#F0B45A' }[key] || '#C0B5A6';
  if (key === 'sun') return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="4.2" fill="${c}" fill-opacity=".3"/><path d="M12 2.6v2.4M12 19v2.4M2.6 12h2.4M19 12h2.4M5.4 5.4l1.7 1.7M16.9 16.9l1.7 1.7M18.6 5.4l-1.7 1.7M7.1 16.9l-1.7 1.7"/></svg>`;
  if (key === 'clear') return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round"><circle cx="9" cy="9.5" r="3.2" fill="${c}" fill-opacity=".28"/><path d="M9 3.6v1.8M3.1 9.5h1.8M4.9 5.4l1.3 1.3M13.1 5.4l-1.3 1.3"/><path d="M9.5 18.5h8.2a2.6 2.6 0 0 0 0-5.2 3.6 3.6 0 0 0-6.9-.9 2.9 2.9 0 0 0-1.3 6.1z"/></svg>`;
  if (key === 'breeze') return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round"><path d="M3 9.5h8.4a2.4 2.4 0 1 0-2.4-2.4"/><path d="M3 14h11.6a2.4 2.4 0 1 1-2.4 2.4"/><path d="M3 18.6h6.2"/></svg>`;
  if (key === 'cloud') return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linejoin="round"><path d="M7.4 18.2h9.2a3.1 3.1 0 0 0 0-6.2 4.3 4.3 0 0 0-8.2-1 3.5 3.5 0 0 0-1 7.2z" fill="${c}" fill-opacity=".16"/></svg>`;
  return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7.2 15.4h9.4a3 3 0 0 0 0-6 4.2 4.2 0 0 0-8-1 3.4 3.4 0 0 0-1.4 7z" fill="${c}" fill-opacity=".14"/><path d="M8.5 18.4l-.9 2M12 18.4l-.9 2M15.5 18.4l-.9 2"/></svg>`;
}

/* ── ⑦ 2027년 흐름 — 사계절 4장 + 결정적 3달 ───── */
function renderFlow(r) {
  const seasons = r.quarters.map(q => `
    <article class="se-card">
      <div class="se-top">
        <b class="se-name">${q.key}</b>
        <span class="se-range">${q.range}</span>
        <span class="se-stars">${starsOf(q.stars)}</span>
      </div>
      <p class="se-tag">${q.title}</p>
      <p class="se-lead">${q.lead}</p>
      <p class="se-line soft">${q.bandLine}</p>
      <p class="se-act">${q.actLine}</p>
    </article>`).join('');
  const decisive = r.decisive.map(d => `
    <article class="dc-card ${d.role}">
      <div class="dc-top">
        <span class="dc-role">${d.title}</span>
        <span class="dc-m">${d.m}월</span>
        <span class="mi">${weatherIcon(d.weather.key)}</span>
        <span class="dc-range">${d.range}</span>
        <span class="ms">${starsOf(d.stars)}</span>
      </div>
      <p>${d.text}</p>
    </article>`).join('');
  return `
  <section class="card flow-card" id="sel7">
    ${secHead('honey', 'leaf', '2027년 흐름 — 사계절 네 번, 결정적 세 달', '달마다 같은 말을 반복하지 않고, 갈리는 석 달만 짚어요', '7')}
    <p class="flow-note">${r.calNote}</p>
    <p class="flow-year">올해의 기본 방향 — ${r.yearLineNote}</p>
    <div class="se-grid">${seasons}</div>
    <h4 class="tl-h">결정적 세 달 — 여기만 달력에 표시하세요</h4>
    <div class="dc-list">${decisive}</div>
    <p class="tiny">별은 절기 기준 그 달의 흐름이에요. 별 2개 이하인 달은 큰 결정을 미루세요.</p>
  </section>`;
}

/* ── ⑥ 만세력 원국표 ──────────────────────── */
function renderWongukCard(r) {
  return `
  <section class="card wonguk-card" id="sel8">
    ${secHead('sky', 'book', '만세력 원국표', '한자 여덟 글자가 궁금할 때만 열어 보세요', '8')}
    <p class="tiny">풀이에는 어려운 말을 하나도 안 썼어요. 여기 안에서만 옛 용어를 그대로 보여 드려요.</p>
    ${renderWonguk(r)}
  </section>`;
}

/* ── 저장 · 공유 ───────────────────────────── */
function saveBar(id) {
  return `
  <div class="save-bar" id="${id}">
    <span class="save-label">간직하기</span>
    <button class="sbtn" data-act="card" type="button">🖼 요약 카드</button>
    <button class="sbtn" data-act="pdf" type="button">📄 PDF 저장</button>
    <button class="sbtn share" data-act="share" type="button">💌 공유하기</button>
    <button class="sbtn" data-act="link" type="button">🔗 링크 복사</button>
  </div>`;
}

function renderShare(r) {
  return `
  <section class="card share-card" id="sel9">
    ${secHead('mint', 'gift', '간직하고 나누기', '카드로 저장하거나 PDF로 인쇄해 두세요')}
    ${saveBar('saveBarBottom')}
    <p class="closing">${r.intro.closing}</p>
    <p class="tiny">PDF는 인쇄 창에서 ‘PDF로 저장’을 고르면 됩니다. 입력한 생년월일은 서버로 보내지 않아요. 모든 계산은 이 브라우저 안에서 끝납니다.</p>
    <button class="linkish" id="btnRelock" type="button">잠금 다시 걸기 (테스트용)</button>
  </section>`;
}

/* ── 전체 그리기 ───────────────────────────── */
let last = null;

function renderResult(chart, r, opts = {}) {
  const scroll = opts.scroll ?? 'smooth';
  const paid = `
    ${renderSynapse(r)}
    ${renderManual(r)}
    ${renderBombs(r)}
    ${renderCheats(r)}
    ${renderChem(r)}
    ${renderTiming(r)}
    ${renderFlow(r)}
    ${renderWongukCard(r)}
    ${renderShare(r)}`;

  const html = `
  ${renderHero(r)}
  ${saveBar('saveBarTop')}
  ${renderMask(r)}
  ${renderPreview(r)}
  <section class="locked-wrap${state.unlocked ? ' is-open' : ''}" id="paid">
    <div class="locked-inner" id="paidInner">${paid}</div>
    <div class="locked-veil" aria-hidden="true"></div>
    <div class="paywall" id="paywall">
      <div class="paywall-card">
        <div class="pw-mascot">${mascot(2, 'pw')}</div>
        <p class="pw-kicker">${PAY_FREE_RATIO}</p>
        <b class="pw-title">방금 찔렸죠? 붕어빵 1개 값 990원</b>
        <p class="pw-desc">당신이 고른 세 답까지 사주에 엮어서, 어디서 새는지 순서대로 짚어 둔 장이에요.</p>
        <ul class="pw-list">
          <li>내 사주 × 내가 고른 답 — 세 장면 교차 풀이</li>
          <li>2027년 돈 · 일 · 인연 · 건강 통합 풀이</li>
          <li>내 인생 자폭 버튼 3가지 · 치트키 3가지</li>
          <li>2027년 화학반응 · 소나기 오는 달 · 사계절 흐름 · 원국표</li>
        </ul>
        <button class="btn-primary" id="btnUnlock" type="button">지금 990원으로 막아두기</button>
        <button class="linkish" id="btnTestUnlock" type="button">체험판 미리 열기 (테스트용)</button>
        <p class="tiny center">지금은 결제 연동 전이에요. 테스트 버튼은 결제 없이 열립니다.</p>
      </div>
    </div>
  </section>`;

  const box = $('#result');
  box.hidden = false;
  box.innerHTML = html;
  if (scroll !== 'none') {
    requestAnimationFrame(() => setTimeout(() => box.scrollIntoView({ behavior: scroll, block: 'start' }), 40));
  }

  bindResult(r, chart);
  updateLockUI();
  last = { chart, reading: r };
  window.__last = last;
}

function bindResult(r, chart) {
  $$('.save-bar').forEach(bar => {
    $$('.sbtn', bar).forEach(b => {
      b.onclick = () => {
        const act = b.dataset.act;
        if (act === 'card') saveCard(r, chart);
        if (act === 'pdf') { toast('인쇄 창에서 ‘PDF로 저장’을 고르세요'); setTimeout(() => window.print(), 350); }
        if (act === 'link') copy(location.href, '링크를 복사했습니다');
        if (act === 'share') shareResult(r);
      };
    });
  });
  const freeShare = $('#btnShareFree');
  if (freeShare) freeShare.onclick = () => shareResult(r);
  const freeLink = $('#btnLinkFree');
  if (freeLink) freeLink.onclick = () => copy(location.href, '링크를 복사했습니다');
  const unlockBtn = $('#btnUnlock');
  if (unlockBtn) unlockBtn.onclick = openPayModal;
  const testBtn = $('#btnTestUnlock');
  if (testBtn) testBtn.onclick = () => unlock('체험판으로 열었습니다 — 실제 결제는 없었어요');
  const relock = $('#btnRelock');
  if (relock) relock.onclick = () => {
    state.unlocked = false;
    try { localStorage.removeItem(UNLOCK_KEY); } catch (e) { /* 사생활 보호 모드 */ }
    updateLockUI();
    toast('잠금을 다시 걸었습니다');
    const el = $('#paywall');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
}

/* ── 잠금 · 결제 모달 ──────────────────────── */
function updateLockUI() {
  const wrap = $('#paid');
  if (!wrap) return;
  wrap.classList.toggle('is-open', state.unlocked);
  const nav = $('#quicknav');
  if (nav) nav.hidden = !state.unlocked;
  const bar = $('#saveBarTop');
  if (bar) bar.hidden = !state.unlocked;
}

function unlock(msg) {
  state.unlocked = true;
  try { localStorage.setItem(UNLOCK_KEY, '1'); } catch (e) { /* 저장 못 해도 이번 화면은 열림 */ }
  closePayModal();
  updateLockUI();
  toast(msg || '전체 비밀수첩을 열었습니다');
  const el = $('#sel1');
  if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
}

function openPayModal() {
  const m = $('#payModal');
  if (!m) return;
  m.hidden = false;
  requestAnimationFrame(() => m.classList.add('on'));
  const close = $('#payClose');
  if (close) close.onclick = closePayModal;
  m.onclick = e => { if (e.target === m) closePayModal(); };
  const pay = $('#btnPay');
  if (pay) pay.onclick = () => unlock('테스트 결제로 열었습니다 — 실제 결제는 없었어요');
  const t = $('#btnModalTest');
  if (t) t.onclick = () => unlock('체험판으로 열었습니다 — 실제 결제는 없었어요');
  const pay2 = $('#btnPayMain');
  if (pay2) pay2.onclick = () => unlock('테스트 결제로 열었습니다 — 실제 결제는 없었어요');
}

function closePayModal() {
  const m = $('#payModal');
  if (!m || m.hidden) return;
  m.classList.remove('on');
  setTimeout(() => { m.hidden = true; }, 180);
}

/* ── 저장 · 공유 ───────────────────────────── */
async function saveCard(r, c) {
  try {
    const canvas = await renderCard(r, c, location.href.split('?')[0]);
    const blob = await new Promise(res => canvas.toBlob(res, 'image/png'));
    const name = `사주탐정-2027-${c.solar.y}${String(c.solar.m).padStart(2, '0')}${String(c.solar.d).padStart(2, '0')}.png`;
    if (navigator.canShare && navigator.canShare({ files: [new File([blob], name, { type: 'image/png' })] })) {
      try {
        await navigator.share({ files: [new File([blob], name, { type: 'image/png' })], title: '사주탐정 2027' });
        return;
      } catch (e) { /* 공유 취소 시 저장으로 넘어감 */ }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('카드를 저장했습니다');
  } catch (e) {
    toast('카드를 만들지 못했습니다. 다시 시도해 주세요.');
  }
}

async function copy(text, msg) {
  try {
    await navigator.clipboard.writeText(text);
    toast(msg);
  } catch (e) {
    const ta = document.createElement('textarea');
    ta.value = text; document.body.appendChild(ta); ta.select();
    document.execCommand('copy'); ta.remove();
    toast(msg);
  }
}

/* ── 공유 (바이럴) — 친구가 "너는 뭐 나와?" 하고 캡처 보내게 ── */
function shareCopy(r) {
  return `야 나 이거 해봤는데 내 방구석 버릇 다 들킴 소름;; 나는 '${r.identity.tag}' 타입이래 ㅋㅋ 너는 뭐 나오는지 해보고 캡처 보내봐`;
}

function sharePayload(r) {
  const url = location.href.split('#')[0];
  return { title: '사주탐정 2027 · 방구석에서 이불 킥하는 진짜 내 사용설명서', text: shareCopy(r), url };
}

async function shareResult(r) {
  const p = sharePayload(r);
  if (navigator.share) {
    try { await navigator.share(p); return; }
    catch (e) { if (e && e.name === 'AbortError') return; /* 사용자가 닫음 */ }
  }
  await copy(`${p.text}\n${p.url}`, '공유 문구를 복사했어요 — 카톡에 붙여넣으면 돼요');
}

let toastTimer;
function toast(msg) {
  let t = $('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('on'), 2400);
}

/* ── 실행 ─────────────────────────────────── */
function readInput() {
  return {
    calendar: state.calendar,
    y: +$('#fYear').value,
    m: +$('#fMonth').value,
    d: +$('#fDay').value,
    leap: $('#fLeap').checked,
    hour: $('#fNoHour').checked ? null : HOUR_OPTIONS[+$('#fHour').value]?.hour ?? null,
    minute: 0,
    gender: state.gender,
    jaMode: $('#fJo').checked ? 'jo' : 'ya',
  };
}

function run(scrollMode = 'smooth') {
  const left = missingAnswers();
  if (left.length) {
    toast(`질문 ${left.length}개가 아직 비어 있어요 — 하나만 더 고르면 돼요`);
    const card = $(`.q-card[data-axis="${left[0].id}"]`);
    if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
  const input = readInput();
  const chart = computeChart(input);
  if (chart.error) { toast(chart.error); return; }
  lastInput = input;
  const reading = buildReading(chart, { answers: state.answers });
  renderResult(chart, reading, { scroll: scrollMode });
  syncUrl(input);
}

function syncUrl(input) {
  const q = new URLSearchParams();
  q.set('y', input.y); q.set('m', input.m); q.set('d', input.d);
  if (input.calendar === 'lunar') q.set('c', 'l');
  if (input.leap) q.set('l', '1');
  q.set('h', input.hour === null ? 'x' : input.hour);
  q.set('g', input.gender);
  QUESTIONS.forEach(qq => { if (state.answers[qq.id]) q.set(qq.id === 'contact' ? 'a1' : qq.id === 'stress' ? 'a2' : 'a3', state.answers[qq.id]); });
  if (input.jaMode === 'jo') q.set('j', 'jo');
  history.replaceState(null, '', `${location.pathname}?${q.toString()}`);
}

function loadFromUrl() {
  const q = new URLSearchParams(location.search);
  const map = { contact: q.get('a1'), stress: q.get('a2'), decide: q.get('a3') };
  QUESTIONS.forEach(qq => { if (map[qq.id] && qq.options.some(o => o.key === map[qq.id])) state.answers[qq.id] = map[qq.id]; });
  if (!q.has('y') || missingAnswers().length) { renderQuiz(); return false; }
  state.calendar = q.get('c') === 'l' ? 'lunar' : 'solar';
  state.gender = q.get('g') === 'f' ? 'f' : 'm';
  $$('.seg-btn[data-cal]').forEach(b => b.classList.toggle('is-on', b.dataset.cal === state.calendar));
  $$('.seg-btn[data-gender]').forEach(b => b.classList.toggle('is-on', b.dataset.gender === state.gender));
  const yr = +q.get('y');
  if (yr >= 1900 && yr <= 2026) $('#fYear').value = String(yr);
  $('#fMonth').value = q.get('m');
  refreshLeap();
  updateDays(+q.get('d'));
  if (q.get('l') === '1') { $('#fLeap').checked = true; updateDays(+q.get('d')); }
  const h = q.get('h');
  if (h === 'x') {
    $('#fNoHour').checked = true;
    $('#fHour').value = HOUR_OPTIONS.length;
  } else {
    const idx = HOUR_OPTIONS.findIndex(o => String(o.hour) === h);
    $('#fNoHour').checked = false;
    $('#fHour').value = idx >= 0 ? idx : HOUR_OPTIONS.length;
  }
  $('#fJo').checked = q.get('j') === 'jo';
  return true;
}

/* ── 이벤트 ───────────────────────────────── */
function bind() {
  $$('.seg-btn[data-cal]').forEach(b => b.onclick = () => {
    state.calendar = b.dataset.cal;
    $$('.seg-btn[data-cal]').forEach(x => x.classList.toggle('is-on', x === b));
    refreshLeap(); updateDays();
  });
  $$('.seg-btn[data-gender]').forEach(b => b.onclick = () => {
    state.gender = b.dataset.gender;
    $$('.seg-btn[data-gender]').forEach(x => x.classList.toggle('is-on', x === b));
  });
  ['#fYear', '#fMonth'].forEach(s => $(s).onchange = () => { refreshLeap(); updateDays(); });
  $('#fLeap').onchange = () => updateDays();
  $('#fHour').onchange = () => {
    $('#fNoHour').checked = +$('#fHour').value === HOUR_OPTIONS.length;
  };
  $('#fNoHour').onchange = () => {
    if ($('#fNoHour').checked) $('#fHour').value = HOUR_OPTIONS.length;
  };
  $('#btnCalc').onclick = () => run('smooth');
  document.addEventListener('click', e => {
    const b = e.target.closest('.q-opt[data-axis]');
    if (!b) return;
    setAnswer(b.dataset.axis, b.dataset.key);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closePayModal(); });
}

const coverArts = $('.cover-arts');
if (coverArts) coverArts.innerHTML = mascot(2, 'cover');

try { state.unlocked = localStorage.getItem(UNLOCK_KEY) === '1'; } catch (e) { state.unlocked = false; }
initForm();
bind();
if (loadFromUrl()) run('auto');
window.__app = { computeChart, buildReading, renderCard, renderOg, run, ART, state, unlock, relock: () => { state.unlocked = false; try { localStorage.removeItem(UNLOCK_KEY); } catch (e) { } updateLockUI(); } };
