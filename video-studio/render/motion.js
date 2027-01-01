// ABH pure motion-graphics renderer (black & gold): kinetic type + SVG line-art + light, deterministic per frame.
// URL: motion.html?m=<id>  → loads ../motion/<id>/scene.js  (exports CAPTIONS, SCENE = { build(api), update(t, api), flashes, logo, beam })
const id = new URLSearchParams(location.search).get('m');
const TL = await (await fetch(`../motion/${id}/timeline.json`)).json();
const { CAPTIONS, SCENE } = await import(`../motion/${id}/scene.js`);
const K = TL.timeScale || 1;   // scenes are authored in 'visual time'; real time = visual * K (slows everything uniformly)

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const E = {
  lin: t => t, in: t => t * t * t, out: t => 1 - Math.pow(1 - t, 3), sine: t => 0.5 - 0.5 * Math.cos(Math.PI * t),
  inOut: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  outExpo: t => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  outBack: t => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
};
const seg = (t, a, b, e = E.inOut) => e(clamp((t - a) / (b - a)));
const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const NS = 'http://www.w3.org/2000/svg';
const fg = document.getElementById('fg'), bg = document.getElementById('bg');
function el(tag, attrs = {}, parent = fg) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  parent.appendChild(e); return e;
}
function setA(e, attrs) { for (const k in attrs) e.setAttribute(k, attrs[k]); }
// stroke-draw helper: draw(e, p) reveals a path from 0..1
function prepDraw(e) { const L = e.getTotalLength ? e.getTotalLength() : 1000; e.setAttribute('stroke-dasharray', `${L} ${L}`); e._L = L; return e; }
function draw(e, p) { e.setAttribute('stroke-dashoffset', (e._L * (1 - clamp(p))).toFixed(1)); }
// pen tracer: point on a path at progress p (for a glowing pen dot that 'draws' the technical drawing)
function penAt(e, p) { const q = e.getPointAtLength(e._L * clamp(p)); return [q.x, q.y]; }
const api = { el, setA, prepDraw, draw, penAt, seg, E, clamp, lerp, hash, TL, fg, bg };

// ---------------- background: gold dust + faint technical grid
const dust = [];
for (let i = 0; i < 90; i++) dust.push(el('circle', { r: (0.8 + hash(i) * 2.2).toFixed(2), fill: '#e8cf96' }, bg));
const grid = [];
for (let i = 1; i < 12; i++) grid.push(el('line', { x1: i * 90, y1: 0, x2: i * 90, y2: 1920, stroke: 'rgba(220,190,120,.05)', 'stroke-width': 1 }, bg));
for (let i = 1; i < 21; i++) grid.push(el('line', { x1: 0, y1: i * 90, x2: 1080, y2: i * 90, stroke: 'rgba(220,190,120,.05)', 'stroke-width': 1 }, bg));
function updateBg(t) {
  dust.forEach((d, i) => {
    const x = (hash(i + 7) * 1080 + Math.sin(t * 0.2 + i) * 30);
    const y = ((hash(i + 31) * 1920 - t * (8 + hash(i + 3) * 18)) % 1920 + 1920) % 1920;
    setA(d, { cx: x.toFixed(1), cy: y.toFixed(1), opacity: (0.15 + 0.45 * (0.5 + 0.5 * Math.sin(t * 1.3 + i * 2))).toFixed(2) });
  });
  const gOn = SCENE.grid ? SCENE.grid(t) : 1;
  grid.forEach(g => g.setAttribute('opacity', gOn.toFixed(2)));
  document.getElementById('beam').style.opacity = (SCENE.beam ? SCENE.beam(t) : 0.6).toFixed(3);
  document.getElementById('beam').style.transform = `translateX(${(Math.sin(t * 0.12) * 30).toFixed(1)}px)`;
  document.getElementById('glow').style.opacity = (SCENE.glow ? SCENE.glow(t) : 1).toFixed(3);
}

