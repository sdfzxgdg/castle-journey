// Plant the common windward architecture on the actual high-city mesh.
// Heights and bearings come from the supplied builder, never a second
// approximation to the walkable rings. Coordinates here are garden metres.
import * as T from '../vendor/three.module.min.js'
import {skyBase} from '../atlas.mjs.js'
import {batch,random,shade,clamp01,tau} from '../sculpt.mjs.js'
import {belvedere} from './sky-loggia52.mjs.js'
import {ashlar} from './sky-ashlar.mjs.js'
import {charts47} from './weathering.mjs.js'
import {limb} from './sylvan.mjs.js'
import {ancientGrain,beginGirth,endGirth} from './ancient-grain.mjs.js'
import {garlands} from './terrace-greens.mjs.js'
const {sin,cos,max,min,sqrt,hypot,abs,floor,atan2,PI}=Math
const limes=[0xc3b290,0xd7c49c,0xd7bd90,0xa89972,0xb89f7c,0x9b997f,0xbeac8b]
const leaves=[0x456738,0x335e30,0x60852c,0x628133,0x376139,0x547a39,0x66843b,0x637935]
const metal=[0x41635b,0x40675e,0x496f61,0x3b5851,0x758274,0x729286]
const low=0x6e6756,brass=0xb79150,cream=0xe5d3af,light=0xc9b996,old=0x928874
const fade=(l,h,v)=>{const x=clamp01((v-l)/(h-l));return x*x*(3-2*x)}
function colour(o,k){
 const {color:c,position:p}=o.geometry.attributes
 // Undo the baked fixed-direction gradient from the old standalone
 // preview. Keep the shade at the foot of the massive walls.
 for(let i=0;i<c.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=atan2(x,z)
  const az=.5+.5*sin(a+.24)
  let d=1,cool=0
  if(k<=6){
   const bottom=[-17,43,115,10][k-3]
   d=(.664+.4*clamp01((y-bottom)/84))*(.598+.52*az)
   cool=1-d;if(k===3&&y<2)d*=.72
  }else{d=.75+.267*az;cool=(1-d)*.76}
  const r=c.getX(i)/(d*(1-.231*cool)),g=c.getY(i)/(d*(1+.091*cool)),b=(c.getZ(i)-.033*cool)/(d*(1+.47*cool))
  const v=.53*r+.34*g+.13*b
  if(r>g*1.066&&r>b*1.18&&v>.066){
   const q=clamp01((v-.075)*1.51)
   const u=.62+.42*q-.082*cos(.31*y)
   const ft=k===3?-.5:k===4?47:k===5?115:185
   const s=k===6?.91:.53+.47*fade(ft,ft+43,y)
   const f=u*s
   c.setXYZ(i,.558*f,.457*f,.298*f)
  }else if(g>r*1.11&&k<7){
   c.setXYZ(i,r*.803,g*.866,b*.603)
  }else c.setXYZ(i,max(.004,r)*.925,max(.005,g)*.939,max(.004,b)*.93)
 }
 c.needsUpdate=true
}
const local=(x,y,z,a)=>{
 const s=sin(a),c=cos(a)
 return (u,v,d)=>[x+u*c+d*s,y+v,z-u*s+d*c]
}
function weatherRings(city){
 const t=city.group.children.filter(o=>o.isMesh)
 for(const m of t){
  const j=parseInt(m.name)
  if(j>=3&&j<=7)colour(m,j)
  if(m.geometry.attributes.meadow118)m.material=ashlar('summit')
  if(j===14||j===18){
   // Shade the original inner crown by its growth height. The exposed
   // front is interwoven with the branch sprays attached below.
   const {position:p,color:c}=m.geometry.attributes
   for(const [lo,hi] of city.anchors52.borderCanopy[j])for(let i=lo;i<hi;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const glow=fade(196,205,y),tip=.58+.15*sin(2.41*x+.75*z)+.17*sin(2.23*z+3.57*y)+.10*cos(.8*y+.82*z)
    const f=(.51+.68*glow)*(.74+.56*tip)
    c.setXYZ(i,(.038+.062*glow)*f,(.103+.069*glow)*f,(.038+.008*glow)*f)
   }
  }
  if(j===10){
   // A broken edge on each stand. Use exactly the original field of
   // reference trees and keep the walkable sides of the lawn exposed.
   const g=m.geometry,{position:p,color:c}=g.attributes
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),y=p.getY(i)
    const f=.77+.18*sin(.37*x+1.1*z)+.139*sin(x*.821+z*.917+.76*y)
    c.setXYZ(i,.113*f,.233*f,.048*f)
   }
  }
 }
}
// The mast, gutter and standing seams are fitted to each of the existing
// drums. Only towers near an ascent need curved shoulders and a raised rim.
function domePanels(trim,courses,x,y,z,R,A,n,cap,close,r){
 const arc=[[.889,-.012],[.835,.391],[.598,.77],[.195,1.039],[.023,1.079]]
 const stain=Array.from({length:n},()=>arc.slice(1).map(()=>.873+.186*r()))
 const split=close?2:1,N=n*split,shape=[]
 for(let k=0;k<arc.length;k++){
  shape.push(arc[k])
  if(!close||k+1===arc.length)continue
  const a=arc[max(0,k-1)],b=arc[k],c=arc[k+1],d=arc[min(4,k+2)]
  shape.push([0,1].map(u=>(b[u]+c[u])*.5+(b[u]+c[u]-a[u]-d[u])*.0625))
 }
 const at=(i,j,lip=0,off=0)=>{
  const u=A+i*tau/N,p=shape[j],k=j/(shape.length-1)*PI*.51
  const w=R*p[0]+lip*cos(k)
  return [x+w*sin(u)+off*cos(u),y+R*p[1]+lip*sin(k),z+w*cos(u)-off*sin(u)]
 }
 let l=0,prev
 for(let j=0;j<shape.length;j++){
  if(j)l+=R*hypot(shape[j][0]-shape[j-1][0],shape[j][1]-shape[j-1][1])
  const row=[]
  for(let i=0;i<=N;i++){
   const fade=stain[floor(i/split)%n][min(3,floor(j/split))]
   const vertex=trim.pt(...at(i,j),cap,fade)
   courses.push(vertex,Math.round(i/N*65535),1+Math.round(l*1024))
   row.push(vertex)
   if(j&&i){
    // A duplicate seam vertex carries the wrapped azimuth.
    trim.idx.push(prev[i-1],prev[i],row[i-1],prev[i],row[i],row[i-1])
   }
  }
  prev=row
 }
 // Each bead is folded over the adjoining sheets. The high point and
 // both skirt edges follow the same section vertices, including the neck.
 for(let i=0;i<N;i+=2){
  const bead=(j,s)=>at(i,j,s?.008:.178,s*min(.167,R*shape[j][0]*.24))
  for(let j=1;j<shape.length;j++)for(const s of [-1,1]){
   trim.quad(bead(j-1,0),bead(j-1,s),bead(j,s),bead(j,0),s<0?0x344638:0x999569)
  }
 }
 if(close){
  // Drip rail, rain gutter and the cap at the last folded joint.
  for(const j of [1,4,6])for(let i=0;i<N;i++){
   const lip=(k,f)=>{const p=at(k,j,f?.15:.018);p[1]+=f?.085:-.089;return p}
   trim.quad(lip(i,0),lip(i+1,0),lip(i+1,1),lip(i,1),j===4?0x345447:0x846947)
   trim.quad(lip(i,1),lip(i+1,1),at(i+1,j),at(i,j),0xaf9767)
  }
  const t=y+1.064*R
  trim.beam([x,t-.052,z],[x,t+.386,z],1.69,0x455e52,10,1.24)
  trim.beam([x,t+.386,z],[x,t+.641,z],1.287,brass,10,.53)
 }
}
function verdigris(mesh,points){
 const g=mesh.geometry,m=mesh.material
 const uv=new Uint16Array(g.attributes.position.count*2)
 for(let i=0;i<points.length;i+=3){
  const k=2*points[i];uv[k]=points[i+1];uv[k+1]=points[i+2]
 }
 g.setAttribute('seam52',new T.BufferAttribute(uv,2))
 m.customProgramCacheKey=()=>'upper-city-fitted-copper52'
 m.onBeforeCompile=s=>{
  s.uniforms.oxideMap52={value:charts47().lime}
  s.vertexShader='attribute vec2 seam52;varying vec2 sheet52;\n'+s.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n sheet52=seam52*vec2(1./65535.,1./1024.);')
  s.fragmentShader='varying vec2 sheet52;uniform sampler2D oxideMap52;\n'+s.fragmentShader
   .replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    // Valleys carry runoff. Stagger the shorter sheets without changing
    // the panel count at the azimuth wrap. Fade fine work in the distance.
    vec2 uvSheet52=sheet52*vec2(50.,.582);
    float copper52=step(.00032,sheet52.y);
    float readable52=1.-smoothstep(.104,.69,length(fwidth(uvSheet52)));
    vec4 saltCopper52=texture2D(oxideMap52,uvSheet52*vec2(.288,.102));
    vec4 baseCopper52=texture2D(oxideMap52,uvSheet52*vec2(.079,.116));
    vec2 pressed52=uvSheet52+vec2(0.,.5*mod(floor(uvSheet52.x),2.));
    vec2 seamDist52=abs(fract(pressed52+.5)-.5);
    float seamEdge52=min(seamDist52.x,seamDist52.y);
    float join52=(1.-smoothstep(.006,.058,seamEdge52))*readable52;
    float turn52=(1.-smoothstep(.016,.087,abs(fract(pressed52.x)-.055)))*readable52;
    float flash52=fract(dot(floor(pressed52),vec2(.5311,.1821)));
    float oxide52=smoothstep(.28,.73,.476*baseCopper52.b+.39*saltCopper52.a+.136*flash52);
    float copperWet52=(1.-smoothstep(.022,.17,seamDist52.x))*readable52;
    vec3 verdigris52=mix(diffuseColor.rgb*.669,vec3(.109,.279,.222),.229+.567*oxide52);
    vec3 alloy52=mix(verdigris52,vec3(.314,.218,.105),.78*(1.-oxide52)*(.28+.61*copperWet52));
    vec3 forged52=alloy52*(.79+.321*saltCopper52.b+.35*(flash52-.43)*readable52-.56*join52+.39*turn52);
    diffuseColor.rgb=mix(diffuseColor.rgb,forged52,copper52);
   `)
   .replace('#include <opaque_fragment>',`
    // A glancing reflection scaled by actual incident illumination.
    float rimCopper52=pow(clamp(1.-abs(dot(normal,normalize(vViewPosition))),.0,1.),2.);
    outgoingLight*=1.+copper52*(.67*rimCopper52+.21*turn52);
    #include <opaque_fragment>
   `)
 }
}
export function hangingStreets(island,palace){
 const {city,tiles}=palace
 const {galleries,drums,roofs,groves}=city.anchors52
 const courses=[],inclines=city.roads.filter(o=>o.style==='stair').flatMap(o=>o.path)
 const stone=batch(),ribs=batch(),wires=beginGirth(batch()),trim=batch(),garnish=[],hedges=[],orchard=[]
 wires.girth.scale=.213
 const r=random(587231),choose=l=>l[floor(r()*l.length)],leaf=()=>choose(leaves),block=()=>choose(limes)
 const tufts=(rows,[x,y,z],w,h,d,c,a=0)=>rows.push([x,y+skyBase,z,w,h,d,c,a])
 weatherRings(city)
 // The wide mouth of each bay is a broken stone arch. Read the ten
 // straight chords that make up the surviving opening, not a circular
 // arch that would float across the corners.
 for(const [x,y,z,a,w,h] of galleries){
  const P=local(x,y,z,a),W=w*.395,N=10
  const dock=y<0&&abs(x)<49&&z>305
  const point=(i,raise,dep)=>{
   const u=2*i/N-1,F=h*(.427+.46*sqrt(max(0,1-abs(u)**1.36)))
   return P(u*(W+raise*.624),F+raise*(1-abs(u)**2),dep)
  }
  for(let i=0;i<N;i++){
   const v=i+.969,K=block()
   stone.quad(point(i,0,7.606),point(v,0,7.606),point(v,0,8.28),point(i,0,8.28),low)
   stone.quad(point(i,0,8.28),point(v,0,8.28),point(v,2.07,8.28),point(i,2.07,8.28),K)
   stone.quad(point(i,2.07,8.28),point(v,2.07,8.28),point(v,2.07,7.485),point(i,2.07,7.485),K)
  }
  if(dock)continue
  const reach=h*.423
  for(const s of [-1,1]){
   stone.box(...P(s*(W+1.44),reach*.511,7.89),3,reach*.99,1.68,block(),a)
   for(const k of [.09,.927,.98])stone.box(...P(s*(W+1.53),reach*k,8.21),4.34,.88,2.2,k>.94?cream:old,a)
   // A sill recessed in the aperture, hung with copper pipes. The
   // windward arcade sits above the path, leaving a full-height opening.
   const u=s*w*.194
   ribs.box(...P(u,h*.212,.61),9.42,1.03,6.44,old,a)
   ribs.box(...P(u,h*.218,3.72),9.81,.47,.986,cream,a)
   for(const k of [-1,1])ribs.box(...P(u+3.31*k,h*.194,1.589),1.013,h*.031,2.74,low,a)
   if(r()<.5){
    const U=(W+3.2)*s
    const f=(.24+.41*r())*h
    trim.beam(P(U,h,8.31),P(U,h-f,8.31),.45,0x487062,7,.46)
    for(let i=0;i<4;i++)trim.beam(P(U,h-f*.31*i-.1,8.31),P(U,h-f*.31*i+.42,8.31),.65,brass,8)
   }
  }
  const sun=cos(4*a+y*.27)+sin(7*a+y*.319)
  for(let j=0;j<6;j++){
   const u=w*((j+.75*r())/6-.5),d=h*(.05+r()**2*.53)*(.86+.19*sun)
   const top=P(u,h+1.63,5.43)
   tufts(hedges,top,8+r()*5,3+r()*4,6.6,leaf(),a)
   if(r()<.4-.17*sun)continue
   const p=[top,P(u,h+2.05,9.84),P(u+.82,h-d*.49,9.53),P(u-2.1,h-d,9.37)]
   limb(wires,p,t=>.117+.732*(1-t),8,5,j+a,0x62533d,false)
   for(let k=0;k<6;k++){
    const f=(k+.1)/6,w=(2.117+r()*3)*(1-f*.73)
    tufts(garnish,P(u+sin(f*5)-1.41*f,h-.33-d*f,9.54),w,d*.18+w*.4,w*.726,leaf(),a)
   }
  }
 }
 // Copper coping, cut-water edges, paired bell slots and patchy creepers
 // share the original bastions' centre, taper and orientation.
 for(const [x,y,z,R,h,n] of drums){
  const A=atan2(x,z),W=R*.936
  if(abs(x)<32&&z>380)continue
  function collar(H,w,u,paint){
   const pt=(j,s,y0)=>[x+s*sin(j*tau/n+A),y+y0,z+s*cos(j*tau/n+A)]
   for(let j=0;j<n;j++){
    const s=pt(j,w,H),t=pt(j+1,w,H)
    ribs.quad(s,t,pt(j+1,w*.992,H+u),pt(j,w*.992,H+u),paint)
    ribs.quad(pt(j,w*.992,H+u),pt(j+1,w*.992,H+u),pt(j+1,w*.815,H+u),pt(j,w*.815,H+u),paint)
   }
  }
  collar(h-4.4,R*.994,.927,old)
  collar(h-3.52,R*1.023,.43,light)
  collar(h-.1,R*.98,.927,cream)
  const copper=r()>.45
  if(copper){
   const cap=choose(metal)
   const close=inclines.some(([a,b,c])=>(a-x)**2+(b-y-h)**2+(c-z)**2<51*51)
   domePanels(trim,courses,x,y+h,z,R,A,n,cap,close,r)
   const c=y+h+1.073*R
   trim.beam([x,c-.54,z],[x,c+1.18,z],.69,brass,8,.18)
  }
  for(let j=-2;j<=2;j++){
   const a=A+(j+.5)*tau/n,P=local(x,y,z,a),U=cos(PI/n)
   if(abs(j)<2){
    const y0=.677*h+.126*cos(j)
    for(const f of [-1,1]){
     const w=R*.08,u=f*w*1.32
     trim.box(...P(u,y0,R*.961*U),w*1.568,h*.137,.227,0x34423e,a)
     stone.box(...P(u,y0-h*.072,R*.963*U),w*2.1,.58,.876,block(),a)
     for(let l=0;l<6;l++){
      const q=(t,b)=>P(u+w*b*cos(t*PI/6),y0+.068*h+w*b*sin(t*PI/6),R*.976*U)
      stone.quad(q(l,.72),q(l+1,.72),q(l+1,1.19),q(l,1.19),block())
      trim.quad(q(l,.72),q(l+1,.72),q(l+1,.007),q(l,.007),0x394542)
     }
    }
   }
   if(j===1||r()>.49)continue
   const length=h*(.193+.62*r()),Q=t=>P(1.084*cos(t*5+j),h+1-length*t,U*R*(1.02+.054*t))
   const pts=[P(0,h+.16,W*.641),Q(0),Q(.32),Q(.72),Q(1)]
   limb(wires,pts,t=>.134+(1-t)*.94,11,6,a+.5,0x514c31,true)
   for(let i=0;i<=8;i++){
    const u=i/8,b=(2+r()*2.23)*(1-.67*u)
    tufts(garnish,Q(u),b,length*.115,b*.889,leaf(),a)
   }
   tufts(hedges,pts[0],4.841,2.99,5.84,leaf(),a)
  }
 }
 // Tapered arcaded observation decks beneath the older domes.
 for(const [x,y,z,R,h,n] of roofs){
  const A=atan2(x,z)
  if(hypot(x-20,z+67)<92)continue
  const U=cos(PI/n),N=(h>30?2:1)
  const colour=choose(metal)
  for(let j=0;j<n;j++){
   const a=A+(j+.5)*tau/n,P=local(x,y,z,a)
   const rt=t=>R*U*(1-.036*t)
   const w=sin(PI/n)*R
   for(const u of [-.62,.62]){
    trim.beam(P(u*w,h-.1*R,rt(1)+.16),P(u*w*.721,h+R*.34,rt(1)*.753),.126,colour,5,.11)
   }
   if(cos(a-A)<-.31)continue
   const k=R*.109
   for(let l=0;l<N;l++){
    const e=.713-.227*l,t=h*e,D=rt(e)+.2
    ribs.box(...P(0,t-.062*h,D),w*1.43,.729,.92,0xb7a584,a)
    trim.box(...P(0,t,D),2*k,h*.126,.34,0x364645,a)
    ribs.box(...P(0,t,D+.12),.163,h*.127,.132,light,a)
    const Q=(i,R,d)=>P(k*R*cos(i*PI/7),t+h*.059+k*R*sin(i*PI/7),D+d)
    for(let i=0;i<7;i++){
     ribs.quad(Q(i,1,.23),Q(i+1,1,.23),Q(i+1,1.31,.23),Q(i,1.31,.23),block())
     trim.quad(Q(i,.003,.2),Q(i+1,.003,.2),Q(i+1,1,.2),Q(i,1,.2),0x354748)
    }
   }
   if(r()>.26)continue
   const L=h*(.193+.49*r()),d=rt(1)+.56
   const q=t=>P(w*.814-.39*sin(t*6),h-L*t,d+.51*cos(t*2))
   limb(wires,[P(w*.65,h-.211,d-2.2),q(-.008),q(.33),q(1)],t=>.088+.426*(1-t),8,6,a,0x634933,false)
   for(let i=0;i<=6;i++){
    const u=i/6,W=1.36*(.6+r())*(1-u*.63)
    tufts(garnish,q(u),W,L*.202,W*.86,leaf(),a)
   }
  }
 }
 for(const [x,y,z,w,h] of groves){
  const a=r()*tau
  const idx=floor(r()*leaves.length)
  for(let i=0;i<6;i++){
   const v=i*2.4+a,s=i?w*.59:0,l=i?(.65+.43*r()):1.31
   tufts(orchard,[x+s*sin(v),y+h*l,z+s*cos(v)*.83],(.628+.31*r())*w,(.362+.39*r())*h,.817*w,leaves[(idx+i%2)%leaves.length],v)
  }
 }
 // Grow from actual tree sockets and roof polygons, never shift existing streets.
 const wind=random(118021),tone=()=>leaves[floor(wind()*leaves.length)]
 for(const [x,y,z,w,h,d] of city.anchors52.borderTrees){
  const slender=h>2*w
  const bend=.13*sin(x*.77),crest=.89+.29*cos(x*1.08)
  // Front-facing spurs and tapered tips grow out of the original canopy.
  // Leave the lower sections of the footpath clear.
  for(let k=0;k<5;k++){
   const a=2.39*k+sin(x*2.31),dy=-.32+.258*k
   const scale=(1-.35*dy)*(.49+.13*sin(k+x))
   const dz=.83*d*sqrt(1-dy*dy)
   const u=x+w*(.54*sin(a)+bend*dy)
   const v=z+dz*(.92+.16*cos(a))
   orchard.push([u,skyBase+y+h*dy,v,w*scale,h*scale*(slender?.68:.93),d*scale,leaves[(k+floor(abs(x)))%leaves.length],a,.22*cos(a),.32*sin(a)])
  }
  for(let i=0;i<7;i++){
   const a=i*2.39996+wind()*.57,dy=-.57+.249*i,s=1-.44*abs(dy)
   const u=x+w*sin(a)*s*.72,v=z+d*cos(a)*s*.71
   tufts(orchard,[u+w*bend*dy,y+h*dy,v],w*1.07*s,h*(slender?.57:.83)*(i>4?crest:1),d*1.01*s,tone(),a)
  }
  if(!slender)tufts(orchard,[x+1.42,y+2.93,z+1.51],w*.98,h*.86,d*.95,tone(),wind()*tau)
 }
 // The clipped shrubs keep their woody centres, with sprays overlapping
 // between branches instead of an exposed, faceted ball at eye height.
 const groveWind=random(118029)
 for(const [x,y,z,w,h] of city.anchors52.borderHedges){
  const phase=groveWind()*tau
  for(let i=0;i<6;i++){
   const a=phase+i*2.39996,r=i?w*.79:0
   const u=x+r*sin(a),v=z+.83*r*cos(a)
   const l=i?(.59+.28*groveWind()):1.04
   const t=i?.19+.46*groveWind():1.13
   tufts(orchard,[u,y+t*h,v],w*l,h*(i?.89:.59),w*l*.89,leaves[floor(groveWind()*leaves.length)],a)
  }
 }
 // Wind-cut banks joining the garden to the grove. Leave axes open.
 for(const side of [-1,1])for(let j=0;j<15;j++){
  const z=159+3.21*j,x=side*(42+wind()*11+.21*(207-z))
  if(abs(z-193)<5||hypot(x,z)>209)continue
  for(let i=0;i<5;i++){
   const u=x+(wind()-.5)*7,v=z+(wind()-.5)*3
   if(abs(v-193)<4||hypot(u,v)>211)continue
   const k=.81+wind()*1.92
   tufts(orchard,[u,194.03,v],k*1.34,k*.51,k*.84,tone(),wind()*tau)
  }
 }
 for(const [x,y,z,R,h,n] of roofs){
  if(z<58||y!==194)continue
  const A=atan2(x,z),w=R*sin(PI/n),k=cos(PI/n)
  for(let j=0;j<n;j++){
   const a=A+(j+.5)*tau/n
   if(cos(a-A)<.16)continue
   const P=local(x,y,z,a)
   // A water table beneath the arched windows and a projecting cornice.
   for(const [v,d,l,c] of [[h*.232,1.027,.61,old],[h*.232+.44,1.006,.28,cream],[h-.087*R,1.017,.5,light]]){
    ribs.box(...P(0,v,k*R*d),w*d*2.04,l,.97,c,a)
   }
   if(wind()<.41)continue
   const origin=P(.77*w,h+.15,k*R*.981)
   tufts(orchard,origin,w*.88,1.03,w*.79,tone(),a)
   const extent=h*(.21+.47*wind()),len=Math.ceil(extent/1.59)
   for(let i=0;i<=len;i++){
    const f=i/len,b=(1.17-.74*f)*(.66+.59*wind())
    const q=P(.77*w+sin(7*f+j)*.41,h-extent*f,k*R*(.981+.036*extent*f/h)+.26)
    tufts(garnish,q,b,2.03,b*.77,tone(),a)
   }
  }
 }
 const pale=stone.attach(city.group,ashlar('arch'),'內環風口的券石和雙窗',true)
 const ledge=ribs.attach(city.group,ashlar('pier'),'鐘樓挑簷與回廊扶壁',true)
 const climber=wires.attach(city.group,ancientGrain(),'內城牆上的垂根',true)
 endGirth(wires,climber)
 const caps=trim.attach(city.group,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'寶銅屋面與側窗',true)
 verdigris(caps,courses)
 for(const part of [pale,ledge,climber,caps]){
  if(part!==climber)part.userData.upperCity='solid'
  tiles.push(part)
 }
 const walk=belvedere(island,city)
 const hedge=garlands(island,hedges,'Hedge','內城護牆・樹群',5870,true)
 const hands=garlands(island,garnish,'Ivy','內城護牆・葛藤',3480)
 const woods=garlands(island,orchard,'Hedge','內城兩層樹蔭',4110,true)
 return (d,p,lite)=>{walk(d,p,lite);hedge(d,p,lite);hands(d,p,lite);woods(d,p,lite)}
}

