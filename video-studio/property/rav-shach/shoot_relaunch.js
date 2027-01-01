// Render the Rav Shach relaunch flyer (A4 PNG + PDF) and status (1080x1920).
// Usage: node shoot_relaunch.js ["יום שלישי"] ["20:00–21:00"]
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const day = process.argv[2] || '', time = process.argv[3] || '';
  const qs = (day ? '&day=' + encodeURIComponent(day) : '') + (time ? '&time=' + encodeURIComponent(time) : '');
  const url = m => 'file://' + path.join(__dirname, 'relaunch.html') + '?mode=' + m + qs;
  const out = f => path.join(__dirname, 'build', f);
  const b = await chromium.launch();
  let p = await b.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 });
  await p.goto(url('flyer'), { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  await p.locator('.card').screenshot({ path: out('RavShach_relaunch_flyer.png') });
  await p.pdf({ path: out('RavShach_relaunch_flyer.pdf'), format: 'A4', printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
  await p.close();
  p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto(url('status'), { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  await p.locator('.card').screenshot({ path: out('RavShach_relaunch_status.jpg'), type: 'jpeg', quality: 92 });
  await b.close();
})();
