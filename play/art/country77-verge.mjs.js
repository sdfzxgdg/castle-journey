// A footpath, its two disturbed verges and the patches beyond it. Every root
// has a world coordinate. The camera changes residency, never distribution.
import * as T from '../vendor/three.module.min.js'
import {feedingPatch} from './forage96.mjs.js'
import {batch,random,tau} from '../sculpt.mjs.js'
import {flurry77,drifts77} from './country77-scree.mjs.js'
import {gardenRows77} from './country77-garden.mjs.js'
import {height,waterY} from '../atlas.mjs.js'
import {bankAt,trackAt,rightOfWay,trackWidth,reserves} from './country77-routes.mjs.js'
import {specimen77} from './meadow77-plants.mjs.js'
import {bladeMat77,fescue77,clumps77} from './country77-fescue.mjs.js'
import {brush77,shelf77,shrubLeaf77,margin77} from './country77-ridges.mjs.js'
import {leaf77} from './meadow77.mjs.js'

const {max,min,abs,cos,sin,sqrt,floor}=Math
const cuts=[['sward',6100],['grass',4000],['oat',1700],['reed',1300],['rush',820],['spike',740],['daisy',740],['bramble',740],['rock',1520],['chip',2750],['carpet',3600],['sprout',4272],['talus',1330],['copse',1160],['cornice',2288]]
const reach=[25,49,82]
const block=[16,16,24]
const fit=x=>max(0,min(1,x))
const wet=[0xcde3be,0xbad192,0xb8d887,0xb6c798], gold=[0xffed8f,0xffecb4,0xffdf96,0xeffab1], fern=[0xe6f8bc,0xffebc1,0xe6f59d,0xeef9c2]
const cobble=[0xa99177,0x7d8067,0x897966,0xb1a48d],chalk=[0xf1ca9a,0x97704a,0xc2966f,0xd8b178],shale=[0x979da3,0x818380,0x7f857f,0x727172]
// Dense tuft with a full, finely broken profile even looking along the wind.
// A second form has branching stems with opposing pairs of folded leaves.
function newPlant(briar){
 const b=batch(),r=random(briar?550:119)
 for(let k=0;k<(briar?4:11);k++){
  const a=k*2.39996+r()*.48,c=cos(a),s=sin(a),q=sqrt((k+.13)/(briar?4:11))
  const x=c*.29*q,z=s*.29*q,h=.68+.48*r()-.401*q*q
  const lean=(.18+.61*q)*(.56+.49*r()),dx=c*lean+(briar?.081:.109+.17*q),dz=s*lean
  const w=.016+.026*r()
  if(!briar){
   const j=b.pt(x-s*w,-.147,z+c*w,0x728540,.46)
   b.pt(x+s*w*.61,-.147,z-c*w*.61,0x6f752d,.52)
   b.pt(x+dx*.23-s*w*.55,h*.572,z+dz*.23+c*w*.55,0x9caa4f,.81)
   b.pt(x+dx*.29+s*w*.64,h*.58,z+dz*.29-c*w*.64,0xb9b75e,.89)
   b.pt(x+dx,h-.164*q,z+dz,k%4?0xd6c777:0xeee3a5)
   b.idx.push(j,j+1,j+2,j+1,j+3,j+2,j+2,j+3,j+4)
  }else{
   // Stagger the paired leaf nodes along an arched, tapering cane.
   // Each lamina is folded over its own pale midrib at the petiole.
   const root=[x*.32,-.084,z*.32],bud=[x+dx*.45,h*.91,z+dz*.46]
   const bend=[x*.511+dx*.105,h*.395,z*.612+dz*.137]
   const ink=k%2?0x6a7938:0x716338
   b.beam(root,bend,.0117,ink,3,.009,false)
   b.beam(bend,bud,.009,0x7b9144,3,.0036,false)
   for(let l=0;l<8;l++){
    const t=.157+.119*l,p=a+l*2.39,v=cos(p),u=sin(p)
    const size=(.328-.175*t)*(.91+.197*cos(a+3*l))
    const r=t<.5?root:bend,q=t<.5?bend:bud,f=t*2%1
    const X=r[0]*(1-f)+q[0]*f,Y=r[1]*(1-f)+q[1]*f,Z=r[2]*(1-f)+q[2]*f
    const V=.68*size,H=.931*size*t**1.42
    const m=b.pt(X,Y,Z,0x59762b,.736)
    b.pt(X+size*(v*.47-u*.268),Y+.32*V+H*.47,Z+size*(u*.47+v*.268),0x718d37)
    b.pt(X+size*(v*.575+u*.241),Y+.51*V+H*.58,Z+size*(u*.575-v*.241),0x9bb54b)
    b.pt(X+size*v*.58,Y+.481*V+H*.51,Z+size*u*.58,0xb5bc72,.92)
    b.pt(X+size*v,Y+.57*V+H-.113*(1-t),Z+size*u,l>4?0xcfd485:0x96ac56)
    b.idx.push(m,m+1,m+3,m+3,m+1,m+4,m,m+3,m+2,m+3,m+4,m+2)
   }
  }
 }
 const g=b.geometry(),n=g.getAttribute('normal'),v=new T.Vector3()
 for(let i=0;i<n.count;i++){
  v.fromBufferAttribute(n,i)
  if(v.y<0)v.negate()
  v.y=.64+.67*v.y
  v.normalize();n.setXYZ(i,v.x,v.y,v.z)
 }
 return g
}
function delta(x,z){
 const p=.743*x-.669*z,q=.669*x+.743*z
 return .47*sin(.14*p+.27*q+sin(.088*q)*1.56)+.31*sin(.338*x+.191*z)+.24*sin(.91*x-.82*z)
}
const dryZ=(x,z)=>fit((x-3470)/530)*fit((2020-z)/505)*fit((8950-x)/1000)
const hillY=y=>fit((y-262)/104)
// Three bands have separate seeds. Turning down detail preserves the
// silhouettes, and returning by the opposite track restores every tuft.
export function growth77(i,j,band,tended,woodlots,wards){
 const w=block[band],X=(i+.5)*w,Z=(j+.5)*w
 const A=[],half=w*.5
 if(X<0||Z<0||X>11200||Z>7800)return A
 // A reserve containing the farthest corner also contains all five
 // bank samples. Keep the garden path and the old test for mixed edges.
 for(const town of reserves){
  const dx=abs(X-town.x)+half
  if(dx>=town.r)continue
  const dz=abs(Z-town.z)+half
  if(dx*dx+dz*dz<town.r*town.r)return gardenRows77(i,j,band,wards)
 }
 const p=rightOfWay(X,Z)
 if(bankAt(p,X,Z)===0&&bankAt(p,X-half,Z-half)+bankAt(p,X+half,Z-half)+bankAt(p,X-half,Z+half)+bankAt(p,X+half,Z+half)===0)
  return gardenRows77(i,j,band,wards)
 const seed=Math.imul(i+211,73856093)^Math.imul(j+542,19349663)^Math.imul(band+14,83492791)
 const rand=random(seed>>>0),near=!band,far=band===2
 const count=near?941:far?76:267
 let group,variant,span,xx,zz,hue,light,factor,seedling
 for(let k=0;k<count;k++){
  // Seed heads and flowers share a root stock and appear in distinct
  // colonies. Leave areas between them so the ground remains readable.
  if(k%7===0){
   xx=X+w*(rand()-.5);zz=Z+w*(rand()-.5);span=.54+rand()*2.64
   group=rand();variant=rand();hue=floor(4*rand());light=.87+.29*rand()
   factor=.565+.79*rand();seedling=.67+.51*rand()
  }
  const r=span*sqrt(rand()),a=tau*rand(),x=xx+r*cos(a),z=zz+r*sin(a)
  const bank=bankAt(p,x,z)
  if(bank<=0||bank<1&&rand()>bank)continue
  const y=height(x,z)
  if(y<.34||!Number.isFinite(y))continue
  const distance=trackAt(p,x,z),edge=distance-trackWidth(x,z)
  const wave=delta(x,z),m=fit(.47+.69*wave+.14*sin(.051*x+.042*z)),above=y-waterY(x,z)
  if(above<.24)continue
  const dry=dryZ(x,z),ridge=hillY(y)
  const crack=max(abs(y-height(x+1,z)),abs(y-height(x,z+1)))
  if(crack>.78)continue
  const sand=above<3||dry>.68, ice=y>367&&z<3800
  const rocky=ice||sand||crack>.303
  const verge=fit(1-abs(edge-.46)*.421)
  // Small sweeps of bent grasses follow the plane of each sloping ledge.
  // Patchiness follows drainage. Omit plants across sharp local folds.
  if(crack>.172&&crack<.665&&!ice&&!sand&&edge>.34&&distance>1.9&&
     variant>.36&&group<.732&&m>.116&&ridge<.772&&!tended(x,z)){
   const l=min((edge-.1)*.726,(near?.426:far?.857:.627)*(.722+.561*seedling))
   const h=(.164+.241*m+.116*verge)*(.842+.231*factor)*(1.-.718*ridge)
   const gx=height(x+.5,z)-height(x-.5,z),gz=height(x,z+.5)-height(x,z-.5)
   const L=.71*l
   if(max(abs(height(x+L,z+L)-y-(gx+gz)*L),abs(height(x-L,z-L)-y+(gx+gz)*L),
          abs(height(x+L,z-L)-y-(gx-gz)*L),abs(height(x-L,z+L)-y+(gx-gz)*L))<h*.183){
    const tone=[0xc4bf95,0xa6b994,0xcccc9a,0xc9c091][hue],az=3.991*k+span
    A.push([near?11:10,x,y,z,l,h,l*.766,az,tone,light,(near?11:far?44:23)*(1.27-.39*variant),gx,gz])
    if(near&&m>.524&&variant>.611&&k%5===1)
     A.push([group>.306?6:5,x,y,z,h*.763,h*1.36,h*.68,az,0xffecd2,.78+.44*m,12.3+3.1*hue])
   }
  }
  const rare=far?.024:near?.058:.027
  const stones=group<rare+max(ridge,dry,.78*fit(crack*2.9))*.529||edge<-.244&&near&&rand()<.36||ice
  if(!stones){
   if(edge<.022+.24*wave||distance<1.65||ice||sand&&above<1.73)continue
   const full=fit(.132+.921*m+.373*verge)
   if(rand()>full*(1-.75*ridge)*(1-.892*dry)*(1-fit((crack-.18)*2.17)))continue
  }else if(rand()>(near?.64:.38)*(1.+.69*verge)*(ice?.16:sand?.83:1))continue
  if(tended(x,z))continue
  const yaw=tau*rand(),shrug=.67+.58*rand(),lift=light*(.93+.18*rand())
  let kind,c,h,l,d
  if(stones){
   kind=near||edge<.25?9:8
   if(far&&kind===9)continue
   const b=(rocky?(sand?chalk:shale):cobble)
   c=b[(hue+(rand()>.56?1:0))%4]
   l=kind===9?.026+.068*rand()**2:.095+.238*rand()**2
   h=min(l*(.216+.342*rand()),kind===9?.02:.112)
   d=l*(.35+.465*rand())
  }else{
   const water=above<5.76&&dry<.35
   const damp=water||z<4700&&x>5270&&!sand||ridge>.62
   const autumn=sand||dry>.26||z>5640
   const bract=variant>.86&&!sand&&edge>1.18
   const flowering=group>.79&&near&&edge>.43&&m>.39&&!sand
   kind=far?(bract&&m>.55?7:water?3:0):near?(flowering?(variant>.517?5:6):variant>.79?(water?4:2):damp&&group<.26?3:1):(bract?7:group<.26?(water?4:2):0)
   c=(damp?wet:autumn?gold:fern)[hue]
   if(kind===6||kind===5)c=hue===1?0xffe0c3:0xfff7ef
   const stature=(.268+.409*m)*shrug*factor*(1-.41*ridge-.25*dry)
   h=min(kind===7?.815:.795,stature*(kind===1?.69:kind===7?1.13:kind===2||kind===4?1.31:1))
   if(edge<.31)h*=fit(.46+edge*1.52)
   h=max(.115,h)
   l=h*(.82+.437*seedling)*(far?1.525:kind===1?1.41:kind===7?1.3:1)
   d=l*(.721+.418*rand())
  }
  const radius=near?7.3+rand()**2*11.1:far?42+rand()*26.9:18+rand()**1.6*19.4
  if(!stones&&!sand&&crack<.326&&edge>.24&&((!near&&kind===0)||near&&k%3===0)){
   const h0=(.127+.295*m+.123*verge)*seedling*(1-.78*ridge)*(1-.78*dry)*(1.-.56*crack)
   const w0=min(edge*.71,(far?1.214:near?.538:.763)*(.829+.362*m))*fit(1.35-crack*2.46)
   const tint=z>5615?(variant<.5?0xf6d093:0xdec09b):above<8||z<4830&&x>5089?(variant<.5?0xa8c1a5:0xc3cf93):variant<.5?0xb1bd97:0xccd49a
   if(w0>.157&&h0>.089)A.push([far?10:11,x,y,z,w0,h0*1.238,w0*.819,yaw+.783,tint,lift,far?radius:min(29.,radius),height(x+1,z)-y,height(x,z+1)-y])
  }
  // Follow drainage and shelter. Shorten the outer rim of a stand,
  // leaving the seed-bearing stems just above the surrounding leaves.
  if(!stones&&kind<7){
   const sheltered=fit(.43+.83*wave-.61*crack+.24*verge)
   h*=.79+.21*sheltered
   if(kind===2||kind===4)h*=1.06
   l*=.91+.09*sheltered
  }
  A.push([kind,x,y,z,l,h,d,yaw,c,lift,radius])
 }
 if(far){
  margin77(i,j,p,tended,woodlots,A)
  drifts77(X,Z,p,A,i*1024+j,tended)
 }
 return A
}

