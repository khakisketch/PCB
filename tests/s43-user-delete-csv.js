// 43절 회귀(demo2): 머리 줄(제목 · 갱신 시각) 배치, 이력 CSV 내보내기(버튼 위치 · 높이, BOM · 열 수 · 필터 반영 · 파일명 · 수식 방지), 사용자 삭제 · 되돌리기 · 본인 삭제 막기 · 검사원에겐 숨김. 사용: node s43-user-delete-csv.js <edge|firefox|webkit>
﻿const pw = require('playwright'); const { pathToFileURL } = require('url'); const fs = require('fs'); const path = require('path');
const F = require('path').join(__dirname, '..', 'demo2.html'), B = process.argv[2] || 'edge', OUT = path.join(__dirname, 'out', 'f43'); fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const br = B === 'edge' ? await pw.chromium.launch({ channel: 'msedge' }).catch(e => (console.error('[주의] Edge를 열 수 없어 Playwright Chromium으로 대신 검사합니다:', e.message.split('\n')[0]), pw.chromium.launch())) : await pw[B].launch(); const bad = []; let n = 0; const chk = (c, m) => { n++; if (!c) bad.push(m); };
  for (const role of ['admin', 'inspector']) for (const theme of ['light', 'dark']) for (const [w, h, touch] of [[280, 700, 1], [390, 844, 1], [820, 1180, 1], [1440, 900, 0]]) {
    const tag = `${B} ${role} ${theme} ${w}`;
    const ctx = await br.newContext({ viewport: { width: w, height: h }, isMobile: !!touch && B !== 'firefox', hasTouch: !!touch, acceptDownloads: true }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(pathToFileURL(F).href + `?embed=1&nosplash=1&role=${role}&theme=${theme}#dashboard`); await p.waitForTimeout(500);
    // 홈 머리
    const hd = await p.evaluate(() => { const g = s => document.querySelector(s).getBoundingClientRect(), t = g('.page-head .page-title'), s = g('.page-head .seg-pills'), u = g('.page-head .dash-upd'), sub = document.querySelector('.page-head .page-sub') && g('.page-head .page-sub'); return { tMid: (t.top + t.bottom) / 2, sMid: (s.top + s.bottom) / 2, uTop: u.top, uLeft: u.left, tLeft: t.left, tBot: t.bottom, sTop: sub && sub.top, uBot: u.bottom, uRight: u.right, phR: g('.page-head').right }; });
    if (w <= 700) { chk(Math.abs(hd.tMid - hd.sMid) < 4, tag + ' 제목/버튼 같은 줄'); chk(Math.abs(hd.uLeft - hd.tLeft) < 2 && hd.uTop >= hd.tBot - 1, tag + ' 갱신이 제목 아래 아님 ' + JSON.stringify(hd)); chk(!hd.sTop || hd.sTop >= hd.uBot - 1, tag + ' 부제가 갱신 아래 아님'); }
    else if (w <= 1199) chk(Math.abs(hd.phR - hd.uRight) < 32, tag + ' 태블릿 갱신 우측 유지');
    if (w <= 390 && theme === 'light' && role === 'admin') await p.screenshot({ path: path.join(OUT, `home-${w}.png`), clip: { x: 0, y: 0, width: w, height: 260 } });
    // 이력 CSV
    await p.evaluate(() => go('history')); await p.waitForTimeout(350);
    const btnOk = await p.evaluate(() => { const b = [...document.querySelectorAll('.page-head .btn')].find(x => x.textContent.includes('CSV')); if (!b) return null; const r = b.getBoundingClientRect(); return { inView: r.right <= innerWidth && r.left >= 0, h: r.height }; }); chk(btnOk && btnOk.inView, tag + ' CSV 버튼 ' + JSON.stringify(btnOk)); if (touch) chk(btnOk && btnOk.h >= 43, tag + ' CSV 버튼 높이');
    await p.evaluate(() => { U.hf.result = 'PENDING'; render(); });
    const expect = await p.evaluate(() => filteredHistory().length);
    const [dl] = await Promise.all([p.waitForEvent('download'), p.evaluate(() => [...document.querySelectorAll('.page-head .btn')].find(x => x.textContent.includes('CSV')).click())]);
    const fp = path.join(OUT, `${B}-${role}-${w}.csv`); await dl.saveAs(fp); const txt = fs.readFileSync(fp, 'utf8'); const lines = txt.replace(/^\ufeff/, '').split('\r\n');
    chk(txt.charCodeAt(0) === 0xfeff, tag + ' BOM'); chk(lines.length - 1 === expect, tag + ` 행수 ${lines.length - 1}/${expect}`); chk(lines[0].split(',').length === (role === 'admin' ? 10 : 7), tag + ' 열수 ' + lines[0]); chk(lines.slice(1).every(l => l.includes('검토 대기')), tag + ' 필터 반영'); chk(/^CircuitEye_이력_\d{8}\.csv$/.test(dl.suggestedFilename()), tag + ' 파일명 ' + dl.suggestedFilename());
    // 수식 방지
    await p.evaluate(() => { const r = S.inspections.find(x => x.final === null); r.memo = '=1+1'; });
    const [dl2] = await Promise.all([p.waitForEvent('download'), p.evaluate(() => exportHistoryCsv())]); const fp2 = path.join(OUT, `${B}-${role}-${w}-f.csv`); await dl2.saveAs(fp2); chk(fs.readFileSync(fp2, 'utf8').includes("'=1+1"), tag + ' 수식 방지');
    // 사용자 삭제
    await p.evaluate(() => go('settings')); await p.waitForTimeout(300);
    if (role === 'admin') {
      const u0 = await p.evaluate(() => S.users.map(u => u.name)); const selfDis = await p.evaluate(() => { const i = S.users.findIndex(u => u.name === S.user.name); return document.querySelectorAll('.u-del')[i].disabled; }); chk(selfDis, tag + ' 본인 삭제 비활성');
      const idx = await p.evaluate(() => S.users.findIndex(u => u.name !== S.user.name)); const nm = u0[idx];
      const delBtn = await p.evaluate(i => { const b = document.querySelectorAll('.u-del')[i], r = b.getBoundingClientRect(), c = getComputedStyle(b); return { inView: r.right <= innerWidth, h: r.height, color: c.color }; }, idx); chk(delBtn.inView, tag + ' 삭제 버튼 화면 밖'); if (touch) chk(delBtn.h >= 43, tag + ' 삭제 버튼 높이');
      await p.evaluate(i => document.querySelectorAll('.u-del')[i].click(), idx); await p.waitForTimeout(250);
      const u1 = await p.evaluate(() => ({ names: S.users.map(u => u.name), rows: document.querySelectorAll('.u-del').length, toast: [...document.querySelectorAll('.toast .t-ti')].pop().textContent })); chk(!u1.names.includes(nm) && u1.rows === u0.length - 1 && u1.toast === nm + ' 삭제', tag + ' 삭제 ' + JSON.stringify(u1));
      if (theme === 'light' && (w === 390 || w === 1440)) await p.screenshot({ path: path.join(OUT, `users-${w}.png`) });
      await p.click('.toast .t-btn'); await p.waitForTimeout(250); const u2 = await p.evaluate(() => S.users.map(u => u.name)); chk(JSON.stringify(u2) === JSON.stringify(u0), tag + ' 되돌리기 ' + JSON.stringify(u2));
    } else chk(await p.evaluate(() => document.querySelectorAll('.u-del').length === 0), tag + ' 검사원에게 삭제 버튼 노출');
    chk(errs.length === 0, tag + ' 오류 ' + errs.join('|')); await ctx.close();
  }
  await br.close(); console.log(B, '검사', n, '문제', bad.length); bad.forEach(x => console.log('  ' + x));
})();

