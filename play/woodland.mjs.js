import {gateway} from './art/sylvan.mjs.js'
import {trail,stream} from './landscape.mjs.js'
const {sin,cos,PI,atan2,abs,hypot,max,min}=Math
const tau=2*PI
export function plants(a){
 const kit=a,{add,beam,shade,hit,h,rand,pick}=a
 function crown(x,y,z,r,H,style,detail=true){
  const pine=style===2
  const col=pick([[0x517d32,0x477631,0x6e943e,0x83953a,0x487533],[0x184d3c,0x266042,0x2d613b,0x3e6b30],[0x2c5940,0x3d663a,0x30533d]][style])
  let k=rand()*6
  add('bush',x,y,z,r*.92,H*.94,r*.84,col,k)
  if(detail)add('leaves',x,y+.1,z,r*1.03,H,r*.98,pick([[0x89ad43,0x679534,0x6d9d3b],[0x4c803e,0x366f3c,0x528140],[0x486d3a,0x416345]][style]),k+.43,0,0,420)
 }
 function tree(x,z,H,style=0,hero=false,detail=true){
  let y=h(x,z),pine=style===2,deep=style===1,wood=pick(deep?[0x4a3930,0x4f4738,0x524434]:[0x634935,0x695341,0x573f2b])
  const r=H*(hero?.093:deep?.038:pine?.023:.029),a=rand()*tau,dx=H*(pine?.18:.043)*sin(a),dz=H*.052*cos(a)
  let y1=y+H*(hero?.235:.4),x1=x+dx*.33,z1=z+dz*.33
  const sculpt=deep&&hero&&kit.ancient
  if(sculpt)sculpt.bole(x,y,z,[x1,y1,z1],[x+dx,y+H*.77,z+dz],H,r,a)
  else{
   beam('bark',x,y-1.2,z,x1,y1,z1,r*1.14,wood)
   beam('timber',x1,y1-.56,z1,x+dx,y+H*.77,z+dz,r*.93,wood)
  }
  hit(x,z,r*1.06,H*.69)
  if(hero||H>18)hit(x+dx,z+dz,H*(hero?.38:.222),H,H*(hero?.49:.53))
  if(detail)shade(x,z,r*3.8)
  if(hero||deep&&detail){
   for(let i=0;i<(hero?17:7);i++){
    const angle=tau*i/(hero?17:7)+.2*rand()
    let R=r*(2.9+rand()*2.1)
    if(deep){
     for(let j=r;j<=R;j+=.35){
      const px=x+sin(angle)*j,pz=z+cos(angle)*j
      if((px< -6&&px> -113&&abs(pz+63)<4.75)||Math.abs(px-trail(pz))<4.85+.43*r||Math.hypot(px,pz)<12.5||(px>-23&&px<0&&pz<-60&&pz>-75)){R=j-.4;break}
     }
     if(R<r*1.38)continue
    }
    const L=sin(angle)*R,K=cos(angle)*R
    let u=x+L*.53,w=z+K*.53,b=h(u,w)+r*.27
    const start=[x+.55*L*r/R,y+r*(1.25+rand()*1.35),z+.55*K*r/R]
    if(sculpt)sculpt.root(start,[u,b,w],[x+L,h(x+L,z+K)-r*.14,z+K],r,angle)
    else{
     beam('limb',...start,u,b,w,r*.65,wood)
     beam('limb',u,b,w,x+L,h(x+L,z+K)-r*.14,z+K,r*.38,wood)
    }
    if(deep){
     add('bush',u,b+r*.22,w,r*.52,r*.32,r*.96,0x526d2a,angle,0,0,290)
     add('fern',u+.58,b+.15,w,r*1.12,r,r*1.12,0x68a637,angle,0,0,240)
    }
    if(hero||r>.77){
     for(let j=.12;j<.91;j+=.13){
      const radius=r*(j<.53?.57:.35)*(1-.49*j)
      const qx=x+L*j,qz=z+K*j
      hit(qx,qz,radius,Math.max(.18,r*(j<.53?2.3-3.27*j:.94-j)))
     }
    }
   }
  }
  const count=hero?14:detail?6:4
  for(let i=0;i<count;i++){
   const A=i*2.4+a,frac=i/count,L=H*(hero?.26:pine?.277:.184)*(1-frac*.54)*(.77+.53*rand())
   let X=x+dx+sin(A)*L,Z=z+dz+cos(A)*L,Y=y+H*((pine?.55:hero?.48:.58)+frac*(hero?.44:.32)+rand()*.044)
   let C=x+dx*.68+.48*sin(A)*L,B=y+H*((hero?.213:.357)+frac*.346),D=z+dz*.68+.48*cos(A)*L
   const radius=r*(hero?.41:.52)*(1-.52*frac)
   beam('limb',x+dx*.52,y+H*((hero?.158:.29)+frac*.36),z+dz*.52,C,B,D,radius,wood)
   beam('limb',C,B,D,X,Y,Z,radius*.58,wood)
   if(detail){
    const U=C+(X-C)*.5+(Z-D)*.73,V=D+(Z-D)*.5-(X-C)*.73
    beam('limb',C,B,D,U,Y-H*.065,V,radius*.43,wood,425)
    if(hero||i%2===0)crown(U,Y-H*.042,V,L*.59,L*(pine?.25:.5),style,hero)
   }
   crown(X,Y,Z,H*(hero?.201:pine?.171:.158),H*(pine?.082:hero?.136:.15),style,detail)
   if(hero)for(let j=0;j<4;j++)crown(X+rand()*9-4.5,Y+rand()*5-2.5,Z+rand()*9-4.5,H*.095,H*.083,style)
   if(deep&&detail&&i%2===0){
    let length=H*(.14+rand()*.31)
    for(let j=0;j<3;j++){
     let u=X+.8*j,w=Z+rand()
     beam('limb',u,Y,w,u-.45,Y-length+rand()*2,w,.054,0x53612d,320)
     if(j===1)add('leaves',u-.23,Y-length*.57,w,.68,length*.4,.8,0x508137,rand()*6,0,0,280)
    }
   }
  }
  crown(x+dx,y+H*.94,z+dz,H*(hero?.24:.17),H*(pine?.095:.16),style,detail)
 }
 function bamboo(x,z,H){
  let y=h(x,z),tilt=rand()-.47
  beam('limb',x,y-.6,z,x+tilt,y+H,z,.102,0x778440,360)
  for(let i=1;i<4;i++){
   let t=H*(.44+.14*i),d=i%2?1:-1
   add('leaves',x+tilt*.73+d*.5,y+t,z,.96,.93,.76,pick([0x7b9532,0x688839,0x578442]),i,.4,d*.53,320)
  }
 }
 return {tree,crown,bamboo}
}
export function* wildwood(T,a){
 const {add,line,beam,rock,group,rand,hit,h,pick}=a,{tree,crown}=plants(a)
 const ancient=a.ancient=gateway(group)
 const slope=(x,z)=>abs(x-trail(z))
 const pond=(x,z)=>hypot(x+2,z+102)
 // An opening on the south bank. The giant roots close the canopy northward.
 const pass=(x,z,r)=>x< -6&&x> -113&&abs(z+63)<r
 const anchors=[[-23,-21,36],[21,-23,41],[-25,-47,45],[32,-51,38],[-39,-74,49],[22,-72,41],[-25,21,37],[25,20,36],[4,-133,53]]
 for(let [x,z,H] of anchors){tree(x,z,H,1,true);yield}
 const occupied=anchors.slice()
 for(let i=0;i<610;i++){
  if(i%12===0)yield
  let x=rand()*305-152,z=rand()*304-195
  if(pass(x,z,9)||x>-28&&x<1&&z<-57&&z>-84||hypot(x,z+43)>173||slope(x,z)<11||hypot(x,z)<29||pond(x,z)<32||abs(x-stream(z))<6||occupied.some(([u,v])=>hypot(u-x,v-z)<10.5))continue
  let H=21+rand()*21
  tree(x,z,H,1,false,hypot(x,z+41)<85);occupied.push([x,z])
 }
 for(let i=0;i<555;i++){
  if(i%80===0)yield
  let z=27-rand()*169,x=rand()*141-70
  if(pass(x,z,5.7)||x>-22&&x<2&&z<-60&&z>-75||hypot(x,z)<15||slope(x,z)<5.8||pond(x,z)<25||abs(x-stream(z))<4)continue
  const s=.43+2.6*rand(),d=slope(x,z)
  // Roll the old loose boulder into the north bed without changing
  // the scatter sequence at any of the subsequent forest sites.
  const cliff=x>-27.9&&x< -22&&z< -68.5&&z> -72.9
  rock(x,cliff?z-2.14:z,cliff?s*.62:s,d>19?.73+rand()*1.23:.49,0x5c6960,true)
 }
 // A wind-bent pair of roots join above a walk-through opening.
 for(let sign of [-1,1]){
  let x=trail(-55)+8*sign,z=-55
  const root=t=>{
   let f=t*1.571,dx=sign*(8.1*cos(f)+sin(t*9)*.36*(1-t))
   return [trail(-55)+dx,182.7+10.28*sin(f)+1.42*sign*sin(f*2),-55-t+1.61*sign*sin(f*2)]
  }
  ancient.arch(root,sign,h)
  hit(x,z,1.9,8)
  for(let j=0;j<13;j++){
   let f=.25+.747*rand(),[u,v,w]=root(f)
   const angle=rand()
   add('fern',u,v+1.15,w+.03,.61+.32*angle,1.13,.81,0x7d9f45,rand()*6,0,0,220)
   line(u,v+.5,w+.91,u+.1,v-.73-rand()*1.19,w+.97,.022,0x607c39)
  }
 }
 hit(trail(-55),-55,5,11,5.1)
 // Ferns grow on the shaded banks, with patches of clover and drifting gold pollen.
 for(let i=0;i<2640;i++){
  if(i%280===0)yield
  let z=19-rand()*149,x=trail(z)+(rand()>.5?1:-1)*(.81+rand()**1.35*35),y=h(x,z)
  if(pass(x,z,1.65)||x>-22&&x<-3&&z<-64&&z>-70&&i%3!==1||hypot(x,z)<11||pond(x,z)<22||abs(x-stream(z))<3||slope(x,z)<1.5)continue
  let r=.22+rand()*.68
  // Ferns flatten where the animal paces beside the stream. No new
  // random samples, so the trees and the blocking terrain do not move.
  let strip=Math.hypot(Math.max(-5.2-x,x-.8,0),z+67.4)
  if(strip<2.4)r*=.21+.79*Math.min(1,Math.max(0,strip-1.4))
  if(i%3===0)add('fern',x,y-.08,z,r*1.26,r*1.46,r*1.26,pick([0x629947,0x689035,0x366339,0x417e43]),rand()*6,0,0,240)
  else add('tuft',x,y-.06,z,r*.8,r*.68,r*.8,pick([0x468443,0x6c872f,0x5b8647]),rand()*6,0,0,225)
  if(i%4===0&&slope(x,z)>3)add('bush',x,y,z,r*1.6,r*.77,r,0x456933,rand()*6,0,0,270)
 }
 for(let i=0;i<1340;i++){
  let z=-rand()*81,x=trail(z)+(rand()-.5)*8
  if(hypot(x,z)<11)continue
  add('shingle',x,h(x,z)+.018,z,.038+rand()*.095,.029,.054,pick([0x826943,0xb07535,0x879037,0x53422b]),rand()*6,.2,0,218)
 }
 // The vegetation line follows the sampled water edge, including the bend
 // beside the wolf. Avoid consuming any of the original tree-placement seed.
 for(let i=0;i<101;i++){
  const z=-34-i*.52,dir=i%3?1:-1,water=183.52+(-z-21)*.13/68
  let u=0
  while(u<13&&h(stream(z)+dir*u,z)<water)u+=.28
  if(u>=13||u<1.2)continue
  const x=stream(z)+dir*u,y=h(x,z),s=.27+.25*sin(i*7.31)
  if(i%4===1){
   add('rock',x,y-.071,z,.45+s,.21+s*.51,.42+s,0x39463b,i,.21,0,138)
   add('bush',x,y+.11+s*.42,z,.47+s,.149,.44+s,0x688132,i,0,0,112)
  }else{
   add('tuft',x,y-.061,z,.41+s,.58+s,.32+s,i%3?0x74974b:0x4d7338,i,0,0,130)
   add('fern',x+.52*dir,h(x+.52*dir,z)-.034,z,.37+s,.24+s,.39+s,0x608937,i,0,0,130)
  }
 }
 // The channel and the pond now share a clipped surface in art/basins.mjs.
 // Use the shared sun direction and the moving canopy for the light shafts.
 const dust=new T.BufferGeometry(),ds=[]
 for(let i=0;i<490;i++)ds.push(rand()*35-18,184+rand()*9,-17-rand()*76)
 dust.setAttribute('position',new T.Float32BufferAttribute(ds,3))
 const motes=new T.Points(dust,new T.PointsMaterial({color:0xffefa4,size:.031,transparent:true,opacity:.71,depthWrite:false}))
 group.add(motes)
 yield
 const detail=ancient.finish()
 return (t,p,weight)=>{
  detail(p)
  motes.visible=weight>.1
  
  motes.position.set(sin(t*.43),.4*sin(t*.71),cos(t*.31)*.69)
 }
}
