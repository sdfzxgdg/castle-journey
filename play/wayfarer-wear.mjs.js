// The traveller keeps the same belt, hips, shoulder knot and four scarf
// controls across all poses. Sleeves, hands and their morphs are separate.
import {batch} from './sculpt.mjs.js'
const {sin,cos,PI,min,max,abs,hypot,atan2,pow,sign}=Math,tau=PI*2
const cap=x=>min(1,max(0,x))
const ease=x=>{const t=cap(x);return t*t*(3-2*t)}
const power=(v,q)=>sign(v)*pow(abs(v),q)
const cols=48
const hem=[0,.054,.12,.19,.29,.37,.44,.55,.67,.73,.837,.891,.928,.95,.982,1]
const band=[-.998,-.894,-.744,-.504,-.278,-.052,.182,.396,.624,.821,.929,.997]
const silk=28,around=band.length*2
const hemCount=hem.length*cols
const closing='旅人・衣襬與風巾'
export function clothes52(T,body,parts){
 const scarf=[]
 for(let j=0;j<4;j++){
  const bone=new T.Group()
  bone.position.set(j?0:-.172,j?-.104:.447,j?0:-.127)
  bone.name='silk'+j
  bone.rotation.set(j?-.078:.578,0,j?.119:-.67)
  ;(j?scarf[j-1]:body).add(bone)
  parts[bone.name]=bone;scarf.push(bone)
 }
 const b=batch()
 let prev
 // Brass double hem and lap seams. An edge turns under the main fabric
 // and follows each independent thigh when a knee comes up a stair.
 for(const [i,t] of hem.entries()){
  const row=[]
  for(let j=0;j<cols;j++){
   const side=j>cols/2?cols-j:j
   const seam=side===0||side===13
   const tone=i===13?0x83a793:i===11?0x105257:i===15?0x103b43:seam?0x18565b:0x196165
   const f=.861+.048*cos(j*1.289)+.074*sin(6.1*t+j*1.22)
   row.push(b.pt(0,0,0,tone,f))
  }
  if(prev)b.band(prev,row)
  prev=row
 }
 prev=null
 for(let i=0;i<=silk;i++){
  const row=[]
  for(let j=0;j<around;j++){
   const side=j<band.length?j:around-j-1
   const h=band[side]
   const col=i===silk-3||i===silk-4?0xe99d49:i===silk-2||i===silk?0xa33219:
    side===0||side===band.length-1?0xb44424:side===1?0xe87539:0xe65829
   row.push(b.pt(0,0,0,col,.909+.093*sin(h*5.86+.194*i)+.034*cos(.302*i)))
  }
  if(prev)b.band(prev,row)
  prev=row
 }
 const tip=prev
 for(let k=0;k<band.length-1;k++){
  const a=tip[k],c=tip[around-1-k];b.idx.push(a,a+1,c,c,a+1,c-1)
 }
 const mesh=b.attach(body,body.material,closing,true)
 mesh.receiveShadow=body.receiveShadow
 mesh.geometry.boundingSphere.set(new T.Vector3(0,.131,-.15),.857)
 parts.cloth=mesh
 return scarf
}
// Independent geometry for the seated copy on the post broom. Its
// animation must not write to the walking traveller's buffers.
export function fit52(T,body,scarf,limbs,copy=false){
 const mesh=body.getObjectByName(closing)
 if(!mesh)return ()=>{}
 if(copy)mesh.geometry=mesh.geometry.clone()
 const g=mesh.geometry,p=g.attributes.position,n=g.attributes.normal
 p.setUsage(T.DynamicDrawUsage);n.setUsage(T.DynamicDrawUsage)
 const columns=[]
 for(let j=0;j<cols;j++){
  const a=tau*j/cols,s=sin(a),c=cos(a)
  columns.push({a,c,x:power(s,.847),z:power(c,.892),front:ease((c+.11)/.51),back:ease((.086-c)/.51),side:ease((s+.27)/.54)})
 }
 const v=()=>new T.Vector3(),q=()=>new T.Quaternion()
 const joints=Array.from({length:5},v),tilts=Array.from({length:5},q)
 const turn=q(),spot=v(),axis=v(),path=v(),down=v().set(0,-1,0)
 const legs=limbs.map(({hip})=>({hip,base:v(),dir:v(),up:v(),right:v(),bend:0}))
 const toLocal=q(),stretch=v(),push=v(),sideways=v(),frontward=v()
 const smoothBand=new Float32Array(cols*3)
 const cubic=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))
 function cape(){
  // Cubic spine through the knot and joint positions with an interpolated
  // torsion frame. One folded, hemmed strip continues across every joint.
  for(let j=0;j<5;j++){
   const local=j?stretch.set(0,-.104,0):scarf[0].position
   if(j===0){joints[j].copy(local);tilts[j].copy(scarf[j].quaternion);continue}
   joints[j].copy(local).applyQuaternion(tilts[j-1]).add(joints[j-1])
   tilts[j].copy(tilts[j-1])
   if(j<4)tilts[j].multiply(scarf[j].quaternion)
  }
  for(let i=0;i<=silk;i++){
   const j=min(3,(i/7)|0),t=i/7-j,v=i/silk
   const a=joints[max(0,j-1)],b=joints[j],c=joints[j+1],d=joints[min(4,j+2)]
   path.set(cubic(a.x,b.x,c.x,d.x,t),cubic(a.y,b.y,c.y,d.y,t),cubic(a.z,b.z,c.z,d.z,t))
   turn.copy(tilts[max(0,j-1)]).slerp(tilts[j],.5+t*.5)
   if(j<3)turn.slerp(tilts[j+1],.48*t)
   const w=.033+.021*ease(v*4)+.004*sin(6.98*v)
   for(let k=0;k<around;k++){
    const front=k<band.length,u=band[front?k:around-k-1]
    const fold=.0068*sin(5.826*u+3.14*v)+.003*cos(9.7*u-4*v)
    const notch=ease(6*(v-.829))*(.016*(1-abs(u))+.009*u)
    spot.set(u*w,notch,fold+(front?.0037:-.0037))
    spot.applyQuaternion(turn).add(path)
    p.setXYZ(hemCount+i*around+k,spot.x,spot.y,spot.z)
   }
  }
 }
 function tunic(){
  toLocal.copy(body.quaternion).invert()
  for(const l of legs){
   l.base.copy(l.hip.position).sub(body.position).applyQuaternion(toLocal)
   l.dir.copy(down).applyQuaternion(l.hip.quaternion).applyQuaternion(toLocal)
   l.up.set(0,0,1).applyQuaternion(l.hip.quaternion).applyQuaternion(toLocal)
   l.right.set(1,0,0).applyQuaternion(l.hip.quaternion).applyQuaternion(toLocal)
   l.bend=atan2(l.dir.z,-l.dir.y)
  }
  let offset=0
  for(const {a,c,x,z,front,back,side} of columns){
   const left=legs[0].bend,right=legs[1].bend
   const center=1-ease(abs(x)*2.06)
   const rise=(max(0,left)*(1-side)+max(0,right)*side)*(1-center)+max(0,left,right)*center
   const retreat=max(0,-left)*(1-side)+max(0,-right)*side
   const flex=ease((rise-.053)/1.51)*front+ease((retreat-.106)/1.33)*back
   const angle=min(1.14,(rise*front+retreat*back)*.767)
   const bottom=-.126-.018*(1-c)+.008*cos(a*4.14)-.004*sin(2*a)
   const lift=.139*flex+.05*min(1,angle)*max(front,back)
   const high=.093
   for(let i=0;i<hem.length;i++){
    const t=hem[i],f=ease(t),roll=t*t*(2-t)
    const crease=.0063*t*(sin(7*a+t*1.083)+.51*sin(11*a-t*2.13))
    const y=high+(bottom-high)*t+lift*roll
    const width=.158+.053*ease(t*1.17)+.01*flex*t+crease
    const depth=.119+.05*f+.044*flex*f+(.027*angle+.01*flex)*t+crease
    spot.set(x*width,y,z*depth)
    if(i===hem.length-1){spot.x*=.989;spot.z*=.981}
    // Resolve against the full swept thigh in local jacket space.
    // This affects clothing only. It never pulls the foot solver.
    for(const l of legs){
     axis.copy(spot).sub(l.base)
     const a0=axis.dot(l.dir),d=max(-.006,min(.38,a0))
     axis.addScaledVector(l.dir,-d)
     const r=(.116+.014*ease((d-.03)*11))-.012*ease((d-.181)*6),l2=axis.lengthSq()
     const f=axis.dot(l.up),sx=axis.dot(l.right)
     if(l2>r*r&&(a0<0||a0>.36||f*sign(c)>0||abs(sx)>r||abs(x)>.72))continue
     const near=cap((abs(x)-.52)*2.87)
     sideways.copy(l.right).multiplyScalar(sign(x)*near)
     frontward.copy(l.up).multiplyScalar(sign(c)*(1-near))
     push.copy(sideways).add(frontward).normalize()
     const along=push.dot(axis)
     spot.addScaledVector(push,Math.sqrt(max(0,along*along+r*r-l2))-along)
    }
    p.setXYZ(i*cols+offset,spot.x,spot.y,spot.z)
   }
   offset++
  }
  // Unload a high knee into the surrounding fabric. Relax just the
  // horizontal weft. A row stays one continuous fold across both thighs.
  const relax=.304*ease((max(legs[0].bend,legs[1].bend)-.474)/.418)
  if(relax>0){
   const a=p.array,N=cols*3
   for(let k=0;k<6;k++)for(let y=0;y<hem.length;y++){
    const base=y*N
    for(let i=0;i<N;i++){
     const l=i>=3?i-3:N-3+i,r=i<N-3?i+3:i+3-N
     smoothBand[i]=a[base+i]+relax*(a[base+l]+a[base+r]-2*a[base+i])
    }
    a.set(smoothBand,base)
   }
   for(let i=0;i<hemCount;i++){
    spot.fromBufferAttribute(p,i)
    for(const l of legs){
     axis.copy(spot).sub(l.base)
     const d=max(0,min(.392,axis.dot(l.dir)))
     axis.addScaledVector(l.dir,-d)
     const h=axis.lengthSq()
     if(h>.0151)continue
     const len=Math.sqrt(h),r=.104+.019*ease(d*12)-.018*ease((d-.163)*6.82)
     if(len<r)spot.addScaledVector(axis,(r-len)/max(.001,len))
    }
    p.setXYZ(i,spot.x,spot.y,spot.z)
   }
  }
 }
 return function fit(){
  tunic();cape()
  p.needsUpdate=true;g.computeVertexNormals()
 }
}
