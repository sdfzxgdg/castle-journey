import {batch,cos,sin,abs,hypot,random,max,min,PI,shade} from '../sculpt.mjs.js'
import {height,block,chartObjects} from '../atlas.mjs.js'
import {X,Y,Z,riceYear} from '../sato-household.mjs.js'
import {daylight} from '../almanac.mjs.js'
import {fieldPrint52} from './paddy52-ground.mjs.js'
import {crofts52,byRiceYard} from './paddy52-roofs.mjs.js'
import {leaves,scatter} from './canopy.mjs.js'
import {charts47,finishSurface} from './weathering.mjs.js'

const base=(u,v)=>height(X+u,Z+v)-Y
const race=(x,z)=>abs(hypot(max(0,abs(x)-48),z+77)-33.5)
const sq=t=>t*t
const blend=(u,v,t)=>u+(v-u)*t
const clamp=t=>max(0,min(1,t))
const lanes=[[-.714286,1],[1,-.26087],[-1,-.545455],[.583333,-1]]
const crossing=(x,z,pad)=>lanes.some(([a,b])=>x*a+z*b>0&&abs(x*b-z*a)<pad*hypot(a,b))
function sample(nodes,t){
 const i=min(nodes.length-2,Math.floor(t*(nodes.length-1))),n=t*(nodes.length-1)-i
 const low=nodes[i],high=nodes[i+1],before=nodes[max(0,i-1)],after=nodes[min(nodes.length-1,i+2)]
 const u=k=>blend(low[k],high[k],sq(n)*(3-2*n))+
   .5*n*(1-n)*((high[k]-before[k])*(1-n)+(low[k]-after[k])*n)
 return [u(0),u(1)]
}
function steps(points){
 let n=0
 for(let j=1;j<points.length;j++)n+=hypot(points[j][0]-points[j-1][0],points[j][1]-points[j-1][1])
 return Math.ceil(n)
}

