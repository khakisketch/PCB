// 47절 회귀(demo2): 폭별 상단바 "CircuitEye" 이름과 API 상태 표시(PC · 태블릿 · 폰 · 아주 좁은 폭, 온라인/오프라인), 상단바 넘침.
const pw = require('playwright'); const { pathToFileURL } = require('url'); const path = require('path');
const F = require('path').join(__dirname, '..', 'demo2.html');
(async () => {
  let bad = 0; const chk = (c, m) => { if (!c) { bad++; console.log('  문제', m); } };
  for (const B of ['edge', 'firefox', 'webkit']) {
    const br = B === 'edge' ? await pw.chromium.launch({ channel: 'msedge' }).catch(e => (console.error('[주의] Edge를 열 수 없어 Playwright Chromium으로 대신 검사합니다:', e.message.split('\n')[0]), pw.chromium.launch())) : await pw[B].launch();
    for (const [w, h, touch] of [[280, 700, 1], [390, 844, 1], [820, 1180, 1], [1024, 768, 1], [1440, 900, 0]]) for (const online of [true, false]) {
      const tag = `${B} ${w} ${online ? '온라인' : '오프라인'}`;
      const ctx = await br.newContext({ viewport: { width: w, height: h }, isMobile: !!touch && B !== 'firefox', hasTouch: !!touch }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
      await p.goto(pathToFileURL(F).href + '?embed=1&nosplash=1&role=admin#dashboard'); await p.waitForTimeout(500);
      await p.evaluate(o => { S.api.online = o; render(); }, online); await p.waitForTimeout(200);
      const r = await p.evaluate(() => { const v = s => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0 && getComputedStyle(e).display !== 'none'; }; const tb = document.querySelector('.topbar'); return { brand: v('.brand-t'), api: v('.api-st'), apiTxt: v('.api-st') ? document.querySelector('.api-st').innerText.replace(/\s+/g, ' ') : '', ovf: tb.scrollWidth > tb.clientWidth + 1 || document.documentElement.scrollWidth > innerWidth }; });
      if (w >= 1200) chk(r.brand && r.api, tag + ' PC 그대로 ' + JSON.stringify(r));
      else if (w > 520) chk(r.brand && r.api === !online, tag + ' 태블릿 ' + JSON.stringify(r));
      else if (w > 340) chk(online ? (r.brand && !r.api) : (!r.brand && r.api), tag + ' 폰 ' + JSON.stringify(r));
      else chk(!r.brand && r.api === !online, tag + ' 아주 좁은 폭 ' + JSON.stringify(r));
      chk(!r.ovf, tag + ' 상단바 넘침');
      if (B === 'edge' && online && (w === 390 || w === 820)) await p.screenshot({ path: path.join(__dirname, 'out', 'nf', `brand-${w}.png`), clip: { x: 0, y: 0, width: w, height: 70 } });
      chk(errs.length === 0, tag + ' 오류'); await ctx.close();
    }
    await br.close();
  }
  console.log('문제', bad);
})();
