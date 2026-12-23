const signLogo={name:'sign-logo',w:240,h:240,scale:1,html:`<div class="blk" style="width:240px;height:240px;display:flex;align-items:center;justify-content:center;border-radius:0"><img src="logo.png" style="height:200px;position:relative"></div>`};
const sigHTML=(logo)=>`<table dir="rtl" cellpadding="0" cellspacing="0" border="0" style="font-family:Arial,Helvetica,sans-serif;direction:rtl;color:#2a2a2a">
<tr><td style="padding-left:16px;vertical-align:middle"><img src="${logo}" width="110" height="110" alt="ABH REAL ESTATE" style="display:block;border-radius:10px"></td>
<td style="border-right:2px solid #C9A25A;padding-right:16px;vertical-align:middle">
<div style="font-size:19px;font-weight:bold;color:#A97B32;line-height:1.2">אביאל בן הרוש</div>
<div style="font-size:13px;color:#666;padding:2px 0 8px;letter-spacing:.5px">יועץ נדל״ן · ABH REAL ESTATE</div>
<div style="font-size:13px;line-height:1.75">
<span style="color:#A97B32">וואטסאפ / טלפון:</span> <a href="https://wa.me/972534939277" style="color:#2a2a2a;text-decoration:none"><span dir="ltr">053-493-9277</span></a><br>
<span style="color:#A97B32">אתר:</span> <a href="https://abhrealestate.co.il" style="color:#2a2a2a;text-decoration:none">ABHREALESTATE.CO.IL</a><br>
<span style="color:#A97B32">אזור פעילות:</span> ביתר עילית · ירושלים</div></td></tr>
<tr><td colspan="2" style="padding-top:10px"><div style="height:2px;width:340px;background:#C9A25A;line-height:2px;font-size:0">&nbsp;</div>
<div style="font-size:11px;color:#8F7440;padding-top:6px;letter-spacing:1px">מכירה · השכרה · פרויקטים · ליווי מלא מקצה לקצה</div></td></tr></table>`;
const preview={name:'signature-preview',w:900,h:420,scale:2,html:`<div style="background:#fff;width:900px;height:420px;padding:40px 50px;direction:rtl;font-family:Arial">
<div style="font-size:15px;color:#222;line-height:1.7">שלום רב,<br>מצורפת תוכנית השיווק לנכס כפי שסיכמנו. אשמח לעמוד לרשותכם בכל שאלה.<br><br>בברכה,</div>
<div style="color:#999;margin:10px 0">--</div>${sigHTML('sign-logo.png')}</div>`};
module.exports=[signLogo,preview];module.exports.sigHTML=sigHTML;
