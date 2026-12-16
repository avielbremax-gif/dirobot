// ---------- seeded rng
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};

// ---------- label textures (generic, no brands)
function labelTex(bg,band,accent,style){
  const c=document.createElement('canvas');c.width=256;c.height=384;const g=c.getContext('2d');
  g.fillStyle=bg;g.fillRect(0,0,256,384);
  g.fillStyle=band;
  if(style==0){g.fillRect(0,130,256,110);}
  else if(style==1){g.fillRect(0,0,256,70);g.fillRect(0,314,256,70);}
  else {g.beginPath();g.arc(128,190,78,0,Math.PI*2);g.fill();}
  g.fillStyle=accent;g.fillRect(40,175,176,8);g.fillRect(70,198,116,5);
  g.strokeStyle=accent;g.lineWidth=3;g.strokeRect(14,14,228,356);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;
}
const pal=[
 ['#1b1a18','#c9a45c','#f2e6c8',0],['#ece4d3','#141414','#b8913f',1],['#2a2622','#8f6d33','#e9d8ad',2],
 ['#3a3530','#d8cdb8','#1b1b1b',0],['#141312','#3d3933','#c9a45c',1],['#c7bba5','#2b2723','#9c7b3c',2],
 ['#56493a','#efe4cc','#2b2621',0],['#232528','#b8b2a6','#d4b06a',2]];
const mats=pal.map(p=>new THREE.MeshStandardMaterial({map:labelTex(...p),roughness:.55,metalness:.05}));

// ---------- shelving
const SHELF_Y=[0.12,0.58,1.04,1.40,1.92,2.40];   // board tops (eye-level board index 3 at 1.40)
const EYE=3;
const wallX=1.65, LEN=44;
const boardMat=new THREE.MeshStandardMaterial({color:0x17140f,roughness:.35,metalness:.6});
const edgeMat=new THREE.MeshStandardMaterial({color:0x8a6a32,roughness:.3,metalness:1,emissive:0x2a1d08,emissiveIntensity:.4});
const backMat=new THREE.MeshStandardMaterial({color:0x0c0b09,roughness:.9});
const shelfGroup=new THREE.Group();scene.add(shelfGroup);
const eyeEdges=[];
for(const side of [1,-1]){
  const x=side*wallX;
  const back=new THREE.Mesh(new THREE.PlaneGeometry(LEN,2.9),backMat);
  back.position.set(x+side*0.33,1.45,0);back.rotation.y=-side*Math.PI/2;shelfGroup.add(back);
  SHELF_Y.forEach((y,i)=>{
    const b=new THREE.Mesh(new THREE.BoxGeometry(0.62,0.035,LEN),boardMat);b.position.set(x,y-0.018,0);shelfGroup.add(b);
    const e=new THREE.Mesh(new THREE.BoxGeometry(0.012,0.05,LEN),edgeMat.clone());e.position.set(x-side*0.31,y-0.02,0);shelfGroup.add(e);
    if(side==1&&i==EYE) eyeEdges.push(e);
  });
  for(let z=-LEN/2+1.1;z<=LEN/2;z+=2.2){const u=new THREE.Mesh(new THREE.BoxGeometry(0.62,2.6,0.04),boardMat);u.position.set(x,1.3,z);shelfGroup.add(u);}
}
// products via instanced meshes per material
const FOCUS_Z=[-1.0,1.0]; // focus zone on right wall eye shelf
const boxGeo=new THREE.BoxGeometry(1,1,1);
const inst=mats.map(m=>[]);
const focusProducts=[];
for(const side of [1,-1]){
  SHELF_Y.forEach((y,si)=>{
    if(si==SHELF_Y.length-1) return;
    const maxH=(SHELF_Y[si+1]-y)-0.08;
    let z=-LEN/2+0.1;
    while(z<LEN/2-0.1){
      const w=0.14+rnd()*0.14, h=Math.min(maxH,0.22+rnd()*0.2), d=0.22;
      const zc=z+w/2;
      const isFocus=side==1&&si==EYE&&zc>FOCUS_Z[0]&&zc<FOCUS_Z[1];
      if(!isFocus){
        const mi=Math.floor(rnd()*mats.length);
        const m=new THREE.Matrix4().compose(new THREE.Vector3(side*wallX+side*0.02,y+h/2,zc),new THREE.Quaternion(),new THREE.Vector3(d,h,w));
        inst[mi].push({m,side,si,zc});
      }
      z+=w+0.012;
    }
  });
}
const instMeshes=inst.map((arr,mi)=>{const im=new THREE.InstancedMesh(boxGeo,mats[mi],arr.length);arr.forEach((o,i)=>im.setMatrixAt(i,o.m));scene.add(im);return im;});

