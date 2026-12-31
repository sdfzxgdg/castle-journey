// Angles are radians in an upright bind frame. +Z is forward. Poses use
// rotation XYZ followed by a local translation, both applied at the joint.
const Motions=(()=>{
const {sin,cos,PI,sqrt,max,min,abs,acos,atan2}=Math,T=PI*2
const clamp=(x,a=0,b=1)=>max(a,min(b,x)),ease=x=>(x=clamp(x),x*x*(3-2*x))
const lerp=(a,b,q)=>a+(b-a)*q, seq=(x,a,b)=>ease((x-a)/(b-a)), bell=(x,a,b,c)=>seq(x,a,b)*(1-seq(x,b,c))
const baseDefs={idle:['待機',4.8],walk:['走路',3.84],run:['跑步',3.84],jump:['跳躍',2.4],stop:['急停',2.56],turn:['轉身',1.8],up:['上堡',7],down:['下堡',7],trail:['跑步與拉帽',8]}
// Lower convex hull of each exported sole in the sagittal plane, in metres.
const soles=[
 [[-.07155,.00556],[-.07004,.00164],[-.06512,.00036],[.11314,.00036],[.11831,.00164],[.12077,.00556],[.12187,.01093],[.12292,.01856]],
 [[-.07456,.01122],[-.07437,.00614],[-.07319,.00246],[-.0703,.00069],[-.06616,.0001],[-.05923,0],[.10791,0],[.11484,.0001],[.11898,.00069],[.12187,.00246],[.12305,.00614],[.12323,.01122]]
]
const footRise=(a,heavy)=>max(...soles[+heavy].map(([z,y])=>(.093-y)*cos(a)+z*sin(a)))
const rx=([x,y,z],a)=>[x,y*cos(a)-z*sin(a),y*sin(a)+z*cos(a)]
const ry=([x,y,z],a)=>[x*cos(a)+z*sin(a),y,z*cos(a)-x*sin(a)]
const rz=([x,y,z],a)=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),z]
// Solve the hip in the plane through ankle and knee. Express the desired
// boot frame in shin coordinates, including yaw while pivoting.
function legFrame(s,h,depth,sideGoal,angle,toe){
 const dx=s*.023+sideGoal
 const sum=Math.sqrt(max(.0001,h*h+depth*depth+dx*dx-.023**2))
 const bend=acos(clamp(sum/.496,0,.9999))
 const L=.496*cos(bend)**2
 const lean=Math.asin(clamp(dx/Math.hypot(L,.023),-.98,.98))-atan2(s*.023,L)
 const thigh=-atan2(depth,h)-atan2(.248*sin(2*bend),L*cos(lean)-s*.023*sin(lean))
 const local=v=>rx(rz(rx(v,-thigh),-lean),-2*bend)
 const direction=v=>local(ry(rx(v,angle),toe))
 const X=direction([1,0,0]),Y=direction([0,1,0]),Z=direction([0,0,1])
 const d=local([dx,-h,depth])
 const proximal=rx([s*.011,-.248,0],-2*bend)
 return [[thigh,0,lean],[2*bend,0,0],[atan2(-Z[1],Z[2]),Math.asin(clamp(Z[0],-1,1)),atan2(-Y[0],X[0]),d[0]-proximal[0]-.012*s,d[1]-proximal[1]+.248,d[2]-proximal[2]]]
}
function step(phase,run,heavy){
 const p=phase-Math.floor(phase)
 if(run){
  // Close to midfoot at contact; a rolling toe, then fold the heel behind the thigh.
  const stance=heavy?.393:.346,reach=heavy?.128:.149,span=heavy?.36:.459
  if(p<=stance){
   const f=p/stance
   const angle=.043*(1-seq(f,0,.29))+.66*seq(f,.48,1.03)
   const roll=.115*(1-cos(angle))+.093*sin(angle)
   return {z:reach-span*f+roll,lift:0,angle}
  }
  const f=(p-stance)/(1-stance)
  const out=.66*seq(1,.48,1.03),z0=reach-span+.115*(1-cos(out))+.093*sin(out)
  const h=(x,a,b,da,db)=>a+(b-a)*ease(x)+x*(1-x)*((1-x)*da-x*db)
  let z=f<.22?h(f/.22,z0,heavy?-.24:-.294,-.094,0):
    f<.83?h((f-.22)/.61,heavy?-.24:-.294,reach+.053,0,0):h((f-.83)/.17,reach+.053,reach+.115*(1-cos(.043))+.093*sin(.043),0,-span/stance*(1-stance)*.17)
  if(!heavy)z+=.067*bell(f,.635,.838,1)-.033*bell(f,0,.226,.454)
  const lift=(heavy?.108:.161)*sin(PI*f)**1.49*(1+.391*cos(PI*f))+.042*bell(f,.656,.854,1)
  const angle=out+.48*bell(f,0,.27,.78)-out*seq(f,.35,.86)+.043*seq(f,.86,1)-.125*bell(f,.682,.86,.999)
  return {z,lift,angle}
 }
 const support=.596
 const span=.297*(heavy?.93:1)
 let z=span*(.5-p/support),lift=0,angle=0
 if(p<=support){
  angle=-(.117)*(1-seq(p,0,.109))+(.31)*seq(p,support*.63,support)
 }else{
  const s=(p-support)/(1-support)
  z=span*(ease(s)-.5-s*(1-s)*(1-2*s)*(1-support)/support)
  lift=(.040)*sin(PI*s)**1.4*(1+.52*cos(PI*s))
  angle=(.31)+(.17)*bell(s,0,.26,.74)-(.427)*seq(s,.35,.97)
 }
 return {z,lift,angle}
}
// Static, level deployment from rig/model.mjs. +Z inward from the foot of the stair.
const size=.84
const flight=(()=>{
 const L=.946+2*.829,off=.188,angle=Math.asin(1.801/Math.hypot(L,off))-atan2(off,L)
 const zero=3.577+L*cos(angle)-off*sin(angle)+.069
 const tread=[]
 for(let k=0;k<3;k++)for(let j=0;j<(k===2?4:3);j++){
  const d=k*.829+(j===3?.856:.076+.276*j)
  tread.unshift({z:zero-3.577-d*cos(angle)+k*.094*sin(angle),y:1.912-d*sin(angle)-k*.094*cos(angle),w:.451-.0385*k})
 }
 return {tread,zero,lip:zero-3.491,angle}
})()
// Solve in the child's bind units. World-space stairs and landing keep their dimensions.
const course={lip:flight.lip/size,tread:flight.tread.map(p=>({...p,z:p.z/size,y:p.y/size}))}
function special(id,t){
 const turn=id==='turn',up=id==='up',down=id==='down'
 const feet=[],bones={},B=(n,...v)=>bones[n]=[...v,0,0,0,0,0,0].slice(0,6)
 let x,z,h,rootYaw,pitch,roll,twist,effort,gait,cycle,duck=0,load=0,shift=0,lookDown=0
 if(turn){
  // Step out and collect. Unweight heels before pivoting around the forefoot.
  const a=seq(t,.258,.638),b=seq(t,.663,1.106)
  rootYaw=-PI*(.58*seq(t,.155,.805)+.42*seq(t,.52,1.165))
  x=.064*bell(t,.04,.291,.63)-.025*seq(t,.36,.82)-.104*seq(t,.76,1.265)
  z=.044*bell(t,.18,.598,.89)-.026*seq(t,.6,.99)-.028*seq(t,.9,1.26)
  load=bell(t,.08,.36,.73)+.76*bell(t,.58,.78,1.16)+.42*bell(t,1.02,1.21,1.49)
  h=.582-.039*load-.046*bell(t,.39,.674,.968)
  shift=.056*bell(t,.04,.26,.47)-.049*bell(t,.52,.8,1.2)
  twist=-.373*bell(t,.079,.349,.91)+.117*bell(t,.957,1.155,1.55)
  roll=-.121*bell(t,.121,.354,.72)+.076*bell(t,.56,.84,1.25);pitch=.035+.141*load
  effort=.46*bell(t,.04,.55,1.52);cycle=T*t/1.75;gait=sin(cycle)*effort
  for(const s of [-1,1]){
   const right=s<0,u=right?a:b
   const footYaw=right?-2.20*a-(PI-2.20)*seq(t,.705,1.112):-1.26*seq(t,.305,.64)-(PI-1.26)*b
   const angle=right?.235*bell(t,.65,.855,1.16):.24*bell(t,.255,.49,.674)
   const lift=(right?.050:.052)*sin(PI*u)
   // Anchor the ball, not the ankle. Both loaded pivots rotate around it.
   const corner=ry(rx([0,-.09264,.11314],angle),footYaw)
   const px=lerp(s*.094,right?-.035:-.223,u)+(right?-.151:.012)*sin(PI*u)
   const pz=lerp(s*.013+.11314,(right?-.041:-.067)-.11314,u)+(right?-.081:.095)*sin(PI*u)
   const pos=ry([px-corner[0]-x,0,pz-corner[2]-z],-rootYaw)
   feet.push({s,k:right?'R':'L',z:pos[2],sideGoal:pos[0]-.094*s,angle,toe:footYaw-rootYaw,lift,y:footRise(angle,false)+lift,ground:0})
  }
 }else{
  const dir=up?1:-1,lip=course.lip
  const marks=[{z:-.153,y:0},...course.tread.map((p,i)=>({...p,z:p.z-(i===9?(up?.047:.039):i===8?.009:0)})),{z:lip+.142,y:2.061/size},{z:lip+.34,y:2.061/size},{z:lip+.535,y:2.061/size},{z:lip+.73,y:2.061/size}]
  if(down)marks.reverse()
  const span=marks.length
  const ticks=[0]
  for(let n=0;n<span;n++){
   const a=marks[max(n-1,0)],b=marks[min(n+1,span-1)]
   const rise=abs(a.y-b.y),dist=abs(a.z-b.z)
   ticks.push(ticks[n]+.204+rise*(up?.32:.24)+.237*dist+(rise>.40?.044:0)+(abs(marks[n].z-lip)<.31?.061:0))
  }
  const elapsed=clamp((t-.21)/6.26)*ticks[span]
  let i=0;while(i<span-1&&elapsed>=ticks[i+1])++i
  const u=i+clamp((elapsed-ticks[i])/(ticks[i+1]-ticks[i])),q=u-i
  const at=j=>marks[clamp(j,0,span-1)]
  const m=at(i),last=at(i-1),next=at(i+1)
  // The pelvis passes over the stance tread. Separate ascent and descent clearance.
  const activeNear=v=>seq(v,.2,1.5)*(1-seq(v,11,12.1))
  const sm=(k)=>lerp((last[k]+m[k])*.5,(m[k]+next[k])*.5,q-.042*sin(T*q))
  z=sm('z')-dir*.021-(up?.055:.041)-(up?.095:0)*activeNear(u)
  const r=up?q:1-q
  const prev=up?last:next,after=up?next:last
  const ground=lerp(prev.y,m.y,seq(r,0,.78))
  duck=seq(z,lip-(up?.502:.33),lip-(up?.201:.018))*(1-seq(z,lip+(up?.26:.583),lip+(up?.629:.721)))
  const active=seq(u,0,.8)*(1-seq(u,span-1,span))
  cycle=PI*u; gait=cos(cycle)*active;effort=(up?.64:.42)*active
  shift=.010*sin(cycle)*active
  x=dir*shift+.132
  rootYaw=down?PI:0
  load=sin(PI*q)**2*active
  h=ground+.554-.028*active-(up?.133:.143)*duck*(up?seq(z,lip-.135,lip+.18):seq(z,lip-.033,lip+.205))+.032*load+.026*(1-active)*(1-duck)
  if(down)h-=.087*seq(t,.08,.335)*(1-seq(t,.573,.91))
  pitch=.055+(up?.266:.087)*active+(up?.646:.817)*duck+(up?.016:.027)*duck*active+.028*load
  lookDown=(up?-.046:.218)*(1-duck)*active
  twist=.084*gait;roll=-shift*1.13
  for(const s of [-1,1]){
   const swing=s===(i%2?1:-1)
   const from=swing?last:m,to=swing?next:m
   const start=up?from:to,end=up?to:from
   const f=swing?seq(r,.165,.97):0
   const base=start.y+(m.y-start.y)*seq(r,0,.33)+(end.y-m.y)*seq(r,.32,.686)
   const lift=swing?.036*sin(PI*r)**1.25:0
   const along=lerp(start.z,end.z,f)-dir*.021-(up?.055:.041)
   const angle=swing?.045*sin(T*r)*sin(PI*r):0
   feet.push({s,k:s>0?'L':'R',z:dir*(along-z),sideGoal:-shift,angle,toe:0,lift,y:base+footRise(angle,false)+lift,ground:base})
  }
 }
 for(const f of feet)h=min(h,f.y+sqrt(max(.002,.49**2+.023**2-f.z**2-(f.sideGoal+f.s*.023)**2)))
 B('Body',0,rootYaw,0,x,h-.589,z)
 B('Chest',pitch,twist,roll)
 B('Head',-.77*pitch+lookDown+.671*duck,turn?-.518*bell(t,.051,.283,.905)+.088*bell(t,.933,1.16,1.51):-.72*twist,-.66*roll)
 for(const {k,s,z:dz,y,angle,toe,sideGoal}of feet){
  const [a,b,c]=legFrame(s,h-y,dz,sideGoal,angle,toe)
  B('Thigh'+k,...a);B('Shin'+k,...b);B('Boot'+k,...c)
  const push=turn?-.74*twist*s+.32*s*bell(t,.6,.89,1.34):-.34*s*gait-.10*duck
  B('Arm'+k,.022-pitch*.77+push,-s*.12,s*((turn?.38:.118)+.34*effort+.21*duck))
  B('Elbow'+k,-.235-.61*effort-.36*duck-.16*push,s*.10)
  B('Hand'+k,-.054,0,-s*.075)
  B('Hem'+k,.78*min(a[0],0),0,s*(.064+.117*effort+.12*duck))
 }
 return {bones,feet,h,shift,rootYaw,effort,arc:0,load,dip:duck,move:effort,breath:0,torsion:twist,hips:0,gait,cycle,face:[]}
}
function pose(id,t,heavy){
 if(['turn','up','down'].includes(id))return special(id,t)

 const duration=baseDefs[id][1],u=t/duration,trail=id==='trail',run=id==='run'||id==='stop'||trail,speed=run?(heavy?5/duration:1/.64):1/.96
 const rise=trail?seq(t,.23,.94):1,launch=trail?bell(t,.06,.34,1.21):0
 const pace=heavy?5/3.84:1/.64
 // Integral of the velocity ramp. Both soles start quiet; the first support
 // remains planted through compression. End with a final staggered step.
 const q=clamp((t-.23)/.71)
 const distance=.71*(q**3-.5*q**4)+max(0,t-.94)
 const gaitClock=trail?distance*pace+.08:t*(id==='run'?pace:(run?1/.64:speed))
 const p=gaitClock,a=T*p,breath=sin(T*u*(id==='idle'?2:1)+(heavy?.84:.04))
 const travel=id==='walk'||run
 const jump=id==='jump',turn=id==='turn',stop=id==='stop'||trail
 const end=trail?t-(heavy?2.88:2.46):t
 const brake=stop?seq(end,.69,1.02):0,load=stop?bell(end,.68,.95,1.47):0
 const move=travel?rise*(1-brake):0,effort=move*(run?1:.46)
 const prep=jump?bell(t,.22,.49,.707):0,land=jump?bell(t,1.068,1.215,1.66):0
 const airborne=jump?clamp((t-.69)/.398):0,arc=4*airborne*(1-airborne)
 const dip=prep+land
 const torsion=0,look=0
 const drive=run?move:0
 const hips=-(heavy?.095:.15)*cos(a+.06)*drive
 const rootYaw=hips
 const gait=sin(a-.28)*move
 const sway=sin(a+.31)*move*(run?.020:.031)+.006*breath*(1-move)
 const sidestep=0
 const shift=sway+sidestep
 const lunge=stop?.041*load-.025*bell(end,.99,1.30,1.82):0
 const chestX=.035+effort*(heavy?.228:.376)+drive*(.054*sin(2*a-1.21)+.018*sin(a+.5))+.302*launch+.26*dip-.18*load+.098*(stop?bell(end,1.04,1.37,1.91):0)+.07*arc+.014*breath
 const chestY=-hips+(run?(heavy?.143:.186):.128)*cos(a-.06)*move+.24*torsion+.035*breath*(1-move)
 const chestZ=-gait*(run?.109:.044)+torsion*.073+.01*breath
 const feet=[]
 // A brief compression follows each strike. During stance the boot translates
 // backwards at belt speed. Running hip height is independent of the swing toe.
 let h=lerp(.582+.003*breath,run?(.542)-(heavy?.020:.036)*cos(2*a-1.41):.564-.012*cos(2*a-.44),move)
 h-=.038*launch
 h+=.194*arc-.105*dip-.084*load-.033*abs(torsion)
 if(jump)h+=.006*bell(t,.62,.69,.75)
 for(const s of [-1,1]){
  const k=s===1?'L':'R',q=step(p+(s<0?.5:0),run,heavy)
  let z=lerp(s*.013,q.z,move)
  let angle=q.angle*move,lift=q.lift*move
  if(jump){
   z+=arc*(s*.047-.04)
   angle+=.47*arc
   lift+=arc*(.216+(s>0?.03:.059))
  }
  if(stop)z+=s*(.127*load+.036*bell(end,1.01,1.57,2.25))
  let toe=0,sideGoal=-shift
  const y=footRise(angle,heavy)+lift
  if(hips){
   // Solve stance and swing in the rotated pelvic frame with a world-stable boot.
   const local=ry([s*.094+sideGoal,0,z-lunge],-hips)
   sideGoal=local[0]-s*.094;z=local[2]+lunge;toe-=hips
  }
  h=min(h,y+sqrt(max(.002,.49**2-(z-lunge)**2-(s*.023+sideGoal)**2+.023**2)))
  feet.push({s,k,z,y,angle,toe,lift,sideGoal})
 }
 const bones={}
 const set=(name,x=0,y=0,z=0,dx=0,dy=0,dz=0)=>bones[name]=[x,y,z,dx,dy,dz]
 set('Body',0,rootYaw,0,shift*cos(rootYaw-hips)+lunge*sin(rootYaw-hips),h-.589,lunge*cos(rootYaw-hips)-shift*sin(rootYaw-hips))
 set('Chest',chestX,chestY,chestZ,0,.0027*breath,0)
 set('Head',-chestX*(.76+.112*drive)-.026+.029*effort*sin(a*2-.62)-.092*arc+.064*load+.02*breath,look-(chestY+hips)*.74,-chestZ*.8-.024*breath)
 for(const {k,s,z,y,angle,toe,sideGoal} of feet){
  const [thighRot,shinRot,bootRot]=legFrame(s,h-y,z-lunge,sideGoal,angle,toe)
  const thigh=thighRot[0]
  set('Thigh'+k,...thighRot)
  set('Shin'+k,...shinRot)
  set('Boot'+k,...bootRot)
  const pump=s*cos(a+.152)*move
  const effortScale=heavy?.87:1
  const arm=.034+(run?1.014:.435)*pump*effortScale+.126*effort+.56*prep-(1.34+.39*s)*arc-(.45-.17*s)*land-(.59+.16*s)*load-.23*torsion*s
  set('Arm'+k,arm-.09*(1-move)*(1-arc),-s*(.122+.053*effort),s*(.405+.079*effort+.59*arc+.31*load+.20*land)+.017*breath)
  set('Elbow'+k,-.212-.175*(1-move)*(1-arc)-(run?1.067:.28)*move+.204*pump+.087*move*s*sin(a-.15)-.34*arc-.32*load+.027*breath,s*.113)
  set('Hand'+k,-.104+.076*pump-.104*effort*s*sin(a-.46),.065*gait,-s*(.192-.05*effort))
  const hem=clamp(-thigh,0,1.25)
  set('Hem'+k,-.78*hem+.04*effort,0,s*(.033+.092*hem+.082*arc))
 }
 const face=[]
 return {bones,face,effort,shift,arc,feet,h,load,dip,move,breath,rootYaw,torsion,hips,gait,cycle:a}
}
// Fixed substeps and pre-roll make pause, slow motion and seeking agree.
function locomotion(id,heavy,wind=0.46,secondary=true){
 const duration=baseDefs[id][1],N=Math.round(duration*120),step=duration/N
 const samples=[],state={}
 let prev,vy=0
 function spring(key,target,w,zeta,limit){
  const r=state[key]??={x:target,v:0}
  r.v+=((target-r.x)*w*w-r.v*2*w*zeta)*step
  r.x=clamp(r.x+r.v*step,-limit,limit)
  return secondary?r.x:0
 }
 const repeat=['idle','run','walk'].includes(id)
 for(let i=-N;i<=N;i++){
  const j=i<0?(repeat?i+N:0):i,t=j*step,p=pose(id,t,heavy),b=p.bones
  const vertical=prev?(p.h-prev.h)/step:0
  const acc=clamp((vertical-vy)/step,-32,32)
  const a=t*T/duration
  const cross=wind*(.78+.17*sin(3*a)+.15*cos(7*a))
  const along=.87*p.effort+cross*cos(p.rootYaw+.72)
  const across=cross*sin(p.rootYaw+.72)-.46*p.torsion
  const gust=Math.hypot(along,across)*.83
  const phase=sin(2*a+(heavy?1.36:0))
  const energy=sin(2*p.cycle-.41)*p.effort
  const dv=prev?(p.effort-prev.effort)/step:0
  const forward=spring('pull',-dv*.0031,18,.67,.017)
  const pulse=spring('inertia',acc,47,.79,36)
  const y=spring('weight',-pulse*(heavy?.00092:.00104),heavy?24:28,.78,.017)
  const rock=spring('rock',-(b.Chest[1]+p.hips)*.43-.20*p.torsion+.035*p.gait,16,.61,.156)
  const tilt=spring('pitch',-forward*3.2-.083*p.load+.042*p.dip+vertical*.079-.42*y,18,.65,.124)
  b.Pack=[tilt,rock,-rock*.42,rock*.039,y,forward-abs(tilt)*.052]
  const hat=spring('hat',.057+.094*p.effort+.121*energy+.23*p.arc-.087*p.load+wind*.058,12,.32,.54)
  b.Hat=[max(-.012,hat),rock*.36,spring('swing',-p.shift*6-.15*p.torsion,12,.45,.40),0,0,0]
  b.Ribbon=[spring('rib',hat*.55+wind*.35,10,.36,.58),rock*2,.25*hat,0,0,0]
  b.Tools=[spring('case',-p.load*.34+.053*energy+b.ThighL[0]*.44,18,.63,.30),rock,.08*rock,0,0,0]
  b.Wrench=[secondary?-.048*abs(energy):0,0,spring('key',p.shift*6+.13*phase+.22*p.load,19,.34,.39),0,0,0]
  for(const s of [-1,1]){
   const k=s===1?'L':'R'
   const fl=spring('lock'+k,.0025*pulse+.043*gust+.02*s*phase,25,.51,.16)
   b['Fringe'+k]=[min(.026,-fl),rock*.12,s*.28*fl,0,0,0]
   b['Nape'+k]=[fl*.86,rock*.48,.033*fl*s,0,0,0]
   const curl=spring('edge'+k,.107*gust+.11*p.arc+.036*s*energy-.078*p.load,18,.48,.29)
   b['Hem'+k][2]+=s*curl
   let trail=0,drop=0
   // Root follows airflow, tips filter the preceding joint. Keep the neck end
   // outside the shoulder and limit the rearward sweep above the pack.
   const bend=Math.atan2(along,1.23+.44*across)
   const wave=.056*gust*sin(p.cycle*2-.9*s)+.043*wind*sin(6*a+s)
   for(let n=0;n<3;n++){
    trail=spring(k+'yaw'+n,n===0?-.028+.81*bend-.28*p.load-forward*9+.08*p.gait+.05*across:.35*trail+wave+.046*across,23-4*n,.63,n===0?1.07:.48)
    drop=spring(k+'bend'+n,n===0?-.19+.26*gust+.16*p.arc-.114*vertical+forward*5+.036*s*phase-.10*p.load:.62*drop+wave-.042+.037*energy,21-3*n,.50,.42)
    b['Silk'+k+n]=[.17*trail+.34*drop,trail,drop,0,0,0]
   }
  }
  vy=vertical;prev=p
  if(i>=0)samples.push({bones:b,face:p.face,feet:p.feet,rootY:p.h})
 }
 if(repeat)samples[N]=samples[0]
 return {id,duration,N,samples,repeat}
}
function tween(A,B,t){
 const bones={}
 for(const k in A.bones)bones[k]=A.bones[k].map((v,j)=>lerp(v,B.bones[k][j],t))
 return {bones,face:A.face.map((v,j)=>lerp(v,B.face[j],t))}
}
function read(clip,u){
 const v=clamp(u)*clip.N,i=min(clip.N-1,Math.floor(v))
 return tween(clip.samples[i],clip.samples[i+1],v-i)
}

