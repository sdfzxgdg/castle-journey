// The contact rig remains authoritative. The companions use the same outer
// surface as the traveller with their own skin, lengths and fitted widths.
import * as T from '../vendor/three.module.min.js'
import {palm77} from './palm77.mjs.js'
export const skinHands77=(()=>{
 const {hypot,min,max}=Math
 const ease=x=>(x=min(1,max(0,x)),x*x*(3-2*x))
 const inv=new T.Quaternion()
 function create(arm,a){
  const layer=palm77.create(T,arm.hand.material,'Hand')
  const {mesh}=layer
  layer.seed=a.i===9&&arm.s>0
  mesh.visible=false;mesh.castShadow=arm.hand.castShadow
  mesh.receiveShadow=arm.hand.receiveShadow
  mesh.userData.ends77=layer.fields.map(f=>f.peak)
  mesh.userData.companion77=true
  arm.palm.add(mesh)
  layer.digits=[...arm.fingers,arm.thumb].map((o,i)=>{
   const [base,count]=o.userData.span,step=count/16
   return {base,step,other:step/2,path:layer.paths[i],peak:layer.fields[i].peak}
  })
  if(arm.openHand77)fill(layer,arm,0,null,arm.openHand77)
  return layer
 }
 function fill(layer,arm,held,encounter,bind=null,carrying=false){
  const {palm,thumb}=arm,s=bind?arm.s:(arm.hand.userData.radial77??arm.s)
  const front=bind||thumb.position.z>=0?1:-1
  const p=bind||arm.hand.geometry.attributes.position.array
  const dir=layer.arm.copy(palm.position).normalize().negate().applyQuaternion(inv.copy(palm.quaternion).invert())
  // The posing guides use two different frames. The finished hand is
  // always the same side. A wrist turns its palm and its radial axis
  // together, with no second reflection when picking up a handle.
  dir.x*=-arm.s*front;dir.z*=front
  if(bind)dir.set(0,1,0)
  // The original dressing rig supplies sixteen circumferences per finger.
  // Measure the actual pose instead of deriving a second curl or thumb arc.
  for(const {base,step,other,path} of layer.digits){
   for(let i=0;i<13;i++){
    const a=3*(base+(i+3)*step),b=a+3*other,r=path[i]
    r.set((p[a]+p[b])*500*s,(p[a+1]+p[b+1])*500,(p[a+2]+p[b+2])*500*front)
    const c=a+3*(step>>2)
    r.w=535*hypot(p[a]-p[b],p[a+1]-p[b+1],p[a+2]-p[b+2])
    r.d=1.07*hypot(p[c]*1000*s-r.x,p[c+1]*1000-r.y,p[c+2]*1000*front-r.z)
   }
  }
  if(held===4||held===7||held===10)return grip(layer,arm,held)
  const support=held===2||held===6||held===8
  const load=support?ease((encounter.scale.y-.055)/.61):0
  // The seed has no support pose. Fade into its cupped palm before contact.
  const free=layer.seed&&encounter?1-ease((encounter.scale.x-.0001)/.0399):1-load
  // Point by uncurling. The marker advances by .022 to aim an extended
  // finger, but its knuckle stays at the metacarpal. Bring the entire ray
  // back together, yielding to the hand-authored spool grip as it appears.
  for(let i=0;i<2;i++){
   const correction=bind?0:(1-load)*(-93-arm.fingers[i].position.y*1000)
   if(correction)for(const r of layer.paths[i])r.y+=correction
  }
  // The pressure pad turns out of the thenar eminence before coming back
  // to a pinch. Moving its root leaves the thread and crumb tips untouched.
  const thumbPath=layer.paths[4],pinch=ease((thumbPath[6].x+94)/31)
  const shallow=ease((56-thumbPath[6].z)/11)
  for(let j=4;j<12;j++){
   const k=(1-load)*(1-ease((j-6)/6))
   thumbPath[j].x-=(18*pinch+3*shallow)*k
   thumbPath[j].z+=(8*pinch+11*shallow)*k
  }
  // Rest the thumb pad against the enamel. Rotate about the first
  // guide so the metacarpal, palm and the four supporting fingers stay put.
  if(carrying){
   const {x,y}=thumbPath[0],c=Math.cos(.052),q=Math.sin(.052)
   for(const p of thumbPath){
    const u=p.x-x,v=p.y-y
    p.x=x+c*u-q*v;p.y=y+q*u+c*v
   }
  }
  // A folded little finger needs clearance from the knuckle arch.
  const little=layer.paths[3],curl=ease((little[4].y+136)/14)
  for(let j=0;j<8;j++){
   const w=(1-load)*curl*(1-(j/8)**2)**2
   little[j].z-=4*w
  }
  // A pointing guide starts farther out than its curled neighbour. Keep
  // their skin web at the knuckle rather than stretching a fold over it.
  for(let i=0;i<3;i++){
   const p=layer.paths[i],rise=max(0,-118-p[0].y)
   if(rise)for(let j=0;j<7;j++)p[j].y+=(1-load)*rise*(1-ease(j/7))
  }
  // The knuckles carry their original breadth when two rays straighten.
  // Share any missing lateral clearance across the arch, not the fingertips.
  if(free)spreadFree(layer.paths,free)
  const bulk=min(1.045,max(.943,p[144]/.073))
  if(support&&!(held===2&&s>0)){
   arm.palm.updateWorldMatrix(true,false);encounter.updateWorldMatrix(true,false)
   toProp.copy(encounter.matrixWorld).invert().multiply(arm.palm.matrixWorld).scale(across)
   if(held===2)toProp.premultiply(capPlane)
   toHand.copy(toProp).invert()
  }
  if(load)cradleGuides(layer,arm,held,load)
  // Reach the old lining depth inside the cuff, without moving the wrist.
  layer.surface(bulk,carrying?1.16:1+.12*load,0,held===2&&s<0?-20*load:0)
  if(bind){layer.neutral=bindFree(layer);return}
  if(layer.neutral&&free)fitFree(layer,free)
  if(support)cradleSurface(layer,arm,held,encounter)
  if(held===9)cup(layer,encounter)
  for(const {path,peak} of layer.digits)path[12].toArray(layer.out,3*peak)
  layer.present(-.001*arm.s*front,.001,.001*front)
 }
 const gap=(a,b)=>max(0,.975*(a.w+b.w)-(b.x-a.x))
 const width=(paths,i)=>max(gap(paths[i][0],paths[i+1][0]),gap(paths[i][1],paths[i+1][1]))
 function spreadFree(paths,w){
  const u=width(paths,0),v=width(paths,1),r=width(paths,2),x=-(3*u+2*v+r)*.25
  if(!x)return
  for(let j=0;j<9;j++){
   const a=paths[0][j],b=paths[1][j],c=paths[2][j],d=paths[3][j]
   const k=w*(1-ease((j-1)/8))
   a.x+=k*x;b.x+=k*(x+u);c.x+=k*(x+u+v);d.x+=k*(x+u+v+r)
  }
 }
 // Move complete cross sections along the curved centreline, never the
 // finger as a stretched mesh. Shared webs and the wrist remain anchored.
 const stations=new WeakMap()
 const center=Array.from({length:14},()=>new T.Vector3()),p0=new T.Vector3()
 function lengthOf(layer,i){
  const f=layer.fields[i],out=layer.out
  let length=0
  for(let j=0;j<=13;j++){
   const c=center[j].set(0,0,0)
   if(j===13)c.copy(layer.paths[i][12])
   else{
    const ring=j?f.rings[j-1]:f.origin
    for(const k of ring)c.add(p0.fromArray(out,k*3))
    c.multiplyScalar(1/ring.length)
   }
   if(j)length+=c.distanceTo(center[j-1])
  }
  return length
 }
 function bindFree(layer){
  const g=layer.mesh.geometry,field=layer.fields[4]
  let table=stations.get(field)
  if(!table){
   // Each subdivided edge or face is shared by its adjacent control rings.
   const n=g.attributes.position.count,ix=g.index.array
   const owner=new Uint8Array(n),zone=new Uint8Array(n),count=new Uint8Array(n),sum=new Uint16Array(n)
   for(let i=3;i<5;i++){
    const f=layer.fields[i]
    for(let j=0;j<12;j++)for(const k of f.rings[j]){owner[k]=i;zone[k]=2*(j+1)}
    owner[f.peak]=i;zone[f.peak]=26
   }
   // Before present() reverses winding, each face begins with one control point.
   for(let i=0;i<ix.length;i+=3){
    const a=ix[i]
    for(let j=1;j<=2;j++){
     const b=ix[i+j]
     if(owner[a])owner[b]=owner[a]
     sum[b]+=zone[a];count[b]++
    }
   }
   table=[[],[]]
   for(let k=0;k<n;k++)if(owner[k]){
    table[owner[k]-3].push(k,zone[k]||Math.round(sum[k]/count[k]))
   }
   table=table.map(a=>new Uint16Array(a));stations.set(field,table)
  }
  return {table,lengths:[lengthOf(layer,3),lengthOf(layer,4)],girth:thumbRadius(layer)}
 }
 // Use the last thumb centreline sampled by lengthOf.
 function thumbRadius(layer){
  let q=0
  for(let j=1;j<=8;j++)for(const i of layer.fields[4].rings[j]){
   q+=p0.fromArray(layer.out,i*3).distanceToSquared(center[j+1])
  }
  return Math.sqrt(q)
 }
 function fitFree(layer,w){
  const {out,neutral}=layer
  for(let i=3;i<=4;i++){
   const span=lengthOf(layer,i)
   const strain=w*max(-.08,min(.08,neutral.lengths[i-3]/span-1))
   // Preserve the oval section while the thumb turns out of the thenar pad.
   const plump=i===4?w*max(-.04,min(.04,neutral.girth/thumbRadius(layer)-1)):0
   if(Math.abs(strain)+Math.abs(plump)<.0002)continue
   const data=neutral.table[i-3],root=center[0]
   for(let j=0;j<data.length;j+=2){
    const k=3*data[j],station=data[j+1],a=station>>1
    p0.copy(center[a])
    if(station&1)p0.lerp(center[a+1],.5)
    const scale=plump*min(1,station/5,(26-station)/5)
    out[k]+=strain*(p0.x-root.x)+scale*(out[k]-p0.x)
    out[k+1]+=strain*(p0.y-root.y)+scale*(out[k+1]-p0.y)
    out[k+2]+=strain*(p0.z-root.z)+scale*(out[k+2]-p0.z)
   }
   const path=layer.paths[i]
   for(let j=0;j<13;j++)path[j].addScaledVector(center[j+1].sub(root),strain)
  }
 }
 // The guides for these four handles are already bent around the real
 // bar. Keep their lengths, grip frame and all four fingertips. The
 // thumb opposes the fingers by rotating about its first guide as a unit.
 function grip(layer,arm,id){
  const lantern=id===4,bucket=id===7,wheel=id===10&&arm.s>0
  const {paths,out}=layer
  // Soft distal pads and a fuller grasp over the small wooden bail.
  if(lantern)for(let i=0;i<4;i++)for(let j=0;j<11;j++)paths[i][j].d*=1.097
  const r=lantern?.093:bucket?.268:wheel?.084:.141
  const c=Math.cos(r),q=Math.sin(r),{y,z}=paths[4][0]
  for(const t of paths[4]){
   const vy=t.y-y,vz=t.z-z
   t.y=y+c*vy-q*vz;t.z=z+q*vy+c*vz
  }
  if(lantern)layer.surface(.961,1,0,-5,true)
  else layer.surface(arm.hand.geometry.attributes.position.array[144]/.073,1,0,bucket?-4:wheel?-12:-10)
  for(const {path,peak} of layer.digits)path[12].toArray(out,3*peak)
  layer.present(-.001*arm.s,.001,.001)
 }
 // Lift the soft pad under the seed until the existing flight begins.
 // As the little finger opens, the centre of the palm takes the weight.
 function cup(layer,g){
  const lift=(42.36+2.68*ease((102-layer.paths[3][12].z)/47))*ease((g.scale.x-.22)/.641)*ease((.543-g.position.x)/.121)
  if(!lift)return
  if(layer.neutral)fitFree(layer,.72*lift/45)
  const v=layer.out
  for(let j=0;j<v.length;j+=3){
   const X=v[j],Y=v[j+1],Z=v[j+2]
   if(Z<=4||Y>=-16||Y<=-143||Math.abs(X)>=86)continue
   v[j+2]+=lift*ease((Z-4)/17)*ease((Y+143)/47)*ease((-Y-16)/70)*ease((86-Math.abs(X))/72)
  }
 }
 // Rotate about the contact instead of moving the fingertip. The rolled
 // spool needs a separate pinch on each side of the cotton.
 const blendPoint=new T.Vector3(),endShape=[.305,.57,.767,.917]
 function cradleGuides(layer,arm,id,w){

  const spool=id===2,right=arm.s<0
  // The thumb rolls back around the rim while it clears the spool. Use
  // opposing pad reach in bind space, independent of clip or playback rate.
  const spread=layer.paths[4][12].z
  const turn=.75-.1*ease((spread-111.5)/3)-.47*ease((spread-115.5)/2.7)
  const yaw=w*(spool?(right?0:.16):id===8?.24:.18)
  const pitch=w*(spool?(right?turn:.22):id===8?.31:.39)
  const c=Math.cos(yaw),sn=Math.sin(yaw),u=Math.cos(pitch),v=Math.sin(pitch)
  const axis=layer.paths[4],end=axis[12]
  // A fading spool has a sharp rim. The midpoint of its two opposing
  // pad samples can fall just inside that corner. Move the whole thumb
  // by the same small clearance, only for that part of the release.
  if(spool&&right){
   const p=contact.set(-end.x*.001,end.y*.001,end.z*.001).applyMatrix4(toProp)
   const x=p.x+.204,r=hypot(x,p.z),h=p.y-.009
   const gap=max(r-.047,h-.056)
   if(gap<.00145&&h>.05&&r>.04){
    const delta=.00145-gap
    p.x+=x*delta/r;p.y+=delta;p.z+=p.z*delta/r
    p.applyMatrix4(toHand).multiplyScalar(1000);p.x=-p.x;p.sub(end)
    for(const t of axis)t.add(p)
   }
  }
  for(const p of axis){
   const x=p.x-end.x,y=p.y-end.y,z=p.z-end.z
   p.x=end.x+c*x-sn*y
   const dy=sn*x+c*y
   p.y=end.y+u*dy-v*z;p.z=end.z+v*dy+u*z
   p.d+=w*max(0,p.w*.64-p.d)
  }
  if(spool){
   const ix=layer.paths[0],joint=ix[12],rot=w*(right?-.15:.119)
   const c=Math.cos(rot),s=Math.sin(rot)
   for(const p of ix){
    const dy=p.y-joint.y,dz=p.z-joint.z
    p.y=joint.y+c*dy-s*dz;p.z=joint.z+s*dy+c*dz
   }
   // Ease the kink where the old pad wraps over the top of the spool.
   if(right)for(let pass=0;pass<2;pass++)for(let j=5;j<12;j++){
    const p=axis[j]
    p.lerp(blendPoint.copy(axis[j-1]).lerp(axis[j+1],.5),.75*w)
    p.w+=w*min(0,(j===11?14:j===10?20:34-j)-p.w)
    p.d+=w*min(0,(j===11?13:j===10?17:31-j)-p.d)
   }
  }
  if(spool&&right){
   // Axial pressure on the old fitting shell shortens one measured diameter.
   // Preserve the underlying pad on the free side of the next finger.
   for(let j=0;j<=8;j++){
    const m=layer.paths[1][j]
    m.w+=w*max(0,18-m.w)
    m.d-=w*max(0,m.d-25)
   }
  }
  // Some pressed guides have several rows at the very same point.
  // Redistribute the distal rows within the original span, leaving the tip.
  for(const path of layer.paths){
   const span=path[10].distanceTo(path[12])
   if(span>=6)continue
   const k=ease((6-span)/4)
   for(let j=8;j<=11;j++)path[j].lerp(blendPoint.copy(path[7]).lerp(path[12],endShape[j-8]),k)
  }
 }
 // Map the guide frame to the visible hand, then reflect about the
 // bobbin centre so cap pressure follows the new palm-down pinch.
 const across=new T.Vector3(-1,1,1),capPlane=new T.Matrix4().makeScale(1,-1,1).setPosition(0,.018,0)
 const toProp=new T.Matrix4(),toHand=new T.Matrix4(),contact=new T.Vector3()
 const anchors=Array.from({length:5},()=>new T.Vector3())
 // The bobbin widens as the thread is drawn. Let the pads settle nearer
 // the rim rather than pulling the shafts through their webs. These five
 // outer lengths match the bare fitting, with room for soft tissue.
 const spoolSpan=[125,135,125,104.5,133],spoolRows=new WeakMap()
 function spoolTable(layer){
  const {fields,mesh,out}=layer,n=out.length/3,ix=mesh.geometry.index.array
  const rows=new Uint8Array(n),owner=new Uint8Array(n),sum=new Uint16Array(n),count=new Uint8Array(n)
  const last=fields[4].peak,table=[[],[],[],[],[]]
  for(let i=0;i<5;i++){
   const f=fields[i]
   for(let j=0;j<12;j++)for(const k of f.rings[j]){rows[k]=2*j+2;owner[k]=i+1}
   rows[f.peak]=26;owner[f.peak]=i+1
  }
  // A surface may already have reversed winding when it first takes weight.
  for(let j=0;j<ix.length;j+=3){
   const a=ix[j]<=last?ix[j]:ix[j+1]
   for(let t=j;t<=j+2;t++){
    const k=ix[t]
    if(k<=last)continue
    sum[k]+=rows[a];count[k]++
    if(owner[a])owner[k]=owner[a]
   }
  }
  for(let k=0;k<n;k++)if(owner[k])table[owner[k]-1].push(3*k,rows[k]||Math.round(sum[k]/count[k]))
  return table.map(row=>new Uint16Array(row))
 }
 function seatSpool(layer,weight){
  const {out,fields,paths}=layer
  let table=spoolRows.get(fields[0])
  if(!table){table=spoolTable(layer);spoolRows.set(fields[0],table)}
  for(let i=0;i<5;i++){
   const path=paths[i]
   path[12].toArray(out,3*fields[i].peak)
   const span=lengthOf(layer,i)
   // Keep the little finger's already folded first joint intact.
   const anchor=i===3?4:0,root=center[anchor]
   let fixed=0
   for(let j=0;j<anchor;j++)fixed+=center[j].distanceTo(center[j+1])
   const change=min(0,(spoolSpan[i]-span)/max(1,span-fixed))
   const angle=i===4?.15*weight:0
   if(!change&&!angle)continue
   const c=(1+change)*Math.cos(angle)-1,s=(1+change)*Math.sin(angle)
   const data=table[i]
   // Translate each entire section together. The thumb also turns about
   // the thenar web to approach the near cap, not the far corner.
   for(let k=0;k<data.length;k+=2){
    const off=data[k],st=data[k+1],j=st>>1
    if(st<=2*anchor)continue
    p0.copy(center[j])
    if(st&1)p0.lerp(center[j+1],.5)
    p0.sub(root)
    out[off]+=change*p0.x
    out[off+1]+=c*p0.y+s*p0.z
    out[off+2]+=c*p0.z-s*p0.y
   }
   for(let j=anchor;j<=12;j++){
    p0.subVectors(center[j+1],root)
    path[j].x+=change*p0.x
    path[j].y+=c*p0.y+s*p0.z
    path[j].z+=c*p0.z-s*p0.y
   }
  }
 }
 function cradleSurface(layer,arm,id,g){
  const {min,max,hypot,pow,abs}=Math
  const rise=id===8?44:38,thick=.007
  const plane=id===6,stone=id===8
  if(id===2&&arm.s>0)return
  const c=Math.cos(.234),sn=Math.sin(.234)
  const limit=id===2?.00135:.0007
  const p=contact,s=arm.s,out=layer.out,keel=g.userData.keel
  const lift=ease((g.scale.x-.22)/.641)
  // Distance in prop space, retaining the corresponding point on the
  // keel, tilted pebble or bobbin. Use the same radii as the grip rig.
  function depth(q){
   const {x,y,z}=q
   if(plane){
    let i=1
    while(i<keel.length-1&&x>keel[i][0])i++
    const b=keel[i-1],d=keel[i]
    const t=max(0,min(1,(x-b[0])/(d[0]-b[0])))
    const h=b[1]+t*(d[1]-b[1]),r=b[2]+t*(d[2]-b[2]),w=b[3]+t*(d[3]-b[3])
    const floor=h-r*pow(1-pow(min(1,abs(z)/(w+.003)),2/.835),.435)
    q.y=0;return floor-y
   }
   if(stone){
    const d=max(.001,hypot((x*c+y*sn)/.236,(y*c-x*sn)/.164,z/.166))
    q.multiplyScalar(1/d)
    return .164*(d-1)
   }
   q.x+=.204;q.y-=.009
   const side=hypot(q.x,q.z)/.047,cap=abs(q.y)/.056,d=max(.001,(.5*(side**16+cap**16))**.0625)
   q.multiplyScalar(1/d)
   return .047*(d-1)
  }
  if(id===2)seatSpool(layer,lift)
  const spread=id===2?ease((layer.paths[1][2].x+19)/10)*lift:0
  // The compression fades as it approaches an anchored tip. A hard
  // projection would collapse several layers of the pulp onto one face.
  for(let i=0;i<5;i++){
   const t=layer.paths[i][12],k=anchors[i]
   k.set(s*t.x*.001,t.y*.001,t.z*.001).applyMatrix4(toProp)
   k.gap=depth(k)
  }
  for(let j=0;j<out.length;j+=3){
   let x=out[j],z=out[j+2]
   const y=out[j+1]
   // Let the thumb side of the hand yield beneath the weight as a single
   // section, so contact does not stamp both sides of the pad against the hull.
   // The heel, opposite edge and contact at the end of the thumb remain fixed.
   if(plane||stone){
    const pad=ease((-x-23)/59)*ease((y+126)/(plane?50:58))*ease((-y+7)/50)
    z=out[j+2]-=(plane?39:20)*pad*lift
   }else{
    // Release pressure laterally into the free fingers. Keep the contact
    // on the inner edge of the opposing thumb while its outer pad rounds.
    const roll=spread*ease((y+187)/41)*ease((-y-74)/42)*ease((76-z)/32)
    x=out[j]+=9*roll*ease((x+22)/30)*ease((103-x)/41)
    x=out[j]-=14*ease((-x-63)/34)*ease((-y+15)/55)*ease((y+140)/40)*ease((z-29)/41)*lift
    const fan=ease((-x-5)/25)*ease((y+98)/38)*ease((-y+31)/47)*lift
    z=out[j+2]+=fan*22*ease((z+20)/49)*ease((121-z)/87)
   }
   const up=id===2?0:rise*lift*ease((z-4)/19)*ease((y+133)/45)*ease((-y-16)/56)*ease((49-abs(x))/27)
   p.set(s*x*.001,y*.001,(z+up)*.001).applyMatrix4(toProp)
   const Y=p.y
   const d=depth(p)
   if(d>=limit+thick){if(up)out[j+2]+=up;continue}
   let pad=thick
   for(const a of anchors)pad=min(pad,a.gap-limit+.33*p.distanceTo(a))
   pad=max(.0005,pad)
   if(d>=limit+pad){if(up)out[j+2]+=up;continue}
   const d1=limit+pad*pad/(2*pad+limit-d)
   if(plane)p.y=Y-(d1-d)
   else if(stone)p.multiplyScalar(1+d1/.164)
   else{p.multiplyScalar(1+d1/.047);p.x-=.204;p.y+=.009}
   p.applyMatrix4(toHand)
   out[j]=p.x*1000*s;out[j+1]=p.y*1000;out[j+2]=p.z*1000
  }
  // Use the contact-corrected cap when the final mesh is presented.
  for(const {path,peak} of layer.digits)path[12].fromArray(out,3*peak)
 }
 function fitted(a,arm){
  if(arm.thumb.position.z<0)return false
  // Only the active prop closes a hand. Carrying gear on the pack or
  // hiding the torso in first person keeps the free hand unchanged.
  if(a.pass.some(({g,side})=>(side===0||arm.s===side)&&g.visible&&g.scale.x>.04&&g.position.z>0))return true
  return !!(a.encounter&&a.encounter.scale.x>.04&&(a.i!==9||arm.s>0))
 }
 return function skinHands77(a,enabled=true){
  for(const arm of a.arms){
   const {hand,wrist}=arm
   const held=enabled&&fitted(a,arm)?a.i:0
   if(!enabled){
    if(arm.nearSkin){arm.nearSkin.mesh.visible=false;hand.visible=true;wrist.visible=true}
    continue
   }
   const layer=arm.nearSkin??=create(arm,a)
   fill(layer,arm,held,held===6?a.plane:a.encounter,null,a.trayFold77)
   hand.visible=false;wrist.visible=false;layer.mesh.visible=true
  }
 }
})()
