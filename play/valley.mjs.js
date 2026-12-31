import {satoyamaHills52} from './art/paddy52-hills.mjs.js'
import {roadBeam52} from './sato-wetway.mjs.js'
import {orchardWalk} from './sato-fronds.mjs.js'
import {fieldParts} from './sato-bounds.mjs.js'
import {parcel} from './atlas.mjs.js'
import {rural,ink} from './atelier.mjs.js'
import {X,Y,Z,villageState,performFarm} from './sato-household.mjs.js'
import {houseAndFarm} from './sato-house.mjs.js'
import {paddies} from './sato-rice.mjs.js'
import {bankCards52} from './art/paddy52-edges.mjs.js'
import {fieldWildlife} from './sato-air.mjs.js'
import {seasonLight} from './sato-light.mjs.js'
import {daylight} from './almanac.mjs.js'
export {villageState} from './sato-household.mjs.js'
import {surface} from './surface.mjs.js'
const {sin,cos,hypot,abs,min,max}=Math
export const underEaves=p=>p.x>X-40.54&&p.x<X-21.92&&p.z>Z-62.48&&p.z<Z-50.55
export const valleyStops=[
 [-.1,-18.44,-2.55,-.05,'灌渠邊','沿田埂看老宅'],
 [-30.7,-33.72,2.981,-.151,'屋頂與稻浪','穿過田埂，走到井棚'],
 [-34.22,-47.81,-2.491,.228,'手壓井','打水，再往前廊'],
 [-30.94,-55.41,-2.08,.263,'榻榻米客廳','點燈，往洋式書房'],
 [-25.721,-56.72,.58,.103,'書桌與標本','開桌燈，從側門出發'],
 [-17.86,-55.96,1.54,.036,'樹蔭小徑','沿林道尋找大樟樹'],
 [-8.3,-54.47,2.959,-.121,'大樟樹下','聽聽樹洞，再往站牌']
].map(([x,z,look,pitch,label,task])=>({x:X+x,z:Z+z,look,pitch,label,task,turn:z===-33.72?{x:X-1.12,z:Z-32.51}:null}))
export function atStop(p){
 const q=valleyStops[villageState.visit]
 return q&&Math.abs(p.y-Y)<1.532&&hypot(p.x-q.x,p.z-q.z)<1.86?q:null
}
export function nextStop(p){
 const v=villageState,q=atStop(p)
 if(!q)return null
 const j=v.visit++
 if(j===2)performFarm('pump',true)
 if(j===3)performFarm('tea',true)
 if(j===4)performFarm('desk',true)
 if(v.visit>=valleyStops.length){v.visit=-1;if(!v.override)v.rain=true}
 return ['沿左手邊的田埂，找洋房尖頂。','井棚在屋前，繡球花旁。','井水流進木桶。從右邊的石階上緣廊。','茶香飄進灶間。沿牆有木梯可以上樓。','桌燈照亮標本。從側門去看看竹林。','小路通往樟樹。安靜下來，看草叢裡的腳印。','沿竹林去等車　·　N 切換晴雨'][j]
}
export const wet={value:0}
function shower(T,scene){
 const group=new T.Group();group.position.set(X,Y,Z);scene.add(group)
 const positions=[],ends=[],radii=[]
 for(let i=0;i<4900;i++)for(let j of [0,1]){
  // Nested isotropic volumes retain near drops even looking nearly up
  // or down. Both fade before the wrap, including the vertical axis.
  const r=i<940?7.5:15
  positions.push(2*r*((i*.56984029)%1),2*r*((i*.75487766)%1),2*r*((i*.43844719)%1))
  radii.push(r)
  ends.push(j)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('radius90',new T.Float32BufferAttribute(radii,1))
 g.setAttribute('tip',new T.Float32BufferAttribute(ends,1))
 const tm={value:0}
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{tm,rain:wet,roadBeam52,wind85:{get value(){return daylight.wind}},night52:{get value(){return daylight.night}}},
 vertexShader:`uniform float tm,rain,night52,wind85;uniform vec4 roadBeam52;attribute float tip,radius90;varying float opacity;varying float glint52;
 void main(){
  vec3 eye=cameraPosition-vec3(3640.,114.,4710.);
  vec3 span=vec3(2.*radius90);
  float drop85=fract(position.x*.382+position.z*.641);
  vec3 velocity85=vec3(1.74,-9.6-3.7*drop85,.63);
  vec3 q=mod(position+velocity85*tm-eye+.5*span,span)-.5*span;
  vec3 p=q+eye+(velocity85+vec3(.97,0.,.34)*(wind85-1.))*tip*(.013+.016*drop85);
  float strong52=length(roadBeam52.zw);
  vec2 direction52=roadBeam52.zw/max(.001,strong52);
  vec2 delta52=p.xz-roadBeam52.xy;
  float travel52=dot(delta52,direction52);
  float cross52=abs(dot(delta52,vec2(-direction52.y,direction52.x)));
  float veil=strong52*(1.-smoothstep(.6,1.339+.133*max(0.,travel52),cross52));
  veil*=smoothstep(0.,1.8,travel52)*(1.-smoothstep(7.,16.,travel52));
  float grade52=smoothstep(63.,116.,-p.z)*(10.+3.*sin(p.x*.092));
  veil*=1.-smoothstep(.34,1.88,abs(p.y-grade52-1.437+.069*travel52));
  float local52=min(length(p-vec3(1.8,2.61,-50.54)),length(p-vec3(-3.5,grade52+2.61,-104.36)));
  local52=min(local52,length(p-vec3(-31.,2.23,-50.88)));
  glint52=max(veil,night52*(1.-smoothstep(.61,3.63,local52)));
  opacity=(.437-.28*tip)*(.64+.56*drop85)*rain*smoothstep(.43,1.68,length(q))*(1.-smoothstep(.64,1.,length(q)/radius90));
  opacity*=.887-.411*night52+glint52*1.414;
  // Local farm coordinates are 114 metres above sea level. Opaque
  // terrain already depth-tests everywhere. Stop at sea level and
  // preserve the measured eaves/shelter volumes around the farm.
  if(p.y< -114.||(p.y<5.5&&length(p.xz-vec2(-6.,-68.41))<5.2)||(p.y<grade52+4.1&&p.x> -12.5&&p.x< -5.86&&p.z> -105.7&&p.z< -102.5)||(p.y<7.&&p.x>-41.&&p.x< -21.8&&p.z> -63.&&p.z< -50.6)||(p.y<3.1&&p.x>5.7&&p.x<14.&&p.z> -56.&&p.z< -51.))opacity=0.;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,fragmentShader:`varying float opacity,glint52;void main(){gl_FragColor=vec4(mix(vec3(.64,.84,.99),vec3(1.,.747,.331),glint52),opacity);}`})
 const streaks=new T.LineSegments(g,m);streaks.frustumCulled=false;group.add(streaks)
 group.renderOrder=streaks.renderOrder=8
 scene.userData.rain90=streaks
 return t=>{tm.value=t;streaks.visible=wet.value>.006}
}
export function satoyama(T,scene,ao){
 const a=rural()
 if(!a)return ()=>{}
 const group=new T.Group();group.position.set(X,Y,Z);scene.add(group)
 for(let [x,z,w,d,b,t] of a.solids)parcel(x+X,z+Z,w,d,b+Y,t+Y)
 const hills=satoyamaHills52(T,group,ao)
 const mat=surface(T,ink(),false,true)
 const branches=orchardWalk(T,group,a.obj)
 // Only the disconnected, equally spaced ditch balls are superseded.
 // Keep the authored bridge decks, sluices, flower banks and all solids.
 const banks=bankCards52(T,branches.fields)
 let meshes=banks.fields.filter(({name})=>name!=='Meadow / Ditch cobbles').flatMap(({name,g,far})=>fieldParts(T,g).map(part=>{
  const m=new T.Mesh(part,mat);m.name=name;group.add(m);m.castShadow=m.receiveShadow=true
  return {m,far,c:g.boundingSphere.center,r:g.boundingSphere.radius}
 }))
 const fields=paddies(T,group,banks.cards),showerTick=shower(T,scene);mat.userData.rain=wet
 function bulb(x,y,z,c,h){let l=new T.PointLight(c,6,h,2);l.position.set(x,y,z);group.add(l);return l}
 const lamps=[bulb(-33.86,2.245,-56.84,0xffc069,6.3),bulb(-25.31,1.69,-54.96,0xffbe53,5.13),bulb(-37.6,1.43,-59.62,0xffb352,4.36),bulb(-25.44,5.69,-56.4,0xffd07b,6.77)]
 const daily=houseAndFarm(T,group),sky=seasonLight(T,mat),insects=fieldWildlife(T,group)
 return (dt,t,p,camera,q,fill,sun,fog)=>{
  const x=camera.position.x-X,z=camera.position.z-Z,y=camera.position.y-Y
  group.visible=hypot(x,z,y)<1280
  showerTick(t)
  if(!group.visible)return
  const v=villageState
  branches.tick(x,y,z,q);hills(x,y,z,q)
  daily(t,dt,x,y,z,camera);sky();insects(t,dt,x,y,z,p)
  const close=hypot(x+31,z+56,y-2)<22
  lamps.forEach((l,i)=>{l.visible=close;l.intensity=[2.1+10.7*v.light+5*daylight.night,1.3+8.7*v.desk+2.8*daylight.night,2.7+.341*sin(t*8),3.7+3.94*daylight.night][i]})
  fields(t,x,z,q,y);mat.userData.clock.value=t
  const k=max(0,min(1,(244-hypot(x,z+42,y))/104))*daylight.heat
  if(k){
   fill.color.lerp(new T.Color(0xc3dcf7),k);fill.groundColor.lerp(new T.Color(0xd3b276),k)
   sun.color.lerp(new T.Color(0xffdf9e),k);fog.density*=1.-.37*k;fog.color.lerp(new T.Color(0xa4c4e1),k)
   if(wet.value){
    fog.density+=.00049*wet.value
    fill.groundColor.lerp(new T.Color(0x89978e),wet.value)
    fog.color.lerp(new T.Color(0x93abba),wet.value);fog.density+=.00088*wet.value
   }
  }
  for(let {m,far,c,r} of meshes){
   const d=hypot(c.x-x,c.z-z,c.y-y)-r
   m.visible=d<far;m.castShadow=d<46
  }
 }
}
