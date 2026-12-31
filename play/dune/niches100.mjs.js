// Local fruiting colonies and a pair of original insects. Flight is in
// metres around the actual fertile centre of the cup, never a terrain offset
// masquerading as a perched foot. The old patrols and story actors are separate.
import * as T from '../vendor/three.module.min.js'
import {batch,random,tau} from '../sculpt.mjs.js'
import {height,landscapeCollision} from '../atlas.mjs.js'
import {cup100} from './fruiting100.mjs.js'
import {step,spring,inside} from './basin.mjs.js'
const {sin,cos,hypot,min,max,atan2,exp}=Math

// Leave the boarding ladder, drinking place and hand-contact lanes bare.
// From the dry margin to the water, descendants of the high cups lose
// their brown scales, bleach, and grow in the sheltered lee of old roots.
export const banks100=[
 [3916.8,1189.6,.49,1],[3925.5,1191.7,.72,1],[3936,1212.3,1.19,-1],
 [3951,1197.9,.92,1],[3968,1196.5,1.1,1],[4008,1191,1.49,1],
 [4032,1158,1.6,-1],[4058,1191,1.26,1],[4090,1190,.98,1],
 [4124,1192,.87,1],[4179,1169,1.27,1],[4207,1123,1.7,-1],[4284,1222,1.84,1],
 [4351,1190,1.73,-1],[4441,1270,2.02,1],[4536,1249,1.9,-1],[4637,1333,1.7,1]
]
function colony(b,site,index){
 const [x,z,H,dir]=site,r=random(7031+index),a=dir*1.45
 const stage=x>4160?0:x>3990?1:2
 const mature=cup100(b,x,z,H,a,stage,true)
 for(let j=0;j<9;j++){
  const u=(j%2?-1:1)*H*(1.04+j*.54),X=x+u,Z=z+H*(r()-.54)*2.47
  const h=H*(.182+.547*r())*(1-j*.029),Y=height(X,Z)
  if(Y<spring+.021||landscapeCollision(X,Y+.06,Z,h*.42,h))continue
  if((inside(X,Z)&&Math.abs(Z-1176)<13)||(X>3918&&X<3924&&Z<1200))continue
  cup100(b,X,Z,h,r()*tau,stage)
 }
 // Splayed basal frills grow out of a single buried collar.
 for(let j=0;j<11;j++){
  const A=j*2.4+x,L=(.47+r()*.44)*H,c=cos(A),s=sin(A)
  let prev
  for(const [t,width,rise] of [[0,.12,-.061],[.37,.167,.12],[.62,.142,.32],[.87,.108,.287],[1,.003,.226]]){
   const row=[-1,0,1].map(k=>{
    const X=x+L*(c*t-k*width*s),Z=z+L*(s*t+k*width*c)
    return b.pt(X,height(X,Z)+L*(rise+(k?0:.33*width)),Z,k?0x397267:0x86b796,.74+.34*t)
   })
   if(prev)b.band(row,prev,false)
   prev=row
  }
 }
 return {x:mature[0],y:mature[1],z:mature[2],dir,index,phase:index*2.41,size:min(1.64,.51+.65*H),alert:0}
}

