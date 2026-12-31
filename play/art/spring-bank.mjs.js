// Quiet shelf on the inside of the bend. All dimensions in metres. Fern
// roots, handholds and the watch stones follow the same triangulated bed.
import * as T from '../vendor/three.module.min.js'
import {height,waterY,block} from '../atlas.mjs.js'
import {woodGap} from '../landings.mjs.js'
import {random,batch,tau,shade} from '../sculpt.mjs.js'
import {hoofLane} from '../inhabitants/inlet-steps.mjs.js'
import {hosts77} from './hosts77.mjs.js'
import {limb} from './sylvan.mjs.js'
import {finishSurface} from './weathering.mjs.js'
import {scatter,sprays,leaves} from './canopy.mjs.js'
const {sin,cos,abs,PI,hypot,min,max}=Math
const surface=176
// Three low shoulders of a single root. The resident uses the actual
// apex of each watch stone, including the stone below the left buttress.
export const watchSpots=[
 [5959.37,2585.65,.676,.878,.89],
 [5958.01,2584.31,.602,.569,.633],
 [5960.43,2584.03,.534,.26,.489],
 [5966.9,2581.93,.634,0,0],
 [5969.58,2579.88,.588,0,0]
]
const dry=(x,z)=>max(surface,height(x,z))
export const perch=(x,z,d)=>d?dry(x,z)+d:height(x,z)
function pondPlants(parent,avoid){
 const garden=batch(),r=random(224588),bass=0x657f30
 const points=[]
 function saucer(x,z,w,angle,blossom){
  if(height(x,z)>surface-.26||waterY(x,z)!==surface)return
  if(hoofLane(x,z,w+1.81)||points.some(([u,v,h])=>hypot(x-u,z-v)<.97*(w+h)))return
  for(let i=0;i<10;i++)if(height(x+w*sin(.6283*i),z+w*cos(.6283*i))>surface-.08)return
  points.push([x,z,w])
  const c=r()>.43?0x819337:r()>.43?0x98a63c:0x657d30
  let prev
  const n=40,notch=.13+r()*.33,top=surface+.011
  const rim=(a,t)=>w*t*(1+.064*cos(3*a+angle)+.022*sin(9*a)+.026*sin(16*a-2))
  for(const t of [.009,.179,.591,.919,1]){
   const row=[]
   for(let i=0;i<=n;i++){
    const a=angle+(tau-notch)*i/n,h=rim(a,t)
    const j=(i%4===0?.006:0)+.011*sin(3*a+angle)*t+.023*t**5+.021*(1-t)**4
    const k=.68+.315*t+.116*sin(4*a+angle)+.129*(i%4===0)+.096*cos(a*6)
    row.push(garden.pt(x+h*sin(a),top+w*j,z+h*cos(a),c,k))
   }
   if(prev)garden.band(prev,row,false)
   prev=row
  }
  for(let j=1;j<10;j++){
   const a=angle+(tau-notch)*j/10
   const line=t=>[x+w*t*sin(a),top+w*(.013+.011*t*sin(3*a+angle)),z+w*t*cos(a)]
   garden.beam(line(.126),line(.841),.006*w,0xbbbd54,3,.002*w)
  }
  const floor=height(x,z)
  if(floor<175.84)garden.beam([x+.08,floor-.04,z-.056],[x,surface+.012,z],.019,0x607945,4,.012)
  if(!blossom)return
  const h=surface+.04,bud=.114+.105*w
  const x0=x+sin(angle-.082)*w*.264,z0=z+cos(angle-.082)*w*.264
  garden.ell(x0,h,z0,.096*w,.043,.096*w,bass,11,5)
  for(let i=0;i<30;i++){
   const a=2.39996*i+.374*angle,l=bud*(1.29-.807*i/30)*(.854+r()*.246),s=sin(a),c=cos(a)
   const length=.23+.63*i/30
   let prev
   for(const t of [0,.28,.56,.87,1]){
    const row=[],th=.016+t*l*(1.072-.429*length),side=.234*l*(.03+sin(PI*(t**1.31))**.77)
    for(const j of [-1,0,1]){
     const H=h+bud*(.34*t+length*t**1.82)+.32*side*abs(j)
     row.push(garden.pt(x0+th*s+side*j*c,H,z0+th*c-side*j*s,i>22?0xffcd6a:i%3?0xfffbdf:0xffe2be,.617+.671*t-.121*abs(j)))
    }
    if(prev)garden.band(prev,row,false)
    prev=row
   }
  }
  for(let i=0;i<16;i++){
   const a=i*2.39,k=.044*r()
   garden.beam([x0,h,z0],[x0+k*sin(a),h+.094+.047*r(),z0+k*cos(a)],.006,0xffc02b,4,.011)
  }
 }
 // Slack water on the right. Keep a wide open lane between the roots
 // and the plants. A dark caustic projection ties each blade to the bed.
 for(const [x,z,w,f] of [
   [5963.31,2579.31,.504,1],[5962.48,2579.64,.369,0],[5963.94,2578.61,.329,0],
   [5962.34,2578.57,.48,0],[5961.48,2579.22,.278,0],[5961.62,2578.31,.237,0],
   [5961.9,2580.22,.309,0],[5964.71,2577.39,.589,1],[5964.99,2576.21,.428,0],
   [5965.92,2576.93,.487,0],[5964,2577.95,.311,0],[5965.43,2577.96,.253,0],
   [5962.5,2574.48,.589,1],[5963.31,2573.51,.549,0],[5961.76,2573.64,.292,0],
   [5956.04,2581.34,.38,0],[5955.43,2581.57,.284,1],[5956.51,2581.9,.313,0]
  ])saucer(x,z,w,tau*r(),f)
 for(let k=0;k<9;k++)for(let j=0;j<5;j++){
  const x=5939+3*k+(r()-.55)*4,z=2567+4*sin(k)+5*r()
  if(avoid.some(a=>hypot(a[0]-x,a[2]-z)<1.32))continue
  saucer(x,z,.207+.243*r(),tau*r(),j===0&&k%3===0)
 }
 const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.432})
 mat.customProgramCacheKey=()=> 'lake-blades-52'
 mat.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float petal=smoothstep(.338,.672,diffuseColor.r);
   totalEmissiveRadiance+=diffuseColor.rgb*mix(vec3(.104,.135,.089),vec3(.618,.576,.49),petal);
  `)
 }
 const part=garden.attach(parent,mat,'林心湖・白睡蓮',true)
 part.layers.enable(7)
 part.userData.pads=points
 return part
}
function fern(b,x,y,z,w,angle,n,r){
 const tones=[0x456629,0x65963b,0x6b8b2f,0x8aa23c,0x518141]
 for(let i=0;i<n;i++){
  const a=angle+i*2.3999632,S=sin(a),C=cos(a),k=w*(.66+.36*r()),tint=tones[i%tones.length]
  const upr=.49+.48*r(),shift=.087*k*(r()-.5)
  const point=(t,j,h=0)=>{
   const L=k*t*(1-.26*upr),side=shift*t*t+j
   return [x+L*S+C*side,y+k*(upr*t*(1.77-1.28*t)-.23*t**3)+h,z+L*C-S*side]
  }
  // Narrow, independently folded pinnae grow in pairs on an arched stem.
  for(let j=0;j<11;j++){
   const t=.13+.077*j
   if(j%2===0)b.beam(point(max(t-.154,0),0),point(t,0),.0052*k,0x9caa54,3,.0031*k,false)
   const span=k*(.179-.073*t)*sin(PI*t)**.72
   for(let s of [-1,1]){
    const tip=point(t+.118,span*s,span*(.016+.204*r()))
    const root=point(t+.009,0),mid=point(t+.063,span*s*.54,.125*span)
    const A=point(t+.025,span*s*.217,.143*span),B=point(t+.099,span*s*.354,.064*span)
    b.quad(root,A,tip,mid,tint,.931+.33*t)
    b.quad(root,mid,tip,B,tint,.722+.284*t)
   }
  }
 }
}
export function springBank(parent,soil,avoid){
 const root=new T.Group(),wood=batch(),stones=batch(),plants=batch(),tips=[]
 parent.add(root);root.name='林心湖・淺灘與樹座'
 const r=random(511025),floor=height
 const pads=pondPlants(root,avoid)
 // Root bridge: a thick main lateral, lower branches embedded in the bank,
 // ends descending below the waterline. It never crosses the walked path.
 const roots=[
  [[5956.7,180.13,2590.3],[5957.68,178.23,2587.87],[5959.17,176.992,2586.01],[5959.92,176.24,2583.71],[5960.42,175.64,2582.35]],
  [[5956.11,178.86,2588.35],[5957.43,177.28,2586.37],[5957.74,176.63,2585.46],[5958.5,176.08,2584.36],[5958.37,175.36,2583.29]],
  [[5957.99,177.36,2586.95],[5959.33,176.54,2585.72],[5960.49,176.18,2584.36],[5961.28,175.91,2583.5],[5961.57,175.05,2581.81]]
 ]
 for(const [j,path] of roots.entries()){
  const R=[.849,.583,.367][j]
  limb(wood,path,t=>R*(1.-.937*t**.661),28,23,13*j+.14,0x53493b)
  const line=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)))
  for(let i=0;i<10;i++){
   const t=i/11,q=line.getPoint(t),w=R*(1.-.937*t**.661)
   if(q.y+w>dry(q.x,q.z)+.27)block(q.x,q.z,w*.92,q.y-w-.12,q.y+w)
   if(i%2===0)soil.paint(q.x,q.z,w*1.8,w*2.08,.72)
  }
  for(let k=0;k<9;k++){
   const t=.276+.059*k,q=line.getPoint(t),w=R*(1.-.937*t**.661)
   const side=k%2?1:-1,X=q.x+side*(.41+r()*.48),Z=q.z-.62-.48*r()
   const high=height(X,Z)
   limb(wood,[q.toArray(),[q.x+.311*side,q.y-.057,q.z-.3],[X,high-.107,Z]],u=>w*(.29-.274*u),9,7,2.6*k,0x554832)
   if(k%3===0&&q.y+w>176.02)fern(plants,q.x-w*.288*side,q.y+w*.74,q.z,.438+.383*r(),tau*r(),6,r)
  }
 }
 function stone(x,z,w,d,h,shelf=false){
  const y=dry(x,z),a=tau*r(),n=shelf?19:10
  let prev
  for(const [e,f] of [[-.467,.763],[-.018,1],[.347,.95],[.898,.668],[1,.271],[1,.002]]){
   const row=[]
   for(let j=0;j<n;j++){
    const theta=j*tau/n,m=f*(.96+.099*sin(4*theta+a)+.087*sin(2*theta+z))
    const X=w*m*cos(theta),Z=d*m*sin(theta)
    row.push(stones.pt(x+X,y+h*e+(e<.96?h*(.16*sin(2.836*theta+a)+.162*X):0),z+Z,e<.61?0x665e50:e>.93?0x71893d:0x4e602b,.714+.216*e+.331*r()))
   }
   if(prev)stones.band(prev,row)
   prev=row
  }
  const apex=stones.pt(x,y+h,z,0x738840)
  for(let j=0;j<n;j++)stones.idx.push(prev[j],apex,prev[(j+1)%n])
  if(h>.368||shelf)block(x,z,min(w,d)*.88,y-.37,y+h)
  soil.paint(x,z,w*1.41,d*1.47,.643)
 }
 for(const [x,z,,h,w] of watchSpots)if(h)stone(x,z,w,w*.759,h,true)
 for(let i=0;i<46;i++){
  const x=5955.44+6.251*r(),z=2582.86+4.991*r(),y=floor(x,z)
  if(y<175.86||y>176.37||watchSpots.some(([a,b])=>hypot(x-a,z-b)<.541))continue
  const k=.11+.36*r()
  if(i%3===0)stone(x,z,k,k*.73,k*.57)
  else if(i%3===1&&y>176.01)fern(plants,x,y-.022,z,.38+.39*r(),tau*r(),6,r)
 }
 // Varied angular stones on the actual lake bottom. Do not put opaque
 // ground on the surface or add collision to a painted water disk.
 for(let i=0;i<746;i++){
  const x=5958.08+9.66*r(),z=2576.86+8.17*r(),y=floor(x,z)
  if(y<174.519||y>176.692||woodGap(x,z)<1.407)continue
  const k=.043+.164*r()**1.72,u=i%6
  const c=[0x96835e,0x655440,0xa89868,0x9b957d,0xb5a482,0x786547][u]
  stones.ell(x,y-.177*k,z,k*(1+.16*cos(x)),(.34+.282*r())*k,k*(.655+.244*r()),c,7,3,z,.16)
  if(i%17===0&&y>176.084&&y<176.49)tips.push([x,y-.037,z,.376,.29,.357,0x8faa41,r()*tau])
 }
 const bank=wood.attach(root,finishSurface(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'bark'),'古木・水際深根',true)
 const rock=stones.attach(root,finishSurface(new T.MeshStandardMaterial({vertexColors:true,roughness:.704,side:T.DoubleSide}),'rock'),'水下砂礫・苔台',true)
 const moss=plants.attach(root,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'鳳尾蕨・樹座',true)
 const underside=hosts77(bank)
 for(const o of [bank,rock,moss])o.layers.enable(7)
 if(tips.length)scatter(root,sprays('Ivy',1),tips,leaves(),'半島蘚')
 return (p,q)=>{
  const l=hypot(p.x-5963,p.z-2585,p.y-176)
  if(underside)underside.visible=l<(q?61:44)
  root.visible=l<(q?193:131)
  if(root.visible){moss.visible=l<(q?69:44);pads.visible=l<(q?119:81)}
 }
}

