// Two original close-range passerines. Sculpt dimensions are millimetres.
// The plump seed eater and the slim wagtail share joints, not their markings.
import {batch} from './sculpt.mjs.js'
import {daylight} from './almanac.mjs.js'
import {height} from './atlas.mjs.js'
import {smooth} from './animal.mjs.js'
const {sin,cos,PI,abs,min,max,hypot,atan2,exp,floor}=Math
const mix=(x,y,t)=>x+(y-x)*t
const wrap=a=>atan2(sin(a),cos(a))

function sections(b,rows,coat){
 let prev
 for(const [j,[z,y,w,h]] of rows.entries()){
  const ring=[]
  for(let i=0;i<20;i++){
   const a=i*PI/10,d=sin(a)
   ring.push(b.pt(w*cos(a),y+h*d,z,coat(d,j),.89+.131*d+.056*sin(1.726*i+2.791*j)))
  }
  if(prev)b.band(prev,ring)
  prev=ring
 }
}

// Heart-shaped coverts overlapping longer stiff, scored quills.
function feather(b,x,y,z,u,v,w,r,c,flat=false){
 const a=atan2(u-x,w-z),l=cos(a)*r,d=-sin(a)*r
 let prev
 for(const [s,h] of [[0,.28],[.37,.98],[.81,.85],[.95,.49],[1,.084]]){
  const edge=[]
  for(const j of [-1,0,1]){
   const k=j*h
   edge.push(b.pt(mix(x,u,s)+l*k,mix(y,v,s)+(j?0:flat?.83:1.73),mix(z,w,s)+d*k,c,(j?.816:1.186)*(1-.124*s)))
  }
  if(prev)b.band(prev,edge,false)
  prev=edge
 }
}

