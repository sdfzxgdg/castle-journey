// The little traveller's mechanical rangefinder. All positions are in the
// wardrobe's metre bind space before the uniform child scale. Front is +Z.
import * as T from '../vendor/three.module.min.js'
const {min,max,sin,cos,PI,exp,sqrt}=Math
const smooth=u=>(u=max(0,min(1,u)),u*u*(3-2*u))
function factory(gear){
 const bins=[[],[],[]]
 const rim=0xf0c67b,brass=0xc89750,steel=0x625244,lip=0x3e3530,india=0x252626,grain=0x603628
 let seed=413
 const noise=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
 function lay(g,col,set=0){
  const c=new T.Color(col)
  const p=g.attributes.position,x=[],f=set===0?.02:set===1?.075:.01
  for(let j=0;j<p.count;j++){
   const v=1+f*(noise()-.5)+.04*p.getY(j)
   x.push(c.r*v,c.g*v,c.b*v)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(x,3));bins[set].push(g)
 }
 function plate(x,y,z,w,h,d,r,col,set=0,angle=0){
  const q=new T.Shape(),l=w*.5-r,k=h*.5-r
  q.moveTo(-l,-h*.5);q.lineTo(l,-h*.5);q.quadraticCurveTo(w*.5,-h*.5,w*.5,-k);q.lineTo(w*.5,k)
  q.quadraticCurveTo(w*.5,h*.5,l,h*.5);q.lineTo(-l,h*.5);q.quadraticCurveTo(-w*.5,h*.5,-w*.5,k);q.lineTo(-w*.5,-k);q.quadraticCurveTo(-w*.5,-h*.5,-l,-h*.5)
  const b=min(.0017,r*.4,d*.23)
  const g=new T.ExtrudeGeometry(q,{depth:d-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b*.7,bevelSegments:1,curveSegments:3,steps:1})
  g.translate(0,0,-d*.5+b);g.rotateZ(angle);lay(g.translate(x,y,z),col,set)
 }
 function dial(x,y,z,r,d,col,vertical=false,set=0,n=32){
  const g=new T.CylinderGeometry(r,r,d,n,1,false)
  if(!vertical)g.rotateX(PI*.5)
  lay(g.translate(x,y,z),col,set)
 }
 function halo(x,y,z,r,t,col,axis=0){
  const g=new T.TorusGeometry(r,t,6,32)
  if(axis)g.rotateY(axis)
  lay(g.translate(x,y,z),col)
 }
 // Two folded metal caps, a deep embossed leather wrap and a sprung back.
 plate(0,0,0,.181,.111,.045,.015,lip)
 plate(0,-.006,.002,.184,.083,.047,.01,0x422821,1)
 for(const s of [-1,1]){
  plate(s*.066,-.006,.025,.043,.074,.005,.009,grain,1)
  for(let j=0;j<9;j++)plate(s*.082,.024-j*.0074,.028,.0016,.0037,.001,.0005,0xd2a774,1)
  plate(0,s>0?.048:-.049,0,.187,s>0?.025:.011,.049,.006,s>0?0xc79a58:brass)
  halo(s*.093,.028,0,.008,.002,steel,.54)
  // Recess the release into the outboard winding wheel. The red cap has
  // room for 2.8 mm of travel without going through the brass collar.
  if(s<0){
   dial(-.077,.064,.006,.013,.009,steel,true)
   dial(-.077,.069,.006,.0106,.004,rim,true)
   for(let j=0;j<24;j++){
    const u=2*PI*j/24
    dial(-.077+sin(u)*.0129,.064,.006+cos(u)*.0129,.00076,.007,brass,true,0,5)
   }
   continue
  }
  dial(s*.067,.065,.001,.016,.008,steel,true)
  dial(s*.067,.071,.001,.013,.005,rim,true)
  dial(s*.067,.074,.001,.006,.0015,lip,true)
  for(let j=0;j<15;j++){
   const u=2*PI*j/15;dial(s*.067+sin(u)*.016,.065,.001+cos(u)*.016,.00093,.007,brass,true,0,5)
  }
  for(let i of [1,-1])dial(s*.081,i>0?.047:-.05,.0254,.002,.0016,steel,false,0,8)
 }
 plate(-.042,.05,.025,.033,.019,.006,.004,steel)
 plate(-.042,.05,.029,.025,.013,.004,.002,0x123843,2)
 plate(-.045,.054,.0315,.012,.0017,.001,.0006,0xffedc6)
 plate(-.043,.05,-.025,.036,.023,.009,.005,india)
 plate(.028,.049,.026,.015,.014,.005,.003,0x513831)
 plate(.028,.049,.029,.010,.009,.003,.003,0x3c605f,2)
 plate(-.038,.065,-.002,.04,.005,.012,.002,steel,0,.052)
 dial(-.077,.071,.006,.006,.006,lip,true)
 dial(-.077,.078,.006,.007,.005,0xb2472b,true)
 // Independent nested rings with a recessed coating under the shade.
 const cy=-.006
 for(const [z,r,d,c] of [[.038,.048,.009,steel],[.043,.045,.007,rim],[.05,.039,.011,india],[.057,.04,.008,brass],[.067,.038,.015,india],[.076,.034,.005,steel],[.079,.032,.005,india]])dial(0,cy,z-.010,r,d,c)
 for(let i=0;i<48;i++){
  const a=i*PI/24;dial(.038*cos(a),cy+.038*sin(a),.056,.00134,.012,i%4===0?brass:0x484342,false,0,5)
 }
 halo(0,cy,.071,.031,.00155,rim);halo(0,cy,.072,.0257,.002,0x67553f)
 const dome=new T.SphereGeometry(1,32,10,0,2*PI,0,PI*.5)
 dome.rotateX(PI*.5);dome.scale(.024,.024,.006)
 lay(dome.translate(0,cy,.071),0x184250,2)
 dial(.003,cy-.002,.076,.014,.002,0x14262c,false,2)
 dial(-.008,cy+.010,.078,.004,.001,0x9cdccc,false,2,16)
 dial(-.014,cy+.003,.077,.00183,.001,0xffdfb7,false,2,12)
 for(const [i,items] of bins.entries()){
  const pos=[],normal=[],colors=[],idx=[]
  for(const g of items){
   const off=pos.length/3,A=g.attributes
   pos.push(...A.position.array);normal.push(...A.normal.array);colors.push(...A.color.array)
   if(g.index)for(let k of g.index.array)idx.push(off+k)
   else for(let j=0;j<A.position.count;j++)idx.push(off+j)
   g.dispose()
  }
  const g=new T.BufferGeometry()
  for(const [k,v] of [['position',pos],['normal',normal],['color',colors]])g.setAttribute(k,new T.Float32BufferAttribute(v,3))
  g.setIndex(idx);g.computeBoundingSphere()
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:[.46,.88,.18][i],metalness:[.35,.015,.18][i]})
  if(i===2){mat.emissive.setHex(0x0b2122);mat.emissiveIntensity=.263}
  const m=new T.Mesh(g,mat);m.name=['黃銅機背、調焦環與快門','壓紋皮革','觀景窗及鍍膜鏡組'][i]
  m.castShadow=m.receiveShadow=true;gear.add(m)
 }
}
function sling(base,gear){
 const g=new T.BufferGeometry(),index=[],tint=[]
 const steps=18,N=steps+1,A=new T.Float32BufferAttribute(new Float32Array(N*4*2*3),3).setUsage(T.DynamicDrawUsage)
 for(let i=0;i<2;i++)for(let j=0;j<N;j++)for(let l=0;l<4;l++){
  const c=new T.Color(l===0||l===3?0xc7985b:0x65392a)
  tint.push(c.r,c.g,c.b)
  if(l<3&&j<steps){
   let k=(i*N+j)*4+l
   index.push(k,k+1,k+4,k+4,k+1,k+5)
  }
 }
 g.setAttribute('position',A);g.setAttribute('color',new T.Float32BufferAttribute(tint,3));g.setIndex(index)
 const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.876}));m.frustumCulled=false
 m.name='雙層皮頸帶';base.add(m)
 const edge=new T.Vector3(),p=new T.Vector3(),seat=new T.Vector3(),held=new T.Vector3()
 const inv=new T.Matrix4(),points=Array.from({length:9},()=>new T.Vector3())
 // The leather goes under a stitched keeper at the hem of the scarf.
 // The concealed sling still turns about the same pivot in the neck.
 const brow=.171,face=.172
 // Two small leather tabs emerge from the coat seam. A single batch of
 // static triangles shares the strap material. The outer cap grips the
 // moving leather while its inset flange stays sewn to the chest.
 const vertices=[],colours=[]
 function tab(g,x,y,z,col){
  const tint=new T.Color(col),a=g.attributes.position,ix=g.index
  for(let i=0;i<(ix?ix.count:a.count);i++){
   const k=ix?ix.getX(i):i
   vertices.push(a.getX(k)+x,a.getY(k)+y,a.getZ(k)+z)
   colours.push(tint.r,tint.g,tint.b)
  }
  g.dispose()
 }
 for(const s of [-1,1]){
  const x=s*.058
  const blank=new T.Shape()
  blank.moveTo(-.014,.009);blank.lineTo(-.014,-.006)
  blank.quadraticCurveTo(0,-.017,.014,-.006);blank.lineTo(.014,.009);blank.closePath()
  tab(new T.ExtrudeGeometry(blank,{depth:.024,bevelSegments:1,bevelThickness:.0012,bevelSize:.001,curveSegments:4}),x,brow,face-.021,0x643929)
  tab(new T.SphereGeometry(.0055,10,6).scale(1,1,.64),x,brow,face+.004,0xd4a055)
 }
 const tabs=new T.BufferGeometry()
 tabs.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 tabs.setAttribute('color',new T.Float32BufferAttribute(colours,3))
 tabs.computeVertexNormals()
 const keeper=new T.Mesh(tabs,m.material)
 keeper.name='皮革帶座與黃銅鉚釘'
 base.add(keeper)
 const drape=new T.CatmullRomCurve3(points)
 function liftPath(s,h){
  // Follow the brass lug behind each thumb instead of throwing a loop over
  // the wrist. Release slack in the space between the camera and the coat.
  const right=s<0
  const slack=sin(h*PI)
  seat.set(s*.058,brow,face).applyMatrix4(inv)
  points[0].set(s*.093,.029,0)
  if(right){
   points[1].set(-.101,.002,-.007)
   points[2].set(-.099,-.017,-.031)
   points[3].set(-.073,-.024,-.046)
   points[4].set(-.039,-.034-.027*h,-.055)
   points[5].set(-.021,-.004-.123*h-.035*slack,-.062)
   points[6].set(-.023,.064-.251*h-.044*slack,-.074)
   points[7].lerpVectors(points[6],seat,.54)
  }else{
   points[1].set(.098,.026,-.013)
   points[2].set(.083,.021,-.036)
   points[3].set(.052,.01-.022*h,-.049)
   points[4].set(.029,-.001-.063*h,-.054)
   points[5].set(.022,.025-.156*h-.05*slack,-.062)
   points[6].set(.021,.071-.273*h-.043*slack,-.074)
   points[7].lerpVectors(points[6],seat,.55)
  }
  points[8].copy(seat)
 }
 return (raised,approach,drop)=>{
  gear.updateMatrix()
  // The hands spread before the box starts to rise. Pay out the strap
  // during this approach instead of pulling it through the fingers.
  const lift=smooth(approach/.144),peel=smooth(approach/.063)
  const arc=.00125*smooth((approach-.13)/.09)
  inv.copy(gear.matrix).invert()
  for(let s of [-1,1]){
   edge.set(s*.093,.029,0).applyMatrix4(gear.matrix)
   if(lift)liftPath(s,raised)
   for(let j=0;j<N;j++){
    const v=j/steps,w=v*v*(3-2*v),f=sin(PI*v)
    // The buckle runs under the band of the scarf. Keep the leather
    // inside the moving shoulders while the free end swings with the case.
    p.set(s*.058*(1-v)+edge.x*v+s*f*(.001+.088*raised),
      brow*(1-w)+edge.y*w-(.008+drop*(1-v)*.48)*f-.170*f*raised,
      face*(1-v)+edge.z*v+(.006+.043*raised)*f)
    if(lift)p.lerp(drape.getPoint(1-v,held).applyMatrix4(gear.matrix),lift)
    // Only guide the free run between the scarf and the low turn of the
    // sling. Stay in front of both rows of buttons without moving the lugs.
    if(peel&&j>0&&j<steps/2){
     const dz=.184+.026*smooth((.224-p.y)/.055)+.008*smooth((.046-p.y)/.075)-p.z
     const bend=arc*(1-smooth((j-5)/3))
     p.z+=peel*(j===1?.80:1)*.5*(dz+sqrt(dz*dz+bend))
     // Keep the two bands on opposite sides of the placket under tension.
     const side=.014+.043*(1-smooth((j-.65)/2))
     p.x+=s*peel*max(0,side-s*p.x)
    }
    // Keep the leather outside the rounded back and the folded metal
    // caps. Only the short terminal loop passes into the brass lug.
    if(j>1&&j<steps){
     held.copy(p).applyMatrix4(inv)
     const edgeWeight=smooth((held.z+.047)/.016)*smooth((.086-Math.abs(held.y))/.022)
     if(edgeWeight){
      // The supporting side wraps around the exposed eyelet. The
      // shutter hand holds the opposite strap lower, underneath its lug.
      const dx=.099+(s>0?.009*smooth((j-(steps-3))/1.1):0)-s*held.x
      held.x+=s*edgeWeight*.5*(dx+sqrt(dx*dx+.000003))
      p.copy(held).applyMatrix4(gear.matrix)
     }
    }
    const width=1-.721*smooth((v-.49)/.25)
    for(let k=0;k<4;k++){
     const u=[-.009,-.0069,.0069,.009][k]*width
     A.setXYZ(((s>0?N:0)+j)*4+k,p.x+u*(1-raised*.61),p.y+.036*v*(1-v)*u,p.z-s*u*(.29+.57*raised*smooth(v*6)))
    }
   }
  }
  A.needsUpdate=true;g.computeVertexNormals()
 }
}
// Use the same painted iris landmark that the face shader samples. The
// backup location is only for outfits that lack a facial UV sheet.
function pupil(portrait){
 const face=portrait.parts.find(o=>o.m.name==='portrait')?.m.geometry.attributes
 const focus=new T.Vector3()
 let n=0
 if(face?.uv)for(let j=0;j<face.uv.count;j++){
  const dx=face.uv.getX(j)*1254-204,dy=(1-face.uv.getY(j))*1254-271
  if(dx*dx+dy*dy>136||face.position.getZ(j)<47)continue
  const w=1/(4+dx*dx+dy*dy)
  focus.addScaledVector(new T.Vector3().fromBufferAttribute(face.position,j),w);n+=w
 }
 if(!n)return focus.set(-.080,.167,.182)
 return focus.multiplyScalar(1/n).applyMatrix4(portrait.local)
}
export function bellows(skin,portrait){
 const base=new T.Group(),gear=new T.Group()
 base.name='綠披風・相機掛帶';base.matrixAutoUpdate=false;base.add(gear);gear.name='山行 35';skin.add(base)
 factory(gear)
 const strap=sling(base,gear),axis=new T.Vector3(),head=new T.Vector3()
 const contact=pupil(portrait),toChest=new T.Matrix4(),port=new T.Vector3(),rear=new T.Vector3(-.043,.05,-.030)
 const hinge=new T.Quaternion(),across=new T.Vector3(1,0,0)
 const gripL=new T.Vector3(),gripR=new T.Vector3()
 let theta=0,omega=0,bounce=0,rate=0,prev=0
 function spring(dt,q,run,still){
  const step=Math.max(1,Math.ceil(dt/.016)),h=Math.min(dt,.1)/step
  const force=still?0:q*(.114+.092*run),land=(q-prev)*5
  prev=q
  for(let j=0;j<step;j++){
   omega+=h*((force-theta)*88-omega*6.9)
   theta+=h*omega
   rate+=h*(176*(Math.abs(force)*.112+Math.abs(land)*.04-bounce)-rate*8.3)
   bounce+=h*rate
  }
  theta=Math.min(.25,Math.max(-.25,theta));bounce=Math.min(.041,Math.max(-.01,bounce))
 }
 function update(rig,t,dt,z,lift,still,near,stowed,through=false){
  // Keep the physical rangefinder and its strap in the same frame as both
  // wrists until the finder takes over. Hide before the exposure pass.
  base.visible=!through&&(!near||lift>.018&&!stowed)
  if(near&&lift<=0)return
  const energy=z.weight
  spring(dt,sin(z.phase*2*PI-.65)*energy+z.shift*.43,z.run,still)
  base.matrix.copy(rig.keyed.Chest);base.matrixWorldNeedsUpdate=true
  const w=smooth((lift-.164)/.836),release=smooth(lift/.34),arc=sin(PI*w)
  const r=(1-release)*(stowed?.38:1)
  head.copy(contact).applyMatrix4(rig.keyed.Head).applyMatrix4(toChest.copy(base.matrix).invert())
  const slope=.036*w
  axis.set(head.x-rear.x,head.y-rear.y+slope*(-rear.z),head.z-rear.z+.039)
  gear.position.set(-.011+r*.246*sin(theta),(stowed?.031:.002)+(.011*sin(2*t)+bounce+.036*energy*z.run)*r,
   .249+.027*energy+.018*stowed+.55*bounce)
  gear.position.lerp(axis,w)
  gear.position.z+=.074*arc+.038*(release-w)
  // The near-eye camera sits slightly in front of the model's real pupil.
  // Preserve clearance at the focal plane. IK below follows this same body.
  if(near&&!stowed)gear.position.z+=.089*w
  gear.rotation.set(.124*r-.061*arc-slope,theta*r*-.53,.168*theta*r+.021*(1-w), 'YXZ')
  // The strap pivots at the two collar seams. In a stoop the camera stays
  // upright instead of following the torso down through the coat buttons.
  // Rotate the whole case about the line between the seams, preserving the
  // distance to each lug. Let the hands take over before the grip settles.
  const forward=-base.matrix.elements[9]
  let drop=0
  if(forward>.067&&lift<.15&&!stowed){
   const rise=Math.asin(min(.716,forward))-.067
   const angle=rise*smooth(rise/.107)*(1-smooth(lift/.15))
   // Spare leather pays out below the scarf instead of rising over its edge.
   drop=.074*smooth(angle/.485)
   hinge.setFromAxisAngle(across,-angle)
   gear.position.y-=.265;gear.position.z-=.083
   gear.position.applyQuaternion(hinge)
   gear.position.y+=.265;gear.position.z+=.083
   gear.quaternion.premultiply(hinge)
  }
  strap(w,lift,drop)
  port.copy(rear).applyMatrix4(gear.matrix).sub(head)
  gripR.set(-.092,.018,.021).applyMatrix4(gear.matrix).applyMatrix4(base.matrix)
  gripL.set(.086,-.022,.034).applyMatrix4(gear.matrix).applyMatrix4(base.matrix)
 }
 function read(){
  return {visible:base.visible&&skin.visible,pupil:contact.toArray(),gap:port.toArray(),position:gear.position.toArray(),swing:theta,bounce,
   hold:[gripR.toArray(),gripL.toArray()]}
 }
 return {update,gear,gripL,gripR,read,hide:()=>{base.visible=false},reset:()=>{prev=omega=theta=bounce=rate=0;base.visible=false}}
}
