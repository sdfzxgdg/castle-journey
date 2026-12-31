import {plants} from './woodland.mjs.js'
const {abs,hypot,sin,cos,PI}=Math
// Japanese farmhouse with an enclosed glazed veranda and a high side gable.
function farm(a,x,z,w,d,two){
 const {box,line,shade,hit,h,pick,rand,add}=a
 const y=h(x,z),wood=0x503123,light=0xb88858,ivory=0xf1ddb2,eave=two?7:4.2
 box(x,y-.33,z,w+.32,1.4,d+.4,0x766c5c)
 box(x,y+.35+eave*.5,z,w,eave,d,ivory)
 let tile=two?0x994932:0x424e56
 const ang=two?.67:.42,b=d/2+1.08,len=b/cos(ang),mid=y+eave+.06+b*Math.tan(ang)/2
 for(let sign of [-1,1]){
  box(x,mid,z+sign*b*.5,w+2,.36,len,tile,0,ang*sign)
  for(let j=-w*.5-.8;j<w*.5+.91;j+=.33)box(x+j,mid+.18,z+sign*b*.5,.07,.114,len,two?0xb04f34:0x5c6564,0,ang*sign,0,300)
  box(x,y+eave-.09,z+sign*b,w+2,.26,.2,wood)
  for(let j=0;j<=20;j++)box(x+sign*(w/2+.02),y+eave+.25+(d/2)*(1-j/20)*Math.tan(ang),z,.19,.38,d*.05*j+.17,ivory)
  for(let s of [-1,1])box(x+sign*(w/2+.19),mid,z+s*b*.5,.18,.22,len,wood,0,s*ang)
  for(let j=-w*.5;j<w*.5+.1;j+=.42)box(x+j,y+.89,z+sign*(d/2+.052),.401,1.27,.099,0x674736)
 }
 box(x,y+eave+.31+b*Math.tan(ang),z,w+2,.25,.4,tile)
 for(let i=0;i<=w;i+=2){
  let p=x-w/2+i
  for(let s of [-1,1]){
   box(p,y+eave/2,z+s*d/2,.177,eave+.37,.21,wood)
   for(let k of (two?[0,1]:[0])){
    let Z=z+s*(d*.5+.086),Y=y+2.1+k*3.42
    if(i<w){
     box(p+1,Y,Z,1.8,2.07,.089,pick([0x67807e,0x415253,0x345052]))
     for(let j of [.5,1,1.5])box(p+j,Y,Z+s*.055,.053,2.09,.071,wood)
     for(let j of [-1,-.52,.48,1])box(p+1,Y+j,Z+s*.08,1.95,.062,.061,light)
    }
   }
  }
 }
 for(let s of [-1,1]){
  for(let k of [-d*.32,0,d*.32]){
   const X=x+s*(w/2+.1)
   box(X,y+2.1,z+k,.12,1.77,d*.247,wood)
   box(X+s*.09,y+2.1,z+k,.11,1.5,d*.22,0x49625e)
   box(X+s*.14,y+2.48,z+k,.17,.085,d*.235,light)
   box(X+s*.14,y+2.13,z+k,.17,1.56,.09,light)
   box(X+s*.3,y+3.13,z+k,.87,.112,d*.31,wood,0,0,-s*.2)
  }
 }
 const front=z+d/2+1.08
 box(x,y+.46,front,w+.5,.25,2.3,light)
 box(x,y+3.53,front,w+1,.21,2.78,tile,0,.23)
 for(let i=-w*.5;i<=w*.5;i+=2)box(x+i,y+1.84,front+.77,.13,2.82,.13,wood)
 hit(x,z,w*.52,eave+2.8);shade(x,z,w,d)
}
export function village(T,a){
 const {add,beam,line,box,h,shade,rock,hit,group,rand,pick}=a,{tree,bamboo,crown}=plants(a)
 const b=114
 // The resident hollow and its own roots have a single authored collider set.
 // Do not place a second opaque trunk across the entrance.
 shade(-6.16,-68.54,12.743,10.49)
 shade(-.31,-36.454,5.224,2.476)
 shade(-31,-57,16,9)
  for(let i=0;i<230;i++){
  const x=rand()*315-160,z=rand()*265-145
  if(abs(hypot(Math.max(0,abs(x)-48),z+77)-33.5)<6.9||abs(z+43)<6||abs(x)<8||abs(x)<80&&z>-86&&z<53)continue
  const H=7+rand()*12
  tree(x,z,H,0,false,hypot(x,z)<96)
 }
 for(let i=0;i<125;i++){
  let x=15+rand()*25,z=-58-rand()*23
  bamboo(x,z,9+rand()*9)
 }
 for(let i=0;i<56;i++){
  let x=rand()*100-52,z=-82-rand()*6
  bamboo(x,z,9+rand()*6)
 }
 // An open crossroads. A short stop under the eaves, the camphor behind it.
 const wood=0x57372a,roof=0x385a54
 shade(10,-53,6,4)
 // Telegraph poles lean along the road. Keep the central lane and landing column clear.
 for(let k=-3;k<=3;k++){
  let x=23+k*38,y=h(x,-36)
  line(x,y-.7,-36,x,y+8.3,-36,.133,wood);hit(x,-36,.17,8.3)
  for(let i=0;i<2;i++)box(x,y+7.4+.55*i,-36,.12,.128,2.7,wood)
  if(k<3)for(let r of [-1,0,1]){
   const Y=h(x+38,-36)
   for(let j=0;j<10;j++){
    let q=j/10,w=q+.1
    line(x+38*q,y+8+(Y-y)*q-1.02*sin(PI*q),-36+r,x+38*w,y+8+(Y-y)*w-1.02*sin(PI*w),-36+r,.019,0x333130)
   }
  }
 }
 // Irrigation stonework and the raised field banks come from the farm pass.
 for(let i=0;i<151;i++){
  const x=rand()*70-29,z=-58-rand()*9
  if(x<2||abs(x+5)<5||abs(x-10)<5)continue
  add('bush',x,b+.68,z,1.32,1.5,1.27,pick([0x406227,0x698b37,0x739431]),rand())
  if(i%2===0)add('leaves',x,b+.84,z,1.43,1.41,1.31,0x829732,rand(),0,0,230)
 }
 for(let i=0;i<80;i++){
  let x=-66+rand()*132,z=-52-rand()*2
  if(abs(x)<45)continue
  add('bush',x,b+.5,z,1.27,1.2,1.7,0x52752c)
  add('leaves',x,b+.52,z,1.42,1.3,1.76,0x7c8d30,0,0,0,240)
 }

 // The hill stop looks down over an orchard and drying racks beside the paddies.
 // Trees leave a clear strip on the inside of the carriage turn.
 for(let sign of [-1,1]){
  for(let i=0;i<3;i++)for(let j=0;j<6;j++){
   const x=sign*(45.7+i*6.25)+rand()*.56,z=-92+6.67*j+rand()*.67
   if(hypot(Math.max(0,abs(x)-48),z+77)>25.5)continue
   const y=h(x,z),ht=3.16+rand()*.43
   line(x,y-.17,z,x+.15,y+ht,z,.206,0x5d4027);hit(x,z,.24,ht)
   for(let n=0;n<4;n++){
    const k=n*1.57,u=x+1.16*cos(k),v=z+1.16*sin(k)
    line(x,y+1.31,z,u,y+ht,v,.122,0x573d2c)
    add('bush',u,y+ht,v,1.37,1.73,1.46,pick([0x446725,0x647a1f,0x548324]))
    add('leaves',u,y+ht,v,1.65,1.89,1.61,0x799724,k,0,0,164)
    for(let l=0;l<4;l++){
     let r=k-.9+.57*l
     add('rock',u+1.32*cos(r),y+ht+rand()-.63,v+1.41*sin(r),.111,.111,.108,0xee912a,0,0,0,129)
    }
   }
  }
  for(let j=0;j<34;j++){
   const z=-37.4,x=sign*(8.48+j*1.8),y=h(x,z)
   if(sign===-1&&j>=11&&j<=15)continue
   line(x,y-.1,z,x+.041,y+.94,z,.073,wood)
   for(const k of [.31,.741])line(x,y+k,z,x+sign*1.8,y+k,z,.048,0x8f7446,188)
   if(j%2===1)hit(x,z,.075,.88)
  }
  for(let x of [sign*21,sign*42]){
   const z=42+rand()*8
   farm(a,x,z,10,6,false)
  }
  for(let j=0;j<48;j++){
   const u=sign*(7+1.4*j),v=-96+1.47*sin(j*.32),b=h(u,v)
   if(abs(u)>51)continue
   add('bush',u,b+.563,v,.917,.979,1.18,pick([0x4d721e,0x647c28]))
   add('leaves',u,b+.692,v,1.095,1.135,1.24,0x758d30,j,0,0,165)
  }
  // Seasonal sheaves and rack beams are assembled by sato-farmers.mjs.
 }
}
