const M=6,W=210*M,H=297*M;
const head=(t,sub)=>`<div class="blk" style="height:${40*M}px;padding:0 ${18*M}px;display:flex;align-items:center;justify-content:space-between">
<div><div style="font-family:H;font-size:${3.8*M}px;letter-spacing:4px;color:#bfa977">ABH REAL ESTATE · ספר מותג</div>
<div class="ftxt" style="font-family:F;font-weight:700;font-size:${13*M}px;line-height:1.15;margin-top:6px">${t}</div>
<div style="font-family:H;font-weight:300;font-size:${4.6*M}px;color:#d8c9a6;margin-top:6px">${sub}</div></div>
<img src="logo.png" style="height:${28*M}px;position:relative"></div><div class="foil" style="height:${1.1*M}px"></div>`;
const h2=t=>`<div style="font-family:F;font-weight:700;font-size:${7*M}px;color:#111;margin:${6.5*M}px 0 ${1*M}px">${t}</div><div class="foil" style="width:${18*M}px;height:4px;margin-bottom:${3.5*M}px"></div>`;
const tx=`font-family:H,L;font-weight:300;font-size:${4*M}px;color:#333;line-height:1.5`;
const page=(inner)=>`<div class="rtl" style="width:${W}px;height:${H}px;background:#fbf9f5;position:relative">${inner}
<div style="position:absolute;bottom:0;left:0;right:0"><div class="foil" style="height:${.8*M}px"></div><div class="blk" style="height:${7*M}px"></div></div></div>`;
const sw=[['#0D0D0D','שחור מט','רקע ראשי'],['#1F1F1F','גרפיט','רקע משני'],['#C9A25A','זהב','קווים ואייקונים'],['#F0D590','זהב בהיר','הדגשות וברק'],['#ECE2CC','שמנת','טקסט על שחור']];
const p1=page(head('זהות חזותית','איך ABH נראה – בכל מקום')+`<div style="padding:0 ${18*M}px">
${h2('הלוגו')}<div style="display:flex;gap:${6*M}px">
<div class="blk" style="flex:1;height:${42*M}px;border-radius:10px;display:flex;align-items:center;justify-content:center"><img src="logo.png" style="height:${32*M}px;position:relative"></div>
<div style="flex:1;height:${42*M}px;border-radius:10px;background:#fff;border:1px solid #e6dfd0;display:flex;align-items:center;justify-content:center"><img src="logo.png" style="height:${32*M}px"></div>
<div style="flex:1.2;${tx}"><b style="font-weight:500">עדיף תמיד:</b> לוגו זהב על רקע שחור.<br><b style="font-weight:500">על רקע לבן:</b> רק במסמכים ומיילים.<br><b style="font-weight:500">אסור:</b> למתוח, לשנות צבע, לשים על תמונה עמוסה.<br><b style="font-weight:500">מרווח:</b> תמיד להשאיר אוויר סביב הלוגו.</div></div>
${h2('צבעים')}<div style="display:flex;gap:${4*M}px">${sw.map(s=>`<div style="flex:1"><div style="height:${17*M}px;border-radius:10px;background:${s[0]};border:1px solid #0001"></div>
<div style="font-family:H;font-weight:500;font-size:${4.2*M}px;margin-top:10px;color:#111">${s[1]}</div><div class="ltr" style="font-size:${3.6*M}px;color:#8f7440;text-align:right">${s[0]}</div><div style="${tx};font-size:${3.5*M}px;color:#777">${s[2]}</div></div>`).join('')}</div>
<div style="${tx};margin-top:${4*M}px">זהב אמיתי ב״מעבר״ (כמו בכרטיס) – רק בעיצובים. בטקסט רגיל משתמשים בזהב <span class="ltr" style="color:#8f7440">#A97B32</span> כדי שיהיה קריא.</div>
${h2('פונטים')}<div style="display:flex;gap:${8*M}px">
<div style="flex:1"><div style="font-family:F;font-weight:700;font-size:${10*M}px;color:#111;line-height:1.1">פרנק ריהל</div><div style="${tx}">Frank Ruhl Libre – לכותרות ולשם.<br>מכובד, יוקרתי, ״ירושלמי״.</div></div>
<div style="flex:1"><div style="font-family:H;font-weight:400;font-size:${10*M}px;color:#111;line-height:1.1">היבו</div><div style="${tx}">Heebo – לכל הטקסט.<br>נקי, מודרני וקריא בטלפון.</div></div></div>
<div style="${tx};margin-top:${3*M}px">שני הפונטים קיימים בחינם בקאנווה. במסמכי וורד – Arial.</div>
${h2('3 חוקי זהב')}<div style="${tx};font-size:${4.4*M}px">1. כל פרסום יוצא עם הלוגו – בלי יוצא מן הכלל.<br>2. שחור + זהב בלבד. לא מוסיפים צבעים.<br>3. מעט טקסט, הרבה אוויר. יוקרה = פשטות.</div></div>`);
const ph=[['פנייה חדשה בוואטסאפ','שלום [שם], כאן אביאל מ־ABH נדל״ן. תודה על הפנייה! כדי שאעזור בצורה הכי מדויקת – מחפשים לקנות, למכור או לשכור, ובאיזה אזור?'],
['הודעת היעדרות (וואטסאפ עסקי)','תודה שפניתם ל־ABH נדל״ן. ההודעה התקבלה ואחזור אליכם בהקדם. בשבת ובחג המשרד סגור.'],
['אחרי פגישה עם בעל נכס','תודה על הפגישה היום ועל האמון. כפי שסיכמנו, מצורפת תוכנית השיווק לנכס. השלב הבא: ______. אני זמין לכל שאלה.'],
['אחרי סגירת עסקה','מזל טוב! היה לי לכבוד ללוות אתכם עד החתימה. אם הייתם מרוצים – אשמח מאוד להמלצה קצרה או להפניה של חבר.'],
['ביו לוואטסאפ עסקי ולרשתות','יועץ נדל״ן · ביתר עילית וירושלים · מכירה, השכרה ופרויקטים · ליווי מלא מקצה לקצה']];
const tone=[['מקצועי ובטוח','מדברים במספרים ובעובדות, לא בהבטחות.'],['חם ואישי','פונים בשם, מקשיבים, חוזרים מהר.'],['קצר וברור','משפט אחד = רעיון אחד.'],['מכובד','בלי ״דיל מטורף״, בלי סימני קריאה כפולים.']];
const p2=page(head('שפה כתובה','איך ABH נשמע – בכל הודעה')+`<div style="padding:0 ${18*M}px">
${h2('הטון שלנו')}<div style="display:grid;grid-template-columns:1fr 1fr;gap:${4*M}px">${tone.map(t=>`<div style="background:#fff;border:1px solid #eee5d3;border-right:5px solid #C9A25A;border-radius:8px;padding:${2.5*M}px ${4*M}px"><div style="font-family:H;font-weight:500;font-size:${4.8*M}px;color:#111">${t[0]}</div><div style="${tx}">${t[1]}</div></div>`).join('')}</div>
${h2('נוסחים קבועים – להעתיק ולהשתמש')}${ph.map(p=>`<div style="margin-bottom:${3*M}px"><div style="font-family:H;font-weight:500;font-size:${4.3*M}px;color:#8f7440">${p[0]}</div>
<div style="${tx};background:#fff;border:1px solid #eee5d3;border-radius:8px;padding:${2.2*M}px ${4*M}px;margin-top:5px">${p[1]}</div></div>`).join('')}
${h2('מילים שבונות אמון')}<div style="${tx};font-size:${4.4*M}px"><b style="font-weight:500;color:#111">כן:</b> ליווי · שקיפות · מחיר נכון · ניסיון · תוצאות · מקצה לקצה<br><b style="font-weight:500;color:#111">לא:</b> ״מציאה מטורפת״ · ״רק היום!!!״ · אותיות לועזיות גדולות בלי סיבה</div></div>`);
module.exports=[{name:'guide-1',w:W,h:H,html:p1,scale:2},{name:'guide-2',w:W,h:H,html:p2,scale:2}];
