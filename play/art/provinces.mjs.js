import {kilns} from './foundry.mjs.js'
import {slide52} from './snow52-relief.mjs.js'
import {cayOpen52} from './cay52-relief.mjs.js'
import {dryLane,forgeLane,snowLane} from '../ore-topology.mjs.js'
import * as T from '../vendor/three.module.min.js'
import {pins} from '../routes.mjs.js'
import {height,waterY,collision} from '../atlas.mjs.js'
import {batch,sin,cos,random,hypot,abs,min,max,PI,tau,shade} from '../sculpt.mjs.js'
import {plantation,talus} from './canopy.mjs.js'
import {finishSurface} from './weathering.mjs.js'
import {field} from './verge.mjs.js'

// The atlas stays authoritative. Every crop, scree fan and retaining bank is
// sampled against the two terrain triangles, including the windy side of a
// slope. All large piles stay on the solid side of an existing obstacle.
const {floor,sqrt}=Math
const warm=0x76503a,rail=0x423d39,frost=0xe7eaf1
export function provinces(scene,soil){
 const stone=finishSurface(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'rock')
 const beam=finishSurface(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'town')
 const runs=[]
 for(const id of [0,1,2,3,6,10,12,13,14,15,18,19,20]){
  const [name,X,Z]=pins[id],H=(x,z)=>height(X+x,Z+z),r=random(9710+5353*id),pick=a=>a[floor(a.length*r())]
  const root=new T.Group();root.position.set(X,0,Z);scene.add(root);root.name=name+'・地表'
  const edges=batch(),green=[],rock=[],small=[],scatter={},grass=0x94ac4d
  const dust=(x,z,w,d=.71*w,k=.46)=>soil.paint(X+x,Z+z,w,d,k)
  const dry=(x,z,u=.04)=>H(x,z)>waterY(X+x,Z+z)+u
  function clump(x,z,l,h,c,style='grass',wet=.02){
   if(!dry(x,z,wet))return
   const y=H(x,z)
   if(abs(y-H(x+l*.55,z))>.46*h||abs(y-H(x,z+l*.55))>.52*h)return
   ;(scatter[style]??=[]).push([x,y-.028,z,l,h,l*(.61+.45*r()),c,tau*r()])
  }
  function outcrop(x,z,w,h,c,ang,rubble=false){
   if(id===10&&snowLane(x,z)<12.8+w)return
   const y=H(x,z),grade=(H(x+w*.48,z)-H(x-w*.48,z))/w
   if(!dry(x,z,-.59)||abs(grade)>1.96&&h<.81*w)return
   const kind=rubble?'Chalk'+(9+floor(r()*4)):'Granite'+(13+floor(r()*3))
   const a=[kind,x,y-h*(.36+.21*r()),z,w,h,w*(.58+.24*r()),c,ang,.21*(r()-.5),min(.48,max(-.48,grade*.39))]
   if(w>1.24){rock.push(a);dust(x,z,w*1.12,w*.91,.55)}
   else small.push(a)
  }
  function hedge(x,z,w,h,c,fall=0,flower=false){
   if(!dry(x,z,.13))return
   const y=H(x,z)
   green.push(['Hedge',x,y-.29*h,z,w,h,w*.77,c,tau*r(),0,fall])
   if(flower)green.push(['Blossom',x+w*.26,y+h*.18,z+w*.24,w*.84,h*.76,w*.69,0xffbdad,tau*r()])
   if(w>1.1)dust(x,z,w,w*.84,.47)
  }
  if(id===1){
   // Clover and hay break at the mown taxiway and on the line of travel.
   for(let i=0;i<146;i++){
    let x,z
    const u=178-356*r(),v=(25+17*r())*(i%2?1:-1)
    x=.5*u+.866*v;z=.5*v-.866*u
    const butter=i%4===1,color=pick([0x718634,0x99ac47,0xcfc45a,0xb69136])
    for(let k=0;k<11;k++){
     const a=x+sin(k*2.4)*r()*11,b=z+cos(k*2.4)*r()*4.3
     if(id===1&&abs(.866*a+.5*b)<23)continue
     clump(a,b,1.05+r()*1.21,.31+.45*r(),color)
     if(butter&&k<4)clump(a+.18,b,.94,.76,0xffebcd,'bloom')
    }
   }
   // Keep the source rolls intact on both sides. The old patch generator
   // predates the flag walk, grating and trolley tracks, and mixed high
   // barley through them. Put only the tufts outside the machinery back.
   for(const plants of Object.values(scatter)){
    let count=0
    for(const plant of plants){
     const [x,,z,w]=plant,u=.5*x-.8660254*z,v=.5*z+.8660254*x
     const clear=Math.abs(v)<24.11||Math.abs(Math.abs(v)-23.5)<w&&Math.abs(u-Math.round(u/15)*15)<w
     if(clear)continue
     if(v>0&&u>-141&&u<48){
      const bend=Math.max(0,Math.min(1,(43-v)/28)),turn=(21+3*bend)*bend*bend
      const road=Math.min(Math.abs(u+7-turn),Math.abs(u+85-turn),Math.abs(u+12.65+.06*(v-28)))
      if(road<w+2.88||Math.abs(v-32.45)<w+.36||v>=39)continue
      plant[4]*=.481
      plant[3]*=.764
     }
     plants[count++]=plant
    }
    plants.length=count
   }
  }
  if(id===3||id===6){
   // The garden follows the lane instead of straight rows of identical
   // ground cover. Keep the front gate and the road up the cliff open.
   for(let i=0;i<117;i++){
    const x=id===3?-66+r()*132:r()*122-62,z=id===3?-68+r()*131:r()*86-21
    if(id===3&&(abs(z+34)<3.2||abs(x+30)<4||hypot(x,z)<12))continue
    if(id===6&&(hypot(x+4,z-40)<25||hypot(x,z)<14))continue
    const y=H(x,z)
    if(collision(X+x,y,Z+z,1,1))continue
    for(let j=0;j<7;j++){
     const u=x+sin(j*2.4)*(1+j*.52),v=z+cos(j*2.4)*(1+j*.52)
     clump(u,v,1.02,.42+r()*.19,grass)
     if(j===1)clump(u,v,.78,.82,id===3?0xd8dfff:0xffe9b8,'bloom')
    }
   }
  }
  if(id===2||id===10||id===20){
   // A rockfall starts high at a buttress, the individual pieces growing
   // smaller downslope. The cut through the middle remains open to travel.
   for(let s of [-1,1])for(let k=0;k<24;k++){
    const z0=(r()-.5)*241,x0=(id===10?53:75)+r()*56
    if(id===2&&z0>43&&z0<116||id===20&&abs(z0+46)<31)continue
    if(id===20&&s>0&&abs(z0-.133333*x0)<34||id===2&&s>0&&abs(z0-.875*x0)<44)continue
    if(id===20&&s<0&&z0< -17&&x0<126)continue
    const a=.31+sin(z0*.064)*.29
    for(let j=0;j<8;j++){
     const u=1-j/8,w=(1+5*r())*u,x=s*(x0-3.41*j)+r()*5,z=z0+1.19*j+3*r()
     if(abs(x)<31)continue
     outcrop(x,z,w,.41*w+.63*w*r(),pick([0x676974,0x4d4f58,0x807679,0x897f75]),a*s)
     if(id===10&&j%3===0){
      outcrop(x+.32*w,z-.12*w,w*.93,.39*w,frost,a*s)
      clump(x-1,z+.52,1,.72,0xffedcf,'snow')
     }
    }
   }
   if(id===10)for(const s of [-1,1]){
    for(let i=0;i<105;i++){
     const z=i*1.64-77,x=17*sin(.021*z+.43)+.194*z+(4+r()*6)*s
     // Keep loose snow and pickets outside the working rack railway,
     // its platform, and the parallel pedestrian switchback.
     const reserved=z< -15&&z> -80&&x> -22&&x<11||z> -16&&z< -4&&abs(x-9)<4.5
     if(i%4===0){
      const w=1.6+r()*2.4,h=.85+r()*.58
      if(!reserved)outcrop(x,z,w,h,i%3?frost:0x736968,.25)
     }
     if(reserved)continue
     if(i%13===0){
      const y=H(x,z)
      if(collision(X+x,y,Z+z,1.7,3))continue
      edges.beam([x,y-.42,z],[x+s*.134,y+1.67,z],.083,rail,7,.062)
      for(let j=0;j<3;j++)edges.beam([x+s*.125,y+1.31+.111*j,z],[x+s*.127,y+1.43+.111*j,z],.088,j%2?frost:0xaf3228,7)
     }
    }
   }
  }
  // The East Watch ridge has its own continuous heather banks.
  if(id===12||id===14||id===19){
   const marsh=id===14
   for(let j=0;j<195;j++){
    let x=215*r()-110,z=132*r()-63
    if(marsh){x=-132+r()*130;z=14+r()*64}
    if(id===19){x=(25+55*r())*(j%2?1:-1);z=-49+74*r()}
    if(id===12&&abs(x)<17||marsh&&(abs(z-30)<9||x<-44&&z<48))continue
    const g=H(x,z)
    if(g<(marsh?-.32:.08)||g>(marsh?3.7:id===19?10:5.23))continue
    if(!marsh&&g>1.26&&j%2===0)hedge(x,z,1.4+1.54*r(),1.13+r(),pick([0x48763c,0x526424,0x868036]),-.3,id===19||j%3===0)
    if(j%3===0)outcrop(x,z,.71+r()*.72,.38+r()*.61,marsh?0x73674c:0xd8b580,.3,true)
    for(let k=0;k<9;k++){
     const u=x+9*r()-4.3,v=z+4*r()-2
     clump(u,v,1.12,marsh?1.08+1.37*r():.87,marsh?pick([0xe5ca8d,0x9eab68,0xc3ab44]):grass,marsh?'rush':'grass',marsh?-.48:.24)
    }
   }
  }
  // Posts and plank floors are on the same grade as the beach. Reserve
  // them after sampling, preserving both the random stream and dry banks.
  if(id===12){
   for(const list of [green,rock,small]){
    let n=0
    for(const p of list)if(!cayOpen52(p[1],p[3],.91*p[4]))list[n++]=p
    list.length=n
   }
   if(scatter.grass)scatter.grass=scatter.grass.filter(([x,y,z,w])=>y>1.09&&!cayOpen52(x,z,w))
  }
  // Place the remaining high reeds on the outlying shoals. The actual
  // channel, flooded shelf and skiff approaches are planted in west52.
  if(id===14&&scatter.rush)scatter.rush=scatter.rush.filter(([x,y,z],i)=>y>.11&&z>20&&i%3===1)
  if(id===13){
   for(let i=0;i<36;i++){
    const s=i%2?-1:1,x=s*(36+88*r()),z=-41+132*(r()-.5)
    for(let j=0;j<11;j++){
     const f=1-j*.073,w=f*(1.26+7*r()),u=x+s*r()*6,v=z+1.7*j
     if(dryLane(u,v)<18+w||abs(u)<45&&v<38)continue
     outcrop(u,v,w,w*(.43+.22*r()),pick([0xbc7240,0x8c4c37,0xd38e47,0xe3b078]),-.4+.28*r(),true)
    }
   }
  }
  if(id===15){
   for(let j=0;j<114;j++){
    const a=j*2.4,L=18+39*r(),x=-49+L*cos(a),z=12+L*sin(a)
    if(abs(z-12)<9&&x>-52||hypot(x,z)<21||L<21)continue
    if(j%2===1)outcrop(x,z,.43+2.9*r(),.41+r()*1.16,0x695f4c,.84)
    for(let k=0;k<6;k++)clump(x+6*r()-3,z+5*r()-2.4,1.47,.73+r()*.61,pick([0x859633,0xa5a252,0x557442]))
   }
   if(scatter.grass)scatter.grass=scatter.grass.filter(([x,y,z],i)=>i%3===0&&hypot(x,z)>34&&y>277)
   // Moisture pockets grow where the masonry ribs catch rain.
   for(let i=0;i<14;i++){
    const a=(i+.5)*tau/14,k0=3+floor(7*r());if(sin(a)>.91)continue
    for(let k=0;k<k0;k++){
     const w=1.96-1.2*k/k0,L=16.83-k*.11
     const x=-49+L*sin(a),z=12+L*cos(a)
     green.push(['Ivy',x,H(-49,12)+k*1.26,z,w,2.58,w,0x48603b,2.41*k])
    }
   }
  }
  // Port 17 builds its own track-bound ballast with the slip rails.
  if(id===18){
    for(let j=0;j<4;j++){
     const [x,z]=kilns[j],y=H(x,z)
     for(let i=0;i<39;i++){
      const a=tau*i/39
      if(cos(a)>.74)continue
      const w=6.98+1.73*r(),u=x+w*cos(a),v=z+w*sin(a)
      outcrop(u,v,.48+.76*r(),.7+.71*r(),pick([0x473c38,0x654334,0x383739]),a)
     }
     for(let k=0;k<3;k++)for(let n=0;n<22;n++){
      const P=a=>[x+cos(a)*(6.87-.51*k),y+1.39+k*1.63,z+sin(a)*(6.87-.51*k)]
      if(k===0&&(n===0||n===21))continue
      edges.beam(P(n*tau/22),P((n+1)*tau/22),.114,0x412c28,5)
     }
    }
    for(let i=0;i<131;i++){
     const u=166*r()-83,z=(i%2?-1:1)*(73+r()*5+6*sin(u*.03))
     if(forgeLane(u,z)<17)continue
     outcrop(u,z,1.4+1.7*r(),.98+1.12*r(),0x645646,.35)
     if(i%3===0)hedge(u,z,1.89,.97,0x625e27)
    }
  }
  const slide=id===2||id===10?slide52(id,root,H,rock,small,scatter):null
  const ground=H(0,0),bush=plantation(root,green),stonework=talus(root,rock,stone)
  const close=talus(root,small,stone)
  if(slide)close.push(slide)
  const details=edges.attach(root,beam,'承重細部',true)
  for(const [style,rows] of Object.entries(scatter)){
   const mesh=field(root,rows,style)
   if(mesh)close.push(mesh)
  }
  runs.push((p,quality)=>{
   const dx=p.x-X,dz=p.z-Z,dist=sqrt(dx*dx+dz*dz+(p.y-ground)**2*.47)
   root.visible=dist<(quality?708:466)
   if(!root.visible)return
   bush(dist)
   if(details)details.visible=dist<312
   for(const o of stonework)o.castShadow=dist<216
   for(const o of close){
    o.visible=dist<(quality?208:137)
    if(o.visible&&o.castShadow)o.castShadow=false
   }
  })
 }
 return (p,q)=>{for(const run of runs)run(p,q)}
}

