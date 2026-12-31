import * as T from '../vendor/three.module.min.js'
import {grassLens96} from './grass-lens96.mjs.js'
import {atCot} from './homestead.mjs.js'
import {height,waterY} from '../atlas.mjs.js'
import {batch,random,sin,cos,hypot,tau,abs,max,min} from '../sculpt.mjs.js'
import {aerodrome,stepAt,bridle,reliefNoise as noise} from './folds.mjs.js'
import {daylight} from '../almanac.mjs.js'
import {scatter} from './canopy.mjs.js'
// The small-plant layer uses fixed cells. Which cells are visible depends
// on camera height. The pattern and the wind phase belong to the soil.
const {floor,sqrt}=Math
export const hayfieldAt=(x,z)=>x>1110&&x<2320&&z>6060&&z<6910
export function bentSedge(k,fine){
 const b=batch(),r=random(51389+k*642)
 // Both distance bands share the same five crowns, roots, tips and directions.
 // Fold the ribs and the grain back onto their distant triangle before an
 // entire 14 m cell swaps geometry. The bend is carried by the tuft itself.
 const horizon=[]
 for(let i=0;i<5;i++){
  const az=tau*i*.382+r()*.55,D=.09+r()*.53,x=cos(az)*D,z=sin(az)*D
  const a=az-.51+r()*1.02,dx=cos(a),dz=sin(a),grain=i===1
  const h=grain?1.108:(.82+r()*.51)*(1-.36*D)
  const curve=grain?.27:.47+.48*r(),tip=.24+r()*.32,half=grain?.044:.079+.02*r()
  // Inner blades stand upright. The broad outer blades turn back below
  // their last joint, exposing the cooler underside at a grazing angle.
  const hook=grain?.026:.075+.47*D
  const c=grain?0xf2dd9d:i===3?0xc2e2c3:0xd9e9c2
  const root=(side)=>[x-dz*half*side,-.136,z+dx*half*side]
  const end=[x+curve*dx+tip,h-hook,z+curve*dz]
  const vertex=(xyz,shade,coarse=xyz,tint=c)=>{
   horizon.push(...coarse)
   return b.pt(...xyz,tint,shade)
  }
  const l=vertex(root(-1),.239),j=vertex(root(1),.297)
  if(!fine){b.idx.push(l,vertex(end,1.25),j);continue}
  // Unfurl to full width, then twist and narrow just below the drooping tip.
  for(const t of [.435,.783])for(const side of [-1,1]){
   const w=half*(t<.5?.97:.51)*side,g=t*t*(.74+.26*t)
   const p=root(side),s=a+(grain?.15:.29+.21*i)*t
   const rise=grain?h*t-hook*t*t:h*t-hook*t**5+.19*D*t
   const xyz=[x+g*(curve*dx+tip)-w*sin(s),rise+w*(grain?.13:.42),z+g*curve*dz+w*cos(s)]
   vertex(xyz,.27+t+.083*side,p.map((v,k)=>v+(end[k]-v)*t))
  }
  const top=vertex(end,1.25)
  b.idx.push(l,l+2,j,j,l+2,l+3,l+2,l+4,l+3,l+3,l+4,l+5,l+4,top,l+5)
  if(grain){
   const [u,v,w]=end
   const m=vertex([u+.042-.039*dz,v+.094,w+.037*dx],1.18,end,0xedc578)
   vertex([u+.046+.045*dz,v+.11,w-.052*dx],1.36,end,0xf5db9c)
   vertex([u+.063+.023*dx,v+.105,w+.036*dz],1.25,end,0xffde8e)
   vertex([u+.121,v+.171,w+.038*dz],1.44,end,0xffedc8)
   b.idx.push(top,m,m+2,top,m+2,m+1,m,m+3,m+2,m+2,m+3,m+1)
  }
 }
 const g=b.geometry(),N=g.attributes.normal,P=g.attributes.position
 for(let i=0;i<N.count;i++)N.setXYZ(i,P.getX(i)*.39,.91,P.getZ(i)*.44)
 g.setAttribute('ridge114',fine?new T.Float32BufferAttribute(horizon,3):P)
 return g
}
function flowerPatch(blue,pink=false){
 const b=batch(),r=random(blue?339:581)
 for(let k=0;k<(blue?2:4);k++){
  const A=k*2.42+r()*.4,R=.12+.32*r(),x=R*cos(A),z=R*sin(A),h=.67+r()*.56
  const v=cos(A+.6),u=sin(A+.6),s=[x+.115*v,h,z+.113*u]
  const q=(t,w=0)=>[x+t*t*.115*v-w*u,h*t,z+t*t*.113*u+w*v]
  b.quad(q(-.08,-.011),q(-.08,.011),q(.98,.009),q(1,-.009),0x556d31)
  for(let j=0;j<3;j++){
   const Y=.29+.11*j,c=j%2?1:-1,w=[x+c*.139*v,Y*h+.128,z+c*.139*u]
   b.quad(q(Y-.054),[x+.059*c*v-.039*u,Y*h+.091,z+.052*c*u+.036*v],w,q(Y,.026),j%2?0x7c963e:0x688634)
  }
  if(blue){
   for(let i=0;i<11;i++){
    const f=i/10,a=i*2.4+.33*k,P=q(.56+.391*f),w=.044-.019*f
    const out=(t,l,y)=>[P[0]+w*(cos(a)*t-sin(a)*l),P[1]+y,P[2]+w*(sin(a)*t+cos(a)*l)]
    const ink=i<5?0x6566a7:i<9?0x9799d5:0xe3d9fd
    b.quad(out(0,0,0),out(.84,-.864,.019),out(1.48,-.14,.038),out(1.05,.24,.018),ink,.886)
    b.quad(out(0,0,.012),out(.73,.25,.042),out(1.41,.79,.061),out(.72,1.07,.027),ink,1.21)
    b.quad(out(.18,-.49,.013),out(.386,-.56,.041),out(.87,-.17,.061),out(.691,.381,.069),ink,1.07)
   }
  }else{
   const e=pink?[0xbc365e,0xff8ca7,0xda5575,0xeee3dd][k]:k===0?0xf7bf53:k===3?0xffe8cc:0xfff9eb
   const petal=(a,t,h)=>[s[0]+t*cos(a),s[1]+h+t*(.36*sin(a+A)+.21*cos(a-A)),s[2]+t*sin(a)]
   for(let i=0;i<(pink?5:7);i++){
    const a=tau*i/(pink?5:7)+A,rim=.061+.007*sin(i*4.31+k)
    const cup=(pink?.034:.019)+.008*cos(3*a)
    b.quad(petal(a,.006,0),petal(a-.37,rim*.79,cup*.64),petal(a-.14,rim,cup),petal(a+.33,rim*.91,cup*.87),e,.93+.19*r())
   }
   b.ell(...s,.019,.013,.019,0xf4b635,5,2)
  }
 }
 const g=b.geometry()
 g.setAttribute('ridge114',g.attributes.position)
 return g
}
export function fleabane(scene){
 const green=[bentSedge(0,true),bentSedge(0,false)],heads=[flowerPatch(false),flowerPatch(true),flowerPatch(false,true)]
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 const tick={value:0},breeze={value:1},light={value:0},fade={value:34}
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{hourGrass:tick,breeze,grassDay:light,maximum:fade})
  s.vertexShader='attribute vec3 ridge114; uniform float hourGrass,breeze,maximum;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vec3 root52=instanceMatrix[3].xyz;
   float depth52=distance(root52,cameraPosition);
   vec2 tile114=floor(root52.xz/14.)*14.+7.-cameraPosition.xz;
   float fold114=max(smoothstep(5.,14.,depth52),smoothstep(138.,232.,dot(tile114,tile114)));
   transformed=mix(transformed,ridge114,fold114);
   float tilt52=sin(dot(root52.xz,vec2(.176,.039))-hourGrass*2.38)+.41*sin(dot(root52.xz,vec2(.53,.122))-hourGrass*4.79);
   float crest85=smoothstep(-.35,1.,sin(dot(root52.xz,vec2(.176,.063))-hourGrass*1.53+.63*sin(root52.z*.21-hourGrass*.43)));
   float down52=smoothstep(maximum*.62,maximum,depth52);
   float amount52=clamp((transformed.y+.136)*.86,0.,1.);
   float roots52=length(instanceMatrix[0].xyz);
   vec2 push52=vec2(.63,.255)*(.24+.26*tilt52+.39*crest85)*breeze*amount52*amount52;
   push52*=mix(1.,.34,smoothstep(.26,.58,roots52));
   vColor.rgb*=mix(vec3(.68,.69,.59),vec3(1.13+.18*crest85,1.13+.105*crest85,1.03),amount52);
   transformed.y*=1.-.82*down52-.069*crest85*amount52*breeze;
   ${grassLens96('root52','depth52','push52*roots52')}
  `).replace('#include <project_vertex>',`
   vec4 mvPosition=modelViewMatrix*(instanceMatrix*vec4(transformed,1.0)+vec4(push52.x,0.,push52.y,0.)*length(instanceMatrix[0].xyz));
   gl_Position=projectionMatrix*mvPosition;
  `)
  s.fragmentShader='uniform float grassDay;\n'+s.fragmentShader.replace('#include <normal_fragment_begin>',`
   #include <normal_fragment_begin>
   normal=faceDirection*normal;
   float sunlight52=pow(1.-abs(normal.z),2.);
   totalEmissiveRadiance+=diffuseColor.rgb*(.012+(.083+.145*sunlight52)*grassDay);
  `)
 }
 const active=new Map(),recent=new Map(),size=14,temp=new T.Color(),dye=new T.Color()
 const release=c=>c.cell.children.forEach(m=>m.dispose())
 function build(i,j,full){
  const cell=new T.Group();scene.add(cell)
  const r=random((i*1543+j*4747)^0xa04b5),rows=[],flowers=[[],[],[]],n=full?1950:805
  for(let k=0;k<n;k++){
   const x=size*(i+r()),z=size*(j+r()),y=height(x,z)
   if(!hayfieldAt(x,z)||atCot(x,z,.31)||y<waterY(x,z)+.04||y>125)continue
   const lane=bridle(x,z),[axis,gap]=aerodrome(x,z),runway=abs(axis)<220
   if(runway&&gap>42&&gap<130&&axis>-173&&axis<54)continue
   const dry=noise(x*.041,z*.053),rough=noise(x*.184,z*.239),micro=noise(x*.57,z*.57)
   const crop=runway?stepAt(20.5,28,abs(gap)):1
   const quiet=stepAt(.752,3.428,lane+.5*micro+.26*rough)
   const stock=max(.106,.674+.315*dry+.46*rough+.316*micro)
   const pressed=.08+.92*quiet,cover=stepAt(.02,.535,stock)*(.146+.854*crop)*(.073+.927*pressed)
   if(lane<1.19&&lane>.45||r()>cover+.044&&r()>.081||r()>.16&&crop===0)continue
   // Fresh shoots sit in the hollows, with lighter straw on the drier crests.
   const f=.247+.262*dry+.072*micro+.115*r()+.153*rough
   const h=(.199+.41*stock)*(.419+r()*.81)*(.232+.768*pressed)*(.12+.88*crop)
   const radius=(full?.207:.253)*(.79+r()*.71)
   if(h<.037||abs(height(x+.19,z)-y)>.15)continue
   temp.set(0x47683b);dye.set(0xb9a257);temp.lerp(dye,min(1,max(0,f))).multiplyScalar(.73+.32*r())
   // Keep the original seed sequence on both verges. Mow low just on the
   // approach apron and the walk to the flag. Seed heads remain outside.
   const service=runway&&gap>21&&gap<=42&&axis>-151&&axis<53
   const mown=service?stepAt(21.1,25.1,gap)*stepAt(0,7,Math.min(53-axis,151+axis)):0
   // A common wind lays the tops of a swathe in the same direction.
   const swathe=1+.124*rough-.085*micro-.088*stepAt(.48,.83,h)
   const blade=[x,y-.015,z,radius,h*(1-.917*mown)*swathe,radius,temp.getHex(),(r()-.5)*1.95+.94*rough+.42*dry-.31]
   const clipped=runway&&(abs(gap)<22.07||service&&(abs(gap-32.45)<.82||abs(axis+12.65+.06*(gap-28))<1.19))
   if(!clipped&&blade[4]>.035)rows.push(blade)
   if(k>1000||quiet<.24||crop<.91||h<.123)continue
   const border=abs(lane-3.62+.41*micro+.57*rough)
   const group=noise(x*.16+1,z*.21+.05*rough)*.63+noise(x*.047+.61,z*.054)*.49+.21*(1.-stepAt(.43,1.94,border))
   if((abs(group)>.359||border<1.557&&micro>-.18&&rough<.46)&&r()<(border<1.21?.384:.166)){
    const blue=micro>.51&&border<1.72?2:group<-.44?1:0
    const bloom=[x,y-.023,z,.59+r()*.55,(blue===1?.594:.51)*(.73+.42*r()+.105*rough),.86,r()<.15?0xffe9b9:0xfffdf2,r()*tau]
    if(!clipped&&mown<.24)flowers[blue].push(bloom)
   }
  }
  const m=scatter(cell,green[1],rows,mat,'風吹長草・麥穗',false)
  const blooms=flowers.map((v,k)=>scatter(cell,heads[k],v,mat,['雛菊','野生飛燕草','野石竹'][k],false)).filter(Boolean)
  return {cell,full,m,blooms,x:(i+.5)*size,z:(j+.5)*size}
 }
 return (p,camera,q,t,retile=true)=>{
  tick.value=t;breeze.value=daylight.wind;light.value=daylight.heat
  if(!retile)return
  const pos=camera.position,h=pos.y-height(pos.x,pos.z)
  const focus=hayfieldAt(pos.x,pos.z)&&h<41
  const radius=q?2:1,visible=q?35:19,key=floor(pos.x/size),row=floor(pos.z/size)
  fade.value=visible
  const used=new Set()
  if(focus)for(let u=key-radius;u<=key+radius;u++)for(let v=row-radius;v<=row+radius;v++){
   const id=u*4096+v,d=hypot((u+.5)*size-pos.x,(v+.5)*size-pos.z)
   if(d>visible+2)continue
   let c=active.get(id)
   if(c?.full!==q){
    if(c){scene.remove(c.cell);release(c)}
    c=recent.get(id);recent.delete(id)
    if(c?.full===q)scene.add(c.cell)
    else{if(c)release(c);c=build(u,v,q)}
    active.set(id,c)
   }
   used.add(id)
   if(c.m)c.m.geometry=green[d<15.3&&q?0:1]
   for(const bloom of c.blooms)bloom.visible=d<(q?28:14)
  }
  for(const [id,c] of active)if(!used.has(id)){
   scene.remove(c.cell);active.delete(id)
   if(focus&&c.full===q)recent.set(id,c)
   else release(c)
  }
  // A low turn can cross the same 14 m strip several times. Retain a
  // short wake off-scene, and free every instance on leaving this valley.
  while(recent.size>(focus?(q?12:5):0)){
   const id=recent.keys().next().value
   release(recent.get(id));recent.delete(id)
  }
 }
}
