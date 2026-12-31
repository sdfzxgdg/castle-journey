// Two existing rigs on measured, unmodified props. All coordinates are
// world metres. The wind frame's reel and the sea posts are not flat ground.
import * as T from '../vendor/three.module.min.js'
import {ridgeStudy77} from '../inhabitants/ridge-birds.mjs.js'
import {reed77} from './reed77.mjs.js'
import {soft} from './anatomy.mjs.js'
const {sin,cos,PI,min,max,atan2}=Math
const tau=2*PI
function support(scene,label,x,z,ground){
 const solid=scene.getObjectByName(label)
 if(!solid?.isMesh)return null
 solid.updateWorldMatrix(true,false)
 const ray=new T.Raycaster(new T.Vector3(x,ground+2,z),new T.Vector3(0,-1,0),.01,1.43)
 return ray.intersectObject(solid,false)[0]?.point.clone()||null
}
export function seaPost77(scene,root){
 const seat=support(scene,'東岬風口・結構',9544.5,2838.98,195)
 if(!seat)return null
 const bird=reed77(root,false),o=bird.o
 o.name='望台木柱上的海鷗'
 const face=1.253,scale=.884,dx=sin(face),dz=cos(face)
 function draw(t,u,notice,look,wind,size){
  const a=tau*soft(0,1,u),f=soft(0,.098,u)*soft(1,.872,u)
  // The outer half reaches beyond the windbreak. The wing opens before
  // the climb and the web reopens while the post is still below the bird.
  const up=sin(PI*u),glide=.931*soft(.168,.297,u)*soft(.867,.715,u)
  const along=10.41*sin(a),out=14.22*(1-cos(a))
  const s=size*scale,stance=.058*s
  const turn=atan2(14.22*sin(a),10.41*cos(a))+(a>PI?tau:0)
  const y=up*(8.817+wind*.886+.281*sin(t*1.265))
  o.position.set(seat.x+dx*(along+stance)-dz*out,seat.y+.261*s+y,seat.z+dz*(along+stance)+dx*out)
  o.scale.setScalar(s)
  o.rotation.set(-.214*f*cos(PI*u),face-turn,.404*glide+.115*f,'YXZ')
  bird.pose(11.72*t,f,glide,look*.486)
  bird.head.rotation.y+=.701*look*notice
  bird.head.rotation.x-=.176*notice
  bird.head.rotation.z+=.099*notice
 }
 return {seat,face,eye:bird.head,draw,duration:10.42}
}
export function kitePerch77(scene,root){
 // The central cord pays out to the west; the right wrap stays clear.
 const seat=support(scene,'河床風架與捲輪',7137.08,1158.849,260)
 if(!seat)return null
 const {geo,rest}=ridgeStudy77(false)
 const tint=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x130c0b})
 const bird=new T.Group(),body=new T.Group()
 root.add(bird);bird.add(body)
 bird.name='風架上的小鳥'
 const [chest,face,feet,left,lf,right,rf]=geo.map(g=>new T.Mesh(g,tint))
 bird.add(feet);body.add(chest,face,left,right)
 left.add(lf);right.add(rf)
 face.position.set(0,.062,.062)
 const arms=[[-1,left,lf],[1,right,rf]]
 for(const [s,arm,tip]of arms){arm.position.set(.055*s,.027,.02);tip.position.set(.133*s,0,.013)}
 // Use the same gust and prevailing direction as the kite's streamer.
 function draw(t,u,notice,look,wind,size,gust){
  const a=tau*soft(0,1,u)
  const f=soft(0,.109,u)*soft(1,.862,u),h=sin(PI*u)
  const beat=28.06*t,glide=.398*soft(.27,.44,u)*soft(.74,.61,u)
  const stroke=(sin(beat)+.096*sin(2*beat))*(1-glide)
  const brace=soft(.24,1.14,gust)*min(1,wind*1.2)*(1-f)
  const z=.977*sin(a),x=1.284*(1-cos(a))
  // Follow the upward curve well to the right of the central kite cord.
  const yaw=atan2(1.284*sin(a),.977*cos(a))+(a>PI?tau:0)
  bird.position.set(seat.x+x,seat.y+rest*size+h*(1.412+.23*wind),seat.z+z)
  bird.scale.setScalar(size)
  bird.rotation.set(-.236*f*cos(PI*u),yaw,-.303*f,'YXZ')
  body.position.y=-.016*brace
  body.rotation.x=brace*.112
  feet.position.set(0,-.042,0);feet.rotation.x=1.29*f
  face.rotation.set(.046*sin(4.215*t)-.086*f-.169*notice-.073*brace,
   (.41*brace+.92*notice*look+.174*sin(t*1.87))*(1-f),.061*sin(t*2.32)+.172*notice,'YZX')
  for(const [s,arm,tip] of arms){
   arm.rotation.set(-.91*(1-f)-.138*stroke*f,s*1.426*(1-f),s*(-.028+f*(.209+.914*stroke)),'YZX')
   tip.rotation.set(-.165*f*sin(beat+.43),-s*.062*(1-f),s*f*(-.149+.391*(1-glide)*sin(beat-.911)),'YZX')
  }
 }
 return {seat,face:0,eye:face,draw,duration:3.235}
}
