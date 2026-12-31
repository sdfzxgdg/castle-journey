// Two quiet tidal channels and the deep mouth of the inlet. All positions
// used for steering are world metres. Only simple pilotage shapes use local XZ.
import {bay,portFloor} from './west52-ground.mjs.js'
import {height,waterY} from './atlas.mjs.js'
const {abs,min,max,round,floor,sin,cos,hypot,atan2,exp,PI}=Math
const clamp=(x,a,b)=>min(b,max(a,x))
const angle=x=>atan2(sin(x),cos(x))
const ease=(x,y,h)=>x+(y-x)*(1-exp(-h))
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)
export const entrances=[.155,.766]
export const boom={x:-92,z:29,w:83,d:48}
export const posts=[]
for(const side of [-1,1])for(let j=0;j<8;j++){
 const x=-57.33-j*4.34+side*4.13,z=x+84-side*8.97
 if(x< -90&&z<1.6||x> -59||z>27)continue
 posts.push([x,z,j%2])
}
const outer=(x,z)=>hypot((x-boom.x)/boom.w,(z-boom.z)/boom.d)
// Clearance of a 5.87 m hull through all headings, including its oars.
// A summed area table dilates a depth and fixture mask by four cells. This
// also conservatively covers sub-cell movement and lets a stopped skiff
// turn in place near a shoal. Built once only on first manual takeover.
export function soundings(crossing,castle){
 const width=201,rows=123,size=width*rows,step=.9
 const x0=bay.x+boom.x-100*step,z0=bay.z+boom.z-61*step
 const index=(x,z)=>round((x-x0)/step)+width*round((z-z0)/step)
 const point=k=>({x:x0+(k%width)*step,z:z0+floor(k/width)*step})
 const integral=new Int32Array(size),free=new Uint8Array(size)
 const caster=castle&&castle.y<9.6?castle:null
 for(let j=0;j<rows;j++){
  let count=0
  for(let i=0;i<width;i++){
   const k=i+j*width,x=i*step+x0,z=j*step+z0,u=x-bay.x,v=z-bay.z
   let dry=outer(u,v)>1||waterY(x,z)-height(x,z)<.352||portFloor(u,v,1.21)!=null||
    abs(u+49.82)<6.63&&abs(v-12.67)<8.107||caster&&hypot(x-caster.x,z-caster.z)<10.37
   for(let m=0;!dry&&m<posts.length;m++)dry=abs(u-posts[m][0])<.71&&abs(v-posts[m][1])<.71
   if(dry)count++
   integral[k]=(j?integral[k-width]:0)+count
  }
 }
 for(let j=5;j<rows-5;j++)for(let i=5;i<width-5;i++){
  const a=i-5+(j-5)*width,b=i+4+(j+4)*width
  if(integral[b]-integral[b-9]-integral[a+9]+integral[a]===0)free[i+j*width]=1
 }
 const entries=entrances.map(t=>crossing(t,0))
 // Near one jetty the shore rises too quickly to turn. Follow the known
 // mooring curve there. Free control begins in the clear basin itself.
 const flood=q=>{
  const start=index(q.x,q.z)
  if(!free[start])return
  const via=new Int32Array(size),queue=new Uint16Array(size)
  let a=0,b=1;via[start]=start;queue[0]=start
  while(a<b){
   const k=queue[a++]
   for(let h=0;h<4;h++){
    const next=k+(h===0?1:h===1?-1:h===2?width:-width)
    if(free[next]&&!via[next]){via[next]=k;queue[b++]=next}
   }
  }
  return via
 }
 const back=entries.map(flood)
 if(!back[0]||!back[1]||!back[0][index(entries[1].x,entries[1].z)])return
 const clear=(x,z)=>!!back[0][index(x,z)]&&outer(x-bay.x,z-bay.z)<1
 function line(a,b){
  const n=max(1,Math.ceil(gap(a,b)/.279))
  for(let i=0;i<=n;i++)if(!clear(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false
  return true
 }
 function route(pos,side){
  const via=back[side],dest=entries[side],chain=[]
  if(!clear(pos.x,pos.z))return []
  let k=index(pos.x,pos.z)
  while(k!==via[k]){
   chain.push(point(k));k=via[k]
  }
  chain.push(point(k),dest)
  // Simplify only where the full chord has the same clearance.
  const way=[]
  for(let i=0;i<chain.length;){
   let j=chain.length-1
   while(j>i&&!line(pos,chain[j]))j--
   pos=chain[j];way.push(pos);i=j+1
  }
  return way
 }
 return {clear,line,route,entries}
}

export function oars(mark,sign,speed,chart){
 return {x:mark.x,z:mark.z,a:mark.a,sign,chart,speed:min(5.76,speed),omega:0,
  mode:'free',age:0,effort:0,drive:0,turn:0,warning:0,targets:[],duration:0,
  travelled:0,hold:false,started:0,way:0}
}
export function pilot(f,side){
 const h=f.row
 h.targets=h.chart.route(h,side)
 if(!h.targets.length)return false
 h.way=0;h.mode='guide';h.hold=true;h.warning=0;h.omega=0
 h.duration=0;h.started=0
 f.from=1-side;f.to=side;f.skip=false
 return true
}
export function command(f,input){
 const h=f.row
 const axis=x=>Number.isFinite(x)?clamp(x,-1,1):0
 const drive=axis(input.drive),strafe=axis(input.strafe)
 const moving=hypot(drive,strafe)>.115
 if(h?.hold){if(!moving)h.hold=false;return}
 if(h?.mode==='dock')return
 if(moving){
  f.skip=false
  if(!h)f.take=true
  else h.mode='free'
 }
 f.drive=moving?drive:0;f.turn=moving?strafe:0;f.boost=input.boost===true
}
function stroke(f,h,drive,turn,dt){
 // Each blade has its own sense and power. A single oar can pull while
 // the other backs water to turn the hull with zero forward speed.
 h.drive=ease(h.drive,drive,5.9*dt);h.turn=ease(h.turn,turn,6.7*dt)
 h.effort=min(1,hypot(h.drive,h.turn))
 f.phase+=dt*(.36+3.76*h.effort+(f.boost&&h.mode==='free'?.92:0))
}
export function rowTick(f,dt,crossing){
 const h=f.row,coast=1-exp(-dt*4)
 h.age+=dt;h.warning=max(0,h.warning-dt)
 if(h.mode==='free'){
  stroke(f,h,f.drive,f.turn,dt)
  const power=abs(f.drive),spring=.794+.206*cos(f.phase)
  const accel=power*(f.drive>0?f.boost?3.351:2.454:1.956)*spring
  const thrust=Math.sign(f.drive)*accel
  const drag=.213+.062*abs(h.speed)+(f.drive<0?.164:0)
  h.speed+=dt*(thrust-h.speed*drag)
  // A cross stroke has less turning authority at high forward speed.
  h.omega=ease(h.omega,-h.turn*1.407/(1+.117*abs(h.speed)),dt*(power?4.92:3.69))
  h.a=angle(h.a+dt*h.omega)
  const dx=h.speed*dt*sin(h.a),dz=h.speed*dt*cos(h.a)
  if(h.chart.clear(h.x+dx,h.z+dz)){
   h.x+=dx;h.z+=dz;h.travelled+=hypot(dx,dz)
  }else{
   h.warning=.92
   // A glancing impact retains only the tangential component. There is
   // space for the full beam to turn away without a backwards teleport.
   const sx=dx*.55,sz=dz*.55
   const freeX=abs(sx)>1e-7&&h.chart.clear(h.x+sx,h.z)
   const freeZ=abs(sz)>1e-7&&h.chart.clear(h.x,h.z+sz)
   if(freeX||freeZ){
    const alongX=freeX&&(!freeZ||abs(sx)>abs(sz))
    if(alongX)h.x+=sx
    else h.z+=sz
    h.travelled+=abs(alongX?sx:sz)
    h.speed*=.82
   }else h.speed*=-.047
  }
  if(h.travelled>7.2&&h.age>1.8){
   for(const side of [0,1]){
    const berth=crossing(side,0)
    const toward=(berth.x-h.x)*sin(h.a)+(berth.z-h.z)*cos(h.a)
    if(gap(h,berth)<8.04&&toward*h.speed>.524){pilot(f,side);break}
   }
  }
  return false
 }
 if(h.mode==='guide'){
  // The launch stays on the water, slowing to swing through each bend.
  // Heading converges before the next clear straight run is allowed.
  const next=h.targets[h.way],d=gap(next,h),last=h.way===h.targets.length-1
  const goal=d>.032?atan2(next.x-h.x,next.z-h.z):last?next.a+(f.to?0:PI):h.a
  const da=angle(goal-h.a),delta=clamp(da,-1.36*dt,1.36*dt)
  h.a=angle(h.a+delta);h.omega=delta/dt
  const thrust=max(0,1-abs(da)*2.499)*min(4.339,.63+d*1.56)
  h.speed=ease(h.speed,thrust,4.5*dt)
  const moved=abs(da)<.382&&d>.032?min(d,dt*max(.114,h.speed)):0
  if(moved>0){h.x+=(next.x-h.x)*moved/d;h.z+=(next.z-h.z)*moved/d}
  if(d<=.032){
   if(!last)h.way++
   else if(abs(da)<.043){
    h.mode='dock';h.started=entrances[f.to];h.duration=0
   }
  }
  stroke(f,h,d>.032?min(1,thrust/3.2):0,-delta/dt*.64,dt);return false
 }
 // Tangential, low-speed final approach keeps the broadside at the planks.
 const total=f.to?5.51:4.44
 h.duration=min(total,h.duration+dt)
 const t=h.duration/total,q=t*t*(3-2*t)
 f.u=h.started+(f.to-h.started)*q
 const p=crossing(f.u,0)
 h.speed=gap(h,p)/dt;h.a=angle(p.a+(f.to?0:PI))
 h.omega*=1-coast;h.x=p.x;h.z=p.z
 stroke(f,h,min(1,h.speed*.32),0,dt)
 return t>=1
}
