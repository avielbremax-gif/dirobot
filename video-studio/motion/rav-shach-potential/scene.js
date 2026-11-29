// HaRav Shach garden apartment — "4 options to add value". 25s, 96 BPM (beat 0.625). Stylized plan, for illustration only.
// Options (from Aviel): 1) ~40 m² unit with private entrance  2) extend the house toward the yard
//                       3) merge the storage room into the house  4) open a space under the yard (unit / office), from the street side
const w = (txt, t, extra = {}) => ({ txt, t, ...extra });
const words = (s, t0, step = 0.15, extra = {}) => s.split(' ').map((x, i) => w(x, +(t0 + i * step).toFixed(3), extra));
const GOLD = { cls: 'serif gold' };
const O = [2.5, 6.25, 10.0, 13.75];          // option entrances (on the beat)

export const CAPTIONS = [
  { y: 300, size: 150, enter: 'none', out: 2.25, outType: 'up', words: [w('דירת', 0), w('גן', 0, GOLD), w('ברב', 0), w('ש״ך', 0)] },
  { y: 480, size: 104, cls: 'serif gold', enter: 'slam', out: 2.25, outType: 'up', words: [w('עם', 1.25), w('פוטנציאל', 1.25), w('השבחה', 1.56, { ul: true })] },
  // option 1
  { y: 290, size: 70, cls: 'light', enter: 'track', out: 6.0, outType: 'up', words: [w('אפשרות 1', O[0])] },
  { y: 390, size: 124, enter: 'slam', out: 6.0, outType: 'up', words: [w('יחידה', O[0] + 0.3), w('של', O[0] + 0.45), w('כ-40', O[0] + 0.6, GOLD), w('מ״ר', O[0] + 0.75, GOLD)] },
  { y: 560, size: 96, cls: 'serif gold', enter: 'flip', out: 6.0, outType: 'up', words: [w('עם', 3.75), w('כניסה', 3.9), w('פרטית', 4.05, { ul: true })] },
  // option 2
  { y: 290, size: 70, cls: 'light', enter: 'track', out: 9.75, outType: 'up', words: [w('אפשרות 2', O[1])] },
  { y: 390, size: 124, enter: 'slam', out: 9.75, outType: 'up', words: [w('הרחבת', O[1] + 0.3), w('הבית', O[1] + 0.45)] },
  { y: 560, size: 104, cls: 'serif gold', enter: 'flip', out: 9.75, outType: 'up', words: [w('לכיוון', 7.5), w('החצר', 7.7, { ul: true })] },
  // option 3
  { y: 290, size: 70, cls: 'light', enter: 'track', out: 13.5, outType: 'up', words: [w('אפשרות 3', O[2])] },
  { y: 390, size: 124, enter: 'slam', out: 13.5, outType: 'up', words: [w('צירוף', O[2] + 0.3), w('המחסן', O[2] + 0.45, GOLD)] },
  { y: 560, size: 104, cls: 'serif gold', enter: 'flip', out: 13.5, outType: 'up', words: [w('לחלק', 11.25), w('מהבית', 11.45, { ul: true })] },
  // option 4
  { y: 290, size: 70, cls: 'light', enter: 'track', out: 18.5, outType: 'up', words: [w('אפשרות 4', O[3])] },
  { y: 390, size: 118, enter: 'slam', out: 18.5, outType: 'up', words: [w('חלל', O[3] + 0.3), w('מתחת', O[3] + 0.45), w('לחצר', O[3] + 0.6, GOLD)] },
  { y: 560, size: 84, cls: 'serif', enter: 'flip', out: 18.5, outType: 'up', words: [w('ליחידה', 15.0), w('או', 15.15), w('לחדר', 15.3), w('עבודה', 15.45, GOLD)] },
  { y: 680, size: 60, cls: 'light', enter: 'track', out: 18.5, outType: 'up', words: words('עם כניסה מצד הרחוב', 16.25, 0.1) },
  // summary
  { y: 330, size: 140, enter: 'slam', out: 21.0, outType: 'up', words: [w('דירה', 18.75), w('אחת.', 18.9)] },
  { y: 500, size: 160, cls: 'serif gold', enter: 'slam', out: 21.0, outType: 'zoomout', words: [w('4', 19.375, { cls: 'url gold' }), w('אפשרויות.', 19.53, { ul: true })] },
  // CTA
  { y: 1190, size: 92, enter: 'slam', out: null, words: [w('לפרטים', 21.875), w('ולתיאום', 22.03), w('סיור', 22.19, GOLD)] },
  { y: 1320, size: 84, enter: 'stretch', out: null, words: [w('WhatsApp  053-493-9277', 22.5, { cls: 'url gold' })] },
  { y: 1760, size: 34, cls: 'light', enter: 'fade', out: null, words: words('להמחשה בלבד · בכפוף להיתרים ואישורים', 23.125, 0.03) },
];

