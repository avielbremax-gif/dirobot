const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto('https://abhrealestate.co.il', { waitUntil: 'networkidle' });
  const btns = await p.$$eval('a,button', els => els.map(e => (e.tagName+' | '+e.innerText.trim().slice(0,40)+' | '+(e.href||''))).filter(s=>/פרסם|מחולל|נכס/.test(s)));
  console.log(btns.slice(0,20).join('\n'));
  // click publish
  const pub = p.getByText('פרסם נכס בחינם').first();
  await pub.click().catch(e=>console.log('click err', e.message));
  await p.waitForTimeout(2500);
  console.log('after click URL:', p.url());
  await p.screenshot({ path: 'assets/site/_publish_probe.png' });
  await b.close();
})();
