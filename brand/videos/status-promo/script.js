const $=s=>document.querySelector(s);
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const ss=(a,b,t)=>{const x=cl((t-a)/(b-a));return x*x*(3-2*x);};
const eo=x=>1-Math.pow(1-x,3);
const back=x=>{const c1=1.9,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2);};
const lerp=(a,b,k)=>a+(b-a)*k;
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};
const cam=$('#cam');
// ---------------- visuals
const SC=[
 {a:0,b:2,  t:'photo',src:'villa.jpg',kb:[1.0,1.10,0,-30,0,20],shade:1},
 {a:2,b:4,  t:'photo',src:'kitchen.jpg',kb:[1.12,1.0,20,-20,0,0],shade:1,dim:.25,flash:1},
 {a:4,b:5,  t:'card',src:'ad25.jpg',bg:'ad25_bg.jpg',flash:1},
 {a:5,b:6,  t:'card',src:'ad29.jpg',bg:'ad29_bg.jpg',flash:.6},
 {a:6,b:8,  t:'card',src:'rented.png',bg:'ad26_bg.jpg',pos:'50% 13%',flash:1},
 {a:8,b:10, t:'photo',src:'living.jpg',kb:[1.0,1.12,-30,30,0,-20],shade:1,flash:1},
 {a:10,b:12,t:'card',src:'tip.png',bg:'ad25_bg.jpg',pos:'50% 2%',flash:1},
 {a:12,b:14,t:'card',src:'ad26.jpg',bg:'ad26_bg.jpg',flash:1},
 {a:14,b:16,t:'card',src:'series-1.png',bg:'ad29_bg.jpg',pos:'50% 2%',flash:1},
 {a:16,b:18,t:'site',flash:1},
 {a:18,b:20,t:'dark',flash:1},
 {a:20,b:25,t:'dark',flash:1,emb:1},
 {a:25,b:28.2,t:'dark',flash:1,emb:1,logo:1},
];
window.DUR=28.2;
const P=[];
SC.forEach((s,i)=>{const d=document.createElement('div');d.className='scene'+(s.t=='dark'?' dark':'');s.el=d;cam.appendChild(d);
  if(s.t=='photo'){d.innerHTML=`<img class="photo" src="${s.src}">`+(s.shade?'<div class="shade"></div>':'');if(s.dim)d.innerHTML+=`<div class="abs" style="inset:0;background:rgba(0,0,0,${s.dim})"></div>`;}
  if(s.t=='card'){d.innerHTML=`<img class="bgblur" src="${s.bg}"><div class="shade" style="opacity:.6"></div><div class="card"><img src="${s.src}" style="object-position:${s.pos||'50% 50%'}"></div>`;}
  if(s.t=='site'){d.innerHTML=`<img class="site" src="site.jpg"><div class="abs" style="inset:0;background:linear-gradient(180deg,rgba(0,0,0,.2),rgba(0,0,0,.35) 45%,rgba(0,0,0,.9))"></div>`;}
  if(s.t=='dark'){ if(s.emb)d.innerHTML+=`<img class="emb" src="emboss-dark.png">`;
     for(let k=0;k<40;k++){const p=document.createElement('div');p.className='p';const z=4+rnd()*14;p.style.width=p.style.height=z+'px';d.appendChild(p);P.push({p,x:rnd()*1080,y:rnd()*1920,v:20+rnd()*60,ph:rnd()*6,a:.3+rnd()*.6});}
     if(s.logo)d.innerHTML+=`<img class="logo" src="logo.png">`;}
});
// ---------------- text  [t0,t1,text,cls,size,y]
const T7=['דירות','חמות'];
const TX=[
 [-1,2,'הסטטוס','big g',250,560],[0.5,2,'הכי עשיר','big wh',190,830],[1.0,2,'בנדל״ן','big g',280,1040],
 [2.0,4,'כל מה שקורה','mid wh',140,640],[2.5,4,'בשוק,','mid wh',140,800],[3.0,4,'במקום אחד.','big g',220,990],
];
const CATS=[
 [4,['דירות','חמות'],'למכירה ולהשכרה – ראשונים לראות'],
 [6,['מהשטח'],'מה באמת קורה בביתר עילית ובירושלים'],
 [8,['רעיונות','נדל״ניים'],'הזדמנויות ופרויקטים שכדאי להכיר'],
 [10,['טיפים','ותובנות'],'לקונים, למוכרים ולמשקיעים'],
 [12,['פרסומים'],'מודעות, עדכונים והטבות'],
 [14,['שיתופים','אישיים'],'ערך אמיתי – מהניסיון ומהלב'],
 [16,['האתר','שלנו'],'ABHREALESTATE.CO.IL'],
];
CATS.forEach(([a,lines,sub])=>{
  const y0=lines.length==1?1210:1130;
  lines.forEach((l,i)=>TX.push([a+i*0.5,a+2,l,'big g',230,y0+i*215]));
  TX.push([a+1.0,a+2,sub,'sub',58,lines.length==1?1480:1600]);
});
TX.push([18.0,20,'מתעדכן','big wh',240,620],[18.5,20,'כל יום.','big g',260,860],[19.0,20,'שווה לעקוב.','mid wh',130,1150]);
TX.push([20.0,25,'איך מצטרפים?','mid g',140,250],
 [21.0,25,'01  ·  שומרים את המספר','sub',62,560],[21.4,25,'053-493-9277','num g',150,660],
 [23.0,25,'02  ·  שולחים לי בוואטסאפ','sub',62,1010],[23.4,25,'״סטטוס״','big g',260,1100]);
