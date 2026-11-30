// 여러 해상도에서 누르는 요소가 잘리거나(가려진 조상 밖으로 나감) 화면 밖으로 나가는지 훑는다. 사용: node clip-audit.js <demo|demo2>
const pw = require('playwright'); const { pathToFileURL } = require('url');
const f = (process.argv[2] || 'demo2') + '.html', ROOT = require('path').join(__dirname, '..') + require('path').sep;
const SIZES = [[2560, 1300], [1920, 1080], [1600, 900], [1536, 864], [1440, 900], [1366, 768], [1280, 800], [1280, 720], [1200, 700], [1100, 800], [1024, 768], [901, 800], [820, 1180], [768, 1024], [700, 900], [430, 932], [390, 844], [360, 740], [320, 640]];
const ROUTES = ['dashboard', 'inspect', 'review', 'history', 'stats', 'data', 'models', 'settings'];
const scan = () => { const out = [];
  document.querySelectorAll('button, a[href], input, select, textarea, [role=button], [role=tab], .btn').forEach(e => {
    if (!e.offsetParent || e.closest('[aria-hidden=true], .sr')) return; const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return;
    const name = (e.getAttribute('aria-label') || e.textContent.trim() || e.className || e.tagName).replace(/\s+/g, ' ').slice(0, 16);
    if (r.right > innerWidth + 1 || r.left < -1) { let p = e.parentElement, scroll = false; while (p) { const s = getComputedStyle(p); if (/auto|scroll/.test(s.overflowX) && p.scrollWidth > p.clientWidth) { scroll = true; break; } p = p.parentElement; } if (!scroll) out.push(`화면 밖 "${name}" ${Math.round(Math.max(r.right - innerWidth, -r.left))}px`); return; }
    let p = e.parentElement; while (p && p !== document.body) { const s = getComputedStyle(p), q = p.getBoundingClientRect();
      if (/hidden|clip/.test(s.overflowX) && (r.right > q.right + 1.5 || r.left < q.left - 1.5)) { out.push(`가로 잘림 "${name}" ${Math.round(Math.max(r.right - q.right, q.left - r.left))}px (${p.className.split(' ')[0] || p.tagName})`); break; }
      if (/hidden|clip/.test(s.overflowY) && !/auto|scroll/.test(s.overflowY) && (r.bottom > q.bottom + 1.5 || r.top < q.top - 1.5) && q.height > 0) { out.push(`세로 잘림 "${name}" ${Math.round(Math.max(r.bottom - q.bottom, q.top - r.top))}px (${p.className.split(' ')[0] || p.tagName})`); break; }
      if (/auto|scroll/.test(s.overflowX) || /auto|scroll/.test(s.overflowY)) break; p = p.parentElement; } });
  if (document.documentElement.scrollWidth > innerWidth + 1) out.push('문서 가로 넘침 ' + (document.documentElement.scrollWidth - innerWidth) + 'px'); return out; };
(async () => {
  const b = await pw.chromium.launch({ channel: 'msedge' }).catch(e => (console.error('[주의] Edge를 열 수 없어 Playwright Chromium으로 대신 검사합니다:', e.message.split('\n')[0]), pw.chromium.launch())); const found = {}; let n = 0;
  for (const role of ['admin', 'inspector']) for (const [w, h] of SIZES) { const page = await b.newPage({ viewport: { width: w, height: h } });
    await page.goto(pathToFileURL(ROOT + f).href + `?embed=1&nosplash=1&role=${role}#dashboard`); await page.waitForTimeout(400);
    for (const rt of ROUTES) { await page.evaluate(r => go(r), rt); await page.waitForTimeout(220); n++;
      (await page.evaluate(scan)).forEach(x => { const k = `${rt}: ${x}`; (found[k] = found[k] || []).push(`${role[0]}${w}x${h}`); }); }
    await page.close(); }
  await b.close(); const keys = Object.keys(found);
  console.log(`${f}: ${n}화면(8화면 × ${SIZES.length}크기 × 2계정) · 문제 ${keys.length}종`); keys.forEach(k => console.log(`  ${k}  ← ${found[k].slice(0, 6).join(' ')}${found[k].length > 6 ? ` 외 ${found[k].length - 6}` : ''}`));
})().catch(e => { console.error(e.message); process.exit(1); });
