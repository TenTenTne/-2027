// ───────────────────────────────────────────────────────────────
//  요약 카드 PNG — 외부 라이브러리 없이 Canvas로 직접 그립니다
// ───────────────────────────────────────────────────────────────
import { ELEM_STYLE } from './content.js';

const W = 1080, H = 1500;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrap(ctx, text, x, y, maxW, lh) {
  const words = text.split(' ');
  let line = '', lines = [];
  for (const w of words) {
    const t = line ? line + ' ' + w : w;
    if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; }
    else line = t;
  }
  if (line) lines.push(line);
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * lh));
  return y + (lines.length - 1) * lh;
}

export async function renderCard(reading, chart, url) {
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  try { await document.fonts.ready; } catch (e) { /* 폰트 없으면 시스템 서체 */ }

  const SERIF = '"Noto Serif KR","Nanum Myeongjo",serif';
  const SANS = '"Apple SD Gothic Neo","Malgun Gothic",sans-serif';

  // 배경 (한지)
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#fbf5e6');
  bg.addColorStop(.5, '#f7eeda');
  bg.addColorStop(1, '#f0e3c8');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  // 은은한 원형 무늬
  ctx.save();
  ctx.globalAlpha = .05; ctx.strokeStyle = '#8a6a34'; ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(W / 2, 300, 160 + i * 46, 0, Math.PI * 2); ctx.stroke(); }
  ctx.restore();

  // 테두리
  ctx.strokeStyle = 'rgba(176,138,62,.55)'; ctx.lineWidth = 3;
  roundRect(ctx, 40, 40, W - 80, H - 80, 22); ctx.stroke();
  ctx.strokeStyle = 'rgba(120,94,52,.22)'; ctx.lineWidth = 1;
  roundRect(ctx, 56, 56, W - 112, H - 112, 16); ctx.stroke();

  // 인장
  ctx.save();
  ctx.translate(W - 150, 108); ctx.rotate(3 * Math.PI / 180);
  const sg = ctx.createLinearGradient(0, 0, 76, 76);
  sg.addColorStop(0, '#b0453a'); sg.addColorStop(1, '#8b2c22');
  ctx.fillStyle = sg; roundRect(ctx, 0, 0, 76, 76, 10); ctx.fill();
  ctx.fillStyle = '#fdf3e2'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `600 30px ${SERIF}`;
  ctx.fillText('丁', 38, 24); ctx.fillText('未', 38, 52);
  ctx.restore();

  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#8b7c62'; ctx.font = `400 26px ${SANS}`;
  ctx.fillText('二〇二七 · 丁未年', W / 2, 132);
  const hourTxt = chart.hourKnown ? (HOUR_LABEL[chart.solar.hour] || '') : '시간 모름';
  const birth = `${chart.solar.y}.${String(chart.solar.m).padStart(2, '0')}.${String(chart.solar.d).padStart(2, '0')}  ${hourTxt}  ${chart.gender === 'm' ? '남' : '여'}`;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#a2947a'; ctx.font = `400 20px ${SANS}`;
  ctx.fillText(birth, 92, 112);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#2b241c'; ctx.font = `600 66px ${SERIF}`;
  ctx.fillText('정미년 정통 명리', W / 2, 208);
  ctx.fillStyle = '#6b5d46'; ctx.font = `400 24px ${SANS}`;
  ctx.fillText('입춘·절기 시각까지 계산한 사주 심층 풀이', W / 2, 248);

  // 구분선
  ctx.strokeStyle = 'rgba(176,138,62,.4)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(W / 2 - 60, 276); ctx.lineTo(W / 2 + 60, 276); ctx.stroke();
  ctx.fillStyle = '#b08a3e'; ctx.font = `400 22px ${SANS}`;
  ctx.fillText('◆', W / 2, 284);

  // 원국
  const pillars = reading.pillars;
  const n = pillars.length;
  const pw = 190, gap = 26;
  const totalW = n * pw + (n - 1) * gap;
  let px = (W - totalW) / 2;
  const py = 320, ph = 300;
  for (const p of pillars) {
    ctx.fillStyle = 'rgba(255,253,246,.85)';
    roundRect(ctx, px, py, pw, ph, 14); ctx.fill();
    ctx.strokeStyle = 'rgba(120,94,52,.25)'; ctx.lineWidth = 1;
    roundRect(ctx, px, py, pw, ph, 14); ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#8b7c62'; ctx.font = `400 20px ${SANS}`;
    ctx.fillText(p.label, px + pw / 2, py + 30);
    ctx.fillStyle = '#3b6a58'; ctx.font = `400 19px ${SANS}`;
    const sip = p.stem.sip === '일간(나)' ? '일간' : p.stem.sip;
    ctx.fillText(sip, px + pw / 2, py + 54);

    const st = ELEM_STYLE[p.stem.el];
    const br = ELEM_STYLE[p.branch.el];
    ctx.fillStyle = st.color; ctx.font = `600 64px ${SERIF}`;
    ctx.fillText(p.stem.hanja, px + pw / 2, py + 118);
    ctx.fillStyle = br.color; ctx.font = `600 64px ${SERIF}`;
    ctx.fillText(p.branch.hanja, px + pw / 2, py + 184);

    ctx.fillStyle = '#8b7c62'; ctx.font = `400 17px ${SANS}`;
    ctx.fillText(`${p.stem.ko}${p.branch.ko}`, px + pw / 2, py + 210);
    ctx.fillStyle = '#8b7c62'; ctx.font = `400 16px ${SANS}`;
    ctx.fillText(`${p.branch.unsung} · ${p.branch.sip}`, px + pw / 2, py + 234);
    ctx.fillStyle = '#9a8b70'; ctx.font = `400 15px ${SANS}`;
    ctx.fillText(p.branch.unsungPlain || '', px + pw / 2, py + 250);
    ctx.fillStyle = '#b08a3e'; ctx.font = `400 15px ${SANS}`;
    ctx.fillText(p.nayin.ko, px + pw / 2, py + 278);
    px += pw + gap;
  }

  // 일주 · 키워드
  ctx.textAlign = 'center';
  ctx.fillStyle = '#a0372a'; ctx.font = `600 34px ${SERIF}`;
  ctx.fillText(`${reading.hero.dayName} · ${reading.hero.title}`, W / 2, 682);

  let kx = W / 2;
  const kw = reading.hero.kw.slice(0, 3);
  ctx.font = `400 21px ${SANS}`;
  const kwW = kw.map(k => ctx.measureText(k).width + 34);
  const kwTotal = kwW.reduce((a, b) => a + b, 0) + (kw.length - 1) * 12;
  kx = (W - kwTotal) / 2;
  kw.forEach((k, i) => {
    ctx.fillStyle = 'rgba(255,253,246,.9)';
    roundRect(ctx, kx, 706, kwW[i], 38, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(120,94,52,.22)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = '#6b5d46'; ctx.textAlign = 'center';
    ctx.fillText(k, kx + kwW[i] / 2, 732);
    kx += kwW[i] + 12;
  });

  // 올해의 결
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255,253,246,.75)';
  roundRect(ctx, 92, 778, W - 184, 268, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(120,94,52,.2)'; ctx.stroke();

  ctx.fillStyle = '#b08a3e'; ctx.font = `600 20px ${SANS}`;
  ctx.fillText('二〇二七 丁未年 · 올해의 결', 120, 818);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#8b7c62'; ctx.font = `400 18px ${SANS}`;
  ctx.fillText(`공망 ${reading.gongmang.branches.join('·')}`, W - 120, 818);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#2b241c'; ctx.font = `600 30px ${SERIF}`;
  ctx.fillText(`겉운 ${reading.sewoon.stem.hanja} ${reading.sewoon.stem.ko} · ${reading.sewoon.stem.sip}`, 120, 862);
  ctx.fillStyle = '#5b513f'; ctx.font = `400 21px ${SANS}`;
  wrap(ctx, reading.sewoon.stem.line, 120, 898, W - 260, 30);

  ctx.fillStyle = '#2b241c'; ctx.font = `600 30px ${SERIF}`;
  ctx.fillText(`속운 ${reading.sewoon.land.hanja} ${reading.sewoon.land.ko} · ${reading.sewoon.land.sip}`, 120, 978);
  ctx.fillStyle = '#5b513f'; ctx.font = `400 21px ${SANS}`;
  wrap(ctx, reading.sewoon.land.line, 120, 1014, W - 260, 30);

  // 월별 기상도
  ctx.fillStyle = '#8b7c62'; ctx.font = `600 20px ${SANS}`;
  ctx.fillText('월별 기상도', 92, 1090);
  const mw = (W - 184 - 11 * 8) / 12;
  reading.months.forEach((m, i) => {
    const x = 92 + i * (mw + 8);
    const col = ['#8fa3b5', '#b6a98d', '#cfc0a0', '#7f9c84', '#b08a3e'][Math.min(4, m.weather.stars - 1)];
    ctx.fillStyle = 'rgba(255,253,246,.9)';
    roundRect(ctx, x, 1104, mw, 92, 9); ctx.fill();
    ctx.fillStyle = col; roundRect(ctx, x, 1104, mw, 6, 3); ctx.fill();
    ctx.fillStyle = '#2b241c'; ctx.font = `600 22px ${SERIF}`; ctx.textAlign = 'center';
    ctx.fillText(m.hanjaName.slice(1), x + mw / 2, 1142);
    ctx.fillStyle = '#8b7c62'; ctx.font = `400 13px ${SANS}`;
    ctx.fillText(`${m.m}월`, x + mw / 2, 1168);
    ctx.fillStyle = col; ctx.font = `600 13px ${SANS}`;
    ctx.fillText(m.weather.name, x + mw / 2, 1186);
  });

  // 문장
  ctx.textAlign = 'left';
  ctx.fillStyle = '#5b513f'; ctx.font = `400 22px ${SERIF}`;
  wrap(ctx, reading.prescription.short, 92, 1250, W - 184, 34);

  // 처방
  ctx.fillStyle = '#3b6a58'; ctx.font = `600 22px ${SANS}`;
  ctx.fillText(`처방 · ${reading.prescription.ko}(${reading.prescription.hanja}) ${reading.prescription.theme}`, 92, 1352);
  let sx = 92;
  reading.prescription.colorHex.forEach(hex => {
    ctx.fillStyle = hex; roundRect(ctx, sx, 1370, 34, 34, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.08)'; ctx.stroke();
    sx += 42;
  });
  ctx.fillStyle = '#6b5d46'; ctx.font = `400 20px ${SANS}`;
  ctx.fillText(`${reading.prescription.dir} · ${reading.prescription.num} · ${reading.prescription.food[0]}`, sx + 8, 1392);

  // 푸터
  ctx.textAlign = 'center';
  ctx.fillStyle = '#8b7c62'; ctx.font = `400 18px ${SANS}`;
  const host = url ? url.replace(/^https?:\/\//, '').replace(/\/$/, '') : '정미년 정통 명리';
  ctx.textAlign = 'right';
  ctx.fillStyle = '#c0b39a'; ctx.font = `400 16px ${SANS}`;
  ctx.fillText(host, W - 92, 1428);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#a8987c'; ctx.font = `400 15px ${SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText('입춘·절기 시각 · 납음오행 · 공망 · 이중 세운', 92, 1428);
  ctx.textAlign = 'center';

  return canvas;
}

// ── 공유 미리보기 이미지 (1200×630) ─────────────────
export async function renderOg() {
  const W2 = 1200, H2 = 630;
  const canvas = document.createElement('canvas');
  canvas.width = W2; canvas.height = H2;
  const ctx = canvas.getContext('2d');
  try { await document.fonts.ready; } catch (e) { }
  const SERIF = '"Noto Serif KR","Nanum Myeongjo",serif';
  const SANS = '"Apple SD Gothic Neo","Malgun Gothic",sans-serif';

  const bg = ctx.createLinearGradient(0, 0, W2, H2);
  bg.addColorStop(0, '#fbf5e6'); bg.addColorStop(.6, '#f6ecd8'); bg.addColorStop(1, '#efe1c4');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W2, H2);

  ctx.save();
  ctx.globalAlpha = .06; ctx.strokeStyle = '#8a6a34'; ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(940, 300, 130 + i * 40, 0, Math.PI * 2); ctx.stroke(); }
  ctx.restore();

  ctx.strokeStyle = 'rgba(176,138,62,.55)'; ctx.lineWidth = 3;
  roundRect(ctx, 28, 28, W2 - 56, H2 - 56, 18); ctx.stroke();

  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#8b7c62'; ctx.font = `400 22px ${SANS}`;
  ctx.fillText('二〇二七 · 丁未年', 88, 150);
  ctx.fillStyle = '#2b241c'; ctx.font = `600 76px ${SERIF}`;
  ctx.fillText('정미년 정통 명리', 84, 240);
  ctx.fillStyle = '#5b513f'; ctx.font = `400 26px ${SANS}`;
  ctx.fillText('입춘·절기 시각까지 계산하는 사주 심층 풀이', 88, 288);

  ctx.strokeStyle = 'rgba(176,138,62,.45)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(88, 322); ctx.lineTo(300, 322); ctx.stroke();

  const tags = ['납음오행', '공망', '정미년 이중 세운', '12운성'];
  let tx = 88;
  ctx.font = `400 22px ${SANS}`;
  for (const t of tags) {
    const w = ctx.measureText(t).width + 32;
    ctx.fillStyle = 'rgba(255,253,246,.9)';
    roundRect(ctx, tx, 348, w, 42, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(120,94,52,.25)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = '#6b5d46';
    ctx.fillText(t, tx + 16, 376);
    tx += w + 12;
  }
  ctx.fillStyle = '#8b7c62'; ctx.font = `400 20px ${SANS}`;
  ctx.fillText('음양력·절기: 한국천문연구원 월력 기준 · 모든 계산은 브라우저에서', 88, 470);

  // 인장
  ctx.save();
  ctx.translate(880, 210); ctx.rotate(3 * Math.PI / 180);
  const sg = ctx.createLinearGradient(0, 0, 150, 150);
  sg.addColorStop(0, '#b0453a'); sg.addColorStop(1, '#8b2c22');
  ctx.fillStyle = sg; roundRect(ctx, 0, 0, 150, 150, 18); ctx.fill();
  ctx.fillStyle = '#fdf3e2'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `600 62px ${SERIF}`;
  ctx.fillText('丁', 75, 46); ctx.fillText('未', 75, 106);
  ctx.restore();

  return canvas;
}


const HOUR_LABEL = { 23: '자시', 0: '자시', 2: '축시', 4: '인시', 6: '묘시', 8: '진시', 10: '사시', 12: '오시', 14: '미시', 16: '신시', 18: '유시', 20: '술시', 22: '해시' };
