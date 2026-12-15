// "בלעדיות" explainer — pure motion graphics, 58.75s, 96 BPM (beat 0.625s). No invented facts.
// Story: hook → common belief → the mess of 10 ads → the cost → the turn: exclusivity → 6 benefits → ABH → CTA.
const H = [33.75, 35.625, 37.5, 39.375, 41.25, 43.125];   // check-mark beats (timeline.check_hits)
const w = (txt, t, extra = {}) => ({ txt, t, ...extra });
const words = (s, t0, step = 0.15, extra = {}) => s.split(' ').map((x, i) => w(x, +(t0 + i * step).toFixed(3), extra));

export const CAPTIONS = [
  // 1 HOOK (frame 1 already shows the question — it is the WhatsApp preview)
  { y: 330, size: 150, enter: 'none', out: 4.7, outType: 'up', words: [w('רוצים', 0), w('למכור', 0), w('דירה?', 0, { cls: 'serif gold' })] },
  { y: 560, size: 66, cls: 'light', enter: 'fade', out: 4.7, outType: 'up', words: words('לפני שאתם נותנים אותה', 1.875, 0.125) },
  { y: 650, size: 112, enter: 'drop', out: 4.7, outType: 'up', words: [w('לעשרה', 2.5), w('מתווכים —', 3.125)] },
  { y: 800, size: 150, cls: 'serif gold', enter: 'stretch', out: 4.7, outType: 'zoomout', words: [w('תנו', 3.75), w('לנו', 3.75), w('דקה.', 4.06)] },
  // 2 BELIEF
  { y: 320, size: 66, cls: 'light', enter: 'fade', out: 7.75, outType: 'up', words: words('רוב בעלי הדירות חושבים:', 5.0, 0.1) },
  { y: 420, size: 120, enter: 'drop', out: 7.75, outType: 'up', words: [w('״כמה', 5.625), w('שיותר', 5.94), w('מתווכים', 6.25)] },
  { y: 570, size: 130, cls: 'serif gold', enter: 'stretch', out: 7.75, outType: 'up', words: [w('=', 6.875), w('יותר', 6.875), w('קונים״', 7.0)] },
  { y: 360, size: 104, enter: 'fade', out: 9.75, outType: 'up', words: [w('נשמע', 8.125), w('הגיוני.', 8.3)] },
  { y: 520, size: 150, cls: 'serif gold', enter: 'zoom', out: 9.75, outType: 'zoomout', words: [w('בפועל —', 8.75), w('זה', 9.06), w('הפוך.', 9.2)] },
  // 3 THE MESS
  { y: 300, size: 110, enter: 'drop', out: 12.3, outType: 'up', words: [w('הדירה', 10.0), w('שלכם', 10.3), w('מופיעה', 10.6)] },
  { y: 440, size: 140, cls: 'serif gold', enter: 'stretch', out: 12.3, outType: 'up', words: [w('בעשר', 11.25), w('מודעות.', 11.56)] },
  { y: 330, size: 130, enter: 'side', out: 14.8, outType: 'left', words: [w('בעשרה', 12.5), w('מחירים', 12.81), w('שונים.', 13.125, { cls: 'serif gold' })] },
  { y: 300, size: 110, enter: 'drop', out: 17.3, outType: 'up', words: [w('עם', 15.0), w('תמונות', 15.3), w('ותיאורים', 15.6), w('אחרים.', 15.94, { cls: 'serif gold' })] },
  { y: 300, size: 120, enter: 'drop', out: 19.8, outType: 'up', words: [w('הקונה', 17.5), w('רואה', 17.8), w('בלגן —', 18.125)] },
  { y: 450, size: 140, cls: 'serif gold', enter: 'stretch', out: 19.8, outType: 'up', words: [w('ומתחיל', 18.75), w('לחשוד.', 19.06)] },
  { y: 300, size: 120, enter: 'drop', out: 22.3, outType: 'up', words: [w('ומי', 20.0), w('שחושד —', 20.3)] },
  { y: 450, size: 150, cls: 'serif gold', enter: 'zoom', out: 22.3, outType: 'up', words: [w('מוריד', 20.94), w('מחיר.', 21.25)] },
  // 4 THE COST
  { y: 320, size: 112, enter: 'drop', out: 24.15, outType: 'up', words: [...words('ואף אחד לא באמת', 22.5, 0.15), w('אחראי.', 23.44, { cls: 'serif gold' })] },
  { y: 320, size: 112, enter: 'drop', out: 26.0, outType: 'up', words: [...words('אף אחד לא בונה', 24.375, 0.15), w('אסטרטגיה.', 25.3, { cls: 'serif gold' })] },
  { y: 300, size: 116, enter: 'drop', out: 27.9, outType: 'up', words: words('אף אחד לא נלחם', 26.25, 0.15) },
  { y: 450, size: 140, cls: 'serif gold', enter: 'stretch', out: 27.9, outType: 'up', words: [w('על', 26.875), w('המחיר', 26.875), w('שלכם.', 27.19)] },
  { y: 300, size: 116, enter: 'drop', out: 29.7, outType: 'fade', words: words('כל אחד רק ממהר', 28.125, 0.15) },
  { y: 450, size: 130, cls: 'serif gold', enter: 'stretch', out: 29.7, outType: 'fade', words: [w('לסגור', 28.75), w('לפני', 28.9), w('השני.', 29.06)] },
  // 5 THE TURN
  { y: 560, size: 80, cls: 'light', enter: 'fade', out: 30.95, outType: 'fade', words: words('יש דרך אחרת.', 30.0, 0.15) },
  { y: 470, size: 230, cls: 'serif gold', enter: 'zoom', out: 32.25, outType: 'up', dur: 0.22, words: [w('בלעדיות.', 31.25)] },
  // 6 BENEFITS (right-aligned checklist, a gold check draws on each beat)
  { y: 330, size: 80, cls: 'light', enter: 'fade', out: 44.6, outType: 'fade', words: words('בבלעדיות — אחד אחראי על הכל:', 32.5, 0.1) },
  ...['מחיר נכון מההתחלה', 'צילום והצגה ברמה גבוהה', 'חשיפה רחבה וממוקדת', 'סינון קונים רציניים', 'משא ומתן מעמדה חזקה', 'עדכון שוטף לאורך כל הדרך']
    .map((s, i) => ({ y: 520 + i * 172, size: 92, align: 'right', right: 175, enter: 'side', out: 44.6, outType: 'fade',
      words: s.split(' ').map((x, j) => w(x, H[i], { cls: j === 0 ? 'serif gold' : 'serif' })) })),
  // 7 ABH
  { y: 470, size: 118, enter: 'zoom', out: 50.95, outType: 'up', words: [w('ABH REAL ESTATE', 45.0, { cls: 'latin gold' })] },
  { y: 690, size: 70, cls: 'light', enter: 'fade', out: 50.95, outType: 'fade', words: words('כל נכס בבלעדיות מקבל:', 46.25, 0.1) },
  { y: 880, size: 112, enter: 'side', out: 50.95, outType: 'fade', words: words('תוכנית שיווק אישית', 47.5, 0.12) },
  { y: 1045, size: 112, enter: 'side', out: 50.95, outType: 'fade', words: words('הצגה יוקרתית', 48.75, 0.12) },
  { y: 1210, size: 100, cls: 'serif gold', enter: 'side', out: 50.95, outType: 'fade', words: words('ליווי אישי עד החתימה', 50.0, 0.1), size2: 1 },
  // 8 CTA
  { y: 560, size: 74, cls: 'light', enter: 'fade', out: 54.6, outType: 'up', words: words('בלעדיות זה לא לוותר על שליטה —', 51.25, 0.1) },
  { y: 700, size: 124, enter: 'drop', out: 54.6, outType: 'up', words: words('זה לתת לנכס שלכם', 52.5, 0.12) },
  { y: 870, size: 150, cls: 'serif gold', enter: 'stretch', out: 54.6, outType: 'zoomout', words: [w('מישהו', 53.125), w('שנלחם', 53.44), w('עליו.', 53.75)] },
  { y: 1170, size: 100, enter: 'rise', out: null, words: [w('שוקלים', 55.625), w('למכור?', 55.94, { cls: 'serif gold' })] },
  { y: 1310, size: 54, cls: 'light', enter: 'fade', out: null, words: words('בואו נבנה לדירה שלכם תוכנית שיווק.', 56.25, 0.06) },
  { y: 1400, size: 72, enter: 'stretch', out: null, words: [w('WhatsApp  053-493-9277', 56.875, { cls: 'url gold' })] },
  { y: 1510, size: 46, cls: 'light', enter: 'fade', out: null, words: words('הנכס שלכם, המשימה שלנו.', 57.5, 0.06) },
];

