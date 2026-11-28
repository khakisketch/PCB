/**
 * 백엔드 설계서 생성기.
 * 사용: node docs/03_설계서/backend/build_backend_spec.mjs
 * 입력: backend_spec_template.md (본문) + backend_spec_data.mjs (표 데이터 단일 출처)
 * 출력: docs/03_설계서/ 의
 *   - CircuitEye_백엔드_상세설계기획서.md  (템플릿의 {{T:표}} · {{N:개수}} 자리표시자를 채운 문서)
 *   - CircuitEye_백엔드_명세목록.csv       (같은 데이터를 한 장의 표로 — UTF-8 BOM, 엑셀 호환)
 * PDF는 이어서: node docs/assets/print/build_spec_print.mjs <md> docs/03_설계서/backend/backend_spec_print.html "<제목>"
 *               → msedge --headless --disable-gpu --no-pdf-header-footer --virtual-time-budget=8000 --print-to-pdf=<pdf> <html>
 *               (플래그 이유는 docs/assets/print/build_spec_print.mjs 머리 주석과 docs/README.md 참고)
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as D from './backend_spec_data.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../../..');
const OUT_DIR = resolve(root, 'docs/03_설계서');
const MD = resolve(OUT_DIR, 'CircuitEye_백엔드_상세설계기획서.md');
const CSV = resolve(OUT_DIR, 'CircuitEye_백엔드_명세목록.csv');

/** 표 정의: 키 → [머리글, 데이터] */
const TABLES = {
  funcs: [['ID', '기능', '설명', '핵심 규칙', '권한', '관련 화면·기능', '우선순위'], D.FUNCS],
  apis: [['#', '메서드·경로', '설명', '요청(주요 파라미터)', '성공 응답', '주요 오류', '권한', '화면', '구분'], D.APIS],
  tables: [['테이블', '설명', '주요 컬럼', '구분'], D.TABLES],
  envs: [['이름', '예시', '설명', '필수'], D.ENVS],
  errors: [['코드', 'HTTP', '의미', '조치'], D.ERRORS],
  security: [['ID', '위협', '대책', '검증'], D.SECURITY],
  pathtests: [['입력(path)', 'Linux 기대', 'Windows 기대', '비고'], D.PATH_TESTS],
  plan: [['단계', '기간', '작업', '산출물', '완료 기준'], D.PLAN],
  risks: [['ID', '리스크', '영향', '대응'], D.RISKS],
  accept: [['ID', '항목', '기준'], D.ACCEPT]
};
const COUNT = { apis: D.APIS.length, tables: D.TABLES.length, security: D.SECURITY.length, pathtests: D.PATH_TESTS.length, funcs: D.FUNCS.length };

/** 마크다운 표 문자열. 셀에 `|`가 있으면 표가 깨지므로 즉시 실패시킨다. */
function mdTable([head, rows]) {
  const bad = rows.flat().find(c => String(c).includes('|'));
  if (bad) throw new Error('표 셀에 | 문자가 있습니다: ' + bad);
  return [`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...rows.map(r => `| ${r.map(c => String(c).replace(/\n/g, '<br>')).join(' | ')} |`)].join('\n');
}

let md = readFileSync(resolve(here, 'backend_spec_template.md'), 'utf8').replace(/\r\n/g, '\n');
md = md.replace(/\{\{T:(\w+)\}\}/g, (_, k) => { if (!TABLES[k]) throw new Error('알 수 없는 표: ' + k); return mdTable(TABLES[k]); });
md = md.replace(/\{\{N:(\w+)\}\}/g, (_, k) => { if (!(k in COUNT)) throw new Error('알 수 없는 개수: ' + k); return COUNT[k]; });
if (/\{\{/.test(md)) throw new Error('치환되지 않은 자리표시자가 있습니다');
writeFileSync(MD, md, 'utf8');

/** CSV: 구분,ID,항목,설명,세부,권한,관련 화면·기능,우선순위·구분,비고 */
const rows = [];
D.FUNCS.forEach(([id, n, d, rule, role, rel, pri]) => rows.push(['기능', id, n, d, rule, role, rel, pri, '']));
D.APIS.forEach(([no, ep, d, req, res, err, role, ui, kind]) => rows.push(['API', 'API-' + String(no).padStart(2, '0'), ep, d, `요청: ${req} / 응답: ${res} / 오류: ${err}`, role, ui, '', kind]));
D.TABLES.forEach(([t, d, cols, kind]) => rows.push(['DB 테이블', 'DB-' + t, t, d, cols, '', '', '', kind]));
D.ENVS.forEach(([n, ex, d, req]) => rows.push(['환경변수', 'ENV-' + n, n, d, `예: ${ex}`, '', '', '', '필수: ' + req]));
D.ERRORS.forEach(([c, http, m, act]) => rows.push(['오류 코드', 'ERR-' + c, c, m, `HTTP ${http} / 조치: ${act}`, '', '', '', '']));
D.SECURITY.forEach(([id, th, fix, ver]) => rows.push(['보안 규칙', id, th, fix, `검증: ${ver}`, '', '', '', '']));
D.PATH_TESTS.forEach(([inp, lin, win, note], i) => rows.push(['경로 테스트', 'T-PATH-' + String(i + 1).padStart(2, '0'), inp, note, `Linux: ${lin} / Windows: ${win}`, '', '', '', '']));
D.PLAN.forEach(([ph, per, job, out, done], i) => rows.push(['일정', 'PLAN-' + (i + 1), ph, job, `기간: ${per} / 산출물: ${out} / 완료 기준: ${done}`, '', '', '', '제안(확정 아님)']));
D.RISKS.forEach(([id, r, imp, act]) => rows.push(['리스크', id, r, `영향: ${imp}`, `대응: ${act}`, '', '', '', '']));
D.ACCEPT.forEach(([id, n, std]) => rows.push(['인수 기준', id, n, std, '', '', '', '', '']));
const q = v => { const s = String(v ?? '').replace(/`/g, ''); return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
const csv = ['구분', 'ID', '항목', '설명', '세부', '권한', '관련 화면·기능', '우선순위', '비고'].map(q).join(',') + '\r\n' + rows.map(r => r.map(q).join(',')).join('\r\n') + '\r\n';
writeFileSync(CSV, '﻿' + csv, 'utf8');
console.log('written', MD, '\nwritten', CSV, rows.length + '행', JSON.stringify(COUNT));