// A pair of lines defines the curved lower race and the upper path of a
// dry croft. Only the original, level paddy receives a water plane. Follow
// the actual ground triangles again on every row rather than tilting a slab.
function beds(b,edges,map,yard,stats){
 const r=random(38212)
 function croft(A,B,n,tint,earth,loamy=true){
  const m=max(steps(A),steps(B))
  const rails=Array.from({length:m+1},(_,i)=>[...sample(A,i/m),...sample(B,i/m)])
  const points=(i,j)=>{
   const [x,z,a,b]=rails[i],u=j/n
   return [blend(x,a,u),blend(z,b,u)]
  }
  for(let j=0;j<=n;j++){
   const rim=j===0||j===n,colour=rim?0x879746:tint
   const H=rim?.093:loamy?.176+.162*r():.099+.139*r()
   let last
   for(let i=0;i<=m;i++){
    const [x,z]=points(i,j)
    if(yard(x,z,.87)||byRiceYard(x,z,1.41)){last=null;continue}
    const [u,v]=points(min(m,i+1),j),[q,a]=points(max(0,i-1),j)
    const length=hypot(u-q,v-a)||1,C=(a-v)/length,S=(u-q)/length
    const d=base(x,z),k=.773+.127*sin(.167*x-.12*z+j)+.171*r()
    const [ax,az,bx,bz]=rails[i]
    const separation=abs((bx-ax)*C+(bz-az)*S)/n
    const spread=clamp(.5+.357*sin(.441*x-.214*z)+.241*sin(j*.4+z*.933))
    const up=H*(.617+.48*r()+.17*spread)
    const rr=rim?.443:min(2.73,max(.631,separation*(.757+.177*r()+.088*spread)))
    const rad=rim?1.18:max(1.59,rr+.51)
    map.stamp(x,z,rad,rad,rim?94:earth+11*sin(.43*j-.18*x)+5*r(),.51)
    if(!rim&&i%4===2&&j%2===0&&loamy)edges.push([x,d-.047,z,.68,.472,.71,shade(tint,k),r()*PI])
    if(i!==m&&i%2)continue
    // The path berm is only hand-high. Tea shoots grow out of that soil
    // in rounded rows. Both flanks bury beneath the slope.
    const p=(offset,hue,L,c)=>b.pt(x+C*offset,base(x+C*offset,z+S*offset)+L,z+S*offset,hue,c)
    const shift=rr*.221*(spread-.54)
    const root=rim?0x78603d:earth>127?0xab8649:0x68783a
    const row=[p(-rr,root,-.063,.787),p(shift,colour,up,k),p(rr,root,-.063,.813)]
    // Interrupt the crown of the row with differently splayed leaf fans.
    // At a distance the tilted tips break a continuous specular ribbon.
    if(!rim&&!loamy&&spread>.12){
     const dx=.093*sin(x*.812+2.11*j),dz=.153*cos(z*2.311+j)
     const hue=earth>127?0xbfa647:0x889340
     const L=rr*(.31+.196*spread)
     const tip=b.pt(x+shift*C+dx,d+up+.081+.124*spread,z+shift*S+dz,hue,k+.29)
     b.idx.push(p(shift-L,root,.034,.72),p(shift+L,root,.019,.94),tip)
     const s=x+shift*C,t=z+shift*S
     const X=b.pt(s-S*L,d+.018,t+C*L,root,.839)
     const Z=b.pt(s+S*L,d+.027,t-C*L,hue,.82)
     b.idx.push(X,Z,tip)
    }
    if(last)b.band(last,row,false)
    last=row;stats.rows++
   }
  }
  for(const t of [0,1])map.line([sample(A,t),sample(B,t)],1.12,205)
 }
 function contour(x0,x1,H){
  const pts=[]
  for(let i=0;i<8;i++){
   const x=blend(x0,x1,i/7)
   let z=-149
   while(z>-330&&base(x,z)<H)z-=2
   let lo=z,hi=z+2
   for(let k=0;k<7;k++){
    let q=(hi+lo)*.5
    if(base(x,q)<H)hi=q;else lo=q
   }
   const v=(lo+hi)*.5
   stats.contours.push([x,v,H,base(x,v)])
   pts.push([x,v])
  }
  return pts
 }
 // Nested bands below the coppice. Each end stops a few metres short
 // of the open pass or road, and each bench has its own width and grade.
 for(const [a,d,h,l,q,g,n,t,c] of [
  [-88,-42,9.1,-97,-43,12.6,11,0x769440,80],
  [-97,-44,13,-89,-51,15.6,10,0x9ca030,165],
  [-30,5,17,-29,8,19.9,9,0x74912b,88],
  [-28,7,20.3,-24,11,22.9,10,0xa59838,173],
  [24,77,21,27,83,25.8,8,0x788f32,83],
  [28,84,26.5,34,89,30.7,9,0xb4a545,178],
  [38,87,31.4,44,90,34.6,8,0x819933,88],
  [114,171,25,118,164,28.6,6,0x919b3d,167]
 ])croft(contour(a,d,h),contour(l,q,g),n,t,c)
 // The lower fan is a mixture of millet, cut fodder and market gardens.
 // Gaps between beds belong to the original fruit trees and cottages.
 for(const [a,d,n,t,c] of [
  [[[-79,35],[-61,33],[-49,34]],[[-80,49],[-70,47],[-55,49]],6,0x759227,86],
  [[[-72,69],[-55,59],[-39,62]],[[-73,76],[-52,85],[-33,75]],9,0xc8b14c,179],
  [[[-82,78],[-59,88],[-34,80]],[[-77,91],[-64,103],[-41,99]],7,0x69842e,78],
  [[[-31,69],[-23,62],[-6,61]],[[-21,93],[-12,88],[-4,79]],8,0x98a742,157],
  [[[6,59],[24,54],[39,60]],[[7,74],[23,69],[38,68]],6,0x789134,85],
  [[[5,77],[19,74],[41,78],[54,73]],[[6,92],[23,98],[49,97],[69,84]],9,0xb69e40,182],
  [[[13,101],[45,99],[76,88]],[[18,118],[42,124],[70,107]],8,0x6a8e31,83],
  [[[73,69],[80,68],[90,53]],[[87,96],[92,84],[104,70]],8,0x949c32,155],
  [[[80,-28],[80,-1],[78,25]],[[97,-24],[91,1],[90,32]],6,0xb6a449,173],
  [[[97,6],[104,9],[123,15]],[[92,24],[104,24],[119,27]],7,0x769238,82],
  [[[-97,-7],[-100,9],[-93,25]],[[-80,-6],[-81,11],[-79,33]],7,0x80932d,89]
 ])croft(a,d,n,t,c,false)
}

