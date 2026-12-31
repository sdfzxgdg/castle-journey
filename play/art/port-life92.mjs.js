// Koriko, metres relative to the existing port. Use the port's simulation
// clock, its flag age and its resident rig. No new input or save state.
import {height,block} from '../atlas.mjs.js'
import {daylight} from '../almanac.mjs.js'
import {person} from '../people.mjs.js'
import {batch,tau,clamp01} from '../sculpt.mjs.js'
import {X,Z} from '../koriko-house.mjs.js'
const {sin,cos,abs,min,max,hypot,PI,atan2,exp}=Math
const iron=0x26333b,tar=0x332622,wood=0x864e2b,oak=0xc1874b,ivory=0xffe5ad
const sea=0x287380,red=0xaf4932,brass=0xe5a653
const ease=x=>{x=clamp01(x);return x*x*(3-2*x)}
const soil=(x,z)=>height(X+x,Z+z)

function group(T,parent,name){
 const m=new T.Group();m.name='port92.'+name;parent.add(m);return m
}
function loaf(b,x,y,z){
 b.ell(x,y,z,.173,.056,.064,0xc16a23,10,6)
 b.ell(x,y+.013,z,.166,.049,.062,0xe59b39,12,5)
 for(let j=-2;j<=2;j++){
  const h=y+.054-.005*j*j
  b.beam([x+.047*j-.021,h,z-.023],[x+.047*j+.015,h+.001,z+.021],.009,ivory,5)
 }
}
function herring(b,x,y,z,s=1){
 const tip=(u,v,h=0)=>[x+u*s,y+h,z+v]
 b.ell(x,y,z,.134,.034,.045,0xc2d7d0,12,5)
 b.ell(x,y+.012,z-.016,.122,.026,.032,0x43707b,10,5)
 b.quad(tip(-.093,-.012,.004),tip(-.19,-.057,.009),tip(-.168,0,.011),tip(-.19,.057,.005),0x497d83)
 b.beam(tip(.062,-.034,.019),tip(.072,.032,.022),.006,0xa6a399,5)
 b.ell(x+.084*s,y+.029,z-.012,.009,.008,.009,iron,7,4)
}
function basket(b,x,y,z){
 const w=.63,d=.466
 b.box(x,y+.009,z,w,.018,d,wood)
 for(const s of [-1,1]){
  for(const u of [-1,1])b.box(x+s*.29,y+.108,z+u*.208,.033,.216,.033,tar)
  for(let k=0;k<3;k++){
   b.box(x+s*.309,y+.04+k*.069,z,.017,.051,d,oak)
   b.box(x,y+.04+k*.069,z+s*.226,w,.051,.017,k===1?wood:oak)
  }
  b.box(x+s*.309,y+.21,z,.021,.021,.47,wood)
 }
}
function produce(b,fish,x,y,z){
 for(let i=-1;i<=1;i++){
  if(fish)herring(b,x+i*.05,y,z+i*.131,i?1:-1)
  else loaf(b,x-i*.06,y,z+i*.121)
 }
}

// The quay is a little below the baskets, so a carved mark on both faces
// identifies the delivery even when the lids are shut.
function badge(b,fish){
 for(const side of [-1,1]){
  const y=-.915,z=side*.246
  b.ell(0,y,z,.218,.094,.013,fish?sea:red,18,7)
  if(fish){
   b.ell(.032,y,z*1.046,.113,.049,.012,0xd5e8d7,12,6)
   b.ell(.097,y+.011,z*1.09,.009,.011,.007,iron,7,4)
   b.quad([-.063,y+.009,z*1.046],[-.15,y+.057,z*1.046],
    [-.124,y,z*1.046],[-.15,y-.057,z*1.046],ivory)
  }else{
   b.ell(0,y,z*1.046,.154,.05,.014,brass,14,6)
   for(let j=-1;j<=1;j++)b.beam([j*.061-.017,y+.025,z*1.095],
    [j*.061+.009,y-.025,z*1.095],.006,ivory,5)
  }
 }
}

