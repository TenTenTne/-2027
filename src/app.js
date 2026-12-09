// ───────────────────────────────────────────────────────────────
//  화면 조립 — 귀여운 한지 카드 · 한글만 보이는 풀이
// ───────────────────────────────────────────────────────────────
import { computeChart, HOUR_OPTIONS, lunarToSolar } from './engine.js';
import { buildReading } from './reading.js';
import { ELEM_STYLE } from './content.js';
import { renderCard } from './card.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const state = { calendar: 'solar', gender: 'm' };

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
  fillSelect($('#fHour'), 0, HOUR_OPTIONS.length, i => (i === HOUR_OPTIONS.length ? '시간 모름 (모르면 비워 두세요)' : HOUR_OPTIONS[i].label), HOUR_OPTIONS.length);
  updateDays(4);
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

/* ── 원국표(한자) — 접힌 영역 ───────────────── */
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
        ${p.branchSip}(${p.branchSipPlain}) ·
        납음 ${p.nayinKo}</span>
    </div>`).join('');

  return `<div class="pillar-grid ${r.hanja.pillars.length === 3 ? 'three' : ''}">${cards}</div>
  <div class="plain-list"><h4>쉬운 말로 다시 읽으면</h4>${plain}</div>`;
}

function renderGlossary(r) {
  const un = r.hanja.pillars.map(p => `<div class="rel"><span class="tag">${p.label}</span><span><b>${p.unsung}</b> — ${r.unsungNote[p.unsung] || ''}</span></div>`).join('');
  const sip = r.sipLegend.map(x => `<div class="sip-item"><b>${x.hanja} ${x.name}</b><span>${x.plain} — ${x.def}</span></div>`).join('');
  return `
  <details class="glossary">
    <summary>모르는 글자가 나오면 여기서 확인하세요 — 12운성 · 십성</summary>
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
      <span class="w-sum-txt"><b>만세력 원국표 자세히 보기</b><i>한자 여덟 글자와 십성·12운성이 궁금할 때만 열어 보세요</i></span>
      <span class="w-sum-arrow">▾</span>
    </summary>
    <div class="wonguk-body">
      <p class="tiny">태어난 해·달·날·시를 네 기둥으로 세운 표예요. 한자는 그대로 두고 바로 아래에 쉬운 말로 다시 적었어요.</p>
      ${renderPillars(r)}
      <p class="tiny">기둥 위쪽 작은 글씨는 ‘십성(나와의 관계)’, 지지 아래는 ‘12운성과 지지 십성’, 맨 아래 금색 글씨는 ‘납음오행’이에요.</p>
      ${!r.chart.hourKnown ? '<p class="tiny">시간을 모르면 시주를 비우고 세 기둥으로 읽어요. 말년·자식 영역만 비어 있을 뿐, 나머지 판단에는 큰 지장이 없습니다.</p>' : ''}
      ${renderGlossary(r)}
    </div>
  </details>`;
}

/* ── ① 본질 ───────────────────────────────── */
function renderEssence(r) {
  const items = r.essence.items.map(it => `
    <article class="essay">
      <h4><span class="e-ico">${ico(it.icon, 17)}</span>${it.name}</h4>
      ${it.paras.map(p => `<p>${p}</p>`).join('')}
      <p class="essay-tip">${ico('sparkle', 14)} ${it.tip}</p>
    </article>`).join('');

  const maxW = Math.max(...r.elements.map(e => e.weight), 1);
  const elems = r.elements.map(e => `
    <div class="elem">
      ${elemBadge(e.el, 40)}
      <div class="elem-k">${e.ko}</div>
      <div class="elem-n">${e.count}</div>
      <div class="elem-bar"><i style="width:${Math.round(e.weight / maxW * 100)}%;background:${e.style.color}"></i></div>
    </div>`).join('');

  return `
  <p class="essay-lead">${r.essence.intro}</p>
  <div class="essay-grid">${items}</div>
  <div class="elem-panel">
    <h4>${ico('sparkle', 16)} 오행의 분포</h4>
    <div class="elem-cute">${elems}</div>
    <p class="elem-note">${r.essence.elementSummary}</p>
  </div>
  ${renderWonguk(r)}`;
}

/* ── ② 2027 총론 & 네 가지 운세 ───────────────── */
function renderYear(r) {
  const y = r.year2027;
  const half = (h, icoName) => `
    <div class="half">
      <div class="half-h">${ico(icoName, 16)} <b>${h.name}</b></div>
      <div class="half-word">${h.phrase}</div>
      <div class="stars" aria-label="${h.avg}점">${'★'.repeat(Math.round(+h.avg))}<span>${'★'.repeat(5 - Math.round(+h.avg))}</span></div>
    </div>`;

  const doms = y.domains.map(d => `
    <article class="dom">
      <div class="dom-h"><span class="d-ico">${ico(d.icon, 18)}</span><h4>${d.name}</h4></div>
      ${d.paras.map(p => `<p>${p}</p>`).join('')}
      <div class="doavoid">
        <div class="do"><b>챙길 것</b><span>${d.tip}</span></div>
        <div class="dont"><b>피할 것</b><span>${d.care}</span></div>
      </div>
    </article>`).join('');

  return `
  <p class="essay-lead">${y.intro[0]}</p>
  <div class="year-intro">${y.intro.slice(1).map(p => `<p>${p}</p>`).join('')}</div>
  <div class="half-row">${half(y.halves.first, 'sun')}${half(y.halves.second, 'moon')}</div>
  <p class="half-advice">${ico('sparkle', 14)} ${y.halves.advice}</p>
  <div class="dom-grid">${doms}</div>`;
}

/* ── ③ 세 가지 비법 ───────────────────────── */
function renderSecrets(r) {
  const n = r.secrets.nayin;
  const g = r.secrets.gongmang;
  const s = r.secrets.sewoon;

  const nayin = `
  <article class="secret">
    <div class="secret-head">
      <span class="secret-seal seal-wood">${ico('sprout', 18)}</span>
      <div>
        <div class="secret-no">비법 하나 · 타고난 기질의 소리</div>
        <h3>${n.name} — ${n.img}</h3>
      </div>
    </div>
    <div class="chips">${n.kw.map(k => `<span class="chip">${k}</span>`).join('')}</div>
    <div class="secret-body">
      ${n.items.map(it => `<div class="best"><b>${it.k}</b><p>${it.v}</p></div>`).join('')}
      <div class="peak-box">
        <h4>${ico('sparkle', 15)} 살아가며 빛나는 순간</h4>
        <p>${n.peak}</p>
      </div>
      <div class="risk-box">
        <h4>${ico('cloud', 15)} 조심해야 할 고비</h4>
        <p>${n.risk}</p>
      </div>
      <p class="essay-lead small">${n.tie}</p>
      <p class="tiny">${n.note}</p>
    </div>
  </article>`;

  const gongmang = `
  <article class="secret">
    <div class="secret-head">
      <span class="secret-seal seal-sky">${ico('cloud', 18)}</span>
      <div>
        <div class="secret-no">비법 둘 · 내 사주의 빈자리와 채움</div>
        <h3>${g.has ? '비어 있는 자리 — ' + g.branchesKo : '빈자리 없이 채워지는 사주'}</h3>
      </div>
    </div>
    <p class="secret-q">${g.has ? '여덟 글자 중 짝을 못 지은 두 글자예요. 채우려 애쓰면 헛되고, 비워 두면 오히려 트입니다.' : '이 사주는 여덟 글자 안에 빈자리가 직접 걸리지 않았어요.'}</p>
    <div class="secret-body">
      <p class="essay-lead small">${g.why}</p>
      <div class="rel-list">
        ${g.hits.map(h => `<div class="rel"><span class="tag">${h.key === 'none' ? '빈자리 없음' : h.label}</span><span>${h.text}</span></div>`).join('')}
      </div>
      <div class="two-col">
        <div class="mini"><h4>비워서 얻는 운</h4>${g.gains.map(x => `<p>${x}</p>`).join('')}</div>
        <div class="mini"><h4>채워야 할 운</h4>${g.fills.map(x => `<p>${x}</p>`).join('')}</div>
      </div>
      <div class="story-box">
        <h4>2027년, 실제로 이렇게 일어나요</h4>
        <p>${g.story}</p>
      </div>
      <div class="act-box">
        <h4>그래서 실제로 어떻게 하면 되나요</h4>
        ${g.actions.map(a => `<div class="act-row"><span class="tag">${a[0]}</span><span>${a[1]}</span></div>`).join('')}
      </div>
      <p class="tiny">${g.note}</p>
    </div>
  </article>`;

  const side = (o, iconName, cls) => `
    <div class="mini ${cls}">
      <h4>${ico(iconName, 16)} ${o.name}</h4>
      <div class="big-plain">${o.sip}(${o.sipPlain})${o.unsung ? ` · ${o.unsung}(${o.unsungPlain})` : ''}</div>
      ${o.paras.map(p => `<p>${p}</p>`).join('')}
      <div class="doavoid">
        <div class="do"><b>챙길 것</b>${o.do.map(x => `<span>${x}</span>`).join('')}</div>
        <div class="dont"><b>피할 것</b>${o.avoid.map(x => `<span>${x}</span>`).join('')}</div>
      </div>
    </div>`;

  const sewoon = `
  <article class="secret">
    <div class="secret-head">
      <span class="secret-seal seal-coral">${ico('sun', 18)}</span>
      <div>
        <div class="secret-no">비법 셋 · 2027년의 겉과 속</div>
        <h3>남들 눈에 보이는 성과 vs 통장에 남는 실속</h3>
      </div>
    </div>
    <p class="secret-q">2027년은 하늘의 기운이 겉을, 땅의 기운이 속을 맡아요. 둘을 나눠 봐야 올해의 실속이 보입니다.</p>
    <div class="secret-body">
      <div class="two-col">
        ${side(s.outer, 'sun', 'half-sun')}
        ${side(s.inner, 'moon', 'half-moon')}
      </div>
      <p class="essay-lead small">${s.bridge}</p>
      <h4 class="sub-h">내 사주와 2027년이 만나는 자리</h4>
      <div class="rel-list">
        ${s.rels.map(x => `<div class="rel"><span class="tag ${x.type === '충' ? 'chung' : ''}">${x.type}</span><span><b>${x.where} ${x.branchKo}</b> — ${x.text}</span></div>`).join('')}
      </div>
      <p class="tiny">${s.note}</p>
    </div>
  </article>`;

  return `<div class="secret-stack">${nayin}${gongmang}${sewoon}</div>`;
}

/* ── 월별 ─────────────────────────────────── */
function weatherIcon(key) {
  const c = { rain: '#7E95A6', cloud: '#B0A08A', breeze: '#8FA98A', clear: '#8CA06B', sun: '#D2A055' }[key] || '#B0A08A';
  if (key === 'sun') return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="4.2" fill="${c}" fill-opacity=".22"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.2 5.2l1.9 1.9M16.9 16.9l1.9 1.9M18.8 5.2l-1.9 1.9M7.1 16.9l-1.9 1.9"/></svg>`;
  if (key === 'clear') return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.6" stroke-linecap="round"><circle cx="9" cy="9.5" r="3.2" fill="${c}" fill-opacity=".22"/><path d="M9 3.6v1.8M3.1 9.5h1.8M4.9 5.4l1.3 1.3M13.1 5.4l-1.3 1.3"/><path d="M9.5 18.5h8.2a2.6 2.6 0 0 0 0-5.2 3.6 3.6 0 0 0-6.9-.9 2.9 2.9 0 0 0-1.3 6.1z"/></svg>`;
  if (key === 'breeze') return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.6" stroke-linecap="round"><path d="M3 9.5h8.4a2.4 2.4 0 1 0-2.4-2.4"/><path d="M3 14h11.6a2.4 2.4 0 1 1-2.4 2.4"/><path d="M3 18.6h6.2"/></svg>`;
  if (key === 'cloud') return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"><path d="M7.4 18.2h9.2a3.1 3.1 0 0 0 0-6.2 4.3 4.3 0 0 0-8.2-1 3.5 3.5 0 0 0-1 7.2z" fill="${c}" fill-opacity=".1"/></svg>`;
  return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7.2 15.4h9.4a3 3 0 0 0 0-6 4.2 4.2 0 0 0-8-1 3.4 3.4 0 0 0-1.4 7z" fill="${c}" fill-opacity=".1"/><path d="M8.5 18.4l-.9 2M12 18.4l-.9 2M15.5 18.4l-.9 2"/></svg>`;
}

