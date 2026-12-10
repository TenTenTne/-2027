// ───────────────────────────────────────────────────────────────
//  화면 조립 — 무료 맛보기 → 990원 유료 리포트 → 고민 맞춤 풀이
//  · 본문에는 쉬운 한글만. 한자는 '원국표 자세히 보기' 안에서만.
// ───────────────────────────────────────────────────────────────
import { computeChart, HOUR_OPTIONS, lunarToSolar } from './engine.js';
import { buildReading } from './reading.js';
import { renderCard, renderOg } from './card.js';
import { mascot, head, secHead, saveBar } from './ui.js';
import { QUESTIONS } from './synapse.js';
import { PAY_FREE_RATIO } from './flow.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const state = { calendar: 'solar', gender: 'm', answers: { contact: null, stress: null, decide: null }, unlocked: false };
let lastInput = null;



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
  if (lbl) lbl.textContent = leapOk ? '윤달이에요 — 한 해에 한 번 더 있는 달' : `${y}년 ${m}월에는 윤달이 없어요`;
}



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
      ${f.scene ? `<p class="fr-scene"><b>이 사주가 자주 머무는 장면</b>${f.scene}</p>` : ''}
      <p class="fr-more">여기서 끊었어요 — 그다음에 벌어지는 일은 1장에서 이어져요.</p>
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
    ${feedbackBarHTML('free')}
  </section>`;
}

/* ── 전체 그리기 ───────────────────────────── */
let last = null;
// 서버(Vercel Function)가 결제 검증 뒤에만 만들어 주는 유료 본문.
// 브라우저에는 결제 전까지 이 HTML이 존재하지 않는다.
let paidHtml = null;
let paidFor = null;   // 어느 입력에 대한 본문인지 — 생년월일·답이 바뀌면 버린다
let paidId = null;

const sigOf = (input, answers) => (input ? [
  input.calendar, input.y, input.m, input.d, input.leap ? 1 : 0,
  input.hour === null || input.hour === undefined ? 'x' : input.hour,
  input.gender, input.jaMode || 'ya',
  answers.contact || '', answers.stress || '', answers.decide || '',
].join('|') : '');

const paidCurrent = () => !!(state.unlocked && paidHtml && paidFor === sigOf(lastInput, state.answers));

function renderResult(chart, r, opts = {}) {
  const scroll = opts.scroll ?? 'smooth';
  const unlocked = paidCurrent();
  const html = `
  ${renderHero(r)}
  ${saveBar('saveBarTop')}
  ${renderMask(r)}
  ${renderPreview(r)}
  <section class="locked-wrap${unlocked ? ' is-open' : ''}" id="paid">
    <div class="test-banner" id="testBanner" hidden>테스트 열람 중 — 실제 결제 없음 · 이 화면은 미리보기예요</div>
    <div class="locked-inner" id="paidInner">${unlocked ? paidHtml : ''}</div>
    <div class="locked-veil" aria-hidden="true"></div>
    <div class="paywall" id="paywall">
      <div class="paywall-card">
        <div class="pw-mascot">${mascot(2, 'pw')}</div>
        <p class="pw-kicker">${PAY_FREE_RATIO}</p>
        <b class="pw-title">방금 찔렸죠? 붕어빵 1개 값 990원</b>
        <p class="pw-desc">당신이 고른 세 답까지 사주에 엮어서, 어디서 새는지 순서대로 짚어 드려요.</p>
        <ul class="pw-list">
          <li>내 사주 × 내가 고른 답 — 세 장면 교차 풀이</li>
          <li>2027년 돈 · 일 · 인연 · 건강 통합 풀이</li>
          <li>내 인생 자폭 버튼 3가지 · 치트키 3가지</li>
          <li>2027년 화학반응 · 소나기 오는 달 · 사계절 흐름 · 원국표</li>
        </ul>
        <button class="btn-primary" id="btnUnlock" type="button">990원으로 전체 리포트 열기</button>
        <button class="btn-test" id="btnTestOpen" type="button" hidden>테스트용으로 유료 화면 열기 (결제 없음)</button>
        <p class="tiny center test-note">테스트로 본 화면은 저장되지 않아요. 새로고침하면 유료 리포트는 다시 닫혀 있어요.</p>
        <p class="tiny center pay-note" id="payNote">결제 수단을 불러오는 중이에요…</p>
        <p class="tiny center pay-terms"><a href="#refund">환불·청약철회 규정</a> · <a href="#terms">이용약관</a></p>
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
  paintPay();
  last = { chart, reading: r };
  window.__last = last;
}

