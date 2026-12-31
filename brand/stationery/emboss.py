from PIL import Image, ImageChops, ImageFilter
import numpy as np
m=Image.open('mark.png').convert('RGBA');k=2.5
m=m.resize((int(m.width*k),int(m.height*k)),Image.LANCZOS)
A0=m.split()[3];A=Image.new('L',(A0.width+40,A0.height+40),0);A.paste(A0,(20,20));A=A.filter(ImageFilter.GaussianBlur(1.2))
def make(name,hi_rgb,hi_a,sh_rgb,sh_a,fill_rgb,fill_a,s=4):
    a=np.array(A).astype(float)/255
    hi=np.clip(np.array(ImageChops.offset(A,s,s)).astype(float)/255-a,0,1)
    sh=np.clip(np.array(ImageChops.offset(A,-s,-s)).astype(float)/255-a,0,1)
    H,W=a.shape;P=np.zeros((H,W,3));Ao=np.zeros((H,W))
    for rgb,al in ((fill_rgb,a*fill_a),(sh_rgb,sh*sh_a),(hi_rgb,hi*hi_a)):
        P=np.array(rgb)*al[...,None]+P*(1-al[...,None]);Ao=al+Ao*(1-al)
    rgb=P/np.clip(Ao,1e-6,1)[...,None]
    Image.fromarray(np.dstack([np.clip(rgb,0,255),Ao*255]).astype('uint8'),'RGBA').save(name)
make('emboss-dark.png',(255,240,210),.20,(0,0,0),.9,(4,4,4),.45)
make('emboss-light.png',(255,255,255),1,(110,92,62),.5,(200,190,172),.25)
