// Build 79's approved plate uses stand metres, facing +Z. Convert once
// into the walker's unscaled rest coordinates before skinning.
export function* dayMantle(T,water,head,rig,clock){
 const unit=7.16580867767334/6.4
 const {cos,sin,abs,PI,pow,max,min}=Math
 const V=(...a)=>new T.Vector3(...a), mix=(a,b,t)=>a+(b-a)*t
 const smooth=(a,b,t)=>{const x=min(1,max(0,(t-a)/(b-a)));return x*x*(3-2*x)}
 let seed=13351
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)

 const get=n=>head.getObjectByName(n)
 const red=get('額心與三重頰紋'),face=red.parent,horn=get('青苔覆角')
 face.position.set(0,.66,.949).multiplyScalar(unit)
 face.scale.set(.775,.78,.87).multiplyScalar(unit)
 function reshape(mesh,fn){
  const geo=mesh.geometry
  // Closing the lid must follow the same curve as the reshaped orbit.
  for(const p of [geo.attributes.position,...geo.morphAttributes.position||[]]){
   for(let i=0;i<p.count;i++)p.setXYZ(i,...fn(p.getX(i),p.getY(i),p.getZ(i)))
  }
  geo.computeVertexNormals();geo.computeBoundingSphere();geo.computeBoundingBox()
 }
 for(const m of face.children){
  if(m===red||m.name==='湖岸・瞳'){
   reshape(m,(x,y,z)=>{
    const jaw=1-smooth(3.53,4.17,y)
    const smile=smooth(3.43,3.595,y)*(1-smooth(3.60,3.735,y))*smooth(.02,.16,abs(x))
    const brow=smooth(3.91,4.14,y)*(1-smooth(4.15,4.31,y))
    return [x*(1+.119*jaw-.12*smooth(3.533,3.388,y)),y-.015*jaw+.006*smile+.089*brow*(abs(x)-.19)-.013*brow,z-.094*jaw]
   })
  }
  if(m.isGroup){
   const side=Math.sign(m.position.x)
   m.rotation.set(0,0,0);m.scale.set(1.15,1.11,1.4)
   reshape(m.getObjectByName('耳廓'),(x,y,z)=>[x,y-.022*sin(abs(x)*PI),z-.063*abs(x)])
   m.position.x=.355*side
  }
 }
 reshape(horn,(x,y,z)=>{
  const lift=smooth(4.48,5.02,y)
  return [x*(1+.128*lift),y+.078*(y-4.53)+.088*smooth(.51,-1.08,z),z-.056*lift]
 })

 // Re-section the original rings around their centreline, keeping the branch
 // junctions solid. The ratio between the beam and the tip varies by order.
 const hp=horn.geometry.attributes.position
 if(hp.count!==6072)throw Error('Crown geometry mismatch')
 let k0=0
 for(const s of [-1,1])for(const [branch,n] of [6,6,6,5,6,4,4].entries()){
  const steps=n*5+2,sections=[]
  for(let j=0;j<=steps;j++){
   if(j)k0+=11+(j===1?1:0)
   const centre=V(),tmp=V(),t=j/steps
   for(let k=0;k<11;k++)centre.add(tmp.fromBufferAttribute(hp,k0+k))
   centre.multiplyScalar(1/11)
   const radius=1-(branch>4?.36:.285)*smooth(0,.48,t)
   sections.push({centre,radius})
   for(let k=0;k<11;k++){
    tmp.fromBufferAttribute(hp,k0+k).sub(centre).multiplyScalar(radius).add(centre)
    hp.setXYZ(k0+k,tmp.x,tmp.y,tmp.z)
   }
  }
  k0+=12
  // The small moss ridges must stay embedded in the re-sectioned fork.
  for(let k=0;k<108;k++){
   const v=V().fromBufferAttribute(hp,k0+k)
   let dist=Infinity,best
   for(let j=1;j<sections.length;j++){
    const a=sections[j-1],b=sections[j],line=b.centre.clone().sub(a.centre)
    const t=min(1,max(0,v.clone().sub(a.centre).dot(line)/max(.000001,line.lengthSq())))
    const c=a.centre.clone().lerp(b.centre,t),d=c.distanceToSquared(v)
    if(d<dist){dist=d;best=c.lerp(v,mix(a.radius,b.radius,t))}
   }
   hp.setXYZ(k0+k,best.x,best.y,best.z)
  }
  k0+=108
 }
 horn.geometry.computeVertexNormals()

 yield
 // Rest surface. At each height the thorax, brisket and hindquarters
 // have separate sections. The mantle follows the shoulder, not a cylinder.
 const profile=[
  [.2,.38,1.28,-1.86],[.7,.68,1.72,-2.12],
  [1.28,.91,1.89,-2.41],[1.89,1.106,2.027,-2.655],
  [2.31,1.23,2.068,-2.714],[2.76,1.21,2.039,-2.678],
  [3.13,1.09,1.92,-2.47],[3.42,.94,1.853,-2.139],
  [3.63,.797,1.788,-1.655],[3.806,.72,1.727,-.98],
  [4.01,.499,1.662,-.008],[4.15,.36,1.581,.715],[4.274,.028,1.384,1.293]]
 const bell=(v,c,w)=>Math.exp(-(((v-c)/w)**2))
 function shape(y){
  let i=1
  while(i<profile.length-1&&profile[i][0]<y)i++
  const b=profile[i],a=profile[i-1],l=profile[max(0,i-2)],r=profile[min(profile.length-1,i+1)]
  const h=b[0]-a[0],t=min(1,max(0,(y-a[0])/h))
  return [1,2,3].map(k=>mix(a[k],b[k],t*t*(3-2*t))+t*(1-t)*h*((1-t)*(b[k]-l[k])/(b[0]-l[0])-t*(r[k]-a[k])/(r[0]-a[0])))
 }
 function surface(a,y){
  const [w,f,b]=shape(y),x=sin(a),z=cos(a)
  const saddle=.186*bell(z,-.205,.31)*smooth(2.78,3.64,y)
  const arch=.293*bell(z,-.232,.365)*(1-smooth(.75,1.92,y))
  return V(w*x*(1+.063*z+.061*z*z),y-saddle+arch,mix(b,f,.5+.5*z))
 }
 function normal(a,y){
  const side=surface(a+.012,y).sub(surface(a-.012,y))
  return side.cross(surface(a,y+.011).sub(surface(a,y-.011))).normalize()
 }
 let pos=[],norm=[],rgb=[],uv=[],idx=[]
 function pt(v,n,c,tone,u,vv){
  pos.push(v.x,v.y,v.z);norm.push(n.x,n.y,n.z)
  rgb.push(c.r*tone,c.g*tone,c.b*tone);uv.push(u,vv)
 }
 function join(start,n){
  for(let i=0;i<n;i++){
   const a=start+i,b=start+(i+1)%n
   idx.push(a-n,b-n,b,b,a,a-n)
  }
 }
 const straw=new T.Color(0xc89255),flax=new T.Color(0xf5d9ab)
 for(let j=0;j<=60;j++){
  const y=mix(1.111,4.274,j/60),start=pos.length/3
  for(let k=0;k<80;k++){
   const a=k*2*PI/80,n=normal(a,y)
   const p=surface(a,y).addScaledVector(n,-.055)
   const mask=max(smooth(.737,.876,cos(a)),smooth(1.65,1.11,y)*.68)
   pt(p,n,straw.clone().lerp(flax,mask),.57,k*.7,y)
  }
  if(j)join(start,80)
 }
 // A flattened, rounded section tapers continuously. Normals follow the
 // comb direction to avoid sharp highlights between neighbouring strands.
 function lock(path,axis,w,depth,color,N=9){
  const n=w>.065?7:5,phase=rand()*17
  const points=Array.from({length:N+1},(_,i)=>path(i/N))
  for(let j=0;j<=N;j++){
   const t=j/N,start=pos.length/3
   const along=points[min(j+1,N)].clone().sub(points[max(0,j-1)]).normalize()
   const out=axis(t).projectOnPlane(along).normalize()
   const across=out.clone().cross(along).normalize()
   const fall=.0015+pow(max(0,sin(PI*pow(t,.89))),.93)
   for(let k=0;k<n;k++){
    const q=k*PI*2/n,c=cos(q),s=sin(q)
    const v=points[j].clone().addScaledVector(across,w*c*fall).addScaledVector(out,depth*s*fall)
    const dir=out.clone().multiplyScalar(s).addScaledVector(across,.57*c).normalize()
    dir.addScaledVector(along,(t-.45)*.31).normalize()
    pt(v,dir,color,.458+.519*smooth(.12,.62,t)+.107*s+.035*sin(phase+4*q)-.091*smooth(.84,1,t),phase+c*w*4,t)
   }
   if(j)join(start,n)
  }
 }

 // Tuck the underside into the belly between the four original legs.
 const pole=pos.length/3
 pt(V(0,1.39,-.237),V(0,-1,0),flax,.42,0,0)
 pt(V(0,4.248,1.33),V(0,1,0),straw,.92,0,1)
 for(let k=0;k<80;k++){
  const next=(k+1)%80
  idx.push(next,k,pole,4800+k,4800+next,pole+1)
 }
 // Contiguous bundles share a centre curve. Secondary fibres split below
 // their anchor and keep the same direction. Arc length and the exit slope
 // decide which part of a lock overlaps its neighbour.
 function plume(a,y,b,h,width,relief,cream,arc=0,twist=0){
  const shade=straw.clone().lerp(flax,cream).multiplyScalar(.748+.348*rand())
  const angle=t=>mix(a,b,t)+arc*sin(PI*t)
  const axis=t=>normal(angle(t),mix(y,h,t))
  const path=t=>{
   const u=angle(t),v=mix(y,h,t),n=axis(t)
   const r=-.182+(relief+.182)*smooth(.04,.65,t)+.093*t*t
   const p=surface(u,v).addScaledVector(n,r)
   // Once a lock clears the last rib it falls freely instead of
   // wrapping under the belly and making a rounded hem.
   const free=smooth(1.91,.6,v)*smooth(.26,.87,t)
   p.x+=.076*sin(u)*free
   p.z+=.153*cos(u)*free
   p.y-=.111*t*t
   return p
  }
  const section=t=>{const n=axis(t);n.y*=.5;return n.normalize()}
  lock(path,section,width,width*.43,shade,10)
  for(let j=0;j<5;j++){
   const offset=(j-2)*.324+.064*(rand()-.5),s=.12+.22*rand(),e=.701+.27*rand()
   const col=shade.clone().multiplyScalar(.89+.22*rand())
   const w=width*(.084+.057*rand())
   // Keep the secondary contour fibres; replace the inner strands with
   // a filtered material. Consume the same seeded phases as the plate.
   if(j%2===0){rand();continue}
   lock(t=>{
    const u=mix(s,e,t),p=path(u),n=section(u)
    const dir=path(u+.004).sub(path(u-.004)).normalize()
    const cross=n.clone().cross(dir).normalize()
    const scale=pow(max(0,sin(PI*pow(min(1,u),.752))),1.035)
    return p.addScaledVector(cross,width*(offset*scale+.108*offset*t+twist*t*t))
     .addScaledVector(n,width*(.42-.17*abs(offset))*scale*smooth(0,.32,t)+.009*t)
   },t=>section(mix(s,e,t)),w,.014,col,6)
  }
 }
 const jitter=r=>r*(rand()-.5)
 // Split bib, swaying first outwards from each cheek, then inwards
 // towards the brisket. Overlap in a loose V rather than stacking rings.
 for(const s of [-1,1]){
  for(let j=0;j<10;j++){
   const f=(j+.28)/10, a=f*.786
   plume(s*(.115+.83*a),2.403+jitter(.45),s*(a*.87+.055),.591+.46*f*f+jitter(.421),.142+.056*rand(),.044+.045*rand(),.87+rand()*.13,.067*s)
  }
  for(let j=0;j<8;j++){
   const t=(j+.42)/8, a=t*.68
   plume(s*(a*.72+.105),3.312-.304*t+jitter(.31),s*(a*1.134+.026),1.08+.256*t+.22*sin(j*2.26)+jitter(.34),.159+.063*rand(),.149+.067*rand(),.98,.035*s,.08*s)
  }
  for(let j=0;j<7;j++){
   const t=(j+.22)/7
   plume(s*(.024+t*.492),3.919-.158*t+jitter(.2),s*(.013+t*.841),1.849+.453*t+jitter(.604),.144+.063*rand(),.221+.074*rand(),.93+.065*rand(),s*.034)
  }
  // Pale underfur in the abdominal arch.
  yield
  for(let i=0;i<20;i++){
   const a=.69+(i+.15)/20*1.93
   plume(s*a,2.124+jitter(.53),s*(a-.088+jitter(.165)),.651+.25*bell(a,1.96,.36)+jitter(.391),.164+.08*rand(),.096+.058*rand(),.75+.21*rand(),.021*s)
  }
  // Across the saddle, hair falls down and forward on the rib cage.
  // The flank and haunch have their own diverging part.
  yield
  for(let i=0;i<22;i++){
   const a=.835+i*.096+jitter(.024)
   const dir=.336*bell(a,1.377,.566)-.15*bell(a,2.58,.352)
   const h=.716+.864*bell(a,1.782,.426)+.308*bell(a,2.966,.21)
   plume(s*a,2.825+jitter(.529),s*(a-dir+jitter(.131)),h+jitter(.434),.157+.122*rand(),.092+rand()*.086,.05+.131*rand(),s*.031)
  }
  yield
  for(let i=0;i<20;i++){
   const a=.762+i*.111+jitter(.051)
   const z=.39*bell(a,1.477,.459)-.16*bell(a,2.447,.273)
   const length=1.437+.288*cos(4*a)+jitter(.427)
   const y=3.716-.527*bell(a,1.825,.56)+jitter(.396)
   plume(s*a,y,s*(a-z+jitter(.116)),y-length,.168+.106*rand(),.203+rand()*.068,.02+rand()*.107,s*.048)
  }
  // Crest and scapular locks. Vary side lengths at the shoulder break.
  yield
  for(let i=0;i<17;i++){
   const a=.446+i*.136
   plume(s*a,4.207-.182*rand(),s*(a+.274-.248*bell(a,1.28,.42)),2.85-.334*bell(a,.782,.28)+jitter(.462),.185+.066*rand(),.296+rand()*.098,.121,s*.068)
  }
  yield
  for(let i=0;i<7;i++){
   const a=PI-(i+.28)*.074
   plume(s*a,2.986+jitter(.23),s*(a+.026),.63+.41*i/7+jitter(.33),.175,.174+rand()*.065,.84,.018*s)
   plume(s*(PI-.064*i),4.204-.11*rand(),s*(a-.414),2.108+.69*i/7+jitter(.286),.209,.316,.143,-.128*s)
  }
 }
 plume(.006,3.508,-.014,1.405,.188,.247,.99,.027)
 plume(-.042,2.174,.046,.561,.159,.158,.884,-.062)
 // Close the parting along the spine and rump. The two side fans
 // diverge here, so use a continuous line of rooted centre locks.
 for(let j=-6;j<=6;j++){
  const v=j/6, a=PI+v*.267
  plume(PI+v*.195,3.523-.176*abs(v),a,1.677+.221*abs(v)+jitter(.244),.191,.247,.18,v*.044)
  plume(PI+v*.061,4.079+jitter(.168),PI+v*.477,2.337+.22*abs(v)+jitter(.289),.172,.309,.061,v*.048)
  plume(PI+v*.148,2.396+jitter(.18),PI+v*.269,.736+.203*abs(v)+jitter(.319),.15,.158,.827,.014)
 }
 // Per-ear feathering is bound below in the moving ear frame.
 const ears=face.children.filter(m=>m.isGroup),earGeometry=[]
 // Curved white guard hairs sweep from beneath the ears into the bib.
 function arc(a,b,c,n,w,h,color){
  lock(t=>a.clone().multiplyScalar((1-t)**2).addScaledVector(b,2*t*(1-t)).addScaledVector(c,t*t),()=>n.clone(),w,h,new T.Color(color).multiplyScalar(.902+.153*rand()))
 }
 for(const s of [-1,1]){
  yield
  for(let i=0;i<20;i++){
   const t=i/19,z=2.108-.621*t
   arc(V(s*(.287+.073*t),4.022+.052*rand(),z-.049),V(s*(.534+.516*t),3.427,z+.183-.042*t),
    V(s*(.391+.707*t),2.691-.719*rand(),z+.28-.474*t),V(s*(.48+t),.15,1-t),.076+.043*rand(),.038,0xf8dfb7)
  }
  // The bib fans around the narrow jaw. Stagger its longest locks
  // independently of the side mantle so their ends lie in front of it.
  for(let j=0;j<6;j++){
   const u=j/5
   const a=V(s*(.129+.232*u),3.72+.163*u,1.881-.097*u)
   const b=V(s*(.167+.473*u),3.209+.111*u,2.469-.236*u)
   const c=V(s*(.075+.747*u),1.982+.553*u+.205*sin(4.19*j),2.524-.664*u*u)
   const axis=V(.73*u*s,.018,1).normalize()
   arc(a,b,c,axis,.108+.071*rand(),.054,0xf0d5ac)
   for(let n=0;n<4;n++){
    const offset=.051*(n-1.5)
    arc(a,b.clone().add(V(s*offset,0,.069)),c.clone().add(V(s*offset,.077+.108*rand(),.017)),axis,.015+.017*rand(),.016,n%2?0xf8e3c2:0xedd1a7)
   }
  }
  // Full temple arch, with a second lifted fan along the forehead.
  yield
  for(let i=0;i<12;i++){
   const u=i/11
   arc(V(s*(.019+.019*u),3.889+.068*u,2.391-.024*u),
    V(s*(.152+.076*u),4.084+.106*u,2.383-.056*u),
    V(s*(.45-.076*u+.053*rand()),3.954+.161*u+.052*rand(),2.211-.091*u),
    V(.38*s,.15,1),.046+.016*rand(),.029,0xffefd7)
   arc(V(s*.018,3.907+.078*u,2.371),V(s*(.055+.108*u),4.146,2.342-.047*u),
    V(s*(.151+.161*u),4.308-.103*u+.054*rand(),2.074-.055*u),V(.33*s,.39,1),.043,.027,0xffefd7)
  }
  const original=[pos,norm,rgb,uv,idx]
  pos=[];norm=[];rgb=[];uv=[];idx=[]
  // Nest the feathering into the folded ear, leaving the rolled rim visible.
  yield
  for(let i=0;i<19;i++){
   const u=i/18,x=.345+.49*u,y=3.958+.119*rand()-.046*sin(u*PI)
   arc(V(s*x,y,1.989-.435*(x-.3)),V(s*(x+.207),y+.013,1.985-.436*(x-.25)),
    V(s*(x+.369+.084*rand()),y+.066+.119*u,1.881-.571*(x-.23)),V(s*.38,.1,1),.038,.014,i%3?0xf5d4a5:0xe5af80)
  }
 
  earGeometry.push(geometry())
  ;[pos,norm,rgb,uv,idx]=original
 }
 yield
 function geometry(){
  const g=new T.BufferGeometry()
  for(const [key,data,num] of [['position',pos,3],['normal',norm,3],['color',rgb,3],['uv',uv,2]])
   g.setAttribute(key,new T.Float32BufferAttribute(data,num))
  g.setIndex(idx)
  return g
 }
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.87,side:T.DoubleSide})
 mat.customProgramCacheKey=()=> 'day-fleece81'
 mat.onBeforeCompile=g=>{
  g.uniforms.peltBeat=clock
  g.vertexShader='varying vec2 strand;uniform float peltBeat;\n'+g.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   strand=uv;
   // Only the tips respond to air and the delayed shoulder swing.
   #ifdef USE_SKINNING
    float freeEnd=smoothstep(.18,1.,uv.y)*(1.-smoothstep(3.66,4.15,position.y));
    float wave=sin(1.68*peltBeat+position.z*1.86+position.x*.96);
    transformed+=freeEnd*freeEnd*vec3(.018*wave,.005*wave,.013*sin(3.62*peltBeat-position.y*1.48));
   #endif
  `)
  g.fragmentShader='varying vec2 strand;\n'+g.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float u=strand.x+.016*sin(6.6*strand.y+strand.x)+.009*cos(11.3*strand.y-strand.x);
   float footprint=fwidth(u);
   float coarse=(.079*sin(47.*u)+.046*cos(81.*u+strand.y*3.))*(1.-smoothstep(.018,.063,footprint));
   float fine=(.084*sin(152.*u+2.2*strand.y)+.041*sin(323.*u))*(1.-smoothstep(.004,.021,footprint));
   float grazing=1.-clamp(abs(dot(normalize(vNormal),normalize(vViewPosition))),0.,1.);
   diffuseColor.rgb*=1.+coarse+fine;
   totalEmissiveRadiance+=diffuseColor.rgb*(.072+grazing*grazing*.165);
  `)
 }
 face.updateMatrix()
 for(const [i,ear] of ears.entries()){
  ear.updateMatrix()
  const inv=face.matrix.clone().multiply(ear.matrix).invert()
  const g=earGeometry[i].scale(unit,unit,unit).applyMatrix4(inv)
  const down=new T.Mesh(g,mat);down.name='耳緣柔毛';ear.add(down)
 }
 const bones=rig.coatMatrices.map(()=>{
  const b=new T.Bone();b.matrixAutoUpdate=false;water.add(b);return b
 })
 function bind(g,material,name,bones,indices,weights){
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4))
  g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
  const mesh=new T.SkinnedMesh(g,material)
  mesh.bind(new T.Skeleton(bones,bones.map(()=>new T.Matrix4())),new T.Matrix4())
  mesh.name=name;mesh.frustumCulled=false;mesh.receiveShadow=true
  water.add(mesh)
  return mesh
 }
 const g=geometry(),p=g.attributes.position,I=new Uint16Array(p.count*4),W=new Float32Array(p.count*4)
 for(let i=0;i<p.count;i++){
  if(i&&i%16384===0)yield
  const y=p.getY(i),z=p.getZ(i)
  // Blend progressively through both cervical joints. Brow, temples
  // and cheek roots are rigidly attached to the final head transform.
  const neck=smooth(-.53,1.31,z)
  const w=neck*(.89*smooth(1.26,2.69,y)+1.21*smooth(2.09,3.51,y)+.9*smooth(2.78,3.52,y))
  const b=min(2,Math.floor(w)),f=w-b
  I[4*i]=b;I[4*i+1]=b+1;W[4*i]=1-f;W[4*i+1]=f
 }
 g.scale(unit,unit,unit)
 const fur=bind(g,mat,'林光・冬夏雙層被毛',bones.slice(0,4),I,W)
 fur.userData.asset='undercoat'
 yield
 // The cloven feet share the existing contact solver and its surveyed
 // toe pivot. Fit the plate's sections to each leg's own rest landmarks.
 pos=[];norm=[];rgb=[];uv=[];idx=[]
 const B=[],D=[],leg=new T.Color(0x52392c),hoof=new T.Color(0x362a26)
 function section(rings,color,n=14){
  for(let j=0;j<rings.length;j++){
   const [v,w,d,base,t=0]=rings[j],start=pos.length/3
   for(let k=0;k<n;k++){
    const a=2*PI*k/n
    pt(V(v.x+sin(a)*w,v.y,v.z+cos(a)*d),V(),color,.92+.08*cos(3*a),k/n,j/rings.length)
    B.push(base,t?base+1:base,0,0);D.push(1-t,t,0,0)
   }
   if(j)join(start,n)
  }
 }
 for(const [i,key] of ['foreL','foreR','hindL','hindR'].entries()){
  const L=rig.state.joints[key],base=4+i*5
  const rest=(v,k)=>v.clone().applyMatrix4(rig.coatMatrices[0]).applyMatrix4(rig.coatMatrices[base+k].clone().invert())
  const chain=L.chain.map(rest),toe=rest(L.toe,4),ankle=chain[4]
  const foot=base+4
  const at=(t,h,x=0)=>V(ankle.x+x,h,mix(ankle.z,toe.z,t))
  for(const s of [-1,1]){
   section([[at(.55,.001,.072*s),.001,.001,foot],[at(.55,.002,.072*s),.071,.172,foot],
    [at(.54,.044,.072*s),.071,.168,foot],[at(.46,.096,.066*s),.067,.15,foot],
    [at(.33,.147,.051*s),.053,.117,foot],[at(.25,.172,.034*s),.025,.058,foot],
    [at(.24,.176,.024*s),.002,.003,foot]],hoof)
  }
  const rings=[[at(.31,.079),.061,.075,foot],[at(.29,.127),.098,.112,foot],
   [at(.12,.189),.097,.114,foot],[ankle,.096,.11,base+3,.49]]
  for(let k=3;k>=0;k--){
   const a=chain[k+1],b=chain[k],r=[.194,.177,.124,.093][k]
   for(const t of [.25,.57,.81,1]){
    const width=mix([.177,.124,.093,.091][k],r,t)*(1-.105*sin(PI*t))
    rings.push([a.clone().lerp(b,t),width,width*1.14,k===0?base:base+k-1,k===0?0:1-.5*smooth(.62,1,t)])
   }
  }
  section(rings,leg)
 }
 const feet=geometry();feet.computeVertexNormals()
 const hooves=bind(feet,new T.MeshStandardMaterial({vertexColors:true,roughness:.79,side:T.DoubleSide}),
  '林心湖・白晝的訪客',bones,B,D)
 hooves.castShadow=true
 return matrices=>{
  for(let j=0;j<bones.length;j++){
   bones[j].matrix.copy(matrices[j]);bones[j].matrixWorldNeedsUpdate=true
  }
 }
}
