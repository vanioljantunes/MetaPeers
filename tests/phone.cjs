// Phone check (iPhone 13): no page scrolls sideways, the menu button opens the side bar.
// Run: NODE_PATH=C:/Users/vanio/claudeOS/node_modules node tests/phone.cjs [screenshotDir]
const { chromium, devices } = require('playwright'); const assert = require('assert'); const serve = require('./serve.cjs');
const OUT = process.argv[2] || require('os').tmpdir();
(async () => {
  const srv = await serve(), b = await chromium.launch(), p = await (await b.newContext({ ...devices['iPhone 13'] })).newPage(); let fails = 0;
  for (const f of ['index', 'projects', 'project', 'new', 'people', 'forum', 'sprints', 'me', 'my-projects', 'invites', 'notifications', 'feedback', 'rules']) {
    await p.goto(srv.base + f + '.html'); await p.waitForTimeout(300);
    const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    await p.screenshot({ path: OUT + '/phone-' + f + '.png', fullPage: true });
    console.log((wide <= 1 ? 'ok   ' : 'FAIL ') + f + (wide > 1 ? ' · scrolls sideways by ' + wide + 'px' : '')); if (wide > 1) fails++;
  }
  await p.goto(srv.base + 'projects.html'); await p.tap('.mp-topbar-btn');
  assert.strictEqual(await p.locator('.mp-shell').getAttribute('data-nav-open'), 'true', 'menu button opens the side bar');
  assert.ok(await p.locator('.mp-nav a[href="sprints.html"]').isVisible(), 'Sprints visible in the opened menu');
  await b.close(); srv.close(); assert.strictEqual(fails, 0, fails + ' page(s) scroll sideways'); console.log('metapeers phone: all pages pass');
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
