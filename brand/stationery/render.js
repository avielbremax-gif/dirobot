// node render.js module.js  -> module exports [{name,w,h,html,scale}]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const D=__dirname;
(async()=>{const items=require(path.resolve(process.argv[2]));const b=await chromium.launch();
for(const it of items){const f=path.join(D,'_'+it.name+'.html');
fs.writeFileSync(f,`<!DOCTYPE html><html><head><meta charset="utf-8"><link rel="stylesheet" href="base.css"><style>body{width:${it.w}px;height:${it.h}px;overflow:hidden}${it.css||''}</style></head><body>${it.html}</body></html>`);
const p=await b.newPage({viewport:{width:it.w,height:it.h},deviceScaleFactor:it.scale||1});await p.goto('file://'+f);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(150);
await p.screenshot({path:path.join(D,it.name+'.png'),omitBackground:!!it.transparent});await p.close();console.log('ok',it.name);}
await b.close();})();
