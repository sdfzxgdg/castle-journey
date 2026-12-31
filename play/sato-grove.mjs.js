// The supplied V3 pair follow the path, while the existing approved coat
// can sleep in the hollow or walk out to meet the bus. No entry teleport.
import {height} from './atlas.mjs.js'
import {batch} from './sculpt.mjs.js'
import {smooth} from './animal.mjs.js'
import {villageState as tour,noteFarm,X,Y,Z} from './sato-household.mjs.js'
import {daylight} from './almanac.mjs.js'
import {ink} from './atelier.mjs.js'
const {max,min,hypot,sin,cos,abs,PI,exp,atan2,sqrt}=Math
const TAU=PI*2
const at=(x,z)=>height(x+X,z+Z)
const gap=(n,p)=>hypot(n.x+X-p.x,n.z+Z-p.z)
const angle=(a,b,u)=>a+atan2(sin(b-a),cos(b-a))*u
export function furLight(shader){
 if(!ink())return
 shader.uniforms.satoFibre={value:ink()}
 shader.vertexShader='varying vec3 coatPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 coatPoint=position;`)
 shader.fragmentShader='uniform sampler2D satoFibre; varying vec3 coatPoint;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec2 furUV=vec2(coatPoint.x+.241*coatPoint.z,coatPoint.y-.43*coatPoint.z);
 float guide=texture2D(satoFibre,furUV*.536).g;
 furUV.x+=.071*sin(3.4*furUV.x+1.21*furUV.y)+.087*guide;
 float wisps=texture2D(satoFibre,furUV*vec2(1.95,.538)).a;
 float tuft=texture2D(satoFibre,furUV*vec2(3.241,.473)).g;
 float strand=sin(513.*furUV.x+17.*wisps+13.*tuft)*(1.-smoothstep(.003,.019,fwidth(furUV.x)));
 diffuseColor.rgb*=.766+wisps*.302+.195*tuft+.093*strand;
 totalEmissiveRadiance+=diffuseColor.rgb*vec3(.071,.075,.087);`)
}
function kit(T,group,small){
 const body=new T.Group();body.name=small?'草間的小白影':'帶著橡實的藍灰朋友';group.add(body)
 const m=new T.MeshStandardMaterial({roughness:.904,vertexColors:true,side:T.DoubleSide,transparent:small,forceSinglePass:true})
 m.customProgramCacheKey=()=> 'forest-pair52';m.onBeforeCompile=furLight
 const light=small?0xfff8e5:0x718eb6,edge=small?0xe0ddc6:0x4d6892
 const trunk=batch(),mask=batch(),eyes=batch(),ear=batch(),foot=batch(),sleeve=batch()
 // Hand-shaped continuous broad rump up through the narrower brow.
 const bands=[[.038,.108,.108,-.01],[.077,.214,.183,-.017],[.164,.311,.257,-.03],[.289,.351,.298,-.046],[.416,.334,.287,-.027],[.532,.299,.254,-.009],[.645,.251,.211,.006],[.717,.219,.181,.012],[.762,.168,.152,.013],[.799,.124,.092,.012],[.816,.037,.048,0],[.819,.001,.001,0]]
 let last=null
 for(let i=0;i<bands.length-1;i++){
  for(let n=0;n<5;n++){
   const k=n*.2,row=[]
   const [y,w,d,z]=bands[i].map((b,j)=>{
    const a=bands[max(i-1,0)][j],c=bands[i+1][j],e=bands[min(i+2,bands.length-1)][j]
    return b+.5*k*(c-a+k*(2*a-5*b+4*c-e+k*(3*b-3*c+e-a)))
   })
   for(let j=0;j<88;j++){
    const a=j*TAU/88,x=cos(a)*w,q=z+sin(a)*d
    const chest=q>.035&&(x/.279)**2+((y-.272)/.257)**2<1+.033*sin(148*x+119*y)
    let mark=false
    if(chest&&y>.216){
     for(const [u,v] of [[0,.426],[-.126,.394],[.126,.394],[-.069,.293],[.069,.293],[-.188,.276],[.188,.276]]){
      const n=abs(x-u)/.049,p=(y-v)/.027
      if(n<1&&p>.45-1.396*n*n&&p<1.435-2.235*n*n)mark=true
     }
    }
    row.push(trunk.pt(x,y,q,small?light:mark?edge:chest?0xffefd5:light,.75+.261*y+.111*sin(a)+.021*cos(j*.717+i*.759)))
   }
   if(last)trunk.band(last,row)
   last=row
  }
 }
 trunk.ell(0,.183,-.344,.158,.128,.181,light,21,12)
 if(!small){
  mask.ell(0,.643,.226,.042,.017,.023,0x362b2a,14,8)
  mask.ell(-.009,.652,.247,.012,.004,.006,0xc3c5bc,8,5)
  for(let j=-3;j<=3;j++)mask.ell(.008*j,.599+.0004*j*j,.241,.009,.004,.004,0x382927,8,4)
 }
 const ears=[],legs=[],arms=[]
 for(let s of [-1,1]){
  // A higher, tapered ear on the small white form.
  const h=small?.318:.237
  if(s===1){
   let prev
   for(let [p,r] of [[-.06,.035],[.01,.055],[.28,.069],[.52,.064],[.73,.045],[.914,.023],[1,.004]]){
    const row=[]
    for(let j=0;j<16;j++){
     const a=TAU*j/16
     row.push(ear.pt(cos(a)*r,p*h,.009*p+r*.711*sin(a),light,.749+.227*p))
    }
    if(prev)ear.band(prev,row)
    prev=row
   }
   foot.ell(0,-.023,.03,.086,.077,.135,edge,16,8)
   for(let j=-1;j<=1;j++)foot.ell(j*.041,-.068,.138-.01*abs(j),.013,.025,.037,small?0xc8c2a7:0x463f46,9,6)
   sleeve.ell(.046,-.099,.025,.074,.153,.085,light,16,9)
   if(!small)for(let j=-1;j<=1;j++)sleeve.ell(.05+j*.029,-.233,.035,.009,.03,.013,0x443d40,8,4)
  }
  const u=small?.078:.113,y=small?.622:.649,z=small?.213:.197
  mask.ell(s*u,y,z,.047,.049,.024,small?0xfffeee:0xfff8dc,21,12)
  eyes.ell(s*u,y,z+.021,.017,.022,.011,0x242126,14,8)
  eyes.ell(s*u-.004,y+.008,z+.031,.005,.005,.004,0xffffff,8,5)
 }
 const features=new T.MeshStandardMaterial({vertexColors:true,roughness:.586,transparent:small})
 trunk.attach(body,m,'輪廓與胸毛',true)
 const iris=eyes.attach(body,features,'眼珠'),sclera=mask.attach(body,features,'眼眶')
 for(let s of [-1,1]){
  const mesh=(b,name,x,y,z)=>{
   const node=b.attach(body,m,name,true)
   node.position.set(s*x,y,z);node.scale.x=s;return node
  }
  ears.push(mesh(ear,'耳朵',small?.107:.138,.742,-.008))
  legs.push(mesh(foot,'腳掌',.157,.101,.063))
  if(!small)arms.push(mesh(sleeve,'小手',.282,.478,.028))
 }
 return (n,t,p)=>{
  body.visible=n.active
  if(!n.active)return
  const leg=sin(n.phase*TAU),up=leg*leg*n.motion
  const k=small?.498:1.031
  const bob=.008*sin(t*3.35+n.phase)
  body.position.set(n.x,n.y-Y+(small?.083:.088)*up,n.z)
  body.rotation.set(.13*n.motion+.088*n.bow*max(0,sin(t*4.723)),n.angle,.044*n.motion*leg,'YXZ')
  body.scale.set(k*(1-bob),k*(1+bob-.051*up),k)
  const v=atan2(p.x-X-n.x,p.z-Z-n.z)-n.angle
  iris.position.x=.013*sin(v);iris.position.y=.01*cos(v)
  const blink=1-.931*smooth(.98,1,sin(t*1.731+(small?1.013:0.)))
  iris.scale.y=blink;iris.position.y+=.639*(1-blink);sclera.scale.y=blink;sclera.position.y=.639*(1-blink)
  for(let i=0;i<2;i++){
   const s=i?1:-1,d=leg*s
   ears[i].rotation.set(.13*sin(t*2.44+i*3)+n.motion*.19,-.139*s,-s*(.163+.079*sin(t*2.13+i)+.209*n.bow))
   legs[i].position.z=.062+.105*n.motion*d
   legs[i].position.y=.101+.052*max(0,d)*n.motion
   if(!small)arms[i].rotation.set(.36*d*n.motion,0,s*(.149+.386*n.bow))
  }
  if(small)m.opacity=features.opacity=n.opacity
 }
}
const spiritPath=[[-6.129,-66.754],[-6.079,-63.52],[-5.692,-59.013],[-4.318,-54.902],[-2.4,-51.6]]
const homePath=[[-12.13,-56.391],[-10.412,-55.77],[-8.181,-55.892],[-7.969,-58.58],[-7.72,-61.025],[-8.422,-59.49],[-9.402,-56.197],[-12.33,-55.54],[-14.023,-56.42]]
function along(q){
 const n=(spiritPath.length-1)*q,j=min(spiritPath.length-2,Math.floor(n)),f=n-j
 const [x,z]=spiritPath[j], [u,w]=spiritPath[j+1]
 return [x+(u-x)*f,z+(w-z)*f,atan2(u-x,w-z)]
}
export function houseSpirits(T,scene){
 const group=new T.Group();group.position.set(X,Y,Z);scene.add(group)
 const states=[{small:false},{small:true}],hero={}
 const bits=batch(),nuts=[]
 for(let i=0;i<2;i++){
  if(!i){
   bits.ell(0,.033,0,.027,.042,.027,0x8d4a24,10,7)
   bits.ell(0,.064,0,.031,.018,.031,0x694730,10,5)
   bits.beam([0,.078,0],[.009,.098,.001],.004,0x836433,5)
  }
  const m=bits.attach(group,new T.MeshLambertMaterial({vertexColors:true}),'從草裡滾出來的橡實')
  m.visible=false;nuts.push(m)
 }
 let called=false,sketch=false,visited=false,stamp=0,seenPair=false,held=0
 function restore(state){
  called=false;visited=state?.visited===true;sketch=state?.sketch===true
  stamp=0;seenPair=false;held=0
  const [x,z]=spiritPath[0]
  Object.assign(hero,{x,z,y:at(x,z),track:0,rise:0,turn:.403,angle:.403,leg:0,motion:0,response:0,awake:0})
  for(const [i,n] of states.entries()){
   const x=i?-14.706:-12.51,z=i?-54.463:-56.338
   Object.assign(n,{x,z,y:at(x,z),phase:0,opacity:1,active:false,index:0,pause:2.891+i*1.548,motion:0,bow:0,angle:-1.459,alert:0,drop:0})
   nuts[i].visible=false
  }
 }
 restore()
 function advance(dt,p,foot,met,riding){
  const x=p.x-X,z=p.z-Z,near=foot&&!riding&&p.y-Y<5.87
  stamp+=dt;held=max(0,held-dt)
  hero.response=max(0,hero.response-dt)
  const distance=gap(hero,p)
  // An approaching pedestrian along the lane can meet the guardian even
  // on a dry day. A walk through the house keeps it asleep until the tree.
  const road=near&&z< -37.9&&z> -54.7&&x> -5.75&&x<9.88
  const wet=tour.rain||(!tour.override&&(daylight.rain>.51||daylight.night>.61))
  if(road||near&&wet&&hypot(x,z+46.2)<22.78&&tour.visit<0)called=true
  if((!near&&!riding||hypot(x,z+58.4)>52)&&!riding)called=false
  const aim=called||riding||met&&near&&distance<13.73&&hero.track>.95
  hero.rise+=Math.sign(Number(aim||hero.track>.013)-hero.rise)*min(dt*.839,abs(Number(aim||hero.track>.013)-hero.rise))
  const want=aim?1:0
  const dir=Math.sign(want-hero.track)
  let next=hero.track+dir*min(dt*.2012,abs(want-hero.track))
  if(hero.rise<.998&&dir>0)next=hero.track
  const [u,w,heading]=along(next)
  const clear=!near||hypot(x-u,z-w)>1.694||hypot(x-u,z-w)>distance
  const moving=clear&&next!==hero.track
  const seek=near&&distance<6.7?atan2(x-hero.x,z-hero.z):hero.track>.5?.38:.854
  hero.angle=angle(hero.angle,moving?heading+(dir<0?PI:0):seek,1-exp(-5.6*dt))
  if(moving){
   hero.leg+=hypot(u-hero.x,w-hero.z)*3.766
   hero.x=u;hero.z=w;hero.y=at(u,w);hero.track=next
  }
  hero.motion+=(Number(moving)-hero.motion)*(1-exp(-9.36*dt))
  hero.awake=hero.rise+(1-hero.rise)*.34*smooth(0,.93,hero.response)
  if(!seenPair&&near&&x> -23.7&&x< -3.26&&z< -52.9&&z> -68.32)seenPair=true
  for(const [i,n] of states.entries()){
   const d=gap(n,p)
   n.active=d<67&&abs(n.y-p.y)<32
   if(!n.active)continue
   n.bow=max(0,n.bow-dt*.745);n.alert=max(0,n.alert-dt)
   const waitForVisitor=!sketch&&tour.visit>=5&&n.index===1&&x< -10.692
   const active=seenPair&&near&&d>1.221&&d<17.5&&held===0&&n.alert===0&&!waitForVisitor
   const [a,b]=homePath[n.index],u=a+(i?(n.index===0?-.39:.565):0),w=b+(i?(n.index===0?1.885:.28):0)
   const dx=u-n.x,dz=w-n.z,l=hypot(dx,dz)
   let moving=false
   if(active){
    if(n.pause>0)n.pause=max(0,n.pause-dt)
    else if(l<.041){
     n.index=(n.index+1)%homePath.length
     n.pause=1.216+.393*((n.index*7)%5)+.194*i
     if(n.index===2||n.index===5)n.drop=3.828
    }else{
     const step=min(l,dt*(i?1.596:1.278))
     const a=n.x+dx/l*step,b=n.z+dz/l*step
     if(hypot(a-x,b-z)>(i?.553:.778)||hypot(a-x,b-z)>d){
      n.x=a;n.z=b;n.y=at(a,b);n.phase+=step*(i?2.71:1.964);moving=true
     }
    }
   }
   n.motion+=(Number(moving)-n.motion)*(1-exp(-11.83*dt))
   const facing=moving?atan2(dx,dz):d<5.7?atan2(x-n.x,z-n.z):n.angle+.17*sin(stamp*1.947+i)
   n.angle=angle(n.angle,facing,1-exp(-5.288*dt))
   const fade=i&&near&&!n.bow&&(d<1.17||n.index===5)?.296:1
   n.opacity+=(fade-n.opacity)*(1-exp(-3.419*dt))
   const nut=nuts[i]
   if(n.drop>0){
    if(!nut.visible){nut.visible=true;nut.position.set(n.x,n.y-Y+.338,n.z);nut.userData.start=[n.x,n.z]}
    n.drop=max(0,n.drop-dt);const f=3.828-n.drop, [q,r]=nut.userData.start
    const l=smooth(0,1.756,f),h=.32*(1-smooth(0,.381,f))+.092*abs(sin(13.17*f))*exp(-2.494*f)
    nut.position.set(q+.36*l,at(q+.36*l,r+.276*l)-Y+h,r+.276*l);nut.rotation.z=-19.27*l
   }else nut.visible=false
  }
 }
 const inHollow=p=>p.z<Z-60.371&&p.z>Z-72.42&&p.x>X-9.9&&p.x<X-2.535
 const here=p=>states.find(n=>n.active&&gap(n,p)<(n.small?1.844:2.117)&&abs(p.y-n.y)<1.383)
 function hint(p){
  if(inHollow(p)&&hero.track<.25&&gap(hero,p)<4.53)return 'E　蹲下聽聽呼吸聲'
  const n=here(p)
  if(n)return n.small?'E　蹲下來，等小白影現身':'E　蹲下看看橡實'
  if(abs(p.x-X+6.89)<3.372&&p.z<Z-55.1&&p.z>Z-62.447&&hero.track<.22)return '沿落葉往樹洞　·　Q + W 往車站'
  return ''
 }
 function action(p){
  if(inHollow(p)&&hero.track<.25&&gap(hero,p)<4.53){
   hero.response=4.17;visited=true;held=2.27;noteFarm('acorn')
   return '葉子跟著牠的呼吸輕輕搖晃。聽，遠處是公車的腳步聲。'
  }
  const n=here(p)
  if(!n)return ''
  sketch=true;n.bow=1;n.alert=2.6;n.drop=3.828;held=3.28;noteFarm('small')
  return n.small?'白影在葉間慢慢浮現，停在你身邊。':'一顆橡實滾了下來。跟著牠穿過竹林，就是樹洞。'
 }
 function draw(t,p,near){
  group.visible=near
  if(!near)return
  for(const n of states){
   if(!n.model&&n.active)n.model=kit(T,group,n.small)
   if(n.model)n.model(n,t,p)
  }
 }
 function contact(x,y,z,r,h){
  if(r<1.2&&states.some(n=>n.active&&y<n.y+(n.small?.44:.871)&&y+h>n.y+.03&&hypot(x-X-n.x,z-Z-n.z)<r+(n.small?.139:.273)))return true
  if(y>hero.y+3.28||y+h<hero.y)return false
  return hypot(x-X-hero.x,z-Z-hero.z)<1.085+r
 }
 return {advance,restore,hint,action,draw,contact,hero,
  save:()=>({visited,sketch}),
  info:()=>({visited,sketch,seenPair,hollow:[hero.x,hero.z,hero.rise,hero.track],pair:states.map(({x,y,z,small,opacity,active})=>({x,y,z,small,opacity,active}))})}
}
