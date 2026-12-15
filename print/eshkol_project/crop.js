// node crop.js in.svg labels.json unit out.svg [clusters.json furniture.json]  (clusters from cluster.js; furniture = cluster id ranges to drop)
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
(async()=>{const [inp,lj,unit,out,clj,fj]=process.argv.slice(2);let labels=JSON.parse(fs.readFileSync(lj))[unit];
const drop=new Set();if(clj){const cl=JSON.parse(fs.readFileSync(clj));const rg=JSON.parse(fs.readFileSync(fj))[unit]||[];
 cl.forEach((c,k)=>{const small=(c.bb[2]-c.bb[0])<3&&(c.bb[3]-c.bb[1])<3;if(small||rg.some(([a,b])=>k>=a&&k<=b))c.ids.forEach(i=>drop.add(i));});}
// tidy labels: one name per room, safe-room note as subtitle, one wording for future balconies
labels=labels.map(l=>({...l,t:l.t.replace(/^(NEW BALCONY|BALCONY EXTENSION)\*/,'FUTURE BALCONY*')}));
const merged=[];for(const l of labels){const near=merged.find(m=>Math.abs(m.x-l.x)<30&&Math.abs(m.y-l.y)<14);
 if(near){const a=[near.t,l.t];const main=a.find(t=>t!=='SAFE ROOM')||near.t;near.sub=a.includes('SAFE ROOM')?'Safe room':near.sub;near.t=main;near.y=Math.max(near.y,l.y);}
 else merged.push({...l});}
labels=merged;
const dropArr=[...drop];
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1191,height:842}});
await p.goto('file://'+path.resolve(inp));
const res=await p.evaluate(([labels,dropArr])=>{const drop=new Set(dropArr);
 const svg=document.querySelector('svg');
 svg.querySelectorAll('use,image').forEach(e=>e.remove());
 const defs=svg.querySelector('defs'); if(defs){defs.querySelectorAll('g[id^=glyph]').forEach(e=>e.remove());}
 const ps=[...svg.querySelectorAll('path')].filter(e=>!e.closest('defs'));
 let X0=1e9,Y0=1e9,X1=-1e9,Y1=-1e9;const keep=[];
 ps.forEach((e,i)=>{if(drop.has(i))e.remove();});
 for(const e of ps){
  if(!e.isConnected)continue;
  const f=e.getAttribute('fill')||'',s=e.getAttribute('stroke')||'',w=e.getAttribute('stroke-width')||'';
  let kind=null;
  if(f.startsWith('rgb(50.19')||f.startsWith('rgb(33.33')) kind='wall';
  else if(f==='none' && s.startsWith('rgb(0%') && (w==='0.32'||w==='0.48')) kind='line';
  else if(f==='none' && s.startsWith('rgb(50.19') && w==='0.32') kind='line';
  if(!kind){e.remove();continue;}
  const r=e.getBoundingClientRect();
  if(kind==='wall'){ e.dataset.k=kind; keep.push([e,r]); if(r.width>560||r.height>560||r.left>735) continue; }
  else { if(r.left>735||r.width>560||r.height>560){e.remove();continue;} e.dataset.k=kind; keep.push([e,r]); }
  X0=Math.min(X0,r.left);Y0=Math.min(Y0,r.top);X1=Math.max(X1,r.right);Y1=Math.max(Y1,r.bottom);
 }
 for(const [e,r] of keep){
  if(e.dataset.k==='wall'){e.setAttribute('fill','#17140F');e.setAttribute('stroke','#17140F');e.setAttribute('stroke-width','0.4');}
  else {e.setAttribute('stroke','#6B6152');e.setAttribute('stroke-width','0.5');}
  e.removeAttribute('data-k');
 }
 // drop empty groups
 for(let i=0;i<4;i++) svg.querySelectorAll('g').forEach(g=>{if(!g.closest('defs')&&!g.querySelector('path'))g.remove();});
 const pad=14; const vb=[X0-pad,Y0-pad,X1-X0+2*pad,Y1-Y0+2*pad];
 const lg=document.createElementNS('http://www.w3.org/2000/svg','g');
 lg.setAttribute('font-family','Heebo');lg.setAttribute('text-anchor','middle');lg.setAttribute('font-weight','600');lg.setAttribute('letter-spacing','0.8');
 for(const l of labels){
  const bal=l.t.includes('BALCONY');const fs_=bal?8.5:10.5;
  const t=document.createElementNS('http://www.w3.org/2000/svg','text');
  t.setAttribute('x',l.x.toFixed(1));t.setAttribute('y',(l.y-2).toFixed(1));t.setAttribute('font-size',fs_);
  t.setAttribute('fill',bal?'#8A6420':'#17140F');t.setAttribute('paint-order','stroke');t.setAttribute('stroke','#FBF8F1');t.setAttribute('stroke-width','3.2');t.setAttribute('stroke-linejoin','round');
  t.textContent=l.t;lg.appendChild(t);
  if(l.sub){const u=t.cloneNode();u.setAttribute('y',(l.y+8).toFixed(1));u.setAttribute('font-size','7.5');u.setAttribute('font-weight','500');u.setAttribute('fill','#8A6420');u.setAttribute('letter-spacing','0.4');u.textContent=l.sub;lg.appendChild(u);}
 }
 svg.appendChild(lg);
 svg.setAttribute('viewBox',vb.map(v=>v.toFixed(1)).join(' '));svg.removeAttribute('width');svg.removeAttribute('height');
 return {vb,svg:svg.outerHTML};
},[labels,dropArr]);
fs.writeFileSync(out,res.svg);console.log(unit,res.vb.map(Math.round).join(' '),(res.svg.length/1024|0)+'KB');await b.close();})();
