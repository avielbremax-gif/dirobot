// Frame renderer: drives render/index.html in headless Chromium and captures frames.
//   node render/render.js stills 0.6,10.2,33.6            -> build/stills/t_<time>.jpg (QA)
//   node render/render.js frames [--workers 3] [--sub 2] [--scale 1] [--from 0 --to 45]
// --sub N renders N sub-frames inside each 1/60s shutter window (180° shutter at 30fps) for true motion blur.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
// --page render/property.html?p=<id> --tl property/<id>/timeline.json  for property status videos
const TL = JSON.parse(fs.readFileSync(path.join(ROOT, opt('tl', 'timeline.json'))));
const PAGE = opt('page', 'render/index.html');

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff' };
function serve() {
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
      if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { rsp.writeHead(404); return rsp.end(); }
      rsp.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' });
      fs.createReadStream(p).pipe(rsp);
    }).listen(0, () => res(srv));
  });
}

async function openPage(browser, port, scale) {
  const page = await browser.newPage({ viewport: { width: Math.round(1080 * scale), height: Math.round(1920 * scale) }, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.error('PAGE ERROR', e.message));
  page.on('console', m => { if (m.type() === 'error') console.error('CONSOLE', m.text()); });
  await page.goto(`http://localhost:${port}/${PAGE}${args.includes('--vo') ? (PAGE.includes('?') ? '&vo' : '?vo') : ''}`);
  await page.waitForFunction(() => window.READY === true, null, { timeout: 120000 });
  if (scale !== 1) await page.evaluate(s => { document.getElementById('stage').style.transform = `scale(${s})`; }, scale);
  return page;
}

async function shot(page, t, file, scale) {
  await page.evaluate(t => window.seek(t), t);
  await page.screenshot({ path: file, type: 'jpeg', quality: 95, clip: { x: 0, y: 0, width: Math.round(1080 * scale), height: Math.round(1920 * scale) } });
}

(async () => {
  const mode = args[0];
  const srv = await serve();
  const port = srv.address().port;
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const scale = parseFloat(opt('scale', '1'));
  if (mode === 'stills') {
    const out = path.join(ROOT, opt('out', 'build/stills')); fs.mkdirSync(out, { recursive: true });
    const page = await openPage(browser, port, scale);
    for (const t of args[1].split(',').map(Number)) {
      const f = path.join(out, `t_${t.toFixed(2)}.jpg`);
      const t0 = Date.now(); await shot(page, t, f, scale); console.log(f, Date.now() - t0, 'ms');
    }
  } else if (mode === 'frames') {
    const fps = TL.fps, sub = parseInt(opt('sub', '2')), workers = parseInt(opt('workers', '3'));
    const from = parseFloat(opt('from', '0')), to = parseFloat(opt('to', String(TL.duration)));
    const out = path.join(ROOT, opt('out', 'build/frames')); fs.mkdirSync(out, { recursive: true });
    const jobs = [];
    const f0 = Math.round(from * fps), f1 = Math.round(to * fps);
    for (let f = f0; f < f1; f++) for (let s = 0; s < sub; s++) {
      const t = f / fps + (sub > 1 ? (s / sub) * (1 / (2 * fps)) : 0);   // samples inside a 180° shutter
      jobs.push({ t, file: path.join(out, `f_${String(f).padStart(5, '0')}_${s}.jpg`) });
    }
    const todo = jobs.filter(j => !fs.existsSync(j.file));
    console.log(`frames ${f0}-${f1}, ${jobs.length} samples, ${todo.length} to render, ${workers} workers`);
    let next = 0, done = 0; const start = Date.now();
    await Promise.all(Array.from({ length: workers }, async () => {
      const page = await openPage(browser, port, scale);
      while (next < todo.length) {
        const j = todo[next++];
        await shot(page, j.t, j.file, scale);
        if (++done % 100 === 0) {
          const el = (Date.now() - start) / 1000;
          console.log(`${done}/${todo.length}  ${(el / done * 1000).toFixed(0)} ms/sample  ETA ${((todo.length - done) * el / done / 60).toFixed(1)} min`);
        }
      }
    }));
  }
  await browser.close(); srv.close();
})();
