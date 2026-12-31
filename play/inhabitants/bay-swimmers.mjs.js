// Source shapes: the supplied v3 sheet 31, upper and lower rows.
// +Z faces the observer. The dorsal fold joins the spine; both paddles
// grow from the cheeks. The smaller fish have their own rounded fringe.
import * as T from '../vendor/three.module.min.js'
import {batch,sin,cos,tau,clamp01,PI,min,max,hypot} from '../sculpt.mjs.js'
import {height} from '../atlas.mjs.js'
import {wakeRoom} from './keel52.mjs.js'
import {song} from '../echo-sea.mjs.js'
const V=(...v)=>new T.Vector3(...v)
const bell=k=>k*k*(3-2*k)
const ease=(a,b,x)=>bell(clamp01((x-a)/(b-a)))
const mix=(x,y,k)=>x+(y-x)*k
const lerp=(x,y,k)=>x.map((p,i)=>mix(p,y[i],k))
const point=(a,b,c,k)=>lerp(lerp(a,b,k),lerp(b,c,k),k)
function merge(bins){
 const positions=[],colors=[],zones=[],idx=[]
 for(const [zone,b] of bins.entries()){
  const g=b.geometry(),n=g.attributes.position.count,k=positions.length/3
  for(const v of g.attributes.position.array)positions.push(v)
  for(const v of g.attributes.color.array)colors.push(v)
  for(let i=0;i<n;i++)zones.push(zone)
  for(const i of g.index.array)idx.push(k+i)
  g.dispose()
 }
 const o=new T.BufferGeometry()
 o.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 o.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 o.setAttribute('zone52',new T.Uint8BufferAttribute(zones,1))
 o.setIndex(idx);o.computeVertexNormals();o.computeBoundingSphere()
 return o
}
// Smooth fusiform cross-sections. A curved two-sided fin is elliptical
// through its leading edge, thin along the web and rounded at the tip.
function spindle(b,rows,n,colour){
 let last
 for(const [z,y,w,h] of rows){
  const next=[]
  for(let i=0;i<n;i++){
   const a=tau*i/n,v=sin(a)
   next.push(b.pt(w*cos(a),y+h*v,z,colour(v,z,i),.91+.134*v))
  }
  if(last)b.band(next,last);last=next
 }
}
function flap(b,a,c,d,w,k,across,segments,width=.35){
 const tangent=V(),normal=V(),axis=V(...across)
 let last
 for(let i=0;i<=segments;i++){
  const t=i/segments,p=point(a,c,d,t),next=[]
  tangent.fromArray(lerp(c,d,t)).sub(V(...lerp(a,c,t))).normalize()
  normal.crossVectors(tangent,axis).normalize()
  const side=V().crossVectors(normal,tangent).normalize()
  const rad=w*(.018+Math.pow(sin(t*PI),.562))
  const n=segments>5?9:6
  for(let j=0;j<n;j++){
   const u=j*tau/n,m=V(...p).addScaledVector(side,cos(u)*rad).addScaledVector(normal,sin(u)*rad*width)
   next.push(b.pt(m.x,m.y,m.z,k,.86+.19*t+.087*cos(u)))
  }
  if(last)b.band(next,last);last=next
 }
}
function cheekAt(x,y,small){
 const v=(y+.023)/.222,f=max(.0001,1-v*v)**.37
 const u=x/((small?.25935:.247)*f),z=Math.sqrt(max(0,1-u*u))
 const blush=.014*Math.exp(-((Math.abs(u)-.47)**2+(v+.18)**2)*11)*z
 return .338+.213*z*f+blush
}
function gaze(b,s,small){
 const x=(small?.145:.128)*s,y=small?.026:.013
 const w=small?.047:.045,h=small?.051:.057,n=small?11:20
 // Sample the same curved cheek as the face for every point of the
 // eyelid, iris and catchlight. They no longer float ahead of the head.
 const point=(u,v,d,c,f=1)=>{
  const a=x+u,k=y+v,bowl=.014*max(0,1-(u/w)**2-(v/h)**2)
  return b.pt(a,k,cheekAt(a,k,small)+.0037+bowl+d,c,f)
 }
 let last
 for(const [k,d,c] of [[1.063,0,0x863c27],[.988,.001,0xa15433],[.937,.0016,0xffefd5],[.47,.0019,0xfff9e5],[.002,.002,0xfff5e1]]){
  const ring=[]
  for(let i=0;i<n;i++){
   const a=tau*i/n
   ring.push(point(w*k*cos(a),h*k*sin(a),d,c,.941-.08*sin(a)))
  }
  if(last)b.band(last,ring)
  last=ring
 }
 const pupil=small?-.009*s:-.016-.002*s
 for(const [u,v,r,hue,d] of [[pupil,-.005,small?.0191:.0143,0x302120,.0051],[pupil-.005,.001,small?.0044:.0037,0xffffff,.0075]]){
  const a=point(u,v,d+.001,hue)
  let old
  for(let j=0;j<=n;j++){
   const q=j*tau/n,m=point(u+r*cos(q),v+r*1.276*sin(q),d,hue)
   if(old!==undefined)b.idx.push(a,old,m)
   old=m
  }
 }
}
function head(b,small){
 const face=0xffc796,shadeFace=0xf5a06e,s=small?1.05:1
 const n=small?18:38,k=small?8:18
 let last
 for(let j=0;j<=k;j++){
  const a=(j/k-.5)*PI,v=sin(a),f=Math.pow(max(.00005,cos(a)),.74)
  const next=[]
  for(let i=0;i<n;i++){
   const a=i*tau/n,x=cos(a),z=sin(a)
   const cheek=.014*Math.exp(-((Math.abs(x)-.47)**2+(v+.18)**2)*11)*max(0,z)
   const c=new T.Color(face).lerp(new T.Color(shadeFace),.16*max(0,-v)+14*cheek)
   next.push(b.pt(s*.247*x*f,-.023+.222*v,.338+.213*z*f+cheek,c))
  }
  if(last)b.band(last,next);last=next
 }
}
export function bayFish(small=false){
 const body=batch(),ears=batch(),tail=batch(),face=batch(),eyes=batch(),hair=batch(),mouth=batch(),sail=batch()
 const scarlet=small?0xf23e40:0xea2e39,rose=0xf44848,coral=0xff755a
 const gold=small?0xf58042:0xde642c,pointRed=0xe34b28
 const rows=[[-.543,.005,.045,.068],[-.473,-.008,.073,.087],[-.413,-.014,.112,.125],
 [-.298,-.019,.183,.188],[-.148,-.014,.236,.238],[.04,.008,.281,.283],
 [.168,.021,.295,.286],[.278,.04,.259,.229],[.36,.012,.166,.17],[.386,.003,.022,.04]]
 spindle(body,rows,small?10:27,(v,z)=>new T.Color(scarlet).lerp(new T.Color(0xff9a70),.66*ease(-.52,-1,v)*ease(-.52,.153,z)))
 // Profile the two webs on closed sections. The old side-only strips
 // disappeared from the head-on glass and left a red needle at the top.
 const ribs=small?10:22,depth=small?4:7
 let previous
 function paddle(b,ring){
  if(previous)b.band(ring,previous)
  previous=ring
 }
 for(let j=0;j<=ribs;j++){
  const v=2*j/ribs-1,round=Math.sqrt(max(.00002,1-v*v))
  const root=[0,.009+.086*v,-.448+.028*v*v]
  const edge=[0,.018+.215*v,-.619-.094*round-.092*sin(Math.abs(v)*2.91)]
  const line=[]
  for(let i=0;i<depth*2;i++){
   const a=i*PI/depth,u=.5*(1-cos(a)),[,y,z]=lerp(root,edge,u)
   const x=.046*round**.63*sin(a)*(1.21-.53*u)+.024*sin(u*PI)*sin(v*3.11)
   line.push(tail.pt(x,y,z,i===depth?0xff8072:rose,.914+.187*u+.029*cos(j*PI)))
  }
  paddle(tail,line)
 }
 const a=[0,.226,.239],tip=[0,.495,-.168],d=[0,.062,-.388]
 previous=null
 for(let i=0;i<=ribs;i++){
  const t=i/ribs,start=point(a,[0,.099,-.104],d,t)
  const end=t<.58?point(a,[0,.536,.137],tip,t/.58):point(tip,[0,.314,-.112],d,(t-.58)/.42)
  const line=[],arch=sin(t*PI)**.518
  for(let j=0;j<2*depth;j++){
   const arc=j*PI/depth,u=.5*(1-cos(arc)),p=lerp(start,end,u)
   const x=.11*arch*sin(arc)*(1.45-.74*u)+.109*arch*u*u*(.87+.13*sin(t*4.13))
   line.push(sail.pt(x,p[1],p[2],j===depth?coral:rose,.81+.23*u+.047*cos(arc)))
  }
  paddle(sail,line)
 }
 head(face,small)
 for(const s of [-1,1]){
  const f=small?.934:1
  flap(ears,[s*.159,-.114,.32],[s*.362,-.068,.153],[s*.514*f,.104,.049],.101,rose,[0,1,0],small?5:10,.376)
  if(!small)for(let i=0;i<3;i++){
   const h=i*.018
   flap(ears,[s*.253,-.087+h,.283],[s*.359,-.048+h,.19],[s*(.44-.021*i),.059+.009*i,.085],.005,coral,[1,0,0],4)
  }
  gaze(eyes,s,small)
 }
 if(!small)face.ell(0,-.032,.553,.018,.012,.015,0xf1a270,11,7)
 let old
 for(let j=0;j<=10;j++){
  const u=j*.2-1,x=u*.075,y=-.128+.022*u*u,p=[x,y,cheekAt(x,y,small)+.0034]
  if(old)mouth.beam(old,p,.00357,0x944d3c,6,.0033,false)
  old=p
 }
 // An asymmetric swept fringe. Roots enter the crown, tips come down
 // at the temples. The two sizes have distinct forelock silhouettes.
 hair.ell(0,.158,.319,.276,.144,.206,gold,small?10:19,small?5:11)
 const locks=small?7:13
 for(let i=0;i<locks;i++){
  const u=i/(locks-1)*2-1,x=u*.24,side=Math.sign(u)||1
  const low=small?.109+.011*sin(3.49*i):.115+.037*sin(i*2.57)-.073*ease(.62,1,Math.abs(u))
  const end=[x+side*.026-.032*cos(u*3.12),low,.53-.149*u*u]
  const tip=[.361*x,.235+.028*cos(i),.314],mid=[x*.913+.028,.266+.032*sin(i*2.91),.486]
  flap(hair,tip,mid,end,small?.068:.045+i%2*.009,i%3?gold:0xe77838,[1,.17,0],small?5:10,.523)
  if(!small&&i%3!==0){
   const B=(p,t)=>[p[0]+.011*t,p[1]+.004,p[2]+.004+.019*t]
   flap(hair,B(tip,0),B(mid,2),B(end,0),.0061,0xf89a59,[1,.17,0],7,.36)
  }
 }
 for(const s of [-1,1]){
  const count=small?2:5
  for(let i=0;i<count;i++){
   const j=i/count
   flap(hair,[s*.143,.227-j*.176,.25],[s*(.272+.02*cos(j*7)),.246-j*.248,.35],
    [s*((small?.281:.354)-.093*j),(small?.167:.218)-.339*j,.271-.088*sin(i)],.033+.006*cos(i),i%2?gold:pointRed,[0,1,.19],small?5:8,.58)
  }
 }
 if(!small)for(let j=0;j<3;j++)flap(hair,[.083,.211,.339],[-.016-j*.043,.293,.374],[-.041-j*.069,.335-.034*j,.366],.033,0xf27e3a,[1,0,.15],7,.57)
 return merge([body,ears,tail,face,eyes,hair,mouth,sail])
}
export function baySkin(clock,swarm=false){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.592,metalness:.017,side:T.DoubleSide})
 m.customProgramCacheKey=()=>swarm?'sisterFin52':'redFin52'
 m.onBeforeCompile=s=>{
  s.uniforms.bayBeat=clock
  s.vertexShader='attribute float zone52;uniform float bayBeat;varying float flesh52;varying vec3 wet52;varying vec3 seedBay;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    seedBay=position;
    float phase52=bayBeat;
    #ifdef USE_INSTANCING
      phase52+=instanceMatrix[3].z*.214+instanceMatrix[3].x*.486;
    #endif
    float stroke52=phase52*8.65+2.86*position.z;
    float tail52=smoothstep(.05,.824,-position.z);
    transformed.x+=.181*tail52*sin(stroke52);
    transformed.z+=.031*tail52*(1.-cos(2.*stroke52));
    if(abs(zone52-1.)<.2){
      float arm52=smoothstep(.165,.475,abs(position.x));
      transformed.y+=arm52*.079*sin(phase52*7.18+.47);
      transformed.z+=arm52*.053*cos(stroke52);
    }
    if(zone52>6.9){
     float crestB=smoothstep(.247,.53,position.y);
     transformed.x+=.024*crestB*sin(phase52*3.56+position.z*11.);
     transformed.y+=.013*crestB*cos(phase52*3.45+position.x*9.);
    }
    if(abs(zone52-4.)<.2){
      float blink52=smoothstep(.994,1.,sin(phase52*1.67+.42*sin(phase52*.43)));
      transformed.y=mix(transformed.y,.014,.88*blink52);
    }
    if(abs(zone52-5.)<.2)transformed.x+=.009*sin(position.y*18.+phase52*3.6);
    flesh52=zone52;
    vec4 swim52=vec4(transformed,1.);
    #ifdef USE_INSTANCING
     swim52=instanceMatrix*swim52;
    #endif
    wet52=(modelMatrix*swim52).xyz;
   `)
  s.fragmentShader='varying float flesh52;varying vec3 wet52;varying vec3 seedBay;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    float depth52=smoothstep(1.,46.,-wet52.y);
    float face52=step(2.9,flesh52)*(1.-step(6.9,flesh52));
    // Thin membrane rays follow the fins in their own frame. Fade at
    // distance before the striations drop below the pixel footprint.
    float detailB=1.-smoothstep(.64,4.73,length(vViewPosition));
    if(detailB>.001){
     float strokeB=seedBay.z*71.+seedBay.y*131.+.94*sin(dot(seedBay.xz,vec2(19.,36.)));
     float sailB=step(6.9,flesh52);
     float finsB=step(.9,flesh52)*(1.-step(2.1,flesh52))+sailB;
     float earB=atan(seedBay.y+.11,max(.081,abs(seedBay.x)-.194));
     float tailB=atan(seedBay.y-.014,max(.082,-seedBay.z-.349));
     float rayB=mix(mix(earB*27.6,tailB*28.4,step(1.9,flesh52)),seedBay.z*136.+seedBay.y*31.,sailB);
     float featherB=.088*sin(rayB)+.035*cos(strokeB*1.88);
     float cB=.026*sin(strokeB)+.032*sin(1.7*strokeB+seedBay.x*19.);
     diffuseColor.rgb*=1.+detailB*(finsB*featherB+cB*(1.-face52));
     if(abs(flesh52-5.)<.2)diffuseColor.rgb+=detailB*vec3(.039,.016,.005)*(1.+sin(seedBay.x*231.+seedBay.y*53.+3.*sin(seedBay.z*26.)));
    }
    // Pigment on the curved eye, independent of the blink deformation.
    if(abs(flesh52-4.)<.2){
     float dirB=sign(seedBay.x);
     vec2 eyeB=seedBay.xy-vec2(dirB*${swarm?'.145':'.128'},${swarm?'.026':'.013'});
     float rimB=length(eyeB/vec2(${swarm?'.047,.051':'.045,.057'}));
     vec2 irisB=(eyeB+vec2(${swarm?'.009*dirB':'.016+.002*dirB'},.005))*vec2(1.,.784);
     float sizeB=${swarm?'.0191':'.0143'};
     float blurB=clamp(length(fwidth(irisB))*.41,.00043,.006);
     float lidB=smoothstep(.884,1.01,rimB);
     float pupilB=1.-smoothstep(sizeB-blurB,sizeB+blurB,length(irisB));
     float dotB=1.-smoothstep(.001,.0049+blurB*.26,length(irisB+vec2(.005,-.005)));
     diffuseColor.rgb=mix(vec3(.924,.883,.838),vec3(.247,.083,.042),lidB);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.029,.015,.011),pupilB);
     diffuseColor.rgb+=.41*dotB;
    }
    float rim52=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),2.4);
    diffuseColor.rgb*=mix(vec3(1.),vec3(.69,.89,1.03),depth52);
    float sweep52=sin(dot(wet52.xz,vec2(4.1,2.9))+wet52.y*4.44);
   float dapple52=.55+.326*sweep52+.108*sin(8.345*wet52.z+12.*wet52.x);
   float onHair52=1.-smoothstep(.001,.35,abs(flesh52-5.));
   roughnessFactor=.58-.32*(1.-smoothstep(.01,.24,abs(flesh52-4.)));
   diffuseColor.rgb*=.943+.094*dapple52+.078*onHair52*rim52;
   totalEmissiveRadiance+=diffuseColor.rgb*(vec3(.27,.135,.117)+.057*face52+.081*rim52);
   `)
 }
 return m
}


