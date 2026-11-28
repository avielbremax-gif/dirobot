// ABH promo — deterministic frame renderer.
// window.seek(t) puts every element (3D devices, kinetic type, SVG, flashes) into its exact state at time t.
// All timings come from ../timeline.json (shared with the music generator), so every landing hits the beat.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CAPTIONS } from './captions.js';

const TL = await (await fetch('../timeline.json')).json();
const B = TL.beat;
const W = 1080, H = 1920;

// ------------------------------------------------------------------ utils
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const E = {
  lin: t => t,
  in: t => t * t * t,
  out: t => 1 - Math.pow(1 - t, 3),
  inOut: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  outExpo: t => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  inExpo: t => (t <= 0 ? 0 : Math.pow(2, 10 * t - 10)),
  inOutExpo: t => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2),
  outBack: t => { const c1 = 1.4, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
};
const seg = (t, t0, t1, e = E.inOut) => e(clamp((t - t0) / (t1 - t0)));
// keyframe track: [[time, value(number|array), easeName?], ...]
function track(keys) {
  return t => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 0; i < keys.length - 1; i++) {
      const [ta, va] = keys[i], [tb, vb, e] = keys[i + 1];
      if (t <= tb) {
        const p = E[e || 'inOut'](clamp((t - ta) / (tb - ta)));
        return Array.isArray(va) ? va.map((v, j) => lerp(v, vb[j], p)) : lerp(va, vb, p);
      }
    }
    return keys[keys.length - 1][1];
  };
}
// deterministic smooth noise
function hash(n) { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); }
function noise1(x) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u) * 2 - 1; }

// impact envelope: sum of decaying hits
const HITS = [
  ...TL.hook_hits.map(t => [t, 1.0]),
  ...TL.match_cuts.map(t => [t, 0.55]),
  ...TL.drop_hits.map((t, i) => [t, i === 0 ? 1.4 : 1.1]),
  [TL.outro_hit, 1.0],
];
function impact(t, decay = 0.22) {
  let a = 0;
  for (const [h, s] of HITS) if (t >= h) a += s * Math.exp(-(t - h) / decay);
  return a;
}

// ------------------------------------------------------------------ three setup
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.setClearColor(0x000000, 0);

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.45;

const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 100);

const key = new THREE.SpotLight(0xffd29a, 60, 40, 0.5, 0.6, 1.5);
key.position.set(4, 6, 7);
scene.add(key, key.target);
const rimL = new THREE.PointLight(0xffb45a, 30, 20, 1.6); rimL.position.set(-4, 2, -3); scene.add(rimL);
const rimR = new THREE.PointLight(0xffc878, 30, 20, 1.6); rimR.position.set(4, -1, -3); scene.add(rimR);
scene.add(new THREE.AmbientLight(0x30261a, 0.6));

// ------------------------------------------------------------------ textures
const loader = new THREE.TextureLoader();
const maxAniso = renderer.capabilities.getMaxAnisotropy();
async function tex(name) {
  const t = await loader.loadAsync('tex/' + name);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = maxAniso;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  return t;
}
const T = {};
const names = ['phone_home', 'phone_props', 'pub_empty', 'pub0', 'pub1', 'pub2', 'pub3', 'pub4', 'pub5', 'pub6',
  'laptop_home', 'adgen', 'tablet_props', 'flyer_rent', 'flyer_site'];
await Promise.all(names.map(async n => { T[n] = await tex(n + '.jpg'); }));

// soft sprite for particles / glows
function radialTexture(inner = 'rgba(255,230,170,1)', outer = 'rgba(255,180,80,0)') {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, inner); gr.addColorStop(0.25, 'rgba(255,210,140,.55)'); gr.addColorStop(1, outer);
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const SPRITE = radialTexture();
function glareTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 256, 512);
  gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.42, 'rgba(255,255,255,0)');
  gr.addColorStop(0.5, 'rgba(255,245,225,.55)'); gr.addColorStop(0.58, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
  return new THREE.CanvasTexture(c);
}
const GLARE = glareTexture();

// ------------------------------------------------------------------ device factory
function roundedRect(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
function planeRR(w, h, r, mat) {
  const geo = new THREE.ShapeGeometry(roundedRect(w, h, r), 16);
  const p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + w / 2) / w, (p.getY(i) + h / 2) / h);
  return new THREE.Mesh(geo, mat);
}
const bodyMat = new THREE.MeshPhysicalMaterial({ color: 0x2b2621, metalness: 1, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.15 });
const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x050505, metalness: 0, roughness: 0.06, clearcoat: 1 });
const darkMat = new THREE.MeshStandardMaterial({ color: 0x060505, metalness: 0.2, roughness: 0.8 });
const baseMat = new THREE.MeshPhysicalMaterial({ color: 0x1a1714, metalness: 0.9, roughness: 0.5, clearcoat: 0.4, clearcoatRoughness: 0.4 });

