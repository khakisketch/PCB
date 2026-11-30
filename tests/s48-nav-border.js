// 48절 회귀: 메뉴 너비 손잡이(.nav-split)가 본문을 당겨 왼쪽 메뉴의 1px 테두리선을 덮지 않는지 본다(PC 폭만, 손잡이는 1200px 이상에만 있다).
const pw = require('playwright'); const { pathToFileURL } = require('url');
const F = require('path').join(__dirname, '..', 'demo2.html');
(async () => {
  let bad = 0; const chk = (c, m) => { if (!c) { bad++; console.log('  문제', m); } };
  for (const B of ['edge', 'firefox', 'webkit']) {
    const br = B === 'edge' ? await pw.chromium.launch({ channel: 'msedge' }).catch(e => (console.error('[주의] Edge를 열 수 없어 Playwright Chromium으로 대신 검사합니다:', e.message.split('\n')[0]), pw.chromium.launch())) : await pw[B].launch();
    for (const w of [1280, 1440]) {
      const p = await br.newPage({ viewport: { width: w, height: 900 } });
      await p.goto(pathToFileURL(F).href + '?embed=1&nosplash=1&role=admin#stats'); await p.waitForTimeout(500);
      const r = await p.evaluate(() => { const s = document.querySelector('.side').getBoundingClientRect(), m = document.querySelector('.main').getBoundingClientRect(); return { sideR: s.right, mainL: m.left }; });
      chk(r.mainL >= r.sideR, `${B} ${w} 본문이 메뉴 테두리선을 덮음 ${JSON.stringify(r)}`);
      chk(r.mainL - r.sideR < 1, `${B} ${w} 메뉴와 본문 사이가 벌어짐 ${JSON.stringify(r)}`);
      await p.close();
    }
    await br.close();
  }
  console.log('문제', bad);
})().catch(e => { console.error(e.message); process.exit(1); });
