import numpy as np, wave
SR=48000; DUR=68.5; N=int(SR*DUR); t=np.arange(N)/SR
rng=np.random.default_rng(9)
def wr(p,x):
    x=np.clip(x,-1,1);w=wave.open(p,'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR)
    w.writeframes((x*32767).astype(np.int16).T.copy().tobytes());w.close()
def filt(x,lo=None,hi=None,o=2):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);g=np.ones_like(f)
    if hi:g*=1/np.sqrt(1+(f/hi)**(2*o))
    if lo:g*=1/np.sqrt(1+(lo/np.maximum(f,1e-3))**(2*o))
    return np.fft.irfft(X*g,len(x))
def place(b,s,T,amp=1):
    i=int(T*SR)
    if i>=len(b) or i<0:return
    j=min(len(b),i+len(s));b[i:j]+=s[:j-i]*amp
nt=lambda m:440*2**((m-69)/12)
def saw(f,n):
    tt=np.arange(n)/SR;x=np.zeros(n);ph=rng.random()*6
    for k in range(1,int(min(40,SR/2/f))):x+=np.sin(2*np.pi*f*k*tt+ph*k)/k
    return x
def braam(T,notes,L=2.4,amp=1.0):
    n=int(L*SR);tt=np.arange(n)/SR;s=np.zeros(n)
    for m in notes:
        for d in (-0.12,0,0.12): s+=saw(nt(m)*2**(d/12),n)
    s=np.tanh(s*0.35)
    e=np.minimum(1,tt/0.04)*np.exp(-tt*1.3);place(BR,s*e,T,amp)
def taiko(T,amp=1.0):
    n=int(0.9*SR);tt=np.arange(n)/SR;f=46+70*np.exp(-tt*18)
    s=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*4.5)
    nz=filt(rng.standard_normal(n),lo=60,hi=700)*np.exp(-tt*22)*0.8
    place(DR,np.tanh((s+nz)*1.6),T,amp)
def kick(T,amp=1.0):
    n=int(0.5*SR);tt=np.arange(n)/SR;f=45+110*np.exp(-tt*35)
    place(DR,np.tanh(np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*7)*1.8),T,amp)
def snare(T,amp=1.0):
    n=int(0.35*SR);tt=np.arange(n)/SR
    nz=filt(rng.standard_normal(n),lo=900,hi=6000)*np.exp(-tt*16)
    tone=np.sin(2*np.pi*190*tt)*np.exp(-tt*25)
    place(DR,(nz*0.7+tone*0.6),T,amp)
def tom(T,m=45,amp=.7):
    n=int(0.5*SR);tt=np.arange(n)/SR;f=nt(m)*(1+0.5*np.exp(-tt*20))
    place(DR,np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*8),T,amp)
def pluck(T,m,amp=1.0):
    n=int(0.3*SR);tt=np.arange(n)/SR;s=saw(nt(m),n)*np.exp(-tt*14)
    place(OS,s,T,amp)
def pad(T,notes,L,amp=1.0,trem=False):
    n=int(L*SR);tt=np.arange(n)/SR;s=np.zeros(n)
    for m in notes:
        for d in (-0.07,0.07): s+=saw(nt(m)*2**(d/12),n)
    a=int(0.4*SR);e=np.ones(n);e[:a]=np.linspace(0,1,a);e[-a:]*=np.linspace(1,0,a)
    if trem: e*=0.65+0.35*np.sign(np.sin(2*np.pi*8*tt))
    place(PD,s*e,T,amp)
BR=np.zeros(N);DR=np.zeros(N);OS=np.zeros(N);PD=np.zeros(N)
import json
SL=json.load(open('slams.json'))
prog=[(45,[57,60,64]),(41,[57,60,65]),(48,[55,60,64]),(43,[55,59,62])]
def groove(a,b,lvl=1.0,taik=False):
    T0=a;bi=0
    while T0<b-0.01:
        root,ch=prog[bi%4];L=min(2.0,b-T0)
        braam(T0,[root-12,root-5,root],L,.45*lvl)
        kick(T0,.8*lvl);kick(T0+1.0,.8*lvl);kick(T0+1.25,.4*lvl)
        if L>1.4:snare(T0+0.5,.4*lvl);snare(T0+1.5,.5*lvl)
        for i in range(int(L/0.125)):pluck(T0+i*0.125,[root,root+12,root+7,root+12][i%4],.75*lvl)
        pad(T0,ch,L+0.1,.45*lvl)
        T0+=2;bi+=1
# logo
braam(0.0,[33,40,45],2.0,.9);taiko(0.0,1.0)
# tension 1.5-11.5
for i,T0 in enumerate(np.arange(1.5,11.5,2.0)):
    pad(T0,[57,60,64] if i%2==0 else [53,57,60],2.1,.35)
    for k in range(16):pluck(T0+k*0.125,[45,52][k%2],.35+0.04*i)
    kick(T0,.5);kick(T0+1.0,.5)
for i,tt in enumerate(np.arange(10.75,11.5,0.125)):tom(tt,38+i,.4+.05*i)
# reveal + groove
braam(11.5,[33,40,45,52],3.0,1.0)
groove(11.5,23.0,1.0)
braam(23.0,[29,36,41],2.6,1.0)
groove(23.0,41.0,.75)
# breakdown
pad(41.0,[45,52,57],3.6,.55);pad(41.0,[33,40],3.6,.4)
for k in range(7):pluck(41.0+k*0.5,[45,48,52,48][k%4],.35)
# silence 44.5-45, then role
braam(45.0,[33,40,45,52],2.6,1.0)
for i,tt in enumerate(np.arange(46.5,47.5,0.125)):tom(tt,38+i,.45+.05*i)
pad(45.0,[57,60,64,69],2.5,.5,trem=True)
groove(47.5,59.5,1.0)
# build
pad(59.5,[57,60,64,69],3.4,.6,trem=True)
for i in range(28):pluck(59.5+i*0.125,[45,57][i%2],.8)
for i,tt in enumerate(np.arange(62.0,62.9,0.125)):tom(tt,38+i,.5+.05*i)
# silence 63-63.5 ; outro
braam(63.5,[33,40,45,52],4.5,1.0);taiko(63.5,1.0)
pad(63.5,[57,60,64,69,72],5.0,.6)
for t0,bg in SL:
    if t0<0.5 or 44.5<t0<45 or 63<t0<63.5:continue
    taiko(t0,1.0 if bg else .7)
def nm(x):return x/(np.max(np.abs(x))+1e-9)
BR=nm(filt(BR,lo=30,hi=900));DR=nm(filt(DR,lo=30,hi=9000));OS=nm(filt(OS,lo=80,hi=2200));PD=nm(filt(PD,lo=150,hi=2600))
mix=BR*0.55+DR*0.75+OS*0.28+PD*0.22
def reverb(x,L=2.2,m=0.25):
    n=int(L*SR);ir=rng.standard_normal(n)*np.exp(-np.arange(n)/SR*3.5);ir=filt(ir,hi=6000);ir/=np.sqrt(np.sum(ir**2))
    M=len(x)+n;y=np.fft.irfft(np.fft.rfft(x,M)*np.fft.rfft(ir,M),M)[:len(x)];return x*(1-m)+y*m*0.6
L=reverb(mix,2.2,.25);R=reverb(mix,2.5,.27)
st=np.tanh(np.stack([L,R])*1.2)
fo=int(0.8*SR);st[:,-fo:]*=np.linspace(1,0,fo)
wr('music4.wav',st/np.max(np.abs(st))*0.95);print('ok')