// a screen whose texture can scroll; aspect = screen h/w
class Screen {
  constructor(w, h, r, texture) {
    this.w = w; this.h = h;
    this.mat = new THREE.MeshBasicMaterial({ map: null, toneMapped: false, transparent: true });
    this.mesh = planeRR(w, h, r, this.mat);
    this.set(texture);
  }
  set(texture) {
    if (this.tex === texture) return;
    this.tex = texture;
    const t = texture.clone(); t.needsUpdate = true;   // own repeat/offset per screen
    const img = texture.image;
    const viewFrac = Math.min(1, (this.h / this.w) * img.width / img.height);
    t.repeat.set(1, viewFrac); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    this.mat.map = t; this.mat.needsUpdate = true; this.viewFrac = viewFrac;
    this.scroll(0);
  }
  scroll(s) { // s: 0 top .. 1 bottom
    this.mat.map.offset.y = (1 - this.viewFrac) * (1 - clamp(s));
  }
}
function addGlare(group, w, h, z) {
  const m = new THREE.MeshBasicMaterial({ map: GLARE, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.35 });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.z = z; group.add(p); return m;
}
function shadowBlob(w, h, y) {
  const m = new THREE.MeshBasicMaterial({ map: SPRITE, transparent: true, depthWrite: false, opacity: 0.25, color: 0xffb860, blending: THREE.AdditiveBlending });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.rotation.x = -Math.PI / 2; p.position.y = y; return p;
}

function makePhone() {
  const g = new THREE.Group();
  const w = 1.25, h = 2.62, d = 0.11;
  g.add(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 6, 0.17), bodyMat));
  const glass = planeRR(w - 0.04, h - 0.04, 0.15, glassMat); glass.position.z = d / 2 + 0.001; g.add(glass);
  const scr = new Screen(w - 0.1, h - 0.1, 0.13, T.phone_home); scr.mesh.position.z = d / 2 + 0.003; g.add(scr.mesh);
  const island = planeRR(0.26, 0.062, 0.031, new THREE.MeshBasicMaterial({ color: 0x000000 }));
  island.position.set(0, h / 2 - 0.095, d / 2 + 0.005); g.add(island);
  const glare = addGlare(g, w, h, d / 2 + 0.006);
  return { group: g, screen: scr, glare, size: [w, h] };
}
function makeTablet() {
  const g = new THREE.Group();
  const w = 1.86, h = 2.62, d = 0.075;
  g.add(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 6, 0.12), bodyMat));
  const glass = planeRR(w - 0.03, h - 0.03, 0.11, glassMat); glass.position.z = d / 2 + 0.001; g.add(glass);
  const scr = new Screen(w - 0.12, h - 0.12, 0.07, T.tablet_props); scr.mesh.position.z = d / 2 + 0.003; g.add(scr.mesh);
  const glare = addGlare(g, w, h, d / 2 + 0.006);
  return { group: g, screen: scr, glare, size: [w, h] };
}
function makeLaptop() {
  const g = new THREE.Group();               // origin = hinge
  const w = 2.9, lh = 1.86, ld = 0.05, depth = 1.95;
  const lid = new THREE.Group(); g.add(lid);
  const lidBody = new THREE.Mesh(new RoundedBoxGeometry(w, lh, ld, 4, 0.04), bodyMat); lidBody.position.y = lh / 2; lid.add(lidBody);
  const glass = planeRR(w - 0.02, lh - 0.02, 0.04, glassMat); glass.position.set(0, lh / 2, ld / 2 + 0.001); lid.add(glass);
  const scr = new Screen(2.74, 1.712, 0.012, T.pub_empty); scr.mesh.position.set(0, lh / 2 + 0.03, ld / 2 + 0.003); lid.add(scr.mesh);
  const glare = addGlare(lid, w, lh, ld / 2 + 0.006); lid.children[lid.children.length - 1].position.y = lh / 2;
  lid.rotation.x = -0.22;
  const base = new THREE.Mesh(new RoundedBoxGeometry(w, 0.07, depth, 4, 0.03), baseMat); base.position.set(0, -0.035, depth / 2); g.add(base);
  const kb = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.35, depth * 0.42), darkMat); kb.rotation.x = -Math.PI / 2; kb.position.set(0, 0.001, depth * 0.3); g.add(kb);
  const pad = new THREE.Mesh(new THREE.PlaneGeometry(0.95, depth * 0.3), new THREE.MeshStandardMaterial({ color: 0x0e0c0a, metalness: 0.6, roughness: 0.45 }));
  pad.rotation.x = -Math.PI / 2; pad.position.set(0, 0.001, depth * 0.74); g.add(pad);
  return { group: g, lid, screen: scr, glare, size: [w, lh] };
}
function makeFlyer(texture) {
  const g = new THREE.Group();
  const s = 1.45, ar = texture.image.height / texture.image.width;
  const back = planeRR(s + 0.04, s * ar + 0.04, 0.03, new THREE.MeshStandardMaterial({ color: 0xc8963e, metalness: 1, roughness: 0.25, emissive: 0x3a2508 }));
  g.add(back);
  const front = planeRR(s, s * ar, 0.02, new THREE.MeshBasicMaterial({ map: texture, toneMapped: false, transparent: true }));
  front.position.z = 0.004; g.add(front);
  return { group: g, mats: [back.material, front.material] };
}

