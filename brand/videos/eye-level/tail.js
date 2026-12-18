const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const ss=(a,b,t)=>{const x=cl((t-a)/(b-a));return x*x*(3-2*x);};
const eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const eo=x=>1-Math.pow(1-x,3);
const back=x=>{const c1=1.9,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2);};
const lerp=(a,b,k)=>a+(b-a)*k;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const $=s=>document.querySelector(s);
// camera keyframes (3D part 0-23)
const K=[
 [1.5, V(0,1.62,9.5),  V(0,1.55,0)],
 [6.4, V(0,1.60,3.2),  V(0.25,1.52,-6)],
 [7.6, V(-0.95,1.55,0.3), V(wallX,1.25,0.1)],
 [8.3, V(-1.0,1.35,0.0),  V(wallX,0.38,0)],
 [9.6, V(-1.0,1.33,0.05), V(wallX,0.36,0.05)],
 [10.2,V(-1.0,1.85,0.0),  V(wallX,2.55,0)],
 [11.2,V(-1.0,1.87,0.05), V(wallX,2.57,0.05)],
 [12.0,V(-0.9,1.6,0.0),   V(wallX,1.58,0)],
 [14.5,V(-0.3,1.6,0.0),   V(wallX,1.58,0)],
 [16.5,V(-0.35,1.75,0.15),V(wallX,1.55,0)],
 [19.5,V(-1.25,1.62,-0.4),V(wallX,1.45,0.1)],
 [23.0,V(-1.55,1.64,-0.7),V(wallX,1.45,0.1)],
];
function camAt(T){
  if(T<=K[0][0]) return [K[0][1].clone(),K[0][2].clone()];
  for(let i=0;i<K.length-1;i++){const [t0,p0,q0]=K[i],[t1,p1,q1]=K[i+1];
    if(T<=t1){const k=eio(cl((T-t0)/(t1-t0)));return [p0.clone().lerp(p1,k),q0.clone().lerp(q1,k)];}}
  const l=K[K.length-1];return [l[1].clone(),l[2].clone()];
}
function render3D(T){
  const [p,q]=camAt(T);
  p.x+=Math.sin(T*0.9)*0.008;p.y+=Math.sin(T*1.3+1)*0.006;
  cam3.position.copy(p);cam3.lookAt(q);
  cam3.fov=lerp(46,40,ss(12.0,14.5,T))+lerp(0,6,ss(16.5,19.5,T));cam3.updateProjectionMatrix();
  const lit=ss(11.45,11.95,T), dimOthers=ss(11.5,12.6,T);
  aisleLights.forEach(l=>l.intensity=lerp(5,0.8,dimOthers));
  amb.intensity=lerp(.06,.03,dimOthers);
  lowSpot.intensity=8*ss(7.9,8.2,T)*(1-ss(9.6,9.9,T));
  hiSpot.intensity=8*ss(9.9,10.2,T)*(1-ss(11.2,11.5,T));
  const pulse=1+0.15*Math.sin(T*3)*ss(14.5,14.8,T);
  spot.intensity=4*lit*pulse;fill.intensity=0.6*lit;
  barMat.opacity=0.7*lit*(0.85+0.15*Math.sin(T*6));
  coneMat.opacity=0.035*lit;
  eyeEdges.forEach(e=>{e.material.emissive.set(0xffc664);e.material.emissiveIntensity=lerp(.15,.7,lit);});
  goldMat.emissiveIntensity=lerp(0,.25,lit);
  glassMat.emissive.setRGB(.04*lit,.025*lit,.005*lit);
  focusProducts.forEach((m,i)=>{const s=1+0.03*ss(11.5+i*0.03,11.9+i*0.03,T)*(1-ss(12.2,12.8,T));m.scale.setScalar(s);});
  bloom.strength=lerp(.45,.6,lit);
  const dk=lerp(1,0.22,dimOthers);mats.forEach(m=>m.color.setScalar(dk));boardMat.color.setRGB(0.09*dk,0.078*dk,0.06*dk);
  const mtx=new THREE.Matrix4(),qq=new THREE.Quaternion(),e=new THREE.Euler(),pos=new THREE.Vector3(),sc=new THREE.Vector3(1,1,1);
  coinData.forEach((c,i)=>{const dt=T-c.t0;let y=c.y0;if(dt>0)y=c.y0-0.75*dt*dt;const fy=0.004;if(y<fy)y=fy;
    e.set(c.ax+dt*c.sp,c.ay+dt*c.sp*.7,0);qq.setFromEuler(y<=fy?e.set(0,c.ay,0):e);
    pos.set(c.x,y,c.z);sc.setScalar(dt>0?1:0);mtx.compose(pos,qq,sc);coins.setMatrixAt(i,mtx);});
  coins.instanceMatrix.needsUpdate=true;
  composer.render();
}
// ---------- 2D scenes
let seed2=11;const r2=()=>{seed2=(seed2*16807)%2147483647;return (seed2-1)/2147483646;};
const camEl=$('#cam');
const SC=[
 {a:23,b:47.5,t:'dark',emb:1},
 {a:47.5,b:51.5,t:'photo',src:'villa.jpg',kb:[1.0,1.12,0,-30,0,30]},
 {a:51.5,b:55.5,t:'photo',src:'kitchen.jpg',kb:[1.14,1.0,25,-20,0,0]},
 {a:55.5,b:59.5,t:'photo',src:'living.jpg',kb:[1.0,1.12,-30,30,0,-20]},
 {a:59.5,b:68.5,t:'dark',emb:1,logo:63.5},
];
const P=[];
SC.forEach(s=>{const d=document.createElement('div');d.className='scene'+(s.t=='dark'?' dark':'');s.el=d;camEl.appendChild(d);
  if(s.t=='photo')d.innerHTML=`<img class="photo" src="${s.src}"><div class="shade"></div>`;
  if(s.t=='dark'){if(s.emb)d.innerHTML+=`<img class="emb" src="emboss-dark.png">`;
    for(let k=0;k<36;k++){const p=document.createElement('div');p.className='p';const z=4+r2()*14;p.style.width=p.style.height=z+'px';d.appendChild(p);P.push({p,x:r2()*1080,y:r2()*1920,v:20+r2()*60,ph:r2()*6,a:.3+r2()*.6});}
    if(s.logo)d.innerHTML+=`<img class="logo" src="logo.png">`;}
});
// shelf of 22 apartments
const shelf=document.createElement('div');shelf.id='shelf';SC[0].el.appendChild(shelf);
const rays=document.createElement('div');rays.id='rays';SC[0].el.appendChild(rays);
const ROWS=[{y:1000,n:7},{y:1250,n:8},{y:1500,n:7}];  // top, eye(middle), bottom - y is shelf line
const BLD=c=>`<svg viewBox="0 0 104 150"><g fill="none" stroke="${c}" stroke-width="3.2" stroke-linejoin="round"><path d="M10 148V40L52 12L94 40V148Z"/><path d="M38 148V118H66V148"/>${[0,1,2].map(r=>[0,1,2].map(cc=>`<rect x="${22+cc*22}" y="${48+r*22}" width="12" height="12"/>`).join('')).join('')}</g></svg>`;
const ICS=[];
ROWS.forEach((R,ri)=>{R.line=document.createElement('div');R.line.className='row';R.line.style.top=R.y+'px';shelf.appendChild(R.line);
  const gap=(940)/R.n;for(let i=0;i<R.n;i++){const d=document.createElement('div');d.className='ic';d.innerHTML=BLD('#e2bd72');shelf.appendChild(d);
    ICS.push({el:d,ri,x:70+gap*(i+.5)-52,y:R.y-152,i});}});
