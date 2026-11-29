// ABH promo v2 — "dark product film" look: matte devices on rock, black sand, one diagonal light shaft.
// window.seek(t) puts every element into its exact state at time t (deterministic → frame-exact beat sync).
// All timings come from ../timeline.json (shared with the music generator).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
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
  sine: t => 0.5 - 0.5 * Math.cos(Math.PI * t),
  outExpo: t => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  inExpo: t => (t <= 0 ? 0 : Math.pow(2, 10 * t - 10)),
  inOutExpo: t => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2),
  outBack: t => { const c1 = 1.4, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
};
const seg = (t, t0, t1, e = E.inOut) => e(clamp((t - t0) / (t1 - t0)));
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
function hash(n) { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); }
function noise1(x) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u) * 2 - 1; }
// 3D value noise + fbm (deterministic, for terrain and rocks)
function h3(x, y, z) { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const c = (a, b, d) => h3(xi + a, yi + b, zi + d);
  const x00 = lerp(c(0, 0, 0), c(1, 0, 0), u), x10 = lerp(c(0, 1, 0), c(1, 1, 0), u);
  const x01 = lerp(c(0, 0, 1), c(1, 0, 1), u), x11 = lerp(c(0, 1, 1), c(1, 1, 1), u);
  return lerp(lerp(x00, x10, v), lerp(x01, x11, v), w) * 2 - 1;
}
function fbm(x, y, z, oct = 5) { let a = 0.5, f = 1, s = 0; for (let i = 0; i < oct; i++) { s += a * vnoise(x * f, y * f, z * f); f *= 2.03; a *= 0.5; } return s; }

const HITS = [
  ...TL.hook_hits.map(t => [t, 1.0]),
  ...TL.match_cuts.map(t => [t, 0.5]),
  ...TL.drop_hits.map((t, i) => [t, i === 0 ? 1.2 : 0.9]),
  [TL.outro_hit, 0.8],
];
function impact(t, decay = 0.22) { let a = 0; for (const [h, s] of HITS) if (t >= h) a += s * Math.exp(-(t - h) / decay); return a; }

// ------------------------------------------------------------------ renderer / scene
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.setClearColor(0x000000, 0);   // sky is transparent: the light beam lives behind the canvas

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x060606, 0.055);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.12;   // very low: the look is carried by the key light

const camera = new THREE.PerspectiveCamera(26, W / H, 0.1, 120);

// key: the diagonal shaft from top-right-back (casts shadows)
const key = new THREE.SpotLight(0xfff1dd, 0, 60, 0.55, 0.9, 1.2);
key.castShadow = true;
key.shadow.mapSize.set(1536, 1536);
key.shadow.bias = -0.0004;
key.shadow.normalBias = 0.02;
key.shadow.radius = 4;
scene.add(key, key.target);
// soft front fill (keeps the screen side readable), and a thin edge light for the device silhouettes
const fill = new THREE.SpotLight(0xd8dde6, 0, 40, 0.6, 1, 1.5); scene.add(fill, fill.target);
const edge = new THREE.SpotLight(0xffe2b8, 0, 40, 0.35, 0.8, 1.5); scene.add(edge, edge.target);
const amb = new THREE.HemisphereLight(0x2a2a2e, 0x050505, 0.0); scene.add(amb);

// ------------------------------------------------------------------ procedural textures
function canvasTex(size, fn, repeat = 1, srgb = false) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'); const img = g.createImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const v = fn(x / size, y / size); const i = (y * size + x) * 4;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = clamp(v) * 255; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
// sand: fine grain + a few bright specks
const sandBump = canvasTex(512, (x, y) => 0.5 + 0.5 * (hash(Math.floor(x * 512) * 7.1 + Math.floor(y * 512) * 131.7) - 0.5) + 0.25 * vnoise(x * 40, y * 40, 3), 22);
const sandRough = canvasTex(512, (x, y) => (hash(Math.floor(x * 512) * 3.3 + Math.floor(y * 512) * 91.1) > 0.985 ? 0.25 : 0.95), 22);
const rockBump = canvasTex(512, (x, y) => 0.5 + 0.5 * fbm(x * 12, y * 12, 1.7, 5) + 0.15 * (hash(Math.floor(x * 512) + Math.floor(y * 512) * 512) - 0.5), 3);

