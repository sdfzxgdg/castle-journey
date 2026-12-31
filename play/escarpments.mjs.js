import * as T from './vendor/three.module.min.js'
import {district,naturalMaterial,shade,clamp01,PI,tau,sin,cos,hypot,min,max,abs,mix} from './sculpt.mjs.js'
import {roads,pins} from './routes.mjs.js'
import {plantSurveyedFir} from './art/ore52-timber.mjs.js'
const stone={
 talus:[0x657282,0x768092,0x575e66,0x8b8881],snow:[0xc7d9e5,0xf0f3f8,0xe3e6ed,0xc4cfdc],
 bluff:[0xb76c44,0xc3794b,0x99513b,0xc19269],sun:[0xe9b17b,0xde975e,0xe3bb84],
 chalk:[0xcdaf83,0xdcc8a6,0xccb99a,0xbc9873],rim:[0xe9d6b3,0xf5e7cb,0xe2c18e],
 dark:[0x45494b,0x665e55,0x837366],moss:[0x6b763c,0x4b5f3e,0x505f30]
}
export function escarpments(scene,noise,soil,grow){
 const mat=naturalMaterial(noise,'stone'),groups=[]
 // The eastern bluffs and the two western approaches own their bedding and supports.
 for(let id of [2,20,18,22,16,0]){
  const q=district(id,soil),{X,Z,draw,rng:r,ground:y,solid,mark}=q
  const alp=id===2||id===10||id===20,red=[8,13,23].includes(id),ocean=[5,11,12,19,17,6].includes(id)
  const main=alp?stone.talus:red?stone.bluff:ocean?stone.chalk:stone.dark
  const crown=alp?stone.snow:red?stone.sun:ocean?stone.rim:stone.moss
  const pick=palette=>palette[Math.floor(r()*palette.length)]
  // Radial fractures align across the ledges. A tilted cap, flutes and a
  // talus foot share one foundation, including on near-vertical slopes.
  function crag(x,z,R,D,H,angle=0,hat=0,detail=true,bottom=null,top=null){
   if(id===2&&x> -90&&x< -88&&z>81&&z<83)z+=8
   // Keep the same seeded faces and collision volumes. Re-seat only
   // the intruding crags on the outer lip of the new western cutting.
   if(id===2&&x< -99&&x> -186&&z>88&&z<171){
    const margin=1.38*max(R,D)+5.8
    const bend=118+max(0,z+margin*.78-131)*.624
    x=min(x,-bend-margin)
   }
   const c=cos(angle),s=sin(angle),F=pick(main),cap=pick(crown),a0=tau*r()
   const center=y(x,z),n=detail?14:8
   let base=bottom??center-.53*min(R,D),peak=top??center+H
   const rim=[]
   for(let j=0;j<n;j++){
    const a=j*tau/n+a0,u=cos(a),v=sin(a),l=(.86+r()*.24)/pow4(u,v)
    const dx=l*(R*c*u+D*s*v),dz=l*(D*c*v-R*s*u)
    if(bottom===null)base=min(base,y(x+dx,z+dz)-.41*D)
    // Local joints run through the whole block. Adjacent ledges share
    // their bearing rather than alternating unrelated random dents.
    const dip=(X+x+dx)*.052+(Z+z+dz)*.036
    const fissure=clamp01((cos(dip*3.7+sin(a*3)*.58)-.55)*2.4)
    rim.push([dx,dz,r()-.5,fissure,sin(dip)])
   }
   const cut=detail?(alp?[0,.31,.57,.67,.87,.945,1]:[0,.21,.42,.48,.76,.82,.938,1]):[0,.62,.82,1]
   const scale=detail?(alp?[1.22,1,.83,.86,.57,.38,.15]:[1.26,1.05,.94,1.08,.85,.963,.89,.71]):[1.14,.94,.78,.33]
   let last=null,final=[],tilt=(r()-.5)*.27
   const drift=(r()-.5)*.39*R
   for(let i=0;i<cut.length;i++){
    const row=[],h=cut[i],lip=i===cut.length-1||hat===2&&i>=cut.length-2
    const bevel=detail&&i>0&&scale[i]>scale[i-1]
    // Split normals at the shelf edge and summit only. Same contact
    // shell, same number of triangles and no extra material passes.
    const crease=bevel||i===cut.length-1?[]:null
    let baseColor=lip&&hat?cap:F
    const f=(.62+.44*h)*(i&&scale[i]>scale[i-1]?1.13:!i||i+1<cut.length&&scale[i]<scale[i+1]?.78:1)
    for(let j=0;j<n;j++){
     const [u,v,d,fault,dip]=rim[j]
     const wear=h*(.095*fault+.046*(1-dip))*(bevel?.38:1)
     const w=scale[i]*(1+.06*(r()-.5))*(1-wear)
     const Y=mix(base,peak,h)+h*(u*tilt+H*(d*(alp?.17:.092)+dip*.055-fault*.036+sin(j*2.4+.51*i)*.015))
     const px=x+u*w+h*drift,pz=z+v*w+h*D*.059,light=f*(1+.29*d-.16*fault)
     row.push(draw.pt(px,Y,pz,baseColor,light))
     if(crease)crease.push(draw.pt(px,Y,pz,baseColor,light))
    }
    if(last)draw.band(last,row)
    last=crease||row;final=last
   }
   const roof=draw.pt(x+drift,peak+.03*H,z+D*.06,hat?cap:F,1.1)
   for(let j=0;j<n;j++)draw.idx.push(roof,final[(j+1)%n],final[j])
   mark(x,z,R*1.7,D*1.85,.87)
   if(max(R,D)>1.42){
    const count=max(1,Math.ceil(max(R,D)/min(R,D))),rx=R>D?1:0
    for(let j=0;j<count;j++){
     const k=((j+.5)*2/count-1)*max(R,D)
     solid(x+(rx?c:s)*k,z+(rx?-s:c)*k,min(R,D)*.93,base,peak+.02*H)
    }
   }
   return peak
  }
  function pow4(u,v){return Math.sqrt(Math.sqrt(u*u*u*u+v*v*v*v))}
  function bushes(x,z,R,h,pine=false){
   const Y=y(x,z)
   if(Y<q.wet(x,z)+.08)return
   const seed=r()
   if(alp&&pine&&plantSurveyedFir(q,x,z,R,h,seed,grow))return
   grow(X+x,Y,Z+z,R,h,pine,seed)
  }
  function road(u,v,gap){
   if(hypot(u,v)<31)return true
   for(let path of roads)for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[d,f]=path[i],dx=d-a,dz=f-b,k=clamp01(((X+u-a)*dx+(Z+v-b)*dz)/(dx*dx+dz*dz||1))
    if((X+u-a-k*dx)**2+(Z+v-b-k*dz)**2<gap*gap)return true
   }
   return false
  }
  if(alp){
   for(let i=0;i<(id===20?19:40);i++){
    const side=i%2?1:-1
    const z=-210+395*r(),x=side*(98+80*r()+22*sin(.035*z))
    if(road(x,z,34)||id===20&&z>-124&&z<32||id===2&&x>0&&z>42&&z<121)continue
    const W=11+14*r(),h=12+32*r()
    crag(x,z,W,W*1.36,h,r()-.45,id===10?2:y(x,z)>486?1:0)
    for(let j=0;j<4;j++){
     const v=x-side*(W*.86+j*5),u=z+W*(r()*2-1)
     if(road(v,u,16)||hypot(v,u)<69)continue
     crag(v,u,5+5*r(),4+r()*7,4+12*r(),r(),id===10?1:0,false)
    }
   }
   for(let k=0;k<453;k++){
    const x=r()*444-222,z=r()*427-213
    const Y=y(x,z)
    if(hypot(x,z)<65||road(x,z,18)||Y>610||Y<300||id===20&&abs(z+43)<57||sin(z*.052+x*.02)+cos(x*.083)+r()<.55)continue
    if(id===2&&abs(z-72)<13&&abs(x)<77)continue
    const h=(.5+r()*.7)*(id===10?17:24)
    bushes(x,z,h*.205,h,true)
   }
  }else if(red){
   for(let j=0;j<2;j++)for(let i=0;i<16;i++){
    const z=-215+i*26+r()*14,x=(j?1:-1)*(id===8?185:142)-z*.25+24*sin(z*.029+j)
    if(road(x,z,36)||id===8&&x>0&&abs(z)<110)continue
    const W=16+r()*15,h=14+27*sin(i*.54)**2+8*r()
    crag(x,z,W,W*1.26,h,.31+r()*.33,1)
    for(let n=0;n<3;n++){
     let u=x+(j?-1:1)*(W+10*r()),v=z+23*r()-12
     if(!road(u,v,19))crag(u,v,6+7*r(),7+9*r(),h*(.14+.32*r()),.12,1,false)
    }
   }
   if(id===23){
    // One eroded span with a real opening, positioned behind the drinking well.
    for(let side of [-1,1]){
     let x=18+side*34,z=-61+side*5
     crag(x,z,14,16,44,.3,1)
     crag(x+side*14,z-2,13,10,23,-.16,1)
    }
    for(let i=-5;i<=5;i++){
     let x=18+i*5,z=-61+.78*i
     let a=37.5-11*(i/5)**2
     crag(x,z,5.6,9,9,.09,1,false,142+a,142+43+1.5*cos(i*.61))
    }
   }
  }else{
   const shape={11:[-98,0,35,126],14:[-128,-75,16,56],15:[-135,-16,57,128],12:[-125,-41,30,47],18:[-85,-65,24,60],19:[39,11,8,21],22:[-87,-31,37,39],6:[-144,76,31,83],16:[72,-129,96,21],17:[-99,50,27,29],0:[-159,-157,71,23]}[id]
   for(let i=0;i<27;i++){
    const [a,b,c,d]=shape,x=a+c*(2*r()-1),z=b+d*(2*r()-1)
    if(id===14&&x>-122&&z>-51)continue
    if(road(x,z,13)||y(x,z)<q.wet(x,z)-8)continue
    const w=(id===19?1.2:2.6)+(id===15||id===11?15.5:id===19?2.3:6.5)*r()
    const top=crag(x,z,w*1.18,w,max(1,w*(.5+r())),r(),1,w>9)
    if(i%2&&w>3)grow(X+x,top-1,Z+z,w*.67,w*1.15,id===15,r())
   }
  }
  const m=draw.attach(scene,mat,'沿途岩層 '+id,true)
  if(m){m.position.set(X,0,Z);groups.push(m)}
 }
 return (p,quality)=>{for(let m of groups)m.visible=(m.position.x-p.x)**2+(m.position.z-p.z)**2<(quality?3100:1960)**2}
}
