// ───────────────────────────────────────────────────────────────
//  요약 카드 PNG · 공유 미리보기 — 외부 라이브러리 없이 Canvas로 그립니다
//  브랜드: 사주탐정 2027 · 피클 스타일 · 한글만 사용
// ───────────────────────────────────────────────────────────────

const C = {
  bg0: '#FDFBF8', bg1: '#FFF7F3', bg2: '#F1FAF6',
  ink: '#2B2622', ink2: '#6B625B', ink3: '#A9A099',
  coral: '#FF6B8B', coralDeep: '#E8516F', coralSoft: '#FFF0F3', coralLine: '#FFD3DD',
  mint: '#5FC49B', mintSoft: '#EAF9F2', mintLine: '#CBEEDF',
  sky: '#6FA8DC', skySoft: '#EDF5FD', butter: '#F4C455', butterSoft: '#FFF8E6',
  line: '#EFECE6', white: '#FFFFFF', brown: '#8B5E3C', brownDark: '#7A5232',
  blush: '#FF9FB2',
};

const TITLE = '사주탐정 2027';
const SUB = '방구석에서 이불 킥하는 진짜 내 사용설명서';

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

// 거북이 탐정 (canvas) — 웹 SVG와 같은 얼굴
function drawTurtle(ctx, cx, cy, k = 1, tint = '#FFD8C9') {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(k, k);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // 그림자
  ctx.fillStyle = 'rgba(43,38,34,.07)';
  ctx.beginPath(); ctx.ellipse(0, 60, 45, 8, 0, 0, Math.PI * 2); ctx.fill();

  // 다리 · 앞발
  const limb = (x, y, rx, ry) => {
    ctx.fillStyle = tint; ctx.strokeStyle = 'rgba(43,38,34,.06)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  };
  limb(-36, 48, 13, 9); limb(36, 48, 13, 9);
  limb(-52, 14, 11, 8); limb(52, 14, 11, 8);

  // 등딱지
  ctx.fillStyle = tint;
  ctx.strokeStyle = 'rgba(43,38,34,.12)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.ellipse(0, 16, 50, 33, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(43,38,34,.14)'; ctx.lineWidth = 2.2;
  const hexScute = (hx, hy, r) => {
    const h = r * 0.866;
    ctx.beginPath();
    ctx.moveTo(hx - r, hy);
    ctx.lineTo(hx - r / 2, hy - h); ctx.lineTo(hx + r / 2, hy - h);
    ctx.lineTo(hx + r, hy); ctx.lineTo(hx + r / 2, hy + h);
    ctx.lineTo(hx - r / 2, hy + h); ctx.closePath(); ctx.stroke();
  };
  hexScute(0, 16, 13); hexScute(-24, 16, 10); hexScute(24, 16, 10);
  hexScute(-12, 35, 9); hexScute(12, 35, 9);

  // 머리
  ctx.fillStyle = tint; ctx.strokeStyle = 'rgba(43,38,34,.07)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, -34, 29, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // 눈
  ctx.fillStyle = '#2B2320';
  ctx.beginPath(); ctx.arc(-11, -34, 7.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(11, -34, 7.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(-8.6, -36.8, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(13.4, -36.8, 2.6, 0, Math.PI * 2); ctx.fill();

  // 볼 · 입
  ctx.fillStyle = C.blush; ctx.globalAlpha = .55;
  ctx.beginPath(); ctx.ellipse(-24, -22, 7, 4.4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(24, -22, 7, 4.4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#2B2320'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(-4.8, -22.6); ctx.quadraticCurveTo(-3.3, -20.3, -1.8, -22.6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(4.3, -22.6); ctx.quadraticCurveTo(5.8, -20.3, 7.3, -22.6); ctx.stroke();

  // 탐정 모자
  ctx.fillStyle = C.brown;
  ctx.beginPath(); ctx.moveTo(-24, -51); ctx.quadraticCurveTo(-24, -75, 0, -75); ctx.quadraticCurveTo(24, -75, 24, -51); ctx.closePath(); ctx.fill();
  ctx.fillStyle = C.coral;
  rr(ctx, -24, -57, 48, 6.4, 3.2); ctx.fill();
  ctx.fillStyle = C.brown;
  ctx.beginPath(); ctx.ellipse(0, -48.6, 36, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#FFE07A';
  ctx.beginPath(); ctx.arc(0, -66, 3.2, 0, Math.PI * 2); ctx.fill();

  // 돋보기
  ctx.strokeStyle = '#6E9BC4'; ctx.lineWidth = 5;
  ctx.fillStyle = 'rgba(207,232,255,.5)';
  ctx.beginPath(); ctx.arc(50, 30, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(50, 30, 7.5, Math.PI * 1.05, Math.PI * 1.5); ctx.stroke();
  ctx.strokeStyle = C.brown; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(58, 38); ctx.lineTo(67, 47); ctx.stroke();

  // 반짝이
  ctx.fillStyle = '#FFD166';
  const spark = (x, y, s) => {
    ctx.beginPath();
    ctx.moveTo(x, y - s); ctx.lineTo(x + s * .42, y - s * .42); ctx.lineTo(x + s, y);
    ctx.lineTo(x + s * .42, y + s * .42); ctx.lineTo(x, y + s); ctx.lineTo(x - s * .42, y + s * .42);
    ctx.lineTo(x - s, y); ctx.lineTo(x - s * .42, y - s * .42);
    ctx.closePath(); ctx.fill();
  };
  ctx.globalAlpha = .9; spark(-54, -40, 7); ctx.fillStyle = '#FFC2CF'; spark(54, -32, 5.5);
  ctx.globalAlpha = 1;

  ctx.restore();
}

const HOUR_LABEL = { 23: '자시', 0: '자시', 2: '축시', 4: '인시', 6: '묘시', 8: '진시', 10: '사시', 12: '오시', 14: '미시', 16: '신시', 18: '유시', 20: '술시', 22: '해시' };
const TINT = ['#D5F2DB', '#FFD8C9', '#FFEDBE', '#E0E3FF', '#CFE8FF'];

export async function renderCard(reading, chart, url) {
  const W = 1080, H = 1500;
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  try { await document.fonts.ready; } catch (e) { /* 시스템 서체 */ }

  const F = '"Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
  const T = '"Jua","Noto Sans KR",sans-serif';

  // 배경
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, C.bg0); bg.addColorStop(.55, '#FFF9F5'); bg.addColorStop(1, C.bg2);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  // 몽글 점 패턴
  ctx.save();
  ctx.fillStyle = 'rgba(255,107,139,.10)';
  for (let y = 90; y < H - 60; y += 30) {
    for (let x = 70 + ((y / 30) % 2) * 15; x < W - 50; x += 30) {
      ctx.beginPath(); ctx.arc(x, y, 1.6, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();

  // 브랜드
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = C.coral; ctx.font = `500 22px ${F}`;
  ctx.fillText('2027 · 붉은 양의 해', 76, 108);
  ctx.fillStyle = C.ink; ctx.font = `400 58px ${T}`;
  ctx.fillText(TITLE, 74, 170);
  ctx.fillStyle = C.ink3; ctx.font = `400 22px ${F}`;
  ctx.fillText(SUB, 77, 208);

  const tint = TINT[reading.hero.el] || TINT[2];
  drawTurtle(ctx, 902, 140, 1.35, tint);

  // 구분선
  const DX = 76, DW = W - 152;
  ctx.strokeStyle = C.line; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(DX, 240); ctx.lineTo(W - DX, 240); ctx.stroke();

  const hourTxt = chart.hourKnown ? (HOUR_LABEL[chart.solar.hour] || '') : '시간 모름';
  ctx.fillStyle = C.ink3; ctx.font = `500 20px ${F}`;
  ctx.fillText(`${chart.solar.y}.${String(chart.solar.m).padStart(2, '0')}.${String(chart.solar.d).padStart(2, '0')}  ·  ${hourTxt}  ·  ${chart.gender === 'm' ? '남' : '여'}`, DX, 286);

  // 정체성
  ctx.fillStyle = C.coralDeep; ctx.font = `700 21px ${F}`;
  ctx.fillText(reading.hero.animals, DX, 330);
  ctx.fillStyle = C.ink; ctx.font = `400 48px ${T}`;
  ctx.fillText(reading.hero.dayTitle, DX - 2, 386);

  // 본질 한 줄 비유
  let y = 414;
  const qLines = lines(ctx, `‘${reading.identity.title}’`, DW - 60).slice(0, 2);
  const qH = 44 + qLines.length * 46;
  ctx.fillStyle = '#FFF1F4';
  rr(ctx, DX, y, DW, qH, 24); ctx.fill();
  ctx.strokeStyle = C.coralLine; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = C.ink; ctx.font = `400 34px ${T}`;
  qLines.forEach((l, i) => ctx.fillText(l, DX + 28, y + 50 + i * 46));
  y += qH + 20;

  // 별명 · 키워드
  let kx = DX;
  ctx.font = `700 19px ${F}`;
  const badge = (txt, fg, bgc, border) => {
    const w = ctx.measureText(txt).width + 32;
    ctx.fillStyle = bgc; rr(ctx, kx, y, w, 38, 19); ctx.fill();
    ctx.strokeStyle = border; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = fg; ctx.textAlign = 'center';
    ctx.fillText(txt, kx + w / 2, y + 26);
    ctx.textAlign = 'left';
    kx += w + 8;
  };
  badge(`‘${reading.identity.tag}’`, C.coralDeep, C.white, C.coralLine);
  reading.hero.kw.forEach(k => badge(k, '#7A5A48', '#FFFBF4', C.line));
  y += 58;

  // 2027 총평
  ctx.fillStyle = C.white; rr(ctx, DX, y, DW, 128, 24); ctx.fill();
  ctx.strokeStyle = C.line; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = C.butter; ctx.font = `700 19px ${F}`;
  ctx.fillText('2027년 한 줄 예고', DX + 28, y + 38);
  ctx.fillStyle = C.ink; ctx.font = `400 27px ${T}`;
  textLines(ctx, reading.free.yearLine, DX + 28, y + 80, DW - 56, 36, 2);
  y += 128 + 22;

  // 내 고민
  const cH = 220;
  ctx.fillStyle = '#FFF9F4'; rr(ctx, DX, y, DW, cH, 24); ctx.fill();
  ctx.strokeStyle = C.coralLine; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.fillStyle = C.coralDeep; ctx.font = `700 19px ${F}`;
  ctx.fillText(`내 고민 · ${reading.concern.emoji} ${reading.concern.label} · ${reading.concern.score}점`, DX + 28, y + 38);
  ctx.fillStyle = C.ink; ctx.font = `400 24px ${T}`;
  const cLines = textLines(ctx, reading.concern.take, DX + 28, y + 78, DW - 56, 34, 3);
  const chipY = y + 78 + cLines * 34 + 6;
  const chip = (x, label, months, bad, w) => {
    ctx.fillStyle = bad ? C.coralSoft : C.mintSoft;
    rr(ctx, x, chipY, w, 38, 12); ctx.fill();
    ctx.strokeStyle = bad ? C.coralLine : C.mintLine; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = bad ? C.coralDeep : '#3F9C77';
    ctx.font = `700 17px ${F}`;
    ctx.fillText(`${label} ${months}`, x + 15, chipY + 25);
  };
  chip(DX + 28, '✕ 피할 달', reading.concern.timing.worst.map(m => `${m.m}월`).join('·'), true, (DW - 72) / 2);
  chip(DX + 28 + (DW - 72) / 2 + 12, '✓ 움직일 달', reading.concern.timing.best.map(m => `${m.m}월`).join('·'), false, (DW - 72) / 2);
  y += cH + 26;

  // 소나기 달 · 햇살 달 — 고른 고민 기준으로 다시 줄 세운 달
  ctx.fillStyle = C.ink2; ctx.font = `700 20px ${F}`;
  ctx.fillText(`2027년 ${reading.concern.emoji} ${reading.concern.short} 기준 — 피할 달 · 움직일 달`, DX, y);
  y += 20;
  const colH = 152;
  const col = (x, title, items, bad, w) => {
    ctx.fillStyle = bad ? '#FFF7F8' : '#F7FBF5';
    rr(ctx, x, y, w, colH, 20); ctx.fill();
    ctx.strokeStyle = bad ? '#FFE1E7' : C.mintLine; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = bad ? C.coralDeep : '#3F9C77';
    ctx.font = `700 17px ${F}`;
    ctx.fillText(title, x + 20, y + 32);
    items.forEach((m, i) => {
      const yy = y + 70 + i * 42;
      ctx.fillStyle = C.ink; ctx.font = `400 28px ${T}`;
      ctx.fillText(`${m.m}월`, x + 20, yy + 2);
      ctx.fillStyle = C.ink3; ctx.font = `400 15px ${F}`;
      ctx.fillText(m.range, x + 98, yy);
      ctx.fillStyle = C.ink2; ctx.font = `400 18px ${F}`;
      ctx.fillText(m.tag, x + 210, yy);
    });
  };
  const cw = (DW - 16) / 2;
  col(DX, '☔ 피할 달', reading.concern.timing.worst, true, cw);
  col(DX + cw + 16, '🌞 움직일 달', reading.concern.timing.best, false, cw);
  y += colH + 30;

  // 점수 한 줄
  ctx.fillStyle = C.ink3; ctx.font = `500 18px ${F}`;
  ctx.fillText(reading.domains.map(d => `${d.name} ${d.score}`).join('   ·   '), DX, y);

  // 마무리 한 줄
  const closeLines = lines(ctx, reading.intro.closing, DW - 56).slice(0, 2);
  ctx.fillStyle = '#FFF6F8';
  const closeH = 28 + closeLines.length * 30;
  rr(ctx, DX, y + 20, DW, closeH, 18); ctx.fill();
  ctx.strokeStyle = C.coralLine; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.fillStyle = C.ink2; ctx.font = `400 20px ${F}`;
  closeLines.forEach((l, i) => ctx.fillText(l, DX + 28, y + 20 + 38 + i * 30));

  // 푸터
  ctx.strokeStyle = C.line; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(DX, 1378); ctx.lineTo(W - DX, 1378); ctx.stroke();
  ctx.fillStyle = C.coral; ctx.font = `400 26px ${T}`;
  ctx.fillText('사주탐정 2027', DX, 1428);
  const host = url ? url.replace(/^https?:\/\//, '').replace(/\/$/, '') : '사주탐정 2027';
  ctx.textAlign = 'right';
  ctx.fillStyle = C.ink3; ctx.font = `400 17px ${F}`;
  ctx.fillText(host, W - DX, 1424);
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
  bg.addColorStop(0, '#FDFBF8'); bg.addColorStop(.55, '#FFF6F2'); bg.addColorStop(1, '#EDF9F3');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.fillStyle = 'rgba(255,107,139,.10)';
  for (let y = 40; y < H; y += 28) {
    for (let x = 30 + ((y / 28) % 2) * 14; x < W - 30; x += 28) {
      ctx.beginPath(); ctx.arc(x, y, 1.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();

  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = C.coral; ctx.font = `600 24px ${F}`;
  ctx.fillText('2027 · 붉은 양의 해', 84, 138);
  ctx.fillStyle = C.ink; ctx.font = `400 76px ${T}`;
  ctx.fillText(TITLE, 80, 222);
  ctx.fillStyle = C.ink2; ctx.font = `400 27px ${F}`;
  ctx.fillText(SUB, 84, 268);

  // 큰 한 줄 카피
  ctx.fillStyle = C.white;
  rr(ctx, 84, 306, 700, 132, 26); ctx.fill();
  ctx.strokeStyle = C.coralLine; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = C.ink; ctx.font = `400 36px ${T}`;
  ctx.fillText('“불이 붙으면 새벽 세 시까지 가는데,', 116, 358);
  ctx.fillText('불 끄는 스위치가 없어요”', 116, 406);

  const tags = ['본질 부검 무료', '자폭 버튼 3가지', '소나기 달 · 햇살 달', '990원 전체 풀이'];
  let tx = 84;
  ctx.font = `600 21px ${F}`;
  for (const t of tags) {
    const w = ctx.measureText(t).width + 34;
    ctx.fillStyle = '#fff';
    rr(ctx, tx, 470, w, 44, 22); ctx.fill();
    ctx.strokeStyle = C.line; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#7A5A48';
    ctx.fillText(t, tx + 17, 499);
    tx += w + 11;
  }
  ctx.fillStyle = C.ink3; ctx.font = `400 20px ${F}`;
  ctx.fillText('입춘·절기 시각까지 계산 · 입력한 생년월일은 서버로 보내지 않아요', 84, 566);

  drawTurtle(ctx, 1010, 300, 2.0, '#FFD8C9');

  return canvas;
}
