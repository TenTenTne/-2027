// ───────────────────────────────────────────────────────────────
//  화면 조립
// ───────────────────────────────────────────────────────────────
import { computeChart, HOUR_OPTIONS, lunarToSolar } from './engine.js';
import { buildReading } from './reading.js';
import { ELEM_STYLE } from './content.js';
import { renderCard } from './card.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const state = { calendar: 'solar', gender: 'm' };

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
  if (lbl) lbl.textContent = leapOk ? '윤달(閏月)입니다 — 한 해에 한 번 더 있는 달' : `${y}년 ${m}월에는 윤달이 없습니다`;
}

/* ── 렌더 ─────────────────────────────────── */
function elBadge(el) {
  const s = ELEM_STYLE[el];
  return `<span class="el-badge" style="color:${s.color};background:${s.bg}">${s.hanja}</span>`;
}

function renderPillars(r) {
  const cards = r.pillars.map(p => `
    <div class="pillar">
      <div class="p-label">${p.label}</div>
      <div class="p-sip">${p.stem.sip === '일간(나)' ? '<b>일간 · 나</b>' : p.stem.sip}${p.gongmang ? '<span class="badge-gm">空</span>' : ''}</div>
      <div class="p-stem" style="color:${ELEM_STYLE[p.stem.el].color}">${p.stem.hanja}</div>
      <div class="p-branch" style="color:${ELEM_STYLE[p.branch.el].color}">${p.branch.hanja}
        <span class="unsung">${p.branch.unsung} · ${p.branch.sip}</span>
      </div>
      <div class="p-hidden">${p.hidden.map(hd => `${hd.hanja} ${hd.sip}`).join('<br>')}</div>
      <div class="p-nayin">${p.nayin.h} ${p.nayin.ko}</div>
    </div>`).join('');

  const plain = r.pillars.map(p => `
    <div class="plain-row">
      <span class="tag">${p.label}</span>
      <span class="plain-txt"><b>${p.stem.ko}${p.branch.ko}</b> —
        ${p.stem.sip === '일간(나)' ? '나 자신' : `${p.stem.sip}(${p.stem.plain})`} ·
        ${p.branch.unsung}(${p.branch.unsungPlain}) ·
        ${p.branch.sip}(${p.branch.sipPlain}) ·
        납음 ${p.nayin.ko}(${p.nayin.img})</span>
    </div>`).join('');

  return `<div class="pillar-grid ${r.pillars.length === 3 ? 'three' : ''}">${cards}</div>
  <div class="plain-list"><h4>쉬운 말로 다시 읽으면</h4>${plain}</div>`;
}

