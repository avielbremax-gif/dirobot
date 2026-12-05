// Render Chanukah status series. Usage: node shoot_chanukah.js [scale] [nights e.g. 2 or 1-8] [agents e.g. aviel,yossi]
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const scale = Number(process.argv[2] || 1);
  const [a, b] = (process.argv[3] || '1-8').split('-').map(Number);
  const nights = Array.from({ length: (b || a) - a + 1 }, (_, i) => a + i);
  const agents = (process.argv[4] || 'aviel,yossi').split(',');
  const br = await chromium.launch();
  for (const agent of agents) for (const n of nights) {
    const p = await br.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: scale });
    await p.goto('file://' + path.join(__dirname, 'chanukah.html') + `?night=${n}&agent=${agent}`, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.locator('.s').screenshot({ path: path.join(__dirname, 'build', `Chanukah_night${n}_${agent}.jpg`), type: 'jpeg', quality: 92 });
    await p.close();
  }
  await br.close();
})();
