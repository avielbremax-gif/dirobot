// Kinetic typography script. Each word lands exactly at `t` (seconds) — on the 100 BPM grid (beat = 0.6s).
// y = top of the line in px (1080x1920 frame). Status/Story safe area: keep text between ~250 and ~1600.
// enter: drop | rise | zoom | side | sideL | stretch | fade     out/outType: when & how the line leaves.
// When the voiceover arrives, only the `t` values change (to the moment each word is spoken).
const g = 'gold';
export const CAPTIONS = [
  // ---- HOOK (two hits)
  { y: 820, size: 158, enter: 'drop', out: 2.62, outType: 'up',
    words: [{ txt: 'מוכרים', t: 0.6 }, { txt: 'בית?', t: 0.9, cls: 'heavy gold' }] },
  { y: 820, size: 158, enter: 'rise', out: 4.42, outType: 'zoomout',
    words: [{ txt: 'מחפשים', t: 3.0 }, { txt: 'בית?', t: 3.3, cls: 'heavy gold' }] },

  // ---- TENSION (the unseen listing)
  { y: 700, size: 76, cls: 'light', enter: 'fade', out: 8.05, outType: 'shrink',
    words: [{ txt: 'בשוק', t: 4.8 }, { txt: 'של', t: 5.1 }, { txt: 'היום,', t: 5.4 }] },
  { y: 810, size: 112, enter: 'side', out: 8.05, outType: 'shrink', dimTo: 0.28,
    words: [{ txt: 'נכס', t: 6.0 }, { txt: 'שלא', t: 6.3 }, { txt: 'רואים...', t: 6.6 }] },
  { y: 930, size: 168, enter: 'zoom', out: 8.95, outType: 'flat',
    words: [{ txt: 'לא', t: 8.4 }, { txt: 'נמכר.', t: 8.7 }] },

  // ---- PHONE: meet ABH
  { y: 300, size: 66, cls: 'light', enter: 'fade', out: 13.85, outType: 'left',
    words: [{ txt: 'הכירו', t: 9.6 }, { txt: 'את', t: 9.9 }] },
  { y: 365, size: 200, enter: 'zoom', out: 13.85, outType: 'left', lh: 1.05,
    words: [{ txt: 'ABH', t: 10.2, cls: 'latin gold' }, { txt: 'נדל״ן', t: 10.8, cls: 'serif gold', enter: 'stretch' }] },
  { y: 625, size: 50, cls: 'light', enter: 'rise', out: 13.85, outType: 'left',
    words: [{ txt: 'ביתר עילית', t: 12.0 }, { txt: '·', t: 12.6, cls: 'light gold' }, { txt: 'ירושלים', t: 12.6 }, { txt: '·', t: 13.2, cls: 'light gold' }, { txt: 'והסביבה', t: 13.2 }] },

  // ---- LAPTOP: publish, free, 30 seconds
  { y: 300, size: 84, enter: 'drop', out: 16.42, outType: 'up',
    words: [{ txt: 'מפרסמים', t: 14.4 }, { txt: 'את', t: 14.7 }, { txt: 'הנכס', t: 15.0 }, { txt: 'שלכם', t: 15.6, cls: 'heavy gold' }] },
  { y: 330, size: 250, cls: 'serif gold', enter: 'stretch', out: 17.62, outType: 'zoomout', dur: 0.36,
    words: [{ txt: 'בחינם.', t: 16.8 }] },
  { y: 578, size: 230, enter: 'zoom', out: 18.80, outType: 'up', lh: 1,
    words: [{ txt: '30', t: 18.0, cls: 'url gold' }] },
  { y: 300, size: 76, cls: 'light', enter: 'fade', out: 18.80, outType: 'up',
    words: [{ txt: 'שניות', t: 18.3 }, { txt: 'בלבד', t: 18.45 }] },

  // ---- AD GENERATOR
  { y: 300, size: 96, enter: 'drop', out: 21.22, outType: 'up',
    words: [{ txt: 'מחולל', t: 19.2 }, { txt: 'מודעות', t: 19.5 }, { txt: 'חכם', t: 19.8, cls: 'heavy gold', enter: 'zoom' }] },
  { y: 290, size: 70, cls: 'light', enter: 'fade', out: 23.35, outType: 'up',
    words: [{ txt: 'שהופך', t: 21.6 }, { txt: 'כל', t: 21.75 }, { txt: 'נכס', t: 21.9 }] },
  { y: 380, size: 150, cls: 'serif gold', enter: 'stretch', out: 23.35, outType: 'zoomout',
    words: [{ txt: 'למודעת', t: 22.2 }, { txt: 'יוקרה.', t: 22.8 }] },

  // ---- TABLET: personal approval + escort to signing
  { y: 290, size: 72, cls: 'light', enter: 'fade', out: 26.02, outType: 'up',
    words: [{ txt: 'כל', t: 24.0 }, { txt: 'נכס', t: 24.15 }, { txt: 'עובר', t: 24.3 }] },
  { y: 385, size: 150, cls: 'serif gold', enter: 'stretch', out: 26.02, outType: 'up',
    words: [{ txt: 'אישור', t: 24.6 }, { txt: 'אישי.', t: 25.2 }] },
  { y: 290, size: 72, cls: 'light', enter: 'fade', out: 28.42, outType: 'left',
    words: [{ txt: 'וליווי', t: 26.4 }, { txt: 'מקצועי', t: 26.7 }] },
  { y: 385, size: 150, enter: 'drop', out: 28.42, outType: 'left',
    words: [{ txt: 'עד', t: 27.6 }, { txt: 'החתימה.', t: 27.9, cls: 'heavy gold' }] },

  // ---- SEARCH + BUILD
  { y: 330, size: 130, enter: 'side', out: 29.65, outType: 'up',
    words: [{ txt: 'ומחפשים', t: 28.8 }, { txt: 'בית?', t: 29.1, cls: 'heavy gold' }] },
  { y: 290, size: 84, enter: 'drop', out: 32.85, outType: 'suck',
    words: [{ txt: 'כל', t: 30.0 }, { txt: 'הנכסים', t: 30.3 }] },
  { y: 400, size: 160, cls: 'serif gold', enter: 'stretch', out: 32.85, outType: 'suck',
    words: [{ txt: 'במקום', t: 31.2 }, { txt: 'אחד.', t: 31.8 }] },

  // ---- DROP: the three slogans, one per impact
  { y: 360, size: 190, enter: 'zoom', out: 34.62, outType: 'zoomout', dur: 0.22,
    words: [{ txt: 'הבית', t: 33.6 }, { txt: 'שלך.', t: 33.9 }] },
  { y: 360, size: 175, enter: 'zoom', out: 35.82, outType: 'zoomout', dur: 0.22,
    words: [{ txt: 'ההשקעה', t: 34.8 }, { txt: 'שלנו.', t: 35.1, cls: 'heavy gold' }] },
  { y: 345, size: 200, cls: 'serif gold', enter: 'zoom', out: 38.2, outType: 'up', dur: 0.22,
    words: [{ txt: 'העתיד', t: 36.0 }, { txt: 'שלך.', t: 36.3 }] },

  // ---- CTA
  { y: 330, size: 140, enter: 'drop', out: 40.30, outType: 'up',
    words: [{ txt: 'פרסמו', t: 38.4 }, { txt: 'עכשיו', t: 38.7, cls: 'heavy gold' }] },
  { y: 1330, size: 74, enter: 'stretch', out: null,
    words: [{ txt: 'abhrealestate.co.il', t: 41.4, cls: 'url gold' }] },
  { y: 1450, size: 48, cls: 'light', enter: 'rise', out: null,
    words: [{ txt: 'WhatsApp  053-493-9277', t: 42.0, cls: 'url' }] },
  { y: 1535, size: 40, cls: 'light', enter: 'fade', out: null,
    words: [{ txt: 'עסקאות', t: 42.6 }, { txt: '·', t: 42.6, cls: 'light gold' }, { txt: 'נדל״ן', t: 42.6 }, { txt: '·', t: 42.6, cls: 'light gold' }, { txt: 'יזמות', t: 42.6 }] },
];
