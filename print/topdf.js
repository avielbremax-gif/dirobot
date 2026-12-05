// Render an HTML print page to an A4 PDF (+ PNG previews of each .page).
// Usage: node print/topdf.js <in.html> <out.pdf>
const { chromium } = require('playwright');
(async () => {
  const [, , inp, out] = process.argv;
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('file://' + require('path').resolve(inp), { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.pdf({ path: out, format: 'A4', printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
  await p.setViewportSize({ width: 794, height: 1123 });
  const pages = await p.$$('.page');
  for (let i = 0; i < pages.length; i++) await pages[i].screenshot({ path: out.slice(0, -4) + '_p' + (i + 1) + '.png' });
  await b.close();
})();