function shuttle(T,root,boat,other,mat){
 const quay=group(T,root,'quay')
 const rack=batch(),spar=batch(),Y=soil(-10.45,137.65)
 rack.beam([-10.45,Y-.08,137.65],[-10.45,4.71,137.65],.104,wood,10,.073)
 rack.beam([-10.45,Y,137.65],[-10.45,Y+.42,137.65],.138,iron,10)
 rack.beam([-10.45,3.6,137.65],[-10.45,4.48,138.28],.052,oak)
 rack.beam([-10.45,4.48,137.65],[-10.45,4.48,138.28],.084,wood)
 rack.ell(-10.45,4.746,137.65,.108,.12,.108,brass)
 block(X-10.45,Z+137.65,.135,Y,4.86)
 // Two suspended baskets share a windlass. One travels uphill only as its
 // heavier counterpart descends. The return is empty, with lids closed.
 const anchors=[]
 spar.beam([0,4.43,.72],[-1.26,4.43,.72],.072,wood)
 spar.beam([0,3.22,.72],[-1.26,4.43,.72],.057,oak)
 for(const s of [-1,1]){
  const A=new T.Vector3(-10.45-.332*s,4.48,138.28-.468*s)
  const B=new T.Vector3(-1.26-.5*s,4.43,.72+.349*s)
  rack.beam([-10.45,4.48,138.28],A.toArray(),.064,wood)
  spar.beam([-1.26,4.43,.72],B.toArray(),.053,wood)
  rack.ell(A.x,A.y,A.z,.097,.097,.097,brass)
  spar.ell(B.x,B.y,B.z,.083,.083,.083,brass)
  const carrier=group(T,quay,s<0?'bread':'catch')
  const b=batch(),food=batch(),lid=batch()
  basket(b,0,-1.02,0)
  badge(b,s>0);produce(food,s>0,0,-.864,0)
  for(const k of [-1,1]){
   // Hinged lips swing between the bail plates, clear of the suspension.
   for(const v of [-1,1])b.beam([.312*k,-.805,.211*v],[.313*k,-.517,0],.011,iron,5)
   b.beam([.313*k,-.517,0],[0,-.123,0],.011,ivory,5)
  }
  b.beam([0,-.162,0],[0,.023,0],.018,iron,6)
  b.beam([-.062,0,0],[.062,0,0],.073,brass,10)
  b.attach(carrier,mat,'吊籃・四點繫索',true)
  const goods=food.attach(carrier,mat,s>0?'銀鯡':'割紋麵包',true)
  lid.box(0,.012,.116,.592,.024,.229,s>0?sea:red)
  lid.box(0,.027,.193,.59,.009,.022,ivory)
  const flaps=[-1,1].map(v=>{
   const cover=new T.Mesh(lid.geometry(),mat)
   cover.position.set(0,-.802,v*.218);cover.rotation.order='YXZ'
   cover.rotation.y=v>0?PI:0;carrier.add(cover)
   return cover
  })
  anchors.push({s,A,B,carrier,goods,flaps})
 }
 rack.attach(quay,mat,'岸邊吊桿',true)
 spar.attach(boat,mat,'船桅吊桿',true)
 // Taut cables and slightly slack mooring lines share a single instanced
 // draw. The fairleads move with their actual decks, not a fixed sea plane.
 const dockLines=[]
 for(const [v,side,bitts] of [[boat,-1,[-9,-18]],[other,1,[18,27]]]){
  for(const k of [-1,1]){
   const q=k*4.12/6.46,u=(q+1)/2
   const w=.045+1.76*(1-q*q)**.78*(1-.28*q)+.57*(1-u)**4
   const h=1.04+.3*q*q+.32*q
   dockLines.push({v,A:new T.Vector3(bitts[k>0?1:0],2.075,137.626),B:new T.Vector3(side*w*.94,h+.653,k*4.12)})
  }
 }
 const N=10,ropes=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,5,1,true),
  new T.MeshLambertMaterial({color:0xa77c4e}),N*(anchors.length+dockLines.length))
 ropes.name='港繩・纜索';ropes.frustumCulled=false;quay.add(ropes)
 const tip=new T.Vector3(),last=new T.Vector3(),end=new T.Vector3(),axis=new T.Vector3()
 const up=new T.Vector3(0,1,0),line=new T.Object3D()
 function run(A,B,m,sag,k,r){
  end.copy(B).applyMatrix4(m.matrix)
  last.copy(A)
  for(let j=1;j<=N;j++){
   const v=j/N
   tip.lerpVectors(A,end,v);tip.y-=4*v*(1-v)*sag
   axis.subVectors(tip,last)
   line.position.lerpVectors(tip,last,.5)
   line.scale.set(r,axis.length()+.005,r)
   line.quaternion.setFromUnitVectors(up,axis.normalize())
   line.updateMatrix();ropes.setMatrixAt(k*N+j-1,line.matrix)
   last.copy(tip)
  }
 }
 let owner,age=17,prev=-1
 return (dt,t,d,launch,wind)=>{
  quay.visible=d<242
  if(launch>=0&&(prev<0||launch<prev)&&age>16.2)age=min(17,launch)
  else if(launch>prev&&launch>=age&&launch-age<.27)age=min(17,launch)
  else age=min(17,age+dt)
  prev=launch
  if(owner)owner.root.visible=d<64
  if(!quay.visible){age=17;return}
  boat.updateMatrix();other.updateMatrix()
  for(let j=0;j<dockLines.length;j++){
   const {v,A,B}=dockLines[j]
   run(A,B,v,.276,2+j,.023)
  }
  const pos=ease((age-1.36)/4.64)-ease((age-10.46)/4.64)
  const tilt=sin(PI*2*pos)*.09
  const open=1-ease((age-.54)/.77)+ease((age-6)/.85)-ease((age-9.5)/.87)+ease((age-15.27)/.87)
  for(const {A,B,s,carrier,goods,flaps} of anchors){
   const u=.059+.882*(s<0?pos:1-pos)
   run(A,B,boat,.284,s<0?0:1,.016)
   carrier.position.lerpVectors(A,end,u)
   carrier.position.y-=4*u*(1-u)*.284
   carrier.rotation.set(.029*wind*sin(t*1.94+s)+s*tilt,-.61,.024*wind*cos(t*2.13+s)-s*tilt)
   for(const flap of flaps)flap.rotation.x=-1.99*open
   goods.visible=age<10.4||age>15.18
  }
  ropes.instanceMatrix.needsUpdate=true
  if(d<64){
   if(!owner){
    owner=person(T,boat,false,6);owner.root.name='port92.漁船主'
    const z=3.712,q=z/6.46
    owner.root.position.set(-.207,1.04+.3*q*q+.32*q,z)
    owner.root.rotation.y=-2.282;owner.root.scale.setScalar(1.023)
   }
   const hello=sin(PI*clamp01((age-5.42)/2.76))
   owner.animate(t,0,hello,false,0,(1-hello)*max(0,sin(t*.667))**3,.5)
  }
 }
}

