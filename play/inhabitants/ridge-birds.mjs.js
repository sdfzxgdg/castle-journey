// Original perching birds for the exposed terraces. Each flock draws
// articulated heads, curved toes, paired wings and wrists in shared batches.
import * as T from '../vendor/three.module.min.js'
import {batch,tau} from '../sculpt.mjs.js'
import {sweep,soft} from '../art/anatomy.mjs.js'
import {daylight} from '../almanac.mjs.js'
const {sin,cos,PI,max,min,hypot,atan2,exp}=Math
const stock=new Map()
const charcoal=0x22242c,down=0xfff7d9,leg=0x73432f
function study(pale){
 if(stock.has(pale))return stock.get(pale)
 const feathers=pale?[0x516071,0x6c7a86,0x97a7ac,0x728797]:[0x2d3641,0x343b43,0x495564,0x444f61]
 const crown=pale?0xc5c6bc:0x303744,breast=pale?0xf7f0da:0xd06a32
 const chest=batch(),face=batch(),feet=batch(),shapes=[chest,face,feet]
 let before
 for(const [z,y,w,h] of [[-.165,.025,.004,.009],[-.131,.019,.026,.025],[-.09,.017,.047,.039],[-.032,.004,.065,.061],[.013,.004,.066,.064],
  [.052,.013,.061,.059],[.089,.026,.039,.046],[.108,.039,.027,.025],[.114,.042,.008,.007]]){
  const ring=[]
  for(let j=0;j<18;j++){
   const a=tau*j/18,tone=sin(a)>.11?feathers[1]:z>.019?breast:down
   ring.push(chest.pt(w*cos(a),y+h*sin(a),z,tone,.935+.071*cos(2*a)))
  }
  if(before)chest.band(ring,before);before=ring
 }
 for(let k=-4;k<=4;k++){
  const x=k*.012,u=x*.36,tip=-.219-(pale?.043:-.017)*k*k/16
  chest.quad([u-.007,.038,-.082],[u+.007,.038,-.082],[x+.008,.024,tip],[x-.008,.023,tip],pale?feathers[(k+4)%3]:k%2?0x91442b:0xb5532b)
 }
 face.ell(0,0,.006,.051,.046,.055,crown,16,10)
 face.ell(0,-.012,.024,.045,.035,.044,down,18,11)
 face.ell(0,.019,.011,.051,.034,.052,crown,16,9)
 for(const s of [-1,1]){
  face.ell(s*.033,.006,.035,.014,.014,.021,pale?0x797e7c:0x29272a,13,8)
  face.ell(s*.033,.009,.047,.0093,.01,.011,pale?0x715338:0x896447,12,8)
  face.ell(s*.035,.009,.049,.0077,.0084,.0096,0x15141a,12,8)
  face.ell(s*.0375,.012,.0573,.002,.0021,.0021,0xfffce3,7,4)
  sweep(face,[[s*.014,.028,.055],[s*.041,.021,.03],[s*.048,.016,-.008],[s*.037,.008,-.028]],
     [.002,.005,.004,.001],down,6,6)
  feet.beam([s*.022,0,.003],[s*.026,-.031,-.015],.006,leg,7,.0039)
  feet.beam([s*.026,-.031,-.015],[s*.029,-.066,.001],.0037,leg,7,.0033)
  for(const k of [-1,0,1])sweep(feet,[[s*.029,-.065,0],[s*.031+k*.005,-.069,.009],[s*.033+k*.012,-.069,.023],[s*.032+k*.014,-.071,.027]],
   [.0031,.0025,.0019,.0004],leg,5,5)
  feet.beam([s*.029,-.065,0],[s*.031,-.069,-.009],.003,leg,6,.0013)
  const wing=batch(),tip=batch();shapes.push(wing,tip)
  for(let k=0;k<8;k++){
   const f=k/7,h=.023*sin(PI*f)
   const x=s*.133*f,z=.032-.016*f
   sweep(wing,[[x,h,z],[x+.016*s,h+.004,z-.052],[x+.026*s,h-.006,z-.107]],
    [.013,.017,.004],k===4&&pale?down:feathers[k%4],6,4,.34,[0,1,0])
  }
  for(let k=0;k<9;k++){
   const f=k/8,x=s*(.051+.134*f),z=-.107+.073*f
   const c=!pale&&k<3?down:k===8?charcoal:feathers[k%4]
   sweep(tip,[[0,0,.007],[x*.44,.013,z*.314],[x*.787,-.001,z*.617],[x,-.019,z]],
    [.012,.021,.015,.002],c,6,6,.204,[0,1,0])
  }
 }
 face.beam([0,.003,.052],[0,-.008,.096],.016,pale?0xd28849:charcoal,9,.002)
 face.beam([0,-.011,.051],[0,-.009,.09],.012,pale?0xad5937:0x57442e,9,.0009)
 const geo=shapes.map(b=>b.geometry())
 for(const g of geo)g.userData.shared47=true
 geo[2].computeBoundingBox()
 const rest=.042-geo[2].boundingBox.min.y
 const result={geo,rest}
 stock.set(pale,result)
 return result
}
const vec=(...p)=>new T.Vector3(...p)
// Each bird's origin is the contact surface, not the centre of its body.
// The outbound path leaves in front of the perch, circles the updraft,
// then settles on the same span. A close approach startles it early.
export function ledgeFlight(parent,perches,pale=false){
 const root=new T.Group()
 root.name=pale?'逐雲・白腹岩燕':'雪溪・赭胸石鶇';root.visible=false;parent.add(root)
 const rows=perches.map(([x,y,z,yaw,radius,arc,turn=1,scale=1,run=3.729],j)=>({
  x,y,z,yaw,radius,arc,turn,scale,run,i:j,a:j*2.399,age:-1.313-j*2.574,look:0
 }))
 const centre=vec(0,0,0)
 for(const {x,y,z} of rows){centre.x+=x;centre.y+=y;centre.z+=z}
 centre.divideScalar(rows.length)
 const view=vec(),tmp=new T.Object3D(),pose=new T.Matrix4(),body=new T.Matrix4(),arm=new T.Matrix4()
 let pack=null,rest=0,seen=-1
 function mount(){
  const s=study(pale);rest=s.rest
  const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x130c0b})
  pack=s.geo.map((g,i)=>{
   const o=new T.InstancedMesh(g,m,rows.length)
   o.name=['胸背與尾羽','頸眼與喙','屈趾','左臂','左翼指羽','右臂','右翼指羽'][i]
   o.frustumCulled=false;o.castShadow=false
   o.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(o)
   return o
  })
 }
 function write(slot,j,base,x,y,z,rx=0,ry=0,rz=0){
  tmp.position.set(x,y,z)
  tmp.rotation.set(rx,ry,rz,'YZX')
  tmp.updateMatrix()
  pose.multiplyMatrices(base,tmp.matrix)
  pack[slot].setMatrixAt(j,pose)
 }
 return (t,p)=>{
  if(!p||!Number.isFinite(t))return
  view.set(p.x,p.y,p.z);parent.worldToLocal(view)
  const d=view.distanceTo(centre)
  root.visible=d<97
  if(!root.visible){seen=-1;return}
  if(t>=seen&&t-seen<(d>43?1/18:1/50))return
  const dt=seen<0?.01:min(.1,max(0,t-seen));seen=t
  if(!pack)mount()
  for(const row of rows){
   const {x,y,z,i,a,yaw,radius:R,arc:L,turn:q,scale,run}=row
   const dx=view.x-x,dz=view.z-z,distance=hypot(dx,dz,.52*(view.y-y))
   const shy=distance<1.37+.14*sin(a)
   if(row.age<0){
    if(shy)row.age=0
    else if(daylight.night<.72)row.age+=dt
   }else row.age+=dt
   if(row.age>run)row.age=-7.63-3.21*(1+sin(t*.34+a))
   const u=max(0,row.age/run),air=soft(0,.089,u)*soft(1,.884,u),launch=soft(0,.064,u)*soft(1,.93,u)
   const lift=sin(PI*u),theta=tau*soft(0,1,u)
   const f=R*(1-cos(theta)),j=R*q*sin(theta)
   const X=x+sin(yaw)*f+cos(yaw)*j,Z=z+cos(yaw)*f-sin(yaw)*j
   const high=lift*(L+.074*sin(t*3.717+a)),Y=y+high
   const beat=t*(pale?31.381:28.06)+a
   const glide=soft(.19,.37,u)*soft(.812,.62,u)*.93
   const stroke=(sin(beat)+.096*sin(2*beat))*(1-glide)
   const look=soft(7,2,distance)*max(-1,min(1,atan2(sin(atan2(dx,dz)-yaw),cos(atan2(dx,dz)-yaw))))
   row.look+=(look-row.look)*(1-exp(-dt*5.346))
   const pan=atan2(q*cos(theta),sin(theta))
   const bank=.314*q*air*(1-.47*stroke),pitch=-.29*air*cos(PI*u)
   tmp.position.set(X,Y+rest*scale,Z)
   tmp.rotation.set(pitch,yaw+pan*air,bank,'YXZ');tmp.scale.setScalar(scale)
   tmp.updateMatrix();body.copy(tmp.matrix);tmp.scale.setScalar(1)
   pack[0].setMatrixAt(i,body)
   write(1,i,body,0,.062,.062,.046*sin(4.215*t+a)-.086*air,(row.look+.22*sin(t*1.87+a))*(1-air),.074*sin(t*2.32+a))
   write(2,i,body,0,-.042,0,1.291*launch)
   for(let k=0;k<2;k++){
    const s=k?1:-1
    write(3+2*k,i,body,s*.055,.027,.02,-.91*(1-air)-.138*stroke*air,s*1.426*(1-air),
     s*(-.028+air*(.209+.914*stroke)))
    arm.copy(pose)
    write(4+2*k,i,arm,s*.133,0,.013,-.165*air*sin(beat+.43),-s*.062*(1-air),
     s*air*(-.149+.391*(1-glide)*sin(beat-.911)))
   }
  }
  for(const o of pack)o.instanceMatrix.needsUpdate=true
 }
}

export {study as ridgeStudy77}

