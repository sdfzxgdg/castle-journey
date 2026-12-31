// The travelling car, hopper, rail heads and receiving decks all use one
// chainage. Positions below are in world metres, even inside the mine root.
import * as T from '../vendor/three.module.min.js'
import {mine,ridgeDecks,rackStair,photoStep} from '../ore-topology.mjs.js'
import {oreTrack,oreStops,oreLength} from '../ore-line96.mjs.js'
import {batch} from '../sculpt.mjs.js'
import {height,parcel,block} from '../atlas.mjs.js'
import {finishSurface} from './weathering.mjs.js'
import {oreTimber128} from './ore-detail128.mjs.js'
const {sin,cos,hypot,ceil,max,min,atan2,PI}=Math
const iron=0x3a4048,steel=0x58636e,rust=0xa34431,oak=0x644a3c,worn=0x926e52,copper=0xe7b462
const start=oreLength+10.82,finish=oreStops[3]+5.3
function frame(m){
 const {x,y,z,a}=oreTrack(m),u=sin(a),v=cos(a)
 const p=(d,h,f=0)=>[x+v*d+u*f,y+h,z-u*d+v*f]
 p.a=a
 return p
}
function beamRun(b,A,B,x,y,w,h,c){
 const l=x-w/2,r=x+w/2
 b.quad(A(l,y),A(r,y),B(r,y),B(l,y),c,1.12)
 b.quad(A(r,y),A(r,y-h),B(r,y-h),B(r,y),c,.88)
 b.quad(A(l,y-h),A(l,y),B(l,y),B(l,y-h),c,.84)
 b.quad(A(r,y-h),A(l,y-h),B(l,y-h),B(r,y-h),c,.65)
}
function railway(metal,wood){
 const n=ceil((finish-start)/.73),step=(finish-start)/n
 let prev=frame(start)
 for(let i=1;i<=n;i++){
  const m=start+step*i,p=frame(m-step*.5),end=frame(m)
  wood.box(...p(0,-.30),4.34,.20,.398,i%4?oak:worn,p.a)
  for(const s of [-1,1]){
   beamRun(metal,prev,end,s*1.297,.001,.143,.206,0xb9b4a8)
   beamRun(metal,prev,end,s*1.72,-.397,.367,.646,iron)
   if(i%3===1)metal.box(...p(s*1.297,-.191),.38,.064,.28,steel,p.a)
  }
  if(m>oreStops[2]+4&&m<finish-11){
   beamRun(metal,prev,end,0,-.103,.265,.12,iron)
   for(const f of [-.244,0,.244])metal.box(...p(0,-.08,f),.215,.108,.093,0xae7952,p.a)
  }
  prev=end
 }
 // Stop beams reserve the last car length beyond the downhill platform.
 const end=frame(finish)
 for(const s of [-1,1])metal.beam(end(1.3*s,-.22,-1.2),end(1.3*s,.85),.126,iron)
 wood.box(...end(0,.86),3.79,.45,.376,rust,end.a)
 // Reserve the bridge volume, leaving a proper underpass on tall spans.
 for(let m=start;m<finish;m+=3){
  const n=min(finish,m+3),p=oreTrack((m+n)*.5)
  parcel(p.x,p.z,4.25,n-m+.13,p.y-1.65,p.y+4.9,-p.a)
 }
}
function piers(metal,stone){
 // Iron bents with splayed legs. Each foot bears on its own side of the
 // surveyed terrain, including the sloping lip of the snow cut.
 const n=ceil((finish-start)/19.8)
 let prev
 for(let j=0;j<=n;j++){
  const m=start+(finish-start)*j/n,P=frame(m)
  const [x,y,z]=P(0,0)
  const samples=[]
  for(const u of [-3.1,0,3.1])for(const v of [-1.6,0,1.6]){
   const [x,,z]=P(u,0,v)
   samples.push(height(x,z))
  }
  const low=min(...samples)-1.1,high=min(y-1.8,max(...samples)+.72)
  stone.box(...P(0,(low+high)*.5-y),6.21,high-low,3.22,0x655854,P.a)
  stone.box(...P(0,high-y),6.4,.27,3.34,0x978578,P.a)
  metal.box(...P(0,-1.24),5.12,.4,1.1,iron,P.a)
  const rows=max(1,ceil((y-high-1.32)/5.05))
  const joint=(s,i)=>P(s*(2.55-.732*i/rows),high-y+(-1.32+y-high)*i/rows)
  for(const s of [-1,1]){
   metal.beam(joint(s,0),joint(s,rows),.284,rust,6,.223)
   for(let k=0;k<rows;k++){
    metal.beam(joint(s,k),joint(-s,k+1),.108,steel,5)
    if(s>0)metal.beam(joint(s,k),joint(-s,k),.117,iron,5)
   }
  }
  parcel(x,z,6.4,3.34,low,y-1.33,-P.a)
  if(prev){
   const steps=6
   let A=prev
   for(let i=1;i<=steps;i++){
    const B=frame(m-(finish-start)/n*(1-i/steps))
    for(const s of [-1.72,1.72]){
     metal.beam(A(s,-1.437),B(s,-1.437),.161,rust,5)
     metal.beam(A(s,-1.428),B(s,-.51),.082,steel,5)
    }
    A=B
   }
  }
  prev=P
 }
}
function platforms(b,w,glass){
 function fence(x,y,z,X,Y,Z){
  const n=ceil(hypot(x-X,z-Z)/1.75)
  for(let j=0;j<=n;j++){
   const u=j/n,a=x+(X-x)*u,v=z+(Z-z)*u,h=y+(Y-y)*u
   b.box(a,h+.441,v,.101,1.129,.101,iron)
   b.ell(a,h+1.004,v,.081,.087,.081,copper,6,4)
  }
  for(const h of [.33,.61,.947])b.beam([x,y+h,z],[X,Y+h,Z],h>.9?.059:.025,h>.9?rust:iron,6)
  parcel((x+X)/2,(z+Z)/2,Math.abs(x-X)+.109,Math.abs(z-Z)+.109,min(y,Y)-.18,max(y,Y)+1.04,0,true)
 }
 for(const deck of ridgeDecks){
  const {x0,x1,z0,z1,y,station}=deck
  const {x,z}=oreTrack(oreStops[station])
  const strips=ceil((x1-x0)/.388),step=(x1-x0)/strips
  for(let j=0;j<strips;j++){
   const X=x0+step*(j+.5),rise=photoStep(deck,X)
   w.box(X,y-.103+rise*.5,(z0+z1)*.5,step-.008,.206+rise,z1-z0,[0x82593e,0x926347,0x885a42,0x765039,0x815640][(j*7+(j>>2))%5])
   if(rise>photoStep(deck,X+step))b.box(X+step*.5-.03,y+rise+.005,(z0+z1)*.5,.052,.012,z1-z0,copper)
  }
  parcel((x0+x1)*.5,(z0+z1)*.5,x1-x0,z1-z0,y-.73,y-.215)
  for(const u of [z0+.34,z1-.34]){
   b.box((x0+x1)*.5,y-.432,u,x1-x0,.451,.351,iron)
   const n=ceil((x1-x0)/7)
   for(let i=0;i<=n;i++){
    const X=x0+.5+(x1-x0-1)*i/n,h=height(X,u)-.806
    b.beam([X,h,u],[X,y-.26,u],.271,rust,7)
    block(X,u,.281,h,y-.207)
    if(i<n){
     const next=X+(x1-x0-1)/n
     b.beam([X,y-.53,u],[next,max(h+1.4,y-4.52),u],.134,steel,6)
     b.beam([next,y-.53,u],[X,max(h+1.4,y-4.52),u],.134,iron,6)
    }
   }
  }
  fence(x0,y,z0,x1,y,z0);fence(x1,y,z0,x1,y,z1)
  fence(x0,y,z1,x-1.29,y,z1);fence(x+1.29,y,z1,x1,y,z1)
  if(station===2)fence(x0,y,z0,x0,y,z1)
  else{
   fence(x0,y,z0,x0,y,rackStair.z-rackStair.width/2)
   fence(x0,y,rackStair.z+rackStair.width/2,x0,y,z1)
  }
  // A hooded oil lamp, outside the actual door and folding steps.
  const X=x+1.86,Z=z1-.13
  b.beam([X,y,Z],[X,y+2.19,Z],.074,steel,9)
  for(const h of [1.66,2.21])b.beam([X,y+h,Z],[X,y+h+.09,Z],.233,copper,10)
  glass.ell(X,y+1.979,Z,.172,.27,.172,0xffd68a,9,6)
  b.beam([X,y+2.289,Z],[X,y+2.467,Z],.291,iron,9,.042)
 }
 // A little brass viewing scope on the seaward rail, below the skyline.
 const x=2969.65,y=391+photoStep(ridgeDecks[0],x),z=2622.19
 b.beam([x,y,z],[x,y+1.1,z],.122,iron,9)
 for(const [l,r,size,col] of [[-.68,.26,.137,copper],[-.86,-.65,.214,iron],[.23,.43,.084,iron]])
  b.beam([x+l,y+1.164,z],[x+r,y+1.164,z],size,col,12)
 block(x,z,.36,y,y+1.4)
 const s=rackStair,start=s.top-s.n*s.step
 for(let i=0;i<s.n;i++){
  const X=s.top-(i+.5)*s.step,Y=362-(i+1)*s.rise
  w.box(X,Y-.108,s.z,s.step,.216,s.width, i%3?oak:worn)
  b.box(X-s.step*.5+.032,Y+.001,s.z,.063,.008,s.width,steel)
  if(i%10===0){
   const foot=height(X,s.z)-.45
   b.box(X,(Y+foot)*.5-.1,s.z,.28,Y-foot-.2,s.width-.14,iron)
   parcel(X,s.z,.28,s.width-.14,foot,Y-.201)
  }
 }
 for(const side of [-1,1]){
  const z=s.z+side*s.width*.5
  b.beam([s.top,361.574,z],[start,354.574,z],.174,rust)
  fence(s.top,362,z,start,355,z)
 }
}
export function oreRidge128(root){
 const g=new T.Group(),metal=batch(),wood=batch(),stone=batch(),glass=batch()
 root.add(g);g.name='雪嶺支線・觀景台與西坡齒軌'
 g.position.set(-mine.x,-mine.y,-mine.z)
 railway(metal,wood);piers(metal,stone);platforms(metal,wood,glass)
 const mat=kind=>finishSurface(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),kind)
 for(const [b,m,name] of [[metal,mat('town'),'雪嶺・鋼軌與桁架'],[wood,oreTimber128(391),'雪嶺・月台棧木'],[stone,mat('rock'),'雪嶺・石墩'],[glass,new T.MeshBasicMaterial({vertexColors:true}),'雪嶺・站燈']]){
  b.attach(g,m,name).receiveShadow=b!==glass
 }
}
