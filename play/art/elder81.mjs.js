import {height} from '../atlas.mjs.js'
// Build 79 proportions on the live IvoryChief skeleton. Run once before
// makeLeg caches the joint distances and before the first terrain pose.
export function dressElder81(T,mesh,j,root){
 const src=mesh.geometry,g=new T.BufferGeometry()
 // The source has distinct interleaved views of a packed array. Clone
 // only edited channels, preserving the exact index, weight and color views.
 g.name=src.name
 // Replace the angular brush and its attached cards together.
 const trimmed=[]
 const index=src.index.array
 for(let j=0;j<index.length;j+=3){
  if(index[j]>=27621&&index[j]<28461)continue
  trimmed.push(index[j],index[j+1],index[j+2])
 }
 g.setIndex(trimmed)
 for(const [key,attr] of Object.entries(src.attributes)){
  if(key==='position'||key==='normal'){
   const copy=new T.BufferAttribute(new Float32Array(attr.count*3),3)
   for(let i=0;i<attr.count;i++)copy.setXYZ(i,attr.getX(i),attr.getY(i),attr.getZ(i))
   g.setAttribute(key,copy)
  }else g.setAttribute(key,attr)
 }
 const {position:p,normal:n}=g.attributes
 if(g.name!=='IvoryChief'||p.count!==46189||src.index.count!==191796)
  throw Error('Unexpected IvoryChief topology')
 mesh.geometry=g
 const smooth=(a,b,k)=>{let t=Math.max(0,Math.min(1,(k-a)/(b-a)));return t*t*(3-2*t)}
 const mix=(a,b,t)=>a+(b-a)*t
 const bump=k=>Math.exp(-k*k)
 const {position:before,normal:normals}=src.attributes
 // The two mirrored islands contain, in order, ear, brow, ivory,
 // forehead, bridge, beard, lips, eyes and the two cloven feet.
 const left=19555,step=3800
 for(let i=0;i<p.count;i++){
  const part=i>=left&&i<left+step*2?(i-left)%step:-1
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),s=x<0?-1:1,w=Math.abs(x)
  const fore=smooth(-.2,.14,z)
  const skull=smooth(.49,.853,z)
  const snout=smooth(.922,1.17,z)
  const top=smooth(.33,1.13,y)
  const ridge=smooth(-.83,-.49,z)*(1-smooth(-.29,.22,z))
  // Raise the withers and broaden their base into the croup. Leave a low
  // belly between the limbs. The shoulder hair must clear the ear cups.
  let X=w*(1+.037*bump((z-.11)/.26)-.113*skull*(1-snout))
  let Y=y+(.156+.066*ridge)*top+.028*smooth(.11,.3,y)
  let Z=z-.018*top
  // Snout: the stop lies below a narrow, hooded brow. The nasal disc
  // tilts back at the bottom, with a shallow notch between the lobes.
  const bridge=smooth(.40,.715,y)*(1-smooth(.76,1.04,y))
  const eyeZone=bump((z-.871)/.102)*bump((y-.739)/.094)
  const disk=smooth(1.105,1.19,z)
  Y=mix(Y,y+.148+.061*bridge+.022*smooth(.66,.85,y)
      +.019*smooth(.89,1.05,z)*(1-smooth(1.06,1.19,z)),skull)
  Z-=.065*skull*(1-snout)+.011*snout
  X-=.018*eyeZone*smooth(.05,.16,w)
  Y+=(w-.163)*.30*eyeZone
  Y+=disk*((y-.51)*.154+.009*bump(w/.028)*(1-smooth(.464,.52,y)))
  Z+=disk*.165*(y-.51)
  X*=1+.032*disk-.085*smooth(.935,1.025,z)*(1-smooth(1.035,1.14,z))
  if(part>=0&&part<140){
   X=.231+(w-.174)*1.09
   Y=1.029+(y-.814)*.856
   Z=.628+(z-.667)*1.52+.016*(y-.86)
  }else if(part>=430&&part<923){
   // Keep the original ivory rings. Turn each tip inwards to frame the
   // cheek and pull the outer curve clear of the line of sight.
   const t=Math.floor((part-430)/17)/28
   X=w*1.011+.01*smooth(.50,1,t)
   Y=y+.202+.028*bump((t-.246)/.225)-.043*smooth(.48,1,t)
   Z=z-.011-.004*bump((t-.69)/.234)+.031*smooth(.76,1,t)
  }else if(part>=2727&&part<3462){
   // Open the cheek-side lid slightly and strengthen its upward cant.
   Y+=.12*(w-.191)-.062*(y-.739)
  }
  if(i>=27155&&i<27549){
   const lip=i>=27325
   // Keep the visible nostril rims low and flush with the nasal plate.
   if(!lip){
    X=.057+(w-.057)*.884
    Y=.65+(y-.51)*1.034
    Z-=.002
   }
  }
  // Lift the top lid, turn the eyes forward and soften the sharp triangular
  // ear tips. Keep both corners of the eye seated in the brow.
  if(part>=2727&&part<3462){
   const u=w-.191,v=z-.886
   X=.156+.99*u-.354*v
   Z=.821+.899*v+.34*u
   Y=.961+(y-.738)*.98-.076*v+.061*u
   if(part>=2799&&part<2921){
    // Seat the raised rim under the brow, soften the pink lid silhouette.
    Z-=.009;X-=.005
   }
   if(part>=3012&&part<3103)Y-=.001
   if(part>=2921&&part<3012)Y+=.002
   if(part>=3103){
    // Centre the lens in the lid aperture rather than at its bottom corner.
    Y+=.0056
    X-=.002
    Z+=.004
    // The iris and its catchlight are separate connected shells. Carry
    // both together, avoiding the earlier split across part 3355.
    if(part>=3347){
     X=.166+(X-.156)*1.19
     Y=.9661+(Y-.9663)*1.15
     Z=.851+(Z-.8484)*1.17
    }
    if(part>=3233&&part<3347){
     X=.163+(X-.155)*.911
     Y=.966+(Y-.9665)*.937
     Z=.838+(Z-.8375)*.97
    }
   }
  }else if(part>=0&&part<140){
   X=.202+(w-.174)*.98+.018*smooth(.885,.992,y)
   Y+=.024-.041*smooth(.958,1.02,y)
   Z+=.011+.031*smooth(.243,.30,w)
  }else if(part>=1437&&part<1647){
   Y-=.006
   Z-=.010
  }
  // Taper the lower jaw towards the chin and create a broad, low
  // nasal shield. A visible upturn separates the lip from the beard.
  const chin=smooth(.81,1.15,z)*(1-smooth(.36,.495,y))
  Y+=.036*chin
  X*=1-.075*chin
  Z+=.012*disk
  if(part>=430&&part<923){
   const u=(part-430)/493
   Y+=.025*smooth(.46,.97,u)
   X-=.011*smooth(.6,1,u)
   Z-=.032*smooth(.54,.99,u)
  }
  // Build 79: cut in a flank and a recessed plane behind each shoulder.
  // The new scapular and femoral profiles below fill these pockets.
  const toe=part>=3462&&part<3782
  const shift=mix(s>0?-.152:.002,s>0?-.101:-.025,fore)
  const stance=mix(.193,.235,fore)
  if(toe){
   const claw=(part-3462)%80<57,axis=mix(.213,.194,fore)
   const origin=mix(-.414,.422,fore)
   X=stance+(w-axis)*(claw?1.70:1.18)
   Z=origin+(z-origin)*1.38+shift+.041*(1-smooth(.012,.096,y))
   Y=claw?Math.max(0,(y-.021)*1.31):y*1.37
   if(claw)X+=Math.sign(w-axis)*.005
  }else{
   // Bury the old narrow shanks inside the new weight-bearing volumes.
   const sink=(1-smooth(.205,.363,y))*(1-smooth(.475,.602,z))*smooth(.045,.13,w)
   X=mix(X,stance+.40*(w-mix(.213,.194,fore)),sink)
   Z=mix(Z,mix(-.446,.387,fore)+shift*.76+.31*(z-mix(-.46,.38,fore)),sink)
   Y=mix(Y,.337+.37*y,sink)
   const shoulder=bump((Z-.267)/.20),hip=bump((Z+.49)/.21)
   const low=smooth(.21,.388,Y)*(1-smooth(.40,.89,Y))
   X*=1-.18*low*(shoulder+hip)
   Y-=.028*low*bump((Z+.054)/.179)
   Y+=.039*low*bump((Z+.301)/.119)
   Z+=.039*(1-smooth(.40,.70,Y))*smooth(.46,.72,-z)
   // Back line measured from plate 02. The mane drops continuously
   // into the croup instead of terminating in a second hump.
   Y+=.049*smooth(.16,.54,z)*bump((z-.526)/.21)*smooth(.84,1.18,Y)
  }
  // Broad transition from the withers along the back into the rump.
  Y+=smooth(.83,1.24,Y)*(.152*bump((Z+.226)/.278)-.037*bump((Z-.305)/.248))
  if(part>=140&&part<430){Y-=.068;Z-=.028}
  if(part>=2727&&part<3462){X+=.005;Z+=.0015}
  if(part>=0&&part<140){
   X+=.009
   Y-=.012*smooth(.204,.283,X)
  }
  if(part>=430&&part<923){
   const t=(part-430)/493
   Z-=.043*smooth(.17,.74,t)
   Y-=.023*smooth(.14,.85,t)
  }
  p.setXYZ(i,s*X,Y,Z)
 }
 // Comb the existing two- and three-pronged locks. Keep the roots, taper
 // the mid sections and bend the tips with gravity around the shoulder.
 const parent=new Uint16Array(p.count)
 for(let i=0;i<p.count;i++)parent[i]=i
 const find=i=>parent[i]===i?i:(parent[i]=find(parent[i]))
 const tri=g.index.array
 for(let i=0;i<tri.length;i+=3){
  const a=tri[i]
  if(a<left)continue
  parent[find(tri[i+1])]=find(a)
  parent[find(tri[i+2])]=find(a)
 }
 const strand=new Uint8Array(p.count)
 for(let i=left;i<p.count;){
  const key=find(i)
  let end=i+1
  while(end<p.count&&find(end)===key)end++
  const len=end-i
  if(len===10||len===4){
   strand.fill(1,i,end)
   const x=before.getX(i),y=before.getY(i),z=before.getZ(i)
   const mane=smooth(.535,.92,y)*(1-smooth(.76,.88,z))*smooth(-.745,-.43,z)
   const cheek=smooth(.46,.68,z)*(1-smooth(.82,.93,z))*(1-smooth(.68,.80,y))
   const crest=smooth(.766,1.105,y)*(1-smooth(.115,.355,Math.abs(x)))
   const fall=(.089*mane+.061*cheek)*(1-crest)
   const sweep=.140*crest+.035*mane
   for(let j=i+1;j<end;j++){
    const t=len===4?[0,.48,.48,1][j-i]:[0,.41,.41,.41,.59,.59,1,.67,.67,.895][j-i]
    const tip=t*t
    p.setY(j,p.getY(j)-fall*tip+crest*.018*t)
    p.setZ(j,p.getZ(j)-sweep*t)
    // Reduce the flared fan at ear height and leave the cups exposed.
    const ear=smooth(.872,1.04,p.getY(j))*smooth(.17,.24,Math.abs(p.getX(j)))*bump((p.getZ(j)-.60)/.12)
    p.setZ(j,p.getZ(j)-.073*ear*t)
   }
  }
  i=end
 }
 for(let i=0;i<p.count;i++){
  const y=p.getY(i),z=p.getZ(i)
  const crest=smooth(.865,1.27,y)*(1-smooth(.54,.757,z))
  const slope=.096*bump((z+.085)/.257)+.101*bump((z+.237)/.096)
  p.setY(i,y-crest*(slope+.032*smooth(.9,1.38,y)))
 }
 p.needsUpdate=true
 g.computeVertexNormals()
 // Fur islands were authored with a shared normal field, not hard planes.
 for(let i=left;i<p.count;i++)if(strand[i])n.setXYZ(i,normals.getX(i),normals.getY(i),normals.getZ(i))
 g.computeBoundingSphere()
 return fitMotion(T,root,mesh,j,smooth)
}