function anatomy(parent,capacity){
 const bronze=batch(),jade=batch(),foil=batch()
 // Golden crop, paired compound eyes, hairy antennae and a curved feeding tube.
 bronze.ell(0,0,-.079,.087,.092,.141,0x61362a,11,6)
 bronze.ell(0,.013,.046,.092,.086,.095,0xc68436,10,6)
 bronze.ell(0,.022,.14,.067,.058,.059,0x442d36,9,5)
 for(let j=0;j<3;j++)bronze.ell(0,.042-j*.011,-.049-j*.052,.079-j*.009,.051,.017,0xf1c45e,8,4)
 bronze.beam([0,-.01,.166],[0,-.082,.213],.013,0x562d36,5,.009)
 bronze.beam([0,-.082,.213],[0,-.283,.206],.009,0xb7743c,5,.004)
 // The long-bodied hunter circles above the cups. Its shell breaks into
 // overlapping plates and a forked rudder, with forelegs tucked for a dive.
 jade.ell(0,.02,.023,.101,.097,.185,0x19485b,12,6)
 jade.ell(0,.04,.188,.114,.07,.085,0x276f74,10,6)
 for(let k=0;k<6;k++)jade.ell(0,-.018+k*k*.003,-.115-.081*k,.061-.005*k,.059-k*.004,.072,k%2?0x32766f:0x26626b,8,4)
 for(const s of [-1,1]){
  bronze.ell(s*.049,.029,.158,.032,.041,.033,0x153548,9,5)
  bronze.ell(s*.063,.052,.173,.011,.011,.01,0xdcfdeb,6,3)
  bronze.beam([s*.027,.069,.138],[s*.095,.139,.217],.007,0x6f4636,4,.004)
  bronze.ell(s*.095,.139,.217,.012,.013,.021,0xffcc7d,6,3)
  jade.ell(s*.096,.061,.202,.049,.051,.059,0xc86a24,9,6)
  jade.ell(s*.121,.087,.228,.014,.017,.013,0xffde81,6,4)
  jade.beam([s*.028,.052,-.48],[s*.09,.108,-.627],.029,0x6eb7a7,5,.005)
  for(let j=0;j<3;j++){
   const Z=.09-j*.064,hip=[s*.052,-.019,Z],elbow=[s*.121,-.061,Z+.02]
   for(const b of [bronze,jade]){
    b.beam(hip,elbow,.012,0x5a4336,4,.009)
    b.beam(elbow,[s*.119,-.122,Z-.04],.009,0x372835,4,.004)
   }
  }
 }
 // A split, vein-supported wing. Two lobes per side leave a notch at
 // the trailing edge. Both faces have colour, without a glass draw pass.
 for(const fore of [true,false]){
  const span=fore?.417:.31,root=fore?.044:-.035
  let prev
  for(let j=0;j<=7;j++){
   const t=j/7,w=.009+(fore?.084:.08)*sin(t*3.14159)**.72
   const row=[-1,-.69,0,.82,1].map((k,i)=>foil.pt(t*span,.027*sin(3.14*t)+(k===0?.016:0),
    root+w*k+t*(fore?.013:-.126),i===4||i===0?0x31545a:j===6?0xecba69:i===2?0x87beb8:0xd1e8bf,.81+.25*t))
   if(prev)foil.band(row,prev,false)
   prev=row
  }
 }
 const mat=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.58,vertexColors:true})
 const part=(b,n,title)=>{
  const q=new T.InstancedMesh(b.geometry(),mat,n)
  q.name=title;q.count=0;q.frustumCulled=false;q.instanceMatrix.setUsage(T.DynamicDrawUsage)
  parent.add(q);return q
 }
 const grub=part(bronze,capacity*2,'採孢蟲・口器與茸角'),hawk=part(jade,capacity,'青尾獵蟲・尾舵')
 const wings=part(foil,capacity*6,'折脈翅・前後翅室')
 const rig=new T.Object3D(),hinge=new T.Object3D(),matrix=new T.Matrix4()
 return {begin(){grub.count=hawk.count=wings.count=0},
  draw(x,y,z,scale,yaw,roll,phase,predator){
   const q=predator?hawk:grub
   rig.position.set(x,y,z);rig.scale.setScalar(scale)
   rig.rotation.set(0,yaw,roll,'YXZ');rig.updateMatrix()
   q.setMatrixAt(q.count++,rig.matrix)
   for(const side of [-1,1]){
    const A=.24+.63*sin(phase)
    hinge.position.set(side*.068,.063,.024)
    hinge.rotation.z=side===1?A:Math.PI-A
    hinge.scale.set(predator?1.28:1,1,predator?.69:1)
    hinge.updateMatrix()
    wings.setMatrixAt(wings.count++,matrix.multiplyMatrices(rig.matrix,hinge.matrix))
   }
  },
  end(){
   for(const q of [grub,hawk,wings]){
    q.visible=q.count>0
    if(q.visible)q.instanceMatrix.needsUpdate=true
   }
  }
 }
}

