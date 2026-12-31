// Coordinates are metres. Transport the cross section along curved wood,
// so a bent limb reads as one continuous part, even from underneath.
import {separateBeds} from '../bed-bounds52.mjs.js'
import * as T from '../vendor/three.module.min.js'
import {ancientGrain,beginGirth,endGirth} from './ancient-grain.mjs.js'
import {batch,cos,sin,tau,random} from '../sculpt.mjs.js'
import {finishSurface} from './weathering.mjs.js'
import {hosts77} from './hosts77.mjs.js'
import {leaves,scatter,sprays} from './canopy.mjs.js'
const {PI,abs,sqrt,hypot,max,min,floor}=Math
const vector=(...a)=>new T.Vector3(...a)
export function limb(b,points,radius,segments,sides,seed,paint=0x645039,coat=true){
 const spline=new T.CatmullRomCurve3(points.map(p=>vector(...p)),false,'centripetal')
 let prev,side=vector(cos(seed),.1,sin(seed)).normalize()
 const chart=b.girth,dup=chart?1:0
 let circumference=1,travel=seed*.716,old
 for(let i=0;i<=segments;i++){
  const t=i/segments,u=spline.getPoint(t),axis=spline.getTangent(t)
  if(abs(side.dot(axis))>.995)side.set(0,0,1)
  if(abs(side.dot(axis))>.995)side.set(1,0,0)
  side.addScaledVector(axis,-axis.dot(side)).normalize()
  const cross=vector().crossVectors(side,axis),row=[],size=radius(t)
  if(chart){
   if(!old)circumference=max(1,Math.round(tau*size*.49*(chart.scale??1)))
   else travel+=old.distanceTo(u)*.173*(chart.scale??1)
   old=u
  }
  for(let j=0;j<sides+dup;j++){
   const a=tau*(j%sides)/sides,S=sin(a),C=cos(a)
   const n=side.clone().multiplyScalar(C).addScaledVector(cross,S)
   const v=.5+.5*sin(7*a+seed+1.32*t+.87*cos(2*a+.72*t)),f=sin(3*a+seed+1.24*t)
   const k=size*(.938+.106*v+.069*f+.037*sin(13*a-4*t))
   const P=u.clone().addScaledVector(n,k)
   const moss=coat&&n.y>.19+.45*sin(a*3+seed+t*5.71)+.23*f
   const light=.64+.37*v+.12*f+.24*n.y+.11*sin(a*11-1.6*t)
   if(chart)chart.uv.push(seed*.319+j/sides*circumference,travel)
   const wood=chart?(moss?0x514d32:paint):moss?(v>.68?0x78933d:0x5b722e):paint
   row.push(b.pt(P.x,P.y,P.z,wood,light))
  }
  if(chart){
   chart.joins.push(row[0],row[sides])
   if(prev)for(let j=1;j<=sides;j++)b.idx.push(prev[j-1],row[j-1],prev[j],row[j-1],row[j],prev[j])
  }else if(prev)b.band(prev,row)
  prev=row
 }
 const end=spline.getPoint(1),p=b.pt(end.x,end.y,end.z,0x6b5638)
 if(chart)chart.uv.push(seed*.319+circumference*.5,travel+.017)
 for(let j=0;j<sides;j++)b.idx.push(prev[j],prev[chart?j+1:(j+1)%sides],p)
}
// Use the existing planted positions and clearance limits. No shadow
// polygons on steep banks, and no smooth round tubes at the root junctions.
export function gateway(group){
 const bark=beginGirth(batch()),burls=batch(),crowns=[],r=random(548029)
 const colors=[0x564332,0x564532,0x625039,0x463628]
 function bole(x,y,z,mid,upper,h,R,phi){
  const points=[[x,y-1.38,z],[x+.12*R,y+.07*h,z-.05*R],mid,upper]
  const pigment=colors[floor(r()*4)]
  limb(bark,points,t=>R*(.62+.33*(1-t)+.51*(1-t)**6),15,36,phi,pigment,false)
  for(let i=0;i<6;i++){
   const a=phi+i*2.392,dx=sin(a),dz=cos(a)
   let reach=R*(1.13+.26*r()),top=h*(.11+r()*.29)
   const path=[[x+reach*dx,y-.68,z+reach*dz],
    [x+1.08*R*dx,y+top*.17,z+1.08*R*dz],
    [x+.78*R*dx+.06*top*sin(a),y+top*.55,z+.82*R*dz],
    [x+.64*R*dx+(mid[0]-x)*.74,y+top,z+.7*R*dz+(mid[2]-z)*.74]]
   limb(bark,path,t=>R*(.04+.245*(1-t)**1.97),7,9,a,pigment)
  }
 }
 function root(a,b,c,w,A){
  const p=(u,v,t,key)=>{
   const dx=b[0]-a[0],dz=b[2]-a[2],S=sin(A),C=cos(A)
   return [u[0]*(1-t)+v[0]*t+C*key*w,u[1]*(1-t)+v[1]*t+.18*w,v[2]*t+u[2]*(1-t)-S*key*w]
  }
  const points=[a,p(a,b,.57,.26),b,p(b,c,.48,-.22),[c[0],c[1]-.16*w,c[2]]]
  limb(bark,points,t=>w*(.7-.46*t-.14*t**4+.039*sin(t*7)),11,15,A,0x594938)
  if(r()>.46){
   const tip=points[3],leaf=points[2]
   crowns.push([leaf[0],leaf[1]+w*.34,leaf[2],w*.28,w*.25,w*.62,0x76913c,A])
   limb(bark,[leaf,p(b,c,.35,.43),[tip[0]+cos(A)*.48*w,tip[1]-.53*w,tip[2]-sin(A)*.48*w]],t=>w*(.183-.141*t),6,8,A+.73,0x674e35)
  }
 }
 function arch(sample,sign,ground){
  const p=Array.from({length:11},(_,i)=>sample(i*.1))
  const thick=t=>1.06+.72*(1-t)+.11*cos(t*10)+.092*sin(t*6*sign)
  limb(bark,p,thick,38,38,1.7*sign,0x604a34)
  for(let k=0;k<6;k++){
   const span=p.map(([x,y,z],i)=>{
    const t=i*.1,ang=1.03*k+1.31*sin(t*2+k-.31)
    const h=cos(ang)*thick(t)*.92
    return [x+sign*h*cos(t*1.59),y+h*sin(t*1.59),z+sin(ang)*thick(t)*.91]
   })
   limb(bark,span,t=>(.121+.102*r())*(1-.39*t),25,9,k,0x574931)
  }
  for(const t of [.22,.43]){
   const [x,y,z]=sample(t),u=x+sign*4,v=z-(sign<0?.36:3),d=[u+sign*3.2,ground(u+sign*3.2,v-2)-.64,v-2]
   limb(bark,[[x,y,z],[u,y-.78,v],[u+sign*2,y-2.1,v-1],d],s=>1.06-.58*s,17,18,2+t)
  }
  for(let i=0;i<26;i++){
   const t=.15+.83*r(),[x,y,z]=sample(t),s=.16+r()*.61,A=r()*tau
   const u=x+.63*cos(A),v=z+1.02*sin(A)
   burls.ell(u,y+thick(t)*.69,v,s,s*.67,s*.91,0x637a35,9,5,A,.18)
   if(i%2)crowns.push([u,y+thick(t)*.69+.2,v,s*.79,s*.83,s,0x739143,A])
   const drop=.37+r()*1.97
   if(t<.41||i%3)continue
   const w=z+1.12
   limb(bark,[[u,y+.61,w],[u+.08,y-.14,w+.12],[u-.11,y-.51-drop,w]],k=>.034*(1-.78*k),7,5,A,0x615637,false)
   crowns.push([u,y-.51-drop,w,.18,.63,.23,0x8d9c4b,A,PI])
  }
 }
 function finish(){
  const timber=ancientGrain()
  const moss=finishSurface(new T.MeshLambertMaterial({vertexColors:true}),'leaf')
  const o=bark.attach(group,timber,'古杉與拱根',true),leaf=burls.attach(group,moss,'根瘤・苔毯',true)
  endGirth(bark,o)
  const underside=hosts77(o,6450,2980)
  const tips=scatter(group,sprays('Ivy'),crowns,leaves(),'拱根・附生植物',false)
  for(const a of [o,leaf,tips])if(a)a.layers.enable(7)
  separateBeds(o,78)
  return p=>{
   const d=hypot(p.x-6450,p.z-2932)
   if(underside)underside.visible=d<113
   o.visible=d<1120;leaf.visible=d<485;tips.visible=d<241
  }
 }
 return {bole,root,arch,finish}
}

