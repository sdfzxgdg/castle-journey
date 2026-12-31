// Plan the wave once against the sampled beach. At render time a foot, a
// footprint and a moving shell query the same curve by distance travelled.
import {height} from '../atlas.mjs.js'
import {step} from './basin.mjs.js'
const {sin,cos,PI,abs,min,max,floor,sqrt,exp,log1p,atan}=Math
export const rows=49,depth=39,total=rows*depth
// The raised shaft rim now reaches the two shoulders of the rear dune.
// Keep the entry edge on the walkable side. A fixed limit for each track
// prevents a weaving shell from blinking across the edge more than once.
export const onSand=(x,k,j)=>x<=3699+14*cos(k*.58)+8*sin(k*.41+j*.73)
const rand=(k,j,s)=>{const v=sin(27.413*k+11.061*j+s)*71237.124;return v-floor(v)}
const count=38,dt=1.23,span=count+1
const forks=[[3216,9.5,24,79],[3476,23.5,32,106],[3693,14.5,31,89],[3545,3.5,20,89],[3277,29.5,19,77]]
const stream=(row,lane,j,x)=>{
 const k=lane*33/(rows-1)
 const seed=row.phases[j],w=x-2952
 const sway=21.6*sin(w*.01235+k*.283)+13.6*cos(w*.016-.321*k)+5.46*cos(w*.031+.24*k)
 let shift=0
 for(const [u,c,h,l] of forks){
  if(abs(u-x)>l*1.9||abs(k-c)>8)continue
  const d=k-c
  shift+=Math.sign(d)*h*exp(-(((u-x)/l)**2+d*d*.046))
 }
 const steps=.6+.4*sin(k*2.54+w*.012)
 const foam=step(3260,3000,x)*.43*(15.6*sin(w*.046+.55*k)+6.7*cos(w*.041-.46*k))
 // Groups contour a succession of leeward dunes, then split around
 // the dry bars. Adjacent families share a broad heading, not one track.
 const stretch=step(2985,3167,x)
 const delta=step(0,5,k)*step(33,27,k)
 const meander=47*sin(w*.0097-.075*k)+23*cos(w*.014+.131*k)+18*sin(w*.0225+.232*k)
 const braid=21.31*sin(w*.0243+seed*2.43+k*.193)
 const shoulder=(.21+.79*delta)
 const straggle=24.47*sin(seed)+9.58*cos(x*.026+seed*5.36)*steps
 return row.z+foam+(.26+.58*stretch)*(.38+.62*delta)*(braid+straggle)+stretch*shoulder*(sway*.83+shift+meander)
}
// Every following animal has at least as much longitudinal travel as the
// one in front. Neither its destination nor its speed depend on the camera.
function travel(row,k,j,t){
 const flow=row.depart+row.lag[j]-t*row.speed+1.71*sin(.503*t+k*.79+j*.368)
 return log1p(exp(flow*.094))/.094
}
// Open short tapering gaps between neighbouring families at different
// longitudes. They bend with the shared path, leaving open sand between
// the shoulders. The low tidal shelf and the sling approach stay clear.
const cuts=new Map([[12,[3166,92,20]],[18,[3498,96,21]],
 [25,[3204,90,25]],[32,[3335,101,22]],[36,[3162,79,19]]])
