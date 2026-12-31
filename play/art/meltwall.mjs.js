// Meltwater over the measured southern lip of the hanging valley. The
// inlet, ice fractures and current share one bed instead of a flat cutout.
import * as T from '../vendor/three.module.min.js'
import {random,tau} from '../sculpt.mjs.js'
const {min,max,sin,cos}=Math
// Glacial deposits run along the measured current, including its bends.
// A wet foot, banded schist, an overhanging ice shelf and a snow catchment
// turn into the terrain at the back. Re-using the rim vertices for every
// hanging shard avoids loose icicles on the steeper south face.
function moraine52(b,ground,bed,N,side){
 const r=random(side<0?15377:34631)
 const rim=[
  // cross-stream offset in metres, depth, rock, light
  [-.273,-.238,0x303f4a,.51],[-.161,.026,0x2f454e,.62],[-.027,.126,0x46616a,.81],
  [.052,.302,0x526876,.79],[.124,.359,0x303e47,.67],[.214,.386,0x243238,.59],
  [.062,.415,0x3f5558,.73],[.051,.472,0x6c878a,.89],[.254,.574,0x718488,.86],
  [.357,.632,0x53646a,.72],[.213,.667,0x7797a0,.876],[.136,.722,0x8aafb9,.98],
  [.146,.769,0xabc9cf,.97],[.301,.827,0xdae6e8,1.042],[.914,.909,0xd3e2e7,.999],
  [1.767,.994,0xe2e8ea,1.026],[2.68,.821,0xc9d8e0,.938],[3.78,.352,0x8c9ca6,.825],
  [5.36,-.272,0x738894,.765]]
 let prior,lip
 const joints=[0]
 for(let u=.023;u<.954;u+=.029+r()*.061){
  joints.push(u,u+.0012,u+.0069)
 }
 joints.push(1)
 for(let index=0;index<joints.length;index++){
  const u=joints[index],deep=index%3===2
  const [x,,z]=bed(N*u,side),[mx,,mz]=bed(N*u,0)
  const w=z-mz,normal=(x-mx)/w
  const q=sin(u*7.6+side*.6),slump=sin(11.2*u+side*1.331),plate=sin(27*u+side*3.71)
  const fade=min(1,u*16,(1-u)*21)
  // Two banks are alternately scoured and exposed. Keep the foot of
  // the nearer buttress below the iron deck on the downstream turn.
  const apron=side<0?.41+.59*(1.+cos(17*u+1.396))*.5:1
  const lift=fade*apron*(1.793+.777*slump+.288*plate+1.17*sin(u*3.14159)+r()*.491)*(deep?.694:1.)
  const setback=.134*q+.263*plate+.096*slump+.179*r()+(deep?.344:0.)
  const pitch=.051*sin(23.18*u)+.029*slump
  const row=[],jag=.721+.493*r()
  let front
  for(let i=0;i<rim.length;i++){
   const [d,h,color,shade]=rim[i]
   const gap=i===0?-.631:(i<2?-.23:setback)
   const run=(d*(.886+.175*q+.249*r())+gap+.071*sin(h*9.71+u*23.4))
   const a=side*run
   const du=h*.216*(.151+slump)
   const X=x+normal*a+du,Z=z+a+.373*du
   const base=ground(X,Z)
   const rise=h<0?h*3.87:lift*(h+pitch*sin(h*4.671)+.017*r())-.39*(1-fade)
   // Ease the downstream tail under the abutment, including the
   // underside of the arch. The middle of the stream stays unaltered.
   const Y=base+rise+max(-3.57,min(0,Z+184.97)*2.21)
   const snow=i>=12&&i<17
   const stain=snow?.986+.064*sin(1.819*i+u*13.):(.864+.124*plate+.127*jag)
   row.push(b.pt(X,Y,Z,color,shade*stain*(deep?.772:1.)))
   if(i===11)front=[X,Y,Z]
  }
  if(prior){
   if(side<0)b.band(row,prior,false)
   else b.band(prior,row,false)
   const L=Math.hypot(front[0]-lip[0],front[2]-lip[2])
   if(L>.284&&lift>.96&&!deep){
    const count=Math.floor((.456+1.671*r())*L)
    for(let j=0;j<count;j++){
     const t=(j+.417*r()+.181)/count
     const [X,Y,Z]=lip.map((v,k)=>v+(front[k]-v)*t)
     const len=min(Y-ground(X,Z)-.078,.166+(.458+1.188*r())*r())
     if(len<.194)continue
     const w=.043+.116*r(),dx=.082*r(),dz=-side*(.056+.135*r())
     const shoulder=[X+dx,Y-.328*len,Z+dz],tip=[X+dx+.029,Y-len,Z+1.106*dz]
     b.beam([X,Y+.041,Z],shoulder,w*1.178,0x97becb,5,.719*w,false)
     b.beam(shoulder,tip,.723*w,j%3?0xcbe2e7:0xafd1df,5,.012)
    }
   }
  }
  prior=row;lip=front
 }
}
export function meltwall(root,b,ground){
 const r=random(616319),V=new Float32Array(39*3),N=65
 function bed(j,bias){
  const u=j/N,w=1.27+1.45*sin(u*3.3)**2+.249*cos(27*u)
  const jx=25.615-31.18*u+.57*cos(15*u),jz=-170.841-14.373*u+.681*sin(u*11.39)
  const x=jx-.521*bias*w,z=jz+bias*w
  return [x,ground(x,z),z]
 }
 for(const side of [-1,1])moraine52(b,ground,bed,N,side)
 const positions=[],uv=[],index=[]
 for(let j=0;j<=N;j++)for(let i=0;i<15;i++){
  const w=(i-7)/7,[x,y,z]=bed(j,w)
  const q=(1-w*w)
  positions.push(x,y-.013+.143*q+q*.036*sin(i*1.76+j*.793),z)
  uv.push(w,j/N)
  if(j&&i){
   const n=j*15+i
   index.push(n-16,n-15,n,n,n-1,n-16)
  }
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geometry.setIndex(index);geometry.computeVertexNormals()
 const water=new T.MeshLambertMaterial({color:0xa5d3cd,side:T.DoubleSide})
 const drift={value:0}
 water.onBeforeCompile=s=>{
  s.uniforms.drip52=drift
  s.vertexShader='varying vec2 iceLine52;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n iceLine52=uv;')
  s.fragmentShader=`varying vec2 iceLine52;
   uniform float drip52;
   float chuteHash52(vec2 cell){
     vec3 n=fract(vec3(cell.xyx)*vec3(.1187,.1353,.0941));
     n+=dot(n,n.yzx+19.73);
     return fract((n.x+n.y)*n.z);
   }
   float chute52(vec2 u){
     vec2 p=floor(u),a=fract(u);
     a=a*a*(3.-2.*a);
     return mix(mix(chuteHash52(p),chuteHash52(p+vec2(1.,0.)),a.x),
                mix(chuteHash52(p+vec2(0.,1.)),chuteHash52(p+vec2(1.)),a.x),a.y);
   }
  `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float cross52=iceLine52.x,down52=iceLine52.y*45.;
   float edge52=abs(cross52),bank52=smoothstep(.589,1.,edge52);
   float bed52=chute52(vec2(cross52*3.19,down52*.636));
   float push52=drip52*2.924;
   float cut52=down52-push52+.46*bed52-.739*edge52;
   float curl52=chute52(vec2(2.971*cross52+.883*bed52,.721*cut52));
   float width52=cross52+.236*(curl52-.48)+.177*(bed52-.5);
   float narrow52=chute52(vec2(17.8*width52,cut52*1.02));
   float spin52=chute52(vec2(cross52*8.19+1.13*narrow52,1.511*down52-push52*1.215));
   float flake52=chute52(vec2(width52*49.41,3.72*cut52+2.611*spin52));
   float rolls52=.39*curl52+.35*spin52+.26*bed52;
   float line52=.37*narrow52+.21*flake52+.42*rolls52;
   float foam52=smoothstep(.471,.764,line52+.147*bank52+.135*smoothstep(.596,.718,rolls52));
   vec3 deep52=mix(vec3(.023,.13,.162),vec3(.107,.364,.427),.73*rolls52+.27*flake52);
   vec3 eddy52=mix(deep52,vec3(.274,.586,.618),smoothstep(.369,.78,rolls52+.151*narrow52));
   diffuseColor.rgb=mix(eddy52,vec3(.877,.937,.989)*(.806+.263*flake52),foam52);
   diffuseColor.rgb*=1.-.246*smoothstep(.868,.997,edge52);
  `)
 }
 const panel=new T.Mesh(geometry,water)
 panel.name='岩縫融雪溪';panel.receiveShadow=true;root.add(panel)
 const mist=new T.BufferGeometry(),jitter=[],life=new Float32Array(V.length/3)
 for(let i=0;i<V.length;i+=3){
  // Spray leaves the actual white water at a narrow bend. Follow its
  // current for the landing point so the arc returns to the stream.
  const w=2*r()-1,u=.223+r()*.327
  const A=bed(N*u,w*.79),B=bed(N*(u+.021+.038*r()),.731*w+.124*(r()-.5))
  V.set(A,i)
  jitter.push([A,B,r(),.38+.66*r(),.718+.618*r()])
 }
 mist.setAttribute('position',new T.BufferAttribute(V,3).setUsage(T.DynamicDrawUsage))
 mist.setAttribute('plume52',new T.BufferAttribute(life,1).setUsage(T.DynamicDrawUsage))
 const spray=new T.PointsMaterial({size:.251,transparent:true,opacity:.673,depthWrite:false,color:0xf2fcff})
 spray.onBeforeCompile=s=>{
  s.vertexShader='attribute float plume52; varying float rise52;\n'+s.vertexShader.replace(
   '#include <begin_vertex>','#include <begin_vertex>\n rise52=plume52;')
  s.fragmentShader='varying float rise52;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 p52=2.*gl_PointCoord-1.;
    float core52=1.-smoothstep(.02,.953,dot(p52,p52));
    diffuseColor.a*=core52*rise52;
  `)
 }
 const plumes=new T.Points(mist,spray)
 plumes.name='融雪溪・飛沫'
 root.add(plumes)
 return time=>{
  drift.value=time
  for(let i=0;i<jitter.length;i++){
   const [a,b,d,h,rate]=jitter[i],u=(time*rate+d)%1,arc=4*u*(1-u)
   V[3*i]=a[0]+(b[0]-a[0])*u
   V[3*i+1]=a[1]+(b[1]-a[1])*u+.147+h*arc
   V[3*i+2]=a[2]+(b[2]-a[2])*u+.183*arc*sin(d*tau)
   life[i]=arc*(.596+.442*d)
  }
  mist.attributes.position.needsUpdate=true
  mist.attributes.plume52.needsUpdate=true
 }
}
