// RedRunner only. Refit the skin from Woods49 in its own bind coordinates.
// Both the forest animal and the saddle controller already own this one mesh.
// No second animal, skeleton, animation clock, asset fetch or extra draw.
import * as T from '../vendor/three.module.min.js'
const {sin,cos,abs,exp,pow,PI,min,max,sqrt}=Math,TAU=2*PI
const v=(...a)=>new T.Vector3(...a),colour=c=>new T.Color(c)
const ease=(a,b,t)=>{const f=min(1,max(0,(t-a)/(b-a)));return f*f*(3-2*f)}
const bell=t=>exp(-t*t)
const both=[-1,1]
const FUR=0,HORN=1,EYE=2,NOSE=3,WOOL=4,HIDE=5,BRASS=6,HOOF=7

// Pigment, nap and polish are separate. The fibres follow skin coordinates
// before skinning, with a screen footprint cutoff for the distant animal.
function runnerMaterial(){
 const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.88})
 m.name='雅克鹿・赭毛、棉織與皮革'
 m.customProgramCacheKey=()=> 'runner77-pelt-v1'
 m.onBeforeCompile=s=>{
  s.vertexShader='attribute float surface77;varying vec4 coat77;\n'+s.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\ncoat77=vec4(position,surface77);')
  s.fragmentShader=`varying vec4 coat77;
   float seed77(vec2 p){
    vec3 f=fract(p.xyx*vec3(.1031,.103,.0973));
    f+=dot(f,f.yzx+33.33);
    return fract((f.x+f.y)*f.z);
   }
   float grain77(vec2 p){
    vec2 a=floor(p),t=fract(p);
    t=t*t*(3.-2.*t);
    return mix(mix(seed77(a),seed77(a+vec2(1.,0.)),t.x),
               mix(seed77(a+vec2(0.,1.)),seed77(a+vec2(1.)),t.x),t.y)-.5;
   }
  `+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   vec3 p=coat77.xyz;
   float surface=coat77.w;
   float footprint=length(fwidth(p));
   float near77=1.-smoothstep(.0014,.008,footprint);
   float glancing=1.-abs(dot(normal,normalize(vViewPosition)));
   if(surface<.5){
    float neck=smoothstep(.225,.538,p.z)*smoothstep(.92,1.37,p.y);
    float brow=smoothstep(1.316,1.487,p.y)*smoothstep(.662,.864,p.z);
    float down=max(1.-smoothstep(.48,.93,p.y),smoothstep(.26,.66,neck));
    float jaw=smoothstep(.75,.913,p.z);
    vec2 uv=vec2(p.z+.58*abs(p.x),p.y);
    float coat=grain77(uv*32.);
    vec2 flow=normalize(mix(vec2(1.,.22+.19*sin(10.*p.z)),vec2(.37,1.),down));
    flow=normalize(mix(flow,vec2(.822,-.51+.13*brow),jaw));
    vec2 f=(uv+.0037*vec2(coat,grain77(uv.yx*42.)))*388.;
    float fibre=grain77(f)*.38;
    fibre+=.21*(grain77(f+flow)+grain77(f-flow))+.10*(grain77(f+flow*2.)+grain77(f-flow*2.));
    float breast=smoothstep(.42,.635,p.z)*(1.-smoothstep(.047,.121,abs(p.x)))*(1.-jaw);
    float bib=grain77(vec2((p.x+.013*coat)*449.,p.y*65.));
    fibre=mix(fibre,bib,breast*.8);
    diffuseColor.rgb*=1.+.116*coat+near77*.531*fibre;
    roughnessFactor=.89;
    normal=normalize(normal+.061*near77*vec3(fibre,coat,-fibre));
    totalEmissiveRadiance+=diffuseColor.rgb*(.066+.189*pow(glancing,3.));
   }else if(surface<1.5){
    float groove=grain77(vec2(p.x*384.,p.y*29.+p.z*31.));
    diffuseColor.rgb*=1.+.182*near77*groove;
    roughnessFactor=.58-.074*groove;
   }else if(surface<2.5){
    roughnessFactor=.27;
    totalEmissiveRadiance+=diffuseColor.rgb*.11;
   }else if(surface<3.5){
    diffuseColor.rgb*=1.+.26*near77*grain77(p.xy*482.);
    roughnessFactor=.51;
   }else if(surface<4.5){
    vec2 yarn=vec2(p.z,p.y+p.x*.48)*193.;
    float nap=sin(yarn.x*3.14)*cos(yarn.y*3.14);
    vec2 weave=vec2(p.z,p.y+p.x*.29)*14.;
    vec2 diamond=fract(vec2(weave.x+weave.y,weave.x-weave.y));
    float quilting=1.-smoothstep(.015,.096,min(diamond.x,diamond.y));
    diffuseColor.rgb*=1.-.185*quilting*(1.-smoothstep(.003,.016,footprint));
    diffuseColor.rgb*=1.+near77*(.116*nap+.086*grain77(yarn));
    roughnessFactor=.95;
   }else if(surface<5.5){
    diffuseColor.rgb*=1.+near77*.19*grain77((p.xy+p.z*.64)*281.);
    roughnessFactor=.623;
   }else if(surface<6.5){
    roughnessFactor=.395;
    metalnessFactor=.38;
   }else roughnessFactor=.572;
  `)
 }
 return m
}

// A single indexed surface retains the original bones, including the two lids.
// Build once on the first approach to the animal. No geometry work during play.
function runnerSkin(mesh){
 const source=mesh.geometry,attr=source.attributes,P=attr.position,I=attr.skinIndex,W=attr.skinWeight
 const bones=mesh.skeleton.bones,keys=new Map(bones.map((o,i)=>[o.name,i]))
 const xyz=[],rgb=[],skin=[],weights=[],tags=[],indices=[]
 const vertex=(p,c,tag,bone,sourceVertex=-1)=>{
  const n=tags.length
  xyz.push(p.x,p.y,p.z);rgb.push(c.r,c.g,c.b);tags.push(tag)
  if(sourceVertex<0){
   skin.push(keys.get(bone),0,0,0);weights.push(1,0,0,0)
  }else for(let j=0;j<4;j++){
   skin.push(I.getComponent(sourceVertex,j));weights.push(W.getComponent(sourceVertex,j))
  }
  return n
 }
 // The sculpt is the first connected skin. The first separate piece is EarL.
 // Keep the actual hoof vertices too, including the cleft and the heel joints.
 let end=0
 while(end<P.count&&I.getX(end)!==keys.get('EarL'))end++
 if(end!==14589||source.name!=='RedRunner')throw Error('雅克鹿底模版本不符')
 const map=new Int32Array(P.count).fill(-1)
 const russet=colour(0xb35726),cream=colour(0xffe2ba),dark=colour(0x412a26),tan=colour(0xc37138)
 const pale=colour(0xf2c68e),socket=colour(0x653016)
 for(let i=0;i<P.count;i++){
  const pos=v().fromBufferAttribute(P,i)
  let {x,y,z}=pos,u=abs(x)
  if(i>=end){
   if(!/^[FH][LR]3$/.test(bones[I.getX(i)].name))continue
   const c=colour(0x342624).lerp(colour(0x65504b),ease(.08,.017,y)*.82)
   map[i]=vertex(pos,c,HOOF,null,i);continue
  }
  // Round the withers into the poll and shoulder. Preserve the under-saddle
  // patch, four limbs and the collision envelope at the feet.
  const back=ease(.999,1.294,y)*ease(.712,.505,z)*ease(.127,.276,z)
  const haunch=ease(.985,1.226,y)*ease(-.303,-.517,z)
  const cheek=bell((y-1.494)/.043)*bell((z-.819)/.058)
  const muzzle=ease(.795,1.018,z)*ease(1.207,1.285,y)
  pos.z-=back*(.027*bell((y-1.414)/.101)+.012*bell((y-1.31)/.068))
  pos.y+=.033*haunch+.031*back*bell((z-.277)/.123)
  pos.y+=.033*bell((z-.86)/.105)*ease(1.401,1.255,y)*ease(1.184,1.254,y)
  pos.y-=.021*bell((z-.942)/.078)*ease(1.359,1.468,y)
  pos.x*=1-.084*cheek-.106*muzzle+.034*back-.14*bell((z-.848)/.042)*bell((y-1.5)/.05)
  const bib=ease(.102,.043,u)*ease(.482,.604,z)*ease(.822,1.109,y)*ease(1.525,1.401,y)
  const throat=ease(.582,.756,z)*ease(1.5,1.286,y)*ease(1.118,1.299,y)
  const mouth=ease(.768,.959,z)*ease(1.457,1.339,y+.237*(z-.948))
  const belly=ease(.856,.723,y)*ease(.615,.727,y)*ease(.528,.228,abs(z))
  const chest=ease(.126,.047,u)*ease(.311,.512,z)*ease(1.023,.794,y)
  const haunchLining=ease(.204,.028,u)*ease(.23,.42,-z)*ease(1.018,.735,y)*ease(.371,.659,y)
  const c=russet.clone().lerp(tan,.23+.144*cos(4.61*y+2.18*z)+.137*bell((z-.889)/.066))
  c.multiplyScalar(.917+.086*ease(.751,1.25,y)+.071*sin(13*y+z*11)*cos(29*u))
  c.lerp(cream,max(.983*bib,.91*throat,.984*mouth,.881*belly,.912*chest,.832*haunchLining))
  c.lerp(pale,.94*bell((y-1.534)/.018)*bell((z-.82)/.069)*ease(.051,.098,u))
  c.lerp(socket,.81*bell((y-1.495)/.034)*bell((z-.818)/.058)*ease(.052,.092,u))
  c.lerp(dark,ease(.531,.327,y))
  c.multiplyScalar(.984+.032*sin(43*x+59*z+34*y))
  map[i]=vertex(pos,c,FUR,null,i)
 }
 const index=source.index.array
 for(let j=0;j<index.length;j+=3){
  const a=map[index[j]],b=map[index[j+1]],c=map[index[j+2]]
  if(a>=0&&b>=0&&c>=0)indices.push(a,b,c)
 }
 const faceTriangles=[]
 for(let k=0;k<indices.length;k+=3){
  const i=3*indices[k]
  if(xyz[i+1]>1.211&&xyz[i+2]>.699&&xyz[i]>-.048)faceTriangles.push(i,3*indices[k+1],3*indices[k+2])
 }
 // Project the mouth onto the fitted muzzle instead of crossing the jaw
 // with a chord. The brow and nose are then built in the same local space.
 function surfaceX(y,z){
  let outer=0
  for(let k=0;k<faceTriangles.length;k+=3){
   const i=faceTriangles[k],j=faceTriangles[k+1],l=faceTriangles[k+2]
   const ay=xyz[i+1],az=xyz[i+2],by=xyz[j+1]-ay,bz=xyz[j+2]-az,cy=xyz[l+1]-ay,cz=xyz[l+2]-az
   const d=by*cz-cy*bz
   if(abs(d)<1e-10)continue
   const u=((y-ay)*cz-(z-az)*cy)/d,w=((z-az)*by-(y-ay)*bz)/d
   if(u>=0&&w>=0&&u+w<=1)outer=max(outer,xyz[i]*(1-u-w)+xyz[j]*u+xyz[l]*w)
  }
  return outer
 }
 function grid(n,m,closed,tag,bone,point){
  const start=tags.length,w=closed?n:n+1
  for(let j=0;j<=m;j++)for(let i=0;i<w;i++){
   const [p,c]=point(i/n,j/m,j)
   vertex(p,c,tag,bone)
   if(j&&(i||closed)){
    const a=start+(j-1)*w+(i||w)-1,b=start+(j-1)*w+i
    indices.push(a,b,b+w,a,b+w,a+w)
   }
  }
 }
 // Parallel transport prevents the strap or horn cross-section flipping
 // when its tangent passes the vertical. 'strap' gives a rounded flat edge.
 function sweep(bone,tag,path,n,k,axis,radii,paint,strap=false){
  const frames=[]
  let U=v(...axis).normalize()
  for(let j=0;j<=n;j++){
   const t=j/n,p=path(t),d=path(min(t+.001,1)).sub(path(max(t-.001,0))).normalize()
   U=U.clone().addScaledVector(d,-U.dot(d)).normalize()
   const B=v().crossVectors(d,U)
   frames.push({p,U,B})
  }
  const edge=t=>strap?Math.sign(t)*abs(t)**.44:t
  grid(k,n,true,tag,bone,(u,t,j)=>{
   const {p,U,B}=frames[j],a=TAU*u,r=radii(t)
   return [p.clone().addScaledVector(U,edge(cos(a))*r[0]).addScaledVector(B,edge(sin(a))*r[1]),paint(t,a)]
  })
 }
 function cord(bone,tag,pts,r,c,n=18,k=7,axis=[1,0,0]){
  const curve=new T.CatmullRomCurve3(pts.map(p=>v(...p)))
  const colour0=colour(c)
  sweep(bone,tag,t=>curve.getPoint(t),n,k,axis,()=>[r,r],()=>colour0)
 }
 function bead(bone,tag,p,r,c,n=12,k=7){
  const pigment=colour(c)
  grid(n,k,true,tag,bone,(u,t)=>{
   const a=TAU*u,h=PI*(.0005+.999*t),w=sin(h)
   return [v(p[0]+r[0]*w*cos(a),p[1]+r[1]*cos(h),p[2]+r[2]*w*sin(a)),pigment]
  })
 }
 for(const s of both){
  const side=s<0?'L':'R',ear='Ear'+side,lid='Lid'+side
  // Paired, swept-back horns. Growth ridges belong to the taper rather
  // than to separate intersecting rings. Tips turn inwards in front view.
  const horn=t=>v(s*(.069+.314*t-.158*t*t-.139*t**5),
   1.567+.837*t-.447*t**2.34,.704-.361*t-.374*t*t+.067*t**3)
  const ring=t=>cos(TAU*(11.6*t+5.7*t*t))
  sweep('Poll',HORN,horn,96,14,[1,0,0],t=>{
   const r=.0008+.0445*(1-t**1.43)*(1+.034*ring(t)*ease(.91,.47,t))
   return [r*.968,r]
  },(t,a)=>colour(0x463632).multiplyScalar(.944+.278*ring(t)*ease(.939,.61,t)+.043*sin(4*a+11*t)))
  // A continuous folded shell gives the ear a cupped interior, a turned
  // outer margin, a warm back and a pointed, slightly swept tip.
  grid(22,17,true,FUR,ear,(u,t)=>{
   const a=TAU*u,lobe=sin(PI*t)**.814,w=(.051*lobe+.018*(1-t)+.0007)
   const b=w*cos(a),front=sin(a)
   const x=.081+.21*t+.009*sin(PI*t)-.602*b
   const y=1.542+.132*t+.012*sin(PI*t)+.802*b
   const z=.733-.142*t+.024*sin(PI*t)+.412*b+w*(.647*front-.631*max(0,front)**4)
   const inner=ease(.361,.729,front)*ease(.962,.787,t)*ease(.063,.253,t)
   const c=colour(0x89431e).lerp(russet,.41+.18*sin(7*t))
   c.lerp(cream,inner*(.785+.15*cos(a*8+t*7)))
   return [v(s*x,y,z),c]
  })
  // The lid bone compresses the whole aperture about its real centre.
  // The dark lash, amber iris and glints stay together through the blink.
  const eyePt=(u,w)=>{
   const h=max(0,1-u*u-w*w)
   const y=1.496+.028*w+.004*u,z=.82-.039*u+.009*h
   return v(s*(surfaceX(y,z)+.0021+.021*h),y,z)
  }
  grid(30,13,true,EYE,lid,(a,t)=>{
   const r=.001+.999*t,u=cos(a*TAU)*r,w=sin(a*TAU)*r*(1-.31*abs(u)**2.17)
   const R=sqrt(((u+.075)/.882)**2+((w-.031)/1.109)**2)
   const c=colour(0x1a1411).lerp(colour(0x93512c),ease(.417,.72,R)*ease(1.11,.774,R)*(.83-.28*w))
   c.lerp(colour(0x21130e),ease(.79,.993,r))
   return [eyePt(u,w),c]
  })
  for(const upper of both){
   const lidPath=t=>eyePt(2*t-1,upper*pow(sin(PI*t),.71))
   sweep(lid,EYE,lidPath,18,7,[0,1,0],t=>{
    const r=(upper>0?.0067:.0045)*(.11+.89*sin(PI*t)**.58)
    return [r,.84*r]
   },()=>colour(upper>0?0x2d180f:0x643722))
  }
  const glint=eyePt(-.22,.419)
  bead(lid,EYE,[glint.x+s*.002,glint.y,glint.z+.0018],[.0046,.0053,.0046],0xfff5dc,10,6)
  const light=eyePt(.378,-.305)
  bead(lid,EYE,[light.x+s*.0016,light.y,light.z+.0014],[.0021,.0021,.0021],0xd59762,8,4)
  // Slight crease below the lower lip. Follow the muzzle's varying width.
  const lip=[]
  for(let l=0;l<=16;l++){
   const t=l/16,y=1.303+.008*(1-t)**2+.004*t**4,z=.941+.108*t
   const x=surfaceX(y,z)
   if(x>.002)lip.push([s*(x+.001),y,z])
  }
  lip.push([0,1.307,1.058])
  cord('Poll',NOSE,lip,.00277,0x68442f,24,6,[0,1,0])
 }
 // A shallow triangular wet nose with two recessed, upward-sloping nares.
 grid(28,16,true,NOSE,'Poll',(t,h)=>{
  const a=t*TAU,u=cos(a),z=sin(a),w=sin(PI*(.001+.998*h)),b=cos(PI*h)
  const x=.049*w*u*(1+.384*b)
  return [v(x,1.35+.032*b+.005*abs(u)*w,1.047+.033*w*z-.008*u*u*w),
   colour(0x2d2220).lerp(colour(0x584843),ease(.29,.962,b)*.79)]
 })
 for(const s of both){
  grid(16,6,true,NOSE,'Poll',(u,t)=>{
   const x=.014*cos(TAU*u)*t,y=.0078*sin(TAU*u)*t
   return [v(s*(.025+x),1.351+y+.47*x,1.076-.349*x-.063*y+.0016*(t-.43)**2),
    colour(0x110c0b).lerp(colour(0x493536),ease(.71,.98,t))]
  })
 }
 cord('Poll',NOSE,[[0,1.337,1.073],[0,1.323,1.067],[0,1.306,1.058]],.00222,0x49291e,9,6)
 // Keep the root under the croup. The outside remains rust-coloured and
 // only the lower brush and inner fringe carry the pale markings.
 grid(32,18,true,FUR,'Brush',(u,t)=>{
  const a=TAU*u,fade=sin(PI*(.004+.992*t))**.729
  const r=(.085-.018*t)*fade*(1+.075*sin(a*7+.8*t))
  const x=r*sin(a)+.008*t*t
  const y=1.182-.323*t**1.42+.023*cos(9*a+2*t)*fade*t
  const z=-.532-.213*(1-(1-t)**3)+.022*t**4+r*cos(a)*.937
  const tip=ease(.471,.773,t+.11*cos(a)+.056*sin(7*a+.81*t))
  return [v(x,y,z),colour(0xa74e24).lerp(cream,tip)]
 })
 const brass=0xbc8545
 function belt(pts,axis,width,depth,tint=0x6c422b,n=26){
  const curve=new T.CatmullRomCurve3(pts.map(p=>v(...p)))
  sweep('Chest',HIDE,t=>curve.getPoint(t),n,12,axis,()=>[width,depth],
   (t,a)=>colour(tint).multiplyScalar(.74+.28*abs(sin(a))+.079*cos(4*a)),true)
 }
 // A single pad around the back. The side binding follows the rolled corners.
 const pad=(u,t)=>{
  const a=(u-.5)*3.055,b=2*t-1,corner=abs(u*2-1)**8*abs(b)**8
  const r=.259+.018*ease(.56,1,t)+.045*ease(.34,0,t)
  return v(r*sin(a),.977+(.324+.021*b**4)*cos(a)+.01*b**4+.021*corner,
   -.362+.525*t-.017*corner*b)
 }
 grid(36,24,false,WOOL,'Chest',(u,t)=>{
  const outer=min(u,1-u)<.026||min(t,1-t)<.038
  return [pad(u,t),colour(outer?0xc8a377:0x344c65)]
 })
 for(const s of both){
  const edge=s<0?0:1
  for(const [fn,axis] of [[t=>pad(edge,t),[0,1,0]],[t=>pad(t,edge),[0,0,1]]]){
   sweep('Chest',WOOL,fn,24,8,axis,()=>[.015,.012],(t,a)=>colour(0xd3b082).multiplyScalar(.9+.083*sin(78*t+a)))
  }
  // Narrow cream couching. The recurring diamond weave is confined to denim.
  const thread=t=>pad(edge-s*.033,t).add(v(s*.002,0,0))
  sweep('Chest',WOOL,thread,32,5,[0,1,0],()=>[.0028,.0028],()=>colour(0xcfad77))
  // Reinforced leather seat: its centre stays at y=1.326 over z=-.079.
  const seat=(u,t)=>{
   const q=t*2-1,w=.211-.012*sin(PI*t),z=-.342+.474*t
   return v(s*u*w,1.326+.043*q**4-.094*u**2.37+.008*q*u,z)
  }
  grid(10,18,false,HIDE,'Chest',(u,t)=>[seat(u,t),colour(0x6a402c).multiplyScalar(.88+.082*cos(6*t))])
  sweep('Chest',HIDE,t=>seat(1,t),24,9,[0,1,0],()=>[.021,.019],()=>colour(0x4d2d22))
  for(const t of [0,1]){
   const path=u=>seat(u,t)
   sweep('Chest',HIDE,path,14,10,[0,0,1],u=>[.022,.024-.008*u],()=>colour(0x513326))
  }
  const handle=[[.102,1.361,.12],[.081,1.426,.134],[.046,1.438,.13],[.017,1.407,.127]]
  cord('Chest',BRASS,handle.map(([x,y,z])=>[x*s,y,z]),.011,brass,16,8,[0,0,1])
  // Leather girth wrapping beneath the belly and lying outside the pad.
  const girth=[[.092,1.365,.102],[.143,1.302,.095],[.216,1.205,.084],[.27,1.105,.082],
   [.287,1.005,.082],[.278,.936,.082],[.245,.808,.08],[.157,.708,.079],[.081,.669,.077],[0,.651,.077]]
  belt(girth.map(([x,y,z])=>[s*x,y,z]),[0,0,1],.031,.011)
  for(const side of both){
   const seam=girth.map(([x,y,z])=>[s*(x+.011),y,z+.023*side])
   cord('Chest',HIDE,seam,.0021,0xaa7646,28,5,[0,0,1])
  }
  const frontBelt=[[.12,1.345,.146],[.166,1.266,.193],[.218,1.202,.262],[.251,1.143,.347],
   [.268,1.075,.422],[.228,1.013,.509],[.164,.971,.572],[.087,.94,.616],[.036,.925,.633]]
  belt(frontBelt.map(([x,y,z])=>[s*x,y,z]),[0,1,0],.027,.01,0x6d402a)
  for(let k=0;k<3;k++){
   const [x,y,z]=frontBelt[[2,5,7][k]]
   bead('Chest',BRASS,[s*(x+.009),y,z+.006],[.009,.01,.009],brass,8,5)
  }
  // One brass buckle, tongue and keeper behind the elbow.
  const buckle=[[.27,.871,.04],[.279,.9,.04],[.289,.944,.04],[.289,.947,.082],
   [.289,.944,.124],[.281,.9,.124],[.272,.871,.124],[.27,.868,.082],[.27,.871,.04]]
  cord('Chest',BRASS,buckle.map(([x,y,z])=>[s*(x+.009),y,z]),.0072,brass,28,7)
  cord('Chest',BRASS,[[s*.297,.947,.082],[s*.295,.921,.082],[s*.288,.898,.082]],.0046,brass,8,6,[0,0,1])
  belt([[s*.214,1.199,-.122],[s*.268,1.1,-.119],[s*.292,.965,-.112],[s*.291,.872,-.107]],[0,0,1],.016,.008,0x583322)
  const loop=[[.291,.887,-.104],[.294,.83,-.151],[.293,.78,-.149],[.292,.778,-.063],[.292,.832,-.062],[.291,.887,-.104]]
  cord('Chest',BRASS,loop.map(([x,y,z])=>[x*s,y,z]),.0065,brass,26,7)
 }
 const ring=t=>v(.044*sin(t*TAU),.906+.044*cos(t*TAU),.641+.006*cos(t*TAU))
 sweep('Chest',BRASS,ring,30,8,[0,0,1],()=>[.009,.009],()=>colour(brass))
 belt([[0,.883,.65],[0,.826,.62],[0,.753,.559],[0,.694,.461],[0,.666,.321],[0,.65,.078]],[1,0,0],.031,.009)
 bead('Chest',BRASS,[0,.84,.64],[.007,.007,.006],brass)
 const shape=new T.BufferGeometry()
 shape.name='RedRunner'
 for(const [key,array,width] of [['position',xyz,3],['color',rgb,3],['skinWeight',weights,4],['surface77',tags,1]]){
  shape.setAttribute(key,new T.Float32BufferAttribute(array,width))
 }
 shape.setAttribute('skinIndex',new T.Uint16BufferAttribute(skin,4))
 shape.setIndex(indices)
 shape.computeVertexNormals()
 shape.computeBoundingBox();shape.computeBoundingSphere()
 return shape
}

export function dressRunner(mesh,j){
 mesh.geometry=runnerSkin(mesh)
 mesh.material=runnerMaterial()
 return (f,alert,glance,pace,travel)=>{
  // The ears orient independently before the neck has finished turning.
  // The original pose supplies head, eyelid, foot and chest motion.
  for(const s of both){
   const ear=s<0?j.EarL:j.EarR
   ear.rotation.x+=.063*sin(2.82*f+s*1.07)-.026*pace*sin(2*TAU*travel-.42)
   ear.rotation.y=.47*glance+.063*s*alert+.078*s*sin(1.78*f+s)
   ear.rotation.z-=.095*s*alert
  }
  j.Brush.rotation.x=-.046+.082*alert+.046*sin(4.1*f)+.068*pace*sin(2*TAU*travel-.92)
  j.Brush.rotation.y*=.46
 }
}
