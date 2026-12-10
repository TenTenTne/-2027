// ───────────────────────────────────────────────────────────────
//  요약 카드 PNG · 공유 미리보기 — 외부 라이브러리 없이 Canvas로 그립니다
//  브랜드: 사주탐정 2027 · 한글만 사용
// ───────────────────────────────────────────────────────────────

const C = {
  cream0: '#FFF9F0', cream1: '#FFF4E6', cream2: '#FDEEDD',
  ink: '#3B2F2A', ink2: '#6B5A50', ink3: '#A08D80',
  coral: '#E2725B', coralSoft: '#FCE7DE', line: '#F0DECB',
  sage: '#7FA98A', sageBg: '#E9F2E9', honey: '#D9A15B', honeyBg: '#FCF0DA',
  sky: '#8FA9C4', skyBg: '#E8F0F7', wool: '#FFFBF3', woolLine: '#EAD2C0',
  hat: '#C08A6E', hatLine: '#A9745A', blush: '#F7B8A7',
};

const TITLE = '사주탐정 2027';
const SUB = '2027년을 몰래 훔쳐보는 명리 비밀수첩';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function lines(ctx, text, maxW) {
  const words = String(text).split(' ');
  const out = [];
  let line = '';
  for (const w of words) {
    const t = line ? line + ' ' + w : w;
    if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; }
    else line = t;
  }
  if (line) out.push(line);
  return out;
}

function textLines(ctx, text, x, y, maxW, lh, maxLines = 99) {
  const ls = lines(ctx, text, maxW).slice(0, maxLines);
  ls.forEach((l, i) => ctx.fillText(l, x, y + i * lh));
  return ls.length;
}

