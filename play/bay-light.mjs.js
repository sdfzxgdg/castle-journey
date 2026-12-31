// One clipped reflection pass, shared by harbours, mountain lakes and
// the small forest pools. Never mirror the entire scene.
import {bodies} from './art/basins.mjs.js'
// The rest of the ocean and lower graphics settings use the sky and wave field.
export function harborLight(T,scene,renderer,common,dir,sun,fill,dome){
 const look=new T.Vector3(),target=new T.Vector3(),color=new T.Color()
 const mirror=new T.PerspectiveCamera();mirror.layers.set(5)
 const vp=new T.Matrix4(),sheet=new T.WebGLRenderTarget(608,352,{depthBuffer:true})
 const level={value:0},useMirror={value:0}
 common.evening=level;common.dome={value:dome};common.specularView={value:vp}
 common.boats={value:sheet.texture};common.hasReflection=useMirror
 sun.layers.enable(5);fill.layers.enable(5)
 // Reuse the one reflection buffer. Layer 6 has only the four south
 // harbours' architecture, boats and rock, never the full landscape.
 sun.layers.enable(6);fill.layers.enable(6)
 sun.layers.enable(7);fill.layers.enable(7)
 sun.layers.enable(8);fill.layers.enable(8)
 const gladeCenter=new T.Vector3(),previousLook=new T.Vector3()
 const cutoff=[new T.Plane(new T.Vector3(0,1,0),.04)]
 // A downward sweep can include the centre of a long river behind
 // the camera. Test the actual wet mesh, not the facing of its seed.
 // A wet triangle fits inside one 8 m terrain cell, so padding the
 // vertex buckets by one cell conservatively covers shoreline edges.
 const wetBoxes=new WeakMap(),windowFrustum=new T.Frustum(),pv=new T.Matrix4()
 function inView(camera,x){
  const b=bodies.find(o=>o.x===x)
  if(!b?.P?.length)return true
  let boxes=wetBoxes.get(b)
  if(!boxes){
   const tiles=new Map(),p=new T.Vector3()
   for(let i=0;i<b.P.length;i+=3){
    p.fromArray(b.P,i)
    const id=Math.floor(p.x/32)+512*Math.floor(p.z/32)
    if(!tiles.has(id))tiles.set(id,new T.Box3())
    tiles.get(id).expandByPoint(p)
   }
   boxes=[...tiles.values()]
   for(const box of boxes)box.expandByVector(new T.Vector3(8.1,.4,8.1))
   wetBoxes.set(b,boxes)
  }
  windowFrustum.setFromProjectionMatrix(pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  for(const box of boxes)if(windowFrustum.intersectsBox(box))return true
  return false
 }
 let last=-10,lastLayer=0
 function day(p,camera,under){
  const f=under?0:Math.min(1,Math.max(0,(795-Math.hypot(p.x-5140,p.z-4450))/267))*Math.min(1,Math.max(0,(538-camera.position.y)/296))
  const rural=under?0:Math.max(0,Math.min(1,(302-Math.hypot(p.x-3640,p.z-4664))/156))*Math.max(0,Math.min(1,(529-camera.position.y)/224))
  const accent=(x,z,R)=>Math.max(0,Math.min(1,(R-Math.hypot(p.x-x,p.z-z))/(R*.61)))
  const gold=under?0:Math.max(.48,.88*accent(1490,6490,560),.81*accent(7660,2110,730),.78*accent(3080,5750,490),.92*accent(6900,5770,720),.8*accent(5480,1550,740),.79*accent(2100,6300,1200),.66*accent(3820,3050,1040),.84*accent(2160,4680,660))
  const seaBreeze=accent(1240,2700,3070)
  const h0=Math.max(f,rural,gold,seaBreeze*.89)
  const w=level.value=h0*h0*(3-2*h0)
  sun.intensity=under?2.05:2.74+.48*w
 }
 function reflect(t,camera,quality,beforeLake=null){
  useMirror.value=0
  const p=camera.position
  if(!renderer||!quality||p.y<.18||p.y>358)return
  const pool=p.y>176.03&&Math.hypot((p.x-5910)*.76,p.z-2520)<155
  const creek=p.y>183.61&&Math.hypot(p.x-6448,p.z-2878)<79
  const lake=!pool&&!creek&&bodies.find(b=>!b.channel&&!b.river&&b.x!==5910&&p.y>b.y+.024&&p.y<b.y+82&&
   Math.hypot(Math.max(0,Math.abs(p.x-b.x)-b.rX*.83),Math.max(0,Math.abs(p.z-b.z)-b.rZ*.83))<84)
  const h=pool?176:creek?183.65:lake?lake.y:0
  if(!h&&(!level.value||p.y>92))return
  // High crossings use the existing analytic canopy reflection. Drawing a
  // clipped second forest here compiled a dozen programs on a single frame.
  if((pool||creek)&&p.y-h>=82)return
  const south=p.y<52&&(Math.hypot(p.x-4020,p.z-6318)<200||Math.hypot(p.x-5420,p.z-6438)<238||Math.hypot(p.x-6090,p.z-5260)<236||Math.hypot(p.x-6900,p.z-5656)<313)
  if(!h&&!south&&Math.hypot(p.x-5140,p.z-4678)>143)return
  camera.getWorldDirection(look)
  if(!h&&look.z<-.6&&p.z<4645)return
  const layer=lake?8:h?7:south?6:5
  if(h){
   gladeCenter.set(lake?lake.x:pool?5910:6448,h,lake?lake.z:pool?2520:2878).sub(p)
   if(look.dot(gladeCenter)<-(lake?Math.max(lake.rX,lake.rZ):pool?116:32)||look.y>.8)return
  }
  if((creek||pool)&&!inView(camera,creek?6448:5910))return
  useMirror.value=lake?4:h?3:south?2:1
  if(lastLayer===layer&&t>=last&&t-last<(h?.067:south?.066:.042)
   &&look.dot(previousLook)>.99946&&Math.hypot(p.x-mirror.position.x,p.z-mirror.position.z,p.y+mirror.position.y-2*h)<(h?.43:4))return
  previousLook.copy(look)
  last=t;lastLayer=layer;mirror.layers.set(layer)
  mirror.projectionMatrix.copy(camera.projectionMatrix)
  mirror.projectionMatrixInverse.copy(camera.projectionMatrixInverse)
  mirror.position.set(p.x,2*h-p.y,p.z)
  mirror.up.copy(camera.up);mirror.up.y*=-1
  target.set(p.x+look.x,2*h-p.y-look.y,p.z+look.z)
  mirror.lookAt(target);mirror.updateMatrixWorld(true)
  vp.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
  if(south||h){
   // Short range also limits draw cost when looking along the coast.
   const m=mirror.projectionMatrix.elements,far=lake?Math.min(744,Math.max(lake.rX,lake.rZ)*2+132):h?305:510,near=camera.near
   m[10]=-(far+near)/(far-near);m[14]=-2*far*near/(far-near)
   mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert()
   vp.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
  }
  if(lake)beforeLake?.(mirror)
  const previousClip=renderer.clippingPlanes
  const old=renderer.getRenderTarget(),alpha=renderer.getClearAlpha(),auto=renderer.shadowMap.autoUpdate
  renderer.getClearColor(color)
  try{
   if(south||h){cutoff[0].constant=.038-h;renderer.clippingPlanes=cutoff}
   renderer.shadowMap.autoUpdate=false
   renderer.setRenderTarget(sheet);renderer.setClearColor(0,0)
   renderer.render(scene,mirror)
  }finally{
   renderer.clippingPlanes=previousClip
   renderer.setRenderTarget(old);renderer.setClearColor(color,alpha);renderer.shadowMap.autoUpdate=auto
  }
  return !!lake
 }
 return {day,reflect}
}
export {sunlightSky as skyCommon} from './art/sky-dome.mjs.js'
export const baySurface=`
 if(evening>.001&&sub<.5&&L<2140.){
  vec2 off=p.xz-vec2(5140.,4510.);
  vec2 q=off*vec2(.012,.024);
  float breeze=w(q*.67+vec2(tm*.003,-tm*.004));
  float m=w(q*1.82+.027*breeze+vec2(.004,.013)*tm);
  float b2=w(q.yx*2.3-.021*breeze+vec2(.013,-.008)*tm);
  float ridge=w(off*vec2(.0028,.0069)+vec2(.0015,-.0046)*tm);
  float push=w(vec2(off.x-.16*off.y,off.y+.73*off.x)*.0024+vec2(.002,.003)*tm);
  float swell=.5+.5*sin(.594*off.x+off.y*2.25+1.39*tm+2.1*ridge+2.45*push);
  swell=mix(swell,.5,smoothstep(45.,198.,L));
  vec2 r=vec2(a+.49*m+.16*breeze,b+.48*b2+.12*swell);
  float farWave=1.-smoothstep(18.,120.,L);
  vec3 normal=normalize(vec3(.16*r.x,1.,.245*r.y));
  vec3 skyRay=reflect(-v,normal);skyRay.y=max(.025,skyRay.y);
  vec3 incident=lightSky(normalize(skyRay));
  float edge=pow(clamp(1.-dot(normal,v),0.,1.),4.);
  float depth=smoothstep(.48,.86,deep);
  float harbour=(1.-smoothstep(126.,264.,length(off-vec2(0.,151.))));
  float patches=w(off*.0008+tm*.00019);
  vec3 water=mix(vec3(.021,.779,.66),vec3(.009,.225,.403),.225+.411*depth+.582*patches+.26*smoothstep(12.,143.,L));
  water+=vec3(.04,.128,.127)*(r.y+2.*breeze)+vec3(.01,.051,.068)*swell*farWave;
  float facets=1.-smoothstep(.0,.138,abs(m-.24*b2+.11*swell));
  water+=vec3(.112,.171,.135)*facets*farWave*(.41+.59*(1.-depth));
  float reef=smoothstep(.053,.362,patches+.281*ridge+.028*push);
  vec2 bed=off*.369+vec2(1.135*push,.692*ridge)+r*.28;
  vec2 glints=vec2(sin(3.06*bed.x-.92*bed.y+tm*.44),sin(1.67*bed.x+2.62*bed.y-tm*.376));
  float caustic=1.-smoothstep(.023,.231,abs(glints.x+.74*glints.y+.368*sin(bed.y*2.61+push*7.15)));
  water*=1.-.37*reef*farWave;
  // The far water shader crossfades with a depth-resolved bed near
  // the camera. A 100 m deep sea cannot carry a sunlit sand pattern.
  float sand97=1.-smoothstep(.47,.72,deep);
  water+=vec3(.211,.318,.222)*caustic*(.389+.54*ridge+.278*swell)*sand97*(1.-smoothstep(5.,59.,L));
  vec3 sea=mix(water,incident*vec3(.63,.846,.97),.104+.421*edge);
  if(hasReflection>.5&&hasReflection<1.5&&harbour>.1){
   vec4 u=specularView*vec4(p,1.);
   vec2 st=u.xy/u.w*.5+.5;
   st+=vec2(.016,.034)*r*(.65+farWave);
   vec4 boat=texture2D(boats,clamp(st,vec2(.002),vec2(.998)));
   float valid=smoothstep(.0,.017,min(min(st.x,st.y),min(1.-st.x,1.-st.y)));
   sea=mix(sea,pow(max(boat.rgb,vec3(0.)),vec3(.455))*.77+water*.153,boat.a*valid*(.51+.4*edge));
  }
  vec3 beam=normalize(lightDir+v);
  float glitter=pow(max(0.,dot(beam,normal)),212.);
  float shimmer=pow(max(0.,dot(beam,normal)),1160.);
  float horiz=pow(max(0.,dot(normalize(lightDir.xz),normalize(-v.xz))),8.);
  float sunpath=pow(max(0.,(.83*r.x+.77*r.y+.91*swell)*.73),6.);
  sea+=vec3(1.,.821,.476)*(glitter*.38+shimmer*1.58+(.062+1.13*horiz)*min(1.2,sunpath));
  sea+=vec3(.852,.873,.724)*max(0.,smoothstep(.39,.67,b2+.55*m)*.73+smoothstep(.66,.91,r.x+r.y)*.7)*(.37+.63*farWave)*(.39+.61*max(horiz,rain));
  float distanceQuay=abs(off.y-138.75);
  float lace=(1.-smoothstep(.2,1.62,distanceQuay+.55*r.x+.32*sin(tm*.83+off.x*.5)))*(1.-smoothstep(53.,57.,abs(off.x)));
  sea+=vec3(.638,.68,.593)*lace*smoothstep(-.23,.37,b2+.34*m);
  float glint=smoothstep(.471,.721,m+.34*b2+.327*swell+.216*push);
  sea+=vec3(1.,.89,.62)*glint*(.17+.74*horiz)*(.52+.49*farWave);
  sea=mix(sea,vec3(.645,.802,.847),1.-exp(-L*L*.00000235));
  c=mix(c,sea,max(evening,.74)*(1.-smoothstep(510.,2140.,L)));
 }
`
