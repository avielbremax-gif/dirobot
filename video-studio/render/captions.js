// End card agent: default Aviel; render with ?agent=yossi for Yossi Klein's version.
const AGENTS = {
  aviel: { name: ['אביאל', 'בן', 'הרוש'], phone: '053-493-9277' },
  yossi: { name: ['יוסי', 'קליין'], phone: '052-857-8901' },
};
const AGENT = AGENTS[new URLSearchParams(globalThis.location ? location.search : '').get('agent')] || AGENTS.aviel;
// Kinetic typography v2 — big, elegant, one clear message per moment.
// Each word lands at `t` seconds (100 BPM grid, beat = 0.6s). y = top of line in px (1080x1920).
// Lines are auto-shrunk to fit 960px. Keep text in y≈250–720 while a device is on screen.
// enter: drop | rise | zoom | side | stretch | fade   outType: up | down | shrink | zoomout | suck | left | fade
// `vo: 'phrase.word'` makes the word land exactly when it is spoken (render/vo_times.json from audio/vo.py); `t` is the fallback.
export const CAPTIONS = [
  // ---- HOOK: dark set, the light snaps on
  { y: 330, size: 200, enter: 'drop', out: 2.55, outType: 'up',
    words: [{ txt: 'מוכרים', t: 0.6, vo: 'hook1.0' }, { txt: 'נכס?', t: 0.9, vo: 'hook1.1', cls: 'serif gold' }] },
  { y: 330, size: 200, enter: 'rise', out: 4.45, outType: 'fade',
    words: [{ txt: 'מחפשים', t: 3.0, vo: 'hook2.0' }, { txt: 'בית?', t: 3.3, vo: 'hook2.1', cls: 'serif gold' }] },

  // ---- WHO WE ARE
  { y: 285, size: 64, cls: 'light', enter: 'fade', out: 8.55, outType: 'fade',
    words: [{ txt: 'הכירו', t: 4.8, vo: 'intro.0' }, { txt: 'את', t: 5.1, vo: 'intro.1' }] },
  { y: 360, size: 210, enter: 'zoom', out: 8.55, outType: 'fade', lh: 1.0,
    words: [{ txt: 'ABH', t: 5.4, vo: 'intro.2', cls: 'latin' }, { txt: 'נדל״ן', t: 6.0, vo: 'intro.5', cls: 'serif gold', enter: 'stretch' }] },
  { y: 600, size: 52, cls: 'light', enter: 'rise', out: 9.25, outType: 'fade',
    words: [{ txt: 'ביתר עילית', t: 7.2, vo: 'cities.0' }, { txt: '·', t: 7.5, vo: 'cities.2' }, { txt: 'ירושלים', t: 7.5, vo: 'cities.2' }, { txt: '·', t: 7.8, vo: 'cities.3' }, { txt: 'והסביבה', t: 7.8, vo: 'cities.3' }] },

  // ---- LAPTOP: free listing
  { y: 300, size: 180, enter: 'drop', out: 11.6, outType: 'up',
    words: [{ txt: 'פרסום', t: 10.2, vo: 'pub.0' }, { txt: 'נכס', t: 10.5, vo: 'pub.1' }] },
  { y: 300, size: 230, cls: 'serif gold', enter: 'stretch', out: 14.15, outType: 'zoomout', dur: 0.36,
    words: [{ txt: 'בחינם.', t: 12.0, vo: 'free.0' }] },

  // ---- 30 seconds (stopwatch drawn in SVG around the number)
  { y: 392, size: 200, enter: 'zoom', out: 16.4, outType: 'fade', lh: 1,
    words: [{ txt: '30', t: 14.7, vo: 'sec.1', cls: 'url' }] },
  { y: 720, size: 64, cls: 'light', enter: 'fade', out: 16.4, outType: 'fade',
    words: [{ txt: 'שניות', t: 15.0, vo: 'sec.2' }, { txt: 'וזה', t: 15.6, vo: 'sec.3' }, { txt: 'באוויר.', t: 15.9, vo: 'sec.4' }] },

  // ---- AD GENERATOR: flyers rise out of the screen
  { y: 285, size: 64, cls: 'light', enter: 'fade', out: 19.0, outType: 'up',
    words: [{ txt: 'ומקבלים', t: 16.8, vo: 'ad.0' }] },
  { y: 365, size: 170, enter: 'stretch', out: 19.0, outType: 'up',
    words: [{ txt: 'מודעה', t: 17.4, vo: 'ad.1' }, { txt: 'מקצועית', t: 18.0, vo: 'ad.2', cls: 'serif gold' }] },

  // ---- PERSONAL APPROVAL (seal → stamp match cut)
  { y: 285, size: 64, cls: 'light', enter: 'fade', out: 23.4, outType: 'up',
    words: [{ txt: 'כל', t: 19.2, vo: 'appr.0' }, { txt: 'נכס', t: 19.5, vo: 'appr.1' }] },
  { y: 360, size: 170, enter: 'drop', out: 23.4, outType: 'up',
    words: [{ txt: 'עובר', t: 19.8, vo: 'appr.2' }, { txt: 'אישור', t: 20.4, vo: 'appr.3' }] },
  { y: 545, size: 170, cls: 'serif gold', enter: 'stretch', out: 23.4, outType: 'up',
    words: [{ txt: 'אישי.', t: 21.0, vo: 'appr.4' }] },

  // ---- TABLET: escort to signing
  { y: 300, size: 170, enter: 'drop', out: 26.1, outType: 'up',
    words: [{ txt: 'ליווי', t: 24.6, vo: 'escort.0' }, { txt: 'מקצועי', t: 25.2, vo: 'escort.1' }] },
  { y: 300, size: 175, enter: 'rise', out: 28.4, outType: 'left',
    words: [{ txt: 'עד', t: 26.4, vo: 'escort.2' }, { txt: 'החתימה.', t: 26.7, vo: 'escort.3', cls: 'serif gold' }] },

  // ---- BUYERS + BUILD
  { y: 300, size: 190, enter: 'side', out: 29.7, outType: 'up',
    words: [{ txt: 'מחפשים', t: 28.8, vo: 'buy.0' }, { txt: 'בית?', t: 29.1, vo: 'buy.1', cls: 'serif gold' }] },
  { y: 285, size: 64, cls: 'light', enter: 'fade', out: 32.85, outType: 'suck',
    words: [{ txt: 'כל', t: 30.0, vo: 'all.0' }, { txt: 'הנכסים', t: 30.3, vo: 'all.1' }] },
  { y: 365, size: 180, cls: 'serif', enter: 'stretch', out: 32.85, outType: 'suck',
    words: [{ txt: 'במקום', t: 31.2, vo: 'all.2' }, { txt: 'אחד.', t: 31.8, vo: 'all.3', cls: 'serif gold' }] },

  // ---- DROP: the three lines of the brand promise, one per impact
  { y: 330, size: 210, enter: 'zoom', out: 34.6, outType: 'zoomout', dur: 0.22,
    words: [{ txt: 'הבית', t: 33.6, vo: 'd1.0' }, { txt: 'שלך.', t: 33.9, vo: 'd1.1' }] },
  { y: 330, size: 200, enter: 'zoom', out: 35.8, outType: 'zoomout', dur: 0.22,
    words: [{ txt: 'ההשקעה', t: 34.8, vo: 'd2.0' }, { txt: 'שלנו.', t: 35.1, vo: 'd2.1', cls: 'serif gold' }] },
  { y: 330, size: 210, enter: 'zoom', out: 38.15, outType: 'up', dur: 0.22,
    words: [{ txt: 'העתיד', t: 36.0, vo: 'd3.0' }, { txt: 'שלך.', t: 36.3, vo: 'd3.1', cls: 'serif gold' }] },

  // ---- CTA
  { y: 330, size: 190, enter: 'drop', out: 40.25, outType: 'fade',
    words: [{ txt: 'פרסמו', t: 38.4, vo: 'cta.0' }, { txt: 'עכשיו', t: 38.7, vo: 'cta.1', cls: 'serif gold' }] },
  { y: 1290, size: 70, enter: 'stretch', out: null,
    words: [{ txt: 'abhrealestate.co.il', t: 41.4, cls: 'url gold' }] },
  { y: 1395, size: 64, enter: 'rise', out: null,
    words: AGENT.name.map(x => ({ txt: x, t: 41.7, cls: 'serif gold' })) },
  { y: 1490, size: 54, enter: 'rise', out: null,
    words: [{ txt: 'WhatsApp  ' + AGENT.phone, t: 42.0, cls: 'url' }] },
  { y: 1580, size: 40, cls: 'light', enter: 'fade', out: null,
    words: [{ txt: 'עסקאות', t: 42.6 }, { txt: '·', t: 42.6 }, { txt: 'נדל״ן', t: 42.6 }, { txt: '·', t: 42.6 }, { txt: 'יזמות', t: 42.6 }] },
];