function renderMonths(r) {
  const cols = ['#7E95A6', '#B0A08A', '#C9B69A', '#8FA98A', '#D2A055'];
  const strip = r.months.map(m => `<div><span style="background:${cols[Math.min(4, m.stars - 1)]}"></span>${m.m}월</div>`).join('');
  return `
  <div class="month-strip">${strip}</div>
  <div class="month-grid">
    ${r.months.map(m => {
      const col = cols[Math.min(4, m.stars - 1)];
      return `<div class="mcard">
        <div class="mcard-top">
          <div class="gz">${m.koName}</div>
          <div class="range">${m.range}</div>
        </div>
        <div class="w">${weatherIcon(m.weather.key)}<b style="color:${col}">${m.weather.name}</b><i>${m.weather.desc}</i></div>
        <div class="sip"><span>${m.sip}</span> ${m.sipPlain} · ${m.animal}의 달</div>
        <div class="line">${m.line}</div>
        <div class="extra">${m.extra}</div>
        <div class="mact">
          <div class="mdo"><b>챙길 것</b>${m.tip}</div>
          <div class="mno"><b>피할 것</b>${m.caution}</div>
        </div>
        ${m.notes.length ? `<div class="tip">${m.notes.slice(0, 2).join(' ')}</div>` : ''}
      </div>`;
    }).join('')}
  </div>`;
}