const phone = makePhone(), tablet = makeTablet(), laptop = makeLaptop();
const flyerA = makeFlyer(T.flyer_site), flyerB = makeFlyer(T.flyer_rent);
for (const d of [phone, tablet, laptop, flyerA, flyerB]) scene.add(d.group);

// gold dust particles (deterministic drift)
const N = 700;
const pBase = new Float32Array(N * 3), pVel = new Float32Array(N * 3), pPos = new Float32Array(N * 3);
for (let i = 0; i < N; i++) {
  pBase[i * 3] = (hash(i + 1) - 0.5) * 9; pBase[i * 3 + 1] = (hash(i + 101) - 0.5) * 12; pBase[i * 3 + 2] = (hash(i + 201) - 0.5) * 10 - 1;
  pVel[i * 3] = (hash(i + 301) - 0.5) * 0.06; pVel[i * 3 + 1] = 0.04 + hash(i + 401) * 0.08; pVel[i * 3 + 2] = (hash(i + 501) - 0.5) * 0.04;
}
const pGeo = new THREE.BufferGeometry(); pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
const pMat = new THREE.PointsMaterial({ map: SPRITE, size: 0.06, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffc977, opacity: 0.8, sizeAttenuation: true });
const dust = new THREE.Points(pGeo, pMat); scene.add(dust);
// big foreground bokeh
const NB = 14, bPos = new Float32Array(NB * 3);
const bGeo = new THREE.BufferGeometry(); bGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3));
const bMat = new THREE.PointsMaterial({ map: SPRITE, size: 0.9, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffb555, opacity: 0.12 });
const bokeh = new THREE.Points(bGeo, bMat); scene.add(bokeh);

// light streak (sweeps on big hits)
const streakMat = new THREE.MeshBasicMaterial({ map: SPRITE, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, color: 0xffd08a, opacity: 0 });
const streak = new THREE.Mesh(new THREE.PlaneGeometry(14, 0.35), streakMat); scene.add(streak);

// ------------------------------------------------------------------ choreography (world units; camera looks at origin from z=10)
const DY = -0.78;      // device row sits in the lower part of the frame, below the type
const OFF = 5;         // off-screen x
const mc1 = TL.match_cuts[0], mc2 = TL.match_cuts[1], drop = TL.drop, outro = TL.outro_hit;

