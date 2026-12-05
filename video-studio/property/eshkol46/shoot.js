// Render the Eshkol 46 ad in both languages. Usage: node shoot.js [scale] [page.html] [agent]
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const scale = Number(process.argv[2] || 2);
  const page = process.argv[3] || 'ad.html';
  const agent = process.argv[4] || '';
  const tag = page.replace('.html', '') + (agent ? '_' + agent : '');
  const b = await chromium.launch();
  for (const lang of ['en', 'he']) {
    const p = await b.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: scale });
    await p.goto('file://' + path.join(__dirname, page) + '?lang=' + lang + (agent ? '&agent=' + agent : ''), { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.locator('.ad').screenshot({ path: path.join(__dirname, 'build', `Eshkol46_${tag}_${lang}.jpg`), type: 'jpeg', quality: 92 });
    await p.close();
  }
  await b.close();
})();
