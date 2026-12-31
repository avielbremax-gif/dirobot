// node extract.js out.json  file1.html:W:H:name ...   -> bg PNGs (text hidden) + text items json
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{const out=process.argv[2];const jobs=process.argv.slice(3);const b=await chromium.launch();const res={};
for(const j of jobs){const [f,W,H,name]=j.split(':');const p=await b.newPage({viewport:{width:+W,height:+H},deviceScaleFactor:3});
await p.goto('file://'+f);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(150);
const items=await p.evaluate(()=>{const els=new Set();const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
 while(n=tw.nextNode()){if(n.textContent.trim())els.add(n.parentElement)}
 // climb to block-ish container that directly holds text (keep inline spans merged into nearest block)
 const blocks=new Set();for(const e of els){let x=e;while(x&&getComputedStyle(x).display==='inline'&&x.parentElement)x=x.parentElement;blocks.add(x)}
 const out=[];for(const e of blocks){const tns=[];const col=(nd)=>{for(const c of nd.childNodes){if(c.nodeType===3&&c.textContent.trim())tns.push(c);else if(c.nodeType===1&&c.tagName!=='BR'&&getComputedStyle(c).display==='inline')col(c);}};col(e);
  const rects=[];for(const t of tns){const r=document.createRange();r.selectNodeContents(t);rects.push(...[...r.getClientRects()].filter(q=>q.width>0));}if(!rects.length)continue;
  const tops=[];for(const q of rects){if(!tops.some(t=>Math.abs(t-q.top)<q.height*.5))tops.push(q.top)}
  let L=1e9,T=1e9,R=-1e9,B=-1e9;for(const q of rects){L=Math.min(L,q.left);T=Math.min(T,q.top);R=Math.max(R,q.right);B=Math.max(B,q.bottom)}
  // text with line breaks; take direct text including inline children
  let txt='';const segs=[];const gc=(el)=>{const c=getComputedStyle(el);return (c.backgroundClip==='text'||c.webkitBackgroundClip==='text')?'#D9B469':(c.color==='rgba(0, 0, 0, 0)'?null:c.color)};
  const walk=(nd,col)=>{for(const c of nd.childNodes){if(c.nodeType===3){const t=c.textContent.replace(/\s+/g,' ');txt+=t;segs.push([t,col,getComputedStyle(nd).fontWeight])}else if(c.tagName==='BR'){txt+='\n';segs.push(['\n',col])}else if(getComputedStyle(c).display==='inline')walk(c,gc(c)||col);}};walk(e,gc(e));
  txt=txt.split('\n').map(s=>s.trim()).join('\n').trim();if(!txt)continue;
  const cs=getComputedStyle(e);const gold=(cs.backgroundClip==='text'||cs.webkitBackgroundClip==='text');
  out.push({txt,L,T,R,B,ff:cs.fontFamily,fw:cs.fontWeight,fs:parseFloat(cs.fontSize),color:gold?'#D9B469':cs.color,ls:parseFloat(cs.letterSpacing)||0,align:cs.textAlign,lh:parseFloat(cs.lineHeight)||parseFloat(cs.fontSize)*1.2,lines:tops.length,segs});}
 return out;});
await p.evaluate(()=>{const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);const ns=[];let n;while(n=tw.nextNode())if(n.textContent.trim())ns.push(n);
 for(const n of ns){const s=document.createElement('span');s.style.visibility='hidden';n.parentNode.insertBefore(s,n);s.appendChild(n);}});
await p.screenshot({path:path.join(__dirname,name+'-bg.png')});res[name]={W:+W,H:+H,items};await p.close();console.log(name,items.length);}
fs.writeFileSync(out,JSON.stringify(res,null,1));await b.close();})();
