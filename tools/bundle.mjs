// tools/bundle.mjs — single.html 재생성 (13차 준비, AI·비용 없음)
// 사용법: 리포지토리 루트에서 `node tools/bundle.mjs`
//   → index.html + src/style.css + src/*.js 를 하나의 single.html 로 묶어요.
//   · 유료 화면(src/paid-view.js)은 번들에서 빼요. 유료 본문은 서버(api/reading.js)에서만 조립해요.
//   · src/reading.js는 포함해요. 무료 미리보기가 buildReading을 쓰기 때문이에요.
//   · src/engine.js는 건드리지 않고, import/export 문만 풀어서 한 파일로 이어 붙여요.
//   · 원래 tools/bundle.mjs가 main에 없어서, single.html이 12차 머지 뒤에도 옛날 버전으로 남아 있었어요.
//     이 파일이 그 빈자리를 메우는 거예요.

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');

// ── 1. index.html 읽기 ──
let html = read('index.html');

// ── 2. style.css 인라인: <link rel="stylesheet" href="./src/style.css" /> → <style>…</style> ──
const css = read('src/style.css');
if (!html.includes('./src/style.css')) throw new Error('index.html에서 src/style.css 링크를 찾지 못했어요.');
html = html.replace(
  /<link rel="stylesheet" href="\.\/src\/style\.css" \/>/,
  () => `<style>\n${css.replace(/<\/style>/gi, '<\\/style>')}\n</style>`,
);

// ── 3. JS 묶기: src/app.js에서 시작해 import를 따라가며 순서대로 이어 붙이기 ──
const seen = new Set();
const ordered = [];
const importRe = /^import\s+[^;]+from\s+['"](\.[^'"]+)['"];?\s*$/gm;
const sideEffectRe = /^import\s+['"](\.[^'"]+)['"];?\s*$/gm;

function visit(relPath) {
  const key = relPath.replace(/^\.\//, '');
  if (seen.has(key)) return;
  seen.add(key);
  let code = read(key);
  const deps = [
    ...code.matchAll(importRe),
    ...code.matchAll(sideEffectRe),
  ].map((m) => m[1]);
  for (const dep of deps) {
    const depPath = join(dirname(key), dep).replace(/\\/g, '/');
    visit(depPath);
  }
  // import 문 제거, export 키워드만 풀기 (export function → function, export const → const …)
  code = code
    .replace(importRe, '')
    .replace(sideEffectRe, '')
    .replace(/^export\s+(default\s+)?/gm, '')
    .replace(/^export\s*\{[^}]*\};?\s*$/gm, '');
  ordered.push(`\n// ── ${key} ──\n${code}`);
}

visit('src/app.js');

// paid-view가 혹시라도 import 체인에 들어오면 빼기 (서버 전용이라 번들에 넣지 않아요)
const bundle = ordered.filter((chunk) => !chunk.includes('// ── src/paid-view.js ──')).join('\n');
if (bundle.includes('paid-view')) {
  throw new Error('번들에 paid-view 흔적이 남아 있어요. import 체인을 확인해 주세요.');
}

if (!html.includes('<script type="module" src="./src/app.js"></script>')) {
  throw new Error('index.html에서 src/app.js 스크립트 태그를 찾지 못했어요.');
}
html = html.replace(
  '<script type="module" src="./src/app.js"></script>',
  () => `<script>\n${bundle.replace(/<\/script>/gi, '<\\/script>')}\n</script>`,
);

// ── 4. single.html 쓰기 ──
writeFileSync(join(root, 'single.html'), html);
console.log(`single.html 재생성 완료 (${ordered.length}개 모듈, ${html.length.toLocaleString()}자)`);
console.log('확인할 것: "990원으로 전체 리포트 열기" 포함 여부, "막아두기" 0건, import/export 0건');