// soft round sprite and anamorphic flare
function spriteTex(kind) {
  const c = document.createElement('canvas'); c.width = 256; c.height = kind === 'streak' ? 64 : 256;
  const g = c.getContext('2d');
  if (kind === 'dot') {
    const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, 'rgba(255,245,230,1)'); gr.addColorStop(0.3, 'rgba(255,235,210,.35)'); gr.addColorStop(1, 'rgba(255,230,200,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  } else {
    const gr = g.createLinearGradient(0, 0, 256, 0);
    gr.addColorStop(0, 'rgba(255,240,220,0)'); gr.addColorStop(0.5, 'rgba(255,240,220,1)'); gr.addColorStop(1, 'rgba(255,240,220,0)');
    g.fillStyle = gr; g.fillRect(0, 28, 256, 8);
    const gv = g.createLinearGradient(0, 0, 0, 64);
    gv.addColorStop(0, 'rgba(0,0,0,1)'); gv.addColorStop(0.5, 'rgba(0,0,0,0)'); gv.addColorStop(1, 'rgba(0,0,0,1)');
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = gv; g.fillRect(0, 0, 256, 64);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const DOT = spriteTex('dot');

// ------------------------------------------------------------------ site textures
const loader = new THREE.TextureLoader();
const maxAniso = renderer.capabilities.getMaxAnisotropy();
const T = {};
const names = ['phone_home', 'phone_props', 'pub_empty', 'pub0', 'pub1', 'pub2', 'pub3', 'pub4', 'pub5', 'pub6',
  'laptop_home', 'adgen', 'tablet_props', 'flyer_rent', 'flyer_site'];
await Promise.all(names.map(async n => {
  const t = await loader.loadAsync('tex/' + n + '.jpg');
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso; T[n] = t;
}));

// ------------------------------------------------------------------ terrain: black sand dunes
const ground = (() => {
  const geo = new THREE.PlaneGeometry(60, 60, 220, 220);
  geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    const r = Math.hypot(x, z * 1.4);
    let y = 0.32 * fbm(x * 0.18, z * 0.18, 0.5, 4) + 0.06 * fbm(x * 1.1, z * 1.1, 2.5, 3);
    y += 0.35 * clamp((r - 4) / 10);                       // gentle rise away from the set
    y -= 0.18 * Math.exp(-r * r / 6);                       // small hollow where rocks sit
    p.setY(i, y);
  }
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ color: 0x1b1a19, roughness: 0.95, metalness: 0.0, bumpMap: sandBump, bumpScale: 0.6, roughnessMap: sandRough });
  const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; scene.add(m); return m;
})();
function groundY(x, z) {
  const r = Math.hypot(x, z * 1.4);
  return 0.32 * fbm(x * 0.18, z * 0.18, 0.5, 4) + 0.06 * fbm(x * 1.1, z * 1.1, 2.5, 3) + 0.35 * clamp((r - 4) / 10) - 0.18 * Math.exp(-r * r / 6);
}

// ------------------------------------------------------------------ rocks
const rockMat = new THREE.MeshStandardMaterial({ color: 0x262524, roughness: 0.9, metalness: 0.03, bumpMap: rockBump, bumpScale: 3.0 });
function makeRock({ sx, sy, sz, top, seed, detail = 5 }) {
  let geo = new THREE.IcosahedronGeometry(1, detail);
  geo.deleteAttribute('normal'); geo.deleteAttribute('uv');
  geo = mergeVertices(geo);                       // shared vertices -> smooth, organic shading
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const n = fbm(x * 1.6 + seed, y * 1.6, z * 1.6 - seed, 5);
    const rid = 1 - Math.abs(vnoise(x * 3.1 + seed, y * 3.1, z * 3.1));            // ridges / cracks
    const chip = Math.round(fbm(x * 5 + seed, y * 5, z * 5, 2) * 4) / 4;             // chipped facets
    const strata = 0.1 * Math.sin(y * 16 + 3 * fbm(x * 2, y * 2, z * 2 + seed, 2));  // layered rock
    let k = 1 + 0.26 * n + 0.1 * rid * rid + 0.05 * chip + strata;
    x *= sx * k; z *= sz * k; y *= sy * (1 + 0.15 * n);
    if (top != null && y > top) y = top + 0.03 * fbm(x * 3, 0, z * 3 + seed, 3);  // flat cut top (pedestal)
    if (y < -sy * 0.3) y = -sy * 0.3;                                               // sits in the sand
    p.setXYZ(i, x, y, z);
  }
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) * 0.35 + p.getY(i) * 0.2; uv[i * 2 + 1] = p.getZ(i) * 0.35 + p.getY(i) * 0.25; }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, rockMat); m.castShadow = m.receiveShadow = true; return m;
}
// pedestal for the hero device + scattered stones
const ROCK_TOP = 0.55;
const pedestal = makeRock({ sx: 2.3, sy: 0.75, sz: 1.45, top: ROCK_TOP, seed: 3.1 });
pedestal.position.set(0, 0.05, 0); scene.add(pedestal);
const slab = makeRock({ sx: 3.4, sy: 0.75, sz: 1.9, top: 0.42, seed: 8.7 });  // wide slab for the drop (3 devices)
slab.position.set(0, 0.05, -0.2); scene.add(slab);
const stones = [];
for (let i = 0; i < 16; i++) {
  const s = 0.08 + hash(i + 40) * 0.32;
  const st = makeRock({ sx: s * (1 + hash(i) * 0.6), sy: s * 0.8, sz: s, top: null, seed: i * 1.7, detail: 3 });
  const a = hash(i + 70) * Math.PI * 2, r = 1.9 + hash(i + 90) * 2.6;
  const x = Math.cos(a) * r * 1.3, z = Math.sin(a) * r * 0.8 + 0.4;
  st.position.set(x, groundY(x, z) + s * 0.2, z); st.rotation.set(hash(i + 3) * 3, hash(i + 5) * 3, 0);
  scene.add(st); stones.push(st);
}

