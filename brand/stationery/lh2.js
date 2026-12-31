const M=6,W=210*M,H=297*M;
const paper=`background:#f5f1e9;`;
const noise=`<div style="position:absolute;inset:0;opacity:.55;background:url(&quot;data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3'/%3E%3CfeColorMatrix values='0 0 0 0 .45 0 0 0 0 .4 0 0 0 0 .3 0 0 0 .08 0'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)'/%3E%3C/svg%3E&quot;)"></div>`;
const top=`<img src="logo.png" style="position:absolute;height:${32*M}px;left:50%;top:${11*M}px;transform:translateX(-50%)">
<div class="foil" style="position:absolute;height:2px;top:${34*M}px;right:${18*M}px;width:${(105-18-22)*M}px"></div>
<div class="foil" style="position:absolute;height:2px;top:${34*M}px;left:${18*M}px;width:${(105-18-22)*M}px"></div>`;
const foot=`<div class="foil" style="position:absolute;height:2px;bottom:${17*M}px;left:${18*M}px;right:${18*M}px"></div>
<div class="foil" style="position:absolute;height:${1.6*M}px;bottom:${17*M-1.6*M/2+1}px;right:${18*M}px;width:${34*M}px;clip-path:polygon(0 0,100% 0,100% 100%,4% 100%)"></div>
<div style="position:absolute;bottom:${8*M}px;left:0;right:0;text-align:center;font-family:H;font-weight:400;font-size:${3.5*M}px;color:#7d6538;letter-spacing:1px">
<span class="ltr">053-493-9277</span> &nbsp;·&nbsp; <span class="ltr">ABHREALESTATE.CO.IL</span> &nbsp;·&nbsp; ביתר עילית · ירושלים</div>`;
const emb=`<img src="emboss-light.png" style="position:absolute;width:${135*M}px;left:${-38*M}px;bottom:${-22*M}px;opacity:.9">`;
const lh=(body)=>`<div class="rtl" style="position:relative;overflow:hidden;width:${W}px;height:${H}px;${paper}">${noise}${emb}${top}${foot}${body||''}</div>`;
const sample=`<div style="position:absolute;top:${50*M}px;right:${22*M}px;left:${22*M}px;font-family:H;font-weight:300;font-size:${4.1*M}px;line-height:1.75;color:#2a2a2a">
<div style="text-align:left;color:#777">ביתר עילית · תאריך: ____________</div>
<div style="margin-top:${8*M}px">לכבוד<br><b style="font-weight:500">משפחת כהן</b><br>רחוב הרב ש״ך, ביתר עילית</div>
<div style="font-family:F;font-weight:700;font-size:${7.5*M}px;color:#111;margin-top:${10*M}px">הנדון: הצעת שיווק לנכס שלכם</div>
<div style="width:${22*M}px;height:4px;margin:${3*M}px 0 ${6*M}px" class="foil"></div>
<p>שלום רב,</p><p>תודה על הפגישה ועל האמון. בהמשך לשיחתנו, מצורפת תוכנית השיווק המלאה לנכס: הערכת שווי מבוססת עסקאות באזור, צילום ווידאו מקצועיים, חשיפה ממוקדת ברשתות ובמאגר הקונים שלנו, וליווי צמוד עד החתימה.</p>
<p style="margin-top:${4*M}px">אשמח לעמוד לרשותכם בכל שאלה.</p>
<p style="margin-top:${10*M}px">בברכה,</p><div class="ftxt" style="font-family:F;font-weight:700;font-size:${7*M}px">אביאל בן הרוש</div><div style="text-align:right"><span class="ltr" style="color:#8f7440;font-size:${3.6*M}px;letter-spacing:3px">ABH REAL ESTATE</span></div></div>`;
module.exports=[{name:'letterhead-blank',w:W,h:H,html:lh(),scale:2},{name:'letterhead-sample',w:W,h:H,html:lh(sample),scale:1}];
