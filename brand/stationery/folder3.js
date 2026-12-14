const {ic}=require('./parts.js');const M=4;const PW=220*M,PH=310*M;
const defs0=(w,h)=>`<defs><linearGradient id="fg" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${w}" y2="${h*.6}"><stop offset="0" stop-color="#8a6326"/><stop offset=".18" stop-color="#d9b469"/><stop offset=".3" stop-color="#fff1c6"/><stop offset=".42" stop-color="#e2bd72"/><stop offset=".58" stop-color="#a8792f"/><stop offset=".72" stop-color="#f0d590"/><stop offset=".88" stop-color="#b98a3e"/><stop offset="1" stop-color="#e6c77f"/></linearGradient></defs>`;const defs=defs0(880,1240);
// art-deco frame: outer rect, inner rect with stepped (notched) corners, corner diamonds, top/bottom sunburst
const frame=(w,h,o=12,g=3.2,n=9)=>{o*=M;g*=M;n*=M;const i=o+g;
 const notch=(x0,y0,x1,y1)=>`M${x0+n},${y0} H${x1-n} V${y0+n} H${x1} V${y1-n} H${x1-n} V${y1} H${x0+n} V${y1-n} H${x0} V${y0+n} H${x0+n} Z`;
 const fan=(cx,cy,dir)=>{let s='';const R=15*M;for(let k=0;k<=8;k++){const a=Math.PI*(k/8);const x=cx+Math.cos(a)*R,y=cy+dir*Math.sin(a)*R;s+=`<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}"/>`}
  return s+`<path d="M${cx-R} ${cy} A${R} ${R} 0 0 ${dir>0?0:1} ${cx+R} ${cy}" fill="none"/><path d="M${cx-R*.55} ${cy} A${R*.55} ${R*.55} 0 0 ${dir>0?0:1} ${cx+R*.55} ${cy}" fill="none"/>`};
 const dia=(x,y,s)=>`<rect x="${x-s/2}" y="${y-s/2}" width="${s}" height="${s}" transform="rotate(45 ${x} ${y})" fill="url(#fg)" stroke="none"/>`;
 return `<svg width="${w}" height="${h}" style="position:absolute;inset:0">${defs0(w,h)}<g stroke="url(#fg)" fill="none">
 <rect x="${o}" y="${o}" width="${w-2*o}" height="${h-2*o}" stroke-width="3.5"/>
 <path d="${notch(i,i,w-i,h-i)}" stroke-width="1.6"/>
 <g stroke-width="1.4">${fan(w/2,i,1)}${fan(w/2,h-i,-1)}</g></g>
 ${dia(i+n/2,i+n/2,10)}${dia(w-i-n/2,i+n/2,10)}${dia(i+n/2,h-i-n/2,10)}${dia(w-i-n/2,h-i-n/2,10)}</svg>`};
