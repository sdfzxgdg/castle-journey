// Narrow-gauge local. The boarding pocket is centred at local X = 0,
// with the platform on -Z and an uninterrupted aisle through the carriage.
import * as T from '../vendor/three.module.min.js'
import {batch,tau} from '../sculpt.mjs.js'
import {finishSurface} from './weathering.mjs.js'
const {sin,cos,PI,abs}=Math
const red=0x913932,scarlet=0xb14233,cream=0xe5c79d,biscuit=0xad7746,iron=0x39333a,jade=0x345257
const wood=0x683529,dark=0x38272a,yellow=0xe9ba57,copper=0xb38454,rust=0x6d3b35
const localMat=(style='town')=>finishSurface(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide} ),style)
const bright=()=>new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
function car(parent,index){
 const body=batch(),cabin=batch(),lights=batch(),hardware=batch(),seat=batch(),base=batch()
 const interior=index===0
 for(const s of [-1,1]){
  const edge=1.32*s,side=(x,h,z=0)=>[x,h,edge+s*z]
  for(const dir of [-1,1]){
   const x=(.785+7)*.5*dir,w=7-.785
   body.box(x,.433,edge,w,.915,.099,red);body.box(x,2.299,edge,w,.55,.097,cream)
   cabin.box(x,.556,s*1.256,w,.593,.044,wood)
   for(const [h,r,c] of [[.04,.123,rust],[.173,.059,yellow],[.803,.063,cream],[.899,.042,wood],[2.17,.086,wood],[2.54,.083,iron]])
    hardware.box(...side(x,h,.037),w+.03,r,.052,c)
   for(let j=0;j<5;j++){
    const u=dir*(.785+(j+.5)*w/5)
    const m=1.216
    cabin.box(u,.89,s*1.259,m,.109,.165,biscuit)
    hardware.box(u,1.92,edge,m,.051,.151,wood)
    hardware.box(u,1.526,edge,.048,1.187,.156,copper)
    hardware.box(u-dir*.597,1.532,edge,.109,1.264,.174,cream)
    hardware.box(u,2.114,edge,m,.12,.113,wood)
    if(!interior)lights.box(u,1.56,s*1.238,m-.083,1.13,.026,(j+dir+index)%3?0xffd198:0xdfa668)
   }
   if(interior){
    // Slatted benches stay outside the 1.36 m clear aisle.
    cabin.box(x,.305,.993*s,w-.474,.259,.488,wood)
    for(let j=0;j<4;j++){
     const h=j*.124
     cabin.box(x,.401,s*(.78+h),w-.338,.115,.119,biscuit)
     cabin.box(x,.492+h,1.18*s,w-.338,.106,.067,0x804632)
    }
    seat.box(x,.508,.973*s,w-.652,.157,.49,jade)
    for(const q of [-1,1]){
     const X=x+q*(.5*w-.242)
     hardware.beam([X,.02,.748*s],[X,2.44,.748*s],.026,copper,8)
     hardware.beam([X,.685,.737*s],[X,.685,1.17*s],.036,copper,8)
    }
    const U=[.952*dir,2.308,.72*s],V=[6.51*dir,2.308,.72*s]
    hardware.beam(U,V,.036,iron,8)
    for(let j=0;j<7;j++){
     const X=dir*(1.256+.792*j)
     cabin.box(X,2.149,.718*s,.049,.329,.035,0xb27c51)
     for(let i=0;i<10;i++){
      const p=k=>[X+.106*cos(k*tau/10),1.931+.097*sin(k*tau/10),.728*s]
      hardware.beam(p(i),p(i+1),.014,cream,5)
     }
    }
   }
  }
  for(const q of [-1,1])hardware.box(.788*q,1.403,edge,.101,2.31,.168,iron)
  body.box(0,2.378,edge,1.61,.379,.096,red)
  if(s===1||!interior){
   body.box(0,.51,edge,1.563,1.05,.12,rust)
   for(const q of [-1,1]){
    body.box(.389*q,.55,edge,.658,.767,.132,scarlet)
    hardware.box(.38*q,1.071,edge,.043,2.226,.129,wood)
    hardware.box(.048*q,1.18,edge,.074,2.03,.136,iron)
    hardware.box(.108*q,.962,edge-.069,.025,.338,.055,yellow)
    if(!interior)lights.box(.37*q,1.587,edge-.024,.574,1.202,.074,0xf5ac68)
   }
  }
  // End vestibules, glazed driver's view, twin running lamps, buffer.
  const x=6.932*s
  body.box(x,.444,0,.172,1.009,2.704,red)
  body.box(x,2.319,0,.183,.481,2.675,cream)
  body.box(x,1.012,0,.213,.113,2.73,cream)
  for(const y of [.163,.637,.908])hardware.box(7.035*s,y,0,.042,.04,2.531,copper)
  for(const j of [-1,1]){
   for(const z of [.431,1.249])body.box(x,1.557,z*j,.216,1.283,.109,cream)
   hardware.beam([6.997*s,.592,.859*j],[7.137*s,.592,.859*j],.154,iron,14)
   lights.beam([7.136*s,.592,.859*j],[7.15*s,.592,.859*j],.111,index?0xff9a45:0xffe694,13)
   base.beam([6.88*s,-.119,.824*j],[7.361*s,-.119,.824*j],.155,iron,9)
  }
  hardware.beam([7.02*s,2.36,0],[7.113*s,2.36,0],.224,dark,16)
  lights.beam([7.108*s,2.36,0],[7.133*s,2.36,0],.189,0xffe999,16)
 }
 base.box(0,-.093,0,14.05,.226,2.699,iron)
 base.box(0,-.305,0,12.13,.292,1.843,dark)
 if(interior){
  for(let i=0;i<22;i++)cabin.box(0,.027,.119*(i-10.5),13.831,.047,.116,i%3?0x875440:0x704433)
  for(let i=-3;i<=3;i++){
   cabin.box(2.006*i,2.506,0,.091,.116,2.593,wood)
   hardware.box(i*2.006,2.418,0,.451,.116,.425,copper)
   lights.ell(i*2.006,2.372,0,.195,.103,.191,0xffd698,12,6)
  }
 }
 for(let k=0;k<16;k++){
  const roof=(j,s,h)=>[s*7.12,h+.273*cos(PI*(j-8)/16),1.441*sin(PI*(j-8)/16)]
  body.quad(roof(k,1,2.517),roof(k,-1,2.517),roof(k+1,-1,2.517),roof(k+1,1,2.517),0x394149)
  if(interior)cabin.quad(roof(k,1,2.446),roof(k,-1,2.446),roof(k+1,-1,2.446),roof(k+1,1,2.446),0xc79560)
  for(const s of [-1,1])body.quad(roof(k,s,2.517),roof(k+1,s,2.517),[s*7.12,2.523,0],[s*7.12,2.523,0],iron)
 }
 for(let j=0;j<5;j++){
  const X=2.692*(j-2)
  hardware.box(X,2.838,0,.439,.148,.64,iron)
  hardware.box(X,2.94,0,.52,.057,.727,0x5e665e)
 }
 // Jointed collector and contact strip. Its upper surface is exactly at
 // the catenary height, throughout the flat open-water crossing.
 for(const side of [-1,1]){
  const z=.412*side
  hardware.beam([-4.03,2.82,z],[-2.669,3.66,z],.054,iron,6)
  hardware.beam([-2.669,3.66,z],[-3.92,4.544,z],.05,iron,6)
  hardware.beam([-3.8,3.02,z],[-2.732,3.51,z],.021,copper,6)
 }
 hardware.box(-3.92,4.55,0,.158,.1,1.512,iron)
 hardware.box(-3.92,4.62,0,.163,.031,1.543,copper)
 for(let j of [-1,1]){
  const x=4.644*j
  for(const s of [-1,1]){
   base.box(x,-.394,.826*s,3.113,.222,.373,0x3e3532)
   for(let u of [-1,1])base.beam([x+u*.791,-.569,.77*s],[x+u*.791,-.569,1.042*s],.298,iron,12)
  }
 }
 body.attach(parent,localMat(),'朱色車體、窗間柱與端門',true)
 hardware.attach(parent,localMat(),'抓環、架線集電弓與車燈框',true)
 lights.attach(parent,bright(),'車內吊燈、前燈與鄰車窗影')
 cabin.attach(parent,localMat('bark'),'車廂・榫接木條、頂棚和椅背',true)
 seat.attach(parent,localMat(),'靛青長席')
 base.attach(parent,localMat(),'軸架與連結器',true)
}
export function railcar(scene){
 const train=new T.Group();train.name='舊渡口線・兩節車';scene.add(train)
 const target=new T.Group(),second=new T.Group();train.add(target,second)
 second.position.x=-14.78
 car(target,0);car(second,1)
 const leaves=[]
 for(const s of [-1,1]){
  const group=new T.Group(),door=batch(),glow=batch()
  door.box(0,.521,0,.762,1.006,.067,red)
  for(const j of [-1,1])door.box(j*.345,1.573,0,.074,1.274,.077,wood)
  door.box(0,2.132,0,.764,.166,.075,red)
  door.box(0,.98,0,.764,.113,.093,biscuit)
  door.box(-s*.251,1.142,.046,.043,.294,.047,copper)
  glow.box(0,2.119,-.044,.259,.042,.021,0xffefb2)
  door.attach(group,localMat(),'滑門',true);glow.attach(group,bright(),'門緣燈')
  train.add(group);leaves.push({group,s})
 }
 const wheel=batch()
 wheel.beam([0,0,-.039],[0,0,.039],.273,dark,17)
 wheel.beam([0,0,-.059],[0,0,.059],.092,copper,11)
 for(let i=0;i<7;i++)wheel.beam([0,0,.044],[.221*sin(i*tau/7),.221*cos(i*tau/7),.044],.024,0x77654f,5)
 const rims=new T.InstancedMesh(wheel.geometry(),localMat(),16)
 rims.name='鋼輪';train.add(rims);rims.frustumCulled=false
 const axles=[],m=new T.Object3D()
 for(const x0 of [0,-14.78])for(const j of [-1,1])for(const s of [-1,1])for(const h of [-1,1])
  axles.push([x0+4.644*j+h*.791,s])
 const lamp=new T.PointLight(0xffc46f,3.84,4.84,2);lamp.position.set(.14,2.16,.056);train.add(lamp)
 return {train,sync(x,y,z,opening,travel,speed,d){
  train.position.set(x,y-.052,z)
  train.rotation.x=.0065*sin(travel*.181)*speed
  for(const {s,group} of leaves)group.position.set(s*(.389+.766*opening),0,-1.418)
  for(let i=0;i<axles.length;i++){
   const [x,s]=axles[i]
   m.position.set(x,-.569,s*1.067)
   m.rotation.set(0,s<0?PI:0,-s*travel/.273)
   m.updateMatrix();rims.setMatrixAt(i,m.matrix)
  }
  rims.instanceMatrix.needsUpdate=true
  lamp.visible=d<12.7
 }}
}

