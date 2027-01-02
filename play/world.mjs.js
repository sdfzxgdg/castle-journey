import {detailedStands} from './stand52.mjs.js'
import {stackPlume} from './stack52.mjs.js'
import {porchUniform,porchLighting,roadBeam52} from './koriko-evening.mjs.js'
import {air85,tide85} from './art/weather85.mjs.js'
import {solarView} from './art/sky-dome.mjs.js'
import {riparian} from './art/riparian.mjs.js?v=137s5'
import {replant} from './art/regrowth.mjs.js'
import {groundPlan,ravine,tread,mirror} from './art/ravine.mjs.js?v=137s7'
import {smelter} from './art/foundry.mjs.js'
import {eastSand52,eastWindSea52} from './east-seabed.mjs.js'
import {grazeland} from './art/croft.mjs.js'
import {crofts} from './art/cottages.mjs.js'
import {works} from './art/depot.mjs.js'
import {timberline} from './art/moraine.mjs.js'
import {fleabane,hayfieldAt} from './art/hayfield.mjs.js'
import {alpineSurface} from './art/alpine.mjs.js'
import {pasture} from './art/pasture.mjs.js'
import {provinces} from './art/provinces.mjs.js'
import {beniMap,harvest52,farmSoil} from './art/beni-soil.mjs.js'
import {flatFarm} from './art/beni-plan.mjs.js'
import {workedGround} from './art/landuse.mjs.js'
import {strip47} from './art/airflow.mjs.js'
import {finishSurface} from './art/weathering.mjs.js'
import {addWater,flatOcean,meetsWater} from './art/basins.mjs.js'
import {valleys} from './valleys41.mjs.js'
import {marsh} from './watershed.mjs.js'
import {landmarks} from './landmarks.mjs.js?v=137s2'
import {terraceStages,millStages} from './dune/terrace.mjs.js?v=137s7'
import {windFields,valleyGL,rapidsGL} from './dune/plots.mjs.js'
import {desertShader} from './dune/basin.mjs.js'
import {keepHarbour} from './inlets.mjs.js'
import {southCoast,streamCoast} from './south.mjs.js?v=137s6'
import {saltRoad} from './saltroad.mjs.js'
import {surveyBits} from './scatter.mjs.js'
import {soundGarden,mountainLake} from './soundings.mjs.js?v=137s5'
import {aerieStages} from './aerie.mjs.js?v=137s5'
import {doorView} from './art/sky-doorview52.mjs.js'
import {settlements} from './settlements.mjs.js'
import {roadMap77,countryShade77} from './art/country77-routes.mjs.js'
import {woodlots77} from './art/country77-ridges.mjs.js'
import {verge77} from './art/country77-verge.mjs.js?v=137s7'
import {encounters} from './encounters.mjs.js'
import {penumbra} from './sculpt.mjs.js'
import {escarpments} from './escarpments.mjs.js'
import {sprayMap,contact,surf47} from './art/foam.mjs.js'
import {shafts} from './art/wood.mjs.js'
import {breeze} from './art/canopy.mjs.js'
import {groves} from './grove.mjs.js'
import {fieldView97} from './art/field-view97.mjs.js'
import {southSurface,southernLight,currentVertex,currentNormal,currentColour} from './tides.mjs.js'
import {terrainFinish,reefFinish} from './climate.mjs.js'
import {northernCliffs} from './art/north52-cliffs.mjs.js'
import {windShelf52,borealSurf52} from './art/north52-stone.mjs.js'
import {passGround52} from './art/pass52-ground.mjs.js'
import {eastGround52} from './art/bluffs52-ground.mjs.js'
import {keeperMown52} from './art/bluffs52-plan.mjs.js'
import {westGround52} from './art/west52-shore.mjs.js'
import {coveGround52} from './art/cove52-ground.mjs.js'
import {dockGround52} from './art/dock52-ground.mjs.js'
import {oreGround52} from './art/ore52-ground.mjs.js'
import {cobbles} from './art/terrace-ward.mjs.js'
import {buildCity} from './city.mjs.js?v=137s7'
import {wet,villageState} from './valley.mjs.js'
import {daylight as sunPath,skyAt,illuminate,bindSky,weatherGL} from './almanac.mjs.js'
import {daylight,streetLight} from './atelier.mjs.js'
import {harborLight,skyCommon,baySurface} from './bay-light.mjs.js?v=137s7'
import {underlight} from './shade.mjs.js'
import {heartwood} from './heartwood.mjs.js?v=137s5'
import {keepTrail} from './landings.mjs.js'
import {managed,biomeColor} from './landscape.mjs.js'
import {makeDistricts} from './districts.mjs.js?v=137s6'
import {patina} from './patina.mjs.js'
import * as cape137 from './cape.mjs.js'
import {withCapeCut,mountCape,capeGrove} from './cape.mjs.js'
import {nooks} from './nooks.mjs.js'
import * as T from './vendor/three.module.min.js'
import {lightReach} from './art/sky-pages52.mjs.js'
import {data,height,atlasHeight,clamp,waterY,lakes,tiers,skyX,skyZ,block,collision} from './atlas.mjs.js'
import {pins} from './routes.mjs.js'
import {places} from './places.mjs.js'
const {PI,sin,cos,abs,hypot,floor,max,min}=Math,tau=PI*2
let state=41284
const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
const V=(...a)=>new T.Vector3(...a)
import {followLight77,shadowSpan120} from './art/contact77.mjs.js'
import {valleyLight} from './art/valley-light87.mjs.js'
export function buildWorld(scene,tex,renderer=null,survey77=null,touch=false,files=null){
 // Only distant districts are deferred. Keep the global height field, route
 // data and starting area live. Once a district opens, retain its collisions,
 // meshes and state across return visits. Positions can jump on save restore.
 function district137(build,near,position=0,shade){
  if(!touch)return build()
  let draw=null
  return (...args)=>{
   if(!draw){
    if(!near(args[position]))return
    draw=build()
    if(shade)shade.needsUpdate=true
   }
   return draw(...args)
  }
 }
 // One slice per frame during normal approach. Teleports and old saves
 // inside the safety radius still require all collision data immediately.
 let spent137=false
 function stages137(build){
  let job
  return urgent=>{
   if(!urgent&&spent137)return
   spent137=true
   job??=build(scene,nTex)
   const end=performance.now()+5
   do{
    const part=job.next()
    if(part.done){job=null;return part.value}
   }while(urgent||performance.now()<end)
  }
 }
 const range137=(p,x,z)=>hypot(p.x-x,p.z-z)
 const forest137=p=>range137(p,6010,2710)<1700
 // The original flight precompile runs on the title. Mobile districts
 // do not exist there. Queue only variants observed on a reverse look.
 const queued=new Set(),warm=[]
 const signatures=new Set(['螺旋灣・海桐下的草花','外谷・高地紡布風場','紡布風車','水渠反光','林間岩隘・苔蕨','風稜・林冠','Hillside / port','fern','tuft','rock','round','timber','limb','bush','shade','bark','零葉','古杉與拱根','根瘤・苔毯',
  '白砂峽口・侵蝕岩架','林間石窟・垂蕨','岩隘・石縫附生葉與苔團','港灣迴旋坡','U 旗',
  '林間石窟・傾斜的岩棚','林間岩隘・片理','林間岩隘・片理・濕溪露頭','心湖・遠冠','汐見岬・海棚與黃屋石垣'])
 function prime(root){
  if(!touch)return
  root.traverse(o=>{
   if(!o.material||o.children.length||!(signatures.has(o.name)||o.isPoints&&o.geometry.attributes.position.count===4100))return
   const key=o.name+' '+o.material.uuid+' '+!!o.isInstancedMesh
   if(!queued.has(key)){queued.add(key);warm.push(o)}
  })
 }
 if(touch)scene.userData.prepareFlight137=view=>{
  if(warm.length)renderer.compile(warm.shift(),view,scene)
 }
 state=41284
 const shelfBlue=new T.Color(0x237d87),deepBlue=new T.Color(0x103452),jade=new T.Color(0x166177),coralTint=new T.Color(0xf4a288)
 const dustGold=new T.Color(0xf4c58e),paleSoil=new T.Color(0xdeaa7f)
 const poolMist=new T.Color(0x536b65),poolBounce=new T.Color(0xbedac6)
 const sun=new T.DirectionalLight(0xffeed6,2.05),dir=sunPath.sun
 const fill=new T.HemisphereLight(0xfffaff,0xb7a68d,1.8)
 scene.add(sun,sun.target,fill)
 const adjust87=valleyLight(scene,sun,fill)
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
 Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:5,far:118})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00035;sun.shadow.normalBias=.036
 scene.fog=new T.FogExp2(0xc1dfec,.00032)
 const noise=new Uint8Array(256*256)
 for(let i=0;i<noise.length;i++)noise[i]=rand()*256
 const nTex=new T.DataTexture(noise,256,256,T.RedFormat)
 nTex.wrapS=nTex.wrapT=T.RepeatWrapping;nTex.magFilter=T.LinearFilter;nTex.minFilter=T.LinearMipMapLinearFilter;nTex.generateMipmaps=true;nTex.needsUpdate=true
 const common={horizonWater52:{value:scene.fog.color},tideLevel:{value:0},rain:wet,tm:{value:0},grain:{value:nTex},lightDir:{value:dir},sub:{value:0}}
 const bay=harborLight(T,scene,renderer,common,dir,sun,fill,daylight())
 common.weather85={value:common.dome.value.userData.weather85}
 const front85=new T.Vector4(0,0,1,0)
 common.front85={value:front85}
 const pushSky=bindSky(common)
 const sky=new T.Mesh(new T.SphereGeometry(14000,32,18),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:common,vertexShader:`varying vec3 ray; void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.9999998;}`,
 fragmentShader:`varying vec3 ray;uniform vec3 horizonWater52;uniform float tm,sub,rain;uniform sampler2D grain;uniform vec3 lightDir;
 ${skyCommon}
 ${weatherGL}
 ${air85}
 ${solarView}
 void main(){
 vec3 c=celestial52(ray);
 gl_FragColor=vec4(mix(sRGBTransferEOTF(vec4(c,1.)).rgb,horizonWater52,sub),1.);
 }`}))
 scene.userData.sky52=common
 sky.frustumCulled=false;sky.renderOrder=-5;scene.add(sky)
 // Matching 8 m height triangles near the player, nested 2/5/10 step indices in distant cells.
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const soil=penumbra(),ao=underlight(T),city=buildCity(T,scene,touch,stages137)
 const lanes77=roadMap77(),plan51=groundPlan(),fieldMap52=windFields(),bloomLevel52={value:harvest52()}
 const ground=new T.MeshLambertMaterial({map:tex})
 ground.onBeforeCompile=s=>{
  Object.assign(s.uniforms,lanes77.uniforms)
  s.uniforms.beni52={value:beniMap().tex};s.uniforms.fieldCut52=bloomLevel52
  s.uniforms.eastClock=common.tm
  s.uniforms.westTide52=common.tideLevel
  s.uniforms.porch52=porchUniform
  s.uniforms.roadBeam52=roadBeam52
  s.uniforms.groveMap={value:plan51.tex};s.uniforms.terraces52={value:fieldMap52}
  s.uniforms.rangeShade={value:soil.tex};s.uniforms.cityMap={value:city.map};s.uniforms.rain=wet;s.uniforms.streetLight={value:streetLight()};s.uniforms.arcShade={value:ao.tex};s.uniforms.grain=common.grain
  s.vertexShader='varying vec3 earth;varying vec3 planeN52;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nearth=position;planeN52=normal;')
  s.fragmentShader='uniform vec4 countryWay77[8];uniform vec3 countryTown77[5];uniform sampler2D beni52;uniform float fieldCut52;uniform vec2 porch52;uniform vec4 roadBeam52;uniform float eastClock,westTide52;uniform sampler2D groveMap,rangeShade,terraces52;uniform sampler2D cityMap;uniform float rain;uniform sampler2D streetLight;uniform sampler2D arcShade;uniform sampler2D grain;varying vec3 earth;varying vec3 planeN52;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   vec2 p=earth.xz;
   float d=texture2D(grain,p*.046).r*.25+texture2D(grain,p*.006).r*.37+texture2D(grain,p*.173).r*.23+texture2D(grain,p*.77).r*.15;
   diffuseColor.rgb*=.62+.81*d;
   diffuseColor.rgb*=.86+.22*texture2D(grain,p*.000035).r;
   ${biomeColor}
   ${terrainFinish}
   ${eastSand52}
   ${tread}
   ${desertShader}
   ${strip47}
   ${valleyGL}
   float hollow=length((p-vec2(5556.,3622.))/vec2(166.,132.));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.29,.218,.157)*(.56+d),.63*(1.-smoothstep(.75,1.18,hollow)));
   float flat41=length((p-vec2(2068.,4709.))/vec2(58.,41.));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.41,.356,.217)*(.6+d),.78*(1.-smoothstep(.5,1.27,flat41)));

   ${workedGround}
   ${farmSoil}
   ${porchLighting}
   ${alpineSurface}
   ${cobbles}
   ${westGround52}
   ${eastGround52}
   ${passGround52}
   ${oreGround52}
   ${dockGround52}
   ${coveGround52}
   ${windShelf52}
   ${countryShade77}
  `)
 }
 finishSurface(ground,'soil',true)
 const tiles=[],indices=[]
 // 14 by 13 cells; near resolution used for navigation. Shared skirts hide LOD edges.
 const W=100,H=75,N=101*76,border=[]
 for(let x=0;x<W;x++)border.push([x,0])
 for(let z=0;z<H;z++)border.push([W,z])
 for(let x=W;x>0;x--)border.push([x,H])
 for(let z=H;z>0;z--)border.push([0,z])
 for(const q of [1,5]){
  const ix=[]
  for(let z=0;z<H;z+=q)for(let x=0;x<W;x+=q){let a=x+z*101,b=a+101*q;ix.push(a,b,a+q,b,b+q,a+q)}
  for(let i=0;i<border.length;i+=q){const j=(i+q)%border.length,u=border[i][0]+border[i][1]*101,v=border[j][0]+border[j][1]*101;ix.push(u,v,N+i,N+i,v,N+j)}
  indices.push(new T.Uint16BufferAttribute(ix,1))
 }
 function buildTile137(X,Z){
  const g=new T.BufferGeometry(),n=N+border.length,P=new Float32Array(n*3),D=touch?new Int16Array(n*3):new Float32Array(n*3),U=touch?new Uint16Array(n*2):new Float32Array(n*2)
  let lo=Infinity,hi=-Infinity
  for(let i=0;i<n;i++){
   const x=X+(i<N?i%101:border[i-N][0]),z=Z+(i<N?floor(i/101):border[i-N][1]),k=x+z*1401
   P[i*3]=x*8;P[i*3+1]=data[k]*.1-(i<N?0:48);P[i*3+2]=z*8
   lo=min(lo,P[i*3+1]);hi=max(hi,P[i*3+1])
   const a=(data[k-(x>0)]-data[k+(x<1400)])/160,b=(data[k-1401*(z>0)]-data[k+1401*(z<975)])/160,L=Math.sqrt(a*a+b*b+1)
   const normalScale=touch?32767:1,uvScale=touch?65535:1
   D[3*i]=normalScale*a/L;D[3*i+1]=normalScale/L;D[3*i+2]=normalScale*b/L;U[2*i]=uvScale*x/1400;U[2*i+1]=uvScale*(1-z/975)
  }
  g.setAttribute('position',new T.BufferAttribute(P,3))
  g.setAttribute('normal',new T.BufferAttribute(D,3,touch))
  g.setAttribute('uv',new T.BufferAttribute(U,2,touch))
  g.atlasIndices=withCapeCut(T,indices,X,Z);g.basin47=meetsWater(X*8,Z*8,W*8,H*8);g.setIndex(g.atlasIndices[g.basin47?0:1])
  // All border vertices are in this 800 x 600 m footprint. Reuse the
  // height bounds from the fill instead of scanning every vertex twice.
  if(touch)g.boundingSphere=new T.Sphere(new T.Vector3(X*8+400,(lo+hi)*.5,Z*8+300),hypot(500,(hi-lo)*.5))
  else g.computeBoundingSphere()
  if(touch)g.boundingBox=new T.Box3(new T.Vector3(X*8,lo,Z*8),new T.Vector3(X*8+800,hi,Z*8+600))
  else g.computeBoundingBox()
  const m=new T.Mesh(g,ground);m.receiveShadow=true;m.castShadow=true;if(g.basin47)m.layers.enable(8);scene.add(m);return m
 }
 // Keep the collision field intact. Create render buffers only inside the
 // visibility radius plus one tile; release them one more tile beyond it.
 const active137=new Map()
 let keepRange137=0,shrink137=0
 function terrain137(p,range){
  // Bound retained terrain by the previous high-water radius for two
  // seconds only. Do not extend the draw distance or build hidden tiles.
  const now=performance.now()
  if(range>=keepRange137||now>shrink137){keepRange137=range;shrink137=now+2000}
  for(let Z=0;Z<975;Z+=H)for(let X=0;X<1400;X+=W){
   const k=Z*1400+X,tile=active137.get(k)
   const d=hypot(X*8+400-p.x,Z*8+300-p.z)
   if(!tile&&d<range+890){
    active137.set(k,buildTile137(X,Z))
   }else if(tile&&d>keepRange137+1550){
    scene.remove(tile)
    // The regular indices belong to the whole map, not the outgoing tile.
    if(indices.includes(tile.geometry.index))tile.geometry.setIndex(null)
    tile.geometry.dispose()
    active137.delete(k)
   }
  }
  tiles.length=0
  for(const tile of active137.values())tiles.push(tile)
 }
 if(!touch)for(let Z=0;Z<975;Z+=H)for(let X=0;X<1400;X+=W)tiles.push(buildTile137(X,Z))
 const dep=new Uint8Array(data.length)
 for(let k=0;k<data.length;k++)dep[k]=clamp(108-height(k%1401*8,floor(k/1401)*8)*10/3,0,255)
 const dtex=new T.DataTexture(dep,1401,976,T.RedFormat);dtex.minFilter=dtex.magFilter=T.LinearFilter;dtex.needsUpdate=true
 const wakeVec=new T.Vector4()
 const waterMat=new T.ShaderMaterial({uniforms:{...common,groveMap:{value:plan51.tex},waterFog47:{value:scene.fog.color},waterDensity47:{value:.011},spray47:sprayMap,depthMap:{value:dtex},inletAO:{value:soil.tex},wakeVec:{value:wakeVec}},side:T.DoubleSide,transparent:true,depthWrite:false,
 vertexShader:currentVertex,
 fragmentShader:`varying vec3 p;varying float lakePlane;varying float bedDepth;uniform float tm,sub,rain;uniform sampler2D grain,depthMap,groveMap;uniform vec3 lightDir;
 uniform vec3 waterFog47;uniform float waterDensity47;uniform sampler2D boats,inletAO;uniform mat4 specularView;uniform float hasReflection;uniform vec4 wakeVec;
 ${southernLight}
 ${contact}
 ${skyCommon}
 ${weatherGL}
 ${air85}
 float w(vec2 p){return texture2D(grain,p).r-.5;}
 void main(){vec3 v=cameraPosition-p;float L=length(v);v/=L;
 float deep=texture2D(depthMap,(p.xz/8.+.5)/vec2(1401.,976.)).r;
 deep=mix(deep,.49,lakePlane); vec2 uv=p.xz*vec2(.006,.016);
 float a=w(uv*.39+tm*.004)+.4*w(uv*2.-tm*.015)+.33*w(uv*4.5+tm*.021);
 float b=w(uv.yx*.67-tm*.002)+.4*w(uv*1.4+tm*.007);
 vec3 n=normalize(vec3(.18*a,1.,.21*b));
 ${currentNormal}
 float f=pow(clamp(1.-abs(dot(n,v)),0.,1.),3.);
 vec3 c=mix(vec3(.16,.77,.73),vec3(.023,.29,.47),smoothstep(.42,.94,deep));
 c=mix(c,vec3(.74,.89,.98),.08+.72*f);
 c+=.06*a+.12*b+pow(max(0.,dot(reflect(-v,n),lightDir)),240.)*vec3(1.,.86,.62);
 c+=(1.-smoothstep(.413,.51,deep+.018*sin(tm*1.5+a*6.)))*max(0.,a+.39)*.9;
 c=mix(c,vec3(.76,.878,.925),1.-exp(-L*L*.00000011));
 ${baySurface}
 ${reefFinish}
 ${currentColour}
 ${surf47}
 ${eastWindSea52}
 ${borealSurf52}
 if(lakePlane>.5){
  float trees=1.-smoothstep(80.,180.,length(p.xz-vec2(6448.,2878.)));
  float shallows=1.-smoothstep(.09,1.72,bedDepth+.054*b);
  float rip=smoothstep(.64,.95,.51+1.1*a+.36*b);
  vec3 pigment=mix(vec3(.087,.32,.39),vec3(.078,.294,.249),trees);
  pigment=mix(pigment,vec3(.375,.53,.38),shallows*.82);
  float canopy=.55+.57*w(p.xz*.00076+vec2(a*.006,b*.005))+.35*w(p.xz*.0039);
  vec3 reflected=mix(vec3(.068,.18,.145),vec3(.55,.76,.79),smoothstep(.35,.88,canopy+.33*a));
  pigment=mix(pigment,reflected,clamp(.09+f*.8+.1*rip,0.,.84));
  c=mix(c,pigment,.78+.16*trees)+vec3(.29,.24,.12)*rip*.62;
  c=mix(c,vec3(.51,.66,.64),1.-exp(-L*L*.0000017));
 }
 // The high forest lake gets an additional canopy reflection.
 if(abs(p.y-176.)<1.5&&distance(p.xz,vec2(5910.,2520.))<152.){
  float shade=w(p.xz*.00062+vec2(.61,.19)+a*.00053);
  float reflection=smoothstep(-.12,.34,shade+.17*b+.09*a);
  vec3 pool=mix(vec3(.047,.206,.186),vec3(.147,.415,.316),.46+shade*.72);
  pool=mix(pool,vec3(.32,.51,.42),reflection*.48+f*.27);
  pool+=vec3(.46,.58,.47)*smoothstep(.46,.61,b+.25*a)*.23;
  c=mix(pool,c,.13+.044*f);
 }
 ${mirror}
 if(lakePlane>.5&&abs(p.y-176.)>1.4&&abs(p.y-183.65)>1.4){
  vec2 flow52=mat2(.856,-.512,.512,.856)*p.xz;
  vec2 breeze52=vec2(.031*tm,-.009*tm);
  vec2 delta52=vec2(w(flow52*vec2(.004,.015)+breeze52*.059),w(flow52*vec2(.003,.019)-breeze52*.123));
  float splinter52=w(flow52*vec2(.056,.29)+breeze52);
  float scale52=1.-smoothstep(45.,280.,L);
  vec3 n52=normalize(vec3(.043*delta52.x,1.,.062*delta52.y+.069*splinter52*scale52));
  vec3 rr52=reflect(-v,n52);rr52.y=max(.014,rr52.y);
  float rim52=pow(1.-clamp(dot(v,n52),.0,1.),3.79);
  float clean52=smoothstep(.08,2.43,bedDepth+.043*b);
  vec3 cover52=mix(vec3(.326,.433,.229),vec3(.067,.271,.288),clean52);
  cover52*=.84+.176*b+.137*delta52.x;
  vec3 vault52=lightSky(rr52)*vec3(.823,.961,.979);
  float hit52=0.;
  if(hasReflection>3.5){
   vec4 q52=specularView*vec4(p,1.);
   vec2 st52=.5+.5*q52.xy/max(.001,q52.w);
   st52+=(delta52*vec2(.009,.027)+vec2(.005,.017)*splinter52)*(.7+.31*scale52);
   vec4 r52=texture2D(boats,clamp(st52,.0,1.));
   vec2 guard52=min(st52,1.-st52);
   hit52=smoothstep(.0,.027,min(guard52.x,guard52.y))*r52.a*(1.-smoothstep(362.,716.,L));
   vault52=mix(vault52,sRGBTransferOETF(vec4(max(r52.rgb,vec3(0.)),1.)).rgb*vec3(.83,.897,.91),hit52);
  }
  float gold52=pow(max(.0,dot(n52,normalize(v+lightDir))),683.)*(.4+.6*scale52);
  c=mix(cover52,vault52,mix(.063,.31,clean52)+.61*rim52+.06*hit52);
  c+=gold52*vec3(1.,.91,.61)+.091*vec3(.75,.95,1.)*(a+b)*(.39+.34*scale52);
  c=mix(c,vec3(.607,.707,.783),1.-exp(-L*L*.00000078));
 }
 vec3 seaward=mix(vec3(.27,.73,.74)+.32*b,vec3(.039,.345,.423),smoothstep(42.,190.,L));
 if(sub>.5&&distance(cameraPosition.xz,vec2(8040.,4602.))<286.){
  float rise46=pow(max(0.,-v.y),1.6);
  float flare46=pow(max(0.,dot(-v,lightDir)),25.);
  seaward=mix(vec3(.058,.234,.319),vec3(.19,.76,.77),rise46)+(.08+rise46*.21)*b+flare46*vec3(.64,.69,.48);
 }
 ${rapidsGL}
 float opacity=mix(.66,.995,smoothstep(.418,.55,deep))*(1.-.364*alpha47);
 if(lakePlane>.5){
   // Alpha is exactly zero at the clipped terrain intersection, including
   // on a dark bank. Grazing light must not reveal a polygon-shaped film.
   float gravel47=w(.217*p.xz)+.33*w(.548*p.xz);
   float path47=max(0.,bedDepth)*(1.+.26*gravel47);
   float bank47=smoothstep(0.,.148+.043*a,path47);
   opacity=bank47*mix(.078,.954,smoothstep(.01,1.03,path47));
   if(p.x>5760.&&p.x<6500.&&p.z>2400.&&p.z<2980.)
    opacity=bank47*mix(.08+.22*f,.983,smoothstep(.02,1.74-f*.53,path47));
   if(abs(p.y-176.)<.31&&distance(p.xz,vec2(5910.,2520.))<158.){
    // A stone just below the surface remains legible on the inside of
    // the bend. Clamp opacity at the clipped, surveyed waterline.
    float tan52=pow(1.-abs(dot(n,v)),4.);
    opacity=bank47*mix(.046+.56*tan52,.972,smoothstep(.14,2.03-tan52*.92,path47));
   }
 }
 ${tide85}
 c=seaColour52(c,v,n);seaward*=1.-.35*cycle52.z;
 vec3 radiance47=sRGBTransferEOTF(vec4(mix(c,seaward,sub),1.)).rgb;
 if(sub>.5){
   // Surfaces seen from below converge to the very same volumetric
   // colour as the reef behind them. Avoid a false second horizon.
   float esc=abs(dot(n,v));
   float window47=smoothstep(.606,.752,esc);
   float glint=pow(max(.0,dot(-v,lightDir)),39.)*window47;
   float cover=exp(-1.09*L*L*waterDensity47*waterDensity47);
   vec3 skylight=vec3(.19,.72,.8)*(.77+1.11*a+.55*b);
   vec3 body=mix(radiance47,skylight,window47*.48)+glint*vec3(.44,.51,.26);
   if(lakePlane<.5&&L<36.){
    // A short-period capillary wave field at eye level. Deep views keep
    // the long wave normals, so distant highlights stay stable.
    float micro=w(p.xz*.37+vec2(tm*.018,.029*tm))+.45*w(p.zx*1.042+vec2(-tm*.038,tm*.059));
    float flecks=smoothstep(.18,.5,micro+.84*b);
    float fold=smoothstep(.35,.83,esc+micro*.52);
    vec3 shelf=waterFog47*(.752+.30*fold)+vec3(.058,.143,.123)*fold+vec3(.13,.26,.22)*flecks;
    body=mix(body,shelf,(1.-window47*.8)*(1.-smoothstep(7.,36.,L))*.74);
   }
   radiance47=mix(waterFog47,body,cover*smoothstep(.0005,.055,abs(v.y)));
   opacity=1.;
 }
 gl_FragColor=vec4(radiance47,opacity);
 }`})
 function sheet(g,x,y,z){let m=new T.Mesh(g,waterMat);m.rotation.x=-PI/2;m.position.set(x,y,z);m.renderOrder=3;scene.add(m);return m}
 const flat=flatOcean(T),smallWaves=southSurface(T),ocean=sheet(flat,5600,0,3900)
 // The actual wave surface is drawn once at low altitude. The composite
 // uses the opaque depth behind it, including fins, animals and reefs.
 scene.userData.surface52=ocean
 const inland=addWater(T,scene,waterMat)
 function allocate137(distance,reach){
  if(!touch)return true
  if(distance>reach+540||spent137&&distance>reach+60)return false
  spent137=true
  return true
 }
 const desert137=stages137(()=>terraceStages(scene,nTex,allocate137)),island137=stages137(aerieStages)
 const mills137=stages137(millStages)
 let windArt,millArt
 const grove=groves(scene,nTex,soil,stamp)
 const animation=places(T,scene,height,block,nTex,grove.grow)
 let skyRegion,aperture
 function openSky137(urgent){
  skyRegion=island137(urgent)
  if(!skyRegion)return
  aperture=doorView(renderer,scene,sun,sky,skyRegion)
 }
 if(!touch)openSky137(true)
 const sunBreaks=shafts(scene,dir,nTex)
 const rock=escarpments(scene,nTex,soil,grove.grow)
 const villages=settlements(scene,nTex,soil,grove.grow)
 const coastal=touch?streamCoast(scene,nTex,soil,pins,stages137):southCoast(scene,nTex,soil)
 const northCoast=northernCliffs(scene,nTex,soil,grove.grow)
 const copses77=woodlots77()
 trees(grove.grow,copses77.record)
 const fieldView=fieldView97()
 const stems52=fleabane(scene),patch=verge77(scene,tended77,common.tm,copses77.cells,city.map.image), plume=stackPlume(scene,nTex)
 survey77?.({cells:copses77.cells,patch,wards:city.map})
 const underwaterCity=district137(()=>soundGarden(scene,nTex),
  p=>range137(p,8040,4600)<1750||p.y<8&&p.x>3150,1),animateNooks=nooks(scene,stamp),outdoors=encounters(scene,nTex)
 const lake137=district137(()=>mountainLake(scene,nTex),p=>range137(p,5910,2520)<560,1)
 const quay=district137(()=>saltRoad(scene,nTex),p=>range137(p,8230,4320)<1890)
 // Stage one bounded slice before drawing, including on frames that
 // reuse the previous LOD. Never display partially filled batches.
 function woodland137(build,reach){
  const group=new T.Group()
  group.visible=false
  scene.add(group)
  const run=stages137(()=>build(group))
  let draw
  return (p,quality,refresh)=>{
   let first=false
   if(!draw){
    const distance=range137(p,6010,2710)
    if(touch&&distance>reach)return
    // A flight resumed above the canopy can stream decorative layers.
    // Keep ground arrivals synchronous for close-up details.
    const start=group.children.length
    draw=run(!touch||(distance<1210&&p.y<226))
    if(touch&&!draw)for(let i=start;i<group.children.length;i++)prime(group.children[i])
    if(!draw)return
    soil.tex.needsUpdate=true
    prime(group)
    group.visible=first=true
   }
   if(first||refresh)draw(p,quality)
  }
 }
 const woodbank=woodland137(g=>heartwood(g,nTex,soil,fieldView),1810)
 const ridge51=woodland137(g=>ravine(g,soil,plan51),1710),
  banks52=woodland137(g=>riparian(g,soil,plan51),1610),
  renew52=district137(()=>replant(scene,soil),p=>range137(p,6010,2710)<1510,0,soil.tex)
 // Some clients may still have the previous unversioned atlas dependency.
 const coast137=stages137(function*(){
  const args=[T,scene,block,stamp,tex,nTex]
  if(cape137.mountCapeStages)return yield* cape137.mountCapeStages(...args)
  return mountCape(...args)
 })
 let showCape
 function updateCape(p,t,quality){
  if(!showCape){
   const d=range137(p,8254,4180)
   if(touch&&d>=2840)return
   showCape=coast137(!touch||d<1070)
   if(showCape)prime(scene)
  }
  showCape?.(p,t,quality)
 }
 const tideClock=valleys(T,scene,nTex,grove.grow),foliage=grove.finish()
 const horizons=landmarks(scene,nTex,soil,touch)
 const ports137=[
  {x:3640,z:4710,get:files?.village,near:940},
  null,
  {x:5140,z:4510,get:files?.harbour,near:1050}
 ]
 function approach137(p){
  for(const district of ports137){
   if(!district||district.ready)continue
   const d=range137(p,district.x,district.z)
   if(d>district.near+410||d>=490&&performance.now()<district.retryAt)continue
   if(!district.loading){
    district.loading=district.get().then(()=>{district.ready=true})
    // Do not interrupt a player who turned back during prefetch.
    district.loading.catch(()=>{district.loading=null;district.retryAt=performance.now()+30000})
   }
   if(d<490)return district.loading
  }
 }
 const available=(i,p)=>i===1?forest137(p):ports137[i].ready
 const local=makeDistricts(T,scene,stamp,nTex,ao,files?available:null,touch?stages137:null,prime)
 const plantedFrom=scene.children.length,windbreak=detailedStands(8)
 const meadowAir=new T.Color(0xb0c8d1),ridges52=timberline(scene,soil)
 const farms52=crofts(scene,soil),sheds52=works(scene,soil),hedges52=grazeland(scene,soil)
 // Only these direct static batches are in absolute world metres. Do
 // not capture moving sheep, flight mechanics or any local subgroups.
 const shelterTrees=scene.children.slice(plantedFrom).filter(o=>o.isInstancedMesh&&o.instanceColor)
 const borders=provinces(scene,soil),graze=pasture(scene),firelight=smelter(scene)
 ao.tex.needsUpdate=true
 const clouds=new T.Group();scene.add(clouds)
 // Soft bands break up distant silhouette; no opaque barrier along the flight path.
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;let c=canvas.getContext('2d'),gr=c.createRadialGradient(64,64,1,64,64,63)
 gr.addColorStop(0,'#fff');gr.addColorStop(.5,'#ffffff8c');gr.addColorStop(1,'#ffffff00');c.fillStyle=gr;c.fillRect(0,0,128,128)
 const mist=new T.SpriteMaterial({map:new T.CanvasTexture(canvas),color:0xfffaf0,transparent:true,depthWrite:false,opacity:.38})
 for(let i=0;i<115;i++){
  let o=new T.Sprite(mist);let t=rand()*tau,r=820+rand()*340
  o.position.set(skyX+cos(t)*r,840+rand()*600,skyZ+sin(t)*r);o.scale.set(340+rand()*510,155+rand()*200,1);clouds.add(o)
 }
 let D=0,prevShadow=0,prevRange=0,oldQuality=null
 const sight=V(),anchor=V(),streamAt=V()
 const coolBounce=new T.Color(0x827f9d),honey=new T.Color(0xffd49c),spray=new T.Color(0xffdcbe)
 const advance=(dt,t,p,camera,s,quality,carrier,still85=false)=>{
   breeze(t,still85?0:sunPath.wind);tideClock(t);graze(dt,t,p,s);farms52(p,t,quality);hedges52(t,p,s);firelight(p,t)
   common.tideLevel.value=marsh.y
   spent137=false
   if(!millArt){
    const d=range137(p,5480,1550)
    if(!touch||d<2700){millArt=mills137(!touch||d<850);if(millArt)prime(scene)}
   }
   millArt?.(t,p)
   if(!windArt){
    const edge=min(range137(p,3960,1176)-3150,range137(p,4480,1260)-2200,range137(p,5511,1527)-1370)
    if(!touch||edge<260){
     windArt=desert137(!touch||edge< -840)
     if(windArt)prime(scene)
    }
   }
   windArt?.(dt,t,p,camera)
   let underwater=camera.position.y<waterY(camera.position.x,camera.position.z)-.04
   skyAt(camera.position,villageState,dt,underwater);wet.value=sunPath.rain;bloomLevel52.value=harvest52();pushSky()
   common.sub.value=underwater?1:0;common.tm.value=t
   const travel85=dt*sunPath.wind*(still85?0:3.84)
   front85.x+=travel85;front85.y+=travel85*.36;front85.z=sunPath.wind
   front85.w+=(wet.value-front85.w)*(1-Math.exp(-dt*(wet.value>front85.w?.92:.14)))
   sunPath.film85=front85.w
   const onCoast=camera.position.y<465&&(p.x>3450&&p.x<7640&&p.z>4600&&p.z<7050||p.z<1240&&p.x>2380&&p.x<9940)
   ocean.geometry=onCoast?smallWaves:flat
   ocean.position.set(onCoast?camera.position.x:5600,0,onCoast?camera.position.z:3900)
   if(!scene.userData.hullWake52&&s?.mode==='swim'&&!s.mini)wakeVec.set(s.x,s.z,clamp(abs(s.v)*.09,0,1),s.yaw)
   else wakeVec.z=0
   sky.position.copy(camera.position);scene.fog.color.set(underwater?0x0a586c:0xc1dfec)
   const chasm=clamp((4650-p.z)/116,0,1)*clamp((p.z-4410)/83,0,1)*clamp((8110-p.x)/49,0,1)*clamp((p.x-7970)/49,0,1)
   scene.fog.density=underwater?.0115+.0059*chasm:.00033-Math.min(.00017,Math.max(0,camera.position.y-100)*.00000022)
   fill.intensity=underwater?1.72:1.32
   fill.color.set(underwater?0x7be0ff:0xd4e7ff);sun.color.set(underwater?0xb2fcff:0xffe4c2)
   fill.groundColor.set(underwater?0x276b94:0xc9aa98)
   if(underwater&&hypot(p.x-8040,p.z-4602)<286){
    const depth=clamp(-camera.position.y/49,0,1),garden=clamp((p.z-4595)/84,0,1)
    scene.fog.color.copy(shelfBlue).lerp(deepBlue,depth).lerp(jade,garden*.72)
    scene.fog.density=.0103+.004*depth+.006*chasm-.003*garden
    fill.groundColor.lerp(coralTint,.21+.25*garden)
    fill.intensity=1.62+.33*garden;sun.color.set(0xc7f8ec)
   }
   mist.opacity=.32*clamp((hypot(p.x-skyX,p.z-skyZ)-1100)/1750,0,1)
   city.update(camera.position,quality);bay.day(p,camera,underwater)
   if(!underwater){
    const local=(x,z,R)=>clamp((R-hypot(p.x-x,p.z-z))/(R*.52),0,1)
    const cove=local(6900,5660,595),valley=local(5480,1550,661)
    const canopy=clamp((243-camera.position.y)/38,0,1)
    const pool=local(5958,2579,94)*canopy
    const ridgeLight=local(6312,2830,169)*canopy
    const entrance77=local(6450,2920,128)*canopy
    const glade=Math.max(entrance77,pool,.76*ridgeLight)
    // Warm reflected light under the red cedars, cooler toward the brook.
    // The sun and fog keep the same time, rainfall and dusk as the rest of the valley.
    if(entrance77>0){
     const patch=entrance77*sunPath.heat
     scene.fog.density+=.0015*patch
     fill.color.lerp(poolBounce,.26*patch)
     fill.intensity+=.184*patch
     sun.intensity+=.244*patch
    }
    scene.fog.density+=.0026*ridgeLight
    if(pool>0){
     scene.fog.color.lerp(poolMist,.958*pool)
     scene.fog.density+=.00328*pool
     fill.color.lerp(poolBounce,.73*pool)
     fill.intensity-=.088*pool*sunPath.heat
     sun.intensity+=1.01*pool*sunPath.heat
    }
    const coastalDust=clamp((p.x-2520)/535,0,1)*clamp((4020-p.x)/271,0,1)*clamp((827-abs(p.z-1111))/385,0,1)*clamp((517-camera.position.y)/242,0,1)
    if(coastalDust>0){
     const sheltered=clamp((p.x-3764)/67,0,1)*clamp((246-p.y)/37,0,1)
     const dust=coastalDust*(1-sheltered)*(.813+.151*sunPath.wind)*(1-.79*sunPath.rain)
     scene.fog.color.lerp(dustGold,dust*(.46+.19*sunPath.dusk))
     scene.fog.density+=dust*(.00039+.00017*sunPath.dusk)
     fill.groundColor.lerp(paleSoil,.81*dust)
     fill.intensity-=.233*dust
     sun.intensity+=.177*dust*sunPath.heat
    }
    const warm=Math.max(cove,.75*valley)
    fill.intensity-=.29*warm+.104*glade
    fill.groundColor.lerp(coolBounce,warm*.74+glade*.92)
    sun.color.lerp(honey,warm*.85+glade*.63)
    sun.intensity+=warm*.31+glade*.91
    scene.fog.color.lerp(spray,warm*.65)
    scene.fog.density+=.00044*cove+.00032*valley
    const downs=clamp((1.38-hypot((p.x-1640)/803,(p.z-6490)/589))*2.12,0,1)*clamp((446-camera.position.y)/294,0,1)
    fill.groundColor.lerp(coolBounce,downs*.68)
    sun.color.lerp(honey,downs*.33*sunPath.heat)
    sun.intensity+=downs*.51*sunPath.heat
    fill.intensity-=.285*downs*sunPath.heat
    scene.fog.density+=.00134*downs
    scene.fog.color.lerp(meadowAir,downs*.86)

   }
   // Use one shadow pass. As the castle ascends, bring the landing area into
   // the light frustum. Retain close-range contact detail on foot.
   waterMat.uniforms.waterDensity47.value=scene.fog.density
   const rangeRing=hypot(p.x-skyX,p.z-skyZ)
   if(!skyRegion&&rangeRing<(p.y>530?2750:2170))openSky137(rangeRing<(p.y>530?2050:1580))
   const H=lightReach(rangeRing,p.y,camera.position.y,camera.position.y-max(height(p.x,p.z),waterY(p.x,p.z)),skyRegion?.palace.active??false)
   const span=shadowSpan120(H,prevShadow)
   if(span!==prevShadow){
    prevShadow=span
    Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:3,far:span*5.8})
    sun.shadow.camera.updateProjectionMatrix()
    sun.shadow.normalBias=.029+span*.00042
    sun.shadow.bias=-.00031
   }
   camera.getWorldDirection(sight)
   followLight77(anchor,p,sight,dir,span,sun.shadow.mapSize.x)
   sun.position.copy(dir).multiplyScalar(span*2.84).add(anchor);sun.target.position.copy(anchor)
   const forestGround=hypot(p.x-6450,p.z-2936)<78&&camera.position.y<205&&!underwater
   // Adjacent frames of normal travel share detail selection. A chart
   // entry, return door or lift can cross the world in one frame. Commit
   // the matching height mesh and detail on the very first view.
   const far47=forestGround?260:!underwater&&p.y<221&&hypot(p.x-5958,p.z-2579)<34?806:underwater?1300:quality?9200:touch?(p.y<200?2150:3650):5200
   const refresh=D++%4===0||streamAt.distanceToSquared(p)>72*72||far47!==prevRange||oldQuality!==quality
   lanes77.aim(camera.position)
   patch(camera.position,quality,underwater,still85?0:sunPath.wind)
   if(refresh)windbreak.reset()
   sheds52(p,quality,t,refresh)
   if(refresh){
    prevRange=far47;oldQuality=quality;streamAt.copy(p)
    inland(p,far47)
    if(touch)terrain137(p,far47)
    for(const tile of tiles){
     const g=tile.geometry,d=hypot(g.boundingSphere.center.x-p.x,g.boundingSphere.center.z-p.z)
     g.index=g.atlasIndices[g.basin47||d<(quality?1540:920)?0:1];tile.visible=d<far47+g.boundingSphere.radius
    }
    ridges52(p,quality);horizons(p);borders(p,quality);renew52(p);villages(p,quality);rock(p,quality);foliage(p,quality,forestGround);stems52(p,camera,quality,t,true)
    for(const m of shelterTrees)if(m.visible)windbreak.enable(m)
   }
   woodbank(p,quality,refresh);ridge51(p,quality,refresh);banks52(p,quality,refresh)
   stems52(p,camera,quality,t,false)
   fieldView.screen(camera)
   const portalFrame=aperture?.(t,p,camera,quality)
   skyRegion?.(p,t,quality,refresh||portalFrame)
   northCoast(p);coastal(p,t,quality);quay(p,t,quality);animation?.(dt,t,p.x,p.z);plume(t,s,carrier,camera,quality);animateNooks(t,p);underwaterCity(t,p,camera,quality);lake137(t,p,camera);outdoors(t,p);updateCape(p,t,quality);local(dt,t,p,camera,quality,scene.fog,fill,sun,underwater)
   // Skip districts behind optically opaque fog. Keep the sky at infinity
   // and at least two terrain tiles behind the last discernible silhouette.
   illuminate(sun,fill,scene.fog,underwater)
   adjust87(camera.position,villageState,underwater)
   const thick=scene.fog.density
   mist.opacity*=.232*(skyRegion?.air(camera,thick)??0)
   clouds.visible=mist.opacity>.0001
   if(thick>.00142&&!underwater&&p.x>5320&&p.x<6880&&p.z>1950&&p.z<3390){
    const end=max(244,Math.ceil((2.44/thick+24)/32)*32)
    if(end<camera.far){camera.far=end;camera.updateProjectionMatrix()}
   }
   foliage.screen(camera,sun)
   // The canopy pass has just updated this light frustum. The old
   // 800 x 600 m tile spheres cast over an entire extra valley.
   const lightBox=sun.shadow.getFrustum()
   for(const tile of tiles)tile.castShadow=tile.visible&&lightBox.intersectsBox(tile.geometry.boundingBox)
   skyRegion?.screen(camera,sun)
   waterMat.uniforms.waterDensity47.value=thick
   sunBreaks(p,t,quality,underwater)
   if(!bay.reflect(t,camera,quality,mirror=>windbreak.screen(camera,sun,mirror)))windbreak.screen(camera,sun)
 }
 return Object.assign(advance,{graze,approach137:files?approach137:null})
}
function stamp(scene,geo,rows,mat=new T.MeshLambertMaterial({flatShading:true})){
 const m=new T.InstancedMesh(geo,mat,rows.length),v=new T.Object3D(),c=new T.Color()
 rows.forEach(([x,y,z,a,b,d,color,rot=0],i)=>{
   v.position.set(x,y,z);v.scale.set(a,b,d);v.rotation.y=rot;v.updateMatrix();m.setMatrixAt(i,v.matrix);m.setColorAt(i,c.set(color))
 })
 m.computeBoundingSphere();scene.add(m);return m
}
function trees(grow,record){
 // Build 35 consumed a variable number of random draws for each accepted
 // canopy. Replay those exact decisions before applying new local masks.
 // Changing even one tree can no longer displace every following forest.
 for(let k=0;k<102000;k++){
  let x=rand()*11200,z=rand()*7800
  if(k<11000){x=1000+rand()*2800;z=4980+rand()*1840}
  if(k>=11000&&k<17000){x=5060+rand()*1570;z=2110+rand()*1320}
  let y=atlasHeight(x,z),f=((x-5920)/930)**2+((z-2600)/720)**2<1
  if(!f)rand()
  if(!(surveyBits[k>>3]&(1<<(k&7))))continue
  const n=rand(),h=(f?24:6)+(f?24:10)*n
  const isFir=!f&&(y>161||z<2450),r=h*(isFir?.21:.36)
  const color=(isFir?[0x1e5343,0x385e39,0x236059]:f?[0x1f5433,0x2b6a46,0x426f35]:[0x547e34,0x7a913a,0x63872d,0x396b3b,0x759540])[floor(rand()*(isFir||f?3:5))]
  if(x>945&&x<2260&&z>5800&&z<7100||y<waterY(x,z)+2.4||y>370||capeGrove(x,z)||flatFarm(x,z)||managed(x,z)||keepTrail(x,z)||keepHarbour(x,z)||collision(x,y,z,5,25))continue
  if(!f&&!(x>5570&&x<6740&&z>2120&&z<3100))record(x,z,h,isFir)
  grow(x,y,z,r,h,isFir,n,color,true)
  block(x,z,h*.052,y-2,y+h*.64);block(x,z,r*.78,y+h*.46,y+h*1.04)
 }
}
function tended77(x,z){
 const forge=x>=5440&&x<=5620&&z>=3550&&z<=3710&&((x-5530)**2+1.48*(z-3630)**2<76**2||x>5587&&z>3603&&z<3627)
 if(hayfieldAt(x,z)||x>5850&&x<6630&&z>2400&&z<3110||keepHarbour(x,z)||managed(x,z)||capeGrove(x,z)||abs(x-2980)<2.5&&z>5559&&z<5652)return true
 if((x-6900)**2+(z-5770)**2<92**2||Math.hypot(x-6090,z-5230)<53||Math.hypot(x-5140,z-4510)<300)return true
 const marshLandings=x>=2050&&x<=2083&&z>=4644.6&&z<=4667.6||x>=2092&&x<=2131&&z>=4709.5&&z<=4714.6||
  x>2058&&x<2170&&z>4636&&z<4716&&(
   x>2145&&z>4679&&z<4702&&abs(x-2160+z-4687)<2.37||
   x>2135&&x<2150&&abs(z-4700+(x-2148)*.455)<1.84||
   x>2128&&x<2139&&abs(z-4705+(x-2137)*1.091)<2.17||
   x>=2065&&x<2119&&abs(z-4643.36)<1.62||
   x>=2116&&x<2145&&abs(z-4643.36-(x-2117)*.259)<1.72||
   x>2140&&x<2152&&abs(z-4650-(x-2143)*2.46)<4.16)
 if(forge||marshLandings||flatFarm(x,z)||keeperMown52(x,z))return true
 return false
}
