// Two original members of the farm household. Their work follows the
// growing season and heat of the day without opening a quest or moving the
// player. Conversation flags persist, never the position of an actor.
import {person} from './people.mjs.js'
import {height} from './atlas.mjs.js'
import {batch,random} from './sculpt.mjs.js'
import {daylight} from './almanac.mjs.js'
import {X,Y,Z,noteFarm,riceYear} from './sato-household.mjs.js'
const {min,max,hypot,abs,atan2,sin,cos,exp,PI}=Math
const paths=[
 // From the dike at the west gate to the shade under the pollarded tree.
 [[-8.461,-22.796,-1.71,7.86],[-8.525,-26.445,-1.61,8.45],[-8.521,-30.864,-2.01,1.88],[-13.782,-31.085,.117,6.19],[-19.283,-31.05,.069,5.67],[-22.161,-31.213,.28,3.71],[-23.186,-34.397,-2.376,11.76]],
 // Sorting produce between the hydrangeas and the covered veranda.
 [[-28.736,-49.84,1.3,6.28],[-27.991,-49.205,1.13,2.278],[-25.243,-49.175,.051,4.64],[-23.067,-49.164,.25,7.549],[-24.032,-49.897,-2.32,3.16],[-24.582,-51.212,1.725,9.25]]
]
function tools(T,group){
 const earth=batch(),grain=batch(),baskets=batch(),green=batch(),cut=batch()
 const rng=random(7851843)
 const bench=(x,z,w)=>{
  for(let i=0;i<5;i++)earth.box(x,.512,z+.137*(i-2),w,.114,.132,i%2?0x724527:0x835835)
  for(let u of [-1,1])for(let j of [-1,1])earth.box(x+u*(w*.5-.164),.219,z+j*.226,.107,.513,.128,0x573d26)
 }
 bench(-24.129,-35.027,1.513);bench(-28.357,-50.756,1.39)
 function basket(x,y,z,r,f){
  const h=r*.667
  for(let i=0;i<6;i++){
   for(let j=0;j<13;j++){
    const a=PI*2*j/13,b=PI*2*(j+1)/13
    const w=r*(.856+i*.031)
    const H=y+h*i/5
    baskets.beam([x+w*sin(a),H,z+w*cos(a)],[x+w*sin(b),H,z+w*cos(b)],.018,i%2?0xc19254:0x885837,4)
    if(i===0)baskets.beam([x+w*sin(a),H-.023,z+w*cos(a)],[x+r*sin(a),H+h+.011,z+r*cos(a)],.013,0xc69656,4)
   }
  }
  if(f){
   for(let j=0;j<13;j++){
    const u=x+r*.674*sin(2.39*j),v=z+r*.678*cos(2.39*j)
    baskets.ell(u,y+h-.016+rng()*.095,v,.064,.057,.068,[0x9a4823,0x877220,0xbc7523,0xaa3423][j%4],9,5)
   }
  }else for(let k=0;k<8;k++){
   const p=[x+.135*cos(2.39*k),y+.029,z+.126*sin(2.39*k)]
   for(let i=0;i<10;i++){
    const a=i*2.39,H=.36+.204*rng()
    green.quad([p[0],p[1],p[2]],[p[0]+.031,p[1],p[2]],[p[0]+.17*cos(a),p[1]+H,p[2]+.126*sin(a)],[p[0]+.111*cos(a),p[1]+H*.721,p[2]+.172*sin(a)],0x80a133,.642+rng()*.619)
   }
  }
 }
 basket(-28.62,.577,-50.783,.276,true);basket(-23.589,.576,-34.968,.248,true)
 basket(-8.417,.175,-24.946,.276,false)
 for(let u of [-8.51,-9.082]){
  earth.beam([u,.172,-27.58],[u+.125,1.312,-27.922],.02,0x885028,7)
  earth.box(u,.195,-27.336,.287,.047,.41,0x575659)
 }
 // The fall harvest hangs from the local racks. In winter only the shortened
 // stalks, one spare bundle and a few plaited straw ties remain.
 for(let sign of [-1,1])for(let i=0;i<3;i++){
  const x=sign*(14+i*8),z=-100.2
  const y=height(X+x,Z+z)-Y
  for(let s of [-1,1])for(let k of [-1,1])earth.beam([x+3*s,y-.71,z+.87*k],[x+3*s,y+2.4,z],.068,0x866037)
  earth.beam([x-3.48,y+2.21,z],[x+3.48,y+2.21,z],.08,0x8e692a)
  for(let j=-4;j<=4;j++){
   const u=x+.648*j,g=i===0&&j===-3?cut:grain
   const d=.221*rng()
   for(let s of [-1,1]){
    for(let k=0;k<17;k++){
     const a=k*2.39,t=u+.094*cos(a)
     const p=[t,y+2.337+.046*sin(a),z],q=[t+.037*cos(a),y+1.919,z+s*.178]
     const b=[t+.182*cos(a),y+.827+d+.264*rng(),z+s*(.236+.192*rng())]
     const hue=[0xb68237,0xc7a350,0xebc769][k%3]
     g.beam(p,q,.026,hue,4,.018)
     g.beam(q,b,.023,hue,4,.038)
    }
   }
   g.ell(u,y+1.837,z,.206,.062,.277,0x74512c,9,5)
  }
 }
 const mat=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.91,vertexColors:true})
 earth.attach(group,mat,'田邊歇腳處與稻架',true)
 cut.attach(group,mat,'留給冬天的稻草')
 baskets.attach(group,mat,'竹編蔬果籃',true)
 const seedlings=green.attach(group,mat,'秧苗')
 const harvested=grain.attach(group,mat,'架上的稻束',true)
 return q=>{seedlings.visible=q===0;harvested.visible=q===2||q===3}
}
export function family(T,scene){
 const group=new T.Group();group.position.set(X,Y,Z);scene.add(group)
 const work=tools(T,group),people=paths.map((path,i)=>({path,i}))
 const dist=(n,p)=>hypot(X+n.x-p.x,Z+n.z-p.z)
 let season=-1,period=-1,last='',wet=false
 function restore(saved){
  for(let n of people){
   const goal=n.i===0?1:0, [x,z,facing,wait]=n.path[goal]
   Object.assign(n,{x,z,y:0,facing,wait,now:goal,next:goal,forward:1,met:saved?.[n.i]===true,walking:false,stretch:0,activity:0,hello:0,notice:0,near:false,cover:0,rest:0,shift:'work',live:false})
   if(n.actor)n.actor.root.visible=false
  }
  season=period=-1;last='';wet=false
 }
 restore()
 function advance(dt,p){
  const near=hypot(p.x-X,p.z-Z)<239
  if(!near){group.visible=false;for(const n of people){n.live=n.near=false;n.stretch=0}return}
  group.visible=true
  if(season<0||period!==daylight.day){
   period=daylight.day;season=riceYear(period).season;work(season)
  }
  wet=daylight.rain>(wet?.28:.363)
  const hour=daylight.hour,raining=wet
  const shade=raining||hour<5.6||hour>17.94||hour>=11.75&&hour<13.504
  for(const n of people){
   const d=dist(n,p)
   n.live=d<66&&abs(p.y-Y)<31
   const path=n.path
   if(n.hello>0)n.hello=max(0,n.hello-dt)
   const level=abs(p.y-Y-n.y)<1.5
   if(d>5.6||!level)n.near=false
   if(level&&d<2.88&&!n.near){n.notice=1.56;n.near=true}
   n.notice=max(0,n.notice-dt)
   n.shift=raining?'rain':hour<5.6||hour>17.94?'evening':shade?'lunch':hour<9?'morning':'work'
   const pause=n.hello>0||n.notice>0||level&&d<1.112
   let moving=false,target=n.facing
   if(pause||level&&d<2.892&&!n.walking)target=atan2(p.x-X-n.x,p.z-Z-n.z)
   else if(n.now===n.next){
    n.wait=max(0,n.wait-dt)
    if(shade&&n.now===path.length-1){
     target=n.i?.27:-1.745
    }else if(n.wait<.01||shade){
     if(n.now===path.length-1)n.forward=-1
     if(n.now===0||shade)n.forward=1
     n.next=n.now+n.forward
    }else target=path[n.now][2]
   }
   if(!pause&&n.now!==n.next){
    const [x,z,face,rest]=path[n.next],u=x-n.x,w=z-n.z,l=hypot(u,w)
    if(l<.021){n.now=n.next;n.wait=rest;target=face}
    else{
     target=atan2(u,w)
     if(cos(n.facing-target)>.94){
      const stride=min(l,dt*(raining?1.42:1.053))
      n.x+=u/l*stride;n.z+=w/l*stride;if(n.live)n.stretch+=stride;moving=true
     }
    }
   }
   n.walking=moving
   n.facing+=atan2(sin(target-n.facing),cos(target-n.facing))*(1-exp(-5.6*dt))
   n.y=n.i===0?(n.z> -31.28?.168:.168*(1-min(1,abs(n.z+31.28)))):min(1,max(0,(-50.58-n.z)/.26))*.089
   const resting=shade&&n.now===n.next&&n.now===path.length-1
   const working=!pause&&d>2.73&&!moving&&!shade&&n.now===n.next&&n.now!==path.length-1
   const blend=1-exp(-4*dt)
   n.activity+=((working?(n.shift==='morning'?1:.82):0)-n.activity)*blend
   n.cover+=((raining&&!resting&&!pause?1:0)-n.cover)*blend
   n.rest+=((resting&&!pause?1:0)-n.rest)*blend
  }
 }
 function draw(t,p){
  group.visible=hypot(p.x-X,p.z-Z)<245
  if(!group.visible)return
  for(const n of people){
   if(n.live&&!n.actor)n.actor=person(T,group,false,5+n.i)
   if(!n.actor)continue
   const a=n.actor
   a.root.visible=n.live
   if(!n.live)continue
   a.root.position.set(n.x,n.y,n.z)
   a.root.rotation.y=n.facing
   a.root.scale.setScalar(n.i?1.014:.956)
   const greeting=max(.69*sin(PI*n.notice/1.56),sin(PI*n.hello/2.06))
   const stretch=n.shift==='evening'?.88:.51+.45*sin(t*.87+n.i*2.2)
   a.animate(t,min(.217,n.stretch),greeting,!n.walking,n.activity,n.cover,n.rest*stretch);n.stretch=0
  }
 }
 const nearby=p=>people.find(n=>n.live&&dist(n,p)<2.556&&abs(p.y-Y-n.y)<1.264)
 const lines=['插秧要先看水。木橋旁有一個能提起的閘門。','抽穗了，聽得見風在葉子裡跑。','收割過的田邊還有短茬。往山坡站看曬架吧。','收好曬乾的稻草，留一把墊在樹洞口。']
 function talk(p){
  const n=nearby(p)
  if(!n)return ''
  const again=n.met
  n.met=true;n.hello=2.06;last=n.i?'veranda':'dike';noteFarm(last)
  if(again&&n.shift==='lunch')return n.i?'日頭正大，廊下有風。等會兒再把菜分好。':'先在樹下歇會兒，等影子長一點再回田裡。'
  if(again&&n.shift==='evening')return n.i?'天黑了，井棚那邊的路可得看仔細。':'今天收工了。天亮再去看田裡的水。'
  if(n.i)return again?'井棚那邊能打水。聽到腳步聲，樑上那些小東西就會躲起來。':'書房側門外的橡實，一路滾到樟樹裡。去看看吧。'
  return again&&daylight.rain>.36?'雨大了，去站牌旁躲躲吧。':lines[max(season,0)]
 }
 const contact=(x,y,z,r,h)=>people.some(n=>n.live&&y<Y+n.y+1.62&&y+h>Y+n.y+.1&&hypot(x-X-n.x,z-Z-n.z)<r+.251)
 return {advance,draw,restore,contact,action:talk,hint:p=>{const n=nearby(p);return n?n.i?'E　和廊下的人聊聊':'E　問問田裡的農事':''},
  save:()=>people.map(n=>n.met),info:()=>({last,people:people.map(({x,z,met,live,walking,shift,rest,cover,notice})=>({x,z,met,live,walking,shift,rest,cover,notice}))})}
}
