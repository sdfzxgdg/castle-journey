// The shore and ship have separate halyards. The ship's rig is a child
// of the rolling hull. Distances here are in each parent's local metres.
import {daylight} from './almanac.mjs.js'
import {smooth} from './animal.mjs.js'
import {X,Z} from './koriko-house.mjs.js'

const {cos,sin,min,max,abs,PI,hypot}=Math
const hemp=0xd6b67b,brass=0xc6974e,iron=0x284248,oil=0x683e27,white=0xeedbb6
export const post={x:-6.2,y:1.5,z:136.6}
export const pierGoal={x:X-2.52,z:Z+131.64,label:'港邊旗台',look:-.207,pitch:-.237}

// Build the rigid hardware in one submission. Circle rings share the same
// axis so ferrules and ropes meet the tapered wood at both ends.
function kit(T,parent,label){
 const v=[],col=[],idx=[],up=new T.Vector3(),q=new T.Quaternion(),a=new T.Vector3(),c=new T.Color()
 function pipe(x,y,z,u,h,w,r,s,t,n=10){
  const f=v.length/3
  up.set(u-x,h-y,w-z).normalize()
  q.setFromUnitVectors(a.set(0,1,0),up)
  for(let i=0;i<n;i++){
   const theta=i/n*2*PI,j=f+i*2,k=f+(i+1)%n*2
   a.set(cos(theta),0,sin(theta)).applyQuaternion(q)
   v.push(x+a.x*r,y+a.y*r,z+a.z*r,u+a.x*s,h+a.y*s,w+a.z*s)
   c.setHex(t).multiplyScalar(.95+.05*cos(theta*4))
   col.push(c.r*.84,c.g*.84,c.b*.84,c.r,c.g,c.b)
   idx.push(j,j+1,k,k,j+1,k+1)
   if(i>0&&i<n-1)idx.push(f,j,k,f+1,k+1,j+1)
  }
 }
 function finish(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(v,3))
  g.setAttribute('color',new T.Float32BufferAttribute(col,3))
  g.setIndex(idx);g.computeVertexNormals()
  const m=new T.Mesh(g,new T.MeshStandardMaterial({roughness:.68,metalness:.12,vertexColors:true}))
  m.castShadow=m.receiveShadow=true;m.name=label
  parent.add(m);return m
 }
 return {pipe,finish}
}

function pennant(T,root,cloth,ship,top){
 // A compact tessellation for the two woven patterns. Both the selvage
 // and the seam are dyed in the fabric, not drawn above a floating quad.
 const w=ship?1.84:1.82,h=ship?.942:1.032
 const nx=28,ny=14,v=new Float32Array((nx+1)*(ny+1)*3),idx=[]
 const tint=[],c=new T.Color(),diamond=ship!==top
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
  const k=i+j*(nx+1),u=i/nx,q=j/ny
  let ink=diamond?abs(u-.46)*1.7+abs(q-.5)<.403?0xfbe0af:0xd33824
                  :q>.27&&q<.73?u>.28&&u<.53?0xef9633:0xffecca:0x155071
  if(i===0)ink=0xf9e1ab
  c.setHex(ink).multiplyScalar(j===0||j===ny||i===nx?.72:.984+.061*sin(i*1.22+j*.12))
  tint.push(c.r,c.g,c.b)
  if(j&&i)idx.push(k-nx-2,k-nx-1,k,k,k-1,k-nx-2)
 }
 const g=new T.BufferGeometry(),a=new T.BufferAttribute(v,3)
 a.setUsage(T.DynamicDrawUsage)
 g.setAttribute('position',a)
 g.setAttribute('color',new T.Float32BufferAttribute(tint,3));g.setIndex(idx)
 g.boundingSphere=new T.Sphere(new T.Vector3(.71,0,0),2.09)
 const m=new T.Mesh(g,cloth)
 m.position.x=.327;m.name=(ship?'Port / reply ':'Port / shore ')+(top?1:2)
 m.castShadow=m.receiveShadow=true;root.add(m)
 const high=ship?top?5.31:4.006:top?6.042:4.655
 const low=ship?top?3.096:1.792:top?3.742:2.355
 const shift=+top*2.4+Number(ship)*.211
 let last=-100
 return function wave(t,raised,visible,far){
  m.position.y=low+raised*(high-low)
  if(!visible||t-last<(far?.13:.028)&&t>=last)return
  last=t
  const wind=max(.17,min(1.6,daylight.wind)),lift=.14+.66*raised+.1*wind
  const yaw=.16*sin(.928*t+shift)+.12*cos(1.81*t),u0=4.327*t+shift
  // Integrating the directions preserves the length of the fly. We never
  // move the two sewn attachment corners, even in a crosswind.
  for(let j=0;j<=ny;j++){
   const q=j/ny-.5
   let x=0,y=h*q,z=0
   for(let i=0;i<=nx;i++){
    const u=i/nx,d=w/nx*(diamond?1:1-.123*(1-abs(q)*2))
    if(i){
     const phi=yaw+(.31+.24*u)*sin(u0-7.2*u+q*.91)+.186*sin(u0*1.41-13.81*u-q*1.19)
     const alpha=-.636*(1-lift)+.171*u*wind*sin(4.62*t-6.1*u+shift)+.098*q*sin(u0*1.217-8.5*u)
     x+=d*cos(alpha)*cos(phi);z+=d*cos(alpha)*sin(phi);y+=d*sin(alpha)
    }
    a.setXYZ(i+j*(nx+1),x,y,z)
   }
  }
  a.needsUpdate=true;g.computeVertexNormals()
 }
}

