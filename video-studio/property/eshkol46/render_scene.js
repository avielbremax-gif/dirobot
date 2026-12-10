// Generic frame renderer for a scene page that exposes window.renderAt(t).
// Usage (from video-studio/): NODE_PATH=$(npm root -g) node property/eshkol46/render_scene.js <page.html> <timeline.json> <outName> [scale=0.5] [stills "0,3"]
// Frames -> build/<outName>/f_00000.jpg ; stills -> build/<outName>_still_<t>.jpg
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
(async () => {
  const [page, tlf, name] = process.argv.slice(2, 5);
  const scale = Number(process.argv[5] || 0.5);
  const stills = process.argv[6] ? process.argv[6].split(',').map(Number) : null;
  const tl = JSON.parse(fs.readFileSync(path.join(__dirname, tlf), 'utf8'));
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: scale });
  await p.goto('file://' + path.join(__dirname, page), { waitUntil: 'networkidle' });
  await p.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode().catch(() => {}))); });
  const shot = async (t, file) => { await p.evaluate(t => window.renderAt(t), t); await p.screenshot({ path: file, type: 'jpeg', quality: 90 }); };
  if (stills) { for (const t of stills) await shot(t, path.join(__dirname, 'build', `${name}_still_${t}.jpg`)); }
  else {
    const dir = path.join(__dirname, 'build', name); fs.mkdirSync(dir, { recursive: true });
    const n = Math.round(tl.duration * tl.fps);
    for (let i = 0; i < n; i++) await shot(i / tl.fps, path.join(dir, `f_${String(i).padStart(5, '0')}.jpg`));
  }
  await b.close();
})();
