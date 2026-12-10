import re,json,sys
M=[('חדר שינה הורים','MASTER BEDROOM'),('פינת אוכל','DINING'),('פינת כביסה','LAUNDRY'),('שרותי אורחים','GUEST WC'),('ממד','SAFE ROOM'),('דירה מספר',''),('בכפוף',''),('מכר',''),('מרפסת סוכה','SUKKAH BALCONY'),('מרפסת מקורה','COVERED BALCONY'),('מרפסת עתידית','FUTURE BALCONY*'),('הגדלת מרפסת','BALCONY EXTENSION*'),('מרפסת חדשה','NEW BALCONY*'),
('קו מרפסת','') ,('מרפסת','BALCONY'),('סלון','LIVING'),('פינת אוכל','DINING'),('מטבח','KITCHEN'),('חדר הורים','MASTER BEDROOM'),
('חדר שינה','BEDROOM'),('מקלחת','SHOWER'),('אמבטיה','BATHROOM'),('חדר כביסה','LAUNDRY'),('שירותים','WC'),('שרותים','WC'),
('מבואה','ENTRY'),('כניסה','ENTRY'),('חדר עבודה','STUDY'),('ארון','') ,('מחסן','STORAGE'),('גינה','GARDEN'),('חצר','YARD'),('פרגולה','PERGOLA')]
out={}
for n in sys.argv[1:]:
    h=open(f'{n}.html').read().replace('&quot;','"').replace('ð','נ')
    raw=[]
    for m in re.finditer(r'<line xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</line>',h,re.S):
        x0,y0,x1,y1=map(float,m.groups()[:4])
        if x0>720: continue
        ws=re.findall(r'>([^<]+)</word>',m[5])
        s=' '.join(w[::-1] if re.search('[א-ת]',w) else w for w in reversed(ws))
        if not re.search('[א-ת]',s): continue
        s=re.sub(r'ממ\s*"\s*ד','ממד',s)
        raw.append([x0,y0,x1,y1,s])
    # merge vertically stacked fragments
    raw.sort(key=lambda r:r[1]); used=set()
    for i,a in enumerate(raw):
        for j,b in enumerate(raw):
            if j<=i or j in used or i in used: continue
            if 0<b[1]-a[3]<10 and abs((a[0]+a[2])/2-(b[0]+b[2])/2)<25 and len(a[4])<12 and len(b[4])<12:
                a[4]=a[4]+' '+b[4]; a[3]=b[3]; a[0]=min(a[0],b[0]); a[2]=max(a[2],b[2]); used.add(j)
    L=[]
    for k,(x0,y0,x1,y1,s) in enumerate(raw):
        if k in used: continue
        en=None
        for he,e in M:
            if he in s: en=e;break
        if en is None: print(n,'??',s,file=sys.stderr);continue
        if not en: continue
        num=re.findall(r'\b(\d)\b',s)
        if en in('BEDROOM','SHOWER') and num: en+=' '+num[0]
        L.append({'t':en,'x':(x0+x1)/2,'y':y1})
    out[n]=L
json.dump(out,open('labels.json','w'),ensure_ascii=False,indent=0)
for n in out: print(n,[l['t'] for l in out[n]])