function shapes(field,plume){
 const body=batch(),wing=batch(),tail=batch(),head=batch(),eye=batch(),foot=batch(),leg=batch()
 const back=plume?.back??(field?0x485b69:0x985731),dark=plume?.ink??(field?0x1b2732:0x493023)
 const cream=field?0xfff8e3:0xffedc8,bib=0x211e20
 const scale=field?.883:1
 const chest=[[ -96,7,.1,.1],[-72,4,21,17],[-45,0,32,29],[-16,-1,42,39],[7,0,46,44],[30,6,44,43],[54,9,36,37],[69,14,21,24],[74,18,.1,.1]]
 sections(body,chest.map(([z,y,w,h])=>[z,y,scale*w,h*scale]),(d,j)=>{
  if(plume&&j>=4&&d<.2&&d>-.87)return plume.breast
  if(j>=6&&d>-.6)return bib
  if(d>.45)return back
  if(d>.097)return field?0x53616a:0xa96837
  if(d>-.67)return field?0xbac5c2:0xcb9c67
  return cream
 })
 // A white eyebrow meets the dark eye stripe of the field bird. The town
 // bird has a chestnut cap, ivory cheek spot and a short triangular bill.
 const hat=plume?.cap??(field?0x18282f:0xa24f27)
 if(plume?.crest)for(let i=-2;i<=2;i++){
  const edge=abs(i)
  head.beam([4*i,32,-6],[7*i,65-8*edge,-35+edge*4],7-edge,edge===2?cream:hat,7,.6)
 }
 sections(head,[[-44,3,.1,.1],[-35,2,25,27],[-22,1,37,39],[-5,1,41,42],[14,0,39,40],[28,-2,33,34],[39,-4,21,22],[46,-6,.1,.1]],(d,j)=>{
  if(d>.59||j<=2&&d>.24)return hat
  if(d>.27)return field?cream:hat
  if(d>.02)return dark
  if(d<-.68&&j>=3)return bib
  return cream
 })
 for(const s of [-1,1]){
  head.ell(s*33.4,-7.1,1.7,7.9,15.4,24.6,cream,12,7)
  if(!field)head.ell(s*40,-8,-1.1,2.12,7.7,8.1,0x321f1f,10,5)
  head.ell(s*36.79,6.14,13.2,4.46,9.7,19.8,dark,12,6,s*.129)
  if(field)head.ell(s*34.13,16.75,13.5,4.31,4.73,19.72,cream,12,5,s*.268)
  eye.ell(s*39.08,6.7,17.5,3.13,7.38,7.24,field?0x917549:0xf2ba73,12,6)
  eye.ell(s*40.18,6.7,17.7,4.1,6.72,6.6,0x080e15,12,7)
  eye.ell(s*43.31,9.1,19.53,1.39,1.86,1.63,0xfffdf2,8,4)
 }
 const length=field?89:78,beak=field?0x392f2e:0x684333
 head.beam([0,-4.46,38],[0,-6,length],field?7.13:13.72,beak,8,.64)
 head.beam([0,-10.54,38],[0,-6.81,length-.68],field?5.2:10.08,field?0xa8865a:0xe9a45d,8,.55)
 for(const s of [-1,1])head.ell(s*(field?5:10),-4,46,1.91,1.1,2.75,0x30211f,6,4)
 // Each side uses the same geometry; mirrored hinge rotations fit both.
 for(let i=0;i<10;i++){
  const x=(field?148:132)-abs(i-1.52)*7.784
  feather(wing,11,0,16-i*4,x,2-.611*i,22-i*8.67,7.46,
    i===1&&field?cream:i%2?dark:field?0x263a47:0x6b4b35)
 }
 wing.ell(35,1,2,53,11,32,back,13,8)
 for(let i=0;i<9;i++){
  const v=38-i*7
  feather(wing,14,8,v*.54,95-abs(i-3)*5.5,6,v-11,6.74,i%3?dark:back)
  feather(wing,11,9,v*.57,66-abs(i-2)*4,9,v-7,6.86,i<6?(plume?.stripe??cream):dark)
  feather(wing,1,8,v*.63,54-abs(i-1)*3.63,12,v-7,6.4,field?back:i%2?0xb4753d:0x794728)
 }
 for(let i=-3;i<=3;i++){
  const z=plume?.fork?-169+31*(3-abs(i)):field?-158+abs(i)*4:-97+abs(i)*.81
  feather(tail,i*2,0,0,i*(field?5.72:7.39),abs(i)*.718,z,5.41,
   field&&abs(i)===3?cream:i%2?dark:field?0x354554:0x6a4528,true)
 }
 const skin=field?0x393a3b:0xa46247
 for(const [a,b] of [[-8,12],[8,12],[0,19],[0,-9]]){
  foot.beam([0,3.29,0],[a*.78,2.42,b*.82],1.79,skin,5,1.48)
  foot.beam([a*.78,2.42,b*.82],[a,1.19,b],1.54,0x382626,5,.42)
 }
 leg.beam([0,2,0],[0,20,-5.1],1.97,skin,6,2.26)
 leg.beam([0,20,-5.1],[0,61,0],2.32,skin,6,3.16)
 leg.beam([0,45,-2],[0,69,0],4.11,field?0x889697:0xa5754f,6,9.5)
 return {body:body.geometry(),head:head.geometry(),eye:eye.geometry(),wing:wing.geometry(),tail:tail.geometry(),foot:foot.geometry(),leg:leg.geometry()}
}

function rig(T,parent,material,model,field,i){
 const group=(p,x=0,y=0,z=0)=>{const o=new T.Group();p.add(o);o.position.set(x,y,z);return o}
 const mesh=(p,key,x=0,y=0,z=0)=>{
  const m=new T.Mesh(model[key],material);p.add(m);m.position.set(x,y,z);m.name=key
  m.castShadow=m.receiveShadow=true;return m
 }
 const bird=group(parent),size=i?.922:1
 bird.name=(field?'田埂・白眉長尾鶺鴒':'麵包巷・栗羽麻雀')+(i+1)
 bird.scale.setScalar(.001*size)
 const body=mesh(bird,'body'),head=mesh(body,'head',0,46,55),eye=mesh(head,'eye'),tail=mesh(body,'tail',0,6,-57)
 const sides=[-1,1].map(s=>{
  const h=group(body,s*(field?30:34),14,23)
  h.scale.x=s
  return {s,wing:mesh(h,'wing'),foot:mesh(bird,'foot'),leg:mesh(bird,'leg')}
 })
 return {bird,body,head,eye,tail,sides,size}
}


// The field wire is the first span north of the irrigation channel.
// Share the vertices in hamlet.village rather than a free-floating perch.
function wire(x){
 const a=height(3625,4674)-114,b=height(3663,4674)-114
 const u=(x+15)/3.8,j=floor(u),h=k=>mix(a,b,k*.1)+8-1.02*sin(PI*k*.1)
 return [x,mix(h(j),h(j+1),u-j)+.018,-35]
}

