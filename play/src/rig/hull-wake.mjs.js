import {wakeLace} from './wake-lace.mjs.js'
import {southernLight} from '../../tides.mjs.js'
import {waterY} from '../../atlas.mjs.js'

// A finite history of water displaced by the travelling hull. Tangent
// and breadth belong to each past sample: stopping, yawing or changing
// course must not rotate the wake that was left behind in the bay.
const sat=q=>Math.max(0,Math.min(1,q))
const ease=x=>x*x*(3-2*x)
export function hullWake(T,scene,ground,spray=null){
 const N=55,lanes=3,bands=5,life=3.36
 const v=new T.BufferAttribute(new Float32Array(N*lanes*bands*3),3).setUsage(T.DynamicDrawUsage)
 const c=new T.BufferAttribute(new Float32Array(N*lanes*bands*4),4).setUsage(T.DynamicDrawUsage)
 const idx=[],trail=Array.from({length:N},()=>({}))
 for(let n=0;n<lanes;n++)for(let i=1;i<N;i++)for(let j=0;j<bands-1;j++){
  const a=(n*N+i)*bands+j
  idx.push(a-bands,a,a+1,a-bands,a+1,a+1-bands)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',v);g.setAttribute('color',c);g.setIndex(idx)
 const {material:mat,stamp}=wakeLace(T,g,v.count)
 const m=new T.Mesh(g,mat)
 m.name='城堡・船舷與尾流';m.visible=false;m.frustumCulled=false;m.renderOrder=7
 scene.add(m);scene.userData.hullWake52=true
 const ocean=scene.userData.surface52?.material
 if(ocean?.uniforms?.tm&&ocean.uniforms.depthMap){
  // Follow the same swell, clock, shoals and lee as currentVertex in tides.mjs.
  // The deposited XZs stay in the water frame, including when the hull stops.
  const lace=mat.onBeforeCompile
  mat.onBeforeCompile=shader=>{
   lace(shader)
   shader.uniforms.tm=ocean.uniforms.tm
   shader.uniforms.depthMap=ocean.uniforms.depthMap
   shader.vertexShader=`uniform float tm;uniform sampler2D depthMap;
    ${southernLight}
   `+shader.vertexShader.replace('#include <project_vertex>',`
    float band109=zoneAt(position.xz);
    if(band109>.001&&abs(position.y)<.16){
     float dry109=texture2D(depthMap,(position.xz/8.+.5)/vec2(1401.,976.)).r;
     float lee109=1.-.92*calmBay(position.xz);
     float reach109=1.-smoothstep(180.,373.,distance(cameraPosition.xz,position.xz));
     transformed.y+=band109*lee109*smoothstep(.42,.65,dry109)*reach109*swell(position.xz).x*.63;
    }
    #include <project_vertex>
   `)
  }
  // The ocean and the ribbons have different tessellations. In gallery's
  // water-only pass, draw foam onto the sea colour without testing it
  // against those mismatched triangles. Sea depth still masks the entire
  // composite behind ships and terrain. Keep normal testing everywhere else.
  mat.onBeforeRender=(_renderer,pass,_camera,_geometry,obj)=>{
   mat.depthTest=!(obj!==m&&pass!==scene&&ocean.depthWrite&&pass.children.some(child=>child.material===ocean))
  }
 }
 let count=0,head=-1,clock=0,last=-1,draw=-1,x=0,z=0,active=false,branch=0,lastWet=-10
 const reset=()=>{count=0;head=-1;last=-1;active=false;draw=-1;m.visible=false}
 function step(dt,s,fish){
  clock+=dt
  if(last<0||clock-last>=.064){
   const small=s?.mini==='mini'
   const free=(!s.mini||small)&&!fish?.active
   // Walking through shallow water ends before swim mode begins. The
   // existing small hull already follows the bed through that interval.
   const shallows=free&&small&&s.mode==='land'&&Number.isFinite(s.y)
   const wet=free&&(s.mode==='swim'||shallows)
   const line=wet?waterY(s.x,s.z):0
   const kind=wet&&(!shallows||s.y<line-.033)?(small?1:2):0
   const dx=s.x-x,dz=s.z-z,d=Math.hypot(dx,dz),span=clock-last
   if(span>.3||d>Math.max(4.1,span*68)){count=0;head=-1;m.visible=false;active=false}
   const speed=active&&kind===branch?d/Math.max(span,.001):0
   const fill=kind&&speed>.24?ease(sat((line-ground(s.x,s.z)-.05)/(small?1.99:1.46))):0
   const run=sat((speed-.24)/(small?21.41:13.13))
   const w=fill*(.43*run+.57*Math.sqrt(run))
   if(w>0||count){
    const prev=count?trail[head]:null
    head=(head+1)%N
    const q=trail[head]
    q.t=clock;q.x=s.x;q.z=s.z
    q.line=line
    q.dx=d>.001?dx/d:Math.sin(s.yaw)
    q.dz=d>.001?dz/d:Math.cos(s.yaw)
    const prior=prev?.w>0&&w>0
    const dot=prior?prev.dx*q.dx+prev.dz*q.dz:1
    // A reversal deposits two separate trains. There is no physical
    // ribbon connecting port to starboard through the pressure chamber.
    q.w=dot<-.24?0:w
    const cross=prior?prev.dz*q.dx-prev.dx*q.dz:0
    const rate=Math.atan2(cross,dot)/Math.max(.001,span)
    const force=Math.max(-1,Math.min(1,rate*speed/(small?10.3:7.7)))
    q.load=prior?prev.load+.56*(force-prev.load):0
    q.bend=Math.min(.38,Math.abs(rate)/Math.max(.8,speed))
    q.width=small?.76+.51*fill:1.21+1.36*fill
    q.run=small?1.1:2.26
    q.spread=Math.min(6.86,.316*speed)*(.48+.52*fill)
    if(q.w>0){
     lastWet=clock;m.userData.seaLevel52=Math.abs(q.line)<.16
     if(spray&&q.w>.44&&head%2===0){
      const side=head%4?-1:1
      const px=q.x+q.dx*q.run*.71+side*q.dz*q.width*.93
      const pz=q.z+q.dz*q.run*.71-side*q.dx*q.width*.93
      if(ground(px,pz)<q.line-.18)spray(px,q.line+.05,pz,4,'sea',(.23+.29*q.w)*(kind===1?.72:1))
     }
    }else if(prev){
     // End the ribbon at the last wet sample. A stopped rudder or a
     // dry bank cannot drag the last triangle around the hull.
     Object.assign(q,prev);q.t=clock;q.w=0
    }
    count=Math.min(N,count+1)
   }
   last=clock;x=s.x;z=s.z;active=!!kind;branch=kind
  }
  if(count<2||clock-lastWet>life){m.visible=false;if(clock-lastWet>life)count=0;return}
  if(clock-draw<.032)return
  draw=clock
  let visible=false
  for(let i=0;i<N;i++){
   const q=trail[(head-Math.min(i,count-1)+N)%N]
   const age=clock-q.t,u=sat(age/life)
   const fade=i+1<count?q.w*sat(age*9)*(1-u)*(1-u):0
   for(let lane=0;lane<lanes;lane++){
    const side=lane===0?-1:1,shaft=lane===2
    const thrust=shaft?0:-side*q.load
    const j0=(lane*N+i)*bands
    const phi=q.t*5.4+2.67*age+lane*2.1
    const wave=.119*Math.cos(phi)+.089*Math.sin(phi*1.91)
    const along=shaft?-q.run*(1.13+.25*u):.58*q.run-.68*age
    // Each old row carries its own turn load. The inner bank folds
    // back on itself less, the outer crest moves out into clear water.
    const spread=age*q.spread
    const reach=thrust<0?spread/(1+1.83*q.bend*spread):spread*(1+.28*thrust)
    const out=shaft?wave+.38*q.load*q.width*u:side*(q.width*(1+.54*wave)+reach)
    const X=q.x+q.dx*along+q.dz*out,Z=q.z+q.dz*along-q.dx*out
    const half=shaft?q.width*(.61+1.25*u):(.117+.167*q.width)*(.86+4.12*u+.743*q.w+.301*Math.sin(phi))*(1+.239*thrust)
    const alpha=fade*(shaft?.298:.468)*(.745+.195*Math.sin(1.85*phi)+.091*Math.cos(4.17*phi))*(1+.46*thrust)
    for(let j=0;j<bands;j++){
     const width=(j-2)*.5*half,px=X+q.dz*width,pz=Z-q.dx*width
     const crest=j===2?1:j===3||j===1?.45+.21*Math.cos(phi+2.21*j):0
     const a=alpha>0&&crest>0&&ground(px,pz)<q.line-.07&&Math.abs(waterY(px,pz)-q.line)<.12?alpha*crest:0
     v.setXYZ(j0+j,px,q.line+.055+.022*Math.sin(phi+j*1.52),pz)
     stamp.setXY(j0+j,(shaft?-Math.abs(j-2):side*(j-2))*.5,age)
     c.setXYZW(j0+j,.71+.18*crest,.88+.096*crest,.97,a)
     visible ||= a>0
    }
   }
  }
  m.visible=visible
  if(visible){v.needsUpdate=true;c.needsUpdate=true;stamp.needsUpdate=true}
 }
 return {step,reset,mesh:m}
}