function bindResult(r, chart) {
  bindSaveBars(r, chart);
  const freeShare = $('#btnShareFree');
  if (freeShare) freeShare.onclick = () => shareResult(r);
  const freeLink = $('#btnLinkFree');
  if (freeLink) freeLink.onclick = () => copy(location.href, '링크를 복사했어요');
  const unlockBtn = $('#btnUnlock');
  if (unlockBtn) unlockBtn.onclick = openPayModal;
  const testBtn = $('#btnTestOpen');
  if (testBtn) testBtn.onclick = openPreview;
  bindFeedback();
}

function bindSaveBars(r, chart) {
  $$('.save-bar').forEach(bar => {
    $$('.sbtn', bar).forEach(b => {
      b.onclick = () => {
        const act = b.dataset.act;
        if (act === 'card') saveCard(r, chart);
        if (act === 'pdf') { toast('인쇄 창에서 ‘PDF로 저장’을 고르세요'); setTimeout(() => window.print(), 350); }
        if (act === 'link') copy(location.href, '링크를 복사했어요');
        if (act === 'share') shareResult(r);
      };
    });
  });
}

/* ── 잠금 화면 ─────────────────────────────── */
function updateLockUI() {
  const wrap = $('#paid');
  if (!wrap) return;
  const open = paidCurrent();
  wrap.classList.toggle('is-open', open);
  const nav = $('#quicknav');
  if (nav) nav.hidden = !open;
  const bar = $('#saveBarTop');
  if (bar) bar.hidden = !open;
}

/* ── 결제 (포트원 V2) ──────────────────────────
   · 유료 본문은 서버에서만 조립한다 → api/reading.js
   · 결제창은 포트원 SDK, 검증은 서버가 PORTONE_API_SECRET 으로 한다
   · PG 심사 전(환경변수 미설정)에는 버튼이 '결제 준비 중'으로 뜨고 열리지 않는다 */
const PRICE = 990;
const ORDER_NAME = '사주탐정 2027 심층 리포트';
const API_BASE = (() => {
  const h = location.hostname;
  // GitHub Pages는 정적 호스팅이라 /api가 없다 — API는 Vercel 배포본이 받는다
  if (!h || h === 'localhost' || h === '127.0.0.1' || h.endsWith('.vercel.app')) return '';
  return 'https://saju-2027-six.vercel.app';
})();
const ENTRY_KEY = 'sajutamjung2027.entry';       // 결제 완료 기록 (다시 볼 때 서버에 재확인)
const PENDING_KEY = 'sajutamjung2027.pending';   // 결제창 왕복용
const pay = { ready: false, storeId: '', channelKey: '', preview: false, loaded: false };
// run() 이 주소의 입력값을 다시 쓰기 때문에, ?preview 플래그는 첫 로드에서 미리 기억해 둔다.
// 새로고침해도 미리보기가 유지되게 같은 탭(sessionStorage)에도 남겨 둔다.
// ?preview=1로 들어온 로드에서만 플래그를 세우니, 미리보기 없이 들어온 탭에는 안 생긴다.
const PREVIEW_FLAG_KEY = 'sajutamjung2027.preview';
let PREVIEW_REQUESTED = new URLSearchParams(location.search).has('preview');
try {
  if (PREVIEW_REQUESTED) sessionStorage.setItem(PREVIEW_FLAG_KEY, '1');
  else PREVIEW_REQUESTED = sessionStorage.getItem(PREVIEW_FLAG_KEY) === '1';
} catch (e) { /* 저장소 차단 */ }

async function loadPayConfig() {
  try {
    const res = await fetch(`${API_BASE}/api/config`, {
      cache: 'no-store',
      signal: typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(4000) : undefined,
    });
    if (!res.ok) throw new Error('config');
    const cfg = await res.json();
    pay.ready = !!cfg.ready;
    pay.storeId = cfg.storeId || '';
    pay.channelKey = cfg.channelKey || '';
    pay.preview = !!(cfg.previewAllowed && PREVIEW_REQUESTED);
    pay.loaded = true;
  } catch (e) {
    // 서버가 아직 없거나(정적 호스팅만 배포) 응답이 늦으면 '결제 준비 기간'으로 안내한다
    pay.ready = false;
    pay.loaded = true;
    // 로컬 개발(내 컴퓨터)에서는 미리보기를 요청했으면 테스트 버튼을 보여 준다.
    // 실제 결제가 없는 환경이라 결제 우회가 아니다.
    const host = location.hostname;
    if (PREVIEW_REQUESTED && (!host || host === 'localhost' || host === '127.0.0.1')) pay.preview = true;
  }
  paintPay();
}

