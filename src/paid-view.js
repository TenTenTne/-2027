// ───────────────────────────────────────────────────────────────
//  유료 리포트 화면 — 서버(Vercel Function)에서만 조립합니다.
//  · 이 파일은 single.html 번들(공개 JS)에 포함하지 않아요.
//  · 결제 검증을 통과한 요청에만 이 HTML이 만들어져 브라우저로 가요.
// ───────────────────────────────────────────────────────────────
import { ELEM_STYLE } from './content.js';
import { ico, head, secHead, starsOf, saveBar } from './ui.js';

/* ── ① 시냅스 — 사주 × 세 가지 선택 ───────── */
export function renderSynapse(r) {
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
    ${secHead('sky', 'sparkle', '내 사주 × 내가 고른 답', '같은 생년월일이라도, 세 답이 다르면 풀이가 달라져요', '1')}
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
export function renderManual(r) {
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
    ${secHead('coral', 'target', '2027년 돈 · 일 · 인연 · 건강', '네 개를 따로 보면 놓치는 게 있어요. 함께 읽어야 보여요', '2')}
    <p class="sec-intro">${r.intro.manual}</p>
    ${items}
    <div class="rx-line">${ico('drop', 15)} <span>${r.prescription.short}</span></div>
    <p class="rx-badges">${r.prescription.color.slice(0, 2).map(c => `<span class="chip">${c}</span>`).join('')}
      <span class="chip">${r.prescription.dir}</span><span class="chip">${r.prescription.time}</span></p>
  </section>`;
}

/* ── ③ 자폭 버튼 3 ──────────────────────── */
export function renderBombs(r) {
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
    <p class="sec-lead-line">좋은 말로만 덮지 않을게요. 이 세 개만 안 눌러도 인생이 두 배 편해져요.</p>
    <p class="sec-intro">${r.intro.bomb}</p>
    <p class="bomb-order">고른 답을 기준으로 줄을 세웠어요. 첫 번째 버튼부터 막으면 나머지 둘도 같이 느슨해져요.</p>
    <div class="bomb-list">${items}</div>
  </section>`;
}

/* ── ④ 인생 치트키 3 ─────────────────────── */
export function renderCheats(r) {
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
export function renderChem(r) {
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
    <p class="tiny">네 영역 점수는 흐름·사주·고른 답 세 항목을 더한 값이에요 (기본 56 포함).</p>
  </section>`;
}

/* ── ⑥ 소나기 오는 달 · 햇살 좋은 달 ──────────── */
export function renderTiming(r) {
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


export function weatherIcon(key) {
  const c = { rain: '#8FA6B8', cloud: '#C0B5A6', breeze: '#8FBFA6', clear: '#8FC59B', sun: '#F0B45A' }[key] || '#C0B5A6';
  if (key === 'sun') return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="4.2" fill="${c}" fill-opacity=".3"/><path d="M12 2.6v2.4M12 19v2.4M2.6 12h2.4M19 12h2.4M5.4 5.4l1.7 1.7M16.9 16.9l1.7 1.7M18.6 5.4l-1.7 1.7M7.1 16.9l-1.7 1.7"/></svg>`;
  if (key === 'clear') return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round"><circle cx="9" cy="9.5" r="3.2" fill="${c}" fill-opacity=".28"/><path d="M9 3.6v1.8M3.1 9.5h1.8M4.9 5.4l1.3 1.3M13.1 5.4l-1.3 1.3"/><path d="M9.5 18.5h8.2a2.6 2.6 0 0 0 0-5.2 3.6 3.6 0 0 0-6.9-.9 2.9 2.9 0 0 0-1.3 6.1z"/></svg>`;
  if (key === 'breeze') return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round"><path d="M3 9.5h8.4a2.4 2.4 0 1 0-2.4-2.4"/><path d="M3 14h11.6a2.4 2.4 0 1 1-2.4 2.4"/><path d="M3 18.6h6.2"/></svg>`;
  if (key === 'cloud') return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linejoin="round"><path d="M7.4 18.2h9.2a3.1 3.1 0 0 0 0-6.2 4.3 4.3 0 0 0-8.2-1 3.5 3.5 0 0 0-1 7.2z" fill="${c}" fill-opacity=".16"/></svg>`;
  return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7.2 15.4h9.4a3 3 0 0 0 0-6 4.2 4.2 0 0 0-8-1 3.4 3.4 0 0 0-1.4 7z" fill="${c}" fill-opacity=".14"/><path d="M8.5 18.4l-.9 2M12 18.4l-.9 2M15.5 18.4l-.9 2"/></svg>`;
}

/* ── ⑦ 2027년 흐름 — 사계절 4장 + 결정적 3달 ───── */
export function renderFlow(r) {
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
export function renderWongukCard(r) {
  return `
  <section class="card wonguk-card" id="sel8">
    ${secHead('sky', 'book', '만세력 원국표', '한자 여덟 글자가 궁금할 때만 열어 보세요', '8')}
    <p class="tiny">풀이에는 어려운 말을 하나도 안 썼어요. 여기 안에서만 옛 용어를 그대로 보여 드려요.</p>
    ${renderWonguk(r)}
  </section>`;
}



export function renderShare(r) {
  return `
  <section class="card share-card" id="sel9">
    ${secHead('mint', 'gift', '간직하고 나누기', '카드로 저장하거나 PDF로 인쇄해 두세요')}
    ${saveBar('saveBarBottom')}
    <p class="closing">${r.intro.closing}</p>
    <p class="tiny">PDF는 인쇄 창에서 ‘PDF로 저장’을 고르면 돼요. 이 리포트는 결제 확인 때만 서버에서 만들어지고, 저장해 두지 않아요.</p>
  </section>`;
}

/* ── 원국표(한자) — 접힌 영역 안에서만 ───────── */
export function renderPillars(r) {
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

export function renderGlossary(r) {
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

export function renderWonguk(r) {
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
      ${!r.meta.hourKnown ? '<p class="tiny">시간을 모르면 시주를 비우고 세 기둥으로 읽어요. 말년·자식 영역만 비어 있을 뿐, 나머지 판단에는 큰 지장이 없어요.</p>' : ''}
      ${renderGlossary(r)}
    </div>
  </details>`;
}

// ── 유료 본문 전체 ───────────────────────────
export function renderPaid(r) {
  return [
    renderSynapse(r),
    renderManual(r),
    renderBombs(r),
    renderCheats(r),
    renderChem(r),
    renderTiming(r),
    renderFlow(r),
    renderWongukCard(r),
    renderShare(r),
  ].map(s => s.trim()).join('\n');
}