// 아기 양 탐정 (canvas)
function drawSheep(ctx, cx, cy, k = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(k, k);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // 다리
  ctx.fillStyle = '#F3D9C9';
  ctx.strokeStyle = '#E7C4B1';
  ctx.lineWidth = 2;
  rr(ctx, -18, 38, 11, 24, 5.5); ctx.fill(); ctx.stroke();
  rr(ctx, 14, 38, 11, 24, 5.5); ctx.fill(); ctx.stroke();

  // 몸통 바탕(털 사이를 이어 한 덩이로)
  ctx.beginPath(); ctx.ellipse(0, 3, 49, 34, 0, 0, Math.PI * 2);
  ctx.fillStyle = C.wool; ctx.fill();

  // 몸통 털
  const wool = [[-36, -6, 19], [-16, -20, 21], [8, -22, 20], [30, -12, 18], [42, 6, 15], [20, 24, 16], [-14, 28, 16], [-34, 18, 15]];
  ctx.fillStyle = C.wool; ctx.strokeStyle = C.woolLine; ctx.lineWidth = 2.4;
  wool.forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });

  // 머리
  ctx.beginPath(); ctx.ellipse(-58, 0, 27, 25, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#FDEDE3'; ctx.fill(); ctx.stroke();

  // 뿔
  ctx.strokeStyle = C.honey; ctx.lineWidth = 4.6;
  ctx.beginPath(); ctx.moveTo(-75, -25); ctx.bezierCurveTo(-84, -36, -96, -34, -96, -25); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-43, -30); ctx.bezierCurveTo(-39, -41, -28, -42, -25, -34); ctx.stroke();

  // 눈·볼·입
  ctx.fillStyle = '#4A3B33';
  ctx.beginPath(); ctx.arc(-67, -1, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(-48, -1, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C.blush; ctx.globalAlpha = .7;
  ctx.beginPath(); ctx.ellipse(-78, 10, 5.4, 3.4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-38, 10, 5.4, 3.4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#C98C77'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(-61, 12); ctx.quadraticCurveTo(-57, 16, -53, 12); ctx.stroke();

  // 탐정 모자
  ctx.fillStyle = C.hat; ctx.strokeStyle = C.hatLine; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(-84, -24); ctx.bezierCurveTo(-84, -42, -32, -42, -32, -24); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-88, -23); ctx.lineTo(-27, -23); ctx.stroke();

  // 돋보기
  ctx.strokeStyle = '#7E9CBB'; ctx.lineWidth = 4.4;
  ctx.fillStyle = 'rgba(234,242,249,.7)';
  ctx.beginPath(); ctx.arc(62, 24, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 5.6;
  ctx.beginPath(); ctx.moveTo(71, 34); ctx.lineTo(81, 45); ctx.stroke();
  ctx.strokeStyle = C.hat; ctx.lineWidth = 6.4;
  ctx.beginPath(); ctx.moveTo(80, 44); ctx.lineTo(85, 50); ctx.stroke();

  // 반짝이
  ctx.fillStyle = '#F0B98A';
  const spark = (x, y, s) => {
    ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s * .42, y - s * .42); ctx.lineTo(x + s, y);
    ctx.lineTo(x + s * .42, y + s * .42); ctx.lineTo(x, y + s); ctx.lineTo(x - s * .42, y + s * .42);
    ctx.lineTo(x - s, y); ctx.lineTo(x - s * .42, y - s * .42); ctx.closePath(); ctx.fill();
  };
  ctx.globalAlpha = .8; spark(-112, 12, 7); spark(84, -6, 5.5); ctx.globalAlpha = 1;

  ctx.restore();
}

function monthColor(stars) {
  return ['#7E95A6', '#B0A08A', '#C9B69A', '#8FA98A', '#D2A055'][Math.min(4, stars - 1)];
}

const HOUR_LABEL = { 23: '자시', 0: '자시', 2: '축시', 4: '인시', 6: '묘시', 8: '진시', 10: '사시', 12: '오시', 14: '미시', 16: '신시', 18: '유시', 20: '술시', 22: '해시' };

export async function renderCard(reading, chart, url) {
  const W = 1080, H = 1500;
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  try { await document.fonts.ready; } catch (e) { /* 시스템 서체 */ }

  const F = '"Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
  const T = '"Jua","Noto Sans KR",sans-serif';

  // 배경
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, C.cream0); bg.addColorStop(.55, C.cream1); bg.addColorStop(1, C.cream2);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  // 몽글 점 패턴
  ctx.save();
  ctx.fillStyle = 'rgba(240,220,200,.5)';
  for (let y = 90; y < H - 60; y += 26) {
    for (let x = 80 + ((y / 26) % 2) * 13; x < W - 50; x += 26) {
      ctx.beginPath(); ctx.arc(x, y, 1.3, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();

  // 테두리
  ctx.strokeStyle = 'rgba(240,214,190,.9)'; ctx.lineWidth = 3;
  rr(ctx, 44, 44, W - 88, H - 88, 34); ctx.stroke();
  ctx.strokeStyle = 'rgba(246,228,210,.9)'; ctx.lineWidth = 1.5;
  rr(ctx, 62, 62, W - 124, H - 124, 26); ctx.stroke();

  // 브랜드
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = C.ink; ctx.font = `400 62px ${T}`;
  ctx.fillText(TITLE, 96, 168);
  ctx.fillStyle = C.coral; ctx.font = `500 23px ${F}`;
  ctx.fillText(SUB, 99, 208);

  const hourTxt = chart.hourKnown ? (HOUR_LABEL[chart.solar.hour] || '') : '시간 모름';
  ctx.fillStyle = C.ink3; ctx.font = `400 20px ${F}`;
  ctx.fillText(`${chart.solar.y}.${String(chart.solar.m).padStart(2, '0')}.${String(chart.solar.d).padStart(2, '0')}  ${hourTxt}  ${chart.gender === 'm' ? '남' : '여'}`, 99, 246);

  drawSheep(ctx, 880, 158, 1.1);

  // 구분선
  ctx.strokeStyle = 'rgba(240,214,190,1)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(96, 286); ctx.lineTo(W - 96, 286); ctx.stroke();

  // 정체성
  ctx.fillStyle = C.ink3; ctx.font = `400 21px ${F}`;
  ctx.fillText(reading.hero.animals, 96, 332);
  ctx.fillStyle = C.ink; ctx.font = `400 56px ${T}`;
  ctx.fillText(reading.hero.dayTitle, 94, 400);
  ctx.fillStyle = C.ink2; ctx.font = `400 24px ${F}`;
  textLines(ctx, reading.hero.oneLine, 96, 444, W - 220, 34, 2);

  // 키워드
  let kx = 96;
  ctx.font = `500 21px ${F}`;
  reading.hero.kw.forEach(k => {
    const w = ctx.measureText(k).width + 34;
    ctx.fillStyle = 'rgba(255,253,248,.95)';
    rr(ctx, kx, 506, w, 40, 20); ctx.fill();
    ctx.strokeStyle = 'rgba(240,224,204,1)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#8A6A52'; ctx.textAlign = 'center';
    ctx.fillText(k, kx + w / 2, 533);
    kx += w + 10;
    ctx.textAlign = 'left';
  });
  // 점수
  {
    const txt = `2027년 ${reading.hero.score}점`;
    const w = ctx.measureText(txt).width + 40;
    ctx.fillStyle = C.coralSoft; rr(ctx, W - 96 - w, 506, w, 40, 20); ctx.fill();
    ctx.strokeStyle = 'rgba(243,198,183,1)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#A9533F'; ctx.textAlign = 'center';
    ctx.fillText(txt, W - 96 - w / 2, 533);
    ctx.textAlign = 'left';
  }

  // 2027 총평
  ctx.fillStyle = 'rgba(255,252,246,.95)';
  rr(ctx, 96, 574, W - 192, 148, 24); ctx.fill();
  ctx.strokeStyle = C.line; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = C.honey; ctx.font = `500 20px ${F}`;
  ctx.fillText('2027년 한 줄 총평', 124, 610);
  ctx.fillStyle = C.ink; ctx.font = `400 27px ${T}`;
  textLines(ctx, reading.free.yearLine, 124, 652, W - 260, 38, 2);

  // 내 고민
  ctx.fillStyle = 'rgba(255,247,235,.95)';
  rr(ctx, 96, 738, W - 192, 214, 24); ctx.fill();
  ctx.strokeStyle = '#F3C6B7'; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.fillStyle = C.coral; ctx.font = `500 20px ${F}`;
  ctx.fillText(`내 고민 · ${reading.concern.emoji} ${reading.concern.label}`, 124, 776);
  ctx.fillStyle = C.ink; ctx.font = `400 30px ${T}`;
  textLines(ctx, reading.concern.headline.split('— ')[1] || reading.concern.headline, 124, 818, W - 260, 40, 1);
  ctx.fillStyle = C.ink2; ctx.font = `400 21px ${F}`;
  textLines(ctx, reading.concern.take, 124, 858, W - 248, 31, 2);

  // 고민 타이밍 칩
  const chip = (x, label, months, bad) => {
    ctx.fillStyle = bad ? '#FCE7DE' : C.sageBg;
    rr(ctx, x, 900, 344, 40, 12); ctx.fill();
    ctx.fillStyle = bad ? '#B4593F' : '#4F7A5E';
    ctx.font = `500 18px ${F}`;
    ctx.fillText(`${label} ${months}`, x + 16, 926);
  };
  chip(124, '✕ 피할 달', reading.concern.timing.worst.map(m => `${m.m}월`).join('·'), true);
  chip(486, '✓ 움직일 달', reading.concern.timing.best.map(m => `${m.m}월`).join('·'), false);

  // 피할 달 · 기회 달 (전체 흐름)
  ctx.fillStyle = C.ink2; ctx.font = `500 21px ${F}`;
  ctx.fillText('2027년 결정적 타이밍', 96, 1000);
  const col = (x, title, items, bad) => {
    const y = 1016, w = 428, h = 150;
    ctx.fillStyle = bad ? '#FFF7F3' : '#F7FBF5';
    rr(ctx, x, y, w, h, 20); ctx.fill();
    ctx.strokeStyle = bad ? '#F3C6B7' : '#CFE2CE'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = bad ? '#B4593F' : '#4F7A5E';
    ctx.font = `500 19px ${F}`;
    ctx.fillText(title, x + 20, y + 30);
    items.forEach((m, i) => {
      const yy = y + 62 + i * 40;
      ctx.fillStyle = C.ink; ctx.font = `400 25px ${T}`;
      ctx.fillText(`${m.m}월`, x + 20, yy + 4);
      ctx.fillStyle = C.ink3; ctx.font = `400 16px ${F}`;
      ctx.fillText(m.range, x + 86, yy + 2);
      ctx.fillStyle = C.ink2; ctx.font = `400 18px ${F}`;
      ctx.fillText(m.tag, x + 210, yy + 2);
    });
  };
  col(96, '✕ 피해야 할 달 2곳', reading.timing.worst, true);
  col(556, '✓ 기회가 들어오는 달', reading.timing.best, false);

  // 네 가지 운세 점수
  ctx.fillStyle = C.ink2; ctx.font = `500 21px ${F}`;
  ctx.fillText('네 가지 운세', 96, 1208);
  reading.domains.forEach((d, i) => {
    const y = 1232 + i * 35;
    ctx.fillStyle = C.ink2; ctx.font = `400 19px ${F}`;
    ctx.fillText(d.name, 96, y + 4);
    const bx = 250, bw = 520;
    ctx.fillStyle = '#F6EADC'; rr(ctx, bx, y - 9, bw, 12, 6); ctx.fill();
    ctx.fillStyle = ['#D9A15B', '#7FA98A', '#8FA9C4', '#E2725B'][i];
    rr(ctx, bx, y - 9, Math.max(20, bw * d.score / 100), 12, 6); ctx.fill();
    ctx.fillStyle = C.ink3; ctx.font = `500 18px ${F}`;
    ctx.fillText(`${d.score}점`, bx + bw + 14, y + 3);
  });

  // 푸터
  ctx.strokeStyle = 'rgba(240,214,190,1)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(96, 1382); ctx.lineTo(W - 96, 1382); ctx.stroke();
  ctx.fillStyle = C.coral; ctx.font = `400 26px ${T}`;
  ctx.fillText('사주탐정 2027', 96, 1428);
  const host = url ? url.replace(/^https?:\/\//, '').replace(/\/$/, '') : '사주탐정 2027';
  ctx.textAlign = 'right';
  ctx.fillStyle = C.ink3; ctx.font = `400 17px ${F}`;
  ctx.fillText(host, W - 96, 1424);
  ctx.textAlign = 'left';

  return canvas;
}

// ── 공유 미리보기 (1200×630) ─────────────────────────
export async function renderOg() {
  const W = 1200, H = 630;
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  try { await document.fonts.ready; } catch (e) { }
  const F = '"Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
  const T = '"Jua","Noto Sans KR",sans-serif';

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#FFF9F0'); bg.addColorStop(.6, '#FFF4E6'); bg.addColorStop(1, '#FCEEDD');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.fillStyle = 'rgba(240,220,200,.55)';
  for (let y = 60; y < H; y += 26) {
    for (let x = 40 + ((y / 26) % 2) * 13; x < W - 30; x += 26) {
      ctx.beginPath(); ctx.arc(x, y, 1.3, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();

  ctx.strokeStyle = 'rgba(240,214,190,.95)'; ctx.lineWidth = 3;
  rr(ctx, 28, 28, W - 56, H - 56, 30); ctx.stroke();

  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = C.coral; ctx.font = `500 23px ${F}`;
  ctx.fillText('2027 · 붉은 양의 해', 84, 148);
  ctx.fillStyle = C.ink; ctx.font = `400 84px ${T}`;
  ctx.fillText(TITLE, 80, 244);
  ctx.fillStyle = C.ink2; ctx.font = `400 27px ${F}`;
  ctx.fillText(SUB, 84, 292);

  ctx.strokeStyle = 'rgba(226,114,91,.45)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(84, 324); ctx.lineTo(300, 324); ctx.stroke();

  const tags = ['타고난 본질 무료', '내 고민 맞춤', '피할 달 · 기회 달', '990원 전체 풀이'];
  let tx = 84;
  ctx.font = `500 21px ${F}`;
  for (const t of tags) {
    const w = ctx.measureText(t).width + 34;
    ctx.fillStyle = 'rgba(255,253,248,.95)';
    rr(ctx, tx, 352, w, 44, 22); ctx.fill();
    ctx.strokeStyle = 'rgba(240,224,204,1)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#8A6A52';
    ctx.fillText(t, tx + 17, 381);
    tx += w + 11;
  }
  ctx.fillStyle = C.ink3; ctx.font = `400 20px ${F}`;
  ctx.fillText('입춘·절기 시각까지 계산 · 타고난 본질은 무료로', 84, 470);
  ctx.fillText('내 고민에 맞춰, 피할 달과 기회의 달을 짚어 드려요', 84, 506);

  drawSheep(ctx, 960, 320, 1.55);

  return canvas;
}
