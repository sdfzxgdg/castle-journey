import * as T from '../vendor/three.module.min.js'
import {random} from '../sculpt.mjs.js'
import {species} from './winged.mjs.js'
import {soft} from '../art/anatomy.mjs.js'
import {height} from '../atlas.mjs.js'
import {elapsed} from '../outings.mjs.js'
const {sin,cos,PI,hypot,min,max,atan2}=Math
const bundles=new WeakMap(),probeTip=new T.Vector3()
function sampleHand(avatar){
 let b=bundles.get(avatar)
 if(!b){
  const i=avatar.rig.limbs.findIndex(l=>l.s<0),far=avatar.rig.limbs[i].hand
  let near=far,low=0,joint=0
  avatar.fore.children[i].traverse(q=>{if(q.isMesh&&q.geometry===far.geometry)near=q})
  // Read an actual fingertip, not the wrist pivot. Grip morphs preserve
  // topology, and the first-person sleeve shares this glove mesh.
  const p=far.geometry.attributes.position
  for(let j=0;j<p.count;j++)if(p.getY(j)<low&&absTip(p.getZ(j))){
   low=p.getY(j);joint=j
  }
  b={near,far,joint};bundles.set(avatar,b)
 }
 const mesh=avatar.fore.visible?b.near:b.far
 mesh.getVertexPosition(b.joint,probeTip)
 mesh.localToWorld(probeTip)
 echo.hand.copy(probeTip)
}
const absTip=z=>Math.abs(z-.011)<.014
export const nearSentinel=p=>Math.hypot(p.x-3950,p.z-1161)<4&&Math.abs(p.y-height(3950,1161))<3
export const echo={start:-100,active:false,intensity:0,hand:new T.Vector3(),sampleHand,
 sleevePitch(pitch,t,gesture){
  // Keep the V camera free. Raise only the reaching forearm while the
  // sensory fan opens, so the meeting point stays above the HUD.
  if(gesture!=='reach'||t<this.start||t-this.start>5.63)return pitch
  const a=min(1,this.intensity*2.16)
  return pitch-.487*a*a*(3-2*a)
 },
 begin(t){
  // Preserve the first reach until retraction. A second tap must not
  // reset the filaments (or the player's hand) midway through a visit.
  if(!Number.isFinite(t)||t-this.start<5.63)return false
  this.start=t
  return true
 }
}
export function fliers(scene){
 const group=new T.Group(),r=random(555);scene.add(group)
 let amber,blue,last=-1,near=0
 const alert=new Float32Array(6)
 const seeds=Array.from({length:17},(_,i)=>[4210+r()*474,r()*6.28,i%3?8+r()*10:30+r()*37])
 return (dt,t,p)=>{
  const village=hypot(p.x-5511,p.z-1527),well=hypot(p.x-4144,p.z-1144)
  group.visible=village<205||well<243||p.x>4120&&p.x<4910&&p.z<1850&&p.y<540
  if(!group.visible){near=0;alert.fill(0);last=-1;return}
  if(!amber){amber=species(group,true);blue=species(group,false)}
  if(t-last<1/40&&t>=last)return
  const delta=last<0?.08:min(.093,max(0,t-last))
  near+=((village<8||well<8?1:0)-near)*min(1,delta*2);last=t
  if(village<205||well<243){
   const wind=village<205,x=wind?5511:4144,z=wind?1527:1144,h=height(x,z)
   const a=elapsed(wind?8:23,t),depart=max(0,min(1,a*.17,(17-a)*.16))
   for(let j=0;j<(wind?3:6);j++){
    const broad=j<(wind?1:2),agent=broad?amber:blue
    const tempo=broad?.59:.838+.238*sin(t*1.13+j)
    const u=t*(broad?.522+.06*j:.87+.087*j)+j*1.719+.339*sin(t*1.62+j)
    const R=2+j*.79+near*(1.5+.55*cos(u))+.487*sin(u*2+j)
    const s=wind?(j===0?.59:.399):(j<2?.91:.59)
    const perchX=x+(j===0?2.31:wind?-3.47:-5.13),perchZ=z+(j===0?-5.25:wind?-3.866:-5.70)
    const range=hypot(perchX-p.x,perchZ-p.z,height(perchX,perchZ)-p.y)
    const startle=soft(2.76,1.13,range)
    alert[j]+=(startle-alert[j])*min(1,delta*(startle>alert[j]?5.83:1.41))
    const wait=j===0||j===(wind?2:3)?soft(.121,.668,sin(t*.471+j*1.582)):0
    const land=wait*(1-alert[j])*(1-depart)
    const X=(x+R*cos(u)-depart*(13+j*2)+1)*(1-land)+land*perchX
    const Z=(z-7+R*.64*sin(u)-depart*10)*(1-land)+land*perchZ
    const base=height(X,Z)
    const Y=(max(h,base)+2.23+j*.52+.38*sin(u*2.3)+near*.62+depart*(5+j))*(1-land)+(base+agent.sole*s)*land
    const travel=atan2(-sin(u),.64*cos(u)),turn=atan2(sin(.38-travel),cos(.38-travel))
    const heading=travel+turn*land
    agent.fly(X,Y,Z,s,heading,(.26+.059*tempo)*cos(u),t+j,1-land,height)
   }
  }
  if(p.x>4080&&p.x<4880&&p.y<510)seeds.forEach(([x,a,b],i)=>{
   // The marked fungus lane stays clear of the shaft to the west. Heavy
   // amber wings ride the updraft above the low, darting blue patrol.
   const fast=i%3!==0,q=t*(fast?.78:.34)+a,phase=q+(fast?.429*sin(1.98*q):.146*sin(q))
   const span=fast?14.2:29.4,rise=fast?5.58:13.37
   const X=x+span*sin(phase),Z=1180+(X-4210)*.29+rise*cos(phase)
   if(hypot(X-p.x,Z-p.z)>310)return
   const yaw=atan2(span*cos(phase),span*.29*cos(phase)-rise*sin(phase))
   const agent=fast?blue:amber, scale=(fast?1.04:1.68)+.24*sin(a)
   agent.fly(X,height(X,Z)+b+2.36*sin(phase*2),Z,scale,yaw,.32*sin(phase),t+a)
  })
  blue.finish();amber.finish()
 }
}

