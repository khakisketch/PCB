// 46절 회귀(demo2): 왼쪽 메뉴 너비 손잡이(넓힘 · 좁힘 · 두 번 클릭 복귀, 좁은 화면엔 없음)와 AI 판단 근거 버튼을 눌러도 위치 · 스크롤이 튀지 않는지.
const pw = require('playwright'); const { pathToFileURL } = require('url');
const F = require('path').join(__dirname, '..', 'demo2.html');
(async () => {
  let bad = 0; const chk = (c, m) => { if (!c) { bad++; console.log('  문제', m); } };
  for (const B of ['edge', 'firefox', 'webkit']) {
    const br = B === 'edge' ? await pw.chromium.launch({ channel: 'msedge' }).catch(e => (console.error('[주의] Edge를 열 수 없어 Playwright Chromium으로 대신 검사합니다:', e.message.split('\n')[0]), pw.chromium.launch())) : await pw[B].launch();
    for (const [w, h] of [[1440, 900], [1280, 800], [820, 1180], [390, 844]]) {
      const ctx = await br.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
      await p.goto(pathToFileURL(F).href + '?embed=1&nosplash=1&role=admin#review'); await p.waitForTimeout(500); await p.evaluate(() => go('review')); await p.waitForTimeout(400);
      const tag = `${B} ${w}`;
      // 메뉴 테두리 끌기
      const hd = await p.$('.nav-split'); const vis = hd && await hd.isVisible();
      if (w >= 1200) {
        chk(vis, tag + ' 손잡이 없음');
        const r = await hd.boundingBox(), side0 = await p.evaluate(() => document.querySelector('.side').offsetWidth);
        await p.mouse.move(r.x + r.width / 2, r.y + 200); await p.mouse.down(); await p.mouse.move(r.x + r.width / 2 + 80, r.y + 200, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(200);
        const side1 = await p.evaluate(() => document.querySelector('.side').offsetWidth);
        await p.mouse.move(r.x + 80 + r.width / 2, r.y + 200); await p.mouse.down(); await p.mouse.move(r.x - 200, r.y + 200, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(200);
        const side2 = await p.evaluate(() => document.querySelector('.side').offsetWidth);
        await p.evaluate(() => go('history')); await p.waitForTimeout(300); const side3 = await p.evaluate(() => document.querySelector('.side').offsetWidth);
        await p.dblclick('.nav-split'); await p.waitForTimeout(200); const side4 = await p.evaluate(() => document.querySelector('.side').offsetWidth);
        const ovf = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
        console.log(tag, '메뉴 너비', side0, '→ 넓힘', side1, '→ 좁힘', side2, '→ 화면 이동 후', side3, '→ 두 번 클릭', side4);
        chk(side1 > side0 + 60 && side2 === 180 && side3 === 180 && side4 === side0 && !ovf, tag + ' 메뉴 너비 조절');
        await p.evaluate(() => { try { localStorage.removeItem('ce-split'); } catch (e) {} splitW = {}; go('review'); }); await p.waitForTimeout(300);
      } else chk(!vis, tag + ' 좁은 화면에 손잡이 노출');
      // 근거 버튼: 위치 유지
      await p.evaluate(() => { const d = document.querySelector('.rv-ev'); if (d) d.open = true; U.evOpen = true; }); await p.waitForTimeout(200);
      const res = [];
      for (const i of [2, 3, 4, 1]) {
        const b0 = await p.evaluate(i => { const b = document.querySelector(`.rv-ev .seg-pills button:nth-child(${i})`); b.scrollIntoView({ block: 'center' }); return Math.round(b.getBoundingClientRect().top); }, i);
        await p.click(`.rv-ev .seg-pills button:nth-child(${i})`); await p.waitForTimeout(300);
        const b1 = await p.evaluate(i => Math.round(document.querySelector(`.rv-ev .seg-pills button:nth-child(${i})`).getBoundingClientRect().top), i);
        res.push(b1 - b0);
      }
      console.log(tag, '근거 버튼 누른 뒤 위치 변화(px)', res.join(','));
      chk(res.every(d => Math.abs(d) <= 2), tag + ' 근거 버튼 위치 변화 ' + res);
      // 다른 건으로 이동하면 사진·정보 칸은 처음부터
      if (w >= 820) { await p.evaluate(() => { const e = document.querySelector('.rv-info') || document.querySelector('.rv-stage'); e.scrollTop = 200; rvStep(1); }); await p.waitForTimeout(300); const t = await p.evaluate(() => { const e = document.querySelector('.rv-info'); const s = document.querySelector('.rv-stage'); return Math.max(e ? e.scrollTop : 0, s ? s.scrollTop : 0); }); chk(t === 0, tag + ' 다음 건 이동 시 스크롤 유지됨 ' + t); }
      chk(errs.length === 0, tag + ' 오류 ' + errs.join('|')); await ctx.close();
    }
    await br.close();
  }
  console.log('문제', bad);
})();