// ---------------- kinetic typography
const textRoot = document.getElementById('text');
const WORDS = [], LINES = [];
for (const L of CAPTIONS) {
  const div = document.createElement('div'); div.className = 'line' + (L.align === 'right' ? ' right' : '');
  div.style.top = L.y + 'px'; div.style.fontSize = L.size + 'px';
  if (L.right != null) div.style.right = L.right + 'px';
  if (L.left != null) div.style.left = L.left + 'px';
  textRoot.appendChild(div); LINES.push({ div, L });
  for (const w of L.words) {
    const s = document.createElement('span'); s.className = 'w ' + (w.cls || L.cls || 'serif'); s.textContent = w.txt; div.appendChild(s);
    let ul = null;
    if (w.ul) { s.style.position = 'relative'; ul = document.createElement('i'); ul.className = 'ul'; s.appendChild(ul); }
    WORDS.push({ el: s, L, w, ul, gold: s.className.includes('gold') });
  }
}
const GOLD_SHADOW = 'drop-shadow(0 0 16px rgba(235,200,130,.35)) drop-shadow(0 6px 20px rgba(0,0,0,.9))';
const WHITE_SHADOW = 'drop-shadow(0 5px 22px rgba(0,0,0,.95))';
function wordState(t, land, enter, exitT, exitType, dur = 0.3) {
  if (enter === 'none') { if (exitT != null && t > exitT + 0.3) return null; }
  else if (t < land - dur) return null;
  let tx = 0, ty = 0, sx = 1, sy = 1, op = 1, blur = 0, rot = 0, ls = 0, rx = 0;
  if (enter !== 'none' && t < land) {
    const p = E.in(clamp((t - (land - dur)) / dur)), q = 1 - p;
    switch (enter) {
      case 'drop': ty = -240 * q; sy = 1 + 1.1 * q; sx = 1 - 0.28 * q; blur = 12 * q; op = Math.min(1, p * 2); break;
      case 'rise': ty = 190 * q; sy = 1 + 0.9 * q; sx = 1 - 0.22 * q; blur = 10 * q; op = Math.min(1, p * 2); break;
      case 'zoom': sx = sy = 1 + 2.0 * q; blur = 18 * q; op = p; break;
      case 'side': tx = 460 * q; sx = 1 + 1.1 * q; sy = 1 - 0.28 * q; blur = 14 * q; op = Math.min(1, p * 2); break;
      case 'stretch': sx = 0.15 + 0.85 * p; sy = 1 + 1.4 * q; blur = 8 * q; op = Math.min(1, p * 3); break;
      case 'fade': op = p; blur = 8 * q; ty = 24 * q; break;
      case 'slam': sx = sy = 1 + 3.2 * q; rot = -9 * q; blur = 20 * q; op = Math.min(1, p * 1.5); break;
      case 'track': ls = 0.9 * q; op = p; blur = 6 * q; break;
      case 'flip': rx = 88 * q; op = Math.min(1, p * 2); ty = -30 * q; break;
    }
  } else if (enter !== 'none') {
    const d = t - land;
    const big = enter === 'slam' ? 1.8 : 1;
    if (d < 0.08) { const sq = Math.sin(Math.PI * d / 0.08); sy = 1 - 0.18 * big * sq; sx = 1 + 0.1 * big * sq; ty = 5 * sq; }
    else { const e = d - 0.08, sp = Math.exp(-e * 10) * Math.sin(e * 30); sy = 1 + 0.05 * sp; sx = 1 - 0.03 * sp; ty = -6 * sp; }
  }
  if (exitT != null && t > exitT) {
    const p = E.in(clamp((t - exitT) / 0.3));
    switch (exitType) {
      case 'up': ty -= 180 * p; sy *= 1 + 0.5 * p; op *= 1 - p; blur += 12 * p; break;
      case 'left': tx -= 480 * p; sx *= 1 + 0.9 * p; op *= 1 - p; blur += 14 * p; break;
      case 'zoomout': sx *= 1 + 1.5 * p; sy *= 1 + 1.5 * p; op *= 1 - p; blur += 18 * p; break;
      case 'suck': sx *= 1 - 0.9 * p; sy *= 1 - 0.9 * p; op *= 1 - p * p; blur += 8 * p; break;
      case 'fade': op *= 1 - p; blur += 6 * p; break;
    }
  }
  return { tx, ty, sx, sy, op, blur, rot, ls, rx };
}
function updateText(t) {
  for (const W of WORDS) {
    const st = wordState(t, W.w.t, W.w.enter || W.L.enter || 'drop', W.L.out, W.L.outType || 'up', W.w.dur || W.L.dur);
    if (!st || st.op <= 0.001) { W.el.style.opacity = 0; continue; }
    W.el.style.opacity = st.op.toFixed(3);
    W.el.style.transform = `perspective(900px) translate(${st.tx.toFixed(1)}px, ${st.ty.toFixed(1)}px) rotate(${st.rot.toFixed(2)}deg) rotateX(${st.rx.toFixed(1)}deg) scale(${st.sx.toFixed(4)}, ${st.sy.toFixed(4)})`;
    W.el.style.letterSpacing = st.ls > 0.001 ? st.ls.toFixed(3) + 'em' : '';
    if (W.ul) W.ul.style.transform = `scaleX(${seg(t, W.w.t + 0.08, W.w.t + 0.45, E.outExpo).toFixed(3)})`;
    W.el.style.filter = (st.blur > 0.3 ? `blur(${st.blur.toFixed(1)}px) ` : '') + (W.gold ? GOLD_SHADOW : WHITE_SHADOW);
  }
}
function fitLines() {
  for (const { div, L } of LINES) {
    const avail = 1080 - (L.left != null ? L.left : 60) - (L.right != null ? L.right : 60);
    const r = [...div.children].reduce((a, s) => a + s.getBoundingClientRect().width, 0) + (div.children.length - 1) * L.size * 0.24;
    if (r > avail) div.style.fontSize = (L.size * avail / r).toFixed(1) + 'px';
  }
}