// One tide of activity per colony: pause at the cup, separate as the hunter
// crosses, drift back independently. No global simulation or new save state.
function clearFlight(x,y,z,k,p){
 // Move over a visitor approaching from either side, even if the cup
 // itself remains far enough for the other insect to feed undisturbed.
 const d=hypot(x-p.x,z-p.z)
 return y+max(0,p.y+2.14+.68*k-y)*step(2.92+.73*k,.41+.75*k,d)*step(4.2,1.5,p.y-y)
}
export function forage100(n,dt,t,p,view,ink){
 const {x,y,z,size:k,dir,index,phase}=n
 const near=hypot(p.x-x,p.z-z,p.y+.97-y)
 const danger=step(5.63,1.42,near)
 n.alert+=(danger-n.alert)*(1-exp(-min(.15,dt)*(danger>n.alert?7.5:1.24)))
 const orbit=t*(.44+.019*(index%4))+phase
 const attack=step(.33,.96,cos(orbit))
 const escape=max(attack,n.alert)
 const fade=step(60,46,view)
 for(let i=0;i<2;i++){
  const sign=i===0?-1:1,q=orbit*2+2.8*i+.25*sin(t*.75+i)
  const sip=i===0?step(.15,.91,sin(orbit*1.16)):0
  const travel=1-sip*(1-escape)
  const spread=(i===0?.206*k:.76*k)+travel*k*(.66+1.33*escape+.19*cos(q))
  const X=x+sign*spread,Z=z+dir*travel*k*(.23*sin(q)-1.44*attack+.92*n.alert)
  const H=y+.286*k+travel*k*(.41+.28*sin(q*1.31)+escape*(1.49+.43*i))
  const Y=max(H,height(X,Z)+.78*k)
  const yaw=-sign*Math.PI*.5+travel*(.72*sin(q)+1.26*sign*escape)
  ink.draw(X,clearFlight(X,Y,Z,k,p),Z,k*fade,yaw,.173*travel*cos(q),t*26.1+phase+3*i,false)
 }
 const X=x+3.97*k*sin(orbit),Z=z+dir*k*(2.18-1.49*cos(orbit)+.92*n.alert)
 const Y=max(y+k*(2.58-1.26*attack+.59*n.alert),height(X,Z)+1.18*k)
 ink.draw(X,clearFlight(X,Y,Z,1.21*k,p),Z,k*1.21*fade,atan2(3.97*cos(orbit),dir*1.49*sin(orbit)),.29*cos(orbit),t*18.6+phase,true)
}
export function niches100(cave,material){
 const colonies=[],beds=[]
 for(const exterior of [false,true]){
  const b=batch()
  for(let i=0;i<banks100.length;i++){
   const s=banks100[i]
   if((s[0]>4096)!==exterior)continue
   colonies.push(colony(b,s,i))
  }
  const mesh=b.attach(cave,material,exterior?'腐海・外緣菌床':'地下森・琥珀杯叢')
  beds.push(mesh)
 }
 const cast=new T.Group();cast.name='菌床採食與迴避';cave.add(cast)
 // The live instances share three passes. Use a conservative swept
 // sphere so a turn does not cut off an approaching hunter or a fold.
 const ink=anatomy(cast,colonies.length)
 const frustum=new T.Frustum(),clip=new T.Matrix4(),sphere=new T.Sphere()
 return (dt,t,p,cam)=>{
  const zone=p.x>3760&&p.x<4820&&p.z>960&&p.z<1490&&p.y<300
  beds[0].visible=zone&&hypot(p.x-3990,p.z-1176)<308
  beds[1].visible=zone&&hypot(p.x-4360,p.z-1206)<506
  cast.visible=zone
  if(!zone)return
  const cull=cam?.isPerspectiveCamera
  if(cull){
   cam.updateWorldMatrix(true,false)
   frustum.setFromProjectionMatrix(clip.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  }
  ink.begin()
  for(const n of colonies){
   const d=hypot(p.x-n.x,p.y-n.y,p.z-n.z)
   if(d>=60){n.alert=0;continue}
   sphere.center.set(n.x,n.y+2*n.size,n.z)
   sphere.radius=8*n.size+1.5
   if(cull&&!frustum.intersectsSphere(sphere)){
    n.alert=step(5.63,1.42,hypot(p.x-n.x,p.z-n.z,p.y+.97-n.y))
    continue
   }
   forage100(n,dt,t,p,d,ink)
  }
  ink.end()
 }
}