function renderGlossary(r) {
  const un = r.pillars.map(p => `<div class="rel"><span class="tag">${p.label}</span><span><b>${p.branch.unsung}</b> — ${r.unsungNote[p.branch.unsung] || ''}</span></div>`).join('');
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

function renderElements(r) {
  const max = Math.max(...r.elements.map(e => e.weight), 1);
  return `<div class="elem-list">${r.elements.map(e => `
    <div class="elem-row">
      <div class="elem-name">${elBadge(e.el)}<span>${e.ko}</span></div>
      <div class="elem-bar"><i style="width:${Math.round(e.weight / max * 100)}%;background:${e.style.color}"></i></div>
      <div class="elem-count">${e.count}개</div>
    </div>`).join('')}</div>
  <p class="elem-plain">${r.elements.map(e => `${e.ko}=${e.plain.split(' · ')[0]}`).join(' · ')}</p>
  <div class="elem-note">${r.prescription.why}</div>`;
}

function renderNayin(r) {
  const ny = r.nayin;
  return `
  <div class="secret">
    <div class="secret-head">
      <div class="secret-seal gold">納</div>
      <div>
        <div class="secret-no">비법 一 · 納音五行</div>
        <h3 class="secret-title">${ny.ko} · ${ny.img}</h3>
      </div>
    </div>
    <p class="secret-q">태어난 날의 간지에 붙은 고유한 ‘소리’예요. 보통 만세력은 여기까지 잘 꺼내 주지 않습니다.</p>
    <div class="secret-body">
      <dl class="kv">
        <dt>납음</dt><dd>${ny.hanja} ${ny.ko} ${elBadge(ny.element)}</dd>
        <dt>키워드</dt><dd>${ny.kw.map(k => `<span class="chip">${k}</span>`).join(' ')}</dd>
        <dt>다른 기둥</dt><dd>${ny.also.length ? ny.also.map(a => `${a.label} ${a.ko}`).join(' · ') : '시주 미입력'}</dd>
      </dl>
      <ul class="bullets">
        ${ny.bullets.map(b => `<li><b>${b[0]}</b><span>${b[1]}</span></li>`).join('')}
      </ul>
      <p class="tiny">${ny.note}</p>
    </div>
  </div>`;
}

function renderGongmang(r) {
  const g = r.gongmang;
  return `
  <div class="secret">
    <div class="secret-head">
      <div class="secret-seal">空</div>
      <div>
        <div class="secret-no">비법 二 · 空亡</div>
        <h3 class="secret-title">공망 ${g.branches.join(' · ')} — 비어 있는 자리</h3>
      </div>
    </div>
    <p class="secret-q">${g.q}</p>
    <div class="secret-body">
      <p class="lead">${g.why}</p>
      <div class="rel-list">
        ${g.hits.map(h => `<div class="rel"><span class="tag">${h.key === 'none' ? '공망 없음' : h.label}</span><span>${h.text}</span></div>`).join('')}
      </div>
      <div class="two-col" style="margin-top:10px">
        <div class="mini">
          <h4>비워서 얻는 운</h4>
          ${g.gains.map(x => `<p>· ${x}</p>`).join('')}
        </div>
        <div class="mini">
          <h4>채워야 할 운</h4>
          ${g.fills.map(x => `<p>· ${x}</p>`).join('')}
        </div>
      </div>
      <div class="act-box">
        <h4>그래서 실제로 어떻게 하면 되나요</h4>
        ${g.actions.map(a => `<div class="act-row"><span class="tag">${a[0]}</span><span>${a[1]}</span></div>`).join('')}
      </div>
      <p class="tiny">${g.note}</p>
    </div>
  </div>`;
}

function renderSewoon(r) {
  const s = r.sewoon;
  const side = (o) => `
    <div class="mini" style="border-color:${ELEM_STYLE[o.el].color}33">
      <h4>${o.title}</h4>
      <div class="big" style="color:${ELEM_STYLE[o.el].color}">${o.hanja} ${o.ko} · ${o.sip}</div>
      <div class="big-plain">${o.sipPlain}${o.unsung ? ` · 12운성 ${o.unsung}(${o.unsungPlain})` : ''}</div>
      <div class="chip-row"><span class="chip">${o.domain}</span></div>
      <p>${o.line}</p>
      <div class="doavoid">
        <div class="do"><b>챙길 것</b>${o.do.map(x => `<span>· ${x}</span>`).join('')}</div>
        <div class="dont"><b>피할 것</b>${o.avoid.map(x => `<span>· ${x}</span>`).join('')}</div>
      </div>
    </div>`;

  return `
  <div class="secret">
    <div class="secret-head">
      <div class="secret-seal red">丁</div>
      <div>
        <div class="secret-no">비법 三 · 二重歲運</div>
        <h3 class="secret-title">정미년 ${s.ganzhi} — 겉운과 속운</h3>
      </div>
    </div>
    <p class="secret-q">2027년은 하늘 기운 丁火가 겉을, 땅 기운 未土가 속을 맡아요. 둘을 나눠 봐야 올해 실속이 보입니다.</p>
    <div class="secret-body">
      <div class="two-col">
        ${side(s.stem)}
        ${side(s.land)}
      </div>
      <div class="hr"></div>
      <h4 class="sub-h">내 사주와 未가 만나는 자리</h4>
      <div class="rel-list">
        ${s.rels.map(x => `<div class="rel"><span class="tag ${x.type === '충' ? 'chung' : ''}">${x.type}</span><span><b>${x.where} ${x.branch}</b> — ${x.text}</span></div>`).join('')}
      </div>
      ${s.stemRels.length ? `<div class="rel-list" style="margin-top:8px">${s.stemRels.map(x => `<div class="rel"><span class="tag">${x.type}</span><span><b>${x.where} ${x.stem}</b> — ${x.text}</span></div>`).join('')}</div>` : ''}
      <p class="tiny">${s.note}</p>
    </div>
  </div>`;
}

function renderRx(r) {
  const p = r.prescription;
  return `
  <p class="lead">${p.why}</p>
  <div class="presc-grid">
    <div class="presc">
      <div class="lbl">보완 오행</div>
      <div class="val" style="font-weight:600;color:${p.style.color}">${p.hanja} ${p.ko} · ${p.theme}</div>
      <div class="swatches">${p.colorHex.map(c => `<i style="background:${c}"></i>`).join('')}</div>
      <div class="val" style="font-size:12px;color:var(--ink-3)">${p.color.join(' · ')}</div>
    </div>
    <div class="presc">
      <div class="lbl">방위 · 시간 · 숫자</div>
      <div class="val">${p.dir}<br>${p.time}<br>${p.num}</div>
      <div class="sub-note">앉는 자리, 산책 방향, 약속 시간을 여기에 맞춰 보세요.</div>
    </div>
    <div class="presc">
      <div class="lbl">공간 · 소품</div>
      <div class="val">${p.space.join(' · ')}<br><span style="color:var(--ink-3)">${p.item.join(' · ')}</span></div>
      <div class="sub-note">책상이나 현관에 하나만 놓아도 좋아요.</div>
    </div>
    <div class="presc">
      <div class="lbl">행동 · 음식</div>
      <div class="val">${p.act.join(' · ')}<br><span style="color:var(--ink-3)">${p.food.join(' · ')}</span></div>
      <div class="sub-note">행동은 일주일에 한 번, 음식은 자주 곁에 두세요.</div>
    </div>
  </div>
  <p class="tiny">${p.howNote}</p>
  <p class="tiny">${p.thinNote ? p.thinNote + ' ' : ''}이 처방은 내 기운이 센지 약한지(억부)와 부족한 오행을 함께 본 간이 판단이에요.</p>`;
}

function weatherIcon(key) {
  const c = { rain: '#6f8496', cloud: '#9c8f76', breeze: '#8b9c86', clear: '#8a9a6d', sun: '#b08a3e' }[key] || '#9c8f76';
  if (key === 'sun') return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.6"><circle cx="12" cy="12" r="4.2" fill="${c}" fill-opacity=".18"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.2 5.2l1.9 1.9M16.9 16.9l1.9 1.9M18.8 5.2l-1.9 1.9M7.1 16.9l-1.9 1.9"/></svg>`;
  if (key === 'clear') return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.6"><circle cx="9" cy="9.5" r="3.2" fill="${c}" fill-opacity=".18"/><path d="M9 3.6v1.8M3.1 9.5h1.8M4.9 5.4l1.3 1.3M13.1 5.4l-1.3 1.3"/><path d="M9.5 18.5h8.2a2.6 2.6 0 0 0 0-5.2 3.6 3.6 0 0 0-6.9-.9 2.9 2.9 0 0 0-1.3 6.1z"/></svg>`;
  if (key === 'breeze') return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.6"><path d="M3 9.5h8.4a2.4 2.4 0 1 0-2.4-2.4"/><path d="M3 14h11.6a2.4 2.4 0 1 1-2.4 2.4"/><path d="M3 18.6h6.2"/></svg>`;
  if (key === 'cloud') return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.6"><path d="M7.4 18.2h9.2a3.1 3.1 0 0 0 0-6.2 4.3 4.3 0 0 0-8.2-1 3.5 3.5 0 0 0-1 7.2z"/></svg>`;
  return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.6"><path d="M7.2 15.4h9.4a3 3 0 0 0 0-6 4.2 4.2 0 0 0-8-1 3.4 3.4 0 0 0-1.4 7z"/><path d="M8.5 18.4l-.9 2M12 18.4l-.9 2M15.5 18.4l-.9 2"/></svg>`;
}

function renderMonths(r) {
  const strip = r.months.map(m => {
    const col = ['#8fa3b5', '#b6a98d', '#cfc0a0', '#7f9c84', '#b08a3e'][Math.min(4, m.weather.stars - 1)];
    return `<div><span style="background:${col}"></span>${m.branchHanja}</div>`;
  }).join('');
  return `
  <div class="month-strip">${strip}</div>
  <div class="month-grid">
    ${r.months.map(m => {
      const col = ['#6f8496', '#9c8f76', '#8b9c86', '#8a9a6d', '#b08a3e'][Math.min(4, m.weather.stars - 1)];
      return `<div class="mcard">
        <div class="mcard-top">
          <div class="gz" style="color:${ELEM_STYLE[m.stemEl].color}">${m.hanjaName}</div>
          <div class="range">${m.range}</div>
        </div>
        <div class="w">${weatherIcon(m.weather.key)}<b style="color:${col}">${m.weather.name} ${m.weather.hanja}</b></div>
        <div class="sip">${m.stemHanja}${m.stemKo} · ${m.sip}(${m.sipPlain})${m.season ? ` · ${m.season}` : ''}</div>
        ${m.bnote ? `<div class="bnote">${m.bnote}</div>` : ''}
        <div class="line">${m.line}</div>
        <div class="mact">
          <div class="mdo"><b>챙길 것</b>${m.tip}</div>
          <div class="mno"><b>피할 것</b>${m.caution}</div>
        </div>
        ${m.notes.length ? `<div class="tip">${m.notes.slice(0, 2).join(' ')}</div>` : ''}
      </div>`;
    }).join('')}
  </div>`;
}

function renderDaewoon(r, chart) {
  const nowAge = new Date().getFullYear() - chart.solar.y;
  return `
  <p class="section-sub">${r.daewoon.plainNote}</p>
  <p class="section-sub">${r.daewoon.note} 만 ${Math.round(r.daewoon.startAge)}세에 첫 대운이 들고, 10년마다 판이 바뀝니다. 옆으로 넘겨 보세요.</p>
  <div class="dw-scroll"><div class="dw-row">
    ${r.daewoon.list.map(d => {
      const on = nowAge >= d.fromAge && nowAge < d.fromAge + 10;
      return `<div class="dw ${on ? 'now' : ''}">
        <div class="age">${Math.round(d.fromAge)}세</div>
        <div class="gz" style="color:${ELEM_STYLE[[0, 0, 1, 1, 2, 2, 3, 3, 4, 4][d.stem]].color}">${d.stemHanja}${d.branchHanja}</div>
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
  const solarTxt = `${c.solar.y}년 ${c.solar.m}월 ${c.solar.d}일`;
  const lunarTxt = c.lunar ? `음력 ${c.lunar.y}년 ${c.lunar.m}월 ${c.lunar.d}일${c.lunar.leap ? ' (윤달)' : ''}` : '';
  const hourTxt = c.hourKnown ? HOUR_OPTIONS.find(o => o.hour === c.solar.hour)?.label.split(' (')[0] : '시간 모름';

  const html = `
  <section class="card hero-card" id="sel0">
    <div class="hero-top">
      <div class="hero-day">${r.hero.dayName}</div>
      <div class="hero-ilgan">일간(나의 기운) ${r.hero.ilgan}</div>
    </div>
    <p class="hero-title">${r.hero.title}</p>
    <p class="hero-sum">${r.hero.summary}</p>
    <dl class="hero-points">
      ${r.hero.bullets.map(b => `<div><dt>${b[0]}</dt><dd>${b[1]}</dd></div>`).join('')}
    </dl>
    <p class="hero-fit">이런 일이 잘 맞아요 · ${r.hero.fit.join(' · ')}</p>
    <p class="hero-year">${r.hero.yearLine}</p>
    <div class="kw-row">
      ${r.hero.kw.map(k => `<span class="kw"><b>${k}</b>${r.hero.kwPlain[k] ? ` <i>${r.hero.kwPlain[k]}</i>` : ''}</span>`).join('')}
      <span class="kw"><b>${c.strong ? '신강' : '신약'}</b> <i>${c.strong ? '기운 넉넉' : '기운 보충'}</i> ${c.balance}%</span>
    </div>
    <p class="tiny">‘신강 · 신약’은 나를 도와주는 기운이 몇 %인지를 나타내요. 50%를 넘으면 내 힘이 넉넉한 편(신강), 모자라면 채워 주는 게 좋은 편(신약)입니다.</p>
    <p class="tiny" style="margin-top:10px">${solarTxt} · ${lunarTxt} · ${hourTxt} · ${c.gender === 'm' ? '남' : '여'}</p>
  </section>

  <section class="card">
    <div class="section-title" id="sel1"><span class="no">一</span><h3>사주 원국 · 여덟 글자</h3><span class="rule"></span></div>
    <p class="section-sub">태어난 해·달·날·시를 네 기둥으로 세운 표예요. 한자는 그대로 두고, 바로 아래에 쉬운 말로 다시 적었어요.</p>
    ${renderPillars(r)}
    <p class="tiny">기둥 위쪽 작은 글씨는 ‘십성(나와의 관계)’, 지지 아래는 ‘12운성과 지지 십성’, 맨 아래 금색 글씨는 ‘납음오행’이에요.</p>
    ${!c.hourKnown ? '<p class="tiny">시간을 모르면 시주를 비우고 세 기둥으로 읽어요. 말년·자식 영역만 비어 있을 뿐, 나머지 판단에는 큰 지장이 없습니다.</p>' : ''}
    ${renderGlossary(r)}
    <div class="section-title" style="margin-top:16px"><span class="no">·</span><h3>오행의 분포</h3><span class="rule"></span></div>
    <p class="section-sub">여덟 글자에 목·화·토·금·수가 각각 몇 개씩 들어 있는지 세어 봤어요.</p>
    ${renderElements(r)}
  </section>

  <section class="card">
    <div class="section-title" id="sel2"><span class="no">二</span><h3>명리에서 잘 안 알려 주는 세 가지</h3><span class="rule"></span></div>
    <p class="section-sub">납음 · 공망 · 겉운과 속운 — 정통 만세력은 계산하지만 좀처럼 설명해 주지 않는 항목이에요.</p>
    ${renderNayin(r)}
    ${renderGongmang(r)}
    ${renderSewoon(r)}
  </section>

  <section class="card">
    <div class="section-title" id="sel3"><span class="no">三</span><h3>2027년 처방 — 부족한 기운 채우기</h3><span class="rule"></span></div>
    <p class="section-sub">명리에서는 부족한 기운을 색·방위·행동으로 채우라고 했어요. 오늘부터 해 볼 수 있는 것만 골랐습니다.</p>
    ${renderRx(r)}
  </section>

  <section class="card">
    <div class="section-title" id="sel4"><span class="no">四</span><h3>정미년 월별 기상도</h3><span class="rule"></span></div>
    <p class="section-sub">절기(계절이 바뀌는 날) 기준으로 나눈 12달이에요. 맑은 달엔 일을 벌이고, 흐린 달엔 정리하세요.</p>
    ${renderMonths(r)}
  </section>

  <section class="card">
    <div class="section-title" id="sel5"><span class="no">五</span><h3>대운의 흐름</h3><span class="rule"></span></div>
    ${renderDaewoon(r, c)}
  </section>

  <section class="card">
    <div class="section-title" id="sel6"><span class="no">六</span><h3>간직하고 나누기</h3><span class="rule"></span></div>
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
    const name = `정미년-사주-${c.solar.y}${String(c.solar.m).padStart(2, '0')}${String(c.solar.d).padStart(2, '0')}.png`;
    if (navigator.canShare && navigator.canShare({ files: [new File([blob], name, { type: 'image/png' })] })) {
      try {
        await navigator.share({ files: [new File([blob], name, { type: 'image/png' })], title: '정미년 정통 명리' });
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
  const p = r.pillars.map(x => `${x.stem.hanja}${x.branch.hanja}`).join(' ');
  return [
    `정미년 정통 명리 · 2027 사주`,
    `생년: ${c.solar.y}-${String(c.solar.m).padStart(2, '0')}-${String(c.solar.d).padStart(2, '0')} (${c.hourKnown ? '시진 입력' : '시간 모름'})`,
    `사주: ${p}`,
    `일간: ${r.hero.ilgan} — ${r.hero.title}`,
    `납음: ${r.nayin.hanja} ${r.nayin.ko} (${r.nayin.img})`,
    `공망: ${r.gongmang.branches.join('')}`,
    `2027 정미년: 겉운 ${r.sewoon.stem.hanja}${r.sewoon.stem.ko}(${r.sewoon.stem.sip}) · 속운 ${r.sewoon.land.hanja}${r.sewoon.land.ko}(${r.sewoon.land.sip})`,
    `처방: ${r.prescription.ko}(${r.prescription.hanja}) — ${r.prescription.color.join('·')}, ${r.prescription.dir}`,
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

initForm();
bind();
if (loadFromUrl()) run('auto');
window.__app = { computeChart, buildReading, renderCard, run };
