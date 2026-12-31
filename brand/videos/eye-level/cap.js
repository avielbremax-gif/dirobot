// node cap.js outdir fps start end   |  node cap.js stills T1,T2,...
const {chromium}=require('playwright');
const [,,out,a,b,c]=process.argv;
(async()=>{
 const br=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await br.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:+(process.env.DSF||1)});
 p.on('console',m=>{if(m.type()==='error')console.log('ERR',m.text())});p.on('pageerror',e=>console.log('PE',e.message));
 await p.goto('http://127.0.0.1:'+(process.env.PORT||8767)+'/index.html');await p.waitForFunction(()=>window.ready,null,{timeout:120000});
 await p.evaluate(()=>document.fonts.ready);
 const ts=a.includes(',')||!b?a.split(',').map(Number):null;
 const list=ts?ts:(()=>{const fps=+a,s=+b,e=+c,r=[];for(let i=Math.round(s*fps);i<Math.round(e*fps);i++)r.push(i/fps);return r;})();
 const t0=Date.now();
 for(let i=0;i<list.length;i++){await p.evaluate(T=>window.render(T),list[i]);
  const name=ts?`s_${list[i]}`:`f${String(Math.round(list[i]*(+a))).padStart(4,'0')}`;
  await p.screenshot({path:`${out}/${name}.${ts?'png':'jpg'}`,...(ts?{type:'png'}:{type:'jpeg',quality:95})});
  if(i%60==0)console.log(i,list.length,((Date.now()-t0)/1000).toFixed(1)+'s');}
 await br.close();})();
