const {contacts}=require('./parts.js');const M=6;
const W=210*M,H=297*M;
const head=`<div class="blk" style="position:absolute;top:0;left:0;right:0;height:${36*M}px">
 <div style="position:absolute;right:${18*M}px;top:50%;transform:translateY(-50%);display:flex;align-items:center;gap:${7*M}px">
  <img src="logo.png" style="height:${27*M}px">
  <div style="border-right:2px solid #c9a25a55;padding-right:${6*M}px"><div class="ftxt" style="font-family:F;font-weight:700;font-size:${11*M}px;line-height:1.05;white-space:nowrap">אביאל בן הרוש</div>
  <div style="font-family:H;font-weight:400;font-size:${4.3*M}px;color:#d8c9a6;letter-spacing:1.5px;margin-top:10px;white-space:nowrap">יועץ נדל״ן · ABH REAL ESTATE</div></div></div>
 <div style="position:absolute;left:${18*M}px;top:50%;transform:translateY(-50%)">${contacts(5.6*M,3.9*M,'#ece2cc',12)}</div>
</div><div class="foil" style="position:absolute;top:${36*M}px;left:0;right:0;height:${1.1*M}px"></div>`;
const foot=`<div style="position:absolute;bottom:${12*M}px;left:${18*M}px;right:${18*M}px;text-align:center;font-family:H;font-weight:400;font-size:${3.6*M}px;letter-spacing:3px;color:#8f7440">מכירה · השכרה · פרויקטים · ליווי מלא מקצה לקצה</div>
<div class="foil" style="position:absolute;bottom:${7*M}px;left:0;right:0;height:${.8*M}px"></div>
<div class="blk" style="position:absolute;bottom:0;left:0;right:0;height:${7*M}px"></div>`;
const wmW=`<img src="mark.png" style="position:absolute;width:${120*M}px;left:50%;top:52%;transform:translate(-50%,-50%);opacity:.05;-webkit-mask-image:linear-gradient(180deg,#000 50%,transparent 95%)">`;
const lh=(body)=>`<div class="rtl" style="position:relative;width:${W}px;height:${H}px;background:#fff">${wmW}${head}${body||''}${foot}</div>`;
const sample=`<div style="position:absolute;top:${50*M}px;right:${22*M}px;left:${22*M}px;font-family:H;font-weight:300;font-size:${4.1*M}px;line-height:1.75;color:#2a2a2a">
<div style="text-align:left;color:#777">ביתר עילית · תאריך: ____________</div>
<div style="margin-top:${8*M}px">לכבוד<br><b style="font-weight:500">משפחת כהן</b><br>רחוב הרב ש״ך, ביתר עילית</div>
<div style="font-family:F;font-weight:700;font-size:${7.5*M}px;color:#111;margin-top:${10*M}px">הנדון: הצעת שיווק לנכס שלכם</div>
<div style="width:${22*M}px;height:4px;margin:${3*M}px 0 ${6*M}px" class="foil"></div>
<p>שלום רב,</p><p>תודה על הפגישה ועל האמון. בהמשך לשיחתנו, מצורפת תוכנית השיווק המלאה לנכס: הערכת שווי מבוססת עסקאות באזור, צילום ווידאו מקצועיים, חשיפה ממוקדת ברשתות ובמאגר הקונים שלנו, וליווי צמוד עד החתימה.</p>
<p style="margin-top:${4*M}px">אשמח לעמוד לרשותכם בכל שאלה.</p>
<p style="margin-top:${10*M}px">בברכה,</p><div class="ftxt" style="font-family:F;font-weight:700;font-size:${7*M}px">אביאל בן הרוש</div><div style="text-align:right"><span class="ltr" style="color:#8f7440;font-size:${3.6*M}px;letter-spacing:3px">ABH REAL ESTATE</span></div></div>`;
// DL envelope 220x110
const EW=220*M,EH=110*M;
const envF=`<div class="blk rtl" style="width:${EW}px;height:${EH}px">
<div style="position:absolute;left:0;right:0;top:0;bottom:${14*M}px;overflow:hidden"><img src="emboss-dark.png" style="position:absolute;width:${105*M}px;left:${-22*M}px;top:${28*M}px"></div>
<div style="position:absolute;right:${12*M}px;top:${11*M}px;display:flex;align-items:center;gap:${5*M}px">
 <img src="logo.png" style="height:${24*M}px"><div><div class="ftxt" style="font-family:F;font-weight:700;font-size:${7.4*M}px;white-space:nowrap;line-height:1.1">אביאל בן הרוש</div>
 <div style="font-family:H;font-weight:300;font-size:${3.3*M}px;color:#cdbb92;letter-spacing:2px;margin-top:8px">ABH REAL ESTATE · יועץ נדל״ן</div></div></div>
<div class="foil" style="position:absolute;left:0;right:0;bottom:${13*M}px;height:${.9*M}px"></div>
<div style="position:absolute;left:${12*M}px;bottom:${5*M}px;font-family:L;font-weight:300;font-size:${3.1*M}px;letter-spacing:3px;color:#bfa977">ABHREALESTATE.CO.IL</div>
<div style="position:absolute;right:${12*M}px;bottom:${5*M}px;font-family:H;font-weight:300;font-size:${3.1*M}px;letter-spacing:2px;color:#bfa977">053-493-9277 · ביתר עילית · ירושלים</div>
</div>`;
const fy=62*M;
const envB=`<div class="blk rtl" style="width:${EW}px;height:${EH}px">
<svg width="${EW}" height="${EH}" style="position:absolute;inset:0"><defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#9a7030"/><stop offset=".35" stop-color="#f3dc9e"/><stop offset=".6" stop-color="#b9893c"/><stop offset="1" stop-color="#e6c77f"/></linearGradient></defs>
<polyline points="0,2 ${EW/2},${fy} ${EW},2" fill="rgba(0,0,0,.18)" stroke="url(#g)" stroke-width="5"/></svg><div style="position:absolute;inset:0;clip-path:polygon(0 0,50% ${fy/EH*100}%,100% 0,100% 100%,0 100%)"><img src="emboss-dark.png" style="position:absolute;width:${90*M}px;right:${-14*M}px;bottom:${-30*M}px"></div>
<img src="logo.png" style="position:absolute;height:${22*M}px;left:50%;top:${fy+5*M}px;transform:translateX(-50%)">
</div>`;
module.exports=[
{name:'letterhead-blank',w:W,h:H,html:lh(),scale:2},
{name:'letterhead-sample',w:W,h:H,html:lh(sample),scale:1},
{name:'envelope-front',w:EW,h:EH,html:envF,scale:2},
{name:'envelope-back',w:EW,h:EH,html:envB,scale:2}];
