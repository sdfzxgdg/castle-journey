import {shoalRange} from './inhabitants/pelagic.mjs.js'
import {reefs,immersed} from './art/reef.mjs.js'
import * as T from './vendor/three.module.min.js'
import {height,block} from './atlas.mjs.js'
import {random,sin,cos,max,min,hypot,tau,batch,clamp01} from './sculpt.mjs.js'
// The channel descends between two living walls, towards the open north
// arch. Columns and anemones are anchored to the real seabed, in metres.
export function tideRun(root,stone,lit,fishMesh){
 const r=random(8153),walls=batch(),garden=batch(),glow=batch(),X=root.position.x,Z=root.position.z
 const ribs=[],plates=[]
 const rock=[0x324e65,0x254950,0x355474,0x2c6071,0x295657]
 const reds=[0xc35c43,0xf9a960,0xebab7b,0xd77993,0xa24462]
 const pick=a=>a[(a.length*r())|0]
 function fan(x,y,z,sz,a){
  const co=pick(reds)
  const p=(n,h,i)=>[x+sz*(n*cos(a)+i*sin(a)),y+sz*h,z+sz*(i*cos(a)-n*sin(a))]
  for(let j=-3;j<=3;j++){
   const v=j*.292,R=.36+cos(v)*.25+r()*.24
   const m=p(.48*v,.28,.04*sin(j)),b=p(.71*v,R,.063*cos(j))
   garden.beam(p(0,-.04,0),m,.056*sz,co,5,.037*sz)
   garden.beam(m,b,.041*sz,co,5,.023*sz)
   for(let side of [-1,1]){
    const c=p(.83*v+side*.079,R+.18+r()*.21,.1*r())
    garden.beam(b,c,.028*sz,co,5,.016*sz)
    glow.ell(...c,.039*sz,.068*sz,.043*sz,co,5,3)
   }
  }
 }
 for(let sign of [-1,1])for(let i=0;i<12;i++){
  const z=-180+8.34*i+r()*3.5,x=sign*(22+11*r()+.033*abs(z+142))
  const b=height(X+x,Z+z),top=-16-22*(i/11)-8*r()-5*sin(i*1.3+sign)
  if(top-b<13)continue
  const w=6+5*r(),h=top-b,col=pick(rock)
  const crest=[x,top,z],base=[x+sign*4,b-4,z-.4*w]
  walls.beam(base,crest,w*1.31,col,11,w*.54)
  ribs.push(['Granite'+(13+i%3),x,top-1.82,z,w*.73,w*.67,w*.81,col,i,.14,-.11])
  block(X+x,Z+z,w*.93,b-2,top+w*.45)
  for(let j=1;j<6;j++){
   const y=top-j*h*.137,u=x-sign*w*(.57+.028*j),v=z+w*(r()-.43)
   const l=2.3+r()*3.6
   plates.push(['Plate'+(i+j)%3,u,y-.57,v,l,.89+r()*1.67,l*.97,pick([0x5cae92,0x7f93df,0xe49f8a,0xadcc8a]),i+.76*j,.22*sin(i),.14*cos(j)])
   if(j<4)fan(u+sign*.64,y+.25,v,1.04+r()*2.66,sign*.92+r()*.6)
  }
  for(let j=0;j<12;j++){
   const a=j*2.4,u=x+w*.39*sin(a),v=z+w*.43*cos(a),L=1+r()*4.8
   const A=[u,top-.64,v],B=[u+.39*sin(a),top+L,v+.51*cos(a)]
   garden.beam(A,B,.24+L*.08,i%3?0x167467:0x62a883,6,.07)
   glow.ell(...B,.12,.22,.14,0x65dcad,6,3)
  }
 }
 function abs(x){return Math.abs(x)}
 // A broken sea road runs along the old west shore then reappears
 // behind the arch. Each span has a retaining bank seated on the actual
 // shelf, rather than a ribbon floating over it. The open axis is never
 // narrower than the 17 metre pier lane of the palace.
 const reef=random(542971),stonework=batch(),leaves=batch()
 const edge=[0x837b72,0x84908a,0xa99d86,0x667b78],asphalt=[0x4f6464,0x5b6663,0x4d6668]
 function slab(side,centre,level,z,width,L,slope,seed){
  const section=(s,v,h)=>{
   const d=(v+.039*sin(1.14*s+seed))*L
   return [centre+side*(width*s+.18*sin(z+d*.31)),level+d*slope+h-.16*s,z+d]
  }
  const A=(s,v)=>section(s,v,.063*sin(.62*seed+s*1.73))
  const B=(s,v)=>{
   const q=section(s*1.27,v,0);q[1]=min(level-1.46,height(X+q[0],Z+q[2])-1.04);return q
  }
  for(const sign of [-1,1]){
   walls.quad(B(sign,-1),A(sign,-1),A(sign,1),B(sign,1),edge[seed%4],.94)
   walls.quad(B(-1,sign),B(1,sign),A(1,sign),A(-1,sign),edge[seed%4],.79)
  }
  for(let j=0;j<3;j++){
   const a=-1+j*2/3,b=a+2/3
   stonework.quad(A(a,-1),A(b,-1),A(b,1),A(a,1),asphalt[(j+seed)%3],.94)
  }
  for(const s of [-.884,.871])if(reef()>.19)
   stonework.quad(section(s,-.94,.138),section(s+.068,-.94,.138),section(s+.068,.81,.138),section(s,.81,.138),0xcab38a)
  const base=height(X+centre,Z+z)
  const end=level+L*abs(slope)
  block(X+centre,Z+z,width*1.15,base-1.21,end+.25)
  if(reef()>.46){
   const h=.69+reef()*.74,post=section(-.814,.42,.01),cap=section(-.814+reef()*.21,.54,h)
   stonework.beam(post,cap,.162,0x958975,7,.117)
   stonework.ell(...cap,.181,.123,.19,0xdaa55b,7,4)
   block(X+post[0],Z+post[2],.45,post[1]-.24,cap[1]+.13)
   if(reef()>.5)fan(post[0]+side*.55,post[1]-.045,post[2],.61+1.09*reef(),.1+1.24*reef())
  }
  for(let j=0;j<7;j++){
   const p=section(.552+reef()*.38,reef()*2-1,-.011),w=.37+reef()*.59
   walls.ell(...p,w,.31*w,.57*w,edge[j%4],6,3,j,.19)
   if(j>2)continue
   const h=1.36+reef()*1.66,a=reef()*tau
   const weed=(k,s)=>[p[0]+s*.133*cos(a)*sin(k*3.14)+k*.56,p[1]+k*h-.03,p[2]+.1*k+s*.112*sin(a)+.24*sin(k*3.8+a)]
   for(let i=0;i<6;i++)leaves.quad(weed(i/6,-1),weed(i/6,1),weed((i+1)/6,1),weed((i+1)/6,-1),j%2?0x46a797:0x68b587,.66+.1*i)
  }
 }
 for(const [side,z0,count] of [[-1,-178,13],[1,-85,8]]){
  const course=z=>side*(12.2+.94*cos(z*.135)+.48*sin(z*.18))
  const road=z=>height(X+course(z),Z+z)+4.17+1.43*cos(.061*z)+.46*sin(.146*z)
  for(let j=0;j<count;j++){
   const z=z0+j*3.95
   if(j===5||j===10)continue
   const width=1.74+reef()*.25
   slab(side,course(z),road(z),z,width,1.88+reef()*.18,(road(z+2)-road(z-2))*.25,j)
  }
 }
 stonework.attach(root,stone,'沉沒的沿海道路')
 leaves.attach(root,immersed(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'frond'),'路堤海帶')
 const ridges=reefs(root,ribs,plates)
 walls.attach(root,stone,'潮溝岩脈');garden.attach(root,stone,'南海扇林');glow.attach(root,lit,'螢光珊瑚')
 // Separate shoals, each following an elongated current. Keep clear of
 // the hull and bank away from it, no forced steering of the player.
 const n=126,shoal=new T.InstancedMesh(fishMesh.geometry,fishMesh.material,n)
 const node=new T.Object3D(),shape=Array.from({length:n},(_,i)=>[r()*13,r()*3.4-1.7,r()*8-4,.38+.33*r(),i%3])
 shoal.frustumCulled=false;root.add(shoal)
 const silver=shoalRange(root,shoal)
 return (t,p,quality)=>{
  ridges(hypot(p.x-X,p.z-Z+131),192)
  shoal.visible=hypot(p.x-X,p.z-Z+131)<168
  if(!shoal.visible){silver(p,false);return}
  shape.forEach(([a,b,c,s,k],i)=>{
   const u=(t*(.116+k*.014)+k*2.26+.012*a),shift=sin(u),run=cos(u)
   let x=(7.41+.28*c)*run+1.01*cos(5*u)+c*.74,z=-132+60*shift+a-5
   let y=-28-14*shift+b+1.25*cos(3*u+k)+.57*sin(t*1.42+i*.7)
   const dx=x+X-p.x,dz=z+Z-p.z,dy=y-p.y,d=hypot(dx,dy,dz)
   const avoid=clamp01(1-d/8),swerve=avoid*avoid*(3-2*avoid)
   x+=4.5*Math.tanh(.67*dx+.16*sin(i))*swerve;y+=swerve*(i%2?2.5:-1.7)
   node.position.set(x,y,z)
   node.rotation.set(.216*run,Math.atan2(-7.4*shift,60*run)+.19*sin(i+t*5.8),.18*cos(u),'YXZ')
   node.scale.setScalar(s);node.updateMatrix();shoal.setMatrixAt(i,node.matrix)
  })
  silver(p,true,quality)
 }
}
