// Captures the real ABH website at device sizes for the 3D mockup screens.
const { chromium } = require('playwright');
const OUT = 'assets/site/';
const URL = 'https://abhrealestate.co.il';
async function page(b, w, h, dsf) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf, locale: 'he-IL' });
  return ctx.newPage();
}
async function settle(p) { await p.waitForLoadState('networkidle').catch(()=>{}); await p.waitForTimeout(1800); }
(async () => {
  const b = await chromium.launch();
  // PHONE: home, full page (scrolled inside the 3D phone)
  let p = await page(b, 430, 932, 3);
  await p.goto(URL); await settle(p);
  await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 150)); } window.scrollTo(0, 0); });
  await p.waitForTimeout(1200);
  await p.screenshot({ path: OUT + 'phone_home_full.png', fullPage: true });
  await p.screenshot({ path: OUT + 'phone_home.png' });
  await p.goto(URL + '/properties'); await settle(p);
  await p.screenshot({ path: OUT + 'phone_properties_full.png', fullPage: true });
  await p.context().close();

  // LAPTOP: hero, publish modal (empty + filled), ad generator
  p = await page(b, 1440, 900, 2);
  await p.goto(URL); await settle(p);
  await p.screenshot({ path: OUT + 'laptop_home.png' });
  await p.getByText('פרסם נכס בחינם').first().click(); await p.waitForTimeout(1200);
  await p.screenshot({ path: OUT + 'laptop_publish_empty.png' });
  const inputs = p.locator('[role=dialog] input:not([type=file]):not([type=checkbox]), [role=dialog] textarea');
  const n = await inputs.count(); console.log('dialog inputs', n);
  const demo = ['משפחת לוי', '050-0000000', 'ביתר עילית', "גבעה ב'", '2,450,000', '4', 'דירה מרווחת עם נוף פתוח, משופצת ומוכנה לכניסה'];
  for (let i = 0; i < n && i < demo.length; i++) { await inputs.nth(i).fill(demo[i]).catch(()=>{}); await p.screenshot({ path: OUT + `laptop_publish_fill${i}.png` }); }
  await p.screenshot({ path: OUT + 'laptop_publish_filled.png' });
  await p.goto(URL + '/ad-generator'); await settle(p);
  await p.screenshot({ path: OUT + 'laptop_adgen.png' });
  await p.screenshot({ path: OUT + 'laptop_adgen_full.png', fullPage: true });
  await p.context().close();

  // TABLET: property grid + filter
  p = await page(b, 834, 1194, 2);
  await p.goto(URL + '/properties'); await settle(p);
  await p.screenshot({ path: OUT + 'tablet_properties.png' });
  await p.screenshot({ path: OUT + 'tablet_properties_full.png', fullPage: true });
  const f = p.getByText('בבלעדיות').first();
  if (await f.count()) { await f.click(); await p.waitForTimeout(1500); await p.screenshot({ path: OUT + 'tablet_properties_excl.png' }); }
  await p.context().close();
  await b.close();
})();