// Crowns are built from small inclined branch fans. The central fan and
// protruding side fans share curved lighting normals, never a solid ball.
function branches(T,conifer,small=false){
 const pos=[],co=[],uv=[],n=[],ix=[],r=random(conifer?873:small?391:215)
 const N=conifer?22:small?7:17
 for(let j=0;j<N;j++){
  const t=(j+.31)/N,a=j*2.399+.29*r()
  const C=cos(a),S=sin(a)
  const R=(conifer?(1-t)*.571:.37*sin(PI*t)+.164)*(.63+.56*r())
  const y=(conifer?.08:.016)+t*(conifer?.86:.742)
  const u=conifer?.61*(1.31-.79*t):.62-.218*t
  const w=u*(.707+.466*r()),l=.878+.255*r()
  const dy=conifer?.241-.19*t:.41*(.99-t*.51),rise=conifer?.43*t-.307:.283+t*.106
  const h=.64+.32*t+.159*r()
  const k=pos.length/3
  for(const f of [0,1])for(const side of [-1,1]){
   const dx=R+u*l*(f-.41),dz=w*side
   const x=C*dx-S*dz,z=S*dx+C*dz
   pos.push(x,y+rise*(f-.417)+dy*.097*side,z)
   co.push(.86*h*(.83+.32*f),h*(.871+.32*f),h*(.827+.243*f))
   const L=hypot(x,.81+t*.31,z)
   n.push(x/L,(.81+t*.31)/L,z/L);uv.push((side+1)*.5,f)
  }
  ix.push(k,k+1,k+2,k+1,k+3,k+2)
 }
 const g=new T.BufferGeometry()
 for(const [name,arr] of [['position',pos],['normal',n],['color',co],['uv',uv]])g.setAttribute(name,new T.Float32BufferAttribute(arr,name==='uv'?2:3))
 g.setIndex(ix);g.computeBoundingSphere();g.boundingSphere.radius+=.032
 return g
}

