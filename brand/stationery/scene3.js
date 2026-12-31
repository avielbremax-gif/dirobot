const k=3.4;const it=(src,w,h,x,y,r,z)=>`<img src="${src}" style="position:absolute;left:${x}px;top:${y}px;width:${w*k}px;height:${h*k}px;transform:rotate(${r}deg);z-index:${z};box-shadow:0 30px 50px rgba(0,0,0,.5),0 6px 12px rgba(0,0,0,.35)">`;
const html=`<div style="position:absolute;inset:0;background:radial-gradient(ellipse at 45% 35%,#56504a 0%,#2a2724 55%,#0e0d0c 100%)"></div>
<div style="position:absolute;inset:0;opacity:.7;background:url(&quot;data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.55' numOctaves='4'/%3E%3CfeColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .16 0'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)'/%3E%3C/svg%3E&quot;)"></div>
${it('folder3-inside.png',440.5,310,90,330,-4,1)}
${it('folder3-front.png',220,310,1560,170,6,2)}
${it('card-front.png',90,50,1090,1060,-9,3)}
<div style="position:absolute;inset:0;z-index:9;background:linear-gradient(115deg,rgba(255,255,255,.08),transparent 40%,transparent 70%,rgba(255,255,255,.04))"></div>`;
module.exports=[{name:'folder3-mockup',w:2400,h:1600,html,scale:1}];
