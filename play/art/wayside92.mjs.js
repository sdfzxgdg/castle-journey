// Three hand-sewn flying carp, in the bend of the farm road to the harbour.
// No key handlers, quest flags, saved state or elapsed wall time.
import * as T from '../vendor/three.module.min.js'
import {height,block} from '../atlas.mjs.js'
import {roads} from '../routes.mjs.js'
import {daylight} from '../almanac.mjs.js'
import {batch,tau,clamp01} from '../sculpt.mjs.js'
const {sin,cos,hypot,abs,max,min,PI}=Math
const sacks=[
 // suspension height, sewn length, bridle reach, dye from belly to back
 [3.96,2.78,.75,'#fff4c9','#e2a23e','#ab4e2b'],
 [6.93,4.04,.96,'#ffe5b3','#c94731','#811f29'],
 [10.26,5.62,1.16,'#e1ebce','#28608a','#19344b']
]
const clothR=(length)=>.109*length
const cream=0xf5d9a1,brass=0xc99349,wood=0x844f31
const rows=26,sides=16
const ease=x=>{x=clamp01(x);return x*x*(3-2*x)}

// Dye and stitching share one atlas. Each half is painted belly to back so
// the eyes are opposite, the gills face the tail and the selvedges meet.
function dye(){
 const canvas=document.createElement('canvas'),w=768,h=256
 canvas.width=w;canvas.height=h*sacks.length
 const c=canvas.getContext('2d')
 function dot(x,y,r,col){
  c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
 }
 for(const [k,[,,,light,mid,dark]] of sacks.entries()){
  c.save();c.translate(0,k*h)
  for(const mirror of [false,true]){
   c.save()
   if(mirror){c.translate(0,h);c.scale(1,-1)}
   c.beginPath();c.rect(0,0,w,h/2);c.clip()
   const g=c.createLinearGradient(0,0,0,h/2)
   for(const [v,color] of [[0,light],[.35,mid],[.65,mid],[1,dark]])g.addColorStop(v,color)
   c.fillStyle=g;c.fillRect(0,0,w,h/2)
   // The arcs overlap like stencilled scales. Narrower rows near the tail.
   for(let i=0;i<9;i++){
    const x=198+i*(57-1.32*i),rx=37-i*1.8
    for(let y=i%2?16:0;y<153;y+=32){
     c.beginPath();c.moveTo(x,y-16);c.bezierCurveTo(x+rx,y-13,x+rx,y+13,x,y+16)
     c.lineWidth=6;c.strokeStyle=dark+'99';c.stroke()
     c.lineWidth=2;c.strokeStyle=light+'dd';c.stroke()
    }
   }
   for(let j=0;j<6;j++){
    c.beginPath();c.moveTo(601-j*2,9+j*22);c.quadraticCurveTo(662,20+j*17,767,j*23)
    c.strokeStyle=j%2?dark:light;c.lineWidth=6;c.stroke()
   }
   c.beginPath();c.moveTo(131,0);c.bezierCurveTo(257,35,205,111,151,135)
   c.lineWidth=16;c.strokeStyle=dark;c.stroke();c.lineWidth=6;c.strokeStyle=light;c.stroke()
   c.beginPath();c.moveTo(165,52);c.quadraticCurveTo(215,59,267,8)
   c.quadraticCurveTo(201,5,165,52);c.fillStyle=light;c.fill();c.strokeStyle=dark;c.lineWidth=3;c.stroke()
   // The fabric wraps a 0.68 length circumference. Compensate for the UV scale.
   c.save();c.translate(101,72);c.scale(1,.46)
   for(const [r,col] of [[58,dark],[52,light],[38,'#d69a44'],[31,'#172433']])dot(0,0,r,col)
   dot(-11,11,10,'#fff2cd');c.restore()
   // A doubled hem at the brass ring and a narrow bound edge on the fork.
   for(const [x,size,tint] of [[0,32,light],[25,7,dark],[37,4,light],[751,17,dark],[755,8,light]]){c.fillStyle=tint;c.fillRect(x,0,size,128)}
   c.setLineDash([4,4]);c.strokeStyle='#edcd8f';c.lineWidth=1.6
   for(const y of [2,125]){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}
   c.strokeStyle=dark
   for(const x of [10,759]){c.beginPath();c.moveTo(x,0);c.lineTo(x,h/2);c.stroke()}
   c.restore()
  }
  c.fillStyle='#fffadb13';for(let x=1;x<w;x+=4)c.fillRect(x,0,1,h)
  c.fillStyle='#361d1915';for(let y=1;y<h;y+=3)c.fillRect(0,y,w,1)
  c.restore()
 }
 const tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace;tex.flipY=false;tex.anisotropy=2
 return tex
}

