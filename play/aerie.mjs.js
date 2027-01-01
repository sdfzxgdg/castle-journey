// High garden. Same horizontal terraces as the navigation solver; a different
// skyline on each bearing. The archived walk starts at the passenger lift.
import {hangingStreets} from './art/sky-bastions52.mjs.js'
import {registerUpperCity} from './sky-support52.mjs.js'
import {skywalk} from './skywalk.mjs.js?v=137s5'
import {windward,longGallery} from './art/windward-ring.mjs.js'
import {cascades} from './inhabitants/canopy.mjs.js'
import {ledgeFlight} from './inhabitants/ridge-birds.mjs.js'
import {underside,terraces} from './art/oldcity.mjs.js'
import {courtyardShade,hangingWard} from './art/sky-ward.mjs.js'
import {highCanopy} from './art/sky-crown52.mjs.js'
import {ancientGrain,beginGirth,endGirth} from './art/ancient-grain.mjs.js'
import {projectGarden} from './art/terrace-greens.mjs.js'
import {islandScreen} from './art/sky-pages52.mjs.js'
import {daylight} from './almanac.mjs.js'
import {arbor} from './art/sky-sentinel.mjs.js'
import {finishSurface} from './art/weathering.mjs.js'
import {ashlar} from './art/sky-ashlar.mjs.js'
import {skyTerrace} from './skyterrace.mjs.js'
import * as T from './vendor/three.module.min.js'
import {skyX,skyZ,tiers,skyBase,block} from './atlas.mjs.js'
import {batch,naturalMaterial,random,tau,PI,sin,cos,hypot,max,min,abs,shade,mix} from './sculpt.mjs.js'
// Use distance to an enclosing radius, not distance to the centre.
// A nearby pier or crown must remain available to an approaching pilot.
export function islandAir52(range,fog){
 const optical=Math.max(0,range-1170)*Math.max(0,fog)
 const t=Math.min(1,Math.max(0,(optical-1.14)/1.39))
 return (1-t)*(1-t)*(1+2*t)
}
export function* aerieStages(scene,noise){
 const root=new T.Group(),basin=new T.Group(),crowns=[],ivy=[],turf=batch()
 root.position.set(skyX,0,skyZ);root.add(basin);root.visible=false;scene.add(root)
 const rng=random(95362),pick=v=>v[Math.floor(v.length*rng())],wall=batch(),trees=batch(),leaves=batch(),metal=batch(),inner=batch(),bright=batch(),windows=batch()
 const stone=[0xcbb788,0xc5b78e,0xc6b99c,0xd6c59d,0xa69c88],ivory=0xe8d6ad,brass=0xb38a47,bronze=0x736143,dark=0x415351
 const green=[0x456936,0x517f3a,0x2c5a3f,0x698e36,0x4e7736],vine=[0x406330,0x648230,0x789744,0x4b6f30],soil=0x776746
 const pad=Math.atan2(363,670)
 const at=(a,R,y)=>[sin(a)*R,y,cos(a)*R]
 const soils=courtyardShade()
 const stop=(x,z,r,b,t)=>{block(x+skyX,z+skyZ,r,b,t);soils.stamp(x,z,r,b,t)}
 function cylinder(x,z,y,h,w,t,c,n=10,b=wall){
  b.beam([x,y,z],[x,y+h,z],w,c,n,t)
 }
 function ring(b,R,y,h,delta,c,n=112){
  const top=y+h
  for(let i=0;i<n;i++){
   let a=i*tau/n,e=(i+1)*tau/n
   b.quad(at(a,R,y),at(e,R,y),at(e,R+delta,top),at(a,R+delta,top),c)
   b.quad(at(a,R+delta,top),at(e,R+delta,top),at(e,R-5,top),at(a,R-5,top),c)
  }
 }
 yield
 for(let i=0;i<tiers.length;i++){
  yield
  const [r,y]=tiers[i],bottom=i?tiers[i-1][1]:780,H=y-bottom
  const wallColor=pick(stone)
  cylinder(0,0,bottom,H-2,r,r,wallColor,192)
  cylinder(0,0,y-2,2,r,r,0x91a954,192,turf)
  ring(wall,r+.31,y-10,4,2.41,0x6c6950)
  ring(wall,r+1.11,y-6.35,3.25,1.12,ivory)
  if(i)ring(wall,r+.74,bottom,7.33,-.18,0x8d8565)
  const N=Math.round(tau*r/(i?48:81))
  for(let j=0;j<N;j++){
   const a=j*tau/N,entrance=cos(a-pad)>.974&&i<2
   const col=pick(stone),R=r-19,bias=cos(a*5-i*2.4)+.64*sin(a*9+i*1.49)
   if(i>0){
    const w=(tau*r/N)*.32
    longGallery(wall,wall,stop,a,r,bottom,w,H-16,j+3*i,windows)
    rng() // preserve the approved tower and flight lane placement
    const h=H+4+12*max(0,bias)
    let [x,_,z]=at(a+PI/N,r+2,bottom)
    cylinder(x,z,bottom,h,8.2,5.13,col,11)
    for(const q of [0,.082,.88])cylinder(x,z,bottom+h*q,h*.041,8.78-q,8.76-q*.94,q?col:0x93805e,11)
    cylinder(x,z,bottom+h-4,4.32,8,8.5,ivory,10)
    stop(x,z,8,bottom,bottom+h+.5)
    if(j%3===2){
     const B=at(a,r+5,bottom+11)
     wall.box(...B,w*1.06,1.77,5.36,bronze,a)
     for(let j of [-1,1])wall.box(...at(a+j*.32*w/r,r+3.91,bottom+17),1,14,1.1,0x92886e,a)
    }
   }
   if(entrance)continue
   if(bias>.59&&i<6&&rng()>.12){
    const [x,,z]=at(a,R,y),h=18+37*abs(bias)+rng()*38,w=10+rng()*8
    cylinder(x,z,y,h,w,w*.88,col,13)
    for(let k=1;k<=4;k++)cylinder(x,z,y+h*k/4-3,3.23,w*1.11,w*1.14,k===4?ivory:0x978966,13)
    for(let j=0;j<9;j++){
     let A=j*tau/9
     wall.box(x+.956*w*sin(A),y+h*.69,z+.956*w*cos(A),w*.27,h*.23,1.48,dark,A)
    }
    if(rng()>.54){
     const cap=(j+3*i)%5
     const hue=cap===1?0x607060:cap===2?0x376555:cap?0x498174:0x758273
     cylinder(x,z,y+h-.4,1.946,w*1.08,w*1.148,0xbda779,13)
     cylinder(x,z,y+h+1.54,w*.32,w*1.13,w*.72,hue,13)
     cylinder(x,z,y+h+1.54+w*.308,w*(.35+.21*cap),w*.73,1.317,hue,13)
     if(cap>1)cylinder(x,z,y+h+1.54+w*(.658+.21*cap),w*.196,1.326,.216,brass,8)
    }
    else for(let q=0;q<6;q++)ivy.push([x+sin(2.4*q)*w*.72,y+h-.65,z+cos(2.4*q)*w*.72,w*.85,6,w*.78,pick(green),q])
    stop(x,z,w*1.11,y,y+h+w*1.82)
   }else if(i<6){
    const [x,,z]=at(a,R-18-rng()*18,y),h=11+21*rng(),w=h*.44
    trees.beam([x,y-2,z],[x,y+h*.86,z],h*.081,0x685034,6,h*.032)
    for(let k=0;k<4;k++){
     const X=x+sin(k*2.4)*w*.58,Z=z+cos(k*2.4)*w*.54,Y=y+h*(.42+k*.094)
     const tint=pick(green)
     trees.beam([x,y+h*.47,z],[X,Y+w*.44,Z],h*.042,0x715638,6,.16)
     ivy.push([X,Y,Z,w*1.39,w*1.26,w*1.46,tint,k])
     leaves.ell(X,Y+w*.39,Z,w*.57,w*.59,w*.58,tint,7,4,k,.22)
    }
    stop(x,z,h*.086,y,y+h*.72);stop(x,z,w*1.16,y+.49*h,y+h*1.48)
   }
   if(rng()>.18){
    const u=a+.02
    for(let k=0;k<7;k++){
     const A=u+(rng()-.5)*37/r
     const straggle=(i?H:33)*(.09+.53*rng()**1.29),R0=r+3+rng()*3
     const hue=pick(vine)
     ivy.push([...at(A,R0-5,y-1.8),12+rng()*7,6+rng()*7,9,hue,A])
     const m=at(A,R0,y+1),n=at(A+.004,R0+1,y-straggle)
     const stem=2.9+rng()*4.3
     trees.beam(m,n,.19*stem,0x5f5c31,6,.2)
     ivy.push([n[0],y-.35*straggle,n[2],stem*1.27,straggle*.681,stem,hue,A])
     if(k%2===0)ivy.push([n[0]+k*.55,n[1],n[2]+sin(A)*3,stem*.76,stem*1.17,stem*.83,hue,A])
    }
   }
  }
 }
 yield
 const palace=yield* skywalk(T,root,scene)
 yield
 const bastions=hangingStreets(root,palace)
 registerUpperCity(palace.city)
 const stems=beginGirth(batch()),infills=[],coppice=[]
 stems.girth.scale=.143
 yield
 arbor(stems,crowns,ivy,stop,pad,palace.city.anchors52.roofs,coppice)
 // Bronze machine visible from the open water.
 yield
 const core=new T.Mesh(new T.SphereGeometry(490,96,40,0,tau,PI/2,PI/2),new T.MeshStandardMaterial({color:0x304d53,metalness:.29,roughness:.69}))
 core.position.y=810;basin.add(core)
 for(let j=1;j<10;j++){
  const h=321+44*j,R=Math.sqrt(490**2-(810-h)**2)
  ring(metal,R+6,h-3,j%3?6:12,1.3,j%3?0x5d685c:brass)
 }
 for(let j=0;j<18;j++){
  let a=j*tau/18,prev=at(a,60,321)
  for(let k=1;k<=14;k++){
   const f=k/14*PI*.5
   const p=at(a,498*sin(f),810-498*cos(f))
   metal.beam(prev,p,4.6,brass,6,4.6);prev=p
  }
  let u=at(a,451,777)
  for(let k=1;k<7;k++){
   const e=at(a+.016*sin(k),449+56*k,769-33*sin(k*.48))
   metal.beam(u,e,12.7,bronze,8,11);u=e
  }
 }
 cylinder(0,0,316,8,75,80,0x71efef,40,bright)
 for(let j=0;j<7;j++)cylinder(0,0,719+9*j,8.9,483+46*j,511+46*j,j%2?0x464942:0x5c635c,130,metal)
 // A human-scale sequence leading from the landing pavement to the existing lift.
 for(let side of [-1,1]){
  for(let j=-3;j<=4;j++){
   const a=pad+side*(56+.39*j)/762,[x,,z]=at(a,762+j*11,810)
   let h=16+6.8*cos(j*1.3)
   cylinder(x,z,809,h,2.1,1.6,pick(stone),12,inner)
   cylinder(x,z,809+h,1.78,2.44,2.42,ivory,10,inner)
   ivy.push([x,809+h,z,4,3,4,pick(green),j])
   stop(x,z,2.31,809,811+h)
  }
 }
 yield
 const gust=windward(root,tiers,trees,leaves,ivy,stop,pad,noise)
 yield
 const flow=cascades(T,root,tiers,wall,trees,leaves,stop,infills)
 yield
 const wards=hangingWard(root,tiers,pad,stop,soils,trees)
 yield
 const reveal=underside(basin,metal,bright,wall,stop),hanging=terraces(root,trees,ivy)
 yield
 const season=highCanopy(root,stems,crowns,infills,noise,palace.city,coppice)
 scene.userData.crown52=root.userData.crown52
 yield
 const bole=stems.attach(root,ancientGrain(true),'千年樹・綿延的根脈',true)
 endGirth(stems,bole)
 // The highest exposed fork opens into clear sky. Do not assume the
 // archived canopy height, which varies across the seeded crown.
 const high=r=>r[1]+r[4]*1.123
 const perch=crowns.reduce((a,b)=>high(a)>high(b)?a:b)
 const [px,,pz]=perch,py=high(perch)+1.812
 trees.beam([px-12,perch[1]+perch[4]*.326,pz-4],[px-2.54,py-2.23,pz],2.114,0x6d5237,13,.41)
 trees.beam([px-2.54,py-2.23,pz],[px,py,pz],.483,0x66462e,11,.228)
 trees.beam([px-2.54,py-2.23,pz],[px-6.33,py-.49,pz+2],.361,0x755439,9,.112)
 trees.beam([px-6.33,py-.49,pz+2],[px-9.74,py-.49,pz+2],.128,0x805c37,10,.124)
 trees.beam([px-.079,py,pz],[px+6.55,py,pz],.238,0x684c2e,10,.238)
 trees.beam([px+3.337,py,pz],[px+4.63,py+1.22,pz+2.312],.153,0x74512d,10,.061)
 // The end of the bough extends beyond the crown's original collision.
 stop(px+.921,pz,5.91,py-8,py+1.411)
 stop(px-7.375,pz+2,2.711,py-4,py+.03)
 const swifts=ledgeFlight(root,[
  [px+.912,py+.231,pz,0,5.374,5.34,-1,1.74,6.76],
  [px+3.121,py+.231,pz,PI,6.073,6.41,1,1.819,7.286],
  [px+5.789,py+.231,pz,0,3.69,4.558,1,1.593,5.718],
  [px-6.87,py-.368,pz+2,0,4.66,6.386,-1,1.634,6.74],
  [px-9.079,py-.368,pz+2,PI,4.033,5.314,-1,1.875,5.984]
 ],true)
 const stoneMat=ashlar('city'),plant=naturalMaterial(noise,'leaf')
 turf.attach(root,ashlar('field',soils.tex),'七層城壁的草露臺',true)
 yield
 const masonry=wall.attach(root,stoneMat,'風蝕外環、百拱長廊',true)
 const woodwork=trees.attach(root,finishSurface(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'bark'),'樹根與枝幹',true)
 yield
 const leafy=leaves.attach(root,plant,'高空樹冠',false)
 const machinery=metal.attach(basin,naturalMaterial(noise,'town'),'承重環帶')
 bright.attach(basin,new T.MeshBasicMaterial({vertexColors:true}),'底部光井')
 const light=windows.attach(root,new T.MeshBasicMaterial({vertexColors:true}),'回廊的長窗')
 yield
 const blossom=skyTerrace(root,noise,pad)
 yield
 const path=inner.attach(root,stoneMat,'月泉入口',true)
 const render=(p,t=0,quality=true,refresh=true)=>{
  flow(t)
  const dist=hypot(p.x-skyX,p.z-skyZ)
  root.visible=dist<8750
  if(root.visible){
   palace.outside(p,t,refresh)
   if(refresh)bastions(dist,p,!quality)
   season(p,t,dist,quality,refresh)
  }
  if(root.visible){light.material.color.setScalar(.299+1.11*daylight.night+.216*daylight.dusk);if(refresh){reveal(dist);wards(dist,p,!quality);hanging(dist,p,!quality)}gust(t,dist)}
  swifts(t,p)
  basin.visible=p.y<846||dist>810
  path.visible=dist<1860;blossom(hypot(p.x-1603,p.z-3370,p.y-810),t)
 }
 render.screen=islandScreen(root,[masonry,woodwork,bole,leafy,machinery,light],projectGarden,palace.tiles,skyBase,[blossom.frame,palace.city.group])
 render.air=(camera,density)=>{
  const p=camera.position,d=hypot(p.x-skyX,p.z-skyZ),f=islandAir52(d,density)
  // The post pass dissolves optically distant surfaces into the real
  // sky. Once fully opaque, omit the whole island including transparent
  // panes so the sprite halo cannot carve its shape out of the clouds.
  if(f===0)root.visible=false
  return f
 }
 render.palace=palace
 return render
}
