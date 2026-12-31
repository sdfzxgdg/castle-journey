// White Bay, seen from the jetty along -Z. All rigging is outside the
// 48 m passage. Neither the moorings nor the lights decide a crossing.
import * as T from '../vendor/three.module.min.js'
import {batch,sin,cos,tau} from '../sculpt.mjs.js'

const lacquer=0xbc3022,cream=0xffedbc,ink=0x233b42,brass=0xc7863f,sea=0x186467
const sides=[-1,1]
function mailboat(b,lamp){
 // Both faces carry a folded flap so a pilot turning back sees the seal.
 b.box(0,58.8,0,26,15.4,2.2,ink)
 b.box(0,58.8,0,24.7,14.2,2.54,cream)
 for(const s of sides){
  const z=s*1.35
  for(const x of sides){
   b.beam([x*12,65.5,z],[0,56.8,z],.57,lacquer,6)
   b.beam([x*12,52.1,z],[x*3,58.5,z],.32,brass,5)
  }
  b.beam([0,57.2,z],[0,57.2,s*2],2.43,lacquer,12)
  lamp.beam([0,57.2,s*2],[0,57.2,s*2.35],1.64,0xffca64,10)
  // Staggered feather tips and cross stays carry the two side balloons.
  for(let j=0;j<3;j++){
   const x=s*(24-j*2.95),y=62.8-j*3.2
   b.quad([12*s,y,0],[x,y+3,0],[x-2*s,y-.1,0],[12*s,y-3,0],j===1?brass:cream)
  }
  b.beam([s*10,66,0],[s*10,73.5,0],.42,ink)
  b.beam([s*12.5,62.4,0],[s*23.6,65.5,0],.54,brass)
  b.beam([s*22.4,64.6,0],[s*54,22,0],.42,ink)
 }
 // Fabric gas cell above the mailbag, with broad vermilion end panels.
 b.ell(0,77,0,17,9.6,9,cream,16,9)
 for(const s of sides)b.ell(s*11,77,0,6.8,7.55,7.12,lacquer,12,7)
}
function lantern(b,lamp,x,y){
 b.beam([x,y-3.5,0],[x,y+3.5,0],3.85,ink,8)
 for(const s of sides){
  b.beam([x,y+3.4*s,0],[x,y+5.1*s,0],4.43,brass,8,1.3)
  lamp.beam([x,y,s*3],[x,y,s*4.3],3.12,0xffb951,10,2.6)
 }
}
function aerostat(b,lamp,s){
 // Alternating cloth gores, compressed throat and a pair of basket lines.
 const x=57*s,stations=[[5.4,1.5],[9,4.3],[14,7.67],[18,8.4],[22,7.55],[25,5.12],[27.1,1.9],[27.3,.01]]
 for(let j=0;j<8;j++){
  let last
  for(const [y,r] of stations){
   const row=[]
   for(let k=0;k<=3;k++){
    const a=(j+k/3)*tau/8,w=r*(k===0||k===3?.94:1)
    row.push(b.pt(x+sin(a)*w,y,cos(a)*w,j%2?lacquer:cream))
   }
   if(last)b.band(last,row,false)
   last=row
  }
 }
 for(const v of sides)b.beam([x+v*7.38,14,0],[x+v*2.5,4,0],.32,ink)
 b.beam([x,4.8,0],[x,6.3,0],1.96,brass,8)
 lantern(b,lamp,x,0)
 // Lower catenary supports a row of small pennants and the keel light.
 let prev=[x,-4.4,0]
 for(let j=1;j<=10;j++){
  const a=j*tau/40,q=[x*cos(a),-4.4-50*sin(a),0]
  b.beam(prev,q,.36,ink,5,.36,false)
  if(j%2===0){
   const v=b.pt(...prev,ink)
   b.pt(...q,ink);b.pt((q[0]+prev[0])*.5+s*2,q[1]-5,1.5,j===6?cream:lacquer)
   b.idx.push(v,v+1,v+2)
  }
  prev=q
 }
 b.beam([x,6.2,0],[63*s,6.2,0],.46,brass)
}
function streamers(accent){
 // Both forked tails blow in the same direction. Two quadrature shapes
 // move just the fabric, keeping the eyelets and passage stationary.
 const b=batch(),wave=[[],[]]
 for(const s of sides){
  for(let j=0;j<10;j++){
   const col=j%3===1?cream:accent
   const point=(i,k)=>{
    const u=i/10-(i===10&&k===0?.15:0),phase=8*u
    for(let n=0;n<2;n++){
     const a=phase+n*tau/4
     wave[n].push(u*1.32*sin(a),u*2.45*cos(a),u*.97*cos(a))
    }
    return b.pt(s*63+10*u,6.2-19*u+k*(2.37-.63*u),-20*u-k*1.65,col)
   }
   b.band([-1,0,1].map(k=>point(j,k)),[-1,0,1].map(k=>point(j+1,k)),false)
  }
 }
 const g=b.geometry()
 g.morphTargetsRelative=true
 g.morphAttributes.position=wave.map(data=>new T.Float32BufferAttribute(data,3))
 g.boundingSphere.radius+=4
 return g
}
export function airmail(scene){
 const shell=batch(),bulbs=batch()
 mailboat(shell,bulbs)
 for(const s of sides)aerostat(shell,bulbs,s)
 lantern(shell,bulbs,0,-58.6)
 const shellGeo=shell.geometry(),lightGeo=bulbs.geometry()
 const paint=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x342619,shininess:18})
 const cloth=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const posts=[100,109].map((y,i)=>{
  const post=new T.Mesh(shellGeo,paint)
  post.name='白灣・低飛郵標 '+(i+1)
  post.position.set(6985,y,i?5030:5270)
  const light=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide})
  const tails=new T.Mesh(streamers(i?sea:lacquer),cloth)
  post.add(new T.Mesh(lightGeo,light),tails)
  scene.add(post)
  return {post,light,tails,done:null}
 })
 // A light canvas mailbag falls clear of the tail before the drogue fills.
 const satchel=batch()
 satchel.box(0,0,0,1.42,.99,.48,cream)
 for(const side of sides){
  satchel.box(side*.51,.02,0,.105,1.04,.52,lacquer)
  satchel.beam([side*.7,.46,.259],[0,-.04,.262],.047,ink)
 }
 satchel.ell(0,0,.28,.151,.155,.05,lacquer,9,5)
 const mail=new T.Mesh(satchel.geometry(),paint)
 const fabric=batch()
 for(let i=0;i<12;i++){
  const edge=(k,r,h)=>[cos(k*tau/12)*r,h,sin(k*tau/12)*r]
  const color=i%2?cream:lacquer
  const a=edge(i,1.87,3.36),b=edge(i+1,1.87,3.36),c=edge(i,.97,4.23),d=edge(i+1,.97,4.23)
  fabric.quad(a,b,d,c,color)
  fabric.quad(c,d,edge(i+1,.18,4.42),edge(i,.18,4.42),color)
  fabric.beam([0,.38,0],a,.025,brass,4)
 }
 const chute=new T.Mesh(fabric.geometry(),cloth);mail.add(chute);scene.add(mail)
 let age=4,u=0,v=0,drop=0,speed=0
 mail.visible=false
 function send(f,i,still){
  if(still||!f)return
  age=0;drop=f.y-1.72;u=sin(f.yaw);v=cos(f.yaw);speed=f.v
  // Release to the left or the right of the keel, with the aircraft's
  // forward momentum. Opening the drogue takes most of a second.
  const side=i?3.54:-3.54
  mail.position.set(f.x-2.38*u+side*v,drop,f.z-2.38*v-side*u)
  mail.rotation.y=f.yaw+Math.PI;mail.visible=true
 }
 function step(timeSeconds,completedCount,still,dt=0){
  if(mail.visible){
   age+=dt
   if(age>3.75||still)mail.visible=false
   else{
    const open=Math.min(1,Math.max(.001,(age-.56)/.53))
    chute.scale.setScalar(open)
    speed*=Math.exp(-dt*(.11+open*3.21))
    mail.position.x+=dt*(u*speed+cos(age*3.4))
    mail.position.z+=dt*v*speed
    mail.position.y=drop-4.9*Math.min(age,.92)**2-3.86*Math.max(age-.92,0)
    mail.rotation.z=sin(age*3.4)*.18
    mail.scale.setScalar(Math.min(1,(3.75-age)*1.6))
   }
  }
  for(let i=0;i<posts.length;i++){
   const p=posts[i],lit=completedCount>i
   if(lit!==p.done){
    p.done=lit
    p.light.emissive.setHex(lit?0x51ffe5:0x371700)
    p.light.color.setHex(lit?0x143937:0xffffff)
   }
   const wave=p.tails.morphTargetInfluences,t=still?0:timeSeconds*3.1+i
   wave[0]=sin(t);wave[1]=cos(t)
  }
 }
 step(0,0,true)
 return {step,send,dispose(){
  if(!posts.length)return
  for(const {post,tails,light} of posts){
   post.removeFromParent();tails.geometry.dispose();light.dispose()
  }
  posts.length=0
  mail.removeFromParent();mail.geometry.dispose();chute.geometry.dispose()
  shellGeo.dispose();lightGeo.dispose();paint.dispose();cloth.dispose()
 }}
}
