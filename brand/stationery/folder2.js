const {ic}=require('./parts.js');const M=4;const PW=220*M,PH=310*M;
const gd=`background:linear-gradient(120deg,#7d5a22 0%,#b8893f 25%,#e0c07a 40%,#a8792f 60%,#c9a25a 80%,#8a6326 100%);-webkit-background-clip:text;color:transparent`;
const linen=(c)=>`<div style="position:absolute;inset:0;pointer-events:none;opacity:${c?'.9':'.6'};background:
repeating-linear-gradient(0deg,rgba(120,100,60,.035) 0 1px,transparent 1px 3px),repeating-linear-gradient(90deg,rgba(120,100,60,.03) 0 1px,transparent 1px 4px)"></div>
<div style="position:absolute;inset:0;opacity:.5;background:url(&quot;data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3'/%3E%3CfeColorMatrix values='0 0 0 0 .4 0 0 0 0 .35 0 0 0 0 .25 0 0 0 .07 0'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)'/%3E%3C/svg%3E&quot;)"></div>`;
const frame=(col)=>`<div style="position:absolute;inset:${13*M}px;border:2.5px solid ${col}"></div><div style="position:absolute;inset:${15.5*M}px;border:1px solid ${col}"></div>
${[['top',13],['bottom',13]].map(([s,v])=>`<div style="position:absolute;${s}:${v*M-7}px;left:50%;width:14px;height:14px;transform:translateX(-50%) rotate(45deg);background:${col}"></div>`).join('')}`;
const P=(bg,inner)=>`<div class="rtl" style="position:relative;overflow:hidden;width:${PW}px;height:${PH}px;flex-shrink:0;background:${bg}">${inner}</div>`;
const IV='#f4efe5',GOLD='#b48a45',TXT='#3a3224',SUB='#7d6a48';
const orn=(w)=>`<div style="display:flex;align-items:center;justify-content:center;gap:12px;margin:0 auto"><div style="width:${w}px;height:1px;background:${GOLD}"></div><div style="width:9px;height:9px;transform:rotate(45deg);border:1.5px solid ${GOLD}"></div><div style="width:${w}px;height:1px;background:${GOLD}"></div></div>`;
const front=P(IV,linen()+frame(GOLD)+`<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding-bottom:${10*M}px">
<img src="logo.png" style="width:${82*M}px">
<div style="margin:${14*M}px 0 ${7*M}px">${orn(28*M)}</div>
<div style="font-family:F;font-weight:500;font-size:${6.6*M}px;letter-spacing:2px;color:${SUB}">מכירה · השכרה · פרויקטים</div></div>
<div style="position:absolute;bottom:${24*M}px;left:0;right:0;text-align:center;font-family:H;font-weight:400;font-size:${3.8*M}px;letter-spacing:1.5px;color:${SUB}">ביתר עילית · ירושלים</div>`);
const back=P(IV,linen()+frame(GOLD)+`<div style="position:absolute;left:0;right:0;bottom:${34*M}px;display:flex;flex-direction:column;align-items:center">
<div style="font-family:F;font-weight:700;font-size:${11*M}px;${gd}">אביאל בן הרוש</div>
<div style="font-family:H;font-weight:400;font-size:${4.2*M}px;color:${SUB};letter-spacing:2px;margin-top:6px">יועץ נדל״ן · ABH REAL ESTATE</div>
<div style="margin:${8*M}px 0">${orn(18*M)}</div>
<div style="display:flex;gap:${7*M}px;font-family:H;font-weight:400;font-size:${4.3*M}px;color:${TXT}">
<span style="display:flex;align-items:center;gap:8px">${ic('wa',6*M)}<span class="ltr">053-493-9277</span></span>
<span style="display:flex;align-items:center;gap:8px">${ic('web',6*M)}<span class="ltr">ABHREALESTATE.CO.IL</span></span></div>
<div style="margin-top:${9*M}px;padding:${2.5*M}px;border:1.5px solid ${GOLD};background:#fff8"><img src="qr.svg" style="width:${28*M}px;display:block"></div>
<div style="font-family:H;font-weight:500;font-size:${3.6*M}px;color:${SUB};margin-top:10px;letter-spacing:1px">סרקו לשיחה בוואטסאפ</div></div>`);
const svc=[['הערכת שווי מדויקת','על בסיס עסקאות אמת באזור'],['צילום ווידאו מקצועיים','הנכס מוצג במיטבו'],['שיווק ממוקד','רשתות, סטטוסים ומאגר קונים'],['סינון קונים רציניים','רק פניות עם יכולת ורצינות'],['משא ומתן מקצועי','להשגת המחיר הטוב ביותר'],['ליווי עד החתימה','ומעבר לה – לאורך כל הדרך']];
const heb=['א','ב','ג','ד','ה','ו'];
const inL=P(IV,linen()+frame(GOLD)+`<div style="position:absolute;top:${30*M}px;left:${24*M}px;right:${24*M}px;text-align:center">
<div style="font-family:H;font-weight:400;font-size:${3.8*M}px;letter-spacing:5px;color:${SUB}">ABH REAL ESTATE</div>
<div style="font-family:F;font-weight:700;font-size:${12.5*M}px;line-height:1.2;margin-top:${4*M}px;${gd}">המעטפת המלאה</div>
<div style="font-family:F;font-weight:500;font-size:${6*M}px;color:${TXT};margin-top:${2*M}px">למוכרים ולקונים</div>
<div style="margin:${8*M}px 0 ${9*M}px">${orn(22*M)}</div>
${svc.map((s,i)=>`<div style="margin-bottom:${7.2*M}px"><div style="font-family:F;font-weight:700;font-size:${6.2*M}px;color:${TXT}"><span style="${gd}">${heb[i]}.</span>&nbsp; ${s[0]}</div><div style="font-family:H;font-weight:300;font-size:${4.3*M}px;color:${SUB};margin-top:3px">${s[1]}</div></div>`).join('')}</div>`);
const pk=112*M;
const inR=P(IV,linen()+frame(GOLD)+`<div style="position:absolute;top:${40*M}px;left:${26*M}px;right:${26*M}px;text-align:center">
<img src="logo.png" style="width:${38*M}px">
<div style="margin:${10*M}px 0">${orn(16*M)}</div>
<div style="font-family:F;font-weight:500;font-size:${7.6*M}px;line-height:1.6;color:${TXT}">נכס הוא לא רק נדל״ן –<br>הוא החלטה של חיים.<br><span style="font-weight:700;${gd}">אנחנו כאן כדי שתעשו אותה נכון.</span></div></div>
<div style="position:absolute;left:0;right:0;bottom:0;height:${pk}px;background:#ebe3d3;box-shadow:0 -10px 24px rgba(80,60,20,.12)">${linen(1)}
<div style="position:absolute;top:0;left:0;right:0;height:3px;background:${GOLD}"></div><div style="position:absolute;top:7px;left:0;right:0;height:1px;background:${GOLD}"></div>
<div style="position:absolute;top:${22*M}px;left:50%;transform:translateX(-50%);width:${92*M}px;height:${52*M}px">
<div style="position:absolute;left:0;top:${6*M}px;width:${20*M}px;height:1.5px;background:${GOLD};transform:rotate(-28deg);transform-origin:left"></div>
<div style="position:absolute;right:0;bottom:${6*M}px;width:${20*M}px;height:1.5px;background:${GOLD};transform:rotate(-28deg);transform-origin:right"></div></div>
<div style="position:absolute;bottom:${20*M}px;left:0;right:0;text-align:center;font-family:F;font-weight:500;font-size:${4.6*M}px;color:${SUB};letter-spacing:2px">ABH · אביאל בן הרוש</div></div>`);
// variant B front: black classic
const frontB=`<div class="blk rtl" style="width:${PW}px;height:${PH}px">${frame('#c9a25a')}<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding-bottom:${10*M}px">
<img src="logo.png" style="width:${82*M}px;position:relative"><div style="margin:${14*M}px 0 ${7*M}px;filter:brightness(1.25)">${orn(28*M)}</div>
<div style="font-family:F;font-weight:500;font-size:${6.6*M}px;letter-spacing:2px;color:#d8c9a6;position:relative">מכירה · השכרה · פרויקטים</div></div>
<div style="position:absolute;bottom:${24*M}px;left:0;right:0;text-align:center;font-family:H;font-weight:400;font-size:${3.8*M}px;letter-spacing:1.5px;color:#bfa977">ביתר עילית · ירושלים</div></div>`;
const spread=(a,b)=>`<div style="display:flex;direction:ltr">${a}<div style="width:2px;background:#d9cfbb"></div>${b}</div>`;
module.exports=[{name:'folder2-outside',w:PW*2+2,h:PH,html:spread(front,back),scale:3},{name:'folder2-inside',w:PW*2+2,h:PH,html:spread(inL,inR),scale:3},{name:'folder2-frontB',w:PW,h:PH,html:frontB,scale:3}];