// ------------------------------------------------------------------ devices (matte black titanium)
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
const bodyMat = new THREE.MeshPhysicalMaterial({ color: 0x1c1c1e, metalness: 0.85, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.3 });
const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x020202, metalness: 0, roughness: 0.08, clearcoat: 1 });
const keysMat = new THREE.MeshStandardMaterial({ color: 0x080808, metalness: 0.2, roughness: 0.85 });
class Screen {
  constructor(w, h, r, texture) {
    this.w = w; this.h = h;
    this.mat = new THREE.MeshBasicMaterial({ map: null, toneMapped: false, fog: false, color: 0xffffff });
    this.mesh = planeRR(w, h, r, this.mat);
    this.set(texture);
  }
  set(texture) {
    if (this.tex === texture) return;
    this.tex = texture;
    const t = texture.clone(); t.needsUpdate = true;
    const img = texture.image;
    const viewFrac = Math.min(1, (this.h / this.w) * img.width / img.height);
    t.repeat.set(1, viewFrac); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    this.mat.map = t; this.mat.needsUpdate = true; this.viewFrac = viewFrac; this.scroll(0);
  }
  scroll(s) { this.mat.map.offset.y = (1 - this.viewFrac) * (1 - clamp(s)); }
  brightness(b) { this.mat.color.setScalar(b); }
}
function cast(g) { g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); }
function makePhone() {
  const g = new THREE.Group(); const w = 1.25, h = 2.62, d = 0.1;
  const body = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 6, 0.16), bodyMat); g.add(body);
  const glass = planeRR(w - 0.03, h - 0.03, 0.15, glassMat); glass.position.z = d / 2 + 0.001; g.add(glass);
  const scr = new Screen(w - 0.09, h - 0.09, 0.13, T.phone_home); scr.mesh.position.z = d / 2 + 0.003; g.add(scr.mesh);
  const island = planeRR(0.26, 0.062, 0.031, new THREE.MeshBasicMaterial({ color: 0x000000 }));
  island.position.set(0, h / 2 - 0.095, d / 2 + 0.005); g.add(island);
  cast(g); scr.mesh.castShadow = false;
  return { group: g, screen: scr, h };
}
function makeTablet() {
  const g = new THREE.Group(); const w = 1.86, h = 2.62, d = 0.07;
  g.add(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 6, 0.12), bodyMat));
  const glass = planeRR(w - 0.03, h - 0.03, 0.11, glassMat); glass.position.z = d / 2 + 0.001; g.add(glass);
  const scr = new Screen(w - 0.12, h - 0.12, 0.07, T.tablet_props); scr.mesh.position.z = d / 2 + 0.003; g.add(scr.mesh);
  cast(g); scr.mesh.castShadow = false;
  return { group: g, screen: scr, h };
}
function makeLaptop() {
  const g = new THREE.Group(); const w = 2.9, lh = 1.86, ld = 0.05, depth = 1.95;
  const lid = new THREE.Group(); g.add(lid);
  const lb = new THREE.Mesh(new RoundedBoxGeometry(w, lh, ld, 4, 0.04), bodyMat); lb.position.y = lh / 2; lid.add(lb);
  const glass = planeRR(w - 0.02, lh - 0.02, 0.04, glassMat); glass.position.set(0, lh / 2, ld / 2 + 0.001); lid.add(glass);
  const scr = new Screen(2.74, 1.712, 0.012, T.pub_empty); scr.mesh.position.set(0, lh / 2 + 0.03, ld / 2 + 0.003); lid.add(scr.mesh);
  lid.rotation.x = -0.2;
  const base = new THREE.Mesh(new RoundedBoxGeometry(w, 0.07, depth, 4, 0.03), bodyMat); base.position.set(0, -0.035, depth / 2); g.add(base);
  const kb = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.35, depth * 0.42), keysMat); kb.rotation.x = -Math.PI / 2; kb.position.set(0, 0.001, depth * 0.3); g.add(kb);
  const pad = new THREE.Mesh(new THREE.PlaneGeometry(0.95, depth * 0.3), new THREE.MeshStandardMaterial({ color: 0x141414, metalness: 0.5, roughness: 0.5 }));
  pad.rotation.x = -Math.PI / 2; pad.position.set(0, 0.001, depth * 0.74); g.add(pad);
  cast(g); scr.mesh.castShadow = false;
  return { group: g, lid, screen: scr };
}
function makeFlyer(texture) {
  const g = new THREE.Group(); const s = 1.45, ar = texture.image.height / texture.image.width;
  const back = planeRR(s + 0.03, s * ar + 0.03, 0.03, new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.8, roughness: 0.4 }));
  g.add(back);
  const front = planeRR(s, s * ar, 0.02, new THREE.MeshBasicMaterial({ map: texture, toneMapped: false, fog: false }));
  front.position.z = 0.004; g.add(front);
  back.castShadow = true;
  return { group: g, front };
}
const phone = makePhone(), tablet = makeTablet(), laptop = makeLaptop();
const flyerA = makeFlyer(T.flyer_site), flyerB = makeFlyer(T.flyer_rent);
for (const d of [phone, tablet, laptop, flyerA, flyerB]) scene.add(d.group);

// ------------------------------------------------------------------ atmosphere: light shaft + dust in the beam
const shaftMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  uniforms: { uStrength: { value: 0 }, uTime: { value: 0 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `varying vec2 vUv; uniform float uStrength; uniform float uTime;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
    void main(){
      float across = abs(vUv.x - 0.5) * 2.0;                 // 0 center .. 1 edge
      float soft = pow(1.0 - smoothstep(0.0, 1.0, across), 2.2);
      float along = smoothstep(0.0, 0.25, vUv.y) * (1.0 - smoothstep(0.7, 1.0, vUv.y));
      float streaks = 0.85 + 0.15 * sin(vUv.x * 40.0 + uTime * 0.3);
      float a = soft * along * streaks * uStrength;
      gl_FragColor = vec4(vec3(1.0, 0.95, 0.88) * a, a);
    }`,
});
// (beam is drawn as a soft diagonal band behind the canvas — see #beam in index.html)

