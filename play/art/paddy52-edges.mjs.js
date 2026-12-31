// Hand-set stone along the culverts. Most of the bank is packed soil,
// with short rushes where water laps over the lower rim. The channel and
// bridge locations come from the authored irrigation set in harvest52.
import {height} from '../atlas.mjs.js'
import {X,Y,Z} from '../sato-household.mjs.js'
import {charts47} from "./weathering.mjs.js"
import {batch,random,sin,cos,PI,max,min,abs,shade} from '../sculpt.mjs.js'
import {turnOut52,field52,gateZ52,canal52,bridges52,bridgeDistance,ditch52,channelRows52,paddyRoots52} from './paddy52-survey.mjs.js'

function texture52(T,U,name,wind=false){
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 mat.customProgramCacheKey=()=>name
 mat.onBeforeCompile=s=>{
  s.uniforms.soil52=U.soil
  s.uniforms.mud52={value:charts47().soil||U.soil.value}
  s.uniforms.turf52={value:charts47().lea52||U.soil.value}
  s.uniforms.wind52=U.gust;s.uniforms.time52=U.tm
  s.uniforms.crop52=U.crop;s.uniforms.damp52=U.drizzle
  s.vertexShader='varying vec3 farm52; uniform float time52, wind52;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   farm52=position;
   ${wind?`float wiggle52=sin(position.x*1.71+position.z*.91+time52*2.33);
   float bend52=smoothstep(.16,.62,position.y);
   transformed.xz+=vec2(.062,.031)*wind52*bend52*(.82+.659*wiggle52+.201*sin(2.6*wiggle52));`:''}`)
  s.fragmentShader='varying vec3 farm52; uniform sampler2D soil52,mud52,turf52; uniform float damp52; uniform vec4 crop52;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 uv52=farm52.xz+farm52.y*vec2(.3,.47);
   vec3 peat52=texture2D(soil52,uv52*.384).rgb;
   float mote52=texture2D(soil52,uv52*2.077).g;
   float wet52=1.-smoothstep(.064,.193,farm52.y+.062*(peat52.b-.41));
   vec4 blade52=texture2D(turf52,uv52*.148+vec2(.012*peat52.b,.014*mote52));
   vec4 loam52=texture2D(mud52,uv52*.543);
   float streak52=texture2D(turf52,vec2(.31,.21)*uv52.yx+blade52.xy*.028).b;
   float green52=smoothstep(.003,.085,diffuseColor.g-diffuseColor.b)*smoothstep(-.06,.075,diffuseColor.g-diffuseColor.r);
   float tufts52=clamp(.89+.93*(blade52.b-.543)+.71*(loam52.b-.5)+.84*(streak52-.49),.31,1.47);
   diffuseColor.rgb*=.83+.33*peat52.r+.21*(mote52-.5);
   diffuseColor.rgb*=mix(vec3(.84,.89,.93),vec3(.68,.807,.934),green52)*tufts52;
   diffuseColor.rgb+=vec3(.014,.013,.011)*loam52.a;
   ${wind?'':`float exposed52=smoothstep(.37,.57,.51*loam52.a+.23*blade52.a+.26*peat52.b);
   float toe52=1.-smoothstep(.13,.245,farm52.y+.039*(streak52-.5));
   vec3 worn52=mix(vec3(.049,.044,.029),vec3(.143,.097,.055),loam52.b)*tufts52;
   diffuseColor.rgb=mix(diffuseColor.rgb,worn52,green52*toe52*(.091+.57*exposed52));`}
   diffuseColor.rgb*=mix(vec3(1.),vec3(.58,.641,.685),.79*wet52+.21*damp52);
   ${wind?`diffuseColor.rgb*=mix(vec3(1.),vec3(1.36,.827,.777),crop52.w*.723);`:''}`)
  if(!wind)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   vec2 relief52=(loam52.rg-.5)*.43+(blade52.rg-.5)*.53;
   normal=normalize(normal+(viewMatrix*vec4(relief52.x,0.,relief52.y,0.)).xyz);`)
 }
 return mat
}

const slate=[0x77756a,0x998574,0x6c706a,0x72695d,0x8e8977,0x796955]
function rock(b,r,x,z,w,d,h,angle=0,moss=false){
 const C=cos(angle),S=sin(angle),col=slate[Math.floor(r()*slate.length)]
 const dx=(r()-.5)*.26,tilt=(r()-.5)*.17,depth=.57+.23*r()
 const low=[],mid=[],top=[]
 for(const [u,v] of [[-.92,-.57],[-.06,-1],[.84,-.75],[.93,.56],[.3,.91],[-.77,.75]]){
  const q=.87+.219*r(),X=q*(w*u*C-d*v*S),Z=q*(w*u*S+d*v*C)
  const f=.81+.216*r()+dx*u+tilt*v
  low.push(b.pt(x+X*.94,-.051,z+Z*.98,0x50473b,.69))
  mid.push(b.pt(x+X,h*.59*f,z+Z,col,.69+.21*r()))
  top.push(b.pt(x+X*depth+.067*w,h*f,z+Z*depth,moss&&r()<.64?0x6d762f:col,.92+.231*r()))
 }
 b.band(low,mid);b.band(mid,top)
 for(let j=2;j<top.length;j++)b.idx.push(top[0],top[j-1],top[j])
}

function rush(b,r,x,y,z,h,n,side=1,feather=false){
 const a=r()*PI
 for(let k=0;k<n;k++){
  const t=a+2.399*k,c=cos(t),s=sin(t)
  const H=h*(.59+.62*r()),w=(.024+.014*r())*min(1.7,h*3.73)
  const colour=k%3===0?0x9aab3f:k%3===1?0x799429:0x628031
  const u=x+.118*c,v=z+.087*s,lean=side*H*(.076+.364*r())
  const P=(q,t,hs)=>b.pt(u+c*H*q+lean*q-s*t*w,y+H*hs,v+s*H*q+c*t*w,colour,.42+hs*.9)
  const l=P(0,-1,0),u1=P(0,1,0),m=P(.25,-.77,.67),d=P(.25,.74,.67),e=P(.56,0,.73+.38*r())
  b.idx.push(l,u1,m,u1,d,m,m,d,e)
 }
 if(feather){
  const v=[x+.083*side,y+h*1.31,z]
  b.beam([x,y,z],v,.011,0x8b8f38,3,.008,false)
  b.beam(v,[v[0]+.07*side,v[1]+.144,v[2]],.031,0xab8050,5,.021)
 }
}

// Strands of wild mint, iris and dock overhang bends of the channel.
// Light edges and a darker underside stay readable at eye level.
function iris(b,r,x,y,z,h,c){
 const a=r()*PI,t=h*(.77+r()*.26)
 const p=[x+t*.13*cos(a),y+t,z+t*.13*sin(a)]
 b.beam([x,y,z],p,.009,0x687533,4,.007,false)
 for(let j=0;j<6;j++){
  const k=a+j*PI/3,C=cos(k),S=sin(k),R=h*(j%2?.279:.173)
  const point=(r,w,f)=>[p[0]+(r*C-w*S)*R,p[1]+f*R,p[2]+(r*S+w*C)*R]
  b.quad(p,point(.65,.4,.31),point(1,0,j%2?-.14:.88),point(.68,-.35,.24),c,j%2?.93:1.3)
 }
 b.ell(...p,.024,.026,.024,0xd7b037,5,3)
}

function ditch(b,t,stems,r){
 const soil=[0x574531,0x766442,0x886849,0x73764a,0x68813c,0x818744,0x897138]
 const light=[.62,.92,1,.97,1.03,.96,.78]
 for(const s of [-1,1])for(const dr of [-1,1]){
  let last
  for(const {z,h,a,channel,q,x,y} of channelRows52(s,dr)){
   const tint=.71+.14*q+.22*r()
   const row=x.map((u,i)=>b.pt(s*u,y[i],z,soil[i],tint*light[i]))
   if(last)b.band(last,row,false)
   last=row
   if(bridgeDistance(z)<1.41||abs(z-gateZ52)<1.1)continue
   if(dr<0&&abs(z)<12.4){
    const dx=a+.327+.29*r()
    rush(stems,r,s*(channel-dx),h*.521,z,.097+r()*.127,5,s)
   }
   const near=abs(z-14)<3.5||abs(z+23)<3.3||abs(z-gateZ52)<2.36
   const vein=q>.26&&cos(z*.86)>.13
   if(near||vein||r()<.107){
    const w=.12+r()**2*.217
    const X=s*(channel+dr*(a+.026+.133*r()))
    rock(t,r,X,z,w,.16+.26*r(),min(.326,h+.045+.084*r()),.6*(r()-.5),r()<.57)
   }
   if(q>-.91&&r()>.23){
    const H=.16+.34*r()**2,taper=dr>0?.78:1
    const crest=s*(channel+dr*(a+.13+.276*r()))
    rush(stems,r,crest,h-.067,z,H*taper,5,-s*dr,H>.421&&r()>.31)
    if(H>.312&&r()<.233)iris(stems,r,crest,h-.035,z,H+.153,r()<.71?0x927ec8:0xe4d4a4)
   }
  }
 }
 // Dry-laid stepping headers at the weir, rebated bridge piers and
 // a pair of stone-lined runnels leading to the first rice rows.
 for(const s of [-1,1]){
  const x=s*canal52
  for(const z of bridges52)for(const side of [-1,1]){
   for(let k=0;k<6;k++){
    const Z=z-1.36+k*.542,Y=.161+.015*sin(k*1.7)
    rock(t,r,x+.958*side,Z,.317,.31,Y*(k===0||k===5?1.46:.96),.12*k,k%3===0)
   }
   const X=x+side*1.63
   for(let k=0;k<17;k++){
    const Z=z-1.019+(k%8)*.291
    const d=.171+(k>=8?.207:0)
    rock(t,r,X+side*d,Z,.11+r()*.111,.21,k>=8?.092:.173,.34*r())
   }
  }
  for(const dir of [-1,1]){
   for(let j=0;j<6;j++){
    const X=x+s*(.96+j*.37)
    rock(t,r,X,gateZ52+dir*(.431+.077*r()),.251,.18,.238+r()*.077,.29*r(),j%3===1)
   }
   for(const z of [-30.7,29.03]){
    const X=x+dir*.75
    rock(t,r,X,z,.48,.35,.31,.32*dir,true)
    rush(stems,r,X,.15,z,.43,8,s,true)
   }
   // A dark culvert mouth below a low stone headwall at either end.
   const z=dir<0?-30.73:29.16
   b.box(x,.059,z,2.08,.211,.35,0x675849)
   b.box(x,.116,z-dir*.195,1.427,.156,.051,0x28251f)
   b.box(x,.201,z,2.197,.097,.496,0x887b62)
   for(let k=0;k<9;k++)rock(t,r,x-1+k*.25,z+dir*(.374+.15*r()),.218,.176,.072+r()*.17,.24*k)
  }
 }
}

// Near the landing the authored flower beds stop for the crossing. Set
// three different growth zones on the remaining free shoulder: a stone
// toe facing the current, trailing sedge, and low traffic-polished grass.
// Keep the culverts, active sluice, pedestrians and both bridges clear.
function wetVerge(rockwork,leaves,r){
 const pebble=[0x997654,0x83643b,0x765939,0x9b9166]
 for(const side of [-1,1]){
  for(let i=0;i<171;i++){
   const z=-28.6+.331*i+.106*r()
   if(bridgeDistance(z)<1.89||abs(z-gateZ52)<1.29)continue
   const core=abs(z)<11.7
   const wave=sin(z*.732+side)+.54*cos(z*1.518+side)
   if(wave<-.28&&!core)continue
   const k=core?.8:1
   const {a,h}=ditch52(side,-1,z)
   const x=side*(canal52+turnOut52(side,z)-a-.24)
   if(wave>.06&&r()<.47){
    const size=.173+.169*r()
    rock(rockwork,r,x+side*(.21+.19*r()),z,size,.187+.159*r(),h+.045+.063*r(),.16*wave,true)
    if(size>.27)rock(rockwork,r,x+side*.452,z+.143,.161,.21,.119,.53*wave)
   }
   const H=k*(.186+.131*r())*(.95+.22*wave)
   // Narrow blades arc over the toe and droop down in small clusters.
   for(let j=0;j<5;j++){
    const w=.012+.014*r(),f=.67+.626*r(),drift=.53*cos(j*2.4+z)
    const v=z+.176*sin(j*2.4),u=x+.108*cos(j*2.4)
    const point=(dx,dz,dy,F)=>{
     const W=w*dz
     return leaves.pt(u+side*H*dx*f-W*drift,h-.061+H*dy*f,v+H*dx*drift+W,j%2?0x70922a:0x9aa536,F)
    }
    const A=point(0,-1,0,.39),B=point(0,1,0,.41),C=point(.18,-.82,.63,.85),D=point(.18,.82,.63,.91)
    const E=point(.56,-.57,.84,1.19),F=point(.56,.57,.84,1.17),G=point(1,0,.71+.22*r(),1.14)
    leaves.idx.push(A,B,C,C,B,D,C,D,E,D,E,F,E,F,G)
   }
   if(core){
    const w=x-side*(.63+.53*r())
    rush(leaves,r,w,.003,z,H*.86,5,side)
    if(wave>.107){
     rush(leaves,r,w-side*.412,-.008,z+.107,H*.716,4,-side)
     if(r()<.526)iris(leaves,r,w,.01,z,H+.12,r()<.65?0xf1eac4:0xb4acdb)
    }
   }
  }
  for(let j=0;j<83;j++){
   const z=-31.46+r()*62.3,F=min(1,abs(z)/19),t=.86*sin(z*.147)*(.37+.63*F)
   const u=t+side*(j%3?1.39+r()*.84:.106+.38*r())
   if(bridgeDistance(z)<1.42||abs(z-gateZ52)<1.12)continue
   if(j%3!==1)rush(leaves,r,u,-.016,z,.072+.093*r(),4,side)
   for(let i=0;i<3;i++){
    const x=u+(r()-.5)*.47,v=z+(r()-.5)*.493,w=.021+.055*r()**2
    const col=pebble[(j+i)%4]
    const crest=rockwork.pt(x-.19*w,w*.51,v,col,1.17)
    const ids=[]
    for(let d=0;d<5;d++){
     const angle=1.256637*d+i*.93
     ids.push(rockwork.pt(x+w*cos(angle),-.009,v+.68*w*sin(angle),col,.641+.29*r()))
    }
    for(let d=0;d<5;d++)rockwork.idx.push(ids[d],crest,ids[(d+1)%5])
   }
  }
 }
}

// A low boulder-and-soil apron is flush with the surrounding shelf at
// the edge. Only the existing central trunk is a solid obstruction.
function rootAprons52(b,stones,leaves,r){
 for(const [x,z,w,d] of paddyRoots52){
  let prev
  const n=21,a=r()*PI
  for(const [q,y,col] of [[1.06,-.027,0x533827],[.815,.096,0x705437],[.65,.132,0x75803a],[.362,.148,0x667531],[.095,.195,0x644e2c]]){
   const row=[]
   for(let i=0;i<n;i++){
    const t=i*2*PI/n,F=q*(1+.108*sin(3*t+a)+.06*sin(7*t-a))
    row.push(b.pt(x+cos(t)*F*w,y+.02*sin(t*5.13),z+sin(t)*F*d,col,.71+.23*r()))
   }
   if(prev)b.band(prev,row)
   prev=row
  }
  for(let j=0;j<22;j++){
   const t=j*2.399+.09*r(),u=x+cos(t)*w*.744,v=z+sin(t)*d*.744
   if(j%3!==0)rock(stones,r,u,v,.216+.239*r(),.324,.163+.083*r(),t,false)
   const k=.32+.297*r()
   rush(leaves,r,x+w*k*cos(t),.108,z+d*k*sin(t),.224+.328*r(),5,j%2?-1:1)
  }
 }
}

function orchard(t,stems,r){
 // Bare wheel ruts end at the yard. Scatter flat fragments at the
 // edge, clear of the pump, stairs and resident crossing.
 for(const [u,v,L,Y] of [[-45.7,-46.39,8,.014],[-28.23,-46.97,6.6,.012],[-48.73,-54,8.4,.01]]){
  const turn=u< -48
  for(let j=0;j<56;j++){
   const d=r()*L,x=turn?u+.517*r():u+d,z=turn?v+d:v+.32*r()+.157*sin(2*d)
   if(abs(x+31)<1.79||abs(x+34.21)<2.08)continue
   const w=.106+r()*.216
   if(j%5!==0)rock(t,r,x,z,w,.211+r()*.144,.121+.217*r(),.43*r(),j%3===0)
   const H=.223+.37*r()
   rush(stems,r,x+.1,Y,z+.206,H,4,1,j%14===0)
   if(j%4===2)iris(stems,r,x-.04,Y,z+.144,H+.18,j%3===0?0xe48fa2:0xe9dec6)
  }
 }
 // Woven split bamboo, with the ends disappearing behind the shrubs.
 // Each arch stops at the open footpath. Keep the well approach free.
 for(const [X,Z,count] of [[-45.77,-46.39,9],[-28.46,-46.94,6],[-22.96,-46.84,4]]){
  const p=(k,y,d=0)=>[X+k*.71+.058*y,y,Z+.061*sin(k*1.86)+d]
  for(let i=0;i<=count;i++){
   const h=.47+.247*r()
   t.beam(p(i,-.06),p(i,h),.038,0x6e4c2c,5,.031)
   if(i===count)continue
   for(let j=0;j<5;j++){
    const y=.079+.075*j+.012*cos(j*1.2)
    const d=(i+j)%2?.046:-.046
    t.beam(p(i,y,d),p(i+1,y,-d),.019,j%2?0xa0814a:0x8b6433,4,.021,false)
   }
   t.beam(p(i,.445),p(i+1,.445),.034,0xa68753,6,.034,false)
  }
 }
 for(let j=0;j<113;j++){
  const x=-46+31*r(),z=-43.861+1.17*sin(.69*x)+.384*r()
  if(abs(x+31)<2.04)continue
  const s=.027+.079*r()
  rock(t,r,x,z,s*1.54,s,s*.38,.4*r())
 }
}

function fringes(stems,r){
 // Group the tall flowering patches around wet junctions rather than
 // planting a regular miniature hedge along every straight field edge.
 for(const side of [-1,1])for(const row of [-31,-9,13,35]){
  for(let k=0;k<24;k++){
   const a=(11.5+61*r())*side,H=.22+.187*r()
   if(row===-31&&side<0&&a> -33)continue
   for(let j=0;j<3;j++){
    const [x,z]=field52(a+r()*1.16,row+(r()-.5)*.84)
    rush(stems,r,x,.058,z,H*(.624+.617*r()),4,j%2?1:-1)
    if(j===2&&r()<.054)iris(stems,r,x,.092,z,H+.22,0xe4ab3c)
   }
  }
 }
}

export function paddyEdges52(T,group,U,top,root,cards){
 const core=batch(),fine=batch(),stem=batch(),garden=batch(),flowers=batch(),patch=batch()
 ditch(core,fine,stem,random(30191));wetVerge(fine,stem,random(518201));rootAprons52(core,fine,stem,random(7497));orchard(garden,flowers,random(41517));fringes(patch,random(3189))
 const earth=texture52(T,U,'sato52-earthen'),green=texture52(T,U,'sato52-sedge',true)
 top.material=earth;root.material=green
 const channel=core.attach(group,earth,'里山 / 曲水溝岸')
 const cobble=fine.attach(group,earth,'里山 / 護岸石片')
 const verge=stem.attach(group,green,'里山 / 水菖蒲與燈心草')
 const gardenEdge=garden.attach(group,earth,'里山 / 園圃編籬')
 const vine=flowers.attach(group,green,'里山 / 繡球下的花徑')
 const turn=patch.attach(group,green,'里山 / 田角野花')
 const wild=cards?.attach(group,green,'里山 / 渠邊白菊與金盞花')
 // Keep the low sloping contact shade. A shallow receiver must not
 // cast a shadow into itself under the flying camera's coarse cascade.
 top.castShadow=false
 return (x,z,q,eyeY)=>{
  const d=Math.hypot(x,z,eyeY),g=Math.hypot(x+31,z+47,eyeY)
  channel.visible=d<(q?203:137)
  const edge=Math.hypot(Math.max(0,abs(x)-8),Math.max(0,abs(z)-30),eyeY)
  cobble.visible=verge.visible=edge<(q?54:38)
  gardenEdge.visible=vine.visible=g<(q?67:42)
  turn.visible=d<(q?126:91)
  if(wild)wild.visible=d<(q?115:84)
 }
}

// The last tufts of the two garden borders had roots below the boards
// (front z = -51.5913) or leaves inside the sandals on the bottom step.
// Key by the measured root, not the position in the exported index.
// Replant the entire four-leaf tuft on bare soil outside the entry lane.
function porchBorder(T,model){
 if(model.name!=='Meadow / Tangles on the rise')return model
 const src=model.g,I=src.index?.array,{position:p,paint}=src.attributes
 if(!I||!paint)return model
 const roots=[
  [-32.772,-51.370,-33.56,-51.064],
  [-32.858,-51.547,-33.435,-50.839],[-33.072,-51.724,-33.623,-50.718],
  [-33.117,-51.901,-33.811,-50.904],[-32.855,-52.078,-33.884,-51.184],
  [-32.694,-52.255,-34.121,-51.074],
  [-29.100,-51.547,-28.948,-51.325],[-29.145,-51.724,-28.695,-51.27],
  [-28.967,-51.901,-28.482,-51.162],[-28.870,-52.078,-28.309,-51.285],
  [-29.313,-52.255,-28.059,-51.316]
 ]
 const rows=roots.map(([x,z,u,v])=>({x,z,u,v,ids:new Set()}))
 for(let k=0;k+5<I.length;k+=3){
  const i=I[k],z=p.getZ(i)
  if(z> -51.36||z< -52.26||abs(p.getY(i)-.016)>.001||paint.array[4*i+3]!==8)continue
  if(I[k+3]!==i||I[k+4]!==I[k+2])continue
  const row=rows.find(q=>abs(q.z-z)<.001&&abs(q.x-p.getX(i))<.001)
  if(row)row.ids.add(i).add(I[k+1]).add(I[k+2]).add(I[k+5])
  k+=3
 }
 const out=p.clone()
 for(const {u,v,ids} of rows){
  if(ids.size!==16)continue
  const i=ids.values().next().value,dx=u-p.getX(i),dz=v-p.getZ(i)
  // The shared breeze can lift a leaf by 14.4 mm.
  const dy=height(X+u,Z+v)-Y-.017-p.getY(i)
  for(const j of ids)out.setXYZ(j,p.getX(j)+dx,p.getY(j)+dy,p.getZ(j)+dz)
 }
 const g=new T.BufferGeometry()
 for(const [key,attr] of Object.entries(src.attributes))g.setAttribute(key,key==='position'?out:attr)
 g.setIndex(src.index);g.name=src.name
 // All transplanted leaves fit inside the old visibility bound. Preserve
 // the same far cutoff for the unrelated plants sharing this mesh.
 if(src.boundingSphere)g.boundingSphere=src.boundingSphere.clone()
 else g.computeBoundingSphere()
 return {...model,g}
}

// Re-use the hand-painted blade roots, stems and flower locations from
// the Blender model. Its two-triangle cards were broad, rigid diamonds.
// Remove only positively identified cards at the canal, leaving stems,
// garden shrubs and the woodland path in the original batch.
export function bankCards52(T,fields){
 fields=fields.map(model=>porchBorder(T,model))
 const source=fields.find(m=>m.name==='Meadow / Ditch banks')?.g
 if(!source?.index||!source.attributes.paint)return {fields}
 const {position:P,paint}=source.attributes,I=source.index.array,ink=paint.array
 const keep=[],flower=new Map(),cards=batch(),r=random(45173)
 let replaced=0
 const v=i=>[P.getX(i),P.getY(i),P.getZ(i)]
 for(let j=0;j<I.length;j+=3){
  const i=I[j],x=P.getX(i),z=P.getZ(i)
  const matched=abs(x)<5.99&&z>-33&&ink[i*4+3]===8&&I[j+3]===i&&I[j+4]===I[j+2]
  if(!matched){keep.push(i,I[j+1],I[j+2]);continue}
  const y=P.getY(i)
  if(ink[i*4]>=239){
   const key=x+'/'+y+'/'+z
   if(!flower.has(key))flower.set(key,[x,y,z,ink[i*4+1]>170])
  }else if(abs(y-.05)<.008){
   const [U,H,V]=v(I[j+2]),dx=U-x,dz=V-z,q=1/max(.048,Math.hypot(dx,dz))
   const w=(.016+.029*r()),lean=(H-y)*(.13+.25*r())
   // Flattened base, pale inflection and narrow, drooping tip.
   const color=ink[i*4+1]>148?0x95a643:ink[i*4+1]>124?0x738a34:0x487432
   const at=(t,d,h,c)=>cards.pt(x+t*dx+d*dz*q*w,.006+h*(H-.006),z+t*dz-d*dx*q*w,color,c)
   const a=at(0,-.63,0,.44),b=at(0,.63,0,.39),c=at(.31,-1,.68,.93),d=at(.31,1,.68,.81)
   const end=at(1+lean,.03,.869+.219*r(),1.24)
   cards.idx.push(a,c,b,c,d,b,c,end,d)
  }else{keep.push(i,I[j+1],I[j+2]);continue}
  replaced++;j+=3
 }
 if(!replaced)return {fields}
 for(const [x,y,z,white] of flower.values()){
  const t=r()*PI,R=.074+.055*r(),N=white?7:6
  for(let j=0;j<N;j++){
   const a=t+2*PI*j/N,C=cos(a),S=sin(a),H=.26+r()*.41
   const col=shade(white?0xf7edc8:0xe18a38,.87+.22*r())
   const pt=(u,d,h,k)=>cards.pt(x+R*(C*u-S*d),y+R*h,z+R*(S*u+C*d),col,k)
   const b=pt(.03,0,0,.79),l=pt(.594,-.346,H,1.02),p=pt(.93,-.213,H+.117,1.17)
   const q=pt(1,.223,H+.09,1.13),d=pt(.57,.316,H*.91,1)
   cards.idx.push(b,l,d,l,p,q,l,q,d)
  }
  cards.beam([x,y,z],[x+.007,y+.029,z],.028,white?0xe1b348:0x8d5d2c,6,.023)
 }
 const geo=new T.BufferGeometry()
 for(let k in source.attributes)geo.setAttribute(k,source.attributes[k])
 geo.name=source.name;geo.boundingSphere=source.boundingSphere
 geo.setIndex(keep)
 return {fields:fields.map(m=>m.g===source?{...m,g:geo}:m),cards}
}
