// Keep the recovered gardener's planted walk and the archived flowers.
// One wild flower grows right under the moving fingertip. The stalk is a
// fixed-length cantilever bending about its actual ground attachment.
import {batch,random} from '../sculpt.mjs.js'
import {sweep,soft} from '../art/anatomy.mjs.js'
const {sin,cos,PI,min,max,hypot,atan2,sqrt}=Math
function leaf(b,P,Q,bend,w,c){
 const strip=(i,s)=>{
  const t=i/8,u=sin(t*PI)**.78
  const x=P[0]+(Q[0]-P[0])*t,y=P[1]+(Q[1]-P[1])*t,z=P[2]+(Q[2]-P[2])*t
  const a=atan2(Q[0]-P[0],Q[2]-P[2])
  return [x+s*w*cos(a)*u,y+u*(bend-.011*s*s),z-s*w*sin(a)*u]
 }
 for(const k of [-1,0])for(let j=0;j<8;j++)
  b.quad(strip(j,k),strip(j,k+1),strip(j+1,k+1),strip(j+1,k),c,k<0?.77:1.11)
}
const mat=T=>new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.877})
function mantle(b){
 // Recorded shoulder profile in torso space. A central break preserves
 // the small chest badge. Each trailing edge has its own wet fringe.
 const r=random(91153),shell=[
  [2.655,.532,.407,.021],[2.782,.529,.383,.007],[2.899,.476,.339,.004],
  [2.962,.406,.291,-.012],[3.006,.294,.222,-.021],[3.032,.089,.086,-.02]
 ]
 function surface(a,h,d){
  let i=1;while(i<shell.length-1&&h>shell[i][0])i++
  const A=shell[i-1],B=shell[i],f=(h-A[0])/(B[0]-A[0])
  const w=A[1]+(B[1]-A[1])*f,t=A[2]+(B[2]-A[2])*f,z=A[3]+(B[3]-A[3])*f
  const l=d*(.946-.215*sin((h-2.641)*3.2))
  return [(w+l)*sin(a),h+d*(.33+.7*sin((h-2.641)*3.2)),z+(t+l)*cos(a)]
 }
 for(let s of [-1,1]){
  const stripes=[]
  for(let i=0;i<=44;i++){
   const t=i/44,a=s*(.245+2.841*t)
   const lip=2.976-.094*sin(PI*t)+.022*sin(13.251*t)+.018*sin(47.71*t)
      -.147*max(0,cos(27.61*t+1.55*s))**6*min(1,t*5)
   const peak=3.016+.006*sin(10.57*a),row=[]
   for(let j=0;j<=9;j++){
    const h=peak+(lip-peak)*j/9
    const d=(j===9||j===0||i===0||i===44)?-.017:.012+.028*r()+.016*sin(12.147*a)
    row.push(b.pt(...surface(a,h,d),[0x72813e,0x56702e,0x65762d,0x8f9745][(i+j+Math.floor(4*r()))%4],.815+.317*r()))
   }
   if(i)b.band(stripes[i-1],row,false)
   stripes.push(row)
   if(i<2||i>42)continue
   for(let k=0;k<3;k++){
    const h=lip+(peak-lip)*(.18+.68*r()),p=surface(a,h,.016)
    const d=.014+.016*r()
    b.ell(...p,d*1.4,d*.816,d*1.189,k%2?0x758038:0x617332,6,3,a,.193)
   }
   const end=surface(a,lip+.017,.01),len=.019+.046*r()
   for(let k=0;k<2;k++){
    const d=a+.32*k-.08
    leaf(b,end,[end[0]+len*sin(d),end[1]-.041-.027*r(),end[2]+len*cos(d)],.01,.013,k?0x8d9842:0x5a742b)
   }
  }
 }
}
export function moss(T,torso){
 const b=batch()
 // Stable, level patches of moss on the shoulder caps. The feet rest on the
 // upper patch. Short rootlets and ferns drape over the armour fillet.
 for(const s of [-1,1]){
  const top=s<0?2.956:2.941,X=s*.515,W=s<0?.154:.12,D=s<0?.177:.115
  const p=(i,k,y)=>[X+W*k*cos(i*PI/12),y,-.014+D*k*sin(i*PI/12)]
  for(let i=0;i<24;i++){
   const c=[0x63803c,0x889a47,0x719454,0x4e723a][i%4]
   b.quad(p(i,.01,top),p(i,.965,top),p(i+1,.965,top),p(i+1,.01,top),c)
   b.quad(p(i,.965,top),p(i,1.144,top-.085),p(i+1,1.144,top-.085),p(i+1,.965,top),0x557039)
   for(let k=0;k<3;k++){
    const a=i*PI/12+.086*k,x=cos(a),z=sin(a)
    const q=p(i,.97,top-.019)
    leaf(b,q,[q[0]+.061*x,top+.022*cos(4*a)+.012*k,q[2]+.079*z],.019,.018,c)
   }
  }
  for(let j=0;j<3;j++){
   const x=X+s*(.012+.048*j)
   const vine=[[x,top-.016,D-.028],[x+.017*s,top-.079,D+.031],
    [x-.004*s,top-.169,D+.041],[x+.076*s,top-.268+j*.041,D+.08]]
   sweep(b,vine,[.007,.006,.004,.002],0x615838,6,10)
   for(let k=1;k<4;k++){
    const a=vine[k]
    leaf(b,a,[a[0]+.061*s*(k%2===0?-1:1),a[1]-.055,a[2]+.039],.016,.036,k%2?0x7e9341:0x506d2d)
   }
  }
 }
 mantle(b)
 b.attach(torso,mat(T),'肩上的苔床與蔓葉',true)
}
function beds(T,bed,ground,m){
 const r=random(52211),green=batch(),bloom=batch(),shade=batch()
 const leafTone=[0x50823b,0x6a9637,0x82a537,0x487033]
 const petals=[0xe0d0a5,0xecaf83,0xe0e9f3,0x97b8e9]
 // Follow the worn edge of the path. Keep the keeper's step train,
 // planted feet, hand sweep, lift approach and resting log clear.
 for(const [x0,z0,w,n] of [[-1.71,2.727,.83,17],[-2.078,2.179,.512,11],[-2.769,.427,.66,12],[-1.05,-1.093,.712,13],[1.619,-.821,.671,17],[1.932,.683,.419,7]]){
  for(let j=0;j<n;j++){
   const f=j*2.4,R=w*r()**.64,x=x0+R*cos(f),z=z0+.614*R*sin(f)
   const y=ground(x,z)
   if(!Number.isFinite(y)||Math.abs(y)>.11)continue
   const safe=hypot(x+1.48,z-2.55)>.36&&!(x> -1.968&&x< -1.241&&z<2.503)
   const h=safe?.082+r()*.133:.047
   const center=[x,y+.004,z]
   for(let k=0;k<8;k++){
    const a=k*PI/4,b=a+PI/4
    const X=x+.178*cos(a),Z=z+.15*sin(a),X1=x+.178*cos(b),Z1=z+.15*sin(b)
    const p=[X,y+.003,Z],q=[X1,y+.003,Z1]
    shade.idx.push(shade.pt(...p,0x526331,.03),shade.pt(...q,0x526331,.03),shade.pt(...center,0x486324,.98))
    const u=2.398*k+j*.691
    leaf(green,[x,y-.013,z],[x+(.092+.064*r())*cos(u),y+h*(.46+.62*r()),z+(.087+.067*r())*sin(u)],h*.19,.012+.014*r(),leafTone[(k+j)%4])
   }
   if(j%2||!safe)continue
   const X=x+.087*cos(f),Z=z+.077*sin(f),H=y+h+.08,a=[X,H,Z],base=[x,y-.011,z]
   green.beam(base,a,.004,0x6e963f,5)
   for(let k=0;k<6;k++){
    const u=f+k*PI/3,c=petals[j%3===0?2:r()>.75?3:0]
    const p=[X+.047*cos(u),H+.014+.011*r(),Z+.047*sin(u)]
    const l=[X-.016*sin(u),H+.012,Z+.016*cos(u)],rgt=[X+.016*sin(u),H+.012,Z-.016*cos(u)]
    bloom.quad(a,l,p,rgt,c)
   }
   bloom.ell(X,H+.011,Z,.016,.017,.016,0xffbb35,6,4)
  }
 }
 green.attach(bed,m,'花圃邊緣的低葉',true)
 bloom.attach(bed,m,'古根旁的藍星花與白花',true)
 // A feathered contact patch at each tuft, kept below all stems.
 const contact=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.19,depthWrite:false})
 contact.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  diffuseColor.a*=smoothstep(.005,.087,diffuseColor.g);
 `)}
 shade.attach(bed,contact,'葉下接地陰影')
}
export function tending(T,bed,gardener,ground){
 const hand=gardener.group.getObjectByName('左臂曲節 3').children.find(o=>o.isMesh)
 const skin=hand.geometry.attributes.position,w=new T.Vector3()
 // Use a real fingertip vertex of the archived mesh. Store it in bone
 // space; world-space matrix updates then move it with all four hinges.
 const pick=new T.Vector3(-.085,-1.025,.13),finger=new T.Vector3(),tip=new T.Vector3()
 let best=1
 for(let i=0;i<skin.count;i++){
  const d=w.fromBufferAttribute(skin,i).distanceToSquared(pick)
  if(d<best){best=d;finger.copy(w)}
 }
 const X=-1.467,Z=2.716,h=ground(X,Z),rod=.489,base=new T.Vector3(X,h,Z)
 const b=batch(),c=batch(),r=batch(),m=mat(T)
 beds(T,bed,ground,m)
 sweep(b,[[0,-.02,0],[.008,.126,-.007],[-.004,.249,.009],[0,rod,0]],[.008,.006,.005,.004],0x628538,8,16)
 for(let j=0;j<5;j++){
  const y=.061+j*.063,a=j*2.4
  leaf(b,[0,y,0],[cos(a)*.113,y+.094,sin(a)*.123],.066,.032,j%2?0x537b37:0x87a047)
 }
 for(let j=0;j<36;j++){
  const a=2.395*j,v=.172+.093*sin(j*3.714),x=v*.543*cos(a),z=v*.504*sin(a)
  leaf(r,[x,-.015,z],[x+.109*cos(a),.099+.09*cos(2*a),z+.123*sin(a)],.094,.025,j%3?0x6c8c32:0x355736)
 }
 for(let i=0;i<19;i++){
  const a=2.396*i,u=.077+.018*cos(a*6)
  const x=u*cos(a),y=u*sin(a)
  const f=(t,s)=>{
   const v=.017*s*sin(t*PI)**.66
   return [x*t+sin(a)*v,y*t-cos(a)*v,
    .012+.016*sin(t*PI)+t*(.021*cos(i*2)+.013*sin(a))+.004*s*s]
  }
  for(let j=0;j<6;j++)for(let k of [-1,0]){
   c.quad(f(j/6,k),f(j/6,k+1),f((j+1)/6,k+1),f((j+1)/6,k),i%3?0xfff2d9:0xfcc5aa,.812+j*.041)
  }
  c.ell(.029*cos(a),.029*sin(a),.033,.006,.007,.009,0xfbc841,6,4)
 }
 c.ell(0,0,.023,.032,.032,.021,0xf3a923,16,9)
 c.ell(0,0,-.014,.036,.036,.032,0x7a9630,16,9)
 const stalk=b.attach(bed,m,'可彎曲的花莖',true),bud=c.attach(bed,m,'園丁托起的花',true)
 r.attach(bed,m,'野花根部',true).position.copy(base)
 stalk.position.copy(base)
 const up=new T.Vector3(0,1,0)
 let pressure=0,gap=1
 function tick(t){
  hand.localToWorld(tip.copy(finger));bed.worldToLocal(tip)
  const rest=2.481+.007*cos(t*2.123)
  const z=max(rest,tip.z+.046)
  pressure=soft(0,.056,z-rest)
  const x=X+.008*sin(t*1.332)*(1-pressure)+(tip.x-X)*pressure
  const h0=h+sqrt(rod*rod-(x-X)**2-(z-Z)**2)
  bud.position.set(x,h0,z)
  stalk.quaternion.setFromUnitVectors(up,w.copy(bud.position).sub(base).normalize())
  bud.rotation.set(-.114+.089*pressure,.065*sin(t*1.532),.086*sin(t*2.536)+.28*pressure)
  gap=bud.position.distanceTo(tip)-.046
 }
 tick(0)
 return {tick,tip,finger,bud,stalk,read:()=>({pressure,gap})}
}