const ND = 900;
const dBase = new Float32Array(ND * 3), dPos = new Float32Array(ND * 3);
for (let i = 0; i < ND; i++) { dBase[i * 3] = (hash(i + 1) - 0.5) * 8; dBase[i * 3 + 1] = hash(i + 101) * 7; dBase[i * 3 + 2] = (hash(i + 201) - 0.5) * 6; }
const dGeo = new THREE.BufferGeometry(); dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
const dMat = new THREE.PointsMaterial({ map: DOT, size: 0.035, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xfff0dc, opacity: 0.0, fog: false });
const dust = new THREE.Points(dGeo, dMat); scene.add(dust);

// ------------------------------------------------------------------ SCENE LAYOUT (world units, ground ≈ 0, pedestal top = ROCK_TOP)
const mc1 = TL.match_cuts[0], mc2 = TL.match_cuts[1], drop = TL.drop, outro = TL.outro_hit;
const PH = ROCK_TOP + 0.05 + 1.31;              // phone center height when standing on the pedestal
const OFF = [0, -20, 0];                        // parking spot for hidden devices
const SC = {                                    // which set is live when
  hook: [0, mc1], laptop: [mc1, mc2], tablet: [mc2, 28.8], phone2: [28.8, 33.45], drop: [33.45, 99],
};
const live = (t, k) => t >= SC[k][0] && t < SC[k][1];

function layout(t) {
  // pedestal vs slab
  const isDrop = t >= SC.drop[0];
  pedestal.visible = !isDrop; slab.visible = isDrop;
  // phone
  if (live(t, 'hook') || live(t, 'phone2')) {
    phone.group.visible = true; phone.group.scale.setScalar(1);
    phone.group.position.set(0, PH, 0.05);
    phone.group.rotation.set(0, (live(t, 'hook') ? -0.32 + 0.12 * seg(t, 0, mc1, E.sine) : 0.28 - 0.2 * seg(t, 28.8, 33.4, E.sine)), 0);
  } else if (isDrop) {
    phone.group.visible = t < outro + 0.6; phone.group.scale.setScalar(0.82);
    phone.group.position.set(1.42, 0.42 + 0.05 + 1.31 * 0.82, 0.55); phone.group.rotation.set(0, -0.42, 0);
  } else phone.group.visible = false;
  // laptop on the pedestal
  if (live(t, 'laptop')) {
    laptop.group.visible = true; laptop.group.scale.setScalar(0.78);
    laptop.group.position.set(0, ROCK_TOP + 0.08, -0.75); laptop.group.rotation.set(0, -0.12 + 0.18 * seg(t, mc1, mc2, E.sine), 0);
  } else if (isDrop) {
    laptop.group.visible = t < outro + 0.6; laptop.group.scale.setScalar(0.78);
    laptop.group.position.set(0, 0.42 + 0.08, -1.45); laptop.group.rotation.set(0, 0, 0);
  } else laptop.group.visible = false;
  // tablet standing on the pedestal
  if (live(t, 'tablet')) {
    tablet.group.visible = true; tablet.group.scale.setScalar(0.95);
    tablet.group.position.set(0, ROCK_TOP + 0.05 + 1.31 * 0.95, 0.05); tablet.group.rotation.set(-0.06, 0.25 - 0.3 * seg(t, mc2, 28.8, E.sine), 0);
  } else if (isDrop) {
    tablet.group.visible = t < outro + 0.6; tablet.group.scale.setScalar(0.74);
    tablet.group.position.set(-1.42, 0.42 + 0.05 + 1.31 * 0.74, 0.45); tablet.group.rotation.set(-0.05, 0.42, 0);
  } else tablet.group.visible = false;
}

// flyers rise out of the laptop screen on the beats of "מודעה" / "מקצועית", then one becomes the hero card
const FA = 17.4, FB = 18.0;
const flyerATrack = {
  pos: track([[0, [0, 1.25, -0.6]], [FA, [0, 1.25, -0.6]], [FA + 0.5, [-0.5, 1.75, 1.4], 'outExpo'], [19.6, [-0.55, 1.78, 1.5]], [20.0, [-4, 2.2, 1.5], 'in']]),
  rot: track([[0, [0, 0, 0]], [FA, [0, 0, 0]], [FA + 0.5, [0.04, 0.45, 0.06], 'outExpo'], [19.6, [0.02, 0.5, 0.05]], [20.0, [0, 1.3, 0], 'in']]),
  scale: track([[0, 0.2], [FA, 0.2], [FA + 0.5, 0.5, 'outExpo']]),
  vis: t => t >= FA && t < 20.0,
};
const flyerBTrack = {
  pos: track([[0, [0, 1.25, -0.6]], [FB, [0, 1.25, -0.6]], [FB + 0.5, [0.5, 1.45, 1.6], 'outExpo'], [19.6, [0.5, 1.42, 1.7]],
    [20.4, [0, 1.3, 2.6], 'outExpo'], [24.0, [0, 1.34, 2.9]]]),
  rot: track([[0, [0, 0, 0]], [FB, [0, 0, 0]], [FB + 0.5, [-0.04, -0.45, -0.05], 'outExpo'], [19.6, [-0.03, -0.42, -0.04]], [20.4, [0, 0, 0], 'outExpo'], [24.0, [0, 0.04, 0]]]),
  scale: track([[0, 0.2], [FB, 0.2], [FB + 0.5, 0.5, 'outExpo'], [20.4, 0.6, 'outExpo']]),
  vis: t => t >= FB && t < 24.0,
};
function applyTrack(dev, tr, t) {
  dev.group.visible = tr.vis(t); if (!dev.group.visible) return;
  dev.group.position.set(...tr.pos(t)); dev.group.rotation.set(...tr.rot(t)); dev.group.scale.setScalar(tr.scale(t));
}

