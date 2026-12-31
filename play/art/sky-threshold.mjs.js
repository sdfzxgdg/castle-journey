// An open cage, visibly continuous at foot level with the stone approach.
// The brass guides and index lights rise into the shaft, never across the view.
import {batch,random,tau} from '../sculpt.mjs.js'
import {patina} from '../patina.mjs.js'
import {daylight} from '../almanac.mjs.js'
import {fitLift77,lampLens77} from './skyfield77.mjs.js'
const {sin,cos,PI}=Math
const lead=0x354644,bronze=0x816644,brass=0xc79c57,aqua=0x4d8578,limestone=0xdecaa0
export function liftCage(T,scene,X,Z,bearing,y=810,scale=1){
 const room=new T.Group(),trim=batch(),stone=batch(),light=batch()
 room.position.set(X,y,Z);room.scale.setScalar(scale);room.rotation.y=bearing;scene.add(room)
 const rng=random(33527)
 function hoop(b,x,y,z,r,w,c,p=0,q=tau,n=44,upright=false,ry=r){
  const pos=t=>upright?[x+r*cos(t),y+ry*sin(t),z]:[x+r*cos(t),y,z+ry*sin(t)]
  let a=pos(p)
  for(let i=1;i<=n;i++){
   const next=pos(p+(q-p)*i/n)
   b.beam(a,next,w,c,6,w,false);a=next
  }
 }
 for(const side of [-1,1]){
  for(const z of [1.97,-1.99]){
   const x=side*3.57
   trim.beam([x,.12,z],[x,4.44,z],.17,bronze,12)
   for(const j of [.187,.348,4.01,4.294])trim.beam([x,j,z],[x,j+.124,z],.243,brass,12,.264)
   for(let j=0;j<10;j++)stone.box(x+side*.26,.307+.411*j,z,.389,.394,.5,j%2?0x957954:0xb19c74)
   for(let i=0;i<15;i++){
    const u=(i+.5)*PI/30,x=side*3.826*cos(u),y=4.258+3.389*sin(u)
    const a=u-PI/61,b=u+PI/61
    const p=(d,z,r)=>[side*r*cos(d),4.258+(r-.437)*sin(d),z]
    const tint=i%4===0?limestone:(rng()<.45?0xbda67b:0xd6bf97)
    stone.quad(p(a,z+.28,3.56),p(b,z+.28,3.56),p(b,z+.28,4.11),p(a,z+.28,4.11),tint)
    stone.quad(p(a,z+.28,3.56),p(b,z+.28,3.56),p(b,z-.24,3.56),p(a,z-.24,3.56),tint,.59)
    stone.quad(p(a,z+.28,4.11),p(b,z+.28,4.11),p(b,z-.24,4.11),p(a,z-.24,4.11),tint,.87)
    // The portal and a walker on the far side see the backs of both rings.
    stone.quad(p(a,z-.24,4.11),p(b,z-.24,4.11),p(b,z-.24,3.56),p(a,z-.24,3.56),tint,.84)
    for(const t of [a,b])stone.quad(p(t,z-.24,3.56),p(t,z+.28,3.56),p(t,z+.28,4.11),p(t,z-.24,4.11),tint,.55)
    if(i%3===0)trim.beam([x,y,z+.27],[x,y,z+.36],.108,brass,9,.069)
   }
  }
  for(let i=0;i<3;i++){
   const z=i*1.87-1.87,x=3.282*side
   trim.beam([x,.01,z],[x,7.69,z],.092,lead,12)
   trim.beam([x-.067*side,.022,z+.07],[x-.067*side,7.64,z+.07],.034,brass,8)
   for(let j=0;j<6;j++)trim.box(x,1.1*j+.43,z,.209,.164,.213,i?bronze:brass)
  }
  // Counterweights and exposed suspension pulleys outboard of the aperture.
  for(let j=0;j<2;j++){
   const x=side*(4.26+j*.68),y=6.86,z=2.198
   trim.beam([x,y,z-.16],[x,y,z+.102],.401,lead,15)
   hoop(trim,x,y,z+.125,.36,.052,brass,0,tau,21,true)
   for(let k=0;k<5;k++)trim.beam([x,y,z+.143],[x+.314*cos(k*tau/5),y+.314*sin(k*tau/5),z+.143],.05,bronze,6)
   trim.beam([x,y,z+.12],[x,y,z+.278],.125,brass,12,.092)
   for(const s of [-1,1])trim.beam([x+s*.36,.74,z],[x+s*.36,y,z],.022,lead,6)
   trim.beam([x,.62,z],[x,1.68+.514*j,z],.27,aqua,14)
  }
 }
 for(const z of [-2,2.21]){
  hoop(trim,0,4.258,z,3.535,.138,bronze,0,PI,35,true,3.108)
  hoop(trim,0,4.258,z+.125,3.47,.046,brass,0,PI,35,true,3.043)
 }
 for(let i=0;i<36;i++){
  const a=i*tau/36,b=a+tau/36-.006
  const pos=(u,r)=>[cos(u)*r,.086,sin(u)*r]
  stone.quad(pos(a,2.23),pos(a,3.173),pos(b,3.173),pos(b,2.23),i%3===0?0x997f51:0x776c51)
  if(i%3===0)light.beam(pos(a+.09,2.48),pos(a+.09,2.942),.045,0x8fefdb,6,.022)
  const k=i*tau/36
  if(i%2===0)trim.beam([0,.074,0],pos(k,2.17),.034,brass,6,.026)
 }
 for(const r of [1.54,2.19,3.179])hoop(trim,0,.079,0,r,.056,brass,0,tau,72)
 trim.beam([0,-.084,0],[0,.071,0],2.235,aqua,44)
 for(const z of [2.38,-1.88]){
  const y=7.691
  for(const [r,c] of [[.9,lead],[.788,brass],[.632,bronze],[.491,brass]])
   hoop(trim,0,y,z,r,.075,c,0,tau,30,true)
  for(let i=0;i<11;i++)trim.beam([0,y,z],[.923*sin(i*tau/11),y+.923*cos(i*tau/11),z],.042,brass,6)
  light.ell(0,y,z,.329,.494,.22,0xa6f5f0,13,9)
 }
 // The lower, wider approach has stone lamps. The corners of the
 // square caps stay open for the birds resting there at y=1.29.
 if(scale===1)for(const sign of [-1,1])for(let i=0;i<4;i++){
  const x=4*sign,z=5+i*6
  const post=(b,y,h,r,u,c,n=12)=>b.beam([x,y,z],[x,y+h,z],r,c,n,u)
  stone.box(x,.071,z,1.048,.195,1.048,0x968366)
  post(stone,.164,.124,.554,.444,limestone)
  post(trim,.28,.044,.445,.448,bronze)
  post(stone,.32,.695,.422,.369,i%2?0xbcac88:0xab9a77)
  for(let j=0;j<8;j++){
   const a=j*PI*.25,pt=(r,y)=>[x+r*cos(a),y,z+r*sin(a)]
   trim.beam(pt(.424,.41),pt(.38,.974),.047,aqua,7,.033)
   trim.beam(pt(.383,.92),pt(.418,.92),.059,brass,9,.044)
   if(j%2){
    const b=a+.087,h=b+.174
    const w=(a,d,y)=>[x+d*cos(a),y,z+d*sin(a)]
    trim.beam(pt(.231,1.41),w(h,.243,1.7),.024,bronze,5,.019)
    trim.beam(w(h,.243,1.7),w(b,.215,1.951),.02,brass,5,.028)
   }
  }
  post(trim,1.008,.06,.41,.449,bronze)
  post(stone,1.063,.112,.455,.539,limestone)
  stone.box(x,1.2325,z,1.078,.115,1.078,0xccbb98)
  post(trim,1.29,.067,.338,.286,lead)
  post(trim,1.35,.061,.279,.251,brass)
  lampLens77(light,x,z)
  post(trim,1.922,.071,.229,.269,aqua)
  post(trim,1.993,.113,.297,.116,bronze)
  post(trim,2.083,.137,.108,.028,brass)
  trim.ell(x,2.206,z,.059,.065,.059,brass,8,6)
 }
 fitLift77(T,room,scale)
 const rock=stone.attach(room,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'月泉門楣與升降台',true)
 patina(rock,'wall')
 trim.attach(room,new T.MeshStandardMaterial({roughness:.592,metalness:.187,vertexColors:true,side:T.DoubleSide}),'門機、懸索與舊銅滑輪',true)
 const glow=new T.MeshBasicMaterial({vertexColors:true})
 light.attach(room,glow,'升降口飛石')
 const specks=new T.BufferGeometry(),p=new Float32Array(216*3),rate=[]
 for(let i=0;i<216;i++){
  const a=tau*rng(),r=2.84+.33*rng()
  p[i*3]=r*sin(a);p[i*3+1]=rng()*7.19;p[i*3+2]=r*cos(a)
  rate.push(.21+.77*rng())
 }
 specks.setAttribute('position',new T.BufferAttribute(p,3))
 const dust=new T.Points(specks,new T.PointsMaterial({size:.039,opacity:.72,color:0xffe5ac,transparent:true,depthWrite:false}))
 dust.material.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.a*=1.0-smoothstep(0.26,0.5,length(gl_PointCoord-0.5));')}
 room.add(dust)
 const draw=t=>{
  if(!room.visible)return
  const a=specks.attributes.position
  for(let i=0;i<216;i++)p[i*3+1]=(i*.827+rate[i]*t)%7.19
  a.needsUpdate=true
  dust.rotation.y=t*.159
  glow.color.setScalar(.76+.12*sin(t*1.82)+.28*daylight.night)
 }
 draw.solid=(x,z)=>{
  const u=((x-X)*cos(bearing)-(z-Z)*sin(bearing))/scale
  const v=((z-Z)*cos(bearing)+(x-X)*sin(bearing))/scale
  return Math.abs(v)<2.45&&Math.abs(u)>2.92&&Math.abs(u)<4.41||
   v>1.48&&v<2.95&&Math.abs(u)>3.9&&Math.abs(u)<5.66
 }
 return draw
}