// ---------------------------------------------------------------- stylized plan (canvas coords)
const G = {};
const R = {                                   // rooms (x, y, w, h)
  store: [130, 1010, 100, 600],
  kitchen: [260, 1010, 190, 250], mamad: [450, 1010, 150, 190], bath: [600, 1010, 90, 190],
  bed1: [690, 1010, 220, 290], living: [260, 1260, 330, 350], bed2: [590, 1300, 320, 310],
  hall: [450, 1200, 240, 100],
};
const UNIT = [600, 1010, 310, 290];           // option 1 zone (bedroom wing incl. bath) — illustrative
const YARD = [260, 1610, 650, 170];           // private garden (south)
const SIDEYARD = [910, 1010, 70, 600];

export const SCENE = {
  flashes: [13.75, 18.75, 21.25],
  logo: 21.25,
  grid(t) { return 1; },
  beam(t) { return t < 21.25 ? 0.6 : 0.9; },
  glow(t) { return 1; },
  zoom(t) {
    const cuts = [0, ...O, 18.75, 21.25, 99];
    for (let i = 0; i < cuts.length - 1; i++) if (t >= cuts[i] && t < cuts[i + 1]) return 1 + 0.03 * Math.min(1, (t - cuts[i]) / (cuts[i + 1] - cuts[i]));
    return 1;
  },
  build(api) {
    SCENE._api = api;
    const { el, prepDraw } = api;
    const S = { fill: 'none', stroke: 'url(#goldU)', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
    const THIN = { fill: 'none', stroke: 'rgba(226,194,127,.55)', 'stroke-width': 1.6 };
    G.pen = el('circle', { r: 9, fill: '#fff4d8', filter: 'url(#soft)' });
    G.plan = el('g');
    // yard + side yard (hatched lightly)
    G.yard = el('rect', { x: YARD[0], y: YARD[1], width: YARD[2], height: YARD[3], fill: 'rgba(120,150,90,.10)', stroke: 'rgba(226,194,127,.35)', 'stroke-width': 1.5, 'stroke-dasharray': '10 8' }, G.plan);
    G.side = el('rect', { x: SIDEYARD[0], y: SIDEYARD[1], width: SIDEYARD[2], height: SIDEYARD[3], fill: 'rgba(120,150,90,.10)', stroke: 'rgba(226,194,127,.35)', 'stroke-width': 1.5, 'stroke-dasharray': '10 8' }, G.plan);
    G.yardTxt = el('text', { x: YARD[0] + YARD[2] * 0.78, y: YARD[1] + 110, 'text-anchor': 'middle', 'font-family': 'Heebo', 'font-weight': 300, 'font-size': 40, fill: '#cfe0b8' }, G.plan); G.yardTxt.textContent = 'חצר';
    // highlight fills (under the walls)
    const hl = (r) => el('rect', { x: r[0], y: r[1], width: r[2], height: r[3], fill: 'rgba(226,194,127,.28)', stroke: 'none', opacity: 0 }, G.plan);
    G.hUnit = hl(UNIT); G.hStore = hl(R.store); G.hExt = el('rect', { x: R.living[0], y: R.living[1] + R.living[3], width: R.living[2], height: 0, fill: 'rgba(226,194,127,.32)', opacity: 0 }, G.plan);
    // outer walls (house) + storage
    G.outer = prepDraw(el('path', { d: `M 260 1010 L 910 1010 L 910 1610 L 260 1610 Z`, ...S, 'stroke-width': 8 }, G.plan));
    G.storeWall = prepDraw(el('path', { d: `M 230 1010 L 130 1010 L 130 1610 L 230 1610`, ...S, 'stroke-width': 7 }, G.plan));
    G.sharedWall = prepDraw(el('path', { d: `M 245 1010 L 245 1610`, ...S, 'stroke-width': 9 }, G.plan));
    G.inner = [
      'M 450 1010 L 450 1200', 'M 600 1010 L 600 1200', 'M 690 1010 L 690 1300', 'M 260 1260 L 420 1260',
      'M 450 1200 L 690 1200', 'M 590 1300 L 910 1300', 'M 590 1300 L 590 1610', 'M 690 1300 L 690 1300',
    ].map(d => prepDraw(el('path', { d, ...S, 'stroke-width': 4 }, G.plan)));
    G.windows = [[300, 1010, 420, 1010], [740, 1010, 860, 1010], [910, 1080, 910, 1220], [910, 1380, 910, 1530], [300, 1610, 540, 1610], [640, 1610, 860, 1610]]
      .map(([a, b, c, d]) => prepDraw(el('path', { d: `M ${a} ${b} L ${c} ${d}`, fill: 'none', stroke: '#f6ebcd', 'stroke-width': 12, opacity: .3 }, G.plan)));
    G.labels = [['מטבח', 355, 1150], ['ממ״ד', 525, 1115], ['רחצה', 645, 1115], ['שינה', 800, 1165], ['סלון', 425, 1450], ['שינה', 750, 1470], ['מחסן', 180, 1320]]
      .map(([s, x, y]) => { const e = el('text', { x, y, 'text-anchor': 'middle', 'font-family': 'Heebo', 'font-weight': 300, 'font-size': 34, fill: '#e2dccf', opacity: 0 }, G.plan); e.textContent = s; return e; });
    G.labels[6].setAttribute('transform', 'rotate(-90 180 1320)');
    // option 1: dashed unit outline + private door + badge
    G.unitLine = prepDraw(el('rect', { x: UNIT[0] - 8, y: UNIT[1] - 8, width: UNIT[2] + 16, height: UNIT[3] + 16, rx: 10, fill: 'none', stroke: '#f6ebcd', 'stroke-width': 3, 'stroke-dasharray': '' }, G.plan));
    G.door = prepDraw(el('path', { d: 'M 910 1230 L 910 1290 M 910 1230 A 60 60 0 0 1 970 1290', fill: 'none', stroke: '#fff2d2', 'stroke-width': 4 }, G.plan));
    G.doorArrow = prepDraw(el('path', { d: 'M 1050 1260 L 985 1260 M 1005 1242 L 985 1260 L 1005 1278', ...S, 'stroke-width': 5 }, G.plan));
    G.unitTxt = el('text', { x: 755, y: 1240, 'text-anchor': 'middle', 'font-family': 'HeeboLatin', 'font-weight': 800, 'font-size': 48, fill: 'url(#gold)', opacity: 0, direction: 'ltr', 'unicode-bidi': 'bidi-override' }, G.plan); G.unitTxt.textContent = '~40 m²';
    // option 2: extension arrows toward the yard + new wall
    G.extArrows = [340, 425, 510].map(x => prepDraw(el('path', { d: `M ${x} 1580 L ${x} 1690 M ${x - 16} 1672 L ${x} 1692 L ${x + 16} 1672`, ...S, 'stroke-width': 5 }, G.plan)));
    G.extWall = prepDraw(el('path', { d: 'M 260 1610 L 260 1700 L 590 1700 L 590 1610', fill: 'none', stroke: '#fff2d2', 'stroke-width': 4, 'stroke-dasharray': '' }, G.plan));
    // badges 1-3 on plan
    const badge = (n, x, y) => { const g = el('g', { opacity: 0 }, G.plan); el('circle', { cx: x, cy: y, r: 30, fill: '#14110c', stroke: 'url(#gold)', 'stroke-width': 3 }, g);
      const tx = el('text', { x, y: y + 13, 'text-anchor': 'middle', 'font-family': 'HeeboLatin', 'font-weight': 800, 'font-size': 36, fill: 'url(#gold)' }, g); tx.textContent = n; return g; };
    G.b1 = badge('1', 755, 1060); G.b2 = badge('2', 425, 1740); G.b3 = badge('3', 180, 1060); G.b4 = badge('4', 840, 1740);
    // option 4: cross-section view (separate drawing)
    G.sec = el('g', { opacity: 0 });
    G.ground = prepDraw(el('path', { d: 'M 60 1290 L 760 1290 L 760 1560 L 1020 1560', ...S, 'stroke-width': 6 }, G.sec));        // yard level then step down to street
    G.houseSec = prepDraw(el('path', { d: 'M 120 1290 L 120 1020 L 430 1020 L 430 1290', ...S }, G.sec));
    G.roof = prepDraw(el('path', { d: 'M 100 1030 L 275 920 L 450 1030', ...S, 'stroke-width': 4 }, G.sec));
    G.space = el('rect', { x: 470, y: 1310, width: 280, height: 230, fill: 'rgba(226,194,127,.28)', opacity: 0 }, G.sec);
    G.spaceLine = prepDraw(el('rect', { x: 470, y: 1310, width: 280, height: 230, fill: 'none', stroke: '#fff2d2', 'stroke-width': 3 }, G.sec));
    G.secDoor = prepDraw(el('path', { d: 'M 750 1460 L 750 1560 M 750 1460 L 720 1460', fill: 'none', stroke: '#fff2d2', 'stroke-width': 5 }, G.sec));
    G.secArrow = prepDraw(el('path', { d: 'M 980 1510 L 790 1510 M 812 1492 L 790 1510 L 812 1528', ...S, 'stroke-width': 5 }, G.sec));
    G.secHatch = []; for (let i = 0; i < 14; i++) G.secHatch.push(el('line', { x1: 60 + i * 50, y1: 1290, x2: 40 + i * 50, y2: 1310, stroke: 'rgba(226,194,127,.6)', 'stroke-width': 2 }, G.sec));
    G.secTxt = [['חצר', 610, 1270], ['בית', 275, 1180], ['רחוב', 900, 1610]].map(([s, x, y]) => { const e = el('text', { x, y, 'text-anchor': 'middle', 'font-family': 'Heebo', 'font-weight': 300, 'font-size': 40, fill: '#e2dccf' }, G.sec); e.textContent = s; return e; });
  },

  update(t, api) {
    const { seg, E, draw, penAt, setA, lerp } = api;
    let pen = null;
    // plan visibility: on 0–13.6, hidden during the section view, back for the summary, off for CTA
    const planOn = (1 - seg(t, 13.5, 13.9)) + seg(t, 18.6, 18.9) * (1 - seg(t, 21.0, 21.3));
    G.plan.setAttribute('opacity', Math.min(1, planOn).toFixed(3));
    const po = seg(t, 0.02, 1.6, E.inOut); draw(G.outer, po); if (po > 0 && po < 1) pen = penAt(G.outer, po);
    draw(G.storeWall, seg(t, 0.8, 1.6)); draw(G.sharedWall, seg(t, 0.9, 1.5));
    G.inner.forEach((p, i) => draw(p, seg(t, 1.2 + i * 0.1, 1.7 + i * 0.1, E.out)));
    G.windows.forEach((p, i) => draw(p, seg(t, 1.6 + i * 0.08, 2.0 + i * 0.08)));
    G.labels.forEach((e, i) => e.setAttribute('opacity', seg(t, 1.8 + i * 0.06, 2.2 + i * 0.06).toFixed(3)));
    // option 1 — unit
    const u = seg(t, O[0], O[0] + 0.5, E.out);
    G.hUnit.setAttribute('opacity', (u * (t < 6.25 || t >= 18.75 ? 1 : 0.45)).toFixed(3));
    draw(G.unitLine, seg(t, O[0], O[0] + 0.9, E.inOut)); G.unitLine.setAttribute('opacity', (t < 6.25 || t >= 18.75 ? 1 : 0.35).toFixed(2));
    G.unitTxt.setAttribute('opacity', (seg(t, 3.0, 3.3) * (t < 6.25 || t >= 18.75 ? 1 : 0.4)).toFixed(3));
    const dp = seg(t, 3.75, 4.3, E.out); draw(G.door, dp); draw(G.doorArrow, seg(t, 3.9, 4.5, E.out));
    // option 2 — extension toward the yard
    const ex = seg(t, O[1] + 0.2, O[1] + 1.2, E.outBack);
    setA(G.hExt, { height: (90 * ex).toFixed(1), opacity: (ex > 0 ? (t < 10 || t >= 18.75 ? 1 : 0.45) : 0) });
    G.extArrows.forEach((a, i) => { draw(a, seg(t, O[1] + i * 0.12, O[1] + 0.5 + i * 0.12, E.out)); a.setAttribute('opacity', (t < 10 ? 1 : 0).toString()); });
    draw(G.extWall, seg(t, 7.5, 8.4, E.inOut));
    // option 3 — storage merges: shared wall fades, storage fills
    const m = seg(t, O[2] + 0.3, O[2] + 1.0);
    G.sharedWall.setAttribute('opacity', (1 - m).toFixed(3));
    G.hStore.setAttribute('opacity', (m * (t < 13.75 || t >= 18.75 ? 1 : 0.45)).toFixed(3));
    // badges
    G.b1.setAttribute('opacity', seg(t, O[0] + 0.2, O[0] + 0.5).toFixed(3));
    G.b2.setAttribute('opacity', seg(t, O[1] + 0.2, O[1] + 0.5).toFixed(3));
    G.b3.setAttribute('opacity', seg(t, O[2] + 0.2, O[2] + 0.5).toFixed(3));
    G.b4.setAttribute('opacity', seg(t, 18.9, 19.3).toFixed(3));
    const pulse = (g, a) => { const k = t >= a ? 1 + 0.25 * Math.exp(-(t - a) / 0.25) : 1; const c = g.firstChild; setA(g, { transform: `translate(${c.getAttribute('cx')} ${c.getAttribute('cy')}) scale(${k.toFixed(3)}) translate(${-c.getAttribute('cx')} ${-c.getAttribute('cy')})` }); };
    pulse(G.b1, O[0] + 0.2); pulse(G.b2, O[1] + 0.2); pulse(G.b3, O[2] + 0.2); pulse(G.b4, 18.9);
    // option 4 — cross-section
    const so = seg(t, 13.6, 14.0) * (1 - seg(t, 18.5, 18.8));
    G.sec.setAttribute('opacity', so.toFixed(3));
    const gp = seg(t, 13.75, 14.9, E.inOut); draw(G.ground, gp); if (gp > 0 && gp < 1) pen = penAt(G.ground, gp);
    draw(G.houseSec, seg(t, 14.2, 15.0)); draw(G.roof, seg(t, 14.6, 15.2));
    G.secHatch.forEach((h, i) => h.setAttribute('opacity', seg(t, 14.5 + i * 0.03, 14.7 + i * 0.03).toFixed(3)));
    const sp = seg(t, 15.0, 15.9, E.inOut); draw(G.spaceLine, sp); if (sp > 0 && sp < 1 && !pen) pen = penAt(G.spaceLine, sp);
    G.space.setAttribute('opacity', seg(t, 15.6, 16.2).toFixed(3));
    draw(G.secDoor, seg(t, 16.25, 16.7)); draw(G.secArrow, seg(t, 16.4, 17.0, E.out));
    G.secTxt.forEach((e, i) => e.setAttribute('opacity', seg(t, 14.8 + i * 0.2, 15.2 + i * 0.2).toFixed(3)));
    if (pen) setA(G.pen, { cx: pen[0].toFixed(1), cy: pen[1].toFixed(1), opacity: 1 }); else G.pen.setAttribute('opacity', 0);
  },
};
