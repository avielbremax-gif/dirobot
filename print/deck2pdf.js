// Export the exclusivity Slides deck (project folder) to a 16:9 PDF, one slide per page.
// Usage: node print/deck2pdf.js <deck/project dir> <logo.png> <out.pdf>
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
(async () => {
  const [, , dir, logo, out] = process.argv;
  const deck = JSON.parse(fs.readFileSync(path.join(dir, 'deck.json'), 'utf8'));
  const css = fs.readFileSync(path.join(dir, 'deck.css'), 'utf8');
  const logoUri = 'data:image/png;base64,' + fs.readFileSync(logo).toString('base64');
  const fonts = Object.values(deck.faces).map(f => `<link rel="stylesheet" href="${f.href}">`).join('');
  const slides = deck.order.map(id => fs.readFileSync(path.join(dir, 'slides', id + '.html'), 'utf8')
    .replace(/\/_blob\/[0-9a-f]{32}/g, logoUri)
    .replace(/<aside>[\s\S]*?<\/aside>/g, '')).join('\n');
  const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8">${fonts}
<style>${css}
@page { size: 1920px 1080px; margin: 0; }
html, body { margin: 0; }
section { width: 1920px; height: 1080px; box-sizing: border-box; overflow: hidden; page-break-after: always; break-after: page; position: relative; }
.in { animation: none !important; opacity: 1 !important; transform: none !important; }
</style></head><body>${slides}</body></html>`;
  const tmp = out.replace(/\.pdf$/, '.tmp.html');
  fs.writeFileSync(tmp, html);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto('file://' + path.resolve(tmp), { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.pdf({ path: out, width: '1920px', height: '1080px', printBackground: true });
  const secs = await p.$$('section');
  await secs[0].screenshot({ path: out.replace(/\.pdf$/, '_p1.png') });
  await b.close();
  fs.unlinkSync(tmp);
})();
