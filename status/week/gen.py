import json,sys,subprocess,html,os
S=sys.argv[1]; W=os.path.join(S,'week')
data=json.load(open(os.path.join(W,'content.json')))
base=open(os.path.join(S,'seq1.html')).read().split('</style>')[0]+'''
.opt{font-size:54px;padding:18px 40px}
.opts.row{display:flex;gap:24px;justify-content:center}.opts.row .opt{width:auto;min-width:200px}
</style>'''
e=lambda s:html.escape(s).replace('\n','<br>')
def dots(n): return '<div class="dots">'+''.join(f'<i class="{"on" if i<=n else ""}"></i>' for i in range(5))+'</div>'
for d,day in enumerate(data,1):
    top=f'<div class="top">{e(day["tag"])}</div>'
    fr=[f'<main><div class="sub" style="margin:0 0 40px">{e(day["hook_pre"])}</div><h1 class="gold" style="font-size:112px">{e(day["hook"])}</h1><div class="next">← תמשיכו לסטטוס הבא</div></main>']
    for i,(t,s) in enumerate(day['items'],1):
        fr.append(f'<main><div class="num gold">{i}</div><h1 class="gold">{e(t)}</h1><div class="sub">{e(s)}</div></main>')
    o=day['opts']; row=len(o)>0 and max(len(x) for x in o)<=4
    opts=f'<div class="opts{" row" if row else ""}">'+''.join(f'<div class="opt gold">{e(x)}</div>' for x in o)+'</div>' if o else ''
    fr.append(f'<main><h1 class="gold" style="font-size:92px;margin:0 0 50px">{e(day["ask"])}</h1>{opts}<div class="sub" style="margin-top:50px">{e(day["cta"])}</div></main>')
    for k,b in enumerate(fr):
        p=os.path.join(S,f'_d{d}_{k+1}.html'); open(p,'w').write(base+top+dots(k)+b)
        subprocess.run(['node',os.path.join(S,'wrap.js'),p,os.path.join(W,f'day{d}-{k+1}.png')],check=True)
    print('day',d,'ok')
