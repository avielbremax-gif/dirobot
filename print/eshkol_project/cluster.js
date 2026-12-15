// node cluster.js unit -> cat/<unit>_cl.json + cat/<unit>_cl.png (numbered blocks of thin lines, in draw order)
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
(async()=>{const u=process.argv[2];const b=await chromium.launch();const p=await b.newPage({viewport:{width:1191,height:842},deviceScaleFactor:2});
await p.goto('file://'+path.resolve(u+'.svg'));
const cl=await p.evaluate(()=>{
 const svg=document.querySelector('svg');svg.querySelectorAll('use,image').forEach(e=>e.style.display='none');
 const ps=[...svg.querySelectorAll('path')].filter(e=>!e.closest('defs'));
 const out=[];let cur=null;
 ps.forEach((e,i)=>{
  const f=e.getAttribute('fill')||'',s=e.getAttribute('stroke')||'',w=e.getAttribute('stroke-width');
  const wall=f.startsWith('rgb(50.19')||f.startsWith('rgb(33.33');
  const thin=f==='none'&&s.startsWith('rgb(0%')&&(w==='0.32'||w==='0.48');
  if(wall){e.setAttribute('fill','#bbb');e.setAttribute('stroke','#bbb');return;}
  if(!thin){e.style.display='none';return;}
  const r=e.getBoundingClientRect();
  if(r.left>735||r.width>560||r.height>560){e.style.display='none';return;}
  const g=6;
  if(cur&&r.left<cur.x1+g&&r.right>cur.x0-g&&r.top<cur.y1+g&&r.bottom>cur.y0-g&&(cur.n<4000)){cur.ids.push(i);cur.n++;cur.x0=Math.min(cur.x0,r.left);cur.y0=Math.min(cur.y0,r.top);cur.x1=Math.max(cur.x1,r.right);cur.y1=Math.max(cur.y1,r.bottom);}
  else {cur={ids:[i],n:1,x0:r.left,y0:r.top,x1:r.right,y1:r.bottom};out.push(cur);}
 });
 const pal=['#e6194b','#3cb44b','#4363d8','#f58231','#911eb4','#008080','#9a6324','#800000','#000075','#f032e6'];
 out.forEach((c,k)=>{c.ids.forEach(i=>{ps[i].setAttribute('stroke',pal[k%10]);ps[i].setAttribute('stroke-width','0.6')});
  const t=document.createElementNS('http://www.w3.org/2000/svg','text');t.setAttribute('x',(c.x0+c.x1)/2);t.setAttribute('y',(c.y0+c.y1)/2+2);
  t.setAttribute('font-size','6');t.setAttribute('font-weight','700');t.setAttribute('fill',pal[k%10]);t.setAttribute('text-anchor','middle');
  t.setAttribute('stroke','white');t.setAttribute('stroke-width','1.6');t.setAttribute('paint-order','stroke');t.textContent=k;svg.appendChild(t);});
 return out.map(c=>({ids:c.ids,bb:[c.x0,c.y0,c.x1,c.y1].map(Math.round)}));
});
fs.writeFileSync(`cat/${u}_cl.json`,JSON.stringify(cl));
const X0=Math.min(...cl.map(c=>c.bb[0])),Y0=Math.min(...cl.map(c=>c.bb[1])),X1=Math.max(...cl.map(c=>c.bb[2])),Y1=Math.max(...cl.map(c=>c.bb[3]));
await p.screenshot({path:`cat/${u}_cl.png`,clip:{x:X0-5,y:Y0-5,width:X1-X0+10,height:Y1-Y0+10}});
console.log(u,cl.length,'clusters');await b.close();})();
