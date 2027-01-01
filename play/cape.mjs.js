import {portGrade52,capeRelief52,fishLane52,openBearing52} from './art/bluffs52-relief.mjs.js'
import {slipSurface52} from './art/bluffs52-ground.mjs.js'
import {capeBeds52} from './art/bluffs52-beds.mjs.js'
import {capeWood52} from './art/bluffs52-wood.mjs.js'
import {neckWood52,seaWindow52} from './art/bluffs52-window.mjs.js'
import {plantation} from './art/canopy.mjs.js'
import {specimen} from './art/specimens.mjs.js'
import {finishSurface} from './art/weathering.mjs.js'
// Local 1 metre triangular height field. D8's original crown sits on the
// same ground as the playable road. +Z in house coordinates faces east.
import {slip} from './landings.mjs.js'
import {createModel} from './assets/ponyo-high-water/model.mjs.js'
import {roadCut} from './inhabitants/cape-cut.mjs.js'
import {windwardKitchen} from './inhabitants/cape-kitchen.mjs.js'
const {min,max,hypot,sin,cos,abs,PI,floor,round}=Math
const X=8254,Z=4180,x0=8120,x1=8400,z0=4040,z1=4320,W=x1-x0+1,D=z1-z0+1,L=W*D
const cl=t=>max(0,min(1,t)),ease=(a,b,v)=>{let q=cl((v-a)/(b-a));return q*q*(3-2*q)},mix=(a,b,t)=>a+t*(b-a)
const Y=new Float32Array(L),dist=new Float32Array(L),lane=new Float32Array(L)
export const inCape=(x,z)=>x>=x0&&x<x1&&z>=z0&&z<z1
const entryFloor=(u,v)=>u>=-3.74&&u<=3.84&&v>=-3.58&&v<=3.58||u>3.7&&u<5.39&&v>-2.86&&v<.78
export const inKitchen=p=>!!p&&p.y>=40.85&&p.y<43.5&&entryFloor(p.x-X,p.z-Z)
export const capeGrove=(x,z)=>abs(x-X)<112&&abs(z-Z)<106
function footLane(x,z){
 const t=cl(((x-8250)*16+(z-4145)*19)/617)
 return [hypot(x-8250-16*t,z-4145-19*t),t]
}
const steps=480
export const coastRoad=Array.from({length:steps+1},(_,i)=>{
 const t=i/steps,a=2*PI*t,r=15+4*t+60*t*t
 return [X+r*cos(a),38.64-36.2*(.188*t+.812*t*t),Z-.94-r*sin(a)]
})
// A short, low quay opens into a small cove east of the winding road.
for(let i=1;i<=40;i++)coastRoad.push([8333+.006*i*i,2.44-.026*i,4179.06-i*.59])
// Keep the atlas sampler for shading the shared edge. The one-metre
// grid stops at the join and cannot see the opposite side of its slope.
let atlasSample
export function formCape(raw){
 atlasSample=raw
 dist.fill(1e4)
 for(let n=1;n<coastRoad.length;n++){
  let [u,v,w]=coastRoad[n-1],[a,b,c]=coastRoad[n],dx=a-u,dz=c-w,q=1/(dx*dx+dz*dz)
  for(let z=floor(w)-11;z<=w+12;z++)for(let x=floor(u)-11;x<=u+12;x++){
   const i=(z-z0)*W+x-x0,k=cl(((x-u)*dx+(z-w)*dz)*q),d=(x-u-dx*k)**2+(z-w-dz*k)**2
   if(d<dist[i]){dist[i]=d;lane[i]=mix(v,b,k)}
  }
 }
 for(let i=0;i<L;i++){
  let x=x0+i%W,z=z0+floor(i/W),u=x-X,w=z-Z,r=hypot(u,w)
  const b=raw(x,z),d=dist[i]=Math.sqrt(dist[i])
  const rock=sin(u*.28+w*.19)*cos(u*.052-w*.22)+.46*sin(w*.56+u*.11)+.24*cos(u*1.11-w*.21)
  const shore=2.15+.58*rock-ease(89,110,r)*10
  let y=mix(40.97,shore,ease(9,83+sin(.093*u)*5+cos(.15*w)*3,r))
  y+=ease(12,34,r)*(1-ease(70,95,r))*(1.88*rock+2.76*sin(.11*u+.073*w))
  // Fold the sea face down more sharply, retaining the existing road bench.
  y+=ease(19,39,r)*(1-ease(51,86,r))*ease(3,29,w)*(1-ease(1,6,Math.max(0,10-d)))*(4.7-9*ease(45,57,r))
  y=mix(y,b,ease(90,128,r))
  // Inland neck, the castle apron and access from the northern farm roads.
  y=mix(y,b,ease(-19,-75,w))
  y=mix(y,41,1-ease(14,28,hypot(x-8250,z-4140)))
  const cut=ease(65,92,u)*ease(-59,-24,w)*(1-ease(78,126,w))*ease(139,103,u)
  y=mix(y,min(y,-5+rock*.74),cut)
  y=capeRelief52(u,w,y,r,d,rock)
  y=mix(y,lane[i],1-ease(3.8,9.8,d))
  const court=(1-ease(6.7,11.5,abs(w-1.8)))*ease(3.5,7.2,u)*ease(17,13,u)
  y=mix(y,38.64,court)
  if(u>3&&u<14&&abs(w+.94)<2.1)y=mix(y,mix(41,38.6,cl((u-7.15)/4.71)),1-ease(1.3,2.1,abs(w+.94)))
  const [delta,t]=footLane(x,z)
  y=mix(y,41-4.36*ease(.38,1,t),ease(3.8,6.8,d)*(1-ease(1.72,4.3,delta)))
  // Common apron and low-gradient slipway. The same triangles feed
  // footsteps, shore transitions, keel depth and the rendered embankment.
  const side=abs(x-slip.x),along=z-slip.z
  if(side<24&&along>-25&&along<55){
   const a=(1-ease(13.5,23,side))*ease(-25,-13,along)*(1-ease(40,55,along))
   const ramp=slip.y-6.8*ease(12,42,along)
   y=mix(y,ramp,a)
  }
  // The 23 m wide slip used to cut diagonally through the outer lane.
  // Restore the crowned road, leaving the quay and pilot channel intact.
  if(x<8339&&x>8313&&along>0&&along<51&&d<6){
   const bed=ease(1,10,along)*ease(8339,8335,x)*(1-ease(3.2,5.84,d))
   y=mix(y,lane[i]-.015*d,bed)
  }
  Y[i]=fishLane52(x-8250,z-4140,y)
 }
}
export function capeY(x,z){
 const a=floor(x),b=floor(z),i=a-x0+W*(b-z0),u=x-a,v=z-b
 const y=u+v<=1?Y[i]*(1-u-v)+Y[i+1]*u+Y[i+W]*v:Y[i+W+1]*(u+v-1)+Y[i+1]*(1-v)+Y[i+W]*(1-u)
 // The D8 stone treads are 30.8 cm long. Keep this discontinuity out of
 // the 1 m hill mesh. Solid tread faces already come from the original.
 const e=x-X,f=z-Z+.94
 if(entryFloor(e,z-Z))return 41.14
 if(abs(f)<1.08&&e>7.327&&e<=11.947)return 41.148-.1658*floor((e-7.327)/.308)
 if(e>4.28&&e<=7.347&&abs(z-Z+.76)<1.715)return 41.14
 return y
}
// Remove only the coarse triangles replaced by the 1 m grid. The cut is
// aligned to both terrain LODs, with a deep seam skirt on the replacement.
export function withCapeCut(T,src,X0,Z0){
 if(X0!==1000||!(Z0===450||Z0===525))return src
 return src.map(index=>{
  const src=index.array,out=[]
  for(let i=0;i<src.length;i+=3){
   const a=src[i],b=src[i+1],c=src[i+2]
   if(a<7676&&b<7676&&c<7676&&inCape((X0+(a%101+b%101+c%101)/3)*8,(Z0+(floor(a/101)+floor(b/101)+floor(c/101))/3)*8))continue
   // The old east-west tile skirt ran through the new hill at z=4200.
   if(c>=7676||b>=7676){
    const edge=k=>k<7676?k:((k-=7676)<100?k:k<175?(k-100)*101+100:k<275?75*101+275-k:(350-k)*101)
    const e=edge(a),f=edge(b),g=edge(c)
    if(inCape((X0+(e%101+f%101+g%101)/3)*8,(Z0+(floor(e/101)+floor(f/101)+floor(g/101))/3)*8))continue
   }
   out.push(a,b,c)
  }
  return new T.Uint16BufferAttribute(out,1)
 })
}
// Existing foliage batches carry the shaded interior and the lighter edge
// growth. Keep the stair rails and the gap under the shelter clear even
// with the wider low-detail leaf fans. Each root follows the actual slope.
export function capeShrubs97(plants){
 const greens=[0x58773a,0x668939,0x719744,0x819f44]
 return (cx,cz,u,v,t,lift,shade,yaw,i)=>{
  const core=i===0||i===4
  let w=t*(core?.81:.73)
  if(cx<0&&cz>4)u=min(u,-.41-1.66*w)
  if(cx>2&&cx<3.2&&cz>5){
   w=min(.318,w)
   u=max(2.21+1.66*w,min(u,3.33-1.66*w))
  }
  if(cx>6.87&&cz>5)u=max(u,6.94+1.66*w)
  const x=X+v,z=Z-u,h=t*(core?.99:.84)+lift*.64
  plants.push([core?'Hedge':'Ivy',x,capeY(x,z)-.022,z,w,h,w*.87,core?0x436a39:greens[floor(shade*4)],yaw])
 }
}
// atlas and the renderer share this module's metre grid. Keep the
// synchronous factory for cached entry points and non-mobile callers.
export function mountCape(...args){
 const steps=mountCapeStages(...args)
 let next
 do{next=steps.next()}while(!next.done)
 return next.value
}
export function* mountCapeStages(T,scene,block,stamp,tex,noise){
 const group=new T.Group();scene.add(group);group.visible=false;group.name='汐見岬'
 const plants=[],crags=[]
 const model=createModel(T,(a,b)=>capeY(X+b,Z-a)-13,true,capeShrubs97(plants))
 model.rotation.y=PI*.5;model.position.set(X,13,Z);group.add(model)
 for(const [a,b,h,w] of [[-.491,-7.861,8.053,3.06],[2.175,-8.893,6.88,2.075],[8.711,2.41,7.26,2.64],[10.645,9.533,4.11,1.74]]){
  const x=X+b,z=Z-a
  plants.push([b>0?'Oak1':'Oak0',x,capeY(x,z)-.067,z,w*1.1,h*.96,w*1.08,b>0?0x578133:0x668e37,b])
 }
 for(const o of model.children){
  if(o.name==='庭木與海風林'&&specimen('Oak0'))o.visible=false
  o.castShadow=true;o.receiveShadow=true
  if(!/黃牆|捲邊|門窗/.test(o.name))continue
  const m=o.material=o.material.clone()
  m.emissive?.setHex(o.name.startsWith('黃牆')?0x462808:o.name.startsWith('捲邊')?0x451507:0x281908)
  m.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 cottage;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n cottage=position;')
   s.fragmentShader='varying vec3 cottage;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 w=cottage*vec3(23.,27.,23.);
    float fleck=sin(w.y+sin(w.z*2.))*sin(w.z+w.x+sin(w.y*1.67));
    float wash=smoothstep(28.,30.4,cottage.y);
    float halo=1.-smoothstep(.15,1.23,distance(cottage,vec3(1.76,30.96,5.81)));
    diffuseColor.rgb*=vec3(1.15,1.08,.97)*(.92+.18*wash+.042*fleck);
    float tileTone=smoothstep(.105,.297,diffuseColor.r-diffuseColor.g)*smoothstep(32.4,34.1,cottage.y);
    diffuseColor.rgb*=mix(vec3(1.),vec3(1.064,.861,.789),tileTone);
    diffuseColor.rgb+=vec3(.62,.35,.11)*halo*halo;`)
  }
  finishSurface(m,'town')
 }
 yield
 const kitchen=windwardKitchen(group,model),cuttings=roadCut(group,coastRoad,capeY)
 block(X-17.96,Z-.83,4.06,capeY(X-18,Z)-2,capeY(X-18,Z)+4.6)
 for(const [x,z] of [[-.491,-7.861],[2.175,-8.893],[8.711,2.41],[10.645,9.533]])block(X+z,Z-x,.25,37,46)
 const p=[],c=[],uv=[],indices=[[],[]],tone=new T.Color(),tint=new T.Color()
 for(let i=0;i<L;i++){
  if(i%4096===0)yield
  const x=x0+i%W,z=z0+floor(i/W),y=Y[i],d=dist[i],g=hypot(y-Y[min(i+1,L-1)],y-Y[min(i+W,L-1)])
  const k=.45+.23*sin(x*.19+z*.11)+.13*sin(z*.32)+.13*cos(x*.55-z*.22)
  tone.set(0x356731).lerp(tint.set(0x9bb342),.22+.69*k)
  tone.lerp(tint.set(0x766a52),ease(1.25,2.95,g)*.71)
  tone.lerp(tint.set(0xe1cb92),1-ease(.8,4,y))
  tone.lerp(tint.set(0x347b75),1-ease(-2,.8,y))
  tone.lerp(tint.set(0xbfa781),1-ease(2.76,3.8,d))
  tone.lerp(tint.set(0x817e73),1-ease(2.28,2.61,d))
  const pad=ease(4,8,z-4140)*(1-ease(.8,1.85,footLane(x,z)[0]))*ease(2.58,3.4,d)
  if(z<4169)tone.lerp(tint.set(0xe3c48e),pad)
  const mu=1-ease(98,133,hypot(x-X,z-Z))
  c.push(tone.r,tone.g,tone.b,mu);p.push(x,y,z);uv.push(x/11200,1-z/7800)
 }
 yield
 const edge=[]
 for(let i=0;i<W-1;i++)edge.push(i)
 for(let i=0;i<D-1;i++)edge.push(i*W+W-1)
 for(let i=0;i<W-1;i++)edge.push(L-i-1)
 for(let i=0;i<D-1;i++)edge.push(L-(i+1)*W)
 for(const j of edge){p.push(p[3*j],Y[j]-18,p[3*j+2]);c.push(0,0,0,0);uv.push(uv[j*2],uv[j*2+1])}
 for(let k=0;k<2;k++){
  const q=k?4:1,ix=indices[k]
  for(let j=0;j<D-1;j+=q)for(let i=0;i<W-1;i+=q){
   let a=i+j*W,b=a+W*q
   ix.push(a,b,a+q,b,b+q,a+q)
  }
  for(let i=0;i<edge.length;i+=q){let j=(i+q)%edge.length;ix.push(edge[i],edge[j],L+i,edge[j],L+j,L+i)}
  indices[k]=new T.Uint32BufferAttribute(ix,1)
 }
 yield
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('capeInk',new T.Float32BufferAttribute(c,4))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices[0]);geo.computeVertexNormals()
 // The 18 m skirt shares the rim vertices. Its vertical faces otherwise
 // overwhelm the 1 m top triangles, drawing a dark rectangle in raking light.
 // Match world.mjs.js' centred normals at each 8 m atlas knot, then interpolate
 // along the same edge. Both index levels keep their full skirts and heights.
 const normal=geo.attributes.normal
 function rimNormal(j){
  const x=p[3*j],z=p[3*j+2]
  return new T.Vector3(atlasSample(x-8,z)-atlasSample(x+8,z),16,
   atlasSample(x,z-8)-atlasSample(x,z+8)).normalize()
 }
 const blend=new T.Vector3()
 let a=rimNormal(edge[0])
 for(let i=0;i<edge.length;i+=8){
  const b=rimNormal(edge[(i+8)%edge.length])
  for(let k=0;k<8;k++){
   blend.lerpVectors(a,b,k/8).normalize()
   normal.setXYZ(edge[i+k],blend.x,blend.y,blend.z)
  }
  a=b
 }
 const roadWidth=new Float32Array(L+edge.length)
 for(let i=0;i<L;i++)roadWidth[i]=min(10,dist[i])
 roadWidth.fill(10,L)
 geo.setAttribute('verge',new T.BufferAttribute(roadWidth,1))
 const land=new T.MeshLambertMaterial({map:tex})
 land.customProgramCacheKey=()=> 'windward-lane'
 land.onBeforeCompile=s=>{
  s.uniforms.capeGrain={value:noise}
  s.vertexShader='attribute float verge;attribute vec4 capeInk; varying vec4 pigment; varying vec4 coast;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npigment=capeInk; coast=vec4(position,verge);')
  s.fragmentShader='uniform sampler2D capeGrain;varying vec4 pigment; varying vec4 coast;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   vec2 uvCoast=coast.xz-vec2(8254.,4180.);
   vec2 uvRock=uvCoast+vec2(.63,.91)*coast.y;
   float lane=coast.w;
   float macro=texture2D(capeGrain,uvCoast*.00043).r;
   float mids=texture2D(capeGrain,uvRock*.0033).r;
   float close=texture2D(capeGrain,uvCoast*.1175).r;
   float stone=texture2D(capeGrain,uvRock*.026).r;
   float slope=1.-abs(normalize(cross(dFdx(coast.xyz),dFdy(coast.xyz))).y);
   float ledge=smoothstep(.122,.446,slope+.21*(mids-.44)+.13*(stone-.52));
   vec3 shale=mix(vec3(.073,.065,.045),vec3(.41,.362,.241),.39*macro+.44*mids+.17*stone);
   float band=fract((coast.y+.109*uvCoast.x-.079*uvCoast.y+.59*mids+.27*stone)*.53);
   vec2 verticalFace=vec2((uvCoast.x-.64*uvCoast.y)*.006,coast.y*.012);
   float shelf=texture2D(capeGrain,verticalFace+vec2(.034,.16)*mids).r;
   float broken=smoothstep(.11,.57,band+.38*shelf);
   shale*=.43+.38*broken+.19*stone+.46*shelf;
   float shadowFold=1.-smoothstep(.015,.15,abs(band-.26+.32*(stone-.35)));
   shale*=1.-.28*shadowFold*smoothstep(.57,.76,mids);
   vec3 moss=pigment.rgb*mix(vec3(.69,.82,.89),vec3(1.27,1.17,.95),macro);
   vec3 soil=mix(moss,shale,ledge*.93*smoothstep(3.43,5.52,lane));
   float salt=1.-smoothstep(.42,1.51,coast.y+.53*(mids-.5));
   soil=mix(soil,vec3(.119,.138,.121)*(.71+stone*.43),salt*smoothstep(.08,.23,slope)*.81);
   soil*=.60+.45*mids+.25*close+.17*stone;
   float asphalt=1.-smoothstep(2.26,2.66,lane+.13*(mids-.5));
   float track=1.-smoothstep(.14,.46,abs(lane-1.07)+.17*(stone-.5));
   vec3 aggregate=mix(vec3(.128,.123,.115),vec3(.272,.25,.214),.4*mids+.28*stone+.32*macro);
   aggregate*=.76+.39*close+.14*stone-.12*track;
   soil=mix(soil,aggregate,asphalt);
   ${slipSurface52}
   diffuseColor.rgb=mix(diffuseColor.rgb,soil,pigment.a);
   ${portGrade52('coast','diffuseColor.rgb','capeGrain')}`)
 }
 finishSurface(land,'soil')
 const hill=new T.Mesh(geo,land);hill.name='港灣迴旋坡';hill.receiveShadow=true;scene.add(hill)
 yield
 const posts=[],flowers=[]
 const lines=[],colors=[]
 function line(a,b,w,h,col){
  const dx=b[0]-a[0],dz=b[2]-a[2],len=hypot(dx,dz),u=-dz*w/(2*len),v=dx*w/(2*len)
  const rgb=tone.set(col).toArray()
  for(let [pt,i] of [[a,1],[a,-1],[b,-1],[a,1],[b,-1],[b,1]]){
   lines.push(pt[0]+u*i,pt[1]+h,pt[2]+v*i);colors.push(...rgb)
  }
 }
 function at(i,d){
  const [x,y,z]=coastRoad[i],[x1,,z1]=coastRoad[max(i-1,0)],[x2,,z2]=coastRoad[min(i+1,coastRoad.length-1)],len=hypot(x2-x1,z2-z1)
  const xx=x-(z2-z1)*d/len,zz=z+(x2-x1)*d/len
  return [xx,capeY(xx,zz),zz]
 }
 for(let i=18;i<coastRoad.length-1;i++)
  for(const j of [-1,1])line(at(i,j*2.15),at(i+1,j*2.15),.12,.059,0xffefc0)
 for(let i=0;i<5;i++){
  const t=.3+i*.125,x=8250+t*16-1.5,z=4145+t*19+1.32,y=capeY(x,z)
  posts.push([x,y+.25,z,.16,1.17,.16,0x9f7952],[x,y+.89,z,.19,.16,.19,0xffdb8f])
 }
 let r=73432
 const rnd=()=>((r=Math.imul(1664525,r)+1013904223>>>0)/4294967296)
 for(let i=0;i<3400;i++){
  const x=X+(rnd()-.5)*222,z=Z+(rnd()-.5)*200,j=round(x)-x0+W*(round(z)-z0),y=capeY(x,z),d=dist[j],R=hypot(x-X,z-Z)
  if(abs(x-slip.x)<19&&abs(z-slip.z)<23||d<4||R<16||hypot(x-8250,z-4140)<18||footLane(x,z)[0]<3.2)continue
  if(y>-2&&y<2.6&&!(x>8324&&z<4192)){
   const w=.5+rnd()*2.7
   crags.push(["Granite"+(13+i%3),x,y-.31,z,w,w*.85,w*.82,rnd()>.5?0x655d50:0x746d5e,rnd()*PI])
  }else if(d>7.1&&R>32&&z<4195&&y>4&&i<325&&abs(x-8250)>33){
   const h=2.8+6*rnd(),w=h*.39
   const hue=rnd()>.4?0x3d7444:0x6a963b
   if(openBearing52(x-X,z-Z))continue
   plants.push([i%2?'Oak0':'Oak1',x,y-.12,z,w,h,w*1.12,hue,x*.24])
   block(x,z,w*.12,y-2,y+.8*h)
  }else if(y>4&&R<80){
   let w=.22+rnd()*.7
   plants.push(['Ivy',x,y-.02,z,w,w*.74,w,rnd()>.5?0x6a9845:0x7fab44,z])
   if(i%7===0)flowers.push([x,y-.02,z,.43,.65*w+.14,.41,0xfff3da,z])
  }
 }
 const ribbon=new T.BufferGeometry()
 ribbon.setAttribute('position',new T.Float32BufferAttribute(lines,3));ribbon.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 group.add(new T.Mesh(ribbon,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})))
 for(const [g,a] of [[new T.BoxGeometry(),posts]])if(a.length){const unit=stamp(group,g,a);unit.castShadow=unit.receiveShadow=true}
 // Outcrops follow the sea face, backing off from the access lane,
 // trees and the hardstand. All stems are sampled at their exact footing.
 const grass=[]
 for(let j=0;j<11360;j++){
  if(j%1536===0)yield
  const x=X+(rnd()-.5)*174,z=Z+(rnd()-.5)*155,i=round(x)-x0+W*(round(z)-z0)
  const y=capeY(x,z),k=hypot(x-X,z-Z)
  if(y<1.5||dist[i]<3.46||k<12.7||footLane(x,z)[0]<2.25||hypot(x-8250,z-4140)<17||abs(z-slip.z)<24&&abs(x-slip.x)<23)continue
  const dx=capeY(x+.5,z)-capeY(x-.5,z),dz=capeY(x,z+.5)-capeY(x,z-.5)
  const slope=hypot(dx,dz)
  const vein=sin(.208*x+.116*z)+.72*cos(.348*z-.22*x)+.42*sin(.63*x-.14*z)
  if(slope>.61&&vein>.34&&j%2===0&&dist[i]>5.31&&k>18){
   const w=.62+rnd()**1.67*1.11,h=w*(.91+min(.96,slope*.47))
   const into=.41*w/max(.01,slope),yaw=Math.atan2(dx,dz)
   crags.push(['Granite'+(13+j%3),x+dx*into,y-h*.35,z+dz*into,w*1.53,h*.91,w*.83,j%4?0xa59b7c:0x918e73,yaw,-Math.atan(slope)*.64,-.09])
   if(vein>1.19)plants.push(['Hedge',x+dx*into,y+.06,z+dz*into,w*1.2,h*.52,w*.91,0x7a963c,yaw])
   if(j%4===0)plants.push(['Ivy',x,y-.19,z,w*.71,.4+w*.46,w*.66,0x689033,x])
   continue
  }
  if(slope>1.45||sin(.23*x)+sin(.15*z+x*.08)+.88*rnd()<.012)continue
  const w=.28+.46*rnd()
  grass.push([x,y-.052,z,w,w*(.38+rnd()*.62),w,j%3?0xbec669:0x7d9f3d,x])
 }
 neckWood52(plants,capeY,block,coastRoad)
 const stone=new T.MeshLambertMaterial({vertexColors:true,emissive:0x130f0b})
 finishSurface(stone,'rock')
 yield
 const seaShelf=seaWindow52(group,stone,capeY,block,plants,coastRoad)
 yield
 const rustle=plantation(group,plants),wood=capeWood52(group)
 yield
 const beds=capeBeds52(group,capeY,block,crags,grass,flowers,stone,coastRoad)
 return (pos,t=0,quality=true)=>{
  const d=hypot(pos.x-X,pos.z-Z,pos.y-40)
  kitchen(pos,t,quality);cuttings(d);rustle(d);wood(pos,quality);seaShelf(d,quality);beds(d,t,quality)
  group.visible=d<2550;model.visible=d<1070
  geo.index=indices[d<730?0:1]
 }
}