const center=new T.Vector3(),aim=new T.Matrix4(),hue=new T.Color()
function drawer(scene,kind,cap,material){
 const g=kind==='cornice'?flurry77():kind==='talus'?shelf77():kind==='copse'?brush77():kind==='sprout'?clumps77():kind==='carpet'?fescue77():kind==='sward'||kind==='bramble'?newPlant(kind==='bramble'):specimen77(kind)
 const r=new T.InstancedBufferAttribute(new Float32Array(cap),1).setUsage(T.DynamicDrawUsage)
 g.setAttribute('reach77',r)
 const obj=new T.InstancedMesh(g,material,cap)
 obj.name='山徑・'+kind;obj.receiveShadow=true
 obj.instanceMatrix.setUsage(T.DynamicDrawUsage)
 obj.setColorAt(0,hue);obj.instanceColor.setUsage(T.DynamicDrawUsage)
 obj.count=0;obj.visible=false;obj.frustumCulled=false;scene.add(obj)
 // Keep surviving roots at their old offsets. A turn changes the order of
 // the cells, not their stems. Still admit the nearest cells first at cap.
 const live=[],incoming=[],kept=new Uint8Array(cap)
 let used=0,scale=1
 function begin(factor){
  if(scale!==factor){live.length=0;scale=factor}
  used=0
 }
 function add(row){
  if(used>=cap)return
  used++
  const slot=row.slot
  if(slot!==undefined&&live[slot]===row)kept[slot]=1
  else incoming.push(row)
 }
 function write(i,row){
  live[i]=row;row.slot=i
  const [,x,y,z,l,h,d,a,c,t]=row
  aim.makeRotationY(a).scale(center.set(l,h,d)).setPosition(x,y,z)
  if(row[0]>=10){
   const u=aim.elements,gx=row[11],gz=row[12]
   u[1]=u[0]*gx+u[2]*gz;u[9]=u[8]*gx+u[10]*gz
  }
  obj.setMatrixAt(i,aim);obj.setColorAt(i,hue.setHex(c).multiplyScalar(t))
  r.array[i]=row[10]*scale
 }
 function submit(){
  let tail=live.length,lo=cap,hi=-1
  for(let i=0;i<used;i++){
   if(kept[i])continue
   // Fill holes with new roots first, then move only surviving tail rows.
   if(incoming.length)write(i,incoming.pop())
   else{
    do{tail--}while(!kept[tail])
    write(i,live[tail])
   }
   lo=min(lo,i);hi=i
  }
  kept.fill(0,0,max(used,live.length))
  live.length=obj.count=used;obj.visible=used>0
  if(hi>=lo)for(const a of [obj.instanceColor,obj.instanceMatrix,r]){
   // A hidden frame may still have an outstanding upload.
   const pending=a.updateRanges[0],step=a.itemSize
   const start=pending?min(pending.start,lo*step):lo*step
   const end=max(pending?pending.start+pending.count:0,(hi+1)*step)
   a.clearUpdateRanges();a.addUpdateRange(start,end-start);a.needsUpdate=true
  }
 }
 return {begin,add,submit,obj}
}