function plan(rows){
 const R=new Float64Array(depth*span)
 for(let k=0;k<rows.length;k++){
  const row=rows[k]
  row.reverse=R.slice()
  const bar=cuts.get(k)
  if(bar)row.relief=new Float32Array(depth*span)
  for(let j=0;j<depth;j++)for(let l=0;l<=count;l++){
   const a=j*span+l,x=row.end+row.spacing[j]+travel(row,k,j,l*dt)
   row.curveX[a]=x
   if(bar){
    const v=max(0,1-((x-bar[0])/bar[1])**2)
    row.relief[a]=bar[2]*v*v
   }
   row.reverse[a]=row.curveZ[a]=stream(row,k,j,x)
  }
 }
 // A lane moves sideways only as far as it can physically steer at its
 // present speed. Project constraints through time as well as space:
 // a stopped shell cannot swerve because a neighbour caught up.
 function sweep(sign,field){
  for(let i=0;i<rows.length;i++){
   const k=sign===1?i:rows.length-1-i
   const row=rows[k],X=row.curveX,F=row[field]
   for(let b=1;b<=min(i,7);b++){
    const other=rows[k-b*sign],V=other.curveX,U=other[field]
    for(let l=0;l<=count;l++){
     let m=l
     for(let u=l;u<X.length;u+=span){
      while(m<X.length&&V[m]<X[u]-52)m+=span
      for(let v=m;v<X.length&&V[v]<X[u]+52;v+=span){
       const L=(row.sizes[floor(u/span)]+other.sizes[floor(v/span)])*.5
       const du=abs(V[v]-X[u])
       if(du>L+4.35)continue
       const dx=max(0,du-4.35)
       // Maximum lateral support of a rotated shell over a full contact
       // interval. The forward support at any yaw is less than .99L.
       const relief=b===1?(sign===1?row.relief?.[u]:other.relief?.[v]):0
       const d=min(.568*L,sqrt(max(0,L*L-dx*dx)))+.417+(relief||0)
       F[u]=sign*max(sign*F[u],d+sign*U[v])
      }
     }
    }
   }
   for(let j=0;j<depth;j++){
    const start=j*span,end=start+count
    for(let l=start;l<end;l++)F[l+1]=sign*max(sign*F[l+1],sign*F[l]-.509*(X[l]-X[l+1]))
    for(let l=end;l>start;l--)F[l-1]=sign*max(sign*F[l-1],sign*F[l]-.509*(X[l-1]-X[l]))
   }
  }
 }
 sweep(1,'curveZ');sweep(-1,'reverse')
 // Keep a little more room at the steep southern escarpment.
 // A constant convex blend preserves the two feasible sweeps.
 for(const row of rows){
  for(let l=0;l<row.curveZ.length;l++)row.curveZ[l]=row.curveZ[l]*.456+row.reverse[l]*.544
  delete row.reverse;delete row.relief
 }
 // Smooth the steering over more than one contact interval. Settle with
 // the incoming bearing, rather than aligning at the very last frame.
 for(const row of rows)for(let j=0;j<depth;j++){
  const a=j*span
  let last=0
  for(let l=0;l<=count;l++){
   const i=a+l,lo=max(a,i-2),hi=min(a+count,i+2),d=row.curveX[lo]-row.curveX[hi]
   const target=atan((row.curveZ[lo]-row.curveZ[hi])/max(.1,d))
   const gain=step(2,10,d)*(l?.74:1)
   last+=gain*(target-last)
   row.bear[i]=max(-.332,min(.332,last+.058*sin(row.phases[j]+row.curveX[i]*.01)))
  }
 }
}
export function lanes(){
 const all=[]
 for(let k=0;k<rows;k++){
  const z=752+721*k/(rows-1)+5.3*sin(k*.51)+2.84*cos(k*.245)+.51*rand(k,9,5.)
  let x=2760
  for(;x<3220;x+=1.5){
   let dry=true
   for(let v=-24;v<=24;v+=4)if(height(x,z+v)<=1.19){dry=false;break}
   if(dry)break
  }
  const spacing=[],sizes=[],phases=[],lag=[]
  let distance=1.8+10*rand(k,0,.22)+3.4*(1+sin(k*.82)),prior=0,lapse=0
  const end=max(x+27+24*step(1430,1495,z)+28*step(1140,1200,z)*step(1275,1240,z),abs(z-1124)<64?3014:-Infinity)
  for(let j=0;j<depth;j++){
   const f=rand(k,j,.37),g=rand(k,j,.4)
   // A small shifting group moves close behind its leader. Give a
   // following group a larger interval, both in phase and in resting room.
   const family=rand(k,Math.floor((j+3*rand(k,0,8))/4),21.64)
   // A few large families drive the front. Young groups drift between
   // them. Variation survives in the final arrangement at the tide line.
   const mass=step(0,4,j)
   const sizeOnShoulder=.71+.29*step(0,7,min(k,rows-1-k))
   // Broad-backed adults take the steep shoulder above the northern inlet.
   const ridge=step(68,26,abs(z-988))*step(148,74,abs(end+distance-3230))
   const L=max(23.6*ridge,sizeOnShoulder*(11.23+19.57*f+1.76*sin(k*1.95+j*.587)+1.62*family+3.55*(1-mass)))
   if(j){
    const split=rand(k,j,85.23)>.876
    distance+=(prior+L)*.5+1.07+2.67*g**4+(split?4.62+6.32*family:0)
    lapse+=.22+1.07*rand(k,j,.87)+(split?2.18:0)
   }
   lag.push(lapse)
   spacing.push(distance);sizes.push(L);phases.push(6.283*rand(k,j,.62));prior=L
  }
  const seed=k*.793
  const depart=57+26*sin(seed)+14*sin(seed*1.69)+10*cos(seed*3.11)+14.73*rand(k,0,125.7)
  const speed=7.19+.87*cos(seed)+.76*sin(seed*.31)
  // The lead animals reach the water first. The rear advances in
  // staggered groups instead of stopping before the normal overflight.
  // Add only non-decreasing delay, so followers never close their gap.
  const delay=13.9+3.65*sin(.52*k+.6)+1.56*cos(1.31*k)
  for(let j=0;j<depth;j++)lag[j]+=speed*delay*step(1,18,j)
  const curveX=new Float64Array(depth*span)
  all.push({z,end,spacing,sizes,phases,lag,depart,speed,curveX,curveZ:curveX.slice(),bear:curveX.slice()})
 }
 plan(all)
 return all
}
export function pathAt(row,k,j,x){
 const a=j*span,X=row.curveX,Z=row.curveZ,Q=row.bear
 let l=a,r=a+count
 while(l+1<r){
  const m=l+r>>1
  if(X[m]>x)l=m
  else r=m
 }
 const t=max(0,min(1,(X[l]-x)/max(1e-9,X[l]-X[r])))
 return {z:Z[l]+(Z[r]-Z[l])*t,yaw:-PI*.5-(Q[l]+(Q[r]-Q[l])*t)}
}
// Keep the surveyed routes and their inter-lane spacing. A short first
// charge compresses into a slower approach, followed by the rear ranks.
// The shared clock keeps every neighbour on the same collision sweep.
export function advance(age,call=null){
 let rate=1
 if(call!=null&&age>call+12){
  // Integrate braking during the sling release so no time step reverses.
  const u=min(1,(age-call-12)/6)
  rate=1-u*u*(3-2*u)
  age=call+12+6*(u-u*u*u*(1-.5*u))
 }
 const lead=exp(-age*.26),surge=max(0,age-49),rear=exp(-surge*.1)
 return {time:.22*age+3*(1-lead)+.20*(surge-10*(1-rear)),
         rate:rate*(.22+.78*lead+.20*(1-rear))}
}
export function animal(row,k,j,age,clock=advance(age)){
 const len=row.sizes[j],stop=row.end+row.spacing[j]
 const rest=travel(row,k,j,clock.time),x=stop+rest
 // The derivative of travel shuts down gait and dust when the wave stops.
 const speed=clock.rate*(row.speed-.86013*cos(.503*clock.time+k*.79+j*.368))*(1-exp(-rest*.094))
 return {x,len,stop,speed,slope:step(.02,1.6,speed),...pathAt(row,k,j,x)}
}