// pos [x,y,z], rot [x,y,z], scale
const phoneTrack = {
  pos: track([[0, [0, DY, 0]], [mc1, [0, DY, 0]], [14.1, [0.18, DY - 0.05, 0.35], 'inOut'], [14.55, [-OFF, DY, 0.2], 'in'], [28.39, [-OFF, DY, 0.2]],
    [28.4, [OFF, DY, 0.2]], [28.85, [0.05, DY, 0.4], 'outExpo'], [31.2, [0, DY + 0.05, 0.1]], [33.3, [0, DY, -1.2], 'in'],
    [drop, [0.78, DY - 0.42, 1.25], 'outExpo'], [outro - 0.6, [0.76, DY - 0.38, 1.45]], [outro + 0.4, [0.76, DY - 4.5, 1.45], 'in']]),
  rot: track([[0, [0, 0, 0]], [mc1, [0, 0, 0]], [14.1, [0.06, -0.5, 0.02], 'inOut'], [14.55, [0, -1.3, 0], 'in'],
    [28.4, [0, 1.3, 0]], [28.85, [0.04, 0.32, 0], 'outExpo'], [31.2, [0.05, -0.2, 0]], [33.3, [0.1, -0.6, 0], 'in'],
    [drop, [0.05, -0.42, 0.04], 'outExpo'], [outro - 0.6, [0.03, -0.25, 0.02]]]),
  scale: track([[0, 1.12], [33.3, 1.12], [drop, 0.62, 'outExpo']]),
  vis: t => (t >= mc1 - 0.001 && t < 14.6) || (t > 28.35 && t < outro + 0.5),
};
const laptopTrack = {
  pos: track([[0, [OFF, -1.5, 0]], [14.15, [OFF, -1.5, 0]], [14.6, [0, -1.48, 0], 'outExpo'], [19.2, [0.05, -1.45, 0.4]],
    [20.0, [0, -1.2, 1.7], 'inOut'], [23.5, [0, -1.18, 2.0]], [24.0, [0, -1.2, 9.5], 'in'],
    [33.3, [0, -1.1, -3]], [drop, [0, -1.0, -1.0], 'outExpo'], [outro - 0.6, [0, -0.98, -0.85]], [outro + 0.4, [0, -5.5, -1.2], 'in']]),
  rot: track([[0, [0.12, 1.0, 0]], [14.15, [0.12, 1.0, 0]], [14.6, [0.1, 0.3, 0], 'outExpo'], [19.2, [0.12, 0.14, 0]],
    [20.0, [0.04, 0, 0], 'inOut'], [23.5, [0.03, 0, 0]], [33.3, [0.3, 0, 0]], [drop, [0.18, 0, 0], 'outExpo']]),
  scale: track([[0, 0.8], [33.3, 0.8], [drop, 0.8, 'outExpo']]),
  vis: t => (t > 14.1 && t < 24.0) || (t > 33.25 && t < outro + 0.5),
};
const tabletTrack = {
  pos: track([[0, [0, DY - 4.5, 0]], [23.75, [0, DY - 4.5, 0.2]], [24.15, [0, DY, 0.2], 'outExpo'], [28.4, [-0.1, DY, 0.45]], [28.85, [-OFF, DY, 0.3], 'in'],
    [33.3, [-OFF, DY, -1]], [drop, [-0.8, DY - 0.38, 0.6], 'outExpo'], [outro - 0.6, [-0.78, DY - 0.36, 0.75]], [outro + 0.4, [-0.78, DY - 4.5, 0.75], 'in']]),
  rot: track([[0, [-0.4, 0.3, 0]], [23.75, [-0.4, 0.3, 0]], [24.15, [-0.06, 0.32, 0], 'outExpo'], [28.4, [-0.04, 0.05, 0]], [28.85, [0, -1.2, 0], 'in'],
    [33.3, [0, 1.2, 0]], [drop, [0.04, 0.42, -0.04], 'outExpo'], [outro - 0.6, [0.03, 0.28, -0.02]]]),
  scale: track([[0, 1.18], [28.9, 1.18], [33.3, 0.66], [drop, 0.66]]),
  vis: t => (t > 23.7 && t < 28.9) || (t > 33.25 && t < outro + 0.5),
};
// flyers pop out of the laptop screen (ad generator), on beats
const FA = 20.4, FB = 21.0;
const flyerATrack = {
  pos: track([[0, [0, -0.5, 3.0]], [FA, [0, -0.5, 3.0]], [FA + 0.45, [-0.5, -0.05, 4.2], 'outExpo'], [22.2, [-0.55, 0.0, 4.4]], [22.6, [-OFF, 0.2, 4.6], 'in']]),
  rot: track([[0, [0, 0, 0]], [FA, [0, 0, 0]], [FA + 0.45, [0.05, 0.55, 0.08], 'outExpo'], [22.2, [0.02, 0.6, 0.06]], [22.6, [0, 1.4, 0], 'in']]),
  scale: track([[0, 0.25], [FA, 0.25], [FA + 0.45, 0.6, 'outExpo']]),
  vis: t => t >= FA && t < 22.6,
};
const flyerBTrack = {
  pos: track([[0, [0, -0.5, 3.0]], [FB, [0, -0.5, 3.0]], [FB + 0.45, [0.52, -0.62, 4.3], 'outExpo'], [22.0, [0.5, -0.64, 4.5]],
    [22.6, [0, -0.78, 4.9], 'outExpo'], [23.6, [0, -0.78, 5.05]], [24.0, [0, -6, 5.35], 'in']]),
  rot: track([[0, [0, 0, 0]], [FB, [0, 0, 0]], [FB + 0.45, [-0.05, -0.55, -0.06], 'outExpo'], [22.0, [-0.04, -0.5, -0.05]], [22.6, [0, 0, 0], 'outExpo'], [24.0, [0.5, 0, 0], 'in']]),
  scale: track([[0, 0.25], [FB, 0.25], [FB + 0.45, 0.6, 'outExpo'], [22.6, 0.74, 'outExpo']]),
  vis: t => t >= FB && t < 24.0,
};

// screen content timing (textures swap and scroll on beats)
function stepScroll(t, t0, step, n, amount) { // n eased steps of `amount`, one per `step` seconds starting at t0
  let s = 0;
  for (let k = 0; k < n; k++) s += amount * seg(t, t0 + k * step - 0.35, t0 + k * step, E.inOutExpo);
  return s;
}
function updateScreens(t) {
  // phone
  if (t < 20) { phone.screen.set(T.phone_home); phone.screen.scroll(stepScroll(t, 11.4, 1.2, 3, 0.055)); }
  else { phone.screen.set(T.phone_props); phone.screen.scroll(stepScroll(t, 30.0, 0.6, 5, 0.05)); }
  if (t > drop - 0.5) { phone.screen.set(T.phone_props); phone.screen.scroll(0.18 + 0.12 * seg(t, drop, outro, E.inOut)); }
  // laptop: publish form fills one field per beat, then ad generator
  if (t < 19.6) {
    const fills = ['pub0', 'pub1', 'pub2', 'pub3', 'pub4', 'pub5', 'pub6'];
    const k = Math.floor((t - 15.0) / B);
    laptop.screen.set(k < 0 ? T.pub_empty : T[fills[Math.min(k, fills.length - 1)]]);
    laptop.screen.scroll(0);
  } else if (t < 25) { laptop.screen.set(T.adgen); laptop.screen.scroll(stepScroll(t, 20.4, 1.2, 2, 0.2)); }
  else { laptop.screen.set(T.laptop_home); laptop.screen.scroll(0); }
  // tablet
  tablet.screen.scroll(stepScroll(t, 26.4, 1.2, 2, 0.28));
}