// Station lofts measured on the side view. Each row gives the height,
// lateral and longitudinal centre, radii, and fraction of foot offset.
// Blend the stance into the weight-bearing shoulder and hip independently.
function sculptStance(T,root,mesh,weigh){
 const front=[
  [.047,.235,.408,.061,.052,1],
  [.086,.235,.395,.095,.098,1],
  [.135,.235,.386,.098,.102,1],
  [.208,.235,.376,.094,.097,.96],
  [.293,.241,.371,.116,.123,.84],
  [.345,.247,.356,.125,.142,.78],
  [.402,.255,.329,.127,.134,.62],
  [.472,.266,.313,.145,.159,.45],
  [.542,.271,.286,.154,.194,.23],
  [.632,.265,.272,.166,.205,.14],
  [.718,.248,.255,.170,.189,.06],
  [.865,.224,.231,.144,.156,0],
  [.995,.181,.196,.055,.09,0]
 ]
 const rear=[
  [.047,.193,-.439,.066,.063,1],
  [.088,.194,-.436,.096,.092,1],
  [.156,.197,-.458,.092,.091,1],
  [.244,.203,-.484,.091,.096,.98],
  [.306,.209,-.493,.109,.113,.94],
  [.353,.214,-.490,.118,.126,.87],
  [.425,.221,-.456,.137,.144,.75],
  [.508,.236,-.434,.173,.191,.54],
  [.598,.244,-.439,.182,.206,.38],
  [.711,.244,-.464,.182,.219,.20],
  [.830,.235,-.478,.160,.192,.08],
  [.931,.190,-.493,.094,.119,0],
  [.972,.14,-.49,.027,.062,0]
 ]
 const brush=[
  [.526,0,-.781,.004,.005,0],
  [.592,0,-.829,.033,.022,0],
  [.676,0,-.834,.047,.038,0],
  [.772,0,-.803,.059,.052,0],
  [.871,0,-.761,.067,.064,0],
  [.971,0,-.674,.065,.068,0],
  [1.011,0,-.572,.048,.036,0]
 ]
 const positions=[],indices=[],colors=[],boneIDs=[],weights=[]
 const hash=k=>{const x=Math.sin(k*23.47)*42563.3;return x-Math.floor(x)}
 function vertex(x,y,z,lum){
  const id=positions.length/3
  positions.push(x,y,z)
  colors.push(lum,lum*.886,lum*.738)
  return id
 }
 function loft(rows,side,shift){
  const tail=rows===brush,N=28,span=rows.length-1
  function sample(t){
   const i=Math.min(span-1,Math.max(0,Math.floor(t))),u=Math.max(0,Math.min(1,t-i))
   const a=rows[Math.max(0,i-1)],b=rows[i],c=rows[i+1],d=rows[Math.min(span,i+2)]
   return b.map((v,j)=>v+.5*u*(c[j]-a[j]+u*(2*a[j]-5*v+4*c[j]-d[j]+u*(3*(v-c[j])+d[j]-a[j]))))
  }
  function section(t,angle,padding=0,drop=0,tone=1){
   const [y,x,z,rx,rz,w]=sample(t)
   const ca=Math.cos(angle),sa=Math.sin(angle)
   const relief=.003*Math.sin(5*angle+.94*y)+.002*Math.sin(7*angle-8*y)
   const px=x*side+ca*(rx+padding+relief)
   const pz=z+w*shift+sa*(rz+padding+relief)
   const lum=tail?.37+.265*y:.322+.513*y-.103*(1-side*ca)*.5
   weigh(boneIDs,weights,tail?'Brush':(rows===front?'F':'H')+(side>0?'R':'L'),y-drop)
   return vertex(px,y-drop,pz,lum*tone)
  }
  // Stations run up the leg, rings around its circumference.
  for(let j=0;j<=span*3;j++){
   const base=positions.length/3
   for(let k=0;k<N;k++){
    const a=base+k,b=base+(k+1)%N
    section(j/3,k*2*Math.PI/N)
    if(j)indices.push(a-N,a,b-N,b-N,a,b)
   }
  }
  // Short downward locks join the leg to the shoulder coat. Their roots
  // are inside the same surface, with free ends past the knee and coronet.
  const bands=tail?7:12
  for(let band=1;band<=bands;band++){
   const count=tail?10:band<4?15:21
   for(let j=0;j<count;j++){
    const seed=band*31+j+(side<0?847:0)
    const angle=(j+.79*hash(seed))*2*Math.PI/count
    const t=(band+.6*hash(seed+51))*span/(bands+1)
    const length=(tail?.93:band<3?.76:1.21)*(.64+.69*hash(seed+99))
    const width=(tail?.33:.217)*(.71+.47*hash(seed+237))
    const bias=hash(seed+857)-.54
    const tint=.91+.19*hash(seed+36)
    const base=positions.length/3
    for(let h=0;h<3;h++){
     const r=h/2,phi=angle+r*bias*.35
     const hw=width*[.62,1,.50][h],depth=[-.008,.008,.012][h]
     for(let edge=-1;edge<=1;edge++){
      section(t-r*length*.73,phi+edge*hw,depth+(edge===0?.005:0),0,tint*(edge===0?1:.939))
     }
     if(h>0)for(let k=0;k<2;k++){
      const a=base+h*3+k
      indices.push(a-3,a-2,a,a,a-2,a+1)
     }
    }
    const tip=section(t-length,angle+bias*.4,.016,.011,tint)
    indices.push(base+6,base+7,tip,base+7,base+8,tip)
   }
  }
 }
 for(const side of [-1,1]){
  loft(front,side,side>0?-.101:-.025)
  loft(rear,side,side>0?-.152:.002)
 }
 loft(brush,1,0)
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geometry.setIndex(indices)
 geometry.computeVertexNormals()
 geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(boneIDs,4))
 geometry.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
 geometry.setAttribute('elderPart',new T.Float32BufferAttribute(new Float32Array(positions.length/3),1))
 const skin=new T.SkinnedMesh(geometry,mesh.material)
 skin.castShadow=mesh.castShadow
 skin.receiveShadow=mesh.receiveShadow
 skin.frustumCulled=false
 skin.bind(mesh.skeleton,mesh.bindMatrix)
 skin.name='乙事主・肩胛、後腿與尾穗'
 root.add(skin)
}

