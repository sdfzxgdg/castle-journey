import * as T from '../vendor/three.module.min.js'
import {batch} from '../sculpt.mjs.js'
import {sweep} from '../art/anatomy.mjs.js'
const {sin,cos,PI,hypot,max,min}=Math
// Two local wing morphologies. +Z is the head, the fore and hind pairs
// articulate around their own thorax joints. One instanced draw per part.
export function species(parent,broad){
 const shell=batch(),wing=batch(),n=broad?10:17
 const back=broad?0x653933:0x205755,rim=broad?0xd49456:0x69a694,eye=broad?0xaaba52:0xe79942
 // Source sheet 21. The amber animal has an armoured, shield-like
 // thorax and a short deep abdomen. The blue one is smaller at the
 // shoulder; its segmented abdomen accounts for most of its length.
 const width=broad?.284:.183,branch=broad?0x401d17:0x154847
 shell.ell(0,-.011,-.03,width,.217,.354,back,17,11)
 shell.ell(0,broad?.025:.013,.327,broad?.236:.21,.189,.211,broad?0x844533:0x285058,16,10)
 for(const s of [-1,1]){
  for(let i=0;i<3;i++){
   // Raised ridges over the thoracic segments and a real wing socket.
   const z=.21-.213*i
   sweep(shell,[[0,.212,z+.009],[s*width*.51,.197,z-.034],
    [s*width*.944,.093,z-.067],[s*width*.955,-.048,z-.027],
    [s*width*.576,-.166,z-.064]],[.009,.033,.039,.013,.001],i%2?branch:back,7,9)
   sweep(shell,[[.019*s,.219,z+.011],[s*width*.51,.222,z-.042],
    [s*width*.88,.155,z-.065]],[.004,.006,.001],rim,5,6)
   shell.ell(s*width*.598,-.111,z,.058,.062,.073,branch,8,5)
  }
  for(let k of [0,1])shell.ell(s*.149,.147,.166-k*.243,.069,.052,.047,rim,9,6)
  const X=broad?.175:.147,R=broad?.112:.128
  shell.ell(s*X,.092,.441,R+.019,.156,.134,branch,16,11)
  shell.ell(s*X,.092,.453,R,.146,.134,eye,17,12)
  // Corneal facets follow the bulge, preserving dark edges in profile.
  for(let i=0;i<27;i++){
   const a=2.4*i,d=.952*Math.sqrt((i+.5)/27)
   const y=.092+.145*d*sin(a),x=s*(X+R*d*cos(a)),z=.449+.134*Math.sqrt(1-d*d)
   shell.ell(x,y,z,.012,.013,.006,i%3?eye:broad?0xc3c561:0xd79438,5,3)
  }
  shell.ell(s*(X+.023),.159,.571,.032,.027,.014,0xffedbd,6,4)
  const feeler=t=>[s*(.061+.22*t+.029*sin(t*PI)),.163+t*(broad?.335:.249)+.09*sin(t*PI),.462+.236*t]
  for(let k=0;k<8;k++)shell.beam(feeler(k/8),feeler((k+1)/8),.018-k*.0018,branch,6,.0162-k*.0018)
  shell.ell(...feeler(1),.009,.015,.018,rim,6,4)
  const h=broad?1:.63
  sweep(shell,[[.109*s,-.038,.461],[.089*s,-.115*h,.536],[.052*s,-.188*h,.583],[.006*s,-.219*h,.572]],
   [.041,.054,.025,.003],branch,8,10)
  sweep(shell,[[.161*s,-.043,.439],[.164*s,-.16*h,.513],[.097*s,-.193*h,.559]],
   [.017,.028,.003],rim,6,6)
 }
 sweep(shell,[[0,.177,.448],[0,.134,.514],[0,-.013,.536],[0,-.064,.537]],
  [.019,.028,.034,.001],rim,7,8)
 let last
 const segment=(j,t,ring,col)=>{
  const u=j+t,R=broad?.208*(1-.058*u+.23*sin(u*PI/9)):.082*(1-.049*u),
   z=-.213-u*(broad?.121:.207),q=[]
  for(let i=0;i<14;i++){
   const a=PI*i/7,diam=R*ring*(1-.08*cos(a*3))
   q.push(shell.pt(cos(a)*diam,sin(a)*diam*.91+.014*sin(u*.71)-(broad?.176:.084)*u/9,z,col,.74+.32*sin(a)))
  }
  if(last)shell.band(last,q)
  last=q
 }
 for(let i=0;i<9;i++){
  segment(i,0,.83,back);segment(i,.14,.995,i%3===1?rim:back)
  segment(i,.73,1,back);segment(i,.9,.94,rim)
 }
 segment(9,.21,0,back)
 const len=broad?1.072:1.589
 const w=(u,v)=>[len*u,.0073*sin(v*6.28+7*u),(.004+(broad?.46:.31)*sin(u*PI)**.637)*(v-.494)-.07*u*u]
 for(let i=0;i<18;i++){
  let u=i/18,v=(i+1)/18
  for(let k=0;k<4;k++){
   const f=k/4,g=(k+1)/4
   const c=k===3?(u>.74&&u<.91?rim:broad?0xe99d58:0x53b3c1):(broad?0xffefc4:0xcff3f1)
   wing.quad(w(u,f),w(u,g),w(v,g),w(v,f),c,.87+.13*sin(i*.72+k))
   if((k+i)%2===0)wing.beam(w(u,f),w(v,g),.0019,back,3)
   else wing.beam(w(u,g),w(v,f),.0016,back,3)
  }
  wing.beam(w(u,1),w(v,1),.007,back,4)
  wing.beam(w(u,.58),w(v,.58),.008,rim,4)
  if(i%3===0)wing.beam(w(u,0),w(v,1),.0032,rim,4)
 }
 const plain=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const glass=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.28,metalness:.065,transparent:true,opacity:.61,depthWrite:false})
 glass.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  float sheen47=pow(clamp(1.-abs(dot(normalize(vViewPosition),normal)),0.,1.),2.);
  totalEmissiveRadiance+=diffuseColor.rgb*vec3(.18,.35,.45)*(.72+1.09*sheen47);
  diffuseColor.a+=.29*sheen47;`)}
 const mesh=(b,m,count)=>{
  const inst=new T.InstancedMesh(b.geometry(),m,count);inst.frustumCulled=false;parent.add(inst)
  inst.instanceMatrix.setUsage(T.DynamicDrawUsage);return inst
 }
 const body=mesh(shell,plain,n),wings=mesh(wing,glass,n*4),a=new T.Object3D(),joint=new T.Object3D(),mat=new T.Matrix4()
 const pin=batch(),claws=batch()
 pin.beam([0,0,0],[0,.87,0],1,back,7,.768)
 pin.beam([0,.869,0],[0,1,0],1.09,branch,7,1.26)
 claws.beam([0,0,0],[0,.76,0],.856,branch,6,.467)
 claws.beam([0,.76,0],[0,1,0],.592,rim,6,.188)
 const limbs=mesh(pin,plain,n*12),toes=mesh(claws,plain,n*6)
 const type=broad?'琥珀盾翅':'碧尾細翅'
 body.name=type+'・胸甲';wings.name=type+'・四翼'
 limbs.name=type+'・股脛';toes.name=type+'・跗節'
 const V=(...a)=>new T.Vector3(...a)
 const up=V(0,1,0),hip=V(),ankle=V(),knee=V(),tip=V(),pole=V(),dir=V()
 const bones=[]
 for(const side of [-1,1])for(let k=0;k<3;k++){
  const px=side*width*.598,z=.21-.213*k
  const x=side*((broad?.383:.414)+.092*k),z0=.342-k*.435
  const touch=Object.freeze([x,z0])
  bones.push({side,k,px,z,touch})
 }
 function span(group,index,A,B,r){
  dir.subVectors(B,A)
  joint.position.copy(A)
  joint.scale.set(r,dir.length(),r)
  joint.quaternion.setFromUnitVectors(up,dir.normalize());joint.updateMatrix()
  group.setMatrixAt(index,mat.multiplyMatrices(a.matrix,joint.matrix))
 }
 let count=0
 const sole=broad?.584:.54
 const U=broad?.326:.383,L=broad?.433:.462
 const rayX=broad?.301:.266
 return {body,wings,toes,limbs,sole,type,fly(x,y,z,scale,yaw,bank,t,air=1,surface=null){
   if(count>=n)throw Error('wing instance overflow')
   const landing=1-air
   a.position.set(x,y,z);a.rotation.set(.071*air*sin(t*2.3),yaw,bank*air,'YXZ')
   a.scale.setScalar(scale);a.updateMatrix();body.setMatrixAt(count,a.matrix)
   // Separate fore and aft pivots, stroke delays and planforms. A broad
   // wing catches a thermal; a thin one brakes and hovers in short bursts.
   const glide=broad?max(0,sin(t*1.46))**2:0
   const power=air*(broad?.695-.603*glide:.594+.203*cos(2.21*t))
   for(let j=0;j<4;j++){
    const side=j%2?-1:1,fore=j<2
    joint.position.set(side*.149,.147,fore?.166:-.077)
    const sweep=fore?-.096*air+(broad?.66:.47)*landing:.325+.431*landing
    const pitch=(broad?.861:.632)*landing+.167*air*cos(17*t)
    const lift=(fore?broad?.423:.304:-.176)*landing+.113*air+.128*glide
     +power*sin((broad?19.4:33.6)*t+(fore?0:.727))*(fore?1:.834)
    // Rest the wings in pairs with different incidence angles. Flipping
    // X and Y together keeps a positive determinant for both instances.
    joint.rotation.set(-pitch,side*sweep,side*lift,'YZX')
    joint.scale.set(side*(fore?1:broad?.735:.84),side,fore?1:.974)
    joint.updateMatrix();wings.setMatrixAt(count*4+j,mat.multiplyMatrices(a.matrix,joint.matrix))
   }
   // The thorax lands on six articulated, fixed-length chains, followed
   // by a short tarsus. The abdomen remains suspended above the ground.
   for(let j=0;j<6;j++){
    const {side,k,px,z:hipZ,touch}=bones[j],index=count*6+j
    const [tx,tz]=touch,dx=tx*scale,dz=tz*scale
    let y0=-sole
    if(surface&&landing>.001)y0+=(surface(x+dx*cos(yaw)+dz*sin(yaw),z+dz*cos(yaw)-dx*sin(yaw))-surface(x,z))/scale
    const twitch=.031*air*sin(t*7.826+side*.546+k*1.287)
    hip.set(px,-.111,hipZ)
    tip.set(tx*landing+side*(rayX+.029*k)*air,(y0+.003)*landing+(-.315-.041*k+twitch)*air,
     tz*landing+(-.041-.379*k)*air)
    ankle.set(tip.x-side*.044,tip.y+.124,tip.z-.044*landing+.123*air)
    const d=dir.subVectors(ankle,hip).length()
    dir.multiplyScalar(1/d)
    const reach=(U*U-L*L+d*d)/(2*d)
    pole.set(side,.76,.23-.205*k).projectOnPlane(dir).normalize()
    knee.copy(hip).addScaledVector(dir,reach).addScaledVector(pole,Math.sqrt(max(0,U*U-reach*reach)))
    span(limbs,2*index,hip,knee,broad?.032:.021)
    span(limbs,2*index+1,knee,ankle,broad?.019:.013)
    span(toes,index,ankle,tip,broad?.014:.011)
   }
   count++
  },finish(){
   for(const [m,num] of [[body,count],[wings,count*4],[limbs,count*12],[toes,count*6]]){
    m.count=num;m.visible=num>0
    if(num){
     const a=m.instanceMatrix
     a.clearUpdateRanges();a.addUpdateRange(0,16*num);a.needsUpdate=true
    }
   }
   count=0
  }}
}
