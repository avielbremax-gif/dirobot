const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const D=__dirname;const F=require('./faces.js');
const page=(body,extra='')=>`<!DOCTYPE html><html><head><meta charset="utf-8"><link rel="stylesheet" href="style.css"><style>${extra}</style></head><body>${body}</body></html>`;
(async()=>{const b=await chromium.launch();
// print faces, 2x for 300dpi+
for(const k of ['front','back']){fs.writeFileSync(path.join(D,`_${k}.html`),page(F[k],'body{width:1080px;height:600px}'));
 const p=await b.newPage({viewport:{width:1080,height:600},deviceScaleFactor:3});await p.goto('file://'+D+`/_${k}.html`);await p.evaluate(()=>document.fonts.ready);
 await p.screenshot({path:path.join(D,`card-${k}.png`)});await p.close();}
// mockup scene
const scene=`<div class="scene"><div class="c b1">${F.back}</div><div class="c f1">${F.front}</div></div>`;
const css=`body{width:2400px;height:1600px;overflow:hidden;background:#0b0b0b}
.scene{position:absolute;inset:0;background:radial-gradient(ellipse at 45% 35%,#3b3936 0%,#1a1918 45%,#080808 100%);perspective:2600px}
.scene:before{content:"";position:absolute;inset:0;opacity:.6;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.55' numOctaves='4'/%3E%3CfeColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .16 0'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)'/%3E%3C/svg%3E")}
.c{position:absolute;transform-style:preserve-3d}
.c .card{box-shadow:0 60px 90px rgba(0,0,0,.75),0 10px 20px rgba(0,0,0,.6);border-radius:4px}
.b1{left:220px;top:760px;transform:rotateX(34deg) rotateZ(-10deg) scale(1.0)}
.f1{left:1150px;top:180px;transform:rotateX(34deg) rotateZ(8deg) scale(1.0)}
.c .card:after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,.07),transparent 40%,transparent 70%,rgba(255,255,255,.04))}`;
fs.writeFileSync(path.join(D,'_mock.html'),page(scene,css));
const p=await b.newPage({viewport:{width:2400,height:1600}});await p.goto('file://'+D+'/_mock.html');await p.evaluate(()=>document.fonts.ready);
await p.screenshot({path:path.join(D,'card-mockup.png')});
// print PDF: 2 pages 90x50mm
fs.writeFileSync(path.join(D,'_pdf.html'),page(`<div class="pg">${F.front}</div><div class="pg">${F.back}</div>`,
 '@page{size:90mm 50mm;margin:0}body{margin:0}.pg{width:90mm;height:50mm;overflow:hidden;page-break-after:always}.pg .card{transform:scale(calc(340.157/1080));transform-origin:top right;margin-right:0}html{direction:rtl}'));
const q=await b.newPage();await q.goto('file://'+D+'/_pdf.html');await q.evaluate(()=>document.fonts.ready);
await q.pdf({path:path.join(D,'ABH-business-card.pdf'),width:'90mm',height:'50mm',printBackground:true,preferCSSPageSize:true});
await b.close();})();