/* ── 처방 ─────────────────────────────────── */
function renderRx(r) {
  const p = r.prescription;
  return `
  <div class="rx-hero">
    ${elemBadge(p.el, 46)}
    <div>
      <div class="rx-title">${p.title}</div>
      <div class="rx-sub">${p.theme}</div>
    </div>
  </div>
  <p class="essay-lead small">${p.why}</p>
  <div class="presc-grid">
    <div class="presc">
      <div class="lbl">곁에 두면 좋은 색</div>
      <div class="swatches">${p.colorHex.map(c => `<i style="background:${c}"></i>`).join('')}</div>
      <div class="val">${p.color.join(' · ')}</div>
    </div>
    <div class="presc">
      <div class="lbl">방위 · 시간 · 숫자</div>
      <div class="val">${p.dir}<br>${p.time}<br>${p.num}</div>
    </div>
    <div class="presc">
      <div class="lbl">공간 · 소품</div>
      <div class="val">${p.space.join(' · ')}<br><span class="mute">${p.item.join(' · ')}</span></div>
    </div>
    <div class="presc">
      <div class="lbl">행동 · 음식</div>
      <div class="val">${p.act.join(' · ')}<br><span class="mute">${p.food.join(' · ')}</span></div>
    </div>
  </div>
  <p class="tiny">${p.thinNote ? p.thinNote + ' ' : ''}${p.howNote}</p>`;
}

