/**
 * 상세 설계서(.md) → 인쇄용 HTML(dev_spec_print.html) 변환기.
 * 사용: node docs/assets/print/build_spec_print.mjs
 * 이후 Edge 헤드리스로 PDF 출력 (결과 PDF는 docs/03_설계서/ 에 배치):
 *   msedge --headless --disable-gpu --no-pdf-header-footer --virtual-time-budget=8000 --print-to-pdf=<out.pdf> <dev_spec_print.html>
 *   --virtual-time-budget: 웹 글꼴(Pretendard)을 받을 때까지 기다린다(빼면 맑은 고딕으로 찍혀 쪽 수가 바뀜).
 *   --headless=new는 쓰지 않는다(작업 PC의 Edge 120에서 출력이 끝나지 않음, docs/README.md 참고).
 * 지원 문법: # 제목, 표, 코드 펜스, 목록(*, 1.), 인용(>), --- 구분선, 원시 <img> 줄, **굵게**, `코드`, [링크](url)
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
// 인자(선택): <원본.md> <출력.html> <문서 제목> — 없으면 기본 설계서(화면·기능 정의서)를 변환한다.
const SRC = process.argv[2] ? resolve(process.argv[2]) : resolve(here, '../../03_설계서/PCB_품질검사_웹MVP_화면기능정의서_및_개발상세기획서.md');
const OUT = process.argv[3] ? resolve(process.argv[3]) : resolve(here, 'dev_spec_print.html');
const TITLE = process.argv[4] || 'PCB 외관검사 웹 MVP — 화면·기능 정의서 및 개발 상세 기획서 v2.4';

/** HTML 이스케이프 */
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** 인라인 마크다운(굵게·코드·링크)을 HTML로 변환한다. 원시 <img>/<br> 태그는 보존한다. */
function inline(s) {
  const keep = [];
  s = s.replace(/<(img|br)[^>]*>/g, m => { keep.push(m); return `\u0000${keep.length - 1}\u0000`; });
  s = esc(s);
  s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
  s = s.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => keep[+i].replace(/\.\/docs\/assets\//g, '../').replace(/\.\.\/assets\//g, '../'));
}

/** 표 한 줄을 셀 배열로 분해한다 (`|` 기준, 코드 내부 파이프 없음 전제). */
const cells = line => line.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());

const lines = readFileSync(SRC, 'utf8').split(/\r?\n/);
const out = [];
for (let i = 0; i < lines.length; i++) {
  const l = lines[i];
  if (l.startsWith('```')) {                       // 코드 펜스
    const buf = []; i++;
    while (i < lines.length && !lines[i].startsWith('```')) buf.push(lines[i++]);
    out.push(`<pre>${esc(buf.join('\n'))}</pre>`); continue;
  }
  if (l.trim().startsWith('|') && /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1] || '')) {   // 표
    const head = cells(l), aligns = cells(lines[i + 1]).map(c => c.startsWith(':') && c.endsWith(':') ? 'center' : 'left');
    i += 2; const rows = [];
    while (i < lines.length && lines[i].trim().startsWith('|')) rows.push(cells(lines[i++])); i--;
    out.push(`<table><thead><tr>${head.map((h, k) => `<th style="text-align:${aligns[k]}">${inline(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, k) => `<td style="text-align:${aligns[k] || 'left'}">${inline(c.replace(/<br>/g, '<br>'))}</td>`).join('')}</tr>`).join('')}</tbody></table>`);
    continue;
  }
  let m;
  if ((m = l.match(/^(#{1,3}) (.*)/))) { const lv = m[1].length, t = m[2]; out.push(`<h${lv}${lv === 1 && /^PART/.test(t) ? ' class="part"' : ''}>${inline(t)}</h${lv}>`); continue; }
  if (/^---\s*$/.test(l)) { out.push('<hr>'); continue; }
  if (l.startsWith('> ')) { out.push(`<blockquote>${inline(l.slice(2))}</blockquote>`); continue; }
  if (/^\* /.test(l)) { const items = []; while (i < lines.length && /^\* /.test(lines[i])) items.push(lines[i++].slice(2)); i--; out.push(`<ul>${items.map(t => `<li>${inline(t)}</li>`).join('')}</ul>`); continue; }
  if (/^\d+\. /.test(l)) { const items = []; while (i < lines.length && /^\d+\. /.test(lines[i])) items.push(lines[i++].replace(/^\d+\. /, '')); i--; out.push(`<ol>${items.map(t => `<li>${inline(t)}</li>`).join('')}</ol>`); continue; }
  if (l.trim() === '') continue;
  out.push(l.trim().startsWith('<img') ? `<p class="fig">${inline(l)}</p>` : `<p>${inline(l)}</p>`);
}

const css = `
@import url('https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.css');
@page { size: A4 portrait; margin: 12mm 13mm; }
* { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { font-family: 'Pretendard','Malgun Gothic',sans-serif; color: #141816; font-size: 10.2px; line-height: 1.55; word-break: keep-all; margin: 0; }
h1 { font-size: 21px; margin: 0 0 6px; letter-spacing: -.02em; }
h1.part { font-size: 19px; padding: 9px 14px; background: #46745f; color: #fff; border-radius: 8px; margin: 0 0 12px; page-break-before: always; }
h1:first-of-type { font-size: 12px; color: #46745f; letter-spacing: .08em; }
h2 { font-size: 15px; margin: 18px 0 8px; padding-bottom: 4px; border-bottom: 2px solid #46745f; page-break-after: avoid; }
h3 { font-size: 12.5px; margin: 14px 0 6px; color: #2f5a47; page-break-after: avoid; }
p { margin: 5px 0; } ul, ol { margin: 5px 0 5px 18px; padding: 0; } li { margin: 2px 0; }
hr { border: 0; border-top: 1px solid #e4e7e4; margin: 12px 0; }
code { font-family: 'Pretendard','Malgun Gothic',monospace; font-weight: 600; font-size: .95em; background: #f1f2f1; border: 1px solid #e4e7e4; border-radius: 3px; padding: 0 3px; }
pre { background: #0f1512; color: #d7ecdf; border-radius: 7px; padding: 9px 12px; font-family: 'Malgun Gothic','Pretendard',monospace; font-size: 8.8px; line-height: 1.5; white-space: pre-wrap; page-break-inside: avoid; }
pre code { background: none; border: 0; }
table { width: 100%; border-collapse: collapse; margin: 7px 0 10px; font-size: 9.2px; }
th { background: #eef2ef; border: 1px solid #d6dcd7; padding: 4px 6px; font-weight: 700; }
td { border: 1px solid #e0e5e1; padding: 4px 6px; vertical-align: top; }
tr { page-break-inside: avoid; }
blockquote { margin: 8px 0; padding: 7px 11px; background: #fbf1e6; border-left: 4px solid #d49a5c; border-radius: 4px; color: #6a3f12; page-break-inside: avoid; }
.fig { text-align: center; margin: 8px 0; page-break-inside: avoid; } .fig img { border: 1px solid #e4e7e4; border-radius: 6px; max-width: 94%; }
`;
writeFileSync(OUT, `<!DOCTYPE html>\n<html lang="ko"><head><meta charset="UTF-8"><title>${esc(TITLE)}</title><style>${css}</style></head><body>\n${out.join('\n')}\n</body></html>\n`, 'utf8');
console.log('written', OUT, out.length, 'blocks');