function sites(field){
 // Field origin is (3640,114,4710). City origin is (5140,18,4510).
 // Each city ledge measures 9 cm from the front edge to the wall. Keep
 // feet parallel to that ledge and finish tucking before the final flare.
 return field?[
  [-2.816,-18.791,.568,wire(-6.022),.107],
  [-2.463,-17.981,2.476,wire(-3.069),-.158]
 ]:[
  [8.119,14.048,2.016,[11.331,3.602,12.621],-.117],
  [8.822,14.572,-.834,[11.331,3.602,13.998],-PI+.115]
 ]
}

// Both feet retain their world coordinates throughout their stance phase.
// Town birds interrupt short, measured steps with a pair of two-foot hops.
const tracks=[[0,1,1,3,3,5,5,6],[0,0,2,2,4,4,6,6]]
function forage(n,field){
 const period=field?3.96:3.08,phase=n.time/period
 const reverse=floor(phase)%2,sign=reverse?-1:1,t=phase%1
 const run=max(0,min(1,(t-.605)/.301)),turn=smooth(.906,.998,t)
 const hop=!field&&reverse
 const q=run*(hop?2:7),k=min(hop?1:6,floor(q)),s=q-k
 const f=smooth(.09,.89,s),up=sin(PI*s)
 const stride=field?.041:.0362
 const left=hop?(k+f)*3:mix(tracks[0][k],tracks[0][k+1],f)
 const right=hop?left:mix(tracks[1][k],tracks[1][k+1],f)
 const along=sign*((left+right)*.5-3)*stride*n.size
 n.step=(right-left)*stride*500
 n.lift=hop?0:(k%2?1:-1)*up*14.87
 n.x=n.cx+sin(n.axis)*along;n.z=n.cz+cos(n.axis)*along
 n.yaw=n.axis+PI*(reverse+turn)
 n.y=n.size*((hop?.051:0)*up+.034*sin(PI*turn))
 const jab=(c,r)=>smooth(c-r*.85,c,t)*(1-smooth(c+.011,c+r,t))
 n.bite=max(jab(.127,.074),jab(.257,.086),field?0:jab(.509,.064))
 n.bob=hop?0:3.8*up
}

function move(n,field,dt,x,y,z,vx,vz,rest){
 const d=hypot(n.x-x,n.z-z)
 const coming=max(0,min(8,(vx*(n.x-x)+vz*(n.z-z))/max(.05,d)))
 const ground=y<1.98&&y>-.68
 const trigger=ground&&d<(.769+coming*.318+(field?.091:0))
 const unsafe=ground&&hypot(x-n.cx,z-n.cz)<2.02+.4*coming
 n.quiet=rest||unsafe?0:n.quiet+dt
 if(!n.away){
  if(!rest&&!trigger){n.time+=dt*n.tempo;forage(n,field);return}
  n.away=true;n.quiet=0;n.out=true
  n.ax=n.x;n.az=n.z;n.ay=n.y;n.start=n.yaw
  n.aBite=n.bite;n.aLift=n.lift;n.aStep=n.step
  n.dx=trigger?(n.x-x)/max(.01,d):0;n.dz=trigger?(n.z-z)/max(.01,d):0
  n.u=0
 }
 if(n.u===1&&n.quiet>2.067+n.i*1.202)n.out=false
 if(!n.out&&(rest||unsafe))n.out=true
 const du=(n.out?1:-1)*dt/(field?2.516+.153*n.i:1.039+.079*n.i)
 const clock=n.u=max(0,min(1,n.u+du))
 // Brake on the last third of the arc. On departure the same easing
 // provides a stationary push-off before the primaries extend.
 const brake=min(1,max(0,(clock-.69)/.31))
 const u=clock+.31*brake*brake*(1-brake),v=1-u
 if(!u&&!n.out){n.away=false;forage(n,field);return}
 const [bx,by,bz]=n.stop
 // First bound away from the approaching walker, then bank into a clear
 // lane. The narrow street arc reaches the sill from above, never below it.
 const cruise=field?u*(.53+.47*u):u
 const dodge=15*u*v**5
 const oldX=n.x,oldZ=n.z
 n.x=mix(n.ax,bx,cruise)+n.dx*dodge
 n.z=mix(n.az,bz,cruise)+n.dz*dodge
 n.y=mix(n.ay,by,u)+(field?9.316:5.28)*u*v
 const release=smooth(0,field?.036:.089,u)
 n.step=n.aStep*(1-release);n.lift=n.aLift*(1-release)
 n.bite=n.aBite*(1-release)
 n.bob=0
 const close=field?.056:.126
 const spread=smooth(.001,field?.031:.066,u)*smooth(.002,close,v)
 n.spread=spread
 const aim=atan2(n.x-oldX,n.z-oldZ)
 const turn=smooth(.005,field?.051:.119,u)*smooth(.006,close*1.81,v)
 const anchor=u>.5?n.face:n.start
 const target=anchor+wrap(aim-anchor)*turn
 n.yaw+=max(-dt*24,min(dt*24,wrap(target-n.yaw)))
 if(u===1)n.yaw=n.face
 n.bank=sin(wrap(aim-n.yaw))*.27*spread
}