function rig(root,spindle,x,y,z){
 const mast=batch(),lines=batch(),rose=batch()
 const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 mast.beam([0,-.28,0],[0,11.56,0],.17,wood,12,.083)
 // Three pegged cedar braces. Every foot samples the slope under its own stone.
 for(let j=0;j<3;j++){
  const a=tau*j/3,dx=.62*cos(a),dz=.62*sin(a),dy=height(x+dx,z+dz)-y
  mast.ell(dx,dy+.08,dz,.24,.19,.23,0x83725b,7,4,a,.08)
  mast.beam([dx,dy+.15,dz],[.1*cos(a),1.39,.1*sin(a)],.076,0xb5804d,7,.056)
  block(x+dx,z+dz,.19,y+dy-.15,y+.51)
 }
 for(let j=0;j<7;j++)mast.beam([0,1.26+j*.04,0],[0,1.29+j*.04,0],.191,cream,11)
 mast.beam([0,11.34,0],[0,11.63,0],.116,brass,10)
 mast.ell(0,11.7,0,.18,.24,.18,brass)
 mast.attach(root,material,'wayside92.cedar',true)
 for(const [cy,length,z0] of sacks){
  const r=clothR(length)
  lines.beam([0,cy-.09,0],[0,cy+.09,0],.163,brass,12)
  lines.beam([0,cy,0],[0,cy,.265],.054,0x553831,8)
  lines.ell(0,cy,.252,.074,.074,.074,brass)
  const mouth=t=>[cos(t)*r,cy+sin(t)*r,z0]
  for(let j=0;j<sides;j++){
   const a=tau*j/sides
   lines.beam(mouth(a),mouth(a+tau/sides),.019,cream,5,.019,false)
   if(j%4===0)lines.beam([0,cy,.25],mouth(a),.011,cream,5)
  }
 }
 // Eight folded vanes on a horizontal axle; the same gust drives the fabric.
 lines.beam([0,11.26,0],[0,11.26,.56],.048,brass,7)
 lines.attach(spindle,material,'wayside92.bridles',true)
 const wheel=new T.Group();wheel.position.set(0,11.26,.48);spindle.add(wheel)
 const point=(a,r,b)=>[r*cos(a),r*sin(a),b]
 for(let j=0;j<8;j++){
  const a=tau*j/8
  rose.quad(point(a,.063,0),point(a,.5,.056),point(a+.45,.5,-.052),point(a+.4,.063,0),j%2?brass:cream)
 }
 rose.ell(0,0,0,.11,.11,.115,0x96412a)
 rose.attach(wheel,material,'wayside92.anemometer')
 return wheel
}

