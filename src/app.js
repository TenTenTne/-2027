// ───────────────────────────────────────────────────────────────
//  화면 조립 — 무료 맛보기 → 990원 잠금 → 고민 맞춤 풀이
//  · 본문에는 쉬운 한글만. 한자는 '원국표 자세히 보기' 안에서만.
// ───────────────────────────────────────────────────────────────
import { computeChart, HOUR_OPTIONS, lunarToSolar } from './engine.js';
import { buildReading } from './reading.js';
import { ELEM_STYLE } from './content.js';
import { renderCard, renderOg } from './card.js';
import { CONCERNS } from './digest.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const state = { calendar: 'solar', gender: 'm', concern: 'money', unlocked: false };
const UNLOCK_KEY = 'sajutamjung2027.unlock';
let lastInput = null;

/* ── 그림(인라인 SVG) ───────────────────────── */
const ART = {
  // 2027 붉은 아기 양
  sheep: `<svg viewBox="0 0 200 176" class="art-sheep" aria-hidden="true">
    <g class="art-clouds" fill="#FFF1E2">
      <circle cx="28" cy="44" r="13"/><circle cx="44" cy="38" r="9"/>
      <circle cx="168" cy="52" r="15"/><circle cx="182" cy="44" r="9"/>
    </g>
    <g class="art-sun">
      <circle cx="163" cy="30" r="13" fill="#FBE3C8"/>
      <g stroke="#EEBF8E" stroke-width="2.6" stroke-linecap="round">
        <path d="M163 8v-4M163 56v4M185 30h4M137 30h-4M179 14l3-3M147 14l-3-3M179 46l3 3M147 46l-3 3"/>
      </g>
    </g>
    <g class="art-legs" fill="#F3D9C9" stroke="#E7C4B1" stroke-width="2">
      <rect x="80" y="126" width="11" height="26" rx="5.5"/>
      <rect x="112" y="126" width="11" height="26" rx="5.5"/>
    </g>
    <g class="art-wool" fill="#FFFBF3" stroke="#EAD2C0" stroke-width="2.4">
      <circle cx="66" cy="82" r="19"/><circle cx="86" cy="68" r="21"/><circle cx="110" cy="66" r="20"/>
      <circle cx="132" cy="76" r="18"/><circle cx="144" cy="94" r="15"/><circle cx="122" cy="112" r="16"/>
      <circle cx="88" cy="116" r="16"/><circle cx="68" cy="104" r="15"/>
    </g>
    <ellipse cx="104" cy="94" rx="43" ry="33" fill="#FFFBF3" stroke="#EAD2C0" stroke-width="2.4"/>
    <g class="art-horns" stroke="#D9A15B" stroke-width="5.4" fill="none" stroke-linecap="round">
      <path d="M66 62c-7-9-18-9-21-1-2 6 3 11 9 10"/>
      <path d="M90 56c3-10 13-14 18-8 4 5 1 11-5 12"/>
    </g>
    <g class="art-head">
      <ellipse cx="72" cy="86" rx="13" ry="9" transform="rotate(-18 72 86)" fill="#F9D9C9" stroke="#E7C4B1" stroke-width="2"/>
      <ellipse cx="103" cy="80" rx="13" ry="9" transform="rotate(16 103 80)" fill="#F9D9C9" stroke="#E7C4B1" stroke-width="2"/>
      <ellipse cx="84" cy="90" rx="27" ry="25" fill="#FDEDE3" stroke="#E7C4B1" stroke-width="2.4"/>
      <circle cx="75" cy="88" r="3.4" fill="#4A3B33"/><circle cx="94" cy="88" r="3.4" fill="#4A3B33"/>
      <circle cx="76.2" cy="86.8" r="1.1" fill="#fff"/><circle cx="95.2" cy="86.8" r="1.1" fill="#fff"/>
      <ellipse cx="65" cy="98" rx="5.4" ry="3.4" fill="#F7B8A7" opacity=".75"/>
      <ellipse cx="104" cy="98" rx="5.4" ry="3.4" fill="#F7B8A7" opacity=".75"/>
      <path d="M81 100c2 2.4 5 2.4 7 0" stroke="#C98C77" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <path d="M84 56c-2-6 2-9 6-8" stroke="#EAD2C0" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    </g>
    <g class="art-hat">
      <path d="M57 70c0-12 12-20 27-20s27 8 27 20z" fill="#C08A6E" stroke="#A9745A" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M54 70.5h60" stroke="#A9745A" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M66 58c7-5 29-5 36 0" stroke="#DDB49D" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <circle cx="84" cy="49" r="3.6" fill="#E9BE9F" stroke="#C08A6E" stroke-width="1.6"/>
      <path d="M58 70l-3 6M110 70l3 6" stroke="#A9745A" stroke-width="2.2" stroke-linecap="round"/>
    </g>
    <g class="art-glass">
      <circle cx="151" cy="118" r="12.5" fill="#EAF2F9" fill-opacity=".6" stroke="#7E9CBB" stroke-width="4"/>
      <path d="M142 108a11 11 0 0 1 8-4" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".85"/>
      <path d="M160 127l9 9" stroke="#7E9CBB" stroke-width="5.4" stroke-linecap="round"/>
      <path d="M168 138l4 4" stroke="#C08A6E" stroke-width="6.4" stroke-linecap="round"/>
    </g>
    <path d="M120 78c8 2 12 8 12 15" stroke="#E2725B" stroke-width="0" fill="none"/>
    <g class="art-scarf">
      <path d="M92 112c8 5 20 6 30 2l3 8c-11 5-25 4-35-2z" fill="#F09C86"/>
      <path d="M118 120c5 3 8 9 8 15l-8 2c-1-6-4-10-8-13z" fill="#E88C74"/>
    </g>
    <g class="art-sparkle" fill="#F0B98A">
      <path d="M36 96l2.4 5.6L44 104l-5.6 2.4L36 112l-2.4-5.6L28 104l5.6-2.4z" opacity=".8"/>
      <path d="M158 112l1.9 4.4 4.4 1.9-4.4 1.9-1.9 4.4-1.9-4.4-4.4-1.9 4.4-1.9z" opacity=".7"/>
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
  renderConcernPick();
}

function renderConcernPick() {
  const box = $('#concernPick');
  if (!box) return;
  box.innerHTML = CONCERNS.map(c => `
    <button class="pick${c.key === state.concern ? ' is-on' : ''}" type="button" data-concern="${c.key}" aria-pressed="${c.key === state.concern}">
      <span class="pick-emoji">${c.emoji}</span><span class="pick-label">${c.label}</span>
    </button>`).join('');
  $$('.pick', box).forEach(b => {
    b.onclick = () => {
      state.concern = b.dataset.concern;
      renderConcernPick();
      if (lastInput) {
        const chart = computeChart(lastInput);
        if (!chart.error) {
          const reading = buildReading(chart, { concern: state.concern });
          renderResult(chart, reading, { scroll: 'none' });
          syncUrl(lastInput);
        }
      }
    };
  });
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
      <span class="w-sum-txt"><b>만세력 원국표 자세히 보기</b><i>한자 여덟 글자와 옛 용어가 궁금할 때만 열어 보세요</i></span>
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
const secHead = (cls, icon, title, sub) => `
  <div class="sec-head">
    <span class="sec-ico ${cls}">${ico(icon, 20)}</span>
    <div><h3>${title}</h3><p>${sub}</p></div>
  </div>`;

const secLead = (line, score, kw, scoreLabel) => `
  <div class="sec-lead">
    <p class="lead-line">${line}</p>
    <div class="lead-badges">
      ${score != null ? `<span class="b-score">${scoreLabel || `${score}점`}</span>` : ''}
      ${(kw || []).slice(0, 3).map(k => `<span class="b-kw">${k}</span>`).join('')}
    </div>
  </div>`;

const starsOf = n => '★'.repeat(n) + '☆'.repeat(Math.max(0, 5 - n));

/* ── 표지 ─────────────────────────────────── */
function renderHero(r) {
  const h = r.hero;
  return `
  <section class="card hero" id="sel0">
    <span class="hero-year-badge">2027 · 붉은 양의 해</span>
    <div class="hero-art">${ART.sheep}</div>
    <p class="hero-anim">${h.animals}</p>
    <h2 class="hero-day">${h.dayTitle}</h2>
    <p class="hero-lead">${h.oneLine}</p>
    <div class="hero-kw">
      ${h.kw.map(k => `<span class="kw">${k}</span>`).join('')}
      <span class="kw strong">올해 ${h.score}점</span>
    </div>
    <p class="hero-meta">${h.solarTxt}${h.lunarTxt ? ' · ' + h.lunarTxt : ''} · ${h.hourTxt} · ${h.gender}</p>
  </section>`;
}

/* ── 무료 맛보기 ────────────────────────────── */
function renderFree(r) {
  const f = r.free;
  return `
  <section class="card free-card" id="free">
    <div class="free-tag">무료로 먼저 보여 드려요</div>
    <h3 class="free-h">2027년 한 줄 총평</h3>
    <p class="free-year">${f.yearLine}</p>
    <p class="free-yy">${f.yinYang}</p>
    <div class="trap">
      <div class="trap-head"><span>⚠️</span><b>올해 당신이 가장 조심해야 할 함정 1가지</b></div>
      <p class="trap-title">${f.trap.title}</p>
      <p class="trap-text">${f.trap.text}</p>
    </div>
    <div class="free-concern">
      <span>내 고민 · ${f.concern.emoji} ${f.concern.label}</span>
      <p>이 고민의 답은 아래 잠금 안에 있어요</p>
    </div>
    <button class="linkish center" id="btnLinkFree" type="button">🔗 이 사주 링크 복사</button>
  </section>`;
}

/* ── ① 고민 맞춤 ───────────────────────────── */
function renderConcern(r) {
  const c = r.concern;
  const chips = CONCERNS.map(x => `<button class="pick pick-sm${x.key === c.key ? ' is-on' : ''}" type="button" data-concern="${x.key}">${x.emoji} ${x.short}</button>`).join('');
  return `
  <section class="card" id="sel1">
    ${secHead('coral', 'target', '내 고민 맞춤 풀이', '지금 가장 궁금한 것부터 먼저 풀었어요')}
    ${secLead(c.headline, c.score, c.kw)}
    <div class="pick-row">${chips}</div>
    <p class="body-p">${c.take}</p>
    <div class="timing-inline">
      <div class="ti-row best"><b>움직일 달</b><span>${c.timing.best.map(m => `${m.m}월`).join(' · ')}</span></div>
      <div class="ti-row worst"><b>피할 달</b><span>${c.timing.worst.map(m => `${m.m}월`).join(' · ')}</span></div>
    </div>
    <p class="tiny">${c.timing.summary}${c.timing.diff ? ' 전체 흐름과 이 고민 기준은 조금 다를 수 있어요.' : ''}</p>
    <div class="doavoid">
      <div class="do"><b>챙길 것</b><div class="da-list">${c.do.map(x => `<span>${x}</span>`).join('')}</div></div>
      <div class="dont"><b>피할 것</b><div class="da-list">${c.avoid.map(x => `<span>${x}</span>`).join('')}</div></div>
    </div>
  </section>`;
}

/* ── ② 피할 달 · 기회 달 ─────────────────────── */
function renderTiming(r) {
  const card = (m, kind) => `
    <article class="tcard ${kind}">
      <div class="tc-top">
        <span class="tc-m">${m.m}월</span>
        <span class="tc-range">${m.range}</span>
        <span class="tc-stars">${starsOf(m.stars)}</span>
      </div>
      <b class="tc-tag">${m.tag}</b>
      <p>${m.line}</p>
    </article>`;
  return `
  <section class="card" id="sel2">
    ${secHead('sky', 'calendar', '올해의 결정적 타이밍', '피할 달 2곳 vs 돈·기회가 들어오는 달 2곳')}
    ${secLead(r.timing.line, r.year.score, ['피할 달 2곳', '기회 달 2곳'])}
    <h4 class="tl-h bad">✕ 피해야 할 달 2곳</h4>
    <p class="tl-note bad">${r.timing.worstNote}</p>
    <div class="tl-col">${r.timing.worst.map(m => card(m, 'bad')).join('')}</div>
    <h4 class="tl-h good">✓ 돈·기회가 들어오는 달 2곳</h4>
    <p class="tl-note good">${r.timing.bestNote}</p>
    <div class="tl-col">${r.timing.best.map(m => card(m, 'good')).join('')}</div>
    <div class="halves">
      <div class="half-line"><b>상반기</b><span>${r.year.halves.first.name.replace(/^상반기/, '')} · ${r.year.halves.first.phrase}</span></div>
      <div class="half-line"><b>하반기</b><span>${r.year.halves.second.name.replace(/^하반기/, '')} · ${r.year.halves.second.phrase}</span></div>
    </div>
    <p class="tiny">${r.year.halves.advice} 절기 기준이라 달력의 1일이 아니라 절입일부터 그 달이 시작해요.</p>
  </section>`;
}

/* ── ③ 네 가지 운세 ─────────────────────────── */
function renderDomains(r) {
  const cards = r.domains.map(d => `
    <article class="dom ${d.key}">
      <div class="dom-h">
        <span class="d-ico">${ico(d.icon, 18)}</span>
        <h4>${d.name}</h4>
        <span class="d-score">${d.score}점</span>
      </div>
      <p class="dom-line">${d.line}</p>
      ${d.paras.map(p => `<p class="body-p">${p}</p>`).join('')}
      <div class="doavoid">
        <div class="do"><b>챙길 것</b><div class="da-list"><span>${d.do}</span></div></div>
        <div class="dont"><b>피할 것</b><div class="da-list"><span>${d.avoid}</span></div></div>
      </div>
    </article>`).join('');
  const kw = r.domains.flatMap(d => d.kw).slice(0, 3);
  return `
  <section class="card" id="sel3">
    ${secHead('sage', 'star', '2027년 네 가지 운세', '재물 · 직장과 사업 · 인간관계 · 건강')}
    ${secLead('점수가 높은 곳에 힘을 싣고, 낮은 곳은 미리 막으세요.', r.year.score, kw)}
    <div class="dom-grid">${cards}</div>
  </section>`;
}

/* ── ④ 열두 달 ──────────────────────────────── */
function renderMonths(r) {
  const rows = r.months.map(m => `
    <li class="mrow s${m.stars}">
      <div class="mrow-top">
        <span class="mm">${m.m}월</span>
        <span class="mr">${m.range}</span>
        <span class="mi">${weatherIcon(m.weather.key)}</span>
        <span class="ms">${starsOf(m.stars)}</span>
      </div>
      <div class="mrow-body"><b>${m.tag}</b><span>${m.line}</span></div>
      ${m.extra ? `<p class="mrow-extra">${m.extra}</p>` : ''}
    </li>`).join('');
  return `
  <section class="card" id="sel4">
    ${secHead('honey', 'leaf', '2027년 열두 달 흐름', '절기 기준 달마다의 기상도 — 훑어보고 표시해 두세요')}
    ${secLead('세 달만 표시해 두면 나머지는 잊어도 됩니다.', r.year.score, ['★ 많은 달', '조심할 달', '쉬어 갈 달'])}
    <ul class="mlist">${rows}</ul>
    <p class="tiny">별이 많을수록 흐름이 환한 달이에요. 별 2개 이하인 달은 큰 결정을 미루세요.</p>
  </section>`;
}

function weatherIcon(key) {
  const c = { rain: '#7E95A6', cloud: '#B0A08A', breeze: '#8FA98A', clear: '#8CA06B', sun: '#D2A055' }[key] || '#B0A08A';
  if (key === 'sun') return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="4.2" fill="${c}" fill-opacity=".22"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.2 5.2l1.9 1.9M16.9 16.9l1.9 1.9M18.8 5.2l-1.9 1.9M7.1 16.9l-1.9 1.9"/></svg>`;
  if (key === 'clear') return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.6" stroke-linecap="round"><circle cx="9" cy="9.5" r="3.2" fill="${c}" fill-opacity=".22"/><path d="M9 3.6v1.8M3.1 9.5h1.8M4.9 5.4l1.3 1.3M13.1 5.4l-1.3 1.3"/><path d="M9.5 18.5h8.2a2.6 2.6 0 0 0 0-5.2 3.6 3.6 0 0 0-6.9-.9 2.9 2.9 0 0 0-1.3 6.1z"/></svg>`;
  if (key === 'breeze') return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.6" stroke-linecap="round"><path d="M3 9.5h8.4a2.4 2.4 0 1 0-2.4-2.4"/><path d="M3 14h11.6a2.4 2.4 0 1 1-2.4 2.4"/><path d="M3 18.6h6.2"/></svg>`;
  if (key === 'cloud') return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"><path d="M7.4 18.2h9.2a3.1 3.1 0 0 0 0-6.2 4.3 4.3 0 0 0-8.2-1 3.5 3.5 0 0 0-1 7.2z" fill="${c}" fill-opacity=".1"/></svg>`;
  return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7.2 15.4h9.4a3 3 0 0 0 0-6 4.2 4.2 0 0 0-8-1 3.4 3.4 0 0 0-1.4 7z" fill="${c}" fill-opacity=".1"/><path d="M8.5 18.4l-.9 2M12 18.4l-.9 2M15.5 18.4l-.9 2"/></svg>`;
}

