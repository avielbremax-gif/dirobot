// node mkpdf.js out.pdf M name1 name2 ...
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const D=__dirname;
const J=JSON.parse(fs.readFileSync(path.join(D,'items.json')));
const [out,M,...names]=process.argv.slice(2);
const fam={F:'F',H:'H',L:'H'};
(async()=>{const W=J[names[0]].W,H=J[names[0]].H;
const pages=names.map(n=>`<div class="pg" style="background-image:url(${n}-bg.jpg)">${J[n].items.map(it=>{
 const w=it['R']-it['L'],ex=w*.12+it.fs*.6;let L=it.L,R=it.R;const c=it.align==='center';if(c){L-=ex/2;R+=ex/2}else L-=ex;
 const ff=fam[it.ff.split(',')[0].trim()]||'H';
 const html=it.segs.map(s=>s[0]==='\n'?'<br>':`<span style="color:${s[1]||it.color};font-weight:${s[2]||it.fw}">${s[0].replace(/&/g,'&amp;').replace(/</g,'&lt;')}</span>`).join('');
 return `<div style="position:absolute;left:${L}px;top:${it.T}px;width:${R-L}px;font-family:${ff},H;font-size:${it.fs}px;line-height:${it.lines>1?it.lh+'px':'normal'};letter-spacing:${it.ls}px;text-align:${c?'center':'right'};direction:rtl;white-space:nowrap;color:${it.color}">${html.trim()}</div>`}).join('')}</div>`).join('');
const css=`@font-face{font-family:F;src:url(frank-ruhl-libre-hebrew-700-normal.woff2);font-weight:700}@font-face{font-family:F;src:url(frank-ruhl-libre-hebrew-500-normal.woff2);font-weight:500}
@font-face{font-family:H;src:url(heebo-hebrew-300-normal.woff2),url(heebo-latin-300-normal.woff2);font-weight:300}@font-face{font-family:H;src:url(heebo-latin-300-normal.woff2);font-weight:300;unicode-range:U+0000-00FF}
@font-face{font-family:H;src:url(heebo-hebrew-400-normal.woff2);font-weight:400}@font-face{font-family:H;src:url(heebo-latin-400-normal.woff2);font-weight:400;unicode-range:U+0000-00FF}
@font-face{font-family:H;src:url(heebo-hebrew-500-normal.woff2);font-weight:500}@font-face{font-family:H;src:url(heebo-latin-400-normal.woff2);font-weight:500;unicode-range:U+0000-00FF}
@page{size:${W/M}mm ${H/M}mm;margin:0}*{margin:0;box-sizing:border-box}html,body{margin:0}
.pg{position:relative;width:${W}px;height:${H}px;background-size:100% 100%;overflow:hidden;page-break-after:always;zoom:${(1/M)*96/25.4}}`;
fs.writeFileSync(path.join(D,'_pdf.html'),`<!DOCTYPE html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${pages}</body></html>`);
const b=await chromium.launch();const p=await b.newPage();await p.goto('file://'+path.join(D,'_pdf.html'));await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
await p.pdf({path:path.join(D,out),width:`${W/M}mm`,height:`${H/M}mm`,printBackground:true,margin:{top:0,bottom:0,left:0,right:0}});await b.close();console.log(out);})();