function cloth(spindle){
 const uv=[],index=[],geo=new T.BufferGeometry(),starts=[]
 for(let k=0;k<sacks.length;k++){
  const base=uv.length/2;starts.push(base)
  const strip=(i,stride)=>index.push(i,i+1,i+stride,i+stride,i+1,i+stride+1)
  for(let i=0;i<=rows;i++)for(let j=0;j<=sides;j++){
   if(j<sides&&i<rows)strip(uv.length/2,sides+1)
   uv.push((1+i/rows*766)/768,(k+.005+.99*j/sides)/3)
  }
  // Pleated dorsal fin sewn to the centre seam, sharing its moving edge.
  for(let i=0;i<=10;i++){
   if(i<10)strip(uv.length/2,2)
   const u=.04+.31*i/10
   uv.push(u,(k+.476)/3,u,(k+.385)/3)
  }
 }
 const pos=new T.BufferAttribute(new Float32Array(uv.length*1.5),3).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',pos);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(index)
 geo.boundingSphere=new T.Sphere(new T.Vector3(0,6.5,2.5),8.6)
 const skin=new T.MeshLambertMaterial({side:T.DoubleSide,map:dye()})
 const mesh=new T.Mesh(geo,skin)
 mesh.receiveShadow=true;mesh.castShadow=true;mesh.name='wayside92.silk';spindle.add(mesh)
 // Integrate a centreline with fixed-length segments. The gust travels from
 // hoop to fork, so the far end still hangs when the mouth catches the wind.
 function shape(k,clock,power,age,direction,wind,still){
  const [cy,L,z0]=sacks[k],step=L/rows,r=clothR(L)
  let x=0,y=cy,z=z0
  const phase=clock*(2.95-.26*k)-k*.62
  for(let i=0;i<=rows;i++){
   const u=i/rows,q=u*u,bend=ease(u/.25)
   const t=age-.59*u,full=power*ease(t/.7)*(1-ease((t-2.5)/2.3))
   const float=still?0:(.68*wind+.32*full)*bend
   const yaw=.25*float*sin(phase-u*7.44)+full*bend*.18*direction
   const pitch=bend*(-(.71-.26*wind)*(.81+.32*u)+full*(.71+.24*sin(t*3.16+u)))+.085*float*cos(phase*.7-u*6.6)
   const sy=sin(yaw),ay=cos(yaw),sp=sin(pitch),ap=cos(pitch)
   if(i){x+=step*sy*ap;y+=step*sp;z+=step*ay*ap}
   const fork=clamp01((u-.76)/.24)
   const rad=r*(1+.14*sin(tau*u)-.6*u**1.6)
   const rx=rad*(1-.74*fork)*(1-bend*(.41-.17*wind)*(1-full))
   const ry=rad*(1-.1*bend*(1-full))+r*.65*fork
   for(let j=0;j<=sides;j++){
    const a=tau*j/sides-PI/2,ct=cos(a),st=sin(a)
    const fold=1+.036*float*sin(4*a+phase-14*u)*(.56+q)
    const w=rx*ct*fold,h=ry*st*fold,d=-.102*L*fork*ct*ct
    const v=d*ap-h*sp
    const n=starts[k]+i*(sides+1)+j
    pos.setXYZ(n,x+ay*w+sy*v,y+h*ap+d*sp,z-sy*w+ay*v)
    if(j===sides/2&&i>=7&&i<=17){
     const m=starts[k]+(rows+1)*(sides+1)+2*(i-7)
     const fin=L*(.006+.046*sin(PI*(i-7)/10))*(i%2?.76:1)
     pos.setXYZ(m,pos.getX(n),pos.getY(n),pos.getZ(n))
     pos.setXYZ(m+1,pos.getX(n)+fin*float*.26*sin(phase-u*7),pos.getY(n)+fin*ap,pos.getZ(n)+fin*(.52-sp))
    }
   }
  }
 }
 function finish(){
  pos.needsUpdate=true;geo.computeVertexNormals()
  // The UV seam has two vertices. Share their light on the underside.
  const n=geo.getAttribute('normal')
  for(const start of starts)for(let j=start;j<=start+rows*(sides+1);j+=sides+1){
   const x=n.getX(j)+n.getX(j+sides),y=n.getY(j)+n.getY(j+sides),z=n.getZ(j)+n.getZ(j+sides)
   const r=1/(hypot(x,y,z)||1);n.setXYZ(j,x*r,y*r,z*r);n.setXYZ(j+sides,x*r,y*r,z*r)
  }
 }
 return {shape,finish}
}