const orn=(w)=>`<svg width="${w*2+70}" height="20" style="display:block;margin:0 auto">${defs0(w*2+70,60)}<g stroke="url(#fg)" fill="none"><line x1="0" y1="10" x2="${w}" y2="10" stroke-width="1.5"/><line x1="${w+70}" y1="10" x2="${w*2+70}" y2="10" stroke-width="1.5"/>
<rect x="${w+27}" y="2" width="16" height="16" transform="rotate(45 ${w+35} 10)" stroke-width="1.5"/></g><circle cx="${w+12}" cy="10" r="2.5" fill="url(#fg)"/><circle cx="${w+58}" cy="10" r="2.5" fill="url(#fg)"/><rect x="${w+31}" y="6" width="8" height="8" transform="rotate(45 ${w+35} 10)" fill="url(#fg)"/></svg>`;
const P=(inner)=>`<div class="blk rtl" style="width:${PW}px;height:${PH}px;flex-shrink:0">${inner}</div>`;
const front=P(`<img src="emboss-dark.png" style="position:absolute;width:${150*M}px;left:50%;top:${48*M}px;transform:translateX(-50%);opacity:.9;-webkit-mask-image:radial-gradient(ellipse at 50% 45%,#000 40%,transparent 75%)">`+frame(PW,PH)+`
<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding-bottom:${6*M}px">
<img src="logo.png" style="width:${92*M}px;position:relative;filter:drop-shadow(0 6px 14px rgba(0,0,0,.6))">
<div style="margin:${13*M}px 0 ${7*M}px;position:relative">${orn(26*M)}</div>
<div class="ftxt" style="font-family:F;font-weight:700;font-size:${7.2*M}px;letter-spacing:2px;position:relative">מכירה · השכרה · פרויקטים</div></div>
<div class="ftxt" style="position:absolute;bottom:${34*M}px;left:0;right:0;text-align:center;font-family:H;font-weight:500;font-size:${4*M}px;letter-spacing:1.5px">ביתר עילית · ירושלים</div>`);
const back=P(`<img src="emboss-dark.png" style="position:absolute;width:${130*M}px;left:50%;top:${40*M}px;transform:translateX(-50%);-webkit-mask-image:linear-gradient(180deg,#000 50%,transparent 90%)">`+frame(PW,PH)+`
<div style="position:absolute;left:0;right:0;bottom:${40*M}px;display:flex;flex-direction:column;align-items:center">
<div class="ftxt" style="font-family:F;font-weight:700;font-size:${13*M}px;white-space:nowrap">אביאל בן הרוש</div>
<div style="font-family:H;font-weight:400;font-size:${4.4*M}px;color:#d8c9a6;letter-spacing:2px;margin-top:6px">יועץ נדל״ן · ABH REAL ESTATE</div>
<div style="margin:${8*M}px 0">${orn(16*M)}</div>
<div style="display:flex;gap:${8*M}px;font-family:H;font-weight:300;font-size:${4.6*M}px;color:#ece2cc">
<span style="display:flex;align-items:center;gap:10px">${ic('wa',7*M)}<span class="ltr">053-493-9277</span></span>
<span style="display:flex;align-items:center;gap:10px">${ic('web',7*M)}<span class="ltr">ABHREALESTATE.CO.IL</span></span></div>
<div class="foil" style="margin-top:${9*M}px;padding:${2.6*M}px;border-radius:10px"><img src="qr.svg" style="width:${30*M}px;display:block"></div>
<div class="ftxt" style="font-family:H;font-weight:500;font-size:${4*M}px;margin-top:10px">סרקו לשיחה בוואטסאפ</div></div>`);
const svc=[['הערכת שווי מדויקת','על בסיס עסקאות אמת באזור'],['צילום ווידאו מקצועיים','הנכס מוצג במיטבו'],['שיווק דיגיטלי ממוקד','רשתות, סטטוסים ומאגר קונים'],['סינון קונים רציניים','רק פניות עם יכולת ורצינות'],['משא ומתן מקצועי','להשגת המחיר הטוב ביותר'],['ליווי עד החתימה','ומעבר לה – לאורך כל הדרך']];
const inL=P(frame(PW,PH)+`<div style="position:absolute;top:${40*M}px;left:${26*M}px;right:${26*M}px;text-align:center">
<div style="font-family:H;font-weight:400;font-size:${3.8*M}px;letter-spacing:5px;color:#bfa977">ABH REAL ESTATE</div>
<div class="ftxt" style="font-family:F;font-weight:700;font-size:${13*M}px;line-height:1.2;margin-top:${3*M}px">המעטפת המלאה</div>
<div style="font-family:F;font-weight:500;font-size:${6*M}px;color:#ece2cc;margin-top:${1*M}px">למוכרים ולקונים</div>
<div style="margin:${8*M}px 0 ${9*M}px">${orn(18*M)}</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:${15*M}px ${8*M}px">${svc.map((s,i)=>`<div style="border-top:1px solid #c9a25a66;padding-top:${4*M}px">
<div class="ftxt" style="font-family:F;font-weight:700;font-size:${9*M}px;line-height:1">0${i+1}</div>
<div style="font-family:F;font-weight:700;font-size:${5.4*M}px;color:#f1e7cf;margin-top:${2.5*M}px">${s[0]}</div>
<div style="font-family:H;font-weight:300;font-size:${3.9*M}px;color:#a99b7e;margin-top:4px">${s[1]}</div></div>`).join('')}</div></div>`);
const pk=110*M;
const inR=P(frame(PW,PH)+`<div style="position:absolute;top:${40*M}px;left:${26*M}px;right:${26*M}px;text-align:center">
<img src="logo.png" style="width:${40*M}px;position:relative"><div style="margin:${9*M}px 0">${orn(14*M)}</div>
<div style="font-family:F;font-weight:500;font-size:${7.6*M}px;line-height:1.6;color:#efe5cc">נכס הוא לא רק נדל״ן –<br>הוא החלטה של חיים.<br><span class="ftxt" style="font-weight:700">אנחנו כאן כדי שתעשו אותה נכון.</span></div></div>
<div style="position:absolute;left:0;right:0;bottom:0;height:${pk}px">
<svg width="${PW}" height="${pk+20}" style="position:absolute;top:-20px;left:0">${defs}
<path d="M0 ${20+16*M} H${PW/2-30*M} L${PW/2-22*M} ${20+8*M} H${PW/2+22*M} L${PW/2+30*M} ${20+16*M} H${PW} V${pk+20} H0 Z" fill="#121212"/>
<path d="M0 ${20+16*M} H${PW/2-30*M} L${PW/2-22*M} ${20+8*M} H${PW/2+22*M} L${PW/2+30*M} ${20+16*M} H${PW}" fill="none" stroke="url(#fg)" stroke-width="4"/>
<path d="M0 ${20+19*M} H${PW/2-31.5*M} L${PW/2-23.5*M} ${20+11*M} H${PW/2+23.5*M} L${PW/2+31.5*M} ${20+19*M} H${PW}" fill="none" stroke="url(#fg)" stroke-width="1.3"/></svg>
<div style="position:absolute;inset:${16*M}px 0 0 0;box-shadow:inset 0 30px 40px -24px rgba(0,0,0,.8)"></div>
<img src="emboss-dark.png" style="position:absolute;width:${90*M}px;right:${-10*M}px;bottom:${-28*M}px">
<div style="position:absolute;top:${40*M}px;left:${30*M}px;width:${90*M}px;height:${48*M}px">
<div style="position:absolute;left:0;top:${4*M}px;width:${20*M}px;height:2px;background:#c9a25a;transform:rotate(-28deg);transform-origin:left"></div>
<div style="position:absolute;right:0;bottom:${4*M}px;width:${20*M}px;height:2px;background:#c9a25a;transform:rotate(-28deg);transform-origin:right"></div></div>
<img src="logo.png" style="position:absolute;top:${16*M}px;left:50%;transform:translateX(-50%);height:${13*M}px;display:none">
</div>`);
const spread=(a,b)=>`<div style="display:flex;direction:ltr">${a}<div style="width:2px;background:#000"></div>${b}</div>`;
module.exports=[{name:'folder3-outside',w:PW*2+2,h:PH,html:spread(front,back),scale:3},{name:'folder3-inside',w:PW*2+2,h:PH,html:spread(inL,inR),scale:3}];
