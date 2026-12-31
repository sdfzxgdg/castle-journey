// Inclined fractured beds at the north sea. All geometry is born out of
// the land mesh. Each buttress has an embedded heel and a seaward face,
// several ledges sharing the angle of the regional bedding, and a cut toe.
// Surface colour is deliberately subordinate to the change in silhouette.
import {height as H,parcel,block,collision} from '../atlas.mjs.js'
import {batch,random,naturalMaterial} from '../sculpt.mjs.js'
import {northWeight} from './north52-range.mjs.js'
const {min,max,sin,cos,atan2,hypot,abs,floor}=Math
const shale=[0xa39586,0xa1937f,0x98876f,0xa78d73,0x8f8076,0x928979]
const ochre=[0xdabe9d,0xcfb596,0xcab194,0xd4b793,0xe8c898,0xceb395]
const salt=[0x4a6441,0x486046,0x3d5445,0x748051,0x535d37]
// Tangent is (C,S), seaward normal is (-S,C). The asymmetry of the front
// and the fissure angles are shared from the buried foot through the crest.
function plate(B,r,x,z,a,w,d,h,c,large){
 const C=cos(a),S=sin(a),xy=(u,v)=>[x+u*C-v*S,z+v*C+u*S]
 const y=H(x,z)
 if(y<1.2)return false
 const shear=r()*.24-.12,cut=.25+r()*.27
 const plan=[[-.79,-.79],[.58,-.91],[.96,-.36],[.89,cut],[.39,.91],[-.45,.75+r()*.22],[-.94,.41],[-.96,-.2]]
 let bottom=y,peak=y,exposed=false
 const corners=plan.map(([u,v])=>{
  u=(u+shear*v)*w*.5;v=v*d*.5
  const [i,j]=xy(u,v),q=H(i,j)
  const dip=(j-z)*.114-(i-x)*.046+.09*h*(r()-.5)
  if(q<.36)exposed=true
  bottom=min(bottom,q)
  peak=max(peak,y+h+dip)
  return {u,v,q,dip}
 })
 if(exposed)return false
 const tilt=(r()-.48)*.13,taper=.52+.37*r()
 const courses=large?[[0,1,.47],[.43,.92,.86],[.49,1.02,.72],[.83,taper+.11,.98],[1,taper,1.14]]:[[0,1,.66],[.69,.87,.87],[1,.56,1.05]]
 const light=.79+r()*.36
 let low=null
 for(const [t,radius,shade] of courses){
  const row=[]
  for(const {u,v,q,dip} of corners){
   const [X,Z]=xy(u*radius+w*tilt*t,v*radius-d*.085*t)
   const base=min(q,y-h*.31)-.9
   const Y=base+t*(y+h+dip-base)
   row.push(B.pt(X,Y,Z,c,light*shade*(.91+.145*r())))
  }
  if(low)B.band(low,row)
  low=row
 }
 const top=B.pt(x+tilt*w*C,y+h,z+tilt*w*S,c,light*1.08)
 for(let i=0;i<low.length;i++)B.idx.push(top,low[(i+1)%low.length],low[i])
 // A pair of offset cores follows the wider sloping foot and narrower
 // ridge. Only a thin edge of the cape is reachable from the seaward side.
 const [i,j]=xy(w*tilt*.7,-d*.05)
 parcel(x,z,w*.9,d*.825,bottom-1,y+h*.58,a)
 parcel(i,j,w*(taper+.077),d*(taper+.031),y+h*.54,peak,a)
 return true
}
// Main beds follow contours. They die into the hillside at both ends
// and at the base, continuing across the brow between drainage cuts.
function bed(B,r,x,z,a,w,d,h,c){
 const C=cos(a),S=sin(a)
 const at=(u,v)=>[x+u*C-v*S,z+u*S+v*C]
 const count=max(8,Math.ceil(w/6.8)),rows=Array.from({length:7},()=>[])
 const phase=r()*7.3,scar=.2+.5*r(),hard=.36+.55*r()
 const cast=.84+.26*r(),lip=.17+.24*r()
 let prev=null
 for(let j=0;j<=count;j++){
  const t=j/count,u=(t-.5)*w
  const cap=min(1,min(t,1-t)*4),face=sin(u*.073+phase)
  const ravine=abs(t-scar)<.066
  const dn=d*(.78+.15*face+.24*(r()-.5))*(ravine?.43:1)
  const [X,Z]=at(u,0),Y=H(X,Z)
  const [f,g]=at(u,dn)
  const F=H(f,g)
  const m=cap*min(1,max(0,(Y-F-2)/12),max(0,(F-.16)/5))
  const buried=(1-m)*4.2
  const dip=Y+.046*X-.114*Z+5*face
  const e=(Math.round(dip/17)*17-dip)*.48
  const crest=Y+m*(h*(.46+.4*face+.23*r())+e)
  const joint=ravine?.63:.84+r()*.25
  const spur=lip+.11*(r()-.5),s=hard+.12*(r()-.5)
  const levels=[[-.28,0,.73],[.013,.015,.96],[spur,.087,1.1],[spur+.06,s*.75,.91],[spur+.224,s*.78,1.03],[.64,.856,.88],[1,1,.72]]
  for(let k=0;k<levels.length;k++){
   const [v,b,tone]=levels[k],[p,q]=at(u,v*dn)
   const ground=H(p,q),stone=crest+(F-crest)*b
   const cut=(k===0||k===6)?ground-3.1:ground+min(25,(stone-ground)*m)-buried
   rows[k].push(B.pt(p,cut,q,c,cast*tone*joint*(.94+.085*r())))
  }
  // Thin stepped cores follow the real elevation profile. No extension
  // under navigable water or into the river channel.
  if(prev&&prev.m>.38&&m>.38){
   for(const [off,q] of [[.13,.03],[.36,.44],[.62,.76]]){
    const D=min(dn,prev.dn),[p,b]=at((u+prev.u)/2,D*off)
    const base=H(p,b),roof=(crest+prev.crest)*(1-q)*.5+q*(F+prev.F)*.5
    if(base>0&&roof>base+.24)parcel(p,b,u-prev.u+.2,D*.258,base-1.1,min(base+25,roof),a)
   }
  }
  prev={u,dn,m,crest,F}
 }
 for(let k=0;k<rows.length-1;k++)B.band(rows[k],rows[k+1],false)
}
export function northernCliffs(scene,noise,soil,grow){
 const rock=naturalMaterial(noise,'stone'),groups=[]
 const r=random(1022430)
 for(let i=2940;i<9240;i+=450){
  const B=batch(),D=batch()
  for(let u=i;u<i+429;u+=44)for(let v=97;v<888;v+=39){
   const x=u+r()*33,z=v+r()*31
   if(northWeight(x,z)<.69||abs(x-5415)<394||abs(x-7155)<516&&z>650)continue
   const y=H(x,z)
   if(y<9||y>232)continue
   const gx=(H(x+9,z)-H(x-9,z))/18,gz=(H(x,z+9)-H(x,z-9))/18,m=hypot(gx,gz)
   const lee=.51*sin(.021*x+.011*z)+.31*sin(.036*z-.019*x)+.25*cos(.052*x+.043*z)
   if(m<.54||lee<-.19&&m<1.25||r()<.28)continue
   const a=atan2(gx,-gz)+.37*(r()-.5),C=cos(a),S=sin(a)
   const width=49+69*r(),d0=17+21*r(),h=4+9*r()
   const pal=x<5220?ochre:shale
   const c=pal[floor(r()*pal.length)]
   bed(B,r,x,z,a,width,d0,h,c)
   const w=width*.92,d=d0
   const chips=floor(6*r())
   for(let n=0;n<chips;n++){
    const t=w*(r()-.5),F=d*(.4+.87*r()),s=.45+r()**2*5.3
    const p=x+C*t-S*F,q=z+S*t+C*F
    if(H(p,q)<.69||collision(p,H(p,q),q,s*.57,1.5*s))continue
    plate(D,r,p,q,a+.76*(r()-.5),1.66*s,s,s*(.55+.77*r()),pal[floor(r()*pal.length)],false)
   }
  }
  for(const [b,name,reach] of [[B,'裂岸・順層斷崖',3640],[D,'礁腳碎石',735]]){
   const l=b.attach(scene,rock,name,true)
   if(l)groups.push({l,reach,s:l.geometry.boundingSphere})
  }
 }
 // The northern edge of the desert has bare cliff faces. In the cooler
 // eastern coves, use the lee below a ridge to shelter the maritime firs.
 const q=random(3581146)
 for(let k=0;k<472;k++){
  const x=5840+3150*q(),z=215+644*q(),y=H(x,z)
  if(northWeight(x,z)<.7||y<13||y>194||H(x-6,z-48)<y+16||abs(x-7155)<520&&z>600)continue
  const angle=q()*Math.PI,count=4+q()*16
  for(let j=0;j<count;j++){
   const l=(q()-.5)*69,p=x+l*cos(angle)+q()*24-12,t=z+l*sin(angle)+q()*19-9
   const Y=H(p,t),f=4+q()**1.4*12,w=f*(.18+.13*q())
   if(Y<7||Y>213||collision(p,Y,t,w,16)||abs(H(p+3,t)-H(p-3,t))>3.4||abs(H(p,t+3)-H(p,t-3))>3.4)continue
   grow(p,Y,t,w,f,true,q(),salt[floor(q()*salt.length)])
   block(p,t,f*.05,Y-1,Y+f*.62);block(p,t,w*.7,Y+f*.47,Y+f)
  }
 }
 return function visibility(p){
  for(const {l,s,reach} of groups){
   const d=hypot(s.center.x-p.x,s.center.z-p.z)-s.radius
   l.visible=d<reach;l.castShadow=d<290
  }
 }
}
