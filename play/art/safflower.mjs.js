// The redflower plateau. A forked irrigation run follows an irregular
// dry bank up to the old stone lanterns. No marker is visible from the map.
import * as T from '../vendor/three.module.min.js'
import {batch,tau} from '../sculpt.mjs.js'
import {X,Z,H,soft} from './beni-plan.mjs.js'
import {makeBerms} from './beni-banks.mjs.js'
import {clearRun,verges} from './beni-stream.mjs.js'
import {beniMap,harvest52} from './beni-soil.mjs.js'
import {farmRow} from './beni-houses.mjs.js'
import {height,block,parcel} from '../atlas.mjs.js'
import {daylight} from '../almanac.mjs.js'
import {person} from '../people.mjs.js'
import {finishSurface} from './weathering.mjs.js'
const {sin,cos,PI,min,max,abs,hypot,floor,atan2}=Math
const grade=(u,w)=>height(X+u,Z+w)-H
const mat=s=>finishSurface(new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),s)
const straw=0xb77f39,bark=0x61432b,chestnut=0x922d19,indigo=0x3e5357,tile=0x394341
// Establish the silhouette with needle petals and toothed, upright leaves.
function plant(far){
 const b=batch(),green=0x678439,top=.799
 const P=(a,r,h)=>[r*cos(a)+.053*h*h,h,r*sin(a)+.032*h]
 if(far){
  for(let j=0;j<3;j++){
   const a=j*PI/3
   b.quad(P(a+.29,.089,-.05),P(a+.14,.097,.681),P(a+PI,.123,.762),P(a+PI,.102,-.06),green)
   b.quad(P(a,.076,.714),P(a,.104,.89),P(a+PI,.096,.91),P(a+PI,.071,.723),j?0xfa6927:0xe64119)
  }
  return b.geometry()
 }
 // An upright bracted head with several separate tubular florets. Each
 // leaf folds along the midrib; dark-to-light tips define its silhouette.
 for(let j=0;j<5;j++){
  const a=j*tau/5,k=(j+1)*tau/5
  b.quad(P(a,.018,-.062),P(a,.011,top),P(k,.011,top),P(k,.018,-.062),j%2?0x60823a:0x4c7134,.934)
 }
 for(let j=0;j<13;j++){
  const a=j*2.398,h=.068+j*.05,d=.197-.0081*j+.021*sin(a*2)
  const base=P(a,.009,h),tip=P(a,d,h+.155+.018*cos(a))
  const mid=P(a,d*.621,h+.127)
  for(let s of [-1,1]){
   const L=P(a+s*.478,d*.411,h+.048),q=P(a+s*.277,d*.742,h+.092),rib=0x719749
   const col=j<2?0x626e32:j%2?0x4f763e:0x678e3d
   const skin=[base,L,q,tip]
   for(let i=0;i<3;i++)b.idx.push(b.pt(...mid,rib),b.pt(...skin[i],col,.82),b.pt(...skin[i+1],i===2?0xa9b054:col,s>0?.79:.994))
  }
 }
 for(let i=0;i<11;i++){
  const a=i*tau/11,c=a+tau/11
  b.quad(P(a,.016,.633),P(a,.066,.743),P(c,.066,.743),P(c,.016,.634),0x789634)
  b.quad(P(a,.061,.716),P(a+.161,.083,.805),P(a+.304,.084,.771),P(c,.066,.736),i%2?0x899931:0xc5ac3b)
  for(let j=0;j<3;j++){
   const k=a+j*.187,r=.023+j*.017,h=.896-.036*j+.023*sin(i*7+j),v=.761
   const tip=P(k+.172,r*1.69,h+.019),base=P(k,r*.68,v)
   const pos=P(k-.397,r*1.417,h),neg=P(k+.273,r*1.53,h-.012)
   const col=i%3===1?0xe54712:j===1?0xff7913:0xffa617
   const bend=P(k,r*1.169,.794)
   b.quad(P(k-.371,r*.742,v),pos,neg,base,col)
   b.idx.push(b.pt(...bend,0xae3e11),b.pt(...tip,0xffcc26),b.pt(...neg,col))
  }
 }
 return b.geometry()
}
function crops(root,points){
 const clock={value:0},harvest={value:0},wind={value:1}
 const fabric=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 fabric.customProgramCacheKey=()=> 'safflower-52'
 fabric.onBeforeCompile=s=>{
  s.uniforms.breeze=wind;s.uniforms.time52=clock;s.uniforms.trim52=harvest
  s.vertexShader='uniform float time52,breeze,trim52;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vec3 p52=instanceMatrix[3].xyz;
   float gust52=.794*sin(.466*p52.x+.136*p52.z+time52*2.57)+.28*sin(1.133*p52.z-time52*3.17);
   float position52=max(0.,position.y);
   float cut52=.731+.269*smoothstep(.20,.88,.5+.5*sin(.387*p52.z+.737*sin(.721*p52.x)));
   float fade52=smoothstep(.49,.97,cut52*trim52);
   // Keep the same sunlit and shaded tufts when the mesh changes.
   float warmth131=.5+.5*sin(dot(p52.xz,vec2(.44,.72))+sin(p52.z*.9));
   vColor.rgb*=.64+.54*smoothstep(.01,.72,position52);
   vColor.rgb*=mix(vec3(1.),mix(vec3(.96,.53,.63),vec3(1.24,1.19,.93),warmth131),smoothstep(.715,.81,position52));
   vColor.rgb=mix(vColor.rgb,vec3(.119,.162,.035),fade52*smoothstep(.632,.744,position52));
   vColor.rgb=mix(vColor.rgb,vec3(.149,.196,.037),cut52*trim52*smoothstep(.641,.777,position52));
   transformed.x+=breeze*.173*gust52*position52*position52;
   transformed.z+=.035*cos(time52*2.71+p52.z)*position52*position52;
   transformed.y*=1.-.456*cut52*trim52;
   transformed.y=mix(transformed.y,transformed.y*.46,smoothstep(.61,.764,position52)*trim52);
  `)
 }
 const forms=[plant(false),plant(true)]
 const clusters=new Map()
 for(const point of points){
  const key=floor(point[0]/24)*1024+floor(point[2]/24)
  if(!clusters.has(key))clusters.set(key,[])
  clusters.get(key).push(point)
 }
 const patches=[...clusters.values()].map(points=>[0,1].map(far=>{
  const o=new T.InstancedMesh(forms[far],fabric,points.length),a=new T.Object3D(),c=new T.Color()
  o.receiveShadow=true
  for(let i=0;i<points.length;i++){
   const [x,y,z,r,h,v,a0]=points[i]
   a.rotation.y=a0;a.position.set(x,y,z)
   a.scale.set(r,h*(1+.10*sin(x*.73+z*1.27)),r);a.updateMatrix();o.setMatrixAt(i,a.matrix)
   o.setColorAt(i,c.setRGB(v,.85*v+.11,.833*v+.14))
  }
  o.computeBoundingSphere();o.name=far?'花田遠景':'紅花・刺葉與管狀花冠'
  root.add(o);return o
 }))
 return (age,d,p)=>{
  clock.value=age;wind.value=min(1.61,.712+daylight.wind*.278)
  harvest.value=harvest52()
  for(const [near,far] of patches){
   const c=near.boundingSphere.center
   const gap=hypot(p.x-X-c.x,p.z-Z-c.z,(p.y??95)-95)
   near.visible=gap<24.5
   far.visible=!near.visible&&gap<315
  }
 }
}
function shed(root,wood,light){
 const X0=24.54,Z0=-8.967
 const x=X0,z=Z0,y=grade(x,z)
 // Open field kitchen, side strips hung with drying bundles. A single
 // low table keeps walkers at arm's reach while the picker sorts flowers.
 for(let u of [-1,1])for(let v of [-1,1]){
  const a=x+u*2.994,b=z+v*2.413
  wood.beam([a,y-.21,b],[a,y+2.773,b],.102,bark,9)
  wood.beam([a,y+1.923,b],[a-.749*u,y+2.621,b],.054,bark,7)
  block(X+a,Z+b,.126,H+y-.29,H+y+2.749)
 }
 for(const s of [-1,1]){
  const base=(u,w)=>[x+u*s*3.463,y+3.47-.843*u+.129*u**4,z+w]
  for(let j=0;j<28;j++){
   const w=(j-14)*.216
   wood.quad(base(0,w),base(0,w+.231),base(1,w+.231),base(1,w),j%3?indigo:tile)
   wood.beam(base(0,w),base(1,w),.053,0x4c5850,8)
  }
  wood.beam([x+s*2.974,y+2.616,z-2.714],[x+s*2.974,y+2.616,z+2.718],.118,bark,7)
  wood.beam([x-3.31,y+2.583,z+s*2.414],[x+3.31,y+2.583,z+s*2.414],.137,0x76432e,8)
  for(let j=0;j<8;j++){
   const w=z-1.983+j*.521,u=x+s*2.979
   wood.beam([u,y+2.649,w],[u,y+2.13,w],.014,straw,5)
   wood.beam([u,y+2.279,w],[u,y+1.794,w],.043,0x858632,7,.134)
   for(let k=0;k<7;k++)light.ell(u+.11*cos(k*2.47),y+1.789+.076*sin(j+k*1.8),w+.116*sin(k*2.47),.061,.074,.069,k%3?0xe44b15:0xff8919,7,4)
  }
 }
 wood.box(x,y+.713,z+.463,3.874,.086,.72,0x935c32)
 for(const u of [-1,1])for(const v of [-1,1])wood.box(x+u*1.813,y+.34,z+.472+.251*v,.114,.77,.131,bark)
 parcel(X+x,Z+z+.426,3.916,.862,H+y-.31,H+y+1.021)
 for(let j=0;j<3;j++){
  const u=x+(j-1)*1.359,w=z+(j===1?.294:.497),Y=y+.78
  wood.beam([u,Y-.01,w],[u,Y+.127,w],.276,straw,19,.344)
  for(let k=0;k<7;k++){
   const t=k/7
   wood.beam([u,Y+.128*t,w],[u,Y+.128*t+.007,w],.284+.073*t,0x81532a,19)
  }
  for(let i=0;i<24;i++){
   const a=i*2.4,h=.223*(1-i/24)**.54
   light.ell(u+h*cos(a),Y+.138+.044*i/24,w+h*sin(a),.072,.052,.047,i%3?0xe55916:0xf78e23,6,4,i)
  }
 }
 return harvest(root)
}
// Picking happens in the cleared gap behind the trestle. The same farmer
// returns to sort the flower heads under cover, rather than changing actors.
const opening=5.13,closing=18.66
const yardWay=[[38.62,8.62],[36.57,8.29],[36.215,2.26],[34.346,.11],[28.21,-.124],[26.864,-1.39],[26.912,-7.046],[26.941,-9.076],[26.318,-9.89],[24.625,-9.926],[24.54,-9.283]]
const leg=[0]
for(let i=1;i<yardWay.length;i++)leg.push(leg[i-1]+hypot(yardWay[i][0]-yardWay[i-1][0],yardWay[i][1]-yardWay[i-1][1]))
function commute(t,reverse,active){
 const span=leg.at(-1)
 const at=f=>{
  const k=min(span,max(0,f)),step=leg.findIndex((v,i)=>i>0&&k<=v)
  const A=yardWay[step-1],B=yardWay[step],u=(k-leg[step-1])/(leg[step]-leg[step-1])
  return [A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u]
 }
 const d=min(1,max(0,t))*span,[u,v]=at(d),a=at(d-.39),b=at(d+.39)
 const facing=atan2((b[0]-a[0])*(reverse?-1:1),(b[1]-a[1])*(reverse?-1:1))
 return {active,u,v,gather:0,yard:false,inTransit:1,dx:0,facing,picking:false}
}
export function shift(hour){
 const active=hour>opening&&hour<closing
 if(hour<5.35)return commute((hour-opening)/.22,false,active)
 if(hour>18.427){
  const step=commute((closing-hour)/.22,true,active)
  step.facing*=soft(18.427,18.44,hour)
  return step
 }
 const start=5.361,arrive=5.434,home=11.622,end=11.697
 const depart=soft(start,arrive,hour),back=soft(home,end,hour)
 const f=depart-back,yard=hour>arrive&&hour<home
 const span=(home-arrive)*120,elapsed=min(span,max(0,(hour-arrive)*120))
 const i=floor(elapsed/span*50),q=elapsed/span*50-i
 const progress=(i+soft(.188,.375,q))/50
 const angle=2*PI*progress,dx=2.862*sin(angle),dy=.677*(1-cos(2*angle))
 const u=24.54+dx+f*.516*sin((f+.11)*PI)
 const v=-9.283-5.039*f-dy
 const inTransit=soft(.028,.136,f)*soft(.997,.839,f)
 const away=soft(start-.003,start+.014,hour)*(1-soft(arrive-.01,arrive+.003,hour))
 const turn=soft(.117,.207,q)*soft(.454,.358,q)
 const tangent=(i+.5)*tau/50
 const turnRow=abs(cos(tangent))<.01?0:turn*atan2(2.862*cos(tangent),-1.354*sin(2*tangent))
 const facing=away*PI+turnRow+.047*sin(.92*i)*f
 const gather=soft(.911,.998,f)
 return {active,u,v,gather,yard,inTransit,dx,facing,picking:yard&&q>.19&&q<.38}
}
export function pickerContact(x,y,z,r,h){
 if(x<X+19||x>X+41||z<Z-17||z>Z+11||y>=H+1.648||y+h<=H||r>.74)return false
 const state=shift(daylight.hour)
 return state.active&&hypot(x-X-state.u,z-Z-state.v)<r+.247
}
function harvest(root){
 const picker=person(T,root,false,7)
 picker.root.name='棚下揀花'
 // A woven pannier hangs on the hip and swings with the same walking phase.
 const tub=batch()
 for(let j=0;j<11;j++){
  const h=.018*j,d=.121+.0038*j
  tub.beam([0,h,0],[0,h+.019,0],d,j%2?0xc08242:0x966032,14,d+.0036)
 }
 for(let i=0;i<15;i++){
  const a=i*tau/15,b=0x785631
  tub.beam([.118*cos(a),0,.118*sin(a)],[.164*cos(a),.2,.164*sin(a)],.0085,b,4)
  tub.ell(.105*cos(a),.197+.024*cos(6*i),.097*sin(a),.041,.047,.046,i%2?0xeb6024:0xbf3e12,6,4,i)
  if(i%5===0)tub.beam([.16*cos(a),.189,.16*sin(a)],[-.26,.343,-.055],.009,0x55351b,5)
 }
 const basket=tub.attach(picker.root,mat('bark'),'採收腰籃')
 basket.position.set(.333,.626,.121)
 let last=null
 return (t,d,p)=>{
  const state=shift(daylight.hour)
  picker.root.visible=d<64&&state.active
  if(!picker.root.visible){last=null;return}
  const {u,v,inTransit,gather}=state
  const step=last&&t-last.t<.41?hypot(u-last.u,v-last.v):0
  const near=p?hypot(p.x-X-u,p.z-Z-v):99
  const wave=soft(3.4,1.69,near)*(1-inTransit)
  picker.root.position.set(u,grade(u,v),v)
  picker.root.rotation.y=state.facing+.116*sin(2.113*t)*gather*(1-wave)
  picker.animate(t,step<.75?step:0,wave,false,0)
  const lower=gather*(1-wave)*(1-inTransit)
  picker.chest.rotation.x+=lower*(.294+.244*sin(t*2.33))
  picker.chest.rotation.y+=.081*sin(t*2.16)+.187*cos(2.77*t)*lower
  picker.head.rotation.x+=.198*lower
  basket.visible=gather>.42
  basket.rotation.z=.156+.084*sin(t*3.272)+.11*inTransit*cos(t*6.46)
  last={u,v,t}
 }
}
export function redflower(scene){
 const root=new T.Group();root.name='紅花農莊・引水埂與曬棚';root.position.set(X,H,Z);scene.add(root)
 const banks=batch(),water=batch(),wood=batch(),petals=batch(),points=[]
 const houses=farmRow(scene)
 houses.origin.position.set(X,H,Z)
 const shelter=new T.Group();shelter.position.copy(root.position);scene.add(shelter)
 const levee=makeBerms(root,banks,water,wood,petals,points,shelter)
 const field=crops(root,points),personTick=shed(root,wood,petals)
 banks.attach(root,mat('rock'),'護砌與河石')
 const racks=wood.attach(root,mat('bark'),'木板橋、曬架與編籃',true)
 const bundles=petals.attach(root,new T.MeshLambertMaterial({vertexColors:true}),'連束紅花')
 const stream=clearRun(root,water),bankside=verges(root,beniMap().sample)
 return (t,p)=>{
  const d=p?hypot(p.x-X,p.z-Z):Infinity
  houses.tick(d)
  shelter.visible=d<1290
  if(shelter.visible)levee(d)
  root.visible=d<426
  if(!root.visible)return
  racks.visible=bundles.visible=d<474
  stream(t,d);bankside(t,d,p);field(t,d,p);personTick(t,d,p)
 }
}
