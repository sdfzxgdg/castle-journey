// Strike and dip follow the new drainage divide. A tilted limestone rib has
// two faces and tapers back into the measured slope at both ends. No rings
// around individual summits. The approach road and lake path remain open.
import * as T from '../vendor/three.module.min.js'
import {height,block,parcel,collision,waterY} from '../atlas.mjs.js'
import {batch,random,shade} from '../sculpt.mjs.js'
import {sprays,scatter,leaves} from './canopy.mjs.js'
import {finishSurface} from './weathering.mjs.js'
import {bridle,stepAt,gapToRoad} from './folds.mjs.js'
import {outcrop} from './karst.mjs.js'
const {sin,cos,min,max,PI,abs,hypot}=Math
export function fissures(draw,soil){
 const r=random(9162)
 function fin(x,z,L,w,tall,a){
  const U=cos(a),V=sin(a),n=10,p=.43+.32*r(),loose=[]
  let prev,low=1e5,high=-1e5
  const base=height(x,z)>149?0x8d938e:0x767d6b,green=0x727c4e
  for(let i=0;i<=n;i++){
   const t=i/n,f=.92*sin(t*PI)+.08
   const u=L*(2*t-1),v=w*(.31*sin(4.57*t+p)+.186*(r()-.5))
   const b=x+u*U+v*V,c=z-u*V+v*U
   const peak=tall*(1.03-.76*abs(t-p)+r()*.081)*f
   const row=[]
   const cut=r()>.798?.36:.051
   for(const [width,y,albedo] of [[-.93,-.18,.58],[-.37,.54,.78],[-.24,.91,1.16],[.079,1.,1.19],[.39,.36,.75],[.58,-.146,.43]]){
    const k=w*(width+.041*(r()-.5))*(.69+.31*f)
    const X=b+V*k,Z=c+U*k,H=height(X,Z)
    // A narrow split runs down the leeward face, not across the strata.
    const Y=H+(y>0?y*peak*(1-.43*cut)-.096:y*tall-.33)
    low=min(low,Y);high=max(high,Y)
    row.push(draw.pt(X,Y,Z,y<.6&&H<151&&i%4===1?green:base,albedo*(.89+.16*r())))
   }
   if(prev)draw.band(prev,row,false)
   if(i>0&&i<n&&i%3===0&&peak>.75)loose.push([b,c,u])
   prev=row
  }
  for(const [b,c] of loose)soil.paint(b,c,1.31*w,1.28*w,.31)
  if(high-low>.86)parcel(x,z,L*2,1.53*w,low,high,-a)
 }
 for(let j=0;j<81;j++){
  const x=986+257*r(),z=6378+733*r(),y=height(x,z)
  if(y<113||gapToRoad(x,z)<36||y<waterY(x,z)+9)continue
  const dx=height(x+6,z)-height(x-6,z),dz=height(x,z+6)-height(x,z-6)
  if(hypot(dx,dz)<2.4)continue
  const a=Math.atan2(dx,dz)+.34*r()-.15
  const w=2.74+r()*4.42,L=9+r()*13.2,H=(.61+r()*.61)*min(w,6)
  fin(x,z,L,w,H,a)
  if(j%3===1)fin(x+2*L*cos(a)*.43+w*sin(a),z-2*L*sin(a)*.43+w*cos(a),L*.56,w*.47,H*.57,a-.17)
 }
}

