import * as T from '../vendor/three.module.min.js'
import {height,block} from '../atlas.mjs.js'
import {batch,random,naturalMaterial,clamp01} from '../sculpt.mjs.js'
import {immersed} from '../art/reef.mjs.js'
import {response} from '../echo-sea.mjs.js'
import {ancient,flex} from './pelagic.mjs.js'
import {umbrella} from './moon-jellies.mjs.js'
import {driftRoute} from '../sea-route104.mjs.js'

const X=8040,Z=4690,{sin,cos,hypot,max,min,atan2}=Math
export function outerReef(root,stone,noise){
 const bank=new T.Group()
 bank.name='東礁外環';root.add(bank)
 const rng=random(73104),leaf=immersed(naturalMaterial(noise,'leaf'),'frond')
 const {line,trim}=driftRoute({x:X,z:4492.7},{x:X,z:4672})
 // The two banks share the soundings. Shells grow on south-facing
 // ledges and fan corals branch away from the steepest faces.
 const rock=batch(),fans=batch(),buds=batch()
 function fan(x,y,z,a,r){
  function grow(base,angle,radius,n){
   const h=radius*(.86+.3*rng()),w=h*sin(angle)
   const top=[base[0]+w*cos(a),base[1]+h*cos(angle),base[2]+w*sin(a)]
   fans.beam(base,top,.091*radius,n>1?0xb13c43:0xf68952,5,.067*radius)
   if(!n){buds.ell(...top,.086,.127,.076,0xffc490,5,3);return}
   for(const side of [-1,1])grow(top,angle+side*(.24+rng()*.46),radius*.76,n-1)
  }
  grow([x,y,z],.09,r,3)
 }
 for(let k=87;k<432;k+=13+rng()*8){
  const p=line.at(k),q=line.at(k+1)
  for(const side of [-1,1]){
   const radius=side*(16+13*rng()),x=p.x-X+(q.z-p.z)*radius,z=p.z-Z-(q.x-p.x)*radius
   if(line.near({x:X+x,z:Z+z}).offset<13)continue
   const floor=height(X+x,Z+z),top=min(-8,max(floor+2,-trim(k)-8+16*rng()))
   if(floor> -12||top-floor<2)continue
   const w=3.1+rng()*3.8,h=top-floor
   const n=max(2,Math.ceil(h/7))
   for(let j=0;j<n;j++){
    const size=w*(1.05-.31*j/n),rise=h/n
    rock.ell(x+.38*sin(j),floor+rise*(j+.34),z,size,rise*.91+1,size*.89,j%3?0x3c6271:0x3c7c78,10,6,j*.21,.11)
   }
   const crown=top+h/n*.25+1
   block(X+x,Z+z,w*1.04,floor-2,crown)
   for(let j=0;j<8;j++){
    const a=j*2.4,d=w*(.13+.46*rng()),u=x+cos(a)*d,v=z+sin(a)*d
    const base=crown-.35-1.45*d/w
    rock.ell(u,base,v,1.1,.46,1.44,j%3?0xc07b57:0xd4a05f,8,4,a,.07)
    if(j%3===0){fan(u,base,v,a,1.04+.92*rng());continue}
    for(let b=0;b<4;b++){
     const angle=a+b*.83,length=1.67+4.13*rng()
     function strand(i,s){
      const t=i/7,off=t*(1.06+.36*sin(5*t+a)),w=s*(.1+.22*sin(t*3.1))*(1-t*t)
      return [u+off*cos(angle)+w*sin(angle),base-.19+length*t,v+off*sin(angle)-w*cos(angle)]
     }
     for(let j=0;j<7;j++)fans.quad(strand(j,-1),strand(j,1),strand(j+1,1),strand(j+1,-1),b%2?0x308567:0x6aab68)
    }
   }
  }
 }
 rock.attach(bank,stone,'東礁層岩')
 fans.attach(bank,leaf,'流動海扇')
 buds.attach(bank,new T.MeshBasicMaterial({vertexColors:true}),'橘珊瑚尖')
 const bells=new T.InstancedMesh(umbrella(false),new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.73,depthWrite:false,side:T.DoubleSide}),26)
 bells.name='水母浮庭';bells.frustumCulled=false;bank.add(bells)
 const glass=Array.from({length:bells.count},(_,i)=>{
  const k=96+rng()*80,p=line.at(k)
  return [p.x-X,-trim(k)+10*rng()-3,p.z-Z+(i%2?-1:1)*(4+9*rng()),.57+rng()*1.15]
 })
 const obj=new T.Object3D(),hue=new T.Color(),shell=ancient().geometry()
 const migration=Array.from({length:5},(_,i)=>{
  const phase={value:0},m=new T.Mesh(shell,flex(2,phase))
  m.name='洄游盾甲魚';bank.add(m)
  m.scale.setScalar(.87+i*.123)
  return {m,phase}
 })
 return (t,p,quality)=>{
  const px=p.x-X,pz=p.z-Z
  bank.visible=px>5&&px<395&&pz> -330&&pz<118
  if(!bank.visible)return
  const avoid=(x,y,z)=>clamp01((13-hypot(px-x,pz-z,p.y-y))/8)
  bells.visible=hypot(px-135,pz+168)<121
  if(bells.visible){
   bells.count=quality?26:16
   for(let i=0;i<bells.count;i++){
    const [u,v,w,r]=glass[i],a=t*.32+i
    const x=u+1.8*sin(a),y=v+1.84*cos(a*.67),z=w+1.2*cos(a)
    const signal=response(t,x,y,z),pulse=sin(t*2.5+i)*.112
    const up=avoid(x,y,z)
    obj.position.set(x,y+signal*2.1,z+(i%2?-1:1)*up*4.3)
    obj.rotation.set(.11*sin(a),a*.23,.16*cos(a))
    obj.scale.set(r*(1-pulse),r*(1+pulse),r*(1-pulse))
    obj.updateMatrix();bells.setMatrixAt(i,obj.matrix)
    bells.setColorAt(i,hue.setRGB(1+signal,1+signal*1.8,1+signal*1.3))
   }
   bells.instanceMatrix.needsUpdate=true;bells.instanceColor.needsUpdate=true
  }
  migration.forEach(({m,phase},i)=>{
   const a=t*.12+.79*i,k=311+39*cos(a),u=line.at(k),v=line.at(k+1)
   const dx=v.x-u.x,dz=v.z-u.z,r=4.3*sin(a)
   const x=u.x-X+dz*r,z=u.z-Z-dx*r
   m.visible=hypot(px-x,pz-z)<(quality?106:78)
   if(!m.visible)return
   const y=-trim(k)+4+1.8*sin(a*2)-i*1.3
   const signal=response(t,x,y,z),rise=avoid(x,y,z)*7.1
   phase.value=t+i*.49+.34*signal
   m.position.set(x,y+rise+3.4*signal,z)
   m.rotation.set(-.17*cos(a*2)-.18*signal,atan2(dx,dz)+atan2(4.3*cos(a),-39*sin(a)),.19*sin(a)+signal*.41,'YXZ')
  })
 }
}