// ------------------------------------------------------------------ CAMERA (slow, heavy, continuous moves; one dive at the match cut)
const camPos = track([
  [0, [1.9, 2.0, 17.8]], [mc1 - 1.0, [-1.4, 2.1, 16.2], 'sine'],
  [mc1, [0, PH, 3.3], 'inExpo'],                                     // dive into the phone screen
  [mc1 + 0.001, [0, 1.42, 1.65]], [mc1 + 1.3, [1.2, 1.95, 10.2], 'outExpo'], [16.6, [-0.9, 1.75, 9.4], 'sine'],
  [19.2, [-0.3, 1.7, 8.2], 'sine'], [mc2 - 0.001, [0.3, 1.75, 7.6], 'sine'],
  [mc2, [1.4, 2.0, 12.0]], [mc2 + 1.0, [1.0, 2.1, 15.2], 'outExpo'], [28.8, [-1.0, 2.05, 14.2], 'sine'],
  [28.801, [-1.5, 2.0, 16.6]], [31.2, [0.5, 2.05, 15.4], 'sine'], [33.35, [0, 2.6, 20.5], 'in'],
  [drop, [0.0, 2.35, 18.6], 'outExpo'], [outro - 0.6, [-1.5, 2.15, 16.8], 'sine'], [45, [-1.7, 2.1, 16.4], 'sine'],
]);
const camTgt = track([
  [0, [0, PH + 0.85, 0]], [mc1 - 1.0, [0, PH + 0.8, 0]], [mc1, [0, PH, 0]], [mc1 + 0.001, [0, 1.42, -0.85]],
  [mc1 + 1.3, [0, 1.75, -0.6], 'outExpo'], [19.2, [0, 1.72, -0.2]], [mc2 - 0.001, [0, 1.7, 0.6]],
  [mc2, [0, PH + 0.5, 0]], [mc2 + 1.0, [0, PH + 0.8, 0], 'outExpo'], [28.8, [0, PH + 0.78, 0]], [28.801, [0, PH + 0.82, 0]], [33.35, [0, 2.3, 0]],
  [drop, [0, 2.3, -0.2], 'outExpo'], [45, [0, 2.2, -0.2]],
]);
function updateCamera(t) {
  const p = camPos(t), g = camTgt(t);
  const amp = 0.025 * impact(t, 0.2) + 0.006 * seg(t, 31.2, 33.4, E.in) * (t < drop ? 1 : 0);
  camera.position.set(p[0] + noise1(t * 30) * amp, p[1] + noise1(t * 33 + 7) * amp, p[2]);
  camera.lookAt(g[0], g[1], g[2]);
  camera.fov = 26 - 1.5 * Math.exp(-Math.max(0, t - drop) / 0.4) * (t >= drop ? 1 : 0);
  camera.updateProjectionMatrix(); camera.updateMatrixWorld();
}

// ------------------------------------------------------------------ LIGHTING per moment
function updateLights(t) {
  // the shaft snaps on at the first hit, flickers subtly, kills before the drop, returns full at the drop, fades for the logo
  // frame 1 is the WhatsApp/status preview: the set is already softly lit, then snaps to full on the first hit
  let on = 0.45 + 0.55 * seg(t, TL.hook_hits[0] - 0.02, TL.hook_hits[0] + 0.12, E.outExpo);
  on *= 1 - 0.85 * seg(t, 32.9, 33.5, E.in) * (t < drop ? 1 : 0);
  on *= 1 - seg(t, outro - 0.5, outro - 0.05, E.in);
  const pulse = 1 + 0.35 * clamp(impact(t, 0.25), 0, 1.5);
  const focus = t >= SC.drop[0] ? [0, 1.2, -0.2] : [0, 1.4, 0];
  key.position.set(5.2, 9.5, 0.5);
  key.target.position.set(...focus);
  key.intensity = 300 * on * pulse;
  fill.position.set(-3, 3.2, 9); fill.target.position.set(0, 1.5, 0); fill.intensity = 34 * on;
  edge.position.set(-5, 4.5, -5); edge.target.position.set(0, 1.6, 0); edge.intensity = 160 * on * (1 + 0.6 * seg(t, drop, drop + 0.4));
  amb.intensity = 0.25 * on;
  const beam = document.getElementById('beam');
  beam.style.opacity = (on * (0.85 + 0.25 * clamp(impact(t, 0.3), 0, 1))).toFixed(3);
  beam.style.transform = `translateX(${(Math.sin(t * 0.15) * 18).toFixed(1)}px)`;
  // dust drifting through the beam
  for (let i = 0; i < ND; i++) {
    const y = ((dBase[i * 3 + 1] + t * (0.05 + hash(i) * 0.06)) % 7);
    dPos[i * 3] = dBase[i * 3] + Math.sin(t * 0.3 + i) * 0.15 + (y - 3) * 0.35;
    dPos[i * 3 + 1] = y; dPos[i * 3 + 2] = dBase[i * 3 + 2] + Math.cos(t * 0.25 + i * 1.3) * 0.15;
  }
  dGeo.attributes.position.needsUpdate = true;
  dMat.opacity = 0.55 * on;
  // screens: hook phone is dark until "מחפשים בית?" — then the site wakes up
  phone.screen.brightness(live(t, 'hook') ? 0.04 + 0.96 * seg(t, TL.hook_hits[1] - 0.05, TL.hook_hits[1] + 0.35, E.outExpo) : 1);
  const scrFade = 1 - seg(t, outro - 0.5, outro, E.in);
  for (const d of [laptop, tablet]) d.screen.brightness(scrFade);
  if (!live(t, 'hook')) phone.screen.brightness(scrFade);
  // background veil (cut to black for the logo)
  document.getElementById('veil').style.opacity = seg(t, outro - 0.45, outro - 0.05, E.in).toFixed(3);
  const flash = 0.35 * clamp(impact(t, 0.1) - 0.2, 0, 1.5) * (t > 33 && t < 37 ? 1 : 0);
  document.getElementById('flash').style.opacity = flash.toFixed(3);
}

