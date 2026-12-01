// 49절 회귀(demo2 · demo): 검토 화면 말풍선 선이 선택한 번호 점의 테두리에서 끝나는지(점 속까지 들어가지 않음), 설정 저장소 위치 목록(추가 · 형식 · 중복 · 사용 전환 · 빼기 · 검사원 조회 전용).
const pw = require('playwright'); const { pathToFileURL } = require('url');
const OUT = require('path').join(__dirname, 'out');
(async () => {
  let bad = 0; const chk = (c, m) => { if (!c) { bad++; console.log('  문제', m); } };
  // 파일별 선택 점 테두리 범위(중심에서 px): demo2 흰 속 · 빨간 테두리 11 ~ 14, demo 흰 점 + 흰 바깥선 12 ~ 14.5
  for (const [FN, RIM] of [['demo2', [11, 14]], ['demo', [12, 14.5]]]) for (const B of ['edge', 'firefox', 'webkit']) {
    const F = require('path').join(__dirname, '..', FN + '.html');
    // CE_BASE=https://…/pcb-demo 로 주면 배포된 사이트를 검사한다(사이트에서 demo.html은 index.html)
    const U0 = process.env.CE_BASE ? process.env.CE_BASE.replace(/\/+$/, '') + '/' + (FN === 'demo' ? 'index.html' : FN + '.html') : pathToFileURL(F).href;
    const br = B === 'edge' ? await pw.chromium.launch({ channel: 'msedge' }).catch(e => (console.error('[주의] Edge를 열 수 없어 Playwright Chromium으로 대신 검사합니다:', e.message.split('\n')[0]), pw.chromium.launch())) : await pw[B].launch();
    const errs = [];
    // 1) 말풍선 선: 모서리가 점 중심에서 (24, 18)px → 선이 점 테두리(RIM) 안에서 끝난다
    const p = await (await br.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.goto(U0 + '?embed=1&nosplash=1&role=admin#review'); await p.waitForTimeout(500);
    const res = await p.evaluate(async () => {
      const out = [], ns = S.inspections.filter(r => r.ai === 'ANOMALY').slice(0, 6).map(r => r.n);
      for (const n of ns) {
        if (window.rvSelect) { U.rvFilter = 'all'; rvSelect(n); } else openReview(n); await new Promise(r => setTimeout(r, 60));
        const cnt = document.querySelectorAll('.db-dot').length;
        for (let i = 0; i < cnt; i++) {
          dbDef(i); await new Promise(r => setTimeout(r, 30));
          const c = document.querySelector('.db-call'), d = document.querySelector('.db-dot.sel'); if (!c || !d) continue;
          const a = c.getBoundingClientRect(), b = d.getBoundingClientRect(), fx = c.classList.contains('flip-x'), fy = c.classList.contains('flip-y');
          const cx = fx ? a.left : a.right, cy = fy ? a.top : a.bottom, ox = b.left + b.width / 2, oy = b.top + b.height / 2;
          const af = getComputedStyle(c, '::after'), len = parseFloat(af.width), dist = Math.hypot(ox - cx, oy - cy);
          out.push({ n, i, dx: Math.abs(ox - cx), dy: Math.abs(oy - cy), end: dist - len, fx, fy });
        }
      }
      return out;
    });
    chk(res.length >= 4, `${FN} ${B} 말풍선 표본 부족 ${res.length}`);
    res.forEach(q => chk(Math.abs(q.dx - 24) <= 1.5 && Math.abs(q.dy - 18) <= 1.5 && q.end >= RIM[0] - .5 && q.end <= RIM[1] + .5, `${FN} ${B} #${q.n}-${q.i} 선 끝 ${q.end.toFixed(1)}px (테두리 ${RIM.join('~')}) dx ${q.dx.toFixed(1)} dy ${q.dy.toFixed(1)}`));
    console.log(FN, B, '말풍선', res.length, '개 · 방향', [...new Set(res.map(q => (q.fx ? 'R' : 'L') + (q.fy ? 'D' : 'U')))].join(','), '· 선 끝(중심에서)', [...new Set(res.map(q => q.end.toFixed(1)))].join(','));
    if (B === 'edge') { const d = await p.$('.db-dot.sel'), b = await d.boundingBox(); await p.screenshot({ path: `${OUT}/s49-${FN}-callout.png`, clip: { x: b.x - 160, y: b.y - 80, width: 220, height: 130 } }); }
    // 2) 저장소 위치 목록 (관리자)
    for (const [w, h] of [[1440, 900], [390, 844]]) {
      const q = await (await br.newContext({ viewport: { width: w, height: h } })).newPage(); q.on('pageerror', e => errs.push(e.message));
      await q.goto(U0 + '?embed=1&nosplash=1&role=admin#settings'); await q.waitForTimeout(500); await q.evaluate(() => go('settings')); await q.waitForTimeout(300);
      const tag = `${FN} ${B} ${w}`, rows = () => q.$$eval('.st-row', e => e.length), err = () => q.textContent('#stErr');
      chk(await rows() === 2 && !(await q.$('select[onchange^="setServerOs"]')), tag + ' 처음 목록 2개 · 운영체제 선택 없음');
      await q.click('.st-add'); chk(await q.evaluate(() => document.activeElement.id) === 'stName', tag + ' 추가 칸 이름에 포커스');
      await q.fill('#stNew', 'pcb/lineB'); chk(await q.$eval('.st-field-hint', e => /D:\\… · \\\\서버\\공유/.test(e.textContent)), tag + ' 안내 문구 역슬래시');
      await q.click('.st-form .btn:not(.outline)'); chk(/이름/.test(await err()), tag + ' 이름 없음 거부');
      await q.fill('#stName', '라인 B'); await q.click('.st-form .btn:not(.outline)'); chk(/Linux 경로/.test(await err()), tag + ' 상대 경로 거부');
      await q.fill('#stNew', '/srv/circuiteye/storage/'); await q.click('.st-form .btn:not(.outline)'); chk(/이미 "기본 저장소"/.test(await err()), tag + ' 같은 경로 거부');
      await q.fill('#stName', '기본 저장소'); await q.fill('#stNew', 'D:/pcb//lineB'); await q.click('.st-form .btn:not(.outline)'); chk(/같은 이름/.test(await err()), tag + ' 같은 이름 거부');
      await q.fill('#stName', '라인 B'); await q.press('#stNew', 'Enter'); await q.waitForTimeout(150);
      const add = await q.evaluate(() => ({ n: document.querySelectorAll('.st-row').length, last: document.querySelector('.st-row:last-of-type').textContent, path: S.settings.storages[2] && S.settings.storages[2].path, form: !!document.querySelector('.st-form') }));
      chk(add.n === 3 && add.path === 'D:\\pcb\\lineB' && /Windows/.test(add.last) && !add.form, tag + ' 추가 ' + JSON.stringify(add));
      await q.click('.st-row:nth-child(3) .st-pick'); await q.waitForTimeout(150);
      const use = await q.evaluate(() => ({ os: S.settings.serverOs, p: S.settings.storagePath, on: document.querySelector('.st-row.on b').textContent, x: !!document.querySelector('.st-row.on .icon-btn') }));
      chk(use.os === 'Windows' && use.p === 'D:\\pcb\\lineB' && use.on === '라인 B' && !use.x, tag + ' 사용 전환 ' + JSON.stringify(use));
      await q.click('.st-row:nth-child(1) .icon-btn'); await q.waitForTimeout(150);
      const rm = await q.evaluate(() => ({ n: S.settings.storages.length, on: S.settings.storages[S.settings.storageIdx].name }));
      chk(rm.n === 2 && rm.on === '라인 B', tag + ' 빼기 후 사용 저장소 유지 ' + JSON.stringify(rm));
      const ovf = await q.evaluate(() => document.documentElement.scrollWidth > innerWidth || [...document.querySelectorAll('.st-row, .st-add')].some(e => e.scrollWidth > e.clientWidth + 1));
      chk(!ovf, tag + ' 저장소 목록 넘침');
      if (B === 'edge') { await q.click('.st-add'); const c = await q.$('.st-list'); await c.scrollIntoViewIfNeeded(); await (await q.$('.st-list')).screenshot({ path: `${OUT}/s49-${FN}-storage-${w}.png` }); }
    }
    // 3) 검사원: 조회만
    const v = await (await br.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); v.on('pageerror', e => errs.push(e.message));
    await v.goto(U0 + '?embed=1&nosplash=1&role=inspector#settings'); await v.waitForTimeout(500); await v.evaluate(() => go('settings')); await v.waitForTimeout(300);
    const ro = await v.evaluate(() => ({ add: !!document.querySelector('.st-add'), x: document.querySelectorAll('.st-row .icon-btn').length, dis: [...document.querySelectorAll('.st-pick')].every(b => b.disabled) }));
    chk(!ro.add && !ro.x && ro.dis, `${FN} ${B} 검사원 조회 전용 ` + JSON.stringify(ro));
    chk(!errs.length, `${FN} ${B} 페이지 오류 ` + errs.join(' | '));
    await br.close();
  }
  console.log('문제', bad);
})();