/* ── ⑤ 타고난 본질 ──────────────────────────── */
function renderEssence(r) {
  const e = r.essence;
  const items = e.items.map(it => `
    <article class="essay">
      <h4><span class="e-ico">${ico(it.icon, 16)}</span>${it.name}</h4>
      ${it.paras.filter(Boolean).map(p => `<p>${p}</p>`).join('')}
      <p class="essay-tip">${ico('sparkle', 13)} ${it.tip}</p>
    </article>`).join('');
  return `
  <section class="card" id="sel5">
    ${secHead('wood', 'sprout', '타고난 본질', '성격 · 연애 · 일 · 돈, 네 가지만 짧게')}
    ${secLead(e.headline, e.score, e.kw, `기운 ${e.score}%`)}
    <div class="essay-grid">${items}</div>
    <p class="elem-note">${e.elementLine}</p>
    ${renderWonguk(r)}
  </section>`;
}

/* ── ⑥ 처방 ─────────────────────────────────── */
function renderRx(r) {
  const p = r.prescription;
  return `
  <section class="card" id="sel6">
    ${secHead('honey', 'drop', '2027년 처방', '부족한 기운을 색 · 방위 · 행동으로 채우는 법')}
    ${secLead(p.short, null, [p.color[0], p.dir, p.num])}
    <p class="body-p">${p.why}</p>
    <div class="rx-hero">
      ${elemBadge(p.el, 44)}
      <div><div class="rx-title">${p.title}</div><div class="rx-sub">3주만 해 보면 달라져요</div></div>
    </div>
    <div class="presc-grid">
      <div class="presc"><div class="lbl">곁에 두면 좋은 색</div>
        <div class="swatches">${p.colorHex.map(c => `<i style="background:${c}"></i>`).join('')}</div>
        <div class="val">${p.color.join(' · ')}</div></div>
      <div class="presc"><div class="lbl">방위 · 시간 · 숫자</div><div class="val">${p.dir} · ${p.time} · ${p.num}</div></div>
      <div class="presc"><div class="lbl">공간 · 소품</div><div class="val">${p.space} · ${p.item}</div></div>
      <div class="presc"><div class="lbl">행동 · 음식</div><div class="val">${p.act} · ${p.food}</div></div>
    </div>
    <p class="tiny">${p.note}</p>
  </section>`;
}