// screen content (textures swap / scroll on beats)
function stepScroll(t, t0, step, n, amount) { let s = 0; for (let k = 0; k < n; k++) s += amount * seg(t, t0 + k * step - 0.4, t0 + k * step, E.inOutExpo); return s; }
function updateScreens(t) {
  if (live(t, 'hook')) { phone.screen.set(T.phone_home); phone.screen.scroll(stepScroll(t, 5.4, 1.2, 3, 0.03)); }
  else { phone.screen.set(T.phone_props); phone.screen.scroll(t >= drop ? 0.2 : stepScroll(t, 30.0, 0.6, 5, 0.045)); }
  if (t < 16.6) {
    const fills = ['pub0', 'pub1', 'pub2', 'pub3', 'pub4', 'pub5', 'pub6'];
    const k = Math.floor((t - 10.8) / B);
    laptop.screen.set(k < 0 ? T.pub_empty : T[fills[Math.min(k, fills.length - 1)]]); laptop.screen.scroll(0);
  } else if (t < 30) { laptop.screen.set(T.adgen); laptop.screen.scroll(stepScroll(t, 19.2, 1.2, 2, 0.18)); }
  else { laptop.screen.set(T.laptop_home); laptop.screen.scroll(0); }
  tablet.screen.scroll(t >= drop ? 0 : stepScroll(t, 26.4, 1.2, 2, 0.28));
}

