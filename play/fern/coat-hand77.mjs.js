// All digit lengths in this rig stay in the same metric space, even in
// the shoulder turn, the instant of contact and the shutter return.
import {seal77} from './hem-grasp77.mjs.js'
import {palm77} from './palm77.mjs.js'
import {makeFinger77,fingers77} from './finger77.mjs.js'
import {Motions} from './poses.mjs.js'
const {min,max,cos,sin}=Math
const sx=.461,sy=.399,sz=.438
const mix=(a,b,k)=>a+(b-a)*k
const names=['Index','Middle','Ring','Little','Thumb']
const stations=[[0,.19],[0,.49],[0,.79],[0,1],[1,.287],[1,.63],[1,1],[2,.35],[2,.726],[2,.937],[2,1.23],[2,1.47],[2,1.625]]
const thickness=[1.21,1.148,1.118,1.152,1.031,1.012,1.032,.96,.95,.926,.832,.568,0]
// The four fingers wrap at different distances along the tapered handle.
// Preserve the metacarpal anchors, phalange lengths and opposing thumb.
const forkCurl=[[.08,1.62,2.51],[.08,1.69,2.68],[.08,1.61,2.56],[.08,1.29,2.1]]
export function coatPalm77(T,palm,s,skin){
 const hand=s>0?'L':'R'
 const layer=palm77.create(T,skin,hand+' Palm')
 const {paths,mesh}=layer
 palm.add(mesh)
 const inverse=new T.Matrix4(),arm=new T.Vector3(),lastArm=new T.Vector3()
 const digits=names.map((label,i)=>{
  const d=makeFinger77(i,s),mark=new T.Object3D()
  mark.name=hand+' '+label
  palm.add(mark)
  d.mark=mark
  return d
 })
 // Keep the original anchor names for interaction, but report the actual
 // end of the continuous skin. The marker adds no geometry or draw calls.
 mesh.userData.fingers77=digits.map(f=>f.joints)
 mesh.userData.ends77=layer.fields.map(f=>f.peak)
 let lastGrip=-1,lastClick=-1
 return function fit(cue,rig,gray){
  const wave=s<0?cue.hello77||0:0
  const hold=cue.camera77||0,press=s<0?cue.press77||0:0,run=cue.run||0
  const tray=cue.tray77?1:0,grab=cue.grab||0
  const opening=grab?grab*(1-seal77(cue.end-s*.078)):0
  const reach=s<0?cue.reach||0:0
  arm.setFromMatrixPosition(rig.keyed['Elbow'+hand]).applyMatrix4(inverse.copy(palm.matrix).invert()).normalize()
  mesh.material=gray||skin
  if(hold===1&&lastGrip===hold&&lastClick===press&&arm.distanceToSquared(lastArm)<1e-12)return
  lastArm.copy(arm);lastClick=press;lastGrip=hold
  layer.arm.set(-arm.z,arm.y,-arm.x)
  for(let i=0;i<5;i++){
   const d=digits[i],path=paths[i],thumb=i===4
   const breath=.021*sin(.5*cue.phase+i+s)
   const ease=(1-.82*reach)*(.432+.28*run+.041*i+breath)
   if(!thumb){
    const curl=mix(mix(ease,.147,tray),.521,grab)*(1-.94*wave)
    const fan=(i-1.35)*(.041+.117*reach-.034*ease)*(1-.8*max(tray,grab))
    for(let k=0;k<3;k++){
     const a=[.235,1.16,1.815][k]*curl-grab*[.084,.097,.137][k]-opening*[.273,.61,.795][k]
     d.axis[k].set(sin(fan)*cos(a),-cos(fan)*cos(a),sin(a))
    }
   }else{
    for(let k=0;k<3;k++){
     const lap=max(grab,.7*tray,ease*.48)
     const X=mix([-.69,-.471,-.139][k]-.245*wave,[-.569,-.058,.382][k],lap)
     const Z=mix([.713,.534,.224][k]-.127*wave,[.944,.672,.072][k]+opening*.55,lap)
     d.axis[k].set(X,-[.385,.79,.977][k]+.185*wave,Z)
    }
   }
   // Seat contacts use this same set of phalanges and skin. Wrap the
   // four pads around the shaft and oppose the thumb. Relax against linen.
   if(cue.yoke89){
    for(let k=0;k<3;k++){
     if(thumb)d.axis[k].set([-.64,-.19,.45][k],[-.68,-.85,-.74][k],[1.21,.99,.33][k])
     else{
      const a=[-.02,.92,1.97][k]+.035*i
      d.axis[k].set(.012*(i-1.42),-cos(a),sin(a))
     }
    }
   }else if(s<0&&cue.seat89){
    const fork=cue.seat89.kind==='fork'||cue.seat89.kind==='fire',u=cue.seat89.pressure
    for(let k=0;k<3;k++){
     if(thumb){
      if(fork)d.axis[k].set([-.37,.22,.7][k],[-.91,-.9,-.69][k],[1.27,.92,.11][k])
      else d.axis[k].set([-.92,-.68,-.47][k],[-.54,-.84,-.88][k],[.38,.29,.14][k])
     }else{
      const a=cue.seat89.kind==='fork'?forkCurl[i][k]:fork?[-.23,.93,2.47][k]+i*.034:cue.seat89.kind==='scope'?[.21,.52,.83][k]:[.089,.193,.275][k]*(1.34-.55*u)+i*.026
      d.axis[k].set((i-1.4)*(fork?.005:.069),-cos(a),sin(a))
     }
    }
   }
   d.shape(hold,press)
   const joints=d.joints,R=fingers77[i][6]
   for(let m=0;m<13;m++){
    const r=path[m],[j,u]=stations[m]
    const t=j===2&&u>1?1+(u-1)*R/fingers77[i][5]*1.246:u
    r.lerpVectors(joints[j],joints[j+1],t)
    // Blend adjacent bones over the joint, leaving the distal pad intact.
    if(u===1)r.multiplyScalar(.894).addScaledVector(joints[j],.045).addScaledVector(joints[j+2],.061)
    r.x/=sx;r.y/=sy;r.z/=sz
    r.w=R*thickness[m]/sx;r.d=r.w*1.058
   }
  }
  layer.surface(1,1)
  layer.present(-sz*.001,sy*.001,-sx*.001,true)
  if(s<0&&cue.seat89?.grip){
   const grip=cue.seat89.grip,x=grip.x/Motions.size,y=grip.y/Motions.size,out=layer.out
   for(let j=0;j<out.length;j+=3){
    const u=out[j]-x,v=out[j+1]-y,d2=u*u+v*v,r=grip.r/Motions.size+grip.taper*out[j+2]
    if(d2>=r*r||d2===0)continue
    const scale=r/Math.sqrt(d2)
    out[j]=x+u*scale;out[j+1]=y+v*scale
   }
   mesh.geometry.computeVertexNormals()
  }
  if(cue.yoke89){
   // Rim of the leather grip in palm bind coordinates. Compress only
   // the soft pads at contact; phalange lengths and normals stay intact.
   const out=layer.out,x=-.017/.84,y=-.036/.84,r=.01235/.84
   for(let j=0;j<out.length;j+=3){
    const u=out[j]-x,v=out[j+1]-y,d2=u*u+v*v
    if(d2>=r*r||d2===0)continue
    const scale=r/Math.sqrt(d2)
    out[j]=x+u*scale;out[j+1]=y+v*scale
   }
   mesh.geometry.computeVertexNormals()
  }
  for(let i=0;i<5;i++)digits[i].mark.position.fromArray(layer.out,3*layer.fields[i].peak)
 }
}