// Keep small swimmers outside the occupied bow. The swept wings and
// rudder reach farther aft than the small pressure cell itself.
function slipPast(q,p,bearing,pad,above=false){
 const dx=q.x-p.x,dz=q.z-p.z,dy=q.y-p.y
 if(dy< -3.18||dy>5.62||Math.abs(dx)>9.11||Math.abs(dz)>9.11)return
 const s=sin(bearing),c=cos(bearing),fwd=dx*s+dz*c,cross=dx*c-dz*s
 // A smooth pressure field around the hull. Choose one diving arc
 // below the moving fins rather than flipping sides of the fin when a
 // swimmer's head passes an arbitrary height.
 const fin=ease(.978,-.613,fwd)*ease(-7.67,-4.216,fwd)*ease(7.26,5.24,Math.abs(cross))
 const shell=pad<.21?ease(4.26,2.117,hypot(dx,dz)):ease(2.171,1.843,hypot(dx,dz))
 const over=above&&p.y< -3.14
 const passage=max(shell,fin)*ease(5.62,2.57,over?-dy:dy)
 // The centre rudder reaches 2.37 m over the keel. Keep the
 // returning group clear of its crown while retaining the bow pass.
 const crown=.51*ease(2.27,.86,Math.abs(cross))*ease(1.98,.72,Math.abs(fwd+3.7))
 q.y+=(over?max(0,2.13+crown+pad-dy):min(0,-2.13-pad-dy))*passage
 const r=1.61+pad,d=hypot(dx,dz,q.y-p.y)
 if(d<r){
  if(d<.012)q.set(p.x+c*r,p.y,p.z-s*r)
  else q.sub(p).multiplyScalar(r/d).add(p)
 }
}
// The school at the arch makes a single visit. Its first rows turn at
// the bow, sweep around the boat, then head through the open water gate.
// Only the school centre knows the route. Individuals follow with a delay.
function archSchool(){
 let start=-1,pause=0,bearing=0
 const origin=V()
 function reset(){start=-1;pause=0}
 function update(t,dt,p,port,speed,heading){
  const distance=port.distanceTo(p)
  if(distance>25){reset();return}
  if(start>=0)return
  pause=distance<12.8&&speed<1.2?pause+dt:0
  if(pause>.61){
   origin.copy(p);start=t;bearing=heading
  }
 }
 function shape(q,p,t,i,phase,pulse){
  if(start<0)return
  const row=i%3,line=Math.floor(i/3),a=t-start-.32*line-.146*row
  if(a<=0)return
  // Turn just in front of the glass before opening the two banks.
  const side=row===1?-1:1
  const theta=side*(-1.26+1.25*ease(0,2.14,a)+3.32*ease(2.14,6.41,a))
  const edge=sin(theta),c=cos(theta),wide=ease(.03,.72,Math.abs(edge))
  const lateral=(5.99+.21*row+.13*sin(phase+t))*edge
  const forward=(3.15+.339*row+.16*cos(phase+t)+1.37*wide)*c
  const x=origin.x+cos(bearing)*lateral+sin(bearing)*forward
  const z=origin.z-sin(bearing)*lateral+cos(bearing)*forward
  const y=origin.y+.55*(row-1)+.33*sin(phase+2.18*t)+.62*pulse
  q.lerp(way.set(x,y,z),ease(0,1.78,a))
  // Lead out high enough to pass over both blades. End with the two
  // groups converging in view, without following the boat indefinitely.
  const rise=ease(2.57,4.23,a),out=ease(6.2,11.91,a),link=ease(10.8,13.12,a)
  q.y=mix(q.y,max(q.y,origin.y+3.67+.29*cos(phase+t)),rise)
  const drift=.625*t-1.01*line
  q.lerp(way.set(8040+side*(4.72-3.23*link)+1.3*sin(drift)+.4*cos(phase),
   -41.2+.75*sin(drift+phase)+.47*row+.76*pulse,4651.18+1.96*cos(drift)+.63*row-.23*line),out)
  // The centre of the passage is clear. Keep the outer file inboard
  // where the pier feet widen out into the current.
  const gate=ease(4637,4641.2,q.z)*ease(4651,4648,q.z)
  q.x=mix(q.x,max(8034.1,min(8045.9,q.x)),gate)
 }
 const way=V()
 return {update,shape,reset}
}
function jarOnShore(root){
 const glass=new T.MeshPhysicalMaterial({color:0xa6eacc,roughness:.18,metalness:.05,side:T.DoubleSide,
  transparent:true,depthWrite:false,opacity:.37})
 const nodes=[[.01,-.21],[.123,-.21],[.14,-.19],[.14,.071],[.12,.106],[.065,.144],
 [.065,.194],[.073,.204],[.073,.216],[.049,.216],[.049,.147],[.125,.071],[.124,-.179],[.01,-.179]]
 const jar=new T.Mesh(new T.LatheGeometry(nodes.map(p=>new T.Vector2(...p)),26),glass)
 jar.position.set(8338.52,-.089,4217.04);jar.rotation.set(.24,-.43,1.792)
 jar.name='淺礁・漂流玻璃瓶'
 root.add(jar)
 const tag=batch()
 for(const [colour,y,size] of [[0xe9cf9c,-.03,.046],[0x48827b,-.084,.023],[0xe7cb96,.115,.018]])
  tag.beam([0,y-size*.5,0],[0,y+size*.5,0],y>.1?.102:.143,colour,18,y>.1?.087:.143)
 tag.attach(jar,new T.MeshStandardMaterial({vertexColors:true}),'褪色紙標')
 return jar
}
export function baySwimmers(scene,swell=null){
 const root=new T.Group()
 root.name='東海潮間帶・同游'
 scene.add(root)
 const clock={value:0},little={value:0}
 const fish=new T.Mesh(bayFish(false),baySkin(clock))
 const school=new T.InstancedMesh(bayFish(true),baySkin(little,true),26)
 fish.name='波妞・魚形';fish.scale.setScalar(.466)
 school.frustumCulled=false;school.name='妹妹魚群・分流與合游'
 school.instanceMatrix.setUsage(T.DynamicDrawUsage)
 school.count=0
 const jar=jarOnShore(root)
 root.add(fish,school)
 const eye=V(0,0,1),last=V(),velocity=V(),target=V(),desired=V(),candidate=V(),aim=new T.Quaternion()
 const node=new T.Object3D(),angles=new T.Euler(0,0,0,'YXZ')
 const lastPose=Array.from({length:26},()=>({point:V(),dir:0,incline:0,stamp:-1e5})),advance=V()
 const rest=V(8341,-.52,4217),lip=V(8044,-1.23,4499),pass=V(8040,-43,4630)
 const arch=archSchool(),water=wakeRoom(26)
 let base=null,lastT=NaN,speed=0,az=0,gather=0,hold=0,since=-1,again=0,joined=false,near=0
 // The lead swimmer has finite turning and closing speed. Initial placement
 // or a return from another district happens only beyond the viewing range.
 const refocus=(t,p)=>{
  const q=hypot(p.x-rest.x,p.z-rest.z)<hypot(p.x-lip.x,p.z-lip.z)?rest:lip
  if(q!==base&&(!base||fish.position.distanceTo(p)>163&&q.distanceTo(p)<92)){
   base=q;fish.position.copy(q);velocity.set(-.4,.02,.54)
   hold=near=gather=0;az=0;since=-1;again=0;joined=false
   for(const q of lastPose)q.stamp=-1e5
  }
 }
 function step(t,p,camera,quality=true){
  const inlet=hypot(p.x-rest.x,p.z-rest.z)
  const dist=hypot(p.x-8040,p.z-4570)
  root.visible=(inlet<121||dist<193)&&p.y<46
  if(!root.visible){base=null;lastT=NaN;arch.reset();return}
  refocus(t,p)
  const delta=t-lastT
  const elapsed=delta>0?min(.12,delta):0
  const dt=Number.isFinite(lastT)?elapsed:1/60
  if(!Number.isFinite(lastT)||delta>1.8||delta<0){speed=0;last.copy(p);near=hold=0;since=-1;again=0;arch.reset()}
  const dx=p.x-last.x,dz=p.z-last.z,dy=p.y-last.y
  const range=hypot(8043-p.x,4518-p.z)
  const closing=delta>0&&delta<.2?max(0,((8043-p.x)*dx+(4518-p.z)*dz)/max(.1,range)/delta):0
  const actual=hypot(dx,dy,dz)/max(.001,delta||dt)
  speed+=((Number.isFinite(actual)?min(20,actual):0)-speed)*(1-Math.exp(-5.2*dt))
  if(!Number.isFinite(delta)&&Number.isFinite(scene.userData.seaHeading52))az=scene.userData.seaHeading52
  if(hypot(dx,dz)>.003&&delta<.8)az=Math.atan2(dx,dz)
  else if(camera&&camera.position.distanceTo(p)<1&&speed<.2){
   camera.getWorldDirection(eye)
   if(hypot(eye.x,eye.z)>.4)az+=Math.atan2(sin(Math.atan2(eye.x,eye.z)-az),cos(Math.atan2(eye.x,eye.z)-az))*(1-Math.exp(-2.1*dt))
  }
  const bearing=scene.userData.seaHeading52??az
  const steer=water.track(p,speed>1.61?scene.userData.seaHeading52:null)
  arch.update(t,dt,p,pass,speed,bearing)
  last.copy(p);lastT=t
  jar.visible=inlet<61
  if(jar.visible){
   jar.position.y=-.065+.038*sin(t*1.4)+.018*sin(t*2.62+.7)
   jar.rotation.z=1.81+.092*sin(t*1.482)
  }
  const diving=p.y<-.174,close=base===lip&&diving&&lip.distanceTo(p)<20
  const diff=fish.position.distanceTo(p)
  if(close&&speed<1.57)hold+=dt;else hold=0
  if(hold>.53&&since<0&&t>again){since=t;near=0}
  if(since>=0&&(t-since>11||!close||speed>3.63||near>4.8)){
   since=-1;again=t+9.24;near=0;hold=0
  }
  const curious=since>=0
  if(curious&&diff<3.53)near+=dt
  gather+=((curious?ease(.53,2.13,t-since)*ease(13,4.28,diff):0)-gather)*(1-Math.exp(-2.67*dt))
  if(near>1.2)joined=true
  const a=.61*t+.34*sin(t*.787),glide=sin(3.5*t)*.16
  target.set(base.x+2.83*sin(a)+glide,base.y+.124*cos(t*2.21),base.z+2.27*cos(.822*a)+.237*sin(3*a))
  // Keep a curious face at rest. When the boat eases forward, roll
  // onto one shoulder and actually swim with it instead of travelling
  // backwards while staring into the window.
  const pace=curious?ease(.19,.93,speed):0
  if(curious){
   const fwd=2.41+.27*sin(t*1.15)+.29*pace
   const side=mix(.77*sin(.82*t+az),1.09+.23*sin(.91*t+az),pace)
   // The forward viewing pane sits under the waterline. On the surface
   // the visitor stays below the lip of the pane and the sisters follow.
   const low=ease(-2.31,-1.07,p.y)
   target.set(p.x+sin(az)*fwd+cos(az)*side,min(-.31,p.y+.127-low*1.235+.153*sin(t*1.72)),
    p.z+cos(az)*fwd-sin(az)*side)
  }else if(base===rest&&inlet<16&&p.y<.35){
   target.x=max(8337.14,min(8343.3,p.x-10.54))+sin(a)
   target.z=max(4213,min(4228,p.z+9.14))+cos(t*.36)
   target.y=-.334+.06*sin(1.8*t)
  }
  const maxSpeed=curious?2.63:1.52
  desired.copy(target).sub(fish.position)
  const gap=desired.length()
  desired.setLength(min(maxSpeed,gap*2.26))
  velocity.lerp(desired,1-Math.exp(-4.25*dt))
  candidate.copy(fish.position)
  fish.position.addScaledVector(velocity,dt)
  if(diving||base===rest&&p.y<.33)slipPast(fish.position,p,bearing,.36,candidate.y-p.y>1.32)
  if(delta>0&&delta<=.21){
   advance.copy(fish.position).sub(candidate)
   const limit=(4.82+speed*.78)*dt
   if(advance.lengthSq()>limit*limit)fish.position.copy(candidate).addScaledVector(advance,limit/advance.length())
  }
  fish.position.y=max(height(fish.position.x,fish.position.z)+.42,min(-.26,fish.position.y))
  let heading=Math.atan2(velocity.x,velocity.z)
  let dip=-Math.atan2(velocity.y,max(.36,hypot(velocity.x,velocity.z)))
  if(curious&&diff<3.35){
   const toward=Math.atan2(p.x-fish.position.x,p.z-fish.position.z)
   const tilt=Math.atan2(fish.position.y-p.y-.16+.486*ease(-2.31,-1.07,p.y),2.48)
   const glance=.43*ease(.14,.93,cos(t*2.15+az))
   const delta=az-.12-glance-toward
   heading=toward+pace*Math.atan2(sin(delta),cos(delta))
   dip=mix(tilt,dip,pace)
  }
  angles.set(dip+.061*sin(4.48*t),heading,.154*sin(t*2.37)+.064*sin(4.59*t))
  aim.setFromEuler(angles);fish.quaternion.slerp(aim,1-Math.exp(-5.9*dt))
  clock.value+=dt*(.72+.42*velocity.length());little.value=t*1.38
  fish.visible=diff<(quality?54:38)
  let n=0
  for(let pod=0;pod<2;pod++){
   const pivot=pod?pass:fish.position
   if(pivot.distanceTo(p)>(quality?72:51))continue
   const total=(pod?15:11)-(quality?0:4)
   const age=t-song.stamp
   const pulse=age>0&&age<5?ease(0,1.37,age)*ease(5,3.34,age):0
   const meet=pod?0:gather
   for(let i=0;i<total;i++){
    const phase=i*2.399114+pod*1.78,tide=t-.114*i
    const k=.71*tide+.48*sin(.81*tide+pod)+phase
    const split=ease(-.17,.89,sin(.47*tide-.22*i))*(i%2?1:-1)
    const orbit=meet*(.89+.11*cos(.41*tide))
    const radius=(pod?4.1:1.54)+.57*cos(i*7.11)+1.47*orbit
    const x=pivot.x+radius*sin(k)+split*(pod?1.78:.73)
    const z=pivot.z+radius*cos(k)+.63*cos(1.7*tide)+.156*i
    const y=pivot.y-.35-.081*i+.33*sin(tide*2.31+phase)+pulse*.831
    candidate.set(mix(x,p.x+(5.96+.52*cos(phase))*sin(k),orbit),
     min(-.18,mix(y,p.y+.81*sin(tide+phase)-.43-1.63*ease(-2.31,-1.07,p.y),orbit)),
     mix(z,p.z+6.3*cos(k)+.72,orbit))
    if(pod)arch.shape(candidate,p,t,i,phase,pulse)
    const riding=!pod&&base===lip&&swell?.escort(candidate,p,t,i)
    // Begin diving before the crest attenuates around an approaching
    // boat. Keep the fish on its own part of the wave until submerged.
    if(riding&&closing>.81)candidate.y=min(candidate.y,max(-.57,(range-24.8)*min(.69,6.85/closing)-.25))
    const slot=(pod?11:0)+i,pose=lastPose[slot]
    const fresh=pose.stamp<t-.21||pose.stamp>t||delta<0
    if(diving||base===rest&&p.y<.33)slipPast(candidate,p,bearing,.16,(fresh?candidate.y:pose.point.y)-p.y>1.39)
    if(candidate.z<4530)candidate.y=max(candidate.y,height(candidate.x,candidate.z)+.28)
    if(!riding&&candidate.y>-.09)candidate.y=-.154
    // Maintain a short steering history per swimmer. The two pods keep
    // their own slots even if only one group is inside the visibility radius.
    if(fresh){
     pose.point.copy(candidate);pose.incline=0;pose.dir=Math.atan2(cos(k),-sin(k))
    }else if(dt>0){
     advance.copy(candidate).sub(pose.point)
     const angle=Math.atan2(advance.x,advance.z)-pose.dir
     const inclination=riding?-Math.atan2(advance.y,max(.001,.56*dt,hypot(advance.x,advance.z))):0
     pose.incline+=(inclination-pose.incline)*(1-Math.exp(-19.1*dt))
     if(advance.x**2+advance.z**2>.00008)pose.dir+=Math.atan2(sin(angle),cos(angle))*(1.-Math.exp(-(riding?19.74:8.66)*dt))
     const progress=min(riding?1:1.-Math.exp(-15.42*dt),(riding?11.21:7.71+.342*min(speed,18))*dt/max(.00001,advance.length()))
     pose.point.addScaledVector(advance,progress)
    }
    if(pose.point.y>-.026&&swell?.surface&&!pod&&base===lip&&i<5)
     pose.point.y=min(pose.point.y,swell.surface(pose.point,t,i)-.019)
    pose.stamp=t
    node.position.copy(pose.point)
    // Rapid manual crossings can outrun the smoothed target. Offset
    // only the final pose, never feed this pressure back into the route.
    if(steer&&!riding&&node.position.y<0){
     const P=node.position
     const y=water.level(slot,P.x,P.y,P.z,.164,.113,.11)
     P.y=mix(P.y,y,ease(1.61,3.88,speed))
    }
    node.rotation.set(pose.incline+(riding?.036:.16)*cos(tide*2.31+phase),pose.dir,.27*sin(k*1.31),'YXZ')
    node.scale.setScalar(.126+.042*(1+sin(i*1.94)))
    node.updateMatrix();school.setMatrixAt(n++,node.matrix)
   }
  }
  school.count=n;school.visible=n>0
  if(n)school.instanceMatrix.needsUpdate=true
 }
 return {step,root,read:()=>({at:base===lip?'buoy':'shore',approach:since>=0,joined,near,count:school.count})}
}
