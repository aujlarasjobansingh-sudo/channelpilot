const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 });
  for (const n of process.argv.slice(2)) {
    await p.goto('file://' + __dirname + '/' + n + '.html'); await p.waitForTimeout(400);
    await p.locator('#t').screenshot({ path: __dirname + '/' + n + '.png' });
  }
  await b.close();
})();