function paintPay() {
  const noteText = pay.ready
    ? '카드 결제 990원 · 결제하면 이 화면에서 바로 볼 수 있어요.'
    : (pay.loaded ? '지금은 결제 준비 기간이에요 — 카드 결제가 열리면 이 자리에서 바로 볼 수 있어요.' : '결제 수단을 불러오는 중이에요…');
  $$('.pay-note').forEach(note => { note.textContent = noteText; });
  const btn = $('#btnPay');
  if (btn) {
    btn.textContent = pay.ready ? '990원 결제하고 열기' : '결제 준비 중';
    btn.disabled = !pay.ready || !payAgreed();
  }
  const prev = $('#btnPreview');
  if (prev) prev.hidden = !pay.preview;
  const testBtn = $('#btnTestOpen');
  if (testBtn) testBtn.hidden = !pay.preview;
}

const payAgreed = () => {
  const a = $('#payAgree');
  return !a || a.checked;
};

function newPaymentId(input, answers) {
  // 서버가 같은 계산으로 '이 입력의 결제'인지 대조한다 (다른 사주에 결제 재사용 방지)
  const s = sigOf(input, answers);
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  const rnd = Math.random().toString(36).slice(2, 10);
  return `saju27-${h.toString(16)}-${rnd}`;
}

let sdkPromise = null;
function loadPortOne() {
  if (window.PortOne) return Promise.resolve(window.PortOne);
  if (!sdkPromise) {
    sdkPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://cdn.portone.io/v2/browser-sdk.js';
      s.onload = () => resolve(window.PortOne);
      s.onerror = () => reject(new Error('포트원 결제 모듈을 불러오지 못했어요'));
      document.head.appendChild(s);
    });
  }
  return sdkPromise;
}

async function startPayment() {
  if (!pay.ready) { toast('지금은 결제 준비 기간이에요'); return; }
  if (!payAgreed()) { toast('청약철회 제한 안내에 동의해 주세요'); return; }
  if (!lastInput) { toast('생년월일을 먼저 넣어 주세요'); return; }
  const btn = $('#btnPay');
  if (btn) { btn.disabled = true; btn.textContent = '결제창 여는 중…'; }
  const paymentId = newPaymentId(lastInput, state.answers);
  const query = inputQuery(lastInput);
  try {
    localStorage.setItem(PENDING_KEY, JSON.stringify({ paymentId, query }));
  } catch (e) { /* 저장 못 해도 이번 결제는 진행 */ }
  try {
    await loadPortOne();
    const res = await window.PortOne.requestPayment({
      storeId: pay.storeId,
      channelKey: pay.channelKey,
      paymentId,
      orderName: ORDER_NAME,
      totalAmount: PRICE,
      currency: 'CURRENCY_KRW',
      payMethod: 'CARD',
      redirectUrl: `${location.origin}${location.pathname}?${query}&paymentId=${encodeURIComponent(paymentId)}`,
      windowType: { pc: 'IFRAME', mobile: 'REDIRECT' },
    });
    if (res && res.code) { toast(res.message || '결제가 취소되었어요'); return; }
    await fetchPaid(paymentId);
  } catch (e) {
    toast(e && e.message ? e.message : '결제창을 열지 못했어요 — 잠시 뒤 다시 시도해 주세요');
  } finally {
    paintPay();
  }
}

async function fetchPaid(paymentId, silent = false) {
  if (!lastInput) return false;
  try {
    const res = await fetch(`${API_BASE}/api/reading`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paymentId, birth: lastInput, answers: state.answers }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.html) {
      if (!silent) toast(data.message || '결제를 확인하지 못했어요 — 고객센터로 알려 주세요');
      return false;
    }
    applyPaid(data.html, paymentId);
    return true;
  } catch (e) {
    if (!silent) toast('연결이 불안정해요 — 잠시 뒤 다시 시도해 주세요');
    return false;
  }
}

async function openPreview() {
  if (!lastInput) return;
  try {
    const res = await fetch(`${API_BASE}/api/reading`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ preview: true, birth: lastInput, answers: state.answers }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.html) { toast('미리보기를 열 수 없어요'); return; }
    applyPaid(data.html, 'preview', true);
  } catch (e) {
    toast('미리보기를 열 수 없어요');
  }
}

