// Two formerly blank cuts in the route: abandoned logging shelf and burn.
// Keep the bearing path clear. Broken crowns and cut faces tell which side
// of the trail harbours regrowth even when the animals are away.
import * as T from '../vendor/three.module.min.js'
import {batch,random,tau,cos,sin,shade} from '../sculpt.mjs.js'
import {height,block} from '../atlas.mjs.js'
import {line} from '../ridge.mjs.js'
import {limb} from './sylvan.mjs.js'
import {scatter,leaves,sprays} from './canopy.mjs.js'
import {finishSurface} from './weathering.mjs.js'
const {hypot,max,min,abs,PI}=Math
export function replant(scene,soil){
 const r=random(411258),clumps=[]
 const green=leaves('Oak'),brush=finishSurface(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'bark')
 const foliage=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 for(const burn of [0,1]){
  const center=burn?452:371
  const root=new T.Group(),b=batch(),rings=batch(),undergrowth=batch(),crowns=[]
  root.name=burn?'炭枝谷':'舊伐木場・再生林';scene.add(root)
  function local(k,r){
   const p=line.at(k),q=line.at(k+.5)
   const x=p.x-(q.z-p.z)*2*r,z=p.z+(q.x-p.x)*2*r
   return [x,height(x,z),z]
  }
  function trunk(k,d,R,H,scar){
   const [x,y,z]=local(k,d),seed=r()*2*PI,N=21,lean=(r()-.5)*.264*H
   const pos=(a,t,h=0)=>[x+t*R*cos(a),y+h,z+t*R*sin(a)]
   const char=scar?0x302720:0x5c4736
   const rim=(j,f,s=0)=>{
    const a=j*tau/N,w=f*(.928+.054*sin(7*a+seed)+.04*sin(3*a+5*seed))
    const pos52=pos(a,w,H+s+f*(scar?.55*R*sin(7*a+3*seed)+.379*R*cos(4*a):R*(.061*sin(6*a+seed)+.15*cos(a+seed))))
    pos52[0]+=lean
    return pos52
   }
   let bottom
   for(let i=0;i<6;i++){
    const u=i/5,row=[]
    for(let j=0;j<N;j++){
     const a=j*tau/N,P=rim(j,1)
     const F=1+(1-u)**3*(.54+.203*cos(5*a))
     row.push(b.pt(x+(P[0]-x-lean)*F+u*lean,y-.49*(1-u)+(P[1]-y)*u,z+(P[2]-z)*F,char,.66+.5*u+.26*sin(8*a+seed+u)))
    }
    if(bottom)b.band(bottom,row)
    bottom=row
   }
   let last
   for(let i=0;i<=12;i++){
    const u=.99*(12-i)/12
    const c=scar?(i%2?0x372c28:0x4e392e):i===0?0x593723:i===1?0xb38c59:i%3?0xa77e53:0x735338
    let row=[]
    for(let j=0;j<N;j++)row.push(rings.pt(...rim(j,u,-i*.001),c,.91+.15*r()))
    if(last)rings.band(last,row);last=row
   }
   for(let i=0;i<7;i++){
    const a=i*.897+seed,d=1.41+r()*1.21
    const P=pos(a,d),Q=pos(a,d*.78)
    const h=height(P[0],P[2])
    Q[1]=height(Q[0],Q[2])+.095*R;P[1]=h-.08
    limb(b,[pos(a,.59,min(H*.47,.61)),pos(a+.071,1.16,.211*R),Q,P],u=>(.251-.211*u)*R,6,7,a,char,!scar)
    if(scar&&i%2){
     const top=rim(i*3,.9)
     b.beam([top[0]-.126,top[1]-.35,top[2]],[top[0]+r()*.195,top[1]+R*(.45+r()),top[2]+.156],R*.095,0x251f1e,5,.011)
    }
   }
   if(scar&&H>3.8){
    for(let i=0;i<6;i++){
     const a=1.26*i+seed,h=H*(.35+.07*i)
     const A=[x+lean*h/H,y+h,z],C=pos(a,3+.6*r(),h+1.14)
     const D=[C[0]+.91*cos(a),C[1]+1.49,C[2]+.91*sin(a)]
     limb(b,[A,pos(a,1.52,h+.184),C,D],u=>R*(.283-.267*u),9,7,seed,char,false)
     b.beam(C,[C[0]-.72*sin(a),C[1]+.24,C[2]+.72*cos(a)],.057,char,6,.009)
    }
   }
   block(x,z,R*1.09,y-.6,y+H);soil.paint(x,z,2.25*R,2.49*R,.69)
  }
  const locations=burn?[[434,7.1,.61,1.31],[444,15.8,.94,4.87],[454,17.1,.782,8.5],[467,12,.84,5.06],[472,4.83,.447,1.016],[464,5,.391,.794]]:[[351,4.28,.625,.843],[359,8.23,.963,1.006],[367,4.79,.461,.552],[373,13.78,1.214,.962],[382,6.97,.824,.917],[392,4.11,1.083,.926],[377,17.2,.832,3.64]]
  for(const [k,d,R,H] of locations)trunk(k,d,R,H,burn)
  for(let j=0;j<348;j++){
   const k=center+(r()-.5)*47,d=2.27+16.58*r()
   if(burn&&k>444&&k<465&&d>7.1&&d<13.2)continue
   if(!burn&&((k>361&&k<369&&d>8&&d<15)||(k>367&&k<382&&d>5&&d<12)))continue
   const [x,y,z]=local(k,d)
   let l=.22*r()+.086,a=r()*tau
   for(let i=0;i<4;i++){
    const off=a+i*2.4,u=x+.28*cos(off),v=z+.28*sin(off),f=height(u,v)+.013
    const c=burn?i%2?0x382a24:0x4a3932:i%3?0x916235:0xc69a4e
    const p=(s,t,h=0)=>[u+l*(s*cos(off)-t*sin(off)),f+h,v+l*(s*sin(off)+t*cos(off))]
    undergrowth.quad(p(-.6,0),p(-.1,.209,.024),p(.6,0,.03),p(.06,-.22,.018),c)
   }
   if(!burn&&r()<.124){
    const H=.48+r()*2.6,angle=j*2.4
    const top=[x+.25*cos(angle),y+H,z+.25*sin(angle)]
    limb(b,[[x,y-.07,z],[x+.072,y+.58*H,z],top],u=>.053*(1-u)+.013,5,6,j,0x554b26)
    for(let i=0;i<3;i++){
     let a=1.77*i+j*2.4,v=H*(.61+.164*i)
     b.beam([x+.07,y+v-.23,z],[x+.34*cos(a),y+v,z+.34*sin(a)],.021,0x665330,5,.008)
     crowns.push([x+.354*cos(a),y+v,z+.352*sin(a),.72,.53,.63,i?0x89a33c:0x567628,a])
    }
   }else if(burn&&r()<.086){
    const [U,Y,V]=local(k+.661+r()*1.3,d+1.053)
    b.beam([x,y+.03,z],[U,Y+.024,V],.09,0x2c221f,7,.038)
   }
  }
  // A fallen buttress trunk defines the upper margin of the clearing.
  const start=local(center-12,18),end=local(center+5,20)
  const linePoints=[]
  for(let i=0;i<=12;i++){
   const x=start[0]+(end[0]-start[0])*i/12,z=start[2]+(end[2]-start[2])*i/12
   const y=height(x,z)+.385-.12*i/12
   linePoints.push([x,y,z]);block(x,z,.61,y-.65,y+.59)
  }
  limb(b,linePoints,t=>.675-.34*t,20,13,center,burn?0x39231d:0x634c35,!burn)
  b.attach(root,brush,'根盤、斷木與裸露年輪',true)
  rings.attach(root,foliage,'風化木心')
  undergrowth.attach(root,foliage,'腐植層與落葉')
  if(crowns.length)scatter(root,sprays('Hedge',0),crowns,green,'稜線新芽',true)
  clumps.push({root,p:line.at(center)});root.visible=false
 }
 return p=>{
  for(const g of clumps)g.root.visible=hypot(p.x-g.p.x,p.z-g.p.z)<214&&p.y<420
 }
}