export function verge77(scene,tended,clock77,woodlots,wards){
 const uniforms={forage96:feedingPatch(scene),clock77,gust77:{value:.65},cut77:{value:0}}
 const stems=leaf77(1,uniforms),fescue=bladeMat77(uniforms),pebbles=leaf77(0,uniforms)
 const bins=cuts.map(([kind,n],i)=>drawer(scene,kind,n,kind==='oat'?leaf77('oat',uniforms):i===13?shrubLeaf77(stems):i===10?fescue:i<8||i===11?stems:pebbles))
 const cache=new Map(),last=new T.Vector3(-1e5,-1e5,-1e5),uploaded=last.clone()
 let todo=[],q=null,rev=0,ordered=null
 function arrange(at,quality){
  const {x,y,z}=at,seed=[],keep=new Set()
  for(let band=0;band<3;band++){
   const w=block[band],lift=y-height(x,z),range=(quality?1:.733)*reach[band]+w*.725
   if(lift>range*1.86||lift<-range)continue
   for(let i=floor((x-range)/w);i<=floor((x+range)/w);i++){
    for(let j=floor((z-range)/w);j<=floor((z+range)/w);j++){
     const u=(i+.5)*w,v=(j+.5)*w,d=(x-u)**2+(z-v)**2
     if(d>range*range||(y-height(u,v))**2+d>range*range*1.59)continue
     const key=i*1024+j+band*1048576
     keep.add(key)
     const priority=d/(w*w)+.58*band
     if(!cache.has(key))seed.push({i,j,band,key,d:priority})
     else cache.get(key).d=priority
    }
   }
  }
  for(const [id] of cache)if(!keep.has(id))cache.delete(id)
  ordered=null
  todo=seed.sort((a,b)=>b.d-a.d)
  last.copy(at);q=quality
 }
 // Only refresh the instance buffers after travel or a new group. Distance
 // fade is continuous in the shader. No remeshing while composing a shot.
 return (at,quality,submerged,wind85=.65)=>{
  uniforms.gust77.value=wind85
  if(submerged||at.y>960||at.y<-.3||at.y-height(at.x,at.z)>148){
   if(q!==null){
    for(const b of bins){b.begin(0);b.submit()}
    q=null;todo=[];cache.clear();ordered=null;uploaded.set(-1e4,-1e4,-1e4)
   }
   return
  }
  if(last.distanceToSquared(at)>4.9**2||q!==quality){q=null;arrange(at,quality);rev=1}
  let limit=1580
  while(todo.length&&limit>0){
   const {i,j,band,key,d}=todo.pop()
   const rows=growth77(i,j,band,tended,woodlots,wards)
   cache.set(key,{key,rows,d})
   ordered=null
   limit-=band===0?941:band===1?267:134
   if(rows.length)rev++
  }
  if(!rev&&uploaded.distanceToSquared(at)<1.43**2)return
  if(todo.length&&rev<4&&uploaded.distanceToSquared(at)<1.43**2)return
  const factor=quality?1:.711
  for(const b of bins)b.begin(factor)
  // Only arrange and new cells change priorities. Recheck distance on every upload.
  ordered??=Array.from(cache.values()).sort((a,b)=>a.d-b.d||a.key-b.key)
  for(const {rows} of ordered)for(let i=0;i<rows.length;i++){
   const a=rows[i],r=a[10]*factor
   if((at.x-a[1])**2+(at.y-a[2])**2+(at.z-a[3])**2<(r+1.48)**2)bins[a[0]].add(a)
  }
  for(const b of bins)b.submit()
  rev=0;uploaded.copy(at)
 }
}