function fitMotion(T,root,mesh,j,smooth){
 const g=mesh.geometry,{position:p,skinIndex:si,skinWeight:sw}=g.attributes
 const bones=mesh.skeleton.bones.slice()
 const eyes=[]
 const move=(name,x,y,z)=>j[name].userData.rest.set(x,y,z)
 move('Neck',0,.838,.352)
 move('Poll',0,.886,.614)
 move('Brush',0,.949,-.696)
 for(const s of [-1,1]){
  const lr=s<0?'L':'R'
  move('Ear'+lr,.222*s,1.064,.624)
  move('Lid'+lr,.165*s,.966,.83)
  const eye=new T.Bone()
  eye.name='Gaze'+lr
  eye.userData.rest=j['Lid'+lr].userData.rest.clone()
  j['Lid'+lr].add(eye)
  eyes.push({s,eye,ear:j['Ear'+lr],lid:j['Lid'+lr]})
  bones.push(eye)
  // The contact solver samples the ground at each distal joint. Match
  // the centres of the split hooves including the stagger of the stance.
  const dzF=s>0?-.101:-.025,dzH=s>0?-.152:.002
  move('F'+lr+'0',s*.235,.697,.327)
  move('F'+lr+'1',s*.235,.462,.242+dzF*.35)
  move('F'+lr+'2',s*.235,.244,.381+dzF)
  move('F'+lr+'3',s*.235,.091,.410+dzF)
  move('H'+lr+'0',s*.193,.685,-.466)
  move('H'+lr+'1',s*.193,.458,-.316+dzH*.40)
  move('H'+lr+'2',s*.193,.254,-.484+dzH)
  move('H'+lr+'3',s*.193,.088,-.427+dzH)
 }
 // A separate sole pivots below the distal joint. The regular seat()
 // pass is free to finish the ankle IK after the animal pose.
 const soles=['FL','FR','HL','HR'].map(name=>{
  const foot=j[name+'3'],sole=new T.Bone()
  sole.name=name+'Sole'
  sole.userData.rest=foot.userData.rest.clone().setY(0)
  foot.add(sole)
  bones.push(sole)
  return sole
 })
 const up=new T.Vector3(0,1,0),normal=new T.Vector3()
 const ids=Object.fromEntries(bones.map((b,i)=>[b.name,i]))
 for(const b of bones){
  b.position.copy(b.userData.rest)
  if(b.parent.isBone)b.position.sub(b.parent.userData.rest)
  b.rotation.set(0,0,0)
  b.scale.set(1,1,1)
 }
 // Bones were authored in local mesh units. The root already carries the
 // world scale, so derive each inverse from its local rest coordinates.
 const inverse=bones.map(b=>{
  const p=b.userData.rest
  return new T.Matrix4().makeTranslation(-p.x,-p.y,-p.z)
 })
 mesh.bind(new T.Skeleton(bones,inverse),new T.Matrix4())
 function weigh(indices,weights,name,y){
  let lo,hi,t
  if(name==='Brush'){
   lo=ids.Brush;hi=ids.Chest;t=smooth(.788,.986,y)
  }else if(y<.17){
   lo=ids[name+'Sole'];hi=ids[name+'2'];t=smooth(.084,.17,y)
  }else if(y<.34){
   lo=ids[name+'2'];hi=ids[name+'1'];t=smooth(.17,.34,y)
  }else if(y<.547){
   lo=ids[name+'1'];hi=ids[name+'0'];t=smooth(.34,.547,y)
  }else{
   lo=ids[name+'0'];hi=ids.Chest;t=smooth(.547,.768,y)
  }
  indices.push(lo,hi,0,0)
  weights.push(1-t,t,0,0)
 }
 const indices=[],weights=[],surfaces=new Float32Array(p.count)
 for(let i=0;i<p.count;i++){
  const part=i<19555||i>=27155?-1:(i-19555)%3800
  const lr=p.getX(i)<0?'L':'R'
  const dominant=bones[si.getX(i)].name
  // 0 coat, 1 ivory, 2 lids, 3 iris, 4 pupil, 5 glint,
  // 6 wet muzzle, 7 hoof, 8 pinna.
  if(part>=430&&part<923)surfaces[i]=1
  else if(part>=2727&&part<3462)surfaces[i]=part>=3415?5:part>=3347?4:part>=3233?3:2
  else if(i>=27155&&i<27549)surfaces[i]=6
  else if(part>=3462&&part<3782)surfaces[i]=7
  else if(part>=0&&part<140)surfaces[i]=8
  if(part>=3462&&part<3782){
   indices.push(ids[(part<3622?'F':'H')+lr+'Sole'],0,0,0);weights.push(1,0,0,0)
  }else if(part>=3347&&part<3462){
   indices.push(ids['Gaze'+lr],0,0,0);weights.push(1,0,0,0)
  }else if((i<19555||i>=28461)&&/^[FH][LR]/.test(dominant)&&p.getY(i)<.49){
   // Pull the tucked-away original shanks with the overlying thigh,
   // preventing the old ankle from escaping on the swing stroke.
   weigh(indices,weights,dominant.slice(0,2),p.getY(i))
  }else{
   indices.push(si.getX(i),si.getY(i),si.getZ(i),si.getW(i))
   weights.push(sw.getX(i),sw.getY(i),sw.getZ(i),sw.getW(i))
  }
 }
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4))
 g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
 g.setAttribute('elderPart',new T.Float32BufferAttribute(surfaces,1))
 mesh.material=ivoryPelt(mesh.material)
 sculptStance(T,root,mesh,weigh)
 const {Neck,Poll,Brush}=j
 // Layer over the fresh herd pose. No frame-to-frame integration, so
 // skipped frames and the ordinary terrain stance still share one clock.
 return function animateElder(t,alert,glance,pace,travel,look=0,legs){
  // gait() computes this frame's world-space print before pose() and
  // seat(). Sample at that print, never at a previous bone matrix.
  const ca=Math.cos(root.rotation.y),sa=Math.sin(root.rotation.y)
  for(let k=0;k<soles.length;k++){
   const print=legs?.[k].print,sole=soles[k]
   if(!print){sole.quaternion.identity();continue}
   const {x,z}=print
   const dx=height(x+.50,z)-height(x-.50,z)
   const dz=height(x,z+.50)-height(x,z-.50)
   const weight=(1-.74*smooth(.001,.07,print.lift))*Math.min(1,.34/Math.max(.001,Math.hypot(dx,dz)))
   normal.set((sa*dz-ca*dx)*weight,1,-(sa*dx+ca*dz)*weight).normalize()
   sole.quaternion.setFromUnitVectors(up,normal)
  }
  const phase=Math.PI*2*travel,step=Math.sin(phase)*pace
  const watch=Math.max(-1,Math.min(1,look*1.83))
  const search=.5+.5*Math.sin(1.12*t-.34)
  const sniff=search**10*(1-.77*pace)
  const focus=.44+.56*alert
  const blink=Math.max(0,Math.sin(t*1.315-.72))**137
  const gaze=watch*focus+.122*Math.tanh(6*Math.sin(t*1.68))*(1-alert)
  for(const {s,eye,lid,ear} of eyes){
   // Move the iris over the tangent plane of the curved cornea. Its
   // highlight is on the same joint rather than drifting separately.
   eye.position.set(.0041*gaze,.0014*sniff-.0025*alert,-s*.0025*gaze)
   lid.scale.y=(.95+.05*alert)*(1-.95*blink)
   const orient=Math.max(0,s*watch)
   const twitch=Math.max(0,Math.sin(t*1.62+s*1.09))**22
   ear.rotation.y=.28*glance+s*(.083*Math.sin(t*1.28+s)-.24*orient*focus)
   ear.rotation.x=-.14*alert+.29*twitch+.037*step
   ear.rotation.z=s*(.122*alert-.104+.145*twitch+.09*orient)
  }
  // A restrained sniff precedes chin lift. Avoid amplifying the global
  // yaw already tested by the forest path-clearance controller.
  Neck.rotation.x=.66*Neck.rotation.x-.047*sniff+.018*pace*Math.cos(phase*2)
  Poll.rotation.x=.57*Poll.rotation.x-.026*sniff+.018*alert
  Poll.rotation.z=Poll.rotation.z*.41-.026*watch*alert+.017*step
  Brush.rotation.x=.063+.048*Math.sin(phase*2-.31)*pace+.035*Math.sin(t*2.05)
  Brush.rotation.y*=.62
  Brush.rotation.z=.124*Math.sin(phase-.84)*pace+.088*Math.sin(t*2-.23)+.188*Math.max(0,Math.sin(t*1.06))**9
 }
}