// A shallow stitched canopy, tensioned down at its corners. Street awnings
// and the two moving carts use the same sailcloth, not floating rectangles.
function canopy(b,width,depth,h,tint){
 for(let j=0;j<9;j++){
  const u=j/9,v=(j+1)/9,c=j%2?ivory:tint
  const edge=(s,f,y=0)=>[(f-.5)*width,h-.192*s*s-.054*sin(PI*f)+y,depth*.5*s]
  for(let k=-4;k<4;k++){
   const l=k/4,r=(k+1)/4
   b.quad(edge(l,u),edge(l,v),edge(r,v),edge(r,u),c)
  }
  for(const s of [-1,1]){
   const m=(u+v)/2
   for(const [a,t,j,k] of [[u,m,-.072,-.119],[m,v,-.119,-.072]])
    b.quad(edge(s,a),edge(s,t),edge(s,t,k),edge(s,a,j),c)
  }
 }
 b.beam([-width*.5,h-.061,0],[width*.5,h-.061,0],.023,wood,7)
}

// A single halfway stall at the meeting point of the two deliveries. Legs
// reach the surveyed paving individually, so the worktop stays horizontal.
function exchange(T,root,mat){
 const x=7.68,z=69.89,y=soil(x,z),stand=group(T,root,'hillMarket')
 stand.position.set(x,y,z)
 const b=batch(),p=batch(),lamps=batch()
 for(const s of [-1,1])for(const q of [-1,1]){
  const u=s*.839,v=q*1.383,h=soil(x+u,z+v)-y
  b.beam([u,h-.018,v],[u,2.265,v],.049,wood,8)
  b.beam([u,h-.012,v],[u,h+.113,v],.084,iron,8)
  b.beam([u,1.849,v],[u,2.235,v-.404*q],.034,wood)
  block(X+x+u,Z+z+v,.062,y+h,2.32+y)
 }
 for(let s of [-1,1]){
  for(let j=-4;j<4;j++){
   const at=u=>[s*.839,2.417-.192*u*u,1.62*u]
   b.beam(at(j/4),at((j+1)/4),.032,wood,6)
  }
  b.beam([s*.839,2.238,-1.405],[s*.839,2.238,1.405],.033,wood,7)
  b.beam([s*.839,2.24,0],[s*.839,2.417,0],.047,wood)
  b.beam([-1.024,2.244,s*1.392],[1.024,2.244,s*1.392],.039,wood)
  const u=-.47,v=1.392*s
  b.beam([u,2.224,v],[u,1.939,v],.009,iron)
  b.beam([u,1.935,v],[u,1.97,v],.083,iron,8)
  b.beam([u,1.734,v],[u,1.769,v],.081,brass,8)
  lamps.ell(u,1.851,v,.088,.103,.088,0xffd78f,10,6)
 }
 canopy(b,2.235,3.241,2.469,sea)
 for(let j=0;j<5;j++){
  const v=-1.082+j*.54
  block(X+x-.367,Z+z+v,.376,y-.57,y+.92)
 }
 block(X+x+.364,Z+z,.262,y-.12,y+1.79)
 // Register only the high canopy above the pedestrian envelope.
 for(const s of [-1,1])for(const q of [-1,0,1])
  block(X+x+.48*s,Z+z+q*.998,.659,y+2.081,y+2.539)
 for(let s of [-1,1])for(let q of [-1,1]){
  const v=1.084*q,u=-.369+s*.266,h=soil(x+u,z+v)-y
  b.beam([u,h-.012,v],[u,.686,v],.054,wood,7)
 }
 b.box(-.369,.68,0,.856,.074,2.697,oak)
 for(let j=-2;j<=2;j++){
  const v=j*.516
  basket(b,-.377,.717,v)
  produce(p,j<0,-.377,.892,v)
 }
 const line=-.819
 for(let i=0;i<13;i++){
  const v=(i-6)*.199
  b.box(line,.538,v,.041,.308,.189,i%2?ivory:sea)
 }
 b.attach(stand,mat,'鐘樓下的接貨棚',true)
 const goods=p.attach(stand,mat,'寄賣的銀鯡與麵包',true)
 const light=new T.MeshLambertMaterial({vertexColors:true,emissive:0xff9a33})
 lamps.attach(stand,light,'收攤風燈')
 let clerk
 return (t,px,pz,py)=>{
  const d=hypot(px-x,pz-z,py-y)
  stand.visible=d<294
  goods.visible=d<89
  light.emissiveIntensity=.1+1.36*daylight.night+.18*daylight.rain
  if(!clerk&&d<98){
   clerk=person(T,stand,false,7);clerk.root.name='port92.揀貨人'
   clerk.root.position.set(.355,0,0);clerk.root.rotation.y=-PI/2
  }
  if(!clerk)return
  clerk.root.visible=d<98
  if(d<98){
   const hello=d<3.69?max(0,sin(t*1.03))**8:0
   clerk.animate(t,0,hello,false,.64,0,0)
  }
 }
}