function applyPaid(html, paymentId, preview = false) {
  paidHtml = html;
  paidFor = sigOf(lastInput, state.answers);
  paidId = paymentId || null;
  state.unlocked = true;
  try {
    if (preview) localStorage.removeItem(ENTRY_KEY);
    else localStorage.setItem(ENTRY_KEY, JSON.stringify({ paymentId, query: inputQuery(lastInput) }));
    localStorage.removeItem(PENDING_KEY);
  } catch (e) { /* 저장 못 해도 이번 화면은 열림 */ }
  closePayModal();
  const box = $('#paidInner');
  if (box) {
    box.innerHTML = paidHtml;
    box.insertAdjacentHTML('beforeend', feedbackBarHTML('paid'));
    bindFeedback(box);
  }
  const banner = $('#testBanner');
  if (banner) banner.hidden = !preview;
  if (last) bindSaveBars(last.reading, last.chart);
  updateLockUI();
  paintPay();
  toast(preview ? '미리보기로 열었어요 — 실제 결제는 없었어요' : '결제 확인 완료 — 유료 리포트를 열었어요');
  const el = $('#sel1');
  if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 160);
}

/* ── 맞았어요 / 아니에요 — 서버로 보내지 않고 이 브라우저에만 남긴다 ── */
const FB_KEY = 'sajutamjung2027.feedback';
function feedbackBarHTML(ctx) {
  return `
  <div class="feedback" data-fb="${ctx}">
    <p>이 풀이, 당신 얘기 같았어요?</p>
    <div class="fb-row">
      <button class="fb-btn" type="button" data-fb-vote="hit">맞았어요</button>
      <button class="fb-btn" type="button" data-fb-vote="miss">아니에요</button>
    </div>
    <p class="fb-count" data-fb-count></p>
  </div>`;
}
function readFeedback() {
  try { return JSON.parse(localStorage.getItem(FB_KEY) || '{}'); } catch (e) { return {}; }
}
function paintFeedback() {
  const all = readFeedback();
  $$('.feedback').forEach(box => {
    const ctx = box.dataset.fb;
    const rec = all[ctx] || { hit: 0, miss: 0, mine: '' };
    $$('.fb-btn', box).forEach(b => b.classList.toggle('is-on', b.dataset.fbVote === rec.mine));
    const c = $('[data-fb-count]', box);
    if (c) c.textContent = (rec.hit + rec.miss)
      ? `이 브라우저에서 남긴 기록 — 맞았어요 ${rec.hit} · 아니에요 ${rec.miss}`
      : '누르면 이 브라우저에만 기록돼요. 서버로 보내지 않아요.';
  });
}
function bindFeedback(scope) {
  const root = scope || document;
  $$('.fb-btn', root).forEach(b => {
    b.onclick = () => {
      const box = b.closest('.feedback');
      if (!box) return;
      const ctx = box.dataset.fb;
      const all = readFeedback();
      const rec = all[ctx] || { hit: 0, miss: 0, mine: '' };
      const v = b.dataset.fbVote;
      if (rec.mine === v) { rec[v] = Math.max(0, rec[v] - 1); rec.mine = ''; }
      else {
        if (rec.mine) rec[rec.mine] = Math.max(0, rec[rec.mine] - 1);
        rec[v] = (rec[v] || 0) + 1; rec.mine = v;
      }
      all[ctx] = rec;
      try { localStorage.setItem(FB_KEY, JSON.stringify(all)); } catch (e) { /* 저장 못 해도 화면은 바뀜 */ }
      paintFeedback();
    };
  });
  paintFeedback();
}

/* ── 결제 모달 ─────────────────────────────── */
function openPayModal() {
  const m = $('#payModal');
  if (!m) return;
  m.hidden = false;
  requestAnimationFrame(() => m.classList.add('on'));
  const close = $('#payClose');
  if (close) close.onclick = closePayModal;
  m.onclick = e => { if (e.target === m) closePayModal(); };
  const agree = $('#payAgree');
  if (agree) { agree.checked = false; agree.onchange = paintPay; }
  const btn = $('#btnPay');
  if (btn) btn.onclick = startPayment;
  const prev = $('#btnPreview');
  if (prev) prev.onclick = openPreview;
  paintPay();
}

function closePayModal() {
  const m = $('#payModal');
  if (!m || m.hidden) return;
  m.classList.remove('on');
  setTimeout(() => { m.hidden = true; }, 180);
}

/* ── 약관 · 정책 모달 ──────────────────────── */
const POLICY = {
  terms: { title: '이용약관', id: 'policy-terms' },
  privacy: { title: '개인정보처리방침', id: 'policy-privacy' },
  refund: { title: '환불·청약철회 규정', id: 'policy-refund' },
};

