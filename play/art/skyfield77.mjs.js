import {batch,random,tau,cos,sin,PI} from '../sculpt.mjs.js'
import {ashlar} from './sky-ashlar.mjs.js'
import {lampGarden,garden77} from './skyfield77-garden.mjs.js'

// Everything has an architectural owner. Reuse the two lift coordinate
// frames so the arch still lines up through the live reverse portal.
const sand=0xe7d4aa,shadow=0x75664b,oil=0x345049,copper=0x498477,gold=0xd8a45b
export function lampLens77(glass,x,z){
 // Fluted glass, cooler and thicker close to the brass foot. Build it
 // in the original light batch so the established dusk curve still applies.
 let prev
 for(const [h,r,c] of [[1.41,.159,0x539387],[1.507,.184,0x83dccc],[1.628,.198,0xffeac0],
   [1.715,.196,0xfff8cd],[1.846,.157,0xffd283],[1.944,.107,0xd98944]]){
  const row=[]
  for(let j=0;j<20;j++){
   const a=j*tau/20,d=j%2?r:r-.008
   row.push(glass.pt(x+cos(a)*d,h,z+sin(a)*d,c,j%2?1.06:.818))
  }
  if(prev)glass.band(prev,row)
  prev=row
 }
}
function layer(T,frame,z,distance,name){
 const lod=new T.LOD(),near=new T.Group()
 lod.position.z=z;near.position.z=-z
 lod.name='月泉・'+name
 lod.addLevel(near,0);lod.addLevel(new T.Group(),distance,.085)
 frame.add(lod)
 return near
}
export function fitLift77(T,room,scale){
 const gate=layer(T,room,0,89,'兩面門券'),face=batch(),bronze=batch()
 const alloy=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.57,metalness:.36})
 const lime=ashlar('pier')
 archMouldings(face,bronze,scale===1)
 face.attach(gate,lime,'券眉、滴水與托臂',true)
 bronze.attach(gate,alloy,'封邊與鉚釘')
 if(scale!==1)return
 const approach=layer(T,room,14,69,'航燈與嵌石'),feet=batch(),brass=batch(),contact=batch()
 const rand=random(770259)
 for(const s of [-1,1])for(let i=0;i<4;i++){
  const x=s*4,z=5+i*6
  lantern(feet,brass,contact,x,z)
 }
 compass(feet,brass,rand)
 feet.attach(approach,lime,'切角燈座與嵌片')
 brass.attach(approach,alloy,'花窗銅燈與測風盤')
 const ao=contact.attach(approach,new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false}),'石礎遮蔭')
 const g=ao.geometry,src=g.attributes.color,rgba=new Float32Array(src.count*4)
 for(let i=0;i<src.count;i++)rgba.set([.067,.049,.029,src.getX(i)],4*i)
 g.setAttribute('color',new T.BufferAttribute(rgba,4));ao.receiveShadow=false
 lampGarden(T,gate,approach,rand)
 const court=new T.Group()
 // The garden axis follows the radius of the island. The gate follows
 // the landing approach. These axes are not exactly parallel.
 court.rotation.y=Math.atan2(363,670)-Math.atan2(19,35)
 court.position.z=Math.hypot(19,35);room.add(court)
 garden77(T,layer(T,court,0,278,'拱上古根'),layer(T,court,0,121,'雨庭'),layer(T,court,52,113,'海風欄'),rand)
}
function archMouldings(stone,metal,lower){
 for(const sign of [-1,1]){
  const z=sign===1?2.25:-2.23
  const at=(a,r,t)=>[cos(a)*r,4.258+sin(a)*(r-.437),z+sign*t]
  // The stepped drip mould sits on the outside edge of each voussoir.
  for(let j=0;j<30;j++){
   const a=j*PI/30+.001,b=(j+1)*PI/30-.001
   const outline=[[4.033,-.012],[4.048,.071],[4.092,.121],[4.173,.126],[4.21,.066],[4.161,-.06]]
   const stoneColor=j%3===2?0xd5b988:sand
   for(let k=0;k<outline.length-1;k++){
    const f=outline[k],h=outline[k+1]
    stone.quad(at(a,...f),at(b,...f),at(b,...h),at(a,...h),stoneColor,[.46,.78,1,.84,.75][k])
   }
   for(const t of [a,b]){
    stone.quad(at(t,...outline[0]),at(t,...outline[1]),at(t,...outline[2]),at(t,...outline[3]),shadow)
    stone.quad(at(t,...outline[0]),at(t,...outline[3]),at(t,...outline[4]),at(t,...outline[5]),shadow)
   }
   if(sign<0&&j%3===1)metal.beam(at((a+b)/2,3.831,-.01),at((a+b)/2,3.831,.061),.087,gold,8,.052)
  }
  for(const side of [-1,1]){
   const x=side*3.846
   for(const [h,w,t,c] of [[.176,.739,.71,shadow],[.27,.646,.63,sand],[4.13,.72,.642,sand],[4.216,.808,.725,0xd4b17b]]){
    stone.box(x,h,z-sign*.26,w,.084,t,c)
   }
   // A bronze spandrel brace links each wheel axle to the capital.
   if(sign>0){
    metal.beam([x,4.23,2.31],[side*4.26,6.46,2.29],.075,oil,7,.087)
    metal.beam([side*4.26,6.46,2.28],[side*4.94,6.46,2.28],.075,gold,7)
    for(let k=0;k<2;k++){
     const u=side*(4.26+k*.68),h=1.68+.514*k,z=2.198
     const sleeve=(a,b,d,e,c)=>metal.beam([u,a,z],[u,b,z],d,c,12,e)
     sleeve(.561,.646,.198,.302,oil)
     sleeve(.646,.716,.302,.281,gold)
     sleeve(h-.112,h-.052,.281,.302,copper)
     sleeve(h-.052,h+.022,.302,.299,gold)
     sleeve(h+.022,h+.14,.297,.147,oil)
     sleeve(h+.14,h+.217,.15,.124,gold)
     for(let j=-1;j<=1;j++){
      const t=j*.839
      const P=y=>[u+sin(t)*.273,y,z+cos(t)*.273]
      metal.beam(P(.713),P(h-.078),.024,0xb0894d,6)
      metal.beam(P(.776),P(.836),.041,gold,6)
     }
     // The two guides are fixed to the collar, not left next to it.
     for(const dir of [-1,1]){
      metal.beam([u+dir*.247,h-.039,z],[u+dir*.357,h-.039,z],.046,oil,6)
      metal.beam([u+dir*.357,h-.1,z],[u+dir*.357,h+.02,z],.052,0xc2965e,6)
     }
    }
   }
   if(!lower||sign<0)continue
   const u=side*4.8
   // A corbel supports the crown cap against the face of the gate.
   for(let j=0;j<4;j++){
    const width=2.62+j*.237
    stone.box(u,9.069+j*.186,0,width,.178,3.953+j*.16,j===2?shadow:sand)
   }
   stone.box(u,10.703,0,3.667,.154,4.488,sand)
  }
 }
}
function lantern(stone,metal,ao,x,z){
 // Cut stone transitions into a round drum on the original square
 // foot. All growth and metalwork stay below the swift's open corner.
 const p=(a,r,h)=>[x+r*cos(a),h,z+r*sin(a)]
 const ring=(b,h,H,r,R,c,n=12)=>b.beam([x,h,z],[x,H,z],r,c,n,R,false)
 ring(stone,.192,.246,.545,.512,0xc6ad80)
 ring(metal,.332,.362,.446,.459,oil)
 ring(metal,.361,.39,.459,.431,gold)
 ring(metal,.975,1.015,.416,.431,oil)
 ring(stone,1.103,1.148,.515,.548,sand)
 // The square landing for the birds bears on a bevelled octagon; the
 // arrises lie inside the corners of the original stone.
 const edge=(d,y)=>[[-.75,-1],[.75,-1],[1,-.75],[1,.75],[.75,1],[-.75,1],[-1,.75],[-1,-.75]]
  .map(([u,v])=>[x+u*d,y,z+v*d])
 const profile=[edge(.394,1.068),edge(.523,1.157),edge(.568,1.185),edge(.568,1.228),edge(.514,1.257)]
 for(let k=0;k<profile.length-1;k++)for(let j=0;j<8;j++){
  const h=profile[k],q=profile[k+1],i=(j+1)%8
  stone.quad(h[j],h[i],q[i],q[j],k===2?0xcfb47e:sand,[.61,.71,1,1.09][k])
 }
 ring(metal,1.419,1.45,.239,.244,oil)
 ring(metal,1.45,1.465,.244,.228,gold)
 ring(metal,1.897,1.929,.207,.247,oil)
 for(let j=0;j<8;j++){
  const a=j*PI/4,b=a+PI/4,t=(a+b)/2
  // Slender bow-shaped wires follow the fluted lens.
  let last=p(a,.224,1.456)
  for(let k=1;k<=4;k++){
   const angle=a+k*PI/16,next=p(angle,.218,1.456+.101*sin(k*PI/4))
   metal.beam(last,next,.009,gold,4,.009,false);last=next
  }
  metal.quad(p(a,.299,1.979),p(t,.337,1.951),p(t,.14,2.096),p(a,.096,2.111),j%2?copper:0x52736a)
  metal.quad(p(t,.337,1.951),p(b,.299,1.979),p(b,.096,2.111),p(t,.14,2.096),oil)
  metal.beam(p(t,.331,1.957),p(t,.106,2.112),.013,gold,4,.007,false)
  const lo=p(t,.411,.478),hi=p(t,.394,.837),rib=p(t,.434,.676)
  for(const dir of [-1,1]){
   const mid=p(t+.125*dir,.407,.688)
   metal.quad(rib,lo,mid,hi,dir>0?gold:0xa07343)
  }
 }
 let prev
 for(const [r,f] of [[.488,.71],[.556,.45],[.794,.13],[1.067,0]]){
  const row=[]
  for(let i=0;i<24;i++){
   const a=tau*i/24,d=r/Math.pow(cos(a)**8+sin(a)**8,1/8)
   row.push(ao.pt(...p(a,d,.0395),0xffffff,f))
  }
  if(prev)ao.band(prev,row)
  prev=row
 }
}
function compass(tiles,metal,rng){
 // Inlaid stone wind rose. Scuffed tips, split compass points and a
 // turned brass rim link the existing landing rails without a new step.
 const x=0,z=16.89
 const p=(a,r,h=.043)=>[x+sin(a)*r,h,z+cos(a)*r]
 const col=[0xf6d8a1,0x9d7751,0x83a99a,0x377468,0xe7bc76]
 const tri=(g,a,b,c,t,f)=>g.idx.push(g.pt(...a,t,f),g.pt(...b,t,f),g.pt(...c,t,f))
 for(let j=0;j<48;j++){
  const a=tau*j/48+.0021,b=tau*(j+1)/48-.0021
  const tint=col[j%6===2?3:j%3],f=.82+.24*rng()
  const edge=2.038+.01*rng(),h=.0425+.003*rng()
  tiles.quad(p(a,1.877,h),p(a,edge,h),p(b,edge,h),p(b,1.877,h),tint,f)
  for(const r of [1.877,edge])tiles.quad(p(a,r,.006),p(a,r,h),p(b,r,h),p(b,r,.006),shadow)
  for(const r of [.323,1.84,2.055]){
   metal.quad(p(a,r,.048),p(a,r+.025,.048),p(b,r+.025,.048),p(b,r,.048),gold)
  }
  if(j%3===0){
   const angle=a-.0021,rad=j%6===0?1.746:.964
   const A=p(angle,.367,.046),B=p(angle,rad,.046)
   tri(tiles,A,p(angle-.167,.696,.046),B,j%6===0?0xfce2af:copper,1)
   tri(tiles,A,B,p(angle+.167,.696,.046),j%6===0?0x357465:0xd5a452,.94)
   metal.quad(p(angle-.01,.37,.047),p(angle-.006,rad,.047),p(angle+.006,rad,.047),p(angle+.01,.37,.047),gold)
  }
 }
 metal.beam([0,.007,z],[0,.044,z],.32,oil,24,.304)
 metal.beam([0,.044,z],[0,.054,z],.208,gold,16,.15)
}