// ------------------------------------------------------------------ projection helper + SVG (stopwatch, seal → stamp match cut)
const _v = new THREE.Vector3();
function project(obj, x, y, z = 0) { _v.set(x, y, z); obj.localToWorld(_v); _v.project(camera); return [(_v.x + 1) / 2 * W, (1 - _v.y) / 2 * H]; }
const svgNS = 'http://www.w3.org/2000/svg';
const root = document.getElementById('svgRoot');
function el(tag, attrs) { const e = document.createElementNS(svgNS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); root.appendChild(e); return e; }
const watchTrack = el('circle', { fill: 'none', stroke: 'rgba(255,255,255,.14)', 'stroke-width': 3 });
const watchRing = el('circle', { fill: 'none', stroke: 'url(#g)', 'stroke-width': 4, 'stroke-linecap': 'round' });
const ticks = []; for (let i = 0; i < 60; i++) ticks.push(el('line', { stroke: '#e8dcc2', 'stroke-width': i % 5 ? 1.5 : 3, 'stroke-linecap': 'round' }));
const seal = el('circle', { fill: 'none', stroke: 'url(#g)', 'stroke-width': 4 });
const seal2 = el('circle', { fill: 'none', stroke: 'rgba(232,210,160,.5)', 'stroke-width': 1.5 });
const check = el('path', { fill: 'none', stroke: 'url(#g)', 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
const stampTxt = el('text', { fill: '#eadbb6', 'font-family': 'Frank', 'font-weight': 700, 'text-anchor': 'middle', direction: 'rtl', 'letter-spacing': '2' });
stampTxt.textContent = 'מאושר';
let HERO = [540, 1250];
function updateSVG(t) {
  // stopwatch around "30"
  const wOn = seg(t, 14.55, 14.75, E.outExpo) * (1 - seg(t, 16.35, 16.6, E.in));
  const cx = 540, cy = 505, R = 175 * (0.85 + 0.15 * seg(t, 14.55, 14.8, E.outBack));
  const prog = seg(t, 14.7, 16.4, E.lin), circ = 2 * Math.PI * R;
  for (const c of [watchRing, watchTrack]) { c.setAttribute('cx', cx); c.setAttribute('cy', cy); c.setAttribute('r', R); c.setAttribute('opacity', wOn); }
  watchRing.setAttribute('stroke-dasharray', `${circ * prog} ${circ}`); watchRing.setAttribute('transform', `rotate(-90 ${cx} ${cy})`);
  ticks.forEach((l, i) => {
    const a = i / 60 * Math.PI * 2 - Math.PI / 2, r0 = R + 14, r1 = R + (i % 5 === 0 ? 30 : 22);
    l.setAttribute('x1', cx + Math.cos(a) * r0); l.setAttribute('y1', cy + Math.sin(a) * r0);
    l.setAttribute('x2', cx + Math.cos(a) * r1); l.setAttribute('y2', cy + Math.sin(a) * r1);
    l.setAttribute('opacity', wOn * (i / 60 <= prog ? 0.95 : 0.2));
  });
  // seal: draws around the hero flyer, then (match cut 2) shrinks onto a card on the tablet = approval stamp
  const sealDraw = seg(t, 22.2, 22.75, E.outExpo);
  if (t < 23.55 && flyerB.group.visible) HERO = project(flyerB.front, 0, 0, 0.01);
  const hero = HERO;
  let sx = hero[0], sy = hero[1], sr = 300;
  if (t > 23.6) {
    const tgt = tablet.group.visible ? project(tablet.screen.mesh, 0.3, 0.25, 0.01) : [540, 1200];
    const p = seg(t, 23.6, 24.2, E.inOutExpo);
    sx = lerp(hero[0], tgt[0], p); sy = lerp(hero[1], tgt[1], p); sr = lerp(300, 80, p);
  }
  const land = 25.2, stamp = seg(t, land - 0.25, land, E.in);
  const squash = t > land ? 1 + 0.2 * Math.exp(-(t - land) * 10) * Math.cos((t - land) * 30) : 1;
  const sealOn = (t >= 22.2 && t < 28.5 ? 1 : 0) * (1 - seg(t, 28.2, 28.5));
  const C = 2 * Math.PI * sr;
  seal.setAttribute('cx', sx); seal.setAttribute('cy', sy); seal.setAttribute('r', sr);
  seal.setAttribute('stroke-dasharray', `${C * sealDraw} ${C}`); seal.setAttribute('transform', `rotate(-90 ${sx} ${sy})`); seal.setAttribute('opacity', sealOn);
  seal2.setAttribute('cx', sx); seal2.setAttribute('cy', sy); seal2.setAttribute('r', sr * 0.86 * (t > 24.2 ? squash : 1)); seal2.setAttribute('opacity', sealOn * seg(t, 24.0, 24.3));
  const s = sr / 80 * (t > 24.2 ? squash : 1), ck = stamp * sealOn;
  check.setAttribute('d', `M ${sx - 32 * s} ${sy - 3 * s} L ${sx - 8 * s} ${sy + 20 * s} L ${sx + 34 * s} ${sy - 25 * s}`);
  check.setAttribute('stroke-dasharray', `${130 * s * stamp} 400`); check.setAttribute('opacity', ck);
  stampTxt.setAttribute('x', sx); stampTxt.setAttribute('y', sy + sr + 50); stampTxt.setAttribute('font-size', 42); stampTxt.setAttribute('opacity', ck);
}

// ------------------------------------------------------------------ kinetic typography (big, elegant, auto-fit to frame width)
let VO = {};
const USE_VO = new URLSearchParams(location.search).has('vo');   // default: music-only (approved version)
if (USE_VO) { try { const r = await fetch('vo_times.json'); if (r.ok) VO = await r.json(); } catch (e) {} }
for (const L of CAPTIONS) L.words = L.words.filter(w => !(USE_VO && w.musicOnly));
for (const L of CAPTIONS) for (const w of L.words) if (USE_VO && w.vo) {
  const [ph, i] = w.vo.split('.'); const v = VO[ph] && VO[ph][+i];
  if (v != null) w.t = v;                       // land on the spoken word
}
const textRoot = document.getElementById('text');
const WORDS = [];
const LINES = [];
for (const L of CAPTIONS) {
  const div = document.createElement('div'); div.className = 'line';
  div.style.top = L.y + 'px'; div.style.fontSize = L.size + 'px'; if (L.lh) div.style.lineHeight = L.lh;
  textRoot.appendChild(div); LINES.push({ div, L });
  for (const w of L.words) {
    const s = document.createElement('span');
    s.className = 'w ' + (w.cls || L.cls || 'serif'); s.textContent = w.txt; div.appendChild(s);
    WORDS.push({ el: s, line: L, w, gold: (' ' + s.className + ' ').includes(' gold ') });
  }
}
const GOLD_SHADOW = 'drop-shadow(0 0 16px rgba(230,200,140,.35)) drop-shadow(0 6px 22px rgba(0,0,0,.85))';
const WHITE_SHADOW = 'drop-shadow(0 6px 24px rgba(0,0,0,.9))';
function wordState(t, land, enter, exitT, exitType, dur = 0.3) {
  if (t < land - dur) return null;
  let tx = 0, ty = 0, sx = 1, sy = 1, op = 1, blur = 0, ls = 0;
  if (t < land) {
    const p = E.in(clamp((t - (land - dur)) / dur)), q = 1 - p;
    switch (enter) {
      case 'drop': ty = -300 * q; sy = 1 + 1.2 * q; sx = 1 - 0.3 * q; blur = 14 * q; op = Math.min(1, p * 2); break;
      case 'rise': ty = 240 * q; sy = 1 + 1.0 * q; sx = 1 - 0.25 * q; blur = 12 * q; op = Math.min(1, p * 2); break;
      case 'zoom': sx = sy = 1 + 2.2 * q; blur = 20 * q; op = p; break;
      case 'side': tx = 520 * q; sx = 1 + 1.2 * q; sy = 1 - 0.3 * q; blur = 16 * q; op = Math.min(1, p * 2); break;
      case 'stretch': sx = 0.15 + 0.85 * p; sy = 1 + 1.5 * q; blur = 10 * q; op = Math.min(1, p * 3); break;
      case 'fade': op = p; blur = 10 * q; ty = 26 * q; break;
    }
  } else {
    const d = t - land;
    if (d < 0.09) { const sq = Math.sin(Math.PI * d / 0.09); sy = 1 - 0.2 * sq; sx = 1 + 0.12 * sq; ty = 5 * sq; }
    else { const e = d - 0.09, sp = Math.exp(-e * 9) * Math.sin(e * 30); sy = 1 + 0.06 * sp; sx = 1 - 0.035 * sp; ty = -8 * sp; }
  }
  if (exitT != null && t > exitT) {
    const p = E.in(clamp((t - exitT) / 0.3));
    switch (exitType) {
      case 'up': ty -= 260 * p; sy *= 1 + 0.8 * p; op *= 1 - p; blur += 16 * p; break;
      case 'down': ty += 260 * p; op *= 1 - p; blur += 16 * p; break;
      case 'shrink': sx *= 1 - 0.4 * p; sy *= 1 - 0.4 * p; op *= 1 - p; blur += 8 * p; break;
      case 'zoomout': sx *= 1 + 1.8 * p; sy *= 1 + 1.8 * p; op *= 1 - p; blur += 22 * p; break;
      case 'suck': sx *= 1 - 0.9 * p; sy *= 1 - 0.9 * p; op *= 1 - p * p; blur += 10 * p; break;
      case 'left': tx -= 640 * p; sx *= 1 + 1.1 * p; op *= 1 - p; blur += 18 * p; break;
      case 'fade': op *= 1 - p; blur += 8 * p; break;
    }
  }
  return { tx, ty, sx, sy, op, blur };
}
function updateText(t) {
  for (const W_ of WORDS) {
    const { el: e, line: L, w } = W_;
    const st = wordState(t, w.t, w.enter || L.enter || 'drop', L.out, L.outType || 'up', w.dur || L.dur);
    if (!st || st.op <= 0.001) { e.style.opacity = 0; continue; }
    e.style.opacity = st.op.toFixed(3);
    e.style.transform = `translate(${st.tx.toFixed(1)}px, ${st.ty.toFixed(1)}px) scale(${st.sx.toFixed(4)}, ${st.sy.toFixed(4)})`;
    const blur = st.blur > 0.3 ? `blur(${st.blur.toFixed(1)}px) ` : '';
    e.style.filter = blur + (W_.gold ? GOLD_SHADOW : WHITE_SHADOW);
  }
  // top shade keeps captions readable over the set
  const anyText = WORDS.some(x => x.el.style.opacity > 0.01);
  const shade = document.getElementById('shade');
  shade.style.opacity = '1';
}
function fitLines() {
  for (const { div, L } of LINES) {
    for (const s of div.children) { s.style.transform = 'none'; s.style.opacity = 1; s.style.filter = 'none'; }
    const maxW = L.maxW || 960;
    if (div.scrollWidth > maxW) div.style.fontSize = (L.size * maxW / div.scrollWidth).toFixed(1) + 'px';
    const r = [...div.children].reduce((a, s) => a + s.getBoundingClientRect().width, 0);
    if (r > maxW) div.style.fontSize = (parseFloat(div.style.fontSize) * maxW / r).toFixed(1) + 'px';
  }
}

// logo on black: soft wipe + slow light pass
function updateLogo(t) {
  const lg = document.getElementById('logo');
  const p = seg(t, outro - 0.05, outro + 1.2, E.outExpo);
  lg.style.opacity = seg(t, outro - 0.1, outro + 0.3).toFixed(3);
  lg.style.transform = `translateX(-50%) scale(${(1.12 - 0.12 * p).toFixed(4)})`;
  lg.style.clipPath = `inset(${(100 - 100 * seg(t, outro - 0.05, outro + 0.8, E.outExpo)).toFixed(2)}% 0 0 0)`;
  const glow = 6 + 26 * Math.exp(-Math.max(0, t - outro) / 0.6) * (t >= outro ? 1 : 0);
  lg.style.filter = `drop-shadow(0 0 ${glow.toFixed(1)}px rgba(255,215,150,.55))`;
  const sh = document.getElementById('shine');
  const sp = seg(t, outro + 0.5, outro + 2.0, E.inOut);
  sh.style.opacity = (sp > 0 && sp < 1 ? 1 : 0).toString();
  sh.style.backgroundPosition = `${(100 - sp * 100).toFixed(1)}% 0`;
}

// ------------------------------------------------------------------ main seek
function seek(t) {
  layout(t);
  applyTrack(flyerA, flyerATrack, t); applyTrack(flyerB, flyerBTrack, t);
  updateScreens(t);
  updateCamera(t);
  scene.updateMatrixWorld(true);
  updateLights(t);
  updateSVG(t);
  updateText(t);
  updateLogo(t);
  renderer.render(scene, camera);
}

for (const f of ['900 100px Heebo', '800 100px Heebo', '300 100px Heebo', '700 100px Frank', '500 100px Frank', '600 100px Cormorant', '800 100px HeeboLatin'])
  await document.fonts.load(f, 'אבג ABH abc');
await document.fonts.ready;
await new Promise(r => { const i = document.getElementById('logo'); i.complete ? r() : (i.onload = r); });
fitLines();
window.seek = seek;
window.TIMELINE = TL;
window.READY = true;
seek(0);
