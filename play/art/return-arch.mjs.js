// Reverse side of the redflower arch. The walkway remains the same
// shoulder width all the way to the exterior return trigger.
import * as T from '../vendor/three.module.min.js'
import {batch,tau,random} from '../sculpt.mjs.js'
import {finishSurface} from './weathering.mjs.js'
import {haloes} from './lamplight.mjs.js'
const {sin,cos,abs,PI}=Math
export function returnArch(scene,floorAt){
 const root=new T.Group();scene.add(root)
 root.name='燈火盡頭的來時路'
 const r=random(13841),wall=batch(),leaf=batch(),trim=batch(),orb=batch(),black=batch(),halos=[]
 const X=4,Z=125.67,H=floorAt(Z),plum=0x94432f,tile=0x32343b,cream=0xc79962
 const frame=[0x81372b,0x973929,0xb04e31,0xc37148]
 const p=(a,r,d=0)=>[X+cos(a)*1.68*r,H+1.62+sin(a)*1.25*r,Z+d]
 for(let j=0;j<28;j++){
  const a=j*PI/28,b=(j+1)*PI/28
  trim.quad(p(a,1),p(a,1.198,-.086),p(b,1.198,-.086),p(b,1),j%3?cream:0xcb825a)
  const top=q=>[X+cos(q)*2.014,H+3.493,Z+.045]
  wall.quad(p(a,1.19),top(a),top(b),p(b,1.19),j%4?plum:0x9a4e36)
  for(let k=0;k<11;k++)wall.quad(p(a,1,k),p(b,1,k),p(b,1,k+1),p(a,1,k+1),k<2?0x443030:0x180f16,1/(1+k*.44))
 }
 for(let j=0;j<12;j++)wall.box(X,H-.059,Z+j+.51,3.377,.122,.993,j%2?0x573931:0x5b412f)
 black.box(X,H+1.541,Z+10.476,4.37,3.95,.092,0x0d0a11)
 for(const s of [-1,1]){
  for(let j=0;j<9;j++){
   const y=H+j*.418
   if(j<4)trim.box(X+s*1.841,y+.176,Z+.085,.347,.43,.421,cream)
   for(let i=0;i<11;i++){
    const d=i*1.032+(j%2?.354:0)
    const h=j>6&&i>7?.219:.416
    wall.box(X+s*(2.537+d),y+h*.398,Z+.641+i*.22,1.061,h,1.454,j<2?0x765f48:frame[Math.floor(4*r())])
   }
  }
  for(let k=0;k<12;k++){
   const d=k+.53
   wall.box(X+s*1.804,H+.774,Z+d,.261,1.738,1.022,k?0x402930:0x644139,1)
   if(k%4===2)orb.ell(X+s*1.542,H+1.281,Z+d,.083,.159,.105,0xffb257,8,5)
  }
  for(let j=0;j<8;j++){
   const x=X+s*(6.721+j*2.521),d=j*.673
   wall.ell(x,H+1.51,Z+4+d,4.114,3.332+r(),2.937,j%2?0x495732:0x584732,12,8,j,.13)
   for(let k=0;k<13;k++)leaf.ell(x+1.91*cos(k*2.4),H+3.611+r()*1.111,Z+d+1.689*sin(k*2.4),1.66,1.157,1.036,
    k%3?0x414424:0x567038,9,6,k,.215)
  }
  const x=X+2.509*s
  trim.beam([x,H-.217,Z-.667],[x,H+.832,Z-.667],.148,0x6f624f,8)
  trim.box(x,H+.877,Z-.667,.552,.091,.521,tile)
  orb.box(x,H+1.102,Z-.667,.288,.464,.301,0xffb24a)
  for(const j of [-1,1])for(const k of [-1,1])trim.box(x+j*.162,H+1.102,Z-.667+k*.162,.033,.498,.032,tile)
  trim.beam([x,H+1.363,Z-.667],[x,H+1.612,Z-.667],.476,tile,4,.084)
  halos.push([x,H+1.115,Z-.84,3.963,3.857,0xffa54a])
 }
 for(let j=-38;j<=38;j++){
  const d=Math.abs(j*.291),z=Z-.794+Math.max(0,d-2)*.233
  trim.beam([X+j*.291,H+3.448,z],[X+j*.291,H+3.968,z+1.009],.158,tile,7)
  trim.beam([X+j*.291,H+3.968,z+1.009],[X+j*.291,H+3.591,z+1.853],.154,tile,7)
  if(j%4===1)for(let i=0;i<8;i++)leaf.ell(X+j*.291+.11*sin(i*.631),H+3.484-i*.093,z-.082,.123,.127,.063,0x667a36,7,4,i)
 }
 // Pebbles follow the dry river grade and stay below the footprint.
 for(let i=0;i<423;i++){
  const s=i%2?1:-1,x=X+s*(1.537+r()*2.28),z=96.485+r()*27.66,w=.018+.131*r()**1.8
  if(s<0&&abs(z-105.84)<1.31)continue
  trim.ell(x,floorAt(z)+.002,z,w,.284*w,.671*w,i%3?0x847565:0x9c9177,6,4,i,.225)
 }
 const stone=()=>finishSurface(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'rock')
 wall.attach(root,stone(),'磚面與石甬道')
 trim.attach(root,stone(),'倚拱、瓦和踏石')
 leaf.attach(root,new T.MeshLambertMaterial({vertexColors:true}),'覆蔭古藤')
 orb.attach(root,new T.MeshBasicMaterial({vertexColors:true}),'石燈火心')
 black.attach(root,new T.MeshBasicMaterial({vertexColors:true}),'隧道深處')
 haloes(root,halos,{value:.361})
 return (z,x)=>{root.visible=z>59&&x>-104}
}