/* ── 저장 · 공유 ───────────────────────────── */
function saveBar(id) {
  return `
  <div class="save-bar" id="${id}">
    <span class="save-label">간직하기</span>
    <button class="sbtn" data-act="card" type="button">🖼 요약 카드 저장</button>
    <button class="sbtn" data-act="pdf" type="button">📄 PDF로 저장</button>
    <button class="sbtn" data-act="link" type="button">🔗 링크 복사</button>
  </div>`;
}

function renderShare(r) {
  return `
  <section class="card" id="sel7">
    ${secHead('coral', 'gift', '간직하고 나누기', '카드로 저장하거나 PDF로 인쇄해 두세요')}
    ${saveBar('saveBarBottom')}
    <p class="tiny">PDF는 인쇄 창에서 ‘PDF로 저장’을 고르면 됩니다. 입력한 생년월일은 서버로 보내지 않아요. 모든 계산은 이 브라우저 안에서 끝납니다.</p>
    <button class="linkish" id="btnRelock" type="button">잠금 다시 걸기 (테스트용)</button>
  </section>`;
}

/* ── 전체 그리기 ───────────────────────────── */
let last = null;

function renderResult(chart, r, opts = {}) {
  const scroll = opts.scroll ?? 'smooth';
  const paid = `
    ${renderConcern(r)}
    ${renderTiming(r)}
    ${renderDomains(r)}
    ${renderMonths(r)}
    ${renderEssence(r)}
    ${renderRx(r)}
    ${renderShare(r)}`;

  const html = `
  ${renderHero(r)}
  ${saveBar('saveBarTop')}
  ${renderFree(r)}
  <section class="locked-wrap${state.unlocked ? ' is-open' : ''}" id="paid">
    <div class="locked-inner" id="paidInner">${paid}</div>
    <div class="locked-veil" aria-hidden="true"></div>
    <div class="paywall" id="paywall">
      <div class="paywall-card">
        <p class="pw-kicker">여기서부터는 잠금</p>
        <b class="pw-title">🔓 990원으로 전체 비밀수첩 열기</b>
        <ul class="pw-list">
          <li>${r.concern.emoji} ${r.concern.label} 맞춤 집중 풀이 + 결정적 타이밍</li>
          <li>✕ 피할 달 2곳 · ✓ 돈·기회 들어오는 달 2곳</li>
          <li>재물 · 직장 · 인간관계 · 건강 네 가지 운세</li>
          <li>2027년 열두 달 흐름과 처방</li>
        </ul>
        <button class="btn-primary" id="btnUnlock" type="button">990원으로 열기</button>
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
      };
    });
  });
  $$('.pick-row .pick').forEach(b => {
    b.onclick = () => {
      state.concern = b.dataset.concern;
      const c = computeChart(lastInput);
      if (c.error) return;
      renderResult(c, buildReading(c, { concern: state.concern }), { scroll: 'none' });
      syncUrl(lastInput);
      const el = $('#sel1');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
  });
  const unlockBtn = $('#btnUnlock');
  if (unlockBtn) unlockBtn.onclick = openPayModal;
  const testBtn = $('#btnTestUnlock');
  if (testBtn) testBtn.onclick = () => unlock('체험판으로 열었습니다 — 실제 결제는 없었어요');
  const freeLink = $('#btnLinkFree');
  if (freeLink) freeLink.onclick = () => copy(location.href, '링크를 복사했습니다');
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
  const input = readInput();
  const chart = computeChart(input);
  if (chart.error) { toast(chart.error); return; }
  lastInput = input;
  const reading = buildReading(chart, { concern: state.concern });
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
  q.set('k', state.concern);
  if (input.jaMode === 'jo') q.set('j', 'jo');
  history.replaceState(null, '', `${location.pathname}?${q.toString()}`);
}

function loadFromUrl() {
  const q = new URLSearchParams(location.search);
  if (q.has('k') && CONCERNS.some(c => c.key === q.get('k'))) state.concern = q.get('k');
  if (!q.has('y')) return false;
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
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closePayModal(); });
}

const coverArts = $('.cover-arts');
if (coverArts) coverArts.innerHTML = ART.sheep;

try { state.unlocked = localStorage.getItem(UNLOCK_KEY) === '1'; } catch (e) { state.unlocked = false; }
initForm();
bind();
if (loadFromUrl()) run('auto');
window.__app = { computeChart, buildReading, renderCard, renderOg, run, ART, state, unlock, relock: () => { state.unlocked = false; try { localStorage.removeItem(UNLOCK_KEY); } catch (e) { } updateLockUI(); } };