// focus "premium" products: gold-black luxury packaging (boxes + bottles)
function premiumTex(){
  const c=document.createElement('canvas');c.width=256;c.height=512;const g=c.getContext('2d');
  g.fillStyle='#0d0c0b';g.fillRect(0,0,256,512);
  const gr=g.createLinearGradient(0,0,256,0);gr.addColorStop(0,'#8a6427');gr.addColorStop(.5,'#f3dc9a');gr.addColorStop(1,'#8a6427');
  g.strokeStyle=gr;g.lineWidth=6;g.strokeRect(18,18,220,476);g.lineWidth=2;g.strokeRect(32,32,192,448);
  g.fillStyle=gr;g.beginPath();g.moveTo(128,170);g.lineTo(178,250);g.lineTo(128,330);g.lineTo(78,250);g.closePath();g.fill();
  g.fillRect(60,380,136,6);g.fillRect(85,400,86,4);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;
}
const premMat=new THREE.MeshStandardMaterial({map:premiumTex(),roughness:.3,metalness:.35,emissive:0xffffff,emissiveMap:null,emissiveIntensity:0});
const goldMat=new THREE.MeshStandardMaterial({color:0xd9b36a,roughness:.18,metalness:1,emissive:0x5a3c0c,emissiveIntensity:0});
const glassMat=new THREE.MeshPhysicalMaterial({color:0x1a120a,roughness:.08,metalness:.1,clearcoat:1,clearcoatRoughness:.05,emissive:0x000000});
{
  let z=FOCUS_Z[0]+0.06;const y=SHELF_Y[EYE];let k=0;
  while(z<FOCUS_Z[1]-0.12){
    if(k%3==1){ // bottle
      const g=new THREE.Group();
      const body=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.07,0.26,40),glassMat);body.position.y=0.13;g.add(body);
      const sh=new THREE.Mesh(new THREE.CylinderGeometry(0.025,0.07,0.07,40),glassMat);sh.position.y=0.295;g.add(sh);
      const nk=new THREE.Mesh(new THREE.CylinderGeometry(0.024,0.024,0.06,24),goldMat);nk.position.y=0.36;g.add(nk);
      const band=new THREE.Mesh(new THREE.CylinderGeometry(0.0715,0.0715,0.07,40),goldMat);band.position.y=0.14;g.add(band);
      g.position.set(wallX+0.02,y,z+0.075);scene.add(g);focusProducts.push(g);z+=0.17;
    }else{
      const m=new THREE.Mesh(new THREE.BoxGeometry(0.22,0.34,0.17),[goldMat,goldMat,goldMat,goldMat,premMat,premMat]);
      m.rotation.y=-Math.PI/2;m.position.set(wallX+0.02,y+0.17,z+0.085);scene.add(m);focusProducts.push(m);z+=0.19;
    }
    k++;
  }
}
// gold eye-level light bar (thin glowing line in front of eye shelf)
const barMat=new THREE.MeshBasicMaterial({color:0xffd98a,transparent:true,opacity:0});
const bar=new THREE.Mesh(new THREE.BoxGeometry(0.01,0.012,LEN),barMat);bar.position.set(wallX-0.335,SHELF_Y[EYE]-0.005,0);scene.add(bar);
// volumetric spotlight cone (additive)
const coneMat=new THREE.MeshBasicMaterial({color:0xffd590,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
const cone=new THREE.Mesh(new THREE.ConeGeometry(1.15,1.5,48,1,true),coneMat);cone.position.set(wallX-0.15,SHELF_Y[EYE]+1.05,0);scene.add(cone);

// floor & ceiling
const floor=new THREE.Mesh(new THREE.PlaneGeometry(10,LEN),new THREE.MeshStandardMaterial({color:0x0b0a08,roughness:.22,metalness:.7}));
floor.rotation.x=-Math.PI/2;scene.add(floor);
const ceil=new THREE.Mesh(new THREE.PlaneGeometry(10,LEN),new THREE.MeshStandardMaterial({color:0x050505,roughness:1}));
ceil.rotation.x=Math.PI/2;ceil.position.y=3.4;scene.add(ceil);
const lampMat=new THREE.MeshBasicMaterial({color:0xfff1d6});
for(let z=-LEN/2;z<LEN/2;z+=2.4){const l=new THREE.Mesh(new THREE.BoxGeometry(0.08,0.02,1.4),lampMat);l.position.set(0,3.38,z);scene.add(l);}

// lights
const amb=new THREE.AmbientLight(0xffeedd,0.06);scene.add(amb);
const aisleLights=[];
for(let z=-LEN/2;z<LEN/2;z+=4.8){const p=new THREE.PointLight(0xffe2b8,5,7,1.6);p.position.set(0,3.1,z);scene.add(p);aisleLights.push(p);}
const spot=new THREE.SpotLight(0xffd28a,0,9,0.32,0.55,1.2);spot.position.set(wallX-2.2,1.62,0);spot.target.position.set(wallX,SHELF_Y[EYE]+0.2,0);scene.add(spot,spot.target);
const fill=new THREE.PointLight(0xffc670,0,3,1.5);fill.position.set(wallX-0.7,SHELF_Y[EYE]+0.3,0);scene.add(fill);
const lowSpot=new THREE.SpotLight(0xcfd8ff,0,7,0.35,0.7,1.2);lowSpot.position.set(wallX-1.6,2.6,0);lowSpot.target.position.set(wallX,0.35,0);scene.add(lowSpot,lowSpot.target);
const hiSpot=new THREE.SpotLight(0xcfd8ff,0,7,0.35,0.7,1.2);hiSpot.position.set(wallX-1.6,0.8,0);hiSpot.target.position.set(wallX,2.6,0);scene.add(hiSpot,hiSpot.target);

// coins
const coinGeo=new THREE.CylinderGeometry(0.03,0.03,0.006,40);
const coinMat=new THREE.MeshStandardMaterial({color:0xe6c272,roughness:.15,metalness:1,emissive:0x6b4a12,emissiveIntensity:.35});
const NC=230;const coins=new THREE.InstancedMesh(coinGeo,coinMat,NC);coins.frustumCulled=false;scene.add(coins);
const coinData=[];for(let i=0;i<NC;i++)coinData.push({t0:16.7+rnd()*2.6,x:wallX-1.2+rnd()*0.8,z:-0.38+rnd()*0.76,y0:2.3+rnd()*0.7,ax:rnd()*6,ay:rnd()*6,sp:4+rnd()*6});

// post
const composer=new EffectComposer(renderer);
composer.addPass(new RenderPass(scene,cam));
const bloom=new UnrealBloomPass(new THREE.Vector2(W/2,H/2),0.55,0.5,0.88);composer.addPass(bloom);
composer.addPass(new OutputPass());