function applyTrack(dev, tr, t) {
  dev.group.visible = tr.vis(t);
  if (!dev.group.visible) return;
  dev.group.position.set(...tr.pos(t));
  dev.group.rotation.set(...tr.rot(t));
  dev.group.scale.setScalar(tr.scale(t));
}

// camera: slow continuous drift + punch-ins on hits + shake
function updateCamera(t) {
  const driftX = Math.sin(t * 0.21) * 0.18, driftY = Math.sin(t * 0.17 + 1) * 0.1;
  let z = 10 - 0.6 * seg(t, mc1, 14.4) + 0.6 * seg(t, 14.4, 15.0);
  z -= 0.9 * seg(t, 31.2, 33.3, E.in);            // build: creep in
  z += 0.9 * seg(t, 33.3, drop, E.outExpo);
  z -= 0.5 * seg(t, drop, outro, E.inOut);        // hero slow push
  const orbit = 0.25 * Math.sin((t - drop) * 0.35) * seg(t, drop, drop + 1.2);
  const amp = 0.05 * impact(t, 0.18) + 0.012 * seg(t, 31.2, 33.4, E.in) * (t < drop ? 1 : 0);
  const sx = noise1(t * 38) * amp, sy = noise1(t * 41 + 9) * amp;
  camera.position.set(driftX + sx + Math.sin(orbit) * z * 0.15, driftY + sy, z);
  camera.fov = 30 - 2.2 * Math.exp(-Math.max(0, t - drop) / 0.35) * (t >= drop ? 1 : 0);
  camera.updateProjectionMatrix();
  camera.lookAt(driftX * 0.4, -0.15, 0);
  camera.rotation.z += noise1(t * 30 + 3) * amp * 0.25;
  camera.updateMatrixWorld();
}

function updateFX(t) {
  // particles drift upward, swell on hits
  for (let i = 0; i < N; i++) {
    let y = pBase[i * 3 + 1] + pVel[i * 3 + 1] * t * 6;
    y = ((y + 6) % 12 + 12) % 12 - 6;
    pPos[i * 3] = pBase[i * 3] + pVel[i * 3] * t * 6 + Math.sin(t * 0.7 + i) * 0.05;
    pPos[i * 3 + 1] = y;
    pPos[i * 3 + 2] = pBase[i * 3 + 2] + pVel[i * 3 + 2] * t * 6;
  }
  pGeo.attributes.position.needsUpdate = true;
  pMat.opacity = 0.35 + 0.35 * seg(t, mc1, 11) + 0.5 * clamp(impact(t, 0.4)) - 0.2 * seg(t, 4.8, 9.0) * (t < mc1 ? 1 : 0);
  pMat.size = 0.05 + 0.03 * clamp(impact(t, 0.3));
  for (let i = 0; i < NB; i++) {
    bPos[i * 3] = Math.sin(i * 2.4 + t * 0.12) * 2.2; bPos[i * 3 + 1] = ((hash(i + 900) * 9 + t * 0.15) % 9) - 4.5; bPos[i * 3 + 2] = 5 + hash(i + 950) * 2;
  }
  bGeo.attributes.position.needsUpdate = true;
  bMat.opacity = 0.1 * seg(t, 1, 3) + 0.08 * seg(t, drop, drop + 1);
  // light streak sweeps across devices on match cuts / drop / outro
  const sweeps = [mc1, 14.4, mc2, drop, TL.drop_hits[1], TL.drop_hits[2], outro];
  let so = 0, sxp = -8;
  for (const s of sweeps) if (t >= s - 0.05 && t < s + 0.6) { const p = (t - s + 0.05) / 0.65; so = Math.sin(Math.PI * p) * 0.9; sxp = lerp(-7, 7, p); }
  streakMat.opacity = so; streak.position.set(sxp, DY + 0.4, 2.5); streak.rotation.z = -0.35;
  // lights pulse with hits
  const k = impact(t, 0.35);
  key.intensity = 55 + 60 * clamp(k, 0, 1.5);
  rimL.intensity = rimR.intensity = 25 + 50 * clamp(k, 0, 1.5) + 25 * seg(t, drop, drop + 0.5);
  key.position.set(4 + Math.sin(t * 0.3) * 2, 6, 7);
  // glare moves with device rotation
  for (const d of [phone, tablet, laptop]) d.glare.map && (d.glare.opacity = 0.18 + 0.25 * Math.abs(Math.sin(d.group.rotation.y * 2 + t * 0.2)));
  GLARE.offset.x = Math.sin(t * 0.4) * 0.3;
  // flash overlay + background warmth
  const flash = Math.min(1, 0.55 * clamp(impact(t, 0.12), 0, 2)) * (t < 0.55 ? 0 : 1);
  document.getElementById('flash').style.opacity = flash.toFixed(3);
  const bg = document.getElementById('bg');
  const warm = 0.35 + 0.65 * seg(t, mc1 - 0.3, mc1 + 0.6) - 0.6 * seg(t, 32.8, 33.5, E.in) * (t < drop ? 1 : 0) + 0.3 * seg(t, drop, drop + 0.3);
  bg.style.opacity = clamp(warm).toFixed(3);
}

