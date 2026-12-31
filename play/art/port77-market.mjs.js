// The old fish trays sat below the line of sight. Incline the original
// ice, herring, shellfish and crate rims as one unit about the counter lip.
// Neither the roof nor either crate lid used by the tabby is touched.
import {counter} from '../koriko-cargo.mjs.js'
import {cut,workshop} from './port77-workshop.mjs.js'
const {cos,sin,hypot,PI,abs}=Math
const {x:X,y:Y,z:Z}=counter
const white=0xffe7b7,steel=0x496263,ink=0x253e45,ochre=0xeaad52,oak=0xac6034,rope=0xd9b580
const trayColours=new Set([0x5c5d4d,0xbd8a56,0xba8752,0xd4ddd3,0xaccaaf,0xb8c7c5,0x455265,0x647478])
const A=.402,C=cos(A),S=sin(A)
function incline(x,y,z){
 const d=x+.821,h=y-1.0795
 return [X-.821+d*C-h*S,Y+1.099+d*S+h*C,Z+z]
}
function tray(T,mesh){
 const ok=cut(T,mesh,(tag,c,i,p)=>tag===4||c===0x45595a||c===0x853f2e||c===0xb28657&&p[i*3]<9.02,n=>n===287+16*42)
 if(!ok)return false
 const g=mesh.geometry,{paint:a,position,normal}=g.attributes,p=position.clone(),n=normal.clone()
 for(let i=0;i<p.count;i++){
  const j=4*i,k=a.array[j+3],tint=(a.array[j]<<16)+(a.array[j+1]<<8)+a.array[j+2]
  if(!(trayColours.has(tint)||k===6))continue
  p.setXYZ(i,...incline(position.getX(i)-X,position.getY(i)-Y,position.getZ(i)-Z))
  const u=normal.getX(i),v=normal.getY(i)
  n.setXY(i,C*u-S*v,S*u+C*v)
 }
 g.setAttribute('position',p);g.setAttribute('normal',n)
 return true
}
function support(T){
 const q=workshop(T),plank=q.part(1),iron=q.part(11),brass=q.part(3),cloth=q.part(13)
 const p=(x,y,z)=>[X+x,Y+y,Z+z]
 for(const sign of [-1,1]){
  const end=sign*(counter.depth+.713)
  for(const d of [-1,1]){
   const z=end+d*.391
   iron.box(...p(-.686,.541,z),.043,.916,.068,steel)
   for(const h of [.187,.971])brass.beam(p(-.727,h,z),p(-.692,h,z),.023,ochre,7)
  }
  // Recessed lifting handle and articulated rope bail on the crate front.
  plank.box(...p(-.669,.666,end),.034,.119,.407,0x38241c)
  for(const o of [-1,1])iron.beam(p(-.662,.678,end+o*.177),p(-.716,.678,end+o*.177),.033,ink,7)
  const handle=t=>p(-.72-.027*sin(t*PI),.678-.121*sin(t*PI),end-.177+.354*t)
  for(let i=0;i<8;i++)cloth.beam(handle(i/8),handle((i+1)/8),.022,rope,6,.022,false)
 }
 for(const edge of [-1.37,-.476,.476,1.37]){
  const a=incline(-.789,1.081,edge),b=incline(.189,1.081,edge)
  plank.beam([a[0],Y+1.104,a[2]],b,.034,0x764125,4)
  plank.beam([b[0],Y+1.084,b[2]],b,.037,oak,4)
  plank.beam([a[0]+.113,Y+1.099,a[2]], [b[0],Y+1.099,b[2]],.028,0x815134,4)
 }
 for(const s of [-1,1]){
  const u=s*.951
  for(let i=0;i<4;i++){
   const x=-.574+.186*i
   // Broken silver lateral lines, gill plates and dorsal markings.
   const P=(a,b,c)=>incline(x+a,1.196+b,u+c)
   const tone=i%2?0x7cb8b2:0x9faebc
   const y=v=>.071*Math.sqrt(Math.max(.01,1-((v-.035)/.241)**2))
   for(let k=0;k<7;k++){
    const z0=-.141+.044*k,z1=z0+.044
    iron.beam(P(-.058,.814*y(z0),z0),P(-.058,.814*y(z1),z1),.007,tone,4,.007,false)
   }
   for(let k=0;k<5;k++){
    const z=-.084+.044*k
    iron.beam(P(-.026,.118,z),P(.026,.118,z+.024),.006,steel,4,.005,false)
   }
   const eye=P(-.024,.052,.206)
   brass.beam(P(-.024,.042,.206),eye,.019,0xe0ae64,7,.019)
   iron.beam(eye,P(-.024,.058,.206),.011,0x172f30,7)
  }
 }
 // Fan shells on the centre tray. The flutes rise from the hinge and
 // share the same sloping ice bed as the herring in the side trays.
 const shell=q.part(17)
 for(let j=0;j<12;j++){
  const x=-.604+.224*(j%4),z=-.253+.26*(j/4|0)+.016*sin(j)
  const color=[0xe9b188,0xc97455,0xae7e72,0xe0c896][j%4]
  const t=.45*sin(7.1*j)
  const F=(i,r)=>{
   const a=t+(i-7)*.154,h=.096*r*(i%2?.923:1)
   return incline(x-.071+h*1.52*cos(a),1.173+.061*sin(r*1.82)+(i%2?0:.012)*r,z+h*1.23*sin(a))
  }
  for(let i=0;i<14;i++){
   shell.quad(F(i,.034),F(i+1,.034),F(i+1,.862),F(i,.862),color,i%2?.69:1.024)
   shell.quad(F(i,.862),F(i+1,.862),F(i+1,1),F(i,1),0xf4d6ab,i%2?.72:1.08)
   shell.quad(F(i,1),F(i+1,1),incline(x,1.136,z),F(i,.034),0x8b604b,.77)
  }
 }
 // Stile, rim and fasteners. Nothing extends past the existing front lip.
 for(let j=-3;j<=3;j++){
  const z=j*.499
  for(const h of [.144,.866])brass.beam(p(-.881,h,z),p(-.903,h,z),.021,0xc17d45,6)
  if(abs(j)!==3)continue
  iron.box(...p(-.891,.528,z),.039,.939,.092,steel)
 }
 for(let i=-5;i<=5;i++){
  const z=i*.293,tone=i%2?0x206471:white
  for(let k=0;k<5;k++){
   const hem=(u,b)=>p(-1.06-.014*sin(PI*u),1.997-b*(.042+.038*sin(PI*u)),z+.281*(u-.5))
   cloth.quad(hem(k/5,0),hem((k+1)/5,0),hem((k+1)/5,1),hem(k/5,1),tone)
  }
 }
 return q.build()
}
function enamel(T){
 const q=workshop(T),paint=q.part(4),brass=q.part(3),cord=q.part(13)
 const a=(d,y,z)=>[d,y-.371,z],b=(d,y,z)=>a(d,.142*sin(y),.33*cos(y)+z)
 // Front and back pressed enamel plates turn about two real points
 // of suspension under the fascia. Both belong to one moving object.
 for(const v of [-1,1]){
  const face=v*.029
  for(let j=0;j<18;j++){
   const f=j*PI/9,g=f+PI/9
   paint.quad(a(face,0,-.014),b(face,f,0),b(face,g,0),a(face,0,0),0xa84628)
   if(v===1)paint.quad(b(face,f,0),b(-face,f,0),b(-face,g,0),b(face,g,0),0x753824)
   brass.beam(b(face,f,0),b(face,g,0),.009,ochre,4,.009,false)
  }
  paint.quad(a(face,-.044,-.271),a(face,.045,-.271),a(face,.163,-.488),a(face,0,-.423),0xae4d27)
  paint.quad(a(face,-.044,-.271),a(face,0,-.423),a(face,-.163,-.488),a(face,-.056,-.395),0xae4d27)
  paint.beam(a(face,.035,.194),a(v*.044,.035,.194),.036,white,10)
  paint.beam(a(v*.043,.036,.199),a(v*.05,.036,.199),.017,ink,7)
  for(let j=0;j<3;j++){
   const z=.066-.101*j,u=v*.033
   paint.beam(a(u,.079,z),a(u,.005,z-.044),.01,white,5)
   paint.beam(a(u,.005,z-.044),a(u,-.078,z),.01,white,5)
  }
 }
 for(const j of [-.202,.184]){
  cord.beam([0,.01,j],[0,-.291,j],.009,rope,6)
  brass.beam([-.044,-.289,j],[.044,-.289,j],.017,ochre,6)
 }
 return q.build()
}
export function market77(T,group,mat){
 const old=group.getObjectByName('Wharf/Salt shed')
 if(!tray(T,old))return ()=>{}
 const fit=new T.Mesh(support(T),mat),badge=new T.Mesh(enamel(T),mat)
 fit.name='Port / landed catch';badge.name='Port / enamel herring'
 badge.position.set(X-1.079,Y+2.192,Z+.766)
 fit.receiveShadow=badge.receiveShadow=true;group.add(fit,badge)
 return (x,y,z,t,wind)=>{
  const d=hypot(x-X,y-Y,z-Z)
  badge.visible=old.visible&&d<165;fit.visible=d<80
  badge.castShadow=fit.castShadow=d<27
  if(badge.visible)badge.rotation.z=.042+(.018+.078*wind)*(sin(2.33*t)+.3*sin(t*4.71))
 }
}