function pose(n,field,t,wet,asleep){
 const {bird,body,head,eye,tail,sides,bite}=n
 const flight=n.away?n.spread:0
 const perch=n.away?smooth(.943,1,n.u):0
 const sleep=perch*asleep
 const watch=(1-bite)*(1-flight)*(1-sleep)
 bird.position.set(n.x,n.y,n.z)
 bird.rotation.set(0,n.yaw,n.away?n.bank:0,'YXZ')
 const roll=sin(t*4.137),tap=sin(t*7.883)
 const angle=mix(.034*sin(t*3.36)-.121*perch,.57,bite)
 // At peak pitch, both bills brush a grain, while the breast stays clear.
 const bill=field?89:78
 const contact=bill*sin(1.395)+6*cos(1.395)-46*cos(.57)+55*sin(.57)+2.02
 body.position.y=mix((field?104:92)+n.bob-10*perch+1.4*roll-4.16*wet,contact,bite)
 body.rotation.x=angle*(1-flight)+flight*(-.21+.123*roll)
 head.rotation.set(.825*bite+watch*(.071*tap-.084)+.461*sleep,
   watch*(.472*sin(1.573*t)+.211*sin(t*3.73))+.96*sleep,
   watch*.084*sin(3.889*t),'YXZ')
 // Blink about the eye line, not the origin of the cranium.
 const blink=1-smooth(.956,.9997,cos(t*2.29))
 eye.scale.y=.065+.935*blink
 eye.position.y=6.7*(1-eye.scale.y)
 eye.visible=sleep<.851
 tail.rotation.x=mix((field?.26+.198*sin(t*8.871):.285+.071*tap)-.263*bite,.103,flight)
 tail.rotation.y=.085*watch*roll
 const flap=sin((field?55.26:69.931)*t)
 const row=flight*(field?.789+.211*cos(23*n.u):1)
 for(const {s,wing,foot,leg} of sides){
  wing.rotation.set(-1.286+.986*row,1.775-1.636*row,-.127+.131*row+row*.911*flap,'YXZ')
  const step=s*n.step,raise=max(0,s*n.lift)
  // Trail birds stand on the sampled slope. Town ledges and field wires
  // are already aligned locally and must never sample the ground below.
  let rise=raise
  if(n.home&&!n.away){
   const offset=s*13*bird.scale.x
   const h=height(n.x+offset*cos(n.yaw),n.z-offset*sin(n.yaw))
   rise+=max(-8,min(8,(h-height(n.x,n.z))/bird.scale.x))
  }
  foot.position.set(s*13,mix(rise,49,flight),mix(step,-28,flight))
  foot.rotation.x=.911*flight
  leg.position.copy(foot.position)
  const dz=-foot.position.z-8,dy=body.position.y-24-foot.position.y
  leg.rotation.x=atan2(dz,dy);leg.scale.y=hypot(dy,dz)/61
 }
}


// No input binding, atlas obstacles, new shadow map or global animation loop.
// Simulation and posing are separate in the town. The farm draws and steps
// together, passing the walker as the stimulus, never the trailing camera.
export function wildPair(T,parent,plume){
 const form=shapes(plume.long,plume)
 return [0,1].map(i=>{
  // Each bird has a different departure time, but both share all meshes.
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.87,side:T.DoubleSide,alphaHash:true})
  const n=rig(T,parent,mat,form,plume.long,i)
  n.bird.name=plume.name+(i?'・伴鳥':'・領鳥')
  n.bird.scale.multiplyScalar(plume.scale)
  return Object.assign(n,{bob:0,step:0,lift:0,bank:0,
    animate(t,rain){pose(n,plume.long,t,rain,0)}})
 })
}

