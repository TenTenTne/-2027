// ───────────────────────────────────────────────────────────────
//  화면 조각(순수 문자열) — 클라이언트(app.js)와 서버 유료 리포트(api/reading.js)가 함께 씁니다
//  · DOM에 손대지 않습니다. 문자열만 만들고 돌려줍니다.
// ───────────────────────────────────────────────────────────────
import { ELEM_STYLE } from './content.js';

/* ── 그림(인라인 SVG) ───────────────────────── */
// 등딱지 무늬 — 육각형 조각(scute)으로 거북이 등짝처럼
export const hexPath = (cx, cy, r) => {
  const h = r * 0.866;
  return `M${cx - r} ${cy}L${cx - r / 2} ${cy - h}L${cx + r / 2} ${cy - h}L${cx + r} ${cy}L${cx + r / 2} ${cy + h}L${cx - r / 2} ${cy + h}Z`;
};
export const SHELL_SCUTES = [
  [80, 112, 13], [56, 112, 10], [104, 112, 10], [68, 131, 9], [92, 131, 9],
].map(([x, y, r]) => `<path class="m-shell-line" d="${hexPath(x, y, r)}"/>`).join('');

export const ART = {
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

export const ELEM_ICON = ['sprout', 'flame', 'pebble', 'bell', 'drop'];

// 오행별 캐릭터 색 — 크림·민트·버터·라일락·스카이 파스텔
export const MASCOT_TINT = { 0: '#D5F2DB', 1: '#FFD8C9', 2: '#FFEDBE', 3: '#E0E3FF', 4: '#CFE8FF' };
export const mascot = (el = 2, cls = '') =>
  `<span class="mascot ${cls}">${ART.mascotBody(MASCOT_TINT[el] ?? MASCOT_TINT[2])}</span>`;
export const head = (el = 2, cls = '') =>
  `<span class="mascot head ${cls}">${ART.detectiveHead(MASCOT_TINT[el] ?? MASCOT_TINT[2])}</span>`;

export const ico = (name, size = 18) =>
  `<span class="ico" style="width:${size}px;height:${size}px">${ART[name] || ART.sparkle}</span>`;

export const elemBadge = (el, size = 34) =>
  `<span class="elem-badge" style="--c:${ELEM_STYLE[el].color};--b:${ELEM_STYLE[el].bg};width:${size}px;height:${size}px">${ART[ELEM_ICON[el]]}</span>`;

/* ── 공통 조각 ─────────────────────────────── */
export const secHead = (cls, icon, title, sub, num) => `
  <div class="sec-head">
    <span class="sec-ico ${cls}">${num ? `<b>${num}</b>` : ico(icon, 18)}</span>
    <div><h3>${title}</h3><p>${sub}</p></div>
  </div>`;

export const starsOf = n => '★'.repeat(n) + '☆'.repeat(Math.max(0, 5 - n));

/* ── 저장 · 공유 ───────────────────────────── */
export function saveBar(id) {
  return `
  <div class="save-bar" id="${id}">
    <span class="save-label">간직하기</span>
    <button class="sbtn" data-act="card" type="button">🖼 요약 카드</button>
    <button class="sbtn" data-act="pdf" type="button">📄 PDF 저장</button>
    <button class="sbtn share" data-act="share" type="button">💌 공유하기</button>
    <button class="sbtn" data-act="link" type="button">🔗 링크 복사</button>
  </div>`;
}
