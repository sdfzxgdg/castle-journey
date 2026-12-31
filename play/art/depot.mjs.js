import * as T from '../vendor/three.module.min.js'
import {parcel,height} from '../atlas.mjs.js'
import {PI,batch,random,shade,cos,sin,hypot,tau} from '../sculpt.mjs.js'
import {slider52,trolley52} from './airfield52-joinery.mjs.js'
import {runway52} from './airfield52-verge.mjs.js'
import {crown52,frame52} from './airfield52-frames.mjs.js'
import {finishSurface} from './weathering.mjs.js'
import {ageHangar,factory} from './factory.mjs.js'
import {drafting} from './blueprint.mjs.js'
import {airSurface} from './air-surface89.mjs.js'
import {courier} from './courier.mjs.js'
// Local u is the runway heading, v is towards the sheds. Project tag,
// shadows, thresholds, and wall volumes with the same transform.
const angle=PI/3,S=sin(angle)
export const fieldPoint=(u,v)=>[1980+.5*u+S*v,6400-S*u+.5*v]
export function onApron(p){
 const x=p.x-1980,z=p.z-6400
 if(Math.abs(x)>142||Math.abs(z)>200)return false
 const u=.5*x-S*z,v=S*x+.5*z
 return (Math.abs(u+85)<33.41||Math.abs(u+7)<33.41)&&v>81.92&&v<119.84&&p.y<85.45
}
const [workX,workZ]=fieldPoint(-18.31,111.88)
export const drawingBoard={x:workX,z:workZ,y:75,label:'木翼機庫・製圖桌',look:angle,pitch:.276}
const chrome=0xcac09e,dark=0x392c24,brown=0x67432d,bark=0x895c39,plank=0xa8794b,iron=0x504b41,glass=0x68828a
const steel=0x657272,red=0xaa3928,white=0xf0e1b4,grey=0xada792,slate=0x363c39
const material=(f=false)=>{const m=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});return f?finishSurface(m,'town'):m}
export function works(scene,soil){
 const aero=new T.Group();aero.position.set(1980,75,6400);aero.rotation.y=angle;aero.name='風起草場・機關庫';scene.add(aero)
 const r=random(78032),h=batch(),w=batch(),n=batch(),spark=batch(),wood=ageHangar(material(true)),paint=airSurface()
 const ballast=(x,z,width,d,a=.54)=>soil.paint(...fieldPoint(x,z),width,d,a)
 const mark=(x,z,width,d,b,t,yaw=0)=>parcel(...fieldPoint(x,z),width,d,75+b,75+t,-angle-yaw)
 const Y=(x,z)=>height(...fieldPoint(x,z))-75
 const beam=(a,b,t=.115,c=brown)=>w.beam(a,b,t,c,5)
 function cabin(X,opened){
  const W=32.6,Z=101,D=17.82,front=Z-D,back=Z+D
  const peak=crown52(X)
  // Raised foundation and floor, floorboards streaked along the direction
  // of the trolley. Aisles are open to full size, not a circular barrier.
  h.box(X,-.318,Z,65.6,.662,D*2+.27,0x706859)
  for(let i=-16;i<=16;i++){
   const x=X+i*1.966
   h.box(x,.014,Z,1.956,.016,D*2,shade(i%9===0?0x8a735a:0x776554,.8+.24*r()))
   if(i%3===0)ballast(x,Z,9,24,.83)
  }
  for(const i of [-1,1]){
   const x=X+W*i
   h.box(x,1.94,Z,.4,4.62,D*2,brown)
   h.box(x,8.91,Z,.45,3.6,D*2,0xb49b7d)
   mark(x,Z,.55,36.21,-.58,10.77)
   h.box(x,5.68,Z,.073,2.99,D*2,0x546365)
   for(let j=0;j<24;j++){
    const z=front+(j+.5)*D/12
    w.box(x,2,z,.5,4.31,1.44,shade(bark,.68+.37*r()))
    w.box(x,5.72,z,.15,2.2,1.36,j%5===0?0x7d8982:glass)
    w.box(x,5.53,z-.713,.63,3.41,.103,dark)
   }
   for(const y of [.28,4.18,5.74,7.16,10.49])h.box(x,y,Z,.64,.19,36.45,brown)
   for(let j=0;j<7;j++){
    const z=front+(back-front)*j/6
    h.box(x,5.38,z,.733,11,.5,dark)
    h.box(x,.487,z,.866,1.1,.807,0x716352)
    h.beam([x,7.25,z],[x-3.51*i,10.6,z],.198,brown,5)
   }
   frame52(X,i,h,w,n,spark,r)
   // Stack the sliding leaves against the fixed wall. The clear opening
   // equals twice the visible jamb, including the threshold at foot height.
   const half=opened?15.04:11.68
   mark(X+i*(half+W)*.5,front-.25,W-half,1.11,-.12,8.37)
   const span=(W-half)/3
   for(let j=0;j<3;j++){
    const x=X+i*(half+span*(j+.5)),z=front-.52+j*.20
    h.box(x,4.06,z,span+.048,8.132,.187,shade(0xd5c4a2,.811+r()*.18))
    for(let p=-5;p<=5;p++)w.box(x+p*span/11,2.325,z-.108,span/11-.033,4.4,.059,shade(0xc9b388,.86+.173*r()))
    h.box(x,5.981,z-.08,span-.14,2.398,.13,0x445152)
    for(let p=0;p<4;p++){
     const a=x+span*((p+.5)/4-.5)
     w.box(a,6.02,z-.163,span/4-.17,2.064,.034,p===1?0x7f9499:glass)
     w.box(a+span/8,5.98,z-.238,.103,2.39,.086,brown)
    }
    for(const y of [.25,4.642,7.21,8.076])h.box(x,y,z-.125,span,.228,.304,brown)
    for(let s of [-1,1])h.box(x+s*(span/2-.07),4.18,z-.128,.182,8,.29,dark)
    slider52(w,n,x,z,span)
   }
  }
  h.box(X,9.48,front,65.65,2.54,.419,0x503b2e)
  h.box(X,8.539,front-.372,66.19,.865,.408,0x593c29)
  h.box(X,7.99,front-.62,66.36,.122,.312,iron)
  h.box(X,10.78,front-.273,67,.341,.762,dark)
  h.box(X,2.13,back,65,4.59,.382,0x755335)
  h.box(X,8.66,back,65,4.236,.386,0x9b8764)
  mark(X,back,65.72,.58,-.54,11.31);mark(X,front-.217,66,.95,7.92,11)
  for(let j=-4;j<=4;j++){
   const a=Math.max(0,Math.abs(j)-.5)*4.41/19.84
   mark(X,Z+j*4.41,68.16,4.473,Math.abs(j)===4?9.64:10.132,peak+.211+(10.28-peak)*a)
  }
  for(let j=-4;j<=4;j++){
   const a=j*7.19+X
   h.box(a,5.12,back,.38,10.53,.882,dark)
   if(j!==4)beam([a,1,back-.32],[a+7,4.3,back-.32],.127,brown)
  }
  for(let j=-20;j<=20;j++){
   const x=X+j*1.57,c=r()<.21?0x869e9e:0x496670
   w.box(x,9.78,front-.265,1.417,1.45,.201,c)
   w.box(x,9.78,front-.388,.076,1.481,.091,iron)
   // Alternating clear panes give real views of the fields beyond.
   if(j%7<4)w.box(x,5.48,back,1.48,2.342,.146,shade(c,.78))
   h.box(x-.785,5.45,back,.107,2.427,.147,iron)
  }
  w.box(X,9.76,front-.393,65,.074,.081,brown)
  h.box(X,5.57,back,65,.113,.259,brown)
  // Actual work lanes: two flush rails and a cabinet with a gauntlet of
  // open shelves. Finishing bench is behind the left jamb, clear at centre.
  for(const i of [-1,1]){
   const x=X+i*1.47
   trolley52(w,n,x)
  }
  function chest(x,z,s){
   h.box(x,.918,z,5.48,.207,1.44,shade(plank,.67))
   mark(x,z,5.48,1.42,0,1.36)
   for(let i of [-1,1])for(let k of [-1,1])w.box(x+i*2.54,.481,z+k*.535,.187,.966,.21,dark)
   n.box(x,.58,z,2.852,.52,1.1,brown)
   for(let j=-1;j<=1;j++){
    n.box(x+j*.92,.61,z-.58,.88,.379,.096,bark)
    n.box(x+j*.92,.61,z-.66,.193,.05,.078,iron)
   }
   for(let j=0;j<5;j++){
    const x1=x-2.12+j*.341,h=.27+.25*r()
    n.beam([x1,1,z],[x1,1+h,z],.146,j%2?red:iron,10)
    n.beam([x1,1+h,z],[x1,1+h+.03,z],.153,chrome,10)
   }
   if(Math.abs(x+19.71)<.01){mark(x+1.36,z,2.93,1.27,1.021,2.18);return}
   // Every table is a different step in the wing work. Keep the random
   // stream for the gable rafters independent of these small props.
   if(Math.round(x)%3===0){
    for(let j=0;j<4;j++){
     n.beam([x+.42,1.107,z-.392+.21*j],[x+2.51,1.107,z-.392+.21*j],.084,j===1?white:chrome,12)
     n.beam([x+2.464,1.107,z-.392+.21*j],[x+2.513,1.107,z-.392+.21*j],.048,plank,12)
    }
   }else if(Math.abs(Math.round(x*3))%2===0){
    n.box(x+1.43,1.039,z,2.111,.032,1.068,0x5c4331,s*.03)
    for(let j=0;j<4;j++){
     const z0=z-.388+.238*j
     n.ell(x+1.483,1.096,z0,.982,.043,.102,0xdfb270,12,4,.019*s)
     for(let i=0;i<3;i++)n.ell(x+1.296+i*.266,1.13,z0,.087,.018,.064,dark,8,4)
    }
   }else{
    for(let j=0;j<4;j++){
     n.box(x+1.477,1.041+j*.04,z,1.677,.04,.987,j===3?0xc4c4ad:plank,s*.036*j)
    }
    n.box(x+1.284,1.203,z-.184,.104,.034,.631,brown,s*.13)
    n.box(x+1.41,1.204,z+.11,1.148,.025,.081,steel,s*.13)
   }
  }
  for(let s of [-1,1]){
   for(let j=0;j<4;j++)chest(X+s*(6+j*6.71),114,s)
   for(let i=0;i<6;i++){
    const x=X+s*(22+2.14*i%8),z=91+(i>3?6:1)+2*r(),H=1+r()*1.497
    h.box(x,H/2,z,1.83,H,1.74,shade(plank,.66+.21*r()))
    for(let k of [-1,1]){
     w.box(x+k*.812,H/2,z-.846,.133,H,.182,bark)
     w.box(x,H/2+k*(H/2-.072),z-.86,1.852,.138,.151,bark)
    }
    w.beam([x-.81,.16,z-.903],[x+.81,H-.16,z-.903],.082,bark,4)
    mark(x,z,1.88,1.85,0,H)
   }
  }
 }
 cabin(-7,false);cabin(-85,true)
 // The loader sits off the apron beyond the nose of the ship. No
 // crates, screening cloth or houses across the take-off sightline.
 function wheel(X,Y,Z,R){
  n.beam([X-.086,Y,Z],[X+.086,Y,Z],R,iron,14)
  n.beam([X-.109,Y,Z],[X+.109,Y,Z],R*.74,dark,14)
  for(let s of [-1,1])for(let i=0;i<6;i++){
   const a=i*tau/6
   n.beam([X+s*.119,Y,Z],[X+s*.119,Y+R*.75*cos(a),Z+R*.75*sin(a)],.043,plank,4)
  }
 }
 for(const [x,z] of [[-44,73],[-106,74],[18,72]]){
  const h0=Y(x,z)
  ballast(x,z,3.24,4,.68)
  mark(x,z,3.32,5.02,h0-.03,h0+2.68)
  h.box(x,h0+.796,z,2.88,.214,5.03,bark)
  for(let side of [-1,1]){
   for(let t of [-1,1])wheel(x+side*1.463,h0+.465,z+t*1.68,.465)
   for(let k=0;k<3;k++){
    const m=z+.21-2+k*1.77,top=h0+1.56
    h.box(x+side*.69,top,m,1.334,1.31,1.425,shade(plank,.76+.43*r()))
    for(let step of [-1,1]){
     w.box(x+side*.69,top+step*.608,m,1.383,.117,1.46,brown)
     w.box(x+side*.69+step*.53,top,m,.135,1.324,1.467,0x755238)
    }
   }
  }
  for(let j of [-1,1])n.beam([x+.44*j,h0+.657,z-2],[x+.21*j,h0+.23,z-4.77],.084,iron,6)
 }
 // Joinery trestles by the drawing table, with a laminated propeller
 // blank. A clear walking lane runs past the end towards the runway.
 for(let x of [-25.65,-22.55]){
   for(let s of [-1,1])w.beam([x,.02,110.55+s*.49],[x,1.14,110.55],.086,plank,5)
   n.box(x,1.076,110.55,.252,.05,.887,brown)
 }
 w.ell(-24.1,1.201,110.55,2.732,.105,.28,0x985832,13,7)
 w.beam([-24.1,1.17,110.55],[-24.1,1.4,110.55],.342,plank,12)
 n.beam([-24.1,1.35,110.55],[-24.1,1.414,110.55],.114,dark,9)
 mark(-24.1,110.55,5.57,.82,0,1.42)


 // Machinist's office and glazed lantern. Each face has a recessed,
 // latticed window. The parapet stands proud of the lower brick walls.
 const x=-138,z=92,y=Y(x,z)
 mark(x,z,9.61,8.72,y-1,y+21.76)
 mark(x,z,15.27,13.14,y+21.72,y+29.15)
 mark(x,z,.56,.56,y+28.16,y+36)
 h.box(x,y+10.37,z,9.57,22.52,8.71,0xead5aa);h.box(x,y+.22,z,9.91,2.104,9.12,0x706456)
 ballast(x,z,9,11)
 for(let side of [-1,1]){
  for(let i=-1;i<=1;i++)for(let k=0;k<5;k++){
   const Y=y+4.47+k*3.45,X=x+1.66*i
   h.box(X,Y,z+4.416*side,1.55,2.32,.19,brown)
   w.box(X,Y,z+4.524*side,1.253,2.011,.076,k%3?glass:slate)
   w.box(X,Y-.218,z+4.573*side,1.38,.073,.059,plank)
   w.box(X,Y-1.098,z+4.541*side,1.71,.126,.512,grey)
  }
  for(let j of [-1,1])h.box(x+side*4.697,y+11,z+4.18*j,.433,21.72,.64,shade(white,.882))
  for(let i=0;i<10;i++){
   const X=x-6.03+i*1.34
   w.box(X,y+24.519,z+5.41*side,.154,4.83,.157,white)
   w.box(x+6.123*side,y+24.519,z-5.373+i*1.19,.158,4.89,.139,white)
   w.box(x+7.34*side,y+22.793,z-6.13+i*1.36,.088,1.271,.094,iron)
   w.box(x-7.28+i*1.616,y+22.793,z+6.14*side,.079,1.271,.093,iron)
  }
  for(let v of [22.72,23.4,25.464]){
   const a=v<25
   w.box(x,y+v,z+side*(a?6.14:5.423),a?14.75:12.38,.084,.094,a?iron:white)
   w.box(x+side*(a?7.34:6.123),y+v,z,.09,.088,a?12.353:10.99,a?iron:white)
  }
  for(let i=-3;i<=3;i++)w.beam([x+i*1.409,y+20,z+4.29*side],[x+i*1.409,y+21.71,z+6.172*side],.167,brown,5)
 }
 h.box(x,y+21.946,z,15.26,.479,13.13,dark);h.box(x,y+24.648,z,12.17,4.97,10.709,0x354e57)
 h.box(x,y+27.522,z,13.844,1.263,12.168,red);h.box(x,y+28.37,z,14.236,.48,12.668,iron)
 h.beam([x,y+28,z],[x,y+35.62,z],.159,iron,6,.082)
 spark.ell(x,y+35.77,z,.262,.34,.262,0xff8451,8,6)
 function aircraft(u,v,a,c,repair=false){
  const P=courier(c,true,repair).attach(aero,paint,repair?'更換汽缸的飛機':'停機坪・木翼運輸機',true)
  const y=Y(u,v)
  P.position.set(u,y+1.84,v);P.rotation.y=a
  const matrix=(p,q,w,d,b,t)=>mark(u+cos(a)*p+sin(a)*q,v-sin(a)*p+cos(a)*q,w,d,y+b,y+t,a)
  matrix(0,.03,1.64,11.18,.92,3.24);matrix(0,.23,18.27,2.51,2.652,3.38)
  matrix(0,-4.5,6.54,2.13,2.076,3.51);matrix(0,-5.17,.477,2.03,2.23,4.447)
  matrix(0,5.418,repair?1.55:.65,.65,repair?.95:.186,repair?2.76:3.517)
  for(let s of [-1,1])matrix(s*1.4,1.46,.52,1.176,0,1.721)
  for(let s of [-1,1])matrix(s*1.08,.83,1.01,2.19,.635,2.16)
  ballast(u,v,7,7,.79)
 }
 aircraft(-68,55,PI-.151,0x496683);aircraft(-36,54.5,PI-.07,0xc03724);aircraft(-4,55,PI+.219,0xefaa31)
 aircraft(-92,101,PI-.15,0xe8c17b,true);aircraft(.5,102,PI+.174,0x797c4d,true)
 const tend=factory(scene,aero,h,w,n,mark,fieldPoint)
 h.attach(aero,wood,'飛行工場・木構機庫與觀測台',true)
 const internal=w.attach(aero,wood,'鋅瓦、拉桿與傳動滑門',true)
 const tools=n.attach(aero,wood,'圖桌與維修工具',true)
 const workshop=drafting(aero),strip=runway52(aero,Y)
 const lamps=spark.attach(aero,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}),'工場燈')
 return (p,quality,t=0,full=true)=>{
  workshop(t,p)
  strip(p,quality,t)
  if(!full)return
  const d=hypot(p.x-2050,p.z-6482,p.y-78)
  tend(d)
  aero.visible=d<3280;internal.visible=d<(quality?699:453);lamps.visible=d<523;tools.visible=d<(quality?192:118)
 }
}
