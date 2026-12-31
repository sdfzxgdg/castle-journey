import {runwayGlass} from './lens124.mjs.js'
import {haloes} from './lamplight.mjs.js'
import * as T from '../vendor/three.module.min.js'
import {wingCradle} from './airfield52-swallows.mjs.js'
import {daylight} from '../almanac.mjs.js'
import {batch,cos,sin,tau,random,shade} from '../sculpt.mjs.js'
import {aerodrome,stepAt} from './folds.mjs.js'

const iron=0x514840,carbon=0x39322b
const grates=[[-126,4],[-85,11],[-36,6],[-13,6.25],[-7,11],[18,5]]
// A recessed bed with raised lips. Slats at the four wheelways and two
// trolley crossings are flush. All below the axle and the walker's step.
function culvert(b,Y,r){
 const z=32.45
 for(let j=-132;j<36;j++){
  const x=j+.5,y=Y(x,z),deck=grates.some(([u,w])=>Math.abs(u-x)<=w*.5)
  b.quad([j,y+.012,z-.241],[j,y+.012,z+.241],[j+1,y+.012,z+.241],[j+1,y+.012,z-.241],j%3?0x454539:0x535446)
  for(const s of [-1,1])b.box(x,y+.006,z+s*.258,.992,.091,.127,shade(j%6===0?0x76705d:0x918265,.817+r()*.31))
  if(deck){
   for(let k=0;k<6;k++){
    const u=j+(k+.5)/6
    b.box(u,y+.041,z,.103,.06,.584,k%4?iron:0x665546)
   }
  }else if(j%3===0){
   b.box(x,y+.059,z,.075,.044,.624,iron)
   for(let k=0;k<4;k++){
    const u=j+r(),v=z+(r()-.5)*.29
    b.box(u,y+.019,v,.163,.013,.029,k%3?0x978753:0x756844,(r()-.5)*1.96)
   }
  }
 }
}
function lamp(b,light,x,y,z){
 const post=(a,e,R,c,n,S=R)=>b.beam([x,y+a,z],[x,y+e,z],R,c,n,S)
 // Cast-iron shoe, bolted flange and sealing ring. No change in the
 // clearance of the original low profile guard.
 post(-.065,.049,.261,0x433930,14,.255)
 post(.049,.072,.255,iron,14,.246)
 post(.072,.084,.24,0x988061,14,.236)
 post(.084,.114,.195,carbon,12,.178)
 post(.114,.128,.182,0xb88747,12,.177)
 for(let k=0;k<6;k++){
  const a=tau*k/6,X=x+.217*sin(a),Z=z+.217*cos(a)
  b.beam([X,y+.081,Z],[X,y+.097,Z],.0175,0xb1976b,6,.014)
 }
 const amber=Math.abs(x)>179?0xff643c:0xffbc54
 let prev
 for(const [r,h,f] of [[.153,.125,.46],[.147,.148,1],[.15,.155,1.17],[.142,.16,.76],
  [.138,.188,.92],[.14,.198,1.11],[.122,.209,.81],[.101,.232,1],[.058,.264,.73]]){
  const row=[]
  for(let j=0;j<16;j++){
   const a=tau*j/16
   row.push(light.pt(x+r*cos(a),y+h,z+r*sin(a),amber,f))
  }
  if(prev)light.band(prev,row)
  prev=row
 }
 post(.252,.27,.074,iron,10,.061)
 post(.27,.279,.047,0xb38449,8,.03)
 for(let j=0;j<5;j++){
  const A=tau*j/5,dx=sin(A),dz=cos(A),p=(r,h)=>[x+r*dx,y+h,z+r*dz]
  b.beam(p(.18,.112),p(.158,.213),.011,iron,5)
  b.beam(p(.158,.213),p(.058,.263),.011,iron,5,.009)
 }
}
// Low wheel-washed gravel, clumps of daisies and the last sheaf along
// the mower edge. No upright obstructions beside the take-off wingtip.
function shoulders(b,Y,r){
 for(const s of [-1,1]){
  for(let i=0;i<91;i++){
   const u=r()*330-178,v=s*(23.4+r()*1.72)
   if(s>0&&grates.some(([x,w])=>Math.abs(x-u)<=w*.61))continue
   const c=i%7===1?0xdbc06b:0xb2ac51
   if(Math.abs(v-s*23.5)<.68&&Math.abs(u-15*Math.round(u/15))<1.64)continue
   for(let j=0;j<18;j++){
    const x=u+(r()-.5)*2.73,z=v+(r()-.5)*.746,y=Y(x,z)-.012,h=.101+.193*r(),dx=.016+.041*r(),dz=.04+r()*.109
    const a=b.pt(x-.018,y,z,0x51602d,.78)
    b.pt(x+.019,y,z-.031,c,.473)
    b.pt(x+dx,y+h*.653,z+dz*.31,c,.892)
    b.pt(x+dx+.018,y+h,z+dz,c,1.1)
    b.idx.push(a,a+1,a+2,a+2,a+1,a+3)
    if(j%8||r()<.49)continue
    const k=b.pt(x+dx+.018,y+h,z+dz,0xeca332)
    for(let p=0;p<6;p++){
     const a=tau*p/6,px=x+dx+.018+sin(a)*.057,pz=z+dz+cos(a)*.057
     const e=b.pt(px,y+h+.024,pz,0xf7e8ba),f=b.pt(px+.026*cos(a),y+h+.011,pz-.026*sin(a),0xfff9d3)
     b.idx.push(k,e,f)
    }
   }
  }
 }
 for(let j=0;j<54;j++){
  const x=r()*144-116,z=38+r()*44
  for(let k=0;k<9;k++){
   const u=x+(r()-.5)*2.32,v=z+(r()-.5)*.673,y=Y(u,v),h=.009+.034*r()
   const i=b.pt(u,y+h,v,j%3?0xad966e:0x736249)
   for(let s=0;s<4;s++){
    const a=s*tau/4+.46,R=h*(1.17+1.22*r())
    b.pt(u+R*cos(a),y-.013,v+R*sin(a),j%3?0x847152:0x655745,.89)
    b.idx.push(i,i+1+s,i+1+(s+1)%4)
   }
  }
 }
}
// Keep the clumps anchored in field coordinates when the focus cell moves.
// One indexed patch, one draw call, no per-blade CPU updates or shadow pass.
function closeCut(aero,Y){
 const b=batch(),r=random(849375),count=3300
 for(let j=0;j<7;j++){
  const a=tau*r(),d=.04+r()*.153,x=cos(a)*d,z=sin(a)*d,h=.5+r()*.455
  const c=j%4?0xbac054:0xd5bf67,R=.009+.006*r()
  const i=b.pt(x-R,-.05,z,0x899038,.83)
  b.pt(x+R,-.05,z-.019,0x859344,.85)
  b.pt(x+.024,h*.59,z+.037,c,.892)
  b.pt(x+.037,h,z+.081,c,1.07)
  b.idx.push(i,i+1,i+2,i+1,i+3,i+2)
 }
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const clock={value:0},wind={value:1},fade={value:15}
 mat.customProgramCacheKey=()=> 'windfield52-mown-1'
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{cutTime52:clock,cutWind52:wind,cutFade52:fade})
  s.vertexShader='uniform float cutTime52,cutWind52,cutFade52;\n'+s.vertexShader.replace('#include <project_vertex>',`
   vec4 root52=modelMatrix*instanceMatrix[3];
   float close52=1.-smoothstep(cutFade52*.55,cutFade52,distance(root52.xyz,cameraPosition));
   float force52=sin(dot(root52.xz,vec2(.496,.132))-cutTime52*2.48)+.47*sin(root52.x*1.19-cutTime52*4.23);
   transformed.y*=close52;
   vec4 turf52=instanceMatrix*vec4(transformed,1.);
   turf52.xz+=vec2(.011,.035)*(.65+.42*force52)*cutWind52*transformed.y*transformed.y;
   vec4 mvPosition=modelViewMatrix*turf52;
   gl_Position=projectionMatrix*mvPosition;`)
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',`
   #include <normal_fragment_begin>
   normal=faceDirection*normal;
   totalEmissiveRadiance+=diffuseColor.rgb*.046;`)
 }
 const geometry=b.geometry(),norm=geometry.attributes.normal,xyz=geometry.attributes.position
 // Grazing blades lit as a sheaf. Geometric face normals made half of the
 // paper-thin leaves black when viewed from the reverse side.
 for(let i=0;i<norm.count;i++)norm.setXYZ(i,xyz.getX(i)*.42,.947,xyz.getZ(i)*.54)
 const m=new T.InstancedMesh(geometry,mat,count),matrix=new T.Matrix4()
 m.frustumCulled=false;m.visible=false;m.name='飛行場・割草留茬';m.receiveShadow=true
 m.instanceMatrix.setUsage(T.DynamicDrawUsage)
 aero.add(m)
 const seed=[]
 for(let i=0;i<count;i++)seed.push([32*r(),32*r(),r()*tau,.51+.83*r(),r(),r()])
 let px=NaN,pz=NaN,level
 return (u,v,y,quality,t)=>{
  m.visible=Math.abs(u)<225&&v> -39&&v<50&&y<96
  if(!m.visible)return
  clock.value=t;wind.value=daylight.wind
  const U=4*Math.round(u/4),V=4*Math.round(v/4)
  if(px===U&&pz===V&&quality===level)return
  px=U;pz=V;level=quality;fade.value=quality?13.6:9.2
  let shown=0
  for(let i=0;i<(quality?count:count*.43);i++){
   const [rx,rz,a,w,f,g]=seed[i],x=rx+32*Math.floor((U+16-rx)/32),z=rz+32*Math.floor((V+16-rz)/32)
   const A=Math.abs(x),B=Math.abs(z)
   if(A>212||z< -23.5||z>39.4||Math.abs(z-32.45)<.45)continue
   if(Math.abs(B-21)<.685||B<.794&&A<177&&Math.abs((x+183+280)%28-14.)<7.2||
      Math.abs(A-194)<8.74&&B<14&&Math.abs((z+25)%5-2.5)<1.536||
      Math.abs(B-18)<1.73&&Math.abs((x+215)%26-13.)<2.25)continue
   const tire=Math.min(Math.abs(Math.abs(z+.28*sin(.048*x))-2.17),Math.abs(Math.abs(z+16.76)-1.4)+Math.max(0,A-64)*.1)
   const l=Math.abs(x+12.65+.06*(z-28)+.218*sin(z*.271))
   const bend=Math.min(1,Math.max(0,(43-z)/28)),turn=(21+3*bend)*bend*bend
   const way=Math.min(l,Math.min(Math.abs(x+7-turn),Math.abs(x+85-turn))*.52)
   const open=stepAt(13,26,z),exit=open*(1-stepAt(.76,3.58,way))
   const cover=(1-.8*exit)*(.71+.29*stepAt(.04,.44,tire))*(1-stepAt(33.7,39.3,z))
   const height=cover*(.041+.072*f+.029*sin(x*.57+z*1.32))*(1+stepAt(21.67,25.2,B)*.83)
   if(height<.029||g>cover*1.21)continue
   const ca=cos(a)*w,sa=sin(a)*w
   matrix.set(ca,0,sa,x, 0,height,0,Y(x,z)-.003, -sa,0,ca,z, 0,0,0,1)
   m.setMatrixAt(shown++,matrix)
  }
  m.count=shown;m.instanceMatrix.needsUpdate=true
 }
}
export function runway52(aero,Y){
 const r=random(4966),d=batch(),lights=batch(),limbs=batch()
 for(let x=-195;x<=195;x+=15)for(const s of [-1,1])lamp(d,lights,x,Y(x,s*23.5),s*23.5)
 culvert(d,Y,r);shoulders(limbs,Y,r)
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 // Keep the trestle's shadow separate from the 160 m gutter.
 const planks=batch(),swallows=wingCradle(aero,planks,Y)
 const cradle=planks.attach(aero,mat,'木翼機棚・維修翼架',true)
 const edging=d.attach(aero,mat,'停機坪・側溝與舷燈護籠')
 const petals=limbs.attach(aero,mat,'跑道・草肩與碎石')
 const lampMat=runwayGlass(),amount={value:0},rows=[]
 for(let x=-195;x<=195;x+=15)for(const z of [-23.5,23.5])
  rows.push([x,Y(x,z)+.2,z,1.28,.89,Math.abs(x)>179?0xff5221:0xffac46])
 const halo=haloes(aero,rows,amount).m
 const glow=lights.attach(aero,lampMat,'跑道兩側・琥珀罩')
 const clips=closeCut(aero,Y)
 return (p,quality,t)=>{
  if(Math.abs(p.x-1980)>356||Math.abs(p.z-6400)>356){
   halo.visible=edging.visible=petals.visible=glow.visible=cradle.visible=false;clips(300,0,120,quality,t);swallows(300,0,120,t);return
  }
  const [u,v]=aerodrome(p.x,p.z)
  clips(u,v,p.y,quality,t)
  swallows(u,v,p.y,t)
  cradle.visible=Math.hypot(u+19.04,v-70.41,p.y-76)<(quality?172:103)
  const d=Math.hypot(Math.max(0,Math.abs(u)-212),Math.max(0,Math.abs(v)-24),p.y-75)
  edging.visible=d<(quality?175:104)
  petals.visible=d<(quality?60:37)
  glow.visible=d<234
  amount.value=.3*daylight.night+.089*daylight.dusk
  halo.visible=glow.visible&&amount.value>.012
  lampMat.color.setScalar(.76+1.23*daylight.night)
 }
}
