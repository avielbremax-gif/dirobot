// Property status video — HaRav Shach, Beitar Illit (4 rooms, garden). 15s, 120 BPM (beat = 0.5s).
// Shots cut on beats. Captions sit in the frosted band (it also hides text burned into the source video).
// Paths are relative to render/property.html.
const P = '../property/rav-shach/';
export const SPEC = {
  timeline: P + 'timeline.json',
  band: { y: 1000, h: 300 },                 // frosted caption band (center of a 1080x1920 frame)
  shots: [
    // photo: Ken Burns from [scale, x%, y%] to [scale, x%, y%]; clip: image sequence at 30fps
    { t: 0.0, end: 2.0, photo: P + 'photos/view.jpg', from: [1.18, 50, 62], to: [1.05, 50, 55] },
    { t: 2.0, end: 4.0, clip: P + 'clips/living/', n: 60 },
    { t: 4.0, end: 5.0, photo: P + 'photos/dining.jpg', from: [1.04, 50, 60], to: [1.14, 50, 58] },
    { t: 5.0, end: 6.0, photo: P + 'photos/master.jpg', from: [1.15, 45, 60], to: [1.05, 52, 60] },
    { t: 6.0, end: 7.0, photo: P + 'photos/kids.jpg', from: [1.05, 40, 62], to: [1.15, 55, 62] },
    { t: 7.0, end: 8.0, clip: P + 'clips/yard/', n: 30 },
    { t: 8.0, end: 10.0, clip: P + 'clips/sunset/', n: 60 },
    { t: 10.0, end: 13.0, photo: P + 'photos/view.jpg', from: [1.02, 50, 50], to: [1.16, 50, 58], dimFrom: 12.0, dim: 0.55 },
    { t: 13.0, end: 15.0, black: true },
  ],
  // y = top of line (px). Lines auto-fit to 960px. Words land on the beat at `t`.
  captions: [
    { y: 905, size: 170, enter: 'zoom', out: 0.9, outType: 'up', words: [{ txt: 'דירת', t: 0.02 }, { txt: 'גן', t: 0.25, cls: 'serif gold' }] },
    { y: 925, size: 120, enter: 'drop', out: 1.85, outType: 'up', words: [{ txt: 'עם', t: 1.0 }, { txt: 'נוף', t: 1.25 }, { txt: 'פתוח', t: 1.5, cls: 'serif gold' }] },
    { y: 915, size: 150, enter: 'side', out: 3.85, outType: 'left', words: [{ txt: 'סלון', t: 2.0 }, { txt: 'מרווח', t: 2.5, cls: 'serif gold' }] },
    { y: 915, size: 150, enter: 'zoom', out: 4.85, outType: 'up', words: [{ txt: '4', t: 4.0, cls: 'url' }, { txt: 'חדרים', t: 4.25, cls: 'serif gold' }] },
    { y: 925, size: 130, enter: 'drop', out: 5.85, outType: 'up', words: [{ txt: 'חדר', t: 5.0 }, { txt: 'הורים', t: 5.25, cls: 'serif gold' }] },
    { y: 925, size: 130, enter: 'side', out: 6.85, outType: 'left', words: [{ txt: 'חדרים', t: 6.0 }, { txt: 'גדולים', t: 6.25, cls: 'serif gold' }] },
    { y: 905, size: 160, enter: 'zoom', out: 7.85, outType: 'up', words: [{ txt: 'חצר', t: 7.0 }, { txt: 'ענקית', t: 7.5, cls: 'serif gold' }] },
    { y: 925, size: 120, enter: 'rise', out: 9.4, outType: 'suck', words: [{ txt: 'ביתר', t: 8.0 }, { txt: 'עילית', t: 8.25 }, { txt: '·', t: 8.5, cls: 'light' }, { txt: 'הרב', t: 8.5 }, { txt: 'ש״ך', t: 8.75, cls: 'serif gold' }] },
    { y: 890, size: 210, cls: 'serif gold', enter: 'zoom', out: 11.85, outType: 'up', dur: 0.22, words: [{ txt: 'בבלעדיות', t: 10.0 }] },
    { y: 1110, size: 64, enter: 'rise', out: 11.85, outType: 'up', words: [{ txt: 'ABH', t: 11.0, cls: 'latin' }, { txt: 'נדל״ן', t: 11.25, cls: 'serif' }] },
    { y: 905, size: 170, enter: 'stretch', out: 12.85, outType: 'zoomout', words: [{ txt: '3,100,000 ₪', t: 12.0, cls: 'url gold' }] },
    { y: 1330, size: 54, enter: 'rise', out: null, words: [{ txt: 'לפרטים', t: 13.5, cls: 'light' }, { txt: 'בוואטסאפ', t: 13.5, cls: 'light' }] },
    { y: 1410, size: 74, enter: 'stretch', out: null, words: [{ txt: '053-493-9277', t: 14.0, cls: 'url gold' }] },
  ],
  bandOn: [[0.0, 12.95]],                    // band visible while captions sit over footage
  flashes: [10.0, 13.0],
  logo: 13.0,
};