// project a local point of an object to stage pixels
const _v = new THREE.Vector3();
function project(obj, x, y, z = 0) {
  _v.set(x, y, z); obj.localToWorld(_v); _v.project(camera);
  return [(_v.x + 1) / 2 * W, (1 - _v.y) / 2 * H];
}

// ------------------------------------------------------------------ SVG graphics (gold line → phone match cut, stopwatch, seal → stamp)
const svgNS = 'http://www.w3.org/2000/svg';
const root = document.getElementById('svgRoot');
function el(tag, attrs) { const e = document.createElementNS(svgNS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); root.appendChild(e); return e; }
const goldRect = el('rect', { fill: 'none', stroke: 'url(#g)', 'stroke-width': 5 });
const watchRing = el('circle', { fill: 'none', stroke: 'url(#g)', 'stroke-width': 7, 'stroke-linecap': 'round' });
const watchTrack = el('circle', { fill: 'none', stroke: 'rgba(230,180,90,.18)', 'stroke-width': 7 });
const ticks = []; for (let i = 0; i < 30; i++) ticks.push(el('line', { stroke: 'url(#g)', 'stroke-width': 3, 'stroke-linecap': 'round' }));
const seal = el('circle', { fill: 'none', stroke: 'url(#g)', 'stroke-width': 6 });
const seal2 = el('circle', { fill: 'none', stroke: 'url(#g)', 'stroke-width': 2 });
const check = el('path', { fill: 'none', stroke: 'url(#g)', 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
const stampTxt = el('text', { fill: '#f3cf86', 'font-family': 'Heebo', 'font-weight': 800, 'text-anchor': 'middle', direction: 'rtl' });
stampTxt.textContent = 'מאושר';

let MC1_RECT = null; // phone screen rect at the match-cut instant (computed once)
function phoneScreenRect() {
  const s = phone.screen;
  const a = project(s.mesh, -s.w / 2, s.h / 2), b = project(s.mesh, s.w / 2, -s.h / 2);
  return { x: a[0], y: a[1], w: b[0] - a[0], h: b[1] - a[1] };
}

function updateSVG(t) {
  // 1) gold line: draws on first hit, holds under the hook, then becomes a rectangle → phone screen (match cut 1)
  const lineW = 760 * seg(t, 0.0, 0.6, E.outExpo) * (1 - 0.35 * seg(t, 4.8, 8.4));
  let r = { x: 540 - lineW / 2, y: 1080, w: lineW, h: 0, rx: 0 };
  if (t > 8.85 && MC1_RECT) {
    const mid = { x: 110, y: 760, w: 860, h: 520, rx: 26 };
    const p1 = seg(t, 8.85, 9.25, E.inOutExpo), p2 = seg(t, 9.25, mc1, E.inOutExpo);
    const tgt = { ...MC1_RECT, rx: 46 };
    const a = p2 > 0 ? mid : r, b = p2 > 0 ? tgt : mid, p = p2 > 0 ? p2 : p1;
    r = { x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p), w: lerp(a.w, b.w, p), h: lerp(a.h, b.h, p), rx: lerp(a.rx, b.rx, p) };
  }
  const rectOpacity = t < mc1 ? 1 : 1 - seg(t, mc1, mc1 + 0.35);
  goldRect.setAttribute('x', r.x); goldRect.setAttribute('y', r.y); goldRect.setAttribute('width', Math.max(0, r.w));
  goldRect.setAttribute('height', Math.max(0.01, r.h)); goldRect.setAttribute('rx', r.rx);
  goldRect.setAttribute('opacity', (lineW > 1 || t > 8.85 ? rectOpacity : 0).toFixed(3));

  // 2) stopwatch around "30"
  const wOn = seg(t, 17.85, 18.0, E.outExpo) * (1 - seg(t, 18.95, 19.15, E.in));
  const cx = 540, cy = 700, R = 205 * (0.6 + 0.4 * seg(t, 17.8, 18.05, E.outBack));
  const prog = seg(t, 18.0, 18.95, E.lin);
  const circ = 2 * Math.PI * R;
  for (const c of [watchRing, watchTrack]) { c.setAttribute('cx', cx); c.setAttribute('cy', cy); c.setAttribute('r', R); }
  watchRing.setAttribute('stroke-dasharray', `${circ * prog} ${circ}`);
  watchRing.setAttribute('transform', `rotate(-90 ${cx} ${cy})`);
  watchRing.setAttribute('opacity', wOn); watchTrack.setAttribute('opacity', wOn);
  ticks.forEach((l, i) => {
    const a = i / 30 * Math.PI * 2 - Math.PI / 2, r0 = R + 18, r1 = R + (i % 5 === 0 ? 40 : 28);
    l.setAttribute('x1', cx + Math.cos(a) * r0); l.setAttribute('y1', cy + Math.sin(a) * r0);
    l.setAttribute('x2', cx + Math.cos(a) * r1); l.setAttribute('y2', cy + Math.sin(a) * r1);
    l.setAttribute('opacity', wOn * (i / 30 <= prog ? 1 : 0.25));
  });

  // 3) seal: draws around the hero flyer, then (match cut 2) shrinks onto a property card on the tablet and becomes the stamp
  const sealDraw = seg(t, 23.0, 23.45, E.outExpo);
  let sx = 540, sy = 1230, sr = 330;
  if (t > 23.6) {
    const tgt = project(tablet.screen.mesh, 0.3, 0.2, 0.01);
    const p = seg(t, 23.6, 24.15, E.inOutExpo);
    sx = lerp(540, tgt[0], p); sy = lerp(1230, tgt[1], p); sr = lerp(330, 95, p);
    if (t > 24.15) { sx = tgt[0]; sy = tgt[1]; sr = 95; }
  }
  // stamp lands on the beat at 25.2 with a squash
  const land = TL.drop_hits && 25.2;
  const stamp = seg(t, land - 0.25, land, E.in);
  const squash = t > land ? 1 + 0.25 * Math.exp(-(t - land) * 10) * Math.cos((t - land) * 30) : 1;
  const sealOn = (t >= 23.0 && t < 28.6 ? 1 : 0) * (1 - seg(t, 28.3, 28.6));
  const C = 2 * Math.PI * sr;
  seal.setAttribute('cx', sx); seal.setAttribute('cy', sy); seal.setAttribute('r', sr);
  seal.setAttribute('stroke-dasharray', `${C * sealDraw} ${C}`); seal.setAttribute('transform', `rotate(-90 ${sx} ${sy})`);
  seal.setAttribute('opacity', sealOn);
  seal2.setAttribute('cx', sx); seal2.setAttribute('cy', sy); seal2.setAttribute('r', sr * 0.86 * (t > 24.15 ? squash : 1));
  seal2.setAttribute('opacity', sealOn * seg(t, 24.0, 24.3));
  const ck = stamp * sealOn;
  const s = sr / 95 * (t > 24.15 ? squash : 1);
  check.setAttribute('d', `M ${sx - 38 * s} ${sy - 4 * s} L ${sx - 10 * s} ${sy + 24 * s} L ${sx + 40 * s} ${sy - 30 * s}`);
  check.setAttribute('stroke-dasharray', `${150 * s * stamp} 400`); check.setAttribute('opacity', ck);
  stampTxt.setAttribute('x', sx); stampTxt.setAttribute('y', sy + sr + 52); stampTxt.setAttribute('font-size', 40);
  stampTxt.setAttribute('opacity', ck);
}

// ------------------------------------------------------------------ kinetic typography
const textRoot = document.getElementById('text');
const WORDS = [];
for (const L of CAPTIONS) {
  const div = document.createElement('div');
  div.className = 'line';
  div.style.top = L.y + 'px';
  div.style.fontSize = L.size + 'px';
  if (L.lh) div.style.lineHeight = L.lh;
  textRoot.appendChild(div);
  for (const w of L.words) {
    const s = document.createElement('span');
    s.className = 'w ' + (w.cls || L.cls || 'heavy');
    s.textContent = w.txt;
    div.appendChild(s);
    WORDS.push({ el: s, line: L, w, gold: (' ' + s.className + ' ').includes(' gold ') });
  }
}
const GOLD_SHADOW = 'drop-shadow(0 0 22px rgba(240,190,100,.5)) drop-shadow(0 8px 18px rgba(0,0,0,.7))';

function wordState(t, land, enter, exitT, exitType, dur = 0.28) {
  if (t < land - dur) return null;
  let tx = 0, ty = 0, sx = 1, sy = 1, rot = 0, op = 1, blur = 0;
  if (t < land) {
    const p = E.in(clamp((t - (land - dur)) / dur)), q = 1 - p;
    switch (enter) {
      case 'drop': ty = -340 * q; sy = 1 + 1.4 * q; sx = 1 - 0.35 * q; blur = 16 * q; op = Math.min(1, p * 2); break;
      case 'rise': ty = 260 * q; sy = 1 + 1.1 * q; sx = 1 - 0.3 * q; blur = 14 * q; op = Math.min(1, p * 2); break;
      case 'zoom': sx = sy = 1 + 2.8 * q; blur = 22 * q; op = p; break;
      case 'side': tx = 560 * q; sx = 1 + 1.3 * q; sy = 1 - 0.35 * q; blur = 18 * q; op = Math.min(1, p * 2); break;
      case 'sideL': tx = -560 * q; sx = 1 + 1.3 * q; sy = 1 - 0.35 * q; blur = 18 * q; op = Math.min(1, p * 2); break;
      case 'stretch': sx = 0.12 + 0.88 * p; sy = 1 + 1.7 * q; blur = 10 * q; op = Math.min(1, p * 3); break;
      case 'fade': op = p; blur = 8 * q; ty = 30 * q; break;
    }
  } else {
    const d = t - land;
    if (d < 0.09) { const sq = Math.sin(Math.PI * d / 0.09); sy = 1 - 0.24 * sq; sx = 1 + 0.15 * sq; ty = 6 * sq; }
    else { const e = d - 0.09, sp = Math.exp(-e * 8) * Math.sin(e * 32); sy = 1 + 0.08 * sp; sx = 1 - 0.045 * sp; ty = -10 * sp; }
  }
  if (exitT != null && t > exitT) {
    const p = E.in(clamp((t - exitT) / 0.3));
    switch (exitType) {
      case 'up': ty -= 300 * p; sy *= 1 + 0.9 * p; op *= 1 - p; blur += 16 * p; break;
      case 'down': ty += 300 * p; sy *= 1 + 0.9 * p; op *= 1 - p; blur += 16 * p; break;
      case 'shrink': sx *= 1 - 0.45 * p; sy *= 1 - 0.45 * p; op *= 1 - p; blur += 8 * p; break;
      case 'flat': sy *= Math.max(0.02, 1 - p); sx *= 1 + 0.25 * p; op *= p > 0.97 ? 0 : 1; break;
      case 'zoomout': sx *= 1 + 2.2 * p; sy *= 1 + 2.2 * p; op *= 1 - p; blur += 24 * p; break;
      case 'suck': sx *= 1 - 0.95 * p; sy *= 1 - 0.95 * p; op *= 1 - p * p; blur += 10 * p; break;
      case 'left': tx -= 700 * p; sx *= 1 + 1.2 * p; op *= 1 - p; blur += 18 * p; break;
    }
  }
  return { tx, ty, sx, sy, rot, op, blur };
}

function updateText(t) {
  for (const W_ of WORDS) {
    const { el: e, line: L, w } = W_;
    const st = wordState(t, w.t, w.enter || L.enter || 'drop', L.out, L.outType || 'up', w.dur || L.dur);
    if (!st || st.op <= 0.001) { e.style.opacity = 0; continue; }
    let op = st.op;
    if (L.dimTo != null) op *= lerp(1, L.dimTo, seg(t, w.t, L.out, E.inOut));
    e.style.opacity = op.toFixed(3);
    e.style.transform = `translate(${st.tx.toFixed(1)}px, ${st.ty.toFixed(1)}px) scale(${st.sx.toFixed(4)}, ${st.sy.toFixed(4)})`;
    const blur = st.blur > 0.3 ? `blur(${st.blur.toFixed(1)}px) ` : '';
    e.style.filter = W_.gold ? blur + GOLD_SHADOW : (blur || 'none');
  }
}

// logo build (outro): wipe up + light sweep
function updateLogo(t) {
  const lg = document.getElementById('logo');
  const p = seg(t, outro - 0.05, outro + 0.9, E.outExpo);
  lg.style.opacity = (seg(t, outro - 0.1, outro + 0.15)).toFixed(3);
  const sc = 1.25 - 0.25 * p;
  lg.style.transform = `translateX(-50%) scale(${sc.toFixed(4)})`;
  lg.style.clipPath = `inset(${(100 - 100 * seg(t, outro - 0.05, outro + 0.6, E.outExpo)).toFixed(2)}% 0 0 0)`;
  const glow = 10 + 40 * Math.exp(-Math.max(0, t - outro) / 0.5) * (t >= outro ? 1 : 0);
  lg.style.filter = `drop-shadow(0 0 ${glow.toFixed(1)}px rgba(255,200,110,.75)) brightness(${(1 + 0.6 * Math.exp(-Math.max(0, t - outro) / 0.4) * (t >= outro ? 1 : 0)).toFixed(3)})`;
}

// ------------------------------------------------------------------ main seek
function seek(t) {
  updateScreens(t);
  applyTrack(phone, phoneTrack, t);
  applyTrack(laptop, laptopTrack, t);
  applyTrack(tablet, tabletTrack, t);
  applyTrack(flyerA, flyerATrack, t);
  applyTrack(flyerB, flyerBTrack, t);
  updateCamera(t);
  scene.updateMatrixWorld(true);
  if (!MC1_RECT) {
    // phone pose at the match-cut instant (camera state at mc1)
    updateCamera(mc1); applyTrack(phone, phoneTrack, mc1); scene.updateMatrixWorld(true);
    MC1_RECT = phoneScreenRect();
    updateCamera(t); applyTrack(phone, phoneTrack, t); scene.updateMatrixWorld(true);
  }
  // match cut 1: phone fades in exactly as the gold rectangle snaps onto its screen
  const ph = seg(t, mc1 - 0.02, mc1 + 0.25);
  phone.screen.mat.opacity = ph;
  updateFX(t);
  updateSVG(t);
  updateText(t);
  updateLogo(t);
  renderer.render(scene, camera);
}

await document.fonts.load('900 100px Heebo', 'אבג');
await document.fonts.load('800 100px Heebo', 'אבג');
await document.fonts.load('300 100px Heebo', 'אבג');
await document.fonts.load('700 100px Frank', 'אבג');
await document.fonts.load('600 100px Cormorant', 'ABH');
await document.fonts.load('800 100px HeeboLatin', 'abc');
await document.fonts.ready;
await new Promise(r => { const i = document.getElementById('logo'); i.complete ? r() : (i.onload = r); });

window.seek = seek;
window.TIMELINE = TL;
window.READY = true;
seek(0);
