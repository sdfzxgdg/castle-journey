// Windbreaks are laid out on the cultivated bench. Keep tree roots out
// of the air strip, the bank path, the mill sails and the active current.
import * as T from '../vendor/three.module.min.js'
import {block,waterY} from '../atlas.mjs.js'
import {batch,naturalMaterial,random,tau} from '../sculpt.mjs.js'
import {finishSurface} from '../art/weathering.mjs.js'
import {plantation,scatter,talus} from '../art/canopy.mjs.js'
import {field} from '../art/verge.mjs.js'
import {foothill,bluff,tideGauge} from './alluvium.mjs.js'
import {bend,rill,streamY} from './mill-river.mjs.js'
import {X,Z,inField,wheatLots,onPlot,pilgrim,inFlight,reserved} from './village-plan.mjs.js'
const {min,max,floor,hypot,abs,sin,cos,atan2}=Math

function barley(breeze){
 const g=batch(),r=random(628211)
 // Culms and seed heads are separate bands. Darken the cut stalks
 // at the foot and let the bright awns lean with the same gust.
 for(let i=0;i<17;i++){
  const a=i*2.4+.73*r(),rad=.59*Math.sqrt(r())
  const x=rad*cos(a),z=rad*sin(a),h=.76+.34*r(),s=.08+.26*r()
  const pos=(t,w=0)=>[x+s*t*t+w*cos(a),h*t,z+.13*t*t*sin(a)-w*sin(a)]
  g.quad(pos(-.27,-.025),pos(-.27,.025),pos(.79,.016),pos(.79,-.016),0x95a149,.78)
  g.quad(pos(.774,-.03),pos(.774,.03),pos(.922,.033),pos(.922,-.033),0xffdc99,1.1)
  g.quad(pos(.922,-.033),pos(.922,.033),pos(1.036,.003),pos(1.11,-.003),0xffedb8,1.16)
  if(i%3===0)g.quad(pos(.31,-.019),pos(.39,.018),pos(.679,.24),pos(.57,.161),0xb5b257,.88)
 }
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 mat.onBeforeCompile=s=>{
  s.uniforms.valleyWind=breeze
  s.vertexShader='uniform float valleyWind;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vec3 plotRoot=instanceMatrix[3].xyz;
   float swing=sin(.13*plotRoot.z+.341*plotRoot.x-valleyWind*2.93)+.272*cos(.891*plotRoot.x+.09*plotRoot.z-valleyWind*5.6);
   float bladeTip=clamp(position.y,0.,1.);
   transformed.x+=bladeTip*bladeTip*(.06+swing*.13);
   transformed.y-=bladeTip*.073*abs(swing);`)
 }
 mat.customProgramCacheKey=()=>'valley-culms52'
 return [g.geometry(),mat]
}

export function windbreak(parent,H,noise){
 const turf=finishSurface(new T.MeshLambertMaterial({vertexColors:true}),'rock')
 const wind={value:0},[bundle,straw]=barley(wind)
 const chunks=[],r=random(720566),pick=a=>a[floor(r()*a.length)]
 const heightSlope=(u,v)=>hypot(H(u+.75,v)-H(u-.75,v),H(u,v+.75)-H(u,v-.75))/1.5
 const wet=(x,z)=>waterY(x+X,z+Z)>H(x,z)-.089
 const stony=[0xad855d,0x92714d,0xa38367,0x855f43,0x997a54]
 const amber=[0xceab69,0xe2bc70,0xa6a64d,0xd8a858,0xafaf5d]
 const foliage=[0x657c34,0x68883d,0x455c26,0x818f38,0x60823c]
 const stems=[]
 const flank=new T.Group();parent.add(flank)
 flank.name='東岸步道與風谷灌田'
 for(const [k,[A,B]]of [[-132,78],[78,226],[226,376],[376,541],[541,817]].entries()){
  const section=new T.Group();flank.add(section)
  const masonry=batch(),layers=batch(),grove=[],rushes=[],bare=[],seed=[],bank=[],vetch=[]
  const peak=(A+B)*.5
  function windrow(x,z,size,allow){
   if(reserved(x,z,size*.42)||onPlot(x,z,size*.49)||inField(x,z,size*.32)||wet(x,z)||heightSlope(x,z)>allow)return
   for(const [a,b,w]of stems)if((x-a)**2+(z-b)**2<(size+w)**2*.164)return
   stems.push([x,z,size])
   const h=H(x,z),t=r()*tau
   // The prevailing wind points inland. A common lean with varied
   // branches is more believable than randomising whole trunks.
   const lean=.084+.127*r()
   grove.push([r()<.56?'Oak0':'Oak1',x,h-size*.054,z,size*.66,size*(1.12+r()*.23),size*.55,pick(foliage),t,-lean*cos(t),-lean*sin(t)])
   block(X+x,Z+z,size*.058,h-.5,h+size*.91)
   for(let i=0;i<3;i++){
    const u=x+(r()-.5)*size*1.07,v=z+(r()-.5)*size*.82,w=.64+r()*1.58
    if(reserved(u,v,1.3)||inField(u,v)||onPlot(u,v,w)||wet(u,v))continue
    grove.push(['Hedge',u,H(u,v)-.14,v,w,w*(.54+.38*r()),w*.71,pick(foliage),r()*tau])
   }
  }
  for(const [lot,[a,b,w,h]]of wheatLots.entries()){
   if(-b<A||-b>=B)continue
   const left=a-w*.5,right=a+w*.5,near=b-h*.5,far=b+h*.5
   // A dressed intake wall on the uphill edge retains the soil. Use
   // the actual bed elevation at each end and leave a service gap.
   const side=H(a,near)>H(a,far)?-1:1
   const axis=x=>b+side*(h*.5+.631+.23*sin(x*.45))
   for(let x=left;x<right-.45;x+=1.228){
    const q=axis(x)
    if(x>right-3.2&&lot%2===0||x<left+2.8&&lot%2||reserved(x,q,.7)||onPlot(x,q,.63)||heightSlope(x,q)>.48)continue
    const y=H(x,q),gap=1.178+r()*.073
    const dir=-atan2(axis(x+.5)-axis(x-.5),1)
    masonry.box(x,y-.091,q,gap,.58+.16*r(),.47+r()*.08,pick(stony),dir)
    if(r()<.82)masonry.box(x+.05,y+.267,q,gap*.958,.161,.49,pick([0xc19666,0xb18759,0xcdaf82]),dir)
    if(r()<.39)vetch.push([x,y-.03,q+side*.487,.79,.72,.8,0xbba55e,r()*tau])
   }
   for(let u=left+.39;u<right-.27;u+=.984)for(let v=near+.35;v<far-.29;v+=1.03){
    const z=v+r()*.28,x=u+.31*sin(z*.129)+r()*.19
    if(reserved(x,z,.05)||onPlot(x,z,.53)||heightSlope(x,z)>.431||wet(x,z)||r()<.026)continue
    const h=.84+.161*sin(.62*x+.38*z)+r()*.22
    seed.push([x,H(x,z)-.078,z,1.07,h,1.21,amber[lot%5],r()*.61-.31])
   }
   const skirt=side<0?far+3.11:near-3.11
   for(let j=0;j<w*.21;j++){
    const x=left+3+j*4.81,z=skirt+r()*2-1
    if(j%4===0&&r()<.55)windrow(x,z,4.34+3*r(),.49)
    else if(!reserved(x,z,1.62)&&!onPlot(x,z,1.98)&&heightSlope(x,z)<.49)
     grove.push(['Hedge',x,H(x,z)-.17,z,2.94,1.81,1.62,pick(foliage),.14*sin(x)])
   }
  }
  // Find each wet/dry boundary on the same triangulated bed used by
  // movement. Reeds follow the silt line. Stones grow where it steepens.
  for(let d=max(A,57);d<min(B,535);d+=1.29){
   const level=streamY(Z-d),axis=bend(d)
   for(const dir of [-1,1]){
    let L=0,U=rill(d)+4
    for(let i=0;i<9;i++){
     const m=(L+U)*.5
     if(H(axis+dir*m,-d)<level)L=m
     else U=m
    }
    const x=axis+dir*U,p=pilgrim(d)
    if(abs(x-p)<2.8)continue
    const bendSide=sin(.111*d+.028*axis)*dir+.61*cos(d*.052-dir)
    const brash=heightSlope(x,-d)>.51||bendSide<-.631
    if(brash&&r()<.79){
     const w=.43+1.24*r(),v=x+dir*(r()*1.39-.61),s=-d+2*r()-1
     if(abs(v-p)>w+2.53&&!inFlight(v,s,w))bank.push(['Granite'+(13+floor(3*r())),v,H(v,s)-w*.141,s,w*1.08,w*.71,w*1.21,pick(stony),r()*tau,.19,.22])
    }
    const wetland=bendSide>.312?4:1
    for(let j=0;j<wetland;j++){
     const sx=x+dir*(r()*3.87-.9),sz=-d+r()*2.34-1.17,y=H(sx,sz),H0=streamY(Z+sz),w=.58+r()*.69
     if(abs(sx-pilgrim(-sz))<2.33||y-H0<-.41||y-H0>1.42||inFlight(sx,sz,.3))continue
     if(y-H0<.347)rushes.push([sx,y-.079,sz,w*.737,w*(1.25+.51*r()),w,pick([0xcab569,0x79933a,0xa8a649,0x749451]),r()*tau])
     else bare.push([sx,y-.114,sz,w,.6*w,w*1.25,pick([0xb5ba58,0x98a64f,0x87a24c]),r()*tau])
    }
    if(d>94&&d<512&&d%10<1.3&&bendSide>.12){
     const u=dir>0?p+6+r()*4:x-5-r()*7
     windrow(u,-d,4.11+5.03*r(),.477)
    }
   }
  }
  for(let groveId=0;groveId<(k===0?9:k===4?14:23);groveId++){
   const d=A+(B-A)*r(),dir=r()<.5?1:-1
   const center=bend(max(d,50))+dir*((k===4?91:34)+r()*(k===4?155:109)),yaw=r()*.88-.44
   const ext=3+floor(6*r())
   for(let j=0;j<ext;j++){
    const u=center+cos(yaw)*j*6.6+3*r(),v=-d-sin(yaw)*j*6.6+5*r()
    if(abs(u)>293||abs(v-54-.044*u-3*sin(u*.068))<7)continue
    windrow(u,v,(k===4?4.2:3.9)+r()*5.62,k===4?.81:.633)
   }
  }
  if(k>0){
   // Cross-bedded clinker and smaller parcels of scree scatter from
   // either scarp. Anchor the tall tips independently on the gradient.
   for(let j=0;j<68;j++){
    const d=A+(B-A)*r(),dir=j%2?1:-1,
      x=(k===4?bend(d):0)+dir*((k===4?136:91)+85*r()),z=-d
    const y=H(x,z),g=heightSlope(x,z)
    if(g<.78||y<1.1||abs(x)>352||reserved(x,z,8.77)||inField(x,z,4.1)||onPlot(x,z,7.1))continue
    const tall=min(13,3+4.91*r()+2.29*g),base=tall*.79
    r();r();r()
    bluff(layers,x,y,z,tall,dir,j+k*93)
    block(x+X,z+Z,base*.56,y-3.43,y+tall*.47)
    for(let q=0;q<3;q++){
     const u=x-dir*(2+13*r()),v=z+11*r()-6,s=.73+1.99*r(),b=H(u,v)
     if(b<1||reserved(u,v,s)||onPlot(u,v,s)||inField(u,v,s))continue
     bank.push(['Granite'+(13+floor(r()*3)),u,b-.34*s,v,s,s*.812,s*1.44,pick(stony),r()*tau,.09,-.1])
     if(s>1.12)block(u+X,v+Z,s*.79,b-.62,b+s*.49)
    }
   }
  }
  const scree=layers.attach(section,turf,'風谷・岩棚與層理',true)
  const rims=foothill(section,H,turf,A,B)
  const wall=masonry.attach(section,naturalMaterial(noise,'town'),'麥田・擋土石砌',true)
  const grounds=plantation(section,grove)
  const shoulder=talus(section,bank,turf)
  const oats=scatter(section,bundle,seed,straw,'谷風・麥穗',false)
  const brush=[field(section,bare),field(section,rushes,'rush'),field(section,vetch,'bloom')].filter(Boolean)
  chunks.push(p=>{
   const gap=hypot((p.x-X)*.81,p.z-Z+peak)
   section.visible=gap<1249
   if(!section.visible)return
   grounds(max(0,gap-101));rims(gap)
   if(scree)scree.castShadow=gap<309
   if(oats)oats.visible=gap<253
   for(const o of brush)o.visible=gap<218
   if(wall){wall.visible=gap<436;wall.castShadow=gap<205}
   for(const rock of shoulder){rock.visible=gap<839;rock.castShadow=gap<284}
  })
 }
 const strand=tideGauge(flank,H,noise,turf)
 return (p,t)=>{wind.value=t;strand(p);for(const f of chunks)f(p)}
}
