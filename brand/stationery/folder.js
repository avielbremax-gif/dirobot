const {contacts,ic}=require('./parts.js');const M=4;const PW=220*M,PH=310*M;
const panel=(inner,extra='')=>`<div class="blk rtl" style="width:${PW}px;height:${PH}px;flex-shrink:0;${extra}">${inner}</div>`;
const corner=(pos,bw)=>`<div class="corner" style="${pos};width:${26*M}px;height:${26*M}px;border-width:${bw}"></div>`;
const front=panel(`<div style="position:absolute;inset:0;clip-path:polygon(7% 95%,100% 71%,100% 100%,0 100%,0 96.8%)"><img src="emboss-dark.png" style="position:absolute;width:${165*M}px;right:${-40*M}px;bottom:${-55*M}px"></div>
<svg width="${PW}" height="${PH}" style="position:absolute;inset:0"><defs><linearGradient id="gf" x1="0" x2="1"><stop offset="0" stop-color="#9a7030"/><stop offset=".4" stop-color="#f6e2a8"/><stop offset=".65" stop-color="#b9893c"/><stop offset="1" stop-color="#e6c77f"/></linearGradient></defs>
<line x1="${PW*.07}" y1="${PH*.95}" x2="${PW}" y2="${PH*.71}" stroke="url(#gf)" stroke-width="5"/></svg>
<div style="position:absolute;left:0;right:0;top:${62*M}px;display:flex;flex-direction:column;align-items:center">
<img src="logo.png" style="width:${88*M}px"><div class="foil" style="width:${36*M}px;height:3px;margin:${12*M}px 0 ${7*M}px"></div>
<div style="font-family:H;font-weight:300;font-size:${5.6*M}px;letter-spacing:3px;color:#cdbb92">מכירה · השכרה · פרויקטים</div></div>`);
const back=panel(`<img src="emboss-dark.png" style="position:absolute;width:${150*M}px;left:${35*M}px;top:${22*M}px;-webkit-mask-image:linear-gradient(180deg,#000 60%,transparent 95%)">
<div style="position:absolute;bottom:${30*M}px;left:0;right:0;display:flex;flex-direction:column;align-items:center">
<div class="ftxt" style="font-family:F;font-weight:700;font-size:${13*M}px;white-space:nowrap">אביאל בן הרוש</div>
<div style="font-family:H;font-size:${4.6*M}px;color:#d8c9a6;letter-spacing:2px;margin:${3*M}px 0 ${10*M}px">יועץ נדל״ן · ABH REAL ESTATE</div>
<div style="display:flex;align-items:center;gap:${14*M}px">${contacts(8*M,5*M,'#ece2cc',16)}
<div style="text-align:center"><div class="foil" style="width:${36*M}px;height:${36*M}px;padding:${3*M}px;border-radius:12px"><img src="qr.svg" style="width:100%;display:block"></div>
<div style="font-family:H;font-weight:500;font-size:${4*M}px;color:#d6ad5e;margin-top:10px">סרקו לוואטסאפ</div></div></div></div>
<div class="foil" style="position:absolute;bottom:0;left:0;right:0;height:${3*M}px"></div>`);
const svc=[['הערכת שווי מדויקת','על בסיס עסקאות אמת באזור'],['צילום ווידאו מקצועיים','הנכס מוצג במיטבו'],['שיווק דיגיטלי ממוקד','רשתות, סטטוסים ומאגר קונים'],['סינון קונים רציניים','רק פניות עם יכולת ורצינות'],['משא ומתן מקצועי','להשגת המחיר הטוב ביותר'],['ליווי עד החתימה','ומעבר לה – לאורך כל הדרך']];
const inL=panel(`<img class="wm" src="mark.png" style="width:${170*M}px;left:${25*M}px;bottom:${-10*M}px;opacity:.03">
<div style="position:absolute;top:${30*M}px;right:${24*M}px;left:${24*M}px">
<div style="font-family:H;font-weight:400;font-size:${4.4*M}px;letter-spacing:4px;color:#bfa977">ABH REAL ESTATE</div>
<div class="ftxt" style="font-family:F;font-weight:700;font-size:${15*M}px;line-height:1.15;margin-top:${3*M}px">המעטפת המלאה<br>למוכרים ולקונים</div>
<div class="foil" style="width:${30*M}px;height:3px;margin:${9*M}px 0 ${12*M}px"></div>
${svc.map((s,i)=>`<div style="display:flex;align-items:flex-start;gap:${7*M}px;margin-bottom:${10*M}px">
<div class="ftxt" style="font-family:F;font-weight:700;font-size:${11*M}px;line-height:.9;width:${14*M}px">0${i+1}</div>
<div><div style="font-family:H;font-weight:500;font-size:${6.2*M}px;color:#f1e7cf">${s[0]}</div><div style="font-family:H;font-weight:300;font-size:${4.6*M}px;color:#a99b7e;margin-top:4px">${s[1]}</div></div></div>`).join('')}
</div>`);
const pocketTop=PH-112*M;
const inR=panel(`<div style="position:absolute;top:${34*M}px;right:${24*M}px;left:${24*M}px;text-align:center">
<img src="mark.png" style="width:${34*M}px;opacity:.9">
<div style="font-family:F;font-weight:500;font-size:${9.5*M}px;line-height:1.45;color:#efe5cc;margin-top:${12*M}px">נכס הוא לא רק נדל״ן –<br>הוא החלטה של חיים.<br><span class="ftxt" style="font-weight:700">אנחנו כאן כדי שתעשו אותה נכון.</span></div></div>
<div style="position:absolute;left:0;right:0;bottom:0;height:${112*M}px">
<svg width="${PW}" height="${112*M}" style="position:absolute;top:-${6*M}px;left:0;overflow:visible"><defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#9a7030"/><stop offset=".35" stop-color="#f3dc9e"/><stop offset=".6" stop-color="#b9893c"/><stop offset="1" stop-color="#e6c77f"/></linearGradient></defs>
<path d="M0 ${18*M} Q ${PW/2} ${-4*M} ${PW} ${18*M} L ${PW} ${120*M} L 0 ${120*M} Z" fill="#141414"/><path d="M0 ${18*M} Q ${PW/2} ${-4*M} ${PW} ${18*M}" fill="none" stroke="url(#g)" stroke-width="5"/></svg>
<div style="position:absolute;inset:0;box-shadow:inset 0 30px 40px -20px rgba(0,0,0,.6)"></div>
<div style="position:absolute;top:${28*M}px;left:${30*M}px;width:${90*M}px;height:${50*M}px">
<div style="position:absolute;left:0;top:0;width:${22*M}px;height:2px;background:#c9a25a;transform:rotate(-30deg);transform-origin:left"></div>
<div style="position:absolute;right:0;bottom:0;width:${22*M}px;height:2px;background:#c9a25a;transform:rotate(-30deg);transform-origin:right"></div>
</div>
<img src="logo.png" style="position:absolute;right:${30*M}px;top:${30*M}px;height:${48*M}px">
</div>`);
const spread=(a,b)=>`<div style="display:flex;direction:ltr">${a}<div style="width:2px;background:#000"></div>${b}</div>`;
module.exports=[{name:'folder-outside',w:PW*2+2,h:PH,html:spread(front,back),scale:3},{name:'folder-inside',w:PW*2+2,h:PH,html:spread(inL,inR),scale:3}];
