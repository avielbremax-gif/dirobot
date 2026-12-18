// Renders each face with 3mm bleed (36px at 12px/mm) at high resolution, then builds a print PDF
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const D=__dirname;const F=require('./faces.js');
const css=`body{margin:0;width:1152px;height:672px;background:#0e0e0e;overflow:hidden}
.bl{position:relative;width:1152px;height:672px;overflow:hidden;background:radial-gradient(ellipse at 31% -5%,#1f1f1f,#0e0e0e 70%)}.bl:before{content:'';position:absolute;inset:0;opacity:.5;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.1' numOctaves='3'/%3E%3CfeColorMatrix values='0 0 0 0 .6 0 0 0 0 .6 0 0 0 0 .6 0 0 0 .09 0'/%3E%3C/filter%3E%3Crect width='240' height='240' filter='url(%23n)'/%3E%3C/svg%3E")}
.bl>.card{position:absolute;left:36px;top:36px;overflow:visible;background:transparent}.bl>.card:before{display:none}
.bl>.card .bar{right:-36px;top:-36px;bottom:-36px;width:52px}`;
(async()=>{const b=await chromium.launch();
for(const k of ['front','back']){
 fs.writeFileSync(path.join(D,`_b${k}.html`),`<!DOCTYPE html><html><head><meta charset="utf-8"><link rel="stylesheet" href="style.css"><style>${css}</style></head><body><div class="bl">${F[k]}</div></body></html>`);
 const p=await b.newPage({viewport:{width:1152,height:672},deviceScaleFactor:2.5});
 await p.goto('file://'+D+`/_b${k}.html`);await p.evaluate(()=>document.fonts.ready);
 await p.screenshot({path:path.join(D,`print-${k}.png`)});await p.close();}
await b.close();})();
