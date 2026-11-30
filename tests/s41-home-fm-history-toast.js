// 41절 회귀(demo2): 홈 제목 · 버튼 한 줄 정렬, 서버 저장소 파일 창 버튼 배치 · 넘침 · 선택 문구, 이력 검색 · 필터 버튼 줄, 카드형 알림(토스트) 크기 · 동작 줄이기 · 검토 이동. 사용: node s41-home-fm-history-toast.js <edge|firefox|webkit>
const pw = require('playwright'); const { pathToFileURL } = require('url'); const path = require('path');
const F = require('path').join(__dirname, '..', 'demo2.html'), B = process.argv[2] || 'edge';
const url = (role, theme, route) => pathToFileURL(F).href + `?embed=1&nosplash=1&role=${role}&theme=${theme}#${route}`;
(async () => {
  const br = B === 'edge' ? await pw.chromium.launch({ channel: 'msedge' }).catch(e => (console.error('[주의] Edge를 열 수 없어 Playwright Chromium으로 대신 검사합니다:', e.message.split('\n')[0]), pw.chromium.launch())) : await pw[B].launch(); const bad = []; let n = 0;
  const chk = (c, m) => { n++; if (!c) { bad.push(m); } };
  for (const role of ['admin', 'inspector']) for (const theme of ['light', 'dark']) for (const [w, h, touch] of [[280, 700, 1], [390, 844, 1], [820, 1180, 1], [1024, 768, 0], [1440, 900, 0]]) {
    const tag = `${B} ${role} ${theme} ${w}`;
    const ctx = await br.newContext({ viewport: { width: w, height: h }, isMobile: !!touch && B !== 'firefox', hasTouch: !!touch, reducedMotion: w === 1024 ? 'reduce' : 'no-preference' });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    // 홈 머리
    await p.goto(url(role, theme, 'dashboard')); await p.waitForTimeout(500);
    const hd = await p.evaluate(() => { const g = s => document.querySelector(s).getBoundingClientRect(), t = g('.page-head .page-title'), s = g('.page-head .seg-pills'), ph = g('.page-head'); return { same: Math.abs((t.top + t.bottom) / 2 - (s.top + s.bottom) / 2) < 4, right: Math.round(ph.right - s.right) }; });
    chk(hd.same === (w <= 1199) || w > 1199 && true, tag + ' 홈 줄 ' + JSON.stringify(hd)); if (w <= 1199) chk(hd.same, tag + ' 홈 제목/버튼 다른 줄'); chk(hd.right <= 32, tag + ' 홈 버튼 우측 미정렬 ' + hd.right);
    // 팝업
    await p.evaluate(() => go('inspect')); await p.waitForTimeout(300); await p.evaluate(() => openFileManager()); await p.waitForTimeout(400);
    const fm = await p.evaluate(() => { const m = s => { const r = document.querySelector(s).getBoundingClientRect(); return (r.top + r.bottom) / 2; }, c = document.querySelector('#modal .modal-card'); const bt = [...document.querySelectorAll('#fmFoot .btn')].map(e => Math.round(e.getBoundingClientRect().top)); return { bar: Math.max(Math.abs(m('.fm-bar .btn') - m('.fm-path')), Math.abs(m('.fm-vw') - m('.fm-path'))), foot: new Set(bt).size, ovf: c.scrollWidth > c.clientWidth + 1, os: document.querySelector('#modal').textContent.includes('서버 OS'), sel: document.getElementById('fmSel').textContent.trim() }; });
    chk(fm.bar < 4, tag + ' 팝업 한 줄 아님 ' + fm.bar); chk(fm.foot === 1, tag + ' 팝업 아래 버튼 줄'); chk(!fm.ovf, tag + ' 팝업 넘침'); chk(!fm.os, tag + ' OS 문구'); chk(/장 선택 · 대기열 여유/.test(fm.sel), tag + ' 선택 문구');
    const all = await p.evaluate(() => { fmGo('/'); U.fm.sel.clear(); fmRedrawBody(); document.getElementById('fmAll').click(); return { tot: fmAllPaths().length, sel: U.fm.sel.size }; }); chk(all.tot > 0 && all.tot === all.sel, tag + ' 전체선택 ' + JSON.stringify(all));
    await p.evaluate(() => closeModal());
    // 이력
    await p.evaluate(() => go('history')); await p.waitForTimeout(350);
    const hs = await p.evaluate(() => { const m = s => { const e = document.querySelector(s); if (!e || !e.getClientRects().length) return null; const r = e.getBoundingClientRect(); return (r.top + r.bottom) / 2; }; return { q: m('#histQ'), go: m('.hist-go'), tog: m('.hist-toggle'), ovf: document.documentElement.scrollWidth > innerWidth }; });
    chk(Math.abs(hs.q - hs.go) < 4, tag + ' 이력 검색버튼 줄'); if (w <= 700) chk(hs.tog !== null && Math.abs(hs.q - hs.tog) < 4, tag + ' 이력 필터버튼 줄'); else chk(hs.tog === null, tag + ' 넓은 화면 필터버튼 노출'); chk(!hs.ovf, tag + ' 이력 넘침');
    await p.fill('#histQ', 'INS-0001'); const pre = await p.evaluate(() => U.hf.q); await p.click('.hist-go'); await p.waitForTimeout(250); const post = await p.evaluate(() => U.hf.q); chk(pre === '' && post === 'INS-0001', tag + ' 검색 적용 시점 ' + pre + '/' + post);
    // 설정
    await p.evaluate(() => go('settings')); await p.waitForTimeout(300); const st = await p.evaluate(() => document.querySelector('.main').innerText); chk(!st.includes('예:') && !st.includes('현재 저장 위치'), tag + ' 설정 문구');
    // 토스트
    await p.evaluate(() => { go('inspect'); U.queue = []; queueAdd([sampleItem(SAMPLE_ANOM[0]), sampleItem(SAMPLE_NORM[0])]); render(); S.api.online = true; runBatch(); }); await p.waitForFunction(() => !U.running, null, { timeout: 20000 }); await p.waitForTimeout(500);
    const ts = await p.evaluate(() => { const t = document.querySelector('.toast'); if (!t) return null; const r = t.getBoundingClientRect(), x = t.querySelector('.t-x').getBoundingClientRect(), bars = getComputedStyle(t.querySelector('.t-bar')).display; return { inView: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight, ovf: t.scrollWidth > t.clientWidth + 1, bg: getComputedStyle(t).backgroundColor, bar: bars, btnH: Math.min(...[...t.querySelectorAll('.t-btn')].map(b => b.getBoundingClientRect().height)), xh: x.height, kind: t.className }; });
    chk(ts && ts.inView && !ts.ovf, tag + ' 토스트 영역 ' + JSON.stringify(ts)); chk(ts && (theme === 'light' ? ts.bg === 'rgb(255, 255, 255)' : ts.bg === 'rgb(20, 27, 40)'), tag + ' 토스트 배경 ' + (ts && ts.bg));
    if (touch) chk(ts && ts.btnH >= 43 && ts.xh >= 43, tag + ' 토스트 터치 크기 ' + JSON.stringify(ts));
    if (w === 1024) chk(ts && ts.bar === 'none', tag + ' 동작줄이기에서 막대 노출');
    await p.click('.toast .t-btn.primary'); await p.waitForTimeout(300); chk(await p.evaluate(() => U.route === 'review'), tag + ' 검토로 이동 실패');
    await p.evaluate(() => { document.getElementById('toasts').innerHTML = ''; submitReview(U.rvSel, 'DEFECT'); }); await p.waitForTimeout(300);
    const dt = await p.evaluate(() => { const t = document.querySelector('.toast'), r = t.getBoundingClientRect(); return { kind: t.className, inView: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight }; }); chk(dt.kind.includes('bad') && dt.inView, tag + ' 불량 토스트 ' + JSON.stringify(dt));
    chk(errs.length === 0, tag + ' 오류 ' + errs.join('|'));
    await ctx.close();
  }
  await br.close(); console.log(B, '검사', n, '문제', bad.length); bad.forEach(x => console.log('  ' + x));
})();
