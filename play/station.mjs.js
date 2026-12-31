// D8 supplied coat, station enamel, R43 chassis and its original leg-binding.
import {moorings} from './west52-boat.mjs.js'
import {height,block} from './atlas.mjs.js'
import {houseSpirits,furLight} from './sato-grove.mjs.js'
import {villageState as tour,farmHint,farmAction,restoreFarm,saveFarm,stepFarm,farmInfo,farmGesture} from './sato-household.mjs.js'
import {family} from './sato-farmers.mjs.js'
import {stopLantern,approachLights} from './sato-night.mjs.js'
import {weightedStride,rideCabin} from './sato-cab.mjs.js'
import {approvedTotoro} from './assets/actors/totoro-approved-coat.mjs.js'
import {catbusShape} from './assets/actors/catbus-r43/shape.mjs.js'
import {catMotion} from './assets/actors/catbus-r43/binding.mjs.js'
import {catDuration} from './assets/actors/catbus-r43/gait.mjs.js'
const {abs,min,max,sin,cos,exp}=Math;
const ease=(a,b,x)=>{let u=max(0,min(1,(x-a)/(b-a)));return u*u*(3-2*u)};
const marks=[[0,1.837,.132,.138],[.427,1.79,.122,.143],[.219,1.494,.136,.144],[.64,1.403,.113,.132]];
function tint(x,y,z){
 if(z<.14||y>2.085||x>1.099)return 0;
 const w=1.021-.014*(y-1);
 const line=1-(x/w)**2.18-abs((y-1.065)/.979)**2.12-.21*ease(.25,.75,x)*ease(.316,.086,y);
 const mask=ease(-.011,.009,line-.007*sin(x*106+y*68)-.005*cos(y*171-x*36)-.004*cos(y*529+x*158))*ease(.139,.282,z);
 if(!mask||y>1.93||y<1.25||x>.806)return mask;
 for(const [a,b,c,d] of marks){
  const u=(x-a)/c,v=(y-b)/d+.54*a*u,r=abs(u);
  if(r>1.02||abs(v)>1.16)continue;
  const l=.64-.983*r**2.03,h=.008-.661*r**1.46-.04*sin(3*u+a*13);
  const sd=min(1-r,(l-v)*.74,(v-h)*.77);
  if(sd>-.06)return mask*(1-.95*ease(-.045,.026,sd)*ease(-.014,.135,1-r));
 }
 return mask;
}
function coatColor(x,y,z){
 x=abs(x);const cream=tint(x,y,z);
 const s=1-.218*exp(-48*(x-.961)**2-17*(y-1.281)**2-41*(z-.474)**2)-.124*exp(-35*(y-2.917)**2-15*(z-.486)**2-18*x*x)
    -.143*exp(-151*(y-2.448)**2-148*(x-.402)**2-79*(z-.694)**2)
    +.005*sin(217*x+44*y+3*sin(17*y))*cos(119*z-142*y)+.003*cos(113*x-21*y+61*z);
 return [134*s+108*cream,132*s+89*cream,130*s+48*cream];
}
function inariFace(T,ink){
 const words=[
  // 稲: 禾 + 爫/臼
  [[[.05,.26],[.40,.13]],[[.05,.41],[.43,.41]],[[.26,.18],[.26,.96]],[[.24,.43],[.05,.79]],[[.26,.51],[.43,.75]],[[.53,.22],[.93,.10]],[[.56,.28],[.60,.43]],[[.74,.23],[.73,.40]],[[.93,.19],[.86,.40]],[[.62,.49],[.53,.54],[.53,.93],[.96,.93],[.96,.53],[.83,.53]],[[.54,.70],[.68,.70]],[[.83,.70],[.96,.70]]],
  // 荷: 艹 + 亻/可
  [[[.08,.24],[.95,.24]],[[.34,.10],[.34,.33]],[[.69,.09],[.69,.33]],[[.28,.40],[.09,.67]],[[.22,.52],[.22,.96]],[[.39,.46],[.95,.46]],[[.82,.46],[.82,.95],[.65,.95]],[[.39,.59],[.65,.59],[.65,.79],[.39,.79],[.39,.59]]],
  // 前: 丷 / 月 + 刂
  [[[.31,.09],[.41,.24]],[[.70,.08],[.60,.24]],[[.08,.31],[.94,.31]],[[.15,.96],[.15,.43],[.54,.43],[.54,.95],[.42,.95]],[[.16,.60],[.52,.60]],[[.16,.76],[.52,.76]],[[.67,.48],[.67,.79]],[[.88,.42],[.88,.95],[.73,.95]]]
 ];
 const p=[],w=.0052;
 for(const face of [-1,1])for(let i=0;i<words.length;i++)for(const path of words[i])
  for(let j=1;j<path.length;j++){
   const [a,b]=path[j-1],[c,d]=path[j],x=face*(-.24+.169*i+.138*a),y=2.125-.155*b,
    u=face*(-.24+.169*i+.138*c),v=2.125-.155*d,z=face*.052,sz=Math.hypot(u-x,v-y);
   if(!sz)continue;
   const nx=-(v-y)*w/sz,ny=(u-x)*w/sz,A=[x+nx,y+ny,z],B=[x-nx,y-ny,z],C=[u-nx,v-ny,z],D=[u+nx,v+ny,z];
   p.push(...A,...B,...C,...A,...C,...D);
  }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();
 const text=new T.Mesh(g,ink);text.name='稲荷前 • enamel stop name';return text;
}
const CX=3640,CZ=4710,pi=Math.PI
const dist=(x,z,q)=>Math.hypot(x-q.x,z-q.z)
const H=(x,z)=>height(CX+x,CZ+z)
const stop={x:CX+.38,z:CZ-48.56},summit={x:CX-1.6,z:CZ-105.3}
function enamel(T,group,x,z,facing){
 const post=new T.Group(),postX=CX+x,postZ=CZ+z
 const fieldRenderedHeight=height,STOP_FACE=facing
 post.name='雨夜・独立した停留所標';
 const light=stopLantern(T,post)
 post.add(inariFace(T,new T.MeshBasicMaterial({color:0x364a42,side:T.DoubleSide})));
 post.position.set(postX,fieldRenderedHeight(postX,postZ),postZ);post.rotation.y=STOP_FACE;group.add(post);
 block(postX,postZ,.103,post.position.y,post.position.y+2.4)
 return light
}
function guardian(T,scene){
 const root=new T.Group();scene.add(root)
 root.name='大樟樹下的守望者'
 root.userData.subject104='龍貓'
 const lower=enamel(T,scene,1.8,-50.9,0),upper=enamel(T,scene,-3.5,-104,pi)
 const noise={value:0},turn={value:0},ear={value:0},bow={value:0},eyes={value:0},gait={value:0},sleep={value:0}
 function load(){
  // Group identical material surfaces to avoid a draw call per whisker.
  const all=approvedTotoro(),N=all.reduce((n,o)=>n+o.verts.length,0)
  const p=new Float32Array(N),normal=new Float32Array(N),color=new Float32Array(N)
  const tag=new Float32Array(N/3),indices=new Uint32Array(all.reduce((n,o)=>n+o.index.length,0)),g=new T.BufferGeometry(),c=new T.Color()
  let off=0,at=0
  for(let o of all){
   p.set(o.verts,off);normal.set(o.normal,off)
   tag.fill(/^eye|^iris/.test(o.name)?1:/^toe/.test(o.name)?-1:o.body?0:2,off/3,(off+o.verts.length)/3)
   for(let i=0;i<o.verts.length;i+=3){
    const u=o.body?coatColor(o.verts[i],o.verts[i+1],o.verts[i+2]):o.rgb.subarray(i,i+3)
    c.setRGB(min(1,u[0]/255),min(1,u[1]/255),min(1,u[2]/255),T.SRGBColorSpace)
    color.set([c.r,c.g,c.b],off+i)
   }
   for(let i of o.index)indices[at++]=i+off/3
   off+=o.verts.length
  }
  for(let [name,b] of [['position',p],['normal',normal],['color',color]])g.setAttribute(name,new T.BufferAttribute(b,3))
  g.setAttribute('part',new T.BufferAttribute(tag,1));g.setIndex(new T.BufferAttribute(indices,1))
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.9})
  mat.customProgramCacheKey=()=> 'approved-coat52'
  mat.onBeforeCompile=s=>{
   furLight(s)
   Object.assign(s.uniforms,{breath:noise,headTurn:turn,earTilt:ear,hello:bow,blink:eyes,gait,asleep:sleep})
   s.vertexShader='attribute float part;varying float sleepyEye;uniform float breath,headTurn,earTilt,hello,blink,gait,asleep;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    sleepyEye=step(.9,part)*(1.-step(1.1,part))*blink;
    transformed.y=mix(transformed.y,2.447,.979*sleepyEye);
    float stepMask=1.-smoothstep(.04,.42,position.y);
    float swing=sign(position.x)*gait*stepMask;
    transformed.y+=.143*max(0.,swing);
    transformed.z+=.292*swing;
    transformed.y*=1.-.273*asleep;
    transformed.x*=1.+.066*asleep;
    transformed.z-=asleep*.173*max(0.,transformed.y);
    float head=smoothstep(1.44,2.33,position.y);
    float b=breath*smoothstep(.05,.75,position.y)*(1.-smoothstep(1.6,2.4,position.y));
    transformed.xz*=1.+b;
    transformed.x+=earTilt*smoothstep(2.96,3.49,position.y);
    float r=head*hello;
    transformed.yz=mat2(cos(r),sin(r),-sin(r),cos(r))*(transformed.yz-vec2(1.87,0.))+vec2(1.87,0.);
    float a=head*headTurn;
    transformed.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*transformed.xz;`)
   s.fragmentShader='varying float sleepyEye;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.014,.012,.018),smoothstep(.41,.92,sleepyEye));`)
  }
  const m=new T.Mesh(g,mat);m.castShadow=m.receiveShadow=true;root.add(m)
 }
 return (t,p,near,met,age,pose)=>{
  lower(near);upper(near)
  root.visible=near
  if(!near)return
  if(!root.children.length)load()
  root.position.set(CX+pose.x,pose.y,CZ+pose.z)
  root.rotation.y=pose.angle
  const d=Math.hypot(p.x-root.position.x,p.z-root.position.z)
  const response=(age>0&&age<2.1?sin(age/2.1*pi)**2:0)+.76*ease(0,.91,pose.response)
  sleep.value=1-pose.rise
  eyes.value=max(1-pose.awake,ease(.981,.9994,sin(t*1.293)))
  if(eyes.value>.631&&pose.awake<.5)eyes.value=1
  gait.value=sin(pose.leg)*pose.motion
  noise.value=(.017+.019*sleep.value)*sin(t*1.66)+.021*response
  const a=Math.atan2(p.x-root.position.x,p.z-root.position.z)-pose.angle
  turn.value=(1-ease(6,met?24:12,d))*max(-.418,min(.418,Math.atan2(sin(a),cos(a))))*pose.awake
  ear.value=.027*sin(t*1.3)+.135*response*sin(t*6)
  bow.value=.024*sin(t*.97)+.235*response+.17*sleep.value+.052*pose.motion*sin(2*pose.leg)
 }
}
function busBody(T,parent){
 const root=new T.Group();parent.add(root)
 const lamps=approachLights(T,root)
 let motion=null,batches=[],clip=0,key=null,staticMesh=null,ground,optics=[]
 function load(){
  staticMesh=catbusShape();motion=catMotion(staticMesh);ground=weightedStride(staticMesh,motion)
  optics=staticMesh.map((m,i)=>m.name==='光眼'?i:-1).filter(i=>i>=0)
  const c=new T.Color();
  const palette=Array.from({length:256},(_,i)=>c.setRGB(i/255,i/255,i/255,T.SRGBColorSpace).r);
  for(const optic of [false,true]){
   const ids=staticMesh.map((o,i)=>[(/^光眼$/).test(o.name),i]).filter(([v])=>v===optic).map(([,i])=>i);
   const total=ids.reduce((n,i)=>n+staticMesh[i].verts.length,0),
    il=ids.reduce((n,i)=>n+staticMesh[i].index.length,0);
   const p=new Float32Array(total),n=new Float32Array(total),rgb=new Float32Array(total),I=new Uint32Array(il),parts=[];
   let off=0,next=0;
   for(const i of ids){
    const m=staticMesh[i];parts.push({i,off});
    for(let j=0;j<m.index.length;j++)I[next++]=m.index[j]+off/3;
    for(let j=0;j<m.rgb.length;j++)rgb[off+j]=palette[m.rgb[j]];
    off+=m.verts.length;
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));
   g.setAttribute('normal',new T.BufferAttribute(n,3).setUsage(T.DynamicDrawUsage));
   g.setAttribute('color',new T.BufferAttribute(rgb,3));g.setIndex(new T.BufferAttribute(I,1));
   g.boundingSphere=new T.Sphere(new T.Vector3(0,2,-.6),7);
   const mat=optic?new T.MeshBasicMaterial({vertexColors:true}):new T.MeshStandardMaterial({vertexColors:true,roughness:.84});
   mat.alphaHash=true;
   const m=new T.Mesh(g,mat);m.name=optic?'貓巴士琥珀眼光':'貓巴士・十二足與車體';
   m.castShadow=!optic;m.receiveShadow=!optic;root.add(m);batches.push({g,p,n,parts});
   if(!optic)m.userData.subject104='貓巴士'
  }
 }
 function pose(mark,opening){
  const result=motion.apply(clip);root.userData.clearance=ground(result,mark,opening)
  for(const b of batches){
   for(const {i,off} of b.parts){
    XYZ(b.p,result.meshes[i].verts,off);XYZ(b.n,result.meshes[i].normal,off);
   }
   b.g.attributes.position.needsUpdate=true;b.g.attributes.normal.needsUpdate=true;
  }
  lamps.attach(result,optics)
  root.userData.supports=result.anchors.filter(a=>a.on).length;
  root.userData.pawClearance=result.minGround;
 }
 return (mark,time,visible,quality,opening,awake)=>{
  root.visible=visible
  if(!visible){lamps.tick(false);return}
  if(!motion)load()
  root.position.set(mark.x,mark.y+.006,mark.z);root.rotation.order='YXZ';root.rotation.y=mark.a;root.rotation.x=mark.slope;root.rotation.z=mark.roll
  let k=Math.round(time*(quality?24:14))*100+Math.round(opening*50)
  if(key!==k){key=k;clip=time;pose(mark,opening)}
  lamps.tick(awake,opening,mark)
 }
}
function XYZ(out,xyz,at){out.set(xyz,at)}
// Two halts on a continuous racetrack around the camphor. The lane is kept free
// of buildings, root colliders, telegraph wires and bamboo in hamlet.mjs.
const R=33.5,straight=96,half=straight+R*pi
export function busMark(d){
 let t=(d+half*2+42)%(half*2),sign=t<half?1:-1
 if(t>=half)t-=half
 const r=max(0,(t-straight)/R)
 const x=CX+sign*(48-min(t,straight)-R*sin(r)),z=CZ-77+sign*R*cos(r)
 const a=(sign===1?-1:1)*pi/2-r,u=sin(a)*2,w=cos(a)*2
 const slope=Math.atan2(height(x-u,z-w)-height(x+u,z+w),4)
 const b=cos(a)*1.495,c=-sin(a)*1.495,roll=Math.atan2(height(x+b,z+c)-height(x-b,z-c),2.99)
 return {x,z,a,slope,roll,y:height(x,z)}
}
export function station(T,scene,camera){
 const guardianPose=guardian(T,scene),bus=busBody(T,scene),cabin=rideCabin(T,scene)
 const spirits=houseSpirits(T,scene),residents=family(T,scene)
 if(!camera.parent)scene.add(camera)
 let met=false,age=100,busState='waiting',progress=0,away=false,inside=false
 const turnout=-83
 let mark=busMark(turnout),time=0,skip=false,phase=0,door=0,origin=turnout
 const anchor=()=>away?summit:stop
 function restore(m){
  restoreFarm(m?.farm);spirits.restore(m?.grove);residents.restore(m?.household)
  met=m?.friend===true;age=100;busState='waiting';away=m?.ridge===true;inside=false
  progress=0;origin=away?half:turnout;mark=busMark(origin);cabin.group.visible=false;time=away?catDuration:0;door=away?1:0;skip=false;phase=0
  if(away)busState='parked'
 }
 const save=()=>({friend:met,ridge:away,farm:saveFarm(),grove:spirits.save(),household:residents.save()})
 function approach(p){
  if(!inside&&abs(p.x-CX)<52&&abs(p.z-CZ)<113){
   const msg=farmHint(p)||residents.hint(p)||spirits.hint(p)
   if(msg)return msg
  }
  const near=dist(p.x,p.z,stop)<17||dist(p.x,p.z,summit)<13
  if(!near||inside)return ''
  if(dist(p.x,p.z,anchor())>5.4){
    if(dist(p.x,p.z,away?stop:summit)<5.4)return 'E　呼喚貓公車過來'
    return ''
  }
  if(busState==='fetch')return '貓公車正從另一站過來'
  if(busState==='waiting'||busState==='coming')return '站牌旁等車　·　留意從竹林走來的身影'
  if(!met&&!away)return 'E　向大樟貓打招呼'
  return away?'E　搭貓公車返回大樟樹':'E　搭貓公車去看山坡風景'
 }
 function action(p,castle){
  if(!inside&&abs(p.x-CX)<52&&abs(p.z-CZ)<113){
   const reply=farmAction(p)||residents.action(p)||spirits.action(p)
   if(reply)return reply
  }
  if(!inside&&approach(p)&&castle&&Math.hypot(castle.x-CX,castle.z-CZ+77)<128){
   // Test the entire reserved lane before taking control away from the pedestrian.
   for(let i=0;i<2*half;i+=2){
    const a=busMark(i)
    if(Math.abs(castle.y-a.y)<6&&dist(castle.x,castle.z,a)<(castle.mini?7.5:11.5))return '城堡擋住車道。請先把城堡停到田間空地。'
   }
  }
  if(inside)return ''
  if(!approach(p))return ''
  if(dist(p.x,p.z,anchor())>5.4){
   if(busState==='coming'||busState==='fetch')return '貓公車正在路上'
   origin=busState==='waiting'?turnout:away?half:0;busState='fetch';progress=0;return '一陣風穿過竹林，貓公車朝這邊來了'
  }
  if(!met&&!away){met=true;age=0;return spirits.hero.track<.92?'竹林裡傳來腳步聲，牠正在走過來。':'牠側過耳朵，慢慢向你點了點頭'}
  if(busState!=='parked')return '站在路邊等牠停穩，再按 E 搭車'
  inside=true;skip=false;busState='ride';progress=0;phase=0
  return '坐穩了　·　V 切換車內外　·　E 加速'
 }
 function onFootCollision(x,y,z,r,h){
  if(spirits.contact(x,y,z,r,h)||residents.contact(x,y,z,r,h))return true
  if(y>mark.y+4.08||y+h<mark.y)return false
  const dx=x-mark.x,dz=z-mark.z,ca=cos(mark.a),sa=sin(mark.a)
  if(abs(dx)>6+r||abs(dz)>6+r)return false
  const u=abs(dx*ca-dz*sa),v=abs(dx*sa+dz*ca)
  return Math.hypot(max(0,u-1.46),max(0,v-2.78))<r
 }
 function advance(dt,p,foot,castle,transfer){
  age+=dt
  if(!inside&&Math.hypot(p.x-CX,p.z-CZ)>240)return
  stepFarm(dt,p,foot&&!inside);residents.advance(dt,inside?mark:p)
  spirits.advance(dt,p,foot,met,inside)
  door=max(0,min(1,door+dt*(busState==='parked'?1.651:-2.392)))
  if(busState==='waiting'&&foot&&tour.visit<0&&dist(p.x,p.z,stop)<15.11){busState='coming';progress=0;origin=turnout}
  if(busState==='coming'||busState==='ride'||busState==='fetch'){
   let arriving=busState==='coming',duration=arriving?6.8:busState==='ride'?17:origin<0?16:10
   let f=min(1,progress+dt*(skip?3:1)/duration)
   // Trapezoid with one second to settle at each end.
   let run=f<.10?f*f/.18:f>.90?1-(1-f)**2/.18:(f-.05)/.90
   const start=busState==='ride'?(away?half:0):origin,finish=arriving?0:away?half*2:half
   const path=start+(finish-start)*run,where=busMark(path)
   const occupied=(q,r)=>q&&abs(q.y-where.y)<5&&dist(q.x,q.z,where)<r
   if(occupied(castle,castle.mini?7:11)||(!inside&&foot&&occupied(p,3.62))){
    if(!arriving&&inside){
     // A caller may replace a stationary carrier during a test. Restore
     // pedestrian control at the known-safe boarding position in that case.
     skip=false;inside=false;mark=busMark(away?half:0);busState='parked';progress=0;time=catDuration
     return '前方有城堡，已回到上車處。'
    }
    return
   }
   progress=f;mark=where
   const speed=min(1,f*10,(1-f)*10)
   phase+=dt*speed*(arriving?3.972:3.94)*(skip?3:1)
   time=f===1?catDuration:f<.1?f*42:f>.9?8.7+31*(f-.9):4.23+(phase%(2/(1.19+.293*4.7)))
   if(f===1){
    if(!arriving)away=!away
    progress=0;busState='parked'
    if(inside){
     const q=anchor()
     if(!transfer(q,away?0:pi)){
      // Stay at a valid landing rather than leaving control in an invalid seat.
      away=!away;mark=busMark(away?half:0);inside=false;return '出口受阻，已返回上車處'
     }
     inside=false
     return away?'山坡站到了　·　下車看看田野，E 可搭回程':'回到大樟樹　·　M 可選走回梯口'
    }
   }
  }
 }
 function draw(t,p,quality,rider){
  const d=Math.hypot(p.x-CX,p.z-CZ+65)
  guardianPose(t,p,d<162,met,age,spirits.hero)
  spirits.draw(t,p,d<103);residents.draw(t,p)
  bus(mark,time,d<206||inside,quality,ease(0,1,door),busState!=='waiting')
  cabin.update(mark,phase,inside&&rider)
 }
 function rideView(camera,look,yaw,pitch){
  const a=mark.a+yaw
  if(look){
   const ox=.347+.024*cos(phase*4.17),oz=-.264+.031*sin(phase*7.22)
   const x=mark.x+ox*cos(mark.a)+oz*sin(mark.a),z=mark.z+oz*cos(mark.a)-ox*sin(mark.a)
   const roll=cos(yaw)*mark.slope-sin(yaw)*mark.roll
   camera.position.set(x,mark.y+2.824+.023*sin(phase*8.2),z)
   camera.lookAt(x+sin(a),camera.position.y-Math.tan(pitch+roll),z+cos(a))
  }else{
   let c=camera.position
   c.set(mark.x-11*sin(a),mark.y+4.8+7*sin(pitch),mark.z-11*cos(a))
   c.y=max(c.y,height(c.x,c.z)+1.83)
   camera.lookAt(mark.x,mark.y+1.8,mark.z)
  }
 }
 function cancelRide(){
  if(!inside)return ''
  // away changes only on arrival. Re-open the boarding door and keep
  // the original walker's position, including a return from the hill.
  inside=skip=false;busState='parked';progress=phase=0;door=1;time=catDuration
  mark=busMark(away?half:0);cabin.group.visible=false
  return '已下車　·　回到'+(away?'山坡站':'大樟樹站')
 }
 return moorings({advance,restore,save,action,approach,draw,rideView,onFootCollision,cancelRide,
  get riding(){return inside},get position(){return mark},
  fast(){if(inside)skip=!skip},
  gesture:farmGesture,
  info:()=>({met,age,away,busState,inside,progress,mark,skip,door,farm:farmInfo(),grove:spirits.info(),household:residents.info()})})
}