function woods(b,grove,pine,edges,map,yard,seed,stats){
 const r=random(31623)
 const crowns=[0x527c30,0x6d9439,0x679243,0x477336,0x879f39,0x4c6d34]
 const firs=[0x345640,0x2a573d,0x346239,0x266148]
 const tone=a=>a[(a.length*r())|0]
 function seedling(x,z,h,t){
  const w=h*(.61+.34*r())
  map.stamp(x,z,w*1.68,w*1.5,58,.09)
  edges.push([x,base(x,z)-h*.068,z,w,h,w*(.71+.379*r()),t,PI*r(),.244*(r()-.5)])
 }
 function plant(x,z,h,fir){
  const w=h*(fir?.145+.083*r():.254+.158*r())
  if(race(x,z)<11.3||crossing(x,z,6.8+.53*w)||abs(x)<8.6&&z>0||abs(x)<80&&z> -119&&z<38||byRiceYard(x,z,2+w*.641)||yard(x,z,1.15)||z< -338)return
  const y=base(x,z)
  const dx=h*(r()-.52)*(fir?.049:.094),dz=h*(r()-.47)*.098
  const x1=x+dx,z1=z+dz,rise=h*(fir?.326:.537),R=.022*h
  const v=[x1,y+h*(fir?.87:.793),z1]
  b.beam([x,y-.73,z],v,R,0x58422d,5,R*.298,false)
  const tint=tone(fir?firs:crowns)
  const e=[x1,y+rise,z1,w,h-rise,w*(.85+.266*r()),tint,PI*r(),.084*(r()-.5),.17*(r()-.591)]
  if(fir)pine.push(e)
  else{
   grove.push(e)
   const a=r()*PI
   for(let l of [-1,1]){
    const R2=w*(.383+.327*r()),u=x+cos(a)*l*R2+dx,v=z+sin(a)*l*R2+dz
    const y1=y+h*(.487+.21*r())
    b.beam([x+dx*.5,y+.375*h,z+dz*.5],[u,y1,v],R*.591,0x5e4331,3,.043,false)
    if(r()<.68)edges.push([u,y1-.142*h,v,.736*w,.384*h,.69*w,shade(tint,1+.412*r()),a+.4*l,.272*r()])
   }
  }
  // Only the trunk blocks a traveller. Low arms are high enough to pass.
  // Existing broad roads, both bus stops and the ladder stay completely open.
  block(X+x,Z+z,R,Y+y-.43,Y+y+.763*h)
  seed(x,z,R)
  map.stamp(x,z,w*1.97,w*1.82,38,.13)
  map.stamp(x,z,w*.68,w*.71,15,.09)
  if(r()<.67)seedling(x+.4*w,z-.14*w,h*(.11+.095*r()),tone(crowns))
  stats.woods.push([x,y,z,R,rise])
 }
 // Windbreaks have gaps at gully mouths. The uppermost mixed stands
 // follow the broken spur above the tea rather than a ring around town.
 for(const [path,density,spread,H,evergreen] of [
  [[[-196,17],[-182,-54],[-160,-107],[-159,-157],[-121,-187]],2.71,22,21,.37],
  [[[-126,-194],[-133,-235],[-111,-267],[-69,-300],[-34,-297]],2.5,18,21,.73],
  [[[-82,-128],[-72,-156],[-63,-173],[-43,-184]],2.7,12,16,.31],
  [[[-121,-35],[-116,-7],[-122,37],[-134,63]],3.19,14,14,.34],
  [[[-113,40],[-102,63],[-88,90],[-66,114],[-51,129]],4.06,12,13,.207],
  [[[-23,114],[-5,129],[39,141],[73,138],[95,114]],5.1,16,13,.28],
  [[[123,121],[142,88],[128,39],[148,-5],[159,-43]],3.35,15,18,.363],
  [[[197,19],[206,-39],[192,-81],[207,-143],[191,-206]],2.46,19,20,.421],
  [[[178,-148],[176,-175],[173,-228],[146,-242]],2.96,17,18,.622],
  [[[92,-126],[125,-136],[162,-126],[181,-88]],2.79,13,16,.276],
  [[[-66,-299],[-19,-318],[51,-307],[81,-277],[114,-256]],2.35,17,23,.641],
  [[[-4,-280],[9,-252],[21,-222],[13,-181],[3,-153],[-36,-147]],2.62,12.6,17,.353],
  [[[72,-125],[58,-136],[31,-146],[19,-137]],2.57,9.6,11,.367],
  [[[96,-148],[95,-194],[91,-213],[57,-229],[31,-241]],3.167,9.3,14,.417]
 ]){
  const m=steps(path)/density
  for(let i=0;i<m;i++){
   let [x,z]=sample(path,i/m)
   const a=i*2.399,rho=spread*(.23+r()*.783)
   x+=rho*cos(a);z+=rho*sin(a)
   if(r()<.096||z< -135&&x<0&&z> -269&&x< -41&&x> -102&&base(x,z)>8&&base(x,z)<15)continue
   const h=H*(.533+.71*r())*(.961+.129*sin(x*.161+z*.091))
   plant(x,z,h,r()<evergreen)
  }
 }
 // A knee-high, discontinuous fringe under the pre-existing trees.
 // Setback from the canal and junction leaves views across the water.
 for(const [path,n,h] of [
  [[[-79,35],[-78,17],[-82,-11],[-80,-33]],59,1.89],
  [[[79,-34],[78,-2],[76,14],[67,29]],52,1.64],
  [[[-80,53],[-60,51],[-41,57],[-29,61],[-14,59]],49,1.46],
  [[[12,43],[26,40],[36,44],[48,48],[55,41]],37,1.34],
  [[[86,39],[86,58],[72,69],[66,81]],26,2.06],
  [[[-51,-53],[-75,-62],[-96,-51],[-114,-58]],43,3.5],
  [[[34,-55],[60,-56],[80,-53],[107,-53]],43,3.56],
  [[[-109,-101],[-67,-122],[-30,-128],[30,-132],[83,-115]],84,3.6]
 ]){
  for(let j=0;j<n;j++){
   const [x,z]=sample(path,j/n)
   const u=x+.99*sin(j*2.399),v=z+1.22*cos(j*.967)
   if((abs(u)<78&&v<35&&v> -33)||race(u,v)<5.61||byRiceYard(u,v,1)||r()<.163)continue
   seedling(u,v,h*(.519+.666*r()),tone(crowns))
  }
 }
}

function fieldways(map){
 for(const [path,w] of [
  [[[-1,95],[-21,112],[-44,119],[-61,132],[-75,151]],1.96],
  [[[0,69],[13,75],[50,72],[61,78],[74,76],[91,66],[101,44],[104,30],[121,20]],1.45],
  [[[79,51],[76,35],[79,16],[79,-12],[78,-29],[66,-34],[41,-34]],1.37],
  [[[-52,51],[-75,52],[-79,37],[-78,11],[-81,-18],[-75,-34],[-59,-43]],1.54],
  [[[-83,-11],[-98,-18],[-103,-8]],1.32],
  [[[-51,-111],[-46,-125],[-49,-142],[-53,-164],[-37,-159],[-24,-164],[-20,-179]],1.64],
  [[[59,-109],[71,-125],[78,-136],[91,-158],[109,-184],[125,-186],[138,-178],[153,-180],[157,-190]],2.05],
  [[[83,-42],[95,-47],[105,-56],[123,-55],[156,-42],[175,-45]],2.36],
  [[[-83,-43],[-104,-40],[-124,-57],[-143,-78],[-154,-84],[-173,-94]],2.02]
 ]){
  const smooth=Array.from({length:32},(_,i)=>sample(path,i/31))
  map.line(smooth,w,225)
 }
}