function wheel(T,cart,mat,side){
 const b=batch(),p=a=>[0,.369*cos(a),.369*sin(a)]
 for(let i=0;i<18;i++){
  b.beam(p(tau*i/18),p(tau*(i+1)/18),.026,iron,6,.026,false)
  if(i%2===0)b.beam([0,0,0],p(tau*i/18),.013,oak,5)
 }
 b.beam([-.057,0,0],[.057,0,0],.069,wood,9)
 b.ell(.064*side,0,0,.018,.044,.044,brass)
 const mesh=b.attach(cart,mat,'鐵箍輪',true)
 mesh.position.x=side*.45
 return mesh
}
function trolley(T,root,mat,fish){
 const rig=group(T,root,fish?'herring':'loaves'),cart=group(T,rig,'axle')
 rig.visible=false
 const b=batch(),box=batch(),tint=fish?sea:red
 b.beam([-.47,0,0],[.47,0,0],.043,iron)
 b.box(0,.117,0,.769,.058,.974,wood)
 b.box(0,.016,0,.441,.165,.227,iron)
 for(const s of [-1,1]){
  b.box(s*.372,.264,0,.03,.245,.986,tint)
  b.box(s*.372,.349,0,.039,.042,1.006,ivory)
  b.beam([s*.277,.119,-.303],[s*.181,.551,-.602],.024,wood)
  b.beam([s*.181,.551,-.602],[s*.181,.551,-.798],.017,tar,8)
  b.box(0,.259,s*.487,.736,.207,.029,tint)
  basket(b,0,.146,.236*s)
  produce(box,fish,0,.347,.236*s)
  for(const q of [-1,1])
   b.beam([s*.352,.281,q*.436],[s*.352,1.409,q*.436],.02,wood,6)
  b.beam([s*.352,1.407,-.463],[s*.352,1.407,.463],.025,wood)
  b.beam([s*.352,1.407,0],[s*.352,1.509,0],.014,wood)
 }
 canopy(b,1.047,1.182,1.538,tint)
 b.attach(cart,mat,'山坡送貨車',true)
 const goods=box.attach(cart,mat,'今日送貨',true),wheels=[wheel(T,cart,mat,-1),wheel(T,cart,mat,1)]
 const lane=fish?2.622:-2.625,a=fish?69.91:29.52,bottom=fish?125.146:69.84
 let z=fish?106.4:41.6,x=lane,dir=fish?-1:1,yaw=fish?PI:0,stop=0,turn=0,v=0,worker,load=1
 // At 75 m a worker is about 18 pixels high. Keep the profile while
 // unloading facial animation and finger draws outside walking range.
 const body=batch(),shirt=fish?0x59778a:0x8d4939
 for(const s of [-1,1]){
  body.beam([.105*s,.108,.028],[.105*s,.844,0],.085,iron)
  body.beam([s*.19,1.167,0],[s*.181,.937,.33],.069,shirt)
 }
 body.ell(0,.949,0,.247,.354,.161,shirt,9,6)
 body.ell(0,1.412,0,.149,.192,.138,0xd49f79,8,5)
 body.ell(0,1.54,0,.169,.112,.158,fish?0x483d30:0x60332b,8,5)
 body.beam([0,1.526,0],[0,1.722,0],.315,0xc68d4d,12,.048)
 const far=body.attach(rig,mat,'送貨人・遠景')
 // Existing joint lengths and the same palm grip as the local tools.
 function hold(actor,h,reach,roll){
  const chest=actor.chest
  chest.rotation.y=chest.rotation.z=0;chest.position.x=0
  for(const {arm,elbow,palm,s} of actor.arms){
   const angle=chest.rotation.x,F=reach-.316*sin(angle),D=chest.position.y+.316*cos(angle)-h-roll*s*.181
   const bend=-Math.acos(max(-.99,min(.999,(D*D+F*F-.249**2-.268**2)/(.498*.268))))
   arm.rotation.x=-atan2(F,D)-atan2(.268*sin(bend),.249+.268*cos(bend))-angle
   arm.rotation.z=elbow.rotation.z=0;elbow.rotation.x=bend
   palm(0,0,0,-arm.rotation.x-bend-angle,1)
  }
 }
 function contact(xw,yw,zw,r,h){
  if(!rig.visible||r>=.68||yw>rig.position.y+2.15||yw+h<rig.position.y-.32)return false
  const dx=xw-X-x,dz=zw-Z-z
  return hypot(dx,dz)<.276+r||hypot(dx-1.03*sin(yaw),dz-1.03*cos(yaw))<.529+r
 }
 function update(t,dt,px,pz,py){
  const d=hypot(px-x,pz-z,py-rig.position.y)
  rig.visible=d<258
  if(!rig.visible)return
  const day=daylight.hour>=5.31&&daylight.hour<19.6
  const near=abs(py-soil(x,z))<2.52&&abs(pz-z)<5.1
  const fromPlayer=lane-px
  const dodge=near&&abs(fromPlayer)<1.11?Math.sign(fromPlayer||-lane)*min(1.203,1.226-abs(fromPlayer)):0
  const prevX=x,prevZ=z,prevA=yaw
  const steer=turn?lane:max(-3.51,min(3.51,lane+dodge))
  x+=max(-1.63*dt,min(1.63*dt,steer-x))
  stop=max(0,stop-dt)
  if(!stop&&turn){
   const step=min(turn,dt*1.218)
   // Turn toward the pavement, leaving the middle lane open even while
   // both carts reverse at the market.
   yaw+=step*Math.sign(lane)*dir;turn-=step
   if(turn<.001){turn=0;dir*=-1;yaw=dir===1?0:PI}
  }else if(!turn&&!stop){
   const remaining=dir>0?bottom-z:z-a
   const clear=!near||hypot(px-x,pz-z-1.09*dir)>1.43
   const speed=clear?(fish?.982:1.248)*(day?1:.77)*min(1,.17+remaining):0
   v+=(speed-v)*(1-exp(-dt*6))
   z+=dir*min(remaining,v*dt)
   if(remaining<=.005){
    stop=day?fish?5.87:4.6:41
    turn=PI;v=0
   }
  }
  const dist=hypot(z-prevZ,x-prevX),spin=atan2(sin(yaw-prevA),cos(yaw-prevA))
  const sy=sin(yaw),cy=cos(yaw),base=soil(x,z)
  rig.position.set(x,base,z);rig.rotation.y=yaw
  const ax=x+sy*1.03,az=z+cy*1.03
  const left=soil(ax-.45*cy,az+.45*sy),right=soil(ax+.45*cy,az-.45*sy)
  const slope=(left+right)*.5-base,roll=atan2(right-left,.9),pitch=-.5*atan2(slope,1.03)
  cart.position.set(0,slope+.395,1.03);cart.rotation.set(pitch,0,roll)
  for(const w of wheels)w.rotation.x+=(dist-spin*w.position.x)/.395
  // Halfway is the unloading stop. The carriers return with empty panniers.
  if(stop>0){
   const pickup=fish?z>120:z<34
   load+=((pickup?1:0)-load)*(1-exp(-dt*2.8))
  }
  far.visible=d>46;goods.visible=d<56&&load>.02
  goods.position.y=-.126*(1-load)
  if(far.visible){if(worker)worker.root.visible=false;return}
  if(!worker){
   worker=person(T,rig,false,fish?5:7)
   worker.root.name=fish?'port92.魚販':'port92.送麵包人'
  }
  worker.root.visible=true
  worker.animate(t,dist+.183*abs(spin))
  hold(worker,slope+.395+.551*cos(pitch)+.696*sin(pitch),1.03+.551*sin(pitch)-.696*cos(pitch),roll)
 }
 return {update,contact}
}

export function portLife92(T,root,first,second){
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 const goods=shuttle(T,root,first,second,mat)
 const market=exchange(T,root,mat)
 const upper=trolley(T,root,mat,false),lower=trolley(T,root,mat,true)
 let last=NaN
 root.parent.userData.portLife92={
  contact:(x,y,z,r,h)=>root.visible&&(upper.contact(x,y,z,r,h)||lower.contact(x,y,z,r,h))
 }
 return (p,t,launch,wind)=>{
  const dt=Number.isFinite(last)?max(0,min(.09,t-last)):0
  last=t
  const px=p.x-X,pz=p.z-Z,py=p.y||0
  goods(dt,t,hypot(px+16.8,pz-143.7,py),launch,wind)
  market(t,px,pz,py)
  upper.update(t,dt,px,pz,py);lower.update(t,dt,px,pz,py)
 }
}

