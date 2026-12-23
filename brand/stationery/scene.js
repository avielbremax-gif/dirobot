const k=3.4;const it=(src,mmW,mmH,x,y,r,z)=>`<img src="${src}" style="position:absolute;left:${x}px;top:${y}px;width:${mmW*k}px;height:${mmH*k}px;transform:rotate(${r}deg);z-index:${z};box-shadow:0 30px 50px rgba(0,0,0,.55),0 6px 12px rgba(0,0,0,.45)">`;
const html=`<div style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 35%,#4a4642 0%,#24221f 55%,#0b0b0a 100%)"></div>
<div style="position:absolute;inset:0;opacity:.7;background:url(&quot;data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.55' numOctaves='4'/%3E%3CfeColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .16 0'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)'/%3E%3C/svg%3E&quot;)"></div>
${it('letterhead-sample.png',210,297,150,300,-7,1)}
${it('folder-front.png',220,310,800,170,3,2)}
${it('envelope-front.png',220,110,1590,1020,-5,3)}
${it('card-back.png',90,50,1700,640,-8,4)}
${it('card-front.png',90,50,1800,330,11,5)}
<div style="position:absolute;inset:0;z-index:9;background:linear-gradient(115deg,rgba(255,255,255,.07),transparent 40%,transparent 70%,rgba(255,255,255,.04))"></div>`;
module.exports=[{name:'ABH-stationery-mockup',w:2400,h:1600,html,scale:1}];