// Performance is sampled on the same clock as locomotion. Each look has
// a fixation, a head catch-up, then a small counter-rotation of the iris.
// Columns: onset, yaw, elevation, curiosity, amusement.
const score={
 idle:[19.2,[[.62,.72,.32,.42,.12],[2.32,.88,.56,.89,.3],[3.72,.18,.07,.15,.79],[5.44,-.18,-.42,.03,.35],[6.88,-.98,.06,.72,.19],[8.74,-.6,.44,.8,.57],[10.32,.04,.06,.17,.75],[12.76,.53,-.4,.46,.04],[14.51,.29,-.18,.2,.21],[15.33,-.43,.54,.55,.67],[17.82,0,0,0,0]],[[1.89,.94],[4.95,1.22],[6.82,.83],[10.26,.94],[10.60,.78],[14.30,1.16],[17.73,.96]], [0,3.55,7.91,11.68,15.04,19.2]],
 walk:[11.52,[[.69,.62,.32,.4,.11],[2.52,.1,-.36,.23,.21],[4.24,-.77,.08,.61,.44],[5.92,-.44,.35,.51,.5],[7.35,.08,.07,.1,.29],[9.13,.56,-.26,.21,.03],[10.47,0,0,0,0]],[[2.47,.92],[5.43,1.04],[8.95,.88]], [0,2.82,5.96,8.65,11.52]],
 run:[11.52,[[.33,.14,-.19,.05,0],[2.41,-.46,.12,.34,.08],[3.37,0,0,.05,.33],[6.23,.32,-.28,.12,0],[7.47,.11,-.07,.02,.11],[9.02,-.19,.22,.16,.31],[10.46,0,0,0,0]],[[1.52,.8],[3.89,.9],[7.42,.78],[10.16,.87]], [0,1.62,3.31,4.94,6.61,8.29,9.9,11.52]],
 turn:[1.8,[[.042,-1,.09,.51,.06],[.46,-.39,.05,.22,.15],[.79,0,0,.16,.23]],[[.48,.83]],[0,1.8]],
 up:[7,[[.02,0,-.54,.1,0],[1.3,.1,.34,.25,0],[3.33,0,.12,.05,0],[4.35,0,-.42,.14,0],[5.44,0,.31,.07,.14]],[[1.22,.9],[4.33,.96]],[0,2.14,4.44,7]],
 down:[7,[[.01,0,-.37,.22,0],[1.87,0,-.58,.04,0],[4.8,.14,-.13,.03,0],[5.81,0,.33,.29,.28]],[[1.35,1],[5.72,.95]],[0,2.48,4.9,7]],
 jump:[2.4,[[.03,.08,-.36,.19,0],[.43,-.04,.68,.57,.47],[.88,-.05,-.45,.14,.46],[1.44,0,.09,.29,.63],[1.95,0,0,0,0]],[[1.083,.94]], [0,.75,2.4]],
 stop:[5.76,[[.19,.1,-.18,0,0],[.73,-.22,-.6,.02,0],[1.36,.34,.15,.36,.44],[3.36,.12,.2,.18,.46],[4.69,0,0,0,0]],[[.89,.99],[3.25,1.13]], [0,1.19,2.69,5.76]],
 trail:[8,[[.05,.13,.18,.41,.06],[.77,.02,-.15,.09,.13],[1.83,-.24,.07,.14,.19],[3.07,.08,-.52,.04,.01],[3.88,-.43,.16,.69,.4],[5.2,-.15,.08,.28,.67],[6.86,0,0,0,0]],[[.38,.78],[2.04,.81],[3.47,1.07],[6.69,1.08]], [0,.82,2.49,3.72,5.56,8]]
}
const defs=Object.fromEntries(Object.entries(baseDefs).map(([k,v])=>[k,[v[0],score[k][0]]]))
// Inhale, a brief crest, a longer exhale, then a quiet interval.
function lung(marks,t){
 const i=max(1,marks.findIndex(x=>x>=t))
 const phase=clamp((t-marks[i-1])/(marks[i]-marks[i-1]))
 const peak=.39+.037*sin(i*9.3)
 return seq(phase,.015,peak)*(1-seq(phase,peak+.044,.963))
}
const blinkPulse=(age,stretch=1)=>seq(age,0,.068*stretch)*(1-seq(age,.093*stretch,.223*stretch))
function conduct(id,t,bones){
 const [duration,beats,blinks,breaths]=score[id]
 const blink=max(...blinks.map(([at,l])=>blinkPulse(t-at,l)))
 const running=id==='run',turn=id==='turn',walk=id==='walk',idle=id==='idle',jump=id==='jump'
 const trail=id==='trail',brake=id==='stop'||trail
 const end=t-(trail?2.46:0),effort=id==='up'?.62:id==='down'?.34:running?1:brake?(trail?seq(t,.11,.95):1)*(1-seq(end,.76,3.1)):jump?.8*bell(t,.24,.91,2.39):walk?.26:.018
 const load=brake?bell(end,.59,.97,1.52):jump?bell(t,.94,1.20,1.47):0
 let aimX=0,aimY=0,neckX=0,neckY=0,wonder=0,joy=0,tilt=0
 let last=[0,0,0,0,0]
 for(const beat of beats){
  const [at,x,y,c,g]=beat
  if(t<at)break
  const q=t-at, reach=Math.hypot(x-last[1],y-last[2])
  const snap=seq(q,0,.064+.032*reach)
  const follow=seq(q,turn?.070:.112,(turn?.29:.36)+.11*reach)
  aimX+=(x-last[1])*snap;aimY+=(y-last[2])*snap
  neckX+=(x-last[1])*follow;neckY+=(y-last[2])*follow
  wonder+=(c-last[3])*seq(q,.055,.31)
  joy+=(g-last[4])*seq(q,.14,.59)
  tilt+=(x*c-last[1]*last[3])*seq(q,.18,.59)
  last=beat
 }
 const inhale=lung(breaths,t)
 const delayed=lung(breaths,max(0,t-.115))
 const tiny=sin(2*T*t/duration)**2
 const micros=tiny*(.024*sin(11.45*t)+.011*sin(3.34*t))
 const yaw=turn?.245:idle?.286:walk?.235:.151
 const look=clamp(.5+.415*aimX-.246*neckX+micros,.035,.965)
 const elev=clamp(.92*aimY-.49*neckY+.019*tiny*cos(7*t),-1,1)
 const [ch,head]=[bones.Chest,bones.Head]
 // Remove the short original breathing oscillator from torso and head.
 // Preserve the original planted feet, gait, anticipation and load response.
 const b=ch[4]/.0027
 ch[0]-=.014*b
 ch[4]=(.0064+.0049*effort)*(inhale-.37)
 ch[0]-=(.024+.019*effort)*(inhale-.43)
 ch[5]+=.0027*inhale
 head[0]+=(.76*.014-.02)*b-.113*neckY+.017*(delayed-.5)+.021*load
 head[1]+=yaw*neckX
 head[2]+=.024*b-.080*tilt+.009*tiny*sin(t*2.37)
 for(const s of ['L','R']){
  const arm=bones['Arm'+s]
  arm[4]+=(.0019+.0023*effort)*delayed
  arm[2]+=(s==='L'?1:-1)*.012*delayed
 }
 const delight=clamp(.22+.84*joy-.085*effort+.19*(jump?bell(t,.43,.90,1.17):0))
 const pant=clamp(.016+.165*wonder+.045*delayed+effort*(.41+.47*(1-delayed))+.11*load)
 const cheek=clamp(.09+.72*joy+.18*load)
 const brow=.50*wonder+.10*delayed-.31*effort-.28*blink-.14*load
 const split=.29*neckX*wonder+.037*tiny
 const lid=max(blink,clamp(.065*cheek+.058*effort+.15*load-.055*wonder))
 return [lid,look,delight,pant,elev,brow+split,brow-split,cheek,.44*pant]
}
// Palm brace solved in the animated shoulder frame after breath and collar motion.
// The elbow points down and back. A hand brushes the inside jamb, never floats with the chest.
function brace(bones,id,t){
 const up=id==='up',sg=up?1:-1,k=up?'L':'R'
 const w=up?seq(t,4.58,4.96)*(1-seq(t,5.395,5.79)):seq(t,.54,.96)*(1-seq(t,1.61,2.03))
 if(!w)return
 const arm=bones['Arm'+k].slice(),elbow=bones['Elbow'+k].slice(),hand=bones['Hand'+k].slice()
 const A=bones.Body,C=bones.Chest
 const norm=v=>Math.hypot(...v),add=(v,b,r=1)=>v.map((a,i)=>a+b[i]*r),dot=(a,b)=>a.reduce((u,c,i)=>u+c*b[i],0)
 const cross=([x,y,z],[i,j,k])=>[y*k-z*j,z*i-x*k,x*j-y*i],unit=v=>v.map(x=>x/norm(v))
 const inverse=(v,r)=>rz(ry(rx(v,-r[0]),-r[1]),-r[2])
 const delta=[.482/size-A[3],(up?2.49:2.51)/size-.650735-A[4],course.lip-A[5]]
 const shoulder=[sg*.139+arm[3],.190265+arm[4],-.006+arm[5]]
 const target=add(inverse(add(ry(delta,-A[1]),C.slice(3),-1),C),shoulder,-1)
 const a=[sg*.060,-.183,.018],b=[sg*.036,-.168,.020],palm=[sg*.01,-.047,.009]
 const wrist=[-.16,-sg*.055,sg*.14]
 const near=add(b,rx(ry(rz(palm,wrist[2]),wrist[1]),wrist[0]))
 const d=clamp(norm(target),.11,norm(a)+norm(near)-.001)
 const along=(d*d+dot(a,a)-dot(near,near))/(2*d)
 const axis=unit(target),pole=inverse([sg*.04,-1,-.33],C)
 const bend=unit(add(pole,axis,-dot(pole,axis)))
 const mid=add(axis.map(e=>e*along),bend,sqrt(max(0,dot(a,a)-along*along)))
 function rotate(source,dest){
  const U=unit(source),V=unit(dest),m=cross(U,V)
  const r=v=>add(add(v,cross(m,v)),cross(m,cross(m,v)),1/max(.0001,1+dot(U,V)))
  const x=r([1,0,0]),y=r([0,1,0]),z=r([0,0,1])
  return [atan2(-z[1],z[2]),Math.asin(clamp(z[0],-1,1)),atan2(-y[0],x[0])]
 }
 const upper=rotate(a,mid),lower=rotate(near,inverse(add(target,mid,-1),upper))
 for(const [dest,goal] of [[arm,upper],[elbow,lower],[hand,wrist]])for(let i=0;i<3;i++)dest[i]=lerp(dest[i],goal[i],w)
 bones['Arm'+k]=arm;bones['Elbow'+k]=elbow;bones['Hand'+k]=hand
}