// ---------------- logo + flashes
function updateLogo(t) {
  const lg = document.getElementById('logo'), L0 = SCENE.logo;
  if (L0 == null) return;
  lg.style.opacity = seg(t, L0, L0 + 0.3).toFixed(3);
  lg.style.clipPath = `inset(${(100 - 100 * seg(t, L0, L0 + 0.8, E.outExpo)).toFixed(2)}% 0 0 0)`;
  lg.style.transform = `translateX(-50%) scale(${(1.1 - 0.1 * seg(t, L0, L0 + 1.6, E.outExpo)).toFixed(4)})`;
  lg.style.filter = `drop-shadow(0 0 ${(8 + 26 * Math.exp(-Math.max(0, t - L0) / 0.6) * (t >= L0 ? 1 : 0)).toFixed(1)}px rgba(255,215,150,.55))`;
}
function updateFlash(t) {
  let a = 0; for (const h of SCENE.flashes || []) if (t >= h) a += Math.exp(-(t - h) / 0.14);
  document.getElementById('flash').style.opacity = (0.7 * clamp(a)).toFixed(3);
}

SCENE.build(api);
const fgEl = document.getElementById('fg'), txEl = document.getElementById('text');
function seek(rt) {
  const t = rt / K;
  updateBg(t); SCENE.update(t, api); updateText(t); updateLogo(t); updateFlash(t);
  const z = SCENE.zoom ? SCENE.zoom(t) : 1;   // slow push-in per scene
  fgEl.style.transform = txEl.style.transform = `scale(${z.toFixed(4)})`;
}

for (const f of ['800 100px Heebo', '300 100px Heebo', '700 100px Frank', '600 100px Cormorant', '800 100px HeeboLatin'])
  await document.fonts.load(f, 'אבג ABH 0123');
await document.fonts.ready;
await new Promise(r => { const i = document.getElementById('logo'); i.complete ? r() : (i.onload = r); });
fitLines();
window.seek = seek; window.TIMELINE = TL; window.READY = true;
seek(0);