TX.push([25.4,28.2,'הסטטוס של ABH','mid g',120,1110],[25.9,28.2,'הבית שלך. העתיד שלך.','sub',58,1290],[26.3,28.2,'053-493-9277','num g',64,1390]);
const SLAMS=[];
TX.forEach(t=>{const d=document.createElement('div');d.className='txt';d.style.top=t[5]+'px';
  const span=document.createElement('div');span.className=t[3];span.style.fontSize=t[4]+'px';span.textContent=t[2];
  d.appendChild(span);cam.appendChild(d);t.el=d;t.sp=span;if(t[3].includes('big')||t[3].includes('num')||t[3].includes('mid'))SLAMS.push(t[0]);});
// bars
const bars=$('#bars');for(let i=0;i<7;i++)bars.innerHTML+='<div><i></i></div>';
let fitted=false;
function fit(){TX.forEach(t=>{const w=t.sp.scrollWidth;if(w>1000){t.sp.style.fontSize=(t[4]*1000/w)+'px';}});fitted=true;}
window.render=function(T){
  if(!fitted)fit();
  // scenes
  SC.forEach(s=>{const on=T>=s.a&&T<s.b;s.el.style.display=on?'block':'none';if(!on)return;const k=(T-s.a)/(s.b-s.a);
    if(s.t=='photo'){const[s0,s1,x0,x1,y0,y1]=s.kb;const e=k;s.el.querySelector('img').style.transform=`translate(${lerp(x0,x1,e)}px,${lerp(y0,y1,e)}px) scale(${lerp(s0,s1,e)})`;}
    if(s.t=='card'){const c=s.el.querySelector('.card');const e=eo(cl((T-s.a)/0.35));
      c.style.transform=`translateY(${(1-e)*80}px) scale(${lerp(1.25,1,e)*lerp(1,1.05,k)}) rotate(${(1-e)*-4+lerp(-.6,.6,k)}deg)`;c.style.opacity=e;
      s.el.querySelector('.bgblur').style.transform=`scale(${lerp(1.05,1.15,k)})`;}
    if(s.t=='site'){s.el.querySelector('.site').style.transform=`translateY(${-lerp(0,3600,eo(k))}px)`;}
    if(s.logo){const l=s.el.querySelector('.logo');const e=eo(cl((T-s.a)/0.6));l.style.opacity=e;l.style.transform=`scale(${lerp(1.3,1,e)})`;l.style.filter=`blur(${(1-e)*14}px) drop-shadow(0 0 40px rgba(230,190,110,.35))`;}
  });
  P.forEach(p=>{const y=((p.y-T*p.v)%1920+1920)%1920;p.p.style.transform=`translate(${p.x+Math.sin(T*.8+p.ph)*24}px,${y}px)`;p.p.style.opacity=p.a*(.6+.4*Math.sin(T*2.2+p.ph));});
  document.querySelectorAll('.emb').forEach(e=>e.style.transform=`translateY(${-T*8}px)`);
  // text slams
  TX.forEach(t=>{const [t0,t1]=t;const on=T>=t0-0.01&&T<t1;t.el.style.display=on?'block':'none';if(!on)return;
    const big=!t[3].includes('sub');const dur=big?0.2:0.3;const k=t0<0?1:cl((T-t0)/dur);
    const e=big?back(k):eo(k);const o=cl(k*1.6);
    const outk=ss(t1-0.12,t1,T);
    const sc=big?lerp(1.9,1,e):lerp(1,1,e);const y=big?0:(1-e)*40;
    t.el.style.opacity=o*(1-outk);
    t.el.style.transform=`translateY(${y}px) scale(${sc*(1+0.03*((T-t0)/(t1-t0)))})`;
    t.sp.style.filter=k<1?`blur(${(1-k)*22}px)`:'none';});
  // camera shake
  let ts=-9;SLAMS.forEach(s=>{if(s<=T&&s>ts)ts=s;});
  const amp=ts>0?16*Math.exp(-(T-ts-0.12)*22)*(T-ts>0.12?1:0):0;
  cam.style.transform=`translate(${Math.sin(T*97)*amp}px,${Math.cos(T*83)*amp}px)`;
  // flash on cuts
  let f=0;SC.forEach(s=>{if(s.flash&&T>=s.a&&s.a>0){f=Math.max(f,s.flash*0.9*Math.exp(-(T-s.a)*13));}});
  $('#flash').style.opacity=f;
  // light leak
  const lx=540+Math.sin(T*.7)*420,ly=700+Math.cos(T*.5)*500;
  $('#leak').style.background=`radial-gradient(circle at ${lx}px ${ly}px,rgba(255,190,90,.32) 0%,rgba(255,170,70,.0) 45%),radial-gradient(circle at ${1080-lx}px ${1920-ly}px,rgba(255,215,140,.22) 0%,rgba(255,200,120,0) 40%)`;
  // bars
  $('#bars').style.opacity=ss(3.8,4.1,T)*(1-ss(17.9,18.1,T));
  document.querySelectorAll('#bars i').forEach((b,i)=>b.style.width=(cl((T-4-i*2)/2)*100)+'%');
  $('#grain').style.backgroundPosition=`${(T*977)%300}px ${(T*613)%300}px`;
};
window.ready=true;