ICS.forEach((c,k)=>c.pop=26.2+k*0.075);
const PUSH=[15,17,19,21].map(k=>ICS[k]);   // bottom row, pushed back
const HERO=ICS[7+3];                         // eye row, center-ish
const cnt=document.createElement('div');cnt.className='cnt g';SC[0].el.appendChild(cnt);
const DUST=[];for(let k=0;k<60;k++){const d=document.createElement('div');d.className='dust';shelf.appendChild(d);const c=PUSH[k%4];DUST.push({el:d,c,dx:(r2()-.5)*120,dy:-r2()*150,v:8+r2()*20,ph:r2()*6,s:.5+r2()});}
// ---------- text
const txts=$('#txts');const SLAMS=[];
TX.forEach(t=>{const d=document.createElement('div');d.className='txt';d.style.top=t[5]+'px';
  const sp=document.createElement('div');sp.className=t[3];sp.style.fontSize=t[4]+'px';sp.textContent=t[2];
  d.appendChild(sp);txts.appendChild(d);t.el=d;t.sp=sp;if(!t[3].includes('sub'))SLAMS.push(t[0]);});
let fitted=false;
function fit(){TX.forEach(t=>{const w=t.sp.scrollWidth;if(w>990)t.sp.style.fontSize=(t[4]*990/w)+'px';});fitted=true;}
window.render=function(T){
  if(!fitted)fit();
  const c3=$('#c');
  if(T<23.05){c3.style.display='block';render3D(T);}else c3.style.display='none';
  // intro
  const io=1-ss(1.2,1.6,T);const intro=$('#intro');intro.style.opacity=io;intro.style.display=io>0?'flex':'none';
  intro.querySelector('.wrap').style.transform=`scale(${lerp(0.94,1.02,ss(0,1.6,T))})`;
  $('#shine').style.backgroundPosition=`${lerp(140,-40,ss(0.2,1.1,T))}% 0`;
  // scenes
  SC.forEach(s=>{const on=T>=s.a&&T<s.b;s.el.style.display=on?'block':'none';if(!on)return;const k=(T-s.a)/(s.b-s.a);
    if(s.t=='photo'){const[s0,s1,x0,x1,y0,y1]=s.kb;s.el.querySelector('img').style.transform=`translate(${lerp(x0,x1,k)}px,${lerp(y0,y1,k)}px) scale(${lerp(s0,s1,k)})`;}
    if(s.logo){const l=s.el.querySelector('.logo');const e=eo(cl((T-s.logo)/0.6));l.style.opacity=e;l.style.transform=`scale(${lerp(1.3,1,e)})`;l.style.filter=`blur(${(1-e)*14}px) drop-shadow(0 0 40px rgba(230,190,110,.35))`;}
  });
  P.forEach(p=>{const y=((p.y-T*p.v)%1920+1920)%1920;p.p.style.transform=`translate(${p.x+Math.sin(T*.8+p.ph)*24}px,${y}px)`;p.p.style.opacity=p.a*(.6+.4*Math.sin(T*2.2+p.ph));});
  document.querySelectorAll('.emb').forEach(e=>e.style.transform=`translateY(${-T*6}px)`);
  // shelf states
  if(T>=23&&T<47.5){
    const show=ss(25.6,26.1,T);
    ROWS.forEach(R=>{R.line.style.opacity=show;R.line.style.transform=`scaleX(${eo(show)})`;});
    const nShown=ICS.filter(c=>T>=c.pop).length;
    cnt.textContent=nShown?String(nShown):'';cnt.style.opacity=ss(26.1,26.3,T)*(1-ss(29.8,30.0,T));
    cnt.style.transform=`scale(${1+0.08*Math.exp(-((T-26.2)%0.075)*30)})`;
    const dimAll=ss(30.0,30.6,T);         // buyer doesn't see all
    const eyeOn=ss(33.5,34.0,T)*(1-ss(35.8,36.2,T));
    const pushOn=ss(36.0,36.5,T);
    const hero=ss(44.9,46.2,T);
    ICS.forEach(c=>{const k=eo(cl((T-c.pop)/0.25));let op=k,sc=lerp(.3,1,back(cl((T-c.pop)/0.3))),x=c.x,y=c.y,glow=0,gray=0;
      if(T<c.pop){op=0;}
      op*=lerp(1,.28,dimAll);
      if(c.ri==1){op=lerp(op,1,eyeOn);glow=eyeOn;}
      const isP=PUSH.includes(c);
      if(isP){const pk=ss(36.3+PUSH.indexOf(c)*0.15,37.4+PUSH.indexOf(c)*0.15,T);gray=pk;op=lerp(op,.95,pushOn);sc*=lerp(1,.78,pk);y+=lerp(0,30,pk);
        const gk=ss(41,44.5,T);sc*=lerp(1,.9,gk);}
      else op*=lerp(1,.22,pushOn*(1-hero));
      if(c===HERO){const h=eio(hero);x=lerp(x,540-52,h);y=lerp(y,1250-152-120,h);sc*=lerp(1,2.6,h);op=lerp(op,1,h);glow=Math.max(glow,h);gray=0;}
      else op*=lerp(1,.12,hero);
      c.el.style.opacity=op;
      c.el.style.transform=`translate(${x}px,${y}px) scale(${sc})`;
      c.el.style.filter=(gray>0?`grayscale(${gray}) brightness(${lerp(1,.38,gray)}) blur(${gray*0.6}px) `:'')+(glow>0?`drop-shadow(0 0 ${18*glow}px rgba(255,210,120,${.9*glow}))`:'');
    });
    ROWS.forEach(R=>R.line.style.opacity=show*lerp(1,.35,hero));
    rays.style.opacity=.9*hero;rays.style.transform=`rotate(${T*6}deg) scale(${lerp(.6,1,hero)})`;
    DUST.forEach(d=>{const on=ss(37,38,T)*(1-hero);const c=d.c;const yy=((d.dy-(T*d.v))%160)-10;
      d.el.style.opacity=on*(.5+.5*Math.sin(T*2+d.ph));d.el.style.transform=`translate(${c.x+52+d.dx+Math.sin(T+d.ph)*8}px,${c.y+130+yy*0.6}px) scale(${d.s})`;});
  }
  // text slams
  TX.forEach(t=>{const [t0,t1]=t;const on=T>=t0-0.01&&T<t1;t.el.style.display=on?'block':'none';if(!on)return;
    const big=!t[3].includes('sub');const dur=big?0.2:0.3;const k=cl((T-t0)/dur);
    const e=big?back(k):eo(k);const o=cl(k*1.6);const outk=ss(t1-0.15,t1,T);
    const sc=big?lerp(1.9,1,e):1;const y=big?0:(1-e)*40;
    t.el.style.opacity=o*(1-outk);
    t.el.style.transform=`translateY(${y}px) scale(${sc*(1+0.03*((T-t0)/(t1-t0)))})`;
    t.sp.style.filter=k<1?`blur(${(1-k)*22}px)`:'none';});
  let ts=-9;SLAMS.forEach(s=>{if(s<=T&&s>ts)ts=s;});
  const amp=ts>0?14*Math.exp(-(T-ts-0.12)*22)*(T-ts>0.12?1:0):0;
  $('#world').style.transform=`translate(${Math.sin(T*97)*amp}px,${Math.cos(T*83)*amp}px) scale(1.02)`;
  let f=0;FL.forEach(([a,m])=>{if(T>=a)f=Math.max(f,m*0.9*Math.exp(-(T-a)*13));});$('#flash').style.opacity=f;
  const lx=540+Math.sin(T*.7)*420,ly=700+Math.cos(T*.5)*500;
  $('#leak').style.background=`radial-gradient(circle at ${lx}px ${ly}px,rgba(255,190,90,.28) 0%,rgba(255,170,70,.0) 45%),radial-gradient(circle at ${1080-lx}px ${1920-ly}px,rgba(255,215,140,.2) 0%,rgba(255,200,120,0) 40%)`;
  $('#leak').style.opacity=T<23?.25:.5;
  $('#grain').style.backgroundPosition=`${(T*977)%300}px ${(T*613)%300}px`;
};
window.ready=true;
</script></body></html>