function ivoryPelt(base){
 const material=base.clone()
 material.customProgramCacheKey=()=> 'IvoryChief-fibres81'
 material.onBeforeCompile=program=>{
  // Keep the game's grazing-angle sheen and light response. Sample
  // directional grain in rest space so the coat never swims under motion.
  base.onBeforeCompile(program)
  program.vertexShader='attribute float elderPart; varying float surface81;\n'+
   program.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n surface81=elderPart;')
  program.fragmentShader='varying float surface81;\n'+program.fragmentShader
   .replace('float hue52=1.0;','float hue52=1.0-step(.5,surface81); hair52*=hue52;')
   .replace('#include <clearcoat_normal_fragment_begin>',`
    if(surface81<.5){
     // The crest sweeps back, cheek hair falls, pastern hair hangs down.
     float outer=smoothstep(.88,1.27,p.y)*(1.-smoothstep(.44,.80,p.z));
     float micro=1.-smoothstep(.003,.016,width52);
     vec3 strand=vec3(p.x*207.,p.y*mix(41.,246.,outer),p.z*mix(242.,38.,outer));
     strand.x+=3.3*brush;
     float nap=fibre52(strand)+.41*fibre52(strand*2.06);
     float comb=(.21*micro*nap+.052*brush)*hair52;
     diffuseColor.rgb*=vec3(1.,1.012,1.036)*(1.+comb);
     roughnessFactor=.913-.067*sheen;
    }else if(surface81<1.5){
     float line=fibre52(p*vec3(61.,310.,83.));
     diffuseColor.rgb*=vec3(.99,.982,.953)*(1.+.056*line);
     roughnessFactor=.485+.04*line;
    }else if(surface81>=2.5&&surface81<5.5){
     roughnessFactor=.223;
     if(surface81<3.5)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.399,.43),.49);
     else if(surface81<4.5)diffuseColor.rgb*=vec3(.46,.59,.7);
     else totalEmissiveRadiance+=vec3(.32,.34,.35);
    }else if(surface81>=5.5&&surface81<6.5){
     diffuseColor.rgb*=vec3(1.02,1.16,1.26)*(1.+.095*fibre52(p*296.));
     roughnessFactor=.47;
    }else{
     roughnessFactor=surface81<7.5?.68:.84;
    }
    #include <clearcoat_normal_fragment_begin>
   `)
 }
 return material
}
