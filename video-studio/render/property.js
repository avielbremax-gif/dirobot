// Property status-video renderer (photos + clips, beat cuts, Ken Burns, frosted caption band, kinetic type).
// URL: property.html?p=<property-id>  → loads ../property/<id>/spec.js
const id = new URLSearchParams(location.search).get('p');
const { SPEC } = await import(`../property/${id}/spec.js`);
const TL = await (await fetch(SPEC.timeline)).json();

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const E = {
  in: t => t * t * t, out: t => 1 - Math.pow(1 - t, 3), sine: t => 0.5 - 0.5 * Math.cos(Math.PI * t),
  outExpo: t => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  outBack: t => { const c1 = 1.4, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
};
const seg = (t, a, b, e = E.sine) => e(clamp((t - a) / (b - a)));
function impact(t, hits, decay = 0.15) { let a = 0; for (const h of hits) if (t >= h) a += Math.exp(-(t - h) / decay); return a; }

// ---------------- media (preload every image so seeks are instant and deterministic)
const cache = new Map();
async function load(src) {
  if (cache.has(src)) return cache.get(src);
  const im = new Image(); im.src = src; await im.decode(); cache.set(src, im); return im;
}
const clipSrc = (s, i) => `${s.clip}${String(i + 1).padStart(4, '0')}.jpg`;
for (const s of SPEC.shots) {
  if (s.photo) await load(s.photo);
  if (s.clip) for (let i = 0; i < s.n; i++) await load(clipSrc(s, i));
}
await load('tex/logo.png');

const layerImg = document.querySelector('#A img');
function showShot(t) {
  const s = SPEC.shots.find(x => t >= x.t && t < x.end) || SPEC.shots[SPEC.shots.length - 1];
  const local = t - s.t, dur = s.end - s.t;
  if (s.black) { layerImg.style.opacity = 0; return s; }
  layerImg.style.opacity = 1;
  let src, sc = 1, x = 50, y = 50;
  if (s.photo) {
    src = s.photo;
    const p = seg(t, s.t, s.end, E.sine);
    sc = lerp(s.from[0], s.to[0], p); x = lerp(s.from[1], s.to[1], p); y = lerp(s.from[2], s.to[2], p);
  } else {
    const i = Math.min(s.n - 1, Math.floor(local * TL.fps + 1e-6));
    src = clipSrc(s, i); sc = 1.04 + 0.04 * (local / dur);
  }
  if (layerImg.getAttribute('src') !== src) layerImg.src = cache.get(src).src;
  // punch-in on every cut (energy), settles in 0.35s
  const punch = 1 + 0.07 * (1 - seg(t, s.t, s.t + 0.35, E.outExpo));
  const k = sc * punch;
  layerImg.style.objectPosition = `${x}% ${y}%`;
  layerImg.style.transform = `translate(-50%, -50%) scale(${k.toFixed(4)})`;
  // darken for price card
  const dim = s.dimFrom != null ? lerp(1, s.dim, seg(t, s.dimFrom, s.dimFrom + 0.3)) : 1;
  layerImg.style.filter = `brightness(${dim.toFixed(3)}) contrast(1.06) saturate(1.05)`;
  return s;
}

// ---------------- kinetic typography (same engine/feel as the approved promo)
const textRoot = document.getElementById('text');
const WORDS = [], LINES = [];
for (const L of SPEC.captions) {
  const div = document.createElement('div'); div.className = 'line';
  div.style.top = L.y + 'px'; div.style.fontSize = L.size + 'px';
  textRoot.appendChild(div); LINES.push({ div, L });
  for (const w of L.words) {
    const s = document.createElement('span'); s.className = 'w ' + (w.cls || L.cls || 'serif'); s.textContent = w.txt; div.appendChild(s);
    WORDS.push({ el: s, L, w, gold: s.className.includes('gold') });
  }
}
const GOLD_SHADOW = 'drop-shadow(0 0 14px rgba(230,200,140,.35)) drop-shadow(0 6px 20px rgba(0,0,0,.9))';
const WHITE_SHADOW = 'drop-shadow(0 5px 20px rgba(0,0,0,.9))';
function wordState(t, land, enter, exitT, exitType, dur = 0.24) {
  if (t < land - dur) return null;
  let tx = 0, ty = 0, sx = 1, sy = 1, op = 1, blur = 0;
  if (t < land) {
    const p = E.in(clamp((t - (land - dur)) / dur)), q = 1 - p;
    switch (enter) {
      case 'drop': ty = -260 * q; sy = 1 + 1.2 * q; sx = 1 - 0.3 * q; blur = 12 * q; op = Math.min(1, p * 2); break;
      case 'rise': ty = 200 * q; sy = 1 + 1.0 * q; sx = 1 - 0.25 * q; blur = 10 * q; op = Math.min(1, p * 2); break;
      case 'zoom': sx = sy = 1 + 2.2 * q; blur = 18 * q; op = p; break;
      case 'side': tx = 480 * q; sx = 1 + 1.2 * q; sy = 1 - 0.3 * q; blur = 14 * q; op = Math.min(1, p * 2); break;
      case 'stretch': sx = 0.15 + 0.85 * p; sy = 1 + 1.5 * q; blur = 8 * q; op = Math.min(1, p * 3); break;
    }
  } else {
    const d = t - land;
    if (d < 0.08) { const sq = Math.sin(Math.PI * d / 0.08); sy = 1 - 0.2 * sq; sx = 1 + 0.12 * sq; ty = 5 * sq; }
    else { const e = d - 0.08, sp = Math.exp(-e * 10) * Math.sin(e * 32); sy = 1 + 0.06 * sp; sx = 1 - 0.035 * sp; ty = -7 * sp; }
  }
  if (exitT != null && t > exitT) {
    const p = E.in(clamp((t - exitT) / 0.14));
    switch (exitType) {
      case 'up': ty -= 200 * p; sy *= 1 + 0.6 * p; op *= 1 - p; blur += 12 * p; break;
      case 'left': tx -= 520 * p; sx *= 1 + 1.0 * p; op *= 1 - p; blur += 14 * p; break;
      case 'zoomout': sx *= 1 + 1.6 * p; sy *= 1 + 1.6 * p; op *= 1 - p; blur += 18 * p; break;
      case 'suck': sx *= 1 - 0.9 * p; sy *= 1 - 0.9 * p; op *= 1 - p * p; blur += 8 * p; break;
    }
  }
  return { tx, ty, sx, sy, op, blur };
}
function updateText(t) {
  for (const W of WORDS) {
    const st = wordState(t, W.w.t, W.w.enter || W.L.enter || 'drop', W.L.out, W.L.outType || 'up', W.w.dur || W.L.dur);
    if (!st || st.op <= 0.001) { W.el.style.opacity = 0; continue; }
    W.el.style.opacity = st.op.toFixed(3);
    W.el.style.transform = `translate(${st.tx.toFixed(1)}px, ${st.ty.toFixed(1)}px) scale(${st.sx.toFixed(4)}, ${st.sy.toFixed(4)})`;
    W.el.style.filter = (st.blur > 0.3 ? `blur(${st.blur.toFixed(1)}px) ` : '') + (W.gold ? GOLD_SHADOW : WHITE_SHADOW);
  }
}
function fitLines() {
  for (const { div, L } of LINES) {
    const r = [...div.children].reduce((a, s) => a + s.getBoundingClientRect().width, 0) + (div.children.length - 1) * L.size * 0.24;
    if (r > 960) div.style.fontSize = (L.size * 960 / r).toFixed(1) + 'px';
  }
}

// ---------------- overlays
const band = document.getElementById('band');
band.style.top = (SPEC.band.y - SPEC.band.h / 2) + 'px'; band.style.height = SPEC.band.h + 'px';
async function seek(t) {
  showShot(t);
  if (layerImg.style.opacity !== '0') await layerImg.decode().catch(() => {});
  const on = SPEC.bandOn.some(([a, b]) => t >= a && t < b);
  band.style.opacity = on ? 1 : 0;
  updateText(t);
  const hits = [...TL.hook_hits, ...TL.drop_hits, TL.outro_hit];
  document.getElementById('flash').style.opacity = (0.75 * clamp(impact(t, SPEC.flashes, 0.12))).toFixed(3);
  const leak = document.getElementById('leak');
  leak.style.opacity = (0.25 + 0.35 * clamp(impact(t, hits, 0.25))).toFixed(3);
  leak.style.transform = `translate(${(Math.sin(t * 0.8) * 40).toFixed(1)}px, ${(Math.cos(t * 0.6) * 30).toFixed(1)}px)`;
  const lg = document.getElementById('logo'), L0 = SPEC.logo;
  lg.style.opacity = seg(t, L0, L0 + 0.3).toFixed(3);
  lg.style.clipPath = `inset(${(100 - 100 * seg(t, L0, L0 + 0.7, E.outExpo)).toFixed(2)}% 0 0 0)`;
  lg.style.transform = `translateX(-50%) scale(${(1.1 - 0.1 * seg(t, L0, L0 + 1.5, E.outExpo)).toFixed(4)})`;
  lg.style.filter = `drop-shadow(0 0 ${(6 + 24 * Math.exp(-Math.max(0, t - L0) / 0.5) * (t >= L0 ? 1 : 0)).toFixed(1)}px rgba(255,215,150,.55))`;
}

for (const f of ['800 100px Heebo', '300 100px Heebo', '700 100px Frank', '600 100px Cormorant', '800 100px HeeboLatin'])
  await document.fonts.load(f, 'אבג ABH 0123');
await document.fonts.ready;
fitLines();
window.seek = seek;
window.TIMELINE = TL;
window.READY = true;
seek(0);