/* ── 대운 ─────────────────────────────────── */
function renderDaewoon(r, chart) {
  const nowAge = new Date().getFullYear() - chart.solar.y;
  return `
  <p class="essay-lead small">${r.daewoon.plainNote}</p>
  <p class="section-sub">${r.daewoon.note} 만 ${Math.round(r.daewoon.startAge)}세에 첫 대운이 들고, 10년마다 판이 바뀝니다. 옆으로 넘겨 보세요.</p>
  <div class="dw-scroll"><div class="dw-row">
    ${r.daewoon.list.map(d => {
      const on = nowAge >= d.fromAge && nowAge < d.fromAge + 10;
      return `<div class="dw ${on ? 'now' : ''}">
        <div class="age">${Math.round(d.fromAge)}세</div>
        <div class="gz">${d.ko || ''}</div>
        <div class="sip">${d.sip} · ${d.unsungKo}</div>
        <div class="dw-plain">${d.sipPlain}<br>${d.unsungPlain}</div>
      </div>`;
    }).join('')}
  </div></div>`;
}

/* ── 전체 그리기 ───────────────────────────── */
let last = null;

function renderResult(chart, r, scrollMode = 'smooth') {
  const c = chart;
  const html = `
  <section class="card hero" id="sel0">
    <span class="hero-year-badge">2027 · 붉은 양의 해</span>
    <div class="hero-art">${ART.sheep}</div>
    <p class="hero-anim">${r.hero.animals}</p>
    <h2 class="hero-day">${r.hero.dayName}</h2>
    <p class="hero-title">${r.hero.dayTitle}</p>
    <p class="hero-lead">${r.hero.lead}</p>
    <div class="hero-kw">
      ${r.hero.kw.map(k => `<span class="kw">${k}</span>`).join('')}
      <span class="kw strong">${r.hero.strong ? '기운 넉넉' : '기운 보충'} ${r.hero.balance}%</span>
    </div>
    <div class="hero-year">
      <div class="hy-row"><span class="hy-ico sun">${ico('sun', 18)}</span><b>겉운</b><span>${r.secrets.sewoon.outer.name}</span></div>
      <div class="hy-row"><span class="hy-ico moon">${ico('moon', 18)}</span><b>속운</b><span>${r.secrets.sewoon.inner.name}</span></div>
    </div>
    <p class="hero-meta">${r.hero.solarTxt} · ${r.hero.lunarTxt} · ${r.hero.hourTxt} · ${r.hero.gender}</p>
    <p class="hero-note">${ico('sparkle', 13)} ${r.hero.strong ? '타고난 힘이 넉넉한 편이라, 그 힘을 어디에 쓸지가 관건이에요.' : '타고난 힘이 조금 모자란 편이라, 나를 채워 주는 것을 먼저 챙기는 게 좋아요.'}</p>
  </section>

  <section class="card" id="sel1">
    <div class="sec-head">
      <span class="sec-ico wood">${ico('sprout', 20)}</span>
      <div><h3>나의 타고난 본질</h3><p>성격 · 연애 · 일 · 돈, 네 가지로 나눠 길게 풀었어요</p></div>
    </div>
    ${renderEssence(r)}
  </section>

  <section class="card" id="sel2">
    <div class="sec-head">
      <span class="sec-ico coral">${ico('sun', 20)}</span>
      <div><h3>2027 정미년, 나에게 오는 흐름</h3><p>붉은 양의 해 · 재물 · 직장 · 사람 · 건강</p></div>
    </div>
    ${renderYear(r)}
  </section>

  <section class="card" id="sel3">
    <div class="sec-head">
      <span class="sec-ico sky">${ico('sparkle', 20)}</span>
      <div><h3>잘 안 알려진 세 가지 비법</h3><p>납음 · 빈자리 · 겉과 속 — 보통 만세력이 말해 주지 않는 것들</p></div>
    </div>
    ${renderSecrets(r)}
  </section>

  <section class="card" id="sel4">
    <div class="sec-head">
      <span class="sec-ico sage">${ico('leaf', 20)}</span>
      <div><h3>2027년 열두 달</h3><p>절기 기준으로 나눈 달마다의 기상도와 챙길 것</p></div>
    </div>
    ${renderMonths(r)}
  </section>

  <section class="card" id="sel5">
    <div class="sec-head">
      <span class="sec-ico honey">${ico('drop', 20)}</span>
      <div><h3>2027년 처방</h3><p>부족한 기운을 색 · 방위 · 행동으로 채우는 법</p></div>
    </div>
    ${renderRx(r)}
  </section>

  <section class="card" id="sel6">
    <div class="sec-head">
      <span class="sec-ico lilac">${ico('moon', 20)}</span>
      <div><h3>10년 대운</h3><p>인생의 큰 계절 — 지금 내가 어디에 서 있는지</p></div>
    </div>
    ${renderDaewoon(r, c)}
  </section>

  <section class="card" id="sel7">
    <div class="sec-head">
      <span class="sec-ico coral">${ico('gift', 20)}</span>
      <div><h3>간직하고 나누기</h3><p>요약 카드로 저장하거나 링크로 보내 보세요</p></div>
    </div>
    <div class="share-row">
      <button class="btn-ghost primary" id="btnCard">요약 카드 PNG 저장</button>
      <button class="btn-ghost" id="btnLink">링크 복사</button>
      <button class="btn-ghost" id="btnText">글로 복사</button>
      <button class="btn-ghost" id="btnPrint">인쇄하기</button>
    </div>
    <p class="tiny">입력한 생년월일은 서버로 보내지 않아요. 모든 계산은 이 브라우저 안에서 끝납니다.</p>
  </section>
  `;

  const box = $('#result');
  box.hidden = false;
  $('#quicknav').hidden = false;
  box.innerHTML = html;
  if (scrollMode !== 'none') {
    requestAnimationFrame(() => setTimeout(() => {
      const el = $('#result');
      if (el) el.scrollIntoView({ behavior: scrollMode, block: 'start' });
    }, 40));
  }

  $('#btnCard').onclick = () => saveCard(r, c);
  $('#btnLink').onclick = () => copy(location.href, '링크를 복사했습니다');
  $('#btnText').onclick = () => copy(buildText(r, c), '요약 글을 복사했습니다');
  $('#btnPrint').onclick = () => window.print();

  last = { chart: c, reading: r };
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

function buildText(r, c) {
  const p = r.hanja.pillars.map(x => `${x.stemKo}${x.branchKo}`).join(' ');
  return [
    `사주탐정 2027 · 나의 사주 이야기`,
    `생년: ${c.solar.y}-${String(c.solar.m).padStart(2, '0')}-${String(c.solar.d).padStart(2, '0')} (${c.hourKnown ? '시진 입력' : '시간 모름'})`,
    `사주: ${p}`,
    `일간: ${r.hero.ilganKo} — ${r.hero.dayTitle}`,
    `납음: ${r.secrets.nayin.name} (${r.secrets.nayin.img})`,
    `2027 정미년: 겉운 ${r.secrets.sewoon.outer.name} · 속운 ${r.secrets.sewoon.inner.name}`,
    `처방: ${r.prescription.ko} 기운 — ${r.prescription.color.join('·')}, ${r.prescription.dir}`,
    ``,
    location.href,
  ].join('\n');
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
  toastTimer = setTimeout(() => t.classList.remove('on'), 2200);
}

/* ── 실행 ─────────────────────────────────── */
function run(scrollMode = 'smooth') {
  const input = {
    calendar: state.calendar,
    y: +$('#fYear').value,
    m: +$('#fMonth').value,
    d: +$('#fDay').value,
    leap: $('#fLeap').checked,
    hour: +$('#fHour').value === HOUR_OPTIONS.length ? null : HOUR_OPTIONS[+$('#fHour').value].hour,
    minute: 0,
    gender: state.gender,
    jaMode: $('#fJo').checked ? 'jo' : 'ya',
  };
  const chart = computeChart(input);
  if (chart.error) { toast(chart.error); return; }
  const reading = buildReading(chart);
  renderResult(chart, reading, scrollMode);
  syncUrl(input);
}

function syncUrl(input) {
  const q = new URLSearchParams();
  q.set('y', input.y); q.set('m', input.m); q.set('d', input.d);
  if (input.calendar === 'lunar') q.set('c', 'l');
  if (input.leap) q.set('l', '1');
  q.set('h', input.hour === null ? 'x' : input.hour);
  q.set('g', input.gender);
  if (input.jaMode === 'jo') q.set('j', 'jo');
  history.replaceState(null, '', `${location.pathname}?${q.toString()}`);
}

function loadFromUrl() {
  const q = new URLSearchParams(location.search);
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
  if (h === 'x') $('#fHour').value = HOUR_OPTIONS.length;
  else {
    const idx = HOUR_OPTIONS.findIndex(o => String(o.hour) === h);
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
  $('#btnCalc').onclick = () => run('smooth');
}

const coverArts = $('.cover-arts');
if (coverArts) coverArts.innerHTML = ART.sheep;

initForm();
bind();
if (loadFromUrl()) run('auto');
window.__app = { computeChart, buildReading, renderCard, run, ART };
