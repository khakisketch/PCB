// 47절 회귀(demo2): 알림 창 "모두 읽기" 버튼 모양 · 터치 높이, 누른 뒤 배지 · 항목이 비고 실제 검토 대기 수는 그대로인지, 항목 클릭 시 검토 화면 이동.
const pw = require('playwright'); const { pathToFileURL } = require('url'); const path = require('path');
const F = require('path').join(__dirname, '..', 'demo2.html');
(async () => {
  let bad = 0; const chk = (c, m) => { if (!c) { bad++; console.log('  문제', m); } };
  for (const B of ['edge', 'firefox', 'webkit']) {
    const br = B === 'edge' ? await pw.chromium.launch({ channel: 'msedge' }).catch(e => (console.error('[주의] Edge를 열 수 없어 Playwright Chromium으로 대신 검사합니다:', e.message.split('\n')[0]), pw.chromium.launch())) : await pw[B].launch();
    for (const theme of ['light', 'dark']) for (const [w, h, touch] of [[390, 844, 1], [1440, 900, 0]]) {
      const tag = `${B} ${theme} ${w}`;
      const ctx = await br.newContext({ viewport: { width: w, height: h }, isMobile: !!touch && B !== 'firefox', hasTouch: !!touch }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
      await p.goto(pathToFileURL(F).href + `?embed=1&nosplash=1&role=admin&theme=${theme}#dashboard`); await p.waitForTimeout(500);
      await p.evaluate(() => { S.settings.statsRemind = '매일'; S.statsSeenAt = 0; S.inspections.filter(x => x.final !== null).slice(0, 8).forEach(x => x.final = null); render(); });
      const pend = await p.evaluate(() => S.inspections.filter(x => x.final === null).length);
      await p.click('.top-btn[onclick="openNotif()"]'); await p.waitForTimeout(300);
      const g = await p.evaluate(() => { const a = document.querySelector('#notif .nf-all'), go = document.querySelector('#notif .nf-go'); if (!a) return null; const ra = a.getBoundingClientRect(), rg = go.getBoundingClientRect(), c = getComputedStyle(a); return { txt: a.textContent, same: Math.abs((ra.top + ra.bottom) / 2 - (rg.top + rg.bottom) / 2) < 2, left: ra.right <= rg.left, bg: c.backgroundColor, bw: c.borderTopWidth, h: ra.height }; });
      chk(g && g.txt === '모두 읽기' && g.same && g.left && g.bg === 'rgba(0, 0, 0, 0)' && g.bw === '0px', tag + ' 버튼 배치/스타일 ' + JSON.stringify(g)); if (touch) chk(g && g.h >= 43, tag + ' 터치 높이');
      if (!touch) { await p.hover('#notif .nf-all'); await p.waitForTimeout(250); chk(await p.evaluate(() => getComputedStyle(document.querySelector('#notif .nf-all')).backgroundColor !== 'rgba(0, 0, 0, 0)'), tag + ' hover 배경 없음'); }
      if (w === 390 && theme === 'light' && B === 'edge') await p.screenshot({ path: path.join(__dirname, 'out', 'nf', 'readall-390.png') });
      await p.click('#notif .nf-all'); await p.waitForTimeout(300);
      const r = await p.evaluate(() => ({ open: !!document.getElementById('notif'), items: document.querySelectorAll('#notif .nf-list li').length, all: !!document.querySelector('#notif .nf-all'), badge: !!document.querySelector('.bcnt'), empty: !!document.querySelector('#notif .nf-empty'), pendReal: S.inspections.filter(x => x.final === null).length, toast: [...document.querySelectorAll('.toast .t-ti')].pop().textContent, focus: document.activeElement.className }));
      chk(r.open && r.items === 0 && !r.all && !r.badge && r.empty && r.pendReal === pend && r.toast === `알림 ${pend + 1}건을 읽음 처리했습니다`, tag + ' 모두 읽기 ' + JSON.stringify(r));
      await p.click('#notif .nf-go'); await p.waitForTimeout(300); chk(await p.evaluate(() => U.route === 'review'), tag + ' 검토 화면으로');
      chk(errs.length === 0, tag + ' 오류 ' + errs.join('|')); await ctx.close();
    }
    await br.close();
  }
  console.log('문제', bad);
})();