function build(id,heavy=false,wind=.46,secondary=true){
 const c=locomotion(id,heavy,wind,secondary)
 const duration=score[id][0],N=Math.round(duration*120),samples=[]
 for(let j=0;j<=N;j++){
  const base=c.samples[c.repeat?j%c.N:min(j,c.N)]
  const bones={...base.bones}
  for(const k of ['Head','Chest','ArmL','ArmR'])bones[k]=bones[k].slice()
  const face=conduct(id,j/120,bones)
  if(id==='up'||id==='down')brace(bones,id,j/120)
  samples.push({...base,bones,face})
 }
 if(c.repeat)samples[N]=samples[0]
 return {id,duration,N,samples,repeat:c.repeat}
}
return {step,legFrame,footRise,ry,build,read,tween,defs,blinkPulse,flight,size,course}
})()

// The live expression is a blend on top of a sampled physical performance.
// Transitions start at the displayed pose even if interrupted mid-gesture.
const Acting=(()=>{
 const {max,min,sin}=Math
 const clip=(x,l=0,h=1)=>min(h,max(l,x))
 function ramp(x,a,b){const u=clip((x-a)/(b-a));return u*u*(3-2*u)}
 function compose(base,mode,prior,age,manual=0,carry=0){
  const head=base.bones.Head.slice(),chest=base.bones.Chest.slice(),face=base.face.slice()
  const [lid,look,smile,jaw,up,bL,bR,cheek,round]=face
  const lift=clip(chest[4]*105+.37)
  const turn=look-.5
  const blink=max(lid,manual)
  // Ease off the corners and open the jaw on exhalation.
  const recovery=carry*(1-.68*lift)
  let aim=face,tilt=0,pitch=0
  switch(mode){
   case 'rest':aim=[max(blink,.055),look,.105+.11*smile,.008+.27*jaw,up*.9,bL*.44-.05,bR*.48-.05,.035+.1*cheek,.09*jaw];break
   case 'soft':aim=[blink,look,.11,.012+.06*jaw,up,bL,bR,.08,.02];break
   case 'smile':aim=[max(blink,.066+.048*cheek),look,.89+.10*smile,.89+.11*jaw,up,.18+.34*bL,.19+.34*bR,.83+.15*cheek,.04];tilt=-.032;break
   case 'think':aim=[blink,clip(.75+.44*turn),.18+.19*smile,.31+.29*jaw+.04*lift,clip(.52+.4*up,-1,1),.79+.19*bL,.22+.34*bR,.08+.08*cheek,.45];pitch=-.067;tilt=-.122;break
   case 'focus':aim=[max(blink,.155+.025*(1-lift)),.5+.69*turn,.035,.015+.25*jaw,.14+.58*up,-.69+.13*bL,-.62+.16*bR,.23,.21];pitch=.082;break
   case 'surprise':aim=[blink,.5+.7*turn,.28+.12*smile,.91+.08*jaw,.49+.37*up,.87+.1*bL,.81+.12*bR,.31,.91];pitch=-.095;tilt=.028;break
   case 'laugh':aim=[1,.5,.96,.32+.22*lift+.12*jaw,0,.16+.26*bL,.21+.26*bR,.94,.02];pitch=-.053+.055*(1-lift);tilt=.077;break
   case 'imp':aim=[max(blink,.142),.68+.35*turn,.96,.26+.20*lift,.23,.98,-.42,.96,.015];pitch=-.036;tilt=.115;break
   case 'closed':aim=[1,.5,.12+.09*smile,.006+.13*jaw,0,-.17,-.15,.06,.035];pitch=.092;tilt=-.045;break
  }
  aim=aim.slice()
  aim[0]=max(aim[0],manual)
  aim[3]+=recovery*.48;aim[8]+=recovery*.28
  const duck=ramp(chest[0],.365,.84)
  head[0]+=pitch*(1-duck)+.033*recovery+.146*duck;head[2]+=tilt
  chest[4]+=carry*.003*lift
  const timing=[[.027,.285],[0,.111],[.083,.42],[.058,.365],[0,.12],[.025,.27],[.044,.307],[.116,.47],[.07,.324]]
  if(prior&&age<.51){
   for(let j=0;j<9;j++){
    const v=prior.face[j],alpha=ramp(age,...timing[j])
    aim[j]=v+(aim[j]-v)*alpha
   }
   const a=ramp(age,.085,.48)
   for(const j of [0,2])head[j]=prior.bones.Head[j]+(head[j]-prior.bones.Head[j])*a
   aim[0]=max(aim[0],manual,lid)
  }
  for(let i=0;i<9;i++)aim[i]=clip(aim[i],i>=4&&i<=6?-1:0)
  return {...base,bones:{...base.bones,Head:head,Chest:chest},face:aim}
 }
 return {compose}
})()

export {Motions,Acting}