function rowMaterial52(T){
 const grain=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const leaf=charts47().lea52
 if(!leaf)return grain
 grain.customProgramCacheKey=()=>'satoyama-croft52'
 grain.onBeforeCompile=s=>{
  s.uniforms.bedLeaf52={value:leaf}
  s.vertexShader='varying vec3 bedPoint52;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    bedPoint52=position;`)
  s.fragmentShader='varying vec3 bedPoint52; uniform sampler2D bedLeaf52;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 patch52=bedPoint52.xz+bedPoint52.y*vec2(.63,.77);
    vec4 frond52=texture2D(bedLeaf52,patch52*.327);
    vec4 seed52=texture2D(bedLeaf52,patch52.yx*.129+frond52.xy*.023);
    float vein52=clamp(.85+.747*(frond52.b-.48)+.92*(seed52.b-.53),.49,1.38);
    float mulch52=.28*smoothstep(.31,.68,seed52.a+.223*(frond52.b-.5));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.177,.143,.033),mulch52)*vein52;`)
 }
 return grain
}

export function satoyamaHills52(T,group,ao){
 const map=fieldPrint52(ao),stats={contours:[],houses:[],rows:0,woods:[]}
 const tree=batch(),cropland=batch(),buildings=batch(),trim=batch(),catalog=chartObjects(X,Z,173)
 const bins=new Map()
 const seed=(x,z,r)=>{
  const key=Math.floor(x/8)*128+Math.floor(z/8)
  if(!bins.has(key))bins.set(key,[])
  bins.get(key).push([x,z,r])
 }
 for(const o of catalog)seed(o.x-X,o.z-Z,o.r??max(o.w,o.d))
 const yard=(x,z,d)=>{
  const k=Math.floor(x/8)*128+Math.floor(z/8)
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const bin=bins.get(k+128*i+j)
   if(bin)for(const [a,b,r] of bin)if(sq(a-x)+sq(b-z)<sq(r+d))return true
  }
  return false
 }
 const grove=[],pine=[],edges=[]
 woods(tree,grove,pine,edges,map,yard,seed,stats)
 beds(cropland,edges,map,yard,stats)
 fieldways(map)
 crofts52(buildings,trim,base,map,stats)
 const solid=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 finishSurface(solid,'town')
 const grain=rowMaterial52(T)
 const context=new T.Group()
 context.name='里山・山際';group.add(context)
 const wood=tree.attach(context,solid,'里山 / 山麓複林')
 const village=buildings.attach(context,solid,'里山 / 坡屋與藏')
 const rails=trim.attach(context,solid,'里山 / 雨戶與屋瓦')
 const farms=cropland.attach(context,grain,'里山 / 沿等高線的畦')
 const maple=leaves('Oak').clone()
 maple.onBeforeCompile=leaves('Oak').onBeforeCompile
 const deciduous=scatter(context,branches(T,false),grove,maple,'里山 / 雜木坡',false)
 const fir=scatter(context,branches(T,true),pine,leaves('Fir'),'里山 / 杉帶',false)
 const hedge=scatter(context,branches(T,false,true),edges,maple,'里山 / 山茶與籬',false)
 const autumn=new T.Color(1.26,.776,.541),fresh=new T.Color(1,1,1)
 let day
 const update=(x,y,z,q)=>{
  const d=hypot(x,z+62,y)
  context.visible=d<(q?993:746)
  if(!context.visible)return
  if(day!==daylight.day){
   day=daylight.day
   const crop=riceYear()
   grain.color.copy(fresh).lerp(autumn,crop.ripe*(1-.51*crop.reaped))
   maple.color.copy(fresh).lerp(autumn,.46*crop.ripe)
  }
  rails.visible=d<(q?205:151);farms.visible=d<(q?489:311)
  hedge.visible=d<(q?534:378)
  village.castShadow=d<237
  wood.castShadow=deciduous.castShadow=fir.castShadow=q&&d<198
 }
 // Keep only the measured positions, never an extra copy of geometry.
 update.stats=stats
 return update
}