// A long-lived field maple. Tapered root buttresses, a hollow pollard and
// a low south-facing limb support clusters of smaller, windblown sprays.
// Static timber and loose leaves have independent normals and shadows.
export function shelter(scene,soil,stone,shrubs,oaks){
 const b=batch(),r=random(36112),crowns=[],lower=[],buds=[]
 const wood=0x53412c,bark=0x46341e
 // Camera-only envelopes follow the low branches rather than the trunk.
 // Include the nearby oaks, whose crowns extend over the return path.
 const guards=[]
 for(const [,x,y,z,w,h,d] of oaks)if(hypot(x-1500,z-6530)<65){
  guards.push({x,y:y+h*.76,z,r:max(w,d)*1.39+.72})
 }
 function maple(x,z,h,w,phase){
  const y=height(x,z)
  if(collision(x,y,z,.68,h*.34)||y<waterY(x,z)+.3||bridle(x,z)<5.9)return
  const v=(dx,H,dz)=>[x+dx*w,y+h*H,z+dz*w]
  const beam=(a,c,t,k,q=wood,n=8)=>b.beam(a,c,t*w,q,n,k*w)
  for(let j=0;j<9;j++){
   const a=j*2.4+phase,dx=sin(a),dz=cos(a),d=1.13+r()*.9
   const mid=v(.71*dx,.032,.71*dz)
   const X=x+d*w*dx,Z=z+d*w*dz
   beam(v(0,.16,0),mid,.267,.19,j%4?bark:0x55502b)
   beam(mid,[X,height(X,Z)-.129,Z],.199,.043)
   if(j%2){
    const X=x+dx*w*1.3,Z=z+dz*w*1.5
    shrubs.push(['Hedge',X,height(X,Z)-.167,Z,1.28,.73+r()*.48,1.29,0x506521,phase+j])
   }
  }
  const knee=v(.039,.17,-.12),fork=v(.31,.313,-.07)
  beam(v(-.14,-.046,0),knee,.622,.453,bark,13)
  beam(knee,fork,.478,.364,wood,13)
  for(let k=0;k<14;k++){
   const a=k*2.4+phase,c=cos(a),s=sin(a)
   const A=v(.519*c,.023,.519*s),B=v(.442*c+.03,.173,-.11+.442*s),D=v(.31+.355*c,.309,-.07+.355*s)
   beam(A,B,.066,.037,k%3?0x61472b:0x67563a,5)
   if(k%3)beam(B,D,.036,.009,0x6a5030,4)
  }
  for(let j=0;j<9;j++){
   const a=phase+j*2.398+.38*r(),dx=cos(a),dz=sin(a)
   const span=(.76+.34*r())*(1.16-.052*j),u=.391+.028*j
   const stub=v(.24+dx*.87*span,u,-.035+dz*.96*span),knot=v(.12+dx*span*1.98,u+.08+.057*r(),dz*span*2.13)
   const thick=.281-j*.0146
   beam(j<2?knee:fork,stub,thick,thick*.739,j%3?wood:bark)
   beam(stub,knot,thick*.75,thick*.48)
   for(let m=-1;m<=1;m++){
    const a1=a+(.61+.3*r())*m,C=cos(a1),S=sin(a1)
    const D=span*(m===0?2.38:1.73)
    const tip=[knot[0]+C*D*w,knot[1]+(.056+.15*r())*h,knot[2]+S*D*w]
    const joint=[.52*knot[0]+.48*tip[0]+.157*w,.61*knot[1]+.39*tip[1],.52*knot[2]+.48*tip[2]]
    beam(knot,joint,thick*.524,.064,wood,6)
    beam(joint,tip,.071,.034,bark,6)
    for(let k=0;k<3;k++){
     const d=a1+1.6*(k-1),l=(.56+r()*.79)*w
     const twig=[tip[0]+l*sin(d),tip[1]+h*(.026+.072*r()),tip[2]+l*cos(d)]
     beam(k?tip:joint,twig,.037,.012,wood,5)
     const pale=(j>4&&m>0)||r()<.22
     const tint=shade(pale?0x879539:j<3?0x456829:0x5e792f,.68+.33*r())
     const W=w*(.89+r()*.57),q=[twig[0],twig[1]-.35*W,twig[2],1.26*W,W*.97,1.36*W,tint,d,.27*r()-.13,.21*r()-.14]
     crowns.push(q)
     if(k===0||j%3===0)lower.push(q)
    }
    // Both leaf resolutions share the same tip and its three sprays.
    const limb=crowns.slice(-3),p={x:0,y:0,z:0,r:0}
    for(const [x,y,z,,h] of limb){p.x+=x/3;p.y+=(y+.5*h)/3;p.z+=z/3}
    for(const [x,y,z,,h] of limb)p.r=max(p.r,hypot(x-p.x,y+.5*h-p.y,z-p.z)+1.5*h)
    guards.push(p)
   }
  }
  soil.paint(x,z,w*4.71,w*4.1,.655)
  block(x,z,w*.536,y-.32,y+h*.42)
  block(x,z,w*3.06,y+.38*h,y+.98*h)
 }
 maple(1515.84,6541.19,8.59,1.12,.76)
 maple(1498.7,6552.86,10.43,1.33,1.61)
 maple(1461.89,6552.76,8.517,1.066,2.93)
 maple(1487,6513.14,9.58,1.13,3.31)
 // Split chalk, a scatter of pebbles in the wheel tracks and a line of
 // larger erratics outside the actual swept width of the moving castle.
 const shoulder=[[1516.87,6539.4,1.066,.72],[1511.2,6543.46,2.41,1.07],[1493.3,6546.8,2.41,1.22],[1485,6515.08,1.08,.66],[1486.3,6516.25,.72,.47],[1495.2,6513.42,1.87,.637]]
 for(const [X,Z,w,h] of shoulder){
  for(let i=0;i<6;i++){
   const a=r()*6.28,sz=i?.079+r()*.37:1
   const x=X+(i?cos(a)*w*1.26:0),z=Z+(i?sin(a)*w:0),y=height(x,z)
   if(bridle(x,z)<3||collision(x,y,z,w*sz,.8))continue
   outcrop(stone,x,z,w*sz,h*sz,.752*w*sz,a*.16+.339,i%3?0x877969:0x696353,soil)
   if(!i||i===5)buds.push([x-.58*w*sz,z+.41*w*sz,.627+.346*r()])
  }
 }
 const grit=batch()
 for(let k=0;k<1854;k++){
  const x=1490+r()*62,z=6530-(x-1500)*.270833+.74*sin(x*.23)+(r()-.5)*5.2
  const g=bridle(x,z),dry=stepAt(.25,.87,g)
  if(r()>.085+.371*dry||g>.47&&g<1.06&&r()<.82)continue
  const w=(.014+.084*r()**3)*(.76+dry),h=w*(.162+.259*r())
  grit.ell(x,height(x,z)-h*.359,z,w,h,w*(.46+.41*r()),[0x897351,0x786446,0xc49b72,0x706453,0xd5ba87][k%5],6,3,r()*PI)
 }
 const gritMesh=grit.attach(scene,new T.MeshLambertMaterial({vertexColors:true}),'牧道・車轍碎石',false)
 const woodMesh=b.attach(scene,finishSurface(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'bark'),'牧道・老楓與樹瘤',true)
 const near=scatter(scene,sprays('Hedge',0),crowns,leaves(),'牧道・庇蔭樹冠')
 const mid=scatter(scene,sprays('Hedge',1),lower,leaves(),'牧道・樹冠遠')
 if(near)near.userData.berthCrowns=guards
 for(const o of [woodMesh,mid,near])if(o)o.layers.enable(8)
 return {buds,update(d,fine){
  gritMesh.visible=d<92
  if(!woodMesh)return
  woodMesh.visible=d<(fine?730:466)
  const close=d<(fine?154:76)
  near.visible=close;mid.visible=!close&&woodMesh.visible
  woodMesh.castShadow=near.castShadow=d<157
  mid.castShadow=false
 }}
}
