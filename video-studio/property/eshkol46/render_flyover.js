// Render the Eshkol flyover status frames.
// Usage (from video-studio/): NODE_PATH=$(npm root -g) node property/eshkol46/render_flyover.js [scale=0.5] [agent=aviel|yossi] [times e.g. "0,3,6" for stills only]
// Frames -> build/flyover_<agent>/f_00000.jpg (30 fps, 15 s). Stills -> build/flyover_still_<t>.jpg
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
(async () => {
  const scale = Number(process.argv[2] || 0.5);
  const agent = process.argv[3] || 'aviel';
  const stills = process.argv[4] ? process.argv[4].split(',').map(Number) : null;
  const tl = JSON.parse(fs.readFileSync(path.join(__dirname, 'flyover_timeline.json'), 'utf8'));
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: scale });
  await p.goto('file://' + path.join(__dirname, 'flyover.html') + '?agent=' + agent, { waitUntil: 'networkidle' });
  await p.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode().catch(() => {}))); });
  const shot = async (t, file) => { await p.evaluate(t => window.renderAt(t), t); await p.screenshot({ path: file, type: 'jpeg', quality: 90 }); };
  if (stills) {
    for (const t of stills) await shot(t, path.join(__dirname, 'build', `flyover_still_${t}.jpg`));
  } else {
    const dir = path.join(__dirname, 'build', 'flyover_' + agent);
    fs.mkdirSync(dir, { recursive: true });
    const n = Math.round(tl.duration * tl.fps);
    for (let i = 0; i < n; i++) await shot(i / tl.fps, path.join(dir, `f_${String(i).padStart(5, '0')}.jpg`));
  }
  await b.close();
})();
