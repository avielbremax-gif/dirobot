// usage: node wrap.js body.html out.png  -> wraps body in brand base (bg, frame, fonts, logo)
const { chromium } = require('playwright'); const path=require('path'),fs=require('fs');
const [,, bodyF, out] = process.argv; const D=__dirname;
const html=`<!DOCTYPE html><html dir="rtl"><head><meta charset="utf-8"><style>
@font-face{font-family:F;src:url(frank-ruhl-libre-hebrew-500-normal.woff2);font-weight:500}
@font-face{font-family:F;src:url(frank-ruhl-libre-hebrew-700-normal.woff2);font-weight:700}
@font-face{font-family:F;src:url(frank-ruhl-libre-hebrew-900-normal.woff2);font-weight:900}
@font-face{font-family:H;src:url(heebo-hebrew-300-normal.woff2);font-weight:300}
@font-face{font-family:H;src:url(heebo-hebrew-400-normal.woff2);font-weight:400}
@font-face{font-family:H;src:url(heebo-hebrew-500-normal.woff2);font-weight:500}
*{margin:0;box-sizing:border-box}
body{width:1080px;height:1920px;background:radial-gradient(ellipse at 50% 45%,#1c1710 0%,#0a0907 55%,#000 100%);
 display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:140px 110px 120px;position:relative;overflow:hidden}
.frame{position:absolute;inset:48px;border:2px solid rgba(201,162,90,.45);pointer-events:none}
.frame:after{content:"";position:absolute;inset:14px;border:1px solid rgba(201,162,90,.2)}
.gold{background:linear-gradient(180deg,#f5dfa6 0%,#d6ad5e 40%,#a97b32 70%,#e9c97f 100%);-webkit-background-clip:text;color:transparent}
.line{width:260px;height:2px;background:linear-gradient(90deg,transparent,#c9a25a,transparent)}
main{flex:1;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;width:100%}
img.logo{width:300px;position:relative;z-index:1}
</style></head><body><div class="frame"></div>${fs.readFileSync(bodyF,'utf8')}<img class="logo" src="logo.png"></body></html>`;
(async()=>{fs.writeFileSync(path.join(D,'_t.html'),html);
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+path.join(D,'_t.html'));await p.evaluate(()=>document.fonts.ready);
await p.screenshot({path:out});await b.close();})();
