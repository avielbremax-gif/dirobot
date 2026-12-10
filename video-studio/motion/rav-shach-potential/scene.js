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
  { y: 560, size: 90, cls: 'serif gold', enter: 'flip', out: 6.0, outType: 'up', words: [w('כניסה', 3.75), w('פרטית', 3.9, { ul: true }), w('ליד', 4.05, { cls: 'serif' }), w('המחסן', 4.2, { cls: 'serif' })] },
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

// ---------------------------------------------------------------- plan traced from Aviel's drawing (same orientation as his page)
// image coords of his plan (screenshot) → canvas: x 660..1720, y 560..1400  →  30..1050, 960..1768
const P = (ix, iy) => [30 + (ix - 660) * 0.962, 960 + (iy - 560) * 0.962];
const path = pts => 'M ' + pts.map(([x, y]) => P(x, y).map(v => v.toFixed(1)).join(' ')).join(' L ');
const G = {};
const HOUSE = [[920, 620], [1195, 620], [1195, 635], [1555, 635], [1555, 1145], [1330, 1145], [1330, 1340], [965, 1340], [965, 1160], [960, 1080], [820, 1080], [820, 735], [920, 735], [920, 620]];
const STORE = [[710, 735], [805, 735], [805, 1245], [710, 1245], [710, 735]];
const INNER = [
  [[1175, 620], [1175, 855]], [[920, 855], [1175, 855]],            // ממ"ד
  [[920, 735], [920, 860]], [[820, 860], [920, 860]],                 // service room
  [[1290, 635], [1290, 855]], [[1175, 855], [1290, 855]],           // bathroom
  [[1290, 930], [1555, 930]], [[1290, 855], [1290, 930]],           // bedroom 1
  [[1310, 930], [1310, 1145]],                                        // bedroom 2
  [[1125, 935], [1245, 935], [1245, 1030], [1125, 1030], [1125, 935]], // toilet
  [[1060, 860], [1060, 1060]], [[1190, 1040], [1330, 1040]],        // kitchen / living
];
const LBL = [['ממ״ד', 1048, 745], ['רחצה', 1232, 750], ['שינה', 1422, 790], ['שינה', 1432, 1045], ['מטבח', 940, 975], ['כביסה', 870, 805], ['סלון', 1150, 1215], ['שירותים', 1185, 990]];
const UNIT_BAND = [[700, 700], [700, 1290], [1380, 1290], [1380, 1385], [640, 1385], [640, 605], [870, 605], [870, 700], [700, 700]];   // space around the house (illustration)
const UNIT_DOOR = [760, 712];                                          // opening in the wall by the storage (outside the house)
const MAIN_DOOR = [965, 1110];                                         // house entrance — storage side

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
    G.pen = el('circle', { r: 9, fill: '#fff4d8', filter: 'url(#soft)' });
    G.plan = el('g');
    // yard all around the house
    const [yx0, yy0] = P(640, 585), [yx1, yy1] = P(1700, 1400);
    G.yard = el('rect', { x: yx0, y: yy0, width: yx1 - yx0, height: yy1 - yy0, rx: 18, fill: 'rgba(120,150,90,.10)', stroke: 'rgba(200,220,170,.45)', 'stroke-width': 2, 'stroke-dasharray': '12 9' }, G.plan);
    G.yardTxt = ['חצר', 'חצר'].map((s, i) => { const [x, y] = i ? P(1665, 760) : P(1530, 1388); const e = el('text', { x, y, 'text-anchor': 'middle', 'font-family': 'Heebo', 'font-weight': 300, 'font-size': 36, fill: '#cfe0b8' }, G.plan); e.textContent = s; if (i) e.setAttribute('transform', `rotate(-90 ${x} ${y})`); return e; });
    // highlights (under walls)
    G.hUnit = el('path', { d: path(UNIT_BAND) + ' Z', fill: 'rgba(226,194,127,.26)', opacity: 0 }, G.plan);
    G.hStore = el('path', { d: path(STORE) + ' Z', fill: 'rgba(226,194,127,.3)', opacity: 0 }, G.plan);
    const [lx0, ly0] = P(1555, 935), [, ly1] = P(1555, 1145);
    G.hExt = el('rect', { x: lx0, y: ly0, width: 0, height: ly1 - ly0, fill: 'rgba(226,194,127,.32)', opacity: 0 }, G.plan);
    // walls
    G.outer = prepDraw(el('path', { d: path(HOUSE), ...S, 'stroke-width': 8 }, G.plan));
    G.storeWall = prepDraw(el('path', { d: path(STORE), ...S, 'stroke-width': 6 }, G.plan));
    G.sharedWall = prepDraw(el('path', { d: path([[812, 735], [812, 1080]]), ...S, 'stroke-width': 9 }, G.plan));
    G.inner = INNER.map(pts => prepDraw(el('path', { d: path(pts), ...S, 'stroke-width': 4 }, G.plan)));
    const [mx, my] = P(...MAIN_DOOR);
    G.mainDoor = prepDraw(el('path', { d: `M ${mx} ${my} A 55 55 0 0 1 ${mx + 55} ${my + 55}`, fill: 'none', stroke: '#fff2d2', 'stroke-width': 3 }, G.plan));
    G.mainTxt = el('text', { x: mx - 70, y: my + 70, 'text-anchor': 'middle', 'font-family': 'Heebo', 'font-weight': 300, 'font-size': 28, fill: '#e2dccf' }, G.plan); G.mainTxt.textContent = 'כניסה';
    G.labels = LBL.map(([s, x, y]) => { const [cx, cy] = P(x, y); const e = el('text', { x: cx, y: cy, 'text-anchor': 'middle', 'font-family': 'Heebo', 'font-weight': 300, 'font-size': s.length > 4 ? 24 : 32, fill: '#e2dccf', opacity: 0 }, G.plan); e.textContent = s; return e; });
    const [sx, sy] = P(757, 990); G.storeTxt = el('text', { x: sx, y: sy, 'text-anchor': 'middle', 'font-family': 'Heebo', 'font-weight': 300, 'font-size': 32, fill: '#e2dccf', opacity: 0, transform: `rotate(-90 ${sx} ${sy})` }, G.plan); G.storeTxt.textContent = 'מחסן';
    // option 1: unit space around the house + wall opening by the storage
    G.unitLine = prepDraw(el('path', { d: path(UNIT_BAND), fill: 'none', stroke: '#f6ebcd', 'stroke-width': 3 }, G.plan));
    const [ux, uy] = P(...UNIT_DOOR);
    G.door = prepDraw(el('path', { d: `M ${ux - 40} ${uy} L ${ux + 40} ${uy} M ${ux - 40} ${uy} A 80 80 0 0 1 ${ux + 40} ${uy - 70}`, fill: 'none', stroke: '#fff2d2', 'stroke-width': 4 }, G.plan));
    G.doorArrow = prepDraw(el('path', { d: `M ${ux} ${uy - 150} L ${ux} ${uy - 30} M ${ux - 18} ${uy - 52} L ${ux} ${uy - 30} L ${ux + 18} ${uy - 52}`, ...S, 'stroke-width': 5 }, G.plan));
    const [utx, uty] = P(1040, 1370);
    G.unitTxt = el('text', { x: utx, y: uty + 8, 'text-anchor': 'middle', 'font-family': 'Heebo', 'font-weight': 800, 'font-size': 34, fill: 'url(#gold)', opacity: 0 }, G.plan); G.unitTxt.textContent = 'יחידה ~40 מ״ר';
    // option 2: extension from the living room into the yard
    G.extArrows = [975, 1040, 1105].map(iy => { const [x, y] = P(1520, iy); return prepDraw(el('path', { d: `M ${x} ${y} L ${x + 120} ${y} M ${x + 102} ${y - 16} L ${x + 122} ${y} L ${x + 102} ${y + 16}`, ...S, 'stroke-width': 5 }, G.plan)); });
    G.extWall = prepDraw(el('path', { d: path([[1555, 935], [1645, 935], [1645, 1145], [1555, 1145]]), fill: 'none', stroke: '#fff2d2', 'stroke-width': 4 }, G.plan));
    // badges
    const badge = (n, ix, iy) => { const [x, y] = P(ix, iy); const g = el('g', { opacity: 0 }, G.plan); el('circle', { cx: x, cy: y, r: 30, fill: '#14110c', stroke: 'url(#gold)', 'stroke-width': 3 }, g);
      const tx = el('text', { x, y: y + 13, 'text-anchor': 'middle', 'font-family': 'HeeboLatin', 'font-weight': 800, 'font-size': 36, fill: 'url(#gold)' }, g); tx.textContent = n; return g; };
    G.b1 = badge('1', 690, 640); G.b2 = badge('2', 1600, 880); G.b3 = badge('3', 757, 1160); G.b4 = badge('4', 1600, 1330);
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
    G.inner.forEach((p, i) => draw(p, seg(t, 1.1 + i * 0.08, 1.6 + i * 0.08, E.out)));
    draw(G.mainDoor, seg(t, 1.9, 2.3)); G.mainTxt.setAttribute('opacity', seg(t, 2.0, 2.3).toFixed(3));
    G.labels.forEach((e, i) => e.setAttribute('opacity', seg(t, 1.8 + i * 0.05, 2.2 + i * 0.05).toFixed(3)));
    G.storeTxt.setAttribute('opacity', seg(t, 2.1, 2.4).toFixed(3));
    // option 1 — wall by the storage opens, unit space around the house
    const dim1 = (t < 6.25 || t >= 18.75) ? 1 : 0.4;
    draw(G.doorArrow, seg(t, O[0], O[0] + 0.5, E.out)); draw(G.door, seg(t, O[0] + 0.3, O[0] + 0.8, E.out));
    const ul = seg(t, O[0] + 0.6, O[0] + 1.8, E.inOut); draw(G.unitLine, ul); if (ul > 0 && ul < 1) pen = penAt(G.unitLine, ul);
    G.unitLine.setAttribute('opacity', dim1.toFixed(2)); G.doorArrow.setAttribute('opacity', (t < 6.25 ? 1 : 0).toString());
    G.hUnit.setAttribute('opacity', (seg(t, O[0] + 1.4, O[0] + 2.0) * dim1).toFixed(3));
    G.unitTxt.setAttribute('opacity', (seg(t, 4.3, 4.7) * dim1).toFixed(3));
    // option 2 — extension toward the yard
    const ex = seg(t, O[1] + 0.2, O[1] + 1.2, E.outBack);
    setA(G.hExt, { width: (87 * ex).toFixed(1), opacity: (ex > 0 ? (t < 10 || t >= 18.75 ? 1 : 0.45) : 0) });
    G.extArrows.forEach((a, i) => { draw(a, seg(t, O[1] + i * 0.12, O[1] + 0.5 + i * 0.12, E.out)); a.setAttribute('opacity', (t < 10 ? 1 : 0).toString()); });
    draw(G.extWall, seg(t, 7.5, 8.4, E.inOut));
    // option 3 — storage joins the house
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