export function songbirds(T,parent,field=false){
 const group=new T.Group()
 group.name=field?'田邊撿穀':'麵包店門口'
 parent.add(group)
 if(!field)group.position.y=18
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.846,side:T.DoubleSide})
 const form=shapes(field)
 const crumbs=batch(),stain=new T.CircleGeometry(1,15)
 const rgba=[]
 for(let i=0;i<stain.attributes.position.count;i++)rgba.push(.049,.024,.016,i?0:.548)
 stain.setAttribute('color',new T.Float32BufferAttribute(rgba,4))
 const tint=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false})
 const pair=sites(field).map(([cx,cz,axis,stop,face],i)=>{
  const n={...rig(T,group,material,form,field,i),cx,cz,axis,stop,face,i,tempo:i?(field?1.106:.949):1}
  const shade=n.shade=new T.Mesh(stain,tint);shade.rotation.x=-PI/2;group.add(shade)
  shade.name='腳下'
  for(const s of [-1,1])for(let j=0;j<5;j++){
   const r=s*n.size*(field?.044:.029),a=j*2.3999+i
   const x=cx+r*sin(axis)+.014*j*cos(a),z=cz+r*cos(axis)+.019*j*sin(a)
   const k=field?.0046:.008
   crumbs.ell(x,k*.4,z,k,.67*k,k*(field?1.64:1.06),j%2?0xfcd086:0xc8933f,6,3,a,.243)
  }
  return n
 })
 crumbs.attach(group,material,field?'掉在田埂的稻穀':'散落的麵包屑')
 const cx=pair[0].cx,cz=pair[0].cz
 let wet=0,sleep=0,t=0,px,pz
 function reset(){
  px=pz=undefined;group.visible=false;wet=0;sleep=0;t=0
  for(const n of pair){
   n.away=false;n.u=0;n.time=n.i*(field?1.673:1.316);n.quiet=0
   forage(n,field)
  }
 }
 reset()
 function tick(dt,p,rain=0){
  const x=p.x-parent.position.x,z=p.z-parent.position.z
  const y=p.y-parent.position.y-group.position.y
  const close=hypot(x-cx,z-cz,y)
  if(close>52){
   if(group.visible)reset()
   return
  }
  dt=min(.11,max(0,dt))
  const damp=max(daylight.rain,rain),dark=daylight.night
  const inc=group.visible?1-exp(-dt*2.71):1
  wet+=inc*(damp-wet);sleep+=inc*(smooth(.51,.95,dark)-sleep)
  const rest=wet>(field?.468:.608)||daylight.heat<(field?.24:.18)
  // A restored route can skip metres without crossing the food patch.
  // Only predict approach from consecutive, plausible pedestrian steps.
  const rate=px==null||hypot(x-px,z-pz)>3.2?0:1/max(.01,dt)
  const vx=rate?(x-px)*rate:0,vz=rate?(z-pz)*rate:0
  px=x;pz=z;t+=dt
  for(const n of pair){
   // A cold start at night loads the birds on the wire or under the eaves.
   // If the visitor is standing on a food spot they also start clear.
   const loaded=!group.visible&&(rest||y<1.98&&hypot(x-n.x,z-n.z)<.72)
   move(n,field,dt,x,y,z,vx,vz,rest||loaded)
   if(loaded){
    n.u=1;n.out=true;n.yaw=n.face
    move(n,field,0,x,y,z,0,0,true)
   }
  }
  group.visible=true
 }
 function draw(){
  if(!group.visible)return
  material.roughness=.846-.28*wet
  material.color.setRGB(1-.21*wet,1-.145*wet,1-.069*wet)
  for(const n of pair){
   const s=n.shade
   s.visible=n.y<.285
   if(s.visible){
    const k=n.size*(1-smooth(.016,.285,n.y))
    s.position.set(n.x,.005,n.z)
    s.scale.set(.097*k,.151*k,1);s.rotation.z=n.yaw
   }
   pose(n,field,t*n.tempo+n.i*2.176,wet,sleep)
  }
 }
 return {tick,draw,reset}
}

