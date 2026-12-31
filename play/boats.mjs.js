import {ink as textile} from './atelier.mjs.js'
// Lofted keel, chine, sheer and deck rails. A single submission per vessel.
// Metres above the actual tide plane. Forward is local +Z.
import {block,waterY} from './atlas.mjs.js'
import {daylight} from './almanac.mjs.js'
import {portLife92} from './art/port-life92.mjs.js'
const {sin,cos,PI,pow,abs,min,max}=Math
export function fleet(T,scene){
 const root=new T.Group(),boats=[]
 root.position.set(5140,0,4510);scene.add(root)
 const material=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,flatShading:true})
 const gust={value:0}
 material.onBeforeCompile=s=>{
  s.uniforms.gust=gust;s.uniforms.sailCloth={value:textile()}
  const v='varying vec3 vHull;varying float vSheet;uniform float gust;\n'
  s.vertexShader=v+'attribute float sheet;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vHull=position;vSheet=sheet;
   if(sheet>.5)transformed.x+=.067*sin(position.y*1.75+gust*2.4+position.z*.6)*min(1.,abs(position.z-.72)*.65);
  `)
  s.fragmentShader=v+'uniform sampler2D sailCloth;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 p=vHull.zy;
   vec4 n=texture2D(sailCloth,p*.385);
   if(vSheet>.5){
    float roll=p.y+.13*cos(p.y*1.8)+.127*p.x+.091*sin(p.x*1.5);
    float seam=1.-smoothstep(.041,.115,abs(fract(roll*1.31)-.5));
    float rib=(1.-smoothstep(.0,.081,abs(abs(p.x-.72)-.935)));
    float k=pow(max(0.,sin(roll*8.23)),4.);
    float strength=1.-smoothstep(.12,.592,fwidth(p.y));
    diffuseColor.rgb*=.861+.247*n.x+.107*(n.b-.5)+strength*(.065*k-.191*seam-.109*rib);
    diffuseColor.rgb*=mix(vec3(.803,.657,.569),vec3(1.046,.982,.794),smoothstep(2.,11.,vHull.y));
    totalEmissiveRadiance+=vec3(.326,.25,.161)*diffuseColor.rgb*(.73+.421*smoothstep(-1.5,3.9,p.x)+.166*sin(p.y*.742+p.x*.54));
   }else{
    float streaks=texture2D(sailCloth,p.yx*vec2(.741,.38)).g;
    diffuseColor.rgb*=.842+.217*streaks+.115*n.x;
    float wetLine=1.-smoothstep(.0,.16,abs(p.y+.013*sin(gust*1.2+p.x)));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.216,.307,.267),.749*wetLine);
   }
  `)
 }
 const bone=0xfff0ca,cream=0xe4d9ae,tar=0x293538,wood=0x8a512d,red=0xba482d,glass=0x254557
 const vessel=(paint,cloth,ferry,rig='full')=>{
  let p=[],c=[],clothFlag=[],rag=0,ink=new T.Color()
  const tri=(a,b,d,color)=>{
   clothFlag.push(rag,rag,rag);ink.set(color);p.push(...a,...b,...d)
   for(let j=0;j<3;j++)c.push(ink.r,ink.g,ink.b)
  }
  const quad=(a,b,d,e,col)=>{tri(a,b,d,col);tri(a,d,e,col)}
  function box(x,y,z,w,h,d,col){
   const l=x-w/2,r=x+w/2,u=y+h/2,b=y-h/2,a=z-d/2,t=z+d/2
   for(let v of [a,t])quad([l,b,v],[r,b,v],[r,u,v],[l,u,v],col)
   for(let v of [l,r])quad([v,b,t],[v,b,a],[v,u,a],[v,u,t],col)
   quad([l,u,t],[r,u,t],[r,u,a],[l,u,a],col)
  }
  function pipe(a,b,r,col,n=6){
   const A=new T.Vector3(...a),B=new T.Vector3(...b),D=B.clone().sub(A).normalize()
   const u=D.clone().cross(new T.Vector3(0,abs(D.y)<.95?1:0,1)).normalize()
   const v=D.clone().cross(u).normalize()
   function corner(i,P){
    let q=i*PI*2/n
    return P.clone().addScaledVector(u,r*cos(q)).addScaledVector(v,r*sin(q)).toArray()
   }
   for(let i=0;i<n;i++)quad(corner(i,A),corner(i,B),corner(i+1,B),corner(i+1,A),col)
  }
  function sect(k,s){
   const q=k*2-1,w=.045+1.76*max(0,1-q*q)**.78*(1-.28*q)+.57*(1-k)**4
   const h=1.04+.3*q*q+.32*q,z=q*6.46
   return [[0,-1.54+.98*q*q,z],[s*w*.66,-.34,z],[s*w*.89,.079,z],[s*w*.99,h-.32,z],[s*w,h-.171,z],[s*w,h-.076,z],[s*w,h,z],[s*w*.94,h+.088,z],[s*w*.86,h,z]]
  }
  for(let i=0;i<24;i++){
   const k=i/24,K=(i+1)/24
   for(let s of [-1,1]){
    const a=sect(k,s),b=sect(K,s)
    for(let j=0;j<a.length-1;j++)quad(a[j],b[j],b[j+1],a[j+1],[0x6a342b,red,paint,bone,paint,wood,bone,wood][j])
    quad(a[8],b[8],[0,b[8][1],b[8][2]],[0,a[8][1],a[8][2]],0xc19153)
    const raise=q=>[q[0],q[1]+.566,q[2]]
    if(i%3===0)pipe(a[7],raise(a[7]),.039,tar)
    pipe(raise(a[7]),raise(b[7]),.026,wood)
   }
  }
  for(let z of [-6.4,6.4])box(0,.467,z,z<0?1.18:.11,1.27,.1,paint)
  function ring(x,y,z,r,w,col){
   for(let i=0;i<20;i++){
    let a=i*PI*.1,b=a+PI*.1
    pipe([x,y+r*cos(a),z+r*sin(a)],[x,y+r*cos(b),z+r*sin(b)],w,i%5===0?bone:col,6)
   }
  }
  const brass=0xd59d46
  if(ferry){
   for(let s of [-1,1]){
    ring(1.688*s,1.478,-1.229,.236,.072,0xcd3f1b)
    ring(1.688*s,1.478,2.961,.228,.069,0xed642c)
    for(let j=0;j<17;j++)pipe([1.686*s,2.496,-4.113+j*.512],[1.686*s,3.042,-4.113+j*.512],.022,tar,6)
    pipe([1.686*s,3.046,-4.116],[1.686*s,3.046,4.11],.036,wood)
    for(let y of [1.49,2.269]){
     box(1.62*s,y,0,.102,.11,7.943,wood)
    }
    pipe([.967*s,3.41,.01],[.967*s,3.75,.01],.153,tar,9)
    for(let k=0;k<3;k++)ring(1.69*s,1.071,-3.33+k*2.34,.189,.035,brass)
   }
   pipe([0,2.501,-3.673],[0,5.411,-3.673],.047,wood)
   pipe([0,5.358,-3.673],[0,3.49,2.944],.017,tar,5)
   pipe([0,5.37,-3.673],[0,1.314,-6],.013,bone,5)
   for(let j=0;j<10;j++){
    let k=j*.078+.069,l=k+.07
    let v=h=>[0,5.358-1.868*h,-3.673+6.617*h]
    let u=v(k+.035);u[1]-=.289
    tri(v(k),v(l),u,[red,bone,0xd69e2c,0x367577][j%4])
   }
   box(0,1.61,0,3.15,1.53,7.87,bone)
   box(0,2.42,0,3.49,.141,8.35,red)
   box(0,2.86,1.2,2.48,.94,3.64,bone)
   box(0,3.38,1.2,2.77,.146,3.92,tar)
   box(0,3.21,-2.02,1.22,1.41,1.16,red)
   box(0,3.82,-2.02,1.27,.35,1.22,tar)
   for(let s of [-1,1]){
    for(let j=0;j<10;j++)box(s*1.59,1.87,-3.6+j*.78,.096,.61,.52,glass)
    for(let j=0;j<4;j++)box(s*1.24,2.97,.02+j*.77,.067,.49,.57,glass)
   }
   for(let j=-1;j<=1;j++)box(.73*j,2.94,3.027,.6,.51,.106,glass)
  }else{
   box(0,1.24,-1.08,2.41,.62,4.09,bone)
   box(0,1.61,-1.08,2.52,.139,4.31,wood)
   for(let s of [-1,1])for(let j=0;j<3;j++)box(s*1.22,1.31,-2.4+j*1.13,.11,.291,.63,glass)
   const peak=rig==='cutter'?6.48:rig==='reef'?10.57:14.3
   pipe([0,1,.72],[0,peak,.72],.09,wood,9)
   pipe([0,2.39,.72],[.32,2.43,-5.04],.087,wood)
   for(let s of [-1,1]){
    pipe([0,peak-.46,.72],[s*1.49,1.1,-1.33],.018,tar)
    pipe([0,peak-.46,.72],[0,1.72,s*5.96],.022,cream)
   }
   for(let s of [-1,1]){
    for(let j of [-2,-.77,.59]){
     const z=j*1.04,r=j===-2?.141:.111
     pipe([s*1.272,1.217,z],[s*1.272,.632,z],.016,bone,5)
     pipe([s*1.262,.714,z],[s*1.326,.354,z],r,j===-2?red:cream,9)
    }
    ring(s*1.32,1.394,-3.004,.22,.055,red)
    pipe([s*1.241,1.911,-3.173],[s*1.241,1.911,.989],.028,brass)
    for(let j=0;j<6;j++)pipe([s*1.241,1.61,-3.17+.827*j],[s*1.241,1.9,-3.17+.827*j],.022,tar,5)
   }
   function sail(side,low,high,span,color){
    function v(i,j){
     let t=i/8,u=j/12,k=t*(1-u)
     return [.11+.54*sin(t*PI)*(1-u)+.39*k,low+u*(high-low)+.11*k+.21*sin(t*PI)*(1-u),.72+side*(span*k+(side>0?.42:.19))]
    }
    for(let x=0;x<8;x++)for(let j=0;j<12;j++){
     rag=1;quad(v(x,j),v(x+1,j),v(x+1,j+1),v(x,j+1),j===1&&side<0?bone:color);rag=0
     if(!x)pipe(v(8,j),v(8,j+1),.025,wood,4)
    }
   }
   if(rig==='full'){
    sail(-1,2.52,13.8,5.31,cloth);sail(1,2.05,11.86,4.34,0xfaf2d8)
   }else if(rig==='reef'){
    sail(-1,2.52,10.13,5.31,cloth)
    pipe([0,2.07,5.22],[0,10.1,.72],.068,cream,7)
   }else{
    // In port the canvas is gathered on the boom. Gaskets hold the
    // cloth above the cabin and the forward deck is clear for handling.
    for(let j=0;j<7;j++){
     const u=j/7,x=.32*u,z=.59-5.5*u
     pipe([x,2.581,z],[x+.023,2.602,z-.418],.144,cream,8)
     pipe([x+.023,2.602,z-.418],[x+.046,2.581,z-.786],.147,cloth,8)
     pipe([x,2.581,z],[x+.004,2.581,z-.046],.154,tar,8)
    }
    for(let s of [-1,1]){
     pipe([s*.837,1.67,-2.636],[s*.837,2.392,-2.636],.039,wood)
     box(s*.772,1.273,2.676,.549,.315,1.048,wood)
     for(let j=0;j<6;j++)box(s*.772,1.447,2.187+j*.189,.562,.046,.12,j%2?tar:cream)
     ring(s*1.011,1.372,2.084,.239,.052,0xd06c2c)
    }
   }
   tri([0,peak-.05,.72],[.68,peak-.37,1.61],[0,peak-.68,.72],red)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('sheet',new T.Float32BufferAttribute(clothFlag,1));g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals()
  const m=new T.Mesh(g,material);m.layers.enable(5);m.castShadow=m.receiveShadow=true;root.add(m);return m
 }
 // Hand-placed clear of the pilot lane and the ferry's answering flags.
 // Short rigs lie alongside existing bollards; reefed boats turn across
 // the entrance. Only the outer boats carry both full sails.
 const berths=[
  [-16.84,143.67,-1.545,.94,'cutter',0x165d68,0xbd6550],
  [ 21.04,145.01, 1.424,.83,'cutter',0x983e30,0x42788b],
  [-35.75,154.83, 2.754,.8,'reef',0x272f4e,0xc16343],
  [-45.27,168.45,-2.869,.72,'reef',0x719095,0xf5d38d],
  [ 39.86,153.6, -2.283,.79,'reef',0xe9b768,bone],
  [ 24.37,170.73, .634,.97,'full',0x265a70,0xf4c261],
  [-25.32,184.36,-.963,.87,'full',0x9b4d35,bone],
  [ 52.65,189.8,  .295,.91,'full',0x3a6471,0xd68454]
 ]
 for(let [x,z,a,r,rig,paint,cloth] of berths){
  const m=vessel(paint,cloth,false,rig)
  m.name='port92.'+rig+'.'+boats.length
  m.scale.setScalar(r);m.position.set(x,0,z);m.rotation.order='YXZ';m.rotation.y=a
  boats.push({m,a,x,z,moored:rig==='cutter',wave:.12*x+.158*z})
  const peak=rig==='cutter'?6.48:rig==='reef'?10.57:14.3
  for(const j of [-5.66,-4.1,-2.27,-.48,1.45,3.26,4.85,5.86]){
   const w=abs(j)>5?.82:abs(j)>3?1.53:1.91
   block(5140+x+sin(a)*j*r,4510+z+cos(a)*j*r,r*w,-1.48,2.62*r)
  }
  block(5140+x+sin(a)*.72*r,4510+z+cos(a)*.72*r,.64,.88,r*peak+.22)
 }
 const ferry=vessel(0x1b5060,red,true)
 ferry.position.set(4,0,205);ferry.rotation.y=1.24;ferry.scale.setScalar(1.93);boats.push({m:ferry,a:1.24})
 for(let j=-9;j<=9;j+=3)block(5144+.944*j,4715+j*.325,3.24,-2,6)
 const life=portLife92(T,root,boats[0].m,boats[1].m)
 // Soft vapour from the actual funnel. The first burst follows the
 // answering pennant and coincides with the existing ferry horn.
 const pixels=new Uint8Array(48*48*4)
 for(let i=0;i<48*48;i++){
  const x=(i%48-23.5)/23,y=((i/48|0)-23.5)/23
  const a=max(0,1-x*x-y*y)
  pixels.set([244,236,218,round255(a*a*(.78+.22*sin(7*x+y*3.5)*cos(11*y-x*2)))],i*4)
 }
 function round255(a){return Math.round(max(0,min(1,a))*255)}
 const steam=new T.DataTexture(pixels,48,48);steam.minFilter=T.LinearFilter;steam.magFilter=T.LinearFilter;steam.needsUpdate=true
 const wisps=Array.from({length:8},()=>{
  const sprite=new T.Sprite(new T.SpriteMaterial({map:steam,depthWrite:false,transparent:true}))
  root.add(sprite);return sprite
 })
 const funnel=new T.Vector3()
 const animate=(p,t,launch=-1)=>{
  gust.value=t;root.visible=Math.hypot(p.x-5140,p.z-4680)<1330
  if(!root.visible)return
  // A common travelling pressure wave reaches each berth at a different
  // phase. Take heave from the water surface and resolve its slope in the
  // boat's axes. Lines damp surge/yaw on the two boats at the wall.
  const wind=min(1.58,max(.56,daylight.wind))
  for(const {m,a,x,z,moored,wave} of boats){
   if(m===ferry)continue
   const angle=t*.921-wave,back=1.243*t+x*.237-z*.072
   const sway=wind*(moored?.36:1),drift=.11*cos(.337*t+wave)*sway
   m.position.set(x+cos(a)*drift,waterY(5140+x,4510+z)+wind*(moored?.051:.084)*(sin(angle)+.37*sin(back)),z-sin(a)*drift)
   m.rotation.y=a+sway*(.052*cos(.31*t+wave)+.023*sin(back*.54))
   m.rotation.x=.021*wind*(sin(a+.63)*cos(angle)+.48*sin(a-1.24)*cos(back))
   m.rotation.z=.044*wind*(cos(a+.63)*cos(angle)+.39*cos(a-1.24)*cos(back))
  }
  // Preserve the original ferry parent transform and horn timing.
  ferry.position.y=.082*sin(.82*t+38.4)
  ferry.rotation.x=.022*sin(1.31*t+20);ferry.rotation.z=.037*sin(.97*t+5.68);ferry.rotation.y=1.24+.028*cos(.42*t+5.12)
  life(p,t,launch,wind)
  ferry.updateMatrix();funnel.set(0,4.02,-2.02).applyMatrix4(ferry.matrix)
  const close=Math.hypot(p.x-5144,p.z-4715)<442
  for(let i=0;i<wisps.length;i++){
   const sprite=wisps[i],signal=launch>1.72&&launch<5.15
   sprite.visible=close
   if(!close)continue
   const u=(t*.24+i*.125)%1
   const w=(signal?1.72:1)*(1.48+5.05*u)
   sprite.position.set(funnel.x-5.888*u+.39*sin(u*5.3+t*.27),
    funnel.y+u*(signal?10:7.34)+.13*sin(t*1.59+i),
    funnel.z-1.14*u+.63*sin(7*u+t*.61))
   sprite.scale.set(w,w*.854,1)
   sprite.material.opacity=(signal?.752:.342)*min(1,8*u)*(1-u)
  }
 }
 return Object.assign(animate,{steamship:ferry})
}
