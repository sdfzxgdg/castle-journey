import {kitchen104} from './shore-art104.mjs.js'
// World X faces the slip, +Z faces the sea. The porch, kitchen,
// windows and harbour share the same world and the same camera.
import * as T from '../vendor/three.module.min.js'
import {batch,random,sin,cos,tau,hypot,shade} from '../sculpt.mjs.js'
import {parcel} from '../atlas.mjs.js'
import {porch77} from '../art/porch77.mjs.js'
import {finishSurface} from '../art/weathering.mjs.js'
const X=8254,Z=4180,Y=41.14
export function windwardKitchen(parent,house){
 const room=new T.Group();room.name='海岬・坡頂廚房';room.position.set(X,Y,Z);parent.add(room)
 const shell=batch(),b=batch(),glass=batch(),warm=batch(),light=batch()
 const wall=0xf1c875,cream=0xffedcc,teal=0x3b7976,oak=0x99502e,ink=0x543628
 const green=0x637967,bright=0xfff2d4,clay=0xa44e36,red=0xb43b21
 const r=random(6274)
 const solid=(x,z,w,d,y0=-.31,y1=2.79)=>parcel(X+x,Z+z,w,d,Y+y0,Y+y1)
 const area=(x0,x1,z0,z1,y0=-.31,y1=2.79)=>solid((x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,y0,y1)
 // Split walls at true openings. Interior faces include a return
 // beneath each sill. The glass plane never doubles as an opaque wall.
 function plane(east,fixed,l,h,col=wall,a=-.54,k=2.77){
  if(k<=a||h<=l)return
  if(east)shell.box(fixed,(a+k)/2,(l+h)/2,.18,k-a,h-l,col)
  else shell.box((l+h)/2,(a+k)/2,fixed,h-l,k-a,.18,col)
 }
 plane(true,-3.7,-3.56,3.56,0xe9b961)
 plane(false,-3.51,-3.79,3.78,0xe4b05e)
 plane(true,3.7,-3.56,-2.81)
 plane(false,-2.79,3.67,5.35)
 plane(false,.68,3.67,5.35)
 // The two little windows are built as through openings by porch77().
 plane(true,5.295,-1.77,-.35,0xffd785,2.57)
 // Keep the existing sloping red hood and frame the arched door.
 for(const s of [-1,1])shell.box(5.393,1.3,-1.06+s*.755,.12,2.61,.096,cream)
 shell.box(5.4,2.635,-1.06,.13,.16,1.63,cream)
 shell.box(4.54,2.762,-1.06,1.68,.105,3.66,0xffe4ad)
 shell.box(3.687,2.761,-1.04,.24,.18,3.73,0x90522e)
 shell.box(4.545,-.032,-1.02,1.665,.065,3.335,0xb1845a)
 // Continuous kitchen floor under both doors, including the old exterior
 // step. No step-height check or collision is bypassed at the threshold.
 shell.box(0,-.036,0,7.34,.072,7.0,0xa0653c)
 shell.box(0,2.772,0,7.47,.091,7.18,0xefd6ad)
 area(-3.81,-3.59,-3.62,3.62)
 area(-3.61,3.79,-3.63,-3.39)
 area(3.59,3.82,-3.56,-2.77)
 area(3.59,5.36,-2.9,-2.67)
 area(3.59,5.36,.58,.81)
 area(5.18,5.4,-2.84,-1.77)
 area(5.18,5.4,-.35,.74)
 area(3.82,5.39,-1.93,-1.595)
 area(-3.78,3.75,3.375,3.64)
 area(3.59,3.82,.71,3.52)
 area(-3.79,3.79,-3.59,3.59,2.683,7.37)
 area(3.69,5.39,-2.83,.78,2.65,3.99)
 const pane=(east,side,x,y,w,h,cols,rows)=>{
  const frame=(mesh,u,k,v,s,t,d,c)=>{
   if(east)mesh.box(side+v,k,u,d,t,s,c)
   else mesh.box(u,k,side+v,s,t,d,c)
  }
  // The thin glass is colour-neutral enough to see the real sea below.
  frame(glass,x,y,0,w,h,.009,0xb2ecda)
  for(let i=0;i<=cols;i++)frame(shell,x+w*(i/cols-.5),y,0,i&&i<cols?.045:.102,h+.12,.14,cream)
  for(let j=0;j<=rows;j++)frame(shell,x,y+h*(j/rows-.5),0,w+.09,j&&j<rows?.049:.108,.155,cream)
  frame(shell,x,y-h/2-.084,0,w+.246,.091,.326,0xfdf3da)
  frame(b,x,y+h/2+.131,-.055,w+.22,.077,.235,oak)
 }
 // Light from the front casement continues around the projecting bay.
 const lo=.84,hi=3.06,a=.369,k=2.34
 plane(true,3.70,.625,lo);plane(true,3.70,hi,3.575)
 plane(true,3.70,lo,hi,wall,-.44,a);plane(true,3.70,lo,hi,wall,k)
 pane(true,3.76,(lo+hi)/2,(a+k)/2,hi-lo,k-a,3,2)
 const u=.405,v=2.645,sill=.857,crown=2.382
 plane(false,3.51,-3.76,u)
 plane(false,3.51,v,3.77)
 plane(false,3.51,u,v,wall,-.54,sill)
 plane(false,3.51,u,v,wall,crown)
 shell.box(1.525,.704,3.90,2.275,.302,.9,0xeab972)
 shell.box(1.525,2.52,3.91,2.275,.275,.92,0xffd589)
 pane(false,4.302,1.525,(sill+crown)/2,2.221,crown-sill,5,3)
 for(const edge of [u,v])pane(true,edge,3.895,(sill+crown)/2,.82,crown-sill,2,3)
 // Split the bay cheeks into physical panels, separate from the view.
 shell.box(1.53,.835,3.676,2.39,.104,1.32,0xe5bd85)
 for(let i=0;i<31;i++){
  const z=-3.3+i*.219
  const knot=sin(i*1.431)*1.31
  for(const [x0,x1] of [[-3.62,knot],[knot,3.62]]){
   const w=x1-x0-.006
   b.box((x0+x1)/2,.002,z,w,.012,.215,shade(i%5===0?0xb57743:0xbf844c,.82+r()*.23))
  }
 }
 for(const x of [-3.48,-1.52,.45,2.47,3.52])b.box(x,2.656,0,.104,.16,6.93,oak)
 for(let i=0;i<18;i++){
  const x=-3.42+i*.405
  b.box(x,.34,-3.392,.395,.69,.072,i%2?0x59775d:0x5e7e61)
  if(x<.32)b.box(x,.34,3.398,.395,.69,.072,i%2?0x63765b:0x607559)
 }
 for(const z of [-3.328,3.352])b.box(0,.712,z,7.187,.062,.055,0x67432e)
 // A work triangle along the west wall. Keep the straight lane from
 // the porch to the stove and the passage beside the breakfast board.
 area(-3.63,-2.771,-3.24,3.27,-.1,.99)
 area(-2.78,-.67,1.04,1.91,-.1,.83)
 area(.26,2.81,2.98,3.52,-.1,.97)
 area(-1.7,2.64,-3.4,-2.755,-.1,1.68)
 b.box(-3.23,.429,0,.777,.861,6.52,0x456856)
 b.box(-3.203,.887,0,.895,.094,6.57,0xc6945f)
 for(let i=0;i<8;i++){
  const z=-2.87+.818*i
  b.box(-2.826,.472,z,.071,.68,.781,green)
  b.box(-2.774,.472,z,.047,.522,.608,0x4e6850)
  b.beam([-2.742,.68,z-.24],[-2.679,.68,z-.24],.032,0xe3b561,9)
 }
 // Glazed squares, open dish rack and the old enamel kettle.
 for(let i=0;i<25;i++)for(let j=0;j<4;j++)
  b.box(-3.595,1.048+.223*j,-3.08+i*.251,.052,.216,.244,i%6===0?0x609785:j?0xb0c6a1:0x68977b)
 b.box(-3.193,.968,-.943,.722,.09,1.03,0x474439)
 for(let i=0;i<2;i++)b.beam([-3.157,1.01,-1.19+i*.489],[-3.157,1.059,-1.19+i*.489],.199,0x2c312d,14,.218)
 const kettle=new T.Vector3(-3.114,1.23,-.75)
 b.ell(...kettle.toArray(),.192,.178,.198,0xba4532,16,9)
 b.beam([-3.114,1.358,-.75],[-3.114,1.407,-.75],.157,0x883624,16,.1)
 b.ell(-3.114,1.433,-.75,.045,.043,.045,0x36291f)
 b.beam([-3.018,1.225,-.816],[-2.859,1.388,-.934],.071,0xcf5038,10,.032)
 let prev
 for(let i=0;i<=17;i++){
  const a=Math.PI*i/17,p=[-3.114,1.27+.281*sin(a),-.75+.219*cos(a)]
  if(prev)b.beam(prev,p,.021,0x482f21,7)
  prev=p
 }
 for(const [z,w] of [[1.38,2.93],[-1.77,2.46]]){
  b.box(-3.414,1.922,z,.425,.064,w,oak)
  for(let i=0;i<7;i++){
   const x=-3.36,u=z+(i-3)*w/8,h=.101+.183*r()
   b.beam([x,1.957,u],[x,1.957+h,u],.084,[0xbad4c8,0xe5c583,0x705132,0x616e57][i%4],11,.093)
   b.beam([x,1.957+h,u],[x,1.986+h,u],.099,0x855333,11)
  }
 }
 // Sink inset under the real south-facing bay.
 b.box(1.515,.421,3.238,2.402,.844,.457,green)
 b.box(1.515,.89,3.436,2.551,.065,.893,0xcca067)
 b.box(1.58,.93,3.369,.79,.044,.497,cream)
 b.box(1.58,.956,3.37,.686,.01,.428,0x6f9a8c)
 prev=null
 for(let i=0;i<=14;i++){
  const a=Math.PI*i/14,p=[1.325,1+.174*sin(a),3.567+.145*cos(a)]
  if(prev)b.beam(prev,p,.019,0xe3a357,8)
  else b.beam([p[0],.91,p[2]],p,.031,0xc49748,8)
  prev=p
 }
 // Worn orange breakfast board, two settings, checked cloth, fruit.
 b.box(-1.78,.755,1.474,2.237,.104,.846,0xbb7138)
 for(const s of [-1,1])b.box(-.822,.359,1.46+s*.319,.107,.723,.107,oak)
 b.box(-1.74,.818,1.484,1.173,.016,.909,0xf4deae)
 for(let i=-5;i<=5;i++)b.box(-1.73+i*.105,.829,1.478,.023,.007,.924,red)
 for(let i=-3;i<=3;i++)b.box(-1.736,.828,1.469+i*.121,1.18,.006,.022,0xc87848)
 for(let j=0;j<2;j++){
  const x=-1.52+j*.421,z=1.554-.175*j
  b.beam([x,.836,z],[x,.88,z],.091,0x587764,16,.163)
  b.beam([x,.88,z],[x,.955,z],.163,cream,16,.155)
  b.beam([x,.955,z],[x,.959,z],.137,0xae622a,16)
  for(let k=0;k<2;k++)b.beam([x-.161,.841,z-.218-.027*k],[x+.171,.841,z-.218-.027*k],.009,0x712c1e,6)
 }
 b.ell(-2.226,.873,1.572,.236,.081,.23,0x7c4325,12,4)
 for(let i=0;i<6;i++)b.ell(-2.233+.135*sin(tau*i/6),.966+.012*sin(i),1.57+.124*cos(tau*i/6),.079,.077,.08,i%2?0xe99c24:0xf5801b,9,5)
 // Low shoe bench, folded coats and a brass drop light.
 b.box(.439,.345,-3.083,4.264,.68,.588,0xa35c35)
 for(let i=0;i<10;i++){
  const x=-1.481+i*.427
  b.box(x,.35,-2.78,.395,.583,.058,0xb97947)
  b.ell(x,.549,-2.731,.031,.034,.029,0x583626,7,4)
 }
 b.box(.421,.729,-3.065,4.33,.11,.653,0xd19b5b)
 for(let i=0;i<4;i++){
  const x=.023+i*.563
  b.box(x,1.73,-3.24,.319,.747,.216,[0x3f7370,0xb55b30,0xe3a635,0x748fa2][i])
  b.beam([x,2.05,-3.42],[x,2.17,-3.228],.027,ink)
 }
 for(let i=0;i<3;i++){
  const x=-1.63+i*.24
  b.beam([x,.788,-3.041],[x,.985+i*.047,-3.041],.092,0x857053,14,.075)
  b.beam([x,.985+i*.047,-3.041],[x,1.023+i*.047,-3.041],.081,cream,14)
 }
 b.beam([-1.611,2.703,1.42],[-1.611,2.128,1.42],.018,ink,8)
 b.beam([-1.611,2.158,1.42],[-1.611,1.937,1.42],.08,0x427461,22,.311)
 warm.ell(-1.611,1.938,1.42,.176,.109,.176,0xffda78,14,7)
 // A soft pool below the lamp avoids adding another point light.
 for(let j=0;j<3;j++){
  const c=0xffe5a6
  for(let i=0;i<24;i++){
   const edge=a=>[-1.65+(.51+j*.2)*sin(a),.8081+j*.0005,1.47+(.22+j*.079)*cos(a)]
   light.quad([-1.65,.8081+j*.0005,1.47],edge(tau*i/24),edge(tau*(i+1)/24),[-1.65,.8081+j*.0005,1.47],c)
  }
 }
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.83,emissive:0x251607,side:T.DoubleSide})
 finishSurface(m,'town')
 const wood=m.clone();wood.emissive.set(0x302014);finishSurface(wood,'town')
 const exterior=shell.attach(room,m,'黃屋底層與通透窗櫺',true)
 const clear=glass.attach(room,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.067,depthWrite:false,side:T.DoubleSide}),'海風薄窗')
 clear.material.forceSinglePass=true
 const fine=b.attach(room,wood,'海灣廚房・餐桌與琺瑯壺',true)
 const bulb=warm.attach(room,new T.MeshBasicMaterial({vertexColors:true}),'餐桌吊燈')
 const gloss=light.attach(room,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.056,depthWrite:false,side:T.DoubleSide}),'燈下')
 const door=house.getObjectByName('迎風門扇')
 const shore=kitchen104(room)
 solid(5.69,.32,.44,.44,0,.39)
 const veranda=porch77(room,door,wood,m,bulb)
 return (p,t,quality)=>{
  const d=hypot(p.x-X,p.z-Z,p.y-Y)
  exterior.visible=d<1070;room.visible=d<1070
  veranda(d,t,quality)
  shore(t,d,p)
  fine.visible=d<160;clear.visible=d<190;bulb.visible=d<110;gloss.visible=d<34
  const k=Math.max(0,Math.min(1,(X+9.88-p.x)/3.65))
  const j=Math.max(0,Math.min(1,(6.4-hypot(p.z-Z+1.06,Math.max(0,Y-p.y)))/3.25))
  door.rotation.y=-Math.PI*.5*k*k*(3-2*k)*j*j*(3-2*j)
 }
}

