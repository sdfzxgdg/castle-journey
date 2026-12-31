// Count from the first two true streets, not a grid of repeated houses.
// The western ropewalk faces the dry repair hall. Upstairs storeys step
// away to the northern lane, leaving the notch at the old pair of flues.
import {cos,sin,PI,min,max,shade,hypot} from '../sculpt.mjs.js'
import {iron,steel,zinc,oak,ore,pale} from './dock52-craft.mjs.js'
const chalk=0xd2b692,ash=0x706351,plumb=0x355456,tar=0x3a3231
// Ground centre x,z, frontage, depth, storeys, rotation, finish and roof.
export const frontages52=[
 [-120,-9,14,10,2,PI*.5,0xca8850,0x82462e,'g'],
 [-123,11,22,12,3,PI*.5,0xd4ae7c,0x4e6367,'hip'],
 [-121,33,17,13,3,PI*.5,0x995234,0x963e29,'shed'],
 [-123,52,14,10,2,PI*.5,0xe5c48a,0x3e6265,'g'],
 [-166,-31,18,12,2,1.29,0xb85a39,0x7f3b2b,'hip'],
 [-166,1,24,11,2,1.34,0xb99468,0x495c5b,'shed'],
 [-172,28,14,11,3,1.61,0xb36047,0x843825,'g'],
 [-169,43,13,12,2,1.61,0xd2a062,0xa34830,'hip'],
 [-128,-121,21,13,3,.044,0xe0ad77,0x963e29,'shed'],
 [-105,-125,22,10,2,.082,0xab6444,0x4e6868,'g'],
 [-65,-132,12,12,3,.128,0xd1b68e,0x6f3931,'hip'],
 [-50,-133,17,11,2,.128,0xbd8354,0xb05836,'g'],
 [-31,-131,18,10,3,-.091,0xb76637,0x515c54,'hip'],
 [9,-118,28,12,2,-.047,0xbf935f,0x4e6367,'shed'],
 [35,-121,16,13,3,-.041,0xd7b184,0x9b4a34,'hip'],
 [56,-125,17,14,2,.24,0xb2673b,0x70423b,'g'],
 [98,-117,24,14,2,.051,0xdba468,0x8c4435,'g'],
 [122,-121,19,14,3,.087,0xba7455,0x465854,'hip'],
 [151,-94,24,11,2,-.621,0xce9c6d,0xb25c36,'shed']
]
export function front52(Y,s){
 const [x,z,w,d,n,a]=s
 const P=(u,h,v)=>[x+cos(a)*u+sin(a)*v,h,z-sin(a)*u+cos(a)*v]
 const land=(u,v)=>{const p=P(u,0,v);return Y(p[0],p[2])}
 const ground=[]
 for(let i=-2;i<=2;i++)for(const edge of [-.5,0,.5])ground.push(land(w*i/4,d*edge))
 const b=min(...ground)-1.1
 const door=land(0,d*.5+.15)
 const arch=max(door+4.41,max(...ground)+2.03-(n-1)*3.34)
 const wall=arch+3.34*(n-1)
 return {P,b,land,arch,wall,door}
}
function house(o,b,f,s,j){
 const [x,z,w,d,n,a,c,roof,form]=s
 const {P,b:base,land,arch,wall,door}=front52(o.y,s)
 const g=o.main,D=d*.5,W=w*.5,face=D+.086,H=wall
 const local=(mesh,u,h,v,L,B,G,c)=>mesh.box(...P(u,h,v),L,B,G,c,a)
 const floor=door+.76
 local(g,0,(base+floor)*.5,0,w+.34,floor-base,d+.32,ash)
 local(g,0,(H+floor)*.5,0,w,H-floor,d,c)
 local(g,0,H-.069,0,w+.451,.224,d+.453,0xe2c297)
 local(b,0,arch-.219,face,w+.5,.223,.449,pale)
 const wing=W+.632,eave=D+.626
 const rise=form==='g'?min(4.21,w*.275):min(3.572,d*.216)
 const peak=H+rise
 if(form==='g'){
  for(const v of [-D,D])g.quad(P(-W,H,v),P(W,H,v),P(0,peak,v),P(0,peak,v),c)
  for(const side of [-1,1]){
   g.quad(P(0,peak,-eave),P(0,peak,eave),P(side*wing,H-.173,eave),P(side*wing,H-.173,-eave),roof,side<0?.899:1.04)
   b.beam(P(0,peak+.041,eave),P(side*wing,H-.174,eave),.117,tar,4)
  }
  b.beam(P(0,peak,-eave),P(0,peak,eave),.163,shade(roof,1.41),5)
  local(b,0,H+.869,face,1.547,1.13,.241,chalk)
  local(b,0,H+.869,face+.14,1.248,.861,.111,iron)
 }else if(form==='hip'){
  const ridge=max(.647,W-.785*D)
  for(const side of [-1,1]){
   g.quad(P(-wing,H,side*eave),P(wing,H,side*eave),P(ridge,peak,0),P(-ridge,peak,0),roof,side<0?.82:1)
   g.quad(P(side*ridge,peak,0),P(side*wing,H,eave),P(side*wing,H,-eave),P(side*ridge,peak,0),roof,.851)
   for(const k of [-1,1])b.beam(P(side*ridge,peak,0),P(side*wing,H,eave*k),.114,shade(roof,1.373),4)
  }
 }else{
  const saw=3,reach=2*eave/saw
  for(let i=0;i<saw;i++){
   const v=i*reach-eave
   g.quad(P(-wing,H,v),P(wing,H,v),P(wing,peak,v+reach),P(-wing,peak,v+reach),roof)
   local(g,0,H+.5*rise,v+reach,w+.092,rise,.152,plumb)
   for(const side of [-1,1])g.quad(P(side*W,H,v),P(side*W,H,v+reach),P(side*W,peak,v+reach),P(side*W,H,v),c)
   local(b,0,peak-.051,v+reach,2*wing,.2,.351,tar)
   for(let k=-3;k<=3;k++)local(b,k*.149*w,H+rise*.5,v+reach+.094,.171,rise,.152,ash)
  }
 }
 const vent=j%3===0?-.635*W:.586*W
 local(g,vent,peak-.529,-.32*D,1.221,3.93,1.339,0x86412e)
 local(g,vent,peak+1.382,-.32*D,1.572,.313,1.56,ash)
 o.lot(x,z,w+.23,d+.31,base,H+.04,-a)
 o.lot(x,z,w*.922,d*.914,H,peak+.179,-a)
 const [cx,cy,cz]=P(vent,peak,-.32*D)
 o.lot(cx,cz,1.568,1.56,cy-1.6,cy+1.541,-a)
 o.mark(x,z,w*.8,d*.93,.72)
 const count=max(3,Math.floor(.31*w)),step=(w-1.74)/count
 for(const side of [-1,1]){
  local(b,side*(W-.289),(H+base)*.5,D,.531,H-base,.407,j%3===1?chalk:shade(c,.691))
  if(j<4){
   const U=side*(W+.044)
   for(let k=-1;k<=1;k++){
    local(b,U,H-1.737,k*d*.249,.183,2.057,1.123,iron)
    local(f,U,H-2.821,k*d*.249,.361,.136,1.472,chalk)
   }
  }
 }
 for(let col=0;col<count;col++){
  const u=(col+.5-count*.5)*step
  for(let row=1;row<n;row++){
   const y=arch+(row-.5)*3.34
   const t=row+col+j,span=t%5===1?1.44:1.247
   local(b,u,y,D+.02,span+.28,2.242,.174,chalk)
   local(b,u,y,face+.076,span,1.992,.087,t%6?plumb:0xaf754e)
   local(f,u,y,D+.209,.097,2.091,.088,oak)
   local(f,u,y+.327,D+.218,span,.079,.046,iron)
   if(j%3===1||t%4===2)local(b,u,y-1.15,face,span+.409,.157,.613,ash)
  }
  if(Math.abs(u)>2.88){
   const g=land(u,face),h=arch-g
   if(h>1.69){
    local(b,u,g+h*.54,face,step*.744,h*.68,.187,iron)
    local(f,u,g+h*.719,face+.14,step*.631,.142,.091,ash)
   }
  }
 }
 const width=j%3?3.147:4.157
 local(b,0,(arch+door)*.5-1.46,face,width,arch-door+1.646,.232,j%2?0x4c6564:0x764531)
 for(let i=-3;i<=3;i++)local(f,i*width*.132,(arch+door)*.5-.54,face+.121,.078,arch-door-.074,.029,tar)
 if(j<5||j%3===1){
  const v=face+1.96,y=arch-1.213
  for(let i=0;i<11;i++){
   const u=(i-5.5)*.504
   b.quad(P(u,y+.539,face),P(u+.504,y+.539,face),P(u+.504,y,v),P(u,y,v),j%3?i%3?steel:plumb:i%2?ore:pale)
   b.quad(P(u,y,v),P(u+.504,y,v),P(u+.504,y-.24,v),P(u,y-.24,v),j%3?steel:i%2?ore:pale)
  }
  for(const side of [-1,1])b.beam(P(side*2.54,y-.872,face),P(side*2.54,y,v),.084,iron,5)
  const [U,_,V]=P(0,y,face+1.19)
  o.lot(U,V,5.71,1.95,y-.26,y+.611,-a)
 }
}
// The shared main and service gallery tie the fuel
// tanks together. Penetrations end at the real shoulder of each tank.
function service(o,b,n){
 const p=[[51,-16],[60,-28],[81,-33.7],[100,-44.4],[122,-55.8]]
 const h=28.26
 for(let j=0;j<p.length;j++){
  const [x,z]=p[j],base=o.y(x,z)
  if(j>0){
   const [X,Z]=p[j-1],a=Math.atan2(z-Z,x-X)
   for(const s of [-1,1]){
    const dx=s*1.421*sin(a),dz=-s*1.421*cos(a)
    const P=t=>[X+dx+(x-X)*t,h,Z+dz+(z-Z)*t]
    const top=t=>{const q=P(t);q[1]+=1.274;return q}
    b.beam(P(0),P(1),.141,steel,5);b.beam(top(0),top(1),.092,iron,5)
    for(let i=0;i<9;i++)n.beam(i%2?P(i/9):top(i/9),i%2?top((i+1)/9):P((i+1)/9),.074,steel,4)
   }
   o.main.beam([X,h+.173,Z],[x,h+.173,z],.453,0x884b35,7)
   o.lot(.5*(x+X),.5*(z+Z),hypot(x-X,z-Z),3.16,h-.362,h+1.49,a)
  }
  for(const s of [-1,1]){
   const u=x+.677*s,v=z+1.28*s,y=o.y(u,v)
   b.box(u,(y+h)*.5-.21,v,.401,h-y+.54,.422,iron)
   b.box(u,y+.366,v,.892,1.094,.891,ash)
   o.solid(u,v,.51,y-.55,h+.36)
   for(let i=0;i<4;i++)n.beam([u,y+(h-y)*i/4,v],[x-.677*s,y+(h-y)*(i+1)/4,z-1.28*s],.068,steel,4)
  }
  b.beam([x-.94,h,z-1.638],[x+.942,h,z+1.637],.241,ore,5)
  if(j>=2){
   const k=j-2,U=82+k*21,V=-22-k*11,Y=o.y(U,V),H=Y+(k===1?21.1:13.3)
   b.beam([x,h+.173,z],[x,H,z],.413,ore,7)
   b.beam([x,H,z],[U-.741,H,V-7.81],.433,ore,7)
   n.beam([x,H-.65,z],[x,H+.612,z],.597,zinc,10)
   o.solid(x,z,.442,min(H,h)-.41,max(H,h)+.6)
  }else if(j===0){
   o.main.beam([x,h,z],[x,base,z],.428,ore,7)
   o.solid(x,z,.45,base,h+.45)
  }
 }
}
export function dockRow52(o,b,n){
 frontages52.forEach((s,j)=>house(o,b,n,s,j))
 service(o,b,n)
}