// A hand signal at the white sand opens the existing adult's sensory fan.
export function filaments(scene){
 const count=23,steps=19,sides=5,g=new T.BufferGeometry(),index=[],colors=[]
 const P=new T.BufferAttribute(new Float32Array(count*(steps+1)*sides*3),3).setUsage(T.DynamicDrawUsage)
 for(let j=0;j<count;j++)for(let k=0;k<=steps;k++)for(let i=0;i<sides;i++){
  const a=((steps+1)*j+k)*sides+i,b=a-i+(i+1)%sides
  if(k<steps)index.push(a,b,a+sides,b,b+sides,a+sides)
  const l=.654+.194*cos(i*2*PI/sides),u=k/steps
  colors.push(.481+.48*u,l*(.282+.51*u),.025+.129*u*u)
 }
 g.setAttribute('position',P);g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(index)
 const mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 const tips=new T.InstancedMesh(new T.SphereGeometry(1,7,5),new T.MeshBasicMaterial({color:0xfff6bd}),count)
 mesh.frustumCulled=tips.frustumCulled=false;mesh.visible=tips.visible=false;scene.add(mesh,tips)
 mesh.name='白沙井・伸展觸鬚';tips.name='白沙井・觸鬚末端'
 const M=new T.Matrix4(),target=new T.Vector3(),root=new T.Vector3(),axis=new T.Vector3()
 let previous=-1,stamp=-1,withdrew=false
 return (t,p,visible,head)=>{
  const age=t-echo.start,dt=min(.1,max(0,t-previous));previous=t
  if(stamp!==echo.start){
   stamp=echo.start;withdrew=false;echo.intensity=0;target.copy(echo.hand)
  }
  const d=hypot(p.x-3950,p.z-1161)
  // A departing guest leaves the contact in place for the brief
  // withdrawal. Neither the player nor a second E drags out a strand.
  if(d>4.93||Math.abs(p.y-height(3950,1161))>=3||!visible||age>4.5)withdrew=true
  const reach=!withdrew&&age>=0&&age<4.5&&hypot(echo.hand.x-p.x,echo.hand.z-p.z)<1.42
  echo.intensity=visible?max(0,min(1,echo.intensity+(reach?.86:-1.205)*dt)):0
  tips.visible=mesh.visible=echo.active=echo.intensity>.005
  if(!mesh.visible)return
  if(reach){
   if(target.distanceToSquared(echo.hand)<.0036)target.copy(echo.hand)
   else target.lerp(echo.hand,1-Math.exp(-dt*24))
  }
  // The sensory fan is attached to the same skull at both ends of
  // the approach step. Lead filament touches the lifted fingertip.
  head.updateWorldMatrix(true,false)
  axis.set(0,0,1).transformDirection(head.matrixWorld)
  let h=0
  for(let j=0;j<count;j++){
   const side=(j-11)/11,s=Math.abs(side),theta=5.08*side+.68*t+.163*sin(t+j)
   const a=min(1,max(0,(echo.intensity-.185*s)/(1-.185*s))),amount=a*a*(3-2*a)
   root.set(.604*side,.751+.117*cos(j*1.4),4.081-.04*side*side).applyMatrix4(head.matrixWorld)
   const D=max(.1,hypot(root.x-target.x,root.z-target.z)),dx=(root.x-target.x)/D,dz=(root.z-target.z)/D
   // Preserve the handedness of the mouth at the visitor. Outer
   // hairs feel the air at a distance, leaving the lead one clear.
   const radius=amount*(j===11?.019:.006+.003*sin(3.56*t+j))
   const pad=radius+s*(.703+s*1.62+.143*cos(j*.87+t*.75))
   const x3=target.x+dx*pad-dz*.863*side
   const y3=target.y+s*(.271+.251*sin(theta))
   const z3=target.z+dz*pad+dx*.863*side
   // Ease from the skull normal into the hand direction at the root.
   // A pure outward tangent folds in projection when seen end-on.
   const aim=min(1.98,D*.279)
   const x1=root.x+(axis.x*.48-dx*.52)*aim-dz*.77*side
   const y1=root.y+.611+.177*sin(.93*t+j*.351)
   const z1=root.z+(axis.z*.48-dz*.52)*aim+dx*.77*side
   const bend=.672*side+.009*cos(.81*t+.45*j)
   const x2=x3+dx*D*.281-dz*bend
   const y2=y3+.234+.482*s+.171*sin(.61*t+.43*j)
   const z2=z3+dz*D*.281+dx*bend
   let x,y,z
   for(let k=0;k<=steps;k++){
    const u=k/steps*amount,v=1-u,A=v*v*v,B=3*v*v*u,C=3*v*u*u,F=u*u*u
    const arc=u*v*4
    x=A*root.x+B*x1+C*x2+F*x3+arc*dz*.0113*sin(u*6+t+j*.37)
    y=A*root.y+B*y1+C*y2+F*y3+arc*.0164*sin(j*.981+t*.771-u*6.9)
    z=A*root.z+B*z1+C*z2+F*z3-arc*dx*.0113*sin(u*6+t+j*.37)
    const size=amount*(.021-.016*u+(j===11?.003:0))
    for(let i=0;i<sides;i++){
     const f=2*PI*i/sides,q=size*cos(f)
     P.setXYZ(h++,x+dz*q,y+size*sin(f),z-dx*q)
    }
   }
   tips.setMatrixAt(j,M.makeScale(radius,radius,radius).setPosition(x,y,z))
  }
  P.needsUpdate=tips.instanceMatrix.needsUpdate=true
 }
}