// ---------------------------------------------------------------- graphics
const G = {};
const CX = 540, CY = 1330;                       // graphics centre (lower part, under the text)
const RING = Array.from({ length: 10 }, (_, i) => {
  const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
  return [CX + Math.cos(a) * 400, CY + Math.sin(a) * 300];
});
const housePath = (x, y, s) =>                 // simple line-art house, (x,y) centre, s size
  `M ${x - s * .5} ${y + s * .45} L ${x - s * .5} ${y - s * .05} L ${x} ${y - s * .5} L ${x + s * .5} ${y - s * .05} L ${x + s * .5} ${y + s * .45} Z ` +
  `M ${x - s * .14} ${y + s * .45} L ${x - s * .14} ${y + s * .12} L ${x + s * .14} ${y + s * .12} L ${x + s * .14} ${y + s * .45}`;

export const SCENE = {
  flashes: [31.25, 45.0, 55.0],
  logo: 55.0,
  grid(t) { return t < 5 ? 1 : t < 30 ? 0.6 : t < 32.5 ? 0.2 : 0.5; },
  beam(t) {
    const { seg } = SCENE._api;
    let b = 0.55 + 0.25 * seg(t, 0, 2);
    if (t > 22.5 && t < 30) b *= 0.55 + 0.25 * Math.abs(Math.sin(t * 9)) * seg(t, 26, 29.9);   // flicker in "the cost"
    if (t >= 30 && t < 31.25) b *= 0.15;
    if (t >= 31.25) b = 0.9;
    return b;
  },
  glow(t) { return t > 22.5 && t < 31.25 ? 0.45 : 1; },

  build(api) {
    SCENE._api = api;
    const { el, prepDraw } = api;
    const S = { fill: 'none', stroke: 'url(#gold)', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
    // 1) skyline technical drawing
    G.sky = el('g');
    const bld = [[300, 1700, 170, 420], [470, 1700, 170, 560], [640, 1700, 150, 360], [790, 1700, 120, 270]];
    G.skyPaths = [];
    for (const [x, y, wd, ht] of bld) {
      G.skyPaths.push(prepDraw(el('path', { d: `M ${x} ${y} L ${x} ${y - ht} L ${x + wd} ${y - ht} L ${x + wd} ${y}`, ...S }, G.sky)));
      for (let r = 1; r * 55 < ht - 30; r++) for (let c = 0; c < 3; c++)
        G.skyPaths.push(prepDraw(el('rect', { x: x + 22 + c * (wd - 44) / 3, y: y - ht + r * 55, width: (wd - 44) / 3 - 14, height: 26, ...S, 'stroke-width': 1.5 }, G.sky)));
    }
    G.skyPaths.push(prepDraw(el('path', { d: 'M 200 1700 L 880 1700', ...S, 'stroke-width': 2 }, G.sky)));
    G.dim = prepDraw(el('path', { d: 'M 255 1700 L 255 1140 M 245 1140 L 265 1140 M 245 1700 L 265 1700', ...S, 'stroke-width': 1.2, opacity: .6 }, G.sky));
    // 2) house + agent badges
    G.house = el('g');
    G.houseIcon = prepDraw(el('path', { d: housePath(CX, CY, 230), ...S, 'stroke-width': 5 }, G.house));
    G.badges = RING.map(([x, y]) => {
      const g = el('g', {}, G.house);
      el('circle', { cx: x, cy: y, r: 46, fill: '#14110c', stroke: 'url(#gold)', 'stroke-width': 2.5 }, g);
      el('circle', { cx: x, cy: y - 12, r: 11, fill: 'none', stroke: '#e8cf96', 'stroke-width': 3 }, g);
      el('path', { d: `M ${x - 20} ${y + 24} Q ${x} ${y - 2} ${x + 20} ${y + 24}`, fill: 'none', stroke: '#e8cf96', 'stroke-width': 3 }, g);
      return g;
    });
    G.x10 = el('text', { x: CX, y: CY + 230, 'text-anchor': 'middle', 'font-family': 'HeeboLatin', 'font-weight': 800, 'font-size': 64, fill: 'url(#gold)' }, G.house);
    G.x10.textContent = '×10';
    // 3) central listing card + 10 ad cards
    G.mess = el('g');
    G.center = el('g', {}, G.mess);
    el('rect', { x: CX - 150, y: CY - 170, width: 300, height: 340, rx: 26, fill: 'url(#card)', stroke: 'url(#gold)', 'stroke-width': 3 }, G.center);
    el('path', { d: housePath(CX, CY - 40, 150), ...S, 'stroke-width': 4 }, G.center);
    G.cPrice = el('rect', { x: CX - 100, y: CY + 95, width: 200, height: 26, rx: 13, fill: 'url(#gold)' }, G.center);
    G.arrow = el('path', { d: `M ${CX + 190} ${CY - 60} L ${CX + 190} ${CY + 80} M ${CX + 160} ${CY + 50} L ${CX + 190} ${CY + 82} L ${CX + 220} ${CY + 50}`, ...S, 'stroke-width': 6 }, G.mess);
    prepDraw(G.arrow);
    G.cards = RING.map(([x, y], i) => {
      const g = el('g', {}, G.mess);
      const r = el('rect', { x: -70, y: -88, width: 140, height: 176, rx: 14, fill: 'url(#card)', stroke: 'rgba(226,194,127,.75)', 'stroke-width': 2 }, g);
      const img = el('rect', { x: -56, y: -74, width: 112, height: 78, rx: 8, fill: '#3a3022' }, g);
      el('path', { d: housePath(0, -36, 46), fill: 'none', stroke: 'rgba(240,220,170,.6)', 'stroke-width': 2 }, g);
      el('rect', { x: -56, y: 18, width: 112, height: 9, rx: 4, fill: 'rgba(255,255,255,.18)' }, g);
      el('rect', { x: -56, y: 34, width: 80, height: 9, rx: 4, fill: 'rgba(255,255,255,.12)' }, g);
      const sh = el('text', { x: 40, y: 72, 'text-anchor': 'middle', 'font-family': 'HeeboLatin', 'font-weight': 800, 'font-size': 26, fill: '#e8cf96' }, g); sh.textContent = '₪';
      const price = el('rect', { x: -56, y: 56, width: 70, height: 20, rx: 10, fill: 'url(#gold)' }, g);
      const q = el('text', { x: 0, y: -108, 'text-anchor': 'middle', 'font-family': 'Frank', 'font-weight': 700, 'font-size': 56, fill: 'url(#gold)' }, g); q.textContent = '?';
      return { g, r, img, price, q, x, y, i };
    });
    // 5) converging lines + key emblem
    G.turn = el('g');
    G.rays = RING.map(([x, y]) => prepDraw(el('path', { d: `M ${x} ${y} L ${CX} ${CY - 60}`, ...S, 'stroke-width': 2 }, G.turn)));
    G.key = el('g', {}, G.turn);
    G.keyRing = prepDraw(el('circle', { cx: CX, cy: CY - 60, r: 150, ...S, 'stroke-width': 5 }, G.key));
    G.keyRing2 = el('circle', { cx: CX, cy: CY - 60, r: 128, fill: 'none', stroke: 'rgba(226,194,127,.35)', 'stroke-width': 1.5 }, G.key);
    G.keyIcon = prepDraw(el('path', {
      d: `M ${CX - 70} ${CY - 60} m -26 0 a 26 26 0 1 0 52 0 a 26 26 0 1 0 -52 0 M ${CX - 44} ${CY - 60} L ${CX + 78} ${CY - 60} M ${CX + 40} ${CY - 60} L ${CX + 40} ${CY - 28} M ${CX + 64} ${CY - 60} L ${CX + 64} ${CY - 34}`,
      ...S, 'stroke-width': 7 }, G.key));
    // 6) checklist marks (right side)
    G.checks = H.map((h, i) => {
      const cy = 520 + i * 172 + 60, cx = 975;
      const c = prepDraw(el('circle', { cx, cy, r: 34, ...S, 'stroke-width': 3 }));
      const k = prepDraw(el('path', { d: `M ${cx - 15} ${cy + 1} L ${cx - 4} ${cy + 13} L ${cx + 17} ${cy - 12}`, ...S, 'stroke-width': 5 }));
      return { c, k, h };
    });
    // 7) luxury frame for the ABH section
    G.frame = prepDraw(el('rect', { x: 60, y: 845, width: 960, height: 560, rx: 24, ...S, 'stroke-width': 2 }));
    G.rule1 = prepDraw(el('path', { d: 'M 240 650 L 840 650', ...S, 'stroke-width': 1.5 }));
  },

  update(t, api) {
    const { seg, E, draw, setA, clamp, lerp, hash } = api;
    // 1 skyline draws, then sinks away
    const skyOn = 1 - seg(t, 4.4, 5.0);
    G.sky.setAttribute('opacity', skyOn.toFixed(3));
    G.skyPaths.forEach((p, i) => draw(p, seg(t, 0.02 + (i % 23) * 0.12, 1.6 + (i % 23) * 0.12, E.out)));
    draw(G.dim, seg(t, 1.5, 3.0));
    // 2 house + 10 agents (belief), badges turn dim on "בפועל — זה הפוך"
    const hOn = seg(t, 5.0, 5.4) * (1 - seg(t, 9.6, 10.0));
    G.house.setAttribute('opacity', hOn.toFixed(3));
    draw(G.houseIcon, seg(t, 5.0, 6.0, E.out));
    G.badges.forEach((b, i) => {
      const a = 5.6 + i * 0.18, p = seg(t, a, a + 0.3, E.outBack);
      const shake = t > 8.75 ? Math.sin(t * 40 + i) * 6 * (1 - seg(t, 8.75, 9.5)) : 0;
      setA(b, { opacity: (p * (t > 8.75 ? lerp(1, 0.35, seg(t, 8.75, 9.2)) : 1)).toFixed(3),
                transform: `translate(${shake.toFixed(1)} 0) translate(${RING[i][0]} ${RING[i][1]}) scale(${(0.2 + 0.8 * p).toFixed(3)}) translate(${-RING[i][0]} ${-RING[i][1]})` });
    });
    G.x10.setAttribute('opacity', (seg(t, 7.3, 7.6) * (1 - seg(t, 8.75, 9.0))).toFixed(3));
    // 3 the mess
    const mOn = seg(t, 10.0, 10.3) * (1 - seg(t, 29.6, 30.0));
    G.mess.setAttribute('opacity', mOn.toFixed(3));
    const centerDim = lerp(1, 0.35, seg(t, 22.5, 29.5));
    G.center.setAttribute('opacity', centerDim.toFixed(3));
    const priceW = 200 * lerp(1, 0.45, seg(t, 20.9, 21.6, E.outBack));
    setA(G.cPrice, { width: priceW.toFixed(1), x: (CX - 100).toFixed(1) });
    draw(G.arrow, seg(t, 21.0, 21.5, E.out)); G.arrow.setAttribute('opacity', (1 - seg(t, 23.5, 24.5)).toFixed(3));
    G.cards.forEach(c => {
      const a = 10.3 + c.i * 0.13, p = seg(t, a, a + 0.55, E.outBack);
      const x = lerp(CX, c.x, p), y = lerp(CY, c.y, p);
      let rot = (hash(c.i + 5) - 0.5) * 16 * p, jx = 0, jy = 0;
      if (t > 17.5 && t < 22.5) { jx = Math.sin(t * 23 + c.i * 3) * 5; jy = Math.cos(t * 19 + c.i) * 4; rot += Math.sin(t * 7 + c.i) * 4; }
      const fade = 1 - seg(t, 22.6 + c.i * 0.38, 22.9 + c.i * 0.38);       // cards disappear one by one ("nobody responsible")
      setA(c.g, { transform: `translate(${(x + jx).toFixed(1)} ${(y + jy).toFixed(1)}) rotate(${rot.toFixed(2)}) scale(${(0.3 + 0.7 * p).toFixed(3)})`, opacity: (p * fade).toFixed(3) });
      // different prices (bars change length on beats from 12.5)
      const k = Math.floor(Math.max(0, t - 12.5) / 0.625);
      const pw = t >= 12.5 ? 40 + 70 * hash(c.i * 13 + k * 7) : 70;
      setA(c.price, { width: pw.toFixed(1), opacity: t >= 12.5 ? 1 : 0.35 });
      // different photos/descriptions from 15.0
      const shade = t >= 15.0 ? ['#3a3022', '#22303a', '#3a2228', '#2b3a22', '#3a3a3a', '#2a2238', '#38301a', '#1f3433', '#3b2a1f', '#26262e'][(c.i + Math.floor((t - 15) / 1.25)) % 10] : '#3a3022';
      c.img.setAttribute('fill', shade);
      // question marks (buyer suspicion) from 17.5
      const q = seg(t, 17.5 + c.i * 0.06, 17.8 + c.i * 0.06, E.outBack) * (1 - seg(t, 22.3, 22.6));
      setA(c.q, { opacity: q.toFixed(3), transform: `translate(0 ${(Math.sin(t * 4 + c.i) * 6).toFixed(1)})` });
    });
    // 5 the turn: rays converge, key emblem appears on the hit
    const turnOn = seg(t, 29.9, 30.1) * (1 - seg(t, 44.6, 44.9));
    G.turn.setAttribute('opacity', turnOn.toFixed(3));
    G.rays.forEach((r, i) => { draw(r, seg(t, 30.0 + i * 0.05, 31.25, E.in)); r.setAttribute('opacity', (1 - seg(t, 31.25, 31.6)).toFixed(3)); });
    draw(G.keyRing, seg(t, 31.2, 31.9, E.outExpo)); draw(G.keyIcon, seg(t, 31.3, 32.0, E.out));
    const ks = 1 + 0.25 * Math.exp(-Math.max(0, t - 31.25) / 0.2) * (t >= 31.25 ? 1 : 0);
    const mv = seg(t, 32.3, 33.2, E.inOut);                 // key glides down and rests under the checklist
    const kx = CX, ky = lerp(CY - 60, 1640, mv), kscale = ks * lerp(1, 0.5, mv);
    const kop = seg(t, 31.2, 31.3) * (1 - seg(t, 44.6, 44.9));
    setA(G.key, { opacity: kop.toFixed(3), transform: `translate(${kx} ${ky}) scale(${kscale.toFixed(3)}) translate(${-CX} ${-(CY - 60)})` });
    G.keyRing2.setAttribute('opacity', (0.35 * seg(t, 31.5, 32)).toFixed(3));
    // 6 checklist
    G.checks.forEach(({ c, k, h }) => {
      const on = 1 - seg(t, 44.6, 44.9);
      draw(c, seg(t, h - 0.3, h + 0.1, E.out)); draw(k, seg(t, h, h + 0.25, E.out));
      c.setAttribute('opacity', on.toFixed(3)); k.setAttribute('opacity', on.toFixed(3));
    });
    // 7 ABH frame
    draw(G.frame, seg(t, 46.25, 47.6, E.inOut)); G.frame.setAttribute('opacity', (1 - seg(t, 50.95, 51.25)).toFixed(3));
    draw(G.rule1, seg(t, 45.3, 46.0, E.out)); G.rule1.setAttribute('opacity', (seg(t, 45.0, 45.3) * (1 - seg(t, 50.95, 51.25))).toFixed(3));
  },
};
