// demo2.html(잘림 점검은 demo.html도) 화면 검사를 차례로 돌린다. 사용: npm test [-- 이름 일부]  예) npm test -- s47
// 각 스크립트는 마지막에 "문제 N"(잘림 점검은 "문제 N종")을 찍는다. 그 값이 0이 아니거나 스크립트가 실패하면 이 실행기도 실패(종료 코드 1)한다.
const { spawnSync } = require('child_process'), fs = require('fs'), path = require('path');
const BR = ['edge', 'firefox', 'webkit'];
const SUITE = [
  ...BR.map(b => ['s41-home-fm-history-toast.js', b]),   // 홈 상단 · 서버 저장소 창 · 이력 검색 · 토스트
  ...BR.map(b => ['s42-queue-notif.js', b]),             // 검사 목록 모션 · 알림 창(읽음 · 외 N건)
  ...BR.map(b => ['s43-user-delete-csv.js', b]),         // 사용자 삭제 · 이력 CSV · 폰 홈 갱신 시각
  ['s46-nav-width-evidence.js'],                         // 메뉴 너비 조절 · 근거 버튼 눌러도 안 튐(3개 브라우저)
  ['s47-notif-readall.js'],                              // 알림 "모두 읽기"(3개 브라우저)
  ['s47-topbar-brand.js'],                               // 태블릿 · 폰 상단 이름(3개 브라우저)
  ['s48-nav-border.js'],                                 // 메뉴 테두리선(3개 브라우저)
  ['s49-storage-callout.js'],                            // 검토 말풍선 선 · 설정 저장소 위치 목록(demo2 · demo × 3개 브라우저)
  ['clip-audit.js', 'demo2'], ['clip-audit.js', 'demo'], // 19개 크기 × 8화면 × 2계정 잘림 · 화면 밖
];
const only = process.argv[2];
fs.mkdirSync(path.join(__dirname, 'out', 'nf'), { recursive: true });
let fail = 0;
for (const [file, ...args] of SUITE) {
  const name = [file, ...args].join(' ');
  if (only && !name.includes(only)) continue;
  const t = Date.now(), r = spawnSync(process.execPath, [path.join(__dirname, file), ...args], { encoding: 'utf8', maxBuffer: 64 << 20 });
  const out = (r.stdout || '') + (r.stderr || ''), counts = [...out.matchAll(/문제 (\d+)/g)], last = counts.length ? +counts[counts.length - 1][1] : NaN;
  const ok = r.status === 0 && last === 0;
  if (!ok) fail++;
  console.log(`${ok ? '통과' : '실패'}  ${name}  (${Math.round((Date.now() - t) / 1000)}초)  ${(out.trim().split('\n').pop() || '').trim()}`);
  if (!ok) console.log(out.trim().split('\n').slice(-20).map(l => '    ' + l).join('\n'));
}
console.log(fail ? `실패 ${fail}건` : '모두 통과');
process.exit(fail ? 1 : 0);