function rig(T,root,cloth,ship){
 const bar=new T.Group(),H=ship?6.032:6.742
 if(ship){bar.position.set(0,3.43,1.32);bar.rotation.y=-1.24}
 else bar.position.set(X+post.x,post.y,Z+post.z)
 bar.name=ship?'Port / steamer rig':'Port / quay rig'
 root.add(bar)
 const {pipe,finish}=kit(T,bar,'Port / halyard')
 pipe(0,0,0,0,H+.147,0,.131,.057,oil,14)
 pipe(0,-.041,0,0,.18,0,.428,.341,iron,12)
 pipe(0,.12,0,0,.88,0,.229,.158,iron,12)
 for(const [y,r] of [[.17,.302],[.88,.182],[1.31,.144],[H-.13,.09],[H+.189,.106]]){
  pipe(0,y-.047,0,0,y+.046,0,r,r,brass,12)
 }
 pipe(-.22,H,0,.459,H,0,.049,.043,iron)
 pipe(.293,H,-.058,.293,H,.058,.076,.076,brass)
 pipe(.327,.942,0,.327,H,0,.015,.015,hemp,7)
 pipe(.22,.942,0,.22,H,0,.014,.014,hemp,7)
 pipe(0,1.31,0,.29,1.01,0,.049,.04,iron)
 pipe(.273,.964,-.186,.273,.964,.151,.145,.145,brass,14)
 for(let i=0;i<9;i++)pipe(.273,.964,-.108+i*.024,.273,.964,-.086+i*.024,.151,.154,hemp,14)
 if(!ship){
  for(const s of [-1,1]){
   pipe(0,.675,0,0,.142,s*.34,.054,.06,iron)
   pipe(0,H-.28,0,-1.843,.168,s*.916,.018,.024,hemp,7)
   pipe(-1.843,.016,s*.916,-1.843,.224,s*.916,.194,.118,iron,8)
  }
  for(let i=0;i<46;i++){
   const k=i*PI/8,r=.286+.049*k/PI,l=k+PI/8,s=r+.00613
   pipe(r*cos(k),.048,.633+r*sin(k),s*cos(l),.048,.633+s*sin(l),.025,.025,hemp,5)
  }
 }
 finish()
 const winch=new T.Group();bar.add(winch);winch.position.set(.273,.964,-.18)
 const crank=kit(T,winch,'Port / crank')
 crank.pipe(0,0,0,0,.253,0,.033,.037,iron)
 crank.pipe(0,.253,0,0,.253,-.148,.042,.045,oil)
 crank.finish()
 const one=pennant(T,bar,cloth,ship,true),two=pennant(T,bar,cloth,ship,false)
 return (t,amount,visible,far)=>{
  bar.visible=visible
  if(!visible)return
  winch.rotation.z=-amount*(ship?14.7:15.17);winch.visible=!far
  one(t,amount,visible,far);two(t,amount,visible,far)
 }
}

export function signal(T,scene,steamship){
 const cloth=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const shore=rig(T,scene,cloth,false),ship=rig(T,steamship,cloth,true)
 let age=-1,last=-1,auto=false,down=[0,0],levels=[0,0]
 function hoist(morning=false){
  age=0;auto=morning;down=[...levels]
  if(daylight.hour>=5.8&&daylight.hour<7.32)last=daylight.day
 }
 function tick(dt,p){
  if(age>=0)age+=dt
  if(daylight.hour>=5.8&&daylight.hour<7.32&&last!==daylight.day&&(age<0||age>8.5)
   &&hypot(p.x-X,p.z-Z-129)<161&&p.y<89)hoist(true)
  if(age<0)return
  for(let i=0;i<2;i++){
   const t=age-i*1.72
   const reset=down[i]>.01?.729:0
   const u=reset?down[i]*(1-smooth(0,reset,t)):0
   levels[i]=u+smooth(reset,reset+2.364,t)
   if(auto)levels[i]+=(down[i]-levels[i])*smooth(8.32,10.017,t)
  }
 }
 return {
  hoist, tick,restore(raised){age=last=-1;auto=false;levels=[+raised,+raised];down=[...levels]},
  get age(){return age},get auto(){return auto},get levels(){return [...levels]},
  draw(t,p){
   const d=hypot(p.x-X,p.z-Z-156)
   shore(t,levels[0],d<637,d>124)
   ship(t,levels[1],d<741,d>186)
  }
 }
}