function openPolicy(key) {
  const m = $('#policyModal'), info = POLICY[key];
  if (!m || !info) return;
  $$('.policy-doc').forEach(el => { el.hidden = el.id !== info.id; });
  const t = $('#policyTitle');
  if (t) t.textContent = info.title;
  const close = $('#policyClose');
  if (close) close.onclick = closePolicy;
  m.onclick = e => { if (e.target === m) closePolicy(); };
  m.hidden = false;
  requestAnimationFrame(() => {
    m.classList.add('on');
    const sheet = $('.policy-sheet', m);
    if (sheet) sheet.scrollTop = 0;
  });
}

function closePolicy() {
  const m = $('#policyModal');
  if (!m || m.hidden) return;
  m.classList.remove('on');
  setTimeout(() => { m.hidden = true; }, 180);
  if (POLICY[location.hash.slice(1)]) history.replaceState(null, '', location.pathname + location.search);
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
    toast('카드를 저장했어요');
  } catch (e) {
    toast('카드를 만들지 못했어요. 다시 시도해 주세요.');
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

function inputQuery(input) {
  const q = new URLSearchParams();
  q.set('y', input.y); q.set('m', input.m); q.set('d', input.d);
  if (input.calendar === 'lunar') q.set('c', 'l');
  if (input.leap) q.set('l', '1');
  q.set('h', input.hour === null ? 'x' : input.hour);
  q.set('g', input.gender);
  QUESTIONS.forEach(qq => { if (state.answers[qq.id]) q.set(qq.id === 'contact' ? 'a1' : qq.id === 'stress' ? 'a2' : 'a3', state.answers[qq.id]); });
  if (input.jaMode === 'jo') q.set('j', 'jo');
  return q.toString();
}

function syncUrl(input) {
  // 미리보기 중이면 결과 주소에도 preview=1을 남겨 새로고침해도 버튼이 사라지지 않게 한다
  history.replaceState(null, '', `${location.pathname}?${inputQuery(input)}${PREVIEW_REQUESTED ? '&preview=1' : ''}`);
}

// 포트원 결제창에서 돌아온 경우 — 저장해 둔 입력으로 화면을 되돌린다
let returnPay = null;
function restoreReturnQuery() {
  const q = new URLSearchParams(location.search);
  const pid = q.get('paymentId');
  if (!pid) return;
  let pending = null;
  try { pending = JSON.parse(localStorage.getItem(PENDING_KEY) || 'null'); } catch (e) { /* 저장소 차단 */ }
  if (!pending || pending.paymentId !== pid) return;
  returnPay = { paymentId: pid, code: q.get('code') || '' };
  // 결제창에서 돌아올 때도 미리보기 중이면 preview=1을 주소에 남긴다
  const back = new URLSearchParams(pending.query || '');
  if (PREVIEW_REQUESTED) back.set('preview', '1');
  history.replaceState(null, '', `${location.pathname}?${back.toString()}`);
}

// 결제했던 브라우저에서 다시 열면: 결제 기록으로 서버에 한 번 더 확인해 열어 준다
async function resumePaid() {
  if (returnPay) {
    if (returnPay.code) { toast('결제가 취소되었어요'); returnPay = null; return; }
    const id = returnPay.paymentId;
    returnPay = null;
    await fetchPaid(id);
    return;
  }
  let entry = null;
  try { entry = JSON.parse(localStorage.getItem(ENTRY_KEY) || 'null'); } catch (e) { /* 저장소 차단 */ }
  if (entry && entry.paymentId && lastInput && entry.query === inputQuery(lastInput)) {
    await fetchPaid(entry.paymentId, true);
  }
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
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closePayModal(); closePolicy(); } });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const key = a.getAttribute('href').slice(1);
    if (POLICY[key]) { e.preventDefault(); openPolicy(key); }
  });
  window.addEventListener('hashchange', () => {
    const key = location.hash.slice(1);
    if (POLICY[key]) openPolicy(key);
  });
}

const coverArts = $('.cover-arts');
if (coverArts) coverArts.innerHTML = mascot(2, 'cover');

initForm();
restoreReturnQuery();
bind();
if (loadFromUrl()) run('auto');
loadPayConfig().then(resumePaid);
if (POLICY[location.hash.slice(1)]) openPolicy(location.hash.slice(1));
window.__app = { computeChart, buildReading, renderCard, renderOg, run, state, pay, fetchPaid };
