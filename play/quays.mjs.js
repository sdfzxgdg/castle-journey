import {shoreDetail} from './inhabitants/coast-lod.mjs.js'
import {plantation,talus} from './art/canopy.mjs.js'
import * as T from './vendor/three.module.min.js'
import {height,parcel,block} from './atlas.mjs.js'
import {pins} from './routes.mjs.js'
import {batch,naturalMaterial,random,shade,sin,cos,tau,PI,hypot,max,min,abs} from './sculpt.mjs.js'
import {wharfs} from './inlets.mjs.js'
import {elapsed} from './outings.mjs.js'
export const paper=0xffedcd,linen=0xf4ddad,iron=0x303b41,brass=0xe3ad55,mahogany=0x74422a,cedar=0xa2643a,ink=0x273d47,blue=0x226076,vermilion=0xbd4327,olive=0x42662f
export const ease=(t)=>{const u=min(1,max(0,t));return u*u*(3-2*u)}
export function waterfront(Tex){
 return {wall:naturalMaterial(Tex,'town'),trim:naturalMaterial(Tex,'enamel'),
  rock:naturalMaterial(Tex,'stone'),green:naturalMaterial(Tex,'leaf'),lamp:new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})}
}
export function anchorage(id,scene,mat,soil){
 const frame=new T.Group(),[name,X,Z]=pins[id]
 frame.position.set(X,0,Z);frame.name=name+'・岸線';scene.add(frame)
 const rng=random(3241*id+429),pick=a=>a[Math.floor(a.length*rng())]
 const y=(x,z)=>height(X+x,Z+z),mark=(x,z,w,d,a=.79)=>soil.paint(X+x,Z+z,w,d,a)
 const solid=(x,z,r,lo,hi)=>block(X+x,Z+z,r,lo,hi)
 const lot=(x,z,w,d,lo,hi,a=0)=>parcel(X+x,Z+z,w,d,lo,hi,a)
 const main=batch(),trim=batch(),stone=batch(),leaf=batch(),lit=batch(),near=batch(),distant=batch(),motions=[],plans=[],plants=[],crags=[]
 function part(b,label,m=mat.trim){return b.attach(frame,m,label,true)}
 function guard(x,z,h=4,r=.18){const b=y(x,z);solid(x,z,r,b-1,b+h)}
 function finish(){
  main.attach(frame,mat.wall,name+'・量體',true)
  trim.attach(frame,mat.trim,name+'・結構',true)
  const cliffs=stone.attach(frame,mat.rock,name+'・海蝕',true)
  if(cliffs)cliffs.userData.shoreArm=true
  leaf.attach(frame,mat.green,name+'・風向林',true)
  lit.attach(frame,mat.lamp,name+'・航標')
  const detail=near.attach(frame,mat.trim,name+'・近景',true)
  distant.attach(frame,mat.trim,name+'・轉角',true)
  plantation(frame,plants)
  talus(frame,crags,mat.rock)
  const update=shoreDetail(frame,id)
  frame.traverse(m=>{if(m.isMesh&&m!==detail&&m.name!=='礁魚群')m.layers.enable(6)})
  return (p,t,quality)=>{
   const dist2=(p.x-X)**2+(p.z-Z)**2 +((p.y||0)-(id===11?pins[11][3]:0))**2
   frame.visible=dist2<(quality?3460:2540)**2
   if(!frame.visible)return
   update(p,quality)
   for(const plan of plans)plan(dist2,quality)
   if(detail)detail.visible=dist2<(quality?355:217)**2
   if(dist2<990**2)for(const fn of motions)fn(elapsed(id,t),t,p,dist2)
  }
 }
 return {id,X,Z,name,plants,crags,y,solid,guard,lot,mark,main,trim,near,stone,leaf,lit,part,mat,frame,finish,motions,plans,r:rng,pick}
}
export function ropes(b,p,q,sag=.37,r=.036,col=mahogany){
 const point=t=>p.map((u,i)=>u+(q[i]-u)*t-(i===1?4*t*(1-t)*sag:0))
 let a=p
 for(let j=1;j<=7;j++){const k=point(j/7);b.beam(a,k,r,col,4,r,false);a=k}
}
// The first 6 m are flared. Boat crews use the outer face. The castle
// rides the open slip between jetties, never the narrow passenger decks.
export function jetties(o){
 const {trim:b,near:n,id,lot,solid,main,mark,pick,r}=o
 for(const a of wharfs)if(a.id===id){
  const {width:w,u:x,dir,v:z,length:l,at:h}=a
  const zAt=t=>z+t*dir
  const wood=id===5?0xae8255:id===19?0x9a6449:id===17?0x85634b:0xba8d60
  for(let t=0;t<l;t+=.72){
   const e=min(l,t+.72),m=(t+e)/2,Y=h(m)
   b.box(x,Y-.127,zAt(m),w,.245,e-t+.003,shade(wood,.83+r()*.34))
   if(t%2<.7)n.box(x,Y+.006,zAt(t),w,.028,.031,0x493629)
  }
  for(let t=1;t<=l;t+=4.2)for(let s of [-1,1]){
   let U=x+s*(w/2-.28),V=zAt(t),B=h(t)
   b.beam([U,min(-4,o.y(U,V)-.4),V],[U,B+.91,V],.27,wood,7,.206)
   n.beam([U,B+.68,V],[U,B+.79,V],.232,iron,8)
   solid(U,V,.24,B-.4,B+.94)
   if(t+4.2<=l){
    const landing=id===12&&x===-57&&t<9.4&&t>1
    if((id!==17||s<0)&&!landing)ropes(n,[U,B+.66,V],[U,h(t+4.2)+.66,zAt(t+4.2)],.248,.044,linen)
    b.beam([U,B-.42,V],[U,h(t+4.2)-.42,zAt(t+4.2)],.196,0x4d3120,4)
    if(t>33)b.beam([U,B-.21,V],[U,-1.4,zAt(t+4.2)],.165,0x634531,5)
   }
  }
  for(let t=0;t<l;t+=4){
   lot(x,zAt(t+2),w+.03,4.05,-1.62,min(h(t),h(min(l,t+4)))-.39)
  }
  if(id===12&&x===-57){
   // The two low gangways above the dry terrace are open. Beyond the
   // landings, stop a walker at the side rail, not under a high deck
   // whose route planner samples the wet ground beneath it.
   for(const sign of [-1,1]){
    let u=x+sign*(w/2-.28)
    for(let i=0;i<5;i++){
     let a=9.4+4.2*i,Y=h(a)
     lot(u,zAt(a+2.1),.275,4.42,-2.21,Y+.77)
     b.beam([u,Y+.41,zAt(a)],[u,h(a+4.2)+.41,zAt(a+4.2)],.1,wood,5)
    }
   }
  }
  mark(x,z,w,11)
  for(let j=1;j<l;j+=5)mark(x,zAt(j),w*.89,8,.58)
 }
}
export function cypress(o,x,z,h=14,w=2){
 const y=o.y(x,z),lean=o.r()*.74-.34
 o.trim.beam([x,y-.36,z],[x+lean,y+h*.84,z],w*.138,0x674629,7,.13)
 for(let i=0;i<5;i++){
  const u=i*.2,rad=w*(1-.69*u)*(1+.1*sin(i*3+x))
  o.leaf.ell(x+lean*u,y+h*(.27+u*.75),z,rad,h*(.232-.042*u),rad*.9,shade(i<3?0x1c4a37:0x37653d,.68+.57*o.r()),8,5,x,.23)
 }
 o.solid(x,z,w*.19,y-.1,y+h*.85);o.mark(x,z,w*1.42,w*1.38)
}
export function pine(o,x,z,h,w,y=o.y(x,z),solid=true){
 // Preserve the harbour layout stream, including the draws for seven old boughs.
 let tone=0x4f6b34
 for(let i=0;i<7;i++){
  for(let j=0;j<5;j++)o.r()
  tone=o.pick([0x375e34,0x4f7731,0x668133,0x517540,0x375d42])
 }
 o.plants.push([x%9>0?'Oak0':'Oak1',x,y-.21,z,w*.95,h*.94,w*.97,tone,z,-.056,.095])
 if(solid){o.solid(x,z,h*.05,y-.54,y+h);o.mark(x,z,w*.97,w*.98)}
}
export function palm(o,x,z,h,radius=5,seed=0){
 const {r,leaf,trim,near,solid,mark}=o,y=o.y(x,z)
 const angle=seed+x*5.26,lean=sin(angle)*.19
 const p=t=>[x+h*lean*t*t,y+h*t-.27,z+h*.105*t*cos(angle)]
 for(let j=0;j<6;j++)trim.beam(p(j/6),p((j+1)/6),.43-j*.036,shade(0x936940,.79+.43*r()),7,.395-j*.036)
 const [u,b,v]=p(1)
 for(let j=0;j<13;j++){
  const a=j*2.399+seed,reach=(.71+r()*.36)*radius,rise=radius*(.23+.48*r()),drop=radius*(j<5?.19:.42+.49*r()),w=.135*radius
  const P=(t,k)=>[u+reach*t*sin(a)+k*w*sin(t*3.132)*cos(a),b+rise*(t*1.64-t*t*.84)-drop*t*t*t-.37*abs(k)*sin(t*PI),v+reach*t*cos(a)-k*w*sin(t*3.132)*sin(a)]
  const c=o.pick([0x418446,0x60863a,0x507531,0x397249,0x729332])
  for(let i=0;i<6;i++){
   let t=i/6,n=(i+1)/6
   for(let side of [-1,1])leaf.quad(P(t,0),P(t,side),P(n,side*.93),P(n,0),c,.67+.43*t)
   if(i===1||i===4)near.beam(P(t,0),P(n,0),.037,0xb4af59,4,.025)
  }
 }
 for(let i=0;i<3;i++)leaf.ell(u+.3*cos(i*2.3),b-.28,v+.3*sin(i*2.3),.26,.4,.29,0x866333,6,4)
 mark(x,z,radius*.88,radius);solid(x,z,.41,y-.4,b+1)
}
export function buoy(o,x,z,c,k=1,staff=false){
 const b=batch()
 b.beam([0,-.44,0],[0,.65,0],1.39*k,c,10,.94*k)
 b.beam([0,.65,0],[0,.88,0],.87*k,paper,10,.54*k)
 b.beam([0,.88,0],[0,3.6*k,0],.21*k,iron,7,.119*k)
 for(const w of [-1,1])b.beam([w*.7,.84,0],[0,2.7*k,0],.064*k,c,5)
 if(staff)b.beam([0,2.66*k,0],[0,3.57*k,0],.58*k,c,7,.075)
 else b.box(0,k*3.08,0,1.03*k,.89*k,.34*k,c)
 const hull=o.part(b,'航路浮筒')
 hull.position.set(x,0,z)
 const lamp=batch()
 lamp.ell(0,3.76*k,0,.26*k,.26*k,.26*k,0xffdf88,7,5)
 lamp.attach(hull,o.mat.lamp,'浮燈')
 o.motions.push((a,t)=>{hull.position.y=.085+.136*sin(t*2+x);hull.rotation.z=.056*sin(1.8*t+z)})
}