export function wayside92(scene){
 const [[ax,az],[bx,bz]]=roads[2].slice(3,5)
 const dx=bx-ax,dz=bz-az,len=hypot(dx,dz)
 const x=ax+.035*dx-23*dz/len,z=az+.035*dz+23*dx/len,y=height(x,z)
 const root=new T.Group(),spindle=new T.Group()
 root.name='wayside92';root.position.set(x,y,z);root.add(spindle);scene.add(root)
 const wheel=rig(root,spindle,x,y,z)
 block(x,z,.24,y-.35,y+11.95)
 // Rigid collars stay clear of walkers. Soft tails fold downwind of a
 // passing vehicle instead of putting an invisible wall across the hillside.
 const heading=Math.atan2(dx,dz)
 const lift=[0,0,0]
 let fabric,clock,wait,elapsed,age,kind,power,seen,prevX,prevZ,prevY,turn
 function reset(){
  root.visible=false;clock=wait=elapsed=power=turn=0;age=10;kind=''
  seen=false;prevX=prevZ=prevY=NaN
  wheel.rotation.z=0;spindle.rotation.y=heading;lift.fill(0)
 }
 reset()
 function gust(cause,strength){
  kind=cause;power=strength;age=0;seen=true
 }
 function draw(dt,p,foot,still,signal='',eye=p){
  if(!eye||((eye.x-x)**2+(eye.z-z)**2+(eye.y-y)**2>520**2)){
   if(root.visible)reset()
   return
  }
  dt=max(0,min(.1,dt))
  const dist=p?hypot(x-p.x,z-p.z):Infinity
  const dep=p?abs(p.y-y):Infinity
  const speed=p&&Number.isFinite(prevX)&&dt>0?hypot(p.x-prevX,p.z-prevZ,p.y-prevY)/dt:0
  if(p){prevX=p.x;prevY=p.y;prevZ=p.z}else prevX=NaN
  age=min(10,age+dt);elapsed+=dt
  if(!still)clock+=dt*(.65+.35*daylight.wind)
  let deflect=0
  if(foot&&p&&dep<4&&dist<20){
   if(dist<12&&speed<.35)wait+=dt;else wait=0
   if(signal==='wave'&&age>2)gust('wave',1)
   else if(wait>=1.2&&!seen&&age>5)gust('rest',.86)
  }else if(!foot&&p&&(p.mode==='air'||p.mode==='land')){
   const air=p.mode==='air',mini=p.mini==='mini'
   const range=air?55:mini?29:39
   const close=dist<range&&dep<(air?45:12)
   if(close&&!seen&&age>5&&max(abs(p.v||0),speed)>1.4)
    gust(air?'air':mini?'mini':'land',air?1:mini?.82:.94)
   const clearance=mini?6:11
   if(dist<clearance+15&&dep<13){
    const forward=((p.x-x)*dx+(p.z-z)*dz)/len
    // Deflect to the unoccupied side before the hull reaches the tails.
    const side=((p.x-x)*dz-(p.z-z)*dx)/len
    if(forward>0)deflect=-Math.sign(side||1)*1.85*ease((clearance+15-dist)/10)*ease(forward/6)
   }
   if(!close&&dist>range+10)seen=false
   wait=0
  }else{seen=false;wait=0}
  if(age>=6.6){kind='';power=0}
  const wasVisible=root.visible;root.visible=true
  if(!fabric)fabric=cloth(spindle)
  const range2=(eye.x-x)**2+(eye.z-z)**2+(eye.y-y)**2
  // Only the near view needs a full-rate cloth update. Shadows, geometry
  // and texture are shared at every distance, with no switching of assets.
  if(wasVisible&&elapsed<(range2>22500?.2:range2>4900?.066:1/60-.00001))return
  turn+=(deflect-turn)*(1-Math.exp(-elapsed*7))
  const wind=still?.87:min(1.65,max(.5,daylight.wind+.12*sin(clock*1.75)))
  const aerial=kind==='air'
  let flow=0
  for(let k=0;k<3;k++){
   const t=age-.48*(aerial?2-k:k)
   lift[k]=power*ease(t/.7)*(1-ease((t-2.5)/2.3))
   flow=max(flow,lift[k])
   fabric.shape(k,clock,power,t,aerial?-1:1,wind,still)
  }
  fabric.finish()
  spindle.rotation.y=heading+turn+(still?0:.134*sin(clock*.88)+.073*sin(clock*1.42))+.22*flow
  if(!still)wheel.rotation.z=(wheel.rotation.z+elapsed*(wind*2.25+flow*5.8))%tau
  elapsed=0
 }
 return {draw,reset,read:()=>({x,y,z,visible:root.visible,kind,age,lift:[...lift],yaw:spindle.rotation.y})}
}

