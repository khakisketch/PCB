// 42절 회귀(demo2): 알림 배지 수, 알림 창 항목 순서 · 개수 · "외 N건", 읽음 · 검토 버튼 평소/hover 모양 · 터치 높이, 읽음 처리와 검토 화면 이동. 사용: node s42-queue-notif.js <edge|firefox|webkit>
const pw = require('playwright'); const { pathToFileURL } = require('url'); const path = require('path');
const F = require('path').join(__dirname, '..', 'demo2.html'), B = process.argv[2] || 'edge', OUT = path.join(__dirname, 'out', 'nf'); require('fs').mkdirSync(OUT, { recursive: true });
(async () => {
  const br = B === 'edge' ? await pw.chromium.launch({ channel: 'msedge' }).catch(e => (console.error('[주의] Edge를 열 수 없어 Playwright Chromium으로 대신 검사합니다:', e.message.split('\n')[0]), pw.chromium.launch())) : await pw[B].launch(); const bad = []; let n = 0; const chk = (c, m) => { n++; if (!c) bad.push(m); };
  for (const role of ['admin', 'inspector']) for (const theme of ['light', 'dark']) for (const [w, h, touch] of [[390, 844, 1], [820, 1180, 1], [1440, 900, 0]]) {
    const tag = `${B} ${role} ${theme} ${w}`;
    const ctx = await br.newContext({ viewport: { width: w, height: h }, isMobile: !!touch && B !== 'firefox', hasTouch: !!touch }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(pathToFileURL(F).href + `?embed=1&nosplash=1&role=${role}&theme=${theme}#dashboard`); await p.waitForTimeout(500);
    await p.evaluate(() => { S.settings.statsRemind = '매일'; S.statsSeenAt = 0; render(); });
    const pend = await p.evaluate(() => S.inspections.filter(x => x.final === null).length);
    const badge0 = await p.evaluate(() => +document.querySelector('.bcnt').textContent); chk(badge0 === pend + 1, tag + ' 초기 배지 ' + badge0 + '/' + pend);
    await p.click('.top-btn[onclick="openNotif()"]'); await p.waitForTimeout(300);
    const o = await p.evaluate(() => { const hs = [...document.querySelectorAll('#notif .nf-t')].map(e => e.textContent.trim()); const li = document.querySelectorAll('#notif .nf-list li').length; const mo = document.querySelector('#notif .nf-more'); const r = document.getElementById('notif').getBoundingClientRect(); return { hs, li, more: mo && mo.textContent.trim(), inView: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight + 1 }; });
    chk(o.hs[0].startsWith('통계 분석') && o.hs[1].startsWith('검토 대기'), tag + ' 순서 ' + o.hs); chk(o.li === 1 + Math.min(5, pend), tag + ' 항목 수 ' + o.li); chk(pend <= 5 || (o.more || '').includes('외 ' + (pend - 5) + '건'), tag + ' 외 N건 ' + o.more);
    // 스타일: 평소 테두리/배경 없음, hover 때 배경
    const sty = await p.evaluate(() => { const g = s => { const e = document.querySelector(s), c = getComputedStyle(e); return { bg: c.backgroundColor, bw: c.borderTopWidth }; }; return { read: g('#notif .nf-read'), go: g('#notif .nf-go'), more: document.querySelector('#notif .nf-more') ? g('#notif .nf-more') : null }; });
    chk(sty.read.bg === 'rgba(0, 0, 0, 0)' && sty.read.bw === '0px', tag + ' 읽음 평소 ' + JSON.stringify(sty.read)); chk(sty.go.bg === 'rgba(0, 0, 0, 0)' && sty.go.bw === '0px', tag + ' 검토 평소 ' + JSON.stringify(sty.go));
    if (!touch) { await p.hover('#notif .nf-read'); await p.waitForTimeout(250); const hv = await p.evaluate(() => getComputedStyle(document.querySelector('#notif .nf-read')).backgroundColor); chk(hv !== 'rgba(0, 0, 0, 0)', tag + ' 읽음 hover 배경 ' + hv); await p.hover('#notif .nf-go'); await p.waitForTimeout(250); const hv2 = await p.evaluate(() => getComputedStyle(document.querySelector('#notif .nf-go')).backgroundColor); chk(hv2 !== 'rgba(0, 0, 0, 0)', tag + ' 검토화면 hover 배경 ' + hv2); }
    if (touch) chk(await p.evaluate(() => document.querySelector('#notif .nf-read').getBoundingClientRect().height >= 43 && document.querySelector('#notif .nf-go').getBoundingClientRect().height >= 43), tag + ' 터치 높이');
    if (theme === 'light' && role === 'admin') await p.screenshot({ path: path.join(OUT, `open-${w}.png`) });
    // 펼치기
    if (pend > 5) { await p.click('#notif .nf-more'); await p.waitForTimeout(250); const ex = await p.evaluate(() => ({ li: document.querySelectorAll('#notif .nf-list li').length, more: document.querySelector('#notif .nf-more').textContent.trim(), open: !!document.getElementById('notif') })); chk(ex.open && ex.li === 1 + pend && ex.more === '접기', tag + ' 펼침 ' + JSON.stringify(ex)); if (theme === 'light' && role === 'admin') await p.screenshot({ path: path.join(OUT, `expanded-${w}.png`) }); }
    // 읽음: 통계, 검토 한 건
    await p.click('#notif .nf-list li:first-child .nf-read'); await p.waitForTimeout(250);
    const r1 = await p.evaluate(() => ({ hs: [...document.querySelectorAll('#notif .nf-t')].map(e => e.textContent.trim()), badge: +document.querySelector('.bcnt').textContent, open: !!document.getElementById('notif'), exp: document.querySelector('#notif .nf-more') && document.querySelector('#notif .nf-more').textContent.trim() }));
    chk(r1.open && !r1.hs.some(x => x.startsWith('통계')) && r1.badge === pend, tag + ' 통계 읽음 ' + JSON.stringify(r1));
    const firstId = await p.evaluate(() => document.querySelector('#notif .nf-list li .nf-id').textContent); await p.click('#notif .nf-list li:first-child .nf-read'); await p.waitForTimeout(250);
    const r2 = await p.evaluate(() => ({ ids: [...document.querySelectorAll('#notif .nf-list li .nf-id')].map(e => e.textContent), badge: +document.querySelector('.bcnt').textContent, pendReal: S.inspections.filter(x => x.final === null).length }));
    chk(!r2.ids.includes(firstId) && r2.badge === pend - 1 && r2.pendReal === pend, tag + ' 검토 읽음 ' + JSON.stringify(r2).slice(0, 160));
    // 전부 읽음 → 빈 상태, 배지 사라짐
    for (let i = 0; i < 40; i++) { const has = await p.$('#notif .nf-read'); if (!has) break; await p.click('#notif .nf-read'); await p.waitForTimeout(60); }
    const r3 = await p.evaluate(() => ({ empty: document.querySelector('#notif .nf-empty') && document.querySelector('#notif .nf-empty').textContent, badge: !!document.querySelector('.bcnt'), pendReal: S.inspections.filter(x => x.final === null).length }));
    chk(r3.empty && !r3.badge && r3.pendReal === pend, tag + ' 전부 읽음 ' + JSON.stringify(r3));
    // 검토 화면으로
    await p.click('#notif .nf-go'); await p.waitForTimeout(300); chk(await p.evaluate(() => U.route === 'review' && !document.getElementById('notif')), tag + ' 검토 화면으로');
    chk(errs.length === 0, tag + ' 오류 ' + errs.join('|')); await ctx.close();
  }
  await br.close(); console.log(B, '검사', n, '문제', bad.length); bad.forEach(x => console.log('  ' + x));
})();
